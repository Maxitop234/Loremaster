# 003. Scaffold the Laravel app and test the schema's database behaviour

- Phase: 1
- Status: done
- Related ADRs: 0001, 0002, 0004

## Goal
Turn `apps/web/` into a real Laravel 13 application that runs the merged Phase 1 migrations against PostgreSQL, and prove with Pest feature tests that the database-enforced invariants of ADR 0004 (S1 lock-first, S2 versions, S3 required parents, A5 purge) behave as documented, including under concurrency.

## Scope (in / out)
- In:
  - Laravel 13 skeleton in `apps/web/` (no starter kit), keeping the merged migrations exactly as they are (our `0001_01_01_000000_create_users_table.php` and `0001_01_01_000003_create_personal_access_tokens_table.php` replace the skeleton's; the skeleton's cache and jobs migrations are kept unchanged).
  - Sanctum via `php artisan install:api`, deleting the `personal_access_tokens` migration it publishes (ADR 0004 §1).
  - `User` model on UUID keys (`HasUuids`).
  - `App\Support\Database\WorldWrite` implementing S1 exactly as ADR 0004 §8 specifies: `transaction(array $worldIds, Closure $fn)` and `forNewWorld(Closure $fn)`; `SET LOCAL lock_timeout = '5s'`; outermost-only retry, up to 3 attempts, on SQLSTATE `40P01`, `40001`, `55P03`; nested calls do not retry and restore `lm.write_worlds` on exit (success or failure).
  - `App\Jobs\PurgeWorldTombstones` (per world, inside `WorldWrite`, `lm_purge_world(world, now() - retention)`), retention from `config('loremaster.tombstone_retention_days')`, default 60.
  - Pest 4 test suite on PostgreSQL only (no SQLite anywhere); base `TestCase` asserts in `tearDown` that `current_setting('lm.write_worlds', true)` is empty (A13).
  - Local PostgreSQL 16 for development and tests: `apps/web/compose.yaml`, `.env.example` and `phpunit.xml` pointing at it.
  - CI (`.github/workflows/web.yml`): run the suite on PostgreSQL 16 and 17 (matrix), plus the migrate/rollback/migrate round trip and `pint --test`. Keep the existing SHA-256 checkout step; never use `actions/checkout`.
- Out: Eloquent models for domain tables, Actions, Policies, API routes and controllers (Phase 2); Inertia/React/Vite front end (Phase 3); scheduling the purge job.

## Acceptance criteria
- [x] `apps/web` is a Laravel 13 app; `composer install && php artisan migrate:fresh` works against PostgreSQL 16; no migration file from PR #2 is modified.
- [x] `php artisan migrate:fresh && php artisan migrate:rollback --step=999 && php artisan migrate` succeeds (tested in CI).
- [x] S1/S2 tests: unwrapped write raises; one `sync_version` per transaction and world; versions strictly increase across committed transactions; locking world A and writing world B raises; a second `lm_lock_worlds` that adds a world raises; nested `WorldWrite` narrows and then restores the scope (also on exception); `forNewWorld` adds the new world and restores the scope; retry happens only at the outermost level, at most 3 attempts, for exactly the three SQLSTATEs.
- [x] S3 tests, over at least the map (map → layers, pins), timeline (calendar → timeline → track → event), template → entity and relationship (type + both endpoints) chains: soft-delete cascades transitively and stamps `deleted_cascade_root`; restore revives exactly the rows carrying that root and re-stamps their `sync_version`; a child deleted directly before its parent stays deleted after the parent's restore; a row inserted, updated or restored under a tombstoned required parent is stored as a tombstone rooted at that parent and comes back with it; re-rooting of a refused restore's subtree; `world_id` is immutable; cross-world references are rejected (S5).
- [x] A5 tests: tombstones older than 60 days whose `deleted_cascade_root IS NULL` are removed with their subtree; younger ones and cascaded-only tombstones survive; live rows are never removed; `SET NULL` cascades onto live rows are stamped; `min_valid_version` becomes the highest `sync_version` among every removed row (cascades included) and the function returns it, or NULL with nothing purged; calling `lm_purge_world` outside the write scope raises; the job uses the configured retention.
- [x] Concurrency tests in real committed transactions (`DatabaseTruncation`, separate connections or processes): two writers of one world serialise on the counter with no deadlock; transactions locking the same worlds in opposite order never deadlock (sorted locking); the writer blocked on the counter holds no domain row lock; a stress run of parallel writers yields no `40P01` and gap-tolerant, strictly increasing committed versions. Deterministic, no sleeps-as-synchronisation, no flaky timing.
- [x] `vendor/bin/pint --test` and the whole suite pass locally on PostgreSQL 16.

## Validation
From `apps/web/`, with `docker compose up -d` (PostgreSQL 16):
`php artisan migrate:fresh && php artisan migrate:rollback --step=999 && php artisan migrate`, `vendor/bin/pint --test`, `php artisan test`.
