# 0003. React 19 for the Inertia web client

- Status: Accepted
- Date: 2026-12-12

## Context

The project instructions allowed Vue 3 or React 19 for the Inertia v3 client. The web client hosts the TipTap editor with custom lore blocks and, in Phase 5, canvas-heavy tools (relationship graph, interactive maps, timelines).

## Decision

Use React 19 + TypeScript with Inertia v3 and Tailwind CSS.

## Consequences

- TipTap's React bindings (`@tiptap/react`, React node views) are used for custom blocks.
- The React ecosystem for graph and map canvases is available for Phase 5.
- Frontend tests use Vitest + React Testing Library.

## Alternatives considered

- Vue 3: equally supported by Inertia; not chosen (owner decision, 2026-12-12).
