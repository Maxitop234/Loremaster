# 002. Web shell: icon rail and bottom navigation dock

- Phase: 3
- Status: done
- Related ADRs: 0005

## Goal
The owner finds the web workspace looks "too much like an enterprise/business management screen". Replace the wide text sidebar with a lighter, more playful shell that feels like a creative tool, not an admin panel.

Owner's words: "I am thinking we could have a pop up menu appear on the bottom. With the logos appearing and the name of the function and the user can use the mousewheel to cycle through them or arrows. We can keep the left menu but logo only."

## Scope (in / out)
- In: every web screen (home, entity, palette, graph, map, timeline, empty, no-results).
- Left rail: icons only (world switcher avatar, search, world home, entities, relationships, map, timeline; pinned entities as small portraits; account + theme at the bottom). Each icon has a tooltip on hover/focus and an accessible name. Active view clearly marked.
- Bottom dock: a pop-up that rises from the bottom edge, showing each function as a large icon with its name. The focused item sits in the centre and is emphasised; the mouse wheel or Left/Right arrows cycle through items (wrapping), Enter or click opens it, Escape closes. Opens from a rail button, a keyboard shortcut (choose one that doesn't clash with Ctrl+K and document it) and when the pointer rests at the bottom edge. Motion: one clear rise/settle; with reduced motion it just appears.
- Functions in the dock: World home, Entities, Relationships, Map, Timeline, Create entity, Search. Browse-by-kind stays reachable (owner said it is fine), e.g. as a filter inside the Entities browser (task 003) or a rail flyout.
- Reclaim the width the old sidebar used for the content; revisit the web layout so it no longer reads as a dashboard.
- Out: phone screens (keep their bottom nav as is), entity browser contents (task 003).

## Acceptance criteria
- [x] All web screens use the icon rail; no text sidebar remains.
- [x] Bottom dock opens three ways, cycles with wheel and arrows, opens with Enter/click, closes with Escape, traps and returns focus correctly.
- [x] Screenshots: home with dock closed and open (light + dark), plus one other screen with the new rail.
- [x] README revision note says what changed and the dock shortcut.

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md` (short revision note). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only, new tokens added to `contracts/design-tokens/tokens.json` too.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected; every mouse-only interaction (drag, wheel) has a keyboard or button alternative.
- New or changed screens get lossy WebP screenshots at 2x (light + dark); total `docs/design/screenshots/` stays under 10 MB.
- One task per commit (or several smaller commits), never mixed with another task, so each can be reverted alone.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads with network blocked: 0 failed requests, 0 console errors, both themes, no overflow at 1024 px (web) / 360 px (phone).
