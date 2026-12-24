// The web map and phone atlas use this for image sizing, zoom, pan and card placement.
function bindMapView(map) {
  // Resize the image plane. Pin tips use fractions of it, icons and labels use CSS pixels.
  const screenX = x => map.left + x*map.width*map.scale;
  const screenY = y => map.top + y*map.height*map.scale;
  function position(pin, {x,y}) {
    pin.style.left = x*100 + "%";
    pin.style.top = y*100 + "%";
    const px = screenX(x), py = screenY(y);
    pin.classList.toggle("flipped", !phone && py >= 0 && py < 44);
    const label = pin.querySelector("span");
    if (label) {
      label.hidden = px < 0 || px > map.atlas.clientWidth || py < 0 || py > map.atlas.clientHeight;
      label.classList.toggle("above", py > map.atlas.clientHeight-34);
      const half = label.offsetWidth/2 + 6;
      label.style.translate = map.clamp(px,half,map.atlas.clientWidth-half)-px + "px";
    }
  }

  function coordinates(x,y) {
    return {
      x:map.clamp((x-map.left)/(map.width*map.scale),0,1),
      y:map.clamp((y-map.top)/(map.height*map.scale),0,1)
    };
  }

  function minimumZoom() {
    return phone ? Math.min(1,map.atlas.clientWidth/map.width,map.atlas.clientHeight/map.height) : 1;
  }

  function resizePlane(viewWidth,viewHeight) {
    const fit = typeof map.current.image==="string" ? Math.max : Math.min;
    const oldWidth = map.width, oldHeight = map.height;
    const fitted = phone && map.scale<1 && Math.abs(oldWidth*map.scale-map.viewportWidth)<0.01;
    map.height = fit(viewWidth/map.ratio,viewHeight);
    map.width = map.height*map.ratio;
    if (fitted) map.scale = minimumZoom();
    // Keep the same image point centred when the phone keyboard opens or closes.
    if (phone && oldWidth && (map.viewportWidth!==viewWidth || map.viewportHeight!==viewHeight)) {
      map.left = viewWidth/2+(map.left-map.viewportWidth/2)*map.width/oldWidth;
      map.top = viewHeight/2+(map.top-map.viewportHeight/2)*map.height/oldHeight;
    } else if (oldWidth && oldWidth!==map.width) {
      map.left = viewWidth/2+(map.left-viewWidth/2)*map.width/oldWidth;
      map.top = viewHeight/2+(map.top-viewHeight/2)*map.height/oldHeight;
    }
    map.viewportWidth = viewWidth;
    map.viewportHeight = viewHeight;
  }

  function draw() {
    if (!map.current) return;
    const {clientWidth:viewWidth, clientHeight:viewHeight} = map.atlas;
    resizePlane(viewWidth,viewHeight);
    // A little travel past the edge lets a thumb reach a pin under a control.
    function bound(offset,gap,extent) {
      if (!phone) return gap>0 ? gap/2 : map.clamp(offset,gap,0);
      if (map.selected) return map.clamp(offset,Math.min(gap,0)-extent,Math.max(gap,0)+64);
      const padding = Math.min(extent===viewHeight ? 174 : 72, Math.max(0,extent-gap-48));
      return map.clamp(offset,Math.min(gap,0)-padding,Math.max(gap,0)+padding);
    }
    map.left = bound(map.left,viewWidth-map.width*map.scale,viewWidth);
    map.top = bound(map.top,viewHeight-map.height*map.scale,viewHeight);
    if (map.draft && !map.moving) {
      map.left += map.clamp(screenX(map.draft.x),0,viewWidth)-screenX(map.draft.x);
      map.top += map.clamp(screenY(map.draft.y),0,viewHeight)-screenY(map.draft.y);
    }
    paintPlane();
  }

  function paintPlane() {
    map.sea.style.width = map.width*map.scale+"px";
    map.sea.style.height = map.height*map.scale+"px";
    map.sea.style.transform = "translate(" + map.left + "px," + map.top + "px)";
    $("#percent").value = Math.round(map.scale*100) + "%";
    for (const [pin,marker] of map.pins) position(pin, pin === map.moving && map.draft ? map.draft : marker);
    if (map.draft?.pin && !map.moving) position(map.draft.pin, map.draft);
    if (!map.cursor.hidden) map.aim(map.cursor.offsetLeft,map.cursor.offsetTop);
    if (phone) {
      phoneZoom(map.scale,minimumZoom());
      phoneLabels(map.pins,map.selected || map.recent);
      return;
    }
    if (!map.panel.hidden) anchor(map.panel, map.selected);
    if (map.editor.open) anchor(map.editor, map.draft.pin);
    if (map.confirm.open) anchor(map.confirm, map.moving || map.selected);
  }

  function panTo(left,top) {
    map.left = left;
    map.top = top;
    draw();
  }

  function panBy(dx,dy) {
    panTo(map.left+dx,map.top+dy);
  }

  function zoom(next, x = map.atlas.clientWidth/2, y = map.atlas.clientHeight/2) {
    map.dismiss();
    const maximum = phone ? Math.max(6,map.atlas.clientHeight/map.height,map.atlas.clientWidth/map.width) : 4;
    next = map.clamp(next,minimumZoom(),maximum);
    map.left = x - (x-map.left)*next/map.scale;
    map.top = y - (y-map.top)*next/map.scale;
    map.scale = next;
    if (map.scale===1 || (phone && map.scale===minimumZoom())) {
      map.left = (map.atlas.clientWidth-map.width*map.scale)/2;
      map.top = (map.atlas.clientHeight-map.height*map.scale)/2;
    }
    draw();
  }
  map.atlas.addEventListener("wheel", e => {
    e.preventDefault();
    if (map.drag || !e.deltaY) return;
    const box = map.atlas.getBoundingClientRect();
    const delta = e.deltaMode ? e.deltaY*16 : e.deltaY;
    zoom(map.scale*Math.exp(-map.clamp(delta,-240,240)*0.002), e.clientX-box.left, e.clientY-box.top);
  }, {passive:false});
  for (const button of all("[data-zoom]")) {
    button.onclick = () => zoom(map.scale * 1.25**Number(button.dataset.zoom));
  }
  $("#reset").onclick = () => zoom(phone && map.scale===1 ? minimumZoom() : 1);

  // Place the card on the side with room, keeping it inside the chart at the edges.
  function anchor(card, pin) {
    if (phone) return;
    const box = map.atlas.getBoundingClientRect();
    const rect = pin.getBoundingClientRect();
    const fixed = card !== map.panel;
    const x = rect.left + rect.width/2 - box.left;
    const y = rect.top + rect.height/2 - box.top;
    if (card === map.editor) {
      if (placeEditor(card,pin,box,rect,x,y)) return;
    }
    const side = x + card.offsetWidth + 48 < box.width ? x+36 : x-card.offsetWidth-36;
    card.style.left = (fixed ? box.left : 0) + map.clamp(side,12,box.width-card.offsetWidth-12) + "px";
    card.style.top = (fixed ? box.top : 0) + map.clamp(y-card.offsetHeight/2,12,box.height-card.offsetHeight-12) + "px";
  }
  function placeEditor(card,pin,box,rect,x,y) {
    // A free rectangle can slide until it meets a chart or marker edge.
    const cardWidth = card.offsetWidth, cardHeight = card.offsetHeight;
    const bounds = el => el.getBoundingClientRect();
    const draftBoxes = [rect,bounds(pin.querySelector("span"))];
    const visible = [...map.pins.keys()].filter(candidate => !candidate.hidden);
    const heads = visible.map(bounds);
    const names = visible.map(candidate => bounds(candidate.querySelector("span")));
    const xs = [box.left+12,box.right-cardWidth-12], ys = [box.top+12,box.bottom-cardHeight-12,
      map.clamp(y+box.top-cardHeight/2,box.top+12,box.bottom-cardHeight-12)];
    for (const rectangle of [...draftBoxes,...heads,...names]) {
      xs.push(rectangle.right+12,rectangle.left-cardWidth-12);
      ys.push(rectangle.bottom+12,rectangle.top-cardHeight-12);
    }
    let best;
    for (const left of xs) for (const top of ys) {
      if (left < box.left+10 || left+cardWidth > box.right-10 ||
          top < box.top+10 || top+cardHeight > box.bottom-10) continue;
      const overlaps = rectangle => left < rectangle.right+6 && left+cardWidth > rectangle.left-6 &&
        top < rectangle.bottom+6 && top+cardHeight > rectangle.top-6;
      if (draftBoxes.some(overlaps)) continue;
      // Keep pin icons clear first, then labels, then minimise distance.
      const cost = heads.filter(overlaps).length*(names.length+1) + names.filter(overlaps).length;
      const distance = Math.hypot(left+cardWidth/2-x-box.left,top+cardHeight/2-y-box.top);
      if (!best || cost < best.cost || (cost === best.cost && distance < best.distance)) {
        best = {left,top,cost,distance};
      }
    }
    if (best) {
      card.style.left = best.left + "px";
      card.style.top = best.top + "px";
      return true;
    }
    return false;
  }
  function setImageRatio(image) {
    const ratio = image.naturalWidth/image.naturalHeight;
    const changed = map.ratio!==ratio;
    map.ratio = ratio;
    return changed;
  }

  function drawMoment(reset) {
    if (reset) map.scale = 1;
    draw();
    if (reset) zoom(1);
  }

  return {setImageRatio, drawMoment, position, coordinates, minimumZoom, draw, zoom, anchor, screenX, screenY, panTo, panBy};
}
