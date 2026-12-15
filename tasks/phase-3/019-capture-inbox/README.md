# 019. Quick capture leads somewhere

- Phase: 3 (prototype)
- Status: todo
- Related ADRs: 0005

## Goal
After saving a quick capture the text stays, the button turns into a disabled-looking "Saved on this phone", and there is no next step. "Field note" is never explained or visible anywhere else.

## Scope (in / out)
- In: `capture.html`, `interface.js`, `style.css`, and the smallest addition to `list.html` that makes saved ideas findable.
- After saving: confirm in one line where the idea went, with two actions, "New idea" (clears and focuses the field) and "View ideas".
- Saved ideas are findable from Lore as an "Ideas" group or filter, newest first, each with its first line. Reuse the list patterns and add no new tab.
- Replace the unexplained "field note" wording with "idea" in the interface. If the README or ERD calls the template Field note, say how the two relate.
- Out: turning an idea into an entity (open question only).

## Acceptance criteria
- [ ] After saving, New idea and View ideas both work by touch and keyboard, and the result is announced.
- [ ] The idea just saved is the first one listed under Ideas during the same session.
- [ ] The interface no longer says "field note".
- [ ] Screenshots: capture after saving and the Ideas list (light + dark).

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
