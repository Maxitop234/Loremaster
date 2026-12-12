# apps/mobile

Flutter (iOS & Android) with Riverpod, Drift (offline cache + delta sync) and `appflowy_editor`. Scaffolded in Phase 4.

Planned layout (feature-first Clean Architecture):

```
lib/
  core/            # api client (generated from contracts/openapi), db, sync engine, theme
  features/
    worlds/
      data/        # Drift tables, DTOs, repositories impl
      domain/      # entities, repository interfaces, use cases
      presentation/# widgets, Riverpod providers
    entities/
    editor/        # uses packages/tiptap_converter
test/
```

The TipTap ⇄ appflowy converter is **not** in this app: it lives in `packages/tiptap_converter` so it can be unit-tested as pure Dart.
