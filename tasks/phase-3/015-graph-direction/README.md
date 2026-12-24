# 015. Graph edges show direction

- Phase: 3 (prototype)
- Status: done
- Related ADRs: 0004, 0005

## Goal
The glyphs inside relationship labels point along the screen axes, not along the edge. "taught ▲" on a diagonal edge does not say who taught whom. All edges are the same grey.

## Scope (in / out)
- In: `graph.html`, `graph.js`, `graph.css`.
- Replace label glyphs with arrowheads on the edge ends: one at the target for one-way links, one at each end for two-way links. Arrowheads stop at the node boundary, follow the edge angle and stay legible at every zoom.
- The draft edge shown while connecting uses the same arrowhead, and reversing the direction moves it.
- Tint edges by relationship family (family or mentor, alliance, rivalry, other) with a small legend. Never rely on colour alone: labels stay, and rivalry may also use a dash. Use dedicated tokens, not the semantic inks or the kind inks.
- The accessible name of each connection states source, label and target in order.
- Out: the schema. If relationship families have no home in `docs/architecture/erd.md`, add a README open question.

## Acceptance criteria
- [x] No ▲▼◀▶ glyphs remain. Every edge shows direction by arrowhead, also after dragging, zooming and reversing.
- [x] Two-way links are distinguishable from one-way links.
- [x] Edge tints have at least 3:1 contrast against the canvas in both themes, and a legend explains them.
- [x] Existing connect, edit, delete, tray and keyboard behaviour still works.
- [x] Screenshots: graph and `graph-connect` (light + dark).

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
