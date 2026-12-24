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
  const manager = $("#organize"), edit = $("#layer-edit"), menu = $("#layer-menu");
  const name = $("#name-field input"), destination = $("#destination select");
  const field = $("#marker-form [name=layer]");
  const change = document.createElement("button");
  change.id = "change-layer";
  const idOf = select=>select.value || null;
  function card(id) {
    const text = document.createElement("span");
    text.textContent = tide.layer(id).name;
    change.replaceChildren(text);
    change.insertAdjacentHTML("beforeend",symbol("m5 15 12-12 4 4L9 19l-6 2ZM14 6l4 4"));
    change.title = change.ariaLabel = "Change layer, "+text.textContent;
    $("#pin-info").append(change);
  }
  function choices(select,id,exclude) {
    select.replaceChildren();
    for (const item of [...tide.layers,tide.layer(null)]) {
      if (item.id!==exclude) select.add(new Option(item.name,item.id || ""));
    }
    if (select===field) select.add(new Option("New layer…","new"));
    select.value = id || "";
    select.title = tide.layer(id).name;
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
    input.checked = tide.shown(id);
    input.onchange = ()=>{
      tide.visibility(id,input.checked);
      tide.save();
      for (const other of all("[data-layer]")) if (other.dataset.layer===(id || "")) other.checked = input.checked;
      refresh();
    };
    return row;
  }
  function render() {
    const rows = tide.layerRows(moment());
    $("#layer-list").replaceChildren(...rows.map(toggle));
    if (!rows.length) $("#layer-list").textContent = "No layers yet.";
    if (menu) {
      $("#quick").replaceChildren(...rows.slice(0,3).map(toggle));
      $("#layers [popovertarget]").ariaLabel = "Map layers, "+rows.length+" total";
    }
    $("#manage").hidden = !tide.layers.length;
  }
  function save() {
    tide.save();
    if (phone) pendingMapChange();
    render();
    refresh();
  }
  if (menu) {
    menu.onbeforetoggle = e=>{
      if (e.newState==="open") menu.style.left = $("#layers").getBoundingClientRect().left+"px";
    };
  }

  // Modal dialogs dismiss the web popover. Restore its context on return.
  function returnToList(id,fallback) {
    if (menu && !menu.matches(":popover-open")) menu.showPopover();
    const row = id && all("#layer-list input").find(input=>input.dataset.layer===id);
    const target = row || (fallback.hidden ? $("#layers .new-layer") : fallback);
    target.focus({preventScroll:true});
    (target.closest("label") || target).scrollIntoView({block:"nearest"});
  }
  let managedId;
  function announceShown(id) {
    const message = tide.layer(id).name+" shown";
    if (!manager.open) return phone ? mapToast(message) : notify(message);
    // The manager is modal, so its feedback must be in the same top layer.
    const toast = $("#layer-status");
    toast.className = "toast";
    toast.textContent = message;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(()=>toast.className = "",2400);
  }

  function editor(action,id) {
    const adding = action==="new" || action==="draft";
    const naming = adding || action==="rename";
    const deleting = action==="delete";
    const item = tide.layer(id);
    $("#layer-title").textContent = adding ? "New layer" : deleting ? "Delete layer?" : naming ? "Rename layer" : "Change layer";
    $("#layer-error").textContent = "";
    name.removeAttribute("aria-invalid");
    $("#name-field").hidden = !naming;
    $("#destination").hidden = naming;
    $("#destination").firstChild.textContent = deleting ? "Move markers to" : "Layer";
    $("#delete-layer").hidden = action!=="rename";
    $("#impact").hidden = !deleting;
    if (deleting) {
      const {total,charts} = tide.usage(id);
      $("#impact").textContent = "“"+item.name+"” contains "+total+" marker"+(total===1?"":"s")+" across "+
        charts+" moment"+(charts===1?"":"s")+"."+(id==="route" ? " The fleet line will also be removed." : "");
    }
    if (naming) name.value = adding ? "" : item.name;
    else choices(destination,deleting ? null : id,deleting ? id : undefined);
    const submit = $("#layer-edit form .row button:not(.outline)"), cancel = $("#layer-edit .outline");
    submit.className = deleting ? "danger" : "primary";
    submit.parentElement.replaceChildren(...(deleting ? [cancel,submit] : [submit,cancel]));
    submit.textContent = adding ? "Create layer" : deleting ? "Delete layer" : "Save";
    cancel.textContent = deleting ? "Keep layer" : "Cancel";
    cancel.onclick = ()=>edit.close();
    $("#delete-layer").onclick = ()=>editor("delete",id);
    let created;
    edit.onclose = action==="new" && !manager.open
      ? ()=>returnToList(created,$("#layers .new-layer")) : null;
    edit.querySelector("form").onsubmit = e=>{
      e.preventDefault();
      const index = tide.layers.indexOf(item);
      const target = idOf(destination);
      const hidden = !naming && !tide.shown(target);
      let result;
      try {
        if (naming) result = tide.nameLayer(name.value,id);
        else if (deleting) result = tide.deleteLayer(id,target);
        else result = tide.assign(selected(),target);
      } catch (error) {
        $("#layer-error").textContent = error.message;
        name.setAttribute("aria-invalid","true");
        name.focus();
        return;
      }
      if (adding) created = result;
      edit.close();
      if (!result) return;
      save();
      if (action==="draft") start(result);
      if (manager.open) {
        const next = deleting ? Math.min(index,tide.layers.length-1) : tide.layers.indexOf(tide.layer(result));
        managedId = tide.layers[next]?.id;
        order(next);
      }
      if (hidden && tide.shown(target)) announceShown(target);
    };
    if (!edit.open) edit.showModal();
    (naming ? name : deleting ? cancel : destination).focus();
    if (naming) name.select();
  }
  change.onclick = ()=>editor("assign",selected().layer);
  for (const button of all(".new-layer")) button.onclick = ()=>editor("new");
  function start(id=tide.lastLayer) {
    choices(field,id);
    field.onchange = ()=>{
      if (field.value==="new") {
        field.value = id || "";
        editor("draft");
      } else {
        id = idOf(field);
        field.title = tide.layer(id).name;
      }
    };
  }

  function move(id,to,control) {
    if (!tide.reorder(id,to)) return;
    save();
    managedId = id;
    order(to,control);
    $("#layer-status").className = "";
    $("#layer-status").textContent = tide.layer(id).name+" moved to "+(to+1)+" of "+tide.layers.length;
  }
  function order(focus,control=".edit-name") {
    const rows = $("#order");
    rows.replaceChildren();
    tide.layers.forEach(({id,name},i)=>{
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `<span class="grip" aria-hidden="true">⠿</span>
        <button class="edit-name"><span></span>${symbol("m5 15 12-12 4 4L9 19l-6 2ZM14 6l4 4")}</button>
        <button class="icon up">${symbol("m6 15 6-6 6 6")}</button>
        <button class="icon down">${symbol("m6 9 6 6 6-6")}</button>`;
      const [grip,rename,up,down] = row.children;
      rename.firstChild.textContent = name;
      rename.title = rename.ariaLabel = "Rename or delete "+name;
      rename.onclick = ()=>editor("rename",id);
      up.ariaLabel = "Move "+name+" up";
      down.ariaLabel = "Move "+name+" down";
      up.disabled = !i;
      down.disabled = i===tide.layers.length-1;
      up.onclick = ()=>move(id,i-1,".up");
      down.onclick = ()=>move(id,i+1,".down");
      grip.onpointerdown = e=>{
        if (e.button || !e.isPrimary) return;
        grip.setPointerCapture(e.pointerId);
        let to = i;
        row.classList.add("lifting");
        grip.onpointermove = e=>{
          if (!grip.hasPointerCapture(e.pointerId)) return;
          const box = rows.getBoundingClientRect();
          if (e.clientY<box.top+24) rows.scrollTop -= 12;
          if (e.clientY>box.bottom-24) rows.scrollTop += 12;
          const target = Array.from(rows.children).findIndex(el=>el.getBoundingClientRect().bottom>e.clientY);
          rows.children[to].classList.remove("before","after");
          to = target<0 ? rows.children.length-1 : target;
          if (to!==i) rows.children[to].classList.add(to<i?"before":"after");
        };
        grip.onlostpointercapture = ()=>{
          grip.onpointermove = grip.onpointerup = null;
          row.classList.remove("lifting");
          rows.children[to]?.classList.remove("before","after");
        };
        grip.onpointerup = ()=>move(id,to);
      };
      rows.append(row);
    });
    if (focus===undefined) return;
    const row = rows.children[focus];
    const button = row?.querySelector(control+":enabled") || row?.querySelector(".edit-name");
    (button || $("#organize .new-layer")).focus();
  }
  $("#manage").onclick = ()=>{
    order();
    managedId = null;
    $("#layer-status").className = "";
    $("#layer-status").textContent = "";
    manager.onclose = ()=>returnToList(managedId,$("#manage"));
    manager.showModal();
  };
  function closeAll() {
    edit.onclose = manager.onclose = null;
    edit.close();
    manager.close();
    if (menu?.matches(":popover-open")) menu.hidePopover();
    if (phone) $("#options").close();
  }
  return {render,start,card,closeAll};
}
