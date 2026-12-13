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
| `entityMention` | node (inline, atom) | core | `entityId`, `label` (see below) | native |
| `columns`, `statBlock`, `gallery`, `toggle`, `table` ... | node | web-only | | read-only placeholder, preserved verbatim |

**Tiers**

- **core**: rendered and edited natively on every client, understood by the server extractor.
- **web-only**: edited only on web. Mobile shows a placeholder and must write the node back unchanged (see "Lossless round trip").
- **unknown**: anything not in this table. Treated like web-only everywhere.

## Lossless round trip: what "unchanged" means

`content_json` is stored as PostgreSQL `jsonb`, which reorders object keys, keeps only the last of duplicate keys, normalises number and whitespace formatting, and rejects the escape `\u0000`. The server therefore never returns the bytes a client sent. Every "preserved verbatim / byte-for-byte" rule in this repository means **JSON-semantic equality**:

- A client that does not understand a node writes back the same JSON value it received: same `type`, same `attrs` (including unknown ones), same `content` and `marks`, arrays in the same order. Object key order and formatting are not significant.
- Nobody compares documents by raw bytes or by a hash of raw text. Equality checks (tests, dirty detection, conflict detection) parse both sides and compare values, or hash a canonical serialisation (keys sorted, no insignificant whitespace).
- Documents must not contain duplicate object keys or the character U+0000. The server rejects U+0000 with a 422; for duplicate keys only the last value survives (as with `JSON.parse`, `json_decode` and `jsonb`), so clients must never emit them.
- The fixtures' round-trip checks (`toTipTap(fromTipTap(doc))` equals `doc`, editor load/serialise) compare JSON values.

## `entityMention`

An inline atom node created by typing `[[` in the editor and picking (or naming) an entity.

```json
{ "type": "entityMention", "attrs": { "entityId": "0193b8e2-7c1a-7c3e-9a51-2f4d0c6b8e11", "label": "Morwen" } }
```

| Attribute | Type | Required | Meaning |
|-----------|------|----------|---------|
| `entityId` | UUID string or `null` | yes (may be `null`) | Target entity in the same world. `null` = unresolved mention of an entity that does not exist yet (`[[Name]]` typed before the entity was created). |
| `label` | non-empty string | yes | Text shown for the mention, as written when it was inserted. Display text and fallback when the target is missing; also the name used to resolve an unresolved mention, against entity titles first and then aliases (ADR 0004 A8). |

Rules:

- Clients render the target's current title when `entityId` resolves to a live entity, and `label` otherwise (styled as a broken link when the target is missing or deleted). Renaming an entity does not rewrite `label` in other documents.
- Public wiki (anonymous readers): a mention whose target is private, deleted, missing or unresolved renders as its plain `label` text, with no link and no current title, so nothing about a private entity beyond what the author typed is revealed (ADR 0004 A11).
- Text extraction (`content_text`): the node contributes its `label`.
- Mention extraction (`entity_mentions`, ADR 0004): one entry per distinct target, in order of first appearance. The target is `entityId` when set, otherwise the label normalised as `lower(trim(label))`. Each entry carries `entityId`, `label` (of the first occurrence) and `occurrences`.
- A mention whose `entityId` belongs to another world is stored as unresolved (`entityId` treated as `null`) by the server; it never leaks or links across worlds.
- Unknown extra attributes are preserved verbatim (lossless rule).
