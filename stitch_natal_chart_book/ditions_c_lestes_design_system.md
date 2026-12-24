---
name: "Éditions Célestes — Celestial Editorial"
description: "Quiet-luxury editorial design system for personalized natal chart hardcover books, pairing Alabaster linen surfaces, Charcoal Ink typography, and 1px brushed gold celestial line art."
---

## Overview

Éditions Célestes embodies a **Celestial Editorial / Quiet Luxury** aesthetic inspired by contemporary independent publishing houses and refined architectural stationery. Every interface feels like turning the thick, uncoated cotton-linen pages of a bespoke art book—calm, unhurried, and astronomically precise.

The system rejects dark mystical clichés, neon gradients, and ornamental clutter. Instead, it relies on generous negative space, crisp 1px hairlines, subtle 2px–4px bookbinding corners, and restrained brushed-gold accents for celestial diagrams and premium editions.

## Colors

The palette is anchored in warm paper tones and deep ink, with sage green for organic calm and brushed gold reserved exclusively for 1px celestial line art, natal wheel geometry, and Premium edition markers.

- **Primary (`primary` / `on-primary`):** Deep Charcoal (`#2C2C2A`) with Alabaster (`#FAF8F5`) text for primary CTAs and active controls.
- **Surface (`surface` / `on-surface`):** Alabaster / Linen (`#FAF8F5`) ground with Charcoal Ink (`#232321`) primary copy—never pure `#000000`.
- **Surface Container (`surface-container` / `on-surface-container`):** Cream Stone (`#F2EDE4`) for secondary cards, book preview trays, and drawer summary blocks.
- **Secondary Text (`on-surface-variant`):** Taupe Grey (`#66625C`) for supporting descriptions, metadata labels, and helper hints.
- **Accents (`sage`, `gold`):** Sage Green (`#7A8B7A`) for subtle botanical/calm highlights and Brushed Gold (`#C5A869`) for 1px celestial line art, step indicators, and Premium badges.
- **Borders (`outline-variant`):** Dark Linen (`#E3DDD3`) for crisp 1px flat hairlines with zero heavy drop shadows.

```yaml
colors:
  primary: "#2C2C2A"
  on-primary: "#FAF8F5"
  surface: "#FAF8F5"
  on-surface: "#232321"
  surface-container: "#F2EDE4"
  on-surface-container: "#232321"
  surface-variant: "#E3DDD3"
  on-surface-variant: "#65625C"
  outline: "#66625C"
  outline-variant: "#E3DDD3"
  sage: "#7A8B7A"
  gold: "#C5A869"
  alabaster: "#FAF8F5"
  cream-stone: "#F2EDE4"
  charcoal-ink: "#232321"
  taupe-grey: "#66625C"
  deep-charcoal: "#2C2C2A"
  dark-linen: "#E3DDD3"
```

## Typography

A three-voice editorial hierarchy: **Cormorant Garamond** brings literary grace and subtle italic accents to titles; **DM Sans** provides clean, high-legibility UI and body copy; **JetBrains Mono** renders astronomical coordinates, UTC offsets, and degree readouts with scientific precision.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 26px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.3px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.6px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.8px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.3px
```

## Layout & Spacing

Desktop layouts use a calm, centered editorial grid (max-width `1200px` for full pages, `960px` for focused configurator flows) with generous breathing room. Mobile layouts collapse cleanly to a single column with `20px`–`24px` outer margins. All spacing follows a strict `4px` / `8px` rhythm.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  page-margin: 24px
  section: 48px
```

## Elevation & Depth

Flat, tactile editorial hierarchy. Depth is communicated strictly through surface value shifts (`surface` `#FAF8F5` → `surface-container` `#F2EDE4`) and crisp `1px` Dark Linen (`#E3DDD3`) borders. Heavy drop shadows, glassmorphism, and backdrop blurs are forbidden. Slide-over drawers use a clean `1px` left hairline border and a subtle warm charcoal scrim (`bg-charcoal-ink/30`) without blur.

## Shapes

Sharp, paper-like bookbinding geometry. Corners are intentionally restrained (`2px` to `4px`) to evoke trimmed archival paper, linen hardcover boards, and letterpress cards. Pill shapes (`9999px`) are avoided except for tiny status dots or circular celestial dial motifs.

```yaml
rounded:
  none: 0px
  xs: 2px
  sm: 3px
  DEFAULT: 4px
  md: 4px
  lg: 4px
  full: 9999px
```

## Motion & Micro-interaction

Unfurling like the pages of a hardcover book—deliberate, quiet, and free of bounce. Only `transform`, `opacity`, and `color` animate.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Cultured, calm, reassuring, and precise—never esoteric, hyperbolic, or salesy. Copy is written in refined French (*vous* form).
- **Capitalisation:** Sentence case for headings, buttons, and labels; subtle italic Cormorant Garamond accents for poetic emphasis (*votre ciel de naissance*).
- **Terminology:** Use *thème astral*, *carte du ciel*, *maisons*, *éphémérides*, *reliure toile*, *édition*. Avoid mystical clichés (*magie*, *destinée cosmique*, *vibrations*).
- **Action labels:** Clear French verb phrases naming the outcome (*Créer mon thème*, *Continuer vers la naissance*, *Ajouter au panier*, *Passer commande*).
- **Numbers & Coordinates:** Astronomical data, dates, and coordinates use `JetBrains Mono` with `tabular-nums` (e.g., `48°51'24" N · 2°21'07" E · UTC+1`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Drawer** → `@components/drawer.html` — `drawer-left`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
