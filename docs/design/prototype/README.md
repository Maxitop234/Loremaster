# Prototype code guide

Which file does what, and how to change it safely. For how the screens work, see [Using the prototype](../using-the-prototype.md) and [Maps and timeline](../maps-and-timeline.md).

Everything is plain HTML, CSS and JavaScript. Pages open from disk, so there is no build step, no network and no `import`. Browsers block modules on `file://`, which is why scripts are ordinary tags and share one global scope.

## Which file do I open?

### Every screen
| File | Job |
| --- | --- |
| `lore.js` | The sample world: entries and their text |
| `interface.js` | Theme, search palette, previews, ideas and the pending queue. Also the helpers `$`, `all`, `phone` and `params` |
| `shell.js` | The web sidebar and both docks |
| `entity.js` | Kind icons and labels, shared by lists, maps and pages |
| `tokens.css` | Colours and sizes, copied from the [design tokens](../../../contracts/design-tokens/README.md) |
| `style.css` | Styles for everything that is not listed below |

### One screen each
| Screen | Files |
| --- | --- |
| Entities, phone list and search | `browser.js` |
| Relationships | `graph.js`, `graph.css` |
| Phone editor | `edit.js` |
| New world | `welcome.js` |
| Timeline | `time.js` |

### The world's data, for maps and timeline
| File | Job |
| --- | --- |
| `world-calendar.js` | Dates: months, eras, order |
| `world-storage.js` | Reads, upgrades and saves the world in the browser |
| `world-store.js` | Points, moments, layers and markers, and every rule for changing them |
| `point-dialog.js` | The dialog that adds or edits a point or moment |

### The maps
Web and phone run the same files. The phone adds the three `atlas` ones.

| File | Job |
| --- | --- |
| `map.js` | Starts the map and holds the state the other parts share. **Start reading here** |
| `map-parts.js` | The HTML both maps share |
| `map-view.js` | Zoom, pan and where things sit on the image |
| `map-markers.js` | Showing, selecting, placing, moving and removing markers |
| `map-form.js` | The Add marker form |
| `map-input.js` | Mouse and keyboard |
| `map-moments.js` | History strip, changing moment, the address bar |
| `layers.js` | The layer list and its checkboxes |
| `layer-editor.js` | Creating, renaming, ordering and deleting layers |
| `atlas.js` | Phone only: sheets, messages and pending changes |
| `atlas-gestures.js` | Phone only: touch |
| `atlas-labels.js` | Phone only: shared pins and names |
| `map.css`, `layers.css`, `history.css`, `atlas.css` | Styles for the map, layers, history and phone map |

## Words in the code
- `pin` is a marker's button on screen. `marker` is its stored data.
- A `point` is a date. A `moment` is a point with an image.
- Stored fields keep their older names, such as `pins` for a moment's markers. Renaming them would break saved worlds.

## Where data is kept
| Data | Place |
| --- | --- |
| Maps, layers and timeline | IndexedDB `inner-islands`, store `history`, key `world` |
| Pending changes, ideas and graph edits | Session storage, for one browser tab |

- The saved world has a version, now 3. Version 2 is upgraded when it opens.
- An unknown version is never overwritten. The page then works without saving and says so.
- If you change the saved shape, raise the version and add an upgrade.
- Layer order in the list stands for `map_layers.position`. A marker without a layer stores `null`.
- Use one tab at a time for editing. Two tabs overwrite each other.

## Changing something
1. Read the [Phase 3 rules](../../../tasks/phase-3/README.md) and the task.
2. Keep the order of the script tags. A file can only use what loaded before it.
3. If you change a shared map file, check both `map.html` and `atlas.html`.
4. Take new [screenshots](../screenshots.md) of screens that look different.
5. Update the guide of whatever changed: this one for code, the others for behaviour.
