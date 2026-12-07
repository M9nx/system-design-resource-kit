-- Option B: Edge Functions use the service role. anon and authenticated have no
-- table privileges and no policies, so the public key cannot read or write.

create table public.subscribers (
  email text primary key,
  consent_text_version text not null,
  consent_at timestamptz not null,
  purpose text not null,
  created_at timestamptz not null default now(),
  confirm_token_hash text,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  constraint subscribers_email_shape check (
    char_length(email) <= 254
    and email = lower(email)
    and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint subscribers_purpose_newsletter check (purpose = 'newsletter'),
  constraint subscribers_consent_version check (char_length(consent_text_version) between 1 and 40)
);

comment on table public.subscribers is
  'Newsletter consent only. Columns are exactly email, consent_text_version, consent_at, purpose, created_at, confirm_token_hash, confirmed_at, unsubscribed_at. No progress, answers, IP, user agent, or device id.';

create table public.rate_limits (
  ip_hash text not null,
  day date not null,
  constraint rate_limits_hash_shape check (ip_hash ~ '^[0-9a-f]{64}$')
);

comment on table public.rate_limits is
  'Hashed IP and UTC day only. Rows are deleted after 24 to 48 hours. The raw IP is not stored.';

create index rate_limits_day_idx on public.rate_limits (day);
create index rate_limits_lookup_idx on public.rate_limits (ip_hash, day);

create table public.daily_sends (
  day date primary key,
  sends integer not null check (sends >= 0)
);

comment on table public.daily_sends is
  'Count of emails sent on a UTC day. No email address is stored.';

create table public.lab_counts (
  skill_id integer primary key check (skill_id between 1 and 100000),
  passed integer not null default 0 check (passed >= 0),
  failed integer not null default 0 check (failed >= 0)
);

comment on table public.lab_counts is
  'Anonymous lab totals: a skill id and pass or fail counts. No IP, email, or answers.';

alter table public.subscribers enable row level security;
alter table public.subscribers force row level security;
alter table public.rate_limits enable row level security;
alter table public.rate_limits force row level security;
alter table public.daily_sends enable row level security;
alter table public.daily_sends force row level security;
alter table public.lab_counts enable row level security;
alter table public.lab_counts force row level security;

revoke all on table public.subscribers from public, anon, authenticated, service_role;
revoke all on table public.rate_limits from public, anon, authenticated, service_role;
revoke all on table public.daily_sends from public, anon, authenticated, service_role;
revoke all on table public.lab_counts from public, anon, authenticated, service_role;

-- No policies. Direct REST access is denied for anon. Functions below are security definer.

create or replace function public.subscriber_status(address text)
returns table (confirmed_at timestamptz, unsubscribed_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select confirmed_at, unsubscribed_at
  from public.subscribers
  where email = lower(btrim(address));
$$;

create or replace function public.save_subscriber(
  address text,
  consent_version text,
  consent_time timestamptz,
  token_hash text
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  clean text := lower(btrim(address));
begin
  if consent_version is distinct from '2026-12-07'
     or token_hash is null
     or token_hash !~ '^[0-9a-f]{64}$'
     or consent_time is null then
    raise exception 'invalid subscriber';
  end if;
  if clean is null
     or char_length(clean) > 254
     or clean !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'invalid subscriber';
  end if;
  insert into public.subscribers (
    email, consent_text_version, consent_at, purpose, confirm_token_hash, confirmed_at, unsubscribed_at
  ) values (
    clean, consent_version, consent_time, 'newsletter', token_hash, null, null
  )
  on conflict (email) do update
    set consent_text_version = excluded.consent_text_version,
        consent_at = excluded.consent_at,
        purpose = 'newsletter',
        confirm_token_hash = excluded.confirm_token_hash,
        confirmed_at = null,
        unsubscribed_at = null
    where public.subscribers.confirmed_at is null
       or public.subscribers.unsubscribed_at is not null;
end;
$$;

create or replace function public.confirm_subscriber(token_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if token_hash is null or token_hash !~ '^[0-9a-f]{64}$' then
    return false;
  end if;
  update public.subscribers
    set confirmed_at = coalesce(confirmed_at, now())
    where confirm_token_hash = token_hash;
  return found;
end;
$$;

create or replace function public.unsubscribe_subscriber(address text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.subscribers
    set unsubscribed_at = coalesce(unsubscribed_at, now())
    where email = lower(btrim(address));
end;
$$;

create or replace function public.delete_subscriber(address text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.subscribers
    where email = lower(btrim(address));
end;
$$;

create or replace function public.consume_rate_limit(hash text, max_hits integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  today date := (timezone('utc', now()))::date;
  hits integer;
begin
  if hash is null or hash !~ '^[0-9a-f]{64}$' or max_hits is null or max_hits < 1 then
    return false;
  end if;
  delete from public.rate_limits where day < today - 1;
  select count(*) into hits
    from public.rate_limits
    where ip_hash = hash and day = today;
  if hits >= max_hits then
    return false;
  end if;
  insert into public.rate_limits (ip_hash, day) values (hash, today);
  return true;
end;
$$;

create or replace function public.reserve_daily_send(cap integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_sends integer;
begin
  if cap is null or cap < 1 then
    return false;
  end if;
  insert into public.daily_sends as tally (day, sends)
  values ((timezone('utc', now()))::date, 1)
  on conflict (day) do update
    set sends = tally.sends + 1
    where tally.sends < reserve_daily_send.cap
  returning sends into updated_sends;
  return updated_sends is not null;
end;
$$;

create or replace function public.record_lab_count(skill integer, did_pass boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if skill is null or skill < 1 or skill > 100000 or did_pass is null then
    raise exception 'invalid lab count';
  end if;
  insert into public.lab_counts as counts (skill_id, passed, failed)
  values (
    skill,
    case when did_pass then 1 else 0 end,
    case when did_pass then 0 else 1 end
  )
  on conflict (skill_id) do update
    set passed = counts.passed + excluded.passed,
        failed = counts.failed + excluded.failed;
end;
$$;

create or replace function public.keepalive_ping()
returns integer
language sql
security definer
set search_path = public
as $$
  select 1;
$$;

revoke all on function public.subscriber_status(text) from public, anon, authenticated;
revoke all on function public.save_subscriber(text, text, timestamptz, text) from public, anon, authenticated;
revoke all on function public.confirm_subscriber(text) from public, anon, authenticated;
revoke all on function public.unsubscribe_subscriber(text) from public, anon, authenticated;
revoke all on function public.delete_subscriber(text) from public, anon, authenticated;
revoke all on function public.consume_rate_limit(text, integer) from public, anon, authenticated;
revoke all on function public.reserve_daily_send(integer) from public, anon, authenticated;
revoke all on function public.record_lab_count(integer, boolean) from public, anon, authenticated;
revoke all on function public.keepalive_ping() from public, anon, authenticated;

grant execute on function public.subscriber_status(text) to service_role;
grant execute on function public.save_subscriber(text, text, timestamptz, text) to service_role;
grant execute on function public.confirm_subscriber(text) to service_role;
grant execute on function public.unsubscribe_subscriber(text) to service_role;
grant execute on function public.delete_subscriber(text) to service_role;
grant execute on function public.consume_rate_limit(text, integer) to service_role;
grant execute on function public.reserve_daily_send(integer) to service_role;
grant execute on function public.record_lab_count(integer, boolean) to service_role;
grant execute on function public.keepalive_ping() to service_role;
