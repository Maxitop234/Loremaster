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

tide.ready.then(()=>{
  const [back,next] = all(".timeline h3 button");
  const mapMark = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/></svg>';
  $(".months").innerHTML = tide.months.map(m=>"<span>"+m+"</span>").join("");
  $("#restore").onclick = async () => {
    if (!await confirmChange("Restore sample world?",
      "Replace all points, map uploads, markers and map entries in this browser with the original sample?",
      "Restore sample world","Keep changes")) return;
    await tide.restoreSample();
    history.replaceState(null,"","time.html?theme="+html.dataset.theme);
    render(tide.find("0"));
    $("#restore").focus();
  };
  $("#add-point").onclick = () => composePoint(saved);
  function saved(p,stored) {
    render(p,stored && p.image && !p.pins.length);
    $(".event-detail:not([hidden]) .destination")?.focus();
  }
  function render(active,place=false) {
    const years = [...new Set(tide.points().map(p=>p.year))];
    const index = years.indexOf(active.year);
    $(".timeline h1").textContent = active.year===55?"Year of still water":"Inner islands";
    $(".timeline h3 b").innerHTML = tide.year(active)+" <span>"+tide.era(active)+"</span>";
    back.disabled = index===0;
    next.disabled = index===years.length-1;
    back.onclick = () => render(tide.points().find(p=>p.year===years[index-1]));
    next.onclick = () => render(tide.points().find(p=>p.year===years[index+1]));
    for (const card of all(".event-detail")) card.hidden = true;
    all(".river").forEach((river,i)=>{
      river.replaceChildren();
      river.previousElementSibling.textContent = tide.tracks[i];
      river.parentElement.role = "group";
      river.parentElement.ariaLabel = tide.tracks[i];
      for (const p of tide.points().filter(p=>p.year===active.year && p.track===i)) {
        const b = document.createElement("button");
        b.dataset.start = tide.start(p);
        if (p.duration) b.dataset.end = tide.start(p)+p.duration;
        b.dataset.event = p.id;
        b.ariaPressed = String(p===active);
        b.ariaLabel = tide.date(p)+" "+p.name+(p.image?", has map":"");
        b.innerHTML = "<span><small>"+tide.day(p)+(p.image?mapMark:"")+"</small>"+escapeText(p.name)+"</span>";
        b.title = p.name;
        river.append(b);
        let card = $("#event-"+p.id);
        if (!card) {
          card = document.createElement("article");
          card.id = "event-"+p.id;
          card.className = "event-detail";
          card.innerHTML = '<div><h2></h2><b></b></div>';
          $(".timeline").append(card);
        }
        card.hidden = p!==active;
        card.querySelector("h2").textContent = p.name;
        card.querySelector("b").textContent = tide.date(p)+(p.image ? "" : " · No map");
        card.querySelectorAll(".destination").forEach(a=>a.remove());
        const action = document.createElement(p.image?"a":"button");
        action.className = "quiet destination";
        action.innerHTML = mapMark+(!p.image?"Add a map":"Open map at this moment");
        if (p.image) action.href = "map.html?moment="+p.id+"&theme="+html.dataset.theme;
        else action.onclick = () => composePoint(saved,null,p);
        if (place && p===active) {
          const link = action.cloneNode();
          link.className = "primary destination";
          link.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM9 10h6m-3-3v6"/></svg>Place markers';
          link.href = action.href+"&place=1";
          card.lastElementChild.append(link);
        }
        card.lastElementChild.append(action);
      }
    });
    bindTracks();
    layout();
  }
  // Stack close dates on separate rows while keeping each dot on its tick.
  function layout() {
    for (const river of all(".river")) {
      const ends = [];
      for (const b of river.children) {
        const label = b.firstChild;
        const x = b.offsetLeft+(b.offsetWidth/2)*(b.dataset.end?1:0);
        const left = Math.min(x-label.offsetWidth/2,river.clientWidth-label.offsetWidth);
        label.style.translate = left+label.offsetWidth/2-x+"px";
        if (b.dataset.end) continue;
        let row = 0;
        while (ends[row]>left-10) row++;
        ends[row] = left+label.offsetWidth;
        b.style.top = -15-row*84+"px";
      }
      const lane = river.parentElement;
      lane.style.paddingTop = 92+Math.max(0,ends.length-1)*84+"px";
      lane.firstChild.style.top = river.offsetTop-12+"px";
    }
  }
  render(tide.find(params.get("point")) || tide.find("0"));
  new ResizeObserver(layout).observe($(".months"));
  document.fonts.ready.then(layout);
});
