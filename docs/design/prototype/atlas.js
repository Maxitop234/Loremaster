// The shared map controller owns coordinates, mutations, selection and history.
// This adapter supplies the phone gestures and sheet layout.
function pendingMapChange(undoKey) {
  const index = queue.pending.indexOf(undoKey);
  const key = "atlas:"+crypto.randomUUID();
  // Undo cancels only this move. An acknowledged move needs a compensating edit.
  if (index>=0) queue.pending.splice(index,1);
  else queue.pending.push(key);
  updateChip();
  try { sessionStorage.setItem("glass-sea-sync",JSON.stringify(queue)); }
  catch { notify("Pending count available on this page only."); }
  return key;
}

let mapToastTimer;
function clearMapToast() {
  clearTimeout(mapToastTimer);
  $("#map-toast").hidden = true;
  $("#map-toast").replaceChildren();
}

function mapToast(message,undo) {
  clearMapToast();
  const toast = $("#map-toast");
  const label = document.createElement("span");
  label.textContent = message;
  toast.append(label);
  if (undo) {
    const button = document.createElement("button");
    button.textContent = "Undo";
    button.onclick = undo;
    toast.append(button);
  }
  toast.hidden = false;
  mapToastTimer = setTimeout(clearMapToast,undo ? 6500 : 1800);
}

function phoneZoom(scale,min) {
  const reset = $("#reset");
  reset.lastElementChild.textContent = $("#percent").value;
  reset.ariaLabel = (scale===1 && min<1 ? "Fit whole map" : "Reset view")+", "+$("#percent").value;
  $('[data-zoom="-1"]').disabled = scale<=min;
}

// A representative owns a touch target and the list shown by tapping its count.
const markerGroups = new Map();

function phoneLabels(pins,priority) {
  const rect = el=>el.getBoundingClientRect();
  const view = rect($(".atlas"));
  const controls = all(".zoom,#tools,#add-marker,#vacant,.popover,#cursor,#map-toast").map(rect).filter(r=>r.width);
  const occupied = [];
  const intersects = (r,b,gap=3)=>r.left<b.right+gap && r.right>b.left-gap &&
    r.top<b.bottom+gap && r.bottom>b.top-gap;
  const visible = [...pins.keys()].filter(pin=>!pin.hidden);
  if (priority) visible.sort((a,b)=>Number(b===priority)-Number(a===priority));
  markerGroups.clear();

  function namePin(pin) {
    const label = pin.lastElementChild;
    label.hidden = false;
    const r = rect(pin), half = label.offsetWidth/2;
    const centre = Math.max(view.left+half+5,Math.min(view.right-half-5,r.left+24));
    for (const [y,x] of [[52,centre-r.left-24],[-label.offsetHeight-4,centre-r.left-24],
                         [12,half+28],[12,-half-28]]) {
      label.style.translate = x+"px";
      label.style.top = y+"px";
      const box = rect(label);
      if (box.left<view.left+2 || box.right>view.right-2 || box.top<view.top+3 || box.bottom>view.bottom-3) continue;
      if (controls.some(b=>intersects(box,b)) || occupied.some(b=>intersects(box,b))) continue;
      occupied.push({pin,...box.toJSON()});
      return;
    }
    label.hidden = true;
  }

  for (const pin of visible) {
    pin.lastElementChild.hidden = true;
    pin.classList.remove("grouped");
    pin.style.translate = "0px";
    pin.querySelector(".count")?.remove();
    pin.ariaLabel = pin.dataset.name;
    const r = rect(pin);
    const x = r.left+24, y = r.top+42;
    const outside = x<view.left-.1 || x>view.right+.1 || y<view.top-.1 || y>view.bottom+.1;
    pin.classList.toggle("outside",outside);
    if (outside) continue;
    // Slide a head just inside the viewport and above any floating controls.
    const left = Math.min(view.right-50,Math.max(view.left+2,r.left));
    let top = Math.min(view.bottom-50,Math.max(view.top+2,r.top));
    const box = y=>({left,top:y,right:left+48,bottom:y+48});
    const clear = y=>y>=view.top && y+48<=view.bottom && !controls.some(b=>intersects(box(y),b));
    if (!clear(top)) {
      const alternatives = controls.flatMap(b=>[b.top-52,b.bottom+4]).filter(clear);
      top = alternatives.sort((a,b)=>Math.abs(a-top)-Math.abs(b-top))[0] ?? top;
    }
    const lifts = [0,8,16,24,32];
    const fits = (y,gap)=>clear(y) && !occupied.some(b=>intersects(box(y),b,gap));
    const lift = lifts.find(d=>fits(top-d,3)) ?? (fits(top,0) ? 0 : undefined);
    if (lift===undefined) {
      const neighbour = occupied.find(b=>intersects(box(top),b));
      if (neighbour) {
        markerGroups.get(neighbour.pin).push(pin);
        pin.classList.add("grouped");
        continue;
      }
    }
    top -= lift || 0;
    const dx = left-r.left, dy = top-r.top;
    pin.style.translate = dx+"px "+dy+"px";
    pin.style.setProperty("--stem",Math.hypot(dx,dy)+"px");
    pin.style.setProperty("--angle",Math.atan2(dx,-dy)+"rad");
    markerGroups.set(pin,[pin]);
    occupied.push({pin,...box(top)});
    if (pin===priority) namePin(pin);
  }
  for (const [pin,members] of markerGroups) {
    if (members.length>1) {
      const count = document.createElement("b");
      count.className = "count";
      count.textContent = members.length;
      pin.insertBefore(count,pin.lastElementChild);
      pin.ariaLabel = members.length+" markers including "+pin.dataset.name+". Choose marker";
    }
    if (pin!==priority) namePin(pin);
  }
}

function phoneDraft({pin,x,y}) {
  const preview = $("#draft-view");
  preview.style.backgroundImage = 'url("'+$(".chart").src+'")';
  const plane = $(".sea");
  preview.style.backgroundSize = plane.clientWidth+"px "+plane.clientHeight+"px";
  preview.style.backgroundPosition = (preview.clientWidth/2-x*plane.clientWidth)+"px "+
    (preview.clientHeight*.55-y*plane.clientHeight)+"px";
  preview.firstChild.innerHTML = pin.innerHTML;
  preview.querySelector("span").removeAttribute("hidden");
  preview.querySelector("span").removeAttribute("style");
}

function phoneMap({pins,entries,show,dismiss,aim,zoom,pan,scale,place,draw}) {
  const atlas = $(".atlas"), dates = $("#dates"), options = $("#options");
  new ResizeObserver(draw).observe($("#map-toast"));
  $(".sync-chip").setAttribute("aria-live","polite");
  $("#history").insertAdjacentHTML("beforeend",'<span id="announcement" role="status"></span>');
  $("#form-title").insertAdjacentHTML("afterend",'<div id="draft-view"><div class="marker"></div></div>');
  for (const sheet of [dates,options,$("#cluster")]) {
    const close = $("#peek .icon").cloneNode(true);
    sheet.prepend(close);
  }
  $("#folio").onclick = () => {
    dismiss();
    dates.showModal();
    $("#stops [aria-current]").focus();
    $("#stops [aria-current]").scrollIntoView({block:"center"});
  };
  $("#use-spot").onclick = place;
  function placeRows(list,markers) {
    list.replaceChildren();
    for (const pin of markers) {
      const {entity} = pins.get(pin);
      if (pin.hidden) continue;
      const row = document.createElement("button");
      row.textContent = entries.get(entity).name;
      row.onclick = () => { list.closest("dialog").close(); show(pin); };
      list.append(row);
    }
  }
  function listPlaces() {
    placeRows($("#places"),pins.keys());
    $("#places").hidden = !$("#cursor").hidden;
  }
  $("#layers").addEventListener("layers-updated",listPlaces);
  options.onclose = () => options.classList.remove("panning");
  $("#tools").onclick = () => {
    dismiss();
    listPlaces();
    options.showModal();
  };
  for (const [name,dx,dy,angle] of [["left",1,0,180],["up",0,1,-90],["down",0,-1,90],["right",-1,0,0]]) {
    const button = document.createElement("button");
    button.ariaLabel = "Pan "+name;
    button.innerHTML = symbol("M4 12h16m-6-6 6 6-6 6");
    button.firstChild.style.rotate = angle+"deg";
    button.onclick = () => {
      options.classList.add("panning");
      pan(dx*96,dy*96);
    };
    $("#pan").append(button);
  }

  function choose(pin) {
    const group = markerGroups.get(pin);
    if (!group || group.length===1) return show(pin);
    placeRows($("#nearby"),group);
    $("#cluster").showModal();
  }
  $(".sea").addEventListener("click",e=>{
    const pin = e.target.closest(".marker");
    if (!e.detail && pin && $("#cursor").hidden) choose(pin);
  });

  // A second contact permanently disqualifies this sequence as a tap.
  const touches = new Map();
  let tap;
  function measure() {
    const [a,b=a] = touches.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y)};
  }
  atlas.onpointerdown = e=>{
    if (e.button || e.target.closest(".zoom,.popover,#tools,#add-marker,#vacant")) return;
    const pin = e.target.closest(".marker");
    tap = touches.size ? null : {pin,x:e.clientX,y:e.clientY,time:e.timeStamp};
    atlas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  atlas.onpointermove = e=>{
    if (!touches.has(e.pointerId)) return;
    if (tap && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7) return;
    tap = null;
    dismiss();
    const a = measure(), box = atlas.getBoundingClientRect();
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const b = measure();
    if (a.d && b.d) zoom(scale()*b.d/a.d,a.x-box.left,a.y-box.top);
    pan(b.x-a.x,b.y-a.y,touches.size>1);
  };
  atlas.onpointercancel = atlas.onlostpointercapture = e=>{
    if (touches.delete(e.pointerId)) tap = null;
  };
  atlas.onpointerup = e=>{
    if (!touches.delete(e.pointerId) || !tap || e.timeStamp-tap.time>550) return;
    const box = atlas.getBoundingClientRect();
    if (!$("#cursor").hidden) aim(e.clientX-box.left,e.clientY-box.top);
    else if (tap.pin && pins.has(tap.pin)) choose(tap.pin);
    else dismiss();
    tap = null;
  };
  atlas.oncontextmenu = e=>e.preventDefault();
  // Keep the draft aligned when a software keyboard changes the sheet height.
  new ResizeObserver(()=>{
    if ($("#marker-form").open) {
      const draft = $(".sea .marker:not([data-pin])");
      if (draft) phoneDraft({pin:draft,x:parseFloat(draft.style.left)/100,y:parseFloat(draft.style.top)/100});
    }
  }).observe($("#draft-view"));
  const viewport = window.visualViewport;
  function sizeSheets() {
    document.body.style.setProperty("--visible",viewport.height+"px");
    document.body.style.setProperty("--offset",viewport.offsetTop+"px");
  }
  if (viewport) {
    viewport.addEventListener("resize",sizeSheets);
    viewport.addEventListener("scroll",sizeSheets);
    sizeSheets();
  }
}
