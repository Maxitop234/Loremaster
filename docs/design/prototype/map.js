tide.ready.then(() => {
  const atlas = $(".atlas");
  const sea = $(".sea");
  const panel = $(".popover");
  const add = $("#add-marker");
  const cursor = $("#cursor");
  const editor = $("#marker-form");
  const form = $("#marker-form form");
  const confirm = $("#confirm");
  const entries = new Map(Object.entries({...lore,...tide.entries}));

  const pins = new Map();
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  let scale = 1, left = 0, top = 0;
  let selected, drag, moving, draft, recent, panBeforeCard;

  let width, height, ratio, current, viewportWidth, viewportHeight;
  // Resize the image plane. Pin tips use fractions of it, icons and labels use CSS pixels.
  const screenX = x => left + x*width*scale;
  const screenY = y => top + y*height*scale;
  function position(pin, {x,y}) {
    pin.style.left = x*100 + "%";
    pin.style.top = y*100 + "%";
    const px = screenX(x), py = screenY(y);
    pin.classList.toggle("flipped", !phone && py >= 0 && py < 44);
    const label = pin.querySelector("span");
    if (label) {
      label.hidden = px < 0 || px > atlas.clientWidth || py < 0 || py > atlas.clientHeight;
      label.classList.toggle("above", py > atlas.clientHeight-34);
      const half = label.offsetWidth/2 + 6;
      label.style.translate = clamp(px,half,atlas.clientWidth-half)-px + "px";
    }
  }

  function coordinates(x,y) {
    return {
      x:clamp((x-left)/(width*scale),0,1),
      y:clamp((y-top)/(height*scale),0,1)
    };
  }

  function minimumZoom() {
    return phone ? Math.min(1,atlas.clientWidth/width,atlas.clientHeight/height) : 1;
  }

  function draw() {
    if (!current) return;
    const {clientWidth:w, clientHeight:h} = atlas;
    const fit = typeof current.image==="string" ? Math.max : Math.min;
    const oldWidth = width, oldHeight = height;
    const fitted = phone && scale<1 && Math.abs(oldWidth*scale-viewportWidth)<0.01;
    height = fit(w/ratio,h);
    width = height*ratio;
    if (fitted) scale = minimumZoom();
    // Keep the same image point centred when the phone keyboard opens or closes.
    if (phone && oldWidth && (viewportWidth!==w || viewportHeight!==h)) {
      left = w/2+(left-viewportWidth/2)*width/oldWidth;
      top = h/2+(top-viewportHeight/2)*height/oldHeight;
    } else if (oldWidth && oldWidth!==width) {
      left = w/2+(left-w/2)*width/oldWidth;
      top = h/2+(top-h/2)*height/oldHeight;
    }
    viewportWidth = w;
    viewportHeight = h;
    // A little travel past the edge lets a thumb reach a pin under a control.
    function bound(offset,gap,extent) {
      if (!phone) return gap>0 ? gap/2 : clamp(offset,gap,0);
      if (selected) return clamp(offset,Math.min(gap,0)-extent,Math.max(gap,0)+64);
      const padding = Math.min(extent===h ? 174 : 72, Math.max(0,extent-gap-48));
      return clamp(offset,Math.min(gap,0)-padding,Math.max(gap,0)+padding);
    }
    left = bound(left,w-width*scale,w);
    top = bound(top,h-height*scale,h);
    if (draft && !moving) {
      left += clamp(screenX(draft.x),0,w)-screenX(draft.x);
      top += clamp(screenY(draft.y),0,h)-screenY(draft.y);
    }
    sea.style.width = width*scale+"px";
    sea.style.height = height*scale+"px";
    sea.style.transform = "translate(" + left + "px," + top + "px)";
    $("#percent").value = Math.round(scale*100) + "%";
    for (const [pin,point] of pins) position(pin, pin === moving && draft ? draft : point);
    if (draft?.pin && !moving) position(draft.pin, draft);
    if (!cursor.hidden) aim(cursor.offsetLeft,cursor.offsetTop);
    if (phone) {
      phoneZoom(scale,minimumZoom());
      phoneLabels(pins,selected || recent);
      return;
    }
    if (!panel.hidden) anchor(panel, selected);
    if (editor.open) anchor(editor, draft.pin);
    if (confirm.open) anchor(confirm, moving || selected);
  }

  function zoom(next, x = atlas.clientWidth/2, y = atlas.clientHeight/2) {
    dismiss();
    next = clamp(next,minimumZoom(),phone ? Math.max(6,atlas.clientHeight/height,atlas.clientWidth/width) : 4);
    left = x - (x-left)*next/scale;
    top = y - (y-top)*next/scale;
    scale = next;
    if (scale===1 || (phone && scale===minimumZoom())) {
      left = (atlas.clientWidth-width*scale)/2;
      top = (atlas.clientHeight-height*scale)/2;
    }
    draw();
  }
  atlas.addEventListener("wheel", e => {
    e.preventDefault();
    if (drag || !e.deltaY) return;
    const box = atlas.getBoundingClientRect();
    const delta = e.deltaMode ? e.deltaY*16 : e.deltaY;
    zoom(scale*Math.exp(-clamp(delta,-240,240)*0.002), e.clientX-box.left, e.clientY-box.top);
  }, {passive:false});
  for (const button of all("[data-zoom]")) {
    button.onclick = () => zoom(scale * 1.25**Number(button.dataset.zoom));
  }
  $("#reset").onclick = () => zoom(phone && scale===1 ? minimumZoom() : 1);

  // Place the card on the side with room, keeping it inside the chart at the edges.
  function anchor(card, pin) {
    if (phone) return;
    const box = atlas.getBoundingClientRect();
    const rect = pin.getBoundingClientRect();
    const fixed = card !== panel;
    const x = rect.left + rect.width/2 - box.left;
    const y = rect.top + rect.height/2 - box.top;
    if (card === editor) {
      // A free rectangle can slide until it meets a chart or marker edge.
      const w = card.offsetWidth, h = card.offsetHeight;
      const bounds = el => el.getBoundingClientRect();
      const draftBoxes = [rect,bounds(pin.querySelector("span"))];
      const visible = [...pins.keys()].filter(p => !p.hidden);
      const heads = visible.map(bounds);
      const names = visible.map(p => bounds(p.querySelector("span")));
      const xs = [box.left+12,box.right-w-12], ys = [box.top+12,box.bottom-h-12,
        clamp(y+box.top-h/2,box.top+12,box.bottom-h-12)];
      for (const r of [...draftBoxes,...heads,...names]) {
        xs.push(r.right+12,r.left-w-12);
        ys.push(r.bottom+12,r.top-h-12);
      }
      let best;
      for (const left of xs) for (const top of ys) {
        if (left < box.left+10 || left+w > box.right-10 || top < box.top+10 || top+h > box.bottom-10) continue;
        const overlaps = r => left < r.right+6 && left+w > r.left-6 && top < r.bottom+6 && top+h > r.top-6;
        if (draftBoxes.some(overlaps)) continue;
        // Keep pin icons clear first, then labels, then minimise distance.
        const cost = heads.filter(overlaps).length*(names.length+1) + names.filter(overlaps).length;
        const distance = Math.hypot(left+w/2-x-box.left,top+h/2-y-box.top);
        if (!best || cost < best.cost || (cost === best.cost && distance < best.distance)) {
          best = {left,top,cost,distance};
        }
      }
      if (best) {
        card.style.left = best.left + "px";
        card.style.top = best.top + "px";
        return;
      }
    }
    const side = x + card.offsetWidth + 48 < box.width ? x+36 : x-card.offsetWidth-36;
    card.style.left = (fixed ? box.left : 0) + clamp(side,12,box.width-card.offsetWidth-12) + "px";
    card.style.top = (fixed ? box.top : 0) + clamp(y-card.offsetHeight/2,12,box.height-card.offsetHeight-12) + "px";
  }

  function dismiss() {
    if (!selected) return;
    selected.ariaPressed = "false";
    panel.hidden = true;
    selected = null;
    if (phone) {
      if (panBeforeCard) ({left,top} = panBeforeCard);
      draw();
    }
  }
  function closePanel() {
    const pin = selected;
    dismiss();
    pin.focus({preventScroll:true});
  }
  $(".popover .icon").onclick = closePanel;
  function show(pin) {
    dismiss();
    selected = pin;
    pin.ariaPressed = "true";
    const {entity,layer} = pins.get(pin);
    const entry = entries.get(entity);
    const image = $(".popover img");
    image.hidden = !entry.art;
    if (entry.art) image.src = "art/" + entry.art + ".webp";
    $("#pin-info").innerHTML = kindLabel(entry);
    layers.card(layer);
    $("#pin-title").textContent = entry.name;
    $("#open-entry").textContent = "Open " + entry.kind.toLowerCase();
    panel.hidden = false;
    if (phone) {
      clearMapToast();
      panBeforeCard = pin.classList.contains("outside") ? null : {left,top};
      const point = pins.get(pin);
      left = atlas.clientWidth/2-width*scale*point.x;
      top = (atlas.clientHeight-panel.offsetHeight)/2-height*scale*point.y;
      draw();
    } else anchor(panel,pin);
    $("#open-entry").focus({preventScroll:true});
  }

  $("#open-entry").onclick = () => {
    const {entity} = pins.get(selected);
    if (Object.hasOwn(lore,entity)) return preview(entity);
    const entry = entries.get(entity);
    $("#peek>div").innerHTML = kindLabel(entry) + '<h2 id="peek-title"></h2><p contenteditable="plaintext-only"></p>';
    $("#peek-title").textContent = entry.name;
    const body = $("#peek p");
    body.textContent = entry.body;
    body.oninput = () => { entry.body = body.innerText; tide.save(); };
    const original = entry.body;
    if (phone) peek.addEventListener("close",()=>{ if (entry.body!==original) pendingMapChange(); },{once:true});
    peek.showModal();
    body.focus();
  };

  function marker(point) {
    const pin = document.createElement("button");
    pin.className = "marker";
    sea.append(pin);
    position(pin,point);
    return pin;
  }
  function savePin(point, pin = marker(point)) {
    const {entity} = point;
    labelMarker(pin,entries.get(entity));
    pins.set(pin,point);
    pin.hidden = !tide.shown(point.layer);
    pin.dataset.pin = entity;
    if (phone) pin.dataset.name = pin.ariaLabel;
    pin.ariaPressed = "false";
    position(pin,point);
    pin.onfocus = () => {
      if (!pin.matches(":focus-visible") || drag) return;
      if (selected && selected !== pin) dismiss();
      const rect = pin.getBoundingClientRect(), box = atlas.getBoundingClientRect();
      if (rect.left < box.left || rect.right > box.right || rect.top < box.top || rect.bottom > box.bottom) {
        left = box.width/2-width*point.x*scale;
        top = box.height/2-height*point.y*scale;
        draw();
      }
    };
  }
  function updateRoute() {
    $(".route").style.display = current.image===tide.chart && tide.shown("route") ? "" : "none";
  }
  function applyLayers() {
    updateRoute();
    for (const [pin,point] of pins) {
      pin.hidden = !tide.shown(point.layer);
      if (pin.hidden) pin.querySelector(".count")?.remove();
    }
    if (selected?.hidden) {
      dismiss();
      if (document.activeElement===document.body) atlas.focus({preventScroll:true});
    }
    if (selected) layers.card(pins.get(selected).layer);
    draw();
    if (phone && $("#options").open) $("#layers").dispatchEvent(new Event("layers-updated"));
  }
  const layers = mapLayers({moment:()=>current,selected:()=>pins.get(selected),refresh:applyLayers});

  function setPlacement(active) {
    $("#vacant").hidden = active || !!draft || !!pins.size;
    cursor.hidden = $("#placement").hidden = !active;
    if (!phone) $("#layers").hidden = active;
    sea.classList.toggle("placing",active);
    add.ariaPressed = String(active && !moving);
    if (phone) draw();
    if (active) atlas.setAttribute("aria-describedby","placement");
    else atlas.removeAttribute("aria-describedby");
  }
  function aim(x,y) {
    cursor.style.left = clamp(x,Math.max(0,left),Math.min(atlas.clientWidth,left+width*scale)) + "px";
    cursor.style.top = clamp(y,Math.max(0,top),Math.min(atlas.clientHeight,top+height*scale)) + "px";
  }
  function begin(pin) {
    if (!current) return;
    dismiss();
    moving = pin;
    if (phone) {
      clearMapToast();
      $("#placement span").textContent = pin
        ? "Move "+entries.get(pins.get(pin).entity).name+" · Tap a spot or drag the map."
        : "Tap a spot or drag the map to aim.";
      $("#use-spot").textContent = pin ? "Move here" : "Use this spot";
    }
    setPlacement(true);
    if (pin) {
      const {x,y} = pins.get(pin);
      aim(screenX(x),screenY(y));
    } else aim(atlas.clientWidth/2,atlas.clientHeight/2);
    if (phone) draw();
    atlas.focus({preventScroll:true});
  }
  function cancel() {
    if (moving) position(moving,pins.get(moving));
    else draft?.pin.remove();
    draft = null;
    setPlacement(false);
    const target = moving || selected || add;
    moving = null;
    if (phone) draw();
    target.focus({preventScroll:true});
  }
  add.onclick = () => cursor.hidden ? begin() : cancel();
  $("#move").onclick = () => begin(selected);
  $("#placement button").onclick = cancel;
  for (const dialog of [editor,confirm]) {
    dialog.oncancel = e => {
      e.preventDefault();
      dialog.close();
      cancel();
    };
    dialog.querySelector(".outline").onclick = () => dialog.requestClose();
  }

  function ask(pin, removing = false) {
    const name = entries.get(pins.get(pin).entity).name;
    $("#confirm-title").textContent = removing ? "Remove marker?" : "Move marker?";
    $("#confirm p").textContent = removing ? name + " will stay in your world." : "Move " + name + " here?";
    const action = $("#confirm .primary");
    action.textContent = removing ? "Remove from map" : "Confirm move";
    action.onclick = () => {
      confirm.close();
      if (removing) {
        dismiss();
        tide.removeMarker(current,pins.get(pin));
        layers.render();
        pins.delete(pin);
        pin.remove();
        atlas.focus();
      } else {
        tide.moveMarker(current,pins.get(pin),draft);
        draft = moving = null;
        show(pin);
      }
      if (phone) pendingMapChange();
      $("#vacant").hidden = !!pins.size;
      if (phone) draw();
    };
    confirm.showModal();
    anchor(confirm,pin);
  }
  $("#remove").onclick = () => ask(selected,true);

  const [createNew,link] = all("#mode button");
  const title = form.elements.title;
  const query = $("#link-entry input");
  let linked;
  function updateDraft() {
    const entry = title.disabled ? entries.get(linked) : {
      name:title.value.trim() || "New marker", kind:form.elements.kind.value
    };
    labelMarker(draft.pin,entry || {name:"New marker",kind:"Location"});
    position(draft.pin,draft);
    if (phone) phoneDraft(draft);
    else anchor(editor,draft.pin);
  }
  title.oninput = form.elements.kind.onchange = updateDraft;
  function results() {
    linked = null;
    updateDraft();
    const list = $("#results");
    list.replaceChildren();
    const text = query.value.trim().toLowerCase();
    for (const [key,entry] of entries) {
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
      editor.requestClose();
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
  for (const kind of Object.keys(kinds)) form.elements.kind.add(new Option(kind));
  form.onsubmit = e => {
    e.preventDefault();
    let entity = linked;
    if (title.disabled && !entity) {
      query.setCustomValidity("Select an entity to link.");
      query.reportValidity();
      query.setCustomValidity("");
      return;
    }
    const entry = title.disabled ? null : {name:title.value.trim(),kind:form.elements.kind.value};
    const layer = form.elements.layer.value || null;
    const {pin,x,y} = draft;
    const point = tide.addMarker(current,{x,y,entity,layer},entry);
    if (phone) pendingMapChange();
    if (entry) entries.set(point.entity,tide.entries[point.entity]);
    editor.close();
    draft = null;
    savePin(point,pin);
    layers.render();
    applyLayers();
    if (phone) {
      recent = pin;
      add.focus({preventScroll:true});
      mapToast(entries.get(point.entity).name+" added");
      draw();
    } else show(pin);
  };

  function drop(x,y) {
    draft = coordinates(x,y);
    setPlacement(false);
    if (phone && moving) {
      const point = pins.get(moving);
      const before = {x:point.x,y:point.y};
      const moment = current;
      tide.moveMarker(moment,point,draft);
      const change = pendingMapChange();
      recent = moving;
      draft = moving = null;
      atlas.focus({preventScroll:true});
      mapToast(entries.get(point.entity).name+" moved",()=>{
        tide.moveMarker(moment,point,before);
        pendingMapChange(change);
        atlas.focus({preventScroll:true});
        mapToast("Move undone");
        draw();
      });
      draw();
      return;
    }
    if (moving) {
      position(moving,draft);
      ask(moving);
      return;
    }
    draft.pin = marker(draft);
    draft.pin.ariaPressed = "true";
    form.reset();
    form.elements.kind.value = "Location";
    layers.start();
    editor.showModal();
    mode(false);
  }

  if (phone) {
    phoneMap({
      pins,entries,show,dismiss,zoom,draw,
      aim(x,y) { aim(x,y); draw(); },
      scale:()=>scale,
      pan(dx,dy,pinch) {
        if (pinch && scale===minimumZoom()) return;
        left+=dx; top+=dy; draw();
      },
      place() { drop(cursor.offsetLeft,cursor.offsetTop); }
    });
  } else mouseMap();

  function mouseMap() {
    // Keep the grab offset so grabbing the head of a pin never moves its tip on click.
    sea.onpointerdown = e => {
      if (!current || e.button !== 0 || drag) return;
      const pin = cursor.hidden && e.target.closest(".marker");
      const target = pin || sea;
      target.setPointerCapture(e.pointerId);
      drag = {target,pin,x:e.clientX,y:e.clientY,left,top};
    };
    sea.onpointermove = e => {
      if (!drag || !drag.target.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
      if (!drag.moved && Math.hypot(dx,dy) < 4) return;
      dismiss();
      drag.moved = true;
      sea.classList.add("grabbing");
      if (drag.pin) {
        const {x,y} = pins.get(drag.pin);
        drag.pin.classList.add("dragging");
        drag.px = clamp(screenX(x)+dx,0,atlas.clientWidth);
        drag.py = clamp(screenY(y)+dy,0,atlas.clientHeight);
        position(drag.pin,coordinates(drag.px,drag.py));
      } else {
        left = drag.left+dx;
        top = drag.top+dy;
        draw();
      }
    };
    sea.onlostpointercapture = () => {
      if (!drag) return;
      endDrag();
      draw();
    };
    sea.onpointerup = e => {
      if (!drag || !drag.target.hasPointerCapture(e.pointerId)) return;
      const {pin,px,py,moved} = drag;
      endDrag();
      if (moved) {
        if (!pin) return;
        moving = pin;
        drop(px,py);
      } else if (!cursor.hidden) {
        const box = atlas.getBoundingClientRect();
        drop(e.clientX-box.left,e.clientY-box.top);
      } else if (pin) show(pin);
      else dismiss();
    };
  }
  function endDrag() {
    sea.classList.remove("grabbing");
    drag.target.classList.remove("dragging");
    drag = null;
  }
  if (!phone) sea.onclick = e => {
    const pin = e.target.closest(".marker");
    if (!e.detail && pin && cursor.hidden) show(pin);
  };

  $("#shortcuts").onclick = () => $("#keys").showModal();
  const arrows = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || $("dialog[open], :popover-open")) return;
    if (!current || e.target.matches("input:not([type=checkbox]),textarea,select,[contenteditable]")) return;
    if (e.key==="[" || e.key==="]") {
      e.preventDefault();
      step(e.key==="[" ? -1:1);
      return;
    }
    if (e.key === "Escape") {
      if (drag) {
        endDrag();
        draw();
      } else if (!cursor.hidden) cancel();
      else if (selected) closePanel();
      return;
    }
    if (drag) return;
    if (e.key === "+" || e.key === "=") zoom(scale*1.25);
    else if (e.key === "-") zoom(scale/1.25);
    else if (e.key === "0") zoom(1);
    else if (e.key.toLowerCase() === "m" && !e.repeat) add.click();
    else if (e.key === "Enter" && !cursor.hidden && (phone ? e.target===atlas : atlas.contains(e.target))) {
      drop(cursor.offsetLeft,cursor.offsetTop);
    } else if (Object.hasOwn(arrows,e.key)) {
      const [dx,dy] = arrows[e.key];
      if (e.shiftKey && cursor.hidden && pins.has(e.target)) begin(e.target);
      if (!cursor.hidden) {
        aim(cursor.offsetLeft+dx*12,cursor.offsetTop+dy*12);
        if (phone) draw();
        atlas.focus();
      } else {
        dismiss();
        left -= dx*48;
        top -= dy*48;
        draw();
      }
    } else return;
    e.preventDefault();
  });

  const stops = $("#stops"), [back,next] = all(".turn");
  if (phone) atlas.insertAdjacentHTML("beforeend",'<span id="vacant" role="status" hidden>No markers yet</span>');
  else {
    atlas.insertAdjacentHTML("beforeend",'<button class="outline" id="vacant" hidden>No markers yet · Add marker</button>');
    $("#vacant").onclick = () => begin();
  }
  function scrollCue() {
    stops.classList.toggle("more-left",stops.scrollLeft>1);
    stops.classList.toggle("more-right",stops.scrollLeft+stops.clientWidth<stops.scrollWidth-1);
  }
  stops.onscroll = scrollCue;
  stops.addEventListener("wheel",e=>{
    if (e.ctrlKey || Math.abs(e.deltaX)>=Math.abs(e.deltaY) || stops.scrollWidth<=stops.clientWidth) return;
    e.preventDefault();
    stops.scrollLeft += e.deltaY*(e.deltaMode===1?16:1);
  },{passive:false});
  function reveal() {
    if (phone) return;
    const active = $("#stops [aria-current]");
    stops.scrollLeft = active.offsetLeft+(active.offsetWidth-stops.clientWidth)/2;
    scrollCue();
  }
  function strip() {
    const list = tide.moments();
    back.disabled = current===list[0];
    next.disabled = current===list.at(-1);
    const title = $("#folio strong");
    title.textContent = title.title = current.name;
    $(phone ? "#when" : "#folio span").textContent = tide.snapshotDate(current);
    if (phone) {
      $("#era").textContent = tide.era(current);
      $("#folio").ariaLabel = current.name+", "+tide.snapshotDate(current)+", "+tide.era(current)+". Map history";
      $("#announcement").textContent = $("#folio").ariaLabel;
    }
    stops.replaceChildren();
    let group;
    for (const [i,p] of list.entries()) {
      if (!i || tide.era(list[i-1])!==tide.era(p)) {
        group = document.createElement("div");
        group.innerHTML = "<small>"+tide.era(p)+"</small>";
        group.style.setProperty("--count",list.filter(m=>tide.era(m)===tide.era(p)).length);
        stops.append(group);
      }
      const button = document.createElement("button");
      button.innerHTML = "<i></i>"+tide.snapshotDate(p);
      if (phone) {
        const name = document.createElement("strong");
        name.textContent = p.name;
        button.prepend(name);
      }
      button.title = button.ariaLabel = p.name+", "+tide.snapshotDate(p);
      if (p===current) button.setAttribute("aria-current","date");
      else if (!phone) button.tabIndex = -1;
      button.onclick = () => { if (phone) $("#dates").close(); openMoment(p); };
      group.append(button);
    }
    reveal();
  }
  async function discard() {
    if (draft || moving || !cursor.hidden || drag?.pin) {
      if (!await confirmChange(moving || drag?.pin ? "Discard move?" : "Discard marker?",
        "Your unfinished changes on this map will be lost.","Discard","Keep editing")) {
        if (!editor.open && !confirm.open) atlas.focus({preventScroll:true});
        return false;
      }
      editor.close();
      confirm.close();
      cancel();
    }
    if (drag) endDrag();
    dismiss();
    return true;
  }
  function address(p,replace) {
    const url = new URL(location.href);
    url.searchParams.set("moment",p.id);
    url.searchParams.delete("place");
    history[replace?"replaceState":"pushState"](null,"",url);
  }
  let request = 0;
  async function openMoment(p,replace=false) {
    if (!p) return;
    const version = ++request;
    const image = new Image();
    image.src = tide.source(p.image);
    await image.decode();
    if (version!==request) return;
    const focus = $("#history").contains(document.activeElement) || sea.contains(document.activeElement) || panel.contains(document.activeElement);
    layers.closeAll();
    if (!await discard()) return address(current,true);
    $(".sea[inert]")?.remove();
    const fade = current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const old = fade && sea.cloneNode(true);
    const reset = ratio!==image.naturalWidth/image.naturalHeight;
    ratio = image.naturalWidth/image.naturalHeight;
    if (phone) clearMapToast();
    recent = null;
    current = p;
    sea.hidden = false;
    address(p,replace);
    $(".chart").src = image.src;
    layers.render();
    updateRoute();
    for (const pin of pins.keys()) pin.remove();
    pins.clear();
    for (const point of p.pins) savePin(point);
    $("#vacant").hidden = !!pins.size;
    if (reset) {
      scale = 1;
      draw();
      zoom(1);
    } else draw();
    if (old) {
      old.setAttribute("aria-hidden","true");
      old.inert = true;
      old.querySelectorAll(".marker,.route").forEach(el=>el.remove());
      sea.after(old);
      old.animate({opacity:[1,0]},180).onfinish = () => old.remove();
    }
    strip();
    if (focus) $(phone ? "#folio" : "#stops [aria-current]").focus({preventScroll:true});
  }
  function step(delta) {
    const list = tide.moments();
    openMoment(list[list.indexOf(current)+delta]);
  }
  back.onclick = () => step(-1);
  next.onclick = () => step(1);
  $("#history").onkeydown = e=>{
    const list = tide.moments();
    if (e.key==="Home") openMoment(list[0]);
    else if (e.key==="End") openMoment(list.at(-1));
    else if (e.key.startsWith("Arrow")) step(/Left|Up/.test(e.key)?-1:1);
    else return;
    e.stopPropagation();
    e.preventDefault();
  };
  async function compose(edit) {
    if (phone) $("#dates").close();
    if (!await discard()) return;
    composePoint(p=>{
      if (phone) pendingMapChange();
      openMoment(p,edit);
    },edit ? current : null);
  }
  $("#new-moment").onclick = () => compose(false);
  $(phone ? "#edit-moment" : "#folio button").onclick = () => compose(true);
  function fromAddress() {
    const id = new URLSearchParams(location.search).get("moment");
    const list = tide.moments();
    if (id && !tide.find(id)?.image) {
      if (phone) {
        notify("No map for this point. Choose a moment.");
        return openMoment(list[0],true);
      }
      location.replace("time.html?point="+encodeURIComponent(id)+"&theme="+html.dataset.theme);
      return Promise.resolve();
    }
    return openMoment(tide.find(id) || list.find(p=>p.id==="0") || list[0],true);
  }
  window.onpopstate = fromAddress;
  fromAddress().then(()=>{
    if (!current) return;
    if (params.has("place")) begin();
    new ResizeObserver(()=>{ draw(); reveal(); }).observe(atlas);
    document.fonts.ready.then(draw);
  });
});
