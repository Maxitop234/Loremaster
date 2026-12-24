# Using the prototype

How each screen works. Maps and the timeline have [their own guide](maps-and-timeline.md).

Open [the screen index](prototype/index.html) from disk. The sun or moon switches between light and dark and carries over to the next screen. The sample world is The Glass Sea.

**What is saved:** ideas, graph edits and pending changes last for the browser tab, including reloads. Maps and the timeline are kept in the browser. Everything else resets on reload.

## Web: getting around

| To… | Do this |
| --- | --- |
| Search the world | **Ctrl+K** or **Cmd+K** |
| Open the navigation dock | **Alt+J**, the rail button above the theme switch, or the arrow at the bottom centre |
| Open pinned entries | **Alt+P**, or the arrow at the top centre |
| Choose in a dock | Scroll, or **Left** and **Right**, then **Enter** or click |
| Close a dock | **Escape**, or click the same spot again |

- The arrows appear when the pointer reaches the top or bottom centre. Keyboard users can tab to them.
- Pins keep the order used on world home, and the highlight moves through them. The navigation dock turns to centre the selection.
- Iria Vale's pin opens her page. Other pins open a preview.
- Empty worlds have no pinned dock.
- Scrolling to the end of a page brings its last row clear of the arrow.

## Web: home
- [World home](prototype/home.html): **Continue writing** opens [Iria Vale in edit mode](prototype/entity.html?edit=1).
- **Threads to pull** lists missing names in context. **Create** starts a page with the name filled in.
- [New world home](prototype/empty.html): preview a cover, write a one-line premise, then choose a starter or **Start with a blank page**. The cover and premise reset on reload.

## Web: entities
- [Entities](prototype/entities.html) shows cards on shelves by kind. Pinned entries come first in each kind, so there is no sort menu.
- Type a kind, tag or allegiance and choose a suggestion to add a filter. Filters combine with text search. **×** removes one.
- **Enter** in the search field jumps to the matching cards. Arrow keys move between cards.
- The first click or **Enter** previews a card, the second opens it. **Escape** returns to the card.

## Web: an entity page
- On [Iria Vale](prototype/entity.html), the breadcrumb leads back to all entries or to one kind.
- **Saved** appears only while editing.
- Below 1200 px, **4 sources** opens Referenced By over the page. **Escape** closes it.
- Choose the missing **Ninth Bell** to create it. The dialog shows where the name came from and asks for a kind. **Cancel**, **×** and **Escape** return to the link.
- Entries without artwork show their kind's icon in search and in the phone's mention list.

## Web: relationships
On [Relationships](prototype/graph.html):

| To… | Do this |
| --- | --- |
| Move an entity | Drag it, or focus it and press **Shift + arrow** |
| Connect two | Select both and choose **Connect** |
| Edit or delete a connection | Select its label |
| Add or bring back entities | **Add entities** |
| Pan and zoom | Drag empty space or use the arrows. Wheel or **+ / −** |
| Fit everything | **F** |

- One arrowhead points to the target. Two-way links have one at each end. Swap the ends to reverse a one-way link.
- The relationship family matches the legend and is stored in `relationship_types.category`. New links start as **Other**.
- Removing an entity from the graph hides its connections until you add it back.

## Phone: search, capture and ideas
- [Search](prototype/search.html) finds titles, tags, fields, passages and saved ideas. With no match, **Create entity** starts with what you typed.
- [Lore](prototype/list.html) lists entries. The phone keeps its filter and sort menus.
- [Capture](prototype/capture.html): write, then **Save idea**. **New idea** clears the page.
- [Ideas](prototype/list.html?ideas=1) are in Lore, newest first. The first line becomes the title.
- If the browser cannot store ideas, they stay on the capture page until you leave it.
- Theme settings are in **Worlds → Appearance**.
- In a [new world](prototype/new-world.html), Capture opens a blank page. Lore, Map and Search show empty states until you return to Worlds.

## Phone: reading and editing
- [Read mode](prototype/read.html) shows every block it understands. Columns stack, and tables and galleries fit the page.
- [Edit mode](prototype/edit.html) shows a placeholder for sections that can only be edited on the web.
- Tap Home port or Allegiance to change or clear the link.
- Type `[[` or tap Mention to [search names](prototype/edit.html?mention=1). **Create** adds a missing link when nothing matches exactly.
- Select text for Bold or Italic. Undo and Redo cover fields and prose. Blocks includes images.
- Going back with unsaved changes offers Save, Discard and Keep editing.

## Phone: sync
- The status in the header shows how many changes are waiting and opens Sync.
- [Offline](prototype/sync.html?online=0): **Sync now** is disabled, with a note that a connection is needed.
- [Back online](prototype/sync.html?online=1): the button works, and the list stays until sync finishes.
- **Compare** on Vesper Quay shows both versions. Restore the phone copy or keep the web version. Neither is ever thrown away.
