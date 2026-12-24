// Binds touch panning, zooming and marker taps on the phone atlas.
function bindAtlasGestures({atlas,pins,choose,dismiss,aim,zoom,pan,scale}) {
  // A second contact permanently disqualifies this sequence as a tap.
  const touches = new Map();
  let tap;
  function measure() {
    const [first,second=first] = touches.values();
    return {x:(first.x+second.x)/2,y:(first.y+second.y)/2,
      distance:Math.hypot(second.x-first.x,second.y-first.y)};
  }
  atlas.onpointerdown = e=>{
    if (e.button || e.target.closest(".zoom,.popover,#tools,#add-marker,#vacant")) return;
    const pin = e.target.closest(".marker");
    tap = touches.size ? null : {pin,x:e.clientX,y:e.clientY,time:e.timeStamp};
    atlas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  atlas.onpointermove = e=>{
    if (!touches.has(e.pointerId)) return;
    if (tap && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7) return;
    tap = null;
    dismiss();
    const before = measure(), box = atlas.getBoundingClientRect();
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const after = measure();
    if (before.distance && after.distance) {
      zoom(scale()*after.distance/before.distance,before.x-box.left,before.y-box.top);
    }
    pan(after.x-before.x,after.y-before.y,touches.size>1);
  };
  atlas.onpointercancel = atlas.onlostpointercapture = e=>{
    if (touches.delete(e.pointerId)) tap = null;
  };
  atlas.onpointerup = e=>{
    if (!touches.delete(e.pointerId) || !tap || e.timeStamp-tap.time>550) return;
    const box = atlas.getBoundingClientRect();
    if (!$("#cursor").hidden) aim(e.clientX-box.left,e.clientY-box.top);
    else if (tap.pin && pins.has(tap.pin)) choose(tap.pin);
    else dismiss();
    tap = null;
  };
  atlas.oncontextmenu = e=>e.preventDefault();
}
