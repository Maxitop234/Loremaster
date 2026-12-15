# 017. One create dialog pattern

- Phase: 3 (prototype)
- Status: done
- Related ADRs: 0005

## Goal
Creating from the missing link Ninth Bell opens Create entity with Kind preset to Character. The dialog has no Cancel button, only ×, while the map form has Cancel.

## Scope (in / out)
- In: the `#create` dialog on every page that has it, `interface.js`, `style.css`.
- Kind starts unset ("Choose a kind") and is required. Never guess a kind silently.
- When opened from a missing link, the dialog names its origin in one line (for example "Linked from Iria Vale") and fills in the name.
- One dialog pattern for forms: × at the top, then a primary action and a Cancel button. Apply it to Create entity and keep the map form consistent with it.
- Esc, × and Cancel all close without creating and return focus to the opener.
- Out: template-specific fields.

## Acceptance criteria
- [x] Opening from a missing link fills the name, leaves Kind unset and shows where the link came from.
- [x] Submitting without a kind shows a clear inline message and creates nothing.
- [x] Cancel exists on every create form on web and phone, and focus returns to the opener.
- [x] Screenshots: the create dialog from a missing link (light + dark).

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
