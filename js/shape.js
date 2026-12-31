// Retoque sutil del rostro: desplaza suavemente los píxeles alrededor de cada zona.
// Se aplica al final, sobre la foto ya maquillada, así el maquillaje acompaña el cambio.
export const SHAPES = {
  cara: { name: 'Cara', less: 'Más ancha', more: 'Más fina' },
  menton: { name: 'Mentón', less: 'Más corto', more: 'Más largo' },
  frente: { name: 'Frente', less: 'Más baja', more: 'Más alta' },
  ojos: { name: 'Ojos', less: 'Más pequeños', more: 'Más grandes' },
  nariz: { name: 'Nariz', less: 'Más ancha', more: 'Más fina' },
  labios: { name: 'Labios', less: 'Más finos', more: 'Más volumen' },
  sonrisa: { name: 'Sonrisa', less: 'Menos', more: 'Más' },
  cejas: { name: 'Cejas', less: 'Más bajas', more: 'Más altas' },
};
export const isShaped = f => Object.values(f.shape ?? {}).some(v => v);

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Devuelve fn(x, y) → de dónde se toma el píxel (desplazamiento), en píxeles de la foto.
function field(P, shape) {
  const k = id => clamp(shape[id] ?? 0, -100, 100) / 100;
  const top = P[10], chin = P[152], H = Math.hypot(chin.x - top.x, chin.y - top.y) || 1;
  // Ejes de la cara: v baja de la frente al mentón, u va hacia la derecha de la foto.
  const v = { x: (chin.x - top.x) / H, y: (chin.y - top.y) / H }, u = { x: v.y, y: -v.x };
  const o = { x: (top.x + chin.x) / 2, y: (top.y + chin.y) / 2 };
  const loc = p => ({ x: (p.x - o.x) * u.x + (p.y - o.y) * u.y, y: (p.x - o.x) * v.x + (p.y - o.y) * v.y });
  const at = i => loc(P[i]), len = (a, b) => { const p = at(a), q = at(b); return Math.hypot(p.x - q.x, p.y - q.y); };
  const mid = (...ids) => { const l = ids.map(at); return { x: l.reduce((s, p) => s + p.x, 0) / l.length, y: l.reduce((s, p) => s + p.y, 0) / l.length }; };
  const F = Math.max(len(234, 454), H * .3), ops = [];
  // Peso 1 en el centro, 0 en el borde de una elipse.
  const bump = (c, rx, ry) => (x, y) => { const r = ((x - c.x) / rx) ** 2 + ((y - c.y) / ry) ** 2; return r < 1 ? (1 - r) ** 2 : 0; };
  const scale = (c, rx, ry, sx, sy) => { const w = bump(c, rx, ry); ops.push((x, y, d) => { const g = w(x, y); d[0] -= (x - c.x) * sx * g; d[1] -= (y - c.y) * sy * g; }); };
  const push = (c, rx, ry, tx, ty) => { const w = bump(c, rx, ry); ops.push((x, y, d) => { const g = w(x, y); d[0] -= tx * g; d[1] -= ty * g; }); };

  if (k('cara')) {
    const a = k('cara') * .1, right = Math.max(Math.abs(at(454).x), F * .2), left = Math.max(Math.abs(at(234).x), F * .2), eyes = mid(33, 263).y, low = at(152).y;
    ops.push((x, y, d) => {
      const h = x > 0 ? right : left, t = Math.abs(x) / h;       // t = 1 en el borde de la cara
      const g = smooth(.25, 1, t) * (1 - smooth(1, 2, t)) * smooth(eyes - H * .3, eyes + H * .3, y) * (1 - smooth(low - H * .05, low + H * .4, y));
      d[0] += Math.sign(x) * h * a * g;
    });
  }
  if (k('menton')) {
    const a = k('menton') * H * .045, from = at(17).y, to = Math.max(at(152).y, from + H * .08);
    ops.push((x, y, d) => { d[1] -= a * smooth(from, to, y) * (1 - smooth(to, to + H * .4, y)) * (1 - smooth(F * .2, F * .75, Math.abs(x))); });
  }
  if (k('frente')) {
    const a = k('frente') * H * .05, from = mid(105, 334).y, to = at(10).y - H * .08;
    ops.push((x, y, d) => { d[1] += a * smooth(0, 1, (from - y) / (from - to)) * (1 - smooth(0, H * .45, to - y)) * (1 - smooth(F * .3, F * .9, Math.abs(x))); });
  }
  if (k('ojos')) for (const [out, inn, up, low] of [[33, 133, 159, 145], [263, 362, 386, 374]]) {
    const E = Math.max(len(out, inn), F * .1); scale(mid(out, inn, up, low), E * .95, E * .95, k('ojos') * .16, k('ojos') * .16);
  }
  if (k('nariz')) {
    const w = Math.max(len(129, 358) / 2, F * .05); scale(mid(195, 4), w * 2.3, Math.max(len(168, 2) * .85, w), -k('nariz') * .28, 0);
  }
  const M = Math.max(len(61, 291), F * .1);
  if (k('labios')) scale(mid(61, 291, 0, 17), M * .85, Math.max(len(0, 17) * 1.15, M * .5), k('labios') * .05, k('labios') * .22);
  if (k('sonrisa')) for (const [i, side] of [[61, -1], [291, 1]]) push(at(i), M * .5, M * .5, side * k('sonrisa') * M * .03, -k('sonrisa') * M * .085);
  if (k('cejas')) for (const [a, b, c, low, lid] of [[70, 105, 107, 52, 159], [300, 334, 336, 282, 386]]) {
    const w = Math.max(len(a, c), F * .12), c0 = mid(a, b, c), from = at(low).y, gap = Math.max(at(lid).y - from, w * .08), g = bump(c0, w * .9, w * .6);
    const move = k('cejas') * Math.min(w * .13, gap * .4);       // el efecto termina antes del párpado: el ojo no se mueve
    ops.push((x, y, d) => { d[1] += move * g(x, y) * (1 - smooth(from, from + gap, y)); });
  }
  const d = [0, 0], out = [0, 0];
  return (px, py) => {
    const x = (px - o.x) * u.x + (py - o.y) * u.y, y = (px - o.x) * v.x + (py - o.y) * v.y;
    d[0] = d[1] = 0; for (const f of ops) f(x, y, d);
    out[0] = d[0] * u.x + d[1] * v.x; out[1] = d[0] * u.y + d[1] * v.y; return out;
  };
}

// Zona de la foto que puede moverse.
function region(P, width, height) {
  const a = P[10], b = P[152], c = P[234], e = P[454];
  const r = 1.12 * Math.max(Math.hypot(a.x - b.x, a.y - b.y), Math.hypot(c.x - e.x, c.y - e.y)), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
  const x0 = Math.max(0, Math.floor(x - r)), y0 = Math.max(0, Math.floor(y - r));
  return { x: x0, y: y0, w: Math.min(width, Math.ceil(x + r)) - x0, h: Math.min(height, Math.ceil(y + r)) - y0 };
}

// El desplazamiento es suave: se calcula en una malla y se interpola.
function mesh(P, shape, R, k, N = 240) {
  const f = field(P, shape), dx = new Float32Array((N + 1) ** 2), dy = new Float32Array(dx.length); let max = 0;
  for (let j = 0, i = 0; j <= N; j++) for (let q = 0; q <= N; q++, i++) {
    // Nunca leer fuera de la foto: el movimiento se apaga en el borde.
    const [a, b] = f(R.x + R.w * q / N, R.y + R.h * j / N), edge = Math.min(q, N - q, j, N - j) / 6, g = edge < 1 ? edge : 1;
    dx[i] = a * k * g; dy[i] = b * k * g; max = Math.max(max, Math.abs(dy[i]));
  }
  return { dx, dy, max, N };
}

const cubic = t => [((-.5 * t + 1) * t - .5) * t, (1.5 * t - 2.5) * t * t + 1, ((-1.5 * t + 2) * t + .5) * t, (.5 * t - .5) * t * t];

// Deforma src (lienzo de la zona) y entrega franjas ya listas a emit(ImageData, y).
function warp(src, m, space, sharp, emit) {
  const N = m.N, W = src.width, H = src.height, ctx = src.getContext('2d', { willReadFrequently: true, colorSpace: space }), STEP = 256, pad = Math.ceil(m.max) + 3;
  for (let y0 = 0; y0 < H; y0 += STEP) {
    const h = Math.min(STEP, H - y0), top = Math.max(0, y0 - pad), bot = Math.min(H, y0 + h + pad), s = ctx.getImageData(0, top, W, bot - top).data;
    const img = new ImageData(W, h, { colorSpace: space }), d = img.data, last = bot - top - 1; let any = false;
    for (let y = 0; y < h; y++) {
      const gy = (y + y0 + .5) * N / H, j = Math.min(N - 1, gy | 0), fy = gy - j;
      for (let x = 0; x < W; x++) {
        const gx = (x + .5) * N / W, q = Math.min(N - 1, gx | 0), fx = gx - q, i = j * (N + 1) + q, n = i + N + 1;
        const a = (m.dx[i] * (1 - fx) + m.dx[i + 1] * fx) * (1 - fy) + (m.dx[n] * (1 - fx) + m.dx[n + 1] * fx) * fy;
        const b = (m.dy[i] * (1 - fx) + m.dy[i + 1] * fx) * (1 - fy) + (m.dy[n] * (1 - fx) + m.dy[n + 1] * fx) * fy;
        if (Math.abs(a) < .02 && Math.abs(b) < .02) continue;          // sin cambio: queda la foto tal cual
        any = true;
        const sx = clamp(x + a, 0, W - 1), sy = clamp(y + y0 - top + b, 0, last), ix = sx | 0, iy = sy | 0, tx = sx - ix, ty = sy - iy, o = (y * W + x) * 4;
        if (sharp) {
          const cx = cubic(tx), cy = cubic(ty); let r = 0, g = 0, u = 0;
          for (let e = 0; e < 4; e++) {
            const row = clamp(iy + e - 1, 0, last) * W;
            for (let c = 0; c < 4; c++) { const w = cx[c] * cy[e], z = (row + clamp(ix + c - 1, 0, W - 1)) * 4; r += s[z] * w; g += s[z + 1] * w; u += s[z + 2] * w; }
          }
          d[o] = r; d[o + 1] = g; d[o + 2] = u;
        } else {
          const x1 = Math.min(W - 1, ix + 1), r0 = iy * W, r1 = Math.min(last, iy + 1) * W, w0 = (1 - tx) * (1 - ty), w1 = tx * (1 - ty), w2 = (1 - tx) * ty, w3 = tx * ty;
          for (let c = 0; c < 3; c++) d[o + c] = s[(r0 + ix) * 4 + c] * w0 + s[(r0 + x1) * 4 + c] * w1 + s[(r1 + ix) * 4 + c] * w2 + s[(r1 + x1) * 4 + c] * w3 + .5;
        }
        d[o + 3] = 255;
      }
    }
    if (any) emit(img, y0);
  }
}

const canvas = (w, h, space, read) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { colorSpace: space, willReadFrequently: read })]; };

// Parche para la pantalla. Se recalcula solo si cambió algo.
export function previewShape(photo, face, layers, draft) {
  const cap = draft ? 480 : 1400, sig = [cap, face.pts, JSON.stringify(face.shape), ...layers.flatMap(l => [l.canvas, l.alpha])], old = face.warped;
  if (old && old.sig.length === sig.length && old.sig.every((v, i) => v === sig[i])) return old;
  const { width, height } = photo.bitmap, R = region(face.pts, width, height); if (R.w < 8 || R.h < 8) return null;
  const space = photo.p3 ? 'display-p3' : 'srgb', k = Math.min(1, cap / Math.max(R.w, R.h)), w = Math.max(2, Math.round(R.w * k)), h = Math.max(2, Math.round(R.h * k));
  let base = face.warpBase;
  if (!base || base.pts !== face.pts || base.cap !== cap) {
    const [c, x] = canvas(w, h, space); x.imageSmoothingQuality = 'high'; x.drawImage(photo.bitmap, R.x, R.y, R.w, R.h, 0, 0, w, h);
    base = face.warpBase = { c, cap, pts: face.pts };
  }
  const [src, x] = canvas(w, h, space, true), [out, y] = canvas(w, h, space);
  x.drawImage(base.c, 0, 0); x.setTransform(w / R.w, 0, 0, h / R.h, -R.x * w / R.w, -R.y * h / R.h);
  for (const l of layers) { x.globalAlpha = l.alpha ?? 1; x.drawImage(l.canvas, l.x, l.y, l.w, l.h); }
  warp(src, mesh(face.pts, face.shape, R, k, draft ? 100 : 240), space, false, (img, at) => y.putImageData(img, 0, at));
  return face.warped = { canvas: out, sig, ...R };
}

// Aplica el retoque sobre la foto final, a tamaño original.
export function shapeFull(ctx, face, p3) {
  const { width, height } = ctx.canvas, R = region(face.pts, width, height); if (R.w < 8 || R.h < 8) return true;
  const space = p3 ? 'display-p3' : 'srgb', [src, x] = canvas(R.w, R.h, space, true);
  if (!x) return false;
  x.drawImage(ctx.canvas, R.x, R.y, R.w, R.h, 0, 0, R.w, R.h);
  const probe = x.getImageData(R.w - 1, R.h - 1, 1, 1).data, real = ctx.getImageData(R.x + R.w - 1, R.y + R.h - 1, 1, 1).data;
  if (probe[3] !== real[3]) return false;                              // no hubo memoria para la copia
  const [strip, y] = canvas(R.w, 256, space);
  warp(src, mesh(face.pts, face.shape, R, 1), space, true, (img, at) => {
    y.clearRect(0, 0, R.w, 256); y.putImageData(img, 0, 0); ctx.drawImage(strip, 0, 0, R.w, img.height, R.x, R.y + at, R.w, img.height);
  });
  src.width = src.height = 0;
  return true;
}
