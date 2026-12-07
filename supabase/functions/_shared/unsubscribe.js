import { allowOrigin, html, json } from "./http.js";
import { verifyToken } from "./tokens.js";

export async function unsubscribe(request, services) {
  const origin = allowOrigin(request);
  if (request.method === "OPTIONS") return json({ ok: true }, 204, origin);
  if (request.method !== "GET" && request.method !== "POST") return json({ ok: false }, 405, origin);
  const token = new URL(request.url).searchParams.get("token") || "";
  const payload = await verifyToken(token, services.env.TOKEN_SECRET, services.now());
  if (!payload || payload.p !== "unsubscribe" || typeof payload.e !== "string") {
    return request.method === "POST"
      ? json({ ok: false }, 400, origin)
      : html("This unsubscribe link is not valid.", 400, origin);
  }
  try {
    await services.unsubscribe(payload.e);
  } catch {
    return request.method === "POST"
      ? json({ ok: false }, 400, origin)
      : html("This unsubscribe link is not valid.", 400, origin);
  }
  if (request.method === "POST") return json({ ok: true }, 200, origin);
  return html("You are unsubscribed. Newsletter emails will stop. Progress saved in your browser is unchanged.", 200, origin);
}
