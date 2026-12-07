export const DAILY_CAP_MESSAGE = "Try again tomorrow or download the file.";
export const CONSENT_VERSION = "2026-12-07";

const allowedOrigins = new Set([
  "https://system-design.site",
  "http://127.0.0.1:8771",
  "http://127.0.0.1:8772",
  "http://localhost:8771",
  "http://localhost:8772"
]);

const logEvents = new Set(["rest", "mail", "turnstile", "keepalive"]);

export function allowOrigin(request) {
  const origin = request.headers.get("origin");
  if (origin && allowedOrigins.has(origin)) return origin;
  return "https://system-design.site";
}

export function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders(origin, "application/json; charset=utf-8")
  });
}

export function html(message, status, origin) {
  const safe = escapeHtml(message);
  const page = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe}</title><p>${safe}</p>`;
  return new Response(page, {
    status,
    headers: corsHeaders(origin, "text/html; charset=utf-8")
  });
}

export function empty(status, origin) {
  return new Response(null, { status, headers: corsHeaders(origin, "text/plain; charset=utf-8") });
}

function corsHeaders(origin, contentType) {
  return {
    "content-type": contentType,
    "cache-control": "no-store",
    "access-control-allow-origin": origin || "https://system-design.site",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    vary: "Origin"
  };
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

export async function readJson(request, maxBytes) {
  const length = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(length) && length > maxBytes) return null;
  const type = request.headers.get("content-type") || "";
  if (!type.includes("application/json")) return null;
  try {
    const text = await request.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("cf-connecting-ip")?.trim() || "";
}

export function honeypotFilled(body) {
  if (!body || typeof body !== "object") return false;
  const value = body.company_website;
  if (typeof value === "string") return value.trim() !== "";
  return value != null;
}

export function normalizeEmail(value) {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  if (email.length < 3 || email.length > 254) return "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "";
  if (/[,"()\\]/.test(email)) return "";
  return email;
}

export function logEvent(event, status) {
  if (!logEvents.has(event) || !Number.isInteger(status)) return;
  console.log(JSON.stringify({ event, status }));
}
