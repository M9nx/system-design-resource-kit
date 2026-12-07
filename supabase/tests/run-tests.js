import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { rateHash, sha256Hex } from "../functions/_shared/bytes.js";
import { confirm } from "../functions/_shared/confirm.js";
import { erase } from "../functions/_shared/erase.js";
import { exportProgress } from "../functions/_shared/export-progress.js";
import { DAILY_CAP_MESSAGE } from "../functions/_shared/http.js";
import { keepalive } from "../functions/_shared/keepalive.js";
import { labCount } from "../functions/_shared/lab-count.js";
import { signToken } from "../functions/_shared/tokens.js";
import {
  buildExportEmail,
  buildNewsletterEmail,
  eligibleSubscribers,
  newsletterMessages,
  progressFlagsOnly
} from "../functions/_shared/mail.js";
import { runtimeFromEnv, verifyTurnstile } from "../functions/_shared/runtime.js";
import { subscribe } from "../functions/_shared/subscribe.js";
import { unsubscribe } from "../functions/_shared/unsubscribe.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const secret = "test-token-secret";
const env = {
  TOKEN_SECRET: secret,
  EMAIL_FROM: "System Design Resource Kit <newsletter@system-design.site>",
  SITE_FUNCTIONS_URL: "https://abcdefghijklmnopqrst.supabase.co/functions/v1",
  RATE_LIMIT_SALT: "salt"
};
const progress = {
  format: "system-design-resource-kit-progress",
  version: 1,
  completedPhases: [0, 2],
  studiedSkills: [5, 8],
  lastSkill: 8,
  answers: ["the replica is behind"]
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function request(url, method, body, headers = {}) {
  return new Request(url, {
    method,
    headers: { origin: "https://system-design.site", "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body)
  });
}

function services(overrides = {}) {
  const calls = { save: [], send: [], confirm: [], unsub: [], erase: [], lab: [], rate: [] };
  const state = { confirmed: false, unsubscribedAt: null, row: null };
  const base = {
    env,
    now: () => Date.parse("2026-12-07T12:00:00Z"),
    randomToken: () => "confirm-token",
    verifyTurnstile: async () => true,
    rateLimit: async ip => {
      calls.rate.push(ip);
      return true;
    },
    findSubscriber: async () => state.row,
    saveSubscriber: async row => {
      calls.save.push(row);
      state.row = row;
    },
    confirmByHash: async () => {
      calls.confirm.push(1);
      return true;
    },
    unsubscribe: async email => {
      calls.unsub.push(email);
      state.unsubscribedAt = state.unsubscribedAt || "2026-12-07T12:00:00Z";
    },
    deleteSubscriber: async email => {
      calls.erase.push(email);
      state.row = null;
    },
    reserveSend: async () => true,
    sendEmail: async message => {
      calls.send.push(message);
      return "sent";
    },
    recordLab: async (skillId, pass) => {
      calls.lab.push({ skillId, pass });
    },
    ping: async () => 1,
    calls,
    state
  };
  return Object.assign(base, overrides, { calls, state, env: overrides.env || env });
}

async function bodyOf(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else files.push(path);
  }
  return files;
}

export async function runEmailFunctionTests(check) {
  await check("subscribers migration keeps only the listed columns and blocks anon", () => {
    const sql = readFileSync(join(root, "migrations/20261207120000_r4_email.sql"), "utf8");
    const table = sql.match(/create table public\.subscribers \(([\s\S]*?)\n\);/);
    assert(table, "subscribers table missing");
    const columns = [...table[1].matchAll(/^\s{2}([a-z_]+) /gm)].map(match => match[1]).filter(name => name !== "constraint");
    assert(columns.join() === "email,consent_text_version,consent_at,purpose,created_at,confirm_token_hash,confirmed_at,unsubscribed_at",
      `unexpected subscriber columns: ${columns.join()}`);
    assert(!/create policy/i.test(sql), "anon policy was added");
    assert(/enable row level security/.test(sql) && /revoke all on table public\.subscribers from public, anon, authenticated, service_role/.test(sql),
      "subscribers are still exposed");
    const rates = sql.match(/create table public\.rate_limits \(([\s\S]*?)\n\);/);
    const rateColumns = [...rates[1].matchAll(/^\s{2}([a-z_]+) /gm)].map(match => match[1]).filter(name => name !== "constraint");
    assert(rateColumns.join() === "ip_hash,day", `rate limit columns: ${rateColumns.join()}`);
    assert(!/^\s{2}(progress|answers|ip_address|user_agent|device_id)\b/im.test(sql), "forbidden column in migration");
    assert(/record_lab_count\(skill integer, did_pass boolean\)/.test(sql), "lab count accepts more than a skill and a pass flag");
    const labFunction = sql.slice(sql.indexOf("function public.record_lab_count"));
    assert(!/^[\s\S]*?\$\$;/.exec(labFunction)[0].includes("ip"), "lab count function mentions ip");
  });

  await check("production functions do not log email addresses", () => {
    const files = walk(join(root, "functions")).filter(file => /\.(js|ts)$/.test(file));
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      const withoutLogger = source.replace(/export function logEvent[\s\S]*?\n\}/, "");
      assert(!/console\./.test(withoutLogger), `${file} logs directly`);
      assert(!/console\.(log|info|debug|warn|error)\([\s\S]{0,120}email/i.test(source), `${file} logs an email`);
    }
    const lab = readFileSync(join(root, "functions/_shared/lab-count.js"), "utf8");
    assert(!/forwarded|clientIp|remoteip|user-agent/i.test(lab), "lab count reads a client address");
  });

  await check("honeypot, missing turnstile, reused token, and unticked newsletter create no row", async () => {
    const honeypot = services();
    const honeypotResponse = await subscribe(request("https://example.test/subscribe", "POST", {
      email: "learner@example.com", newsletter: true, turnstileToken: "token-ok", company_website: "spam"
    }), honeypot);
    assert((await bodyOf(honeypotResponse)).ok === true && honeypot.calls.save.length === 0, "honeypot wrote a row");

    const noToken = services();
    const missing = await subscribe(request("https://example.test/subscribe", "POST", {
      email: "learner@example.com", newsletter: true, consentTextVersion: "2026-12-07"
    }), noToken);
    assert(missing.status === 400 && noToken.calls.save.length === 0, "missing turnstile wrote a row");

    const reused = services({ verifyTurnstile: async () => false });
    const reusedResponse = await subscribe(request("https://example.test/subscribe", "POST", {
      email: "learner@example.com", newsletter: true, consentTextVersion: "2026-12-07", turnstileToken: "used-once"
    }), reused);
    assert(reusedResponse.status === 400 && reused.calls.save.length === 0, "reused turnstile wrote a row");

    const unticked = services();
    const untickedResponse = await subscribe(request("https://example.test/subscribe", "POST", {
      email: "learner@example.com", newsletter: false, consentTextVersion: "2026-12-07", turnstileToken: "token-ok"
    }), unticked);
    assert(untickedResponse.status === 400 && unticked.calls.save.length === 0, "unticked newsletter wrote a row");
  });

  await check("subscribe sends only a confirm email and stores the listed fields", async () => {
    const fake = services();
    const response = await subscribe(request("https://example.test/subscribe", "POST", {
      email: "Learner@Example.com",
      newsletter: true,
      consentTextVersion: "2026-12-07",
      turnstileToken: "token-ok",
      company_website: ""
    }), fake);
    assert(response.status === 200 && (await bodyOf(response)).ok === true, "subscribe did not accept a real request");
    assert(fake.calls.save.length === 1, "subscribe did not store one row");
    const row = fake.calls.save[0];
    assert(row.email === "learner@example.com", "email was not normalized");
    assert(row.confirmed_at === null && row.unsubscribed_at === null && row.purpose === "newsletter", "row was confirmed too early");
    assert(Object.keys(row).sort().join() === "confirm_token_hash,confirmed_at,consent_at,consent_text_version,email,purpose,unsubscribed_at",
      "row stored an unlisted field");
    assert(!JSON.stringify(row).includes("203.0.113"), "row stored an IP");
    assert(fake.calls.send.length === 1, "subscribe did not send exactly one email");
    const message = fake.calls.send[0];
    assert(message.subject === "Confirm your subscription", "first email was not the confirm email");
    assert(message.text.includes("No newsletter is sent until you open this link"), "confirm email promised a newsletter");
    assert(message.headers["List-Unsubscribe-Post"] === "List-Unsubscribe=One-Click", "confirm email missing one-click header");
    assert(message.text.includes("Unsubscribe:"), "confirm email missing a visible unsubscribe link");
  });

  await check("a duplicate confirmed address stays one row and does not enumerate", async () => {
    const fake = services();
    fake.state.row = { confirmed_at: "2026-12-01T00:00:00Z", unsubscribed_at: null };
    fake.findSubscriber = async () => fake.state.row;
    const response = await subscribe(request("https://example.test/subscribe", "POST", {
      email: "learner@example.com", newsletter: true, consentTextVersion: "2026-12-07", turnstileToken: "token-ok"
    }), fake);
    const payload = await bodyOf(response);
    assert(response.status === 200 && payload.ok === true && !payload.email, "duplicate response leaked the address");
    assert(fake.calls.save.length === 0 && fake.calls.send.length === 0, "duplicate sent another email");
  });

  await check("confirm sets the row and a second call stays successful", async () => {
    const fake = services();
    const url = "https://abcdefghijklmnopqrst.supabase.co/functions/v1/confirm?token=confirm-token";
    const first = await confirm(new Request(url), fake);
    const second = await confirm(new Request(url), fake);
    assert(first.status === 200 && second.status === 200, "confirm was not idempotent");
    assert(fake.calls.confirm.length === 2, "confirm did not reach the row");
    assert((await first.text()).includes("confirmed"), "confirm page did not say confirmed");
  });

  await check("unsubscribe is one click, needs no login, and a second click changes nothing", async () => {
    const fake = services();
    const token = await signToken({ e: "learner@example.com", p: "unsubscribe", exp: 1893456000 }, secret);
    const url = `https://abcdefghijklmnopqrst.supabase.co/functions/v1/unsubscribe?token=${encodeURIComponent(token)}`;
    const clicked = await unsubscribe(new Request(url), fake);
    const again = await unsubscribe(new Request(url, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=One-Click"
    }), fake);
    assert(clicked.status === 200 && again.status === 200, "unsubscribe rejected a signed link");
    assert(fake.calls.unsub.join() === "learner@example.com,learner@example.com", "unsubscribe did not use the signed address");
    assert(fake.state.unsubscribedAt === "2026-12-07T12:00:00Z", "second unsubscribe changed the timestamp");
    assert(!(await clicked.text()).toLowerCase().includes("sign in"), "unsubscribe asked for a login");
  });

  await check("newsletter mail has both list headers and skips unconfirmed rows", () => {
    const rows = [
      { email: "ready@example.com", purpose: "newsletter", confirmed_at: "2026-12-07T00:00:00Z", unsubscribed_at: null },
      { email: "waiting@example.com", purpose: "newsletter", confirmed_at: null, unsubscribed_at: null },
      { email: "left@example.com", purpose: "newsletter", confirmed_at: "2026-12-01T00:00:00Z", unsubscribed_at: "2026-12-02T00:00:00Z" }
    ];
    const messages = newsletterMessages(rows, row => buildNewsletterEmail({
      from: env.EMAIL_FROM,
      to: row.email,
      subject: "A new lesson",
      text: "A short note about the new lesson.",
      html: "<p>A short note about the new lesson.</p>",
      unsubscribeUrl: "https://abcdefghijklmnopqrst.supabase.co/functions/v1/unsubscribe?token=signed"
    }));
    assert(messages.length === 1 && messages[0].to[0] === "ready@example.com", "newsletter reached someone who had not confirmed");
    assert(messages[0].headers["List-Unsubscribe"].startsWith("<https://"), "List-Unsubscribe missing");
    assert(messages[0].headers["List-Unsubscribe-Post"] === "List-Unsubscribe=One-Click", "List-Unsubscribe-Post missing");
    assert(messages[0].html.includes(">Unsubscribe<"), "visible unsubscribe link missing");
    assert(eligibleSubscribers(rows).length === 1, "recipient filter changed");
  });

  await check("export sends nothing without a confirm token", async () => {
    const fake = services();
    const direct = await exportProgress(request("https://example.test/export-progress", "POST", {
      action: "send",
      email: "learner@example.com",
      progress
    }), fake);
    assert(direct.status === 400 && fake.calls.send.length === 0, "export sent without a confirm token");
    const prepare = await exportProgress(request("https://example.test/export-progress", "POST", {
      action: "prepare",
      email: "learner@example.com",
      turnstileToken: "token-ok",
      progress
    }), fake);
    const prepared = await bodyOf(prepare);
    assert(prepare.status === 200 && prepared.confirmToken && fake.calls.send.length === 0, "prepare sent the email");
    assert(fake.calls.save === undefined || fake.calls.save.length === 0, "export stored a subscriber");
  });

  await check("export email is transactional, flag-only, and not a subscription", async () => {
    const fake = services();
    const prepare = await exportProgress(request("https://example.test/export-progress", "POST", {
      action: "prepare", email: "Learner@Example.com", turnstileToken: "token-ok"
    }), fake);
    const { confirmToken } = await bodyOf(prepare);
    const sent = await exportProgress(request("https://example.test/export-progress", "POST", {
      action: "send",
      email: "learner@example.com",
      confirmToken,
      progress,
      newsletter: true
    }), fake);
    assert(sent.status === 200 && (await bodyOf(sent)).ok === true, "confirmed export did not send");
    assert(fake.calls.send.length === 1, "export did not send one message");
    assert(fake.calls.save.length === 0, "export subscribed the address");
    const message = fake.calls.send[0];
    assert(message.to[0] === "learner@example.com", "export went to a different address");
    assert(message.subject.includes("transactional"), "export was not labelled transactional");
    assert(message.headers["X-Entity-Type"] === "transactional", "transactional header missing");
    assert(!message.headers["List-Unsubscribe"], "transactional export carried list headers");
    const packed = JSON.stringify(message);
    assert(!packed.includes("replica is behind") && !packed.includes("answers"), "export included an answer");
    const attached = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(message.attachments[0].content), char => char.charCodeAt(0))));
    assert(Object.keys(attached).sort().join() === "completedPhases,format,lastSkill,studiedSkills,version", "attachment was not flags only");
    assert(attached.studiedSkills.join() === "5,8", "flags were dropped");
    const wrongAddress = services();
    const stolen = await signToken({ e: "other@example.com", p: "export", exp: 1893456000 }, secret);
    const blocked = await exportProgress(request("https://example.test/export-progress", "POST", {
      action: "send", email: "learner@example.com", confirmToken: stolen, progress
    }), wrongAddress);
    assert(blocked.status === 400 && wrongAddress.calls.send.length === 0, "token for another address was accepted");
  });

  await check("daily cap returns the friendly message and not an error page", async () => {
    const capped = services({ reserveSend: async () => false });
    const token = await signToken({ e: "learner@example.com", p: "export", exp: 1893456000 }, secret);
    const response = await exportProgress(request("https://example.test/export-progress", "POST", {
      action: "send", email: "learner@example.com", confirmToken: token, progress
    }), capped);
    const payload = await bodyOf(response);
    assert(response.status === 200 && payload.message === DAILY_CAP_MESSAGE, "daily cap was not the friendly message");
    assert(capped.calls.send.length === 0, "daily cap still sent");
    const provider = services({
      sendEmail: async () => "daily_cap"
    });
    const second = await exportProgress(request("https://example.test/export-progress", "POST", {
      action: "send", email: "learner@example.com", confirmToken: token, progress
    }), provider);
    assert((await bodyOf(second)).message === DAILY_CAP_MESSAGE && second.status === 200, "provider cap became an error");
  });

  await check("erasure deletes the row and says the browser copy stays", async () => {
    const fake = services();
    const response = await erase(request("https://example.test/erase", "POST", {
      email: "learner@example.com", turnstileToken: "token-ok", company_website: ""
    }), fake);
    const payload = await bodyOf(response);
    assert(payload.ok === true && fake.calls.erase[0] === "learner@example.com", "erasure did not delete the row");
    assert(payload.message.includes("browser"), "erasure implied local progress was cleared");
  });

  await check("lab counts accept only a skill id and a pass flag", async () => {
    const fake = services();
    const ok = await labCount(request("https://example.test/lab-count", "POST", { skillId: 8, pass: false }), fake);
    assert(ok.status === 200 && fake.calls.lab.length === 1, "lab count was not stored");
    assert(JSON.stringify(fake.calls.lab[0]) === JSON.stringify({ skillId: 8, pass: false }), "lab count stored extra data");
    const extra = services();
    const rejected = await labCount(request("https://example.test/lab-count", "POST", {
      skillId: 8, pass: true, code: "secret", ip: "203.0.113.5"
    }), extra);
    assert(rejected.status === 400 && extra.calls.lab.length === 0, "lab count accepted extra fields");
  });

  await check("rate limit stores a hash and a hit count, not the IP", async () => {
    const seen = [];
    const fetchImpl = async (url, init) => {
      seen.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : null });
      if (String(url).includes("consume_rate_limit")) return new Response("true", { status: 200 });
      return new Response("null", { status: 200 });
    };
    const runtime = runtimeFromEnv({ ...env, SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service" }, fetchImpl);
    const allowed = await runtime.rateLimit("203.0.113.8", "subscribe");
    assert(allowed === true, "rate limit rejected a first hit");
    const body = seen[0].body;
    assert(Object.keys(body).sort().join() === "hash,max_hits", "rate limit stored more than a hash");
    assert(!body.hash.includes("203.0.113.8") && body.hash === await rateHash(env.RATE_LIMIT_SALT, "subscribe", "203.0.113.8"),
      "rate limit stored the raw IP");
    const turnstile = await verifyTurnstile(
      { TURNSTILE_SECRET_KEY: "secret" },
      async () => new Response(JSON.stringify({ success: false, "error-codes": ["timeout-or-duplicate"] }), { status: 200 }),
      "used-token",
      "203.0.113.8"
    );
    assert(turnstile === false, "a reused turnstile token was accepted");
  });

  await check("keepalive refuses a missing token and does not echo it", async () => {
    const open = await keepalive(request("https://example.test/keepalive", "POST", {}), services());
    assert(open.status === 401, "keepalive ran without its token");
    const fake = services({ env: { ...env, KEEPALIVE_TOKEN: "ping-secret" } });
    const ok = await keepalive(request("https://example.test/keepalive", "POST", {}, {
      authorization: "Bearer ping-secret"
    }), fake);
    const payload = await bodyOf(ok);
    assert(ok.status === 200 && payload.ok === true && !JSON.stringify(payload).includes("ping-secret"), "keepalive echoed its token");
  });

  await check("progress flags drop answers before any email is built", () => {
    const flags = progressFlagsOnly(progress);
    assert(!JSON.stringify(flags).includes("replica"), "flags kept an answer");
    const message = buildExportEmail({ from: env.EMAIL_FROM, to: "learner@example.com", progress: flags });
    assert(message.subject.includes("transactional"), "builder dropped the transactional label");
  });

  await check("confirm token hash is not the raw token", async () => {
    assert(await sha256Hex("confirm-token") !== "confirm-token", "hash helper returned the token");
  });
}
