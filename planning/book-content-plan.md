# Book content and design plan (draft, 2026-12-26)

Status: draft for review. Texts are not final copy. Nothing here is printed or sold yet.

## Design (Stitch project "AstralBook assets", projects/15292999036607066726)
Generated in Stitch on the "Éditions Célestes" palette (charcoal #2C2C2A, alabaster #FAF8F5, gold #C5A869). Trim: 6 x 9 in, the size of the sample Lulu ID in the probe.
- **Cover** (hardcover front): charcoal, gold zodiac-wheel line art, title "Your Natal Chart", placeholder [FIRST NAME]. Screen: dc44ba665f5346b78c41f7696ed2ad2c.
- **Guard page** (page de garde): alabaster, small chart wheel, gold rule, [FIRST NAME], "Born [DATE] at [TIME] in [PLACE]". Screen: d958bd9f028a41369a244f7b5ea38568.
- **Dedication** (dédicace): alabaster, italic serif [DEDICATION TEXT], gold ornaments, signature line. Screen: 4726eea1278f46d78ccb07bf5177b65c.
- The Stitch output is a screen image, not a print file. The print PDF is built separately (AB-401 tool choice, AB-404 print specs, AB-407 hardcover cover with spine).
- Screenshots could not be downloaded from the MCP (permission error on the file resource). They can be viewed in Stitch.

## Book structure (in order)
1. Cover, guard page, dedication (above).
2. Introduction: how to read the book, one page.
3. The chart at a glance: the wheel, Sun, Moon and Ascendant, with one paragraph each (AB-402).
4. Chart explanation from the result: a template filled from the chart snapshot (AB-405). It needs the chart engine (AB-301 to AB-304) before it can be generated. Slots: Sun sign, Moon sign, Ascendant, planets by sign and house, major aspects.
5. Generic texts (same for all readers, chosen from the chart):
   - 12 signs: one text each (about 150 words).
   - 12 houses: one text each (about 150 words).
   - 10 planets: one text each in each sign it can occupy (generic, short) (AB-403 spreads).
6. House-by-house spreads (AB-403): one spread per house, the house text plus the placements in it.
7. Closing page and a blank page for notes.

## Content not yet written
- All generic texts above (signs, houses, planets, aspects) need an author, and the tone must be checked by the owner.
- Journal chronicles exist in French (apps/ecommerce-site/src/lib/journal.ts) and can be reused for signs, but they are short and written for the site, not for the book.
- The personalised paragraphs need the chart engine first.

## Languages
The book language is per order line (ADR 0004). Launch languages: EN, FR, DE, ES, IT, NL (AB-114). Each text needs a translation before the language is offered.

## Decisions needed
- Who writes or approves the generic texts, and in which language first.
- Whether the house spreads are the same for every edition (Generic and Personalised), or whether Generic omits the personal paragraphs.


## Stitch pages generated (2026-12-27)
Project "AstralBook assets" (projects/15292999036607066726). Images only: Stitch returns screen images, not HTML, so the print PDF is built from the design, not from these files.
- Cover, guard page, dedication: see above.
- Intro: projects/15292999036607066726/screens/6169a48e66f740b2a540f07f394b4af0
- Chart at a glance: projects/15292999036607066726/screens/31ffbb1991554fb5b3b2ea9b89c5ad27
- Sign opener: projects/15292999036607066726/screens/73cd6f86bdc94b8d9983c5327dbfdf3f
- House spread (landscape 12x9 in): projects/15292999036607066726/screens/26cab7d6332b441683100da8b08b7c20
- Planet opener: projects/15292999036607066726/screens/c073a2f09e974e04b13b90b6a2c26653
- Closing page: projects/15292999036607066726/screens/30bfa3988fbd491e9ca04147dbb8fc70

## Lulu print job (sandbox)
- services/print-worker/lib/print-job.mjs builds and posts a print job. external_id = book job id.
- services/print-worker/create-print-job.mjs is dry-run by default. --send needs sandbox keys; production needs LULU_CONFIRM_PRODUCTION=yes.
- The field names are not yet checked against a live sandbox response (shortcut noted in the code).
- Still needed: the public https URLs of the cover and interior PDFs (Storage signed URLs, ADR 0008), and the hardcover pod ID.
