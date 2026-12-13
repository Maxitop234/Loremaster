# Laravel working rules

- Route every synced write through `App\Support\Database\WorldWrite`. Never call `DB::transaction` or `lm_lock_worlds` elsewhere, or take row locks before entering the wrapper.
- Create worlds only inside `WorldWrite::forNewWorld`.
- Use PostgreSQL only. Start local PostgreSQL 16 with `docker compose up -d` from `apps/web` on port 54316.
- Feature tests use `RefreshDatabase` by default. Put tests requiring committed transactions in `tests/Feature/WriteScope`, which uses `DatabaseTruncation`. The base `TestCase` asserts that the write scope is empty at teardown.
