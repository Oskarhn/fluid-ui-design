const media = name => new URL('../../media/preview-loops/' + name + '.jpg', import.meta.url).href;
export const imageSources = [media('water'), media('arches'), media('light')];
const names = ['Water', 'Arches', 'Window light'];
const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));
const images = imageSources.map(src => {
  const image = new Image();
  image.src = src;
  return image;
});

function cover(g, image, x, y, w, h) {
  if (!image.complete || !image.naturalWidth) {
    g.fillStyle = '#26393d';
    g.fillRect(x, y, w, h);
    return;
  }
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const sourceWidth = w / scale;
  const sourceHeight = h / scale;
  g.drawImage(image, (image.naturalWidth - sourceWidth) / 2, (image.naturalHeight - sourceHeight) / 2,
    sourceWidth, sourceHeight, x, y, w, h);
}

function surface(ui, draw) {
  const g = ui.canvas.getContext('2d');
  if (!g) {
    ui.setStatus('Rendering unavailable. Showing the still image.');
    return () => {};
  }
  ui.canvas.hidden = false;
  ui.poster.hidden = true;
  let width = 0, height = 0, ratio = 1, frame = 0, last = 0, visible = true;
  function queue() {
    if (!frame && visible && !document.hidden && !ui.signal.aborted) frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (!width || !height || !visible || document.hidden || ui.signal.aborted) return;
    const dt = last ? Math.min(34, now - last) : 16;
    last = now;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (draw(g, width, height, dt)) queue();
    else last = 0;
  }
  const resize = new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    ratio = Math.min(window.devicePixelRatio, 1.75);
    ui.canvas.width = Math.max(1, Math.round(width * ratio));
    ui.canvas.height = Math.max(1, Math.round(height * ratio));
    queue();
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) last = 0;
    queue();
  });
  resize.observe(ui.stage);
  intersection.observe(ui.stage);
  ui.listen(document, 'visibilitychange', () => { last = 0; queue(); });
  ui.listen(ui.preference, 'change', queue);
  for (const image of images) if (!image.complete) ui.listen(image, 'load', queue);
  ui.signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    intersection.disconnect();
  }, { once: true });
  return queue;
}

function pointerPosition(event, stage) {
  const bounds = stage.getBoundingClientRect();
  return { x: clamp((event.clientX - bounds.left) / bounds.width), y: clamp((event.clientY - bounds.top) / bounds.height) };
}

export function liquid(ui) {
  const cols = 76, rows = 44, size = cols * rows;
  let earlier = new Float32Array(size);
  let wave = new Float32Array(size);
  let next = new Float32Array(size);
  let dye = new Float32Array(size);
  let pigment = new Float32Array(size);
  const mask = document.createElement('canvas');
  mask.width = cols;
  mask.height = rows;
  const maskContext = mask.getContext('2d');
  const alpha = maskContext.createImageData(cols, rows);
  const layer = document.createElement('canvas');
  const layerContext = layer.getContext('2d');
  let energy = 0, fullyRevealed = false, accumulator = 0;

  function simulate() {
    let remaining = 0;
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        const sum = wave[i - 1] + wave[i + 1] + wave[i - cols] + wave[i + cols];
        next[i] = (sum * .5 - earlier[i]) * .962;
        const tint = (dye[i - 1] + dye[i + 1] + dye[i - cols] + dye[i + cols]) * .25;
        pigment[i] = (dye[i] * .76 + tint * .24) * .978;
        remaining = Math.max(remaining, pigment[i] + Math.abs(next[i]));
      }
    }
    [earlier, wave, next] = [wave, next, earlier];
    [dye, pigment] = [pigment, dye];
    energy = remaining;
  }

  const queue = surface(ui, (g, w, h, dt) => {
    cover(g, images[fullyRevealed ? 1 : 0], 0, 0, w, h);
    if (fullyRevealed || ui.reduced() || energy < .008) return false;
    accumulator += dt;
    while (accumulator >= 16) { simulate(); accumulator -= 16; }
    for (let i = 0; i < size; i++) {
      const a = i * 4;
      alpha.data[a] = alpha.data[a + 1] = alpha.data[a + 2] = 255;
      alpha.data[a + 3] = Math.round(clamp(dye[i] * 1.22 + Math.max(0, wave[i]) * .56) * 255);
    }
    maskContext.putImageData(alpha, 0, 0);
    const width = Math.ceil(w), height = Math.ceil(h);
    if (layer.width !== width || layer.height !== height) { layer.width = width; layer.height = height; }
    layerContext.clearRect(0, 0, width, height);
    cover(layerContext, images[1], 0, 0, width, height);
    layerContext.globalCompositeOperation = 'destination-in';
    layerContext.drawImage(mask, 0, 0, width, height);
    layerContext.globalCompositeOperation = 'source-over';
    g.drawImage(layer, 0, 0, w, h);
    return energy >= .008;
  });

  function stir(event) {
    if (fullyRevealed || ui.reduced() || (event.pointerType === 'touch' && !event.buttons)) return;
    const point = pointerPosition(event, ui.stage);
    const x = 1 + Math.round(point.x * (cols - 3)), y = 1 + Math.round(point.y * (rows - 3));
    for (let yy = Math.max(1, y - 6); yy <= Math.min(rows - 2, y + 6); yy++) {
      for (let xx = Math.max(1, x - 6); xx <= Math.min(cols - 2, x + 6); xx++) {
        const falloff = Math.max(0, 1 - Math.hypot(xx - x, yy - y) / 6);
        const i = yy * cols + xx;
        dye[i] = Math.max(dye[i], falloff);
        wave[i] = clamp(wave[i] + falloff * .33, -1, 1);
      }
    }
    energy = 1;
    queue();
  }
  ui.listen(ui.stage, 'pointermove', stir);
  ui.listen(ui.stage, 'pointerdown', stir);
  ui.setStatus('Water image');
  const toggle = ui.button('Show second image', () => {
    fullyRevealed = !fullyRevealed;
    earlier.fill(0); wave.fill(0); next.fill(0); dye.fill(0); pigment.fill(0);
    energy = 0;
    toggle.textContent = fullyRevealed ? 'Show water image' : 'Show second image';
    ui.setStatus(fullyRevealed ? 'Arches image' : 'Water image');
    queue();
  });
}

export function momentum(ui) {
  const objects = [
    { name: 'Sphere', x: .25, y: .51, shape: 'sphere', color: '#6da3a6', mass: .85 },
    { name: 'Block', x: .50, y: .46, shape: 'block', color: '#c1b8a0', mass: 1.25 },
    { name: 'Ring', x: .75, y: .53, shape: 'ring', color: '#88a599', mass: 1 },
  ].map(object => ({ ...object, dx: 0, dy: 0, vx: 0, vy: 0, selected: false }));
  let width = 1, height = 1;
  const queue = surface(ui, (g, w, h, dt) => {
    width = w; height = h;
    g.fillStyle = '#132327'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#385051'; g.beginPath(); g.moveTo(w * .08, h * .73); g.lineTo(w * .92, h * .73); g.stroke();
    let moving = false;
    const radius = Math.min(w * .085, h * .17);
    const steps = ui.reduced() ? 0 : Math.max(1, Math.round(dt / 16));
    for (const object of objects) {
      for (let step = 0; step < steps; step++) {
        object.vx = (object.vx - object.dx * .042) * .86;
        object.vy = (object.vy - object.dy * .042) * .86;
        object.dx += object.vx; object.dy += object.vy;
      }
      if (ui.reduced()) { object.dx = object.dy = object.vx = object.vy = 0; }
      moving ||= Math.abs(object.dx) + Math.abs(object.dy) + Math.abs(object.vx) + Math.abs(object.vy) > .3;
      const x = object.x * w + object.dx, y = object.y * h + object.dy;
      g.save(); g.translate(x, y); g.rotate(object.dx * .008);
      g.shadowColor = '#081113'; g.shadowBlur = 17; g.shadowOffsetY = 9;
      const material = g.createLinearGradient(-radius, -radius, radius, radius);
      material.addColorStop(0, object.selected ? '#e9b889' : '#d2dfd4');
      material.addColorStop(.46, object.selected ? '#bd785e' : object.color);
      material.addColorStop(1, object.selected ? '#704130' : '#345355');
      g.fillStyle = material;
      g.strokeStyle = material;
      g.beginPath();
      if (object.shape === 'block') {
        g.roundRect(-radius, -radius * .81, radius * 2, radius * 1.62, radius * .18);
        g.fill();
      } else {
        g.arc(0, 0, radius * (object.shape === 'ring' ? .73 : 1), 0, Math.PI * 2);
        if (object.shape === 'ring') { g.lineWidth = radius * .48; g.stroke(); }
        else g.fill();
      }
      g.restore();
    }
    return moving;
  });

  function nudge(object, direction) {
    for (const item of objects) item.selected = item === object;
    if (!ui.reduced()) {
      const force = Math.min(width, height) * .06 / object.mass;
      object.vx = clamp(object.vx + force * direction, -26, 26);
      object.vy = clamp(object.vy - force * .65, -20, 12);
    }
    ui.setStatus(object.name + (ui.reduced() ? ' selected' : ' nudged'));
    queue();
  }
  ui.listen(ui.stage, 'pointerdown', event => {
    const point = pointerPosition(event, ui.stage);
    const radius = Math.min(width * .085, height * .17);
    const hit = objects.find(object => Math.hypot(point.x * width - object.x * width - object.dx,
      point.y * height - object.y * height - object.dy) < radius * 1.2);
    if (hit) nudge(hit, point.x < hit.x ? 1 : -1);
  });
  for (const object of objects) ui.button('Nudge ' + object.name.toLowerCase(), () => nudge(object, 1));
  ui.setStatus('Three objects at rest');
}

export function scrollGenie(ui) {
  let position = 0, pinch = 0, target = 0;
  const texture = document.createElement('canvas');
  const t = texture.getContext('2d');
  texture.width = 480;
  texture.height = 270;
  const queue = surface(ui, (g, w, h, dt) => {
    g.fillStyle = '#17272c'; g.fillRect(0, 0, w, h);
    if (ui.reduced()) pinch = target = 0;
    else {
      target *= Math.exp(-dt / 108);
      pinch += (target - pinch) * (1 - Math.exp(-dt / 74));
    }
    const distance = h * .59;
    const cardW = Math.min(w * .65, h * 1.03), cardH = cardW * .5625;
    for (let i = 0; i < images.length; i++) {
      const y = (h - cardH) / 2 + (i - position * (images.length - 1)) * distance;
      if (y + cardH < 0 || y > h) continue;
      cover(t, images[i], 0, 0, 480, 270);
      const steps = 30, strip = cardH / steps;
      for (let row = 0; row < steps; row++) {
        const t = row / (steps - 1);
        const neck = Math.pow(pinch >= 0 ? t : 1 - t, 2.4);
        const span = cardW * (1 - Math.abs(pinch) * .59 * neck);
        const x = (w - span) / 2 + pinch * neck * cardW * .18;
        g.drawImage(texture, 0, row * 9, 480, 9, x, y + row * strip, span, strip + .7);
      }
    }
    return Math.abs(pinch) + Math.abs(target) > .002;
  });
  ui.scrub('Card position', (value, delta) => {
    position = value;
    if (!ui.reduced() && delta) target = clamp(target + delta * 18, -.95, .95);
    ui.setStatus(names[Math.round(position * (names.length - 1))] + ' card');
    queue();
  });
}

export function cursorBuild(ui) {
  let position = 0;
  const stages = ['Layout', 'Image placed', 'Heading added', 'Preview complete'];
  const pointers = [
    { color: '#aee1d1', x: .78, y: .30, start: .04, finish: .31 },
    { color: '#f0b584', x: .36, y: .40, start: .26, finish: .58 },
    { color: '#c0c9f4', x: .33, y: .66, start: .54, finish: .88 },
  ];
  const queue = surface(ui, (g, w, h) => {
    g.fillStyle = '#142529'; g.fillRect(0, 0, w, h);
    const x = w * .105, y = h * .13, panelW = w * .79, panelH = h * .74;
    g.fillStyle = '#203438'; g.strokeStyle = '#799b93';
    g.beginPath(); g.roundRect(x, y, panelW, panelH, 9); g.fill(); g.stroke();
    const imageX = x + panelW * .50, imageY = y + panelH * .14;
    const imageW = panelW * .43, imageH = panelH * .72;
    if (position >= .31) cover(g, images[2], imageX, imageY, imageW, imageH);
    else {
      g.setLineDash([5, 6]); g.strokeRect(imageX, imageY, imageW, imageH); g.setLineDash([]);
    }
    if (position >= .58) {
      g.fillStyle = '#e1efeb'; g.font = '700 ' + Math.min(w * .044, 47) + 'px system-ui';
      g.fillText('Window', x + panelW * .075, y + panelH * .41);
      g.fillText('light', x + panelW * .075, y + panelH * .58);
    }
    if (position >= .88) {
      g.fillStyle = '#b9e3d6'; g.fillRect(x + panelW * .075, y + panelH * .70, panelW * .26, panelH * .14);
      g.fillStyle = '#173035'; g.font = '600 ' + Math.max(10, Math.min(w * .016, 16)) + 'px system-ui';
      g.fillText('View study', x + panelW * .095, y + panelH * .79);
    }
    if (!ui.reduced()) for (const [i, cursor] of pointers.entries()) {
      if (position < cursor.start || position > cursor.finish) continue;
      const t = clamp((position - cursor.start) / (cursor.finish - cursor.start));
      const easing = t * t * (3 - 2 * t);
      const px = w * (.94 + (cursor.x - .94) * easing), py = h * (.78 - i * .16 + (cursor.y - .78 + i * .16) * easing);
      g.save(); g.translate(px, py); g.fillStyle = cursor.color; g.strokeStyle = '#102021';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(19, 12); g.lineTo(9, 13); g.lineTo(5, 22); g.closePath();
      g.fill(); g.stroke(); g.restore();
    }
    return false;
  });
  ui.scrub('Build progress', value => {
    position = value;
    ui.setStatus(stages[value >= .88 ? 3 : value >= .58 ? 2 : value >= .31 ? 1 : 0]);
    queue();
  });
}
