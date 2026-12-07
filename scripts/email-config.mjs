import { functionsBaseUrl, turnstileSiteKey } from "./content-security-policy.mjs";

export function emailConfigSource(env = {}) {
  const functionsUrl = functionsBaseUrl(env.PUBLIC_SUPABASE_FUNCTIONS_URL);
  const siteKey = turnstileSiteKey(env.PUBLIC_TURNSTILE_SITE_KEY);
  const enabled = Boolean(functionsUrl && siteKey);
  const config = {
    enabled,
    functionsUrl: enabled ? functionsUrl : "",
    turnstileSiteKey: enabled ? siteKey : ""
  };
  return `"use strict";\nglobalThis.emailConfig = Object.freeze(${JSON.stringify(config, null, 2)});\n`;
}
