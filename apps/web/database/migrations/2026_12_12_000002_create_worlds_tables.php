<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Tenancy root (ADR 0004).
 *
 * worlds            the tenant. Every domain row carries world_id.
 * world_sync_state  per-world change counter that issues sync_version.
 * world_members     the single source of access (owner is a member row).
 * world_invitations pending e-mail invitations (server-only, not synced).
 *
 * worlds.cover_media_id gets its foreign key in the media migration.
 *
 * A soft-deleted world is the one tombstone that does NOT cascade to its rows
 * (that would re-stamp the whole world): world liveness is checked once per
 * request by the world access layer, and clients drop the whole local world
 * on its tombstone or a 403 (ADR 0004 §4, invariant S4).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('worlds', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->text('description')->nullable();
            $table->jsonb('theme')->default('{}');
            $table->uuid('cover_media_id')->nullable();
            $table->string('visibility', 16)->default('private');
            $table->string('public_slug', 100)->nullable();
            $table->timestampTz('published_at')->nullable();
            $table->timestampsTz();
            $table->softDeletesTz();
            $table->bigInteger('sync_version')->default(0);
        });

        DB::statement(<<<'SQL'
            ALTER TABLE worlds
              ADD CONSTRAINT worlds_name_not_blank CHECK (btrim(name) <> ''),
              ADD CONSTRAINT worlds_theme_is_object CHECK (jsonb_typeof(theme) = 'object'),
              ADD CONSTRAINT worlds_visibility_check CHECK (visibility IN ('private', 'public')),
              ADD CONSTRAINT worlds_public_needs_slug CHECK (visibility = 'private' OR public_slug IS NOT NULL),
              ADD CONSTRAINT worlds_public_slug_format CHECK (public_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
        SQL);
        // Public wiki URL /w/{public_slug}; a deleted world frees its slug.
        DB::statement('CREATE UNIQUE INDEX worlds_public_slug_unique ON worlds (public_slug) WHERE public_slug IS NOT NULL AND deleted_at IS NULL');
        DB::statement('CREATE INDEX worlds_cover_media_id_index ON worlds (cover_media_id) WHERE cover_media_id IS NOT NULL');

        Schema::create('world_sync_state', function (Blueprint $table) {
            $table->foreignUuid('world_id')->primary()->constrained('worlds')->cascadeOnDelete();
            // Highest sync_version issued (and, once committed, visible) in this
            // world. lm_lock_worlds() increments it once per write transaction.
            $table->bigInteger('current_version')->default(0);
            // Highest sync_version among purged tombstones (lm_purge_world): a
            // client whose cursor is below this must do a full resync.
            $table->bigInteger('min_valid_version')->default(0);
        });
        DB::statement('ALTER TABLE world_sync_state ADD CONSTRAINT world_sync_state_versions_check CHECK (min_valid_version <= current_version)');

        DB::statement('CREATE TRIGGER worlds_sync_version BEFORE INSERT OR UPDATE ON worlds FOR EACH ROW EXECUTE FUNCTION lm_world_sync_version()');
        DB::statement('CREATE TRIGGER worlds_sync_state_init AFTER INSERT ON worlds FOR EACH ROW EXECUTE FUNCTION lm_world_sync_state_init()');

        Schema::create('world_members', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            // Nullable only so that deleting a user turns their (already
            // soft-deleted) membership into a tombstone via SET NULL, which
            // bumps sync_version, instead of silently removing a synced row.
            // Like every synced write this needs lm_lock_worlds() on the
            // affected worlds first (delete-account Action, invariant A10).
            $table->foreignUuid('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('role', 16);
            $table->timestampsTz();
            $table->softDeletesTz();
            // Set when this tombstone was cascaded from a deleted required parent: the
            // id of the row that was deleted directly (ADR 0004 §4, invariant S3).
            $table->uuid('deleted_cascade_root')->nullable();
            $table->bigInteger('sync_version')->default(0);
        });

        DB::statement("ALTER TABLE world_members ADD CONSTRAINT world_members_role_check CHECK (role IN ('owner', 'admin', 'editor', 'viewer'))");
        // An active membership always has a user: deleting a user fails until the
        // delete-account Action has soft-deleted their memberships.
        DB::statement('ALTER TABLE world_members ADD CONSTRAINT world_members_active_has_user CHECK (deleted_at IS NOT NULL OR user_id IS NOT NULL)');
        // Policy lookup "is user U an active member of world W" and no duplicate membership.
        DB::statement('CREATE UNIQUE INDEX world_members_world_user_unique ON world_members (world_id, user_id) WHERE deleted_at IS NULL');
        // At most one owner per world (at least one is enforced by the transfer/leave Actions).
        DB::statement("CREATE UNIQUE INDEX world_members_one_owner ON world_members (world_id) WHERE role = 'owner' AND deleted_at IS NULL");
        // "My worlds" list.
        DB::statement('CREATE INDEX world_members_user_id_index ON world_members (user_id) WHERE deleted_at IS NULL');
        DB::statement('CREATE INDEX world_members_world_sync_version_index ON world_members (world_id, sync_version, id)');
        DB::statement('CREATE TRIGGER world_members_sync_version BEFORE INSERT OR UPDATE ON world_members FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version()');

        Schema::create('world_invitations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('world_id')->constrained('worlds')->cascadeOnDelete();
            $table->string('email');
            $table->string('role', 16);
            // SHA-256 hex of the emailed token; the token itself is never stored.
            $table->char('token_hash', 64)->unique();
            $table->foreignUuid('invited_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('expires_at');
            $table->timestampTz('accepted_at')->nullable();
            $table->timestampsTz();
        });

        DB::statement("ALTER TABLE world_invitations ADD CONSTRAINT world_invitations_role_check CHECK (role IN ('admin', 'editor', 'viewer'))");
        DB::statement('CREATE UNIQUE INDEX world_invitations_pending_unique ON world_invitations (world_id, lower(email)) WHERE accepted_at IS NULL');
        DB::statement('CREATE INDEX world_invitations_invited_by_index ON world_invitations (invited_by) WHERE invited_by IS NOT NULL');
    }

    public function down(): void
    {
        Schema::dropIfExists('world_invitations');
        Schema::dropIfExists('world_members');
        Schema::dropIfExists('world_sync_state');
        Schema::dropIfExists('worlds');
    }
};
