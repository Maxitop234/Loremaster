# 028. Documentation people can read

- Phase: 3
- Status: done
- Builder: Claude (documentation only)
- Related ADRs: 0005

## Goal
Owner's words: "It can get messy with three IAs working together, so i need you to make sure the documentation is actually readable, same with the code."

`docs/design/README.md` held design principles, user instructions, colour measurements, developer notes and open questions in 6,700 words. Nothing said which script does what, or which agent does which job.

## Scope (in / out)
- In: split the design README by topic, a guide to the prototype's code, roles and readability rules in `AGENTS.md`, shared Phase 3 rules in one place.
- Out: code (task 029), ADRs, the ERD, older task READMEs, any design decision.

## Acceptance criteria
- [x] Each document covers one topic, and `docs/design/README.md` says where to look.
- [x] No rule, measurement, open question or screenshot link from the old README is lost.
- [x] No paragraph is longer than four sentences.
- [x] Every relative link works.
- [x] `AGENTS.md` says who builds, who reviews and what readable means here.

## Validation
- A script checks every relative link in the changed documents.
- A script compares the tables and links of the old README with the new files.
