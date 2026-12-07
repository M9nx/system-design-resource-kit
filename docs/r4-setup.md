# R4 email setup (free tier only)

The newsletter and “email me my progress” form stay **hidden** until both public build settings below are present. Progress already downloads and copies as a code with no accounts and no server. Do not create a paid Supabase, Resend, or Cloudflare plan. Do not add sign-up or store progress, quiz answers, or lab answers in Supabase.

Region for the database: an EU region. Use **Frankfurt (`eu-central-1`)**, **Ireland (`eu-west-1`)**, or **Paris (`eu-west-3`)**. London and Zurich are grouped as Europe on the Supabase dashboard and are **not** the EU regions this setup uses.

## 1. Supabase project

1. Create a free account at [supabase.com](https://supabase.com) if you do not have one. The free plan allows two active projects.
2. Create a project named something like `system-design-resource-kit`.
3. Choose region **eu-central-1** (or eu-west-1 / eu-west-3). Leave the database password in a password manager. The site never uses it.
4. Stay on the Free plan. Do not enable a spend cap upgrade, custom domain add-on, or Point-in-Time Recovery.
5. Install the Supabase CLI on your machine (`npx supabase --version` is enough). From a checkout of this repo:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

`YOUR_PROJECT_REF` is the 20-character id in the dashboard URL (`https://supabase.com/dashboard/project/YOUR_PROJECT_REF`). `db push` applies `supabase/migrations/20261207120000_r4_email.sql`.

That migration:

- Creates `subscribers` with **only** these columns: `email`, `consent_text_version`, `consent_at`, `purpose`, `created_at`, `confirm_token_hash`, `confirmed_at`, `unsubscribed_at`.
- Turns on row level security and **creates no policies**.
- Revokes table access from `anon`, `authenticated`, and `service_role`. The Edge Functions write through `security definer` functions instead, so a leaked anon key cannot `select`, `insert`, `update`, or `delete`.
- Creates `rate_limits` with **only** `ip_hash` and `day`. `consume_rate_limit` deletes rows older than yesterday (24–48 hours). The raw IP is never a column.
- Creates `daily_sends` (a count, no addresses) and `lab_counts` (`skill_id`, `passed`, `failed` only).

6. Deploy every function **without** JWT verification. There are no user accounts, and the anon key is not shipped in the site. Each function checks Turnstile or a signed token.

```bash
for name in subscribe confirm unsubscribe erase export-progress lab-count keepalive; do
  npx supabase functions deploy "$name" --no-verify-jwt --project-ref YOUR_PROJECT_REF
done
```

`supabase/config.toml` also sets `verify_jwt = false` for those names.

7. Confirm the anon key cannot write. In the dashboard, copy the **anon** key (not the service role) and run:

```bash
curl -sS -o /tmp/subscribers-anon.json -w "%{http_code}" \
  -X POST "https://YOUR_PROJECT_REF.supabase.co/rest/v1/subscribers" \
  -H "apikey: YOUR_ANON_KEY" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email":"nobody@example.com","consent_text_version":"2026-12-07","consent_at":"2026-12-07T00:00:00Z","purpose":"newsletter"}'
```

The status must be **401** or **403** (PostgREST’s body uses SQLSTATE `42501`). It must not be `201`. Repeat with `GET`, `PATCH`, and `DELETE` on `/rest/v1/subscribers`. None of them may return a row.

Do **not** put the anon key or the service role key in the website, GitHub Actions variables, or this repo.

### Supabase secrets

Dashboard → Edge Functions → Secrets, or:

```bash
npx supabase secrets set --project-ref YOUR_PROJECT_REF \
  RESEND_API_KEY='re_REPLACE_ME' \
  TURNSTILE_SECRET_KEY='REPLACE_ME' \
  TOKEN_SECRET='REPLACE_WITH_A_LONG_RANDOM_STRING' \
  RATE_LIMIT_SALT='REPLACE_WITH_A_DIFFERENT_LONG_RANDOM_STRING' \
  EMAIL_FROM='System Design Resource Kit <newsletter@system-design.site>' \
  SITE_FUNCTIONS_URL='https://YOUR_PROJECT_REF.supabase.co/functions/v1' \
  KEEPALIVE_TOKEN='REPLACE_WITH_A_THIRD_LONG_RANDOM_STRING' \
  DAILY_SEND_CAP='100'
```

| Secret | Where it comes from | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | Resend → API Keys | Free tier. Sending is HTTPS, not SMTP. |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile → your widget → Secret key | Server only. |
| `TOKEN_SECRET` | You generate it | HMAC for confirm-step, unsubscribe, and erasure links. |
| `RATE_LIMIT_SALT` | You generate it | Mixed into the IP hash. The raw IP is not stored. |
| `EMAIL_FROM` | A sender on the verified domain | Must match a Resend-verified address. |
| `SITE_FUNCTIONS_URL` | `https://YOUR_PROJECT_REF.supabase.co/functions/v1` | Used inside emails. No trailing path beyond `v1`. |
| `KEEPALIVE_TOKEN` | You generate it | Same value as the GitHub secret below. |
| `DAILY_SEND_CAP` | `100` | Resend’s free daily cap. The UI then says to try tomorrow or download the file. |

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are injected by Supabase. Do not copy the service role key into GitHub.

Generate the three random strings locally, for example `openssl rand -base64 32`. They are not account passwords for learners.

## 2. Resend

1. Create a free Resend account. Stay on the free plan: **3,000 emails / month** and **100 / day**. Do not add a card for a paid plan.
2. Add the domain `system-design.site`. Resend shows the DNS records it wants. Copy those. The DKIM value is generated per account, so the table below uses placeholders where Resend fills them in.
3. Create an API key and store it as `RESEND_API_KEY`.
4. Use a from address on that domain, such as `newsletter@system-design.site`.

Resend stores message content in the **United States** for up to 30 days. Say that on the privacy page (the page in this repo already does). There is no public API to delete one recipient’s message; for an erasure request, also ask Resend support to purge that message.

## 3. Cloudflare Turnstile

1. Create a free Cloudflare account if needed. Turnstile’s free plan is enough (no paid CAPTCHA plan).
2. Turnstile → Add widget. Widget mode: managed. Hostnames: `system-design.site`. Add `127.0.0.1` only if you want to try the form locally.
3. The **site key** is public. It becomes `PUBLIC_TURNSTILE_SITE_KEY`.
4. The **secret key** becomes the Supabase secret `TURNSTILE_SECRET_KEY`. It must not go in the website or in a `PUBLIC_` variable.

## 4. DNS on system-design.site

GitHub Pages already serves the site. **Do not replace** the apex records that point the website at GitHub Pages. Add mail records beside them.

Resend’s domain screen is the source of truth. After you add `system-design.site`, copy every row it shows. The usual shape is:

| Type | Host | Value | Purpose |
| --- | --- | --- | --- |
| TXT | `resend._domainkey` | `PLACEHOLDER_DKIM_FROM_RESEND` | DKIM. Resend generates this. It looks like `p=MIGfMA0GCSqGSIb3…`. |
| MX | `send` | `PLACEHOLDER_MX_FROM_RESEND` (priority 10) | Bounce handling. Often `feedback-smtp.<region>.amazonses.com`. |
| TXT | `send` | `v=spf1 include:amazonses.com ~all` | SPF for the return path. Use the exact TXT Resend shows if it differs. |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:dmarc@system-design.site; adkim=s; aspf=s` | DMARC. `p=none` is enough at this volume. Replace the rua mailbox with one you can read. |

Wait until Resend shows the domain as verified. Send one test message to yourself and check Gmail or Yahoo “show original” for SPF pass, DKIM pass, and DMARC pass.

If the site’s DNS host is Cloudflare, add the records there and leave the GitHub Pages proxy records alone. Turnstile does not need a DNS record for the widget; the widget loads from `challenges.cloudflare.com`.

## 5. GitHub repository settings

Repository → Settings → Secrets and variables → Actions.

**Variables** (public build settings, not secrets):

| Name | Value |
| --- | --- |
| `PUBLIC_SUPABASE_FUNCTIONS_URL` | `https://YOUR_PROJECT_REF.supabase.co/functions/v1` |
| `PUBLIC_TURNSTILE_SITE_KEY` | the Turnstile site key |

The Pages workflow already passes those variables into the build. If either one is missing or is not an `https://….supabase.co/functions/v1` URL, the build keeps the email UI off and does not add Turnstile or Supabase to the Content Security Policy.

**Secrets:**

| Name | Value |
| --- | --- |
| `SUPABASE_KEEPALIVE_URL` | `https://YOUR_PROJECT_REF.supabase.co/functions/v1/keepalive` |
| `SUPABASE_KEEPALIVE_TOKEN` | the same string as Supabase secret `KEEPALIVE_TOKEN` |

`.github/workflows/supabase-keepalive.yml` runs daily. If either secret is missing, the job prints a line and exits 0. It does not fail and it does not call Supabase.

After the variables are saved, re-run the **Publish study kit** workflow (or push a commit). The next Pages deploy is what turns the form on. Until that deploy, [system-design.site](https://system-design.site/) keeps the download / copy / import tools only.

## 6. What learners can do after that

- Newsletter box is unticked. Ticking it, entering an email, and passing Turnstile sends **only** a confirm message. Newsletters go only to rows with `confirmed_at` set and `unsubscribed_at` empty. The only newsletter builder in this repo adds a visible unsubscribe link plus `List-Unsubscribe` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`.
- “Email me my progress” opens **Send to this address?** and does not send until the learner confirms. The function also refuses a direct call that has no confirm token. The message is transactional, contains phase and skill flags and timestamps only, and does not insert a subscriber row.
- Unsubscribe is the link in the email. No login. A second click does not change the timestamp.
- The privacy page can delete the row. The learner’s `localStorage` stays on their device. Also ask Resend to purge the message.
- A finished coding check may send `{ skillId, pass }` only, and only when the form is switched on. No source code and no IP column.

## 7. Free-project pause

Supabase may pause a free project after about a week without database activity. The daily keep-alive calls `keepalive_ping()` (`select 1`) so the project is less likely to go quiet. Supabase does **not** promise that a scheduled HTTP ping counts as the activity that prevents a pause. If the form starts returning a server error, open the project in the Supabase dashboard and restore it. Restores are available for up to a year on the free plan. Do not upgrade to a paid plan to avoid the pause.

## 8. Checks to run on a staging project before production

Use a second free project as staging if you still have a free-project slot (paused projects do not count toward the limit of two). Point the GitHub variables at staging first, deploy Pages, then repeat against production.

| ID | What to do |
| --- | --- |
| R4-1 | With the variables unset, `#progress` still downloads, copies a code, and imports. No request leaves the browser. |
| R4-2 | The anon-key `curl` above is not `201` for POST, and GET/PATCH/DELETE return no emails. |
| R4-3 | Subscribe with no Turnstile token, with a used token, with the company-website field filled, or with the box unticked. No new row. |
| R4-4 | The box starts unticked. Before the confirm link is opened, the only email is the confirm message, and `confirmed_at` is null. |
| R4-5 | Cancel **Send to this address?** Nothing is sent. `POST /export-progress` with `action: "send"` and no `confirmToken` sends nothing. |
| R4-6 | The message subject contains “transactional”, the attachment is flags and timestamps, and the recipient is the address typed in that session. |
| R4-7 | Exporting does not insert into `subscribers`. |
| R4-8 | `\d public.subscribers` shows only the eight columns listed above. |
| R4-9 | Open the unsubscribe link with no session. Open it again. `unsubscribed_at` stays the same. |
| R4-10 | A newsletter built with `buildNewsletterEmail` has the visible link and both headers. The export subject is transactional. |
| R4-11 | Erase from `#privacy`. The row is gone. `localStorage` in that browser is still there. |
| R4-12 | The 101st send in a UTC day returns “Try again tomorrow or download the file.” The page does not become an error page. |
| R4-13 | Function logs for a test signup do not contain the email address. |
| R4-14 | A received message shows SPF, DKIM, and DMARC pass. `#privacy` lists the fields and the EU / US split. |
| R4-15 | Optional: leave staging idle or rely on the keep-alive. If a pause warning arrives, restore from the dashboard. |
| R4-16 | After a coding check, the lab request body is only `skillId` and `pass`. `lab_counts` has no IP column. |
