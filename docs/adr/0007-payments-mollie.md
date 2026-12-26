# 0007. Mollie for payments, not Stripe

- **Status:** Accepted
- **Date:** 2026-12-26

## Context
The shop sells in the EU and needs card and local methods (iDEAL, Bancontact) at low cost. Stripe was considered and judged too expensive for this volume. Polar was also considered.

## Decision
Use Mollie. The Payments API creates the payment and returns the hosted checkout URL. The Mollie webhook sends only the payment id, so mollie-webhook fetches the payment again and acts only on the status returned by Mollie. The order moves from pending to paid with one conditional update, so repeated webhooks change nothing.

## Consequences
- No webhook signature to verify (this replaces AB-802, which is cancelled).
- Test mode is used until launch. The live key is set only at go-live.
- Redirect after payment goes to /checkout/merci. That page does not show the order status; the webhook is the source of truth.
- Related tasks: AB-003, AB-703, AB-803, AB-809, AB-802 (cancelled).
