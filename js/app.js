import { findFaces, findFaceAt, loadDetector, box } from './detect.js';
import { openPhoto, exportPhoto } from './photo.js';
import { SHAPES, isShaped, previewShape } from './shape.js';
import { LOOKS, backup, removeLook, restore, savedLooks, saveLook } from './looks.js';
import { TOOLS, applyLook, bounds, fullLayers, groupsOf, moveGroup, moveHandle, newFace, previewLayers, repaint, setPoints, templateFace, traceGuides, transformGroup } from './makeup.js';

const $ = id => document.getElementById(id);
const view = $('view'), ctx = view.getContext('2d');
// modos: elegir (a quién), pintar, ajustar (puntos)
let photo = null, faces = [], active = -1, mode = 'elegir', tool = 'looks', editTool = null;
let shape = 'cara', draft = false, before = false, busy = false, job = 0, cam = { s: 1, x: 0, y: 0 }, history = [], grab = null, frame = 0, statusTimer;

const face = () => faces[active];
const painted = () => faces.some(f => isShaped(f) || Object.values(f.look).some(l => l?.intensity > 0));

function status(text, ms = 0) {
  clearTimeout(statusTimer);
  $('status').textContent = text; $('status').hidden = !text;
  if (ms) statusTimer = setTimeout(() => { $('status').hidden = true; }, ms);
}

/* ---------- Dibujo ---------- */
function redraw() { frame ||= requestAnimationFrame(() => { frame = 0; draw(); }); }

function scene(c, s, x, y) {
  c.setTransform(s, 0, 0, s, x, y);
  // De lejos se usa una copia reducida (rápida); de cerca, la foto original.
  const small = s <= photo.small.width / photo.bitmap.width * 1.05;
  c.imageSmoothingQuality = small ? 'high' : 'low';
  c.drawImage(small ? photo.small : photo.bitmap, 0, 0, photo.bitmap.width, photo.bitmap.height);
  if (!before) {
    const layers = faces.flatMap(f => previewLayers(photo, f));
    for (const l of layers) { c.globalAlpha = l.alpha; c.drawImage(l.canvas, l.x, l.y, l.w, l.h); }
    c.globalAlpha = 1;
    // Al ajustar puntos se ve el rostro real, para que calcen con la foto.
    if (mode !== 'ajustar') for (const f of faces) if (isShaped(f)) {
      const l = previewShape(photo, f, layers, draft && f === face());
      if (l) { c.drawImage(l.canvas, l.x, l.y, l.w, l.h); layers.push(l); }
    }
  }
}

function draw() {
  const d = devicePixelRatio || 1, w = view.clientWidth, h = view.clientHeight;
  if (view.width !== Math.round(w * d) || view.height !== Math.round(h * d)) { view.width = Math.round(w * d); view.height = Math.round(h * d); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, view.width, view.height);
  if (!photo) return;
  scene(ctx, cam.s * d, cam.x * d, cam.y * d);
  if (mode === 'elegir') placeMarkers();
  if (mode !== 'ajustar' || !face()) return;
  drawGuides(ctx, d, cam.s * d, cam.x * d, cam.y * d);
  if (grab?.handle != null) {           // lupa, porque el dedo tapa el punto
    const p = face().pts[grab.handle], r = 62, q = toScreen(p), z = cam.s * 2.2;
    const lx = q.x < w / 2 ? w - r - 12 : r + 12, ly = r + 12;
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.save();
    ctx.beginPath(); ctx.arc(lx, ly, r, 0, 7); ctx.fillStyle = '#e8e7e5'; ctx.fill(); ctx.clip();
    scene(ctx, z * d, (lx - p.x * z) * d, (ly - p.y * z) * d);
    drawGuides(ctx, d, z * d, (lx - p.x * z) * d, (ly - p.y * z) * d);
    ctx.restore(); ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.beginPath(); ctx.arc(lx, ly, r, 0, 7); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  }
}

function drawGuides(c, d, s, x, y) {
  const pts = face().pts;
  c.setTransform(s, 0, 0, s, x, y);
  c.beginPath(); traceGuides(c, pts, editTool);
  c.lineWidth = 3 * d / s; c.strokeStyle = 'rgb(36 26 29 / .5)'; c.stroke();
  c.lineWidth = 1.2 * d / s; c.strokeStyle = '#fff'; c.stroke();
  for (const g of groupsOf(editTool)) for (const i of g.handles) {
    c.beginPath(); c.arc(pts[i].x, pts[i].y, 6 * d / s, 0, 7);
    c.fillStyle = i === grab?.handle ? '#8a1c3c' : '#fff'; c.fill();
    c.lineWidth = 1.5 * d / s; c.strokeStyle = '#241a1d'; c.stroke();
  }
}

// Un botón sobre cada cara para elegir a quién maquillar.
function placeMarkers() {
  [...$('markers').children].forEach((b, i) => {
    const o = box(faces[i].pts), c = toScreen({ x: o.cx, y: o.cy }), size = Math.max(44, o.size * cam.s * 1.25);
    b.style.width = b.style.height = size + 'px'; b.style.left = c.x - size / 2 + 'px'; b.style.top = c.y - size / 2 + 'px';
  });
}

/* ---------- Vista ---------- */
const toImage = (x, y) => ({ x: (x - cam.x) / cam.s, y: (y - cam.y) / cam.s });
const toScreen = p => ({ x: p.x * cam.s + cam.x, y: p.y * cam.s + cam.y });
const fitScale = () => Math.min(view.clientWidth / photo.bitmap.width, view.clientHeight / photo.bitmap.height);

function fit() {
  if (!photo) return;
  cam.s = fitScale(); keepInside(); redraw();
}
function keepInside() {
  const w = view.clientWidth, h = view.clientHeight, iw = photo.bitmap.width * cam.s, ih = photo.bitmap.height * cam.s;
  // Al ajustar puntos se permite acercar cualquier zona al centro.
  const slackX = mode === 'ajustar' ? w / 2 : 0, slackY = mode === 'ajustar' ? h / 2 : 0;
  cam.x = iw <= w && mode !== 'ajustar' ? (w - iw) / 2 : Math.min(slackX, Math.max(w - iw - slackX, cam.x));
  cam.y = ih <= h && mode !== 'ajustar' ? (h - ih) / 2 : Math.min(slackY, Math.max(h - ih - slackY, cam.y));
}
function zoomAt(x, y, k) {
  const p = toImage(x, y), min = fitScale();
  cam.s = Math.min(Math.max(min * 30, 4), Math.max(min, cam.s * k));
  cam.x = x - p.x * cam.s; cam.y = y - p.y * cam.s; keepInside(); redraw();
}
// Acerca la vista a la cara elegida, o a la zona que se ajusta.
function focus() {
  if (!photo) return;
  if (!face()) return fit();
  const ids = TOOLS[editTool] && mode === 'ajustar' ? groupsOf(editTool).flatMap(g => g.pts) : null;
  const b = bounds(ids ? ids.map(i => face().pts[i]) : face().pts), k = ids ? .8 : .62;
  cam.s = Math.max(fitScale(), Math.min(view.clientWidth * k / b.w, view.clientHeight * k / b.h, Math.max(4, fitScale() * 30)));
  cam.x = view.clientWidth / 2 - b.cx * cam.s; cam.y = view.clientHeight / 2 - b.cy * cam.s; keepInside(); redraw();
}

/* ---------- Gestos ---------- */
const touches = new Map();
const pos = e => { const r = view.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

view.addEventListener('pointerdown', e => {
  if (!photo || busy) return;
  view.setPointerCapture(e.pointerId);
  const p = pos(e); touches.set(e.pointerId, p);
  if (touches.size > 1) { if (grab?.pts && grab.moved) { place(grab.pts); history.pop(); } grab = null; redraw(); return; }
  grab = { from: p, camera: { ...cam } };
  if (mode !== 'ajustar' || !face()) return;
  const pts = face().pts, q = toImage(p.x, p.y);
  let best = 30;
  for (const group of groupsOf(editTool)) for (const handle of group.handles) {
    const c = toScreen(pts[handle]), d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d < best) { best = d; grab = { from: p, pts, group, handle }; }
  }
  if (!grab.pts) for (const group of groupsOf(editTool)) {
    const b = bounds(group.pts ? group.pts.map(i => pts[i]) : pts);
    if (q.x > b.x0 && q.x < b.x1 && q.y > b.y0 && q.y < b.y1) grab = { from: p, pts, group };
  }
  redraw();
});
view.addEventListener('pointermove', e => {
  const old = touches.get(e.pointerId); if (!old) return;
  const p = pos(e);
  if (touches.size === 2) {
    const other = [...touches].find(([id]) => id !== e.pointerId)[1];
    const k = Math.hypot(p.x - other.x, p.y - other.y) / Math.max(1, Math.hypot(old.x - other.x, old.y - other.y));
    cam.x += (p.x - old.x) / 2; cam.y += (p.y - old.y) / 2;
    touches.set(e.pointerId, p); zoomAt((p.x + other.x) / 2, (p.y + other.y) / 2, k); return;
  }
  touches.set(e.pointerId, p);
  if (!grab) return;
  const dx = p.x - grab.from.x, dy = p.y - grab.from.y;
  if (grab.pts) {
    if (!grab.moved) { if (Math.hypot(dx, dy) < 2) return; grab.moved = true; history.push(grab.pts); }
    place(grab.handle == null ? moveGroup(grab.pts, grab.group, dx / cam.s, dy / cam.s)
      : moveHandle(grab.pts, grab.group, grab.handle, dx / cam.s, dy / cam.s));
  } else { if (Math.hypot(dx, dy) > 6) grab.panned = true; cam.x = grab.camera.x + dx; cam.y = grab.camera.y + dy; keepInside(); redraw(); }
});
for (const t of ['pointerup', 'pointercancel']) view.addEventListener(t, e => { 
  const tap = t === 'pointerup' && mode === 'elegir' && touches.size === 1 && grab && !grab.panned && toImage(grab.from.x, grab.from.y);
  touches.delete(e.pointerId); grab = null; sync(); redraw();
  if (tap && tap.x > 0 && tap.y > 0 && tap.x < photo.bitmap.width && tap.y < photo.bitmap.height) addFaceAt(tap);
});
view.addEventListener('wheel', e => { if (!photo) return; e.preventDefault(); const p = pos(e); zoomAt(p.x, p.y, Math.exp(-e.deltaY * .0015)); }, { passive: false });
new ResizeObserver(() => { if (!photo) return; if (mode === 'elegir') fit(); else focus(); }).observe(view);

function place(pts) { setPoints(face(), pts, editTool); redraw(); }

/* ---------- Elegir persona ---------- */
function setMode(m, t = null) {
  mode = m; editTool = t; history = [];
  if (m === 'elegir') {
    active = -1;
    $('markers').replaceChildren(...faces.map((f, i) => {
      const b = document.createElement('button');
      b.ariaLabel = `Maquillar a la persona ${i + 1}, de izquierda a derecha`;
      b.onclick = () => choose(i); return b;
    }));
    status(faces.length ? '¿A quién quieres maquillar? Toca su cara. Si alguien no tiene círculo, tócale la cara igual.' : 'No encontré caras. Toca la cara que quieres maquillar.');
  } else status(t === 'cara' ? 'Lleva la guía hasta la cara y ajusta su tamaño.' : '');
  sync();
  if (m === 'elegir') fit(); else focus();
}
function choose(i) { active = i; setMode('pintar'); }

// Muestra un botón para dejar de buscar y colocar la guía a mano.
async function searching(run) {
  let skip = false;
  busy = true; $('manual').hidden = false; $('manual').onclick = () => { skip = true; }; sync();
  try { return { found: await run(() => skip), skip }; }
  catch (e) { console.error(e); return { found: null, failed: true }; }
  finally { busy = false; $('manual').hidden = true; sync(); }
}

async function addFaceAt(p) {
  const id = job;
  status('Buscando la cara en ese punto…');
  const { found } = await searching(stop => findFaceAt(photo.bitmap, p.x, p.y, () => stop() || id !== job));
  if (id !== job) return;
  if (found) {
    const b = box(found), same = faces.findIndex(f => { const o = box(f.pts); return Math.hypot(o.cx - b.cx, o.cy - b.cy) < .4 * b.size; });
    if (same < 0) faces.push(newFace(found));
    return choose(same < 0 ? faces.length - 1 : same);
  }
  const sizes = faces.map(f => box(f.pts).size).sort((a, b) => a - b);
  faces.push(templateFace(p.x, p.y, sizes[sizes.length >> 1] ?? Math.min(photo.bitmap.width, photo.bitmap.height) * .3));
  active = faces.length - 1;
  setMode('ajustar', 'cara');
}

/* ---------- Controles ---------- */
for (const [id, t] of [['looks', { name: 'Looks' }], ...Object.entries(TOOLS), ['rostro', { name: 'Rostro' }]]) {
  const b = document.createElement('button');
  b.textContent = t.name; b.dataset.v = id; b.setAttribute('role', 'tab');
  b.onclick = () => { tool = id; buildTool(); sync(); b.scrollIntoView({ block: 'nearest', inline: 'center' }); };
  $('tools').append(b);
}
const custom = document.createElement('label');
custom.title = 'Otro color'; custom.textContent = '+';
const picker = document.createElement('input'); picker.type = 'color'; picker.ariaLabel = 'Otro color';
picker.oninput = () => change({ color: picker.value });
custom.append(picker);

function radio(text, v, fn) {
  const b = document.createElement('button');
  b.setAttribute('role', 'radio'); b.dataset.v = v; b.textContent = text; b.onclick = fn; return b;
}
// Tarjeta de un look: su sombra, rubor y labial.
function lookCard({ name, look }) {
  const b = radio('', name, () => putLook(name, look)), dot = document.createElement('span'), text = document.createElement('span');
  const [a, c, d] = [look.sombra?.color, look.rubor?.color, look.labios?.color].map(v => v ?? '#e6d3c8');
  dot.style.background = `conic-gradient(${a} 0 33%, ${c} 33% 66%, ${d} 66%)`; text.textContent = name; b.append(dot, text);
  return b;
}
function putLook(name, look) {
  const f = face();
  if (!f.lookName && Object.keys(f.look).length) f.previous = { look: structuredClone(f.look), level: f.level };
  applyLook(f, look); f.lookName = name; sync(); redraw();
}
function buildLooks() {
  const mine = savedLooks(), title = t => { const h = document.createElement('span'); h.className = 'title'; h.textContent = t; return h; };
  const none = lookCard({ name: 'Sin maquillaje', look: {} }); none.firstChild.className = 'none'; none.firstChild.style.background = '';
  $('looks').replaceChildren(none, ...(mine.length ? [title('Míos'), ...mine.map(lookCard), title('Listos')] : []), ...LOOKS.map(lookCard));
}
function buildTool() {
  $('looks').hidden = $('lookRow').hidden = tool !== 'looks';
  $('colors').hidden = $('styleRow').hidden = !TOOLS[tool];
  $('shapes').hidden = $('shapeRow').hidden = tool !== 'rostro';
  $('intensity').min = tool === 'rostro' ? -100 : 0;
  if (tool === 'rostro') return $('shapes').replaceChildren(...Object.entries(SHAPES).map(([id, s]) => radio(s.name, id, e => { shape = id; sync(); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' }); })));
  if (tool === 'looks') return buildLooks();
  const t = TOOLS[tool];
  const none = radio('', '', () => { face().lookName = null; delete face().look[tool]; delete face().cache[tool]; repaint(face(), tool); sync(); redraw(); });
  none.className = 'none'; none.ariaLabel = none.title = `Quitar ${t.name.toLowerCase()}`;
  $('colors').replaceChildren(none, ...t.colors.map(([name, hex]) => {
    const b = radio('', hex, () => change({ color: hex })); b.ariaLabel = b.title = name;
    if (hex === 'auto') { b.textContent = 'Mi tono'; b.className = 'auto'; } else b.style.background = hex;
    return b;
  }), custom);
  picker.value = t.colors.find(c => c[1] !== 'auto')[1]; $('colors').scrollLeft = 0;
  $('finish').replaceChildren(...Object.entries(t.styles ?? {}).map(([v, name]) => radio(name, v, () => change({ style: v }))));
}

function change(o) {
  const f = face(); if (!f) return;
  f.lookName = null;
  f.look[tool] = { ...TOOLS[tool].start, ...f.look[tool], ...o };
  repaint(f, tool); sync(); redraw();
}

function sync() {
  const f = face(), looks = tool === 'looks', look = !TOOLS[tool] ? null : f?.look[tool], paintMode = mode === 'pintar' && !!f;
  $('panel').hidden = !f || mode === 'elegir';
  $('paint').hidden = !paintMode; $('edit').hidden = mode !== 'ajustar';
  $('markers').hidden = mode !== 'elegir' || busy || !photo;
  $('compare').hidden = !paintMode || !painted();
  $('save').disabled = !painted() || mode === 'ajustar' || busy;
  $('who').hidden = !paintMode && editTool !== 'cara';
  $('who').textContent = editTool === 'cara' ? 'Cancelar' : 'Cambiar persona'; $('undo').disabled = !history.length;
  $('hint').textContent = editTool === 'cara' ? 'Arrastra la guía completa. Después podrás ajustar cada zona por separado.'
    : editTool === 'rubor' ? 'Arrastra cada punto para mover el rubor.' : 'Arrastra los puntos hasta el borde. Arrastra desde el centro para mover la zona completa.';
  for (const b of $('tools').children) { b.ariaSelected = b.dataset.v === tool; b.classList.toggle('on', b.dataset.v === 'rostro' ? !!f && isShaped(f) : !!f?.look[b.dataset.v]); }
  $('intensityLabel').textContent = tool === 'rostro' ? SHAPES[shape].name : 'Intensidad';
  if (tool === 'rostro') {
    const v = f?.shape?.[shape] ?? 0;
    for (const b of $('shapes').children) { b.ariaChecked = b.dataset.v === shape; b.classList.toggle('on', !!f?.shape?.[b.dataset.v]); }
    $('intensity').disabled = false; $('intensity').value = v; $('intensityOut').value = v > 0 ? `+${v}` : v;
    $('less').textContent = SHAPES[shape].less; $('more').textContent = SHAPES[shape].more; $('shapeReset').disabled = !f || !isShaped(f);
    return;
  }
  if (looks) {
    const any = !!f && Object.keys(f.look).length > 0;
    for (const b of $('looks').querySelectorAll('button')) b.ariaChecked = b.dataset.v === (any ? f.lookName : 'Sin maquillaje');
    $('intensity').disabled = !any; $('intensity').value = f?.level ?? 100; $('intensityOut').value = any ? f.level ?? 100 : '–';
    $('keep').disabled = !any; $('back').hidden = !f?.previous;
    return;
  }
  for (const b of $('colors').querySelectorAll('button')) b.ariaChecked = b.dataset.v === (look?.color ?? '');
  custom.ariaChecked = !!look && !TOOLS[tool].colors.some(c => c[1] === look.color);
  for (const b of $('finish').children) { b.ariaChecked = b.dataset.v === look?.style; b.disabled = !look; }
  const v = look?.intensity ?? TOOLS[tool].start.intensity;
  $('intensity').disabled = !look; $('intensity').value = v; $('intensityOut').value = look ? v : '–';
}

// Mientras se desliza solo cambia la transparencia; al soltar se actualiza lo que va sobre la base.
$('intensity').oninput = e => {
  const v = +e.target.value;
  // El centro "atrae" un poco, para volver fácil a sin cambio.
  if (tool === 'rostro') { face().shape = { ...face().shape, [shape]: Math.abs(v) < 5 ? 0 : v }; draft = true; }
  else if (tool === 'looks') face().level = v; else { face().look[tool].intensity = +e.target.value; face().lookName = null; }
  sync(); redraw();
};
$('intensity').onchange = () => {
  draft = false;
  if (tool === 'rostro') return redraw();
  repaint(face(), tool === 'looks' ? 'base' : tool, true); redraw();
};

$('shapeReset').onclick = () => { face().shape = {}; sync(); redraw(); };

/* ---------- Mis looks ---------- */
$('back').onclick = () => { const f = face(), p = f.previous; applyLook(f, p.look); f.level = p.level; f.lookName = f.previous = null; sync(); redraw(); };
$('keep').onclick = () => { $('lookName').value = savedLooks().some(o => o.name === face().lookName) ? face().lookName : ''; $('keepError').textContent = ''; $('keepDialog').showModal(); };
$('keepDialog').querySelector('form').onsubmit = e => {
  e.preventDefault();
  const f = face(), level = (f.level ?? 100) / 100;
  const look = Object.fromEntries(Object.entries(f.look).map(([k, v]) => [k, { ...v, intensity: v.intensity * level }]));
  try { f.lookName = saveLook($('lookName').value, look).name; f.previous = null; }
  catch (err) { $('keepError').textContent = err.name === 'QuotaExceededError' ? 'No hay espacio para guardar.' : err.message; return; }
  $('keepDialog').close(); buildTool(); sync(); $('looks').scrollLeft = 0; status(`Look guardado: ${f.lookName}`, 3000);
};
$('keepCancel').onclick = () => $('keepDialog').close();
function listMine() {
  const mine = savedLooks();
  $('mineList').replaceChildren(...mine.map(o => {
    const li = document.createElement('li'), name = document.createElement('span'), b = document.createElement('button');
    name.textContent = o.name; b.textContent = 'Eliminar'; b.className = 'text'; b.ariaLabel = `Eliminar ${o.name}`;
    b.onclick = () => { if (b.dataset.sure) { removeLook(o.name); listMine(); buildTool(); sync(); } else { b.dataset.sure = 1; b.textContent = '¿Seguro?'; } };
    li.append(name, b); return li;
  }));
  $('mineEmpty').hidden = mine.length > 0; $('backup').disabled = !mine.length;
}
$('mine').onclick = () => { $('mineError').textContent = ''; listMine(); $('mineDialog').showModal(); };
$('mineClose').onclick = () => $('mineDialog').close();
$('backup').onclick = () => { $('mineDialog').close(); deliver(backup(), 'mis-looks.json', 'Copia guardada en Descargas'); };
$('restore').onclick = () => $('lookFile').click();
$('lookFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const n = restore(await f.text()); listMine(); buildTool(); sync(); $('mineError').textContent = n === 1 ? 'Se agregó 1 look.' : `Se agregaron ${n} looks.`; }
  catch (err) { $('mineError').textContent = err.message; }
};
$('who').onclick = () => {
  if (editTool === 'cara') faces.splice(active, 1);      // cancelar una cara colocada a mano
  setMode('elegir');
};
$('adjust').onclick = () => setMode('ajustar', tool);
$('done').onclick = () => setMode('pintar');
$('undo').onclick = () => { if (history.length) place(history.pop()); sync(); };
$('edit').querySelector('.tools').onclick = e => {
  if (!e.target.dataset.t) return;
  const [k, a] = e.target.dataset.t.split(',').map(Number), pts = face().pts;
  history.push(pts);
  // En zonas dobles, cada lado gira en espejo.
  place(groupsOf(editTool).reduce((p, g, i) => transformGroup(p, g, k, i ? -a : a), pts)); sync();
};

const showBefore = v => { before = v; redraw(); };
const cmp = $('compare');
cmp.onpointerdown = e => { cmp.setPointerCapture(e.pointerId); showBefore(true); };
cmp.onpointerup = cmp.onpointercancel = cmp.onblur = () => showBefore(false);
cmp.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') showBefore(true); };
cmp.onkeyup = () => showBefore(false);
cmp.oncontextmenu = e => e.preventDefault();

/* ---------- Abrir y guardar ---------- */
$('open').onclick = $('open2').onclick = () => $('file').click();
$('camera').onclick = () => $('shot').click();
$('file').onchange = $('shot').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) load(f); };

function shrink(img, max) {
  const k = Math.min(1, max / Math.max(img.width, img.height)); if (k === 1) return img;
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const x = c.getContext('2d', { colorSpace: photo?.p3 ? 'display-p3' : 'srgb' });
  x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c;
}

async function load(file) {
  const id = ++job;
  status('Abriendo la foto…');
  try {
    const next = await openPhoto(file);
    if (id !== job) return next.bitmap.close();
    photo?.bitmap.close(); photo = next; photo.small = shrink(next.bitmap, 2048); faces = []; active = -1; mode = 'elegir'; editTool = null; history = [];
    $('markers').replaceChildren(); $('empty').hidden = true; sync(); fit();
    const { found, failed } = await searching(stop => findFaces(photo.bitmap, t => id === job && status(t), () => stop() || id !== job));
    if (id !== job) return;
    faces = (found ?? []).map(newFace);
    if (faces.length === 1) choose(0); else setMode('elegir');
    if (failed) status('No se pudo cargar el detector. Toca la cara que quieres maquillar para colocar la guía a mano.');
  } catch (e) { if (id === job) status(e.message, 8000); }
}

$('save').onclick = () => {
  $('size').textContent = `Tamaño original: ${photo.bitmap.width} × ${photo.bitmap.height} píxeles.`;
  $('saveDialog').showModal();
};
$('saveDialog').onclick = async e => {
  const type = e.target.dataset?.type; if (type === undefined) return;
  $('saveDialog').close(); if (!type) return;
  status('Guardando a tamaño original…'); $('save').disabled = true;
  await new Promise(r => setTimeout(r, 30));
  try {
    const layers = faces.flatMap(f => fullLayers(photo, f));
    const blob = await exportPhoto(photo, layers, type, faces);
    const name = `${photo.name}-maquillaje.${type === 'image/png' ? 'png' : 'jpg'}`;
    await deliver(blob, name, 'Foto guardada en Descargas');
  } catch (err) { status(err.message, 8000); }
  sync();
};
// En iPhone se usa el menú de compartir (permite "Guardar imagen"); en lo demás, una descarga.
async function deliver(blob, name, text) {
  const file = new File([blob], name, { type: blob.type });
  const iphone = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (iphone && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return status(''); }
    catch (err) { if (err.name === 'AbortError') return status(''); }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  status(`${text}: ${name}`, 5000);
}

buildTool(); sync();
loadDetector().catch(() => {});     // adelantar la carga; si falla se reintenta al abrir una foto
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
