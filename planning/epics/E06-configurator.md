# E06 · Configurator & Preview

**Goal:** a three-step flow that collects birth data and shows the "wow" preview before purchase.
**Status:** 0 of 9 done.

### AB-601 · Step 1: first name, gift or dedication
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** AB-005, AB-203
- **Note (2026-12-22):** first name, dedication with hint, and unknown birth time option built on step 1.
- **Acceptance:** first name required. Optional gift or dedication with a length limit. Unknown birth time follows the rule from AB-005.

### AB-602 · Step 2: date, time and place
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** L · **Depends on:** AB-302, AB-307
- **Note (2026-12-24):** the browser date input was replaced with three selects (day, month, year). Years run from the current year back to 1900. Unit and E2E tests updated.
- **Note (2026-12-22):** date, time and place validated in the browser, with a static city list. No timezone shown back, no server validation (AB-307).
- **Acceptance:** date and time inputs with validation. Place autocomplete. Timezone shown back to the user for confirmation.

### AB-603 · Step 3: preview and edition choice
- **Status:** TODO · **Priority:** P0 · **Size:** L · **Depends on:** AB-304, AB-602
- **Note (2026-12-22):** the preview always uses a fixed sample chart (`SAMPLE_CHART`). The real preview waits for AB-304. Standard or Premium choice not on the preview step.
- **Acceptance:** calls the natal-chart preview and shows the limited result. Standard or Premium choice. Add to cart.

### AB-604 · Draft persistence
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-104, AB-603
- **Note (2026-12-22):** draft kept in localStorage (`src/lib/draft.ts`) and restored on reload. Server draft_id and expiry wait for AB-104 and AB-1210.
- **Acceptance:** the server stores a draft with `draft_id` and an expiry. A copy is kept in localStorage so a refresh does not lose the input.

### AB-605 · Rate limit on the preview endpoint
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-603
- **Acceptance:** per-IP limit on the preview endpoint. Returns 429 with a clear message. Limit values are configurable.

### AB-606 · Per-book configuration in a bundle
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-006, AB-603
- **Note (2026-12-22):** one set of birth data for the whole cart; every copy in a bundle shares it.
- **Acceptance:** each book in a bundle has its own name and birth data, or a documented shared-data option.

### AB-607 · Privacy notice before the preview
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-1202
- **Note (2026-12-22):** notice on step 2 says the data is deleted "as our privacy policy says", with no period given. Policy not written yet (AB-1202).
- **Acceptance:** the user sees what data is used, why, and how long it is kept, before the preview is calculated.

### AB-608 · Book language picker
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-603, AB-114
- **Note (2026-12-22):** picker on step 2, default from the visitor's language, saved with the draft. Not yet shown on the preview or in the cart (AB-709).
- **Acceptance:** the configurator shows the book language, set to the visitor language by default (AB-114 rule). The visitor can change it to any of the 24 EU languages. The choice is saved with the draft (AB-604) and shown again on the preview. Label and hint come from the message files, in the chosen UI language.

### AB-609 · Tell apart the interface language and the book language
- **Status:** TODO · **Priority:** P2 · **Size:** S · **Depends on:** AB-608
- **Note (2026-12-24):** the create page has a site language (header) and a book language (step 1 select). A visitor can set one to English and the other to French without noticing.
- **Acceptance:** the book language field explains that it sets the language of the book, and the header language switch does not change it. Checked in EN and FR.
