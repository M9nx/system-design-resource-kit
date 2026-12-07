import { sha256Hex } from "./bytes.js";
import {
  CONSENT_VERSION,
  DAILY_CAP_MESSAGE,
  allowOrigin,
  clientIp,
  empty,
  honeypotFilled,
  json,
  normalizeEmail,
  readJson
} from "./http.js";
import { signedLink } from "./links.js";
import { buildConfirmEmail } from "./mail.js";

const subscriberColumns = [
  "email",
  "consent_text_version",
  "consent_at",
  "purpose",
  "confirm_token_hash",
  "confirmed_at",
  "unsubscribed_at"
];

export async function subscribe(request, services) {
  const origin = allowOrigin(request);
  if (request.method === "OPTIONS") return empty(204, origin);
  if (request.method !== "POST") return json({ ok: false }, 405, origin);
  const body = await readJson(request, 8000);
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ ok: false }, 400, origin);
  if (honeypotFilled(body)) return json({ ok: true }, 200, origin);
  if (body.newsletter !== true) return json({ ok: false, error: "Newsletter consent is required." }, 400, origin);
  const email = normalizeEmail(body.email);
  if (!email || body.consentTextVersion !== CONSENT_VERSION) return json({ ok: false }, 400, origin);
  if (typeof body.turnstileToken !== "string" || !body.turnstileToken) return json({ ok: false }, 400, origin);
  try {
    const allowed = await services.rateLimit(clientIp(request), "subscribe");
    if (!allowed) return json({ ok: true }, 200, origin);
    const person = await services.verifyTurnstile(body.turnstileToken, clientIp(request));
    if (!person) return json({ ok: false }, 400, origin);
    const existing = await services.findSubscriber(email);
    if (existing?.confirmed_at && !existing.unsubscribed_at) return json({ ok: true }, 200, origin);
    const token = services.randomToken();
    const row = {
      email,
      consent_text_version: CONSENT_VERSION,
      consent_at: new Date(services.now()).toISOString(),
      purpose: "newsletter",
      confirm_token_hash: await sha256Hex(token),
      confirmed_at: null,
      unsubscribed_at: null
    };
    if (Object.keys(row).some(key => !subscriberColumns.includes(key))) return json({ ok: false }, 400, origin);
    await services.saveSubscriber(row);
    const confirmUrl = `${String(services.env.SITE_FUNCTIONS_URL || "").replace(/\/$/, "")}/confirm?token=${encodeURIComponent(token)}`;
    const unsubscribeUrl = await signedLink(services.env, "unsubscribe", email, services.now(), 365 * 24 * 60 * 60);
    const sent = await services.sendEmail(buildConfirmEmail({
      from: services.env.EMAIL_FROM,
      to: email,
      confirmUrl,
      unsubscribeUrl
    }));
    if (sent === "daily_cap") return json({ ok: false, code: "daily_cap", message: DAILY_CAP_MESSAGE }, 200, origin);
    if (sent !== "sent") return json({ ok: false, message: "The message could not be sent." }, 200, origin);
    return json({ ok: true }, 200, origin);
  } catch {
    return json({ ok: false, message: "The message could not be sent." }, 200, origin);
  }
}
