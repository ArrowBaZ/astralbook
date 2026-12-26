# E07 · Cart, Checkout & Payments

**Goal:** a guest can pay for one or more books, with prices and tax decided on the server.
**Status:** 0 of 9 done.

### AB-701 · Cart model
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-604
- **Note (2026-12-22):** cart is in memory (`src/lib/cart.svelte.ts`), not linked to a draft_id. No server recalculation.
- **Acceptance:** cart holds several books, each linked to a `draft_id` and an edition. The server recalculates everything on each change.

### AB-702 · Server-side price table and bundle discount
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-006, AB-1005
- **Note (2026-12-22):** prices live in `src/lib/editions.ts` and the discount is set in the browser. No server price table yet, so a visitor could change the price. Fix before any payment.
- **Acceptance:** prices per edition, bundle discount and shipping fee come from one table. The client cannot send a price.

### AB-703 · Payment provider integration
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** L · **Depends on:** AB-003
- **Note (2026-12-26):** create-payment and mollie-webhook deployed to AstralBook production. Checkout does not call them yet (AB-1417), so no end-to-end test has run.
- **Note (2026-12-22):** checkout submit does nothing (marked as a shortcut in the page). No payment provider connected.
- **Acceptance:** checkout session created on the server. Success and cancel routes work. Test payments succeed in the provider's sandbox.

### AB-704 · Guest checkout
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-703
- **Note (2026-12-22):** checkout form is built and needs no account. No order link by email yet (AB-806, AB-810).
- **Acceptance:** no account needed. The customer gets an order link by email.

### AB-705 · Tax on checkout per destination country
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-004, AB-1007
- **Acceptance:** VAT applied for the shipping country according to the VAT decision. Shown separately on the order.

### AB-706 · Create the order as PENDING_PAYMENT
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-801, AB-701
- **Acceptance:** the order row is created before the payment session, linked to the `draft_id`, with the price snapshot.

### AB-707 · Cleanup of abandoned orders
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-706
- **Acceptance:** PENDING_PAYMENT orders older than the set window (e.g. 24h) are closed. Drafts follow the same rule.

### AB-708 · Payment failure and retry
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-703
- **Acceptance:** a failed payment keeps the cart. The user can retry without re-entering birth data.

### AB-709 · Book language on every cart line and at checkout
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-701, AB-114
- **Note (2026-12-22):** cart and checkout do not show the book language yet.
- **Acceptance:** each cart line shows its book language (for example "Book language: German") and the checkout summary repeats it per article. Changing the language on a line updates that line only. The cart line type requires `bookLanguage` (`createCartLine`). Switching the site language does not change any book language already chosen.

### AB-1414 · Thank-you page /checkout/merci
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-1413
- **Acceptance:** Mollie redirects here after payment. Page renders in EN and FR.
- **Note (2026-12-26):** Built, not viewed in a browser yet. Other languages fall back to English (translations needed before launch).

### AB-1417 · Wire checkout to the backend
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-1416, AB-703
- **Acceptance:** Submit saves the draft order (with birth data) to Supabase, calls create-payment and redirects to the Mollie checkout URL. Shows an error and stays on the page if the backend call fails.
- **Note (2026-12-26):** Found in the 2026-12-26 pre-prod review: the checkout submit handler does nothing today, so no order can be placed.
