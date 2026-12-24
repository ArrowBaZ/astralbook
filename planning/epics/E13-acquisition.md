# E13 · Acquisition: SEO, Journal, Horoscope & Video

**Goal:** organic and recurring traffic that leads to the configurator.
**Status:** 0 of 7 done.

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
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-107
- **Acceptance:** sitemap generated. hreflang links between FR and EN pages.

### AB-1305 · Privacy-friendly analytics and funnel events
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-1202
- **Decision:** `planning/questions/questions.md` #19 (Plausible)
- **Acceptance:** events for preview started, preview completed, checkout started and order paid. No personal data in events.
- **Notes (2026-12-22):** Plausible chosen. Needs the site ID (`PUBLIC_ANALYTICS_SITE_ID`).

### AB-1306 · Promo video (25–30 s)
- **Status:** TODO · **Priority:** P2 · **Size:** L · **Depends on:** AB-1401
- **Acceptance:** video cut from the physical BAT or mockup. Hook, page turn, generic-vs-personalised contrast, call to action.

### AB-1307 · Keep private pages out of search
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-1304
- **Acceptance:** the birth form (`/create`), cart, checkout and order status pages send `<meta name="robots" content="noindex">`. `static/robots.txt` disallows the cart and checkout paths. The sitemap lists catalogue and content pages only. Checked with `curl` on each private page.
- **Notes (2026-12-22):** `static/robots.txt` has an empty `Disallow:`, so everything is crawlable. robots.txt only stops crawling, and a linked URL can still show up in search. `noindex` on the page is the control that counts, which is why the private pages are not disallowed.
