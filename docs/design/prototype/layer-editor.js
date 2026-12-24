// Binds layer editing and ordering dialogs for the web map and phone atlas.
function bindLayerEditor({menu,field,change,idOf,choices,selected,save}) {
  const manager = $("#organize"), edit = $("#layer-edit");
  const name = $("#name-field input"), destination = $("#destination select");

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
    const message = worldStore.layer(id).name+" shown";
    if (!manager.open) return phone ? mapToast(message) : notify(message);
    // The manager is modal, so its feedback must be in the same top layer.
    const toast = $("#layer-status");
    toast.className = "toast";
    toast.textContent = message;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(()=>toast.className = "",2400);
  }

  const actions = {
    new: {title:"New layer", submit:"Create layer", naming:true, adding:true,
      apply: id => worldStore.nameLayer(name.value,id)},
    draft: {title:"New layer", submit:"Create layer", naming:true, adding:true,
      apply: id => worldStore.nameLayer(name.value,id), afterSave: start},
    rename: {title:"Rename layer", submit:"Save", naming:true,
      apply: id => worldStore.nameLayer(name.value,id)},
    delete: {title:"Delete layer?", submit:"Delete layer", deleting:true,
      apply: (id,target) => worldStore.deleteLayer(id,target)},
    assign: {title:"Change layer", submit:"Save",
      apply: (id,target) => worldStore.assign(selected(),target)},
  };

  function saveLayer(settings,id,item,rememberCreated) {
    const {naming,deleting} = settings;
    return event => {
      event.preventDefault();
      const index = worldStore.layers.indexOf(item);
      const target = idOf(destination);
      const hidden = !naming && !worldStore.shown(target);
      let result;
      try {
        result = settings.apply(id,target);
      } catch (error) {
        $("#layer-error").textContent = error.message;
        name.setAttribute("aria-invalid","true");
        name.focus();
        return;
      }
      if (settings.adding) rememberCreated(result);
      edit.close();
      if (!result) return;
      save();
      settings.afterSave?.(result);
      if (manager.open) {
        const next = deleting
          ? Math.min(index,worldStore.layers.length-1)
          : worldStore.layers.indexOf(worldStore.layer(result));
        managedId = worldStore.layers[next]?.id;
        order(next);
      }
      if (hidden && worldStore.shown(target)) announceShown(target);
    };
  }

  function editor(action,id) {
    const settings = actions[action];
    const {adding,naming,deleting} = settings;
    const item = worldStore.layer(id);
    $("#layer-title").textContent = settings.title;
    $("#layer-error").textContent = "";
    name.removeAttribute("aria-invalid");
    $("#name-field").hidden = !naming;
    $("#destination").hidden = naming;
    $("#destination").firstChild.textContent = deleting ? "Move markers to" : "Layer";
    $("#delete-layer").hidden = action!=="rename";
    $("#impact").hidden = !deleting;
    if (deleting) {
      const {total,charts} = worldStore.usage(id);
      $("#impact").textContent = "“"+item.name+"” contains "+total+" marker"+(total===1?"":"s")+" across "+
        charts+" moment"+(charts===1?"":"s")+"."+(id==="route" ? " The fleet line will also be removed." : "");
    }
    if (naming) name.value = adding ? "" : item.name;
    else choices(destination,deleting ? null : id,deleting ? id : undefined);
    const submit = $("#layer-edit form .row button:not(.outline)"), cancel = $("#layer-edit .outline");
    submit.className = deleting ? "danger" : "primary";
    submit.parentElement.replaceChildren(...(deleting ? [cancel,submit] : [submit,cancel]));
    submit.textContent = settings.submit;
    cancel.textContent = deleting ? "Keep layer" : "Cancel";
    cancel.onclick = ()=>edit.close();
    $("#delete-layer").onclick = ()=>editor("delete",id);
    let created;
    edit.onclose = action==="new" && !manager.open
      ? ()=>returnToList(created,$("#layers .new-layer")) : null;
    edit.querySelector("form").onsubmit = saveLayer(settings,id,item,result => { created = result; });
    if (!edit.open) edit.showModal();
    let focus = destination;
    if (naming) focus = name;
    if (deleting) focus = cancel;
    focus.focus();
    if (naming) name.select();
  }
  change.onclick = ()=>editor("assign",selected().layer);
  for (const button of all(".new-layer")) button.onclick = ()=>editor("new");
  function start(id=worldStore.lastLayer) {
    choices(field,id);
    field.onchange = ()=>{
      if (field.value==="new") {
        field.value = id || "";
        editor("draft");
      } else {
        id = idOf(field);
        field.title = worldStore.layer(id).name;
      }
    };
  }

  function move(id,to,control) {
    if (!worldStore.reorder(id,to)) return;
    save();
    managedId = id;
    order(to,control);
    $("#layer-status").className = "";
    $("#layer-status").textContent = worldStore.layer(id).name+" moved to "+(to+1)+" of "+worldStore.layers.length;
  }
  function bindLayerDrag(grip,row,rows,id,index) {
    grip.onpointerdown = e=>{
      if (e.button || !e.isPrimary) return;
      grip.setPointerCapture(e.pointerId);
      let to = index;
      row.classList.add("lifting");
      grip.onpointermove = e=>{
        if (!grip.hasPointerCapture(e.pointerId)) return;
        const box = rows.getBoundingClientRect();
        if (e.clientY<box.top+24) rows.scrollTop -= 12;
        if (e.clientY>box.bottom-24) rows.scrollTop += 12;
        const target = Array.from(rows.children).findIndex(el=>el.getBoundingClientRect().bottom>e.clientY);
        rows.children[to].classList.remove("before","after");
        to = target<0 ? rows.children.length-1 : target;
        if (to!==index) rows.children[to].classList.add(to<index?"before":"after");
      };
      grip.onlostpointercapture = ()=>{
        grip.onpointermove = grip.onpointerup = null;
        row.classList.remove("lifting");
        rows.children[to]?.classList.remove("before","after");
      };
      grip.onpointerup = ()=>move(id,to);
    };
  }

  function order(focus,control=".edit-name") {
    const rows = $("#order");
    rows.replaceChildren();
    worldStore.layers.forEach(({id,name},index)=>{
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
      up.disabled = !index;
      down.disabled = index===worldStore.layers.length-1;
      up.onclick = ()=>move(id,index-1,".up");
      down.onclick = ()=>move(id,index+1,".down");
      bindLayerDrag(grip,row,rows,id,index);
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
  return {start,closeAll};
}
