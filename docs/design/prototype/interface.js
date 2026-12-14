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
  const [name, kind, description] = lore[key];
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
  if (el.hasAttribute("data-close")) {
    const surface = el.closest("dialog,.popover");
    if (surface.close) surface.close();
    else {
      surface.hidden = true;
      $(".marker[aria-pressed=true]")?.focus();
      all(".marker").forEach(pin => pin.ariaPressed = "false");
    }
  }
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
    const [name,kind,desc] = lore[key];
    const match = [...(examples[key] ? [examples[key]] : []),
      ["Title",name],["Kind",kind],["Body",desc]].find(([,text]) => text.toLowerCase().includes(query));
    if (!match || page === "empty") continue;
    const [source,text] = match;
    const index = text.toLowerCase().indexOf(query);
    const excerpt = text.slice(0,index) + "<mark>" + text.slice(index,index+query.length) + "</mark>" + text.slice(index+query.length);
    const href = key === "iria" ? 'href="entity.html?theme=' + html.dataset.theme + '"' : 'href="#' + key + '" data-peek="' + key + '"';
    const thumb = ["iria","port","fleet","oran"].includes(key)
      ? '<img class="thumb" alt="" src="art/' + key + '.webp">'
      : '<b class="thumb teal" aria-hidden="true">' + name[0] + '</b>';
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
    if (e.key === "Enter") (selected || $("#matches button"))?.click();
    if (!hits.length || !["ArrowDown","ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const next = hits[(hits.indexOf(selected) + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length];
    selected.classList.remove("selected");
    next.classList.add("selected");
    next.scrollIntoView({block:"nearest"});
  };
  if (params.has("kind") && params.get("kind") !== "All") field.value = params.get("kind");
  if (field.value || params.has("kind")) openSearch();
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
if (page === "list") {
  function filter() {
    let count = 0;
    for (const el of all(".results a")) {
      el.hidden = !el.textContent.toLowerCase().includes($(".find input").value.toLowerCase()) ||
        !el.querySelector(".kind").textContent.includes($(".filters select").value);
      if (!el.hidden) count++;
    }
    $("#count").textContent = count + (count === 1 ? " entity" : " entities");
    $(".none").hidden = !!count;
  }
  $(".find input").oninput = $(".filters select").onchange = filter;
  filter();
}
if (page === "capture" && params.has("new")) $("textarea").value = "";
if (page === "capture") $(".capture").onsubmit = e => {
  e.preventDefault();
  $(".capture button").textContent = "Saved on this phone";
  $(".capture button").disabled = true;
};
if (page === "sync" && params.get("online") === "1") {
  $(".offline").hidden = true;
  $(".online").hidden = false;
  $("#sync-reason").hidden = true;
  const sync = $("[data-sync]");
  sync.removeAttribute("aria-describedby");
  sync.disabled = false;
  sync.onclick = () => {
    sync.disabled = true;
    sync.textContent = "Syncing…";
    setTimeout(() => {
      $(".online").hidden = true;
      $("#queue").hidden = true;
      $("#pending").textContent = "No pending changes";
      $("#last-sync").textContent = "Just now";
      sync.textContent = "Synced";
      notify("Both changes synced.");
    }, 900);
  };
}
all("[data-event]").forEach(el => el.onclick = () => {
  all("[data-event]").forEach(button => button.ariaPressed = String(el === button));
  all(".event-detail").forEach(card => card.hidden = card.id !== "event-" + el.dataset.event);
});

// Keep the pins and the route in map coordinates, even during a drag.
if ($(".atlas")) {
  const atlas = $(".atlas");
  const sea = $(".sea");
  const panel = $(".popover");
  let scale = 1, x = 0, y = 0, drag;
  function place() {
    const clamp = (v,max) => Math.max(-max, Math.min(max,v));
    x = clamp(x,(sea.offsetWidth * scale - atlas.clientWidth)/2);
    y = clamp(y,(sea.offsetHeight * scale - atlas.clientHeight)/2);
    sea.style.transformOrigin = "center";
    sea.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    sea.style.setProperty("--inverse",1/scale);
  }
  function pin(el) {
    const key = el.dataset.pin;
    if (phone) return preview(key);
    all(".marker").forEach(item => item.ariaPressed = String(item === el));
    $(".popover>div").innerHTML = (key === "port" ? '<img src="art/port.webp" alt="">' : "") +
      '<span class="muted">Location</span><h2>' + lore[key][0] + '</h2><a class="primary" href="#' +
      key + '" data-peek="' + key + '">Open location</a>';
    panel.hidden = false;
    const bounds = el.getBoundingClientRect();
    const base = atlas.getBoundingClientRect();
    panel.style.left = Math.min(atlas.clientWidth-panel.offsetWidth-12, Math.max(12,bounds.left-base.left+24-panel.offsetWidth/2))+"px";
    panel.style.top = (bounds.top-base.top > panel.offsetHeight+12 ? bounds.top-base.top-panel.offsetHeight-8 : bounds.bottom-base.top+4)+"px";
  }
  all(".marker").forEach(el => el.onclick = () => pin(el));
  all("[data-layer]").forEach(el => el.onchange = () => {
    const key = el.dataset.layer;
    if (key === "route") $(".route").style.display = el.checked ? "" : "none";
    else all(key === "town" ? ".port" : ".marker:not(.port)").forEach(item => {
      item.hidden = !el.checked;
      if (item.hidden && item.ariaPressed === "true") panel.hidden = true;
    });
  });
  all("[data-zoom]").forEach(el => el.onclick = () => {
    scale = Math.min(3,Math.max(1,scale+Number(el.dataset.zoom)*0.5));
    panel.hidden = true;
    place();
  });
  sea.onpointerdown = e => {
    if (e.target.closest("button")) return;
    drag = [e.clientX-x,e.clientY-y];
    sea.setPointerCapture(e.pointerId);
    panel.hidden = true;
  };
  sea.onpointermove = e => {
    if (!drag) return;
    x = e.clientX-drag[0]; y = e.clientY-drag[1];
    place();
  };
  sea.onlostpointercapture = () => drag = null;
  if (!phone) pin($(".port"));
  window.addEventListener("resize", () => {
    place();
    if (!panel.hidden) pin($(".marker[aria-pressed=true]"));
  });
}


if (page === "graph") {
  function arrows() {
    const box = $(".network");
    all("[data-dx]").forEach(label => {
      const angle = Math.atan2(label.dataset.dy * box.clientHeight, label.dataset.dx * box.clientWidth);
      label.querySelector("svg").style.transform = "rotate(" + angle + "rad)";
    });
  }
  arrows();
  window.addEventListener("resize", arrows);
}

