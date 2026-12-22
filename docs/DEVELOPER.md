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

Optional: copy the `.env.example` files to `.env` when a package needs a secret (see section 6). The storefront needs none yet.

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

### 5.5 Adapter

`adapter-auto` is used until hosting is chosen (AB-010). When it is, switch to the matching adapter and update this section.

## 6. Environment and secrets

- Each package has a `.env.example` that lists every variable it reads, with empty values or commented placeholders.
- Copy it to `.env` in the same folder. `.env` and `.env.*` are git-ignored (except `.env.example`).
- Read secrets on the server only. Never put a secret in a `PUBLIC_` variable or in client code.
- Use sandbox keys until the go / no-go (AB-1405). Account and key list: `planning/questions/api-keys-and-accounts.md`.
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
| Adapter | `adapter-auto`, not a host yet. Build prints a warning. | AB-010 |
| Storefront env | No validation yet: there is no secret to validate. | AB-103 |
| Chart and PDF services | Folders exist, no code. | E03, E04 |

## 11. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `Cannot find module '#lib/paraglide/...'` | Paraglide not compiled yet. Run `npm run paraglide --workspace ecommerce-site`, or `npm run check`. |
| `$lib has been removed. Use #lib instead` | Import from `#lib/...`, see 5.2. |
| `Missing LULU_CLIENT_KEY or LULU_CLIENT_SECRET` | Fill in `services/print-worker/.env`, see section 7. |
| `npm ci` fails on engines | Use Node 22 or newer: `node -v`. |
| Build warns "Could not detect a supported production environment" | Expected until hosting is chosen (AB-010). |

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
