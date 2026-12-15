# 016. Map pins say what they are

- Phase: 3 (prototype)
- Status: todo
- Related ADRs: 0004, 0005

## Goal
Every map pin is the same dark marker whatever it links to. The Add marker dialog can cover an existing pin, the new pin has no label while the form is open, and native selects clash with the custom controls. On the phone map the pins have no labels, so each must be tapped blind.

## Scope (in / out)
- In: `map.html`, `map.js`, `map.css`, `atlas.html` and its part of `interface.js`, shared CSS as needed.
- Pins carry the icon of the linked entity's kind, and a Location differs from an Event at a glance by icon or shape as well as colour. Keep the light and dark edges that make pins legible over artwork.
- While adding a marker, the draft pin shows its name live ("New marker" until one is typed) and the dialog avoids covering the draft pin and, where space allows, other pins.
- Style the selects in the marker form like the other form controls (native behaviour may stay underneath).
- Phone map: show pin labels. Resolve collisions by hiding lower-priority labels until zoomed in; the selected pin is always labelled.
- Out: layers as a feature, phone editing.

## Acceptance criteria
- [ ] Location and Event pins are distinguishable without colour on web and phone.
- [ ] The draft pin is labelled while the form is open, and the form does not cover it.
- [ ] Phone labels are visible at the default zoom without overlapping each other, the controls or the sheet at 360 and 390 px.
- [ ] Existing add, move, remove, zoom and keyboard behaviour still works.
- [ ] Screenshots: map, `map-marker`, atlas (light + dark).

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
