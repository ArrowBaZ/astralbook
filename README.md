# AstralBook

Personalised natal-chart books: a storefront, a chart service, a book builder and a print worker, in one npm-workspaces monorepo.

- Developer guide: [docs/DEVELOPER.md](docs/DEVELOPER.md). Start there.
- Planning (epics, tasks, status): [planning/BACKLOG.md](planning/BACKLOG.md).
- Open decisions and accounts you need to provide: [planning/questions/](planning/questions/README.md).

## Quick start

```sh
npm ci
npm run dev        # http://localhost:5173 (EN) and /fr
npm run lint && npm run check && npm test
```

## Layout

```
apps/ecommerce-site   SvelteKit storefront, FR and EN (Paraglide)
services/natal-chart   chart core (not started, E03)
services/book-builder  layout and print PDF (not started, E04)
services/print-worker  Lulu integration and shipping probe
planning/               epics, backlog, logbook, questions
```

## Conventions

Conventional Commits with the task ID (`feat(AB-107): ...`), branches named after the task, planning updated with each status change. Details in [docs/DEVELOPER.md](docs/DEVELOPER.md#9-code-conventions).
