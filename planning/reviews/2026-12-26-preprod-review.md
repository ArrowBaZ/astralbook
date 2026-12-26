# AstralBook: pre-prod review (2026-12-26)

Scope: the whole project, to find what stops the first sellable EU order and what must be done before launch.

Method: code and config read in the repo; production build and unit tests run; svelte-check run; planning board checked against the code. Not covered: a browser pass on the new static build, a live Mollie payment, a live Brevo send, the OVH upload, and the Lulu API (sandbox not yet set up).

## Verdict
Not ready to sell. The backend is in place and deployed, but the storefront does not call it yet, so no order can be placed.

## Blockers for the first sellable order (P0)
| # | Gap | Task | Owner |
|---|---|---|---|
| 1 | Checkout submit is a no-op (src/routes/checkout/+page.svelte). Nothing calls Supabase or create-payment. | AB-1417 (TODO) | Dev |
| 2 | products table is empty. create-payment fails for every order until prices exist. | AB-1416 | Owner |
| 3 | No print job is created on payment. Lulu sandbox not set up; PDF upload process not defined. | AB-804, AB-903, AB-904, AB-1003, ADR 0008 | Dev + owner |
| 4 | Mollie payment never tested end to end (test mode). | AB-1402 | Dev |
| 5 | Brevo DNS records not published in OVH; domain not authenticated; sender not created. | AB-1102 | Owner (DNS) |
| 6 | Static build not uploaded: no SSH host or login yet. .htaccess not verified on OVH. | AB-1413 | Owner (access) |
| 7 | Thank-you page only in EN and FR; not viewed in a browser. | AB-1414 | Dev |
| 8 | Birth-data deletion job and draft expiry not built (personal data kept indefinitely). | AB-1204, AB-1210 | Dev |
| 9 | Order status link with an unguessable token does not exist; customers have no order page. | AB-810 | Dev (decide scope) |
| 10 | Legal: terms of sale not written; company details blocked; VAT model not confirmed. | AB-1201, AB-1209, AB-004 | Owner + lawyer + accountant |
| 11 | Nothing committed. CI (AB-106) has never run; needs the first push. | AB-106 | Owner |

## Security (P0/P1)
- P0 AB-116 secret scanning: not done. Pre-commit and CI scanning still needed.
- P0 AB-115 headers: frame-ancestors sent by .htaccess; CSP is a meta tag; HSTS and others depend on OVH. Verify after upload.
- P1 AB-1307 private pages out of search: in review.
- Edge Functions have no tests. Webhook logic (status check, conditional update, email failure path) needs mocked tests before launch.

## Quality (P1)
- AB-1407 Core Web Vitals and bundle budget in CI (needs AB-106).
- AB-119 bundle size, AB-507 basket button name, AB-508 touch targets, AB-1408/AB-1409 accessibility passes.
- AB-1405 go / no-go and AB-1406 worker runbook depend on the blockers above.

## Known regressions and trade-offs from the static move
- The server-side language redirect is gone (AB-112 behaviour). Visitors pick a language from links.
- /product redirects are in .htaccess, not in the app. Check after upload.
- /journal is French-only; the build warns about the English /journal link. Fixed in llms.txt; the build still logs one 404 warning, which is expected.

## Checks that pass today
- Production build (adapter-static): passes, writes build/.
- Unit tests: 45 of 45.
- svelte-check: 0 errors, 0 warnings (TypeScript kept at 6.x, ADR 0011).

## Housekeeping done in this review
- Removed c9.txt, e2e4.txt and l9.txt from the repo root. They were tracked and held a shell error message only.
- Planning board: AB-003 DONE; AB-703, AB-809, AB-803, AB-115 IN REVIEW; AB-802 CANCELLED (replaced by AB-809); AB-1102 BLOCKED on DNS; new tasks AB-1413 to AB-1417; BACKLOG recounted; LOGBOOK rows added.
- ADRs 0006 to 0011 written in docs/adr/. docs/adr/README.md index not updated in this pass.

## Next actions, in order
1. Owner: products prices; OVH DNS records; SSH host and login; Lulu sandbox account; company details.
2. Dev: AB-1417 wire checkout to the backend (the critical path).
3. Dev: test Mollie in test mode end to end (AB-1402), then Brevo send.
4. Dev: AB-804 print job creation and the PDF upload path (decide with owner first).
5. Owner: first push; then AB-106 CI run and AB-1407.
6. Before launch: AB-116, AB-1204, AB-1210, AB-810 decision, legal tasks, AB-1405 go / no-go.
