// Renders and controls the relationship graph on web and phone.
(() => {
  const canvas = $(".network");
  const lines = $(".network>svg>g");
  const tray = $("#tray");
  const editor = $("#editor");
  const form = $("#editor form");
  const wording = $("#wording");
  const family = form.elements.family;
  const families = new Map();
  // Share the editor's family names with the legend and the SVG markers.
  for (const option of family.options) {
    families.set(option.value, option.text);
    const sample = document.createElement("span");
    sample.className = option.value;
    sample.textContent = option.text;
    $("#edge-key").append(sample);
    $(".network defs").insertAdjacentHTML("beforeend", `
      <marker id="arrow-${option.value}" class="${option.value}" markerUnits="userSpaceOnUse"
        markerWidth="13" markerHeight="12" refX="13" refY="6" orient="auto-start-reverse">
        <path d="M0 0 13 6 0 12 3 6Z"/>
      </marker>`);
  }
  const query = $("#tray input");
  const kind = $("#tray select");
  const storageKey = "glass-sea-graph";
  // The two type keys stand for world relationship types with is_directed true and false.
  function relationship(source, target, label, family = "other", type = "one") {
    return {source, target, label, type, family};
  }
  const initial = {
    positions: {
      iria:[0,-12], oran:[-412,-156], port:[412,-180], fleet:[360,180],
      glass:[-360,180], choir:[-24,-270], court:[-24,270]
    },
    edges: [
      relationship("oran","iria","taught","mentor"), relationship("iria","port","born in","other"),
      relationship("iria","fleet","pilots for","alliance"), relationship("iria","glass","carries","other"),
      relationship("oran","choir","leads","alliance"), relationship("choir","port","guards","alliance"),
      relationship("court","fleet","taxes","rivalry"), relationship("court","glass","seeks","other"),
      relationship("oran","glass","made","other"), relationship("port","fleet","hosts","alliance")
    ]
  };
  let state = initial;
  try {
    state = JSON.parse(sessionStorage.getItem(storageKey)) || initial;
  } catch { /* Some file viewers disallow storage. Keep the graph in memory. */ }
  const {positions, edges} = state;
  // Older sessions have no family. Only recognise intact sample relationships.
  for (const edge of edges) {
    if (families.has(edge.family)) continue;
    const sample = initial.edges.find(e => e.source === edge.source && e.target === edge.target &&
      e.label === edge.label && e.type === edge.type);
    edge.family = sample?.family || "other";
  }
  function save() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch { /* The current page still retains edits. */ }
  }

  let scale, minScale, originX, originY, drag;
  let selected = [], editing, draft;
  const nodes = new Map();
  const links = new Map();
  const point = key => {
    const [x,y] = positions[key];
    return [originX + x*scale, originY + y*scale];
  };
  function place(el, x, y) {
    el.style.left = x + "px";
    el.style.top = y + "px";
  }
  function fit() {
    const coords = Object.values(positions);
    const bounds = axis => {
      const values = coords.length ? coords.map(p => p[axis]) : [0];
      return [Math.min(...values), Math.max(...values)];
    };
    const [left,right] = bounds(0), [top,bottom] = bounds(1);
    const padding = canvas.clientWidth < 800 ? 120 : 200;
    scale = Math.min(1, Math.max(1,canvas.clientWidth-padding)/(right-left),
      Math.max(1,canvas.clientHeight-184)/(bottom-top));
    minScale = Math.min(scale,0.5);
    originX = (canvas.clientWidth - (left + right)*scale)/2;
    originY = (canvas.clientHeight - (top + bottom)*scale)/2 - 18;
    draw();
  }
  function zoom(factor, x = canvas.clientWidth/2, y = canvas.clientHeight/2) {
    const next = Math.max(minScale, Math.min(2.5, scale*factor));
    originX = x - (x-originX)*next/scale;
    originY = y - (y-originY)*next/scale;
    scale = next;
    draw();
  }
  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    const box = canvas.getBoundingClientRect();
    zoom(Math.exp(-Math.sign(e.deltaY)*0.14), e.clientX-box.left, e.clientY-box.top);
  }, {passive:false});
  $("#zoom-in").onclick = () => zoom(1.2);
  $("#zoom-out").onclick = () => zoom(1/1.2);
  $("#fit").onclick = fit;

  // Clip along the tangent towards the control point. A downward edge
  // can leave through the name below the portrait instead of the circle.
  function boundary(key, tx, ty) {
    const [x,y] = point(key);
    const node = nodes.get(key);
    const radius = node.firstElementChild.offsetHeight/2;
    const angle = Math.atan2(ty-y,tx-x);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let distance = radius+6;
    if (dy > 0) {
      const side = (node.offsetWidth/2+2)/Math.abs(dx);
      const bottom = (node.offsetHeight-radius+2)/dy;
      if (side*dy >= radius) distance = Math.max(distance,Math.min(side,bottom));
    }
    return [x+distance*dx,y+distance*dy];
  }

  // Keep lines distinct when two relationships share endpoints, and bend
  // around portraits that would otherwise look like extra endpoints.
  function drawLinks(occupied) {
    const pairs = new Set();
    for (const [edge, {path,chip}] of links) {
      const [x,y] = point(edge.source), [u,v] = point(edge.target);
      const angle = Math.atan2(v-y,u-x);
      const pair = [edge.source,edge.target].sort().join("/");
      const blocked = pairs.has(pair) || occupied.some(r => {
        if (!r.radius || r.key === edge.source || r.key === edge.target) return false;
        const [a,b] = point(r.key);
        const t = ((a-x)*(u-x) + (b-y)*(v-y)) / ((u-x)**2 + (v-y)**2);
        return t > 0 && t < 1 && Math.hypot(a-x-t*(u-x), b-y-t*(v-y)) < r.radius+6;
      });
      pairs.add(pair);
      const width = chip.offsetWidth/2;
      const mx = (x+u)/2, my = (y+v)/2;
      const height = chip.offsetHeight/2;
      // Leave enough space between labels and nodes for a full arrowhead.
      const free = (a,b) => !occupied.some(r => {
        const gap = r.key ? 18 : 3;
        return a+width+gap > r.left && a-width-gap < r.right &&
          b+height+gap > r.top && b-height-gap < r.bottom;
      });
      let cx = mx, cy = my, bend = 0;
      for (const t of [0,0.1,-0.1,0.2,-0.2]) {
        cx = mx + t*(u-x);
        cy = my + t*(v-y);
        if (free(cx,cy)) break;
      }
      if (blocked || !free(cx,cy)) {
        for (let i=1; i<=10; i++) {
          bend = Math.ceil(i/2) * (i%2 ? 36 : -36);
          cx = mx - Math.sin(angle)*bend;
          cy = my + Math.cos(angle)*bend;
          if (free(cx,cy)) break;
        }
      }
      occupied.push({left:cx-width,right:cx+width,top:cy-height,bottom:cy+height});
      const tx = bend ? 2*cx-mx : mx, ty = bend ? 2*cy-my : my;
      const start = boundary(edge.source,tx,ty), end = boundary(edge.target,tx,ty);
      path.setAttribute("d", bend ? `M${start} Q${tx} ${ty} ${end}` : `M${start} L${end}`);
      place(chip,cx,cy);
    }
  }
  function draw() {
    const size = Math.min(100, Math.max(36, 76*scale));
    canvas.classList.toggle("compact", scale < 0.85);
    canvas.classList.toggle("overview", scale < 0.6);
    canvas.style.setProperty("--size", size + "px");
    canvas.style.backgroundPosition = originX + "px " + originY + "px";
    $("#percent").textContent = Math.round(scale*100) + "%";
    const occupied = [];
    for (const [key, node] of nodes) {
      const [x,y] = point(key);
      place(node,x,y);
      const half = node.offsetWidth/2, radius = node.firstElementChild.offsetHeight/2;
      occupied.push({key,radius,left:x-radius,right:x+radius,top:y-radius,bottom:y+radius});
      occupied.push({key,left:x-half,right:x+half,top:y+radius,bottom:y-radius+node.offsetHeight});
    }
    drawLinks(occupied);
  }

  function picture({art,kind}) {
    const [color, path] = kinds[kind];
    return art ? `<img class="thumb" draggable="false" src="art/${art}.webp" alt="">`
      : `<span class="thumb ${color}">${symbol(path)}</span>`;
  }
  function identity(key, subtitle) {
    return picture(lore[key]) + `<span><strong>${lore[key].name}</strong><small>${subtitle}</small></span>`;
  }
  function addNode(key) {
    const node = document.createElement("button");
    node.className = "node";
    node.dataset.key = key;
    node.innerHTML = picture(lore[key]) + `<strong>${lore[key].name}</strong>`;
    node.onclick = () => {
      if (!editor.hidden) return;
      if (selected.includes(key)) select(selected.filter(k => k !== key));
      else select(selected.length === 1 ? [...selected,key] : [key]);
      if (selected.length === 2) $("#connect").focus();
    };
    nodes.set(key,node);
    $("#nodes").append(node);
  }

  function renderLinks() {
    lines.replaceChildren();
    $("#edges").replaceChildren();
    links.clear();
    for (const edge of [...edges, draft]) {
      if (!edge || edge === editing || !positions[edge.source] || !positions[edge.target]) continue;
      const path = document.createElementNS("http://www.w3.org/2000/svg","path");
      const chip = document.createElement("button");
      chip.className = "edge";
      chip.innerHTML = "<span></span>";
      const arrow = `url(#arrow-${edge.family})`;
      path.classList.add(edge.family);
      path.setAttribute("marker-end",arrow);
      if (edge.type === "both") path.setAttribute("marker-start",arrow);
      if (edge === draft) {
        chip.disabled = !editor.hidden;
        chip.onclick = () => openEditor();
        chip.classList.add("active");
        path.classList.add("active");
        if (!editing) {
          chip.classList.add("draft");
          path.classList.add("draft");
        }
      } else {
        chip.onclick = () => openEditor(edge);
        chip.onmouseenter = chip.onfocus = () => path.classList.add("active");
        chip.onmouseleave = chip.onblur = () => path.classList.remove("active");
      }
      const label = edge.label || (editor.hidden ? "Connect" : "New label");
      const title = lore[edge.source].name + " " + label + " " + lore[edge.target].name;
      const group = families.get(edge.family);
      chip.title = chip.ariaLabel = title + ` (${edge.type === "both" ? "two-way" : "one-way"}, ${group})`;
      chip.querySelector("span").textContent = label;
      lines.append(path);
      $("#edges").append(chip);
      links.set(edge,{path,chip});
    }
    draw();
  }

  function select(keys) {
    selected = keys;
    const [first,second] = keys;
    for (const [key,node] of nodes) node.ariaPressed = String(keys.includes(key));
    const single = keys.length === 1;
    $("#open-node").hidden = $("#remove-node").hidden = !single;
    $("#clear-selection").hidden = !first || !editor.hidden;
    $("#connect").hidden = !second || !editor.hidden;
    $("#hint").hidden = single;
    $("#hint").textContent = !editor.hidden ? "Changes appear on the graph as you type."
      : second ? lore[first].name + " and " + lore[second].name
      : !nodes.size ? "Add entities to start a graph."
      : "Select two entities to connect them, or a label to edit it.";
    if (single) {
      $("#open-node").href = `entity.html?id=${first}&theme=${html.dataset.theme}`;
      $("#open-node").textContent = "Open " + lore[first].name;
    }
    if (!editor.hidden) return;
    draft = second ? relationship(first,second,"") : null;
    renderLinks();
  }
  function removeNode(key) {
    delete positions[key];
    nodes.get(key).remove();
    nodes.delete(key);
    select([]);
    save();
    if (!tray.hidden) results();
    canvas.focus();
    notify(lore[key].name + " removed from this graph only.");
  }
  $("#remove-node").onclick = () => removeNode(selected[0]);
  $("#clear-selection").onclick = () => {
    nodes.get(selected[0]).focus();
    select([]);
  };

  // Work on a copy so Escape restores the original direction and label.
  function updateDraft() {
    draft.label = wording.value.trim();
    draft.family = family.value;
    draft.type = form.elements.direction.value;
    const both = draft.type === "both";
    $("#source").innerHTML = identity(draft.source, both ? lore[draft.source].kind : "From");
    $("#target").innerHTML = identity(draft.target, both ? lore[draft.target].kind : "To");
    $(".endpoints button").hidden = both;
    renderLinks();
  }
  function openEditor(edge) {
    if (!editor.hidden) return;
    if (!tray.hidden) toggleTray(false);
    editing = edge;
    draft = edge ? {...edge} : relationship(...selected,"");
    editor.hidden = false;
    $("#editor-title").textContent = edge ? "Edit relationship" : "New relationship";
    $("#editor .primary").textContent = edge ? "Save changes" : "Connect";
    $("#delete-edge").hidden = !edge;
    wording.value = draft.label;
    family.value = draft.family;
    form.elements.direction.value = draft.type;
    select([draft.source,draft.target]);
    updateDraft();
    wording.focus();
    wording.select();
  }
  function closeEditor(focusEdge = editing) {
    const source = draft.source;
    editor.hidden = true;
    editing = draft = null;
    select([]);
    (links.get(focusEdge)?.chip || nodes.get(source)).focus({preventScroll:true});
  }
  $("#connect").onclick = () => openEditor();
  $("#cancel-edit").onclick = $("#editor>.between button").onclick = () => closeEditor();
  form.oninput = updateDraft;
  $(".endpoints button").onclick = () => {
    [draft.source,draft.target] = [draft.target,draft.source];
    updateDraft();
  };
  for (const label of ["taught","rival of","allied with","guards"]) {
    const choice = document.createElement("button");
    choice.type = "button";
    choice.textContent = label;
    choice.onclick = () => {
      wording.value = label;
      updateDraft();
      wording.focus();
    };
    $("#suggestions-graph").append(choice);
  }
  form.onsubmit = e => {
    e.preventDefault();
    if (!draft.label) return;
    if (editing) edges[edges.indexOf(editing)] = draft;
    else edges.push(draft);
    save();
    closeEditor(draft);
  };
  $("#delete-edge").onclick = () => {
    edges.splice(edges.indexOf(editing),1);
    save();
    closeEditor();
  };

  // Use graph coordinates so zooming out never packs additions closer together.
  function addFromTray(key) {
    const points = Object.values(positions);
    const options = [];
    for (let y=-720; y<=720; y+=240) {
      for (let x=-864; x<=864; x+=216) {
        if (points.some(([u,v]) => Math.abs(x-u)<210 && Math.abs(y-v)<180)) continue;
        if (edges.some(({source,target}) => {
          if (!positions[source] || !positions[target]) return false;
          const [a,b] = positions[source], [c,d] = positions[target];
          return Math.abs(x-(a+c)/2)<144 && Math.abs(y-(b+d)/2)<128;
        })) continue;
        options.push([x,y]);
      }
    }
    const distance = ([x,y]) => Math.hypot(x,y*1.3);
    options.sort((a,b) => distance(a)-distance(b));
    positions[key] = options[0] || [Math.max(...points.map(p => p[0]))+216,0];
    addNode(key);
    select([key]);
    fit();
    save();
    results();
    nodes.get(key).focus({preventScroll:true});
  }
  function results() {
    const matches = Object.keys(lore).filter(key => !positions[key] &&
      (!kind.value || lore[key].kind === kind.value) &&
      lore[key].name.toLowerCase().includes(query.value.trim().toLowerCase()));
    $("#available").textContent = matches.length ? matches.length + " available"
      : nodes.size === Object.keys(lore).length ? "All entities are on the graph."
      : "No matches. Try another name or kind.";
    $("#results").replaceChildren();
    for (const key of matches) {
      const button = document.createElement("button");
      button.innerHTML = identity(key,lore[key].kind) + symbol("M12 5v14M5 12h14");
      button.ariaLabel = "Add to graph: " + lore[key].name;
      button.title = "Add to graph";
      button.onclick = () => addFromTray(key);
      $("#results").append(button);
    }
  }
  function toggleTray(show) {
    tray.hidden = !show;
    $("#add").ariaExpanded = String(show);
    if (show) {
      query.value = kind.value = "";
      results();
      query.focus();
    } else $("#add").focus();
  }
  for (const value of Object.keys(kinds).sort()) kind.add(new Option(value));
  query.oninput = kind.onchange = results;
  $("#add").onclick = () => {
    if (!editor.hidden) closeEditor();
    toggleTray(tray.hidden);
  };
  $("#tray .icon").onclick = () => toggleTray(false);

  // Capture on the original button so an unmodified click still selects it.
  canvas.onpointerdown = e => {
    if (e.button !== 0 || drag || e.target.closest(".edge")) return;
    const node = e.target.closest(".node");
    const key = node?.dataset.key;
    const target = node || canvas;
    target.setPointerCapture(e.pointerId);
    drag = {target,key,x:e.clientX,y:e.clientY,start:key ? positions[key] : [originX,originY]};
  };
  canvas.onpointermove = e => {
    if (!drag || !drag.target.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 4) return;
    drag.moved = true;
    canvas.classList.add("grabbing");
    const [x,y] = drag.start;
    if (drag.key) {
      drag.target.classList.add("dragging");
      positions[drag.key] = [x+dx/scale,y+dy/scale];
    } else {
      originX = x+dx;
      originY = y+dy;
    }
    draw();
  };
  let ignoreClick = false;
  canvas.onlostpointercapture = () => {
    if (!drag) return;
    if (drag.moved && drag.key) save();
    ignoreClick = drag.moved;
    drag.target.classList.remove("dragging");
    canvas.classList.remove("grabbing");
    drag = null;
  };
  canvas.addEventListener("click", e => {
    if (ignoreClick && e.detail) e.stopPropagation();
    else if (e.target === canvas && editor.hidden) select([]);
    ignoreClick = false;
  }, true);

  function reveal(el) {
    const box = canvas.getBoundingClientRect(), rect = el.getBoundingClientRect();
    const dx = Math.max(0,box.left+12-rect.left) - Math.max(0,rect.right-box.right+12);
    const dy = Math.max(0,box.top+12-rect.top) - Math.max(0,rect.bottom-box.bottom+12);
    if (dx || dy) {
      originX += dx;
      originY += dy;
      draw();
    }
  }
  canvas.addEventListener("focusin", e => {
    if (e.target !== canvas && e.target.matches(":focus-visible")) reveal(e.target);
  });
  $("#shortcuts").onclick = () => $("#keys").showModal();
  const arrows = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || $("dialog[open], :popover-open")) return;
    const node = e.target.closest(".node");
    if (e.key === "Escape") {
      if (!editor.hidden) closeEditor();
      else if (!tray.hidden) toggleTray(false);
      else if (selected.length) $("#clear-selection").click();
      return;
    }
    if (e.target.matches("input,select,textarea") || drag) return;
    if (e.key === "+" || e.key === "=") zoom(1.2);
    else if (e.key === "-") zoom(1/1.2);
    else if (e.key.toLowerCase() === "f") fit();
    else if (e.key.toLowerCase() === "c" && selected.length === 2 && editor.hidden) openEditor();
    else if (e.key === "Delete" && node && editor.hidden) removeNode(node.dataset.key);
    else if (Object.hasOwn(arrows,e.key)) {
      const [x,y] = arrows[e.key];
      if (node && e.shiftKey) {
        const pos = positions[node.dataset.key];
        pos[0] += x*16/scale;
        pos[1] += y*16/scale;
        save();
      } else {
        originX -= x*48;
        originY -= y*48;
      }
      draw();
      if (node && e.shiftKey) reveal(node);
    } else return;
    e.preventDefault();
  });

  for (const key of Object.keys(positions)) addNode(key);
  fit();
  select([]);
  new ResizeObserver(fit).observe(canvas);
  document.fonts.ready.then(draw);
})();
