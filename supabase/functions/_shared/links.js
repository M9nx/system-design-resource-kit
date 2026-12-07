import { signToken } from "./tokens.js";

export function functionsBase(env) {
  return String(env.SITE_FUNCTIONS_URL || "").replace(/\/$/, "");
}

export async function signedLink(env, purpose, email, nowMs, lifetimeSeconds) {
  const token = await signToken({
    e: email,
    p: purpose,
    exp: Math.floor(nowMs / 1000) + lifetimeSeconds
  }, env.TOKEN_SECRET);
  const path = purpose === "export" ? "export-progress" : purpose;
  return `${functionsBase(env)}/${path}?token=${encodeURIComponent(token)}`;
}
