# apps/web

Laravel 13 + Inertia v3 + React 19 + TypeScript + Tailwind CSS. One application serves:

- the Inertia web client (`app/Http/Controllers/Web`, `resources/js`)
- the versioned REST API for mobile (`app/Http/Controllers/Api/V1`, Sanctum tokens)
- the shared domain layer both of them call (`app/Actions`, Form Requests, Policies)

Laravel 13 and Sanctum are scaffolded in Phase 1. See `docs/ADR/0002-laravel-monolith.md`. From this directory run `composer install`, copy `.env.example` to `.env`, run `php artisan key:generate`, then `docker compose up -d`. Once PostgreSQL is ready on port 54316, run `php artisan migrate` and `php artisan test`. Tests reset the separate `loremaster_test` database.

Planned layout:

```
app/
  Actions/                  # one class per use case, called by Web and Api controllers
  Domain/RichText/          # TipTap JSON → content_text + [[Entity]] mention extraction
  Http/Controllers/Web/     # Inertia responses
  Http/Controllers/Api/V1/  # JSON responses (API Resources)
  Http/Requests/            # shared Form Requests
  Policies/                 # world-scoped authorization
resources/js/
  pages/  components/  editor/   # editor/ = TipTap extensions (lore blocks, mentions)
tests/Feature/  tests/Unit/
```
