# 001. Design language and interface prototypes (web + mobile)

- Phase: 3 (also feeds Phase 4 and Phase 5)
- Status: done
- Related ADRs: 0001, 0003, 0004; new ADR 0005 (design language) is part of this task

## Goal
Give Loremaster a distinctive, coherent visual identity and interface for both the web workspace (Laravel + Inertia + React 19 + Tailwind) and the Flutter phone app, before either UI is built. The result must feel made for *this* product, not like a template, and must be directly buildable by the Phase 3 and Phase 4 tasks.

The owner's brief, in their words: "design a banger interface for this system both for phone and web."

## Who it is for and what it must do
- Users: novelists, game masters running campaigns, and hobby worldbuilders. They range from someone keeping quick notes on three characters to someone running a 2,000-page wiki with maps and timelines.
- Primary job: **write and find lore fast**. Reading and editing an entity page, jumping between linked entities, and searching are the core loop. Graph, map and timeline are the "wow" views but secondary.
- Web is the deep workspace (long writing sessions, big screens, keyboard-first, `Cmd/Ctrl+K`). Phone is for browsing at the table, capturing ideas on the go, light editing, and working offline.
- Content is user-made and genre-agnostic: high fantasy, sci-fi, modern urban fantasy, horror campaigns. The chrome must not force one genre's look on everyone; worlds have their own theme/cover (see `worlds` in `docs/architecture/erd.md`), so design how a world's accent/cover tints the UI without breaking contrast.

## Process (do these in order; record each in `docs/design/README.md`)
1. **Read first:** the project prompt in `AGENTS.md`, ADRs 0001-0004, `docs/architecture/erd.md` (real field names: entity kinds, templates, fields, mentions, maps, pins, layers, calendars, timelines, relationships), and `contracts/tiptap/schema.md` (the blocks the editor has: callouts, toggles, columns, tables, galleries, stat blocks, `[[Entity]]` mentions).
2. **Design plan:** a compact token system before any screen:
   - Color: 4-6 named base hex values, plus semantic roles (surface, text, accent, danger, success, mention, broken-link, offline/sync states) for **light and dark** themes.
   - Type: one or two families with clear roles and a type scale (follow *The Elements of Typographic Style*: modular scale, body line length under ~75 characters, serif body gets more leading). Fonts must be **OFL / free to bundle** so Flutter can ship them offline and the web can self-host them (no Google Fonts CDN at runtime).
   - Layout: ASCII wireframes for the web shell (sidebar / editor / backlinks panel) and the phone shell (navigation pattern), with alignment rules.
   - Principles: 3-5 sentences on what makes this interface unmistakably Loremaster.
3. **Self-review against defaults.** Before building, compare the plan to what a generic generator would produce for "worldbuilding wiki app", and revise anything that matches. Write down what you changed and why. Avoid in particular, unless you have a reason specific to this brief:
   - The genre cliché: parchment textures, Cinzel/Trajan-style display caps, faux-medieval ornaments, dragon/sword iconography in the chrome.
   - Cream background (~#F4F1EA) + high-contrast serif + terracotta accent (~#D97757).
   - Near-black background with one acid-green or vermilion accent.
   - SaaS card kit: everything in identical rounded cards, one radius everywhere, the same soft grey shadow, gradient washes as decoration.
   - Template chrome: ALL-CAPS tracked eyebrow labels over every heading, `A · B · C` meta strings, `WORD — fragment` labels, monospace for small data labels, `→` appended to buttons/links, 01/02/03 markers on things that are not sequences, fade-and-slide-up on every section.
   - Accenting one word of a headline in italic/colour.
4. **Spend boldness in one place.** Pick one memorable signature element (for example how `[[Entity]]` mentions and backlinks look and behave, or how the world's identity colours the shell) and keep everything around it quiet and disciplined. Motion: one orchestrated moment at most, plus motion that answers user actions (open, expand, confirm, sync).
5. **Build the prototypes** (below), screenshot them, critique them against the plan, and do at least one revision pass. Before finishing, remove one accessory.

## Deliverables
- `docs/design/README.md`: plan, self-review notes, the final design language (tokens, type scale, spacing, radii, elevation, iconography, motion rules, component inventory with states), and a mapping section explaining how tokens become **Tailwind theme config** (web) and **Flutter `ThemeData`/`ThemeExtension`** (mobile).
- `contracts/design-tokens/tokens.json`: single source of truth for colour (light + dark), type scale, spacing, radii, elevation, motion durations. Language-neutral (W3C Design Tokens format preferred) so Tailwind and Flutter both read it later. Add a short `contracts/design-tokens/README.md`, and add one line for it in `contracts/README.md`.
- `docs/ADR/0005-design-language.md` (copy `docs/ADR/template.md`): records the direction, fonts and their licences, the token pipeline, and the alternatives considered.
- `docs/design/prototype/`: **static, self-contained HTML/CSS** (a little vanilla JS only for interaction like opening the palette or toggling theme; no build step, no external network requests; fonts placed under `docs/design/prototype/fonts/` with their licence files). One `index.html` that links every screen.
  - Web screens (1440 x 900, and check at 1024 wide):
    1. World home: recent edits, pinned entities, quick create, world identity (cover/accent).
    2. Entity page: TipTap-style body using real lore blocks (callout, toggle, two columns, stat block, gallery, table, inline `[[mentions]]` incl. one **broken link**), template metadata fields, tags, and the **Referenced By** backlinks panel.
    3. Command palette (`Cmd/Ctrl+K`) open over the entity page, with results across titles, tags, fields and body text.
    4. Relationship graph view.
    5. Interactive map with pins, a layer switcher, and a pin popover linking to a Location.
    6. Custom-calendar timeline with two tracks and a fictional era/month structure.
    7. Empty states: a brand-new world, and a search with no results. Copy must tell the user what to do next.
  - Phone screens (390 x 844, check at 360 wide), designed to be buildable in Flutter (not web-only tricks):
    1. Worlds list / switcher.
    2. Entity list with search and kind filter.
    3. Entity page (read) with mentions and backlinks.
    4. Editing an entity, including a **read-only placeholder for an unsupported desktop block** (e.g. multi-column layout) that clearly says it is preserved and editable on web.
    5. Quick capture (new idea in two taps).
    6. Offline and sync states: offline banner/indicator, pending changes, a sync conflict notice (last-write-wins, so it is informational).
    7. Map view (view-only, pin tap opens the location).
  - Light and dark theme for every screen (toggle in the prototype is fine).
- `docs/design/screenshots/`: lossy WebP of every screen in both themes, rendered with Playwright at deviceScaleFactor 2. Keep the set under 8 MB.

## Content
Use one coherent sample world throughout (invent it: a name, 3-4 factions, characters, places, an era/calendar, a map) so screens feel real. No lorem ipsum, no "Character 1". Write UI copy from the user's view: plain verbs, sentence case, buttons that say exactly what happens ("Create entity", "Link to…", "Sync now"), the same name for an action through the whole flow, errors that say what happened and how to fix it.

## Scope (in / out)
- In: everything under Deliverables; a line in `docs/architecture/README.md` pointing to `docs/design/`.
- Out: scaffolding Laravel, React, or Flutter apps; real TipTap or appflowy_editor integration; any change to the schema, migrations, or `contracts/tiptap/`. If the design needs a schema change (e.g. a new world theme field), list it as an open question in `docs/design/README.md` instead of changing it.

## Acceptance criteria
- [x] `docs/design/README.md` contains the plan, the self-review with what changed and why, and the final design language with Tailwind + Flutter mapping.
- [x] `contracts/design-tokens/tokens.json` is valid JSON and covers colour (light + dark), type, spacing, radii, elevation, motion.
- [x] ADR 0005 written, status Proposed.
- [x] All 7 web and 7 phone screens exist in light and dark, linked from `docs/design/prototype/index.html`, open from disk with no network access, and use only tokens from `tokens.json` (no stray hex values outside the token CSS).
- [x] Fonts are OFL (or equally permissive) with licence files committed.
- [x] Accessibility: text contrast WCAG 2.1 AA in both themes (state the checked ratios for the main pairs), visible keyboard focus on web, touch targets >= 48 dp on phone, `prefers-reduced-motion` respected, mentions and broken links distinguishable without colour alone.
- [x] Responsive check done at 1024 px (web) and 360 px (phone) with no overflow or clipped text.
- [x] Screenshots for every screen and theme committed under `docs/design/screenshots/`.
- [x] No review logs, agent debate notes or references to reviewers in the committed files or the PR.

## Validation
- `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`
- Open `docs/design/prototype/index.html` with the network disabled (e.g. Playwright with `context.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort())`) and confirm no failed requests or console errors on any screen.
- `grep -rnE '#[0-9a-fA-F]{3,8}\b' docs/design/prototype --include=*.html` returns nothing (colours come from the token CSS only).
