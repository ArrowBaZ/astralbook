# 0005 · Free ephemeris, no Swiss Ephemeris licence

Status: Accepted (2026-12-22)

## Context
The Swiss Ephemeris is licensed under AGPL or a commercial licence. The product is commercial. AGPL would require publishing the source of the service to its users.

## Decision
Use a free, permissively licensed ephemeris with lower precision than Swiss Ephemeris. Do not buy the commercial licence and do not rewrite the calculations in Rust. Decided by the product owner (questions 14 and 15 in `planning/questions/questions.md`). The library and its precision check are in AB-301.

## Consequences
- No AGPL code in the service, and no licence fee.
- Precision is lower. The golden-file tests (AB-306) must state the tolerance accepted for planet positions and house cusps.
- If precision later matters for the book, revisit this ADR and the commercial licence option.
