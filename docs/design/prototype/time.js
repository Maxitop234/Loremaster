// Renders timeline points and binds track navigation on the web timeline.
function bindTracks() {
  // Ticks count days from 1 Rime. Each river is ordered by start tick.
  const days = 30 * all(".months span").length;
  const tracks = all(".river").map(river => Array.from(river.querySelectorAll("button")));
  const details = all(".event-detail");
  tracks.forEach((track, row) => track.forEach((button, index) => {
    const {start, end, event} = button.dataset;
    button.style.left = start / days * 100 + "%";
    if (end) button.style.width = (end - start) / days * 100 + "%";
    button.setAttribute("aria-controls", "event-" + event);
    button.onclick = () => {
      $('.river [aria-pressed="true"]').ariaPressed = "false";
      button.ariaPressed = "true";
      details.forEach(card => card.hidden = card.id !== button.getAttribute("aria-controls"));
    };
    button.onkeydown = e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      let next;
      if (e.key === "ArrowLeft") next = track[index - 1];
      else if (e.key === "ArrowRight") next = track[index + 1];
      else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        const other = tracks[row + (e.key === "ArrowUp" ? -1 : 1)];
        const distance = item => Math.abs(item.dataset.start - start);
        next = other?.reduce((a, b) => distance(a) <= distance(b) ? a : b);
      } else return;
      e.preventDefault();
      if (next) {
        next.focus();
        next.click();
      }
    };
  }));
}

worldStore.ready.then(()=>{
  const [back,next] = all(".timeline h3 button");
  const mapMark =
    '<svg aria-hidden="true" viewBox="0 0 24 24">' +
    '<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/></svg>';
  $(".months").innerHTML = worldCalendar.months.map(m=>"<span>"+m+"</span>").join("");
  $("#restore").onclick = async () => {
    if (!await confirmChange("Restore sample world?",
      "Replace all points, map uploads, markers and map entries in this browser with the original sample?",
      "Restore sample world","Keep changes")) return;
    await worldStore.restoreSample();
    history.replaceState(null,"","time.html?theme="+html.dataset.theme);
    render(worldStore.find("0"));
    $("#restore").focus();
  };
  $("#add-point").onclick = () => composePoint(saved);
  function saved(point,stored) {
    render(point,stored && point.image && !point.pins.length);
    $(".event-detail:not([hidden]) .destination")?.focus();
  }
  function render(active,place=false) {
    const years = [...new Set(worldStore.points().map(point=>point.year))];
    const index = years.indexOf(active.year);
    $(".timeline h1").textContent = active.year===55?"Year of still water":"Inner islands";
    $(".timeline h3 b").innerHTML = worldCalendar.year(active)+" <span>"+worldCalendar.era(active)+"</span>";
    back.disabled = index===0;
    next.disabled = index===years.length-1;
    back.onclick = () => render(worldStore.points().find(point=>point.year===years[index-1]));
    next.onclick = () => render(worldStore.points().find(point=>point.year===years[index+1]));
    for (const card of all(".event-detail")) card.hidden = true;
    all(".river").forEach((river,trackIndex)=>{
      river.replaceChildren();
      river.previousElementSibling.textContent = worldCalendar.tracks[trackIndex];
      river.parentElement.role = "group";
      river.parentElement.ariaLabel = worldCalendar.tracks[trackIndex];
      for (const point of worldStore.points().filter(point=>point.year===active.year && point.track===trackIndex)) {
        renderTimelinePoint(river,point,active,place);
      }
    });
    bindTracks();
    layout();
  }

  function renderTimelinePoint(river,point,active,place) {
    const button = document.createElement("button");
    button.dataset.start = worldCalendar.start(point);
    if (point.duration) button.dataset.end = worldCalendar.start(point)+point.duration;
    button.dataset.event = point.id;
    button.ariaPressed = String(point===active);
    button.ariaLabel = worldCalendar.date(point)+" "+point.name+(point.image?", has map":"");
    button.innerHTML = "<span><small>"+worldCalendar.day(point)+(point.image?mapMark:"")+
      "</small>"+escapeText(point.name)+"</span>";
    button.title = point.name;
    river.append(button);
    let card = $("#event-"+point.id);
    if (!card) {
      card = document.createElement("article");
      card.id = "event-"+point.id;
      card.className = "event-detail";
      card.innerHTML = '<div><h2></h2><b></b></div>';
      $(".timeline").append(card);
    }
    card.hidden = point!==active;
    card.querySelector("h2").textContent = point.name;
    card.querySelector("b").textContent = worldCalendar.date(point)+(point.image ? "" : " · No map");
    card.querySelectorAll(".destination").forEach(a=>a.remove());
    const action = document.createElement(point.image?"a":"button");
    action.className = "quiet destination";
    action.innerHTML = mapMark+(!point.image?"Add a map":"Open map at this moment");
    if (point.image) action.href = "map.html?moment="+point.id+"&theme="+html.dataset.theme;
    else action.onclick = () => composePoint(saved,null,point);
    if (place && point===active) {
      const link = action.cloneNode();
      link.className = "primary destination";
      link.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24">' +
        '<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM9 10h6m-3-3v6"/></svg>Place markers';
      link.href = action.href+"&place=1";
      card.lastElementChild.append(link);
    }
    card.lastElementChild.append(action);
  }

  // Stack close dates on separate rows while keeping each dot on its tick.
  function layout() {
    for (const river of all(".river")) {
      const ends = [];
      for (const button of river.children) {
        const label = button.firstChild;
        const x = button.offsetLeft+(button.offsetWidth/2)*(button.dataset.end?1:0);
        const left = Math.min(x-label.offsetWidth/2,river.clientWidth-label.offsetWidth);
        label.style.translate = left+label.offsetWidth/2-x+"px";
        if (button.dataset.end) continue;
        let row = 0;
        while (ends[row]>left-10) row++;
        ends[row] = left+label.offsetWidth;
        button.style.top = -15-row*84+"px";
      }
      const lane = river.parentElement;
      lane.style.paddingTop = 92+Math.max(0,ends.length-1)*84+"px";
      lane.firstChild.style.top = river.offsetTop-12+"px";
    }
  }
  render(worldStore.find(params.get("point")) || worldStore.find("0"));
  new ResizeObserver(layout).observe($(".months"));
  document.fonts.ready.then(layout);
});
