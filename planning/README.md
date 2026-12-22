# AstralBook — Planning Board

Local, Jira-style backlog. Source of truth for epics, tasks and status.

## Structure

```
planning/
├── README.md        ← this file (conventions)
├── BACKLOG.md       ← index of all epics with task counts
├── LOGBOOK.md       ← chronological log of every status change
└── epics/
    ├── E00-decisions.md
    ├── E01-foundations.md
    └── … E14-launch.md
```

## IDs

- Epic: `E<nn>` (e.g. `E10` Shipping, VAT & EU delivery)
- Task: `AB-<epic><nn>`, with the epic digit first. `AB-1003` is task 03 in epic 10. Decision tasks in E00 use `AB-001`–`AB-011`.
- IDs are never reused. Cancelled tasks stay in their epic with status `CANCELLED`.

## Statuses

| Status | Meaning |
|---|---|
| `TODO` | Ready to pick up, or waiting on a dependency listed in the task |
| `IN PROGRESS` | Someone (or Claude) is actively working on it |
| `BLOCKED` | Cannot move; the blocker is named in the task |
| `IN REVIEW` | Done in code or docs, waiting for review or a test run |
| `DONE` | Acceptance criteria met and verified |
| `CANCELLED` | Dropped on purpose; reason recorded in the logbook |

## Priority and size

- **P0** — needed for the first sellable order. **P1** — needed before public launch. **P2** — after launch.
- **Size** (T-shirt, rough): `S` ≤ half a day, `M` ≈ 1–2 days, `L` ≈ 3–5 days.

## Task format

```markdown
### AB-101 · Title
- **Status:** TODO · **Priority:** P0 · **Size:** S · **Depends on:** AB-xxx
- **Acceptance:** what "done" means, checkable
```

## How to update

1. Change the status line in the epic file.
2. Add a row to `LOGBOOK.md` with date, task ID, old → new status, and a one-line summary.
3. If an epic's counts change, update `BACKLOG.md`.
4. Blocked task: set `BLOCKED` and name the blocker in `Depends on`.

## Key dates

- Today's board starts on **2026-12-22**.
- Lulu's legacy non-dotted `pod_package_id` format ends **1 February 2027**. Use the dotted format everywhere.
