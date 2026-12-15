# 014. Dock handle never covers page content

- Phase: 3 (prototype)
- Status: done
- Related ADRs: 0005

## Goal
The dock arrow handle sits on top of the last visible list row. Hovering the bottom centre also highlights the row under it, so a click there is ambiguous.

## Scope (in / out)
- In: `shell.js`, `style.css`; all web screens that show the handle.
- Reserve a bottom gutter so that, scrolled to the end, no link or control lies under the handle. While the handle is visible over scrolled content, its whole hit area takes the pointer and the content beneath shows no hover state.
- The handle has an opaque raised surface so it reads as a separate control.
- Out: what the dock contains, the rail, Alt+J.

## Acceptance criteria
- [x] At the bottom of home, entities and entity, no interactive element intersects the handle's hit area at 1024 and 1440 px.
- [x] Hovering or clicking the handle never highlights or activates content beneath it, at any scroll position.
- [x] The graph and map bottom bars still do not collide with the handle.
- [x] Screenshots: `home-handle` (light + dark).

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
