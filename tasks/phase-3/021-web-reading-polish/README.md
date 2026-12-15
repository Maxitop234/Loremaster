# 021. Web reading polish

- Phase: 3 (prototype)
- Status: done
- Related ADRs: 0005

## Goal
Small inconsistencies on the web entity page and palette: a "Saved" indicator while only reading, a breadcrumb to a Characters page that does not exist, letter avatars in the palette where everywhere else uses kind icons, and a Referenced By column that squeezes excerpts at 1024 px.

## Scope (in / out)
- In: `entity.html`, `entity.js`, `palette.html`, `no-results.html`, the finder code, `style.css`.
- Show "Saved" only in edit mode.
- The breadcrumb reads The Glass Sea > Entities > Characters > name. Entities opens the page and Characters opens it filtered by kind (`entities.html?kind=Character`).
- Palette results without art use the kind icon and fill.
- Below about 1200 px, Referenced By collapses to a toggle with its count in the page header; opening it shows the panel without squeezing the manuscript. Above that, nothing changes.
- Out: mention styling.

## Acceptance criteria
- [x] No saved indicator in read mode; it appears in edit mode.
- [x] Both breadcrumb links land on the right view.
- [x] No letter avatars for entries in the palette.
- [x] At 1024 px, sources open and close by mouse and keyboard, excerpts get at least 260 px, and the manuscript keeps its reading width.
- [x] Screenshots: entity and palette (light + dark), plus entity at 1024 px with sources open (light).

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
