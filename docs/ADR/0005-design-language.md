# 0005. A shared design language for writing and following lore

- Status: Proposed
- Date: 2026-12-13

## Context

A writer can work for hours in a React 19 workspace and then look up the same character on a phone with no connection. Links must stay recognisable across clients and across worlds. ADRs 0001 and 0003 give the clients separate rendering stacks. ADR 0004 separates inline mentions, incoming references, typed relationships and the world’s presentation settings. The TipTap contract also limits which blocks a phone can edit.

## Decision

Retain double brackets on live names and on matched names in source excerpts. Indicate a missing target with a dashed underline and question mark. Place incoming references beside the manuscript on web and in the reading flow with a jump control on phone. Keep image and accent choices local to a world. Constrain tint and text combinations to the contrast rules in the [design language](../design/README.md).

Bundle variable DM Sans for controls and Literata for titles and reading. Both use the SIL Open Font License 1.1. Distribute the [DM Sans licence](../design/prototype/fonts/dmsans-OFL.txt) and [Literata licence](../design/prototype/fonts/literata-OFL.txt) with the font files.

Own the values in [the design token contract](../../contracts/design-tokens/tokens.json). Resolve each theme at build time into CSS properties exposed to Tailwind and typed Dart values exposed through ThemeData and a ThemeExtension. The static study carries a local CSS snapshot. There is no runtime dependency on a font host or token service.

## Consequences

Both clients can render saved lore immediately while offline. Typography and colour changes require updating both projections and checking their contrast. Hit areas and navigation remain platform-specific. Native editors preserve unsupported subtrees in place. Public rendering must strip the link affordance for inaccessible targets. No storage or rich-text change follows from this proposal.

## Alternatives considered

- A fixed illustrated theme would give every story the genre of the first sample world.
- Ordinary underlined links would hide the connection between typing a mention and finding its sources.
- Separate platform palettes would make broken links and offline states drift. Copying the desktop layout to a phone would leave too little room to read.
- Hosted fonts would introduce a network dependency at the point where a cached entry should open.
