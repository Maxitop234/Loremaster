// The web map and phone atlas use this for entry search and marker form submission.
function bindMapMarkerForm(map) {
  const [createNew,link] = all("#mode button");
  const title = map.form.elements.title;
  const query = $("#link-entry input");
  let linked;
  function updateDraft() {
    const entry = title.disabled ? map.entries.get(linked) : {
      name:title.value.trim() || "New marker", kind:map.form.elements.kind.value
    };
    labelMarker(map.draft.pin,entry || {name:"New marker",kind:"Location"});
    map.position(map.draft.pin,map.draft);
    if (phone) phoneDraft(map.draft);
    else map.anchor(map.editor,map.draft.pin);
  }
  title.oninput = map.form.elements.kind.onchange = updateDraft;
  function results() {
    linked = null;
    updateDraft();
    const list = $("#results");
    list.replaceChildren();
    const text = query.value.trim().toLowerCase();
    for (const [key,entry] of map.entries) {
      if (!(entry.name + " " + entry.kind).toLowerCase().includes(text)) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.ariaPressed = "false";
      button.tabIndex = list.childElementCount ? -1 : 0;
      button.innerHTML = kindLabel(entry);
      button.prepend(entry.name);
      button.onkeydown = e => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        const next = e.key === "ArrowUp" ? button.previousElementSibling || query : button.nextElementSibling;
        next?.focus();
      };
      button.onclick = () => {
        linked = key;
        updateDraft();
        for (const row of list.children) {
          row.ariaPressed = String(row === button);
          row.tabIndex = row === button ? 0 : -1;
        }
        button.scrollIntoView({block:"nearest"});
      };
      list.append(button);
    }
    if (!list.childElementCount) list.innerHTML = "<p>No matches. Try another name or create a new entry.</p>";
    list.scrollTop = 0;
  }
  query.oninput = results;
  query.onkeydown = e => {
    if (e.key === "Escape") {
      e.preventDefault();
      map.editor.requestClose();
    } else if (e.key === "Enter" || e.key === "ArrowDown") {
      e.preventDefault();
      const first = $("#results button");
      first?.focus();
      if (e.key === "Enter") first?.click();
    }
  };
  function mode(existing) {
    link.ariaPressed = String(existing);
    createNew.ariaPressed = String(!existing);
    $("#new-entry").hidden = title.disabled = existing;
    $("#link-entry").hidden = !existing;
    if (existing) results();
    else updateDraft();
    (existing ? query : title).focus();
  }
  createNew.onclick = () => mode(false);
  link.onclick = () => mode(true);
  for (const kind of Object.keys(kinds)) map.form.elements.kind.add(new Option(kind));
  map.form.onsubmit = e => {
    e.preventDefault();
    const entity = linked;
    if (title.disabled && !entity) {
      query.setCustomValidity("Select an entity to link.");
      query.reportValidity();
      query.setCustomValidity("");
      return;
    }
    const entry = title.disabled ? null : {name:title.value.trim(),kind:map.form.elements.kind.value};
    const layer = map.form.elements.layer.value || null;
    const {pin,x,y} = map.draft;
    const marker = worldStore.addMarker(map.current,{x,y,entity,layer},entry);
    if (phone) pendingMapChange();
    if (entry) map.rememberEntry(marker.entity);
    map.editor.close();
    map.clearDraft();
    map.addPin(marker,pin);
    map.layers.render();
    map.applyLayers();
    if (phone) {
      map.rememberPin(pin);
      map.add.focus({preventScroll:true});
      mapToast(map.entries.get(marker.entity).name+" added");
      map.draw();
    } else map.show(pin);
  };

  function drop(x,y) {
    map.draftPlacement(x,y);
    map.setPlacement(false);
    if (phone && map.moving) {
      movePhoneMarker();
      return;
    }
    if (map.moving) {
      map.position(map.moving,map.draft);
      map.ask(map.moving);
      return;
    }
    map.previewPlacement();
    map.form.reset();
    map.form.elements.kind.value = "Location";
    map.layers.start();
    map.editor.showModal();
    mode(false);
  }

  function movePhoneMarker() {
    const marker = map.pins.get(map.moving);
    const before = {x:marker.x,y:marker.y};
    const moment = map.current;
    worldStore.moveMarker(moment,marker,map.draft);
    const change = pendingMapChange();
    map.rememberPin(map.moving);
    map.finishMove();
    map.atlas.focus({preventScroll:true});
    mapToast(map.entries.get(marker.entity).name+" moved",()=>{
      worldStore.moveMarker(moment,marker,before);
      pendingMapChange(change);
      map.atlas.focus({preventScroll:true});
      mapToast("Move undone");
      map.draw();
    });
    map.draw();
  }
  return {drop};
}
