# E14 · Testing & Launch

**Goal:** prove the whole flow works with real books, then open sales.
**Status:** 0 of 6 done.

### AB-1401 · Physical proof order (BAT)
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-904, AB-407
- **Acceptance:** one Generic and one Standard book ordered. Paper, cover, colours, binding, text margins and spine checked. Results written in the epic notes.

### AB-1402 · End-to-end test
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-703, AB-906
- **Acceptance:** test payment → PAID → job QUEUED → PDF → Lulu sandbox → status updates → email, all green on one order.

### AB-1403 · Load check on preview endpoint
- **Status:** TODO · **Priority:** P2 · **Size:** S · **Depends on:** AB-605
- **Acceptance:** preview latency measured under concurrent calls. Rate limit triggers as expected.

### AB-1404 · Production window messaging
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-1401
- **Acceptance:** sales open with a stated window (e.g. 2 to 5 working days to ship) that matches the measured worker and Lulu times.

### AB-1405 · Go / no-go checklist and soft launch
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-1402, AB-1406
- **Acceptance:** checklist signed off. Soft launch to a small audience, with a rollback plan.

### AB-1406 · Worker uptime runbook
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-908
- **Acceptance:** the machine stays awake during the sales window (power, sleep and network settings). Recovery steps if the worker stops. Who checks it and how often.
