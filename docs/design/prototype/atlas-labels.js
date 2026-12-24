// Groups overlapping markers and places their labels on the phone atlas.
// A representative owns a touch target and the list shown by tapping its count.
const markerGroups = new Map();

function phoneLabels(pins,priority) {
  const rect = el=>el.getBoundingClientRect();
  const view = rect($(".atlas"));
  const controls = all(".zoom,#tools,#add-marker,#vacant,.popover,#cursor,#map-toast")
    .map(rect).filter(bounds=>bounds.width);
  const occupied = [];
  const intersects = (first,second,gap=3)=>first.left<second.right+gap && first.right>second.left-gap &&
    first.top<second.bottom+gap && first.bottom>second.top-gap;
  const visible = [...pins.keys()].filter(pin=>!pin.hidden);
  if (priority) visible.sort((a,b)=>Number(b===priority)-Number(a===priority));
  markerGroups.clear();

  function namePin(pin) {
    const label = pin.lastElementChild;
    label.hidden = false;
    const bounds = rect(pin), half = label.offsetWidth/2;
    const centre = Math.max(view.left+half+5,Math.min(view.right-half-5,bounds.left+24));
    for (const [y,x] of [[52,centre-bounds.left-24],[-label.offsetHeight-4,centre-bounds.left-24],
                         [12,half+28],[12,-half-28]]) {
      label.style.translate = x+"px";
      label.style.top = y+"px";
      const box = rect(label);
      if (box.left<view.left+2 || box.right>view.right-2 || box.top<view.top+3 || box.bottom>view.bottom-3) continue;
      if (controls.some(b=>intersects(box,b)) || occupied.some(b=>intersects(box,b))) continue;
      occupied.push({pin,...box.toJSON()});
      return;
    }
    label.hidden = true;
  }

  function placePin(pin) {
    pin.lastElementChild.hidden = true;
    pin.classList.remove("grouped");
    pin.style.translate = "0px";
    pin.querySelector(".count")?.remove();
    pin.ariaLabel = pin.dataset.name;
    const bounds = rect(pin);
    const x = bounds.left+24, y = bounds.top+42;
    const outside = x<view.left-.1 || x>view.right+.1 || y<view.top-.1 || y>view.bottom+.1;
    pin.classList.toggle("outside",outside);
    if (outside) return;
    // Slide a head just inside the viewport and above any floating controls.
    const left = Math.min(view.right-50,Math.max(view.left+2,bounds.left));
    let top = Math.min(view.bottom-50,Math.max(view.top+2,bounds.top));
    const box = y=>({left,top:y,right:left+48,bottom:y+48});
    const clear = y=>y>=view.top && y+48<=view.bottom && !controls.some(b=>intersects(box(y),b));
    if (!clear(top)) {
      const alternatives = controls.flatMap(b=>[b.top-52,b.bottom+4]).filter(clear);
      top = alternatives.sort((a,b)=>Math.abs(a-top)-Math.abs(b-top))[0] ?? top;
    }
    const lifts = [0,8,16,24,32];
    const fits = (y,gap)=>clear(y) && !occupied.some(b=>intersects(box(y),b,gap));
    let lift = lifts.find(distance=>fits(top-distance,3));
    if (lift===undefined && fits(top,0)) lift = 0;
    if (lift===undefined) {
      const neighbour = occupied.find(b=>intersects(box(top),b));
      if (neighbour) {
        markerGroups.get(neighbour.pin).push(pin);
        pin.classList.add("grouped");
        return;
      }
    }
    top -= lift || 0;
    const dx = left-bounds.left, dy = top-bounds.top;
    pin.style.translate = dx+"px "+dy+"px";
    pin.style.setProperty("--stem",Math.hypot(dx,dy)+"px");
    pin.style.setProperty("--angle",Math.atan2(dx,-dy)+"rad");
    markerGroups.set(pin,[pin]);
    occupied.push({pin,...box(top)});
    if (pin===priority) namePin(pin);
  }

  visible.forEach(placePin);
  for (const [pin,members] of markerGroups) {
    if (members.length>1) {
      const count = document.createElement("b");
      count.className = "count";
      count.textContent = members.length;
      pin.insertBefore(count,pin.lastElementChild);
      pin.ariaLabel = members.length+" markers including "+pin.dataset.name+". Choose marker";
    }
    if (pin!==priority) namePin(pin);
  }
}
