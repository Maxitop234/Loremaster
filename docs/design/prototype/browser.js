// Renders and filters the entry browser on web and phone.
(() => {
  const empty = !phone && params.has("empty");
  const entries = empty ? [] : Object.values(lore);
  if (empty) $(".world-home").href = "empty.html?theme=" + html.dataset.theme;
  const close = symbol("M6 6l12 12m0-12L6 18");
  const chevron = symbol("m6 9 6 6 6-6");
  const searchIcon = symbol("M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5");
  const previewMarkup = `
    <dialog id="preview" aria-labelledby="preview-name">
      <button class="icon" aria-label="Close preview" data-close>${close}</button>
      <div class="excerpt"></div>
      <div class="row">
        <a class="primary" autofocus>Open page</a>
        <a class="outline">${symbol("M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm11-11 4 4")}Edit</a>
      </div>
    </dialog>`;

  if (page === "search") {
    $("#browser").innerHTML = `
      <div class="filters"><div class="find">${searchIcon}
        <input type="search" aria-label="Search The Glass Sea" placeholder="Search The Glass Sea" autofocus>
        <button aria-label="Clear search" hidden>${close}</button>
      </div></div>
      <p id="count" role="status"></p>
      <div id="results"></div>
      <div class="no-cards" hidden>
        <h2>No matches</h2><p></p><button class="primary" data-create>Create entity</button>
      </div>${previewMarkup}`;
    connectPreview($("#results"));
    worldSearch();
    return;
  }
  const filters = [
    ["Kind", Object.keys(kinds), "M3 3h7v7H3ZM17 3l5 7H12ZM3 17a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM17 13l4 4-4 4-4-4Z"],
    ["Tag", entries.flatMap(entry => entry.tags), "M3 3h9l10 10-9 9L3 12ZM8 8h.1"],
    ["Allegiance", entries.map(entry => entry.fields.Allegiance).filter(Boolean), kinds.Faction[1]]
  ];
  const shelfNames = {
    Character: "Characters", Location: "Locations", Faction: "Factions", Event: "Events",
    Item: "Items", Species: "Species", System: "Systems", Custom: "Custom entries"
  };
  $("#browser").innerHTML = `
    <div class="filters">
      <label class="find">${searchIcon}<input type="search" aria-label="Find entities" placeholder="${phone ? "Find entities" : "Search entries or filter by kind, tag or allegiance"}"></label>
      ${phone ? filters.map(([label, values, icon]) => `
        <label class="facet">${symbol(icon)}${label}${chevron}
          <select aria-label="Filter by ${label.toLowerCase()}">
            <option value="">${label === "Allegiance" ? "Any allegiance" : "All " + label.toLowerCase() + "s"}</option>
            ${[...new Set(values)].sort().map(value => `<option>${value}</option>`).join("")}
          </select>
        </label>`).join("") : '<div class="suggestions" role="group" aria-label="Suggested filters"></div>'}
    </div>
    <div class="result-bar">
      <span id="count" role="status"></span>
      <div class="applied"></div>
      ${phone ? `<label class="sort">${symbol("M6 4v16m-3-3 3 3 3-3M11 5h10m-10 6h7m-7 6h4")}
        <select aria-label="Sort by">
          <option value="pins">Pinned first</option>
          <option value="recent">Recently edited</option>
          <option value="name">Name (A–Z)</option>
        </select>${chevron}
      </label>` : ""}
    </div>
    <div class="${phone ? "cards" : "shelves"}"></div>
    <div class="no-cards" hidden>
      ${searchIcon}<h2>No matching entities</h2>
      <p></p><button class="primary">Clear all filters</button>
    </div>
    ${previewMarkup}`;

  const query = $(".filters input");
  const facets = phone ? all(".facet select") : filters.map(() => ({value: ""}));
  const [kind, tag, allegiance] = facets;
  const sort = $(".sort select");
  const grid = phone ? $(".cards") : $(".shelves");
  const suggestions = $(".suggestions");
  const noCards = $(".no-cards");
  if (Object.hasOwn(kinds, params.get("kind"))) kind.value = params.get("kind");
  if (empty) {
    $(".filters").hidden = true;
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
  function cardMarkup(key) {
    const entry = lore[key];
    return `<button class="entity-card" data-key="${key}" aria-haspopup="dialog">
      ${artwork(entry)}
      <span class="card-name">${kindLabel(entry)}<strong>${entry.name}</strong></span>
      <span class="card-summary">${entry.summary}</span>
      ${tagList(entry)}
    </button>`;
  }

  function suggestFilters() {
    suggestions.replaceChildren();
    const term = query.value.trim().toLowerCase();
    if (!term) return;
    filters.forEach(([label, values], index) => {
      const facet = facets[index];
      for (const value of new Set(values)) {
        const name = facet === kind ? shelfNames[value] : value;
        if (facet.value === value || !name.toLowerCase().includes(term)) continue;
        const button = document.createElement("button");
        button.textContent = facet === kind ? "Show only " + name : label + " · " + value;
        button.onclick = () => {
          facet.value = value;
          query.value = "";
          render();
          query.focus();
        };
        suggestions.append(button);
      }
    });
  }

  function render() {
    const results = empty ? [] : Object.keys(lore).filter(key => matches(lore[key]));
    if (sort?.value === "name") results.sort((a,b) => lore[a].name.localeCompare(lore[b].name));
    if (sort?.value === "recent") results.sort((a,b) => lore[b].edited.localeCompare(lore[a].edited));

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
        (phone ? select : query).focus();
      };
      $(".applied").append(chip);
    }

    if (phone) {
      grid.innerHTML = results.map(cardMarkup).join("");
    } else {
      // Filtering preserves lore order, including the pins at the front of each kind.
      grid.innerHTML = Object.entries(shelfNames).map(([type, heading]) => {
        const keys = results.filter(key => lore[key].kind === type);
        return keys.length ? `<section><h2>${heading}</h2>
          <div class="cards">${keys.map(cardMarkup).join("")}</div></section>` : "";
      }).join("");
      $(".result-bar").hidden = !query.value.trim() && !facets.some(filter => filter.value);
      suggestFilters();
    }
    noCards.hidden = !!results.length;
    if (!results.length) {
      // Suggest a single change only if it will bring back at least one card.
      const hints = [
        [query, "clearing the search"],
        [kind, phone ? "switching to All kinds" : "removing the kind filter"],
        [tag, "removing the " + tag.value + " tag"],
        [allegiance, phone ? "choosing Any allegiance" : "removing the allegiance filter"]
      ].filter(([control]) => control.value && entries.some(entry => matches(entry, control)))
        .map(([, hint]) => hint);
      let message = "Clear the filters and try a broader search.";
      if (hints.length) message = "Try " + hints.join(" or ") + ".";
      $(".no-cards p").textContent = empty ? "Start with a character or place." : message;
    }
  }
  query.oninput = render;
  if (phone) for (const select of [...facets, sort]) select.onchange = render;
  if (!empty) $(".no-cards button").onclick = () => {
    query.value = "";
    for (const select of facets) select.value = "";
    render();
    query.focus();
  };
  query.onkeydown = e => {
    if (e.key !== "ArrowDown" && e.key !== "Enter") return;
    e.preventDefault();
    const first = e.key === "ArrowDown" && suggestions?.firstElementChild;
    (first || grid.querySelector(".entity-card"))?.focus();
  };
  if (suggestions) suggestions.onkeydown = e => {
    if (e.key === "Escape") return query.focus();
    const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1}[e.key];
    if (!step) return;
    e.preventDefault();
    const next = step < 0 ? e.target.previousElementSibling : e.target.nextElementSibling;
    (next || (step < 0 ? query : grid.querySelector(".entity-card")))?.focus();
  };
  grid.onkeydown = e => {
    const cards = all(".entity-card");
    const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1}[e.key];
    if (!step) return;
    e.preventDefault();
    const index = cards.indexOf(e.target);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      cards[index + step]?.focus();
      return;
    }
    // Use rendered rows so wrapping and short shelves both work.
    const rows = [...new Set(cards.map(card => card.offsetTop))];
    const top = rows[rows.indexOf(e.target.offsetTop) + step];
    const distance = card => Math.abs(card.offsetLeft - e.target.offsetLeft);
    cards.filter(card => card.offsetTop === top).sort((a,b) => distance(a) - distance(b))[0]?.focus();
  };

  connectPreview(grid);
  // The browser can restore filter values after Back navigation.
  window.addEventListener("pageshow", render);

  function connectPreview(container) {
    const preview = $("#preview");
    const openPage = $("#preview .primary");
    preview.onkeydown = e => {
      if (e.key !== "Tab") return;
      const first = $("#preview button");
      const last = $("#preview .outline");
      if (e.target === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    container.onclick = e => {
      const card = e.target.closest("[data-key]");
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
  }

  function worldSearch() {
    const input = $(".find input");
    const results = $("#results");
    const emptyState = $(".no-cards");
    const clear = $(".find button");
    clear.onclick = () => {
      input.value = "";
      renderSearch();
      input.focus();
    };
    function renderSearch() {
      clear.hidden = !input.value;
      const name = input.value.trim();
      const query = name.toLowerCase();
      results.replaceChildren();
      // Append in lore order within each rank, then add ideas to the same ranks.
      const prefixes = [], titles = [], tags = [], fields = [], passages = [];
      const matches = value => value.toLowerCase().includes(query);
      function result(title, label, prose, key, ideaIndex) {
        let rank, text;
        if (matches(title)) {
          rank = title.toLowerCase().startsWith(query) ? prefixes : titles;
          text = title;
        } else {
          const entry = lore[key];
          const tag = entry?.tags.find(matches);
          const field = entry && Object.entries(entry.fields).map(pair => pair.join(": ")).find(matches);
          rank = tag ? tags : field ? fields : passages;
          text = tag ? "Tag: " + tag : field || prose.find(matches);
          if (!text) return;
        }
        const row = document.createElement(key ? "button" : "a");
        if (key) {
          row.dataset.key = key;
          row.setAttribute("aria-haspopup", "dialog");
        } else {
          row.href = `list.html?ideas=1&theme=${html.dataset.theme}#idea-${ideaIndex}`;
        }
        row.className = "search-result";
        const start = text.toLowerCase().indexOf(query);
        const end = start + query.length;
        const before = (start > 48 ? "…" : "") + text.slice(Math.max(0, start - 48), start);
        const after = text.slice(end, end + 80) + (text.length > end + 80 ? "…" : "");
        const match = escapeText(before) + "<mark>" + escapeText(text.slice(start, end)) + "</mark>" + escapeText(after);
        row.innerHTML = label + (text === title ? `<strong>${match}</strong>` :
          `<strong>${escapeText(title)}</strong><span class="muted">${match}</span>`);
        rank.push(row);
      }
      if (query) {
        for (const [key, entry] of Object.entries(lore)) {
          result(entry.name, kindLabel(entry), [entry.summary, entry.body], key);
        }
        searchableIdeas.forEach((text, index) => {
          const [title, ...lines] = text.split("\n");
          result(title, '<span class="kind k-custom">' + symbol(kinds.Custom[1]) + 'Idea</span>',
            [lines.join("\n")], null, index);
        });
      }
      results.append(...prefixes, ...titles, ...tags, ...fields, ...passages);
      const count = results.childElementCount;
      $("#count").textContent = query ? count + (count === 1 ? " result" : " results") :
        "Find titles, tags, fields, passages and ideas in The Glass Sea.";
      emptyState.hidden = !query || !!count;
      $(".no-cards p").textContent = "Try another search or create “" + name + "”.";
      $(".no-cards button").dataset.create = name;
    }
    input.oninput = renderSearch;
    input.onkeydown = event => {
      if (input.value.trim() && (event.key === "ArrowDown" || event.key === "Enter")) {
        event.preventDefault();
        const first = results.firstElementChild || $(".no-cards button");
        if (event.key === "Enter") first.click();
        else first.focus();
      }
    };
    results.onkeydown = event => {
      if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "ArrowDown") event.target.nextElementSibling?.focus();
      else (event.target.previousElementSibling || input).focus();
    };
    window.addEventListener("pageshow", renderSearch);
    renderSearch();
  }
})();
