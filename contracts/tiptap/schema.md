# TipTap document schema

Canonical catalogue of nodes and marks stored in `content_json`. Filled in during Phase 1.

| Name | Kind | Tier | Attributes | Mobile behaviour |
|------|------|------|------------|------------------|
| `doc` | node | core | | native |
| `paragraph` | node | core | | native |
| `heading` | node | core | `level` | native |
| `bulletList` / `orderedList` / `listItem` | node | core | | native |
| `blockquote` | node | core | | native |
| `image` | node | core | `src`, `alt` | native |
| `callout` | node | core | _tbd_ | native |
| `entityMention` | node (inline) | core | _tbd in Phase 1_ | native |
| `columns`, `statBlock`, `gallery`, `toggle`, `table` ... | node | web-only | | read-only placeholder, preserved verbatim |

**Tiers**

- **core**: rendered and edited natively on every client, understood by the server extractor.
- **web-only**: edited only on web. Mobile shows a placeholder and must write the node back byte-for-byte.
- **unknown**: anything not in this table. Treated like web-only everywhere.
