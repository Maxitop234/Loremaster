# Security

## Secrets and environment variables

- `.env` files are never committed. Templates: root `.env.example` (local services) and `apps/web/.env.example` (Laravel). Keep them aligned.
- Every variable is listed here with its purpose.

| Variable | Where | Purpose |
|----------|-------|---------|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | root | Local Postgres container |
| `MAILPIT_SMTP_PORT`, `MAILPIT_UI_PORT` | root | Local mail catcher |

## Authorization

- Every world-scoped model is authorized through a Policy based on world ownership or membership. Controllers never check access by hand.
- API tokens: Laravel Sanctum, one token per device, revocable.

## Reporting a vulnerability

Open a private security advisory on GitHub rather than a public issue.
