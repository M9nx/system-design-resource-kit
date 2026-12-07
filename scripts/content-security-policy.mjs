// Page meta policy for GitHub Pages (no per-file response headers).
// unsafe-inline covers the footer and request-lab scripts, style attributes
// written into lesson markup, and the sandboxed coding frame, which inherits
// this policy. unsafe-eval covers that frame's JavaScript runner (new Function).
// Skulpt evaluates Python inside the same-origin coding worker.
export const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://api.github.com",
  "worker-src 'self' blob:",
  "frame-src 'self' blob:",
  "manifest-src 'self'",
  "form-action 'self'"
].join("; ");

export function injectContentSecurityPolicy(html) {
  if (html.includes("Content-Security-Policy")) return html;
  const meta = `<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}">`;
  const updated = html.replace("<head>", `<head>\n  ${meta}`);
  if (updated === html) throw new Error("Could not find <head> for the Content Security Policy.");
  return updated;
}
