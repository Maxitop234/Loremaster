# Working rules for Loremaster

These rules apply to humans and AI agents alike. App-specific rules live in `apps/web/AGENTS.md` and `apps/mobile/AGENTS.md` once those apps exist.

## Structure
- The Laravel app lives strictly inside `apps/web/`. The Flutter app lives strictly inside `apps/mobile/`. Nothing app-specific at the repo root.
- Shared, language-neutral contracts go in `contracts/`. Shared Dart code goes in `packages/`.
- Do not add a new top-level directory without an ADR.

## Who does what
Several AI agents work on this repository. Each piece of work has one builder and one reviewer.

| Who | Does | Does not |
|-----|------|----------|
| Owner | Decides what gets built, approves merges | |
| Claude | Writes the task spec, reviews and tests the result, keeps the documentation in order, commits, opens pull requests | Build features or fix bugs |
| GPT Astra | First build of a big feature | Commit, or edit task READMEs |
| GPT Sol | Bug fixes, fixes from a review, small tweaks, code clean-up | Commit, or edit task READMEs |

- **Astra or Sol?** New behaviour across several screens or files goes to Astra. Everything else goes to Sol. If a fix turns out to need a new design, stop and hand it to Astra.
- **One builder at a time** in the same files.
- **A brief must stand alone.** Sol has not seen the feature being built: give steps to reproduce, the expected result, the files involved and what must not change.
- **Say what was not checked.** Every hand-off lists the files changed, how each criterion was tested and what was not verified.
- Conversations and review logs between agents stay out of the repository and out of pull requests.

## Readable documentation
- One topic per file. A folder's `README.md` is a short index that says where to look.
- Say how things are now. History belongs in git, and reasons for big decisions in an ADR.
- Keep each fact in one place and link to it. Do not paste shared rules into every file.
- Short paragraphs, four sentences at most. Use numbered steps for instructions, tables for keys and options.
- Use the same word for the same thing everywhere, in documents, screens and code. The map's words are in `docs/design/maps-and-timeline.md`.
- A task that changes behaviour updates the matching document in the same task.

## Readable code
- Start each file with one or two lines: what it is for and who uses it.
- Name things for what they mean in Loremaster. Avoid single letters outside coordinates and very short callbacks.
- One job per function. If a function needs headings to be followed, split it.
- Prefer plain statements to clever one-liners and nested conditions.
- Comments explain why, not what.
- Clean-up and behaviour changes are separate tasks and separate commits.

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
