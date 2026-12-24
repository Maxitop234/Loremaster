// Shared by the web screens. Build links before interface.js applies the theme.
(() => {
  const rail = document.querySelector(".rail");
  const page = document.body.id;
  const empty = page === "empty" || (page === "entities" && new URLSearchParams(location.search).has("empty"));
  const current = ({entities:"entity", empty:"home", palette:"entity", "no-results":"entity"})[page] || page;
  const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
  const globe = icon("M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-9 9 0 18 9-9 0-18");
  const destinations = [
    ["home", "World home", empty ? "empty.html" : "home.html", "M3 10 12 3l9 7v10H15v-7H9v7H3Z"],
    ["entity", "Entities", empty ? "entities.html?empty=1" : "entities.html", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6V20"],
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

  rail.innerHTML = `
    <a class="brand" aria-label="Loremaster screen index" href="index.html">
      <svg aria-hidden="true" viewBox="0 0 36 36"><path d="M2 9v20c6-2 10-1 16 3 6-4 10-5 16-3V9M7 5v19q6-1 11 4 5-5 11-4V5Q23 5 18 10 13 5 7 5Z"/><path d="M18 10v17M11 11l3 2m8 0 3-2"/></svg>
    </a>
    <button data-switch aria-label="Switch world · The Glass Sea">${empty ? globe : '<img src="art/sea.webp" alt="">'}</button>
    <nav aria-label="World">
      ${destination(destinations.find(([key]) => key === "search"))}
      ${destinations.filter(([key]) => key !== "create" && key !== "search").map(item => destination(item)).join("")}
    </nav>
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
    </div>`);

  buildDock("dock", "Navigation dock", "J", destinations.map(item => destination(item, true)).join(""),
    destinations.findIndex(([key]) => key === current), document.querySelector("#launcher"));

  if (!empty) {
    const pins = Object.entries(lore).slice(0, 4).map(([key, {name, kind, art}]) => {
      const content = `<img src="art/${art}.webp" alt="">${name}<small>${kind}</small>`;
      return key === "iria" ? `<a href="entity.html">${content}</a>`
        : `<button data-peek="${key}">${content}</button>`;
    });
    buildDock("pins-dock", "Pinned entities", "P", pins.join(""), 0);
  }

  function buildDock(id, label, shortcut, content, initial, launcher) {
    const topEdge = id === "pins-dock";
    document.body.insertAdjacentHTML("beforeend", `
      <button id="${id}-handle" class="dock-handle" aria-label="Open ${label.toLowerCase()}" aria-keyshortcuts="Alt+${shortcut}" aria-haspopup="dialog" aria-controls="${id}">
        ${icon("m5 15 7-7 7 7")}
      </button>
      <dialog id="${id}" class="dock" aria-label="${label}" aria-describedby="${id}-help">
        <nav aria-label="${topEdge ? label : "Workspace actions"}">${content}</nav>
        <div id="${id}-help" class="dock-help"><span><kbd>←</kbd> <kbd>→</kbd> or scroll to choose</span>
          <span><kbd>Enter</kbd> Open</span><span><kbd>Esc</kbd> Close</span>
        </div>
      </dialog>`);

    const dock = document.getElementById(id);
    const handle = document.getElementById(id + "-handle");
    const items = Array.from(dock.querySelector("nav").children);
    let selected;
    function select(index) {
      const count = items.length;
      selected = (index + count) % count;
      // Only navigation rotates. Pins stay in world-home order.
      items.forEach((item, i) => {
        if (!topEdge) item.style.order = (i - selected + Math.floor(count / 2) + count) % count;
        item.tabIndex = i === selected ? 0 : -1;
      });
      items[selected].focus({preventScroll:true});
    }
    function openDock() {
      // The palette and empty search screens start with the finder open.
      const blocked = topEdge ? "dialog[open]:not(#finder), :popover-open" : "dialog[open], :popover-open";
      if (document.querySelector(blocked)) return;
      if (document.activeElement === document.body) (launcher || handle).focus({preventScroll:true});
      dock.showModal();
      select(initial);
    }
    if (launcher) launcher.onclick = openDock;
    handle.onclick = openDock;
    document.addEventListener("keydown", e => {
      if (e.altKey && e.code === "Key" + shortcut && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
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
      // The modal covers the handle. A second click can land on the help row.
      const {left, right, top, bottom} = handle.getBoundingClientRect();
      if (e.clientX >= left && e.clientX <= right && e.clientY >= top && e.clientY <= bottom) {
        e.preventDefault();
        e.stopPropagation();
        dock.close();
      } else if (e.target === dock || e.target.closest("a,button")) dock.close();
      else items[selected].focus({preventScroll:true});
    };

    document.addEventListener("pointermove", e => {
      const near = e.pointerType === "mouse" && !e.buttons && (topEdge ? e.clientY <= 64 : e.clientY >= innerHeight - 64)
        && e.clientX >= innerWidth / 3 && e.clientX <= 2 * innerWidth / 3;
      handle.classList.toggle("near", near);
    });
    function leaveZone() {
      handle.classList.remove("near");
    }
    document.documentElement.addEventListener("pointerleave", leaveZone);
    window.addEventListener("blur", leaveZone);
  }
})();
