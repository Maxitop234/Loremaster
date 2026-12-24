# Loremaster interface

## Reading the contracts

The project rules put shared vocabulary in contracts. ADRs 0001–0003 put React 19 behind Inertia and keep Flutter independent of it. ADR 0004 and the ERD make a distinction that shapes the page. An author writes mentions in prose, the server indexes incoming references and the author separately defines typed relationships. On the phone, derive references from cached documents. The TipTap catalogue makes a mention an inline atom and leaves several whole blocks editable only on web.

## Plan

Design around a writer asking “Where else did I say that?” Keep a line of prose and the sentences that cite it in view together. Give the world’s pictures room, then leave them behind when the writer scrolls. Keep names legible at a glance across a table and put capture within thumb reach.

Six base inks are Salt `#ffffff`, Sound `#18272f`, Tide `#006960`, Shoal `#83e1cf`, Plum `#703e92` and Berry `#a32c49`. Begin with Salt on the page and Sound for text, reverse into blue slate at night. Use Tide/Shoal for actions, mentions and active navigation, Berry/rose for missing links and danger, green for saved, ochre for offline or pending, Plum/lilac for sync in progress. The kind palette has a separate rule. **Kind colours never reuse a semantic ink.** Red Fleet has an olive Faction label, while its live mentions stay Tide or Shoal and the missing Ninth Bell stays Berry or rose. Give quiet surfaces a little of the world's colour.

Use Literata for headings, card titles and prose, including writing areas such as Quick capture. Use DM Sans for controls, short form fields, labels, navigation and metadata. Start at 16 and multiply by 1.125, rounding once. Use 18/30 for reading with a 64ch ceiling. Bundle both under SIL OFL 1.1.

```
Web 1440
+--------------------+--------------------------------+---------------------+
| Icon rail          | World / Kind / Name            | saved   edit        |
| world switcher     +--------------------------------+---------------------+
| search    Ctrl K   | kind                  portrait | Referenced By       |
| world views        | Name                           | source              |
| entity browser     | fields                         | sentence in context |
|                    | prose [[Name]]                 | source              |
| dock      Alt J    |                                | sentence in context |
| theme and account  | blocks                         |                     |
+--------------------+--------------------------------+---------------------+

Phone 390
+---------------------------+
| back   sources  edit  sync |
| name             portrait |
| fields                    |
| prose [[Name]]            |
| Referenced By             |
+---------------------------+
| Lore  Map  +  Search  Worlds |
+---------------------------+
```

Align page text and block edges to one rail. Align sources to the start of the entry. At 1024 narrow the gutters before shortening the line further. At 360 keep 20 dp insets, wrap names, and let the page scroll above fixed navigation. In edit and capture, replace navigation with focused writing controls.

## Self-review against defaults

A fantasy atlas would put a crest and parchment in every world. Move that specificity into replaceable cover art and portraits. Drop the warm paper, terracotta and fine display serif in favour of cool white, sea glass and a sturdy text face designed for continuous reading. Raise the dark ground to blue slate and keep multiple functional inks instead of a single luminous highlight. Replace dashboard tiles with a continuous manuscript and ruled source excerpts. Cut the tracked section labels, counters on headings without data, italic emphasis, decorative arrows and entrance transitions. A date, a source sentence or an actual kind tells a writer more.

## Signature

Keep the paired brackets a writer types. A live name carries two close strokes at each end. Repeat those marks around the cited name in incoming excerpts so the reader can follow the same syntax in either direction. Break the baseline into dashes and add a question mark when the name has no page. Use the same doubled edge in the folded-page mark. Keep motion for actions.

## Prototype and revision

Open [the screen index](prototype/index.html) from disk. The sun or moon switches the theme and carries it into linked views. Use Ctrl+K or Cmd+K in the workspace. Search for “glass”, follow a source from Iria's entry or open the missing Ninth Bell. Select an event to read it, drag a zoomed map or tap a pin. This static study has no server.

On phone, [Search](prototype/search.html) finds titles, tags, fields, passages and saved ideas. Choose a match to preview an entry or jump to the idea in Lore. With no matches, **Create entity** starts with the name you typed. Tap the header status to open Sync. Its pending count follows the queue for the tab session. Change the theme in **Worlds → Appearance**.

On phone, tap **Capture**, write an idea and choose **Save idea**. **New idea** clears and focuses the writing area. **View ideas** opens [Ideas](prototype/list.html?ideas=1), also available from **Lore**. The newest idea comes first, with its first line as the title. Ideas last for the tab session, including reloads. If storage is unavailable, View ideas shows the list on the capture page until you leave it.

Pinned portraits have moved from the web icon rail to a floating dock. Move to the top centre and click the down arrow or press **Alt+P**. Choose Iria Vale to open her page or any other pin to preview it. Empty worlds have no top dock. Both docks use the same controls. The highlight moves through the pins in world-home order, while the navigation dock rotates to centre the selection.

The web sidebar is an icon rail. The cover spans the full workspace on [world home](prototype/home.html). Move the pointer to the bottom centre to reveal the arrow. The raised arrow takes clicks across its full square, including the corners. Scroll to the end to bring the last row clear of it. Click it to open the navigation dock and click the same spot again to close it. You can also tab to the arrow and press Enter or Space, use **Alt+J** or select the rail button above the theme switch. Scroll or use Left and Right to choose, then press Enter or click an item to open it. Escape closes the dock and returns focus.

On [world home](prototype/home.html), **Continue writing** opens [Iria Vale in edit mode](prototype/entity.html?edit=1). **Threads to pull** shows missing names in context. Choose **Create** to start a page with the name filled in, or follow the chart below to the Inner islands.

On [new world home](prototype/empty.html), preview a local cover and write a one-line premise. Choose a starter to set the kind in **Create entity**, or choose **Start with a blank page** to write straight away. The cover and premise last until you leave or reload. On [phone](prototype/new-world.html), **Capture** opens a blank page. Lore, Map and Search show empty states until you return to Worlds.

On web, use **Entities** in the breadcrumb to browse every entry or choose the kind to see just that shelf. **Saved** appears only while editing. Below 1200 px, choose **4 sources** on Iria’s page to open Referenced By over the manuscript. Press Escape or choose the count again to close it. The command palette and phone mention sheet use kind icons for entries without artwork.

Open [Iria Vale](prototype/entity.html) and choose **Ninth Bell**. Create entity shows the source and fills in the name. Choose a kind before creating, or use **Cancel**, × or Escape to return to the missing link. The map starts new markers as Locations.

Choose **Entities** in the rail or dock to [browse cards](prototype/entities.html). On [phone](prototype/list.html), tap **Lore**. Web shelves keep pinned entries first within each kind. This fixed order replaces the sort menu. Type a kind, tag or allegiance and click a suggestion or press Down then Enter to add it. Press Enter in the field to jump straight to matching cards. Combine filters with a text search and remove a filter with its ×. Phone keeps its filter and sort menus. Use the arrow keys to move between cards. Click or press Enter once to preview and again to open the page. Escape returns to the card. Ctrl+K or Cmd+K still opens the web command palette.

In [Relationships](prototype/graph.html), drag an entity or focus it and press **Shift + an arrow key**. Select two entities and choose **Connect** to preview a label and direction. One arrowhead points to the target. Two-way links have an arrowhead at each end. Swap the endpoints to reverse a one-way link. Choose a relationship family to match the legend. New links default to **Other**. The family maps to `relationship_types.category`. Select a label to edit or delete the connection. **Add entities** searches the remaining names by kind. Removing a node hides its connections until you add it back. Graph edits last for the tab session, including reloads. Drag empty space or use the arrows to pan, zoom with the wheel or **+ / −**, and press **F** to fit all.

On the [Inner islands map](prototype/map.html), zoom around the pointer with the wheel or use **+ / −**. Drag the chart or use the arrow keys to pan. Press **0** to reset. Choose **Add marker** or press **M**, then click a spot or use the arrows and Enter. Link an existing entry or create one, choose a layer and save. Drag a pin or press **Shift + an arrow key** on it to move it, then confirm. **Escape** cancels. Removing a pin keeps the entry available in the map search. Pins use the [ERD’s](../architecture/erd.md) normalised image coordinates, entity and layer links.

**Map layers** opens the visibility list. On the phone, use **Layers and map controls**. The web bar also shows the first three choices. Creating a layer from the list returns focus to its checkbox. Closing **Manage** returns to the list at the last edited layer. Counts refer to the displayed moment. Layer names, order and visibility apply across the map’s history. Hiding a layer is local to this browser and adds nothing to Sync. **Manage** lets you drag a grip or use the arrows to reorder. Select a name there to rename or delete the layer. Deleting it moves its markers across every moment to the destination you choose. The fleet line belongs to the original Fleet route layer even after renaming and disappears if you delete it.

Use **New layer…** in Add marker to keep writing without losing the draft. The next marker starts on the last layer used to save or reassign a marker. Saving or moving a marker to a hidden layer makes that layer visible. Reassignment keeps the marker selected. If a move or deletion reveals a destination, including **No layer**, a brief message names it. **Keep layer** is the default when confirming deletion. Choose the layer name on a marker card to change its assignment. **No layer** is always a destination and appears in the visibility list while any moment has unassigned markers. On phone each layer edit or reassignment adds one pending change, including a deletion that moves many markers.

Use **[** and **]** to turn back and forward through the charts. On the strip, use arrows, Home or End. Scroll with the wheel or swipe to browse a long history. Dots at either edge indicate more dates. Era headings stay visible as you scroll. Each stop is a snapshot of that date alone. **New moment** can use an uncharted timeline point or create one. Upload a chart or pick a moment whose image you want to reuse. Markers always start empty unless you explicitly copy them from a chosen moment. Image and marker sources can differ. Copies are independent. A point without a chart shows **No map** and offers **Add a map**. Editing a moment also edits its point. Deleting it keeps the point and its linked entries.

On the timeline, step between populated years or choose **Add point**. Include a chart to **Place markers** directly. The prototype keeps points, chart files, map entries and markers together in this browser’s IndexedDB. Use one tab for edits. **Restore sample world** in the Timeline header resets the map and timeline after confirmation, including local uploads and map entries. Version 3 upgrades a version 2 snapshot in place. It adds the three original layers in display order, an empty hidden list and Landmarks as the initial choice. Existing markers keep their layer IDs. Array order represents the schema’s position column and an unassigned marker stores a null layer. An unknown version disables writes to protect the stored snapshot. If storage fails, changes stay on the open page only.

Both maps use a pin icon for Locations and a calendar for Events. The Add marker form leaves the draft and its live name visible. On the [phone map](prototype/atlas.html), tap the dated title between the arrows to open **Map history**. Choose a stop, **New moment** or **Edit moment**. **Choose image** uses the device picker. The history sheet groups snapshots by era. The date control and the two step buttons stay within thumb reach above the five tabs.

Tap **Add marker**, tap a spot or drag the chart under the target, adjust and choose **Use this spot**. The form keeps a crop of the chart with the draft name above the fields. Saving leaves **Add marker** ready for the next place. Tap a pin to open its entry, move it or remove it. **Move** names the marker while you aim. **Move here** saves immediately and offers **Undo** for a few seconds. A drag on a pin pans the chart.

On phone, 100% is the opening scale. The illustrated charts fill the screen and uploads open fitted. Pinch or use the zoom buttons to see the whole image. At 100%, the corner button fits the whole chart. At other scales it returns to 100%. The percentage shows the scale relative to the opening view. Pins near an edge or control shift on stems so their heads stay within reach. Where separate touch targets would overlap, a count shows how many markers share a pin. Tap it to choose any of them by name. The selected or last edited marker takes priority for the pin and label. **Layers and map controls** lists markers on visible layers, including grouped and offscreen pins. Tap a pan arrow to collapse the sheet to directional controls, then tap repeatedly and close when done.

The maps share the local world, image files, marker forms and editing rules. A phone save adds one pending change to the existing tab queue. Undo removes the matching unsynced move. If it has already synced, Undo queues a new change. Sync groups these under **Inner islands** and clears them on simulated acknowledgement. The count stays local to the tab. The prototype never sends chart files over the network.

For Flutter, use a gesture recognizer that cancels a tap after a drag or second contact. Keep the map as an expanded image plane with normalised anchors. Use a scrollable sheet for history and controls. For editing, place the preview and bottom actions outside the scrolling fields and reserve keyboard and safe-area insets.

On the [timeline](prototype/time.html), both tracks share a daily scale. A point marks a single date. A span runs to the event’s end date when present, using the [ERD’s](../architecture/erd.md) `timeline_events.end_parts` and `end_tick`. Select an event to read its details. Left and Right follow dates within a track. Up and Down select the nearest start date on the other track.

The [screenshots](screenshots/) show the web workspace at 1440 × 900 and the phone at 390 × 844. Playwright captures both in Chromium at twice the logical resolution. The screenshots use lossy WebP. Workspace captures use quality 57, with quality 40 for the fitted phone chart, 20 for the artwork-filled web map and 70 for the empty world.

<details>
<summary>Browse the screenshots by screen and theme</summary>

| Screen | Light | Dark |
| --- | --- | --- |
| Screen index | [Light](screenshots/index-light.webp) | [Dark](screenshots/index-dark.webp) |
| World home | [Light](screenshots/home-light.webp) | [Dark](screenshots/home-dark.webp) |
| Pinned entities | [Light](screenshots/home-pins-light.webp) | [Dark](screenshots/home-pins-dark.webp) |
| Top arrow | [Light](screenshots/home-pins-handle-light.webp) | [Dark](screenshots/home-pins-handle-dark.webp) |
| World home with dock arrow (bottom detail) | [Light](screenshots/home-handle-light.webp) | [Dark](screenshots/home-handle-dark.webp) |
| World home with dock | [Light](screenshots/home-dock-light.webp) | [Dark](screenshots/home-dock-dark.webp) |
| Entity browser | [Light](screenshots/entities-light.webp) | [Dark](screenshots/entities-dark.webp) |
| Filtered cards | [Light](screenshots/entities-filtered-light.webp) | [Dark](screenshots/entities-filtered-dark.webp) |
| Card preview | [Light](screenshots/entities-preview-light.webp) | [Dark](screenshots/entities-preview-dark.webp) |
| No matching cards | [Light](screenshots/entities-no-results-light.webp) | [Dark](screenshots/entities-no-results-dark.webp) |
| Entity page | [Light](screenshots/entity-light.webp) | [Dark](screenshots/entity-dark.webp) |
| Entity with sources open at 1024 × 900 | [Light](screenshots/entity-sources-light.webp) | [Dark](screenshots/entity-sources-dark.webp) |
| Create Ninth Bell from Iria Vale | [Light](screenshots/create-light.webp) | [Dark](screenshots/create-dark.webp) |
| Lower manuscript | [Light](screenshots/entity-blocks-light.webp) | [Dark](screenshots/entity-blocks-dark.webp) |
| Command palette | [Light](screenshots/palette-light.webp) | [Dark](screenshots/palette-dark.webp) |
| Relationships | [Light](screenshots/graph-light.webp) | [Dark](screenshots/graph-dark.webp) |
| Relationships with dock arrow | [Light](screenshots/graph-handle-light.webp) | [Dark](screenshots/graph-handle-dark.webp) |
| Connecting two entities with a two-way rivalry | [Light](screenshots/graph-connect-light.webp) | [Dark](screenshots/graph-connect-dark.webp) |
| Add entities to the graph | [Light](screenshots/graph-tray-light.webp) | [Dark](screenshots/graph-tray-dark.webp) |
| Web map layers | [Light](screenshots/map-layers-light.webp) | [Dark](screenshots/map-layers-dark.webp) |
| Inner islands map | [Light](screenshots/map-light.webp) | [Dark](screenshots/map-dark.webp) |
| Zoomed map | [Light](screenshots/map-zoomed-light.webp) | [Dark](screenshots/map-zoomed-dark.webp) |
| Add marker | [Light](screenshots/map-marker-light.webp) | [Dark](screenshots/map-marker-dark.webp) |
| Saved marker | [Light](screenshots/map-saved-light.webp) | [Dark](screenshots/map-saved-dark.webp) |
| Timeline | [Light](screenshots/time-light.webp) | [Dark](screenshots/time-dark.webp) |
| Early chart | [Light](screenshots/map-history-light.webp) | [Dark](screenshots/map-history-dark.webp) |
| New moment | [Light](screenshots/map-moment-new-light.webp) | [Dark](screenshots/map-moment-new-dark.webp) |
| Add point | [Light](screenshots/time-point-new-light.webp) | [Dark](screenshots/time-point-new-dark.webp) |
| New world | [Light](screenshots/empty-light.webp) | [Dark](screenshots/empty-dark.webp) |
| Empty search | [Light](screenshots/no-results-light.webp) | [Dark](screenshots/no-results-dark.webp) |
| New world on phone | [Light](screenshots/new-world-light.webp) | [Dark](screenshots/new-world-dark.webp) |
| Phone worlds | [Light](screenshots/worlds-light.webp) | [Dark](screenshots/worlds-dark.webp) |
| Phone search for “glass” | [Light](screenshots/search-light.webp) | [Dark](screenshots/search-dark.webp) |
| Entity list | [Light](screenshots/list-light.webp) | [Dark](screenshots/list-dark.webp) |
| Read entity, Iria Vale’s profile and opening paragraphs | [Light](screenshots/read-light.webp) | [Dark](screenshots/read-dark.webp) |
| Read entity, stacked columns, toggle and Pilot skills | [Light](screenshots/read-blocks-light.webp) | [Dark](screenshots/read-blocks-dark.webp) |
| Incoming references | [Light](screenshots/read-sources-light.webp) | [Dark](screenshots/read-sources-dark.webp) |
| Edit entity | [Light](screenshots/edit-light.webp) | [Dark](screenshots/edit-dark.webp) |
| Mention suggestions | [Light](screenshots/edit-mention-light.webp) | [Dark](screenshots/edit-mention-dark.webp) |
| Leave with unsaved changes | [Light](screenshots/edit-leave-light.webp) | [Dark](screenshots/edit-leave-dark.webp) |
| Web editing placeholders | [Light](screenshots/edit-blocks-light.webp) | [Dark](screenshots/edit-blocks-dark.webp) |
| Quick capture | [Light](screenshots/capture-light.webp) | [Dark](screenshots/capture-dark.webp) |
| Quick capture after saving | [Light](screenshots/capture-saved-light.webp) | [Dark](screenshots/capture-saved-dark.webp) |
| Ideas in Lore | [Light](screenshots/ideas-light.webp) | [Dark](screenshots/ideas-dark.webp) |
| Offline | [Light](screenshots/sync-light.webp) | [Dark](screenshots/sync-dark.webp) |
| Compare Vesper Quay edits | [Light](screenshots/sync-compare-light.webp) | [Dark](screenshots/sync-compare-dark.webp) |
| Back online | [Light](screenshots/sync-online-light.webp) | [Dark](screenshots/sync-online-dark.webp) |
| Phone map layers | [Light](screenshots/atlas-layers-light.webp) | [Dark](screenshots/atlas-layers-dark.webp) |
| Phone map | [Light](screenshots/atlas-light.webp) | [Dark](screenshots/atlas-dark.webp) |
| Whole phone chart | [Light](screenshots/atlas-fit-light.webp) | [Dark](screenshots/atlas-fit-dark.webp) |
| Phone map before Sounding | [Light](screenshots/atlas-history-light.webp) | [Dark](screenshots/atlas-history-dark.webp) |
| Phone new moment | [Light](screenshots/atlas-moment-new-light.webp) | [Dark](screenshots/atlas-moment-new-dark.webp) |
| Phone add marker | [Light](screenshots/atlas-marker-light.webp) | [Dark](screenshots/atlas-marker-dark.webp) |
| Selected location | [Light](screenshots/atlas-location-light.webp) | [Dark](screenshots/atlas-location-dark.webp) |

</details>

In the first captures, a map layer covered a western pin at 1024, the handset's inline hit areas opened gaps in paragraphs and incoming sources were hard to discover below the fold. The final layout puts the layer key at bottom left, centres each 48 dp link on a reading line and offers a source count at the top of the phone. Direction marks clarify who taught whom in the graph. Removed the home page's saved indicator because nothing there is editable.

On the phone, [read mode](prototype/read.html) renders every block it understands visually, stacking columns and fitting tables and galleries to the page. Only [edit mode](prototype/edit.html) uses placeholders for sections edited on the web.

In the phone editor, tap Home port or Allegiance to change or clear the link. Type `[[` or tap Mention to [search local names](prototype/edit.html?mention=1). Create inserts a missing link when there’s no exact match. Select text and use Bold or Italic (Ctrl or Cmd with B or I). Blocks includes images. Undo and Redo cover both fields and prose. Going back with unsaved changes offers Save, Discard and Keep editing.

[Offline](prototype/sync.html?online=0), a note below the disabled Sync now button tells writers they need a connection. [Back online](prototype/sync.html?online=1), the button becomes available and the queue stays visible until sync finishes. Choose **Compare** on Vesper Quay to review the underlined changes and restore the phone copy or keep the web version.

## Implementation language

### Colour and identity

[Tokens](../../contracts/design-tokens/tokens.json) hold the exact hex values. Each theme defines the same roles. These are the measured WCAG 2.1 contrast ratios using relative luminance after sRGB linearisation, rounded to two decimal places. Require at least 4.5:1 for ordinary text and 3:1 for meaningful non-text boundaries and focus.

| Foreground on background | Light | Dark |
| --- | ---: | ---: |
| text on surface | 15.33 | 14.14 |
| text on ground | 14.04 | 15.19 |
| text on raised | 15.33 | 11.79 |
| secondary on surface | 6.30 | 8.49 |
| secondary on ground | 5.77 | 9.11 |
| secondary on tint | 5.22 | 5.53 |
| accent or mention on surface | 6.58 | 9.95 |
| accent on tint | 5.45 | 6.48 |
| onAccent on accent | 6.58 | 10.69 |
| broken or danger on surface | 6.97 | 8.31 |
| success on surface | 7.05 | 9.95 |
| offline on warning | 6.88 | 8.56 |
| sync on lilac | 6.47 | 6.92 |
| ocean on mist | 6.29 | 6.53 |
| danger on blush | 5.98 | 6.42 |
| control on surface (non-text) | 3.52 | 4.93 |

Each kind uses its own ink and quiet thumbnail fill, from `kindCharacter` and `kindCharacterFill` through `kindCustom` and `kindCustomFill`. Keep the icon and name together. Keep each chromatic kind ink within 15° of its hue across themes and at least 30° from every semantic ink.

Keep Character, Location, Faction, Event and Item at least 30° apart in OKLCH hue. The only exception is dark Faction and Item. For that pair, require an absolute difference of at least 0.08 in lightness or 0.05 in chroma. Apply the same fallback when Species or System shares a frequent kind’s hue family. Both can also use near-neutral inks. Custom stays neutral.

<details>
<summary>Kind ink measurements in both themes</summary>

The first five numeric columns show the shortest OKLCH hue distance in degrees. Custom is achromatic. The remaining columns give WCAG contrast ratios against each background, including tint on hover or selection.

| Theme | Kind | Danger / broken | Sync | Offline | Success | Accent / mention | Surface | Own fill | Raised | Ground | Tint |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Light | Character | 134.9 | 73.4 | 179.2 | 81.7 | 51.5 | 7.68 | 6.66 | 7.68 | 7.03 | 6.36 |
| Light | Location | 97.6 | 36.1 | 143.6 | 119.0 | 88.7 | 8.16 | 6.94 | 8.16 | 7.48 | 6.76 |
| Light | Faction | 111.6 | 173.1 | 65.6 | 31.8 | 62.1 | 7.74 | 6.75 | 7.74 | 7.09 | 6.41 |
| Light | Item | 78.2 | 139.7 | 32.2 | 65.2 | 95.5 | 7.92 | 6.85 | 7.92 | 7.26 | 6.56 |
| Light | Species | 102.0 | 163.5 | 56.0 | 41.4 | 71.7 | 11.65 | 10.12 | 11.65 | 10.67 | 9.65 |
| Light | System | 30.7 | 30.8 | 76.7 | 174.1 | 155.6 | 7.07 | 6.10 | 7.07 | 6.47 | 5.85 |
| Light | Event | 31.1 | 30.3 | 77.1 | 174.6 | 155.2 | 8.30 | 7.07 | 8.30 | 7.60 | 6.87 |
| Light | Custom | — | — | — | — | — | 7.94 | 6.84 | 7.94 | 7.27 | 6.57 |
| Dark | Character | 125.8 | 62.5 | 171.1 | 87.9 | 61.9 | 8.60 | 6.81 | 7.17 | 9.23 | 5.60 |
| Dark | Location | 95.0 | 31.6 | 158.1 | 118.7 | 92.7 | 7.97 | 6.38 | 6.65 | 8.56 | 5.19 |
| Dark | Faction | 115.3 | 178.7 | 52.3 | 31.0 | 56.9 | 9.00 | 6.93 | 7.50 | 9.66 | 5.86 |
| Dark | Item | 93.9 | 157.3 | 30.8 | 52.4 | 78.4 | 12.02 | 9.16 | 10.02 | 12.91 | 7.82 |
| Dark | Species | 106.8 | 170.2 | 43.7 | 39.5 | 65.5 | 11.78 | 9.38 | 9.82 | 12.65 | 7.67 |
| Dark | System | 31.7 | 31.7 | 94.8 | 178.0 | 156.0 | 7.20 | 5.78 | 6.01 | 7.74 | 4.69 |
| Dark | Event | 31.9 | 31.5 | 95.0 | 178.2 | 155.8 | 8.42 | 6.60 | 7.02 | 9.04 | 5.48 |
| Dark | Custom | — | — | — | — | — | 8.79 | 6.83 | 7.33 | 9.44 | 5.72 |

**OKLCH hue distances between frequent kinds (degrees)**

| Pair | Light | Dark |
| --- | ---: | ---: |
| Character – Location | 37.3 | 30.8 |
| Character – Faction | 113.5 | 118.8 |
| Character – Event | 103.7 | 93.9 |
| Character – Item | 146.9 | 140.3 |
| Location – Faction | 150.8 | 149.6 |
| Location – Event | 66.4 | 63.1 |
| Location – Item | 175.8 | 171.1 |
| Faction – Event | 142.8 | 147.3 |
| Faction – Item | 33.4 | 21.4 |
| Event – Item | 109.4 | 125.8 |

Dark offline (71.0°) and success (154.2°) leave only 23.2° between their 30° exclusion zones. Dark Faction and Item are 21.4° apart. The lighter Item ink meets the fallback with |ΔL| = 0.095 and |ΔC| = 0.011.

**OKLCH ink hue across themes (degrees)**

| Kind | Light | Dark | Distance |
| --- | ---: | ---: | ---: |
| Character | 236.1 | 242.1 | 6.0 |
| Location | 273.4 | 272.9 | 0.5 |
| Faction | 122.6 | 123.3 | 0.7 |
| Item | 89.2 | 101.9 | 12.7 |
| Species | 113.0 | 114.7 | 1.8 |
| System | 340.3 | 336.2 | 4.0 |
| Event | 339.8 | 336.0 | 3.8 |

</details>

The Glass Sea uses Tide as `worlds.theme.accent`. Follow its hue into the current navigation row, callout, linked names and primary action. For arbitrary world colours, start with the supplied hue, maintain the reference role's lightness and reduce chroma into sRGB. Test the resulting foreground against **every** surface on which it appears, including hover and selection. Retain the complete default accent group in that mode if any pair fails. Keep danger, missing, offline and sync roles fixed. Use the world cover at the top of home and in the switcher with a centre crop. Separate all type from artwork. Use a globe and the world name if the cover is missing. Only map pins sit on imagery and have opposing light and dark edges.

### Type and structure

The 1.125 scale, rounded to whole pixels, runs through 12, 13, 14, 16, 18, 20, 23, 26, 29, 32, 36, 41 and 46. Use native optical sizing and the local upright variable faces [DM Sans](prototype/fonts/DMSans.ttf) and [Literata](prototype/fonts/Literata.ttf), both SIL OFL 1.1.

| Use | Face and weight | Size / line height |
| --- | --- | --- |
| Phone destinations, key hints | DM Sans 600, 500 | 12/16, 13/20 |
| Navigation, field labels, excerpts | DM Sans 400–600 | 14/22 or 14/24 |
| Controls, list names and callouts | DM Sans 400–700 | 16/24 |
| Reading | Literata 400 | 18/30 web, 16/28 phone |
| Manuscript headings | Literata 700 | 23/32 web, 20/28 phone |
| World and entity titles | Literata 700 | 41/56 and 46/64 web, 32/44 phone |

Use a 4 px grid with 2 px half-steps for optical spacing. Separate icon and label by 8, rows by 12–16, groups by 24–32. The web icon rail is 72 px wide. Space Search and the five world views evenly between the world switcher and the dock button. Size their square tiles at 7% of viewport height (40–60 px) and their icons at 3.6% (22–36 px). Keep strokes at 1.8 px, or 2.4 px for the active view. Give sources 23% of the viewport clamped to 260–360. Limit the central article including gutters to 830 px and its paragraphs to 64ch. At 1024, keep 24 px article insets. Phone uses 20 dp page insets, a 56 dp top bar and 72 dp navigation plus the safe area. Text may grow and wrap. Expand rows for long names and let long atomic labels wrap internally if the line is narrower than the name.

Keep primary actions filled and destructive actions in the danger ink. Use borderless text and icons for secondary actions, with a visible hover treatment and keyboard focus ring. Give tags a quiet fill without a border. Let spacing separate cards and manuscript sections, keeping field boundaries and table rules visible.

Reserve 4 px corners for small labels, 8 for controls, 14 for images or dialogs and fully round shapes for identity nodes. Keep lists flat. Float only transient surfaces or controls over imagery with the theme shadow at (0, 8), blur 24 and spread 0. Draw icons on a 24-unit square, 1.8-unit strokes with rounded joins, normally 20 px. Pair kind colours with a person, pin, flag, calendar or cube and the kind name. No icon font.

Use 120 ms for a pressed or hovered colour, 180 ms for opening a dialog and no automatic entrances. Reduce both to 0 with `prefers-reduced-motion` or Flutter's disableAnimations flag. Keep a visible 3 px focus outline with a 2 px offset. Use a two-tone ring over maps and a full-width rule for the focused search field. Keep phone controls at least 48 × 48 dp, including inline mentions. Where adjacent targets would overlap, allow more leading or put the next mention on a new line.

### Component inventory and state rules

| Component | States and behaviour |
| --- | --- |
| World switcher, home and icon rail | Current world, archived draft, empty and populated. Pinned names remain reachable while writing. The empty state starts with Create entity. Use local preferences for pins in this study. |
| Browse and command palette | Idle, focused, typed, selected, empty. Use arrows and Enter, Esc to dismiss. Show the matching title, tag, field or body excerpt. Search within the authorised world. Phone combines name search with a kind filter and a clear recovery instruction. |
| Entity | Read, edit, saved. Bind the Pilot template to `character`. Its `home_port` and `allegiance` are text values with a unique name lookup for navigation. `born` is a calendar date. Navigator and Saltborn are tags. Only inline content mentions contribute backlinks. |
| Mention and source | Live targets display the current title. For a deleted or missing target retain the typed label, dashes and question mark. Offer creation for a new name and a picker for ambiguous matches. Resolve exact titles before aliases. Show one source per live entry. Derive sources locally on phone. On a public wiki render inaccessible targets as plain labels and omit their sources. |
| Editor | Paragraphs, headings, images, lists, quotes, mentions and callouts are native. Web also edits columns, toggle (open or closed), stat block, table and gallery. Preserve each unsupported or unknown subtree in position on phone, including unknown attributes, marks and array order. Never serialise the placeholder itself. |
| Graph, map and timeline | Directed relationship labels read from source to target. Open a node to inspect it. Map layers can be visible or hidden. Keep pins in normalised image coordinates through zoom and pan. A selected pin opens a Location preview. Phone and web share snapshot and marker editing. Show the calendar, era, tracks and selected event with its details. |
| Capture and sync | Open a focused note in one tap and save in one more. The interface calls captures “ideas”. Each uses the custom Field note template. Mark offline and pending with text and icon. Keep pending until server acknowledgement. If sync fails, tell the user to reconnect. A conflict never discards writing. The losing version is kept as a copy the writer can compare and restore. |

The sample Tide calendar counts years Before Sounding and After Sounding (AS). Each year has six 30-day months from Rime through Drift, Swell, Flood, Ebb and Hush. Month placements use the original date parts for display and ticks for ordering. The Red Fleet, Brine Court and Sounding Choir all depend on the crossing at Vesper Quay. The timeline shows 55 AS, six years before Iria’s passage log.

### Mapping to Tailwind and Flutter

Read the JSON once during each client build. Resolve group types and brace references, select a mode for colours and shadow, then emit the projections. The offline prototype keeps [token CSS](prototype/tokens.css) alongside HTML to work under `file:`.

| Contract | Tailwind theme config | Flutter |
| --- | --- | --- |
| color.light / dark | Expose the same CSS property names in each mode. Map `theme.extend.colors.mention` to `var(--mention)` and repeat for the other roles. Use `bg-surface text-text`, `text-mention` and `focus-visible:outline-accent`. | Build two `ThemeData` instances. Set `ColorScheme.surface/onSurface`, `primary/onPrimary` and `error` from surface/text, accent/onAccent and danger. Convert RRGGBBAA to AARRGGBB. |
| family, size, leading, weight | Extend fontFamily with ui and book. Emit paired fontSize entries such as reading from size.18 and leading.30, divided by 16 for rem. | Declare the TTF assets in pubspec. Use `TextTheme.bodyLarge` for reading and `labelLarge` for controls. Set fontSize in logical pixels and height to leading divided by size. Respect the system text scaler. |
| space, radius | Use numeric spacing keys with a prefix to avoid changing the meaning of existing utilities. Map radius keys to borderRadius. | Use generated doubles with EdgeInsets, SizedBox and BorderRadius. |
| elevation, motion | Extend boxShadow with a reference to the active shadow. Map duration keys to transitionDuration and provide motion-reduce variants. | Emit BoxShadow and Duration values. Use zero duration when reduced motion is enabled. |

Attach a typed `ThemeExtension<LoreTheme>` to both themes for mention, broken, offline, warning, success, sync, kind pairs, tints, shadows and geometry outside Material's scheme. Implement copyWith for world overrides and lerp for theme transitions. Read it with `Theme.of(context).extension<LoreTheme>()`. Keep semantic colours intact when a world changes.

For phone editing, let `Scaffold` resize its body for the keyboard. Stack an `Expanded` manuscript list, a height-limited suggestions list and a bottom `SafeArea` in a `Column`. Give each of the six actions an equal share of the row and at least 48 × 48 dp. Keep the document selection while searching, then insert the chosen mention and return focus to the text.

### Open questions

Where should a phone timeline live? The map can create a point or attach a chart to one, but the phone has no separate screen for browsing tracks or working with points that have no map.

How should a shared layer’s `overlay_media_id` align with different moment images? A single overlay may miss its landmarks when a chart changes extent or proportions. Decide whether each moment needs its own overlay or alignment data before displaying one.

How should we version a map? The [ERD](../architecture/erd.md) gives a map one image and gives its pins no date. A new `map_moments` table could link a map to a timeline event and image media, with a UUID and world-scoped foreign keys. Use the event’s name and start tick, with one independent snapshot per map and date. Backfill one initial moment per map and add `moment_id` to pins with a same-map foreign key. Keep all existing IDs and shared layers, and associate route artwork with the image it fits. Removing a moment would tombstone its pins while preserving events and entities.

How should a writer turn a saved idea into an entity?

Bold and italic are standard TipTap marks. Should the [document schema](../../contracts/tiptap/schema.md) list `bold` and `italic` as core marks for phone editing? Neither appears in the catalogue yet.

Should each writer’s visible graph nodes and positions follow them across devices? The [schema](../architecture/erd.md) has no per-user layout. The prototype maps the label and source and target IDs to one `entity_relationships` row. One-way and two-way select types with `relationship_types.is_directed` true and false respectively. Swapping the endpoints reverses a one-way connection.

Should entity pins follow a user across devices? Map pins describe places and cannot stand in for favourites. The ERD has no dedicated place for conflict copies. Where should the client store them, and should they survive a reinstall? The sample assumes the client can compare its base version with the server response. The exact conflict payload needs agreement in the sync protocol. Neither decision requires a schema edit in this study.


<details>
<summary>Sample artwork and generation prompts</summary>

I drew the [early chart](prototype/art/sounding.webp) with Canvas, using the modern chart as a guide for hand-plotted shores, Needle Isle and the mountain ranges. I spaced the hatched peaks along the ridges, left the plains open and drew rivers and compass lines over paper grain. I checked all five early place coordinates against the land outlines. The built-in ImageGen tool supplied the original world media. [The cover](prototype/art/sea.webp) and [the chart](prototype/art/chart.webp) are local WebP assets. The square sheet supplied [Iria](prototype/art/iria.webp), [Vesper Quay](prototype/art/port.webp), [the fleet](prototype/art/fleet.webp) and [Oran](prototype/art/oran.webp). The folded book mark, controls, graph and map overlays are drawn in the prototype itself.

> Ultrawide panoramic environment illustration for the cover of The Glass Sea. A bright sunlit blue-green inland sea, sweeping monumental natural basalt arch with a delicate white lighthouse city built over it at right, distant hazy blue islands, birds, tumbling emerald headlands, one small graceful boat with vivid vermilion triangular sails left of center. Strong aqua and deep teal water with flecks of light, ivory clouds with apricot shadows. Sophisticated French graphic novel landscape, expressive gouache, tactile dry brush and angular screenprinted shapes, tiny intricate architectural details and lines. Bright and atmospheric, breathtaking sense of scale. Entire story in middle horizontal third, horizon at center, will crop as a very wide banner. Edge to edge, no border, no lettering or symbols. Landscape 3:1.

> Square 2 by 2 illustration sheet, four square tiles of exactly equal size touching at the seams, zero gutters or borders. Four different beautiful editorial illustrations from the same French graphic novel about navigators of The Glass Sea, gouache with tactile broad angular planes, subtle texture, expressive thin ink linework and dramatic warm rim light. Top LEFT square: striking close bust portrait of Iria, a young adult female maritime navigator with warm brown skin, short tousled black bob blowing wildly in wind, looking left, brass hoop and bright vermilion scarf, dark navy high collar, bright pale seafoam sky behind. Top RIGHT square: white port city on a tall island of dark rock crowned with a single tall lighthouse surrounded by turquoise water and warm peach clouds. Bottom LEFT square: dramatic vermilion sailing ship flotilla with golden eye symbol on the central red sail in rough dark teal waves. Bottom RIGHT square: portrait of older dark skinned male seafarer with thick white beard, gold earring, deep blue coat, sunset orange background. No typography, no labels, no frames. Each subject centered in its own square.

> Landscape 3:2 hand illustrated top down cartographic map of the Glass Sea archipelago. Full bleed, absolutely no text, no labels, no lines of text, no symbols or pins, no border, no compass. Stunning detailed illustrated atlas in flat gouache with fine dark blue ink outlines, clean stylized. Turquoise blue ocean with fine rippled bathymetry contour lines around coasts, tiny whitecaps, craggy island masses with sage green lowland forests, darker green patches, pale tan high peaks cream cliffs, winding rivers, tiny red roof white settlements and winding paths. Irregular large land mass hugging top left, large island center right with a beautiful bay opening to left, other islands off bottom left, smaller rocky islands. Like a professional illustrator's colorful travel poster mixed with a nautical chart. Orthographic view, no horizon.

</details>
