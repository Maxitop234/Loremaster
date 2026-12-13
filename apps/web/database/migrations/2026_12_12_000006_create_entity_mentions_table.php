<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Backlink index: one row per (source entity, mentioned target) extracted by
 * the server from the source's content_json `entityMention` nodes on save
 * (contracts/tiptap/schema.md). Derived data: reconciled for the source in the
 * same transaction as the save (diff: upsert changed rows, delete vanished
 * ones; invariant A7), never edited by users and NOT synced (clients derive it
 * locally from synced content; see ADR 0004). Hence a bigint identity key and
 * no soft deletes. The two partial unique indexes mirror the extraction rule
 * "one row per distinct target" (by id when resolved, by key when not) and
 * are the conflict targets of that upsert.
 *
 * Broken links are rows whose target is
 *   - NULL: the mention names an entity that does not exist (yet); or
 *   - a soft-deleted entity (join on entities.deleted_at).
 * When an entity is created or renamed, unresolved rows with a matching
 * target_key are resolved by the same Action, merging into an existing
 * resolved row of the same source instead of colliding with it (invariant A8).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entity_mentions', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->uuid('source_entity_id');
            $table->uuid('target_entity_id')->nullable();
            // The mention's label as written ([[Name]]); used for display when the
            // target is missing, and for resolution.
            $table->string('target_label');
            $table->integer('occurrences')->default(1);
            $table->timestampTz('created_at')->useCurrent();
        });

        DB::statement('ALTER TABLE entity_mentions ADD COLUMN target_key text GENERATED ALWAYS AS (lower(btrim(target_label))) STORED');

        DB::statement(<<<'SQL'
            ALTER TABLE entity_mentions
              ADD CONSTRAINT entity_mentions_occurrences_check CHECK (occurrences >= 1),
              ADD CONSTRAINT entity_mentions_label_not_blank CHECK (btrim(target_label) <> ''),
              ADD CONSTRAINT entity_mentions_source_fk FOREIGN KEY (world_id, source_entity_id)
                REFERENCES entities (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE,
              -- Purging a target keeps the mention as an unresolved (broken) link.
              ADD CONSTRAINT entity_mentions_target_fk FOREIGN KEY (world_id, target_entity_id)
                REFERENCES entities (world_id, id) ON DELETE SET NULL (target_entity_id) DEFERRABLE INITIALLY IMMEDIATE
        SQL);

        // "Referenced By" panel for an entity, and one row per resolved pair.
        DB::statement('CREATE UNIQUE INDEX entity_mentions_target_source_unique ON entity_mentions (target_entity_id, source_entity_id) WHERE target_entity_id IS NOT NULL');
        // One unresolved row per (source, normalised label).
        DB::statement('CREATE UNIQUE INDEX entity_mentions_source_key_unresolved_unique ON entity_mentions (source_entity_id, target_key) WHERE target_entity_id IS NULL');
        // Reconcile on save: all rows of a source; source purge cascade.
        DB::statement('CREATE INDEX entity_mentions_source_index ON entity_mentions (source_entity_id)');
        // Broken-link report and resolution on create/rename.
        DB::statement('CREATE INDEX entity_mentions_unresolved_index ON entity_mentions (world_id, target_key) WHERE target_entity_id IS NULL');
    }

    public function down(): void
    {
        Schema::dropIfExists('entity_mentions');
    }
};
