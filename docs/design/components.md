# Components

What each part of the interface must do, and how the design maps to Tailwind and Flutter.

## States and behaviour

### World switcher, home and icon rail
- States: current world, archived draft, empty, with content.
- Pinned names stay reachable while writing. In the prototype, pins are a local preference.
- An empty world starts with **Create entity**.

### Browse and command palette
- States: idle, focused, typed, selected, empty.
- Arrows and **Enter** choose, **Escape** closes.
- Show what matched: title, tag, field or passage. Search only inside worlds the user may see.
- The phone combines name search with a kind filter and says how to recover from no results.

### Entity
- States: read, edit, saved.
- The sample Pilot template belongs to `character`. `home_port` and `allegiance` are text values that find their page by unique name. `born` is a calendar date.
- Navigator and Saltborn are tags.
- Only mentions in the text create incoming references.

### Mentions and sources
- A live mention shows the entry's current title.
- A deleted or missing one keeps the typed name, dashes and a question mark.
- Offer to create a new name, and a list to choose from when several match. Exact titles come before aliases.
- Show one source per live entry. The phone works sources out locally.
- On a public wiki, entries the reader cannot see become plain text and their sources are left out.

### Editor
- Phone and web edit paragraphs, headings, images, lists, quotes, mentions and callouts.
- Only the web edits columns, toggles, stat blocks, tables and galleries.
- The phone keeps every block it does not support exactly as it was and where it was, including unknown attributes, marks and order.
- The placeholder itself is never saved.

### Relationship graph
Labels read from source to target. Open a node to inspect it.

### Map and timeline
See [Maps and timeline](maps-and-timeline.md).

### Capture and sync
- One tap opens a note and one more saves it. The interface calls them **ideas**. Each uses the custom Field note template.
- Offline and pending always show text and an icon.
- A change stays pending until the server confirms it. If sync fails, tell the user to reconnect.
- A conflict never discards writing. The losing version is kept as a copy to compare and restore.

## Tokens in Tailwind and Flutter
Read the [token file](../../contracts/design-tokens/tokens.json) once in each client build. Resolve group types and references in braces, choose the theme's colours and shadow, then write the output. The prototype keeps its own [copy in CSS](prototype/tokens.css) so it opens from disk.

| Contract | Tailwind theme config | Flutter |
| --- | --- | --- |
| color.light / dark | Expose the same CSS property names in each mode. Map `theme.extend.colors.mention` to `var(--mention)` and repeat for the other roles. Use `bg-surface text-text`, `text-mention` and `focus-visible:outline-accent`. | Build two `ThemeData` instances. Set `ColorScheme.surface/onSurface`, `primary/onPrimary` and `error` from surface/text, accent/onAccent and danger. Convert RRGGBBAA to AARRGGBB. |
| family, size, leading, weight | Extend fontFamily with ui and book. Emit paired fontSize entries such as reading from size.18 and leading.30, divided by 16 for rem. | Declare the TTF assets in pubspec. Use `TextTheme.bodyLarge` for reading and `labelLarge` for controls. Set fontSize in logical pixels and height to leading divided by size. Respect the system text scaler. |
| space, radius | Use numeric spacing keys with a prefix to avoid changing the meaning of existing utilities. Map radius keys to borderRadius. | Use generated doubles with EdgeInsets, SizedBox and BorderRadius. |
| elevation, motion | Extend boxShadow with a reference to the active shadow. Map duration keys to transitionDuration and provide motion-reduce variants. | Emit BoxShadow and Duration values. Use zero duration when reduced motion is enabled. |

### Flutter theme
- Add a typed `ThemeExtension<LoreTheme>` to both themes for everything Material has no place for: mention, broken, offline, warning, success, sync, kind pairs, tints, shadows and sizes.
- Read it with `Theme.of(context).extension<LoreTheme>()`.
- Implement `copyWith` for a world's own colour and `lerp` for theme changes.
- Colours with a meaning stay the same in every world.

### Phone editor layout
- Let `Scaffold` resize for the keyboard.
- In a `Column`, stack an `Expanded` manuscript, a suggestions list with a limited height and a bottom `SafeArea`.
- The six actions share the row equally, each at least 48 x 48 dp.
- Keep the text selection while searching, insert the chosen mention, then return focus to the text.
