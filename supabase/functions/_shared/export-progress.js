import {
  DAILY_CAP_MESSAGE,
  allowOrigin,
  clientIp,
  empty,
  honeypotFilled,
  json,
  normalizeEmail,
  readJson
} from "./http.js";
import { buildExportEmail, progressFlagsOnly } from "./mail.js";
import { signToken, verifyToken } from "./tokens.js";

export async function exportProgress(request, services) {
  const origin = allowOrigin(request);
  if (request.method === "OPTIONS") return empty(204, origin);
  if (request.method !== "POST") return json({ ok: false }, 405, origin);
  const body = await readJson(request, 256000);
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ ok: false }, 400, origin);
  if (honeypotFilled(body)) return json({ ok: true }, 200, origin);
  const email = normalizeEmail(body.email);
  if (!email) return json({ ok: false }, 400, origin);
  try {
    if (body.action === "prepare") return prepare(request, services, origin, email, body);
    if (body.action !== "send" || typeof body.confirmToken !== "string" || !body.confirmToken) {
      return json({ ok: false, error: "Confirm before sending." }, 400, origin);
    }
    const payload = await verifyToken(body.confirmToken, services.env.TOKEN_SECRET, services.now());
    if (!payload || payload.p !== "export" || payload.e !== email) {
      return json({ ok: false, error: "Confirm before sending." }, 400, origin);
    }
    const progress = progressFlagsOnly(body.progress);
    if (!progress) return json({ ok: false }, 400, origin);
    const reserved = await services.reserveSend();
    if (!reserved) return json({ ok: false, code: "daily_cap", message: DAILY_CAP_MESSAGE }, 200, origin);
    const sent = await services.sendEmail(buildExportEmail({
      from: services.env.EMAIL_FROM,
      to: email,
      progress
    }));
    if (sent === "daily_cap") return json({ ok: false, code: "daily_cap", message: DAILY_CAP_MESSAGE }, 200, origin);
    if (sent !== "sent") return json({ ok: false, message: "The message could not be sent. Download the file instead." }, 200, origin);
    return json({ ok: true }, 200, origin);
  } catch {
    return json({ ok: false, message: "The message could not be sent. Download the file instead." }, 200, origin);
  }
}

async function prepare(request, services, origin, email, body) {
  if (typeof body.turnstileToken !== "string" || !body.turnstileToken) return json({ ok: false }, 400, origin);
  const allowed = await services.rateLimit(clientIp(request), "export");
  if (!allowed) return json({ ok: false, code: "daily_cap", message: DAILY_CAP_MESSAGE }, 200, origin);
  const person = await services.verifyTurnstile(body.turnstileToken, clientIp(request));
  if (!person) return json({ ok: false }, 400, origin);
  const confirmToken = await signToken({
    e: email,
    p: "export",
    exp: Math.floor(services.now() / 1000) + 15 * 60
  }, services.env.TOKEN_SECRET);
  return json({ ok: true, confirmToken }, 200, origin);
}
