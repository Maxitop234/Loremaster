// The web map and phone atlas use this for history, moment changes and address bar navigation.
function bindMapMoments(map) {
  const stops = $("#stops"), [back,next] = all(".turn");
  if (phone) map.atlas.insertAdjacentHTML("beforeend",'<span id="vacant" role="status" hidden>No markers yet</span>');
  else {
    map.atlas.insertAdjacentHTML("beforeend",'<button class="outline" id="vacant" hidden>No markers yet · Add marker</button>');
    $("#vacant").onclick = () => map.begin();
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
    const list = worldStore.moments();
    back.disabled = map.current===list[0];
    next.disabled = map.current===list.at(-1);
    const title = $("#folio strong");
    title.textContent = title.title = map.current.name;
    $(phone ? "#when" : "#folio span").textContent = worldCalendar.snapshotDate(map.current);
    if (phone) {
      $("#era").textContent = worldCalendar.era(map.current);
      const date = worldCalendar.snapshotDate(map.current);
      const era = worldCalendar.era(map.current);
      $("#folio").ariaLabel = map.current.name+", "+date+", "+era+". Map history";
      $("#announcement").textContent = $("#folio").ariaLabel;
    }
    drawStops(list);
    reveal();
  }

  function drawStops(list) {
    stops.replaceChildren();
    let group;
    for (const [index,moment] of list.entries()) {
      if (!index || worldCalendar.era(list[index-1])!==worldCalendar.era(moment)) {
        group = document.createElement("div");
        group.innerHTML = "<small>"+worldCalendar.era(moment)+"</small>";
        const count = list.filter(candidate=>worldCalendar.era(candidate)===worldCalendar.era(moment)).length;
        group.style.setProperty("--count",count);
        stops.append(group);
      }
      const button = document.createElement("button");
      button.innerHTML = "<i></i>"+worldCalendar.snapshotDate(moment);
      if (phone) {
        const name = document.createElement("strong");
        name.textContent = moment.name;
        button.prepend(name);
      }
      button.title = button.ariaLabel = moment.name+", "+worldCalendar.snapshotDate(moment);
      if (moment===map.current) button.setAttribute("aria-current","date");
      else if (!phone) button.tabIndex = -1;
      button.onclick = () => { if (phone) $("#dates").close(); openMoment(moment); };
      group.append(button);
    }
  }

  async function discard() {
    if (map.draft || map.moving || !map.cursor.hidden || map.drag?.pin) {
      if (!await confirmChange(map.moving || map.drag?.pin ? "Discard move?" : "Discard marker?",
        "Your unfinished changes on this map will be lost.","Discard","Keep editing")) {
        if (!map.editor.open && !map.confirm.open) map.atlas.focus({preventScroll:true});
        return false;
      }
      map.editor.close();
      map.confirm.close();
      map.cancel();
    }
    if (map.drag) map.endDrag();
    map.dismiss();
    return true;
  }
  function address(moment,replace) {
    const url = new URL(location.href);
    url.searchParams.set("moment",moment.id);
    url.searchParams.delete("place");
    history[replace?"replaceState":"pushState"](null,"",url);
  }
  let request = 0;
  async function openMoment(moment,replace=false) {
    if (!moment) return;
    const version = ++request;
    const image = new Image();
    image.src = worldStore.source(moment.image);
    await image.decode();
    if (version!==request) return;
    const active = document.activeElement;
    const focus = $("#history").contains(active) || map.sea.contains(active) || map.panel.contains(active);
    map.layers.closeAll();
    if (!await discard()) return address(map.current,true);
    showMoment(moment,image,replace);
    strip();
    if (focus) $(phone ? "#folio" : "#stops [aria-current]").focus({preventScroll:true});
  }

  function showMoment(moment,image,replace) {
    $(".sea[inert]")?.remove();
    const fade = map.current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const old = fade && map.sea.cloneNode(true);
    const reset = map.setImageRatio(image);
    if (phone) clearMapToast();
    map.rememberPin(null);
    map.current = moment;
    map.sea.hidden = false;
    address(moment,replace);
    $(".chart").src = image.src;
    map.layers.render();
    map.updateRoute();
    map.replacePins(moment.pins);
    $("#vacant").hidden = !!map.pins.size;
    map.drawMoment(reset);
    if (old) {
      old.setAttribute("aria-hidden","true");
      old.inert = true;
      old.querySelectorAll(".marker,.route").forEach(el=>el.remove());
      map.sea.after(old);
      old.animate({opacity:[1,0]},180).onfinish = () => old.remove();
    }
  }

  function step(delta) {
    const list = worldStore.moments();
    openMoment(list[list.indexOf(map.current)+delta]);
  }
  back.onclick = () => step(-1);
  next.onclick = () => step(1);
  $("#history").onkeydown = e=>{
    const list = worldStore.moments();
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
    composePoint(moment=>{
      if (phone) pendingMapChange();
      openMoment(moment,edit);
    },edit ? map.current : null);
  }
  $("#new-moment").onclick = () => compose(false);
  $(phone ? "#edit-moment" : "#folio button").onclick = () => compose(true);
  function fromAddress() {
    const id = new URLSearchParams(location.search).get("moment");
    const list = worldStore.moments();
    if (id && !worldStore.find(id)?.image) {
      if (phone) {
        notify("No map for this point. Choose a moment.");
        return openMoment(list[0],true);
      }
      location.replace("time.html?point="+encodeURIComponent(id)+"&theme="+html.dataset.theme);
      return Promise.resolve();
    }
    return openMoment(worldStore.find(id) || list.find(moment=>moment.id==="0") || list[0],true);
  }
  window.onpopstate = fromAddress;
  return {step, fromAddress, reveal};
}
