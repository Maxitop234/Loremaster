<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Lore entities: one table for every kind (core and custom).
 *
 * Relational columns: everything we filter, sort, join or constrain on.
 * JSONB: content_json (canonical TipTap document) and fields (template values).
 * content_text is extracted from content_json by the server on every save
 * (never trusted from clients) and feeds the generated search_vector.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entities', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->string('kind', 16);
            $table->uuid('template_id')->nullable();
            $table->uuid('parent_entity_id')->nullable();
            $table->string('title');
            $table->string('slug');
            $table->text('summary')->nullable();
            $table->jsonb('content_json')->nullable();
            $table->text('content_text')->default('');
            $table->jsonb('fields')->default('{}');
            $table->uuid('cover_media_id')->nullable();
            $table->boolean('is_private')->default(false);
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignUuid('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });

        // text[] has no Blueprint type.
        DB::statement("ALTER TABLE entities ADD COLUMN aliases text[] NOT NULL DEFAULT '{}', ADD COLUMN tags text[] NOT NULL DEFAULT '{}'");

        // Names a [[mention]] can resolve to: the title and every alias, normalised
        // like entity_mentions.target_key (lower(btrim())). Owner decision
        // 2026-12-13: aliases resolve mentions (ADR 0004 A8). CREATE OR REPLACE
        // because migrate:fresh drops tables but not functions.
        DB::statement(<<<'SQL'
            CREATE OR REPLACE FUNCTION lm_mention_keys(title text, aliases text[]) RETURNS text[]
            LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
                SELECT coalesce(array_agg(DISTINCT k ORDER BY k), '{}')
                FROM (SELECT lower(btrim(n)) AS k FROM unnest(array_prepend(title, aliases)) AS n) s
                WHERE k <> ''
            $$
        SQL);
        DB::statement('ALTER TABLE entities ADD COLUMN mention_keys text[] GENERATED ALWAYS AS (lm_mention_keys(title, aliases)) STORED');

        // 'simple' config: no stemming or stop words, which suits invented proper
        // nouns. content_text is capped so a huge document can never exceed the
        // 1 MB tsvector limit and make the row unsaveable.
        DB::statement(<<<'SQL'
            ALTER TABLE entities ADD COLUMN search_vector tsvector GENERATED ALWAYS AS (
                setweight(to_tsvector('simple'::regconfig, title), 'A')
             || setweight(to_tsvector('simple'::regconfig, lm_text_array_to_string(aliases, ' ')), 'A')
             || setweight(to_tsvector('simple'::regconfig, lm_text_array_to_string(tags, ' ')), 'B')
             || setweight(to_tsvector('simple'::regconfig, coalesce(summary, '')), 'B')
             || setweight(jsonb_to_tsvector('simple'::regconfig, fields, '["string", "numeric"]'), 'C')
             || setweight(to_tsvector('simple'::regconfig, left(content_text, 262144)), 'D')
            ) STORED
        SQL);

        DB::statement(<<<'SQL'
            ALTER TABLE entities
              ADD CONSTRAINT entities_kind_check CHECK (kind IN
                ('character', 'location', 'faction', 'item', 'species', 'system', 'event', 'custom')),
              ADD CONSTRAINT entities_custom_needs_template CHECK (kind <> 'custom' OR template_id IS NOT NULL),
              ADD CONSTRAINT entities_title_trimmed CHECK (title = btrim(title) AND title <> ''),
              ADD CONSTRAINT entities_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
              ADD CONSTRAINT entities_content_is_doc CHECK (content_json IS NULL OR content_json->>'type' = 'doc'),
              ADD CONSTRAINT entities_fields_is_object CHECK (jsonb_typeof(fields) = 'object'),
              ADD CONSTRAINT entities_not_own_parent CHECK (parent_entity_id <> id),
              ADD CONSTRAINT entities_tags_limit CHECK (cardinality(tags) <= 100 AND cardinality(aliases) <= 50),
              ADD CONSTRAINT entities_world_id_id_unique UNIQUE (world_id, id),
              -- Template must belong to the same world and have the same kind. It is
              -- a REQUIRED parent (invariant S3): an entity under a tombstoned
              -- template is a tombstone, so purging the template may cascade.
              ADD CONSTRAINT entities_template_fk FOREIGN KEY (world_id, template_id, kind)
                REFERENCES entity_templates (world_id, id, base_kind) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT entities_parent_fk FOREIGN KEY (world_id, parent_entity_id)
                REFERENCES entities (world_id, id) ON DELETE SET NULL (parent_entity_id) DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT entities_cover_media_fk FOREIGN KEY (world_id, cover_media_id)
                REFERENCES media (world_id, id) ON DELETE SET NULL (cover_media_id) DEFERRABLE INITIALLY IMMEDIATE
        SQL);

        $live = 'WHERE deleted_at IS NULL';
        // Public wiki / web URLs: /worlds/{world}/e/{slug}. Deleted rows free the slug.
        DB::statement("CREATE UNIQUE INDEX entities_world_slug_unique ON entities (world_id, slug) {$live}");
        // Sidebar lists: entities of a kind, alphabetical.
        DB::statement("CREATE INDEX entities_world_kind_title_index ON entities (world_id, kind, lower(title)) {$live}");
        // Mention resolution: [[Name]] -> entity with that title (case-insensitive).
        DB::statement("CREATE INDEX entities_world_title_lower_index ON entities (world_id, lower(title)) {$live}");
        // Mention resolution by title or alias: mention_keys @> ARRAY[target_key].
        DB::statement("CREATE INDEX entities_mention_keys_index ON entities USING gin (mention_keys) {$live}");
        // Full-text search (Cmd+K, body text).
        DB::statement("CREATE INDEX entities_search_vector_index ON entities USING gin (search_vector) {$live}");
        // Fuzzy / substring title match (Cmd+K as-you-type, typo tolerance).
        DB::statement("CREATE INDEX entities_title_trgm_index ON entities USING gin (title gin_trgm_ops) {$live}");
        // Tag filter: tags @> ARRAY['war'].
        DB::statement("CREATE INDEX entities_tags_index ON entities USING gin (tags) {$live}");
        // Delta sync pull, keyset-paginated on (sync_version, id): every row a
        // transaction writes in a world shares one version (ADR 0004 §4).
        DB::statement('CREATE INDEX entities_world_sync_version_index ON entities (world_id, sync_version, id)');
        // FK support (template list page, parent/children tree, media GC).
        DB::statement('CREATE INDEX entities_template_id_index ON entities (template_id) WHERE template_id IS NOT NULL');
        DB::statement('CREATE INDEX entities_parent_entity_id_index ON entities (parent_entity_id) WHERE parent_entity_id IS NOT NULL');
        DB::statement('CREATE INDEX entities_cover_media_id_index ON entities (cover_media_id) WHERE cover_media_id IS NOT NULL');

        DB::statement("CREATE TRIGGER entities_sync_version BEFORE INSERT OR UPDATE ON entities FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version('template_id:entity_templates')");
        // Soft-deleting a template tombstones the entities that use it; restoring
        // it revives them (the delete Action refuses templates in use, invariant
        // A4, so this is the safety net for races and offline pushes).
        DB::statement("CREATE TRIGGER entity_templates_cascade_to_entities_on_insert AFTER INSERT ON entity_templates FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION lm_cascade_soft_delete('entities', 'template_id')");
        DB::statement("CREATE TRIGGER entity_templates_cascade_to_entities_on_update AFTER UPDATE ON entity_templates FOR EACH ROW WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root) EXECUTE FUNCTION lm_cascade_soft_delete('entities', 'template_id')");
    }

    public function down(): void
    {
        DB::statement('DROP TRIGGER IF EXISTS entity_templates_cascade_to_entities_on_insert ON entity_templates');
        DB::statement('DROP TRIGGER IF EXISTS entity_templates_cascade_to_entities_on_update ON entity_templates');
        Schema::dropIfExists('entities');
        DB::statement('DROP FUNCTION IF EXISTS lm_mention_keys(text, text[])');
    }
};
