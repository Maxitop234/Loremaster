function confirmChange(title,message,action,safe) {
  const dialog = document.createElement("dialog");
  dialog.id = "decision";
  dialog.setAttribute("aria-labelledby","decision-title");
  dialog.setAttribute("aria-describedby","decision-body");
  dialog.innerHTML = `<h2 id="decision-title"></h2><p id="decision-body"></p>
    <form method="dialog" class="row">
      <button class="outline" autofocus value="keep"></button>
      <button class="danger" value="accept"></button>
    </form>`;
  dialog.querySelector("h2").textContent = title;
  dialog.querySelector("p").textContent = message;
  dialog.querySelector(".outline").textContent = safe;
  dialog.querySelector(".danger").textContent = action;
  document.body.append(dialog);
  return new Promise(resolve=>{
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue==="accept");
    };
    dialog.showModal();
  });
}

const composePoint = (() => {
  const {months,tracks,moments,points,find,source,start,save,snapshotDate} = tide;
  function warn() {
    if ($("#storage-warning")) return;
    const notice = document.createElement("div");
    notice.id = "storage-warning";
    notice.role = "alert";
    notice.textContent = "Browser storage full or unavailable. Changes stay on this page only.";
    $("header").after(notice);
  }
  window.addEventListener("tide-storage-error",warn);
  if (tide.failedStorage) warn();
  window.addEventListener("pageshow",e=>{
    if (e.persisted && !$("#storage-warning")) location.reload();
  });

  function compose(done,edit=null,attach=null) {
    if ($("#compose")) return;
    const timeline = page==="time" && !attach;
    const dialog = document.createElement("dialog");
    dialog.id = "compose";
    dialog.setAttribute("aria-labelledby","compose-title");
    dialog.innerHTML = `
      <h2 id="compose-title">${edit?"Edit moment":timeline?"Add point":"New moment"}</h2>
      <form>
        <label>When<select name="when"><option value="">New timeline point</option></select></label>
        <fieldset>
          <div class="row"><label>Name<input name="title" required maxlength="70" pattern=".*\\S.*"></label>
          <label>Track<select name="track"></select></label></div>
          <div class="row"><label>Day<input type="number" name="day" required min="1" max="30"></label>
          <label>Month<select name="month"></select></label>
          <label>Year<input type="number" name="year" required min="1" max="999999"></label>
          <label>Era<select name="era"><option>AS</option><option>BS</option></select></label></div>
        </fieldset>
        <label class="drop"><strong>Map image${timeline?" (optional)":""}</strong>
          <img hidden alt="Map preview">
          <span class="upload">
            <input type="file" accept="image/png,image/jpeg,image/webp" aria-label="${phone?"Choose image":edit?"Replace map":"Upload map"}">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/></svg>
            ${phone?"Choose image":edit?"Replace map":"Upload map"}
          </span>
          <span id="filename" role="status"></span><br>
          ${phone?"PNG, JPEG or WebP":"Drop a PNG, JPEG or WebP here"} · 20 MB maximum
        </label>
        <button type="button" id="clear-upload" hidden>Remove upload</button>
        <div id="inherit"></div>
        <div class="row" id="sources">
          <label>Reuse image from<select name="reuse"><option value="">Choose a moment…</option></select></label>
          <label>Markers<select name="pins"><option value="">Start empty</option></select></label>
        </div>
        <p role="alert"></p>
        <div class="row"><button class="primary">${edit?"Save changes":timeline?"Add point":"Create moment"}</button>
        <button type="button" class="quiet">Cancel</button>
        <button type="button" class="danger">Delete moment</button></div>
      </form>`;
    document.body.append(dialog);
    const form = dialog.querySelector("form"), f = form.elements;
    const file = form.querySelector('[type=file]'), preview = form.querySelector("img");
    const error = form.querySelector("p"), note = $("#inherit"), submit = form.querySelector(".primary");
    const remove = form.querySelector(".danger");
    const base = edit || moments().at(-1) || points().at(-1);
    tracks.forEach((name,i)=>f.track.add(new Option(name,i)));
    months.forEach((name,i)=>f.month.add(new Option(name,i)));
    for (const p of points()) if (!p.image) f.when.add(new Option(snapshotDate(p)+" · "+p.name,p.id));
    f.when.parentElement.hidden = !!edit || timeline;
    f.when.value = attach?.id || "";
    f.title.value = edit?.name || "";
    f.track.value = base.track;
    const offset = start(base)+(edit?0:1);
    const nextYear = offset===180 ? base.year+1 || 1 : base.year;
    f.month.value = Math.floor(offset/30)%6;
    f.day.value = offset%30+1;
    f.year.value = Math.abs(nextYear);
    f.era.value = nextYear<0?"BS":"AS";
    let upload, revision=0;
    function values() {
      return find(f.when.value) || {name:f.title.value.trim(),track:+f.track.value,day:+f.day.value,
        month:+f.month.value,year:+f.year.value*(f.era.value==="BS"?-1:1)};
    }
    $("#sources").hidden = !!edit || timeline;
    for (const p of moments()) {
      const label = p.name+" · "+snapshotDate(p);
      f.reuse.add(new Option(label,p.id));
      f.pins.add(new Option("Copy markers from "+label,p.id));
    }
    const selectedImage = () => upload || edit?.image || find(f.reuse.value)?.image;
    function update() {
      const fields = form.querySelector("fieldset");
      fields.hidden = fields.disabled = !!f.when.value;
      const image = selectedImage();
      preview.hidden = !image;
      if (image) preview.src = source(image);
      note.textContent = edit ? "Replacing the image keeps markers at their relative positions." : "";
    }
    f.when.onchange = update;
    f.reuse.onchange = () => { file.value = ""; load(); };
    async function load(blob) {
      $("#filename").textContent = blob?.name || "";
      $("#clear-upload").hidden = !blob;
      const seq = ++revision;
      if (blob) f.reuse.value = "";
      upload = null;
      submit.disabled = true;
      error.textContent = "";
      update();
      if (blob) {
        error.textContent = tide.imageError(blob);
        if (!error.textContent) try {
          const image = new Image();
          image.src = source(blob);
          await image.decode();
          if (seq!==revision) return;
          upload = blob;
        } catch {
          if (seq!==revision) return;
          error.textContent = "Cannot read this image. Export it again or choose another file.";
        }
      }
      submit.disabled = !!error.textContent;
      if (phone && submit.disabled) error.scrollIntoView({block:"center"});
      update();
    }
    $("#clear-upload").onclick = () => { file.value = ""; load(); file.focus(); };
    file.onchange = () => load(file.files[0]);
    dialog.ondragover = e=>e.preventDefault();
    dialog.ondrop = e=>{
      e.preventDefault();
      file.files = e.dataTransfer.files;
      load(file.files[0]);
    };
    dialog.onclose = () => {
      tide.releasePreviews();
      dialog.remove();
    };
    form.querySelector(".quiet").onclick = () => dialog.close();
    remove.hidden = !edit;
    remove.disabled = moments().length===1;
    async function finish(p) {
      submit.disabled = remove.disabled = true;
      const stored = await save();
      dialog.close();
      done(p,stored);
    }
    remove.onclick = async () => {
      const count = edit.pins.length;
      if (!await confirmChange("Delete moment?", "“"+edit.name+"” and "+count+
        (count===1?" marker":" markers")+" will be removed. The timeline point and entities will stay.",
        "Delete moment","Keep moment")) return;
      finish(tide.deleteMoment(edit));
    };
    form.onsubmit = e=>{
      e.preventDefault();
      const image = selectedImage();
      if (!timeline && !image) return error.textContent = "Upload a map or choose an image to reuse.";
      try {
        const data = values();
        if (edit) data.id = edit.id;
        finish(tide.putPoint(data,image,f.pins.value));
      } catch (err) {
        error.textContent = err.message;
      }
    };
    update();
    dialog.showModal();
    (phone ? (timeline || edit ? f.title : f.when) : attach ? file : f.title).focus();
  }
  return compose;
})();
