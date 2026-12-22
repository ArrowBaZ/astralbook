# E06 · Configurator & Preview

**Goal:** a three-step flow that collects birth data and shows the "wow" preview before purchase.
**Status:** 0 of 8 done.

### AB-601 · Step 1: first name, gift or dedication
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-005, AB-203
- **Acceptance:** first name required. Optional gift or dedication with a length limit. Unknown birth time follows the rule from AB-005.

### AB-602 · Step 2: date, time and place
- **Status:** TODO · **Priority:** P0 · **Size:** L · **Depends on:** AB-302, AB-307
- **Acceptance:** date and time inputs with validation. Place autocomplete. Timezone shown back to the user for confirmation.

### AB-603 · Step 3: preview and edition choice
- **Status:** TODO · **Priority:** P0 · **Size:** L · **Depends on:** AB-304, AB-602
- **Acceptance:** calls the natal-chart preview and shows the limited result. Standard or Premium choice. Add to cart.

### AB-604 · Draft persistence
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-104, AB-603
- **Acceptance:** the server stores a draft with `draft_id` and an expiry. A copy is kept in localStorage so a refresh does not lose the input.

### AB-605 · Rate limit on the preview endpoint
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-603
- **Acceptance:** per-IP limit on the preview endpoint. Returns 429 with a clear message. Limit values are configurable.

### AB-606 · Per-book configuration in a bundle
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-006, AB-603
- **Acceptance:** each book in a bundle has its own name and birth data, or a documented shared-data option.

### AB-607 · Privacy notice before the preview
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-1202
- **Acceptance:** the user sees what data is used, why, and how long it is kept, before the preview is calculated.

### AB-608 · Book language picker
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-603, AB-114
- **Acceptance:** the configurator shows the book language, set to the visitor language by default (AB-114 rule). The visitor can change it to any of the 24 EU languages. The choice is saved with the draft (AB-604) and shown again on the preview. Label and hint come from the message files, in the chosen UI language.
