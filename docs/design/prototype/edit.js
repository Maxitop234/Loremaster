// The sample and the other entries rendered by entity.js share these fields.
const story = $(".story");
const sheet = $("#mentions");
const query = $("#mentions input");
const mentionButton = $("#add-mention");
const blocks = $("#blocks");
const marks = all("[data-mark]");
const fields = all(".fields input").map(input => {
  const label = input.parentElement.textContent.trim();
  if (!["Home port", "Allegiance"].includes(label)) return input;
  const chip = document.createElement("button");
  chip.name = input.name || label.toLowerCase().replace(" ", "_");
  chip.dataset.label = label;
  chip.setAttribute("aria-controls", "mentions");
  chip.setAttribute("aria-expanded", "false");
  setLink(chip, input.value);
  chip.onclick = () => openSuggestions(chip);
  input.replaceWith(chip);
  return chip;
});

function setLink(chip, name) {
  chip.value = name;
  chip.textContent = name || "Link entry";
  chip.setAttribute("aria-label", chip.dataset.label + ", " + chip.textContent);
}

let block = $(".story p:last-of-type");
let caret = document.createRange();
caret.selectNodeContents(block);
caret.collapse(false);

function rememberSelection() {
  const selection = getSelection();
  if (!selection.rangeCount || !sheet.hidden) return;
  const range = selection.getRangeAt(0);
  const node = range.commonAncestorContainer;
  if (!story.contains(node)) return;
  const editable = (node.parentElement === story ? node : node.parentElement)
    ?.closest(".story > [contenteditable=true]");
  if (!editable) return;
  block = editable;
  caret = range.cloneRange();
  for (const button of marks) button.ariaPressed = document.queryCommandState(button.dataset.mark);
}
document.addEventListener("selectionchange", rememberSelection);

function restoreSelection() {
  block.focus({preventScroll:true});
  getSelection().removeAllRanges();
  getSelection().addRange(caret);
}

// A single timeline includes edits outside the browser's contenteditable history.
// Keep node paths in the cloned manuscript so selections survive inline marks.
function path(node) {
  if (node === story) return [];
  return [...path(node.parentNode), Array.prototype.indexOf.call(node.parentNode.childNodes, node)];
}
function snapshot() {
  return {
    body: story.cloneNode(true),
    values: fields.map(field => field.value),
    block: path(block),
    start: path(caret.startContainer), from: caret.startOffset,
    end: path(caret.endContainer), to: caret.endOffset
  };
}
function same(a, b) {
  return a.body.innerHTML === b.body.innerHTML && a.values.every((value, i) => value === b.values[i]);
}
const edits = [snapshot()];
let position = 0;
function updateHistory() {
  $("#dirty").hidden = same(edits[position], edits[0]);
  $("#undo").disabled = !position;
  $("#redo").disabled = position === edits.length - 1;
}
function record() {
  rememberSelection();
  const state = snapshot();
  if (same(state, edits[position])) return;
  position++;
  edits.splice(position, Infinity, state);
  updateHistory();
}
function move(direction) {
  if (!edits[position + direction]) return;
  if (!sheet.hidden) closeSuggestions();
  showBlocks(false);
  position += direction;
  const state = edits[position];
  fields.forEach((field, i) => {
    if (field.dataset.label) setLink(field, state.values[i]);
    else field.value = state.values[i];
  });
  story.replaceChildren(...state.body.cloneNode(true).childNodes);
  const resolve = indices => indices.reduce((node, i) => node.childNodes[i], story);
  block = resolve(state.block);
  caret = document.createRange();
  caret.setStart(resolve(state.start), state.from);
  caret.setEnd(resolve(state.end), state.to);
  if (!fields.includes(document.activeElement)) {
    restoreSelection();
    block.scrollIntoView({block:"nearest"});
  }
  updateHistory();
}
// Remember where typing or formatting started, even after moving the caret.
function rememberStart() {
  rememberSelection();
  edits[position] = snapshot();
}
story.onbeforeinput = rememberStart;
$(".fields").oninput = record;
$("#undo").onclick = () => move(-1);
$("#redo").onclick = () => move(1);
for (const button of marks) button.onclick = () => {
  restoreSelection();
  rememberStart();
  document.execCommand(button.dataset.mark);
  rememberSelection();
};
document.addEventListener("keydown", e => {
  if ($("dialog[open]") || e.isComposing) return;
  // Skip intervening editing hosts that would collapse a selected passage.
  if (e.key === "Tab" && !e.shiftKey && e.target.isContentEditable && !getSelection().isCollapsed) {
    e.preventDefault();
    rememberSelection();
    marks[0].focus();
    return;
  }
  if (e.key === "Escape") {
    if (!sheet.hidden) closeSuggestions();
    else if (!blocks.hidden) {
      showBlocks(false);
      $("#insert").focus();
    }
    return;
  }
  if (!(e.metaKey || e.ctrlKey) || e.altKey || sheet.contains(e.target)) return;
  const key = e.key.toLowerCase();
  if (key === "z" || key === "y") {
    e.preventDefault();
    move(key === "y" || e.shiftKey ? 1 : -1);
  } else if (story.contains(e.target) && (key === "b" || key === "i")) {
    e.preventDefault();
    rememberSelection();
    marks[key === "b" ? 0 : 1].click();
  }
});

// Only manuscript searches need a temporary insertion marker.
const marker = document.createElement("span");
marker.className = "draft-mention";
marker.contentEditable = false;
marker.textContent = "[[";
let replaced;
let field;

function closeSuggestions(link, returnFocus = true) {
  sheet.hidden = true;
  (field || mentionButton).setAttribute("aria-expanded", "false");
  if (field) {
    if (returnFocus) field.focus();
    field = null;
    return;
  }
  caret.setStartBefore(marker);
  if (link) {
    marker.replaceWith(link);
    caret.setStartAfter(link);
  } else marker.replaceWith(replaced);
  caret.collapse(true);
  if (returnFocus) restoreSelection();
  if (link) record();
}

function choose(name, key) {
  if (field) {
    setLink(field, name);
    closeSuggestions();
    record();
    return;
  }
  const link = document.createElement(key ? "a" : "button");
  link.className = "mention";
  link.contentEditable = false;
  link.textContent = name;
  if (key) {
    link.href = "#" + key;
    link.dataset.peek = key;
  } else {
    link.classList.add("broken");
    link.dataset.create = name;
    link.dataset.origin = $("h1").textContent;
    link.setAttribute("aria-label", name + ", missing page. Create entity");
    link.append("?");
  }
  closeSuggestions(link);
}

function suggest() {
  const typed = query.value.trim();
  const term = typed.toLowerCase();
  const matches = Object.entries(lore).filter(([key, {name}]) =>
    key !== (params.get("id") || "iria") && name.toLowerCase().includes(term));
  const results = $("#suggestions");
  results.replaceChildren();
  for (const [key, {name, kind}] of matches) {
    const button = document.createElement("button");
    const thumb = ["iria","port","fleet","oran"].includes(key)
      ? '<img class="thumb" alt="" src="art/' + key + '.webp">'
      : '<span class="thumb ' + kinds[kind][0] + '" aria-hidden="true">' + name[0] + '</span>';
    button.innerHTML = thumb + name + '<small>' + kind + '</small>';
    button.onclick = () => choose(name, key);
    results.append(button);
  }
  if (!matches.length) results.textContent = field ? "No matching entities. Try a shorter name." : "No matching entities.";
  if (!field && typed && !Object.values(lore).some(entry => entry.name.toLowerCase() === term)) {
    const button = document.createElement("button");
    button.className = "quiet";
    button.textContent = 'Create “' + typed + '”';
    button.onclick = () => choose(typed);
    results.append(button);
  }
  results.scrollTop = 0;
}

function openSuggestions(chip = null) {
  if (!sheet.hidden) {
    const previous = field;
    closeSuggestions();
    if (previous === chip) return;
  }
  showBlocks(false);
  field = chip;
  if (!field) {
    edits[position] = snapshot();
    replaced = caret.extractContents();
    caret.insertNode(marker);
    caret.collapse(true);
  }
  sheet.hidden = false;
  (field || mentionButton).setAttribute("aria-expanded", "true");
  sheet.ariaLabel = field ? field.dataset.label : "Insert mention";
  query.ariaLabel = field ? "Find an entity for " + field.dataset.label : "Find an entity to mention";
  $("#clear-link").hidden = !field?.value;
  query.value = "";
  suggest();
  query.focus({preventScroll:true});
  (field || marker).scrollIntoView({block:"nearest"});
}
window.addEventListener("resize", () => {
  if (!sheet.hidden) (field || marker).scrollIntoView({block:"nearest"});
});
mentionButton.onclick = () => openSuggestions();
$("#clear-link").onclick = () => choose("");
$("#mentions .icon").onclick = () => closeSuggestions();
query.oninput = suggest;
query.onkeydown = e => {
  if (e.key !== "Enter" || e.isComposing) return;
  e.preventDefault();
  $("#suggestions button")?.click();
};
story.oninput = e => {
  const {anchorNode, anchorOffset} = getSelection();
  if (!anchorNode?.data?.slice(0, anchorOffset).endsWith("[[")) return record();
  block = e.target;
  caret = getSelection().getRangeAt(0).cloneRange();
  caret.setStart(anchorNode, anchorOffset - 2);
  caret.deleteContents();
  // The first bracket was an input event. Treat both as picker syntax.
  if (position && same(snapshot(), edits[position - 1])) {
    edits.splice(position--, 1);
    updateHistory();
  } else record();
  openSuggestions();
};

function showBlocks(open) {
  blocks.hidden = !open;
  $("#insert").setAttribute("aria-expanded", open);
  if (open) $("button[data-block]").focus();
}
$("#insert").onclick = () => showBlocks(blocks.hidden);
document.addEventListener("click", e => {
  const target = e.target.closest("button");
  if (!sheet.hidden && !sheet.contains(e.target) && target !== mentionButton && !target?.dataset.label)
    closeSuggestions();
  if (!blocks.hidden && target !== $("#insert")) showBlocks(false);
}, true);
$(".scroll").onfocusin = e => {
  if (!sheet.hidden && !e.target.closest(".fields button")) closeSuggestions(null, false);
};
$(".scroll").onpointerdown = e => {
  if (!sheet.hidden && !e.target.closest(".fields button")) closeSuggestions();
};
for (const button of all("[data-block]")) button.onclick = () => {
  const type = button.dataset.block;
  const next = document.createElement(type === "heading" ? "h2" : "p");
  next.className = type;
  next.contentEditable = true;
  next.dataset.hint = button.textContent;
  block.after(next);
  next.focus();
  record();
  next.scrollIntoView({block:"nearest"});
};
$("#add-image").onclick = () => $("#image-file").click();
$("#image-file").onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const after = block;
  const image = new Image();
  image.alt = file.name;
  image.onload = () => {
    // Keep the object URL alive for redo until this page unloads.
    if (!after.isConnected) return;
    after.after(image);
    record();
    image.scrollIntoView({block:"nearest"});
  };
  image.src = URL.createObjectURL(file);
  e.target.value = "";
};

if (params.get("mention") === "1") {
  block = $(".story p");
  caret = document.createRange();
  const first = block.querySelector(".mention");
  if (first) caret.selectNode(first);
  else {
    caret.selectNodeContents(block);
    caret.collapse(false);
  }
  openSuggestions();
}

const leave = $("#leave");
const back = $("header a:first-child");
back.onclick = e => {
  if ($("#dirty").hidden) return;
  e.preventDefault();
  $("#leave strong").textContent = $("h1").textContent;
  leave.showModal();
};
$("#leave .primary").onclick = () => $("[data-save]").click();
$("#discard").onclick = () => location.href = back.href;
