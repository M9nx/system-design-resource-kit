import { decodeBase64Url, encodeBase64Url, hmacBase64Url, safeEqual, utf8Bytes, utf8Text } from "./bytes.js";

export async function signToken(payload, secret) {
  const body = encodeBase64Url(utf8Bytes(JSON.stringify(payload)));
  const signature = await hmacBase64Url(secret, body);
  return `${body}.${signature}`;
}

export async function verifyToken(token, secret, nowMs) {
  if (typeof token !== "string" || typeof secret !== "string" || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const expected = await hmacBase64Url(secret, parts[0]);
  if (!safeEqual(expected, parts[1])) return null;
  const bytes = decodeBase64Url(parts[0]);
  if (!bytes) return null;
  let payload;
  try {
    payload = JSON.parse(utf8Text(bytes));
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object" || typeof payload.exp !== "number") return null;
  if (payload.exp * 1000 < nowMs) return null;
  return payload;
}
