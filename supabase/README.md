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

## Flow
Browser inserts a draft order (anon key) → `create-payment` prices it server-side and returns the Mollie checkout URL → Mollie calls `mollie-webhook` → the webhook re-reads the payment from Mollie and marks the order paid.
