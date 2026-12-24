# Design tokens

[tokens.json](tokens.json) is the source for [Loremaster’s interface](../../docs/design/README.md). Each group declares a shared `$type`. Leaves use `$value`. This lightweight format follows Design Tokens naming conventions with string dimensions, durations and sRGB hex colours.

- Select `color.light` or `color.dark` with the same set of roles. An eight-digit colour stores alpha last.
- Resolve references in braces against the root, including the two shadow colours. Flat surfaces have no shadow. Use `elevation.floating` in light and `elevation.night` in dark.
- Dimensions use logical pixels at a 16 px root. Convert text to rem on web and respect text scaling in Flutter. Durations use milliseconds.
- Keep [tokens.css](../../docs/design/prototype/tokens.css) in sync when editing the JSON. It is a checked-in projection for offline file URLs. The prototype never fetches JSON.

Validate with `python3 -m json.tool contracts/design-tokens/tokens.json > /dev/null`. Check both themes, including focus, hover and selection, before adopting a colour change.
