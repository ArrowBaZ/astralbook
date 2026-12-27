# Supabase backend (AstralBook)

## Setup
1. Apply the schema: `supabase db push` (or run `migrations/0001_orders.sql` in the SQL editor).
2. Fill in `products` (id, name, price_cents) for each book.
3. Secrets: `supabase secrets set PUBLIC_SITE_URL=https://<your-site>` (MOLLIE_API_KEY, BREVO_API_KEY, LULU_* already set).
4. Deploy:
   ```
   supabase functions deploy create-payment
   supabase functions deploy mollie-webhook --no-verify-jwt
   ```
   The webhook has no JWT because Mollie calls it directly.

## Migrations
- `0001_orders.sql`: products, orders, order_items, RLS. Applied to production (AB-1416).
- `0002_fulfilment.sql`: book_jobs (one row per book), approval switch, worker heartbeat, invoices (10-year record), download links for the PDF product, claim and purge functions. **Not applied to production yet.**
  - Tested on a throwaway Postgres 16: both files apply, a second worker cannot claim a job, approval blocks printing, a duplicate book is refused, personal data is purged only once every book is at Lulu, and anon gets no grants on the new tables.
  - Before applying to production: add the PDF bucket `book-pdfs` (private) in the Storage dashboard or with the CLI, since the SQL does not create it.
  - Still open: the purge rule for PDF-only orders (no book job), so those orders are not purged yet.

- `0003_analytics.sql`: analytics_events (first-party funnel events, insert-only for anon, no IP or user agent) and the analytics_funnel_daily view. Read the view in the SQL editor.

## Flow
Browser inserts a draft order (anon key) → `create-payment` prices it server-side and returns the Mollie checkout URL → Mollie calls `mollie-webhook` → the webhook re-reads the payment from Mollie and marks the order paid.
