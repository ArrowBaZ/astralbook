-- 0003: first-party funnel events. No cookies, no IP or user agent stored, no personal data.
-- The storefront inserts rows with the anon key; only the service role (SQL editor) reads them.

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null check (char_length(session_id) between 8 and 64),  -- random, per tab, memory only
  name text not null check (name in ('page_view', 'create_step', 'cart_add')),
  route text not null check (char_length(route) <= 120),                      -- SvelteKit route id, e.g. /checkout/merci
  step smallint check (step is null or step between 0 and 9),
  locale text not null check (locale ~ '^[a-z]{2}$'),
  created_at timestamptz not null default now()
);

alter table public.analytics_events enable row level security;

-- Supabase grants table access to anon and authenticated by default. Insert only, nothing to read.
revoke all on public.analytics_events from anon, authenticated;
grant insert on public.analytics_events to anon, authenticated;
create policy "anon records funnel events" on public.analytics_events
  for insert to anon, authenticated with check (true);

-- Sessions per stage, per day (Paris time) and language. Read in the SQL editor.
create view public.analytics_funnel_daily with (security_invoker = true) as
select
  (created_at at time zone 'Europe/Paris')::date as day,
  locale,
  count(distinct session_id) filter (where name = 'page_view' and route = '/') as landed,
  count(distinct session_id) filter (where name = 'page_view' and route = '/create') as opened_form,
  count(distinct session_id) filter (where name = 'create_step' and step = 1) as birth_step,
  count(distinct session_id) filter (where (name = 'create_step' and step = 2) or (name = 'page_view' and route = '/preview')) as previewed,
  count(distinct session_id) filter (where name = 'cart_add') as added_to_cart,
  count(distinct session_id) filter (where name = 'page_view' and route = '/checkout') as checkout,
  count(distinct session_id) filter (where name = 'page_view' and route = '/checkout/merci') as thank_you
from public.analytics_events
group by 1, 2;

revoke all on public.analytics_funnel_daily from anon, authenticated;

-- shortcut: no automatic purge yet, delete rows older than 13 months by hand or with pg_cron, see README.
