# 008. Phone reading shows web blocks

- Phase: 3 (prototype)
- Status: todo
- Related ADRs: 0005; UI/UX review finding 2 (high)

## Goal
In phone **read** mode (`read.html`), the two-column section, toggle, stat block, table and gallery collapse behind a `<details>` called "5 preserved web blocks". The lossless placeholder is right for **editing** (`edit.html`), but a reader should see the content rendered, stacked for the narrow screen, in document order. "Preserved web blocks" is developer vocabulary.

## Scope (in / out)
- In: `read.html` (+ `style.css` as needed). Check `edit.html` wording only.
- Remove the `<details>` group from read mode. Render each of the five blocks inline at a plausible place in the Iria Vale article, with invented but consistent sample content:
  - Two columns "In port" / "At sea": stacked, each with its column heading.
  - Toggle: a native `<details>` with a real summary sentence, closed by default.
  - Stat block: a compact definition list / small table that fits 360 px without horizontal scroll.
  - Table: readable at 360 px (horizontal scroll inside its own container is allowed for wide tables, with a visible cue and keyboard focusable scroller).
  - Gallery: images from `art/` in a swipeable/scrollable row or 2-up grid, with alt text.
- Each block gets at most a small quiet marker that it is edited on the web (e.g. a 12-14 px secondary line or icon with an accessible label "Edit on the web") — not a box per block. No "preserved", "fallback" or "read only" wording in read mode.
- In `edit.html`, keep the lossless placeholder but replace the developer wording: e.g. "Two columns. Edit this section on the web; it stays exactly as is." No "preserved web blocks" anywhere.
- README: short revision note; state the rule "read mode renders every block the phone understands visually, stacked; only edit mode uses placeholders".
- Out: converter code, other screens.

## Acceptance criteria
- [ ] `read.html` shows the content of all five blocks inline, in reading order, with no collapsed group.
- [ ] No horizontal page overflow at 360 px; any internal scroller is keyboard reachable and labelled.
- [ ] The strings "preserved web blocks" and "Preserved here" no longer appear in the prototype.
- [ ] `edit.html` still shows placeholders for those blocks, with plain-language wording.
- [ ] Screenshots: phone read, scrolled to show the two-column section and stat block (light + dark), and phone edit placeholder if its wording changed.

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
