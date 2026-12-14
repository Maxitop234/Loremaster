# 006. Dock: arrow handle instead of edge hover

- Phase: 3
- Status: todo
- Related ADRs: 0005; follows task 002

## Goal
Owner's words: "Instead of relying on the user to hold the mouse at the edge, we could have an arrow pop up if the user moves their mouse down to the bottom middle of the screen, press that arrow, and the dock comes up."

## Scope (in / out)
- In: `docs/design/prototype/shell.js`, `style.css`, the README revision note, screenshots.
- Remove "pointer resting at the bottom edge opens the dock".
- Add a small arrow handle centred at the bottom of the web screens. It is hidden by default and appears (one short, quiet rise or fade) when the pointer enters a zone at the bottom middle of the viewport (roughly the middle third of the width, bottom ~64 px). It hides again shortly after the pointer leaves the zone, but not while it has focus or hover.
- Clicking the arrow opens the dock; the arrow then points down (or is hidden) and clicking it again or Esc closes the dock.
- The handle is a real button with an accessible name ("Open navigation dock"), reachable by keyboard and visible whenever focused, hit area at least 44 x 44 px. It must not cover page content controls (e.g. the graph/map zoom bars): move those bars or the zone if they collide.
- The rail button and Alt+J keep working. `prefers-reduced-motion`: appear/disappear without movement.
- Out: dock contents and behaviour once open (unchanged).

## Acceptance criteria
- [ ] Resting the pointer at the bottom edge no longer opens the dock by itself.
- [ ] Moving into the bottom-middle zone shows the arrow; leaving hides it; clicking it opens the dock.
- [ ] Keyboard: Tab reaches the arrow and Enter/Space opens the dock; Alt+J and the rail button still work.
- [ ] No overlap with the graph and map bottom bars at 1024 and 1440 widths.
- [ ] Screenshots: arrow visible (home, light + dark), and graph or map with the arrow showing next to its bottom bar. Replace the old dock screenshots only if they changed; keep `docs/design/screenshots/` under 10 MB (recompress older shots if needed, in a separate commit).

## Validation
- Every prototype page loads with network blocked: 0 failed requests, 0 console errors, both themes.
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
