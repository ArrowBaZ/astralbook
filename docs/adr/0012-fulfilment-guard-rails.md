# 0012. Fulfilment guard rails: manual approval, one-job-per-book, alerts, deletion after print confirmation

- **Status:** Accepted
- **Date:** 2026-12-26

## Context
The owner runs the print worker on a laptop (ADR 0008). A laptop can be off, so orders wait; that is accepted. The risks are duplicate print jobs, a silent stall, a wrong book going to print after a site change, and personal data kept longer than needed.

## Decision
- **Manual approval gate.** The worker prints nothing until the owner approves the queued job. Approval is on by default. The owner turns it off once the flow has run cleanly. Approval turns back on automatically when the website build changes: each order snapshot stores the build id, and approval is required for any job whose build id differs from the last approved one.
- **One print job per book.** `book_jobs` has a unique key on the order line (AB-801). Jobs are claimed with a conditional update and a lease (AB-901).
- **Lulu `external_id` is the book job id,** not the order id, because one order can hold several books.
- **Record intent before the Lulu call.** A job moves to SENDING before the POST. A job found in SENDING after a crash is reconciled by listing Lulu jobs with that `external_id` and never re-posted blindly.
- **Failure alert from outside the laptop.** A scheduled check on the Supabase side (Edge Function, if the plan allows scheduling; to verify) emails the owner when the worker has not sent a heartbeat for a set time while jobs are queued, and when any job is in a failed state. An alert produced on the laptop would not fire when the laptop is off.
- **Deletion after print confirmation.** Birth data and the shipping address are deleted only after Lulu confirms the print job (external_print_id saved, status SENT_TO_PRINT). Until then the data is kept so that a failed job can be re-sent without asking the customer again. Lulu holds the address from that point.
- **Download link.** Unguessable token, hash stored, consumed by a POST from a confirm page (not on GET, because email scanners open links), a few downloads allowed, expiry set in the email flow.

## Consequences
- Resolved 2026-12-26: AB-007 and AB-009 follow the deletion rule above. The invoice keeps the buyer name and address for 10 years. Lawyer to confirm (see planning/legal/lawyer-checklist.md).
- The print PDF is built from the birth data. It is not covered by the deletion rule yet: decide whether the PDF is kept for reprints and for how long, or deleted with the rest.
- The laptop stays a single point of failure; the alert and approval gate limit the damage, they do not remove it.
- Related tasks: AB-801, AB-807, AB-810, AB-901, AB-905, AB-906, AB-907, AB-908, AB-1003.
