// Owns points, moments, layers and markers for the web map, phone atlas and timeline.
const worldStore = (() => {
  const {tick} = worldCalendar;
  const createMarker = (entity,x,y,layer="wild") => ({entity,x,y,layer});
  const reef = [createMarker("gate",.18,.24),createMarker("needle",.36,.55),createMarker("deep",.71,.73)];
  const harbour = [...reef,createMarker("port",.59,.54,"town"),createMarker("hollow",.82,.32)];
  const old = "art/sounding.webp", chart = "art/chart.webp";
  function point(id,name,month,track=0,image,pins,year=55,duration=0) {
    return {id,name,month,track,image,pins:structuredClone(pins),year,day:1,duration};
  }
  const defaults = {version:3,lastLayer:"wild",hidden:[],layers:[
    {id:"town",name:"Ports"},{id:"wild",name:"Landmarks"},{id:"route",name:"Fleet route"}
  ]};
  const sample = {...defaults,entries:{},points:[
    point("reefs","Before the quay",3,0,old,reef,-84),
    point("dome","The drowned dome",5,0,old,harbour,7),
    point("0","The Stilling",0,0,chart,[...harbour,createMarker("still",.49,.39)]),
    point("1","Salt Gate closes",2),
    point("2","The first toll",4,0,chart,[...harbour,createMarker("bell",.51,.62)]),
    point("3","Oran departs",1,1),
    point("4","Fleet crossing",3,1),
    point("5","Channel soundings",2,1,undefined,undefined,55,25)
  ]};
  let state = structuredClone(sample);
  const points = () => state.points.sort((a,b)=>tick(a)-tick(b));
  const moments = () => points().filter(point=>point.image);
  const find = id => points().find(point=>point.id===id);
  const urls = new Map();
  function source(image) {
    if (typeof image === "string") return image;
    if (!urls.has(image)) urls.set(image,URL.createObjectURL(image));
    return urls.get(image);
  }

  const storage = openWorldStorage({sample, defaults, readWorld: () => state,
    replaceWorld(world) { state = world; }});
  const {ready, save} = storage;

  function restoreSample() {
    state = structuredClone(sample);
    releasePreviews();
    return save();
  }

  function putPoint(data,image,copyId) {
    const existing = find(data.id);
    if (image && moments().some(moment=>moment!==existing && tick(moment)===tick(data)))
      throw new Error("This date already has a moment. Choose another date.");
    if (existing?.duration && data.day+existing.duration>30)
      throw new Error("Choose a day that fits the 26-day event within this month.");
    const point = existing || {id:crypto.randomUUID()};
    if (!existing) state.points.push(point);
    Object.assign(point,data);
    if (image) {
      point.image = image;
      point.pins ??= structuredClone(find(copyId)?.pins || []);
    }
    return point;
  }

  function deleteMoment(point) {
    if (moments().length<=1) return;
    delete point.image;
    delete point.pins;
    return find("0")?.image ? find("0") : moments()[0];
  }

  // Array order represents map_layers.position. The unassigned row has no stored layer.
  const unassigned = {id:null,get name() {
    return state.layers.some(item=>item.name.toLowerCase()==="no layer") ? "No layer (unassigned)" : "No layer";
  }};
  const layer = id => id===null ? unassigned : state.layers.find(item=>item.id===id);
  const shown = id => !!layer(id) && !state.hidden.includes(id);
  function visibility(id,visible) {
    state.hidden = state.hidden.filter(key=>key!==id);
    if (!visible) state.hidden.push(id);
  }
  function usage(id) {
    let total = 0, charts = 0;
    for (const moment of moments()) {
      const count = moment.pins.filter(marker=>marker.layer===id).length;
      total += count;
      if (count) charts++;
    }
    return {total,charts};
  }
  function layerRows(moment) {
    const counts = new Map();
    for (const {layer:id} of moment.pins) counts.set(id,(counts.get(id)||0)+1);
    const rows = [...state.layers];
    if (usage(null).total) rows.push(unassigned);
    return rows.map(row=>({...row,count:counts.get(row.id)||0}));
  }
  function nameLayer(value,id) {
    const name = value.trim();
    if (!name) throw new Error("Enter a layer name.");
    if ([...name].length>100) throw new Error("Use up to 100 characters.");
    const key = s=>s.normalize().toLowerCase();
    if (state.layers.some(item=>item.id!==id && key(item.name)===key(name)))
      throw new Error("This map already has a layer with that name.");
    if (id) {
      if (layer(id).name===name) return;
      layer(id).name = name;
    } else {
      id = crypto.randomUUID();
      state.layers.push({id,name});
    }
    return id;
  }
  function reorder(id,index) {
    const from = state.layers.indexOf(layer(id));
    if (from<0 || from===index || index<0 || index>=state.layers.length) return false;
    state.layers.splice(index,0,...state.layers.splice(from,1));
    return true;
  }
  function deleteLayer(id,target) {
    if (!id || !layer(id) || target===id || !layer(target)) return false;
    for (const moment of moments()) for (const marker of moment.pins) {
      if (marker.layer===id) assign(marker,target,false);
    }
    state.layers = state.layers.filter(item=>item.id!==id);
    visibility(id,true);
    if (state.lastLayer===id) state.lastLayer = target;
    return true;
  }
  function assign(marker,id,remember=true) {
    if (!layer(id) || marker.layer===id) return false;
    marker.layer = id;
    if (!shown(id)) visibility(id,true);
    if (remember) state.lastLayer = id;
    return true;
  }

  function addMarker(moment,{x,y,layer,entity},entry) {
    if (entry) {
      entity = crypto.randomUUID();
      state.entries[entity] = {...entry,body:"Start writing here."};
    }
    const marker = createMarker(entity,x,y,layer);
    state.lastLayer = layer;
    visibility(layer,true);
    moment.pins.push(marker);
    save();
    return marker;
  }
  function moveMarker(moment,marker,{x,y}) {
    if (!moment.pins.includes(marker)) return;
    Object.assign(marker,{x,y});
    return save();
  }
  function removeMarker(moment,marker) {
    moment.pins = moment.pins.filter(item=>item!==marker);
    return save();
  }

  function imageError(blob) {
    const supported = ["image/png","image/jpeg","image/webp"];
    if (!supported.includes(blob.type)) return "Unsupported type. Choose PNG, JPEG or WebP.";
    if (blob.size>20*1024*1024) return "Image too large. Choose a file up to 20 MB.";
    return "";
  }
  function releasePreviews() {
    for (const [blob,url] of urls) if (!moments().some(moment=>moment.image===blob)) {
      URL.revokeObjectURL(url);
      urls.delete(blob);
    }
  }
  return {ready,save,restoreSample,points,moments,find,source,chart,
    layer,layerRows,usage,visibility,shown,nameLayer,reorder,deleteLayer,assign,
    get layers(){return state.layers;},get lastLayer(){return state.lastLayer;},
    putPoint,deleteMoment,addMarker,moveMarker,removeMarker,imageError,releasePreviews,
    get failedStorage(){return storage.failedStorage;},get entries(){return state.entries;}};
})();
