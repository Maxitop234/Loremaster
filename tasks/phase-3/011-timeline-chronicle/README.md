# 011. Timeline as a chronicle, not a Gantt chart

- Phase: 3 (prototype of the Phase 5 module)
- Status: done
- Related ADRs: 0004, 0005; UI/UX review finding 3 (high), part 2 of 4

## Goal
`time.html` is a spreadsheet/Gantt grid with a "Tracks" header row and month columns. Single-day events ("1 Rime") span a whole month (`grid-column: x / span 2`), implying a duration they do not have.

## Scope (in / out)
- In: `time.html` (+ `style.css` and its script).
- Each track (Inner islands, Pilots) becomes a horizontal river: a thin line with dated points placed at their actual date on a shared scale. A single-day event is a point (dot plus date and title), never a bar.
- Only events with a real start and end are drawn as spans. Add one invented ranged event so the difference shows (e.g. "Salt Gate closed", 1 Swell to 14 Ebb), consistent with `lore.js` if events live there.
- Month names become a quiet scale (ticks along the top or bottom), not a header row of cells. Drop the "Tracks" header cell; track names sit at the start of each river in the book face.
- Tracks must not borrow semantic inks: today `.lane+.lane button` uses `--lilac`/`--sync`. Use neutral or accent-tinted track lines, or the kind colours of the events.
- Labels must not collide: stagger above/below the line if needed at 1024 px.
- Keep selection: points and spans are buttons with `aria-pressed`, the detail panel below still switches, Left/Right move between events in date order within a track and Up/Down switch tracks.
- README: revision note; state that points vs spans follow whether the event has an end date (`timeline_events` in `docs/architecture/erd.md`; open question if the ERD lacks an end date, no schema change).
- Out: custom calendar editing, zooming.

## Acceptance criteria
- [x] No grid header row or month cells; tracks render as lines with points, and only real ranges as spans.
- [x] Every point sits at its date on a shared scale across tracks (same date, same x).
- [x] Mouse and keyboard selection update the detail panel; focus is visible on points.
- [x] No label overlap or overflow at 1024 and 1440 px. Screenshots: timeline (light + dark).

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md` (short revision note), plus `contracts/design-tokens/tokens.json` when a token is added or changed (keep `tokens.css` in step by hand: it has no generator). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected; every mouse-only interaction has a keyboard alternative; phone tap targets stay at least 44 x 44.
- Changed screens get lossy WebP screenshots at 2x (light + dark), replacing the old ones of the same screen; total `docs/design/screenshots/` stays under 10 MB.
- Do not touch other screens than the ones named in scope unless a shared file (`style.css`, `lore.js`, `interface.js`) forces it; say so in the hand-off if it does.
- Do not commit. Report the files changed and how you validated.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads in headless Chromium with network blocked: 0 failed requests, 0 console errors, both themes, no horizontal overflow at 1024 px (web) / 360 px (phone).
- WCAG AA text contrast holds for every text/background pair you add or change, in both themes (state the ratios).
