export function readFunctionEnv() {
  const read = name => Deno.env.get(name) ?? "";
  return {
    TOKEN_SECRET: read("TOKEN_SECRET"),
    RATE_LIMIT_SALT: read("RATE_LIMIT_SALT"),
    EMAIL_FROM: read("EMAIL_FROM"),
    SITE_FUNCTIONS_URL: read("SITE_FUNCTIONS_URL"),
    TURNSTILE_SECRET_KEY: read("TURNSTILE_SECRET_KEY"),
    RESEND_API_KEY: read("RESEND_API_KEY"),
    SUPABASE_URL: read("SUPABASE_URL"),
    SUPABASE_SERVICE_ROLE_KEY: read("SUPABASE_SERVICE_ROLE_KEY"),
    KEEPALIVE_TOKEN: read("KEEPALIVE_TOKEN"),
    DAILY_SEND_CAP: read("DAILY_SEND_CAP")
  };
}
