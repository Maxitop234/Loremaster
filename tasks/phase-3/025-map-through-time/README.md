# 025. Move the map through time

- Phase: 3 (prototype of the Phase 5 module)
- Status: done
- Related ADRs: 0004, 0005; follows tasks 005, 011 and 016

## Goal
Owner's words: "For the map, add the option to go back in time or forward, with different markers for different eras, and the option to upload a new image/map for each specific moment in time. The user should be able to create a new marker in the timeline, upload a map, fill it with markers etc."

A map gains a history. The writer steps back and forward through dated moments, and each moment shows its own map image and its own markers.

## Model
- A **moment** is one dated version of a map: a date in the world's calendar (day, month, year, era), a map image and its own set of markers. Each moment belongs to one point on the timeline and takes its name.
- A moment is a snapshot of its own date only. It does not stay in effect until the next one, and nothing carries over from one moment to another by itself. Owner's words: "I don't like the idea of a moment staying in effect until the next one begins. It could create visual clutter."
- The map always shows exactly one moment and only that moment's markers. The strip draws separate stops, never spans or ranges between them, and no text says or implies "since", "until" or "current as of".
- A timeline point without a map has no map. It offers **Add a map** and never shows another moment's map in its place.
- Markers belong to one moment. Adding, moving or removing a marker never changes another moment. Markers in different moments may link to the same entity.
- Layers (Ports, Landmarks, Fleet route) are shared by all moments of a map. A route drawn for one image is not shown on another.
- Words in the UI: **moment** for a dated version of the map, **point** for an item on the timeline, **marker** only for pins on the map.

## Scope (in / out)
### Map screen (`map.html`)
- **Time strip** between the map and the bottom bar: Previous and Next buttons, one stop per moment in date order, and **New moment**. Stops are evenly spaced because gaps range from days to centuries. Group them under era labels and show each stop's date. The current stop is clearly marked, with its name and full date.
- Changing moment swaps the image and markers with one short crossfade (none with reduced motion). It closes an open marker popover, and asks before discarding an unsaved marker or move. Keep zoom and position when both images have the same proportions; otherwise reset the view.
- Keyboard: `[` and `]` step back and forward; arrows, Home and End move along the strip when it has focus. Add them to the Shortcuts dialog. Existing map keys keep working and nothing fires while typing in a field.
- The strip scrolls sideways when there are many moments and keeps the current one in view. Previous and Next are disabled at the ends.
- The address carries the moment (`map.html?moment=...`), so other screens can link to it and Back works.
- **New moment** dialog:
  - When: an existing timeline point without a map, or a new point (name, date, track).
  - Map image: upload by button or drag and drop with a preview, or reuse the image of a moment the writer picks.
  - Markers: **Start empty** (always the default) or **Copy markers from** a moment the writer picks. Copies are independent from then on.
  - Saving opens the new moment. If it is empty, say so on the map and offer **Add marker**.
- **Edit moment**: rename, change the date (the strip reorders), replace the image (markers keep their relative positions; say so), or delete the moment after a confirmation that states how many markers go with it. Deleting keeps the entities and the timeline point. The last remaining moment cannot be deleted.
- Uploads accept PNG, JPEG and WebP up to 20 MB, in any proportion, landscape or portrait, without stretching. Wrong type, too large and unreadable files each get a message saying what happened and what to do. Nothing leaves the browser.

### Timeline screen (`time.html`)
- **Add point**: name, date, track and an optional map image. Without a map it saves to the timeline. With one it also creates the moment and offers **Place markers**, which opens that moment on the map ready to add a marker.
- Points that have a map carry a small map mark that does not rely on colour. Their details offer **Open map at this moment**; other points offer **Add a map**.
- The timeline shows one year today. Let the writer step between years that have points, with the era shown, so points from other eras are reachable. A new point opens its own year.

### Sample world
- At least four moments of the Inner islands in two eras, consistent with the Tide calendar and `lore.js`: the current map stays as the moment of The Stilling (1 Rime, 55 AS), with at least one later moment in 55 AS that keeps the same image with changed markers, one much earlier moment After Sounding, and one from an era before it.
- At least one earlier moment has a visibly different map image of the same islands (for example an old hand-drawn chart). Its markers differ in a way that tells a story: places not founded yet, ruined, or gone. Make the image yourself; do not download one. Keep each new image under 500 KB.
- `map.html` without a moment opens The Stilling, so existing links and screenshots keep their meaning.

### Both
- Additions, uploads and edits survive moving between Map and Timeline and reloading in the same browser session. If storage is unavailable or full, keep them on the page and say so plainly.
- Share dates, moments and points between the two screens from one place. Do not duplicate them.
- Task 026 brings the same features to the phone map. Keep the moment, marker and storage logic separate from the web layout so both screens can use it. In this task the phone keeps showing The Stilling.
- Out: the phone screens themselves (task 026), animated playback, comparing two moments side by side, calendar editing, and any change to the database, contracts or ERD.

## Data model note
`docs/architecture/erd.md` gives `maps` one image, and `map_pins` belong to a map with no date. Record in the design README's open questions what this feature needs that the schema lacks, and how it could be added without changing existing keys. Do not change the schema here.

## Acceptance criteria
- [x] Previous, Next, clicking a stop, `[` and `]` all change moment; image, markers, date, era and address update together, and Back returns to the previous moment.
- [x] Adding, moving and removing markers in one moment leaves every other moment unchanged.
- [x] A writer can start on the timeline, add a point, upload a map, choose Place markers, add two markers, reload, and find everything there. The same works starting from New moment on the map.
- [x] Copy markers and Start empty both work, with Start empty as the default. A copied marker can be moved or removed without affecting its source.
- [x] No screen shows a moment's map or markers for any other date, and the strip shows no spans.
- [x] Portrait, landscape and very wide images show undistorted, with markers staying in place through zoom and pan.
- [x] Wrong type, oversized and corrupt files are refused with a helpful message and nothing is saved.
- [x] Editing a date reorders the strip and moves the point on the timeline; replacing an image and deleting a moment behave as described.
- [x] The timeline reaches every year that has points, and new points appear in the right place.
- [x] The strip works with 1, 4 and 15 moments at 1024 and 1440 px, never collides with either dock handle, the marker popover or the bottom bar, and leaves the map most of the height at 1024 x 768.
- [x] Existing map behaviour (zoom, pan, layers, add, move, remove, search for entities) and timeline behaviour still work.
- [x] Everything works by keyboard, with visible focus, sensible names for screen readers, and moment changes announced.
- [x] Screenshots, light + dark: `map-history` (an earlier era), `map-moment-new` (dialog with an uploaded map), `time-point-new`. Refresh map and timeline screenshots that changed.

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md`, plus `contracts/design-tokens/tokens.json` when a token is added or changed (keep `tokens.css` in step by hand: it has no generator). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected; every mouse-only interaction has a keyboard alternative.
- Changed screens get lossy WebP screenshots at 2x (light + dark), replacing the old ones of the same screen; total `docs/design/screenshots/` stays under 10 MB. Artwork-filled map captures may use the web map's lower quality setting.
- Do not touch other screens than the ones named in scope unless a shared file forces it; say so in the hand-off if it does.
- Do not commit. Report the files changed and how you validated.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads in headless Chromium with network blocked: 0 failed requests, 0 console errors, both themes, no horizontal overflow at 1024 px (web) / 360 px (phone).
- WCAG AA text contrast holds for every text/background pair you add or change, in both themes (state the ratios).
