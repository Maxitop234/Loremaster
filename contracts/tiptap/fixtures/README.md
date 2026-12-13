# Golden fixtures

Each fixture is one JSON file:

```json
{
  "description": "What this fixture exercises",
  "doc": { "type": "doc", "content": [] },
  "expected": {
    "text": "Plain text the server should extract into content_text",
    "mentions": []
  }
}
```

Who uses them:

- **PHP (apps/web)**: extraction produces `expected.text` and `expected.mentions`.
- **TypeScript (apps/web)**: the TipTap editor loads `doc` and serializes it back unchanged (JSON-value equality, key order not significant; see `../schema.md`).
- **Dart (packages/tiptap_converter)**: `toTipTap(fromTipTap(doc))` equals `doc` as a JSON value.

Add a fixture for every new node, every bug found, and at least one document containing an unknown node.
