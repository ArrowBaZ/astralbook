# E09 · Print Worker & Lulu Integration

**Goal:** a worker on the local machine that turns QUEUED jobs into printed books, with recovery after failures.
**Status:** 0 of 8 done.

### AB-901 · Queue worker with lease and heartbeat
- **Status:** TODO · **Priority:** P0 · **Size:** L · **Depends on:** AB-804, AB-107
- **Acceptance:** worker polls QUEUED jobs over an outbound connection only. A job is locked with `lease_until`, renewed by heartbeat. An expired lease can be taken by another run.

### AB-902 · PDF generation and archive
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-406, AB-901
- **Acceptance:** worker builds the PDF from the order snapshot, runs preflight (AB-408), uploads to encrypted storage (AB-105).

### AB-903 · Lulu authentication
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-002, AB-1003
- **Acceptance:** OAuth token fetched with client credentials and refreshed before expiry. Works in sandbox and production via env var.

### AB-904 · Create the Lulu print job
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-903, AB-902, AB-1004
- **Acceptance:** print job sent with the dotted `pod_package_id`, the chosen `shipping_level`, the customer address and `external_id` set to our order id.

### AB-905 · Store the Lulu job id
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-904
- **Acceptance:** `external_print_id` saved and status moved to SENT_TO_PRINT in the same transaction.

### AB-906 · Lulu status updates
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-905
- **Acceptance:** IN_PRODUCTION, SHIPPED and error states update the order. Via webhook if Lulu supports it for us, otherwise by polling.

### AB-907 · Retries and failed-job queue
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-901
- **Acceptance:** transient errors retry with backoff. Permanent errors (e.g. invalid address) stop the job and show in a failed list. A failed job can be requeued by hand.

### AB-908 · Worker runs as a service and resumes after reboot
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-901
- **Acceptance:** runs at login via launchd. After a crash or restart it resumes without losing or duplicating jobs.


## Decisions (2026-12-26, see ADR 0012)
- Manual approval before any print job; re-enabled when the website build changes.
- `external_id` = book job id. Record SENDING before the Lulu POST; reconcile by `external_id` after a crash, never blind re-post.
- Failure and stall alert comes from the Supabase side, not the laptop.
- Birth data and address deleted only after Lulu confirms the job (conflicts with AB-007 and AB-009; see ADR 0012).
