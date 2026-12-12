# tiptap_converter

Pure Dart package (no Flutter dependency in its core) that converts between canonical TipTap/ProseMirror JSON and the `appflowy_editor` document model.

Guarantees:

- Core nodes (headings, paragraphs, lists, quotes, images, callouts, `[[Entity]]` mentions) convert both ways.
- Any unknown or web-only node (columns, stat blocks, ...) is kept **verbatim** as a read-only placeholder and written back unchanged.
- `toTipTap(fromTipTap(doc)) == doc` for every fixture in `contracts/tiptap/fixtures/`. That round-trip test is the package's main test suite.

Created in Phase 4. Linked to `apps/mobile` through a Dart pub workspace.
