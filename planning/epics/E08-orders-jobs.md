# E08 · Orders & Book Jobs

**Goal:** reliable order state, from payment to a queued print job, with no duplicate jobs.
**Status:** 0 of 10 done.

### AB-801 · Data model
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-104
- **Acceptance:** tables for drafts, orders, order_items, book_jobs, with status enums and timestamps. Migrations apply cleanly.

### AB-802 · Signed webhook endpoint
- **Status:** CANCELLED · **Priority:** P0 · **Size:** M · **Depends on:** AB-703
- **Note (2026-12-26):** Mollie sends no signature to verify. Replaced by AB-809, as the 2026-12-22 security review recommends.
- **Acceptance:** signature checked on every event. Invalid signature returns 400 and writes nothing.

### AB-803 · Idempotency
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** AB-802, AB-801
- **Note (2026-12-26):** Conditional update pending to paid: a repeated webhook changes nothing.
- **Acceptance:** each event id processed once. Replaying the same webhook changes nothing and returns 200.

### AB-804 · On PAID, create the book job
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-803, AB-405
- **Acceptance:** PAID creates one `book_jobs` row per book, status QUEUED, linked to the order snapshot.

### AB-805 · Refund and chargeback handling
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-804
- **Acceptance:** refund before SENT_TO_PRINT cancels the job. After that, the case goes to a manual review status.

### AB-806 · Customer order status page
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-704
- **Acceptance:** page reachable by a secret link. Shows the current status in plain language and the tracking link when shipped.

### AB-807 · Cancellation window
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-804
- **Acceptance:** the customer can cancel until production starts. Uses the Lulu `production_delay` window (60 to 2880 minutes) as the limit.

### AB-808 · Order keeps the book language per line and the UI language
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-801, AB-709
- **Acceptance:** each order line stores `book_language` (required, one of the 24 codes). The order stores `ui_locale` (language the visitor used at checkout, for emails). The book job (AB-804) uses the line language for text and the Lulu/PDF output. A test creates an order with two lines in different languages and checks both values are kept.

### AB-809 · Mollie webhook: re-fetch the payment, never trust the body
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-703
- **Note (2026-12-26):** Webhook fetches the payment from Mollie and trusts only the status returned there.
- **Acceptance:** the webhook reads only the payment ID from the form body, then fetches the payment from the Mollie API with our key and acts on that status. An unknown or unrelated payment ID writes nothing and returns 200. A test sends a forged "paid" body for an unpaid payment and checks that no order moves to PAID.
- **Notes (2026-12-22):** Mollie sends no signature (Mollie entry in `planning/questions/questions.md`). AB-802's acceptance ("signature checked on every event") cannot be met with Mollie. Rewrite AB-802 once this task is done.

### AB-810 · Order status link: unguessable token
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-801
- **Acceptance:** the secret link carries at least 128 random bits, generated on the server. Only a hash of the token is stored. Links are not sequential and do not contain the order number or the customer name. An unknown or wrong token gets the same 404 as a missing order. The page sends `noindex` and `Referrer-Policy: no-referrer`.
- **Notes (2026-12-22):** written from the security review. AB-806 says "secret link" with no strength rule. This must exist before AB-806 ships.

### AB-1416 · Supabase schema and RLS (products, orders, order_items)
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Acceptance:** Tables exist in AstralBook production. Anonymous users can create draft orders only; no one can read or change orders from the browser.
- **Note (2026-12-26):** Applied to production on 2026-12-26. The products table is still empty: real prices are needed.
