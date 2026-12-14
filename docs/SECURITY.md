# Security

## Secrets and environment variables

- `.env` files are never committed. Templates: root `.env.example` (local services) and `apps/web/.env.example` (Laravel). Keep them aligned.

| Variable | Where | Purpose |
|----------|-------|---------|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | root | Local Postgres container |
| `MAILPIT_SMTP_PORT`, `MAILPIT_UI_PORT` | root | Local mail catcher |

In `apps/web/.env.example`, the `DB_*` settings connect to the local Compose PostgreSQL 16 service at `127.0.0.1:54316` using the `loremaster` database and local development credentials. Tests reset the separate `loremaster_test` database. The remaining variables use Laravel defaults.

## Authorization

- Every world-scoped model is authorized through a Policy based on world ownership or membership. Controllers never check access by hand.
- API tokens: Laravel Sanctum, one token per device, revocable.

## Reporting a vulnerability

Open a private security advisory on GitHub rather than a public issue.
