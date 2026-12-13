# Entity-relationship diagram and indexing strategy

Source of truth: `apps/web/database/migrations/`. Decisions and their rationale: [ADR 0004](../ADR/0004-database-schema.md).

## Diagram

Framework tables (`password_reset_tokens`, `sessions`, `cache*`, `jobs*`, `personal_access_tokens`) are omitted. Every table marked **synced** also has `created_at`, `updated_at`, `deleted_at`, `sync_version` and (all but `worlds`) `deleted_cascade_root`, left out of the boxes for readability.

```mermaid
erDiagram
    users ||--o{ world_members : "is member"
    worlds ||--|| world_sync_state : "version counter"
    worlds ||--o{ world_members : has
    worlds ||--o{ world_invitations : has
    worlds ||--o{ media : owns
    worlds |o--o| media : "cover"
    worlds ||--o{ entity_templates : defines
    worlds ||--o{ entities : contains
    entity_templates |o--o{ entities : "typed by"
    entities |o--o{ entities : "parent of"
    media |o--o{ entities : "cover of"
    entities ||--o{ entity_mentions : "source"
    entities |o--o{ entity_mentions : "target (null = unresolved)"
    worlds ||--o{ relationship_types : defines
    relationship_types ||--o{ entity_relationships : types
    entities ||--o{ entity_relationships : "source"
    entities ||--o{ entity_relationships : "target"
    calendars |o--o{ entity_relationships : "time span in"
    worlds ||--o{ calendars : defines
    calendars ||--o{ timelines : "measured in"
    timelines ||--o{ timeline_tracks : has
    timeline_tracks ||--o{ timeline_events : has
    entities |o--o{ timeline_events : "placed as"
    worlds ||--o{ maps : has
    media |o--o{ maps : "image of"
    entities |o--o{ maps : "depicted location"
    maps |o--o{ maps : "parent of"
    maps ||--o{ map_layers : has
    media |o--o{ map_layers : "overlay of"
    maps ||--o{ map_pins : has
    map_layers |o--o{ map_pins : groups
    entities |o--o{ map_pins : "pinned"
    maps |o--o{ map_pins : "links to (target_map_id)"

    users {
        uuid id PK
        string name
        string email "unique lower(email)"
        string password
    }
    worlds {
        uuid id PK
        string name
        text description
        jsonb theme
        uuid cover_media_id FK
        string visibility "private | public"
        string public_slug "unique when live"
        timestamptz published_at
    }
    world_sync_state {
        uuid world_id PK,FK
        bigint current_version
        bigint min_valid_version
    }
    world_members {
        uuid id PK
        uuid world_id FK
        uuid user_id FK
        string role "owner | admin | editor | viewer"
    }
    world_invitations {
        uuid id PK
        uuid world_id FK
        string email
        string role
        char token_hash
        timestamptz expires_at
        timestamptz accepted_at
    }
    media {
        uuid id PK
        uuid world_id FK
        uuid uploaded_by FK
        string disk
        string path
        string mime_type
        bigint size_bytes
        int width
        int height
    }
    entity_templates {
        uuid id PK
        uuid world_id FK
        string base_kind
        string name
        jsonb field_definitions
    }
    entities {
        uuid id PK
        uuid world_id FK
        string kind
        uuid template_id FK
        uuid parent_entity_id FK
        string title
        string slug
        text_array aliases
        text_array tags
        text summary
        jsonb content_json
        text content_text
        jsonb fields
        uuid cover_media_id FK
        bool is_private
        text_array mention_keys "generated title + aliases"
        tsvector search_vector "generated"
    }
    entity_mentions {
        bigint id PK
        uuid world_id FK
        uuid source_entity_id FK
        uuid target_entity_id FK "nullable"
        string target_label
        text target_key "generated lower(btrim(label))"
        int occurrences
    }
    relationship_types {
        uuid id PK
        uuid world_id FK
        string name
        string inverse_name
        bool is_directed
    }
    entity_relationships {
        uuid id PK
        uuid world_id FK
        uuid relationship_type_id FK
        uuid source_entity_id FK
        uuid target_entity_id FK
        string label
        uuid calendar_id FK
        bigint start_tick
        bigint end_tick
        jsonb start_parts
        jsonb end_parts
    }
    calendars {
        uuid id PK
        uuid world_id FK
        string name
        jsonb definition
        bool is_default
    }
    timelines {
        uuid id PK
        uuid world_id FK
        uuid calendar_id FK
        string name
    }
    timeline_tracks {
        uuid id PK
        uuid world_id FK
        uuid timeline_id FK
        string name
        double position
    }
    timeline_events {
        uuid id PK
        uuid world_id FK
        uuid track_id FK
        uuid entity_id FK
        string title
        bigint start_tick
        bigint end_tick
        jsonb start_parts
        jsonb end_parts
        string precision
    }
    maps {
        uuid id PK
        uuid world_id FK
        string name
        uuid image_media_id FK
        uuid location_entity_id FK
        uuid parent_map_id FK
    }
    map_layers {
        uuid id PK
        uuid world_id FK
        uuid map_id FK
        string name
        double position
        uuid overlay_media_id FK
    }
    map_pins {
        uuid id PK
        uuid world_id FK
        uuid map_id FK
        uuid layer_id FK
        uuid entity_id FK
        uuid target_map_id FK
        double x "0..1"
        double y "0..1"
    }
```

## Conventions

- **Keys:** `uuid` primary keys (UUID v7 from the app or the client); bigint identity only for server-only derived/framework tables.
- **Timestamps:** `timestamptz` everywhere.
- **Synced tables** (pulled by mobile, versioned): `worlds`, `world_members`, `media`, `entity_templates`, `entities`, `relationship_types`, `entity_relationships`, `calendars`, `timelines`, `timeline_tracks`, `timeline_events`, `maps`, `map_layers`, `map_pins`.
- **Server-only:** `world_sync_state`, `world_invitations`, `entity_mentions`, framework tables.
- **Cross-row references inside a world** use composite FKs `(world_id, x_id) → t(world_id, id)`, `DEFERRABLE INITIALLY IMMEDIATE` (a push transaction may defer them; ADR 0004 S5, A6). Optional ones use `ON DELETE SET NULL (x_id)`; required ones `ON DELETE CASCADE` (hard deletes only happen when tombstones are purged, see ADR 0004 A5).
- **Writes** start with `SELECT lm_lock_worlds(:world_id)` in the same transaction (ADR 0004 S1); the version triggers refuse anything else. Every row a transaction writes in a world gets that transaction's version (one counter increment per transaction), so versions are not unique per row and pulls page on `(sync_version, id)`.
- **Ordering columns** (`position`) are `double precision` so offline clients can insert between two siblings (midpoint) without renumbering.
- **Time points** are stored as `*_parts` (canonical JSONB, as entered in the calendar) plus `*_tick` (derived bigint for sorting and range queries, recomputed when the calendar changes).

### Required parents (soft-delete cascade, ADR 0004 S3)

A live row's required parents are live. Soft-deleting a parent tombstones these children in the same statement, with `deleted_cascade_root` = the directly deleted row; restoring it revives exactly those rows (re-stamped). A child written under a tombstoned parent is stored as a tombstone. Every other reference is optional and may point at a tombstone, which readers treat as "no reference". A cascade root is always a directly deleted tombstone (`deleted_cascade_root IS NULL`) and an FK ancestor of the rows it roots, so the purge (A5) selects only roots and lets `ON DELETE CASCADE` remove each subtree whole.

| Parent | Required children (fk column) | Parent-side triggers (`_on_insert` and `_on_update` each) |
|--------|-------------------------------|---------------------|
| `entity_templates` | `entities` (`template_id`) | `entity_templates_cascade_to_entities` |
| `entities` | `entity_relationships` (`source_entity_id`, `target_entity_id`) | `entities_cascade_to_entity_relationships` |
| `relationship_types` | `entity_relationships` (`relationship_type_id`) | `relationship_types_cascade_to_entity_relationships` |
| `calendars` | `timelines` (`calendar_id`) | `calendars_cascade_to_timelines` |
| `timelines` | `timeline_tracks` (`timeline_id`) | `timelines_cascade_to_timeline_tracks` |
| `timeline_tracks` | `timeline_events` (`track_id`) | `timeline_tracks_cascade_to_timeline_events` |
| `maps` | `map_layers`, `map_pins` (`map_id`) | `maps_cascade_to_map_layers`, `maps_cascade_to_map_pins` |

Chains are transitive (template → custom entity → its relationships; calendar → timeline → track → event). Not cascaded: `worlds` (S4: checked by the access layer, clients drop the world), `media` (always optional), `entities` as parent entity, pin target, timeline-event entity or map location (optional), `map_layers` for pins (optional). `entity_mentions` is server-only and rebuilt from content.

### Checklist for a new synced table

1. `id uuid PK`, `world_id uuid NOT NULL REFERENCES worlds ON DELETE CASCADE`.
2. `timestampsTz()`, `softDeletesTz()`, `deleted_cascade_root uuid NULL`, `sync_version bigint NOT NULL DEFAULT 0`.
3. `CREATE TRIGGER <t>_sync_version BEFORE INSERT OR UPDATE ON <t> FOR EACH ROW EXECUTE FUNCTION lm_child_sync_version('<fk>:<parent>', ...)`, listing each required parent (no arguments if none).
4. `CREATE INDEX <t>_world_sync_version_index ON <t> (world_id, sync_version, id)` (not unique: rows of one transaction share a version). `lm_purge_world` finds the table by its version trigger, so nothing else needs registering.
5. Composite FKs `DEFERRABLE INITIALLY IMMEDIATE` for references to other world rows; `UNIQUE (world_id, id)` if others will reference it. For each required parent: `ON DELETE CASCADE` and the trigger pair `<parent>_cascade_to_<t>_on_insert AFTER INSERT ... WHEN (NEW.deleted_at IS NOT NULL)` and `<parent>_cascade_to_<t>_on_update AFTER UPDATE ... WHEN ((OLD.deleted_at IS NULL) <> (NEW.deleted_at IS NULL) OR OLD.deleted_cascade_root IS DISTINCT FROM NEW.deleted_cascade_root)`, both `EXECUTE FUNCTION lm_cascade_soft_delete('<t>', '<fk>', ...)` (copy an existing pair; drop both in `down()` if the parent table outlives `<t>`). Add the row to the required-parents table above.
6. User-facing uniqueness as partial unique indexes `WHERE deleted_at IS NULL`.
7. Index every FK column that can be the target of a cascade (non-partial on `deleted_at`, partial `IS NOT NULL` is fine).

## Tables

| Table | Purpose |
|-------|---------|
| `users` | Accounts. UUID key; email unique case-insensitively. |
| `password_reset_tokens`, `sessions` | Laravel skeleton tables; `sessions.user_id` is UUID. |
| `personal_access_tokens` | Sanctum tokens for mobile; `tokenable_id` is UUID (`uuidMorphs`). |
| `cache*`, `jobs*` | Laravel skeleton migrations, unchanged. |
| `worlds` | Tenant root: name, theme (JSONB), cover, public-wiki visibility and slug. |
| `world_sync_state` | One row per world: the counter that issues `sync_version` (`current_version`, incremented once per write transaction by `lm_lock_worlds`) and the purge horizon (`min_valid_version`, the highest version among purged rows; set by `lm_purge_world`). |
| `world_members` | Who can access a world and with which role. The owner is a member row (one per world). |
| `world_invitations` | Pending invitations by e-mail; only the SHA-256 of the token is stored. |
| `media` | Uploaded files (covers, map images, overlays, gallery). Metadata only; the file is on a filesystem disk. |
| `entity_templates` | Typed field definitions for custom kinds (`base_kind = 'custom'`) or extra fields for a core kind. A template in use cannot be deleted (ADR 0004 A4). |
| `entities` | All lore entities. `kind` is one of `character, location, faction, item, species, system, event, custom`; custom requires a template. TipTap JSON, extracted text, field values, tags, aliases, parent (nesting), privacy flag (`is_private`: keep off the public wiki; everything else is published when the world is public), generated mention keys (title + aliases) and search vector. |
| `entity_mentions` | Backlink index extracted from `entityMention` nodes; nullable target = unresolved mention. Reconciled as a diff on save (A7); resolution merges (A8). |
| `relationship_types` | Per-world edge types (family, alliance, rivalry...), directed or not, with inverse wording. |
| `entity_relationships` | Graph edges between two entities of the world, with label, description and optional calendar time span. |
| `calendars` | Custom calendar definitions (eras, months, weekdays, leap rules) in JSONB; one default per world. |
| `timelines` | Named timeline in one calendar. |
| `timeline_tracks` | Ordered lanes of a timeline. |
| `timeline_events` | Placements on a track: an entity (usually kind `event`) or a titled marker, with start/end ticks and parts and a precision. |
| `maps` | Map image, optional depicted Location, optional parent map. |
| `map_layers` | Ordered layers of a map, optional overlay image. |
| `map_pins` | Points with normalised coordinates, optional layer (on the same map, enforced by FK), entity link and drill-down map link. |

### JSONB shapes (validated by Form Requests)

- `entity_templates.field_definitions`: `[{"key": "rank", "label": "Rank", "type": "text|number|date|stats|gallery|tags", "required": false, "options": {}}]`. `key` is immutable.
- `entities.fields`: `{"<key>": value}`. Value by type: text → string; number → number; date → `{"calendar_id": uuid, "parts": {...}, "tick": n}`; stats → `{"STR": 14, ...}`; gallery → `[media uuid, ...]`; tags → `[string, ...]`. The `calendar_id` and media ids are **weak references** (no FK; ADR 0004 A9): validated on write, recomputed with the calendar, rendered as missing when absent.
- `calendars.definition`: `{"epoch": ..., "eras": [...], "months": [{"name": "...", "days": 30}], "weekdays": [...], "hours_per_day": 24, "leap_rules": [...]}` (finalised in Phase 5).
- `worlds.theme`: `{"accent": "#...", "font": "...", ...}`.

## Indexing strategy

`live` = partial `WHERE deleted_at IS NULL`. PK and `UNIQUE (world_id, id)` indexes double as FK targets and are not listed per query.

| Index | Query it serves |
|-------|-----------------|
| `users_email_lower_unique (lower(email))` | Login lookup; case-insensitive uniqueness. |
| `worlds_public_slug_unique (public_slug)` live, not null | Public wiki `/w/{slug}`. |
| `world_members_world_user_unique (world_id, user_id)` live | Every Policy check; no duplicate active membership. |
| `world_members_one_owner (world_id)` live, role = owner | Invariant: at most one owner. |
| `world_members_user_id_index (user_id)` live | "My worlds" list. |
| `world_invitations_pending_unique (world_id, lower(email))` pending | No duplicate pending invite; lookup on accept. |
| `world_invitations.token_hash` unique | Accept-invitation link. |
| `<t>_world_sync_version_index (world_id, sync_version, id)` on every synced table | Delta pull: `world_id = ? AND sync_version > ? AND sync_version <= ? ORDER BY sync_version, id LIMIT n`, next page keyed on `(sync_version, id) > (?, ?)`. Not unique: one transaction's rows share a version. |
| `media_disk_path_unique (disk, path)` | No two rows for one stored file; GC lookups. |
| `entity_templates_world_name_unique (world_id, lower(name))` live | Unique template names per world. |
| `entities_world_slug_unique (world_id, slug)` live | Entity URL lookup; unique live slugs. |
| `entities_world_kind_title_index (world_id, kind, lower(title))` live | Sidebar: entities of a kind, alphabetical. |
| `entities_world_title_lower_index (world_id, lower(title))` live | Title lookups; A–Z across kinds. |
| `entities_mention_keys_index` GIN live | Resolve `[[Name]]` by title or alias (`mention_keys @> ARRAY[key]`); auto-resolution on create, rename, alias change (A8). |
| `entities_search_vector_index` GIN live | Cmd+K and full-text search over title, aliases, tags, summary, fields, body. |
| `entities_title_trgm_index` GIN `gin_trgm_ops` live | As-you-type `title ILIKE '%q%'`, `similarity()` typo tolerance. |
| `entities_tags_index` GIN live | Tag filter `tags @> ARRAY['war']`, tag cloud. |
| `entities_template_id_index` not null | Entities of a template ("in use" check, A4); template soft-delete cascade and restore; purge cascade. |
| `entities_parent_entity_id_index` not null | Children of a location/faction; parent purge `SET NULL`. |
| `entities_cover_media_id_index` not null | Media purge `SET NULL`. |
| `entity_mentions_target_source_unique (target_entity_id, source_entity_id)` not null | "Referenced By" panel; one row per resolved pair; target purge `SET NULL`. |
| `entity_mentions_source_key_unresolved_unique (source_entity_id, target_key)` target null | One unresolved row per source and label; conflict target of the reconcile upsert. |
| `entity_mentions_source_index (source_entity_id)` | Reconcile on save (rows of a source); source purge cascade. |
| `entity_mentions_unresolved_index (world_id, target_key)` target null | Broken-link report; resolve on entity create/rename. |
| `relationship_types_world_name_unique (world_id, lower(name))` live | Unique type names. |
| `entity_relationships_source_index (world_id, source_entity_id)` | Whole-world graph (`world_id` prefix), outgoing edges, source FK cascade. |
| `entity_relationships_target_index (target_entity_id)` | Incoming edges; target FK cascade. |
| `entity_relationships_type_index`, `_calendar_index` | Type / calendar purge. |
| `calendars_one_default (world_id)` live, is_default | Invariant and lookup of the default calendar. |
| `timelines_calendar_id_index` | Timelines of a calendar; tick recomputation; purge cascade. |
| `timeline_tracks_timeline_position_index (timeline_id, position)` | Ordered lanes of a timeline; cascade. |
| `timeline_events_track_start_index (track_id, start_tick)` | Visible window of a track: `track_id = ? AND start_tick <= :to` ordered; cascade. |
| `timeline_events_entity_id_index` not null | "Appears on timelines" panel; entity purge `SET NULL`. |
| `maps_*_index` (image, location, parent) not null | "Maps of this location", child maps, purge `SET NULL`. |
| `map_layers_map_id_id_unique (map_id, id)` | Layers of a map; target of the pin layer FK. |
| `map_pins_map_id_index (map_id)` | Render a map's pins; map cascade. |
| `map_pins_entity_id_index` not null | "Shown on maps" panel; entity purge `SET NULL`. |
| `map_pins_layer_id_index`, `_target_map_id_index` not null | Layer / map purge `SET NULL`. |

The non-partial indexes on required-parent FK columns also serve the soft-delete cascade and restore lookups (`world_id = ? AND <fk> = ?`, S3), so `deleted_cascade_root` needs no index of its own.

Deliberately **not** indexed (add when a query needs it): `entities.fields` (GIN `jsonb_path_ops` for structured filters on custom fields), `created_by`/`updated_by` (only hit when a user is deleted), composite `btree_gin (world_id, search_vector)` (only if per-world FTS on very large instances shows the BitmapAnd is slow).
