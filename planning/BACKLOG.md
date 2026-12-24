# AstralBook — Backlog Index

**Total:** 129 tasks across 15 epics · **Done:** 15 · **In progress:** 0 · **In review:** 18 · **Todo:** 94 · **Blocked:** 2 (waiting on you, see `questions/`)
Last updated: 2026-12-22 (storefront status checked against the code; answers from questions.md recorded; security review added AB-115 to AB-118, AB-809, AB-810, AB-1210, AB-1307)

| Epic | Name | Tasks | Done | Open | File |
|---|---|---|---|---|---|
| E00 | Decisions & Discovery | 11 | 6 | 5 (3 in review) | [E00-decisions.md](epics/E00-decisions.md) |
| E01 | Foundations & Monorepo | 18 | 7 | 11 (5 in review) | [E01-foundations.md](epics/E01-foundations.md) |
| E02 | Design System "Celestial Editorial" | 6 | 0 | 6 (2 in review) | [E02-design-system.md](epics/E02-design-system.md) |
| E03 | Natal Chart Service (deterministic core) | 7 | 0 | 7 | [E03-natal-chart.md](epics/E03-natal-chart.md) |
| E04 | Book Builder & Print PDF | 8 | 0 | 8 | [E04-book-builder.md](epics/E04-book-builder.md) |
| E05 | Storefront & Product Pages | 6 | 0 | 6 (3 in review) | [E05-storefront.md](epics/E05-storefront.md) |
| E06 | Configurator & Preview | 8 | 0 | 8 (3 in review) | [E06-configurator.md](epics/E06-configurator.md) |
| E07 | Cart, Checkout & Payments | 9 | 0 | 9 | [E07-checkout.md](epics/E07-checkout.md) |
| E08 | Orders & Book Jobs | 10 | 0 | 10 | [E08-orders-jobs.md](epics/E08-orders-jobs.md) |
| E09 | Print Worker & Lulu Integration | 8 | 0 | 8 | [E09-print-worker.md](epics/E09-print-worker.md) |
| E10 | Shipping, VAT & EU Delivery | 9 | 2 | 7 (2 in review) | [E10-shipping-vat.md](epics/E10-shipping-vat.md) |
| E11 | Post-Sale & Customer Communication | 6 | 0 | 6 (1 blocked) | [E11-post-sale.md](epics/E11-post-sale.md) |
| E12 | Legal, Privacy & Operations | 10 | 0 | 10 (1 blocked) | [E12-legal-ops.md](epics/E12-legal-ops.md) |
| E13 | Acquisition: SEO, Journal, Horoscope & Video | 7 | 0 | 7 | [E13-acquisition.md](epics/E13-acquisition.md) |
| E14 | Testing & Launch | 6 | 0 | 6 | [E14-launch.md](epics/E14-launch.md) |

## Critical path to the first sellable EU order

1. **AB-1003** probe run (needs sandbox keys and hardcover ID from you)
2. **AB-002** print provider decision → **AB-404** Lulu specs → **AB-903/904** Lulu integration
3. **AB-004** VAT confirmed → **AB-1007** EU VAT on prices → **AB-705** tax at checkout
4. **AB-003** payment provider → **AB-703** checkout → **AB-802/803** webhook and idempotency → **AB-804** job creation
5. **AB-301–306** chart core → **AB-405/406** snapshot and deterministic PDF
6. **AB-1401** BAT proof order → **AB-1402** end-to-end test → **AB-1405** go / no-go

## Security review (2026-12-22)

Code and plan were checked: tracked files and git history hold no secrets, and production dependencies have 0 known vulnerabilities. The gaps are below. P0 items come before the first sellable order.

- **P0:** AB-115 security headers and CSP, AB-116 secret scanning, AB-809 Mollie webhook re-fetches the payment (AB-802's signature rule does not fit Mollie), AB-810 unguessable order link
- **P1:** AB-117 CI least privilege and pinned actions, AB-118 dependency audit gate, AB-1210 birth-draft expiry, AB-1307 private pages out of search

Done since the last review: **AB-109** (offline Paraglide build), **AB-110** (build no longer breaks dev), **AB-112** (language detection), **AB-005, AB-006, AB-007, AB-010** (decisions), **AB-1002** (probe). Probe run 2026-12-22 on the paperback sample: all 10 countries OK (AB-1003, in review). Still open: **AB-106** first green CI run (needs the push). **AB-113** browser test of the language switch now exists and passes (cart part still unchecked).

## Blocked-by-you items

Decisions were answered on 2026-12-22; the remaining open items are the ones below.

Full list with recommendations: [`questions/`](questions/README.md). Accounts and keys in `questions/api-keys-and-accounts.md`, decisions in `questions/questions.md`.

- Hardcover `pod_package_id` for the probe re-run (AB-1003, AB-404), question 4
- Sending domain and DNS for Brevo (AB-1102, blocked), question 18
- Company legal name and contact email (AB-1209, blocked), question 12
- Accountant answer on VAT: Lulu EU shipments and non-EU duties (AB-004), question 11
- Lawyer review of CGV and privacy (AB-1201, AB-1202), checklist in `legal/lawyer-checklist.md`
- First push to GitHub `astralbook` (AB-106), question 21
- Confirm the launch book languages (AB-114), question 24
