# 009. Kind colours separate from semantic inks

- Phase: 3 (prototype)
- Status: todo
- Related ADRs: 0005; UI/UX review finding 4 (high)

## Goal
`docs/design/README.md` reserves Berry for missing links and danger, Plum/lilac for sync, ochre for offline/pending. But the kind classes reuse them: `.pink` (Faction) is `--danger`/`--blush`, `.purple` (Character) is `--sync`/`--lilac`, `.gold` (Event) is `--offline`/`--warning`, `.teal` (Item) is `--accent`/`--tint`. So `[[Red Fleet]]` (a faction) looks like a missing link and character chips look like sync state.

## Scope (in / out)
- In: `contracts/design-tokens/tokens.json`, `tokens.css`, `style.css`, `lore.js` (the `kinds` map) and any HTML/JS that hard-codes a kind class; the README colour section.
- Add a dedicated kind palette as new tokens, light and dark: one foreground ink and one quiet fill per core kind (Character, Location, Faction, Item, Species, System, Event) and a neutral pair for Custom. Name them by kind (e.g. `kindCharacter`, `kindCharacterFill`), not by hue, so they can be retuned.
- Each kind ink must be clearly distinct from `danger`/`broken`, `sync`, `offline`, `success` and `accent`/`mention`: roughly 30 degrees or more of OKLCH hue from each, in both themes, and distinct from the other kinds where they sit side by side. Muted, sea-glass-friendly tones over saturated ones; it is fine to keep kinds quiet and put most of the colour in the icon and thumbnail fill.
- Replace the hue classes used for kinds (`.purple/.pink/.blue/.gold/.teal`) with kind classes (e.g. `.k-character`). Keep any hue class still used for a non-kind purpose, mapped to its semantic token, and list where.
- Mentions stay Tide; missing links stay Berry. A faction mention and a missing mention must no longer share a hue.
- README: update the colour paragraph and kind notes with the new tokens and the rule "kind colours never reuse a semantic ink".
- Out: layout changes.

## Acceptance criteria
- [ ] New kind tokens exist in `tokens.json` and `tokens.css` (light + dark), and nothing in the prototype uses a semantic token (`danger`, `broken`, `sync`, `lilac`, `offline`, `warning`, `blush`) to mean a kind.
- [ ] Hand-off includes a table of each kind ink vs each semantic ink: OKLCH hue difference, and contrast of the ink on surface, its fill and raised, in both themes (AA for text).
- [ ] The Red Fleet chip vs the Ninth Bell missing link, and a Character chip vs the sync notice, are clearly different on entity, home, entities and phone sync screens.
- [ ] Screenshots: home, entities and phone sync (light + dark), plus palette.html if it shows kinds.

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
