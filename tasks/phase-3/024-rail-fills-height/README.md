# 024. Larger rail icons that fill the freed space

- Phase: 3 (prototype)
- Status: done
- Related ADRs: 0005; follows tasks 002 and 023

## Goal
Owner's words: "I would like the icons on the sidebar though to expand or be bigger to cover the empty space left behind by the fav icons."

Since the pinned portraits left the rail (task 023), a large gap sits between Timeline and the bottom controls. The main icons should grow and spread so the rail looks full and deliberate.

## Scope (in / out)
- In: rail styles in `style.css`, `shell.js` only if the markup needs it, the rail measurements in `docs/design/README.md`, screenshots. All web screens that use the rail.
- Main group: Search, World home, Entities, Relationships, Map and Timeline. Their icons and tiles get clearly larger, all the same size, and share the free height evenly between the world switcher and the bottom controls. No gap is noticeably larger than the others.
- Icons grow with the window height up to a sensible maximum. On very tall windows the extra height becomes even spacing, not stretched tiles or oversized icons. Hover and active tiles stay close to square.
- Line weight stays visually consistent with the smaller icons when scaled.
- Logo, world switcher and bottom controls (dock, theme, account) may grow slightly for balance but stay secondary to the main group.
- The rail stays icon-only and 72 px wide. If larger tiles need more width, go to 80 px at most and check every web layout.
- Tooltips, the active marker, focus rings and the empty-world rail keep working.
- Out: the docks, text labels in the rail, phone screens.

## Acceptance criteria
- [x] At 1024 x 768, 1440 x 900 and 1920 x 1080 the main icons fill the space between the world switcher and the bottom controls, with even spacing (report icon size, tile size and gaps).
- [x] The main icons are visibly larger than before at all three sizes.
- [x] The rail never scrolls at 1024 x 768 or taller. On shorter windows it shrinks first, and tiles stay at least 40 px.
- [x] Tooltips line up with their icons and are not clipped; the active marker and focus ring fit the new tiles.
- [x] Empty world uses the same rail layout.
- [x] No page layout, dock handle clearance or breadcrumb regresses (rerun the checks from task 023).
- [x] Every screenshot that shows the rail is refreshed.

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
