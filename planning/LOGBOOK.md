# AstralBook — Logbook

Newest entries at the top. One row per status change. Format: date · task · change · summary.

| Date | Task | Change | Summary |
|---|---|---|---|
| 2026-12-22 | AB-102 | IN REVIEW → DONE (commit) | Local commit `628f6ea`. Public repo https://github.com/ArrowBaZ/astralbook created with origin set; push pending (run by you). |
| 2026-12-22 | Board | answers recorded | 25 questions answered in `questions/questions.md`. Epics, backlog and this log updated to match. |
| 2026-12-22 | AB-1003 | IN PROGRESS → IN REVIEW | Probe run on the paperback sample, 10 countries, all OK. Raw output in `services/print-worker/probe-results/`. Hardcover ID still open (question 4). |
| 2026-12-22 | AB-1004 | TODO → IN REVIEW | Shipping level policy proposed (cheapest within 12 days, and within 9 days for fast). Needs your OK. |
| 2026-12-22 | AB-010 | TODO → DONE | OVHcloud VPS in France for the storefront; Supabase EU (Frankfurt). `adapter-node` replaces `adapter-auto`; build, tests, check and lint pass. |
| 2026-12-22 | AB-007 | TODO → DONE | Our own checkout collects the address (Mollie does not). Sent to Lulu, deleted after shipping. |
| 2026-12-22 | AB-006 | TODO → DONE | Bundles may mix editions; 10% for 2 books, 15% for 3. |
| 2026-12-22 | AB-005 | TODO → DONE | Visible choice on step 1 for unknown birth time. |
| 2026-12-22 | AB-009 | TODO → IN REVIEW | Retention 30 days after shipping. Lawyer to confirm (AB-1201). |
| 2026-12-22 | AB-008 | TODO → IN REVIEW | Free PDF on a download page. Physical extras still open. |
| 2026-12-22 | AB-003 | TODO → IN REVIEW | Mollie chosen. Fee table still to record (AB-702). |
| 2026-12-22 | AB-004 | TODO (partly answered) | OSS and VAT-inclusive prices confirmed. Lulu EU VAT and non-EU duties still open (accountant). |
| 2026-12-22 | AB-002 | TODO (decision noted) | Lulu kept as default; final after AB-1003 with hardcover and a proof order. |
| 2026-12-22 | AB-1102 | TODO → BLOCKED | Brevo chosen. Blocked on your sending domain and DNS (question 18). |
| 2026-12-22 | AB-1209 | TODO → BLOCKED | Company data filled from INSEE. Legal name as on the Kbis and contact email still open (question 12). |
| 2026-12-22 | AB-1206 / AB-1305 | decided | Sentry (EU) and Plausible chosen. Accounts and keys still to create. |
| 2026-12-22 | AB-301 / AB-302 / AB-303 | decided | Free ephemeris (ADR 0005 accepted), Nominatim, Placidus. Implementation still TODO. |
| 2026-12-22 | AB-111 / AB-114 | decided | Launch with the UI drafts for 24 languages. Book languages on sale: EN, FR, DE, ES, IT, NL, to confirm. |
| 2026-12-22 | AB-1201 / AB-1202 | checklist written | `legal/lawyer-checklist.md` for the CGV and privacy review. No lawyer yet. |
| 2026-12-22 | AB-103 | IN REVIEW (unchanged) | Storefront env validation waits for E05/E07. `.env.example` now lists Supabase, Mollie, Brevo, Sentry, Plausible names. |
| 2026-12-22 | AB-110 | TODO → DONE | Root cause: the Paraglide Vite plugin writes different output in build mode, which broke the running dev server. Plugin now dev-only; `npm run build` runs the CLI first. Dev server verified after repeated builds. |
| 2026-12-22 | AB-109 | TODO → DONE | Message plugin is a pinned dev dependency, referenced locally. Compile verified with no cache and a dead proxy. |
| 2026-12-22 | AB-112 | added → DONE | Language detection: `Accept-Language` redirect on `/`, saved cookie beats the header, URL prefix always wins. Checked on the dev server. |
| 2026-12-22 | AB-111 | added → IN REVIEW | 24 EU locales in Paraglide, six UI keys drafted in each. Native review pending (question 21). |
| 2026-12-22 | AB-113 | added → IN REVIEW | Language switcher keeps route, query and cart state. Browser test pending. |
| 2026-12-22 | AB-114 | added → IN REVIEW | Book language model: default from visitor language, per-line language, validation. Tests pass. |
| 2026-12-22 | AB-608 / AB-709 / AB-808 | added | Book language picker (configurator), per-line language (cart and checkout), order stores line language and UI locale. |
| 2026-12-22 | Board | review and rewrite | Repo review. Added AB-108 (developer docs, DONE) and AB-109 (remove Paraglide CDN fetch, TODO). Merged the bucket into AB-104/AB-105 (Supabase Storage, one account). Open decisions linked to `planning/questions/questions.md`. |
| 2026-12-22 | AB-110 | added | Reproduced: `npm run build` breaks a running dev server (shared `.svelte-kit/`). Workaround documented. |
| 2026-12-22 | AB-108 | TODO → DONE | `docs/DEVELOPER.md` written; README updated in root and packages. |
| 2026-12-22 | AB-1002 | DONE (code) | Probe split into `lib/lulu.mjs` and the CLI. Timeouts, per-country errors, exit codes; `--json` claim removed (stdout is always JSON). 6 `node:test` tests. |
| 2026-12-22 | AB-107 | TODO → DONE | SvelteKit storefront with Paraglide (EN base, FR). Build, check, lint, tests pass; `/` and `/fr` checked on the dev server. |
| 2026-12-22 | AB-106 | TODO → IN REVIEW | CI workflow written (`.github/workflows/ci.yml`). Same commands pass locally; not run on GitHub yet. |
| 2026-12-22 | AB-103 | TODO → IN REVIEW | `.env.example` for storefront and print-worker. Probe validates keys at startup; storefront validation waits for its first secret. |
| 2026-12-22 | AB-102 | TODO → DONE | `git init` (no commit). Root `.gitignore`, commit style in root `README.md`. |
| 2026-12-22 | AB-101 | TODO → DONE | npm workspaces: `apps/ecommerce-site`, `services/{natal-chart,book-builder,print-worker}`. Probe moved from `services/lulu-probe` to `services/print-worker`. |
| 2026-12-22 | AB-1003 | TODO → IN PROGRESS | Probe script ready. Waiting for sandbox keys and the hardcover `pod_package_id`. |
| 2026-12-22 | AB-1002 | TODO → DONE | Created `services/lulu-probe/shipping-probe.mjs` and `.env.example`. Syntax checked, not yet run. |
| 2026-12-22 | AB-1001 | TODO → DONE | Lulu shipping research: print sites, shipping levels, EU VAT collection, print-job enum, dotted `pod_package_id` format. |
| 2026-12-22 | AB-001 | TODO → DONE | Launch scope set to EU first; worldwide kept as an option. |
| 2026-12-22 | AB-011 | TODO → DONE | End-to-end flow brainstorm completed; gaps captured across epics E03–E12. |
| 2026-12-22 | Board | created | Planning board created: 15 epics, 111 tasks. |
