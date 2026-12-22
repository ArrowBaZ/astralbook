# Accounts and API keys needed

Create the accounts, then put the values in the `.env` file of the package that uses them. `.env` files are git-ignored. Never paste a secret in chat or in a planning file. To tell me a key is in place, say the variable name only.

## Needed now (blocks the probe and the next epics)

| Key or account | Where to get it | Env variable | Package | Task |
|---|---|---|---|---|
| Lulu sandbox account and API keys (set, per your report) | developers.sandbox.lulu.com, then the API Keys page | `LULU_CLIENT_KEY`, `LULU_CLIENT_SECRET` | `services/print-worker/.env` | AB-1003 |
| Lulu hardcover `pod_package_id` | Lulu product catalogue (dotted format) | passed as `--pod` to the probe, not a secret | n/a | AB-1003, AB-404 |

Lulu base URL stays at `https://api.sandbox.lulu.com` until the production window.

## Needed for E01 to finish

| Key or account | Where to get it | Env variable | Package | Task |
|---|---|---|---|---|
| Supabase account, EU project | supabase.com, region Frankfurt | `SUPABASE_URL`, `SUPABASE_ANON_KEY` (public), `SUPABASE_SERVICE_ROLE_KEY` (server only) | `apps/ecommerce-site/.env` | AB-104 |
| Storage bucket, EU, encrypted | Supabase Storage (same account) or another EU bucket | bucket name and key, to be set when chosen | `services/print-worker/.env` | AB-105 |
| GitHub account or org and a private repo | github.com | none (`gh auth login` on your machine) | n/a | AB-102, AB-106 |
| Hosting account | OVHcloud VPS, France (Starter / Value), decided 2026-12-22 | SSH access on the VPS; no app secret in git | n/a | AB-010 |

## Needed for E07 and E11 (later)

| Key or account | Where to get it | Env variable | Package | Task |
|---|---|---|---|---|
| Mollie API keys (test and live) | Mollie dashboard, test mode first | `MOLLIE_API_KEY` (server only, `test_` or `live_` prefix) | `apps/ecommerce-site/.env` | AB-003, AB-703 |
| Payment webhook | Mollie has no signing secret: the webhook receives a payment ID, and the status is fetched from the Mollie API | none | storefront | AB-802 |
| Email provider API key | Brevo (decided) | `EMAIL_PROVIDER_API_KEY` (server only) | storefront | AB-1102 |
| DNS access for the sending domain | Your domain registrar | none; add SPF, DKIM and DMARC records | n/a | AB-1102 |
| Error monitoring DSN | Sentry (EU region, decided) | `SENTRY_DSN` | storefront, print-worker | AB-1206 |
| Analytics site ID | Plausible (decided) | `PUBLIC_ANALYTICS_SITE_ID` | storefront | AB-1305 |

## Needed for E03 (chart service)

| Key or account | Where to get it | Env variable | Package | Task |
|---|---|---|---|---|
| Ephemeris | Free library, no licence purchase (decided, ADR 0005) | none | `services/natal-chart` | AB-301 |
| Geocoding | Nominatim (OpenStreetMap), free, no key. Only a paid provider would need a key | none | n/a | AB-302 |

## Rules

- Status (2026-12-22): Lulu sandbox keys and the Mollie, Supabase and Brevo keys are reported as set in the `.env` files. The assistant cannot read `.env` files, so these are not verified here.

- Each `.env` is git-ignored. Only the `.env.example` files are tracked, and they list names with empty values.
- Use sandbox keys until the go / no-go (AB-1405).
- Keep the Lulu production key and the Mollie live key out of every file in the repo, including this folder.
- If a key is ever pasted in chat or committed, rotate it at once. The rotation runbook is AB-1208.
