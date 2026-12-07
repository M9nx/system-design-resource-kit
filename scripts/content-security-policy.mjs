// Page meta policy for GitHub Pages (no per-file response headers).
// unsafe-inline covers the footer and request-lab scripts, style attributes
// written into lesson markup, and the sandboxed coding frame, which inherits
// this policy. unsafe-eval covers that frame's JavaScript runner (new Function).
// Skulpt evaluates Python inside the same-origin coding worker.
// Turnstile and the Supabase functions origin are added only when both public
// build settings are present. No other host is added.

export function supabaseFunctionsOrigin(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return "";
  }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return "";
  if (!/^[a-z0-9]{15,40}\.supabase\.co$/.test(url.hostname)) return "";
  if (url.pathname.replace(/\/+$/, "") !== "/functions/v1") return "";
  return url.origin;
}

export function functionsBaseUrl(value) {
  const origin = supabaseFunctionsOrigin(value);
  return origin ? `${origin}/functions/v1` : "";
}

export function turnstileSiteKey(value) {
  if (typeof value !== "string") return "";
  const key = value.trim();
  return /^[A-Za-z0-9_-]{10,200}$/.test(key) ? key : "";
}

export function contentSecurityPolicyFor(env = {}) {
  const connect = ["'self'", "https://api.github.com"];
  const script = ["'self'", "'unsafe-inline'", "'unsafe-eval'"];
  const frame = ["'self'", "blob:"];
  const origin = supabaseFunctionsOrigin(env.PUBLIC_SUPABASE_FUNCTIONS_URL);
  const siteKey = turnstileSiteKey(env.PUBLIC_TURNSTILE_SITE_KEY);
  if (origin && siteKey) {
    connect.push(origin, "https://challenges.cloudflare.com");
    script.push("https://challenges.cloudflare.com");
    frame.push("https://challenges.cloudflare.com");
  }
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    `script-src ${script.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${connect.join(" ")}`,
    "worker-src 'self' blob:",
    `frame-src ${frame.join(" ")}`,
    "manifest-src 'self'",
    "form-action 'self'"
  ].join("; ");
}

export const contentSecurityPolicy = contentSecurityPolicyFor(process.env);

export function injectContentSecurityPolicy(html) {
  if (html.includes("Content-Security-Policy")) return html;
  const meta = `<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}">`;
  const updated = html.replace("<head>", `<head>\n  ${meta}`);
  if (updated === html) throw new Error("Could not find <head> for the Content Security Policy.");
  return updated;
}
