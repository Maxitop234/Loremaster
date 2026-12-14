# 012. Home leads with writing, not an activity log

- Phase: 3 (prototype)
- Status: done
- Related ADRs: 0005; UI/UX review finding 3 (high), part 3 of 4

## Goal
Web home (`home.html`) leads with "Recent edits", an activity log (icon, name, kind chip, "12 min ago"). A writer's home should invite them back into the world.

## Scope (in / out)
- In: `home.html` (+ `style.css`).
- Under the cover and title, in this order:
  1. Continue writing: the last page edited (Iria Vale), with its title, its last paragraph or two in the book face, and a primary action "Continue writing" opening the entity page in edit state (say which file).
  2. Threads to pull: unresolved `[[links]]` across the world (Ninth Bell and one or two invented others), each with the sentence it appears in and a Create action that opens the existing create dialog with the name filled in.
  3. A map thumbnail linking to `map.html`, using the world map art and a short caption.
  4. Pinned entities may stay, below or beside these.
- Drop the "Recent edits" log. If recency is still useful, at most one quiet line ("Also edited today: The Stilling, Glass compass") with links.
- Keep "Create entity" reachable from home.
- README: revision note.
- Out: other screens.

## Acceptance criteria
- [x] Home opens with Continue writing (title, excerpt in Literata, action), then Threads to pull with working Create actions, then a map thumbnail link.
- [x] No activity-log list of icon/kind/time rows on home.
- [x] Missing links in Threads to pull use the broken-link style and are announced as missing.
- [x] No overflow at 1024 px. Screenshots: home (light + dark), replacing the existing home shots.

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
