# Loremaster

A worldbuilding and lore-management suite: a wiki for your worlds that keeps track of characters, locations, factions, events and timelines, on the web and on mobile (offline-first).

## Repository layout

| Path | What lives there |
|------|------------------|
| `apps/web/` | Laravel 13 app: domain Actions, Policies, `/api/v1` REST API **and** the Inertia v3 + React 19 + TypeScript web client |
| `apps/mobile/` | Flutter app (Riverpod, Drift, `appflowy_editor`), feature-first Clean Architecture |
| `packages/tiptap_converter/` | Pure Dart package: lossless TipTap JSON ⇄ `appflowy_editor` document converter |
| `contracts/openapi/` | Generated, committed OpenAPI spec for `/api/v1` (source for the Dart client) |
| `contracts/tiptap/` | TipTap node/mark catalogue and the golden fixture corpus shared by PHP, TS and Dart tests |
| `docs/ADR/` | Architecture Decision Records |
| `docs/architecture/` | ERD, sync protocol, auth flows |
| `tasks/` | One folder per implementation task, grouped by phase |

See [`AGENTS.md`](AGENTS.md) for the working rules and [`docs/ADR/`](docs/ADR/) for why things are the way they are.

## Local development

```bash
cp .env.example .env
docker compose up -d      # PostgreSQL + Mailpit
make help                 # list common tasks
```

Each app has its own README with app-specific setup.

## License

[AGPL-3.0](LICENSE)
