# E14 · Testing & Launch

**Goal:** prove the whole flow works with real books, then open sales.
**Status:** 2 of 15 done.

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

### AB-1407 · Core Web Vitals and bundle budget in CI
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-106, AB-119
- **Note (2026-12-24):** the preprod review could not read LCP, and it measured the dev server, not the production build.
- **Acceptance:** Lighthouse CI runs on the production build for /, /journal, /product and /create at mobile width. LCP, CLS, INP and JS size per route are recorded, with budgets that fail the build on regression.

### AB-1408 · Accessibility checks in E2E
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-507, AB-508
- **Note (2026-12-24):** `e2e/accessibility.spec.ts` exists. The preprod review ran axe on 9 routes in EN and FR at two widths and found serious issues the test does not cover.
- **Acceptance:** the existing spec covers the 9 routes in EN and FR at 390 px and 1280 px. CI fails on any serious or critical axe violation.

### AB-1409 · Keyboard and screen-reader pass
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-1408
- **Acceptance:** the full path (create, preview, basket, checkout) is completed with the keyboard only. VoiceOver and NVDA are checked on the create form and the checkout. Focus is visible on every control. Results are written in the epic notes.

### AB-1411 · Preprod smoke run on the production build
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** AB-115, AB-1304, AB-1308
- **Acceptance:** `npm run build` then `node build` serves all 36 page variants (9 routes × EN/FR, desktop and mobile) with 200, no console errors and no failed requests. Security headers, sitemap and per-page metadata are checked. The audit script from the review is committed under `scripts/` so the run repeats.
- **Built (2026-12-25):** scripts/preprod-smoke.mjs (npm run smoke) checks 18 HTTP page views, headers, metadata, sitemap and robots: 0 failures. Browser pass (console errors, 36 views, mobile) still open.
- **Done (2026-12-25):** browser pass on the Node 22 production build via the chrome-devtools CLI: 36 views, 0 console errors or warnings, 0 failed requests except the expected EN journal 404s, 0 horizontal overflow, correct lang and URL. Basket drawer and language switch verified. Not covered: real touch devices, keyboard and screen-reader passes (AB-1408, AB-1409).
- **Browser pass (2026-12-25, IDE browser, production build):** 36 views (9 routes x EN/FR x 1280 and 390 px). No console errors or warnings reported, no failed or 5xx requests, no mobile overflow, lang, title, description and one h1 on each view. Found and fixed: CSP blocked the inlined fonts (data: URIs), now allowed. Still open: the language switcher and basket drawer did not respond to clicks in this tool, so interaction is unverified; run them in a real browser. Also open: the smoke script is HTTP-only.

## Pre-prod review follow-ups (2026-12-26)

### AB-1413 · Static build for OVH shared hosting
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** —
- **Acceptance:** Build runs with adapter-static, every route prerenders, output in build/ with .htaccess (product 301, frame-ancestors). Not uploaded yet.
- **Note (2026-12-26):** adapter-node removed. Server-side locale redirect skipped in static: visitors choose a language from the links.

### AB-1415 · Dependency upgrade and TypeScript pin
- **Status:** DONE · **Priority:** P1 · **Size:** S · **Depends on:** —
- **Acceptance:** Build, 45 unit tests and svelte-check pass on the upgraded packages.
- **Note (2026-12-26):** TypeScript kept at 6.x: svelte-check does not support 7.x yet.

### AB-1414 · Thank-you page /checkout/merci
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-1413
- **Acceptance:** Mollie redirects here after payment. Page renders in EN and FR.
- **Note (2026-12-26):** Built, not viewed in a browser yet. Other languages fall back to English (translations needed before launch).

### AB-1417 · Wire checkout to the backend
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** AB-1416, AB-703
- **Acceptance:** Submit saves the draft order (with birth data) to Supabase, calls create-payment and redirects to the Mollie checkout URL. Shows an error and stays on the page if the backend call fails.
- **Note (2026-12-26):** Found in the 2026-12-26 pre-prod review: the checkout submit handler does nothing today, so no order can be placed.
- **Note (2026-12-28):** `src/lib/orders.ts` saves the draft order and its lines, then calls create-payment and redirects to Mollie. Card fields removed (Mollie's hosted page takes card details). Bundles use one product row per edition and copies (`book-<edition>-<copies>`, prices in the table are the bundle totals). Not run end to end: needs the products rows (AB-1416), Mollie test keys and a live Supabase. **Shipping address is not stored**: the orders table has no column for it; a migration is needed before the first Lulu job.

### AB-1416 · Supabase schema and RLS (products, orders, order_items)
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Acceptance:** Tables exist in AstralBook production. Anonymous users can create draft orders only; no one can read or change orders from the browser.
- **Note (2026-12-26):** Applied to production on 2026-12-26. The products table is still empty: real prices are needed.
