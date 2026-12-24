# Colour and type

Which colour, text size and spacing to use. Exact values are in the [design tokens](../../contracts/design-tokens/README.md).

## Colours and what they mean

| Name | Used for |
| --- | --- |
| Salt `#ffffff`, Sound `#18272f` | Page and text. Blue slate takes over at night |
| Tide `#006960`, Shoal `#83e1cf` | Actions, mentions and the current page |
| Berry `#a32c49`, rose at night | Missing links and danger |
| Green | Saved |
| Ochre | Offline or pending |
| Plum `#703e92`, lilac at night | Sync in progress |

**Kind colours never reuse one of these meanings.** Red Fleet's Faction label is olive, its mentions stay Tide or Shoal, and the missing Ninth Bell stays Berry or rose.

## Contrast
Ordinary text needs at least 4.5:1. Borders and focus rings that carry meaning need 3:1. These are WCAG 2.1 ratios measured from the tokens.

| Foreground on background | Light | Dark |
| --- | ---: | ---: |
| text on surface | 15.33 | 14.14 |
| text on ground | 14.04 | 15.19 |
| text on raised | 15.33 | 11.79 |
| secondary on surface | 6.30 | 8.49 |
| secondary on ground | 5.77 | 9.11 |
| secondary on tint | 5.22 | 5.53 |
| accent or mention on surface | 6.58 | 9.95 |
| accent on tint | 5.45 | 6.48 |
| onAccent on accent | 6.58 | 10.69 |
| broken or danger on surface | 6.97 | 8.31 |
| success on surface | 7.05 | 9.95 |
| offline on warning | 6.88 | 8.56 |
| sync on lilac | 6.47 | 6.92 |
| ocean on mist | 6.29 | 6.53 |
| danger on blush | 5.98 | 6.42 |
| control on surface (non-text) | 3.52 | 4.93 |

## Kind colours
- Each kind has an ink and a quiet fill, from `kindCharacter` and `kindCharacterFill` to `kindCustom` and `kindCustomFill`.
- Always show the icon and the kind's name with the colour.
- A coloured kind ink stays within 15° of its hue between themes, and at least 30° from every colour with a meaning.
- Character, Location, Faction, Event and Item stay at least 30° apart in OKLCH hue.
- When two kinds must be closer, they need a difference of at least 0.08 in lightness or 0.05 in chroma. This applies to dark Faction and Item, and to Species or System next to a frequent kind.
- Species and System may be near neutral. Custom is always neutral.

<details>
<summary>Kind colour measurements</summary>

The first five number columns are the shortest OKLCH hue distance in degrees. The rest are contrast ratios on each background. Tint is the hover and selection colour.

| Theme | Kind | Danger / broken | Sync | Offline | Success | Accent / mention | Surface | Own fill | Raised | Ground | Tint |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Light | Character | 134.9 | 73.4 | 179.2 | 81.7 | 51.5 | 7.68 | 6.66 | 7.68 | 7.03 | 6.36 |
| Light | Location | 97.6 | 36.1 | 143.6 | 119.0 | 88.7 | 8.16 | 6.94 | 8.16 | 7.48 | 6.76 |
| Light | Faction | 111.6 | 173.1 | 65.6 | 31.8 | 62.1 | 7.74 | 6.75 | 7.74 | 7.09 | 6.41 |
| Light | Item | 78.2 | 139.7 | 32.2 | 65.2 | 95.5 | 7.92 | 6.85 | 7.92 | 7.26 | 6.56 |
| Light | Species | 102.0 | 163.5 | 56.0 | 41.4 | 71.7 | 11.65 | 10.12 | 11.65 | 10.67 | 9.65 |
| Light | System | 30.7 | 30.8 | 76.7 | 174.1 | 155.6 | 7.07 | 6.10 | 7.07 | 6.47 | 5.85 |
| Light | Event | 31.1 | 30.3 | 77.1 | 174.6 | 155.2 | 8.30 | 7.07 | 8.30 | 7.60 | 6.87 |
| Light | Custom | — | — | — | — | — | 7.94 | 6.84 | 7.94 | 7.27 | 6.57 |
| Dark | Character | 125.8 | 62.5 | 171.1 | 87.9 | 61.9 | 8.60 | 6.81 | 7.17 | 9.23 | 5.60 |
| Dark | Location | 95.0 | 31.6 | 158.1 | 118.7 | 92.7 | 7.97 | 6.38 | 6.65 | 8.56 | 5.19 |
| Dark | Faction | 115.3 | 178.7 | 52.3 | 31.0 | 56.9 | 9.00 | 6.93 | 7.50 | 9.66 | 5.86 |
| Dark | Item | 93.9 | 157.3 | 30.8 | 52.4 | 78.4 | 12.02 | 9.16 | 10.02 | 12.91 | 7.82 |
| Dark | Species | 106.8 | 170.2 | 43.7 | 39.5 | 65.5 | 11.78 | 9.38 | 9.82 | 12.65 | 7.67 |
| Dark | System | 31.7 | 31.7 | 94.8 | 178.0 | 156.0 | 7.20 | 5.78 | 6.01 | 7.74 | 4.69 |
| Dark | Event | 31.9 | 31.5 | 95.0 | 178.2 | 155.8 | 8.42 | 6.60 | 7.02 | 9.04 | 5.48 |
| Dark | Custom | — | — | — | — | — | 8.79 | 6.83 | 7.33 | 9.44 | 5.72 |

**Hue distance between frequent kinds, in degrees**

| Pair | Light | Dark |
| --- | ---: | ---: |
| Character – Location | 37.3 | 30.8 |
| Character – Faction | 113.5 | 118.8 |
| Character – Event | 103.7 | 93.9 |
| Character – Item | 146.9 | 140.3 |
| Location – Faction | 150.8 | 149.6 |
| Location – Event | 66.4 | 63.1 |
| Location – Item | 175.8 | 171.1 |
| Faction – Event | 142.8 | 147.3 |
| Faction – Item | 33.4 | 21.4 |
| Event – Item | 109.4 | 125.8 |

Dark offline (71.0°) and success (154.2°) leave only 23.2° between their 30° exclusion zones. That is why dark Faction and Item are 21.4° apart. Item is lighter, with a lightness difference of 0.095 and a chroma difference of 0.011.

**Ink hue across themes, in degrees**

| Kind | Light | Dark | Distance |
| --- | ---: | ---: | ---: |
| Character | 236.1 | 242.1 | 6.0 |
| Location | 273.4 | 272.9 | 0.5 |
| Faction | 122.6 | 123.3 | 0.7 |
| Item | 89.2 | 101.9 | 12.7 |
| Species | 113.0 | 114.7 | 1.8 |
| System | 340.3 | 336.2 | 4.0 |
| Event | 339.8 | 336.0 | 3.8 |

</details>

## A world's own colour
The Glass Sea uses Tide as `worlds.theme.accent`. It colours the current navigation row, callouts, linked names and the main action.

For any other world colour:
1. Start with its hue and keep the reference role's lightness.
2. Reduce chroma until it fits sRGB.
3. Test it on **every** surface where it appears, including hover and selection.
4. If one pair fails in a theme, keep the whole default accent group for that theme.

Danger, missing, offline and sync colours never change.

## Pictures
- The world cover goes at the top of home and in the world switcher, cropped from the centre. Without one, show a globe and the world's name.
- Text never sits on artwork. Only map pins do, with a light and a dark edge.

## Type
Literata is for headings, card titles and prose, including writing areas such as Quick capture. DM Sans is for controls, short fields, labels, navigation and details. Both are bundled under SIL OFL 1.1: [DM Sans](prototype/fonts/DMSans.ttf), [Literata](prototype/fonts/Literata.ttf). Use their upright variable files with native optical sizing.

| Use | Face and weight | Size / line height |
| --- | --- | --- |
| Phone destinations, key hints | DM Sans 600, 500 | 12/16, 13/20 |
| Navigation, field labels, excerpts | DM Sans 400–600 | 14/22 or 14/24 |
| Controls, list names and callouts | DM Sans 400–700 | 16/24 |
| Reading | Literata 400 | 18/30 web, 16/28 phone |
| Manuscript headings | Literata 700 | 23/32 web, 20/28 phone |
| World and entity titles | Literata 700 | 41/56 and 46/64 web, 32/44 phone |

The scale grows by 1.125 from 16, rounded to whole pixels: 12, 13, 14, 16, 18, 20, 23, 26, 29, 32, 36, 41, 46. Reading lines are at most 64 characters.

## Spacing and size
- Use a 4 px grid, with 2 px steps for optical adjustments.

| Where | Size |
| --- | --- |
| Between icon and label | 8 px |
| Between rows | 12–16 px |
| Between groups | 24–32 px |
| Web icon rail | 72 px wide |
| Rail tiles | 7% of the window height, 40–60 px |
| Rail icons | 3.6% of the window height, 22–36 px |
| Referenced By column | 23% of the window, 260–360 px |
| Article with gutters | At most 830 px |
| Article insets at 1024 px | 24 px |
| Phone page insets | 20 dp |
| Phone top bar | 56 dp |
| Phone navigation | 72 dp plus the safe area |

- Search and the five world views are spaced evenly between the world switcher and the dock button.
- Text may grow and wrap. Rows get taller for long names, and a single very long word breaks inside.

## Shape, icons and motion

| Item | Rule |
| --- | --- |
| Corners | 4 px small labels, 8 px controls, 14 px images and dialogs, round for people and other graph nodes |
| Shadows | Only on floating surfaces and controls over pictures: offset 0, 8, blur 24, no spread |
| Icons | 24-unit square, rounded joins, usually shown at 20 px. No icon font |
| Icon strokes | 1.8, or 2.4 for the current view |
| Motion | 120 ms for hover and press, 180 ms to open a dialog, 0 with reduced motion. Nothing animates on arrival |
| Focus | 3 px outline with a 2 px gap. Two-tone ring over maps, full-width rule in search |
| Phone targets | At least 48 x 48 dp, including mentions in text. Add line spacing or a line break if two would overlap |

## Buttons and boxes
- The main action is filled. Destructive actions use the danger colour.
- Secondary actions are plain text and icons with a visible hover and focus.
- Tags have a quiet fill and no border.
- Let spacing separate cards and sections. Keep borders on fields and rules in tables. Lists stay flat.
