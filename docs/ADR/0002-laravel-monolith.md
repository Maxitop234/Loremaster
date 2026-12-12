# 0002. One Laravel app for web and API

- Status: Accepted
- Date: 2026-12-12

## Context

The web client uses Inertia, which assumes the frontend is served by the same Laravel app. The mobile client needs a versioned REST API. Business rules (validation, authorization, side effects such as backlink extraction) must be identical on both.

## Decision

`apps/web/` is one Laravel 13 application containing:

- `app/Actions/`: one class per use case. The only place business logic lives.
- `app/Http/Controllers/Web/`: Inertia controllers; thin, call Actions.
- `app/Http/Controllers/Api/V1/`: REST controllers; thin, call the same Actions, return API Resources. Auth via Sanctum tokens.
- Shared Form Requests and world-scoped Policies used by both controller sets.
- `resources/js/`: the React + TypeScript Inertia client.

Dependency policy: add a Composer or npm package only when a task needs it, and record any architecturally significant one (editor, sync, search, auth) in an ADR.

## Consequences

- Rules are written once; Feature tests target Actions and both HTTP surfaces.
- The OpenAPI spec can be generated from the code (0001).
- No internal Composer packages until there is a real second consumer.

## Alternatives considered

- Separate API service and SPA: loses Inertia, doubles deployment.
- Splitting domain code into local Composer packages now: premature.
