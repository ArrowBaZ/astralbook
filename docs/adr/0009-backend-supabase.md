# 0009. Supabase as the backend: Postgres with RLS, Edge Functions, Storage

- **Status:** Accepted
- **Date:** 2026-12-26

## Context
The site is static, but orders, payments and print jobs need a database and code that holds secret keys. The project is already linked to a Supabase project (AstralBook, production and local).

## Decision
- Postgres tables: products, orders, order_items. Row Level Security is on. Anonymous users can read active products and insert draft orders only. Nobody can read or change orders from the browser.
- Prices are never taken from the client: create-payment totals the order from the products table.
- Edge Functions: create-payment (JWT checked) and mollie-webhook (JWT off, because Mollie calls it).
- Secrets are stored with supabase secrets set and read with Deno.env.get. Nothing secret is in the repo or the static build.
- Storage holds the print PDFs (see ADR 0008).

## Consequences
- The owner must set products prices before any order can be created.
- Edge Functions have no automated tests yet. They need mocked fetch tests before launch.
- The browser must call the backend with the anon key only (AB-1417).
- Related tasks: AB-1416, AB-703, AB-803, AB-809, AB-1417, AB-1204, AB-810.
