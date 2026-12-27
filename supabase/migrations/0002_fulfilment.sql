-- 0002: fulfilment tables (AB-801, AB-804, AB-807, AB-808, AB-810, AB-901, ADR 0012, lawyer checklist retention).
-- NOT applied to production yet. Test on a local database first (see README).

-- Products: books and the PDF entry product.
alter table public.products
  add column if not exists kind text not null default 'book' check (kind in ('book', 'pdf'));

-- Orders: total (create-payment already writes it; 0001 did not have the column),
-- UI locale, the website build that took the order, the hash of the secret status link (AB-810),
-- and the personal fields that are deleted once Lulu confirms the print job (AB-007, AB-009).
alter table public.orders
  add column if not exists total_cents integer,
  add column if not exists ui_locale text,
  add column if not exists build_id text,
  add column if not exists status_token_hash text unique,
  add column if not exists shipping_address jsonb,
  add column if not exists personal_data_deleted_at timestamptz;

-- Order lines: the book language per line (AB-808), the edition, and the price at order time.
alter table public.order_items
  add column if not exists unit_price_cents integer check (unit_price_cents is null or unit_price_cents >= 0),
  add column if not exists book_language text check (book_language is null or book_language ~ '^[a-z]{2}$'),
  add column if not exists edition text check (edition is null or edition in ('generic', 'personalised'));

-- One row per book to print. The unique key makes a second job for the same book impossible.
create table public.book_jobs (
  id uuid primary key default gen_random_uuid(),   -- also the Lulu external_id (never the order id)
  order_item_id bigint not null references public.order_items(id) on delete cascade,
  book_no integer not null check (book_no >= 1),
  status text not null default 'QUEUED'
    check (status in ('QUEUED', 'CLAIMED', 'SENDING', 'SENT_TO_PRINT', 'IN_PRODUCTION', 'SHIPPED', 'FAILED', 'CANCELLED')),
  build_id text,                                    -- website build the book was ordered on
  approved_at timestamptz,                          -- manual approval (ADR 0012)
  claimed_by text,
  lease_until timestamptz,
  attempts integer not null default 0,
  sending_started_at timestamptz,                   -- set before the Lulu POST; a job in SENDING is reconciled, never re-posted
  external_print_id text unique,                    -- Lulu print job id, saved once Lulu accepts the job
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_item_id, book_no)
);
create index book_jobs_status_idx on public.book_jobs (status);

-- Global switches. approval_required is on by default; the owner turns it off once the flow is clean,
-- and the deploy step turns it on again when the website build changes.
create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.settings (key, value) values ('approval_required', 'true'::jsonb)
  on conflict (key) do nothing;

-- Heartbeat written by the laptop worker. A stale heartbeat with queued jobs raises an alert (AB-1206).
create table public.worker_heartbeat (
  name text primary key,
  last_seen timestamptz not null default now(),
  version text
);

-- Invoice record: the buyer's name and address stay here, for 10 years (lawyer and accountant to confirm).
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  invoice_number text not null unique,
  buyer_name text not null,
  buyer_address jsonb not null,
  total_cents integer not null,
  issued_at timestamptz not null default now(),
  keep_until date not null default (now() + interval '10 years')::date
);

-- Download link for the PDF product. Only a hash of the token is stored; a press of the button consumes one use.
create table public.download_links (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  asset_path text not null,                         -- path in the private book-pdfs bucket
  token_hash text not null unique,
  expires_at timestamptz not null,
  max_downloads integer not null default 3,
  downloads_used integer not null default 0,
  created_at timestamptz not null default now()
);

-- Row level security: on for every new table, no policy for anon or authenticated.
-- Only the service role (Edge Functions and the laptop worker) reads or writes these tables.
alter table public.book_jobs enable row level security;
alter table public.settings enable row level security;
alter table public.worker_heartbeat enable row level security;
alter table public.invoices enable row level security;
alter table public.download_links enable row level security;

-- Claim jobs for the worker. Each job is taken by one worker only (SKIP LOCKED).
-- Jobs that need approval are not returned until approved_at is set while approval_required is true.
-- An expired lease on CLAIMED can be taken again. An expired SENDING job is returned too: the worker must
-- reconcile it with Lulu (by external_id) before it does anything else.
create or replace function public.claim_book_jobs(worker text, max_jobs integer default 1, lease_minutes integer default 15)
returns setof public.book_jobs
language sql
security definer
set search_path = public
as $$
  update public.book_jobs b
     set status = 'CLAIMED',
         claimed_by = worker,
         lease_until = now() + make_interval(mins => lease_minutes),
         attempts = b.attempts + 1,
         updated_at = now()
   where b.id in (
     select j.id
       from public.book_jobs j
      where (j.status = 'QUEUED'
             or (j.status in ('CLAIMED', 'SENDING') and j.lease_until < now()))
        and (j.approved_at is not null
             or coalesce((select s.value from public.settings s where s.key = 'approval_required') = 'true'::jsonb, true) = false)
      order by j.created_at
      limit max_jobs
      for update skip locked
   )
  returning b.*;
$$;

-- Delete birth data and the shipping address once every book of the order is at Lulu.
-- Orders with no book job (PDF-only) are not touched: their rule is still open (see the planning notes).
-- Email and the invoice record are kept.
create or replace function public.purge_personal_data()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  update public.orders o
     set birth_data = null,
         shipping_address = null,
         personal_data_deleted_at = now()
   where o.personal_data_deleted_at is null
     and (o.birth_data is not null or o.shipping_address is not null)
     and exists (
       select 1 from public.order_items oi
         join public.book_jobs bj on bj.order_item_id = oi.id
        where oi.order_id = o.id)
     and not exists (
       select 1 from public.order_items oi
         join public.book_jobs bj on bj.order_item_id = oi.id
        where oi.order_id = o.id
          and bj.status not in ('SENT_TO_PRINT', 'IN_PRODUCTION', 'SHIPPED'));
  get diagnostics n = row_count;
  return n;
end;
$$;

-- Supabase grants table access to anon and authenticated by default. Revoke it here too,
-- so the new tables stay closed even if a policy is added by mistake later.
revoke all on public.book_jobs, public.settings, public.worker_heartbeat, public.invoices, public.download_links from anon, authenticated;

-- Only the service role runs these functions.
revoke execute on function public.claim_book_jobs(text, integer, integer) from public, anon, authenticated;
revoke execute on function public.purge_personal_data() from public, anon, authenticated;
grant execute on function public.claim_book_jobs(text, integer, integer) to service_role;
grant execute on function public.purge_personal_data() to service_role;
