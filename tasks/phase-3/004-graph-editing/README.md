# 004. Editable relationship graph

- Phase: 3 (prototype of the Phase 5 module)
- Status: todo
- Related ADRs: 0004, 0005

## Goal
Owner's words: "Make it so that the user can drag the icons around, and create connections of their own on the map and to also bring in other entities from the world." Also: zoomable with the mouse wheel.

## Scope (in / out)
- In: `graph.html`.
- Drag nodes to reposition them; edges follow. Positions are kept for the session (localStorage is fine).
- Create a connection: drag from a node's handle to another node (or select two nodes and press a "Connect" action), then choose or type the relationship label and direction (e.g. "taught", "rival of", two-way or one-way). New edges look the same as existing ones. Edges can be selected and deleted or relabelled.
- Bring in entities: a tray/drawer listing the world's entities not yet on the graph, searchable and filterable by kind; drag one onto the canvas (or press "Add to graph") to place it. Nodes can be removed from the graph without deleting the entity.
- Zoom with the mouse wheel around the pointer, pan by dragging empty canvas; zoom buttons and a "fit all" button; keyboard: +/- and arrow keys to pan.
- Keep the look from round 2 (portraits, kind icons, label chips) and the graph legible at every zoom level.
- Relationship data must map onto the existing schema (relationship types and directed relationships in `docs/architecture/erd.md`); if the design needs something the schema lacks (e.g. saved node positions per user), list it as an open question in `docs/design/README.md`, don't change the schema.
- Out: map (task 005).

## Acceptance criteria
- [ ] Drag, connect, relabel/delete edge, add from tray, remove node, wheel zoom, pan and fit all work with mouse; keyboard alternatives exist for each.
- [ ] Screenshots: default, dragging/connecting in progress with the label chooser, tray open (light + dark).
- [ ] Open questions about schema fit recorded in README.

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md` (short revision note). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only, new tokens added to `contracts/design-tokens/tokens.json` too.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected; every mouse-only interaction (drag, wheel) has a keyboard or button alternative.
- New or changed screens get lossy WebP screenshots at 2x (light + dark); total `docs/design/screenshots/` stays under 10 MB.
- One task per commit (or several smaller commits), never mixed with another task, so each can be reverted alone.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads with network blocked: 0 failed requests, 0 console errors, both themes, no overflow at 1024 px (web) / 360 px (phone).
