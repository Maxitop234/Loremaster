# Tasks

One folder per task, grouped by phase:

```
tasks/
  phase-1/
    001-database-schema/README.md
    002-rich-text-extraction/README.md
```

Each task README contains:

```markdown
# NNN. Title

- Phase: N
- Status: todo | in progress | done
- Builder: Astra | Sol | Claude (documentation only)
- Related ADRs: 0001, 0002

## Goal
## Scope (in / out)
## Acceptance criteria
- [ ] ...
## Validation
Commands that must pass before committing (e.g. `make test-web`).
```

- Rules shared by every task in a phase live in `tasks/<phase>/README.md`. Link to them instead of copying them.
- [`AGENTS.md`](../AGENTS.md) says who builds, who reviews and how to write readable documents and code.
- A problem the owner decides to leave goes in the task under **Known issue**.

Phases (from the project plan):

1. Relational + JSONB schema, TipTap storage and server-side text/backlink extraction
2. Shared Actions, Policies, `/api/v1` contract, offline delta-sync strategy
3. Laravel + Inertia web workspace (worlds, entities, TipTap editor, backlinks)
4. Flutter app (local DB, sync engine, `appflowy_editor`, lossless converter)
5. Maps, relationship graphs, custom-calendar timelines
