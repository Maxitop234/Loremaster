# 013. More book type, fewer boxes

- Phase: 3 (prototype)
- Status: todo
- Related ADRs: 0005; UI/UX review finding 3 (high), part 4 of 4

## Goal
Across the prototype: outlined buttons, bordered tag chips and DM Sans chrome everywhere; Literata only for titles and body text. Shift the tone from tool to book through type and fewer boxes. Runs after 010-012.

## Scope (in / out)
- In: `style.css` mainly; small HTML edits where a class is needed. All screens, web and phone.
- Section headings (content h2/h3, shelf headings, panel headings like "Referenced By" and "Pinned entities"), entity card titles and dialog titles use Literata. Controls, labels, inputs, nav and metadata stay DM Sans.
- Secondary/quiet buttons lose their outline: text buttons with icon, with visible hover and focus. Primary buttons stay filled. Destructive buttons keep a clear treatment.
- Tag chips: no border; a quiet fill or a leading glyph instead.
- Remove decorative container borders where spacing already separates content. Keep borders that carry meaning (inputs, focus, table rules).
- Keep every focus ring and every 44 px phone target.
- README: update the typography paragraph ("Literata for headings, card titles and prose; DM Sans for controls and metadata") and the button/chip guidance.
- Out: colour palette (009) and the layouts from 010-012.

## Acceptance criteria
- [ ] Section and card headings render in Literata on all screens; controls remain DM Sans.
- [ ] No outlined secondary buttons and no bordered tag chips remain.
- [ ] Inputs and focusable controls keep a boundary or focus state meeting WCAG 1.4.11 (3:1) in both themes.
- [ ] Screenshots: entity, entities and phone read (light + dark), plus any screen whose look changed noticeably (under 10 MB total).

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
