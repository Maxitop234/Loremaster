# 010. Entities as shelves, not a CRM list

- Phase: 3 (prototype)
- Status: done
- Related ADRs: 0005; UI/UX review finding 3 (high), part 1 of 4

## Goal
The web Entities page (`entities.html`, `browser.js`) reads like a CRM list: full-width search bar, three outlined filter dropdowns, an "18 entities" count, a sort menu and a uniform 4-up card grid; entries without art get flat pastel tiles with one icon. Make it feel like browsing a world.

## Scope (in / out)
- In: `entities.html`, `browser.js`, `style.css` (web Entities only; phone `list.html` only if a shared change forces it).
- Default view: shelves grouped by kind (Characters, Locations, Factions, Events, Items, then the rest), each with a heading in the book face (Literata) and a horizontal row or compact wrap of cards. Pinned entries remain first (own shelf or top of each shelf; say which).
- Fold the filters into the search: one field where typing a kind, tag or allegiance offers it as a suggestion that becomes a removable token (e.g. a suggestion row "Show only Factions"). Removable tokens with × stay. Drop the three dropdowns and the "18 entities" count as default chrome; a result count may appear only while a search or filter is active.
- Sort: at most a quiet text control, or drop it if shelves make it moot (explain).
- Art-less entries: a textured, world-tinted placeholder (CSS only, from existing tint tokens, plus the kind icon) or the first line of the entry as an excerpt in the book face. Not flat single-colour tiles.
- Keep what works today: arrow-key movement between cards (now across shelves), Enter to preview then open, Escape back to the card, Ctrl/Cmd+K palette.
- README: revision note.
- Out: other screens. Use task 009 kind tokens if already landed.

## Acceptance criteria
- [x] No filter dropdowns or permanent count on first load; entries grouped into kind shelves with serif headings.
- [x] Search and kind/tag/allegiance filtering still work, filters show as removable tokens, and the no-results state still offers recovery.
- [x] Keyboard: arrows move across cards and shelves predictably; Enter/Escape behaviour unchanged.
- [x] Art-less entries no longer render as flat single-colour tiles.
- [x] No overflow at 1024 px. Screenshots: entities default and filtered (light + dark).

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
