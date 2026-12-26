-- Orders, products and order items. Prices live here, never in the browser.
create table public.products (
  id text primary key,
  name text not null,
  price_cents integer not null check (price_cents > 0),
  active boolean not null default true
);

create table public.orders (
  id uuid primary key,                -- generated in the browser, unguessable
  status text not null default 'draft'
    check (status in ('draft','pending','paid','printing','shipped','failed','canceled')),
  email text,
  birth_data jsonb,                   -- personal data: never readable by anon
  mollie_payment_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  quantity integer not null check (quantity between 1 and 10)
);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Anyone can read active products (prices shown on the site).
create policy "products readable" on public.products
  for select to anon, authenticated using (active);

-- Anyone can create a draft order. They cannot read, update or delete orders.
create policy "anon creates draft orders" on public.orders
  for insert to anon, authenticated with check (status = 'draft');

-- Items are re-priced server-side, so the policy only needs to allow the insert.
create policy "anon adds order items" on public.order_items
  for insert to anon, authenticated with check (true);

-- No select/update/delete policies for anon: only Edge Functions (service role) change orders.
