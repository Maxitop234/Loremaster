# Maps and timeline

How the [web map](prototype/map.html), the [phone map](prototype/atlas.html) and the [timeline](prototype/time.html) work. Both maps have the same features and share the same data.

## Words we use

| Word | Meaning |
| --- | --- |
| **Point** | A date on the timeline, or a span if it has an end date |
| **Moment** | A point that has a map image. It shows the world on that date only |
| **Marker** | A pin on one moment's map, linked to an entry |
| **Layer** | A named group of markers, such as Ports. Shared by every moment |
| **No layer** | Where markers without a layer appear. Not a real layer |
| **Era** | Before Sounding (BS) or After Sounding (AS) |

## Rules that must hold
- A moment never carries over to the next date. A point without an image shows **No map** and offers **Add a map**.
- A new moment starts without markers. Copying them is always an explicit choice, and the copies are independent.
- Deleting a moment keeps its point and all linked entries.
- Removing a marker keeps its entry.
- Deleting a layer never deletes markers. They go to the layer you choose, or to **No layer**.
- A marker in view is always shown or counted, never silently hidden by its neighbours.
- Marker positions are fractions of the image, from 0 to 1, so they survive zooming and image changes.
- Locations use a pin icon and events a calendar.

## Moving through time

| To… | Web | Phone |
| --- | --- | --- |
| Go to the previous or next moment | **[** and **]**, or the arrows | The arrows above the navigation |
| Jump to a moment | Click it on the strip | Tap the moment's name, then choose |
| Browse a long history | Wheel, swipe, arrow keys, **Home**, **End** | Scroll the list |
| Create or edit a moment | **New moment**, **Edit moment** | The same buttons, in the history list |

- **New moment** uses a timeline point without a map, or creates a point.
- Upload an image or reuse one from another moment. The image and the markers can come from different moments.
- Editing a moment also edits its point.

## Markers

| To… | Web | Phone |
| --- | --- | --- |
| Add | **Add marker** or **M**, then click a spot | **Add marker**, tap a spot or drag the map, then **Use this spot** |
| Open | Click it | Tap it |
| Move | Drag it, or **Shift + arrow**, then confirm | **Move**, aim, then **Move here**. **Undo** is offered for a few seconds |
| Change its layer | The layer name on its card | The same |
| Remove | **Remove from map** | The same |
| Cancel | **Escape** | **Cancel** |

- A marker creates a new entry or links an existing one.
- On the phone, dragging always pans the map, even when it starts on a marker.
- After saving on the phone, **Add marker** is ready for the next one.
- One tap does one thing. The tap that opens a card or list never presses what appears under the finger.

### Crowded markers on the phone
- When markers are too close to tap separately, they share a pin with a number. Tap it to choose by name.
- The selected or last edited marker keeps its own pin and name.
- Near an edge or a button, a pin shifts on a stem so it can still be tapped.
- **Layers and map controls** also lists every marker on a visible layer.

## Layers
- **Map layers** on the web, **Layers and map controls** on the phone. The web bar also shows the first three.
- **New layer** creates one. The Layer field in Add marker can too, without losing the marker being placed.
- **Manage** reorders by dragging or with arrows. Select a name to rename or delete it.
- Names, order and visibility apply to every moment. The number beside a layer counts the moment on screen.
- Hiding a layer is a personal view choice. It is remembered in the browser and is not a pending change.
- Saving or moving a marker to a hidden layer shows that layer and says so.
- Add marker starts on the last layer used.
- The dotted fleet line belongs to the sample Fleet route layer, also after renaming it. Deleting the layer removes the line.

## Zoom

| | Web | Phone |
| --- | --- | --- |
| Zoom | Wheel, **+ / −** | Pinch, buttons |
| Pan | Drag, arrow keys | Drag, or the arrows in map controls |
| Reset | **0** | The corner button |

On the phone, 100% is the opening view. Sample maps fill the screen and uploads open whole. At 100% the corner button shows the whole map, otherwise it returns to 100%.

## Timeline
- Both tracks share a daily scale. Step between years that have points.
- **Left** and **Right** follow dates within a track. **Up** and **Down** go to the nearest date on the other one.
- **Add point** can include a map image and then lead straight to **Place markers**.
- **Restore sample world** resets the maps and timeline after a confirmation. Uploads are lost.

## Phone changes and sync
- Each saved change adds one pending change, listed under **Inner islands**. Deleting a layer counts once, however many markers move.
- **Undo** cancels a move that has not synced. After syncing, it counts as a new change.

## The sample calendar
Each year has six 30-day months: Rime, Drift, Swell, Flood, Ebb and Hush. Dates are shown from their original parts and ordered by ticks. The sample opens in 55 AS, six years before Iria's passage log.

## Building it in Flutter
- Use a gesture recogniser that cancels a tap after a drag or a second finger.
- Keep the map as one image plane with marker positions as fractions.
- Use a scrollable sheet for history and controls.
- While editing, keep the preview and the buttons outside the scrolling fields. Leave room for the keyboard and safe areas.

How this maps to the database is in the [ERD](../architecture/erd.md): `map_layers`, `map_pins` and `timeline_events`. What the database cannot hold yet is in [Open questions](open-questions.md).
