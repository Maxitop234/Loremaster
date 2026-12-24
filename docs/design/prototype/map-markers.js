// The web map and phone atlas use this for marker cards, selection, placement and removal.
function bindMapMarkers(map) {
  function dismiss() {
    if (!map.selected) return;
    map.selected.ariaPressed = "false";
    map.panel.hidden = true;
    map.selected = null;
    if (phone) {
      if (map.panBeforeCard) map.panTo(map.panBeforeCard.left,map.panBeforeCard.top);
      else map.draw();
    }
  }
  function closePanel() {
    const pin = map.selected;
    dismiss();
    pin.focus({preventScroll:true});
  }
  $(".popover .icon").onclick = closePanel;
  function show(pin) {
    dismiss();
    map.selected = pin;
    pin.ariaPressed = "true";
    const {entity,layer} = map.pins.get(pin);
    const entry = map.entries.get(entity);
    const image = $(".popover img");
    image.hidden = !entry.art;
    if (entry.art) image.src = "art/" + entry.art + ".webp";
    $("#pin-info").innerHTML = kindLabel(entry);
    map.layers.card(layer);
    $("#pin-title").textContent = entry.name;
    $("#open-entry").textContent = "Open " + entry.kind.toLowerCase();
    map.panel.hidden = false;
    if (phone) {
      clearMapToast();
      map.panBeforeCard = pin.classList.contains("outside") ? null : {left: map.left,top: map.top};
      const marker = map.pins.get(pin);
      const left = map.atlas.clientWidth/2-map.width*map.scale*marker.x;
      const top = (map.atlas.clientHeight-map.panel.offsetHeight)/2-map.height*map.scale*marker.y;
      map.panTo(left,top);
    } else map.anchor(map.panel,pin);
    $("#open-entry").focus({preventScroll:true});
  }

  $("#open-entry").onclick = () => {
    const {entity} = map.pins.get(map.selected);
    if (Object.hasOwn(lore,entity)) return preview(entity);
    const entry = map.entries.get(entity);
    $("#peek>div").innerHTML = kindLabel(entry) + '<h2 id="peek-title"></h2><p contenteditable="plaintext-only"></p>';
    $("#peek-title").textContent = entry.name;
    const body = $("#peek p");
    body.textContent = entry.body;
    body.oninput = () => { entry.body = body.innerText; worldStore.save(); };
    const original = entry.body;
    if (phone) peek.addEventListener("close",()=>{ if (entry.body!==original) pendingMapChange(); },{once:true});
    peek.showModal();
    body.focus();
  };

  function createPin(marker) {
    const pin = document.createElement("button");
    pin.className = "marker";
    map.sea.append(pin);
    map.position(pin,marker);
    return pin;
  }
  function addPin(marker, pin = createPin(marker)) {
    const {entity} = marker;
    labelMarker(pin,map.entries.get(entity));
    map.pins.set(pin,marker);
    pin.hidden = !worldStore.shown(marker.layer);
    pin.dataset.pin = entity;
    if (phone) pin.dataset.name = pin.ariaLabel;
    pin.ariaPressed = "false";
    map.position(pin,marker);
    pin.onfocus = () => {
      if (!pin.matches(":focus-visible") || map.drag) return;
      if (map.selected && map.selected !== pin) dismiss();
      const rect = pin.getBoundingClientRect(), box = map.atlas.getBoundingClientRect();
      if (rect.left < box.left || rect.right > box.right || rect.top < box.top || rect.bottom > box.bottom) {
        map.panTo(box.width/2-map.width*marker.x*map.scale,box.height/2-map.height*marker.y*map.scale);
      }
    };
  }
  function replacePins(markers) {
    for (const pin of map.pins.keys()) pin.remove();
    map.pins.clear();
    for (const marker of markers) addPin(marker);
  }

  function rememberEntry(entity) {
    map.entries.set(entity,worldStore.entries[entity]);
  }

  function updateRoute() {
    $(".route").style.display = map.current.image===worldStore.chart && worldStore.shown("route") ? "" : "none";
  }
  function applyLayers() {
    updateRoute();
    for (const [pin,marker] of map.pins) {
      pin.hidden = !worldStore.shown(marker.layer);
      if (pin.hidden) pin.querySelector(".count")?.remove();
    }
    if (map.selected?.hidden) {
      dismiss();
      if (document.activeElement===document.body) map.atlas.focus({preventScroll:true});
    }
    if (map.selected) map.layers.card(map.pins.get(map.selected).layer);
    map.draw();
    if (phone && $("#options").open) $("#layers").dispatchEvent(new Event("layers-updated"));
  }
  map.layers = mapLayers({moment:()=>map.current,selected:()=>map.pins.get(map.selected),refresh:applyLayers});

  function setPlacement(active) {
    $("#vacant").hidden = active || !!map.draft || !!map.pins.size;
    map.cursor.hidden = $("#placement").hidden = !active;
    if (!phone) $("#layers").hidden = active;
    map.sea.classList.toggle("placing",active);
    map.add.ariaPressed = String(active && !map.moving);
    if (phone) map.draw();
    if (active) map.atlas.setAttribute("aria-describedby","placement");
    else map.atlas.removeAttribute("aria-describedby");
  }
  function aim(x,y) {
    const right = Math.min(map.atlas.clientWidth,map.left+map.width*map.scale);
    const bottom = Math.min(map.atlas.clientHeight,map.top+map.height*map.scale);
    map.cursor.style.left = map.clamp(x,Math.max(0,map.left),right) + "px";
    map.cursor.style.top = map.clamp(y,Math.max(0,map.top),bottom) + "px";
  }
  function begin(pin) {
    if (!map.current) return;
    dismiss();
    trackMove(pin);
    if (phone) {
      clearMapToast();
      $("#placement span").textContent = pin
        ? "Move "+map.entries.get(map.pins.get(pin).entity).name+" · Tap a spot or drag the map."
        : "Tap a spot or drag the map to aim.";
      $("#use-spot").textContent = pin ? "Move here" : "Use this spot";
    }
    setPlacement(true);
    if (pin) {
      const {x,y} = map.pins.get(pin);
      aim(map.screenX(x),map.screenY(y));
    } else aim(map.atlas.clientWidth/2,map.atlas.clientHeight/2);
    if (phone) map.draw();
    map.atlas.focus({preventScroll:true});
  }
  function trackMove(pin) {
    map.moving = pin;
  }

  function draftPlacement(x,y) {
    map.draft = map.coordinates(x,y);
  }

  function previewPlacement() {
    map.draft.pin = createPin(map.draft);
    map.draft.pin.ariaPressed = "true";
  }

  function clearDraft() {
    map.draft = null;
  }

  function rememberPin(pin) {
    map.recent = pin;
  }

  function finishMove() {
    clearDraft();
    trackMove(null);
  }

  function cancel() {
    if (map.moving) map.position(map.moving,map.pins.get(map.moving));
    else map.draft?.pin.remove();
    map.draft = null;
    setPlacement(false);
    const target = map.moving || map.selected || map.add;
    map.moving = null;
    if (phone) map.draw();
    target.focus({preventScroll:true});
  }
  map.add.onclick = () => map.cursor.hidden ? begin() : cancel();
  $("#move").onclick = () => begin(map.selected);
  $("#placement button").onclick = cancel;
  for (const dialog of [map.editor,map.confirm]) {
    dialog.oncancel = e => {
      e.preventDefault();
      dialog.close();
      cancel();
    };
    dialog.querySelector(".outline").onclick = () => dialog.requestClose();
  }

  function ask(pin, removing = false) {
    const name = map.entries.get(map.pins.get(pin).entity).name;
    $("#confirm-title").textContent = removing ? "Remove marker?" : "Move marker?";
    $("#confirm p").textContent = removing ? name + " will stay in your world." : "Move " + name + " here?";
    const action = $("#confirm .primary");
    action.textContent = removing ? "Remove from map" : "Confirm move";
    action.onclick = () => {
      map.confirm.close();
      if (removing) {
        dismiss();
        worldStore.removeMarker(map.current,map.pins.get(pin));
        map.layers.render();
        map.pins.delete(pin);
        pin.remove();
        map.atlas.focus();
      } else {
        worldStore.moveMarker(map.current,map.pins.get(pin),map.draft);
        finishMove();
        show(pin);
      }
      if (phone) pendingMapChange();
      $("#vacant").hidden = !!map.pins.size;
      if (phone) map.draw();
    };
    map.confirm.showModal();
    map.anchor(map.confirm,pin);
  }
  $("#remove").onclick = () => ask(map.selected,true);
  return {show, dismiss, closePanel, addPin, replacePins, rememberEntry, updateRoute, applyLayers,
    aim, begin, cancel, setPlacement, ask, trackMove, draftPlacement, previewPlacement, clearDraft,
    rememberPin, finishMove};
}
