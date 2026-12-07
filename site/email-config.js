"use strict";
// The Pages build replaces the published copy of this file when
// PUBLIC_SUPABASE_FUNCTIONS_URL and PUBLIC_TURNSTILE_SITE_KEY are both set.
// Until then the email UI stays off and this file sends nothing.
globalThis.emailConfig = Object.freeze({
  "enabled": false,
  "functionsUrl": "",
  "turnstileSiteKey": ""
});
