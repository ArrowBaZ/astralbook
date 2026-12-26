# E05 · Storefront & Product Pages

**Goal:** the editorial pages that sell the three editions and the bundles.
**Status:** 0 of 10 done.

### AB-501 · Home page
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** L · **Depends on:** AB-203
- **Note (2026-12-22):** hero, editions and journal sections built. Mobile QA is AB-506.
- **Acceptance:** hero, reassurance strip, comparison of the three editions, link to the Feuilleter preview.

### AB-502 · Product detail page (PDP)
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** AB-203, AB-1005
- **Note (2026-12-22):** gallery and 1, 2, 3 book bundle selector with discount built. Shipping saving per bundle not shown yet (AB-1005).
- **Acceptance:** gallery, bundle selector for 1, 2 or 3 books, and the shipping saving shown per bundle size.

### AB-503 · Le Livre (catalogue) page
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-502
- **Note (2026-12-22):** no separate page. Editions sit on the home page (#editions). Decide whether this page is still needed.
- **Acceptance:** lists the editions with a link to each PDP.

### AB-504 · Header and footer
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-203
- **Note (2026-12-22):** header built; the language switcher is in the layout header (AB-113). Footer has no legal or contact links yet (AB-1201, AB-1209).
- **Acceptance:** header: Le Livre, Créer mon thème, Horoscope, Le Journal, À propos, Panier. Footer links to CGV, privacy, legal mentions and contact.

### AB-505 · "Feuilleter" interactive preview
- **Status:** TODO · **Priority:** P2 · **Size:** M · **Depends on:** AB-501
- **Note (2026-12-22):** home page has two Feuilleter tabs, not page turning. Not started.
- **Acceptance:** the user can turn through sample pages. Works without JavaScript for the first page.

### AB-506 · Mobile QA on the storefront
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-501, AB-502
- **Note (2026-12-24):** the preprod review covered desktop and 390 px in Chromium only. Real iOS and Android devices are still needed here.
- **Acceptance:** all pages checked at 360px and 390px width. No horizontal scroll. Touch targets 44px or more.

### AB-507 · Basket button accessible name
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-203
- **Note (2026-12-24):** the header basket button has `aria-label="Open basket (1)"`, but the visible text is only the badge. axe reports `label-content-name-mismatch` (WCAG 2.5.3) on all 36 page views of the preprod review.
- **Acceptance:** the visible label is part of the accessible name, the item count is announced, and axe reports no `label-content-name-mismatch` on any page.

### AB-508 · Touch targets of at least 24 × 24 px
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-203
- **Note (2026-12-24):** journal sign links are about 18 px tall (14 of them on the article page). Product edition and bundle radio inputs are 13 × 13 px. Check whether the wrapping label is the real click area.
- **Acceptance:** interactive targets meet WCAG 2.2 target size (2.5.8, 24 px minimum), or the label they sit in is the target. Checked on EN and FR, desktop and 390 px.

### AB-509 · One page count for the book, everywhere
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-401
- **Note (2026-12-24):** the home hero and the product page say "240 pages". The Generic edition card says "180 pages · Hardcover". Only one can be right, and a customer will compare them.
- **Acceptance:** the page count per edition is confirmed against the book builder spec, and the same number appears on home, product and cart in EN and FR.
- **Built (2026-12-25):** Generic card now says 240 pages in all 24 locales, matching home, product and cart. Choice made by the board, to confirm.
### AB-510 · Minimum text size and decorative chart labels
- **Status:** TODO · **Priority:** P2 · **Size:** S · **Depends on:** AB-201
- **Note (2026-12-24):** uppercase "kicker" labels are 11 px on most pages. The zodiac labels inside the home chart SVG are 5.5 px. They may be decorative; if so they need `aria-hidden`.
- **Acceptance:** text that carries meaning is at least 12 px. Decorative SVG labels are `aria-hidden="true"`, or sized up.
