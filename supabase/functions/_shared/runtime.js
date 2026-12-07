import { randomToken, rateHash } from "./bytes.js";
import { logEvent } from "./http.js";

const quotaNames = new Set(["daily_quota_exceeded", "monthly_quota_exceeded", "rate_limit_exceeded"]);

export function runtimeFromEnv(env, fetchImpl = globalThis.fetch) {
  const call = (name, args) => rpc(env, fetchImpl, name, args);
  return {
    env,
    now: () => Date.now(),
    randomToken,
    verifyTurnstile: (token, ip) => verifyTurnstile(env, fetchImpl, token, ip),
    rateLimit: async (ip, bucket) => {
      const hash = await rateHash(env.RATE_LIMIT_SALT || "", bucket, ip);
      const allowed = await call("consume_rate_limit", { hash, max_hits: 10 });
      return allowed === true;
    },
    findSubscriber: async email => {
      const rows = await call("subscriber_status", { address: email });
      return Array.isArray(rows) && rows.length ? rows[0] : null;
    },
    saveSubscriber: async row => {
      await call("save_subscriber", {
        address: row.email,
        consent_version: row.consent_text_version,
        consent_time: row.consent_at,
        token_hash: row.confirm_token_hash
      });
    },
    confirmByHash: async hash => {
      const found = await call("confirm_subscriber", { token_hash: hash });
      return found === true;
    },
    unsubscribe: email => call("unsubscribe_subscriber", { address: email }),
    deleteSubscriber: email => call("delete_subscriber", { address: email }),
    reserveSend: async () => {
      const cap = Number(env.DAILY_SEND_CAP || 100);
      const reserved = await call("reserve_daily_send", { cap: Number.isFinite(cap) ? cap : 100 });
      return reserved === true;
    },
    sendEmail: message => sendEmail(env, fetchImpl, message),
    recordLab: (skillId, pass) => call("record_lab_count", { skill: skillId, did_pass: pass }),
    ping: () => call("keepalive_ping", {})
  };
}

async function rpc(env, fetchImpl, name, args) {
  const base = String(env.SUPABASE_URL || "").replace(/\/$/, "");
  const response = await fetchImpl(`${base}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "content-type": "application/json"
    },
    body: JSON.stringify(args)
  });
  if (!response.ok) {
    logEvent("rest", response.status);
    throw new Error(`rest ${response.status}`);
  }
  const text = await response.text();
  if (!text) return null;
  return JSON.parse(text);
}

export async function verifyTurnstile(env, fetchImpl, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY || typeof token !== "string" || token.length < 10 || token.length > 2048) return false;
  const body = new URLSearchParams();
  body.set("secret", env.TURNSTILE_SECRET_KEY);
  body.set("response", token);
  if (ip) body.set("remoteip", ip);
  let response;
  try {
    response = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body
    });
  } catch {
    logEvent("turnstile", 0);
    return false;
  }
  if (!response.ok) {
    logEvent("turnstile", response.status);
    return false;
  }
  const result = await response.json().catch(() => null);
  return result?.success === true;
}

async function sendEmail(env, fetchImpl, message) {
  if (!env.RESEND_API_KEY) return "failed";
  let response;
  try {
    response = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json"
      },
      body: JSON.stringify(message)
    });
  } catch {
    logEvent("mail", 0);
    return "failed";
  }
  if (response.ok) return "sent";
  logEvent("mail", response.status);
  const result = await response.json().catch(() => null);
  const name = typeof result?.name === "string" ? result.name : "";
  if (response.status === 429 || quotaNames.has(name)) return "daily_cap";
  return "failed";
}
