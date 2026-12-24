// Both the browser and its destinations use the same sample fields and kind symbols.
function symbol(path) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
}
function kindLabel({kind}) {
  const [color, path] = kinds[kind];
  return `<span class="kind ${color}">${symbol(path)}${kind}</span>`;
}
function tagList({tags}) {
  return `<span class="tags">${tags.map(tag => `<span>${tag}</span>`).join("")}</span>`;
}
function fieldList({fields}) {
  return Object.entries(fields).map(([label, value]) =>
    `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
}

// Keep Iria's illustrated manuscript intact. Other cards have short sample pages.
function displayEntry(key) {
  const entry = lore[key];
  const {name, kind, fields, art, summary, body} = entry;
  document.title = name + " | Loremaster";
  if (page === "edit") {
    $(".scroll").innerHTML = `<h1>${name}</h1>
      <div class="fields" role="group" aria-label="Template fields">
        ${Object.entries(fields).map(([label, value]) =>
          `<label>${label}<input value="${value}"></label>`).join("")}
      </div><article class="story"></article>`;
  } else {
    $(".profile").innerHTML = `<div>${kindLabel(entry)}<h1>${name}</h1>${tagList(entry)}</div>
      ${art ? `<img class="portrait" alt="" src="art/${art}.webp">` : ""}`;
    $("dl").ariaLabel = "Template fields";
    $("dl").innerHTML = fieldList(entry);
    $("#references").remove();
    if (phone) {
      $(".jump").remove();
      $(".scroll details")?.remove();
    } else {
      const link = $("#kind-link");
      link.href = `entities.html?kind=${kind}&theme=${html.dataset.theme}`;
      link.textContent = ({Species: "Species", Custom: "Custom entries"})[kind] || kind + "s";
      $("header strong").textContent = name;
    }
  }
  $(".story").innerHTML = `<p>${summary}</p><p>${body}</p>`;
  if (phone) {
    for (const link of all('header a[href*=".html"]')) {
      if (!link.href.includes("edit.html") && !link.href.includes("read.html")) continue;
      const url = new URL(link.href);
      url.searchParams.set("id", key);
      link.href = url;
    }
  }
  if (page === "edit") write(true);
}
if (["entity","read","edit"].includes(page)) {
  const key = params.get("id");
  if (key !== "iria" && Object.hasOwn(lore, key)) displayEntry(key);
  if (page === "entity") $("header strong").title = $("header strong").textContent;
  if (page === "entity" && params.has("edit")) $("#write").click();
}

// On compact web pages the same source list becomes a light-dismissible overlay.
if ($("#sources") && $("#references")) {
  const panel = $("#references");
  const toggle = $("#sources");
  const count = panel.querySelectorAll(".source").length;
  toggle.textContent = count + (count === 1 ? " source" : " sources");
  const compact = matchMedia("(width < 1200px)");
  function layoutSources() {
    toggle.hidden = !compact.matches || !count;
    panel.popover = compact.matches ? "auto" : null;
  }
  compact.addEventListener("change", layoutSources);
  layoutSources();
}
