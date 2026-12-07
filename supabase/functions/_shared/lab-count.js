import { allowOrigin, empty, json, readJson } from "./http.js";

export async function labCount(request, services) {
  const origin = allowOrigin(request);
  if (request.method === "OPTIONS") return empty(204, origin);
  if (request.method !== "POST") return json({ ok: false }, 405, origin);
  const body = await readJson(request, 1000);
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ ok: false }, 400, origin);
  const keys = Object.keys(body);
  if (keys.length !== 2 || !Object.hasOwn(body, "skillId") || !Object.hasOwn(body, "pass")) {
    return json({ ok: false }, 400, origin);
  }
  if (!Number.isInteger(body.skillId) || body.skillId < 1 || body.skillId > 100000) return json({ ok: false }, 400, origin);
  if (typeof body.pass !== "boolean") return json({ ok: false }, 400, origin);
  try {
    await services.recordLab(body.skillId, body.pass);
  } catch {
    return json({ ok: false }, 400, origin);
  }
  return json({ ok: true }, 200, origin);
}
