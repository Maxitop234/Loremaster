# apps/web

Laravel 13 + Inertia v3 + React 19 + TypeScript + Tailwind CSS. One application serves:

- the Inertia web client (`app/Http/Controllers/Web`, `resources/js`)
- the versioned REST API for mobile (`app/Http/Controllers/Api/V1`, Sanctum tokens)
- the shared domain layer both of them call (`app/Actions`, Form Requests, Policies)

Not scaffolded yet: the Laravel app is created in Phase 3 (schema and extraction work in Phase 1 may scaffold it earlier). See `docs/ADR/0002-laravel-monolith.md`.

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
