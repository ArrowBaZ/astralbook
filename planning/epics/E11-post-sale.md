# E11 · Post-Sale & Customer Communication

**Goal:** the customer always knows where their book is, and problems have a clear fix.
**Status:** 0 of 6 done.

### AB-1101 · Transactional emails
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-804, AB-906
- **Acceptance:** emails for order confirmed, in production, shipped (with tracking). Sent once per event. Text in FR and EN.

### AB-1102 · Email sending setup
- **Status:** BLOCKED · **Priority:** P0 · **Size:** S · **Depends on:** your sending domain and DNS access (questions #18). Brevo is chosen.
- **Note (2026-12-26):** Brevo domain added on 2026-12-26. Still needs the DNS records in OVH (DKIM, brevo-code, SPF include, DMARC) and sender authentication. Confirmation email code is in mollie-webhook.
- **Decision:** `planning/questions/questions.md` #18 (Brevo; sending domain open)
- **Acceptance:** provider chosen. SPF, DKIM and DMARC set on the domain. Test email reaches the inbox, not spam.
- **Notes (2026-12-22):** Brevo chosen; key `EMAIL_PROVIDER_API_KEY` is in `.env`. Blocked on the sending domain for SPF, DKIM and DMARC. Brevo defaults are fine for tests only.

### AB-1103 · Premium extras fulfilment
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-008
- **Acceptance:** each Premium extra has an owner, a process and a status in the order.

### AB-1104 · Support contact and FAQ
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-504
- **Acceptance:** contact form or email on the site. FAQ covers shipping times, VAT and changes to birth data.

### AB-1105 · Damaged or misprinted book: reprint process
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-905, AB-1404
- **Acceptance:** reprint sent from the same order snapshot. Customer gets a clear timeline. Process written as a runbook.

### AB-1106 · Lost or returned parcel
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-906
- **Acceptance:** process for carrier investigation, reship or refund. Who decides and the limit are written down.
