(() => {
  const empty = !phone && params.has("empty");
  const entries = empty ? [] : Object.values(lore);
  if (empty) $(".world-home").href = "empty.html?theme=" + html.dataset.theme;
  const close = symbol("M6 6l12 12m0-12L6 18");
  const chevron = symbol("m6 9 6 6 6-6");
  const searchIcon = symbol("M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5");
  const filters = [
    ["Kind", Object.keys(kinds), "M3 3h7v7H3ZM17 3l5 7H12ZM3 17a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM17 13l4 4-4 4-4-4Z"],
    ["Tag", entries.flatMap(entry => entry.tags), "M3 3h9l10 10-9 9L3 12ZM8 8h.1"],
    ["Allegiance", entries.map(entry => entry.fields.Allegiance).filter(Boolean), kinds.Faction[1]]
  ];
  $("#browser").innerHTML = `
    <div class="filters">
      <label class="find">${searchIcon}<input type="search" aria-label="Find entities" placeholder="Find entities"></label>
      ${filters.map(([label, values, icon]) => `
        <label class="facet">${symbol(icon)}${label}${chevron}
          <select aria-label="Filter by ${label.toLowerCase()}">
            <option value="">${label === "Allegiance" ? "Any allegiance" : "All " + label.toLowerCase() + "s"}</option>
            ${[...new Set(values)].sort().map(value => `<option>${value}</option>`).join("")}
          </select>
        </label>`).join("")}
    </div>
    <div class="result-bar">
      <span id="count" role="status"></span>
      <div class="applied"></div>
      <label class="sort">${symbol("M6 4v16m-3-3 3 3 3-3M11 5h10m-10 6h7m-7 6h4")}
        <select aria-label="Sort by">
          <option value="pins">Pinned first</option>
          <option value="recent">Recently edited</option>
          <option value="name">Name (A–Z)</option>
        </select>${chevron}
      </label>
    </div>
    <div class="cards"></div>
    <div class="no-cards" hidden>
      ${searchIcon}<h2>No matching entities</h2>
      <p></p><button class="primary">Clear all filters</button>
    </div>
    <dialog id="preview" aria-labelledby="preview-name">
      <button class="icon" aria-label="Close preview" data-close>${close}</button>
      <div class="excerpt"></div>
      <div class="row">
        <a class="primary" autofocus>Open page</a>
        <a class="outline">${symbol("M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm11-11 4 4")}Edit</a>
      </div>
    </dialog>`;

  const query = $(".filters input");
  const facets = all(".facet select");
  const [kind, tag, allegiance] = facets;
  const sort = $(".sort select");
  const grid = $(".cards");
  const preview = $("#preview");
  const openPage = $("#preview .primary");
  const noCards = $(".no-cards");
  if (params.has("kind")) kind.value = params.get("kind");
  if (empty) {
    $(".filters").hidden = $(".sort").hidden = true;
    $(".no-cards h2").textContent = "No entities yet";
    $(".no-cards button").textContent = "Create entity";
    $(".no-cards button").dataset.create = "";
  }

  function artwork({art, kind}) {
    const [color, path] = kinds[kind];
    return art ? `<img class="card-art" alt="" src="art/${art}.webp">`
      : `<span class="card-art ${color}">${symbol(path)}</span>`;
  }
  function matches(entry, skip) {
    const {name, summary, body, tags, fields} = entry;
    if (skip !== kind && kind.value && kind.value !== entry.kind) return false;
    if (skip !== tag && tag.value && !tags.includes(tag.value)) return false;
    if (skip !== allegiance && allegiance.value && allegiance.value !== fields.Allegiance) return false;
    if (skip === query) return true;
    const text = [name, entry.kind, summary, body, ...tags, ...Object.values(fields)].join(" ").toLowerCase();
    return query.value.trim().toLowerCase().split(/\s+/).every(word => text.includes(word));
  }
  function render() {
    const results = empty ? [] : Object.keys(lore).filter(key => matches(lore[key]));
    if (sort.value === "name") results.sort((a,b) => lore[a].name.localeCompare(lore[b].name));
    if (sort.value === "recent") results.sort((a,b) => lore[b].edited.localeCompare(lore[a].edited));

    $("#count").textContent = results.length + (results.length === 1 ? " entity" : " entities");
    $(".applied").replaceChildren();
    for (const select of facets) {
      if (!select.value) continue;
      const chip = document.createElement("button");
      chip.ariaLabel = "Remove " + select.value;
      chip.innerHTML = select.value + close;
      chip.onclick = () => {
        select.value = "";
        render();
        select.focus();
      };
      $(".applied").append(chip);
    }

    grid.innerHTML = results.map(key => {
      const entry = lore[key];
      return `<button class="entity-card" data-key="${key}" aria-haspopup="dialog">
        ${artwork(entry)}
        <span class="card-name">${kindLabel(entry)}<strong>${entry.name}</strong></span>
        <span class="card-summary">${entry.summary}</span>
        ${tagList(entry)}
      </button>`;
    }).join("");
    noCards.hidden = !!results.length;
    if (!results.length) {
      // Suggest a single change only if it will bring back at least one card.
      const hints = [
        [query, "clearing the search"],
        [kind, "switching to All kinds"],
        [tag, "removing the " + tag.value + " tag"],
        [allegiance, "choosing Any allegiance"]
      ].filter(([control]) => control.value && entries.some(entry => matches(entry, control)))
        .map(([, hint]) => hint);
      let message = "Clear the filters and try a broader search.";
      if (hints.length) message = "Try " + hints.join(" or ") + ".";
      $(".no-cards p").textContent = empty ? "Start with a character or place." : message;
    }
  }
  query.oninput = render;
  for (const select of [...facets, sort]) select.onchange = render;
  if (!empty) $(".no-cards button").onclick = () => {
    query.value = "";
    for (const select of facets) select.value = "";
    render();
    query.focus();
  };
  query.onkeydown = e => {
    if (e.key !== "ArrowDown" && e.key !== "Enter") return;
    e.preventDefault();
    grid.firstElementChild?.focus();
  };
  grid.onkeydown = e => {
    const cards = Array.from(grid.children);
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns, ArrowDown:columns}[e.key];
    if (!step) return;
    e.preventDefault();
    cards[cards.indexOf(e.target) + step]?.focus();
  };

  preview.onkeydown = e => {
    if (e.key !== "Tab") return;
    const first = $("#preview button");
    const last = $("#preview .outline");
    if (e.target === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  };
  grid.onclick = e => {
    const card = e.target.closest(".entity-card");
    if (!card) return;
    const key = card.dataset.key;
    const entry = lore[key];
    $(".excerpt").innerHTML = `${artwork(entry)}${kindLabel(entry)}
      <h2 id="preview-name">${entry.name}</h2>${tagList(entry)}
      <dl>${fieldList(entry)}</dl><p>${entry.body}</p>`;
    const suffix = `?id=${key}&theme=${html.dataset.theme}`;
    openPage.href = (phone ? "read.html" : "entity.html") + suffix;
    $("#preview .outline").href = phone ? "edit.html" + suffix : openPage.href + "&edit=1";
    preview.showModal();
    preview.scrollTop = 0;
    // A second click on the same card can land outside the enlarged card.
    preview.onclick = event => {
      if (event.target.closest("a,button")) return;
      const bounds = card.getBoundingClientRect();
      const onCard = event.clientX >= bounds.left && event.clientX <= bounds.right &&
        event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (onCard || event.target.closest(".excerpt")) openPage.click();
      else if (event.target === preview) preview.close();
    };
  };
  // The browser can restore filter values after Back navigation.
  window.addEventListener("pageshow", render);
})();
