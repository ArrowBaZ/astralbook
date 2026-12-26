# E13 · Acquisition: SEO, Journal, Horoscope & Video

**Goal:** organic and recurring traffic that leads to the configurator.
**Status:** 0 of 11 done.

### AB-1301 · Journal (blog) pipeline
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-107
- **Acceptance:** articles written as markdown, rendered with title, description and Open Graph tags. Published date and slug set.

### AB-1302 · Horoscope section
- **Status:** TODO · **Priority:** P2 · **Size:** L · **Depends on:** AB-1301
- **Acceptance:** recurring horoscope pages with Article and FAQPage schema. Update cadence agreed.

### AB-1303 · Product schema on PDPs
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-502
- **Acceptance:** Product schema with price and currency on each PDP. Validated with a structured-data test.

### AB-1304 · Sitemap, robots and FR/EN alternates
- **Status:** IN REVIEW · **Priority:** P1 · **Size:** S · **Depends on:** AB-107
- **Note (2026-12-24):** `/sitemap.xml` returns 404 and `static/robots.txt` has no `Sitemap:` line. hreflang (25 alternates) is already present on every page.
- **Acceptance:** sitemap generated. hreflang links between FR and EN pages.
- **Built (2026-12-25):** Sitemap at /sitemap.xml with hreflang per route; robots.txt is now a route with the Sitemap line and checkout disallowed in all languages.
### AB-1305 · Privacy-friendly analytics and funnel events
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-1202
- **Decision:** `planning/questions/questions.md` #19 (Plausible)
- **Acceptance:** events for preview started, preview completed, checkout started and order paid. No personal data in events.
- **Notes (2026-12-22):** Plausible chosen. Needs the site ID (`PUBLIC_ANALYTICS_SITE_ID`).

### AB-1306 · Promo video (25–30 s)
- **Status:** TODO · **Priority:** P2 · **Size:** L · **Depends on:** AB-1401
- **Acceptance:** video cut from the physical BAT or mockup. Hook, page turn, generic-vs-personalised contrast, call to action.

### AB-1307 · Keep private pages out of search
- **Status:** IN REVIEW · **Priority:** P1 · **Size:** S · **Depends on:** AB-1304
- **Note (2026-12-24):** confirmed: no page in the review has a robots meta tag, so private pages are indexable today.
- **Acceptance:** the birth form (`/create`), cart, checkout and order status pages send `<meta name="robots" content="noindex">`. `static/robots.txt` disallows the cart and checkout paths. The sitemap lists catalogue and content pages only. Checked with `curl` on each private page.
- **Notes (2026-12-22):** `static/robots.txt` has an empty `Disallow:`, so everything is crawlable. robots.txt only stops crawling, and a linked URL can still show up in search. `noindex` on the page is the control that counts, which is why the private pages are not disallowed.
- **Built (2026-12-25):** noindex on /create, /checkout and /preview in every language; checkout disallowed in robots.txt. Order status page not built yet (AB-801).
### AB-1308 · Per-page metadata: title, description, canonical and social tags
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** AB-1304
- **Note (2026-12-24):** on all 36 page views of the preprod review there is no `meta description`, no `canonical`, no `og:*` and no `twitter:*` tag. The home title is only "Éditions Célestes". `robots` is not set, so `noindex` on private pages (AB-1307) is still missing.
- **Acceptance:** every page has a unique title and description in its language, a canonical URL for that locale, and og:title, og:description and og:image. The audit used in the review reports 0 missing on the 36 page views.
- **Built (2026-12-25):** Shared Seo component: unique title, description, canonical, og and twitter tags on every page. og:image points at /og-image.png, which does not exist yet (1200x630 PNG needed).
### AB-1309 · Organization and Article structured data
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-1301, AB-1209
- **Note (2026-12-24):** the site has no JSON-LD at all. AB-1303 covers Product only.
- **Acceptance:** Organization on the home page (name, logo, contact from AB-1209). Article on each journal entry (headline, datePublished, author). Both pass the Google Rich Results test or the schema.org validator.

### AB-1310 · llms.txt and AI-crawler policy
- **Status:** TODO · **Priority:** P2 · **Size:** S · **Depends on:** AB-1304
- **Note (2026-12-24):** `/llms.txt` returns 404. The site is server-rendered, which helps AI crawlers, but nothing summarises the editions, prices and languages for them.
- **Acceptance:** `/llms.txt` describes the editions, prices, languages and the journal. The owner decides whether AI crawlers are allowed, and robots.txt reflects that decision.

### AB-1311 · English journal chronicles
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** AB-1301
- **Note (2026-12-24):** on `/journal/scorpion` the English page shows French body text under an English UI. `src/lib/journal.ts` says the chronicles are French copy only.
- **Acceptance:** either each journal entry exists in every launch language (AB-114), or the journal is hidden in the languages without a translation. No EN page shows French article text.
- **Built (2026-12-25):** Journal is French-only: /journal returns 404 elsewhere, journal links and sitemap entries show only in French.