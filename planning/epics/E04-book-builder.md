# E04 · Book Builder & Print PDF

**Goal:** a print-ready PDF generated from a frozen snapshot of the order, so the preview and the printed book match.
**Status:** 0 of 8 done.

### AB-401 · PDF template prototype and tool choice
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-303
- **Acceptance:** HTML/CSS Print, WeasyPrint or Typst chosen with a reason. Three pages render: intro, identity and wheel, one house spread.

### AB-402 · Page 1: intro and identity block
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-401
- **Acceptance:** intro page with the first name. Identity block with the chart wheel from AB-305.

### AB-403 · House-by-house double spread
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-401
- **Acceptance:** one spread per house, fixed layout, text fits without overflow for the longest text.

### AB-404 · Lulu print specs
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-401, AB-1003
- **Acceptance:** trim size, bleed, margins, embedded fonts and colour profile match the Lulu spec sheet for the chosen dotted `pod_package_id`.

### AB-405 · Order snapshot contract
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-304
- **Acceptance:** versioned JSON schema. The full chart JSON and the edition are copied into the order at payment time. Later changes to chart code cannot alter a paid order.

### AB-406 · Deterministic book generation
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-405, AB-403
- **Acceptance:** same snapshot gives the same PDF bytes (or the same page content hash). A test proves it.

### AB-407 · Hardcover cover with spine width
- **Status:** TODO · **Priority:** P1 · **Size:** L · **Depends on:** AB-404
- **Acceptance:** cover PDF with spine width calculated from page count. Wrap area matches the Lulu template.

### AB-408 · PDF preflight checks
- **Status:** TODO · **Priority:** P1 · **Size:** M · **Depends on:** AB-404
- **Acceptance:** before upload: page count valid for the binding, page size correct, fonts embedded, no empty pages. Failures stop the job with a clear reason.
