# 0004 · Book language is kept per cart line

Status: Accepted (2026-12-22)

## Context
The printed book is written in one language. A visitor may buy several books, possibly in different languages, while using the site in another language.

## Decision
- The book language is a field of each cart line (`bookLanguage`), defaulting to the visitor's site language if supported, else English.
- Changing the site language never changes a book language already chosen.
- The order stores `book_language` per line and `ui_locale` once, for emails.

## Consequences
- Checkout must show the language on every article (AB-709).
- Book content must exist in every language offered; the list on sale at launch is open (question 22).
