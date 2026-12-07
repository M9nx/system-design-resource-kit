import { sha256Hex } from "./bytes.js";
import { allowOrigin, html } from "./http.js";

export async function confirm(request, services) {
  const origin = allowOrigin(request);
  if (request.method !== "GET") return html("Open the confirmation link from the email.", 405, origin);
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token || token.length > 400) return html("This confirmation link is not valid.", 400, origin);
  try {
    const found = await services.confirmByHash(await sha256Hex(token));
    if (!found) return html("This confirmation link is not valid.", 400, origin);
    return html("Your subscription is confirmed. You can unsubscribe from any newsletter in one click.", 200, origin);
  } catch {
    return html("This confirmation link is not valid.", 400, origin);
  }
}
