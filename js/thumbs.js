// Miniaturas de cada estilo: se pintan con el mismo motor sobre un rostro dibujado, así muestran el resultado real.
import { TOOLS, bounds, palette, previewLayers, templateFace } from './makeup.js';

const done = new Map(), bases = {};      // rostro grande para ojos y labios; pequeño (más rápido) para lo demás
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const EYE = [[33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7], [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249]];
const BROW = [[70, 63, 105, 66, 107, 55, 65, 52, 53, 46], [300, 293, 334, 296, 336, 285, 295, 282, 283, 276]];
const LIP = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185], MOUTH = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308];

function drawFace(z) {
  const W = 760 * z, H = 860 * z, SIZE = 620;
  const face = templateFace(380, 440, SIZE), P = face.pts, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.scale(z, z);
  const path = (ids, close = true) => { g.beginPath(); const l = ids.map(i => P[i]), n = l.length;
    if (close) { g.moveTo((l[n - 1].x + l[0].x) / 2, (l[n - 1].y + l[0].y) / 2); l.forEach((p, i) => { const q = l[(i + 1) % n]; g.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2); }); g.closePath(); }
    else { g.moveTo(l[0].x, l[0].y); for (const p of l.slice(1)) g.lineTo(p.x, p.y); } };
  g.fillStyle = '#fbfaf9'; g.fillRect(0, 0, 760, 860);
  const b = bounds(P); g.fillStyle = '#efd3c1'; g.fillRect(b.cx - 95, b.y1 - 90, 190, 200);
  path(OVAL); g.fillStyle = '#f3dccd'; g.fill(); g.strokeStyle = '#cda893'; g.lineWidth = 5; g.stroke(); g.lineJoin = g.lineCap = 'round';
  for (const e of EYE) {
    g.beginPath(); e.forEach((i, k) => k ? g.lineTo(P[i].x, P[i].y) : g.moveTo(P[i].x, P[i].y)); g.closePath(); g.fillStyle = '#fff'; g.fill();
    g.save(); g.clip(); const x = (P[e[0]].x + P[e[8]].x) / 2, y = (P[e[4]].y + P[e[12]].y) / 2 - 2;
    g.beginPath(); g.arc(x, y, 21, 0, 7); g.fillStyle = '#9b8b85'; g.fill(); g.beginPath(); g.arc(x, y, 9, 0, 7); g.fillStyle = '#4b3f3c'; g.fill(); g.beginPath(); g.arc(x + 7, y - 7, 5, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore();
    g.beginPath(); e.forEach((i, k) => k ? g.lineTo(P[i].x, P[i].y) : g.moveTo(P[i].x, P[i].y)); g.closePath(); g.strokeStyle = '#a98a7b'; g.lineWidth = 3; g.stroke();
  }
  for (const e of BROW) { path(e); g.fillStyle = '#b79a8a'; g.fill(); }
  path([193, 122, 198, 129, 98, 2, 327, 358].slice(3), false); g.strokeStyle = '#cda893'; g.lineWidth = 5; g.stroke();
  path(LIP); const q = bounds(LIP.map(i => P[i])), f = g.createLinearGradient(0, q.y0, 0, q.y1);
  f.addColorStop(0, '#cf9189'); f.addColorStop(.5, '#c4837c'); f.addColorStop(.72, '#eab9b1'); f.addColorStop(1, '#c98a82'); g.fillStyle = f; g.fill();
  path(MOUTH, false); g.strokeStyle = '#a5665f'; g.lineWidth = 3; g.stroke();
  const small = { ...templateFace(380 * z, 440 * z, SIZE * z), soft: 0 };
  return { canvas: c, P: small.pts, z, face: small };
}

function crop(tool, { P, z }) {
  const eye = /^(sombra|delin|pest)/.test(tool);
  const b = bounds((eye ? [33, 133, 159, 145, 223, 230, 226, 244] : tool === 'labios' ? LIP : OVAL).map(i => P[i]));
  const m = (eye ? 34 : tool === 'labios' ? 26 : 14) * z, w = b.w + m * 2, h = Math.max(b.h + m * 2, w * .72);
  return { x: b.cx - w / 2, y: b.cy - h / 2, w, h };
}
export function thumb(tool, style) {
  const key = tool + style; if (done.has(key)) return done.get(key);
  const out = document.createElement('canvas'); out.className = 'thumb'; done.set(key, out);
  const z = /^(sombra|delin|pest|labios)/.test(tool) ? 1 : .45, base = bases[z] ??= drawFace(z);
  const r = crop(tool, base), k = 168 / r.w; out.width = 168; out.height = Math.round(r.h * k);
  const g = out.getContext('2d'), show = () => { g.setTransform(k, 0, 0, k, -r.x * k, -r.y * k); g.imageSmoothingQuality = 'high'; g.drawImage(base.canvas, 0, 0); };
  show();
  // De a una por vez, para no frenar la pantalla.
  queue.push(() => {
    const t = TOOLS[tool], colors = palette(tool, style), face = base.face;
    face.cache = {}; face.look = { [tool]: { ...t.start, style, intensity: 100, ...(colors && { color: colors[0], more: colors.slice(1) }) } };
    const layers = previewLayers({ bitmap: base.canvas, p3: false }, face), times = /^(contorno|ilum)/.test(tool) ? 2 : 1; show();
    for (let i = 0; i < times; i++) for (const l of layers) g.drawImage(l.canvas, l.x, l.y, l.w, l.h);
    // Número de cada tono, para saber a qué color corresponde.
    const put = [];
    if (colors) face.cache[tool].zones[0].weights.forEach((w, n) => {
      const z = face.cache[tool].zones[0]; let sum = 0, x = 0, y = 0;
      for (let i = 0; i < w.length; i++) { const v = (w[i] * z.mask[i]) ** 2; sum += v; x += v * (i % z.pw); y += v * (i / z.pw | 0); }
      if (!sum) return;
      let px = z.x + x / sum / z.s; const py = z.y + y / sum / z.s, s = 21 / k;
      // Que no se encimen: se aparta hacia el lado donde ya está.
      const hit = put.find(q => Math.hypot(q[0] - px, q[1] - py) < s), way = hit && px < hit[0] ? -1 : 1;
      for (let i = 0; i < 6 && put.some(q => Math.hypot(q[0] - px, q[1] - py) < s); i++) px += s * .3 * way;
      put.push([px, py]);
      g.font = `700 ${s}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4 / k; g.strokeStyle = '#fff'; g.strokeText(n + 1, px, py); g.fillStyle = '#241a1d'; g.fillText(n + 1, px, py);
    });
  });
  run(); return out;
}
const queue = []; let running = false;
function run() {
  if (running) return; running = true;
  const next = () => { const job = queue.shift(); if (!job) { running = false; return; } try { job(); } catch (e) { console.error(e); } setTimeout(next); };
  setTimeout(next);
}
