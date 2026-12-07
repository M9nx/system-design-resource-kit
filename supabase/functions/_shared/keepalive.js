import { allowOrigin, json, logEvent } from "./http.js";

export async function keepalive(request, services) {
  const origin = allowOrigin(request);
  if (request.method !== "POST") return json({ ok: false }, 405, origin);
  const expected = services.env.KEEPALIVE_TOKEN || "";
  const header = request.headers.get("authorization") || "";
  if (!expected || header !== `Bearer ${expected}`) return json({ ok: false }, 401, origin);
  try {
    await services.ping();
    logEvent("keepalive", 200);
    return json({ ok: true }, 200, origin);
  } catch {
    logEvent("keepalive", 503);
    return json({ ok: false }, 503, origin);
  }
}
