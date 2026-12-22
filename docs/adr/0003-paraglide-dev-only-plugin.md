# 0003 · Paraglide Vite plugin is dev only

Status: Accepted (2026-12-22)

## Context
With the plugin active in `vite build`, the build wrote different generated files, and the running dev server returned 500 for every route after a build (AB-110).

## Decision
The Vite plugin runs in dev only (`command === 'serve'`). `npm run build` runs `npm run paraglide` first, so builds and dev use the same generated files.

## Consequences
- Anyone who runs `vite build` directly must run `npm run paraglide` first.
- The message-format plugin is a pinned dev dependency, so compiling needs no network (AB-109).
