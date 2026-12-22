# E10 · Shipping, VAT & EU Delivery

**Goal:** know what Lulu ships, where and how fast, then price shipping and VAT so every order is profitable.
**Status:** 2 of 9 done, 2 in review.

### AB-1001 · Research Lulu shipping coverage
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Acceptance:** print sites (US, CA, FR, AU, IN, UK), shipping levels (Mail, Priority Mail, International Economy, Express/Expedited) and transit notes recorded. Found the print-job enum (`MAIL`, `PRIORITY_MAIL`, `GROUND_HD`, `GROUND_BUS`, `GROUND`, `EXPEDITED`, `EXPRESS`). The per-country matrix is still open: see AB-1003.

### AB-1002 · Sandbox probe script
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** AB-1001
- **Acceptance:** `services/print-worker/shipping-probe.mjs` (moved from `services/lulu-probe`, run with `npm run probe --workspace print-worker`) calls the shipping-options endpoint for 10 sample countries. Request building, the dotted-ID check and per-country error handling are covered by `node:test` tests (`npm test --workspace print-worker`). Exit 1 on any failure. Not yet run against the sandbox (needs keys).

### AB-1003 · Run the probe and record results
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** Sandbox keys (from you), hardcover `pod_package_id` (from you)
- **Decision:** `planning/questions/questions.md` #4 (hardcover ID still open)
- **Acceptance:** raw output for FR, DE, IT, ES, BE, NL, GB, US, JP, AU saved. Table of methods, costs and transit days per country written in this epic's notes.
- **Notes (2026-12-22):** Run on 2026-12-22 with the paperback sample ID against the Lulu sandbox: all 10 countries returned options, exit 0. Raw output: `services/print-worker/probe-results/2026-12-22-paperback-sample.json`. Table below. Hardcover run still needed once the ID is known.

### AB-1004 · Shipping level policy per country
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-1003
- **Acceptance:** for each target country, the shipping level we use and why (cost vs speed). Only levels Lulu offers there.
- **Notes (2026-12-22):** Policy proposed below; needs your OK. Rule: "Standard" is the cheapest option delivering within 12 days; "Fast" is the cheapest within 9 days. Lulu levels only.

### AB-1005 · Shipping fee per bundle size
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-1004
- **Acceptance:** shipping cost for 1, 2 and 3 books per country zone. Decides whether shipping is free, flat or passed on. Feeds the price table (AB-702).

### AB-1006 · Delivery estimates shown to the customer
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-1004
- **Acceptance:** estimate shown on PDP and checkout per country, including production time. Mail can take up to 28 days, so this is stated plainly.

### AB-1007 · EU VAT on prices and shipping
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-004, AB-1003
- **Acceptance:** Lulu's note that it collects VAT on EU shipments checked against a real sample order. Our own VAT obligations confirmed with the accountant. Calculator excludes VAT, so our price table must include it.

### AB-1008 · Customs documents and non-EU duty message
- **Status:** TODO · **Priority:** P2 · **Size:** S · **Depends on:** AB-1003
- **Acceptance:** commercial invoice included with each order (Lulu provides it). Customer message says duties may apply outside the EU. Needed only if worldwide is enabled.

### AB-1009 · Address validation at checkout
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-007
- **Acceptance:** postcode and state formats checked per country before the order is created. Lulu rejections for bad addresses are rare.

## Probe results, 2026-12-22 (paperback sample, 32 pages, EUR excl. tax, one book)

| Country | Standard (≤12 days) | Fast (≤9 days) | Cheapest option (any speed) |
|---|---|---|---|
| FR | MAIL La Poste Mail, 8.77, 9–11 d | EXPRESS UPS Express, 18.09, 6–8 d | MAIL 8.77 |
| DE | PRIORITY_MAIL Colissimo Export, 12.67, 10–12 d | GROUND UPS Standard, 16.79, 7–9 d | MAIL Asendia 6.19 (13–15 d) |
| IT | GROUND UPS Standard, 26.18, 10–12 d | EXPRESS UPS Express, 60.10, 7–9 d | MAIL Asendia 7.37 (15–17 d) |
| ES | PRIORITY_MAIL Colissimo Export, 16.71, 9–11 d | EXPRESS UPS Express, 59.02, 6–8 d | MAIL Asendia 7.72 (11–13 d) |
| BE | PRIORITY_MAIL Colissimo Export, 13.57, 10–12 d | GROUND UPS Standard, 17.79, 7–9 d | MAIL Asendia 8.09 (13–15 d) |
| NL | PRIORITY_MAIL Colissimo Export, 12.88, 10–12 d | GROUND UPS Standard, 16.79, 7–9 d | MAIL Asendia 6.92 (13–15 d) |
| GB | MAIL Amazon Shipping UK Two-Day, 4.84, 5–8 d | same | MAIL 4.84 |
| US | GROUND_HD FedEx Smart Post, 13.03, 8–11 d | EXPEDITED FedEx 2 Day, 19.54, 5–8 d | MAIL OSM BPM 5.54 (10–13 d) |
| JP | EXPEDITED FedEx International Connect Plus, 38.56, 8–11 d | none | MAIL FedEx Cross Border 18.52 (14–17 d) |
| AU | MAIL Australia Post Mail, 7.86, 11–12 d | EXPRESS Australia Post Express Post, 13.36, 6–7 d | MAIL 7.86 |

Read with care: the figures are for one book. Shipping for 2 and 3 books (AB-1005) is not probed yet. Dates come from the sandbox and depend on the dispatch date.
