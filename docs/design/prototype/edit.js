// Keep a place in the manuscript while focus moves to the keyboard controls.
const story = $(".story");
const sheet = $("#mentions");
const query = $("#mentions input");
const mentionButton = $("#add-mention");
const marker = document.createElement("span");
marker.className = "draft-mention";
marker.contentEditable = false;
marker.textContent = "[[";
let block = $(".story p:last-of-type");
let caret;
let replaced;

document.addEventListener("selectionchange", () => {
  const selection = getSelection();
  if (!selection.rangeCount || !sheet.hidden) return;
  const range = selection.getRangeAt(0);
  const end = range.endContainer;
  const element = end.nodeType === Node.TEXT_NODE ? end.parentElement : end;
  const editable = element.closest(".story > [contenteditable=true]");
  if (!editable) return;
  block = editable;
  caret = range.cloneRange();
  caret.collapse(false);
});

function closeSuggestions(link) {
  sheet.hidden = true;
  mentionButton.setAttribute("aria-expanded", "false");
  caret.setStartBefore(marker);
  if (link) {
    marker.replaceWith(link);
    caret.setStartAfter(link);
  } else marker.replaceWith(replaced);
  caret.collapse(true);
  block.focus({preventScroll:true});
  getSelection().removeAllRanges();
  getSelection().addRange(caret);
}

function suggest() {
  const term = query.value.trim().toLowerCase();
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
    button.onclick = () => {
      const link = document.createElement("a");
      link.className = "mention";
      link.href = "#" + key;
      link.dataset.peek = key;
      link.textContent = name;
      link.contentEditable = false;
      closeSuggestions(link);
    };
    results.append(button);
  }
  if (!matches.length) results.textContent = "No matching entities. Try a shorter name.";
  results.scrollTop = 0;
}

function openSuggestions() {
  if (!sheet.hidden) return closeSuggestions();
  if (!caret) {
    caret = document.createRange();
    caret.selectNodeContents(block);
    caret.collapse(false);
  }
  replaced = caret.extractContents();
  caret.insertNode(marker);
  caret.collapse(true);
  sheet.hidden = false;
  mentionButton.setAttribute("aria-expanded", "true");
  query.value = "";
  suggest();
  query.focus({preventScroll:true});
  marker.scrollIntoView({block:"nearest"});
}
window.addEventListener("resize", () => {
  if (!sheet.hidden) marker.scrollIntoView({block:"nearest"});
});
mentionButton.onclick = openSuggestions;
$(".scroll").onpointerdown = () => { if (!sheet.hidden) closeSuggestions(); };
$(".format").addEventListener("click", e => {
  if (!sheet.hidden && !mentionButton.contains(e.target)) closeSuggestions();
}, true);
$("#mentions .icon").onclick = () => closeSuggestions();
query.oninput = suggest;
sheet.onkeydown = e => {
  if (e.key === "Escape") closeSuggestions();
  if (e.key === "Enter" && e.target === query) $("#suggestions button")?.click();
};
story.oninput = e => {
  const {anchorNode, anchorOffset} = getSelection();
  if (!anchorNode?.data?.slice(0, anchorOffset).endsWith("[[")) return;
  block = e.target;
  caret = getSelection().getRangeAt(0).cloneRange();
  caret.setStart(anchorNode, anchorOffset - 2);
  caret.deleteContents();
  openSuggestions();
};

for (const button of all("[data-block]")) button.onclick = () => {
  const type = button.dataset.block;
  const next = document.createElement(type === "heading" ? "h2" : "p");
  next.className = type;
  next.contentEditable = true;
  next.dataset.hint = button.textContent;
  block.after(next);
  next.focus();
  next.scrollIntoView({block:"nearest"});
};
$("#add-image").onclick = () => $("#image-file").click();
$("#image-file").onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const image = new Image();
  image.alt = file.name;
  image.onload = () => {
    URL.revokeObjectURL(image.src);
    block.after(image);
    image.scrollIntoView({block:"nearest"});
  };
  image.src = URL.createObjectURL(file);
};

if (params.get("mention") === "1") {
  block = $(".story p");
  caret = document.createRange();
  caret.selectNode(block.querySelector(".mention"));
  openSuggestions();
}
