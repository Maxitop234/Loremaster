// A point owns an optional chart and independent, normalised pins.
const tide = (() => {
  const months = ["Rime","Drift","Swell","Flood","Ebb","Hush"];
  const tracks = ["Inner islands","Pilots"];
  const era = p => p.year < 0 ? "Before Sounding" : "After Sounding";
  const year = p => Math.abs(p.year) + (p.year < 0 ? " BS" : " AS");
  const day = p => p.day + (p.duration ? "–" + (p.day+p.duration) : "") + " " + months[p.month];
  const date = p => day(p) + ", " + year(p);
  const start = p => p.month*30+p.day-1;
  const tick = p => p.year*180+start(p);
  const pin = (entity,x,y,layer="wild") => ({entity,x,y,layer});
  const reef = [pin("gate",.18,.24),pin("needle",.36,.55),pin("deep",.71,.73)];
  const harbour = [...reef,pin("port",.59,.54,"town"),pin("hollow",.82,.32)];
  const old = "art/sounding.webp", chart = "art/chart.webp";
  function point(id,name,month,track=0,image,pins,year=55,duration=0) {
    return {id,name,month,track,image,pins:structuredClone(pins),year,day:1,duration};
  }
  const sample = {version:2,entries:{},points:[
    point("reefs","Before the quay",3,0,old,reef,-84),
    point("dome","The drowned dome",5,0,old,harbour,7),
    point("0","The Stilling",0,0,chart,[...harbour,pin("still",.49,.39)]),
    point("1","Salt Gate closes",2),
    point("2","The first toll",4,0,chart,[...harbour,pin("bell",.51,.62)]),
    point("3","Oran departs",1,1),
    point("4","Fleet crossing",3,1),
    point("5","Channel soundings",2,1,undefined,undefined,55,25)
  ]};
  let state = structuredClone(sample);
  const points = () => state.points.sort((a,b)=>tick(a)-tick(b));
  const moments = () => points().filter(p=>p.image);
  const find = id => points().find(p=>p.id===id);
  const urls = new Map();
  function source(image) {
    if (typeof image === "string") return image;
    if (!urls.has(image)) urls.set(image,URL.createObjectURL(image));
    return urls.get(image);
  }

  // One atomic snapshot. IndexedDB clones Blob references without base64 expansion.
  let db, failedStorage = false;
  function unavailable() {
    failedStorage = true;
    window.dispatchEvent(new Event("tide-storage-error"));
  }
  const ready = new Promise(resolve => {
    function failed() { unavailable(); resolve(); }
    try {
      const request = indexedDB.open("inner-islands",1);
      request.onupgradeneeded = () => request.result.createObjectStore("history");
      request.onerror = request.onblocked = failed;
      request.onsuccess = () => {
        const connection = request.result;
        const read = connection.transaction("history").objectStore("history").get("world");
        read.onerror = failed;
        read.onsuccess = () => {
          db = connection;
          if (read.result?.version===sample.version) state = read.result;
          else if (read.result) return save().then(resolve);
          resolve();
        };
      };
    } catch { failed(); }
  });
  function save() {
    return new Promise(resolve => {
      function failed() { unavailable(); resolve(false); }
      try {
        const tx = db.transaction("history","readwrite");
        tx.onabort = failed;
        tx.oncomplete = () => resolve(true);
        tx.objectStore("history").put(state,"world");
        tx.commit();
      } catch { failed(); }
    });
  }

  function restoreSample() {
    state = structuredClone(sample);
    releasePreviews();
    return save();
  }

  const snapshotDate = p => p.day+" "+months[p.month]+", "+year(p);

  function putPoint(data,image,copyId) {
    const existing = find(data.id);
    if (image && moments().some(m=>m!==existing && tick(m)===tick(data)))
      throw new Error("This date already has a moment. Choose another date.");
    if (existing?.duration && data.day+existing.duration>30)
      throw new Error("Choose a day that fits the 26-day event within this month.");
    const p = existing || {id:crypto.randomUUID()};
    if (!existing) state.points.push(p);
    Object.assign(p,data);
    if (image) {
      p.image = image;
      p.pins ??= structuredClone(find(copyId)?.pins || []);
    }
    return p;
  }

  function deleteMoment(p) {
    if (moments().length<=1) return;
    delete p.image;
    delete p.pins;
    return find("0")?.image ? find("0") : moments()[0];
  }

  function addMarker(p,{x,y,layer,entity},entry) {
    if (entry) {
      entity = crypto.randomUUID();
      state.entries[entity] = {...entry,body:"Start writing here."};
    }
    const marker = pin(entity,x,y,layer);
    p.pins.push(marker);
    save();
    return marker;
  }
  function moveMarker(p,marker,{x,y}) {
    if (!p.pins.includes(marker)) return;
    Object.assign(marker,{x,y});
    return save();
  }
  function removeMarker(p,marker) {
    p.pins = p.pins.filter(item=>item!==marker);
    return save();
  }

  function imageError(blob) {
    if (!["image/png","image/jpeg","image/webp"].includes(blob.type)) return "Unsupported type. Choose PNG, JPEG or WebP.";
    if (blob.size>20*1024*1024) return "Image too large. Choose a file up to 20 MB.";
    return "";
  }
  function releasePreviews() {
    for (const [blob,url] of urls) if (!moments().some(m=>m.image===blob)) {
      URL.revokeObjectURL(url);
      urls.delete(blob);
    }
  }
  return {ready,save,restoreSample,points,moments,find,source,months,tracks,year,era,start,date,day,chart,snapshotDate,
    putPoint,deleteMoment,addMarker,moveMarker,removeMarker,imageError,releasePreviews,
    get failedStorage(){return failedStorage;},get entries(){return state.entries;}};
})();
