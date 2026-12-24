// Starts the shared map controller on the web map and phone atlas.
worldStore.ready.then(() => {
  const atlas = $(".atlas");
  const sea = $(".sea");
  const panel = $(".popover");
  const add = $("#add-marker");
  const cursor = $("#cursor");
  const editor = $("#marker-form");
  const form = $("#marker-form form");
  const confirm = $("#confirm");
  const entries = new Map(Object.entries({...lore,...worldStore.entries}));

  const pins = new Map();
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const map = {
    atlas, sea, panel, add, cursor, editor, form, confirm, clamp,
    // map-view.js owns zoom, image dimensions and viewport offsets.
    scale: 1, left: 0, top: 0,
    width: null, height: null, ratio: null,
    viewportWidth: null, viewportHeight: null,
    // map-markers.js owns pins, entry lookup, selection and placement.
    entries, pins, layers: null,
    selected: null, moving: null, draft: null, recent: null, panBeforeCard: null,
    // map-input.js owns the active web pointer capture.
    drag: null,
    // map-moments.js owns the moment currently displayed.
    current: null,
  };

  Object.assign(map, bindMapView(map)); // Draw, pan, zoom and position cards.
  Object.assign(map, bindMapMarkers(map)); // Show cards and manage pins and placement.
  Object.assign(map, bindMapMarkerForm(map)); // Complete a placement or save a marker.
  Object.assign(map, bindMapInput(map)); // Bind pointer and keyboard input.
  Object.assign(map, bindMapMoments(map)); // Open moments and navigate history.

  const {fromAddress, begin, draw, reveal} = map;
  fromAddress().then(()=>{
    if (!map.current) return;
    if (params.has("place")) begin();
    new ResizeObserver(()=>{ draw(); reveal(); }).observe(atlas);
    document.fonts.ready.then(draw);
  });
});
