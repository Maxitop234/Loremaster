// Shared by the web screens. Build links before interface.js applies the theme.
(() => {
  const rail = document.querySelector(".rail");
  const page = document.body.id;
  const empty = page === "empty";
  const current = ({empty:"home", palette:"entity", "no-results":"entity"})[page] || page;
  const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
  const globe = icon("M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-9 9 0 18 9-9 0-18");
  const destinations = [
    ["home", "World home", empty ? "empty.html" : "home.html", "M3 10 12 3l9 7v10H15v-7H9v7H3Z"],
    ["entity", "Entities", empty ? "empty.html?kind=All" : "entity.html?kind=All", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6V20"],
    ["graph", "Relationships", "graph.html", "M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M10 8l-4 7m8-7 4 7M8 18h8"],
    ["map", "Map", "map.html", "M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17"],
    ["time", "Timeline", "time.html", "M3 6h11m4 0h3M3 12h3m4 0h11M3 18h11m4 0h3M16 4v4m-8 2v4m8 2v4"],
    ["create", "Create entity", null, "M5 12h14M12 5v14"],
    ["search", "Search", null, "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5"]
  ];
  function destination([key, name, href, path], inDock = false) {
    const active = !inDock && key === current ? 'aria-current="page"' : "";
    const content = icon(path) + (inDock ? name : "");
    const attributes = `aria-label="${name}" ${active}`;
    return href
      ? `<a href="${href}" ${attributes}>${content}</a>`
      : `<button data-${key === "create" ? "create" : "search"} ${attributes}>${content}</button>`;
  }

  const kinds = [
    ["Character", "purple", "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-1c0-8 16-8 16 0v1"],
    ["Location", "blue", "M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0"],
    ["Faction", "pink", "M5 22V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0"],
    ["Event", "gold", "M3 6h18v15H3ZM3 10h18M8 3v5m8-5v5M8 15h2m4 0h2"],
    ["Item", "teal", "m12 2 10 6-10 6L2 8Zm10 6v9l-10 5-10-5V8m10 6v8"]
  ];
  rail.innerHTML = `
    <a class="brand" aria-label="Loremaster screen index" href="index.html">
      <svg aria-hidden="true" viewBox="0 0 36 36"><path d="M2 9v20c6-2 10-1 16 3 6-4 10-5 16-3V9M7 5v19q6-1 11 4 5-5 11-4V5Q23 5 18 10 13 5 7 5Z"/><path d="M18 10v17M11 11l3 2m8 0 3-2"/></svg>
    </a>
    <button data-switch aria-label="Switch world · The Glass Sea">${empty ? globe : '<img src="art/sea.webp" alt="">'}</button>
    ${destination(destinations.find(([key]) => key === "search"))}
    <nav aria-label="World">
      ${destinations.filter(([key]) => key !== "create" && key !== "search").map(item => destination(item)).join("")}
      ${empty ? "" : `<button popovertarget="kinds" aria-label="Browse by kind">
        ${icon("M3 3h7v7H3ZM17.5 3 22 10h-9ZM3 17.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0ZM17.5 13l4.5 4.5-4.5 4.5-4.5-4.5Z")}
      </button>`}
    </nav>
    ${empty ? "" : `<nav aria-label="Pinned entities">
      <a href="entity.html" aria-label="Iria Vale"><img alt="" src="art/iria.webp"></a>
      <a href="#port" data-peek="port" aria-label="Vesper Quay"><img alt="" src="art/port.webp"></a>
      <a href="#fleet" data-peek="fleet" aria-label="Red Fleet"><img alt="" src="art/fleet.webp"></a>
    </nav>`}
    <footer>
      <button id="launcher" aria-label="Open navigation dock" aria-keyshortcuts="Alt+J" aria-haspopup="dialog" aria-controls="dock">
        ${icon("M3 14h18v6H3ZM8 9l4-4 4 4M8 17h.1m4 0h.1m4 0h.1")}
      </button>
      <button class="theme" aria-label="Switch theme">
        ${icon("M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z")}
        ${icon("M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1")}
      </button>
      <button popovertarget="account" aria-label="Account · Mara Lin"><span class="avatar">ML</span></button>
    </footer>`;

  document.body.insertAdjacentHTML("beforeend", `
    <div popover id="account" class="flyout">
      <h3>Mara Lin</h3><button class="row" data-switch>${globe} Your worlds</button>
    </div>
    ${empty ? "" : `<nav popover id="kinds" class="flyout" aria-label="Browse by kind">
      <h3>Browse by kind</h3>
      ${kinds.map(([kind, color, path]) => `
        <a class="row" href="entity.html?kind=${kind}"><span class="${color}">${icon(path)}</span>
          ${kind}s<small>${Object.values(lore).filter(entry => entry[1] === kind).length}</small>
        </a>`).join("")}
    </nav>`}
    <dialog id="dock" aria-label="Navigation dock" aria-describedby="dock-help">
      <nav aria-label="Workspace actions">${destinations.map(item => destination(item, true)).join("")}</nav>
      <div id="dock-help"><span><kbd>←</kbd> <kbd>→</kbd> or scroll to choose</span>
        <span><kbd>Enter</kbd> Open</span><span><kbd>Esc</kbd> Close</span>
      </div>
    </dialog>`);

  const dock = document.querySelector("#dock");
  const launcher = document.querySelector("#launcher");
  const items = Array.from(dock.querySelector("nav").children);
  let selected;
  function select(index) {
    const count = items.length;
    selected = (index + count) % count;
    // Keep the current action in the middle without reordering the DOM.
    items.forEach((item, i) => {
      item.style.order = (i - selected + Math.floor(count / 2) + count) % count;
      item.tabIndex = i === selected ? 0 : -1;
    });
    items[selected].focus({preventScroll:true});
  }
  function openDock() {
    if (document.querySelector("dialog[open], :popover-open")) return;
    if (document.activeElement === document.body) launcher.focus({preventScroll:true});
    dock.showModal();
    select(destinations.findIndex(([key]) => key === current));
  }
  launcher.onclick = openDock;
  document.addEventListener("keydown", e => {
    if (e.altKey && e.code === "KeyJ" && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      if (!e.repeat) openDock();
    }
  });
  dock.onkeydown = e => {
    if (!["ArrowLeft","ArrowRight","Tab"].includes(e.key)) return;
    e.preventDefault();
    const backwards = e.key === "ArrowLeft" || (e.key === "Tab" && e.shiftKey);
    select(selected + (backwards ? -1 : 1));
  };
  document.addEventListener("wheel", e => {
    if (!dock.open || e.ctrlKey) return;
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (delta) select(selected + Math.sign(delta));
  }, {passive:false});
  // Close before the shared click handlers open Search or Create entity.
  dock.onclick = e => {
    if (e.target === dock || e.target.closest("a,button")) dock.close();
    else items[selected].focus({preventScroll:true});
  };

  let dwell;
  function cancelDwell() {
    clearTimeout(dwell);
  }
  document.addEventListener("pointermove", e => {
    cancelDwell();
    if (!dock.open && e.pointerType === "mouse" && !e.buttons && e.clientY >= innerHeight - 6) {
      dwell = setTimeout(openDock, 400);
    }
  });
  document.addEventListener("pointerdown", cancelDwell);
  document.documentElement.addEventListener("pointerleave", cancelDwell);
  window.addEventListener("blur", cancelDwell);
})();
