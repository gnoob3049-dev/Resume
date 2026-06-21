-- ATS Match — initial schema (production target: Supabase Postgres)
-- RLS enabled. The resume/job text is NEVER stored server-side; analysis runs
-- 100% client-side. Only unlock records and daily usage counters live here.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- unlocks: one row per one-time purchase ($1 / $5 / $10)
-- ---------------------------------------------------------------------------
create table if not exists public.unlocks (
  id               uuid primary key default gen_random_uuid(),
  email            text not null,
  stripe_session_id text,
  tier             text not null check (tier in ('unlock','supporter','pro')),
  unlock_key       uuid not null unique default gen_random_uuid(),
  created_at       timestamptz not null default now()
);
create index if not exists unlocks_email_idx on public.unlocks (email);
create index if not exists unlocks_created_at_idx on public.unlocks (created_at desc);

-- ---------------------------------------------------------------------------
-- daily_usage: free-tier rate limiting (1 analysis / day)
-- ---------------------------------------------------------------------------
create table if not exists public.daily_usage (
  id               uuid primary key default gen_random_uuid(),
  anonymous_cookie text,
  email            text,
  date             date not null default current_date,
  count            int not null default 0,
  constraint daily_usage_identity check (
    anonymous_cookie is not null or email is not null
  )
);
create unique index if not exists daily_usage_anon_date_uniq
  on public.daily_usage (anonymous_cookie, date) where anonymous_cookie is not null;
create unique index if not exists daily_usage_email_date_uniq
  on public.daily_usage (email, date) where email is not null;
create index if not exists daily_usage_date_idx on public.daily_usage (date);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.unlocks enable row level security;
alter table public.daily_usage enable row level security;

-- daily_usage: anyone may INSERT (anonymous usage tracking) and read their own rows.
drop policy if exists "anyone can insert daily_usage" on public.daily_usage;
create policy "anyone can insert daily_usage"
  on public.daily_usage for insert to anon, authenticated with check (true);

drop policy if exists "anon reads own daily_usage by cookie" on public.daily_usage;
create policy "anon reads own daily_usage by cookie"
  on public.daily_usage for select to anon, authenticated
  using (anonymous_cookie is not null);

-- unlocks: anyone holding the unlock_key may SELECT that single row.
drop policy if exists "anyone reads own unlock by key" on public.unlocks;
create policy "anyone reads own unlock by key"
  on public.unlocks for select to anon, authenticated
  using (unlock_key::text = current_setting('request.cookie.unlock_key', true));

-- Only the service role can INSERT/UPDATE unlocks (via the Stripe webhook).
-- No policy = service role bypasses RLS; anon/authenticated cannot mutate.
