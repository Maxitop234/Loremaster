# 007. Sync conflict keeps both versions

- Phase: 3 (prototype)
- Status: in progress
- Related ADRs: 0004, 0005; UI/UX review finding 1 (high)

## Goal
The phone sync screen (`sync.html`) reports a conflict on Vesper Quay as "The web edit reached the server last and replaced the phone edit. No action needed." For prose this is silent data loss. The MVP sync stays last-write-wins on the server, but the UI must keep the losing version and let the writer recover it.

## Scope (in / out)
- In: `sync.html` and whatever shared JS/CSS it needs.
- Rewrite the conflict notice: say that the web version is now current and the phone version was **kept as a copy** (e.g. "Your phone version of Vesper Quay was kept as a copy."). Never say "No action needed" about writing. Use the offline/warning ink, not danger.
- Offer two actions: **Compare** and **Restore phone version** (plus the existing open link if it still fits).
- Compare opens a phone-sized sheet/dialog that shows both versions of the changed paragraph(s) one above the other, labelled with source and time (e.g. "Web, today 9:12" / "This phone, today 8:57"), with the differing words highlighted in a way that does not rely on colour alone (e.g. underline or strikethrough plus colour). From the sheet: Restore phone version, Keep web version, Close.
- Restore shows a toast ("Phone version restored. It will sync next.") and adds Vesper Quay to the pending changes list (count goes from 2 to 3). Keep web version dismisses the notice and says the copy stays available on the entry (one line of copy is enough; no history screen).
- Write invented but plausible sample text for both versions of one Vesper Quay paragraph.
- README: one short revision note, and in the sync section state the rule "a conflict never discards writing; the losing version is kept as a copy the writer can compare and restore". If the ERD/sync design has no place to store the copy, add that as an open question in the README, no schema change.
- Out: real merging, server changes, other screens.

## Acceptance criteria
- [ ] The words "No action needed" no longer appear anywhere in the prototype.
- [ ] Conflict notice names what was kept, and offers Compare and Restore; both work by touch and keyboard.
- [ ] Compare shows both versions with labelled source and time, differences marked without relying on colour alone; focus is trapped in the sheet and returns to the Compare button on close.
- [ ] Restore updates the pending list and count and announces it via the existing `role="status"` toast.
- [ ] Screenshots: sync with conflict notice, and compare sheet open (light + dark).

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
