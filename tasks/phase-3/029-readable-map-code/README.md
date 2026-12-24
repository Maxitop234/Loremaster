# 029. Map code people can read

- Phase: 3
- Status: done
- Builder: Sol
- Related ADRs: 0005

## Goal
Owner's words: "It can get messy with three IAs working together, so i need you to make sure the documentation is actually readable, same with the code."

Anyone should be able to open the map's code and find the part they need. Today `map.js` is one function of 766 lines that holds zooming, markers, forms, keyboard, history and page start-up.

**This is a clean-up. Nothing the user sees or does may change.**

## Where it hurts

| File | Problem |
| --- | --- |
| `map.js` | One 766-line function. About 25 shared variables change from anywhere in it |
| `atlas.js` | `phoneMap` is 117 lines and `phoneLabels` 80. Each does several jobs |
| `point-dialog.js` | `compose` is 150 lines: markup, form setup, upload, saving and deleting |
| `layers.js` | `mapLayers` is 263 lines. `editor` handles five actions with nested conditions |
| `tide.js` | Storage, dates, layers and markers in one 220-line block. The name says nothing about its job |
| `time.js` | `render` is 55 lines, without a header |

## Scope (in / out)
- In: the six files above and `map-parts.js`, the script tags of the pages that load them, and a header line in every other prototype script that lacks one.
- Out: features, fixes, wording on screen, CSS, HTML structure, stored data, screenshots, `docs/`. The logic of other scripts, such as `interface.js`, `graph.js` and `browser.js`.

## Acceptance criteria
- [x] Each file has one job and starts with one or two lines that say what it is for and who uses it. So do the other prototype scripts.
- [x] No file is one giant function. No function that does the work is longer than about 40 lines. A function that only wires parts together may be longer if it reads as a list.
- [x] State shared between files has one clear owner and is changed through named functions.
- [x] Names say what things mean in Loremaster, using the words in `docs/design/maps-and-timeline.md`. No single letters outside coordinates and very short callbacks.
- [x] No line is longer than 120 characters, except SVG paths and markup.
- [x] Nested conditional expressions are replaced by plain statements or small lookup tables.
- [x] Useful comments stay. New ones explain why.
- [x] Web and phone maps, layers, history and timeline behave exactly as before, including keyboard focus. That covers the known issue in task 027, which stays as it is.
- [x] Worlds saved by the previous code open unchanged, and new code saves the same format (version 3, same database, store and key).
- [x] No CSS, screenshot or on-screen text changes.

## Shared rules
[Rules for Phase 3 prototype tasks](../README.md). No new screenshots are needed, because nothing visible changes.

## Validation
- The checks in the shared rules.
- The reviewer runs the same journeys on the old and new code and compares the results, the saved data and the pixels of every page.
