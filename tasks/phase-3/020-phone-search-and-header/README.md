# 020. Phone search replaces the Sync tab

- Phase: 3 (prototype)
- Status: todo
- Related ADRs: 0005

## Goal
The phone has no world-wide search, while Sync, which is a status and not a place, takes a tab. The theme toggle takes header space on every phone screen.

## Scope (in / out)
- In: every phone page (shared header and tab bar), a new `search.html`, `interface.js`, `style.css`, the screen index.
- Tabs become Lore, Map, Capture, Search, Worlds.
- Search covers titles, tags, fields and body text from `lore.js`, shows the matching excerpt, and has an empty state that offers to create the name.
- Sync becomes a header chip on phone screens with icon and text (for example "2 pending", "Offline", "Synced") that opens `sync.html`. The page stays.
- Move the theme toggle to the Worlds screen under a small Appearance heading.
- Out: the web shell.

## Acceptance criteria
- [ ] All phone pages share the same five tabs with the correct current tab. Sync is reachable from the header on every phone page except focused editing screens.
- [ ] Search finds an entry by title, tag, field and body text, and opens it.
- [ ] The theme toggle appears only on Worlds, and the choice still carries across pages.
- [ ] The header fits at 360 px with long titles and every target is at least 44 x 44.
- [ ] Screenshots: every phone screen whose header or tabs changed, plus search (light + dark).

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
