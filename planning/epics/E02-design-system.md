# E02 · Design System "Celestial Editorial"

**Goal:** tokens and base components that every page uses.
**Status:** 0 of 6 done.

### AB-201 · CSS design tokens
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** S · **Depends on:** AB-107
- **Note (2026-12-22):** tokens in `src/app.css`, used by the pages. File not committed yet.
- **Acceptance:** tokens on `:root` for #FAF8F5, #F2EDE4, #7A8B7A, #C5A869, #232321, #E3DDD3. Dark-mode values defined. No hard-coded colours in components.

### AB-202 · Typography and font loading
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-201
- **Acceptance:** Cormorant Garamond, Inter or DM Sans, and JetBrains Mono loaded with `font-display: swap`. Fallback stack defined.

### AB-203 · Base components
- **Status:** IN REVIEW · **Priority:** P0 · **Size:** M · **Depends on:** AB-201
- **Note (2026-12-22):** header, stepper, cover, cart drawer, language switcher, natal wheel and zodiac glyphs built in `src/lib/components`. No Storybook yet (AB-204).
- **Acceptance:** button (2–4px radius), card (1px border), form inputs and labels. Each has default, hover, focus, disabled and error states.

### AB-204 · Storybook for the components
- **Status:** TODO · **Priority:** P2 · **Size:** M · **Depends on:** AB-203
- **Acceptance:** every base component has a story with its states.

### AB-205 · Accessibility pass
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-203
- **Acceptance:** text contrast meets WCAG AA. Visible focus on every interactive element. Keyboard-only path works through the header and configurator.

### AB-206 · Responsive grid and breakpoints
- **Status:** TODO · **Priority:** P1 · **Size:** S · **Depends on:** AB-201
- **Acceptance:** mobile-first breakpoints defined. 16px side gutter at phone width. No horizontal scroll on pages.
