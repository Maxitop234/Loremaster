(() => {
  const atlas = $(".atlas");
  const sea = $(".sea");
  const panel = $(".popover");
  const add = $("#add-marker");
  const cursor = $("#cursor");
  const editor = $("#marker-form");
  const form = $("#marker-form form");
  const confirm = $("#confirm");
  const entries = new Map(Object.entries(lore));
  const layers = new Map(all("[data-layer]").map(input => [input.dataset.layer, input]));
  const pins = new Map();
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  let scale = 1, left = 0, top = 0;
  let selected, drag, moving, draft;

  // Resize the image plane. Pin tips use fractions of it, icons and labels use CSS pixels.
  const screenX = x => left + x*atlas.clientWidth*scale;
  const screenY = y => top + y*atlas.clientHeight*scale;
  function position(pin, {x,y}) {
    pin.style.left = x*100 + "%";
    pin.style.top = y*100 + "%";
    const px = screenX(x), py = screenY(y);
    pin.classList.toggle("flipped", py >= 0 && py < 44);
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
      x:clamp((x-left)/(atlas.clientWidth*scale),0,1),
      y:clamp((y-top)/(atlas.clientHeight*scale),0,1)
    };
  }

  function draw() {
    const {clientWidth:w, clientHeight:h} = atlas;
    left = clamp(left,w*(1-scale),0);
    top = clamp(top,h*(1-scale),0);
    if (draft && !moving) {
      left += clamp(screenX(draft.x),0,w)-screenX(draft.x);
      top += clamp(screenY(draft.y),0,h)-screenY(draft.y);
    }
    sea.style.width = sea.style.height = scale*100 + "%";
    sea.style.transform = "translate(" + left + "px," + top + "px)";
    $("#percent").value = Math.round(scale*100) + "%";
    for (const [pin,point] of pins) position(pin, pin === moving && draft ? draft : point);
    if (draft && !moving) position(draft.pin, draft);
    if (!cursor.hidden) aim(cursor.offsetLeft,cursor.offsetTop);
    if (!panel.hidden) anchor(panel, selected);
    if (editor.open) anchor(editor, draft.pin);
    if (confirm.open) anchor(confirm, moving || selected);
  }

  function zoom(next, x = atlas.clientWidth/2, y = atlas.clientHeight/2) {
    dismiss();
    next = clamp(next,1,4);
    left = x - (x-left)*next/scale;
    top = y - (y-top)*next/scale;
    scale = next;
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
  $("#reset").onclick = () => zoom(1);

  // Place the card on the side with room, keeping it inside the chart at the edges.
  function anchor(card, pin) {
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
    $("#pin-info").append(layers.get(layer).parentElement.textContent);
    $("#pin-title").textContent = entry.name;
    $("#open-entry").textContent = "Open " + entry.kind.toLowerCase();
    panel.hidden = false;
    anchor(panel,pin);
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
    body.oninput = () => entry.body = body.innerText;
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
    pin.dataset.pin = entity;
    pin.ariaPressed = "false";
    position(pin,point);
    pin.onfocus = () => {
      if (!pin.matches(":focus-visible") || drag) return;
      if (selected && selected !== pin) dismiss();
      const rect = pin.getBoundingClientRect(), box = atlas.getBoundingClientRect();
      if (rect.left < box.left || rect.right > box.right || rect.top < box.top || rect.bottom > box.bottom) {
        left = box.width*(0.5-point.x*scale);
        top = box.height*(0.5-point.y*scale);
        draw();
      }
    };
  }
  for (const [id,input] of layers) {
    form.elements.layer.add(new Option(input.parentElement.textContent,id));
    input.onchange = () => {
      if (id === "route") $(".route").style.display = input.checked ? "" : "none";
      for (const [pin,point] of pins) {
        if (point.layer !== id) continue;
        pin.hidden = !input.checked;
        if (pin === selected && pin.hidden) dismiss();
      }
      draw();
    };
  }

  function setPlacement(active) {
    cursor.hidden = $("#placement").hidden = !active;
    $("#layers").hidden = active;
    sea.classList.toggle("placing",active);
    add.ariaPressed = String(active && !moving);
    if (active) atlas.setAttribute("aria-describedby","placement");
    else atlas.removeAttribute("aria-describedby");
  }
  function aim(x,y) {
    cursor.style.left = clamp(x,0,atlas.clientWidth) + "px";
    cursor.style.top = clamp(y,0,atlas.clientHeight) + "px";
  }
  function begin(pin) {
    dismiss();
    moving = pin;
    setPlacement(true);
    if (pin) {
      const {x,y} = pins.get(pin);
      aim(screenX(x),screenY(y));
    } else aim(atlas.clientWidth/2,atlas.clientHeight/2);
    atlas.focus({preventScroll:true});
  }
  function cancel() {
    if (moving) position(moving,pins.get(moving));
    else draft?.pin.remove();
    draft = null;
    setPlacement(false);
    const target = moving || selected || add;
    moving = null;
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
        pins.delete(pin);
        pin.remove();
        atlas.focus();
      } else {
        Object.assign(pins.get(pin),draft);
        draft = moving = null;
        show(pin);
      }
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
    anchor(editor,draft.pin);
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
    if (!title.disabled) {
      entity = "new-" + entries.size;
      entries.set(entity,{name:title.value.trim(),kind:form.elements.kind.value,body:"Start writing here."});
    }
    const layer = form.elements.layer.value;
    const {pin,x,y} = draft;
    editor.close();
    draft = null;
    savePin({x,y,entity,layer},pin);
    if (!layers.get(layer).checked) layers.get(layer).click();
    show(pin);
  };

  function drop(x,y) {
    setPlacement(false);
    draft = coordinates(x,y);
    if (moving) {
      position(moving,draft);
      ask(moving);
      return;
    }
    draft.pin = marker(draft);
    draft.pin.ariaPressed = "true";
    form.reset();
    form.elements.kind.value = "Location";
    form.elements.layer.value = "wild";
    editor.showModal();
    mode(false);
  }

  // Keep the grab offset so grabbing the head of a pin never moves its tip on click.
  sea.onpointerdown = e => {
    if (e.button !== 0 || drag) return;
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
  function endDrag() {
    sea.classList.remove("grabbing");
    drag.target.classList.remove("dragging");
    drag = null;
  }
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
  sea.onclick = e => {
    const pin = e.target.closest(".marker");
    if (!e.detail && pin && cursor.hidden) show(pin);
  };

  $("#shortcuts").onclick = () => $("#keys").showModal();
  const arrows = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || $("dialog[open], :popover-open")) return;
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
    else if (e.key === "Enter" && !cursor.hidden && atlas.contains(e.target)) {
      drop(cursor.offsetLeft,cursor.offsetTop);
    } else if (Object.hasOwn(arrows,e.key)) {
      const [dx,dy] = arrows[e.key];
      if (e.shiftKey && cursor.hidden && pins.has(e.target)) begin(e.target);
      if (!cursor.hidden) {
        aim(cursor.offsetLeft+dx*12,cursor.offsetTop+dy*12);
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

  savePin({entity:"gate",layer:"wild",x:0.18,y:0.24});
  savePin({entity:"needle",layer:"wild",x:0.36,y:0.55});
  savePin({entity:"port",layer:"town",x:0.59,y:0.54});
  savePin({entity:"still",layer:"wild",x:0.49,y:0.39});
  savePin({entity:"deep",layer:"wild",x:0.71,y:0.73});
  savePin({entity:"hollow",layer:"wild",x:0.82,y:0.32});
  draw();
  new ResizeObserver(draw).observe(atlas);
  document.fonts.ready.then(draw);
})();
