const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const phone = document.body.classList.contains("phone");
const page = document.body.id;
const params = new URLSearchParams(location.search);
const html = document.documentElement;
const peek = $("#peek");
const create = $("#create");
const finder = $("#finder");
const escapeText = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const queue = {pending: ["iria", "glass"], online: false, resolution: "", synced: false};
function loadQueue() {
  try {
    Object.assign(queue, JSON.parse(sessionStorage.getItem("glass-sea-sync")));
  } catch { /* Keep the current page's state without storage. */ }
}
function updateChip() {
  const chip = $(".sync-chip");
  const count = queue.pending.length;
  const label = count ? count + " pending" : queue.online ? "Synced" : "Offline";
  chip.querySelector("span").textContent = label;
  chip.classList.toggle("synced", queue.online && !count);
  chip.ariaLabel = "Sync, " + label;
}
const hasTabs = phone && page !== "edit" && page !== "capture";
if (hasTabs) {
  $("main").insertAdjacentHTML("beforeend", `<nav><a href="list.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6V20"/></svg>Lore</a>
<a href="atlas.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17"/></svg>Map</a>
<a href="capture.html?new=1"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg>Capture</a>
<a href="search.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5"/></svg>Search</a>
<a href="worlds.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-9 9 0 18 9-9 0-18"/></svg>Worlds</a>
</nav>`);
}
if (page === "new-world") {
  const messages = {
    "list.html": "No pages yet. Choose a starter to begin.",
    "atlas.html": "This world has no maps yet.",
    "search.html": "There are no pages to search yet."
  };
  for (const tab of all("nav a")) {
    const target = tab.getAttribute("href");
    if (target === "worlds.html") continue;
    // Keep the sample world's destinations out of the empty world.
    const action = document.createElement("button");
    action.append(...tab.childNodes);
    action.onclick = () => {
      if (target === "capture.html?new=1") $("#blank-page").click();
      else notify(messages[target]);
    };
    tab.replaceWith(action);
  }
} else if (hasTabs) {
  const current = page === "read" ? "list" : page;
  $("header").insertAdjacentHTML("beforeend", '<a href="sync.html" class="sync-chip row"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 4v6h-6M3 20v-6h6M21 10C18 1 7 1 4 8m-1 6c3 9 14 9 17 2"/></svg><span></span></a>');
  const active = current === "sync" ? $(".sync-chip") : $(`nav a[href="${current}.html"]`);
  active.setAttribute("aria-current", "page");
  active.classList.add("selected");
  loadQueue();
  updateChip();
  window.addEventListener("pageshow", event => {
    if (event.persisted) {
      loadQueue();
      updateChip();
    }
  });
}

function theme(dark) {
  html.dataset.theme = dark ? "dark" : "light";
  $(".theme")?.setAttribute("aria-label", dark ? "Use light theme" : "Use dark theme");
  if (page === "worlds") $(".theme span").textContent = $(".theme").ariaLabel;
  all("a[href*='.html']").forEach(a => {
    const url = new URL(a.href);
    url.searchParams.set("theme", html.dataset.theme);
    a.href = url;
  });
}
theme(params.get("theme") === "dark");
if ($(".theme")) $(".theme").onclick = () => theme(html.dataset.theme !== "dark");

function go(name) {
  location.href = name + ".html?theme=" + html.dataset.theme;
}
function notify(text) {
  const toast = $(".toast");
  toast.textContent = text;
  toast.hidden = false;
  setTimeout(() => toast.hidden = true, 2400);
}
function preview(key) {
  const {name, kind, summary: description} = lore[key];
  const picture = ["fleet","port","oran","iria"].includes(key)
    ? '<img alt="" src="art/' + key + '.webp">' : "";
  $("#peek>div").innerHTML = picture + '<span class="muted">' + kind +
    '</span><h2 id="peek-title">' + name + '</h2><p>' + description + '</p>';
  if (!peek.open) peek.showModal();
}
function start(opener) {
  const {create: title, origin} = opener.dataset;
  const source = $("#create-origin");
  source.hidden = !origin;
  source.textContent = origin ? "Linked from " + origin : "";
  $("#create form").reset();
  $("#kind-error").hidden = true;
  $("#create select").value = opener.dataset.kind || "";
  $("#create select").removeAttribute("aria-invalid");
  $("#create input").value = title;
  // The dock closes before its click reaches this handler. Restore it on dismissal.
  const dock = opener.closest("#dock");
  create.onclose = dock ? () => {
    dock.showModal();
    opener.focus();
  } : null;
  opener.focus({preventScroll:true});
  create.showModal();
}
if (create) {
  const kind = $("#create select");
  const error = $("#kind-error");
  kind.oninvalid = e => {
    e.preventDefault();
    error.hidden = false;
    kind.setAttribute("aria-invalid", "true");
    if ($("#create input").validity.valid) kind.focus();
  };
  kind.onchange = () => {
    if (!kind.value) return;
    error.hidden = true;
    kind.removeAttribute("aria-invalid");
  };
  $("#create form").onsubmit = e => {
    e.preventDefault();
    const title = $("#create input").value.trim();
    if (!title) return;
    create.onclose = null;
    create.close();
    finder?.close();
    $("#peek>div").innerHTML = '<span class="muted">' + kind.value +
      '</span><h2 id="peek-title">' + escapeText(title) +
      '</h2><p contenteditable="true">Start writing here.</p>';
    peek.showModal();
    $("#peek p").focus();
  };
}
document.addEventListener("click", e => {
  const el = e.target.closest("button,a");
  if (!el) return;
  if (el.hasAttribute("data-close")) el.closest("dialog").close();
  if (el.hasAttribute("data-switch")) {
    e.preventDefault();
    $("#peek>div").innerHTML = '<h2 id="peek-title">Your worlds</h2>' +
      '<a class="row worldLink" href="home.html?theme=' + html.dataset.theme +
      '"><img alt="" class="thumb" src="art/sea.webp">The Glass Sea</a>' +
      '<a class="quiet worldLink" href="empty.html?theme=' + html.dataset.theme + '">Create world</a>';
    peek.showModal();
  }
  if (el.dataset.peek) {
    e.preventDefault();
    preview(el.dataset.peek);
  }
  if (el.hasAttribute("data-search")) openSearch();
  if (el.hasAttribute("data-create")) start(el);
  if (el.hasAttribute("data-world") || el.hasAttribute("data-archive")) {
    e.preventDefault();
    $("#peek>div").innerHTML = el.hasAttribute("data-world")
      ? '<h2 id="peek-title">Create world</h2><form action="new-world.html"><input type="hidden" name="theme" value="' + html.dataset.theme + '"><label>World name<input name="world" required></label><button class="primary">Create world</button></form>'
      : '<h2 id="peek-title">Before the Stilling</h2><p>This draft is archived. Open The Glass Sea to read the current version.</p><a href="list.html?theme=' + html.dataset.theme + '" class="primary">Open The Glass Sea</a>';
    peek.showModal();
  }
});

if ($("[data-welcome]")) {
  const name = params.get("world")?.trim() || $("h1").textContent;
  $("h1").textContent = name;
  if (!phone) {
    $("header a").textContent = name;
    $("[data-switch]").ariaLabel = "Switch world · " + name;
    finder.ariaLabel = $("#finder input").placeholder = "Search " + name;
    if (params.has("world")) {
      all('a[href*="empty.html"]').forEach(link => link.href = location.href);
    }
  }

  const picker = $(".welcome input[type=file]");
  $("#choose-cover").onclick = () => picker.click();
  picker.onchange = () => {
    const file = picker.files[0];
    if (!file) return;
    const cover = new Image();
    cover.alt = "";
    const url = URL.createObjectURL(file);
    cover.onload = () => {
      URL.revokeObjectURL(url);
      $(".winter-cover").replaceChildren(cover);
      $("#choose-cover span").textContent = "Change cover";
    };
    cover.onerror = () => {
      URL.revokeObjectURL(url);
      notify("Choose an image your browser can display.");
    };
    cover.src = url;
    picker.value = "";
  };

  all(".starters button").forEach(button => {
    const kind = button.dataset.kind;
    button.insertAdjacentHTML("afterbegin", entryThumbnail({kind}));
    button.insertAdjacentHTML("beforeend", `<span class="kind ${kinds[kind][0]}">${kind}</span>`);
  });
  $("#blank-page").onclick = () => {
    $("#peek>div").innerHTML = '<h2 id="peek-title">Blank page</h2><textarea aria-label="Page text" rows="6" autofocus></textarea>';
    peek.showModal();
  };
}

// Four examples of where a weighted search can match.
const examples = {
  glass:["Title","Glass compass"], fleet:["Tag","glass traders"],
  iria:["Field","Instrument: Glass compass"], still:["Body","…the sea turned to glass."]
};
function entryThumbnail({art, kind}) {
  if (art) return `<img class="thumb" alt="" src="art/${art}.webp">`;
  const [color, path] = kinds[kind];
  return `<span class="thumb ${color}" aria-hidden="true">
    <svg viewBox="0 0 24 24"><path d="${path}"/></svg></span>`;
}

function search() {
  const value = $("#finder input").value.trim();
  const query = value.toLowerCase();
  const results = [];
  for (const key of [...new Set([...Object.keys(examples), ...Object.keys(lore)])]) {
    const {name,kind,summary:desc} = lore[key];
    const match = [...(examples[key] ? [examples[key]] : []),
      ["Title",name],["Kind",kind],["Body",desc]].find(([,text]) => text.toLowerCase().includes(query));
    if (!match || page === "empty" || (page === "entities" && params.has("empty"))) continue;
    const [source,text] = match;
    const index = text.toLowerCase().indexOf(query);
    const excerpt = text.slice(0,index) + "<mark>" + text.slice(index,index+query.length) + "</mark>" + text.slice(index+query.length);
    const href = key === "iria" ? 'href="entity.html?theme=' + html.dataset.theme + '"' : 'href="#' + key + '" data-peek="' + key + '"';
    results.push('<a class="row" ' + href + '>' + entryThumbnail(lore[key]) + '<span><strong>' + name + '</strong><span>' + excerpt + '</span></span><small>' + source + '</small></a>');
  }
  $("#matches").innerHTML = results.join("") ||
    '<div class="none"><h2>No results for “' + escapeText(value || "this world") +
    '”</h2><p>Try a shorter name or create a page for it.</p><button data-create="" class="primary">Create entity</button></div>';
  if (!results.length) $("#matches button").dataset.create = value;
  $("#matches a")?.classList.add("selected");
}
function openSearch() {
  if (!finder) return go("palette");
  search();
  finder.showModal();
  $("#finder input").focus();
}
if ($("[data-search]")) {
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (!document.querySelector("dialog[open]")) openSearch();
      else if (finder?.open && !create.open) finder.close();
    }
  });
}
if (finder) {
  const field = $("#finder input");
  field.oninput = search;
  field.onkeydown = e => {
    const hits = all("#matches a");
    const selected = $("#matches .selected");
    if (e.key === "Enter") {
      e.preventDefault();
      (selected || $("#matches button"))?.click();
    }
    if (!hits.length || !["ArrowDown","ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const next = hits[(hits.indexOf(selected) + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length];
    selected.classList.remove("selected");
    next.classList.add("selected");
    next.scrollIntoView({block:"nearest"});
  };
  if (field.value) openSearch();
}

function write(on) {
  all(".story>p,.story>h2").forEach(el => el.contentEditable = on);
  all(".story .mention").forEach(el => el.contentEditable = false);
  if ($("#write")) $("#write").textContent = on ? "Save" : "Edit entity";
}
if ($("#write")) $("#write").onclick = () => {
  const editing = $(".story p").isContentEditable;
  write(!editing);
  $(".saved").hidden = editing;
  if (!editing) $(".story p").focus();
};
if (page === "edit") write(true);
const searchableIdeas = [];
if (["capture", "list", "search"].includes(page)) {
  const key = "glass-sea-ideas";
  let ideas = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (Array.isArray(saved)) ideas = saved.filter(text => typeof text === "string");
  } catch { /* Keep captures in memory when storage is unavailable. */ }

  searchableIdeas.push(...ideas,
    "Who lights the beacon on nights when the keeper is at sea?",
    "Oran recognises a ship by the sound of its rigging."
  );

  function ideaList() {
    const list = document.createElement("ol");
    list.className = "ideas";
    for (const [index, text] of searchableIdeas.entries()) {
      const item = document.createElement("li");
      const title = document.createElement("h3");
      const [first, ...rest] = text.split("\n");
      item.id = "idea-" + index;
      title.textContent = first;
      item.append(title);
      if (rest.length) item.append(rest.join("\n"));
      list.append(item);
    }
    return list;
  }

  if (page === "list" && params.has("ideas")) {
    const link = $(".lore-heading a");
    $("h1").textContent = "Ideas";
    link.textContent = "Entities";
    link.href = "list.html?theme=" + html.dataset.theme;
    $("#browser").hidden = true;
    $(".scroll").append(ideaList());
  }

  if (page === "capture") {
    const field = $(".capture textarea");
    const status = $(".capture [role=status]");
    const actions = $("#idea-actions");
    const save = $(".capture>button");
    const next = actions.querySelector("button");
    if (params.has("new")) field.value = "";
    field.oninput = () => field.setCustomValidity("");
    $(".capture").onsubmit = e => {
      e.preventDefault();
      const text = field.value.trim();
      if (!text) {
        field.setCustomValidity("Write an idea before saving.");
        field.reportValidity();
        return;
      }
      ideas.unshift(text);
      searchableIdeas.unshift(text);
      try {
        sessionStorage.setItem(key, JSON.stringify(ideas));
        status.textContent = "Saved to Ideas in Lore";
        $("#idea-actions a").onclick = null;
      } catch {
        status.textContent = "Saved in Ideas on this page only";
        $("#idea-actions a").onclick = event => {
          event.preventDefault();
          $("#peek>div").innerHTML = '<h2 id="peek-title">Ideas</h2>';
          $("#peek>div").append(ideaList());
          peek.showModal();
        };
      }
      $("h1").textContent = "Saved idea";
      field.readOnly = true;
      save.hidden = true;
      actions.hidden = false;
      next.focus();
    };
    next.onclick = () => {
      field.value = "";
      field.readOnly = false;
      $("h1").textContent = "New idea";
      status.textContent = "Saves to Ideas in Lore";
      actions.hidden = true;
      save.hidden = false;
      field.focus();
    };
  }
}
if (page === "sync") {
  const versions = $("#versions");
  const compare = $("#compare");
  const keep = $("#keep-web");
  const close = $("#versions [data-close]");
  const port = $("#queue [data-peek=port]");
  const sync = $("[data-sync]");
  if (params.has("online")) queue.online = params.get("online") === "1";
  const entries = all("#queue .entry");
  let syncing = false;

  function updateQueue() {
    const count = queue.pending.length;
    for (const entry of entries) entry.hidden = !queue.pending.includes(entry.dataset.key);
    $(".conflict").hidden = !!queue.resolution;
    $("#kept").hidden = queue.resolution !== "web";
    $(".offline").hidden = queue.online;
    $(".online").hidden = !queue.online || !count;
    $("#sync-reason").hidden = queue.online;
    if (queue.online) sync.removeAttribute("aria-describedby");
    else sync.setAttribute("aria-describedby", "sync-reason");
    if (queue.synced) $("#last-sync").textContent = "Just now";
    updateChip();
    try {
      sessionStorage.setItem("glass-sea-sync", JSON.stringify(queue));
    } catch { /* The queue still works in memory. */ }
    $("#pending").textContent = count === 1 ? "1 pending change" : (count || "No") + " pending changes";
    sync.disabled = !queue.online || syncing || !count;
    sync.textContent = syncing ? "Syncing…" : count ? "Sync now" : "Synced";
  }

  compare.onclick = () => versions.showModal();
  versions.onkeydown = e => {
    if (e.key !== "Tab") return;
    if (e.target === (e.shiftKey ? close : keep)) {
      e.preventDefault();
      (e.shiftKey ? keep : close).focus();
    }
  };
  keep.onclick = () => {
    versions.close();
    queue.resolution = "web";
    updateQueue();
    $("#kept").focus();
  };
  all("[data-restore]").forEach(button => button.onclick = () => {
    versions.close();
    queue.resolution = "phone";
    queue.pending.push("port");
    updateQueue();
    port.focus();
    notify("Phone version restored. It will sync next.");
  });

  updateQueue();
  window.addEventListener("pageshow", event => {
    if (event.persisted) updateQueue();
  });
  sync.onclick = () => {
    const batch = [...queue.pending];
    syncing = true;
    updateQueue();
    setTimeout(() => {
      queue.pending = queue.pending.filter(key => !batch.includes(key));
      queue.synced = true;
      syncing = false;
      updateQueue();
      if (!queue.pending.length) notify(batch.length === 1 ? "1 change synced." : batch.length + " changes synced.");
    }, 900);
  };
}
if (page === "time") {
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

function labelMarker(pin, {name,kind}) {
  const [color,path] = kinds[kind];
  pin.ariaLabel = name + ", " + kind;
  pin.innerHTML = `<svg class="${color}" aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg><span></span>`;
  pin.lastElementChild.textContent = name;
}

// Keep the pins and the route in map coordinates, even during a drag.
if (page === "atlas") {
  const atlas = $(".atlas");
  const sea = $(".sea");
  const markers = all(".marker");
  const bounds = el => el.getBoundingClientRect();
  let scale = 1, x = 0, y = 0, drag, selected;

  function labels() {
    const box = bounds(atlas);
    const bottom = peek.open ? Math.min(box.bottom,bounds(peek).top) : box.bottom;
    const occupied = markers.map(bounds);
    if (!peek.open) occupied.push(bounds($(".zoom")));
    // Reserve space for the selection first, then the remaining names in map order.
    const priority = selected ? [selected,...markers.filter(pin => pin !== selected)] : markers;
    for (const pin of priority) {
      const r = bounds(pin), label = pin.querySelector("span");
      const center = r.left+r.width/2;
      label.hidden = true;
      if (center < box.left || center > box.right || r.bottom < box.top || r.top > bottom) continue;
      label.hidden = false;
      const half = label.offsetWidth/2 + 6;
      label.style.translate = Math.max(box.left+half-center,Math.min(0,box.right-half-center)) + "px";
      let fallback;
      for (const above of [false,true]) {
        label.style.top = above ? -label.offsetHeight-6 + "px" : "54px";
        const rect = bounds(label);
        if (rect.top < box.top+4 || rect.bottom > bottom-4) continue;
        if (pin === selected) fallback = label.style.top;
        if (occupied.some(b => rect.left < b.right+4 && rect.right > b.left-4 &&
            rect.top < b.bottom+4 && rect.bottom > b.top-4)) continue;
        fallback = label.style.top;
        break;
      }
      label.hidden = !fallback;
      if (fallback) {
        label.style.top = fallback;
        occupied.push(bounds(label));
      }
    }
  }
  function place() {
    const clamp = (v,max) => Math.max(-max, Math.min(max,v));
    const width = sea.offsetWidth*scale, height = sea.offsetHeight*scale;
    const limitX = (width-atlas.clientWidth)/2, limitY = (height-atlas.clientHeight)/2;
    x = clamp(x,limitX);
    y = clamp(y,limitY);
    // Centre the selection above the sheet without changing the underlying pan.
    let dx = x, dy = y;
    if (selected) {
      const covered = Math.max(0,bounds(atlas).bottom-bounds(peek).top);
      dx = clamp((0.5-parseFloat(selected.style.left)/100)*width,limitX);
      dy = clamp((0.5-parseFloat(selected.style.top)/100)*height,limitY+covered/2)-covered/2;
    }
    sea.style.transformOrigin = "center";
    sea.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + scale + ")";
    sea.style.setProperty("--inverse",1/scale);
    labels();
  }
  for (const pin of markers) {
    labelMarker(pin,lore[pin.dataset.pin]);
    pin.onfocus = () => {
      if (!pin.matches(":focus-visible") || selected) return;
      const r = bounds(pin), box = bounds(atlas);
      x += box.left+box.width/2-r.left-24;
      y += box.top+box.height/2-r.top-24;
      place();
    };
    pin.onclick = () => {
      selected = pin;
      pin.ariaPressed = "true";
      preview(pin.dataset.pin);
      place();
    };
  }
  peek.onclose = () => {
    selected.ariaPressed = "false";
    selected = null;
    place();
  };
  document.addEventListener("keydown", e => {
    if (peek.open || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowLeft") x += 48;
    else if (e.key === "ArrowRight") x -= 48;
    else if (e.key === "ArrowUp") y += 48;
    else if (e.key === "ArrowDown") y -= 48;
    else return;
    e.preventDefault();
    place();
  });
  document.fonts.ready.then(place);
  new ResizeObserver(place).observe(atlas);
  all("[data-zoom]").forEach(el => el.onclick = () => {
    scale = Math.min(3,Math.max(1,scale+Number(el.dataset.zoom)*0.5));
    place();
  });
  sea.onpointerdown = e => {
    // Let the browser handle a pinch without also dragging the chart.
    if (!e.isPrimary) {
      drag = null;
      return;
    }
    if (e.target.closest("button")) return;
    drag = [e.clientX-x,e.clientY-y];
    sea.setPointerCapture(e.pointerId);
  };
  sea.onpointermove = e => {
    if (!drag) return;
    x = e.clientX-drag[0]; y = e.clientY-drag[1];
    place();
  };
  sea.onlostpointercapture = () => drag = null;
}
