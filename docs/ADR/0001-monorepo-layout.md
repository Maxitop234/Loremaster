# 0001. Monorepo layout

- Status: Accepted
- Date: 2026-12-12

## Context

Loremaster has a Laravel backend with an Inertia web client and a Flutter mobile client. They share two contracts that must never drift: the `/api/v1` REST API and the canonical TipTap JSON document format, whose lossless round-trip on mobile is a hard requirement. One developer works on all of it, and features usually touch more than one client at once.

## Decision

A single repository:

- `apps/web/`: the Laravel app (see 0002).
- `apps/mobile/`: the Flutter app.
- `packages/`: shared Dart packages, starting with `tiptap_converter`. Linked to the app through Dart pub workspaces.
- `contracts/`: language-neutral contracts. `openapi/v1.yaml` is generated from Laravel and committed. `tiptap/fixtures/` is a golden corpus loaded by the PHP, TypeScript and Dart test suites.
- `docs/ADR/`, `docs/architecture/`: decisions and design.
- `tasks/`: implementation tasks with acceptance criteria.
- CI workflows per app, filtered by path; changing `contracts/` runs every suite.

## Consequences

- A change to a node type or an endpoint lands with all of its client changes and tests in one PR.
- The fixture corpus is the single place that defines "lossless"; every platform is tested against it.
- No cross-language build orchestrator is needed (no Nx/Turborepo): a root `Makefile` delegates to each app's native tooling.
- Per-app `.gitignore` files; the root one only covers editor/OS/env files.

## Alternatives considered

- Separate repos for web and mobile: contracts would have to be published and versioned between repos, and drift would only show up at integration time.
- Hand-written OpenAPI spec as source of truth: duplicates the validation rules already in Form Requests.
