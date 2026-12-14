# 005. Map: wheel zoom and placing new markers

- Phase: 3 (prototype of the Phase 5 module)
- Status: todo
- Related ADRs: 0004, 0005

## Goal
Owner's words: "Make it zoomable with the mouse wheel ... make it so the user is able to create new entries by placing a marker on the map."

## Scope (in / out)
- In: `map.html` (web). Phone `atlas.html` stays view-only but gets pinch-zoom styling parity if trivial.
- Zoom with the mouse wheel around the pointer, pan by dragging, zoom buttons and reset; keyboard +/- and arrows. Pins keep their size while the map scales; labels stay readable.
- "Add marker" mode (button and shortcut): click a spot to drop a pin, then a small form opens at the pin: link to an existing entity (search) or create a new one (name + kind, default Location; Event allowed), choose the layer. Saving shows the new pin with its popover; Escape cancels and removes the draft pin. Existing pins can be dragged to move them (with confirmation) and removed from the map.
- Map pins map onto `map_pins` / `map_layers` in `docs/architecture/erd.md`; any gap goes into README open questions, no schema change.
- Out: graph (task 004).

## Acceptance criteria
- [ ] Wheel zoom, pan, buttons, reset and keyboard work; pins stay crisp and correctly placed at every zoom.
- [ ] Add-marker flow works for both "link existing" and "create new"; cancel leaves no pin; move and remove work.
- [ ] Screenshots: zoomed in, add-marker form open, new pin saved (light + dark).

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md` (short revision note). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only, new tokens added to `contracts/design-tokens/tokens.json` too.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected; every mouse-only interaction (drag, wheel) has a keyboard or button alternative.
- New or changed screens get lossy WebP screenshots at 2x (light + dark); total `docs/design/screenshots/` stays under 10 MB.
- One task per commit (or several smaller commits), never mixed with another task, so each can be reverted alone.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads with network blocked: 0 failed requests, 0 console errors, both themes, no overflow at 1024 px (web) / 360 px (phone).
