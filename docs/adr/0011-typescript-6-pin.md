# 0011. TypeScript pinned to 6.x until svelte-check supports 7.x

- **Status:** Accepted (revisit when svelte-check supports TypeScript 7)
- **Date:** 2026-12-26

## Context
The dependency upgrade (ncu -u, 2026-12-26) moved TypeScript to 7.1. svelte-check 4.8 reports that it does not check Svelte files with TypeScript 7 unless a content mapper is configured.

## Decision
Keep typescript at ^6.0.3. Other upgrades are kept (SvelteKit 3.7, Vite 8.4, Svelte 5.63, Fontsource 6, @types/node 26).

## Consequences
- npm run check passes with 0 errors and 0 warnings.
- Re-test the TypeScript 7 upgrade when svelte-check documents support for it.
- Related task: AB-1415.
