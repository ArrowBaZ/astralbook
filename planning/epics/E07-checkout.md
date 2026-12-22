# E07 · Cart, Checkout & Payments

**Goal:** a guest can pay for one or more books, with prices and tax decided on the server.
**Status:** 0 of 9 done.

### AB-701 · Cart model
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-604
- **Acceptance:** cart holds several books, each linked to a `draft_id` and an edition. The server recalculates everything on each change.

### AB-702 · Server-side price table and bundle discount
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-006, AB-1005
- **Acceptance:** prices per edition, bundle discount and shipping fee come from one table. The client cannot send a price.

### AB-703 · Payment provider integration
- **Status:** TODO · **Priority:** P0 · **Size:** L · **Depends on:** AB-003
- **Acceptance:** checkout session created on the server. Success and cancel routes work. Test payments succeed in the provider's sandbox.

### AB-704 · Guest checkout
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-703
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
- **Acceptance:** each cart line shows its book language (for example "Book language: German") and the checkout summary repeats it per article. Changing the language on a line updates that line only. The cart line type requires `bookLanguage` (`createCartLine`). Switching the site language does not change any book language already chosen.
