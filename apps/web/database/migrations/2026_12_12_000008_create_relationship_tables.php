<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Relationship graph: typed, optionally directed, optionally time-bounded
 * edges between two entities of the same world.
 *
 * relationship_types are per world (seeded with family / alliance / rivalry /
 * ... on world creation, editable). For a directed type, name reads
 * source -> target ("parent of") and inverse_name target -> source
 * ("child of"). Undirected edges are stored once in whatever order they were
 * created; queries match either endpoint.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('relationship_types', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->string('name', 100);
            $table->string('inverse_name', 100)->nullable();
            $table->boolean('is_directed')->default(false);
            $table->string('category', 32)->nullable();
            $table->string('color', 32)->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE relationship_types
              ADD CONSTRAINT relationship_types_name_not_blank CHECK (btrim(name) <> ''),
              ADD CONSTRAINT relationship_types_inverse_only_directed CHECK (is_directed OR inverse_name IS NULL),
              ADD CONSTRAINT relationship_types_world_id_id_unique UNIQUE (world_id, id)
        SQL);
        DB::statement('CREATE UNIQUE INDEX relationship_types_world_name_unique ON relationship_types (world_id, lower(name)) WHERE deleted_at IS NULL');
        DB::statement('CREATE INDEX relationship_types_world_sync_version_index ON relationship_types (world_id, sync_version, id)');
        DB::statement('CREATE TRIGGER relationship_types_sync_version BEFORE INSERT OR UPDATE ON relationship_types FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version()');

        Schema::create('entity_relationships', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->uuid('relationship_type_id');
            $table->uuid('source_entity_id');
            $table->uuid('target_entity_id');
            $table->string('label')->nullable();
            $table->text('description')->nullable();
            // Optional time span on a custom calendar (see calendars migration).
            // Ticks without a calendar are ignored by the app; no CHECK ties them
            // together because purging a calendar sets calendar_id NULL.
            $table->uuid('calendar_id')->nullable();
            $table->bigInteger('start_tick')->nullable();
            $table->bigInteger('end_tick')->nullable();
            $table->jsonb('start_parts')->nullable();
            $table->jsonb('end_parts')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE entity_relationships
              ADD CONSTRAINT entity_relationships_no_self CHECK (source_entity_id <> target_entity_id),
              ADD CONSTRAINT entity_relationships_span_check CHECK (start_tick IS NULL OR end_tick IS NULL OR end_tick >= start_tick),
              ADD CONSTRAINT entity_relationships_start_pair CHECK ((start_tick IS NULL) = (start_parts IS NULL)),
              ADD CONSTRAINT entity_relationships_end_pair CHECK ((end_tick IS NULL) = (end_parts IS NULL)),
              ADD CONSTRAINT entity_relationships_type_fk FOREIGN KEY (world_id, relationship_type_id)
                REFERENCES relationship_types (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT entity_relationships_source_fk FOREIGN KEY (world_id, source_entity_id)
                REFERENCES entities (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT entity_relationships_target_fk FOREIGN KEY (world_id, target_entity_id)
                REFERENCES entities (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT entity_relationships_calendar_fk FOREIGN KEY (world_id, calendar_id)
                REFERENCES calendars (world_id, id) ON DELETE SET NULL (calendar_id) DEFERRABLE INITIALLY IMMEDIATE
        SQL);
        // Graph neighbourhood of an entity (both directions), whole-world graph
        // (prefix scan on world_id) and the cascade lookups of the entity FKs,
        // which is why these are not partial on deleted_at.
        DB::statement('CREATE INDEX entity_relationships_source_index ON entity_relationships (world_id, source_entity_id)');
        DB::statement('CREATE INDEX entity_relationships_target_index ON entity_relationships (target_entity_id)');
        // FK support for purging types / calendars.
        DB::statement('CREATE INDEX entity_relationships_type_index ON entity_relationships (relationship_type_id)');
        DB::statement('CREATE INDEX entity_relationships_calendar_index ON entity_relationships (calendar_id) WHERE calendar_id IS NOT NULL');
        DB::statement('CREATE INDEX entity_relationships_world_sync_version_index ON entity_relationships (world_id, sync_version, id)');
        DB::statement("CREATE TRIGGER entity_relationships_sync_version BEFORE INSERT OR UPDATE ON entity_relationships FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version('relationship_type_id:relationship_types', 'source_entity_id:entities', 'target_entity_id:entities')");
        // An edge is live only while its type and both endpoints are (invariant S3).
        DB::statement("CREATE TRIGGER relationship_types_cascade_to_entity_relationships_on_insert AFTER INSERT ON relationship_types FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION lm_cascade_soft_delete('entity_relationships', 'relationship_type_id')");
        DB::statement("CREATE TRIGGER relationship_types_cascade_to_entity_relationships_on_update AFTER UPDATE ON relationship_types FOR EACH ROW WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root) EXECUTE FUNCTION lm_cascade_soft_delete('entity_relationships', 'relationship_type_id')");
        DB::statement("CREATE TRIGGER entities_cascade_to_entity_relationships_on_insert AFTER INSERT ON entities FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION lm_cascade_soft_delete('entity_relationships', 'source_entity_id', 'target_entity_id')");
        DB::statement("CREATE TRIGGER entities_cascade_to_entity_relationships_on_update AFTER UPDATE ON entities FOR EACH ROW WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root) EXECUTE FUNCTION lm_cascade_soft_delete('entity_relationships', 'source_entity_id', 'target_entity_id')");
    }

    public function down(): void
    {
        DB::statement('DROP TRIGGER IF EXISTS entities_cascade_to_entity_relationships_on_insert ON entities');
        DB::statement('DROP TRIGGER IF EXISTS entities_cascade_to_entity_relationships_on_update ON entities');
        Schema::dropIfExists('entity_relationships');
        Schema::dropIfExists('relationship_types');
    }
};
