<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/*
 * Database-level building blocks shared by every domain table (ADR 0004):
 *
 * - pg_trgm: fuzzy/prefix title matching for Cmd+K (trusted extension, so the
 *   database owner can create it without superuser).
 * - lm_text_array_to_string(): IMMUTABLE wrapper so text[] columns (tags,
 *   aliases) can feed a STORED generated tsvector. array_to_string() itself is
 *   only STABLE because it is polymorphic; for text[] it is deterministic.
 * - lm_lock_worlds(): the first statement of every write transaction. Locks
 *   the worlds' counter rows (sorted, so two multi-world transactions cannot
 *   deadlock) BEFORE any domain row is locked, and takes the transaction's
 *   sync_version for each world by incrementing its counter once (ADR 0004
 *   §4, invariant S1). Transaction-local settings:
 *     lm.locked_worlds  worlds whose counter this transaction holds (until
 *                       commit; used to refuse a later, out-of-order lock);
 *     lm.write_worlds   worlds the current write scope may write, checked by
 *                       the triggers. A nested WorldWrite narrows it and puts
 *                       the previous value back when it returns;
 *     lm.v_<world hex>  that world's version for this transaction.
 * - Sync versioning triggers. Every row a transaction writes in a world gets
 *   that transaction's version. Holding the counter's row lock serialises
 *   writers per world until commit, so versions become visible in increasing
 *   order: a client that has seen version N can never later receive a row
 *   with version <= N. The triggers refuse to write a world outside
 *   lm.write_worlds: an UPDATE locks its target tuple before BEFORE triggers
 *   run, so taking the counter lazily inside the trigger could deadlock.
 *   One counter UPDATE per transaction, not per row,
 *   keeps bulk writes linear.
 * - Cascading soft delete (ADR 0004 §4 "Required parents", invariant S3): a
 *   row is live only if every required parent is live. lm_child_sync_version()
 *   stores a row written under a tombstoned required parent as a tombstone;
 *   lm_cascade_soft_delete() tombstones (and on restore, un-tombstones) the
 *   children of a parent. deleted_cascade_root records which directly deleted
 *   row a cascaded tombstone came from, so a restore revives exactly those
 *   rows and re-stamps their sync_version.
 * - lm_purge_world(): the tombstone purge (invariant A5). Selects directly
 *   deleted tombstones by deleted_at, lets the FK cascades remove their
 *   subtrees, and raises min_valid_version to the highest version among
 *   everything that was removed.
 *
 * plpgsql resolves table names at call time, so the functions may be created
 * before the tables they touch.
 *
 * CREATE OR REPLACE / IF NOT EXISTS: `php artisan migrate:fresh` drops tables
 * but not functions or extensions, so up() must tolerate their presence.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement('CREATE EXTENSION IF NOT EXISTS pg_trgm');

        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_text_array_to_string(text[], text) RETURNS text
            LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
            AS $$ SELECT array_to_string($1, $2) $$
        SQL);

        // Name of the transaction-local setting that holds a world's version.
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_version_setting(uuid) RETURNS text
            LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
            AS $$ SELECT 'lm.v_' || replace($1::text, '-', '') $$
        SQL);

        // The version this transaction writes into world_id, or an exception
        // if the current write scope does not include that world.
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_write_version(world_id uuid, row_table text, row_id uuid) RETURNS bigint
            LANGUAGE plpgsql
            AS $$
            DECLARE
                v text;
            BEGIN
                IF coalesce(world_id::text = ANY (string_to_array(current_setting('lm.write_worlds', true), ',')), false) THEN
                    v := nullif(current_setting(lm_version_setting(world_id), true), '');
                    IF v IS NOT NULL THEN
                        RETURN v::bigint;
                    END IF;
                END IF;
                RAISE EXCEPTION '% row % written without lm_lock_worlds(%) at the start of the transaction',
                    row_table, row_id, world_id
                    USING HINT = 'Use the WorldWrite transaction wrapper (ADR 0004 §4, invariant S1).';
            END
            $$
        SQL);

        // SELECT lm_lock_worlds(?) as the first statement of a write transaction.
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_lock_worlds(VARIADIC world_ids uuid[]) RETURNS void
            LANGUAGE plpgsql
            AS $$
            DECLARE
                held text := nullif(current_setting('lm.locked_worlds', true), '');
                wanted uuid[];
                w uuid;
                v bigint;
            BEGIN
                SELECT array_agg(DISTINCT x ORDER BY x) INTO wanted
                  FROM unnest(world_ids) AS x WHERE x IS NOT NULL;
                IF wanted IS NULL THEN
                    RAISE EXCEPTION 'lm_lock_worlds: no world given';
                END IF;

                IF held IS NOT NULL THEN
                    IF wanted <@ string_to_array(held, ',')::uuid[] THEN
                        -- Already held (nested scope): only narrow the write scope.
                        PERFORM set_config('lm.write_worlds', array_to_string(wanted, ','), true);
                        RETURN;
                    END IF;
                    -- A second, later lock could be taken out of order and deadlock.
                    RAISE EXCEPTION 'lm_lock_worlds: this transaction already locked worlds (%); lock every world once, before any write', held;
                END IF;

                -- One increment per world and transaction: the row lock it takes
                -- is held until commit, and the new value is this transaction's
                -- version in that world.
                FOREACH w IN ARRAY wanted LOOP
                    UPDATE world_sync_state SET current_version = current_version + 1
                     WHERE world_id = w
                    RETURNING current_version INTO v;
                    IF NOT FOUND THEN
                        RAISE EXCEPTION 'lm_lock_worlds: world % does not exist', w;
                    END IF;
                    PERFORM set_config(lm_version_setting(w), v::text, true);
                END LOOP;

                PERFORM set_config('lm.locked_worlds', array_to_string(wanted, ','), true);
                PERFORM set_config('lm.write_worlds', array_to_string(wanted, ','), true);
            END
            $$
        SQL);

        // BEFORE INSERT OR UPDATE on worlds.
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_world_sync_version() RETURNS trigger
            LANGUAGE plpgsql
            AS $$
            BEGIN
                IF TG_OP = 'INSERT' THEN
                    -- The counter row is created (and locked) by
                    -- lm_world_sync_state_init() once the world row exists.
                    NEW.sync_version := 1;
                ELSE
                    NEW.sync_version := lm_write_version(NEW.id, TG_TABLE_NAME, NEW.id);
                END IF;
                RETURN NEW;
            END
            $$
        SQL);

        // AFTER INSERT on worlds. The new world is invisible to other
        // transactions until commit, so this transaction owns its counter and
        // may add it to the locked set without ordering concerns. Version 1 is
        // this transaction's version in the new world.
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_world_sync_state_init() RETURNS trigger
            LANGUAGE plpgsql
            AS $$
            BEGIN
                INSERT INTO world_sync_state (world_id, current_version, min_valid_version)
                VALUES (NEW.id, NEW.sync_version, 0);
                PERFORM set_config(lm_version_setting(NEW.id), NEW.sync_version::text, true);
                PERFORM set_config('lm.locked_worlds',
                    concat_ws(',', nullif(current_setting('lm.locked_worlds', true), ''), NEW.id::text), true);
                PERFORM set_config('lm.write_worlds',
                    concat_ws(',', nullif(current_setting('lm.write_worlds', true), ''), NEW.id::text), true);
                RETURN NULL;
            END
            $$
        SQL);

        // BEFORE INSERT OR UPDATE on every world-scoped synced table.
        // Arguments: zero or more 'fk_column:parent_table' pairs naming the
        // row's REQUIRED parents (composite FK (world_id, fk_column)).
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_child_sync_version() RETURNS trigger
            LANGUAGE plpgsql
            AS $$
            DECLARE
                i int;
                fk_column text;
                parent_table text;
                parent_id uuid;
                parent_deleted timestamptz;
                parent_root uuid;
            BEGIN
                IF TG_OP = 'UPDATE' AND NEW.world_id IS DISTINCT FROM OLD.world_id THEN
                    RAISE EXCEPTION '%.world_id is immutable (row %)', TG_TABLE_NAME, OLD.id;
                END IF;

                NEW.sync_version := lm_write_version(NEW.world_id, TG_TABLE_NAME, NEW.id);

                IF NEW.deleted_at IS NOT NULL THEN
                    RETURN NEW;
                END IF;

                -- Live row: it is not a cascaded tombstone, and it stays live only
                -- if every required parent is live (invariant S3). Runs after the
                -- counter lock, so a concurrent parent delete is either committed
                -- (and seen here) or will see this row in its own cascade.
                NEW.deleted_cascade_root := NULL;
                FOR i IN 0 .. TG_NARGS - 1 LOOP
                    fk_column := split_part(TG_ARGV[i], ':', 1);
                    parent_table := split_part(TG_ARGV[i], ':', 2);
                    EXECUTE format('SELECT ($1).%I', fk_column) INTO parent_id USING NEW;
                    CONTINUE WHEN parent_id IS NULL;

                    -- No row: the parent comes later in a deferred-FK push batch;
                    -- if it arrives tombstoned, its cascade trigger handles us.
                    EXECUTE format('SELECT deleted_at, deleted_cascade_root FROM %I WHERE world_id = $1 AND id = $2', parent_table)
                       INTO parent_deleted, parent_root USING NEW.world_id, parent_id;

                    IF parent_deleted IS NOT NULL THEN
                        NEW.deleted_at := parent_deleted;
                        NEW.deleted_cascade_root := coalesce(parent_root, parent_id);
                        EXIT;
                    END IF;
                END LOOP;

                RETURN NEW;
            END
            $$
        SQL);

        // AFTER INSERT / AFTER UPDATE on a parent table, one pair of triggers per
        // child table, with WHEN clauses so that only writes that change the
        // row's liveness or cascade root call it.
        // Arguments: child_table, then the child's fk column(s) to this parent.
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_cascade_soft_delete() RETURNS trigger
            LANGUAGE plpgsql
            AS $$
            DECLARE
                child_table text := TG_ARGV[0];
                fk_column text;
                i int;
                new_root uuid;
                old_root uuid;
            BEGIN
                IF NEW.deleted_at IS NOT NULL THEN
                    new_root := coalesce(NEW.deleted_cascade_root, NEW.id);
                    IF TG_OP = 'UPDATE' AND OLD.deleted_at IS NOT NULL THEN
                        old_root := coalesce(OLD.deleted_cascade_root, OLD.id);
                        IF old_root = new_root THEN
                            RETURN NULL;  -- still deleted, same origin: nothing to do
                        END IF;
                    END IF;

                    FOR i IN 1 .. TG_NARGS - 1 LOOP
                        fk_column := TG_ARGV[i];
                        -- Tombstone live children (delete, or insert of a tombstone).
                        EXECUTE format(
                            'UPDATE %I SET deleted_at = $1, deleted_cascade_root = $2, updated_at = now()
                              WHERE world_id = $3 AND %I = $4 AND deleted_at IS NULL',
                            child_table, fk_column)
                        USING NEW.deleted_at, new_root, NEW.world_id, NEW.id;
                        -- This tombstone was re-rooted (a restore was refused because
                        -- another required parent is dead): re-root its cascade too,
                        -- so restoring that other parent revives the whole subtree.
                        IF old_root IS NOT NULL THEN
                            EXECUTE format(
                                'UPDATE %I SET deleted_cascade_root = $1
                                  WHERE world_id = $2 AND %I = $3 AND deleted_cascade_root = $4',
                                child_table, fk_column)
                            USING new_root, NEW.world_id, NEW.id, old_root;
                        END IF;
                    END LOOP;
                ELSIF TG_OP = 'UPDATE' AND OLD.deleted_at IS NOT NULL THEN
                    -- Restore: revive exactly the children this deletion cascaded to.
                    old_root := coalesce(OLD.deleted_cascade_root, OLD.id);
                    FOR i IN 1 .. TG_NARGS - 1 LOOP
                        fk_column := TG_ARGV[i];
                        EXECUTE format(
                            'UPDATE %I SET deleted_at = NULL, deleted_cascade_root = NULL, updated_at = now()
                              WHERE world_id = $1 AND %I = $2 AND deleted_cascade_root = $3',
                            child_table, fk_column)
                        USING NEW.world_id, NEW.id, old_root;
                    END LOOP;
                END IF;
                RETURN NULL;
            END
            $$
        SQL);

        // Tombstone purge (invariant A5), called by the purge job inside
        // WorldWrite for p_world. Returns the new purge horizon, or NULL when
        // nothing was purged.
        //
        // Selection is by deleted_at (server time, set once by the delete or
        // copied from the parent by a cascade) and only directly deleted rows
        // (deleted_cascade_root IS NULL) are selected: a cascaded tombstone
        // goes only with an FK ancestor, through ON DELETE CASCADE (S3 makes
        // every FK descendant of a tombstone a tombstone), so a subtree is
        // never split. The horizon is the highest sync_version among ALL rows
        // removed, cascades included, found by comparing the world's tombstones
        // before and after: a client whose cursor is at or above it has already
        // received every removed row's final state.
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_purge_world(p_world uuid, p_cutoff timestamptz) RETURNS bigint
            LANGUAGE plpgsql
            AS $$
            DECLARE
                synced regclass[];
                t regclass;
                removed bigint;
                horizon bigint;
            BEGIN
                IF NOT coalesce(p_world::text = ANY (string_to_array(current_setting('lm.write_worlds', true), ',')), false) THEN
                    RAISE EXCEPTION 'lm_purge_world: world % is not locked by this transaction', p_world
                        USING HINT = 'Use the WorldWrite transaction wrapper (ADR 0004 §4, invariant S1).';
                END IF;

                -- Every world-scoped synced table, i.e. every table with the version trigger.
                SELECT array_agg(DISTINCT tgrelid::regclass) INTO synced
                  FROM pg_trigger WHERE tgfoid = 'lm_child_sync_version'::regproc;

                EXECUTE 'CREATE TEMP TABLE IF NOT EXISTS lm_purge_tombstones (tbl regclass, id uuid, sync_version bigint) ON COMMIT DROP';
                EXECUTE 'TRUNCATE lm_purge_tombstones';
                FOREACH t IN ARRAY synced LOOP
                    EXECUTE format('INSERT INTO lm_purge_tombstones SELECT %L::regclass, id, sync_version FROM %s WHERE world_id = $1 AND deleted_at IS NOT NULL', t, t)
                      USING p_world;
                END LOOP;

                FOREACH t IN ARRAY synced LOOP
                    EXECUTE format('DELETE FROM %s WHERE world_id = $1 AND deleted_at < $2 AND deleted_cascade_root IS NULL', t)
                      USING p_world, p_cutoff;
                END LOOP;

                FOREACH t IN ARRAY synced LOOP
                    EXECUTE format('SELECT max(p.sync_version) FROM lm_purge_tombstones p WHERE p.tbl = %L::regclass AND NOT EXISTS (SELECT 1 FROM %s x WHERE x.id = p.id)', t, t)
                       INTO removed;
                    horizon := greatest(horizon, removed);
                END LOOP;

                IF horizon IS NOT NULL THEN
                    UPDATE world_sync_state SET min_valid_version = greatest(min_valid_version, horizon)
                     WHERE world_id = p_world;
                END IF;
                RETURN horizon;
            END
            $$
        SQL);
    }

    public function down(): void
    {
        DB::statement('DROP FUNCTION IF EXISTS lm_purge_world(uuid, timestamptz)');
        DB::statement('DROP FUNCTION IF EXISTS lm_cascade_soft_delete()');
        DB::statement('DROP FUNCTION IF EXISTS lm_child_sync_version()');
        DB::statement('DROP FUNCTION IF EXISTS lm_world_sync_state_init()');
        DB::statement('DROP FUNCTION IF EXISTS lm_world_sync_version()');
        DB::statement('DROP FUNCTION IF EXISTS lm_lock_worlds(uuid[])');
        DB::statement('DROP FUNCTION IF EXISTS lm_write_version(uuid, text, uuid)');
        DB::statement('DROP FUNCTION IF EXISTS lm_version_setting(uuid)');
        DB::statement('DROP FUNCTION IF EXISTS lm_text_array_to_string(text[], text)');
        DB::statement('DROP EXTENSION IF EXISTS pg_trgm');
    }
};
