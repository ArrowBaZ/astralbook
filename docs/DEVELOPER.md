# Developer guide

For anyone working on AstralBook: how the repo is laid out, how to run and test each part, and the rules we follow. Product scope and task status live in `planning/`; this guide covers the code.

## 1. Requirements

| Tool | Version | Notes |
|---|---|---|
| Node.js | 22 or newer (developed on 24) | `engine-strict=true` in the storefront `.npmrc` |
| npm | 11 | ships with Node 24 |
| Git | any recent | |

No global tools are needed. Everything runs through the root `package.json` scripts.

## 2. First run

```sh
git clone <repo-url> astral-claude && cd astral-claude
npm ci                                   # one install for all workspaces
npm run dev                              # http://localhost:5173 (EN) and /fr (FR)
```

Optional: copy the `.env.example` files to `.env` when a package needs a secret. The storefront needs no secret. Its build variables (site URL, Supabase publishable key) are in section 6.

## 3. Repository layout

```
apps/
  ecommerce-site/        SvelteKit 3 storefront, English and French
    messages/            en.json, fr.json: every user-facing string
    project.inlang/      Paraglide project settings
    src/hooks.ts         reroute: strips the /fr prefix for routing
    src/hooks.server.ts  language redirect, <html lang> and dir per request
    src/lib/locale-data.ts  EU locale list, detection and URL rules (pure)
    src/lib/book-language.ts  book language rules and cart line type (pure)
    src/lib/components/LanguageSwitcher.svelte  switcher in the header
    src/routes/          pages
    src/lib/paraglide/   GENERATED, git-ignored
services/
  natal-chart/           chart core (not started, E03)
  book-builder/          layout and PDF (not started, E04)
  print-worker/          Lulu integration
    lib/lulu.mjs         pure helpers and Lulu HTTP calls
    shipping-probe.mjs   CLI: shipping options per country
    test/                node:test suites
planning/                epics, backlog, logbook, open questions
docs/                    this guide
.github/workflows/ci.yml CI: lint, check, test, build
```

Workspaces are declared in the root `package.json` (`apps/*`, `services/*`). Shared tooling lives at the root; each package owns its own dependencies.

## 4. Commands

Run from the repo root.

| Command | What it does |
|---|---|
| `npm run dev` | Storefront dev server |
| `npm run lint` | ESLint in every workspace that has a `lint` script |
| `npm run check` | Paraglide compile, `svelte-kit sync`, `svelte-check` (type check) |
| `npm test` | Unit tests in every workspace (Vitest for the storefront, `node:test` for print-worker) |
| `npm run build --workspace ecommerce-site` | Runs `npm run paraglide`, then the production build |
| `npm run probe --workspace print-worker` | Lulu shipping probe (needs sandbox keys) |

CI runs `npm ci`, lint, check, test and the storefront build on every push and pull request. Run the same four locally before you push.

## 5. Storefront

### 5.1 Stack

SvelteKit 3 with Svelte 5 runes, TypeScript (strict), Vite 8, Vitest 5, ESLint 10 (`svelte` and `typescript-eslint` rules), Paraglide JS 3 for i18n.

### 5.2 Imports

SvelteKit 3 removed `$lib`. Use the `#lib` alias:

```ts
import { m } from '#lib/paraglide/messages.js';
```

Include the `.js` extension when importing Paraglide runtime or server modules. Without it, TypeScript cannot resolve them.

### 5.3 Internationalisation (24 EU languages)

- **Locales:** the 24 official EU languages (ISO 639-1). English is the base locale with no URL prefix; every other language uses `/<code>`, for example `/fr` or `/pl/...`. The list is `EU_LOCALES` in `src/lib/locale-data.ts`. `project.inlang/settings.json` must list the same codes; `src/i18n.spec.ts` checks it.
- **Native names:** `NATIVE_NAMES` in `src/lib/locale-data.ts` (shown in the switcher).
- **Strings:** `messages/<code>.json`, one file per language, snake_case keys. Every file has the same keys as `en.json`; `src/i18n.spec.ts` fails otherwise. Use `m.key()` in components; never hard-code copy.
- **Adding a string:** add the key to all 24 files, then use it. `npm run paraglide` regenerates `src/lib/paraglide/`.
- **Translations:** the current drafts are not native-reviewed (AB-111).

#### How the language is chosen

| Visitor does | Result |
|---|---|
| Opens `/fr` | French page. Saved as the preferred language (cookie `PARAGLIDE_LOCALE`). |
| Opens `/` with a saved cookie | Redirected (302) to the saved language. |
| Opens `/` with no cookie and `Accept-Language: fr-BE` | Redirected to `/fr`. Regional tags match their language. |
| Opens `/` with no supported language in `Accept-Language` | Stays on English. |
| Opens `/fr` and the cookie says English | Stays French: the URL always wins. |

The rules are in `src/hooks.server.ts` (redirect) and `src/lib/locale-data.ts` (`pickLocale`, `localizePath`). The redirect is skipped for assets, `__data.json` requests and non-HTML requests. Pages carry `Vary: Accept-Language, Cookie`.

#### Changing the language

`src/lib/components/LanguageSwitcher.svelte` is in the layout header. It keeps the same route, query string and fragment. With JavaScript, the change is a client-side navigation (`goto` with `reset: false`), so the layout, scroll position and page state stay. Without JavaScript, the link is a normal page load. Every page has `hreflang` alternates for the 24 versions, set in `src/routes/+layout.svelte`.

The cart must never depend on the URL or on page state. It is kept on the server, keyed by the visitor (AB-701), so a language change cannot lose it.

#### Book language

The language the printed book is written in is separate from the site language. Rules, in `src/lib/book-language.ts`:

- Default: the visitor's site language if it is one of the 24, otherwise English.
- The visitor can change it per book (picker, AB-608).
- Every cart line has its own `bookLanguage`; `createCartLine` requires it.
- The order keeps `book_language` per line and `ui_locale` for emails (AB-808).
- Changing the site language does not change a book language already chosen.

### 5.4 Routes and pages

Pages live in `src/routes/`. Do not create a `[lang]` folder: Paraglide and `src/hooks.ts` handle the prefix.

### 5.5 Adapter and hosting

`@sveltejs/adapter-static` (ADR 0006). Every route is prerendered, so `npm run build` writes plain files to `apps/ecommerce-site/build/`. Those files are uploaded to the OVHcloud shared hosting. Section 14 covers the upload. The VPS files in `apps/ecommerce-site/deploy/` are not used.

## 6. Environment and secrets

- Each package has a `.env.example` that lists every variable it reads, with empty values or commented placeholders.
- Copy it to `.env` in the same folder. `.env` and `.env.*` are git-ignored (except `.env.example`).
- Read secrets on the server only. Never put a secret in a `PUBLIC_` variable or in client code.
- Use sandbox keys until the go / no-go (AB-1405). Account and key list: `planning/questions/api-keys-and-accounts.md`.

### 6.1 Storefront build variables

| Variable | Read at | Needed for | Value |
|---|---|---|---|
| `PUBLIC_SITE_URL` | build | canonical URLs, sitemap, robots, hreflang | `https://editionscelestes.com` (production) |
| `PUBLIC_SUPABASE_URL` | build, in the browser | analytics (`src/lib/analytics.ts`) | Supabase project URL |
| `PUBLIC_SUPABASE_ANON_KEY` | build, in the browser | analytics | Supabase **publishable** key, `sb_publishable_…`. Public by design. Never put a `service_role` key here. |

Set them in `apps/ecommerce-site/.env` (git-ignored) so every build picks them up, or pass them on the command line (section 14.2). If the two Supabase variables are empty, analytics turns itself off and the build still works.
- A key that was pasted in chat, or committed by mistake, must be rotated at once. Runbook: AB-1208.

## 7. Lulu shipping probe

```sh
cp services/print-worker/.env.example services/print-worker/.env   # then fill in the sandbox keys
npm run probe --workspace print-worker
npm run probe --workspace print-worker -- --countries FR,DE --pages 48 --pod 0600X0900.BW.STD.PB.060UW444.MXX
```

- stdout is JSON, one entry per country. Save it to a file to diff runs.
- stderr has one summary line per country.
- Exit code is `0` when every country succeeded, `1` otherwise. A missing key also exits `1`.
- `--pod` must be the dotted format (`0600X0900.BW.STD.PB.060UW444.MXX`). The legacy non-dotted format stops working on 1 February 2027.
- The default `--pod` is a paperback sample. Replace it with the hardcover ID once confirmed (AB-1003).
- Country codes: FR, DE, IT, ES, BE, NL, GB, US, JP, AU (see `SAMPLE_ADDRESSES` in `lib/lulu.mjs`).

## 8. Testing

- **Storefront:** Vitest, files `src/**/*.spec.ts` (node environment). Assertions are required in every test (`expect.requireAssertions` is on).
- **Print worker:** `node:test`, files `test/*.test.mjs`. No dependencies to install.
- Pure logic goes in a module that the tests import. Network calls take `fetchImpl` as a parameter so tests can replace it.
- Add a test with any new branch, loop, parser, money or security logic. Trivial changes need none.

## 9. Code conventions

- **Commits:** Conventional Commits, with the task ID from the planning board. Example: `feat(AB-107): scaffold storefront with Paraglide`.
- **Branches:** short-lived, named after the task: `ab-107-storefront-scaffold`.
- **Scope:** do the smallest change that fully works. Reuse what the repo already has before adding a dependency.
- **Shortcuts:** when you take a shortcut with a known limit, leave a comment in this form: `shortcut: <the limit>, <when to upgrade>`. Open shortcuts are listed in section 10 and in `planning/BACKLOG.md`.
- **Comments:** only the why that the code cannot show.
- **Planning:** when a task changes status, update its epic file, add a row to `planning/LOGBOOK.md`, and update the counts in `planning/BACKLOG.md`. See `planning/README.md`.

## 10. Known limits

| Area | Limit | Tracked |
|---|---|---|
| Language links | Built with `localizeHref`, not typed by `resolve()`. Eslint-disable lines mark them. | AB-107, AB-113 |
| Translations | The 24 UI languages are machine-drafted, not native-reviewed. | AB-111 |
| Language switch | Checked with curl and unit tests; no browser test yet. | AB-113 |
| Paraglide plugin | Dev only. Builds run the CLI first, so both use the same generated files. | AB-110 |
| Adapter | `adapter-static` (ADR 0006). Hosting is OVH shared, uploaded by hand (section 14). | AB-1413 |
| Storefront env | No validation yet: there is no secret to validate. | AB-103 |
| Chart and PDF services | Folders exist, no code. | E03, E04 |
| Analytics auth header | `src/lib/analytics.ts` sends the publishable key as `Authorization: Bearer`. Supabase publishable keys are not JWTs, so the write may be rejected and the failure is silent. Remove the header once a row lands. | open |
| Deploy | Manual SFTP upload, no CI deploy. The OVH plan has no SSH or key login. Apache redirects add `:443` to the `Location` header. | AB-1413 |

## 11. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `Cannot find module '#lib/paraglide/...'` | Paraglide not compiled yet. Run `npm run paraglide --workspace ecommerce-site`, or `npm run check`. |
| `$lib has been removed. Use #lib instead` | Import from `#lib/...`, see 5.2. |
| `Missing LULU_CLIENT_KEY or LULU_CLIENT_SECRET` | Fill in `services/print-worker/.env`, see section 7. |
| `npm ci` fails on engines | Use Node 22 or newer: `node -v`. |
| Build logs `404 GET /journal` during prerender | Expected. The journal is French only (AB-1311), so the English URL 404s. The build still succeeds. |
| Build logs `IMPORT_IS_UNDEFINED` for `PUBLIC_SUPABASE_*` in `src/lib/analytics.ts` | Reported on the last build with the variables passed on the command line. Check the analytics rows in Supabase after a deploy before you trust it (section 14.4). |
| Live sitemap lists `http://sveltekit-prerender/` | The build ran without `PUBLIC_SITE_URL`. Rebuild with it set (section 14.2) and upload again. |

## 12. Where to ask and decide

- Open questions and accounts: `planning/questions/`.
- Epics and acceptance criteria: `planning/epics/`.
- Product decisions with the recommendation attached: `planning/questions/questions.md`.

## 13. Checks that guard the repo

| Command | What it checks | Where it runs |
|---|---|---|
| `npm run planning:check` | Epic headers, task statuses, and `BACKLOG.md` counts agree with each other | `npm run lint`, CI, pre-commit when `planning/` changes |
| `npm run e2e --workspace ecommerce-site` | Browser tests: language detection, switch without reload, form draft, axe WCAG AA scans | CI (Chromium installed by the workflow) |
| `.githooks/pre-commit` | ESLint on staged storefront files, syntax check on staged print-worker files | Every commit (set by `npm run prepare`) |
| `.githooks/commit-msg` | Commit message is `type(AB-123): summary` | Every commit |

To skip the hooks in an emergency: `git commit --no-verify`. CI still runs everything.

The browser tests run against the dev server on port 5173 (`playwright.config.ts`). The first request to each route compiles it, so the helpers retry clicks until Svelte has attached its handlers.

Gotcha: the `paraglide` script must pass the same `--strategy` as `vite.config.ts` (`url cookie baseLocale`). Without it the CLI writes a runtime that ignores the URL, and `/fr` renders in English. `npm run check` and `npm run build` both run that script.

## 14. Deploying the storefront (OVHcloud shared hosting)

The storefront is a static site (ADR 0006). There is no server to run: checkout, orders and print jobs run on Supabase. A deploy is: build locally, upload `build/` over SFTP, check the live site.

### 14.1 What is what

| Item | What it is | Where |
|---|---|---|
| `apps/ecommerce-site/build/` | Output of `npm run build`. Upload its contents, not the folder itself. | Local, git-ignored |
| `static/.htaccess` | Apache rules: `/product` 301 to `/natal-chart-book-gift`, `frame-ancestors 'none'`. Copied into `build/` by the build. | Repo |
| `static/` (`og-image.png`, `apple-touch-icon.png`) | Files served as they are. | Repo |
| `PUBLIC_SITE_URL` | Build-time. Sets the canonical origin in sitemap, robots and hreflang. | `.env` or command line |
| `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` | Build-time. Used by analytics in the browser. | `.env` or command line |
| SFTP host | `ftp.cluster130.hosting.ovh.net`, port 22, SFTP only. The OVH plan has no SSH and no key login: use the FTP account password. | OVH panel |
| FTP user | The main account on the OVH hosting (`editioq` at the time of writing). | OVH panel |
| Web root | The folder Apache serves for the domain: `/homez.1012/<user>/www` is assumed. Confirm it in the OVH panel before the first `--delete` upload. | OVH panel |
| Domain | `https://editionscelestes.com` (sender domain for email, see ADR 0010). Confirm it is the site domain. | OVH panel |

### 14.2 Build with the right variables

Preferred: put the values in `apps/ecommerce-site/.env` once (git-ignored), then:

```sh
cd apps/ecommerce-site
npm ci                     # first time, or after dependency changes
npm test && npm run check  # must pass before a deploy
npm run build              # paraglide, then vite build with adapter-static
```

Or pass them for one build only (the values are not written to a file):

```sh
cd apps/ecommerce-site
PUBLIC_SITE_URL=https://editionscelestes.com \
PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co \
PUBLIC_SUPABASE_ANON_KEY=sb_publishable_<key> \
npm run build
```

Checks on the output, before you upload:

```sh
grep -c 'https://editionscelestes.com' build/sitemap.xml       # more than 0
grep -rl 'sveltekit-prerender' build || echo 'no placeholder origin'
ls build/.htaccess build/fr/journal/index.html                  # both exist
```

Expected build logs: `Wrote site to "build"` and `done`. Two warnings are known: the `404 GET /journal` prerender line (section 11) and the `IMPORT_IS_UNDEFINED` lines for the Supabase variables in `analytics.ts` (section 10).

### 14.3 Upload

Use `lftp`. It mirrors `build/` into the web root and removes files that are no longer in the build. The FTP password is typed at the prompt and is never stored in the repo.

```sh
lftp -u <ftp-user> sftp://ftp.cluster130.hosting.ovh.net -e "mirror -R --delete --verbose=1 apps/ecommerce-site/build /homez.1012/<ftp-user>/www; bye"
```

Run it from the repo root. To avoid typing the password each time, `~/.netrc` (with `chmod 600`) also works. Delete it when the deploy is over: it holds the password in plain text. `--delete` empties the web root of anything not in `build/`. Check the web root path first.

### 14.4 Verify the live site

```sh
curl -sI https://editionscelestes.com/ | head -1                 # HTTP/2 200
curl -sI https://editionscelestes.com/ | grep -i content-security  # frame-ancestors 'none'
curl -s https://editionscelestes.com/sitemap.xml | grep -c editionscelestes.com   # not 0
curl -s https://editionscelestes.com/sitemap.xml | grep -c sveltekit-prerender    # must be 0
curl -s -o /dev/null -w '%{http_code}\n' https://editionscelestes.com/fr/journal/ # 200
curl -s -o /dev/null -w '%{http_code}\n' https://editionscelestes.com/journal     # 404, expected
curl -sI https://editionscelestes.com/product | grep -i location                  # 301 to natal-chart-book-gift
```

Then open the site in a browser: the language switch, the journal, and an order step. Analytics rows appear in the `analytics_events` table in Supabase once the browser calls it (see section 10).

### 14.5 Rollback

Keep a copy of each release's `build/` folder outside the repo (for example, `tar czf` with the date and the git commit). To roll back, run the upload in 14.3 with that folder in place of `build/`.
