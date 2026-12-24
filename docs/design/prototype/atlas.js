// Builds the phone atlas sheets and binds their lists, controls and viewport layout.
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
  function placeRows(list,visiblePins) {
    list.replaceChildren();
    for (const pin of visiblePins) {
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

  bindAtlasGestures({atlas,pins,choose,dismiss,aim,zoom,pan,scale});
  bindAtlasSheetSizing();
}

function bindAtlasSheetSizing() {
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
