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

function theme(dark) {
  html.dataset.theme = dark ? "dark" : "light";
  $(".theme").setAttribute("aria-label", dark ? "Use light theme" : "Use dark theme");
  all("a[href*='.html']").forEach(a => {
    const url = new URL(a.href);
    url.searchParams.set("theme", html.dataset.theme);
    a.href = url;
  });
}
theme(params.get("theme") === "dark");
$(".theme").onclick = () => theme(html.dataset.theme !== "dark");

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
function start(title) {
  create.showModal();
  const input = $("#create input");
  input.value = title;
  input.focus();
}
if (create) {
  $("#create form").onsubmit = e => {
    e.preventDefault();
    const title = $("#create input").value.trim();
    if (!title) return;
    create.close();
    finder?.close();
    $("#peek>div").innerHTML = '<span class="muted">' + $("#create select").value +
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
  if (el.hasAttribute("data-create")) start(el.dataset.create);
  if (el.hasAttribute("data-world") || el.hasAttribute("data-archive")) {
    e.preventDefault();
    $("#peek>div").innerHTML = el.hasAttribute("data-world")
      ? '<h2 id="peek-title">Create world</h2><form method="dialog"><label>World name<input required></label><button class="primary">Create world</button></form>'
      : '<h2 id="peek-title">Before the Stilling</h2><p>This draft is archived. Open The Glass Sea to read the current version.</p><a href="list.html?theme=' + html.dataset.theme + '" class="primary">Open The Glass Sea</a>';
    peek.showModal();
  }
});

// Four examples of where a weighted search can match.
const examples = {
  glass:["Title","Glass compass"], fleet:["Tag","glass traders"],
  iria:["Field","Instrument: Glass compass"], still:["Body","…the sea turned to glass."]
};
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
    const thumb = ["iria","port","fleet","oran"].includes(key)
      ? '<img class="thumb" alt="" src="art/' + key + '.webp">'
      : '<b class="thumb ' + kinds[kind][0] + '" aria-hidden="true">' + name[0] + '</b>';
    results.push('<a class="row" ' + href + '>' + thumb + '<span><strong>' + name + '</strong><span>' + excerpt + '</span></span><small>' + source + '</small></a>');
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
      else if (finder?.open) finder.close();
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
  $(".saved").textContent = editing ? "Saved" : "Editing";
  if (!editing) $(".story p").focus();
};
if (page === "edit") write(true);
if (page === "capture" && params.has("new")) $("textarea").value = "";
if (page === "capture") $(".capture").onsubmit = e => {
  e.preventDefault();
  $(".capture button").textContent = "Saved on this phone";
  $(".capture button").disabled = true;
};
if (page === "sync") {
  const versions = $("#versions");
  const compare = $("#compare");
  const keep = $("#keep-web");
  const close = $("#versions [data-close]");
  const port = $("#queue [data-peek=port]");
  const sync = $("[data-sync]");
  const online = params.get("online") === "1";
  const pending = () => all("#queue .entry:not([hidden])");
  let syncing = false;

  function updateQueue() {
    const count = pending().length;
    $("#pending").textContent = count === 1 ? "1 pending change" : (count || "No") + " pending changes";
    sync.disabled = !online || syncing || !count;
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
    $(".conflict").hidden = true;
    $("#kept").hidden = false;
    $("#kept").focus();
  };
  all("[data-restore]").forEach(button => button.onclick = () => {
    versions.close();
    $(".conflict").hidden = true;
    port.hidden = false;
    updateQueue();
    port.focus();
    notify("Phone version restored. It will sync next.");
  });

  if (online) {
    $(".offline").hidden = true;
    $(".online").hidden = false;
    $("#sync-reason").hidden = true;
    sync.removeAttribute("aria-describedby");
    sync.disabled = false;
  }
  sync.onclick = () => {
    const batch = pending();
    syncing = true;
    updateQueue();
    setTimeout(() => {
      batch.forEach(entry => entry.remove());
      syncing = false;
      $(".online").hidden = true;
      $("#last-sync").textContent = "Just now";
      updateQueue();
      if (!pending().length) notify(batch.length === 1 ? "1 change synced." : batch.length + " changes synced.");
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

// Keep the pins and the route in map coordinates, even during a drag.
if (page === "atlas") {
  const atlas = $(".atlas");
  const sea = $(".sea");
  let scale = 1, x = 0, y = 0, drag;
  function place() {
    const clamp = (v,max) => Math.max(-max, Math.min(max,v));
    x = clamp(x,(sea.offsetWidth * scale - atlas.clientWidth)/2);
    y = clamp(y,(sea.offsetHeight * scale - atlas.clientHeight)/2);
    sea.style.transformOrigin = "center";
    sea.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    sea.style.setProperty("--inverse",1/scale);
  }
  all(".marker").forEach(el => el.onclick = () => preview(el.dataset.pin));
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
  window.addEventListener("resize", place);
}
