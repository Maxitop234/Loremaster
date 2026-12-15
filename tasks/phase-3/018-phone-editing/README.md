# 018. Phone editing keeps links and formatting

- Phase: 3 (prototype)
- Status: todo
- Related ADRs: 0005

## Goal
On the phone edit screen, Home port and Allegiance become plain text inputs, so the link is lost and nothing shows they must match an entry. The edit bar has no bold, italic or undo. There is no discard and no unsaved state. The mention sheet offers no way to create a name that does not exist yet.

## Scope (in / out)
- In: `edit.html`, `edit.js`, `style.css`.
- Linked fields show the linked entry as a chip. Tapping it opens the existing entity picker sheet, with a way to clear the link.
- Edit bar: add bold, italic, undo and redo. Keep every target at least 44 x 44 at 360 px wide; scroll the bar or group block types behind one button rather than shrinking targets. Show the active state of bold and italic with `aria-pressed`.
- Show "Unsaved changes" once something changes, and nothing before that. Leaving with unsaved changes asks: Save, Discard, Keep editing.
- The mention sheet ends with a Create row for a typed name that matches nothing exactly. Choosing it inserts the mention in the missing-link style.
- README: bold and italic are standard TipTap marks. Check `contracts/tiptap/schema.md` already lists them; if not, raise an open question, do not edit the contract.
- Out: real persistence, the Flutter editor.

## Acceptance criteria
- [ ] Home port and Allegiance stay visibly linked in edit mode and are changed through the picker.
- [ ] Bold, italic, undo and redo work on the sample text by touch and keyboard.
- [ ] Unsaved state appears only after a change; the leave prompt offers all three choices and each does what it says.
- [ ] Typing an unknown name in the mention sheet offers Create and inserts a missing-link mention.
- [ ] Screenshots: edit, `edit-mention` with the Create row, and the leave prompt (light + dark).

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
