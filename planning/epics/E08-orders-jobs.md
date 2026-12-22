# E08 · Orders & Book Jobs

**Goal:** reliable order state, from payment to a queued print job, with no duplicate jobs.
**Status:** 0 of 8 done.

### AB-801 · Data model
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-104
- **Acceptance:** tables for drafts, orders, order_items, book_jobs, with status enums and timestamps. Migrations apply cleanly.

### AB-802 · Signed webhook endpoint
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-703
- **Acceptance:** signature checked on every event. Invalid signature returns 400 and writes nothing.

### AB-803 · Idempotency
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-802, AB-801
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
