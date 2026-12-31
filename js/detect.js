// Detección de caras. Todo ocurre en el dispositivo.
import { FaceLandmarker, FilesetResolver } from '../vendor/mediapipe/vision_bundle.js';

const base = new URL('../vendor/mediapipe/', import.meta.url).href;
let ready;

export function loadDetector() {
  ready ??= FilesetResolver.forVisionTasks(base.replace(/\/$/, ''))
    .then(files => FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate: 'CPU' },
      runningMode: 'IMAGE', numFaces: 10,
      minFaceDetectionConfidence: 0.5, minFacePresenceConfidence: 0.5,
    }))
    .catch(e => { ready = undefined; throw e; });
  return ready;
}

const pause = () => new Promise(r => setTimeout(r));

// Detecta dentro de una ventana girada de la foto y devuelve los puntos en píxeles de la foto.
function detectView(lm, src, { cx, cy, w, h, angle = 0, max }) {
  const s = max / Math.max(w, h);
  const c = document.createElement('canvas');
  c.width = Math.round(w * s); c.height = Math.round(h * s);
  const ctx = c.getContext('2d');
  const m = new DOMMatrix().translate(c.width / 2, c.height / 2).rotate(-angle).scale(s).translate(-cx, -cy);
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.setTransform(m); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0);
  const inv = m.inverse();
  return lm.detect(c).faceLandmarks.map(f => f.map(p => {
    const x = p.x * c.width, y = p.y * c.height;
    return { x: inv.a * x + inv.c * y + inv.e, y: inv.b * x + inv.d * y + inv.f };
  }));
}

export function box(f) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of f) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, size: Math.max(x1 - x0, y1 - y0) };
}
const near = (a, b, k) => Math.hypot(a.cx - b.cx, a.cy - b.cy) < k * Math.max(a.size, b.size);

// Segunda pasada: recorta la cara, la endereza y vuelve a medir con más detalle.
function refine(lm, src, face) {
  const b = box(face), roll = Math.atan2(face[263].y - face[33].y, face[263].x - face[33].x) * 180 / Math.PI;
  const again = detectView(lm, src, { cx: b.cx, cy: b.cy, w: b.size * 1.9, h: b.size * 1.9, angle: roll, max: 768 });
  const best = again.map(f => ({ f, b: box(f) }))
    .filter(o => near(o.b, b, 0.3) && o.b.size / b.size > 0.6 && o.b.size / b.size < 1.6)
    .sort((p, q) => Math.hypot(p.b.cx - b.cx, p.b.cy - b.cy) - Math.hypot(q.b.cx - b.cx, q.b.cy - b.cy))[0];
  return best?.f;
}

const full = (W, H, angle) => {
  const r = angle * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
  return { cx: W / 2, cy: H / 2, w: W * c + H * s, h: W * s + H * c, angle, max: 1024 };
};
function tiles(W, H, n, angle) {
  const size = Math.max(W, H) / n, out = [];
  const nx = Math.max(1, Math.ceil(W / size * 2 - 1)), ny = Math.max(1, Math.ceil(H / size * 2 - 1));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out.push({
    cx: nx > 1 ? size / 2 + (W - size) * i / (nx - 1) : W / 2,
    cy: ny > 1 ? size / 2 + (H - size) * j / (ny - 1) : H / 2, w: size, h: size, angle, max: 640 });
  return out;
}

function* searches(W, H) {
  // La primera búsqueda siempre incluye acercamientos: en grupos, la foto completa no basta.
  yield ['Buscando caras…', [full(W, H, 0), ...tiles(W, H, 2, 0), ...tiles(W, H, 3, 0)]];
  for (const a of [90, -90, 180, 45, -45]) yield ['Probando con la foto girada…', [full(W, H, a)]];
  for (const n of [4, 7]) yield ['Buscando caras pequeñas…', tiles(W, H, n, 0)];
  for (const n of [2, 4]) for (const a of [90, -90]) yield ['Buscando caras pequeñas y giradas…', tiles(W, H, n, a)];
}

export async function findFaces(src, onStatus = () => {}, stop = () => false) {
  const lm = await loadDetector();
  for (const [text, views] of searches(src.width, src.height)) {
    onStatus(text);
    const found = [];
    for (const v of views) {
      await pause();
      if (stop()) return found.map(o => o.f);
      for (const raw of detectView(lm, src, v)) {
        if (found.some(o => near(o.b, box(raw), 0.4))) continue;
        const f = refine(lm, src, raw);   // si no se confirma al enderezarla, no era una cara fiable
        if (!f) continue;
        const b = box(f);
        if (!found.some(o => near(o.b, b, 0.4))) found.push({ f, b });
      }
    }
    if (found.length) return found.sort((a, b) => a.b.cx - b.b.cx).map(o => o.f);
  }
  return [];
}

// Busca con más insistencia la cara que está en el punto que tocó la persona.
export async function findFaceAt(src, x, y, stop = () => false) {
  const lm = await loadDetector(), big = Math.max(src.width, src.height);
  const level = v => lm.setOptions({ minFaceDetectionConfidence: v, minFacePresenceConfidence: v });
  await level(0.25);
  try {
    for (const angle of [0, 35, -35, 90, -90, 180]) for (const k of [.12, .2, .33, .55]) {
      await pause();
      if (stop()) return null;
      const size = big * k;
      for (const raw of detectView(lm, src, { cx: x, cy: y, w: size, h: size, angle, max: 640 })) {
        const f = refine(lm, src, raw), b = f && box(f);
        if (b && Math.hypot(b.cx - x, b.cy - y) < b.size * .6) return f;
      }
    }
  } finally { await level(0.5); }
  return null;
}
