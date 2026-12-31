// Maquillaje: dónde va cada producto (geometría) y cómo se mezcla con la piel (color).
// Una cara tiene 478 puntos. Lado "r" = el que se ve a la izquierda de la foto en una cara de frente.
import { TEMPLATE } from './template.js';

const OUTER = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
const INNER = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
// up/low: párpados de afuera hacia adentro. crease/high: pliegue y zona bajo la ceja.
const SIDES = {
  r: { up: [33, 246, 161, 160, 159, 158, 157, 173, 133], low: [33, 7, 163, 144, 145, 153, 154, 155, 133],
    crease: [247, 30, 29, 27, 28, 56, 190], high: [113, 225, 224, 223, 222, 221, 189],
    browUp: [70, 63, 105, 66, 107], browLow: [46, 53, 52, 65, 55], cheek: [50, 205, 227] },
  l: { up: [263, 466, 388, 387, 386, 385, 384, 398, 362], low: [263, 249, 390, 373, 374, 380, 381, 382, 362],
    crease: [467, 260, 259, 257, 258, 286, 414], high: [342, 445, 444, 443, 442, 441, 413],
    browUp: [300, 293, 334, 296, 336], browLow: [276, 283, 282, 295, 285], cheek: [280, 425, 447] },
};
const eyeGroups = Object.values(SIDES).map(s => ({
  pts: [...new Set([...s.up, ...s.low, ...s.crease, ...s.high])], handles: [s.up[0], s.up[8], s.up[4], s.low[4]] }));

export const TOOLS = {
  labios: { name: 'Labios', styles: { mate: 'Mate', satinado: 'Satinado', brillo: 'Brillo' }, start: { intensity: 70, style: 'satinado' },
    groups: [{ pts: [...OUTER, ...INNER], handles: [61, 291, 0, 40, 270, 17, 91, 321, 13, 14] }],
    colors: [['Rojo clásico', '#b3122a'], ['Rojo coral', '#d8432f'], ['Frambuesa', '#b01a55'], ['Fucsia', '#cf2a7f'], ['Rosa', '#d9688a'], ['Durazno', '#d97b63'],
      ['Nude rosado', '#b9736c'], ['Nude café', '#a0634f'], ['Terracota', '#a3452f'], ['Malva', '#96526b'], ['Vino', '#6b1230'], ['Ciruela', '#55193f']] },
  base: { name: 'Base', styles: { ligera: 'Ligera', media: 'Media', alta: 'Alta' }, start: { intensity: 60, style: 'media' },
    groups: [{ pts: OVAL, handles: [10, 152, 234, 454, 172, 397, 103, 332] }],
    colors: [['Mi tono', 'auto'], ['Porcelana', '#f0d3c0'], ['Marfil', '#e8c4a8'], ['Beige', '#dcb08f'], ['Arena', '#cf9f7b'], ['Miel', '#bd8a63'],
      ['Canela', '#a5724d'], ['Caramelo', '#8d5d3d'], ['Cacao', '#6b4530'], ['Ébano', '#4a3024']] },
  sombra: { name: 'Sombra', styles: { mate: 'Mate', satinado: 'Satinado' }, start: { intensity: 60, style: 'mate' }, groups: eyeGroups,
    colors: [['Café', '#7a4a35'], ['Canela', '#a9674a'], ['Bronce', '#96593a'], ['Dorado', '#d39a68'], ['Champaña', '#dcbfa2'], ['Rosa viejo', '#b56f73'],
      ['Durazno', '#d98d6f'], ['Vino', '#6e2438'], ['Ciruela', '#5e3560'], ['Gris humo', '#4b474c'], ['Azul noche', '#2f416b'], ['Verde oliva', '#5d6238']] },
  delineador: { name: 'Delineador', styles: { fino: 'Fino', medio: 'Medio', alado: 'Alado' }, start: { intensity: 85, style: 'fino' }, groups: eyeGroups,
    colors: [['Negro', '#141012'], ['Café', '#3d241a'], ['Gris', '#4a484d'], ['Azul', '#1d2c5c'], ['Verde', '#1f4034'], ['Ciruela', '#43183c']] },
  pestanas: { name: 'Pestañas', styles: { natural: 'Natural', largas: 'Largas', volumen: 'Volumen' }, start: { intensity: 85, style: 'natural' }, groups: eyeGroups,
    colors: [['Negro', '#100d0e'], ['Café', '#352019'], ['Azul', '#1a264f'], ['Ciruela', '#3a1634']] },
  rubor: { name: 'Rubor', start: { intensity: 35 }, groups: Object.values(SIDES).map(s => ({ pts: s.cheek, handles: [s.cheek[0]] })),
    colors: [['Rosa', '#dd6b83'], ['Durazno', '#e58468'], ['Coral', '#dd5f55'], ['Malva', '#b65a78'], ['Terracota', '#b9583f'], ['Baya', '#a83858']] },
  contorno: { name: 'Contorno', styles: { mejillas: 'Mejillas', nariz: 'Nariz', completo: 'Completo' }, start: { intensity: 45, style: 'mejillas' },
    groups: [{ pts: [137, 177, 123, 147, 187], handles: [137, 187] }, { pts: [366, 401, 352, 376, 411], handles: [366, 411] }],
    colors: [['Neutro', '#8a6249'], ['Cálido', '#8f5b3a'], ['Frío', '#7d6256'], ['Profundo', '#6a4532']] },
  iluminador: { name: 'Iluminador', styles: { mejillas: 'Mejillas', completo: 'Completo' }, start: { intensity: 45, style: 'mejillas' },
    groups: [{ pts: [116, 117, 118], handles: [116, 118] }, { pts: [345, 346, 347], handles: [345, 347] }],
    colors: [['Perla', '#f4e9e2'], ['Champaña', '#f3d9c4'], ['Dorado', '#e8c48c'], ['Rosado', '#f2cdd0'], ['Durazno', '#f2c9a6']] },
  cejas: { name: 'Cejas', start: { intensity: 45 },
    groups: Object.values(SIDES).map(s => ({ pts: [...s.browUp, ...s.browLow], handles: [s.browUp[0], s.browUp[2], s.browUp[4], s.browLow[4], s.browLow[2]] })),
    colors: [['Negro suave', '#2a2322'], ['Café oscuro', '#402c23'], ['Café', '#5c3f2e'], ['Café claro', '#7d5a41'], ['Ceniza', '#5b524d'], ['Cobrizo', '#7a4327']] },
};
const ORDER = ['base', 'contorno', 'rubor', 'iluminador', 'cejas', 'sombra', 'delineador', 'pestanas', 'labios'];
const EYES = ['sombra', 'delineador', 'pestanas'];                   // usan los mismos puntos
const SKIN = ORDER.slice(0, 6);                                      // cada uno se mezcla con lo que ya hay debajo
const above = t => SKIN.includes(t) ? SKIN.slice(SKIN.indexOf(t) + 1) : [];
const affected = t => [...(EYES.includes(t) ? EYES : [t]), ...above(t)];

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const unit = (a, b) => { const d = dist(a, b) || 1; return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- Cara y ajustes ---------- */
export const newFace = pts => ({ pts: pts.map(p => ({ x: p.x, y: p.y })), look: {}, cache: {} });
export const templateFace = (cx, cy, size) =>
  newFace(Array.from({ length: TEMPLATE.length / 2 }, (_, i) => ({ x: cx + TEMPLATE[i * 2] / 1000 * size, y: cy + TEMPLATE[i * 2 + 1] / 1000 * size })));
export const groupsOf = tool => TOOLS[tool]?.groups ?? [{ pts: null, handles: [] }];   // 'cara' = todos los puntos

export function setPoints(face, pts, tool) {
  face.pts = pts;
  if (TOOLS[tool]) for (const t of affected(tool)) delete face.cache[t]; else { face.cache = {}; delete face.soft; }
}
// Mueve un punto; los vecinos lo siguen y los demás puntos de control se quedan quietos.
export function moveHandle(start, group, h, dx, dy) {
  const out = start.slice();
  for (const i of group.pts) {
    if (group.handles.includes(i) && i !== h) continue;
    let sum = 0, mine = 0;
    for (const k of group.handles) { const w = 1 / (dist(start[i], start[k]) ** 3 + 1e-6); sum += w; if (k === h) mine = w; }
    const t = i === h ? 1 : mine / sum, f = t * (2 - t);     // curva redondeada, no en pico
    out[i] = { x: start[i].x + dx * f, y: start[i].y + dy * f };
  }
  return out;
}
export function moveGroup(start, group, dx, dy) {
  const out = start.slice();
  for (const i of group.pts ?? start.keys()) out[i] = { x: start[i].x + dx, y: start[i].y + dy };
  return out;
}
export function transformGroup(start, group, scale, degrees) {
  const ids = [...(group.pts ?? start.keys())], b = bounds(ids.map(i => start[i])), out = start.slice();
  const r = degrees * Math.PI / 180, co = Math.cos(r) * scale, si = Math.sin(r) * scale;
  for (const i of ids) { const x = start[i].x - b.cx, y = start[i].y - b.cy; out[i] = { x: b.cx + x * co - y * si, y: b.cy + x * si + y * co }; }
  return out;
}
export function bounds(pts) {
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/* ---------- Formas ---------- */
function curve(ctx, pts, corner = () => false) {
  const n = pts.length;
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[j], p3 = pts[(i + 2) % n];
    const t1 = corner(i) ? 0 : 1 / 6, t2 = corner(j) ? 0 : 1 / 6;
    ctx.bezierCurveTo(p1.x + (p2.x - p0.x) * t1, p1.y + (p2.y - p0.y) * t1, p2.x - (p3.x - p1.x) * t2, p2.y - (p3.y - p1.y) * t2, p2.x, p2.y);
  }
  ctx.closePath();
}
const lipCorner = i => i % 10 === 0;
function eyeShape(P, s) {
  const pts = [...s.up, ...s.low.slice(1, 8).reverse()].map(i => P[i]);
  return ctx => curve(ctx, pts, i => i === 0 || i === 8);
}
function browShape(P, s) {
  const thin = (from, to) => from.map((i, k) => mix(P[i], P[to[k]], .1));
  const pts = [...thin(s.browUp, s.browLow), ...thin(s.browLow, s.browUp).reverse()];
  return ctx => curve(ctx, pts, i => i === 0 || i === 9);
}
function cheekEllipse(P, s) {
  const [a, b, c] = s.cheek.map(i => P[i]), d = unit(b, c), major = dist(b, c) * .55;
  return { c: mix(a, c, .18), d, major, minor: major * .58 };
}
// Trazos difuminados: [puntos, grosor respecto al ancho de la cara, fuerza, lado]
function strokes(P, tool, style) {
  const at = (a, b, t = .5) => mix(P[a], P[b], t), full = style === 'completo';
  if (tool === 'contorno') return [
    ...(style !== 'nariz' ? [[[P[137], at(123, 147, .6), P[187]], .075, 1, 'r'], [[P[366], at(352, 376, .6), P[411]], .075, 1, 'l']] : []),
    ...(style !== 'mejillas' ? [[[P[122], P[174], P[198]], .024, .45, 'r'], [[P[351], P[399], P[420]], .024, .45, 'l']] : []),
    ...(full ? [[[at(58, 172), at(172, 138, .2), at(136, 135, .2), at(150, 169, .2)], .05, .7, 'r'], [[at(288, 397), at(397, 367, .2), at(365, 364, .2), at(379, 394, .2)], .05, .7, 'l'],
      [[at(21, 71, .3), at(54, 68, .2), at(103, 104, .1)], .07, .65, 'r'], [[at(251, 301, .3), at(284, 298, .2), at(332, 333, .1)], .07, .65, 'l']] : [])];
  return [
    [[at(116, 143, .25), at(117, 111, .25), P[118]], .05, 1, 'r'], [[at(345, 372, .25), at(346, 340, .25), P[347]], .05, 1, 'l'],
    ...(full ? [[[P[6], P[197], P[195], P[5]], .022, .85], [[at(37, 164, .3), at(0, 164, .35), at(267, 164, .3)], .012, .7],
      [[at(225, 52), at(224, 53)], .022, .6, 'r'], [[at(445, 282), at(444, 283)], .022, .6, 'l']] : [])];
}
const line = (ctx, pts) => { ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length - 1; i++) { const m = mix(pts[i], pts[i + 1], i === pts.length - 2 ? 1 : .5); ctx.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y); } if (pts.length === 2) ctx.lineTo(pts[1].x, pts[1].y); };
// Líneas guía mientras se ajustan los puntos.
export function traceGuides(ctx, P, tool) {
  const all = !TOOLS[tool];
  if (all || tool === 'base') curve(ctx, OVAL.map(i => P[i]));
  if (all || tool === 'labios') { curve(ctx, OUTER.map(i => P[i]), lipCorner); curve(ctx, INNER.map(i => P[i]), lipCorner); }
  if (tool === 'contorno' || tool === 'iluminador') for (const [pts] of strokes(P, tool, 'mejillas')) line(ctx, pts);
  for (const s of Object.values(SIDES)) {
    if (all || EYES.includes(tool)) eyeShape(P, s)(ctx);
    if (all || tool === 'cejas') browShape(P, s)(ctx);
    if (tool === 'rubor') { const e = cheekEllipse(P, s), t = Math.atan2(e.d.y, e.d.x);
      ctx.moveTo(e.c.x + Math.cos(t) * e.major, e.c.y + Math.sin(t) * e.major); ctx.ellipse(e.c.x, e.c.y, e.major, e.minor, t, 0, Math.PI * 2); }
  }
}

/* ---------- Color ---------- */
function blur(a, w, h, r) {           // tres pasadas de caja ≈ gaussiano
  r = Math.round(r); if (r < 1) return a;
  const tmp = new Float32Array(a.length), k = 1 / (2 * r + 1);
  const pass = (src, dst, n, m, sn, sm) => {
    for (let j = 0; j < m; j++) {
      const o = j * sm; let s = 0;
      for (let i = -r; i <= r; i++) s += src[o + clamp(i, 0, n - 1) * sn];
      for (let i = 0; i < n; i++) {
        dst[o + i * sn] = s * k;
        s += src[o + Math.min(n - 1, i + r + 1) * sn] - src[o + Math.max(0, i - r) * sn];
      }
    }
  };
  for (let i = 0; i < 3; i++) { pass(a, tmp, w, h, 1, w); pass(tmp, a, h, w, w, 1); }
  return a;
}

const LIN = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const GAM = new Uint8ClampedArray(4097).map((_, i) => { const c = i / 4096; return Math.round(255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055)); });
const gam = v => GAM[(clamp(v, 0, 1) * 4096 + .5) | 0];

const LAB = new Float64Array(3);       // se reutiliza: hay que leerlo antes de la siguiente llamada
function toLab(r, g, b, p3) {
  if (p3) { const R = r, G = g; r = 1.2249 * R - .2249 * G; g = -.0420 * R + 1.0420 * G; b = -.0197 * R - .0786 * G + 1.0983 * b; }
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  LAB[0] = .2104542553 * l + .793617785 * m - .0040720468 * s;
  LAB[1] = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s;
  LAB[2] = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return LAB;
}

const hexLab = hex => [...toLab(...[1, 3, 5].map(i => LIN[parseInt(hex.slice(i, i + 2), 16)]))];


// De dónde se leen los píxeles: la foto completa, o un recorte reducido de la cara para la vista previa.
function gauss(m, w, h, sigma) {       // desenfoque exacto, también para valores pequeños
  if (sigma < .25) return m;
  const r = Math.ceil(sigma * 3), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)));
  const sum = k.reduce((a, b) => a + b), tmp = new Float32Array(m.length);
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let j = -r; j <= r; j++) v += k[j + r] * m[y * w + clamp(x + j, 0, w - 1)]; tmp[y * w + x] = v; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let j = -r; j <= r; j++) v += k[j + r] * tmp[clamp(y + j, 0, h - 1) * w + x]; m[y * w + x] = v; }
  return m;
}

// Mide cuán borrosa está la foto en los ojos (sigma, en píxeles de la foto original).
// Se desenfoca un poco más y se compara: un borde nítido cambia mucho; uno ya borroso, casi nada.
function photoBlur(photo, face) {
  if (face.soft != null) return face.soft;
  const found = [];
  for (const s of Object.values(SIDES)) {
    const pts = [...s.up, ...s.low].map(i => face.pts[i]), eye = dist(pts[0], pts[8]);
    const z = eye >= 6 && readZone(wholePhoto(photo.bitmap), pts, eye * .15, { p3: photo.p3 }); if (!z) continue;
    const { pw: w, ph: h, L } = z, extra = Math.max(1, eye * .012), R = gauss(L.slice(), w, h, extra), g = [];
    const grad = (a, i) => Math.hypot(a[i + 1] - a[i - 1], a[i + w] - a[i - w]);
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x; g.push([grad(L, i), i]); }
    g.sort((a, b) => b[0] - a[0]);
    const sig = g.slice(0, Math.max(20, g.length * .04 | 0)).map(([v, i]) => { const q = v / (grad(R, i) + 1e-6); return extra / Math.sqrt(Math.max(q * q - 1, .002)); }).sort((a, b) => a - b);
    if (sig.length) found.push(Math.min(sig[sig.length * .3 | 0], eye * .08));
  }
  return face.soft = found.length ? Math.min(...found) : 0;
}

const wholePhoto = img => ({ img, x: 0, y: 0, k: 1, width: img.width, height: img.height });
function faceCrop(photo, face) {
  const b = bounds(face.pts), o = face.crop;
  if (o && b.x0 - b.w * .1 >= o.ax && b.x1 + b.w * .1 <= o.bx && b.y0 - b.h * .1 >= o.ay && b.y1 + b.h * .1 <= o.by) return o;
  const { width, height } = photo.bitmap, m = Math.max(b.w, b.h) * .4;
  const x = Math.max(0, Math.floor(b.x0 - m)), y = Math.max(0, Math.floor(b.y0 - m));
  const w = Math.min(width, Math.ceil(b.x1 + m)) - x, h = Math.min(height, Math.ceil(b.y1 + m)) - y;
  if (w < 2 || h < 2) return wholePhoto(photo.bitmap);
  const k = Math.min(1, 1400 / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: photo.p3 ? 'display-p3' : 'srgb' });
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(photo.bitmap, x, y, w, h, 0, 0, c.width, c.height);
  // Límites útiles; en el borde de la foto no hay más que leer.
  return face.crop = { img: c, x, y, k, width, height, ax: x || -1e9, ay: y || -1e9, bx: x + w === width ? 1e9 : x + w, by: y + h === height ? 1e9 : y + h };
}
const copy = (ctx, s, x, y, w, h, dw, dh) => {
  ctx.imageSmoothingQuality = dw < w * s.k * .99 ? 'high' : 'low';
  ctx.drawImage(s.img, (x - s.x) * s.k, (y - s.y) * s.k, w * s.k, h * s.k, 0, 0, dw, dh);
};

// Lee una zona de la foto. maxW limita el tamaño (solo en la vista previa).
function readZone(src, pts, pad, { maxW = Infinity, p3 = false, under = [], soft: photoSoft = 0 }) {
  const b = bounds(pts), x = Math.max(0, Math.floor(b.x0 - pad)), y = Math.max(0, Math.floor(b.y0 - pad));
  const W = Math.min(src.width, Math.ceil(b.x1 + pad)) - x, H = Math.min(src.height, Math.ceil(b.y1 + pad)) - y;
  if (W < 2 || H < 2) return null;
  const s = Math.min(src.k, maxW / W), w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const space = p3 ? 'display-p3' : 'srgb', ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: space });
  copy(ctx, src, x, y, W, H, w, h);
  for (const l of under) { ctx.globalAlpha = l.alpha; ctx.drawImage(l.canvas, (l.x - x) * w / W, (l.y - y) * h / H, l.w * w / W, l.h * h / H); }
  ctx.globalAlpha = 1;
  const px = ctx.getImageData(0, 0, w, h).data, n = w * h;
  const L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    toLab(LIN[px[i * 4]], LIN[px[i * 4 + 1]], LIN[px[i * 4 + 2]], p3);
    L[i] = LAB[0]; A[i] = LAB[1]; B[i] = LAB[2];
  }
  const fill = (path, soft, stroke) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    ctx.setTransform(w / W, 0, 0, h / H, -x * w / W, -y * h / H);
    ctx.beginPath(); path(ctx); ctx.fillStyle = ctx.strokeStyle = '#000';
    if (stroke) { ctx.lineWidth = stroke; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); } else ctx.fill();
    const d = ctx.getImageData(0, 0, w, h).data, m = new Float32Array(n);
    for (let i = 0; i < n; i++) m[i] = d[i * 4 + 3] / 255;
    return blur(m, w, h, soft * s);
  };
  // fn(x, y) en píxeles de la foto → multiplica la máscara
  const each = (m, fn) => { for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) if (m[i] > 0) m[i] *= fn(k / s + x, j / s + y, i); return m; };
  // Da a lo dibujado la misma nitidez que tiene la foto.
  const match = m => gauss(m, w, h, photoSoft * s);
  return { match, x, y, w: W, h: H, pw: w, ph: h, s, L, A, B, p3, space, fill, each };
}

// Tono medio de lo que está cubierto por la máscara.
function reference(z, mask) {
  let top = 0; for (const v of mask) if (v > top) top = v;
  const hist = new Uint32Array(512); let n = 0, a = 0, b = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i] > top * .8 && mask[i] > .05) { hist[clamp(z.L[i] * 511 | 0, 0, 511)]++; n++; a += z.A[i]; b += z.B[i]; }
  if (!n) return null;
  let acc = 0, k = 0; while ((acc += hist[k]) < n / 2) k++;
  return { L: k / 511, a: a / n, b: b / n };
}
function finishZone(z, mask, soft) {
  const ref = reference(z, mask);
  return ref && { ...z, mask, ref, base: blur(z.L.slice(), z.pw, z.ph, soft * z.s) };
}
// No pinta sobre pelo, gafas u objetos que tapan la piel.
function skipObjects(p, strict) {
  if (p) p.each(p.mask, (x, y, i) => smooth(p.ref.L - .34, p.ref.L - .16, p.base[i] * .4 + p.L[i] * .6)
    * (1 - strict * smooth(.055, .11, Math.hypot(p.A[i] - p.ref.a, p.B[i] - p.ref.b))));
  return p;
}

// Giro de la cara. >0: el lado "r" queda más lejos de la cámara.
function turnOf(P) { const l = dist(P[1], P[234]), r = dist(P[1], P[454]); return (r - l) / (r + l); }
const visible = (P, k) => 1 - smooth(.5, .85, turnOf(P) * (k === 'r' ? 1 : -1));

const PREPARE = {
  labios(src, P, opt) {
    const outer = OUTER.map(i => P[i]), inner = INNER.map(i => P[i]), width = dist(outer[0], outer[10]);
    const z = width >= 4 && readZone(src, outer, width * .08 + 2, opt); if (!z) return [];
    const mask = z.fill(c => curve(c, outer, lipCorner), width * .009);
    let mouth = null;                  // cerca de la abertura puede haber dientes
    if (Math.max(...[2, 3, 4, 5, 6, 7, 8].map(i => dist(inner[i], inner[20 - i]))) > width * .03) {
      const hole = z.fill(c => curve(c, inner, lipCorner), width * .005);
      for (let i = 0; i < mask.length; i++) mask[i] *= 1 - hole[i];
      mouth = blur(hole, z.pw, z.ph, width * z.s * .02);
    }
    // En caras muy giradas, el extremo oculto se desvanece.
    const turn = turnOf(P), hidden = smooth(.35, .8, Math.abs(turn));
    if (hidden > 0) {
      const [a, b] = turn > 0 ? [outer[0], outer[10]] : [outer[10], outer[0]];
      z.each(mask, (x, y) => 1 - hidden * (1 - smooth(-.02, .22, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / width ** 2)));
    }
    const p = finishZone(z, mask, width * .035); if (!p) return [];
    const chroma = Math.hypot(p.ref.a, p.ref.b);
    if (mouth) z.each(mask, (x, y, i) => 1 - .95 * smooth(0, .15, mouth[i]) * smooth(.06, .16, p.L[i] - p.ref.L)
      * (1 - smooth(.3, .65, Math.hypot(p.A[i], p.B[i]) / (chroma + 1e-4))));
    return [p];
  },
  sombra: (src, P, opt) => sides(P, (s, seen) => {
    const eye = dist(P[s.up[0]], P[s.up[8]]); if (eye < 4) return null;
    const out = unit(P[s.up[8]], P[s.up[0]]);
    const top = s.crease.map((c, i) => mix(P[c], P[s.high[i]], 1));
    const wing = { x: mix(P[s.up[0]], top[0], .75).x + out.x * eye * .16, y: mix(P[s.up[0]], top[0], .75).y + out.y * eye * .16 };
    const lash = s.up.map((u, i) => mix(P[u], P[s.low[i]], .5));
    const shape = [...lash, ...top.slice().reverse(), wing];
    const z = readZone(src, shape, eye * .3, opt); if (!z) return null;
    const mask = z.fill(c => curve(c, shape), eye * .05), open = z.fill(eyeShape(P, s), eye * .008);
    for (let i = 0; i < mask.length; i++) mask[i] *= (1 - open[i]) * seen;
    // Más intensa junto a las pestañas y difuminada hacia la ceja.
    const mid = P[s.up[4]], up = unit(P[s.low[4]], top[3]), tall = dist(mid, top[3]) || 1;
    z.each(mask, (x, y) => 1 - .45 * smooth(.2, 1.1, ((x - mid.x) * up.x + (y - mid.y) * up.y) / tall));
    return skipObjects(finishZone(z, mask, eye * .04), .2);
  }),
  delineador: (src, P, opt, style) => sides(P, (s, seen) => {
    const up = s.up.map(i => P[i]), eye = dist(up[0], up[8]); if (eye < 4) return null;
    const [thick, wing] = { fino: [.035, .05], medio: [.06, .12], alado: [.065, .3] }[style];
    const rise = unit(P[s.low[4]], P[s.crease[3]]), low = unit(P[s.low[2]], up[0]);
    const line = up.map((p, i) => { const t = 1 - i / 8, w = eye * thick * (.2 + .8 * t); return { x: p.x + rise.x * w, y: p.y + rise.y * w }; });
    const dir = unit({ x: 0, y: 0 }, { x: low.x + rise.x * .45, y: low.y + rise.y * .45 });
    const tip = { x: up[0].x + dir.x * eye * wing, y: up[0].y + dir.y * eye * wing };
    const shape = [...up.slice().reverse(), tip, ...line];      // de adentro hacia afuera y de vuelta
    const z = readZone(src, shape, eye * .12 + 2, opt); if (!z) return null;
    const mask = z.fill(c => curve(c, shape, i => i === 0 || i >= 8 && i <= 10 || i === 18), eye * .004);
    z.match(mask);
    for (let i = 0; i < mask.length; i++) mask[i] *= seen;
    return finishZone(z, mask, eye * .03);
  }),
  pestanas: (src, P, opt, style) => sides(P, (s, seen) => {
    const up = s.up.map(i => P[i]), low = s.low.map(i => P[i]), eye = dist(up[0], up[8]); if (eye < 4) return null;
    const k = { natural: { n: 30, len: .17, w: .0075 }, largas: { n: 34, len: .29, w: .008 }, volumen: { n: 50, len: .25, w: .0105 } }[style];
    const rise = unit(low[4], P[s.crease[3]]), out = unit(up[8], up[0]);
    const closed = dist(up[4], low[4]) < eye * .09;      // ojo cerrado: las pestañas caen
    const at = (line, t) => { const f = clamp(t, 0, 1) * 8, i = Math.min(7, f | 0); return mix(line[i], line[i + 1], f - i); };
    const noise = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v) - .5; };
    // t: 0 = esquina de afuera, 1 = lagrimal
    const lash = (c, line, t, len, dir, width, i) => {
      const root = at(line, t), fan = (.62 - t) * 1.25 + noise(i) * .16, l = eye * len * (1 + noise(i + 99) * .3), hw = eye * width / 2;
      const mid = { x: root.x + (out.x * fan * .75 + rise.x * dir * .42) * l, y: root.y + (out.y * fan * .75 + rise.y * dir * .42) * l };
      const tip = { x: root.x + (out.x * fan * .95 + rise.x * dir) * l, y: root.y + (out.y * fan * .95 + rise.y * dir) * l };
      c.moveTo(root.x - out.x * hw, root.y - out.y * hw);
      c.quadraticCurveTo(mid.x - out.x * hw * .7, mid.y - out.y * hw * .7, tip.x, tip.y);
      c.quadraticCurveTo(mid.x + out.x * hw * .7, mid.y + out.y * hw * .7, root.x + out.x * hw, root.y + out.y * hw);
      c.closePath();
    };
    const z = readZone(src, [...up, ...low], eye * .36, opt); if (!z) return null;
    const mask = z.fill(c => {
      for (let i = 0; i < k.n; i++) {
        const t = .01 + (i + noise(i + 7) * .5) / k.n * .82;
        lash(c, up, t, k.len * (.38 + .62 * Math.sin(Math.PI * clamp(1.02 - t * .93, 0, 1) ** .62)), closed ? -1 : 1, k.w, i);
      }
    }, 0);
    if (!closed) {
      const lower = z.fill(c => { for (let i = 0; i < k.n * .55; i++) lash(c, low, .04 + i / (k.n * .55) * .6, k.len * .32, -1, k.w * .6, i + 300); }, 0);
      for (let i = 0; i < mask.length; i++) mask[i] = Math.max(mask[i], lower[i] * .55);
    }
    z.match(mask);
    // Al difuminarse, las pestañas finas pierden fuerza: se compensa para que el efecto se siga notando.
    const gain = 1 + Math.min(.8, .16 * (opt.soft ?? 0) / (eye * k.w));
    for (let i = 0; i < mask.length; i++) mask[i] = Math.min(1, mask[i] * gain) * seen;
    return finishZone(z, mask, eye * .03);
  }),
  rubor: (src, P, opt) => sides(P, (s, seen) => {
    const e = cheekEllipse(P, s); if (e.major < 3) return null;
    const box = [-1, 1].flatMap(i => [-1, 1].map(j => ({ x: e.c.x + i * e.major * 1.5, y: e.c.y + j * e.major * 1.5 })));
    const z = readZone(src, box, 0, opt); if (!z) return null;
    const mask = z.fill(c => curve(c, OVAL.map(i => P[i])), e.major * .12);
    z.each(mask, (x, y) => {
      const u = ((x - e.c.x) * e.d.x + (y - e.c.y) * e.d.y) / e.major, v = ((y - e.c.y) * e.d.x - (x - e.c.x) * e.d.y) / e.minor, r = u * u + v * v;
      return seen * Math.exp(-1.5 * r) * (1 - smooth(1.2, 2.2, r));
    });
    return skipObjects(finishZone(z, mask, e.major * .08), 1);
  }),
  cejas: (src, P, opt) => sides(P, (s, seen) => {
    const pts = [...s.browUp, ...s.browLow].map(i => P[i]), len = dist(pts[0], pts[4]); if (len < 4) return null;
    const z = readZone(src, pts, len * .15, opt); if (!z) return null;
    const mask = z.fill(browShape(P, s), len * .035);
    for (let i = 0; i < mask.length; i++) mask[i] *= seen;
    // El arranque de la ceja es más suave.
    const a = P[s.browUp[4]], d = unit(a, P[s.browUp[2]]);
    z.each(mask, (x, y) => .45 + .55 * smooth(-.05, .3, ((x - a.x) * d.x + (y - a.y) * d.y) / len));
    // Tiñe sobre todo los pelos; la piel entre ellos, apenas.
    const p = finishZone(z, mask, len * .05);
    if (p) z.each(mask, (x, y, i) => .4 + .6 * (1 - smooth(p.ref.L - .02, p.ref.L + .14, p.L[i])));
    return p;
  }),
};
const sides = (P, fn) => Object.entries(SIDES).map(([k, s]) => { const seen = visible(P, k); return seen > .02 && fn(s, seen); }).filter(Boolean);

// form/fine: cuánto relieve grande y textura se conservan. skin: cuánta piel sigue viéndose en la claridad.
const PAINT = {
  labios: { white: .62, skin: 0, keep: .35, form: .85, fine: 1 },
  sombra: { white: .75, chroma: .88, warm: .3, skin: .08, keep: .4, form: .9, fine: 1 },
  delineador: { white: .75, skin: 0, keep: .1, form: .15, fine: .35 },
  rubor: { white: .78, chroma: .72, skin: .72, keep: .6, form: 1, fine: 1 },
  pestanas: { white: .75, skin: 0, keep: .1, form: .1, fine: .2 },
  cejas: { white: .7, skin: .1, keep: .3, form: .35, fine: .8 },
};

// Escribe un color Lab en la imagen.
function put(d, o, l, a, b, alpha, p3) {
  const lc = (l + .3963377774 * a + .2158037573 * b) ** 3, mc = (l - .1055613458 * a - .0638541728 * b) ** 3, sc = (l - .0894841775 * a - 1.291485548 * b) ** 3;
  let r = 4.0767416621 * lc - 3.3077115913 * mc + .2309699292 * sc;
  let g = -1.2684380046 * lc + 2.6097574011 * mc - .3413193965 * sc;
  let u = -.0041960863 * lc - .7034186147 * mc + 1.707614701 * sc;
  if (p3) [r, g, u] = [.8225 * r + .1775 * g, .0332 * r + .9668 * g, .0171 * r + .0724 * g + .9105 * u];
  d[o] = gam(r); d[o + 1] = gam(g); d[o + 2] = gam(u); d[o + 3] = Math.round(alpha * 255);
}

/* ---------- Base ----------
   Se calcula una corrección suave (manchas, rojeces, tono) y se suma a la foto original:
   los poros y la textura fina no se tocan. */
// Los puntos llegan a media frente: se extiende hasta el nacimiento del pelo (el pelo se excluye por color).
function wideOval(P) {
  const up = { x: P[10].x - P[152].x, y: P[10].y - P[152].y }, lift = { 10: .13, 338: .125, 109: .125, 297: .115, 67: .115, 332: .095, 103: .095, 284: .06, 54: .06, 251: .025, 21: .025 };
  return OVAL.map(i => ({ x: P[i].x + up.x * (lift[i] ?? 0), y: P[i].y + up.y * (lift[i] ?? 0) }));
}
// Zona de piel de la cara: sin ojos, labios, pelo, gafas, manos ni fondo.
function skinZone(src, P, opt, res) {
  const oval = wideOval(P), size = bounds(oval).w; if (size < 12) return null;
  const z = readZone(src, oval, size * .06, { ...opt, maxW: Math.min(opt.maxW ?? Infinity, res) }); if (!z) return null;
  const n = z.L.length, mask = z.fill(c => curve(c, oval), size * .03);
  const inside = z.fill(c => curve(c, oval), size * .06);
  const holes = z.fill(c => {
    curve(c, OUTER.map(i => P[i]), lipCorner);
    for (const s of Object.values(SIDES)) eyeShape(P, s)(c);      // los pelos de la ceja se excluyen por su color
  }, size * .008);
  for (let i = 0; i < n; i++) mask[i] *= 1 - Math.min(1, holes[i] * 1.6);
  const ref = reference(z, mask); if (!ref) return null;
  const near = blur(z.L.slice(), z.pw, z.ph, size * .006 * z.s), skin = new Float32Array(n);
  for (let i = 0; i < n; i++) skin[i] = smooth(ref.L - .32, ref.L - .17, near[i]) * (1 - smooth(.065, .12, Math.hypot(z.A[i] - ref.a, z.B[i] - ref.b)));
  // Cerca del contorno, lo muy claro y sin color es fondo, no piel.
  const chroma = Math.hypot(ref.a, ref.b) + 1e-4;
  for (let i = 0; i < n; i++) skin[i] *= 1 - (1 - smooth(.7, .98, inside[i])) * smooth(.04, .11, near[i] - ref.L) * (1 - smooth(.45, .8, Math.hypot(z.A[i], z.B[i]) / chroma));
  blur(skin, z.pw, z.ph, size * .006 * z.s);
  for (let i = 0; i < n; i++) mask[i] *= skin[i];
  return { z, mask, ref, size, n };
}
const light = (p, src, opt) => ({ ...p, src, under: opt.under ?? [], L: null, A: null, B: null });

function prepareStrokes(tool, src, P, opt, style) {
  const k = skinZone(src, P, opt, 500); if (!k) return [];
  const { z, mask: skin, ref, size, n } = k, mask = new Float32Array(n);
  for (const [pts, thick, force, side] of strokes(P, tool, style)) {
    const seen = side ? visible(P, side) : 1; if (seen < .02) continue;
    const m = z.fill(c => line(c, pts), size * thick * .55, size * thick);
    let top = 0; for (const v of m) if (v > top) top = v;
    for (let i = 0; i < n; i++) mask[i] = Math.max(mask[i], m[i] / (top || 1) * force * seen);
  }
  for (let i = 0; i < n; i++) mask[i] *= skin[i];
  return [light({ ...z, mask, ref }, src, opt)];
}
function paintStrokes(tool, p, { color }, maxW) {
  const t = hexLab(color), { ref } = p, up = tool === 'iluminador';
  const l = up ? Math.min(.13, (1.02 - ref.L) * .55) : clamp(-.15 + (t[0] - .55) * .3, -.2, -.1);
  const fill = v => new Float32Array(p.mask.length).fill(v), k = .22;
  return applyDelta(p, fill(l), fill((t[1] - ref.a) * k), fill((t[2] - ref.b) * k), maxW);
}

function prepareBase(src, P, opt) {
  const k = skinZone(src, P, opt, 700); if (!k) return [];
  const { z, mask, ref, size, n } = k;
  const total = blur(mask.slice(), z.pw, z.ph, size * .035 * z.s), small = blur(mask.slice(), z.pw, z.ph, size * .005 * z.s);
  const soft = (v, r, w) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = v[i] * mask[i]; blur(o, z.pw, z.ph, size * r * z.s); for (let i = 0; i < n; i++) o[i] /= w[i] + 1e-4; return o; };
  const band = v => { const wide = soft(v, .035, total), fine = soft(v, .005, small); for (let i = 0; i < n; i++) fine[i] -= wide[i]; return { wide, mid: fine }; };
  return [light({ ...z, mask, ref, bl: band(z.L), ba: band(z.A), bb: band(z.B) }, src, opt)];
}
function paintBase(p, { color, style }, maxW = Infinity) {
  const cover = { ligera: .4, media: .65, alta: .88 }[style], n = p.mask.length, { ref } = p;
  const dl = new Float32Array(n), da = new Float32Array(n), db = new Float32Array(n);
  let tl = 0, ta = 0, tb = 0;
  if (color !== 'auto') {
    const t = hexLab(color), light = 1 + .6 * (clamp(ref.L / .78, .45, 1.05) - 1);
    tl = clamp((t[0] * light - ref.L) * .75, -.16, .12); ta = (t[1] * light - ref.a) * .4; tb = (t[2] * light - ref.b) * .4;
  }
  for (let i = 0; i < n; i++) {
    const m = p.bl.mid[i], blemish = Math.exp(-((m / .085) ** 2));     // los rasgos marcados se respetan
    dl[i] = (tl - m * cover * blemish);
    da[i] = (ta - p.ba.mid[i] * cover - (p.ba.wide[i] - ref.a) * cover * .4);
    db[i] = (tb - p.bb.mid[i] * cover - (p.bb.wide[i] - ref.b) * cover * .4);
  }
  return applyDelta(p, dl, da, db, maxW);
}
// Suma una corrección suave de color a la foto, donde indica la máscara.
function applyDelta(p, dl, da, db, maxW = Infinity) {
  const M = p.mask;
  // Se aplica por franjas para no agotar la memoria con fotos grandes.
  const k = Math.min(p.src.k, maxW / p.w), W = Math.round(p.w * k), H = Math.round(p.h * k), out = [], STEP = 512;
  for (let y0 = 0; y0 < H; y0 += STEP) {
    const h = Math.min(STEP, H - y0);
    let any = false;
    for (let i = Math.max(0, Math.floor(y0 * p.ph / H) - 1) * p.pw, e = Math.min(p.ph, Math.ceil((y0 + h) * p.ph / H) + 1) * p.pw; i < e && !any; i++) any = M[i] >= .004;
    if (!any) continue;
    const c = document.createElement('canvas'); c.width = W; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: p.space });
    copy(ctx, p.src, p.x, p.y + y0 / k, p.w, h / k, W, h);
    for (const l of p.under) { ctx.globalAlpha = l.alpha; ctx.drawImage(l.canvas, (l.x - p.x) * k, (l.y - p.y) * k - y0, l.w * k, l.h * k); }
    ctx.globalAlpha = 1;
    const img = ctx.getImageData(0, 0, W, h), d = img.data;
    for (let y = 0, o = 0; y < h; y++) {
      const v = clamp((y + y0 + .5) * p.ph / H - .5, 0, p.ph - 1), j = Math.min(p.ph - 2, v | 0), fy = v - j;
      for (let x = 0; x < W; x++, o += 4) {
        const u = clamp((x + .5) * p.pw / W - .5, 0, p.pw - 1), i = Math.min(p.pw - 2, u | 0), fx = u - i, q = j * p.pw + i, r = q + p.pw;
        const w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
        const m = M[q] * w0 + M[q + 1] * w1 + M[r] * w2 + M[r + 1] * w3;
        if (m < .004) { d[o + 3] = 0; continue; }
        toLab(LIN[d[o]], LIN[d[o + 1]], LIN[d[o + 2]], p.p3);
        put(d, o, clamp(LAB[0] + dl[q] * w0 + dl[q + 1] * w1 + dl[r] * w2 + dl[r + 1] * w3, 0, 1),
          LAB[1] + da[q] * w0 + da[q + 1] * w1 + da[r] * w2 + da[r + 1] * w3,
          LAB[2] + db[q] * w0 + db[q + 1] * w1 + db[r] * w2 + db[r + 1] * w3, m, p.p3);
      }
    }
    ctx.putImageData(img, 0, 0);
    out.push({ canvas: c, x: p.x, y: p.y + y0 / k, w: p.w, h: h / k });
  }
  return out;
}

// Devuelve un lienzo transparente con solo el producto, listo para poner sobre la foto.
function paint(tool, p, { color, style }) {
  const [tl, ta, tb] = hexLab(color), k = PAINT[tool], { L, A, B, base, mask, ref } = p;
  const out = new ImageData(p.pw, p.ph, { colorSpace: p.space }), d = out.data;
  const light = 1 + .6 * (clamp(ref.L / k.white, .45, 1.05) - 1);      // misma luz que la piel
  const target = tl * light * (1 - k.skin) + ref.L * k.skin, lips = tool === 'labios';
  const gloss = lips && style === 'brillo', matte = lips && style === 'mate';
  const shine = matte ? .3 : gloss ? 1.7 : tool === 'sombra' && style === 'satinado' ? 2 : k.fine;
  for (let i = 0; i < mask.length; i++) {
    const alpha = mask[i];
    if (alpha < .002) continue;
    const form = base[i] - ref.L, fine = L[i] - base[i];
    let l = target + form * (form > 0 && matte ? .5 : k.form) + fine * (fine > 0 ? shine : k.fine);
    if (gloss) l += .4 * Math.max(0, form);
    l = clamp(l, .02, 1);
    // Sombras y reflejos pierden color, como en el maquillaje de verdad.
    const sat = light * (k.chroma ?? 1) * smooth(0, .75, l / target) * (1 - .75 * smooth(.12, .4, l - target));
    const warm = k.warm ?? 0;
    const a = ta * sat + ref.a * warm + (A[i] - ref.a) * k.keep, b = tb * sat + ref.b * warm * .5 + (B[i] - ref.b) * k.keep;
    put(d, i * 4, l, a, b, alpha, p.p3);
  }
  const c = document.createElement('canvas'); c.width = p.pw; c.height = p.ph;
  c.getContext('2d', { colorSpace: p.space }).putImageData(out, 0, 0);
  return { canvas: c, x: p.x, y: p.y, w: p.w, h: p.h };
}

const used = face => ORDER.filter(t => face.look[t]?.intensity > 0);
const STROKES = ['contorno', 'iluminador'];
const zones = (t, src, face, opt) => t === 'base' ? prepareBase(src, face.pts, opt)
  : STROKES.includes(t) ? prepareStrokes(t, src, face.pts, opt, face.look[t].style) : PREPARE[t](src, face.pts, opt, face.look[t].style);
const layers = (t, z, look, maxW) => t === 'base' ? paintBase(z, look, maxW) : STROKES.includes(t) ? paintStrokes(t, z, look, maxW) : [paint(t, z, look)];
const styled = ['delineador', 'pestanas', ...STROKES];              // su forma depende del estilo
const withAlpha = (l, face, t) => l.map(o => ({ ...o, alpha: face.look[t].intensity / 100 * (face.level ?? 100) / 100 }));

// Capas para la pantalla: tamaño limitado y con memoria.
export function previewLayers(photo, face) {
  const under = [];
  return used(face).flatMap(t => {
    const look = face.look[t], key = styled.includes(t) ? look.style : '', c = face.cache[t] ??= {};
    if (!c.zones || c.key !== key) {
      c.zones = zones(t, faceCrop(photo, face), face, { soft: photoBlur(photo, face), maxW: 600, p3: photo.p3, under: SKIN.includes(t) ? [...under] : [] }); c.key = key; c.layers = null;
    }
    c.layers ??= c.zones.flatMap(z => layers(t, z, look, 800));
    const l = withAlpha(c.layers, face, t);
    if (SKIN.includes(t)) under.push(...l);
    return l;
  });
}
// Avisa que cambió un producto. La intensidad sola no obliga a recalcularlo: es transparencia.
export function repaint(face, tool, onlyIntensity) {
  if (!onlyIntensity && face.cache[tool]) face.cache[tool].layers = null;
  for (const t of above(tool)) delete face.cache[t];
}
export function applyLook(face, look) { face.look = structuredClone(look); face.level = 100; face.cache = {}; }
// Capas para guardar: a tamaño original.
export function fullLayers(photo, face) {
  const under = [];
  return used(face).flatMap(t => {
    const opt = { soft: photoBlur(photo, face), p3: photo.p3, under: SKIN.includes(t) ? [...under] : [] };
    const l = withAlpha(zones(t, wholePhoto(photo.bitmap), face, opt).flatMap(z => layers(t, z, face.look[t])), face, t);
    if (SKIN.includes(t)) under.push(...l);
    return l;
  });
}
