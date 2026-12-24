// Both maps use the same list, editor and marker assignment controls.
function mapLayers({moment,selected,refresh}) {
  const stack = symbol("m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5");
  const close = '<button class="icon" aria-label="Close" data-close>'+symbol("M6 6l12 12m0-12L6 18")+'</button>';
  const list = `<div class="between layer-heading"><strong class="row">${stack}Map layers</strong>
    <button class="quiet" id="manage">Manage</button></div>
    <div id="layer-list" role="group" aria-label="Visible layers"></div>
    <button class="quiet new-layer">${symbol("M12 5v14M5 12h14")}New layer</button>`;
  $("#layer-slot").outerHTML = phone ? `<div id="layers">${list}</div>` :
    `<div class="row" id="layers"><button class="quiet" popovertarget="layer-menu">${stack}Map layers
      ${symbol("m6 9 6 6 6-6")}</button><div id="quick" class="row"></div>
      <div id="layer-menu" popover>${list}</div></div>`;
  document.body.insertAdjacentHTML("beforeend",`
    <dialog id="organize" class="layer-dialog" aria-labelledby="organize-title">
      ${close}<h2 id="organize-title">Manage layers</h2>
      <p>Drag or use the arrows to reorder. Select a name to rename or delete it.</p>
      <div id="order"></div>
      <button class="quiet new-layer">+ New layer</button>
      <div role="status" id="layer-status"></div>
    </dialog>
    <dialog id="layer-edit" class="layer-dialog" aria-labelledby="layer-title">
      ${close}<h2 id="layer-title"></h2>
      <form><label id="name-field">Layer name<input autocomplete="off" aria-describedby="layer-error"></label>
        <p id="impact"></p>
        <label id="destination">Move markers to<select></select></label>
        <div role="alert" id="layer-error"></div>
        <div class="row"><button class="primary"></button><button type="button" class="outline">Cancel</button></div>
        <button type="button" class="danger" id="delete-layer">Delete layer…</button>
      </form>
    </dialog>`);
  const menu = $("#layer-menu");
  const field = $("#marker-form [name=layer]");
  const change = document.createElement("button");
  change.id = "change-layer";
  const idOf = select=>select.value || null;
  function card(id) {
    const text = document.createElement("span");
    text.textContent = worldStore.layer(id).name;
    change.replaceChildren(text);
    change.insertAdjacentHTML("beforeend",symbol("m5 15 12-12 4 4L9 19l-6 2ZM14 6l4 4"));
    change.title = change.ariaLabel = "Change layer, "+text.textContent;
    $("#pin-info").append(change);
  }
  function choices(select,id,exclude) {
    select.replaceChildren();
    for (const item of [...worldStore.layers,worldStore.layer(null)]) {
      if (item.id!==exclude) select.add(new Option(item.name,item.id || ""));
    }
    if (select===field) select.add(new Option("New layer…","new"));
    select.value = id || "";
    select.title = worldStore.layer(id).name;
  }
  function toggle({id,name,count}) {
    const row = document.createElement("label");
    row.innerHTML = '<input type="checkbox"><span></span><small></small>';
    row.title = name;
    row.children[1].textContent = name;
    row.lastChild.textContent = count;
    const input = row.firstChild;
    input.dataset.layer = id || "";
    input.ariaLabel = name+", "+count+(count===1?" marker":" markers");
    input.checked = worldStore.shown(id);
    input.onchange = ()=>{
      worldStore.visibility(id,input.checked);
      worldStore.save();
      for (const other of all("[data-layer]")) if (other.dataset.layer===(id || "")) other.checked = input.checked;
      refresh();
    };
    return row;
  }
  function render() {
    const rows = worldStore.layerRows(moment());
    $("#layer-list").replaceChildren(...rows.map(toggle));
    if (!rows.length) $("#layer-list").textContent = "No layers yet.";
    if (menu) {
      $("#quick").replaceChildren(...rows.slice(0,3).map(toggle));
      $("#layers [popovertarget]").ariaLabel = "Map layers, "+rows.length+" total";
    }
    $("#manage").hidden = !worldStore.layers.length;
  }
  function save() {
    worldStore.save();
    if (phone) pendingMapChange();
    render();
    refresh();
  }
  if (menu) {
    menu.onbeforetoggle = e=>{
      if (e.newState==="open") menu.style.left = $("#layers").getBoundingClientRect().left+"px";
    };
  }

  const {start,closeAll} = bindLayerEditor({menu,field,change,idOf,choices,selected,save});
  return {render,start,card,closeAll};
}
