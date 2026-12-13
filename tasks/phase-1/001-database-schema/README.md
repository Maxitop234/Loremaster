# 001. Database schema

- Phase: 1
- Status: done
- Related ADRs: 0001, 0002, 0004

## Goal
Relational + JSONB PostgreSQL schema for Loremaster, designed for multi-tenant worlds, TipTap content, backlinks, search and offline-first mobile sync.

## Scope (in / out)
- In: Laravel migrations in `apps/web/database/migrations/`, ADR 0004, `docs/architecture/erd.md`, `entityMention` contract.
- Out: scaffolding the Laravel app, models, Actions, extraction pipeline (task 002), sync API (Phase 2).

## Acceptance criteria
- [x] Migrations cover users, worlds/membership/invitations, media, templates, entities, mentions, calendars/timelines, relationships, maps/layers/pins.
- [x] UUID keys, world-scoped composite FKs, soft-delete tombstones and commit-ordered `sync_version` on every synced table.
- [x] `content_json` JSONB + `content_text` + weighted search vector and trigram title index.
- [x] ERD with indexing strategy; ADR with numbered invariants for later phases.

## Validation
Against PostgreSQL (16+), in a fresh Laravel 13 app with these migrations copied in (skeleton cache/jobs migrations kept):
`php artisan migrate:fresh && php artisan migrate:rollback --step=999 && php artisan migrate` and `vendor/bin/pint --test database/migrations`.
