<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Per-world templates that define typed metadata fields for entities.
 * base_kind = 'custom' for user-defined entity types; a template with a core
 * base_kind (e.g. 'character') adds fields to that core type.
 *
 * field_definitions is a JSONB array of
 *   {"key": "rank", "label": "Rank", "type": "text|number|date|stats|gallery|tags",
 *    "required": false, "options": {...}}
 * Values live in entities.fields keyed by the immutable "key", so relabelling a
 * field never touches entity rows. Definitions are always read whole and never
 * joined, so they stay in JSONB (validated by the Form Request).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entity_templates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->string('base_kind', 16);
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->string('icon', 64)->nullable();
            $table->string('color', 32)->nullable();
            $table->jsonb('field_definitions')->default('[]');
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });

        DB::statement(<<<'SQL'
            ALTER TABLE entity_templates
              ADD CONSTRAINT entity_templates_base_kind_check CHECK (base_kind IN
                ('character', 'location', 'faction', 'item', 'species', 'system', 'event', 'custom')),
              ADD CONSTRAINT entity_templates_name_not_blank CHECK (btrim(name) <> ''),
              ADD CONSTRAINT entity_templates_fields_is_array CHECK (jsonb_typeof(field_definitions) = 'array'),
              -- Target of entities' composite FK: same world AND matching kind.
              ADD CONSTRAINT entity_templates_world_id_kind_unique UNIQUE (world_id, id, base_kind)
        SQL);
        DB::statement('CREATE UNIQUE INDEX entity_templates_world_name_unique ON entity_templates (world_id, lower(name)) WHERE deleted_at IS NULL');
        DB::statement('CREATE INDEX entity_templates_world_sync_version_index ON entity_templates (world_id, sync_version, id)');
        DB::statement('CREATE TRIGGER entity_templates_sync_version BEFORE INSERT OR UPDATE ON entity_templates FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version()');
    }

    public function down(): void
    {
        Schema::dropIfExists('entity_templates');
    }
};
