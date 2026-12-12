# Working rules for Loremaster

These rules apply to humans and AI agents alike. App-specific rules live in `apps/web/AGENTS.md` and `apps/mobile/AGENTS.md` once those apps exist.

## Structure
- The Laravel app lives strictly inside `apps/web/`. The Flutter app lives strictly inside `apps/mobile/`. Nothing app-specific at the repo root.
- Shared, language-neutral contracts go in `contracts/`. Shared Dart code goes in `packages/`.
- Do not add a new top-level directory without an ADR.

## Decisions
- Significant decisions (new dependency, new pattern, schema strategy, API shape) need an ADR in `docs/ADR/` (copy `docs/ADR/template.md`, next free number).
- Read the ADRs related to an area before changing it.

## Tasks
- Work is tracked in `tasks/<phase>/<NNN-slug>/README.md` with acceptance criteria. Check the criteria before starting and verify them before committing.
- Commit only the files the task requires.

## Business logic
- Web (Inertia) and API (`/api/v1`) controllers are thin and call the **same** Action classes, Form Requests and Policies. Never duplicate a rule between them.

## Rich text
- Canonical document format is TipTap/ProseMirror JSON. Any change to nodes or marks must update `contracts/tiptap/schema.md` and add or update fixtures in `contracts/tiptap/fixtures/`.
- Mobile must preserve unknown nodes byte-for-byte (lossless fallback).

## Contracts
- `contracts/openapi/v1.yaml` is generated from the Laravel app. Never hand-edit it; regenerate with `make contracts` and commit the result.
- Breaking API changes require a new version prefix, not an edit to `v1`.

## Git and CI
- This repository uses git's **SHA-256 object format** (commit hashes are 64 hex characters). Many tools still assume SHA-1.
- Do not use `actions/checkout` in workflows: it fails with `couldn't find remote ref <sha>`. Use the "Checkout (SHA-256 repository)" step already in `.github/workflows/*.yml` (plain `git clone --depth 1 --branch <ref>`). Note it tests the PR head branch, not GitHub's merge commit.
- Before adopting any action, bot or tool that reads git history (release/changelog tools, Dependabot, coverage uploaders, libgit2/JGit-based tools), confirm it supports SHA-256.
- Never hard-code 40-character hash assumptions (regexes, column sizes, short-hash parsing) in scripts.

## Secrets
- Never commit `.env` files or credentials. New environment variables go in `.env.example` (root and/or app) and are documented in `docs/SECURITY.md`.
