# Phase 3: rules for prototype tasks

These apply to every task that changes the design prototype, from 028 on. Earlier tasks carry their own copy.

## Where to work
- `docs/design/prototype/`, `docs/design/screenshots/` and the documents in `docs/design/`.
- `contracts/design-tokens/tokens.json` when a colour, size or other token changes. Copy the change to `prototype/tokens.css` by hand.
- Leave screens outside the task alone. If a shared file forces a change, say so in the hand-off.

## How to build
- Static HTML, CSS and plain JavaScript. No build step and no network requests. Pages must open from disk.
- Colours come from `tokens.css` only.
- Everything works in light and dark, by keyboard, and with reduced motion. Focus is always visible.
- Phone touch targets are at least 48 x 48 px. Every gesture has a button that does the same.
- Phone and web maps have the same features.
- Text contrast meets WCAG AA in both themes.

## Screenshots
- Lossy WebP at twice the size, light and dark, replacing the old one of the same screen.
- The folder stays under 10,000,000 bytes.

## Checks before handing off
```bash
python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null
grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html   # must print nothing
git diff --check
```
- Every page loads offline in both themes with no failed requests, no console errors and no sideways scrolling, at 1024 px (web) and 360 px (phone).
- The hand-off lists the files changed, how each criterion was tested and what was not verified. Do not commit.
