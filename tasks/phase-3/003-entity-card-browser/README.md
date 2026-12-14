# 003. Entity browser as a card lookup

- Phase: 3
- Status: todo
- Related ADRs: 0004, 0005

## Goal
Owner's words: "Clicking entities automatically opens a search menu. I want it to open something similar to a card lookup. Where the different entities are all together and can be filtered/searched by."

## Scope (in / out)
- In: a new web screen `entities.html` (and the Entities link in the rail/dock points to it instead of the search palette). Ctrl+K search stays as it is.
- Shows every entity of the world together as cards (portrait or kind icon, name, kind, a line of summary, tags). Think collectible card lookup / deck builder, not a data table.
- Filter by kind (this replaces "Browse by kind"), by tag and by template field where it makes sense (e.g. Faction allegiance); free-text search that narrows the cards as you type; sort (recently edited, name). Active filters visible and removable; a result count.
- Clicking a card opens a quick preview (larger card with fields and a few lines of the body, "Open page" and "Edit" actions) without leaving the browser; a second click or Enter opens the entity page.
- Add enough sample entities to the shared sample data (`lore.js`) for the grid to feel real (about 15-20 across all kinds, consistent with The Glass Sea).
- Empty filter result shows what to change.
- Phone: update `list.html` to the same card idea in a phone layout (filter chips + search + cards) if it fits; otherwise note why not.
- Out: the shell (task 002).

## Acceptance criteria
- [ ] `entities.html` exists, linked from the rail, the dock and `index.html`.
- [ ] Kind, tag and text filters combine and update live; sort works; preview opens and closes with mouse and keyboard.
- [ ] Screenshots: browser default, filtered, preview open, no results (light + dark); phone list if changed.

## Shared rules (all prototype revision tasks)
- Work only in `docs/design/prototype/`, `docs/design/screenshots/` and `docs/design/README.md` (short revision note). Static HTML/CSS/vanilla JS, no build step, no network requests, colours from `tokens.css` only, new tokens added to `contracts/design-tokens/tokens.json` too.
- Light and dark themes; visible keyboard focus; `prefers-reduced-motion` respected; every mouse-only interaction (drag, wheel) has a keyboard or button alternative.
- New or changed screens get lossy WebP screenshots at 2x (light + dark); total `docs/design/screenshots/` stays under 10 MB.
- One task per commit (or several smaller commits), never mixed with another task, so each can be reverted alone.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing.
- Every prototype page loads with network blocked: 0 failed requests, 0 console errors, both themes, no overflow at 1024 px (web) / 360 px (phone).
