# 0001 · npm workspaces, one lockfile

Status: Accepted (2026-12-22)

## Context
Four packages (storefront, chart service, book builder, print worker) share tooling. We have no pnpm or Nx setup, and the team is small.

## Decision
Use npm workspaces (`apps/*`, `services/*`) with one `package-lock.json` at the root. Run commands from the root with `--workspace`.

## Consequences
- One `npm ci` in CI and for new developers.
- No build graph: each workspace runs its own scripts. Fine at this size; revisit when builds get slow.
- Node 22+ required (`engines` in each package).
