# E03 · Natal Chart Service (deterministic core)

**Goal:** from birth data to a reliable chart, for both the preview and the book.
**Status:** 0 of 7 done.

### AB-301 · Swiss Ephemeris integration and licence check
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-101
- **Decision:** `planning/questions/questions.md` #14 (free ephemeris, lower precision; no AGPL, no commercial licence)
- **Acceptance:** binding works in Node. Licence (AGPL or commercial) checked and recorded before shipping, since the app is commercial.
- **Notes (2026-12-22):** Decided 2026-12-22: a free, permissively licensed ephemeris. Swiss Ephemeris is not used. ADR 0005 updated. Library choice and precision check still to do.

### AB-302 · Place to coordinates and historical timezone
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-301
- **Decision:** `planning/questions/questions.md` #16 (Nominatim, free)
- **Acceptance:** place gives latitude, longitude and a timezone valid for the birth date, including pre-1900 dates. Geocoding provider chosen and its terms checked.
- **Notes (2026-12-22):** Decided: Nominatim (OpenStreetMap). Use an identifying User-Agent, at most one request per second, cache the results.

### AB-303 · Planet positions and houses
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-302
- **Decision:** `planning/questions/questions.md` #17 (Placidus)
- **Acceptance:** planets, angles and houses computed. House system chosen and written down. Output checked against two reference charts.

### AB-304 · Two output modes
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-303
- **Acceptance:** a limited preview JSON for the front end, and a full versioned JSON for the book. The two never mix fields.

### AB-305 · Chart graphics: SVG and 300 DPI PNG
- **Status:** TODO · **Priority:** P1 · **Size:** L · **Depends on:** AB-303
- **Acceptance:** SVG wheel renders in the browser. PNG at 300 DPI exports for print. Replaces the old canvas-to-md flow.

### AB-306 · Golden-file tests
- **Status:** TODO · **Priority:** P0 · **Size:** M · **Depends on:** AB-303
- **Acceptance:** fixed inputs produce fixed outputs. Test fails on any change to positions or houses.

### AB-307 · Input validation and error codes
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-302
- **Acceptance:** invalid date, unknown place and ambiguous place each return a distinct error code the front end can show.
