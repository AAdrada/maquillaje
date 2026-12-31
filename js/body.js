// Retoque del cuerpo. Cada zona es un marco que se coloca sobre la foto; dentro de él se estrecha o ensancha.
// at: posición y medidas respecto a la cara (en altos de cara, desde el mentón). x/y: fuerza a lo ancho y a lo alto.
export const BODY = {
  cintura: { name: 'Cintura', less: 'Más ancha', more: 'Más fina', x: .3, y: 0, at: [[0, 2.1, 1.7, .75]] },
  vientre: { name: 'Vientre', less: 'Más volumen', more: 'Más plano', x: .26, y: .08, at: [[0, 2.6, 1.6, .7]] },
  caderas: { name: 'Caderas', less: 'Más finas', more: 'Más anchas', x: -.28, y: 0, at: [[0, 3.1, 1.9, .8]] },
  brazos: { name: 'Brazos', less: 'Más gruesos', more: 'Más finos', x: .34, y: 0, at: [[-1.15, 1.4, .5, .9], [1.15, 1.4, .5, .9]] },
  pecho: { name: 'Pecho', less: 'Menos volumen', more: 'Más volumen', x: -.16, y: -.12, at: [[0, 1.15, 1.5, .6]] },
  piernas: { name: 'Piernas', less: 'Más gruesas', more: 'Más finas', x: .32, y: 0, at: [[-.5, 4.6, .75, 1.5], [.5, 4.6, .75, 1.5]] },
  hombros: { name: 'Hombros', less: 'Más angostos', more: 'Más anchos', x: -.2, y: 0, at: [[0, .5, 2.2, .55]] },
};
const EDGE = .5;                       // los bordes del cuerpo van sobre las líneas interiores del marco
export const guideAt = EDGE;
export const newBody = () => ({ parts: {} });
export const hasBody = b => Object.values(b.parts).some(p => p.v);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Primera posición del marco: según la cara elegida, o al centro si no hay cara.
export function placePart(body, id, width, height, pts) {
  if (body.parts[id]) return body.parts[id];
  const u = pts ? Math.max(1, Math.hypot(pts[10].x - pts[152].x, pts[10].y - pts[152].y)) * 1.15 : Math.min(width, height) * .16, list = BODY[id].at;
  const chin = pts ? { x: pts[152].x, y: pts[152].y } : { x: width / 2, y: height / 2 - list[0][1] * u };
  const zones = list.map(([x, y, w, h]) => {
    const rx = clamp(w * u, 12, width * .48), ry = clamp(h * u, 12, height * .3);
    return { x: clamp(chin.x + x * u, width * .14, width * .86), y: chin.y + y * u, w: rx, h: ry, a: 0 };
  });
  // Si esa parte no sale en la foto, el marco se deja dentro, a la vista.
  const dy = Math.min(0, height * .96 - Math.max(...zones.map(z => z.y + z.h))), dx = clamp(0, -Math.min(...zones.map(z => z.x)), width - Math.max(...zones.map(z => z.x)));
  for (const z of zones) { z.y += dy; z.x += dx; z.w = Math.min(z.w, Math.max(u * .3, width * .97 - z.x)); }   // la esquina para agrandar queda a la vista
  return body.parts[id] = { v: 0, zones };
}

export const toLocal = (z, x, y) => { const c = Math.cos(z.a), s = Math.sin(z.a), dx = x - z.x, dy = y - z.y; return { x: (dx * c + dy * s) / z.w, y: (dy * c - dx * s) / z.h }; };
export const toPhoto = (z, x, y) => { const c = Math.cos(z.a), s = Math.sin(z.a), dx = x * z.w, dy = y * z.h; return { x: z.x + dx * c - dy * s, y: z.y + dx * s + dy * c }; };

// Desplazamiento: contrae o expande desde el eje del marco y se apaga en sus bordes.
export function bodyField(body) {
  const ops = Object.entries(body.parts).filter(([, p]) => p.v).flatMap(([id, p]) => p.zones.map(z => ({ z, c: Math.cos(z.a), s: Math.sin(z.a), kx: BODY[id].x * p.v / 100 * z.w, ky: BODY[id].y * p.v / 100 * z.h })));
  const out = [0, 0];
  return (px, py) => {
    out[0] = out[1] = 0;
    for (const { z, c, s, kx, ky } of ops) {
      const dx = px - z.x, dy = py - z.y, x = (dx * c + dy * s) / z.w, y = (dy * c - dx * s) / z.h;
      if (x <= -1 || x >= 1 || y <= -1 || y >= 1) continue;
      const g = (1 - x * x) ** 2 * (1 - y * y) ** 2, a = x * g * kx, b = y * g * ky;
      out[0] += a * c - b * s; out[1] += a * s + b * c;
    }
    return out;
  };
}
export function bodyRegion(body, width, height) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of Object.values(body.parts)) if (p.v) for (const z of p.zones) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const q = toPhoto(z, x, y); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
  }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  return { x: x0, y: y0, w: Math.min(width, Math.ceil(x1)) - x0, h: Math.min(height, Math.ceil(y1)) - y0 };
}
