# Principles

Why Loremaster looks and works the way it does.

## The question behind the design
A writer keeps asking: **"Where else did I say that?"** So a line of prose and the sentences that mention it stay in view together.

- Give the world's pictures room, then let them scroll away when the writer starts reading.
- Keep names easy to read at a glance.
- Keep quick capture within thumb reach.

## Three kinds of link
These are separate things, in the data and on screen.

| Link | Who makes it | Where it shows |
| --- | --- | --- |
| Mention | The author, by typing `[[Name]]` in the text | In the prose |
| Incoming reference | The server finds it from mentions. The phone works it out from its saved documents | **Referenced By** |
| Relationship | The author, by choosing a type | The relationship graph |

[ADR 0004](../ADR/0004-database-schema.md) and the [ERD](../architecture/erd.md) define how they are stored.

## The signature: double brackets
- A live name carries the two brackets the writer types, at both ends.
- The same marks surround the name in source excerpts, so it reads the same in both directions.
- A name with no page gets a dashed underline and a question mark.
- The folded-page logo repeats the doubled edge.

## What we avoid
- Crests and parchment in every world. Character comes from each world's own cover and portraits.
- Warm paper, terracotta and delicate serif titles. We use cool white, sea glass and a sturdy reading face.
- Pure black at night. Dark mode is a raised blue slate with several working colours.
- Dashboard tiles. A page is one continuous manuscript with ruled source excerpts.
- Decoration without information: tracked labels, counters without data, italic emphasis, ornamental arrows, entrance animations.

## Page layout

```
Web 1440
+--------------------+--------------------------------+---------------------+
| Icon rail          | World / Kind / Name            | saved   edit        |
| world switcher     +--------------------------------+---------------------+
| search    Ctrl K   | kind                  portrait | Referenced By       |
| world views        | Name                           | source              |
| entity browser     | fields                         | sentence in context |
|                    | prose [[Name]]                 | source              |
| dock      Alt J    |                                | sentence in context |
| theme and account  | blocks                         |                     |
+--------------------+--------------------------------+---------------------+

Phone 390
+------------------------------+
| back   sources   edit   sync |
| name                portrait |
| fields                       |
| prose [[Name]]               |
| Referenced By                |
+------------------------------+
| Lore  Map  +  Search  Worlds |
+------------------------------+
```

- Page text and blocks share one left edge. Sources line up with the start of the entry.
- At 1024 px, narrow the gutters before shortening the lines.
- At 360 px, keep 20 dp margins, wrap names and let the page scroll above the navigation.
- While editing or capturing on the phone, writing controls replace the navigation.
