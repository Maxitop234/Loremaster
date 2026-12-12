# contracts

Language-neutral contracts shared by `apps/web`, `apps/mobile` and `packages/`.

- `openapi/`: the `/api/v1` OpenAPI spec. **Generated** from the Laravel app (Form Requests + API Resources), committed, and checked for drift in CI. The Dart API client is generated from it.
- `tiptap/`: the rich-text contract. `schema.md` lists every node and mark; `fixtures/` holds golden documents that PHP, TypeScript and Dart test suites all load.

Rule: a change to a node, mark or endpoint updates this folder in the same PR.
