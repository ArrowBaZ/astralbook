# E00 · Decisions & Discovery

**Goal:** settle the open product, legal and supplier decisions that block design and build.
**Status:** 6 of 11 done, 3 in review, 2 to do.

### AB-001 · Launch scope: EU first, worldwide optional
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Acceptance:** EU is the launch market. Worldwide stays an option if Lulu coverage and pricing allow it.

### AB-002 · Choose the print provider
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-1003
- **Decision:** `planning/questions/questions.md` #3 (Lulu is the default; final choice after AB-1003 and AB-1401)
- **Acceptance:** provider picked from Lulu, Gelato, Printful, Bookvault and Blurb (see the comparison in the chat). Decision based on the AB-1003 probe results and one proof order (AB-1401). Recorded here with the reason.
- **Notes (2026-12-22):** Lulu kept as default. Final choice waits for the hardcover ID (#4), a probe run on it, and one proof order.

### AB-003 · Choose the payment provider (Polar.sh, Mollie or Stripe)
- **Status:** DONE · **Priority:** P0 · **Size:** M · **Depends on:** AB-004, AB-002
- **Note (2026-12-26):** Mollie chosen over Stripe and Polar (cost, EU payment methods). See ADR 0007.
- **Decision:** `planning/questions/questions.md` #5 (Mollie chosen)
- **Acceptance:** provider confirmed for physical goods, EU VAT and guest checkout. Fees per transaction recorded against the price table.
- **Notes (2026-12-22):** Mollie chosen; `MOLLIE_API_KEY` in `.env`. Fee table still to record in AB-702. Mollie sends no webhook signing secret: the webhook gets a payment ID and the status is fetched from the Mollie API.

### AB-004 · Confirm the VAT model with an accountant
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Decision:** `planning/questions/questions.md` #11 (partly answered: OSS yes, VAT-inclusive prices yes; Lulu EU VAT and non-EU duties open)
- **Acceptance:** written answer on: EU VAT OSS registration, whether prices are shown VAT-inclusive, Lulu collecting VAT on EU shipments, and whether any duties apply to non-EU buyers.
- **Notes (2026-12-22):** Answered: register for OSS; prices shown VAT-inclusive to EU buyers. Still open: whether Lulu collects VAT on EU shipments (check on a real order, AB-1007) and duties for non-EU buyers (later). Accountant to confirm in writing.

### AB-005 · Birth-time unknown: forced redirect or user choice?
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Decision:** `planning/questions/questions.md` #7 (visible choice on step 1)
- **Acceptance:** UX rule written: redirect to Generic automatically, or show a choice on step 1. Copy approved.
- **Notes (2026-12-22):** Visible choice on step 1, which leads to Generic with an explanation. No silent redirect.

### AB-006 · Bundle rules: mixed editions and pricing
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Decision:** `planning/questions/questions.md` #8 (mixing allowed; 10% for 2 books, 15% for 3)
- **Acceptance:** decided whether one bundle can mix Generic and Personalised editions, and the discount for 2 and 3 books. Written in the price table spec.
- **Notes (2026-12-22):** Bundles may mix Generic and Personalised editions. Discounts: 10% for 2 books, 15% for 3.

### AB-007 · Who collects the shipping address?
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** AB-003
- **Decision:** `planning/questions/questions.md` #6 (our own checkout form; Mollie does not collect the address)
- **Acceptance:** either the payment provider's checkout collects it, or our own form does. Decision recorded with the field list.
- **Notes (2026-12-22):** Fields: first name, last name, address lines 1 and 2, postcode, city, country, email. Sent to Lulu when the print job is created. Deleted after shipping; the order record is kept without personal fields.

### AB-008 · Premium extras: how they are fulfilled
- **Status:** IN REVIEW · **Priority:** P1 · **Size:** S · **Depends on:** AB-002
- **Decision:** `planning/questions/questions.md` #9 (free PDF on a download page; physical extras open)
- **Acceptance:** gilding, bookmark, box or free PDF: which are physical, who makes them, and how the free PDF is delivered.
- **Notes (2026-12-22):** Free PDF: download page with a signed link (15 minutes), as for the print assets. Open: which of gilding, bookmark and box are physical, and who makes them.

### AB-009 · Birth-data retention period
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-004
- **Decision:** `planning/questions/questions.md` #10 (30 days after shipping)
- **Acceptance:** retention window for birth date, time and place after fulfilment, agreed with the legal review (AB-1201). Written in the privacy policy spec.
- **Notes (2026-12-22):** 30 days after shipping. To be confirmed by the lawyer (AB-1201).

### AB-010 · Hosting and data region
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Decision:** `planning/questions/questions.md` #1 (OVHcloud VPS in France; Supabase EU, Frankfurt)
- **Acceptance:** frontend host (Vercel or equivalent) and Supabase / bucket region chosen, both in the EU.
- **Notes (2026-12-22):** Storefront on an OVHcloud VPS (Starter / Value), France. `adapter-node` replaces `adapter-auto` (build, tests, check and lint pass). Database: Supabase, Frankfurt, because Supabase has no France region.

### AB-011 · End-to-end customer and production flow brainstorm
- **Status:** DONE · **Priority:** P0 · **Size:** M · **Depends on:** —
- **Acceptance:** all stages from landing page to delivered book mapped, with gaps listed. Covered in the chat on 2026-12-22.
