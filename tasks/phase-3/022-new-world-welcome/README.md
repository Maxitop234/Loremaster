# 022. A new world feels like a world

- Phase: 3 (prototype)
- Status: todo
- Related ADRs: 0005

## Goal
The new-world empty state has no cover, no setup and no starter kinds, at the moment the writer most wants the world to feel real.

## Scope (in / out)
- In: `empty.html`, `style.css`, `interface.js` if needed.
- Show a world-tinted cover placeholder with an "Add a cover" action, the world name in the book face, and an optional one-line premise field.
- Offer starters in writers' words (for example "Someone", "Somewhere", "A power", "Something that happened"), each opening the create dialog with that kind already chosen, because here the writer picked it.
- Keep a quiet way to skip and start with a blank page.
- Keep the copy short and specific. No progress checklist or onboarding steps.
- Out: uploading files for real.

## Acceptance criteria
- [ ] The page has a cover area, editable premise and at least four starters that open the create dialog with the right kind.
- [ ] Everything is optional: the writer can start a blank page in one action.
- [ ] No overflow at 1024 px. Screenshots: empty (light + dark).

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
