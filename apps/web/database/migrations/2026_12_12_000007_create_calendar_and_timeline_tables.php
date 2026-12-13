<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Custom calendars and timelines (Phase 5 UI; schema now so sync and IDs are
 * stable).
 *
 * calendars.definition (JSONB, read whole): eras, months with day counts,
 * weekdays, hours/minutes per day, leap rules, epoch. Every point in time is
 * stored twice:
 *   *_parts (JSONB)  canonical, what the user entered: {"era":"AE","year":312,
 *                    "month":3,"day":14}. Survives edits to the calendar.
 *   *_tick  (bigint) derived absolute position in the calendar's smallest unit
 *                    since its epoch, computed by the app. Sortable, indexable,
 *                    range-queryable. Recomputed from *_parts by an Action when
 *                    the calendar definition changes.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('calendars', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->string('name', 100);
            $table->jsonb('definition');
            $table->boolean('is_default')->default(false);
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE calendars
              ADD CONSTRAINT calendars_name_not_blank CHECK (btrim(name) <> ''),
              ADD CONSTRAINT calendars_definition_is_object CHECK (jsonb_typeof(definition) = 'object'),
              ADD CONSTRAINT calendars_world_id_id_unique UNIQUE (world_id, id)
        SQL);
        DB::statement('CREATE UNIQUE INDEX calendars_one_default ON calendars (world_id) WHERE is_default AND deleted_at IS NULL');
        DB::statement('CREATE INDEX calendars_world_sync_version_index ON calendars (world_id, sync_version, id)');
        DB::statement('CREATE TRIGGER calendars_sync_version BEFORE INSERT OR UPDATE ON calendars FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version()');

        Schema::create('timelines', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->uuid('calendar_id');
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE timelines
              ADD CONSTRAINT timelines_name_not_blank CHECK (btrim(name) <> ''),
              ADD CONSTRAINT timelines_world_id_id_unique UNIQUE (world_id, id),
              ADD CONSTRAINT timelines_calendar_fk FOREIGN KEY (world_id, calendar_id)
                REFERENCES calendars (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE
        SQL);
        DB::statement('CREATE INDEX timelines_calendar_id_index ON timelines (calendar_id)');
        DB::statement('CREATE INDEX timelines_world_sync_version_index ON timelines (world_id, sync_version, id)');
        DB::statement("CREATE TRIGGER timelines_sync_version BEFORE INSERT OR UPDATE ON timelines FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version('calendar_id:calendars')");

        Schema::create('timeline_tracks', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->uuid('timeline_id');
            $table->string('name', 100);
            $table->string('color', 32)->nullable();
            // Fractional ordering so offline clients can insert between two tracks
            // without renumbering siblings.
            $table->double('position')->default(0);
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE timeline_tracks
              ADD CONSTRAINT timeline_tracks_name_not_blank CHECK (btrim(name) <> ''),
              ADD CONSTRAINT timeline_tracks_world_id_id_unique UNIQUE (world_id, id),
              ADD CONSTRAINT timeline_tracks_timeline_fk FOREIGN KEY (world_id, timeline_id)
                REFERENCES timelines (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE
        SQL);
        DB::statement('CREATE INDEX timeline_tracks_timeline_position_index ON timeline_tracks (timeline_id, position)');
        DB::statement('CREATE INDEX timeline_tracks_world_sync_version_index ON timeline_tracks (world_id, sync_version, id)');
        DB::statement("CREATE TRIGGER timeline_tracks_sync_version BEFORE INSERT OR UPDATE ON timeline_tracks FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version('timeline_id:timelines')");

        Schema::create('timeline_events', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->uuid('track_id');
            // Usually an Event entity; any kind is allowed (a character's birth, a
            // location's founding). NULL = a lightweight marker with its own title.
            // "entity or title required" is validated by the Form Request, not a
            // CHECK: purging a referenced entity sets entity_id NULL and must not fail.
            $table->uuid('entity_id')->nullable();
            $table->string('title')->nullable();
            $table->text('description')->nullable();
            $table->bigInteger('start_tick');
            $table->bigInteger('end_tick')->nullable();
            $table->jsonb('start_parts');
            $table->jsonb('end_parts')->nullable();
            $table->string('precision', 8)->default('day');
            $table->string('color', 32)->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE timeline_events
              ADD CONSTRAINT timeline_events_span_check CHECK (end_tick IS NULL OR end_tick >= start_tick),
              ADD CONSTRAINT timeline_events_end_pair CHECK ((end_tick IS NULL) = (end_parts IS NULL)),
              ADD CONSTRAINT timeline_events_parts_objects CHECK (jsonb_typeof(start_parts) = 'object'
                AND (end_parts IS NULL OR jsonb_typeof(end_parts) = 'object')),
              ADD CONSTRAINT timeline_events_precision_check CHECK (precision IN ('era', 'year', 'month', 'day', 'time')),
              ADD CONSTRAINT timeline_events_track_fk FOREIGN KEY (world_id, track_id)
                REFERENCES timeline_tracks (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT timeline_events_entity_fk FOREIGN KEY (world_id, entity_id)
                REFERENCES entities (world_id, id) ON DELETE SET NULL (entity_id) DEFERRABLE INITIALLY IMMEDIATE
        SQL);
        // Render a track for a visible window: track_id = ? AND start_tick <= :to
        // (end_tick filtered in the recheck; spans are short relative to a track).
        // Not partial: it also serves the track FK's cascade lookup.
        DB::statement('CREATE INDEX timeline_events_track_start_index ON timeline_events (track_id, start_tick)');
        // "Appears on timelines" panel of an entity.
        DB::statement('CREATE INDEX timeline_events_entity_id_index ON timeline_events (entity_id) WHERE entity_id IS NOT NULL');
        DB::statement('CREATE INDEX timeline_events_world_sync_version_index ON timeline_events (world_id, sync_version, id)');
        DB::statement("CREATE TRIGGER timeline_events_sync_version BEFORE INSERT OR UPDATE ON timeline_events FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version('track_id:timeline_tracks')");

        // Required-parent chain calendar -> timeline -> track -> event: soft
        // deletes and restores cascade down it (invariant S3).
        DB::statement("CREATE TRIGGER calendars_cascade_to_timelines_on_insert AFTER INSERT ON calendars FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION lm_cascade_soft_delete('timelines', 'calendar_id')");
        DB::statement("CREATE TRIGGER calendars_cascade_to_timelines_on_update AFTER UPDATE ON calendars FOR EACH ROW WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root) EXECUTE FUNCTION lm_cascade_soft_delete('timelines', 'calendar_id')");
        DB::statement("CREATE TRIGGER timelines_cascade_to_timeline_tracks_on_insert AFTER INSERT ON timelines FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION lm_cascade_soft_delete('timeline_tracks', 'timeline_id')");
        DB::statement("CREATE TRIGGER timelines_cascade_to_timeline_tracks_on_update AFTER UPDATE ON timelines FOR EACH ROW WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root) EXECUTE FUNCTION lm_cascade_soft_delete('timeline_tracks', 'timeline_id')");
        DB::statement("CREATE TRIGGER timeline_tracks_cascade_to_timeline_events_on_insert AFTER INSERT ON timeline_tracks FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION lm_cascade_soft_delete('timeline_events', 'track_id')");
        DB::statement("CREATE TRIGGER timeline_tracks_cascade_to_timeline_events_on_update AFTER UPDATE ON timeline_tracks FOR EACH ROW WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root) EXECUTE FUNCTION lm_cascade_soft_delete('timeline_events', 'track_id')");
    }

    public function down(): void
    {
        Schema::dropIfExists('timeline_events');
        Schema::dropIfExists('timeline_tracks');
        Schema::dropIfExists('timelines');
        Schema::dropIfExists('calendars');
    }
};
