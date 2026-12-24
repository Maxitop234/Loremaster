# 030. One tap does one thing on the phone map

- Phase: 3
- Status: done
- Builder: Sol
- Related ADRs: 0005

## Goal
Tapping a marker on the phone map must only open its card or its list. Today the same tap also presses whatever appears under the finger.

## The bug
| Tap on | Should | Does today |
| --- | --- | --- |
| A shared pin with a number | Open the list of names and wait | Often picks the name under the finger, so the list is never seen |
| A single marker | Open its card and wait | On a small phone, can also press a button on the card, such as **Open character** or the layer name |

**Cause:** `atlas-gestures.js` opens the card or list when the finger lifts (`pointerup`). The browser then sends the `click` of that same tap, and it lands on what has just appeared.

## Steps to reproduce
1. Open `atlas.html` at 360 x 640 with touch.
2. Pan so that a marker sits in the lower half of the map, below the middle.
3. Tap it. The card opens, and its page or the layer dialog may open too.

## Scope (in / out)
- In: the phone map's tap handling, and `docs/design/maps-and-timeline.md` if a rule there needs a line.
- Out: the web map, how markers are grouped, the look of the card and list, everything else.

## Acceptance criteria
- [x] Tapping a shared pin opens its list and nothing else, wherever the pin is and however long the list is.
- [x] Tapping a single marker opens its card and nothing else, wherever it is.
- [x] The next tap works at once. No waiting time or temporary block.
- [x] Unchanged: drag to pan, also from a marker; pinch; tapping empty map closes the card; tapping to aim while placing or moving; long presses do nothing; keyboard and screen-reader activation of a pin.
- [x] After a tap opens a card or list, focus is where the code puts it: on **Open …** in the card, or in the list. The tap does not move it to whatever appeared under the finger.
- [x] The web map does not change.

## Shared rules
[Rules for Phase 3 prototype tasks](../README.md). No new screenshots are needed, because nothing looks different.

## Validation
- Tap shared and single pins in seven places at 390 x 844 and 360 x 640, with a short and a longer press. Only the list or the card opens.
- The recorded sessions from task 029 match, except where the bug itself showed.
