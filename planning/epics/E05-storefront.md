# E05 · Storefront & Product Pages

**Goal:** the editorial pages that sell the three editions and the bundles.
**Status:** 0 of 6 done.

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
- **Acceptance:** all pages checked at 360px and 390px width. No horizontal scroll. Touch targets 44px or more.
