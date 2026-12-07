import {
  allowOrigin,
  clientIp,
  empty,
  honeypotFilled,
  html,
  json,
  normalizeEmail,
  readJson
} from "./http.js";
import { verifyToken } from "./tokens.js";

const erased = "If that address was on the newsletter list, the row has been deleted. Progress in your browser stays on your device.";

export async function erase(request, services) {
  const origin = allowOrigin(request);
  if (request.method === "OPTIONS") return empty(204, origin);
  if (request.method === "GET") {
    const token = new URL(request.url).searchParams.get("token") || "";
    const payload = await verifyToken(token, services.env.TOKEN_SECRET, services.now());
    if (!payload || payload.p !== "erase" || typeof payload.e !== "string") {
      return html("This erasure link is not valid.", 400, origin);
    }
    try {
      await services.deleteSubscriber(payload.e);
    } catch {
      return html("This erasure link is not valid.", 400, origin);
    }
    return html(erased, 200, origin);
  }
  if (request.method !== "POST") return json({ ok: false }, 405, origin);
  const body = await readJson(request, 8000);
  if (!body || typeof body !== "object") return json({ ok: false }, 400, origin);
  if (honeypotFilled(body)) return json({ ok: true, message: erased }, 200, origin);
  const email = normalizeEmail(body.email);
  if (!email || typeof body.turnstileToken !== "string" || !body.turnstileToken) return json({ ok: false }, 400, origin);
  try {
    const allowed = await services.rateLimit(clientIp(request), "erase");
    if (!allowed) return json({ ok: true, message: erased }, 200, origin);
    if (!await services.verifyTurnstile(body.turnstileToken, clientIp(request))) return json({ ok: false }, 400, origin);
    await services.deleteSubscriber(email);
    return json({ ok: true, message: erased }, 200, origin);
  } catch {
    return json({ ok: false, message: "The request could not be completed." }, 200, origin);
  }
}
