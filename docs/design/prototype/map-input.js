// The web map and phone atlas use this for pointer gestures and keyboard shortcuts.
function bindMapInput(map) {
  if (phone) {
    phoneMap({
      pins: map.pins,entries: map.entries,show: map.show,dismiss: map.dismiss,zoom: map.zoom,draw: map.draw,
      aim(x,y) { map.aim(x,y); map.draw(); },
      scale:()=>map.scale,
      pan(dx,dy,pinch) {
        if (pinch && map.scale===map.minimumZoom()) return;
        map.panBy(dx,dy);
      },
      place() { map.drop(map.cursor.offsetLeft,map.cursor.offsetTop); }
    });
  } else mouseMap();

  function mouseMap() {
    // Keep the grab offset so grabbing the head of a pin never moves its tip on click.
    bindMouseDrag();
    bindMouseRelease();
  }

  function bindMouseDrag() {
    map.sea.onpointerdown = e => {
      if (!map.current || e.button !== 0 || map.drag) return;
      const pin = map.cursor.hidden && e.target.closest(".marker");
      const target = pin || map.sea;
      target.setPointerCapture(e.pointerId);
      map.drag = {target,pin,x:e.clientX,y:e.clientY,left: map.left,top: map.top};
    };
    map.sea.onpointermove = e => {
      if (!map.drag || !map.drag.target.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX-map.drag.x, dy = e.clientY-map.drag.y;
      if (!map.drag.moved && Math.hypot(dx,dy) < 4) return;
      map.dismiss();
      map.drag.moved = true;
      map.sea.classList.add("grabbing");
      if (map.drag.pin) {
        const {x,y} = map.pins.get(map.drag.pin);
        map.drag.pin.classList.add("dragging");
        map.drag.px = map.clamp(map.screenX(x)+dx,0,map.atlas.clientWidth);
        map.drag.py = map.clamp(map.screenY(y)+dy,0,map.atlas.clientHeight);
        map.position(map.drag.pin,map.coordinates(map.drag.px,map.drag.py));
      } else {
        map.panTo(map.drag.left+dx,map.drag.top+dy);
      }
    };
  }

  function bindMouseRelease() {
    map.sea.onlostpointercapture = () => {
      if (!map.drag) return;
      endDrag();
      map.draw();
    };
    map.sea.onpointerup = e => {
      if (!map.drag || !map.drag.target.hasPointerCapture(e.pointerId)) return;
      const {pin,px,py,moved} = map.drag;
      endDrag();
      if (moved) {
        if (!pin) return;
        map.trackMove(pin);
        map.drop(px,py);
      } else if (!map.cursor.hidden) {
        const box = map.atlas.getBoundingClientRect();
        map.drop(e.clientX-box.left,e.clientY-box.top);
      } else if (pin) map.show(pin);
      else map.dismiss();
    };
  }

  function endDrag() {
    map.sea.classList.remove("grabbing");
    map.drag.target.classList.remove("dragging");
    map.drag = null;
  }
  if (!phone) map.sea.onclick = e => {
    const pin = e.target.closest(".marker");
    if (!e.detail && pin && map.cursor.hidden) map.show(pin);
  };

  $("#shortcuts").onclick = () => $("#keys").showModal();
  const arrows = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || $("dialog[open], :popover-open")) return;
    if (!map.current || e.target.matches("input:not([type=checkbox]),textarea,select,[contenteditable]")) return;
    if (e.key==="[" || e.key==="]") {
      e.preventDefault();
      map.step(e.key==="[" ? -1:1);
      return;
    }
    if (e.key === "Escape") {
      if (map.drag) {
        endDrag();
        map.draw();
      } else if (!map.cursor.hidden) map.cancel();
      else if (map.selected) map.closePanel();
      return;
    }
    if (map.drag) return;
    if (e.key === "+" || e.key === "=") map.zoom(map.scale*1.25);
    else if (e.key === "-") map.zoom(map.scale/1.25);
    else if (e.key === "0") map.zoom(1);
    else if (e.key.toLowerCase() === "m" && !e.repeat) map.add.click();
    else if (e.key === "Enter" && !map.cursor.hidden && (phone ? e.target===map.atlas : map.atlas.contains(e.target))) {
      map.drop(map.cursor.offsetLeft,map.cursor.offsetTop);
    } else if (Object.hasOwn(arrows,e.key)) {
      const [dx,dy] = arrows[e.key];
      if (e.shiftKey && map.cursor.hidden && map.pins.has(e.target)) map.begin(e.target);
      if (!map.cursor.hidden) {
        map.aim(map.cursor.offsetLeft+dx*12,map.cursor.offsetTop+dy*12);
        if (phone) map.draw();
        map.atlas.focus();
      } else {
        map.dismiss();
        map.panBy(-dx*48,-dy*48);
      }
    } else return;
    e.preventDefault();
  });
  return {endDrag};
}
