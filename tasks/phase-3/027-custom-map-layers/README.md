# 027. Writers make their own map layers

- Phase: 3 (prototype of the Phase 5 module)
- Status: done
- Related ADRs: 0004, 0005; follows tasks 005, 025 and 026

## Goal
Owner's words: "There should be the option for the user to make custom map layers."

Today the map has three fixed layers: Ports, Landmarks and Fleet route. A writer needs their own, such as "Smuggler routes", "Ruins" or "Only the GM knows", and must be able to sort markers into them on web and phone.

## Model
Follow the existing `map_layers` and `map_pins` tables (`docs/architecture/erd.md`): a layer has a name and a position on its map, and a marker has one layer or none.

- Layers belong to the map and are shared by all its moments. Markers stay separate per moment.
- The three current layers become ordinary sample layers. They can be renamed, reordered and deleted like any other. A map may have no layers.
- The drawn fleet line belongs to the Fleet route layer. It shows and hides with it, and deleting that layer removes it.
- Showing or hiding a layer is a view choice. It is remembered in this browser, applies to every moment and is not a pending change.
- Deleting a layer never deletes markers. They move to another layer or to **No layer**. No layer is a row in the list only while it has markers, can be shown and hidden, and cannot be renamed or deleted.

## Scope (in / out)
- In: `map.html`, `atlas.html` and their shared code, `docs/design/README.md`, screenshots. Web and phone get the same features in the same task.
- **Manage layers:** create, rename, reorder, delete. Reordering changes the order in every list and works by drag and by buttons.
- **Create on the fly:** the Layer field in Add marker offers **New layer…** without losing the draft marker or what was typed.
- **Move a marker to another layer** from its card, including to No layer.
- **Add marker** starts on the layer used last. Saving to a hidden layer shows that layer, as today.
- Each layer shows how many markers it has in the current moment.
- **Delete** asks first. It says how many markers are affected across how many moments, lets the writer choose where they go (No layer by default), and mentions the fleet line when it applies.
- **Names:** required, trimmed, up to 100 characters. The form refuses a name the map already uses, ignoring case.
- **Many layers:** the web bar has room for about three. Find a control that works with none, 3 and 20 layers and with long names, without taking height from the map. Toggling a layer stays quick: at most two clicks or taps from the map.
- **Existing saved worlds** are upgraded in place. Uploaded maps, moments, points, entries and markers are all kept. Do not replace them with the sample.
- **Phone:** creating, renaming, reordering and deleting a layer, and moving a marker between layers, each count as one pending change and appear on the Sync screen in its existing wording.
- Out: image overlays on a layer (the table has a field for one, but each moment has its own image, so alignment needs a decision; record it as an open question), layer colours or icons (marker colour already means kind), layer folders, per-person visibility, moving many markers at once, database or contract changes.

## Acceptance criteria
- [x] On web and on phone, a writer can create a layer, add a marker to it, move an existing marker into it, hide and show it, rename it, reorder it and delete it. All of it survives a reload.
- [x] A layer made on one screen appears on the other in the same browser.
- [x] A new layer is available in every moment. Copying markers into a new moment keeps their layers.
- [x] Creating a layer from Add marker keeps the marker's position, name and kind, also when the writer cancels the new layer.
- [x] Deleting a layer with markers in several moments loses none of them, and each one is in the chosen place.
- [x] A world saved before this task, with an uploaded map, extra moments and markers, opens with everything intact.
- [x] Works with no layers, 3 and 20 layers, and a 100-character name, at 1024 x 768, 1440 x 900, 360 x 800 and 390 x 844. No horizontal overflow, and the map keeps its current height.
- [x] Keyboard and screen reader can do everything, including reordering. Phone targets are at least 48 x 48 px.
- [x] Hidden layers stay hidden when changing moments and after a reload. Phone marker groups count only visible markers.
- [x] Moments, markers, zoom, gestures and Undo work as accepted in tasks 025 and 026.
- [x] Screenshots, light + dark: the layer list on web and phone. Refresh those that changed.

## Known issue
On the web map, saving a marker's new layer by keyboard drops focus to the page instead of returning it to the layer button. Nothing is lost, and cancelling returns focus correctly. The owner chose to leave it as is (2026-12-22).

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md`, plus `contracts/design-tokens/tokens.json` when a token is added or changed (keep `tokens.css` in step by hand: it has no generator). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected.
- Changed screens get lossy WebP screenshots at 2x (light + dark), replacing the old ones of the same screen; total `docs/design/screenshots/` stays under 10 MB.
- Do not touch other screens than the ones named in scope unless a shared file forces it; say so in the hand-off if it does.
- Do not commit. Report the files changed and how you validated.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads in headless Chromium with network blocked: 0 failed requests, 0 console errors, both themes, no horizontal overflow at 1024 px (web) / 360 px (phone).
- WCAG AA text contrast holds for every text/background pair you add or change, in both themes (state the ratios).
