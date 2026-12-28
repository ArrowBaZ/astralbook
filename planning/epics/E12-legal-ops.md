# E12 · Legal, Privacy & Operations

**Goal:** the site can legally sell, handles birth data properly, and fails loudly when something breaks.
**Status:** 0 of 10 done.

### AB-1201 · Terms of sale (CGV)
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-004
- **Decision:** `planning/questions/questions.md` #13 (no lawyer yet; checklist drafted)
- **Acceptance:** CGV drafted, covering right of withdrawal for personalised goods, delivery times, and returns. Reviewed by a lawyer.
- **Notes (2026-12-28):** Lawyer confirmed the withdrawal exclusion (L221-28 3°). `/cgv` page shows it, and checkout asks the buyer to acknowledge it before payment. Prices, delivery and claims sections are still placeholders. The PDF product (digital content) needs its own withdrawal rule from the lawyer.
- **Notes (2026-12-22):** No lawyer yet. Checklist for the lawyer written in `planning/legal/lawyer-checklist.md`. CGV text not drafted.

### AB-1202 · Privacy policy and RGPD basis
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-009
- **Decision:** `planning/questions/questions.md` #13 (no lawyer yet; checklist drafted)
- **Acceptance:** policy lists birth data, why it is needed, retention, processors (Lulu, payment, email, hosting) and user rights. Reviewed.
- **Notes (2026-12-22):** Checklist for the privacy policy in `planning/legal/lawyer-checklist.md`. Policy text not drafted.

### AB-1203 · Cookie consent
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-1305
- **Acceptance:** banner shown only for non-essential cookies. Choice stored and respected.

### AB-1204 · Birth-data deletion job
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-009, AB-804
- **Notes (2026-12-28):** Retention rule set by the owner: delete when the printer confirms receipt of the order, 30 days after payment at the latest. The invoice keeps no birth data.
- **Acceptance:** scheduled job removes birth data and the shipping address once Lulu confirms the print job (SENT_TO_PRINT), and at 30 days after payment at the latest. The invoice record (buyer name and address) is kept for 10 years and holds no birth data. Job logged.

### AB-1205 · Rate limits on preview and order endpoints
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-605
- **Acceptance:** order creation and webhook endpoints also limited or protected. Limits documented.

### AB-1206 · Error monitoring and alerts
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-901
- **Decision:** `planning/questions/questions.md` #20 (Sentry, EU region)
- **Acceptance:** errors reported to a monitoring service. Alert when a job is QUEUED longer than the set threshold, or the worker heartbeat stops.
- **Notes (2026-12-22):** Sentry, EU region, chosen. Needs an account and the DSN (`SENTRY_DSN`).

### AB-1207 · Backups and restore test
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-104
- **Acceptance:** database backups on. One restore to a test project done and recorded.

### AB-1208 · Secrets and key rotation runbook
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-103
- **Acceptance:** list of secrets, where each lives, and how to rotate. Lulu, payment and webhook keys included.

### AB-1209 · Legal mentions and company details
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** legal name as on the Kbis, and the contact email (questions #12)
- **Decision:** `planning/questions/questions.md` #12 (company data given; legal name and contact email open)
- **Acceptance:** company name, address, VAT number and host listed in the footer and legal page.
- **Notes (2026-12-28):** Registry city Grenoble and contact e-mail (contact@editionscelestes.com) filled in. Hosting: OVH SAS, Roubaix head office, Gravelines data centre (checked on OVH's legal notice). Still open: the e-mail mailbox must exist before launch, the mediator name, and the legal name checked against the Kbis.
- **Notes (2026-12-22):** Filled from the INSEE record: SAS, SIREN 952 850 980, VAT FR06952850980, head office 4 Chemin des Châtaigniers, 38560 Champ-sur-Drac, NAF 6201Z. Still needed: the legal name as on the Kbis, and the contact email.

### AB-1210 · Birth-draft expiry and clear on order
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-604
- **Acceptance:** the saved birth draft (`astralbook.birthDraft.v1`) expires after 7 days. It is deleted when the order is placed, and a visitor can clear it from the form. An expired draft is ignored and removed on load. A test checks expiry and removal.
- **Notes (2026-12-22):** `src/lib/draft.ts` keeps name, date, time and place in localStorage with no expiry, so it stays on a shared computer until the browser is cleared. The 7-day window is my proposal; change it if you prefer another.

