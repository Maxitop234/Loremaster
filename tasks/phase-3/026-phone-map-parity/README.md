# 026. The phone map does everything the web map does

- Phase: 3 (prototype of the Phase 5 module)
- Status: done
- Related ADRs: 0004, 0005; follows tasks 007, 016, 018, 020 and 025

## Goal
Owner's words: "The phone map should have the same features as the web app, or else it loses its meaning."

The phone map was view-only by design. That decision is reversed: a writer can do on the phone everything they can do on the web map, including moving through time.

## Scope (in / out)
- In: `atlas.html` and its code, shared map and moment code from task 025, phone styles, `docs/design/README.md` (including every line that says the phone map is view-only), screenshots.
- Every web map feature works by touch:
  - **Time:** step back and forward through moments, jump to one, see era, date and name.
  - **Moments:** create (existing timeline point or new one, upload or reuse an image, start empty or copy markers), edit, replace the image, delete.
  - **Markers:** add (create new or link existing, name, kind, layer), open, move, remove.
  - **View:** pinch and button zoom, pan, reset, show and hide layers.
- Same rules, wording, sample data and results as the web. Reuse the shared logic; do not write a second copy.
- Design it for a thumb, not as a shrunken web page. The map stays the main thing on screen: time control within thumb reach, secondary actions in sheets, one primary action visible. Forms use full-height sheets that keep their buttons above the on-screen keyboard.
- Adding a marker: choose Add marker, tap the spot or move the map under a fixed centre target, adjust, then fill in the form. The draft stays visible. Moving a marker needs a deliberate action, so panning never moves one by accident.
- **Choose image** opens the phone's own picker. Same file rules and messages as the web.
- The phone works offline. Changes and uploads save on the phone first and count as pending in the existing sync status, using its existing wording.
- Buildable in Flutter: no hover, no web-only tricks.
- Out: a phone timeline screen (none exists yet; record it as an open question), animated playback, database or contract changes.

## Acceptance criteria
- [x] A side-by-side list of web map features shows each one working on the phone. Any that cannot is named, with the reason.
- [x] A writer can create a moment on the phone with an uploaded map, add two markers, move one, step to another moment and back, reload, and find everything there.
- [x] A moment or marker made on the phone appears on the web map in the same browser session, and the other way round.
- [x] Panning and pinching never add, move or open a marker by accident.
- [x] Works at 360 x 800 and 390 x 844 with no horizontal overflow. Labels, controls, sheets and the bottom navigation do not overlap.
- [x] Every touch target is at least 48 x 48 px. Every gesture has a button alternative. Works with a screen reader and a keyboard.
- [x] Portrait, landscape and very wide map images are all usable.
- [x] Offline: adding a marker and a moment works and shows as pending.
- [x] The web map behaves exactly as accepted in task 025.
- [x] Screenshots, light + dark: phone map, an earlier era, New moment, Add marker. Refresh those that changed.

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md`, plus `contracts/design-tokens/tokens.json` when a token is added or changed (keep `tokens.css` in step by hand: it has no generator). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected.
- Changed screens get lossy WebP screenshots at 2x (light + dark), replacing the old ones of the same screen; total `docs/design/screenshots/` stays under 10 MB. Artwork-filled map captures may use the web map's lower quality setting.
- Do not touch other screens than the ones named in scope unless a shared file forces it; say so in the hand-off if it does.
- Do not commit. Report the files changed and how you validated.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads in headless Chromium with network blocked: 0 failed requests, 0 console errors, both themes, no horizontal overflow at 1024 px (web) / 360 px (phone).
- WCAG AA text contrast holds for every text/background pair you add or change, in both themes (state the ratios).
