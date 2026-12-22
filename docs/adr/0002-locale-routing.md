# 0002 · Locale in the URL, Paraglide, redirect on first visit

Status: Accepted (2026-12-22)

## Context
24 EU languages. Search engines need one URL per language. Visitors should land in their language without losing the page they came for.

## Decision
- Base locale English has no prefix; every other language is `/<code>`.
- Paraglide compiles the messages. The URL is the source of truth.
- `src/hooks.server.ts` redirects only `/` (page requests, not assets or data), to the saved cookie language, else the best `Accept-Language` match.
- Language choice is stored in the `PARAGLIDE_LOCALE` cookie. A URL prefix always wins over the cookie.
- The switcher changes language without a full reload and keeps route, query and fragment.

## Consequences
- Every page needs `hreflang` alternates (done in the layout).
- Responses carry `Vary: Accept-Language, Cookie`.
- A visitor who bookmarks `/` and expects English will be sent to their saved language. Accepted: the choice was theirs.
- Message catalogues must have the same keys in all 24 languages (tested).
