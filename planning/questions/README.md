# Questions and keys for you

Everything Claude could not do without you, in one place. Work through it in this order:

1. [`api-keys-and-accounts.md`](api-keys-and-accounts.md): accounts to open and keys to create. Only the keys, never the secret values in chat: put them in the `.env` files listed there.
2. [`questions.md`](questions.md): decisions. Each one has a recommendation, so a "yes" is enough.

## What is done (2026-12-22)

- Monorepo layout and npm workspaces (AB-101)
- Git initialised, nothing committed (AB-102)
- Storefront scaffold, FR and EN, dev server running on http://127.0.0.1:5173 (`/` and `/fr`) (AB-107)
- Env examples and key validation in the Lulu probe (AB-103, in review)
- Developer guide in `docs/DEVELOPER.md` (AB-108)
- CI workflow written, not yet run on GitHub (AB-106, in review)
- Lulu probe moved to `services/print-worker/`, split into testable helpers, 6 unit tests pass, not run against the sandbox (needs keys) (AB-1002, AB-1003)

## Decisions taken on 2026-12-22

Hosting (OVHcloud France), Brevo, Lulu, Mollie, Plausible, Sentry EU, free ephemeris, Nominatim, Placidus, birth-time choice, bundles, retention. See `questions.md`.

## Language decisions

The site handles all 24 EU languages. Decisions 23 to 25 in `questions.md` cover translation review, which book languages go on sale, and the fallback.

## What is blocked on you

| Task | Blocked by |
|---|---|
| AB-1003 probe run | Lulu sandbox keys, hardcover `pod_package_id` |
| AB-104 Supabase, AB-105 bucket | Keys reported set; project and bucket setup to verify |
| AB-106 CI goes green on GitHub | First push to the `astralbook` repo (push blocked in this session) |
| AB-102 first commit | Committed locally (628f6ea). Push: run `! git push -u origin main` yourself |
| AB-004 VAT (two points), AB-1209 legal name, AB-1102 sending domain, AB-1003 hardcover ID | Open items in `questions.md` (#4, #11, #12, #18) |

Reply with your answers in chat, or edit the files directly. When you answer, I update the epic status and the logbook.
