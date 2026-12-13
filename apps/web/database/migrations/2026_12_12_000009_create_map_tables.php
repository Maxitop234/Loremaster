<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Interactive maps (Phase 5 UI; schema now).
 *
 * A map is an uploaded image (media) with ordered layers and pins. Pin
 * coordinates are normalised to the image (0..1 from the top-left corner), so
 * replacing the image with a higher-resolution copy keeps every pin in place
 * and clients need no knowledge of pixel sizes or zoom levels.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maps', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->uuid('image_media_id')->nullable();
            // The Location this map depicts (a city map), for "open map" links.
            $table->uuid('location_entity_id')->nullable();
            // Drill-down: a region map nested in a continent map.
            $table->uuid('parent_map_id')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE maps
              ADD CONSTRAINT maps_name_not_blank CHECK (btrim(name) <> ''),
              ADD CONSTRAINT maps_not_own_parent CHECK (parent_map_id <> id),
              ADD CONSTRAINT maps_world_id_id_unique UNIQUE (world_id, id),
              ADD CONSTRAINT maps_image_fk FOREIGN KEY (world_id, image_media_id)
                REFERENCES media (world_id, id) ON DELETE SET NULL (image_media_id) DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT maps_location_fk FOREIGN KEY (world_id, location_entity_id)
                REFERENCES entities (world_id, id) ON DELETE SET NULL (location_entity_id) DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT maps_parent_fk FOREIGN KEY (world_id, parent_map_id)
                REFERENCES maps (world_id, id) ON DELETE SET NULL (parent_map_id) DEFERRABLE INITIALLY IMMEDIATE
        SQL);
        DB::statement('CREATE INDEX maps_image_media_id_index ON maps (image_media_id) WHERE image_media_id IS NOT NULL');
        DB::statement('CREATE INDEX maps_location_entity_id_index ON maps (location_entity_id) WHERE location_entity_id IS NOT NULL');
        DB::statement('CREATE INDEX maps_parent_map_id_index ON maps (parent_map_id) WHERE parent_map_id IS NOT NULL');
        DB::statement('CREATE INDEX maps_world_sync_version_index ON maps (world_id, sync_version, id)');
        DB::statement('CREATE TRIGGER maps_sync_version BEFORE INSERT OR UPDATE ON maps FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version()');

        Schema::create('map_layers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->uuid('map_id');
            $table->string('name', 100);
            $table->double('position')->default(0);
            $table->boolean('is_visible_by_default')->default(true);
            // Optional transparent overlay image (political borders, routes...).
            $table->uuid('overlay_media_id')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE map_layers
              ADD CONSTRAINT map_layers_name_not_blank CHECK (btrim(name) <> ''),
              -- Target of map_pins' (map_id, layer_id) FK: a pin's layer is on the pin's map.
              ADD CONSTRAINT map_layers_map_id_id_unique UNIQUE (map_id, id),
              ADD CONSTRAINT map_layers_map_fk FOREIGN KEY (world_id, map_id)
                REFERENCES maps (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT map_layers_overlay_fk FOREIGN KEY (world_id, overlay_media_id)
                REFERENCES media (world_id, id) ON DELETE SET NULL (overlay_media_id) DEFERRABLE INITIALLY IMMEDIATE
        SQL);
        DB::statement('CREATE INDEX map_layers_overlay_media_id_index ON map_layers (overlay_media_id) WHERE overlay_media_id IS NOT NULL');
        DB::statement('CREATE INDEX map_layers_world_sync_version_index ON map_layers (world_id, sync_version, id)');
        DB::statement("CREATE TRIGGER map_layers_sync_version BEFORE INSERT OR UPDATE ON map_layers FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version('map_id:maps')");

        Schema::create('map_pins', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->uuid('map_id');
            $table->uuid('layer_id')->nullable();
            // Usually a Location or Event entity. The kind restriction is a Form
            // Request rule, not part of the FK: kind is immutable, and a composite
            // (world_id, id, kind) target would cost another unique index.
            $table->uuid('entity_id')->nullable();
            // Also links a pin to a nested map ("zoom into city").
            $table->uuid('target_map_id')->nullable();
            $table->string('label')->nullable();
            $table->double('x');
            $table->double('y');
            $table->string('icon', 64)->nullable();
            $table->string('color', 32)->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });
        DB::statement(<<<'SQL'
            ALTER TABLE map_pins
              ADD CONSTRAINT map_pins_x_range CHECK (x >= 0 AND x <= 1),
              ADD CONSTRAINT map_pins_y_range CHECK (y >= 0 AND y <= 1),
              ADD CONSTRAINT map_pins_map_fk FOREIGN KEY (world_id, map_id)
                REFERENCES maps (world_id, id) ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT map_pins_layer_fk FOREIGN KEY (map_id, layer_id)
                REFERENCES map_layers (map_id, id) ON DELETE SET NULL (layer_id) DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT map_pins_entity_fk FOREIGN KEY (world_id, entity_id)
                REFERENCES entities (world_id, id) ON DELETE SET NULL (entity_id) DEFERRABLE INITIALLY IMMEDIATE,
              ADD CONSTRAINT map_pins_target_map_fk FOREIGN KEY (world_id, target_map_id)
                REFERENCES maps (world_id, id) ON DELETE SET NULL (target_map_id) DEFERRABLE INITIALLY IMMEDIATE
        SQL);
        // Render a map: all live pins of map_id. Not partial: also the map FK's
        // cascade lookup.
        DB::statement('CREATE INDEX map_pins_map_id_index ON map_pins (map_id)');
        DB::statement('CREATE INDEX map_pins_layer_id_index ON map_pins (layer_id) WHERE layer_id IS NOT NULL');
        // "Shown on maps" panel of an entity.
        DB::statement('CREATE INDEX map_pins_entity_id_index ON map_pins (entity_id) WHERE entity_id IS NOT NULL');
        DB::statement('CREATE INDEX map_pins_target_map_id_index ON map_pins (target_map_id) WHERE target_map_id IS NOT NULL');
        DB::statement('CREATE INDEX map_pins_world_sync_version_index ON map_pins (world_id, sync_version, id)');
        DB::statement("CREATE TRIGGER map_pins_sync_version BEFORE INSERT OR UPDATE ON map_pins FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version('map_id:maps')");

        // Layers and pins are live only while their map is (invariant S3).
        DB::statement("CREATE TRIGGER maps_cascade_to_map_layers_on_insert AFTER INSERT ON maps FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION lm_cascade_soft_delete('map_layers', 'map_id')");
        DB::statement("CREATE TRIGGER maps_cascade_to_map_layers_on_update AFTER UPDATE ON maps FOR EACH ROW WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root) EXECUTE FUNCTION lm_cascade_soft_delete('map_layers', 'map_id')");
        DB::statement("CREATE TRIGGER maps_cascade_to_map_pins_on_insert AFTER INSERT ON maps FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION lm_cascade_soft_delete('map_pins', 'map_id')");
        DB::statement("CREATE TRIGGER maps_cascade_to_map_pins_on_update AFTER UPDATE ON maps FOR EACH ROW WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root) EXECUTE FUNCTION lm_cascade_soft_delete('map_pins', 'map_id')");
    }

    public function down(): void
    {
        Schema::dropIfExists('map_pins');
        Schema::dropIfExists('map_layers');
        Schema::dropIfExists('maps');
    }
};
