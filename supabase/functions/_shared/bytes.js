const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

export function utf8Bytes(text) {
  return new TextEncoder().encode(text);
}

export function encodeBase64Url(bytes) {
  let output = "";
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index];
    const second = index + 1 < bytes.length ? bytes[index + 1] : 0;
    const third = index + 2 < bytes.length ? bytes[index + 2] : 0;
    const triple = (first << 16) | (second << 8) | third;
    output += alphabet[(triple >> 18) & 63] + alphabet[(triple >> 12) & 63];
    if (index + 1 < bytes.length) output += alphabet[(triple >> 6) & 63];
    if (index + 2 < bytes.length) output += alphabet[triple & 63];
  }
  return output;
}

export function encodeBase64(bytes) {
  const standard = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let output = "";
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index];
    const second = index + 1 < bytes.length ? bytes[index + 1] : 0;
    const third = index + 2 < bytes.length ? bytes[index + 2] : 0;
    const triple = (first << 16) | (second << 8) | third;
    output += standard[(triple >> 18) & 63] + standard[(triple >> 12) & 63];
    output += index + 1 < bytes.length ? standard[(triple >> 6) & 63] : "=";
    output += index + 2 < bytes.length ? standard[triple & 63] : "=";
  }
  return output;
}

export function decodeBase64Url(text) {
  if (!text || text.length % 4 === 1 || /[^A-Za-z0-9_-]/.test(text)) return null;
  const bytes = [];
  for (let index = 0; index < text.length; index += 4) {
    const chunk = text.slice(index, index + 4);
    const values = [...chunk].map(char => alphabet.indexOf(char));
    if (values.some(value => value < 0)) return null;
    const triple = (values[0] << 18) | ((values[1] ?? 0) << 12) | ((values[2] ?? 0) << 6) | (values[3] ?? 0);
    bytes.push((triple >> 16) & 255);
    if (chunk.length > 2) bytes.push((triple >> 8) & 255);
    if (chunk.length > 3) bytes.push(triple & 255);
  }
  return new Uint8Array(bytes);
}

export function utf8Text(bytes) {
  return new TextDecoder().decode(bytes);
}

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", utf8Bytes(text));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function hmacBase64Url(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    utf8Bytes(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, utf8Bytes(message));
  return encodeBase64Url(new Uint8Array(signature));
}

export function safeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return diff === 0;
}

export function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return encodeBase64Url(bytes);
}

export async function rateHash(salt, bucket, ip) {
  return sha256Hex(`${salt}|${bucket}|${ip || "unknown"}`);
}
