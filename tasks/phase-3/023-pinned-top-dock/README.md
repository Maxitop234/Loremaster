# 023. Pinned entities move from the rail to a top dock

- Phase: 3 (prototype)
- Status: done
- Related ADRs: 0005; follows tasks 002, 006 and 014

## Goal
Owner's words: "Remove the pinned favorites from the sidebar, put them in a similar lower floating menu, but this up top."

The rail keeps navigation only. Pinned entities get their own floating dock that drops from the top edge and works like the bottom navigation dock.

## Scope (in / out)
- In: `shell.js`, `style.css`, the `docs/design/README.md` revision note and its other mentions of pinned portraits in the rail, screenshots. All web screens that use the rail.
- Remove the "Pinned entities" group from the rail, including its divider and any CSS only it used.
- Top dock: a modal dialog named "Pinned entities", centred near the top edge, with the same surface, width rules, backdrop, selection and help row as the bottom dock. It enters downwards from the top (the mirror of the bottom dock's rise); with reduced motion it just appears.
- Contents: the same pinned entities, in the same order, as "Pinned entities" on world home. Each item shows its portrait, name and kind. Choosing one does what its rail portrait did: Iria Vale opens her page, the others open their preview. For a pinned entity that had no rail portrait, do what its card on world home does.
- Pins keep their world-home order on screen and the highlight moves between them, starting on the first. Four items have no middle, so the bottom dock's centred rotation would sit off-centre and shuffle the order.
- Top arrow handle: the mirror of the bottom handle. A down arrow centred at the top, hidden until the pointer enters the top middle zone (middle third of the width, top 64 px), visible while hovered or focused, and always visible where the bottom handle is (touch). Clicking it opens the dock; clicking the same spot again closes it.
- Keyboard: Alt+P opens the dock from any web screen. Arrows, wheel, Tab, Enter and Escape behave as in the bottom dock, and focus returns to where it was on close. The help row matches the bottom dock's.
- Only one dock can be open at a time.
- An empty world has no pins, so it gets no top handle, no dock, and Alt+P does nothing.
- Share the dock and handle behaviour between both docks instead of copying it. The bottom dock must behave exactly as before.
- Out: a rail button for pins, pinning and unpinning, the "Pinned entities" section on world home, bottom dock contents, phone screens.

## Acceptance criteria
- [x] No pinned entity appears in the rail on any web screen; the rail still fits without scrolling at 1024 x 768 and 1440 x 900.
- [x] The top dock opens from the arrow and with Alt+P, cycles with wheel and arrows (wrapping), opens the chosen entity with Enter or click, closes with Escape, a click outside or a second click on the arrow, and returns focus correctly.
- [x] Every item leads where the Scope says, on every web screen, including those that did not load that preview before.
- [x] At 1024 and 1440 px, on every web screen scrolled to the top, no link or control lies under the top handle's hit area. Check breadcrumbs and page actions on the entity page and the graph, map and timeline toolbars. Move the handle's zone or the page content if they collide, and say which.
- [x] While the handle is visible, hovering or clicking it never highlights or activates what is beneath it.
- [x] The bottom dock still opens three ways and behaves as before.
- [x] Empty world: no top handle, no dock, Alt+P does nothing, no console error.
- [x] Screenshots: `home-pins` (dock open) and `home-pins-handle` (arrow visible), light + dark. Refresh every existing screenshot that shows the rail portraits.

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md`, plus `contracts/design-tokens/tokens.json` when a token is added or changed (keep `tokens.css` in step by hand: it has no generator). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected; every mouse-only interaction has a keyboard alternative.
- Changed screens get lossy WebP screenshots at 2x (light + dark), replacing the old ones of the same screen; total `docs/design/screenshots/` stays under 10 MB.
- Do not touch other screens than the ones named in scope unless a shared file forces it; say so in the hand-off if it does.
- Do not commit. Report the files changed and how you validated.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads in headless Chromium with network blocked: 0 failed requests, 0 console errors, both themes, no horizontal overflow at 1024 px (web) / 360 px (phone).
- WCAG AA text contrast holds for every text/background pair you add or change, in both themes (state the ratios).
