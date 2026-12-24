# Open questions

Design decisions nobody has made yet. When one is decided, record it in an [ADR](../ADR/README.md) and remove it from here.

## Maps

### How do we store several maps of the same place over time?
- **Problem:** the [ERD](../architecture/erd.md) gives a map one image, and its pins have no date.
- **Proposal:** add a `map_moments` table that links a map to a timeline event and an image, with one moment per map and date. The event gives the name and start tick. It uses a UUID and world-scoped foreign keys.
- **Moving existing data:** create one first moment per map, then add `moment_id` to pins with a foreign key that keeps them on the same map. All IDs and layers stay.
- **Also needed:** tie drawn routes to the image they fit. Removing a moment removes its pins and keeps events and entities.

### How should an image overlay line up with different maps?
- **Problem:** `map_layers.overlay_media_id` holds one image per layer, but each moment can have a map with another shape or extent.
- **To decide:** one overlay per moment, or alignment data for a shared one.

### Where does the timeline live on the phone?
The phone map can create a point or add a map to one. There is no phone screen for browsing tracks or points without a map.

## Writing

### How does a saved idea become an entity?
Not designed yet.

### Should bold and italic be core marks?
They are standard in TipTap and the phone editor uses them, but the [document schema](../../contracts/tiptap/schema.md) does not list `bold` or `italic`.

## Across devices

### Should graph positions follow the writer?
The database has no layout per user. The prototype stores a connection as one `entity_relationships` row, and direction comes from `relationship_types.is_directed`.

### Should pinned entries follow the writer?
Map pins describe places, so they cannot double as favourites. There is no table for favourites.

### Where are conflict copies kept?
- **To decide:** where the client stores the losing version, and whether it survives a reinstall.
- **Also open:** the exact conflict data, to agree in the sync protocol. The prototype assumes the phone can compare its base version with the server's answer.
