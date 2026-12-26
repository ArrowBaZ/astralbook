# AstralBook — Preprod review (2026-12-24)

Scope: the storefront (`apps/ecommerce-site`) on a dev server and on a production build. Nine routes (`/`, `/journal`, `/journal/scorpion`, `/product`, `/checkout`, `/a-propos`, `/mentions-legales`, `/preview`, `/create`) in EN and FR, at 1280 px and 390 px (36 page views).

Method: headless browser per page view (status, title, meta, headings, console and network errors, layout overflow, target sizes, small text); axe-core scan per page view; screenshots; load measurements on the production build (`node build`, port 4173); `curl` checks on SEO and header endpoints.

Not covered: the checkout and payment path, real iOS and Android devices, keyboard-only and screen-reader passes, LCP (not reported in the headless run).

## Findings and the tasks that track them

| Area | Finding | Task | Priority |
|---|---|---|---|
| Content | EN journal article shows French body text | AB-1311 | P0 |
| Content | 240 pages (home, PDP) vs 180 pages (Generic card) | AB-509 | P0 |
| SEO | No meta description, canonical, og:* or twitter:* on any of 36 views; no robots meta | AB-1308 | P0 |
| SEO | `/sitemap.xml` 404; robots.txt has no Sitemap line | AB-1304 (note added) | P1 |
| SEO | No JSON-LD (Organization, Article) | AB-1309 (+ AB-1303 Product) | P1 |
| GEO | `/llms.txt` 404 | AB-1310 | P2 |
| Security | No CSP, HSTS, nosniff, referrer or frame headers on `/` | AB-115 (note added) | P0 |
| Security | `/create` and other private pages not `noindex` | AB-1307 (note added) | P1 |
| Performance | One 458 kB (141 kB gzip) JS chunk on every route; 100–160 kB fonts; 108 kB home HTML | AB-119 | P1 |
| Performance | No LCP or Core Web Vitals measured | AB-1407 | P1 |
| Accessibility | Basket button name does not contain visible text (all views) | AB-507 | P1 |
| Accessibility | Duplicate landmark label on journal breadcrumb | AB-1408 (axe run) | P1 |
| Accessibility | Sign links about 18 px tall; product radios 13 px | AB-508 | P1 |
| Accessibility | 11 px labels; 5.5 px decorative SVG labels | AB-510 | P2 |
| Flow | Interface language and book language are separate and easy to mismatch | AB-609 | P2 |
| Dev | `/favicon.ico` and `/manifest.webmanifest` 404 | AB-121 | P2 |
| Dev | ESLint error in create page (`no-misused-promises`) | AB-120 | P2 |
| Testing | Accessibility scan not in CI; no keyboard or screen-reader pass | AB-1408, AB-1409 | P1 |
| Launch | No preprod smoke run on the production build | AB-1411 | P0 |

## Measurements (production build, 390 px, headless Chromium)

| Route | Requests | Transfer (decoded) | Script | Fonts | DOMContentLoaded |
|---|---|---|---|---|---|
| `/` | 34 | 910 kB | 603 kB | 163 kB | 65 ms |
| `/journal` | 33 | 800 kB | 610 kB | 116 kB | 37 ms |
| `/journal/scorpion` | 32 | 755 kB | 610 kB | 94 kB | 35 ms |
| `/product` | 32 | 789 kB | 602 kB | 117 kB | 20 ms |
| `/create` | 33 | 770 kB | 616 kB | 101 kB | 24 ms |

## What is good

- Server-rendered content on every route; hreflang with 25 alternates (EN, FR, the other locales and x-default) on every page.
- One h1 per page, `lang` set per locale, a skip link, labelled form fields, no images without alt, no horizontal overflow at 390 px, no 4xx responses or page errors on the route list.
- Three-step create flow with a stepper, draft autosave, and a path for buyers who do not know the birth time.

## Checks that pass today

- Unit tests (39), svelte-check (0 errors), birth-form E2E (3/3).
