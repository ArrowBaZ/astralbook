# E01 · Foundations & Monorepo

**Goal:** a clean monorepo with the agreed packages, environments and CI.
**Status:** 7 of 18 done, 5 in review, 6 TODO. AB-104 and AB-105 wait on your accounts, see `planning/questions/`. AB-115 to AB-118 come from the 2026-12-22 security review.

### AB-101 · Initialise the monorepo layout
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** —
- **Acceptance:** folders `apps/ecommerce-site`, `services/natal-chart`, `services/book-builder`, `services/print-worker`. The existing `services/lulu-probe` moves into `print-worker` when that package is created.
- **Notes (2026-12-22):** npm workspaces at the root (`apps/*`, `services/*`). `services/lulu-probe` moved to `services/print-worker/`. `natal-chart` and `book-builder` hold a README only, until their epics start.

### AB-102 · Git repository, .gitignore and commit conventions
- **Status:** DONE · **Priority:** P0 · **Size:** S · **Depends on:** AB-101
- **Acceptance:** repo initialised. `.gitignore` covers `.env*`, `node_modules`, generated PDFs and output folders. Commit style documented.
- **Notes (2026-12-22):** `git init` done, nothing committed yet (waiting for your go, see `planning/questions/`). `.gitignore` also excludes `.idea/` and generated Paraglide output. Commit style is in `docs/DEVELOPER.md` section 9.

### AB-103 · Environment variable schema
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-101
- **Acceptance:** each package has a `.env.example`. Variables are validated at startup. No secret in git history.
- **Notes (2026-12-22):** `.env.example` in `apps/ecommerce-site` (planned keys, commented) and `services/print-worker`. The Lulu probe checks its keys at startup and exits 1 when they are missing. Storefront validation is not written: there is no secret to validate until E05/E07. Nothing is committed, so no secret is in history.
- **Left to close:** storefront env validation, added with its first secret (E05/E07). Then set to DONE.

### AB-104 · Supabase project in the EU region, with migrations
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-010, your Supabase account
- **Decision:** `planning/questions/questions.md` #1 (Frankfurt, EU)
- **Acceptance:** project created in Frankfurt (EU). Migration tooling in place (Supabase CLI, SQL files under `supabase/migrations/`). Empty schema applies cleanly from scratch with one command.
- **Scope note (rewritten 2026-12-22):** includes the Storage bucket (see AB-105), so one account covers both.
- **Notes (2026-12-22):** Keys are in `apps/ecommerce-site/.env` (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`), per your report. Not checked in this session: the `.env` file is not readable here. Next: migration tooling under `supabase/migrations/`.

### AB-105 · Private Storage bucket for PDFs and assets, EU, encrypted
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-104
- **Acceptance:** private bucket for print PDFs and assets, in the same EU Supabase project. Encryption at rest on (Supabase default, check and write down). Downloads only through signed URLs with a short expiry (15 minutes).
- **Scope note (rewritten 2026-12-22):** was a separate bucket task with its own provider. Merged into the Supabase project to reduce accounts. Revisit only if Supabase Storage cannot meet the PDF size or the EU requirement.

### AB-106 · CI pipeline
- **Status:** IN REVIEW · **Priority:** P1 · **Size:** M · **Depends on:** AB-101
- **Acceptance:** on push: lint, type check and tests run for each package. A failing check blocks merge.
- **Notes (2026-12-22):** `.github/workflows/ci.yml` runs `npm ci`, lint, type check, tests (storefront and print-worker) and the storefront build, on Node 24. The same commands pass locally. Not run on GitHub yet: needs a remote and a push. Blocking the merge is a branch-protection setting on GitHub, not in the file.
- **Left to close:** first green run on GitHub, then turn on branch protection (your decision, needs the repo first).

### AB-107 · SvelteKit app scaffold with Paraglide (FR and EN)
- **Status:** DONE · **Priority:** P0 · **Size:** M · **Depends on:** AB-101
- **Acceptance:** app runs locally. French and English routes work. Language switch keeps the current page.
- **Notes (2026-12-22):** SvelteKit 3 with TypeScript, Vitest and ESLint. Paraglide 3.5.1 with `en` (base) and `fr`, messages in `apps/ecommerce-site/messages/`. Checked locally: `/` returns `lang="en"`, `/fr` returns `lang="fr"` with French copy, the switch link keeps the current route. Message parity is covered by `src/i18n.spec.ts`.
- **Shortcuts taken (tracked):** the Paraglide message plugin loads from a CDN during compile (AB-109); the language link is not typed by `resolve()`. Adapter is `adapter-auto` until hosting is chosen (AB-010).

### AB-108 · Developer documentation
- **Status:** DONE · **Priority:** P1 · **Size:** S · **Depends on:** AB-107, AB-106
- **Acceptance:** a new developer can install, run, test and deploy-check the repo from the docs alone. Covers layout, commands, i18n workflow, env and secrets, Lulu probe, testing, conventions, known limits and troubleshooting.
- **Notes (2026-12-22):** `docs/DEVELOPER.md`, plus README updates in the root and in each package.

### AB-109 · Remove the CDN dependency from the Paraglide compile
- **Status:** DONE · **Priority:** P1 · **Size:** S · **Depends on:** AB-107
- **Acceptance:** `npm run paraglide` works offline. The message-format plugin is an installed npm package, pinned, and the `project.inlang/settings.json` points to it. CI and a clean clone build without network access to jsDelivr.
- **Why:** the build used to fetch `@inlang/plugin-message-format@4.5.0` from a CDN during compile. A CDN outage or a blocked network stopped the build.
- **Notes (2026-12-22):** the plugin is now an installed dev dependency, referenced by a local path in `project.inlang/settings.json`. Verified with the compile run against a dead proxy and no cache: it succeeds.

### AB-110 · Separate build output from dev output
- **Status:** DONE · **Priority:** P2 · **Size:** S · **Depends on:** AB-107
- **Acceptance:** `npm run build` while `npm run dev` runs does not return 500 from the dev server. Either a separate SvelteKit output directory for builds, or a check in the scripts that stops the user early.
- **Why:** reproduced on 2026-12-22: after `vite build`, every dev route returned 500 until the dev server restarted. Root cause: the Paraglide Vite plugin writes different output in build mode, and the running dev server could not use it. Fix: the plugin runs in dev only, and `npm run build` runs `npm run paraglide` first, so both modes use the same generated files.
- **Notes (2026-12-22):** verified: dev server returns 200 on `/` and `/fr` after two consecutive builds.

### AB-111 · 24 EU languages with UI translations
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** AB-107
- **Decision:** `planning/questions/questions.md` #23 (launch with the drafts; review the top markets once there is traffic)
- **Acceptance:** every official EU language (ISO 639-1, 24 codes) is a Paraglide locale. Each has a message file with the same keys as English. Native names shown in the switcher. Launch copy reviewed by a native speaker for each language.
- **Notes (2026-12-22):** locales in `project.inlang/settings.json`, `src/lib/locale-data.ts` (`EU_LOCALES`, `NATIVE_NAMES`). Six UI keys per language are drafted. Tests: key parity for all 24 and the settings list. Drafts are not native-reviewed yet.
- **Left to close:** native review of the 24 drafts (or your decision to ship the drafts at soft launch).

### AB-112 · Language detection and first-visit redirect
- **Status:** DONE · **Priority:** P0 · **Size:** M · **Depends on:** AB-111
- **Acceptance:** a visitor on `/` who asks for a supported language in `Accept-Language` is sent to that language. A saved choice (cookie) beats the browser header. A URL with a language prefix always wins, so a visitor on `/fr` is never bounced. Page requests only: not assets and not data requests. The redirect keeps the query string and carries `Vary: Accept-Language, Cookie`.
- **Notes (2026-12-22):** `src/hooks.server.ts`, pure rules in `src/lib/locale-data.ts` (`pickLocale`, `localizePath`). Checked against the running server: `fr-BE` gets 302 to `/fr`; `en-US` stays on `/`; cookie `pl` beats `de`; `/fr` with cookie `en` stays French and sets the cookie to `fr`; `/?ref=abc` keeps the query. Unit tests in `locale-data.spec.ts`.

### AB-113 · Language switch keeps the page, the query and the cart
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-112, AB-701 (cart model, E07)
- **Note (2026-12-22):** browser test added in `apps/ecommerce-site/e2e/locale.spec.ts`; the switch keeps route, query and typed input. Cart part still unchecked.
- **Acceptance:** choosing another language stays on the same page with the same query string and fragment, with no full reload and no scroll jump. The cart is not lost: its state lives on the server keyed by the visitor, not in the URL or in page state. Works with and without JavaScript.
- **Notes (2026-12-22):** `src/lib/components/LanguageSwitcher.svelte` uses `setLocale` (keeps the cookie) and `goto(..., { reset: false })` (client navigation). The cart part is a rule for E07; no cart exists yet.
- **Left to close:** a browser test of the switch in Chrome and Safari (not run yet), and a cart check once AB-701 exists.

### AB-114 · Book language: model and rule
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-111
- **Decision:** `planning/questions/questions.md` #24 (short list: EN, FR, DE, ES, IT, NL; to confirm)
- **Acceptance:** the book language is one of the 24 EU languages. It defaults to the visitor language when supported, else English. Every cart line carries its own book language. The order keeps the book language per line and the visitor UI language.
- **Notes (2026-12-22):** `src/lib/book-language.ts` (`defaultBookLanguage`, `createCartLine`, `assertBookLanguage`). Tests in `book-language.spec.ts`. The picker (AB-608), checkout display (AB-709) and order storage (AB-808) are in their epics.

### AB-115 · Security headers and CSP on the storefront
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-107
- **Acceptance:** every page response sends a `Content-Security-Policy` (SvelteKit `kit.csp`, hash or nonce, no `unsafe-inline` scripts), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'`, and a `Permissions-Policy` that turns off camera, microphone and geolocation. Checked with `curl` on the built app.
- **Notes (2026-12-22):** the security review found none of these set. `src/hooks.server.ts` handles only locale and `Vary` today. The storefront will take birth data and payments (E07), so this comes first.

### AB-116 · Secret scanning in pre-commit and CI
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-103
- **Acceptance:** a secret scanner (gitleaks or similar, choice recorded) runs on staged files in `.githooks/pre-commit` and on the full history in CI. A commit that adds a key-shaped string fails. `.env` files stay ignored. Tested once with a fake key that is never committed.
- **Notes (2026-12-22):** no secret pattern found in tracked files or in `git log --all -p`. Real keys already sit in `apps/ecommerce-site/.env` and `services/print-worker/.env`. Both are git-ignored, but nothing automated stops one reaching a commit.

### AB-117 · CI least privilege and pinned actions
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-106
- **Acceptance:** `.github/workflows/ci.yml` sets `permissions: contents: read` at workflow level. Third-party actions are pinned to a full commit SHA (`actions/checkout`, `actions/setup-node`, `actions/upload-artifact`), and Renovate updates the SHAs. No `pull_request_target` trigger.
- **Notes (2026-12-22):** the workflow has no `permissions:` block, so the token gets the repo default. Actions are pinned by tag only.

### AB-118 · Dependency audit gate in CI
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-106
- **Acceptance:** CI fails on high or critical advisories in production dependencies (`npm audit --omit=dev --audit-level=high`). Renovate vulnerability alerts are enabled in `renovate.json`.
- **Notes (2026-12-22):** `npm audit --omit=dev` reports 0 vulnerabilities today. Dev dependencies are not covered by this gate yet.
