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

const cheeks = Object.values(SIDES).map(s => ({ pts: s.cheek, handles: [s.cheek[0]] }));
const whole = [{ pts: OVAL, handles: [10, 152, 234, 454, 172, 397, 103, 332] }];
const SHADES = [['Café', '#7a4a35'], ['Canela', '#a9674a'], ['Bronce', '#96593a'], ['Dorado', '#d39a68'], ['Champaña', '#dcbfa2'], ['Marfil', '#efe0cb'], ['Rosa viejo', '#b56f73'],
  ['Rosa claro', '#e5b3b0'], ['Durazno', '#d98d6f'], ['Naranja', '#cf7a34'], ['Terracota', '#a04a34'], ['Vino', '#6e2438'], ['Ciruela', '#5e3560'], ['Morado', '#6d3a94'], ['Lila', '#ab8cc4'],
  ['Azul noche', '#2f416b'], ['Celeste', '#7fa6cc'], ['Turquesa', '#2f8f90'], ['Verde', '#3f6b4c'], ['Verde oliva', '#7a7d3c'], ['Gris topo', '#7d756a'], ['Plateado', '#a9a9ad'], ['Gris humo', '#4b474c'], ['Negro', '#1d1a1c']];
const LINERS = [['Negro', '#141012'], ['Café negro', '#2a1b17'], ['Café', '#3d241a'], ['Gris', '#4a484d'], ['Bronce', '#6b4a22'], ['Canela', '#8a5a42'], ['Azul', '#1d2c5c'], ['Verde', '#1f4034'], ['Ciruela', '#43183c'], ['Morado', '#5a2a86'], ['Blanco', '#efe9e4']];
const LASHES = [['Negro', '#100d0e'], ['Gris', '#55535a'], ['Café oscuro', '#352019'], ['Café', '#5a3b28'], ['Azul', '#1a264f'], ['Ciruela', '#3a1634'], ['Morado', '#4e2478']];
const CONTOURS = [['Neutro', '#8a6249'], ['Cálido', '#8f5b3a'], ['Frío', '#7d6256'], ['Profundo', '#6a4532']];
const GLOWS = [['Perla', '#f4e9e2'], ['Champaña', '#f3d9c4'], ['Dorado', '#e8c48c'], ['Rosado', '#f2cdd0'], ['Durazno', '#f2c9a6'], ['Lila', '#e2d3ee']];
const contour = (name, styles, groups) => ({ name, styles, start: { intensity: 45, style: Object.keys(styles)[0], color: CONTOURS[0][1] }, groups, colors: CONTOURS });
const glow = (name, styles, groups) => ({ name, styles, start: { intensity: 50, style: Object.keys(styles)[0], color: GLOWS[1][1] }, groups, colors: GLOWS });
const FOREHEAD = [{ pts: [151, 9, 8, 108, 337, 69, 299, 104, 333, 68, 298, 71, 301], handles: [104, 333, 151, 8] }];
const NOSE = [{ pts: [168, 6, 197, 195, 5, 4, 1, 2, 122, 351, 174, 399, 198, 420, 193, 417, 129, 358], handles: [6, 4, 198, 420] }];
const CHIN = [{ pts: [199, 200, 175, 208, 428, 171, 396, 140, 369], handles: [199, 208, 428] }];

export const TOOLS = {
  piel: { name: 'Suavizar piel', start: { intensity: 50 }, groups: whole },
  manchas: { name: 'Manchas', styles: { auto: 'Automático', toque: 'Solo donde toco' }, start: { intensity: 85, style: 'auto' }, groups: whole },
  complexion: { name: 'Emparejar tono', start: { intensity: 50 }, groups: whole },
  brillo: { name: 'Dar luz', start: { intensity: 40 }, groups: whole },
  ojeras: { name: 'Ojeras', styles: { eliminador: 'Eliminar', grande: 'Corrector grande', pequeno: 'Corrector pequeño' }, plain: ['eliminador'], start: { intensity: 65, style: 'eliminador', color: '#f0a878' },
    groups: [{ pts: [228, 229, 230, 231, 232, 117, 118, 119, 120, 121], handles: [228, 230, 232, 119] }, { pts: [448, 449, 450, 451, 452, 346, 347, 348, 349, 350], handles: [448, 450, 452, 348] }],
    colors: [['Naranja', '#f0a070'], ['Durazno', '#f0a878'], ['Rosado', '#f2c6bd'], ['Amarillo', '#ecc268'], ['Verde menta', '#b4dfc4'], ['Lila', '#d3a8dc'], ['Celeste', '#a4d3e6']] },
  base: { name: 'Base', styles: { satinado: 'Satinado', mate: 'Mate', suave: 'Suave', humeda: 'Húmeda' }, start: { intensity: 60, style: 'satinado', color: 'auto' }, groups: whole,
    colors: [['Mi tono', 'auto'], ['Porcelana', '#f0d3c0'], ['Rosado claro', '#edc9bd'], ['Marfil', '#e8c4a8'], ['Vainilla', '#ecd2a4'], ['Beige', '#dcb08f'], ['Rosado', '#d9a591'], ['Arena', '#cf9f7b'], ['Miel', '#bd8a63'],
      ['Canela', '#a5724d'], ['Caramelo', '#8d5d3d'], ['Cacao', '#6b4530'], ['Ébano', '#4a3024']] },
  rubor: { name: 'Rubor', styles: { clasico: 'Clásico', alto: 'Alto', manzanas: 'Manzanas', amplio: 'Amplio', doble: 'Dos tonos', pomulo: 'Bajo pómulo' }, start: { intensity: 35, style: 'clasico', color: '#dd6b83' }, groups: cheeks,
    colors: [['Rosa', '#dd6b83'], ['Rosa claro', '#eb9aa6'], ['Durazno', '#e58468'], ['Coral', '#dd5f55'], ['Fucsia', '#d64f7f'], ['Malva', '#b65a78'], ['Lila', '#c183b4'], ['Terracota', '#b9583f'], ['Canela', '#b07a68'], ['Baya', '#a83858']] },
  contornoFrente: contour('Contorno de frente', { lados: 'Lados', linea: 'Línea', completa: 'Completa', sienes: 'Sienes', fina: 'Fina' }, FOREHEAD),
  contorno: contour('Contorno de mejilla', { mejillas: 'Clásico', alta: 'Alto', larga: 'Largo', baja: 'Bajo', tres: 'En tres' },
    [{ pts: [137, 177, 123, 147, 187, 207], handles: [137, 187] }, { pts: [366, 401, 352, 376, 411, 427], handles: [366, 411] }]),
  contornoNariz: contour('Contorno de nariz', { clasica: 'Clásico', fina: 'Fino', larga: 'Largo', corta: 'Corto', punta: 'Punta', completa: 'Completo' }, NOSE),
  contornoBarbilla: contour('Contorno de barbilla', { mandibula: 'Mandíbula', menton: 'Mentón', lados: 'Lados', completa: 'Completo' }, CHIN),
  iluminadorFrente: glow('Luz en la frente', { ovalo: 'Óvalo', pequeno: 'Pequeño', vertical: 'Vertical', triangulo: 'Triángulo', arcoceja: 'Bajo la ceja' }, FOREHEAD),
  iluminador: glow('Luz en la mejilla', { mejillas: 'Clásico', alto: 'Pequeño', largo: 'En C', gota: 'Gota', amplio: 'Amplio' },
    [{ pts: [116, 117, 118], handles: [116, 118] }, { pts: [345, 346, 347], handles: [345, 347] }]),
  iluminadorNariz: glow('Luz en la nariz', { puente: 'Puente', fino: 'Fino', corto: 'Corto', punta: 'Punta', completo: 'Completo' }, NOSE),
  iluminadorBarbilla: glow('Luz en la barbilla', { centro: 'Centro', ancho: 'Ancho', punto: 'Punto', arco: 'Arco de labios' }, CHIN),
  sombra: { name: 'Sombra superior', styles: { difuminada: 'Difuminada', parpado: 'Párpado', pliegue: 'Pliegue', ahumada: 'Ahumada', rasgada: 'Rasgada', foco: 'Foco de luz', profunda: 'Profunda', arcoiris: 'Cuatro tonos' },
    finish: true, start: { intensity: 60, style: 'difuminada', finish: 'mate', color: '#7a4a35' }, groups: eyeGroups, colors: SHADES },
  sombraInf: { name: 'Sombra inferior', styles: { suave: 'Suave', esquina: 'Esquina', doble: 'Dos tonos', rasgada: 'Rasgada', tricolor: 'Tres tonos' },
    finish: true, start: { intensity: 55, style: 'suave', finish: 'mate', color: '#7a4a35' }, groups: eyeGroups, colors: SHADES },
  delineador: { name: 'Delineador superior', styles: { fino: 'Fino', medio: 'Medio', redondo: 'Redondo', alado: 'Alado', gatuno: 'Gatuno', doble: 'Doble', grueso: 'Grueso', exterior: 'Exterior' },
    start: { intensity: 85, style: 'fino', color: '#141012' }, groups: eyeGroups, colors: LINERS },
  delineadorInf: { name: 'Delineador inferior', styles: { fino: 'Fino', medio: 'Medio', exterior: 'Exterior', alado: 'Alado', completo: 'Completo' }, start: { intensity: 75, style: 'fino', color: '#141012' }, groups: eyeGroups, colors: LINERS },
  pestanas: { name: 'Pestañas superiores', styles: { natural: 'Natural', delicadas: 'Delicadas', largas: 'Largas', volumen: 'Volumen', muneca: 'Muñeca', gato: 'Gato', mechones: 'Mechones' }, start: { intensity: 85, style: 'natural', color: '#100d0e' }, groups: eyeGroups, colors: LASHES },
  pestanasInf: { name: 'Pestañas inferiores', styles: { natural: 'Natural', largas: 'Largas', densas: 'Densas', mechones: 'Mechones', esquina: 'Esquina' }, start: { intensity: 60, style: 'natural', color: '#100d0e' }, groups: eyeGroups, colors: LASHES },
  cejas: { name: 'Cejas', start: { intensity: 45, color: '#402c23' },
    groups: Object.values(SIDES).map(s => ({ pts: [...s.browUp, ...s.browLow], handles: [s.browUp[0], s.browUp[2], s.browUp[4], s.browLow[4], s.browLow[2]] })),
    colors: [['Negro suave', '#2a2322'], ['Café oscuro', '#402c23'], ['Café', '#5c3f2e'], ['Café claro', '#7d5a41'], ['Rubio', '#a5835c'], ['Ceniza', '#5b524d'], ['Cobrizo', '#7a4327']] },
  labios: { name: 'Labios', styles: { mate: 'Mate', satinado: 'Satinado', brillo: 'Brillo' }, start: { intensity: 70, style: 'satinado', color: '#b9736c' },
    groups: [{ pts: [...OUTER, ...INNER], handles: [61, 291, 0, 40, 270, 17, 91, 321, 13, 14] }],
    colors: [['Rojo clásico', '#b3122a'], ['Rojo coral', '#d8432f'], ['Frambuesa', '#b01a55'], ['Fucsia', '#cf2a7f'], ['Rosa', '#d9688a'], ['Durazno', '#d97b63'],
      ['Nude rosado', '#b9736c'], ['Nude café', '#a0634f'], ['Terracota', '#a3452f'], ['Malva', '#96526b'], ['Vino', '#6b1230'], ['Ciruela', '#55193f']] },
};
const ORDER = ['manchas', 'piel', 'complexion', 'ojeras', 'brillo', 'base', 'contornoFrente', 'contorno', 'contornoNariz', 'contornoBarbilla', 'rubor',
  'iluminadorFrente', 'iluminador', 'iluminadorNariz', 'iluminadorBarbilla', 'cejas', 'sombra', 'sombraInf', 'delineador', 'delineadorInf', 'pestanas', 'pestanasInf', 'labios'];
const EYES = ORDER.slice(16, 22);                                    // usan los mismos puntos
const SKIN = ORDER.slice(0, 18);                                     // cada uno se mezcla con lo que ya hay debajo
const TONES = ['manchas', 'piel', 'complexion', 'brillo', 'base'];
const isStroke = t => /^(contorno|iluminador)/.test(t);
const above = t => SKIN.includes(t) ? SKIN.slice(SKIN.indexOf(t) + 1) : [];
const affected = t => [...(EYES.includes(t) ? EYES : [t]), ...above(t)];

// Zonas de color de cada estilo. u: 0 = esquina de afuera, 1 = lagrimal. v: 0 = pestañas, 1 = hacia la ceja (o hacia abajo).
const near = (x, c, r) => Math.exp(-(((x - c) / r) ** 2));
const SHADOW = {
  difuminada: { at: [() => 1] },
  parpado: { at: [(u, v) => smooth(.8, .42, v)] },
  pliegue: { colors: ['#dcbfa2', '#7a4a35'], at: [(u, v) => smooth(.5, .3, v), (u, v) => smooth(.28, .5, v) * smooth(1.25, .7, v)] },
  ahumada: { colors: ['#a9674a', '#4b474c'], at: [(u, v) => smooth(.2, .55, u), (u, v) => smooth(.6, .15, u) + .5 * smooth(.3, 0, v)] },
  rasgada: { wing: .42, colors: ['#3d2a22', '#a9674a'], at: [(u, v) => smooth(.55, .1, u) * smooth(.75, .3, v), (u, v) => smooth(.75, .3, u) * smooth(.3, .7, v)] },
  foco: { colors: ['#7a4a35', '#efe0cb', '#96593a'], at: [u => smooth(.38, .15, u), (u, v) => near(u, .5, .17) * smooth(.9, .4, v), u => smooth(.62, .85, u)] },
  profunda: { colors: ['#efe0cb', '#dcbfa2', '#6d3a94', '#5e2a63'], at: [u => smooth(.75, .95, u), (u, v) => near(u, .6, .22) * smooth(.75, .4, v), (u, v) => smooth(.85, .45, u) * smooth(.35, .65, v), (u, v) => smooth(.4, .1, u) * smooth(.8, .4, v)] },
  arcoiris: { colors: ['#6d3a94', '#2f416b', '#7fa6cc', '#ab8cc4'], at: [u => smooth(.3, .08, u), (u, v) => near(u, .42, .3) * smooth(.4, .7, v), (u, v) => near(u, .45, .2) * smooth(.65, .35, v), u => smooth(.65, .9, u)] },
};
const SHADOW_LOW = {
  suave: { at: [() => 1] },
  esquina: { at: [u => smooth(.65, .25, u)] },
  doble: { colors: ['#dcbfa2', '#7a4a35'], at: [u => smooth(.3, .6, u), u => smooth(.6, .25, u)] },
  rasgada: { wing: .3, deep: .8, colors: ['#a9674a', '#3d2a22'], at: [u => smooth(.35, .6, u) * smooth(1, .7, u), u => smooth(.55, .15, u)] },
  tricolor: { deep: 1.1, colors: ['#7fa6cc', '#3f6b4c', '#cf7a34'], at: [u => smooth(.62, .85, u), u => near(u, .5, .19), u => smooth(.38, .15, u)] },
};
// Rubor: centro (hacia la sien, hacia arriba) y radios, en proporción a la mejilla.
const BLUSH = { clasico: { at: [[0, 0, 1, .58]] }, alto: { at: [[.55, .38, 1, .5]] }, manzanas: { at: [[-.5, .05, .72, .7]] }, amplio: { at: [[.1, -.05, 1.4, 1]] },
  doble: { colors: ['#e58468', '#dd6b83'], at: [[.15, .32, 1, .42], [-.05, -.32, .95, .45]] }, pomulo: { at: [[.2, -.42, 1.25, .36]] } };
const VARIANTS = { sombra: SHADOW, sombraInf: SHADOW_LOW, rubor: BLUSH };
// Colores con los que empieza un estilo de varios tonos (null = un solo color).
export const palette = (tool, style) => VARIANTS[tool]?.[style]?.colors ?? null;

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
  if (!EYES.includes(tool)) delete face.skin;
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
// Puntos del lado "l" que corresponden a los del lado "r".
const MIRROR = { 21: 251, 54: 284, 103: 332, 67: 297, 109: 338, 71: 301, 68: 298, 104: 333, 69: 299, 108: 337, 162: 389, 139: 368, 156: 383, 137: 366, 123: 352, 147: 376, 187: 411, 177: 401, 207: 427, 213: 433, 50: 280,
  205: 425, 227: 447, 234: 454, 116: 345, 143: 372, 117: 346, 111: 340, 118: 347, 119: 348, 120: 349, 122: 351, 174: 399, 198: 420, 193: 417, 55: 285, 58: 288, 172: 397, 138: 367, 136: 365, 135: 364, 150: 379, 169: 394,
  149: 378, 176: 400, 148: 377, 171: 396, 140: 369, 225: 445, 52: 282, 224: 444, 53: 283, 208: 428, 129: 358, 37: 267 };
// Trazos difuminados: [puntos, grosor respecto al ancho de la cara, fuerza]. Un punto es un número o [a, b, cuánto hacia b].
const both = (...stroke) => ({ both: true, stroke }), one = (...stroke) => ({ stroke });
const JAW = both([[58, 172, .5], [172, 138, .2], [136, 135, .2], [150, 169, .2]], .05, .7), TEMPLE = both([[21, 71, .3], [54, 68, .2], [103, 104, .1]], .07, .65);
const HAIRLINE = thick => one([[103, 104, .15], [67, 69, .1], [109, 108, .08], [10, 151, .05], [338, 337, .08], [297, 299, .1], [332, 333, .15]], thick, .65);
const CHEEK = both([137, [123, 147, .6], 187], .075, 1), UNDER_TIP = one([[129, 4, .5], [2, 4, .4], [358, 4, .5]], .018, .6), UNDER_CHIN = one([[148, 171, .2], [152, 175, .15], [377, 396, .2]], .05, .7);
const BRIDGE = one([6, 197, 195, 5], .022, .85), TIP = one([[4, 5, .3], [4, 1, .3]], .034, .85);
const STROKES = {
  contorno: { mejillas: [CHEEK], alta: [both([[234, 227, .6], [116, 123, .55], [50, 205, .3]], .055, .9)], larga: [both([137, [123, 147, .6], 187, 207], .06, 1)],
    baja: [both([177, [147, 213, .5], [207, 187, .3]], .07, .9)], tres: [TEMPLE, CHEEK, JAW] },
  contornoFrente: { lados: [TEMPLE], linea: [HAIRLINE(.06)], completa: [TEMPLE, HAIRLINE(.06)], sienes: [both([[162, 139, .3], [21, 71, .4]], .06, .7)], fina: [HAIRLINE(.03)] },
  contornoNariz: { clasica: [both([122, 174, 198], .024, .45)], fina: [both([[122, 6, .4], [174, 197, .4], [198, 195, .4]], .016, .5)], larga: [both([55, 193, 122, 174, 198], .024, .45)],
    corta: [both([174, 198], .024, .5)], punta: [UNDER_TIP], completa: [both([55, 193, 122, 174, 198], .024, .45), UNDER_TIP] },
  contornoBarbilla: { mandibula: [JAW], menton: [UNDER_CHIN], lados: [both([[149, 140, .3], [176, 171, .3]], .05, .7)], completa: [JAW, UNDER_CHIN] },
  iluminador: { mejillas: [both([[116, 143, .25], [117, 111, .25], 118], .05, 1)], alto: [both([[116, 117, .6], [117, 118, .4]], .036, 1)], largo: [both([[156, 143, .4], [143, 116, .5], [117, 111, .3], 118], .036, 1)],
    gota: [both([[50, 117, .7], [50, 118, .6]], .065, 1)], amplio: [both([117, 118, 119], .06, 1), both([[50, 118, .3], [205, 119, .6]], .07, .7)] },
  iluminadorFrente: { ovalo: [one([[108, 151, .1], 151, [337, 151, .1]], .085, 1)], pequeno: [one([[108, 151, .6], [337, 151, .6]], .055, 1)], vertical: [one([[151, 10, .3], 9], .055, 1)],
    triangulo: [one([108, 151, 337], .06, 1), one([151, 9, 8], .04, .9)], arcoceja: [both([[225, 52, .5], [224, 53, .5]], .022, .6)] },
  iluminadorNariz: { puente: [BRIDGE], fino: [one([6, 197, 195, 5], .012, 1)], corto: [one([6, 197], .022, .85)], punta: [TIP], completo: [BRIDGE, TIP] },
  iluminadorBarbilla: { centro: [one([[199, 200, .4], [199, 175, .2]], .055, 1)], ancho: [one([[208, 199, .4], 199, [428, 199, .4]], .055, .9)], punto: [one([[199, 200, .1], [199, 200, .25]], .035, 1)],
    arco: [one([[37, 164, .3], [0, 164, .35], [267, 164, .3]], .012, .7)] },
};
function strokes(P, tool, style) {
  const all = STROKES[tool], list = all[style] ?? Object.values(all)[0];
  const at = (v, flip) => { const id = i => flip ? MIRROR[i] ?? i : i; return Array.isArray(v) ? mix(P[id(v[0])], P[id(v[1])], v[2]) : P[id(v)]; };
  return list.flatMap(({ both: two, stroke: [ids, thick, force] }) => two
    ? [[ids.map(v => at(v)), thick, force, 'r'], [ids.map(v => at(v, true)), thick, force, 'l']] : [[ids.map(v => at(v)), thick, force]]);
}
const line = (ctx, pts) => { ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length - 1; i++) { const m = mix(pts[i], pts[i + 1], i === pts.length - 2 ? 1 : .5); ctx.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y); } if (pts.length === 2) ctx.lineTo(pts[1].x, pts[1].y); };
// Líneas guía mientras se ajustan los puntos.
export function traceGuides(ctx, P, tool) {
  const all = !TOOLS[tool];
  if (all || TONES.includes(tool)) curve(ctx, OVAL.map(i => P[i]));
  if (all || tool === 'labios') { curve(ctx, OUTER.map(i => P[i]), lipCorner); curve(ctx, INNER.map(i => P[i]), lipCorner); }
  if (isStroke(tool)) for (const [pts] of strokes(P, tool)) line(ctx, pts);
  if (tool === 'ojeras') for (const s of Object.values(SIDES)) curve(ctx, underEye(P, s));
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
  const tmp = new Float32Array(a.length), k = 1 / (2 * r + 1), sum = new Float32Array(w);
  for (let n = 0; n < 3; n++) {
    for (let j = 0; j < h; j++) {
      const o = j * w; let s = 0;
      for (let i = -r; i <= r; i++) s += a[o + clamp(i, 0, w - 1)];
      for (let i = 0; i < w; i++) { tmp[o + i] = s * k; s += a[o + (i + r + 1 < w ? i + r + 1 : w - 1)] - a[o + (i > r ? i - r : 0)]; }
    }
    sum.fill(0);
    for (let j = -r; j <= r; j++) { const o = clamp(j, 0, h - 1) * w; for (let i = 0; i < w; i++) sum[i] += tmp[o + i]; }
    for (let j = 0; j < h; j++) {
      const o = j * w, add = Math.min(h - 1, j + r + 1) * w, del = Math.max(0, j - r) * w;
      for (let i = 0; i < w; i++) { a[o + i] = sum[i] * k; sum[i] += tmp[add + i] - tmp[del + i]; }
    }
  }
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
  sombra: (src, P, opt, style) => sides(P, (s, seen) => {
    const kind = SHADOW[style], eye = dist(P[s.up[0]], P[s.up[8]]); if (eye < 4) return null;
    const out = unit(P[s.up[8]], P[s.up[0]]), far = kind.wing ?? .16;
    const top = s.crease.map((c, i) => mix(P[c], P[s.high[i]], 1)), side = mix(P[s.up[0]], top[0], .75);
    const wing = { x: side.x + out.x * eye * far, y: side.y + out.y * eye * far };
    const lash = s.up.map((u, i) => mix(P[u], P[s.low[i]], .5));
    const shape = [...lash, ...top.slice().reverse(), wing];
    const z = readZone(src, shape, eye * .3, opt); if (!z) return null;
    const mask = z.fill(c => curve(c, shape), eye * .05), open = z.fill(eyeShape(P, s), eye * .008);
    for (let i = 0; i < mask.length; i++) mask[i] *= (1 - open[i]) * seen;
    // Más intensa junto a las pestañas y difuminada hacia la ceja.
    const mid = P[s.up[4]], up = unit(P[s.low[4]], top[3]), tall = dist(mid, top[3]) || 1;
    z.each(mask, (x, y) => 1 - .45 * smooth(.2, 1.1, ((x - mid.x) * up.x + (y - mid.y) * up.y) / tall));
    const weights = tones(z, mask, kind.at, lidMap(P, s, s.up.map(i => P[i]), top, 1));
    return skipObjects(finishZone({ ...z, weights }, mask, eye * .04), .2);
  }),
  sombraInf: (src, P, opt, style) => sides(P, (s, seen) => {
    const kind = SHADOW_LOW[style], low = s.low.map(i => P[i]), eye = dist(low[0], low[8]); if (eye < 4) return null;
    const down = unit(P[s.crease[3]], low[4]), out = unit(low[8], low[0]), deep = eye * .2 * (kind.deep ?? 1), far = eye * (kind.wing ?? .08);
    const edge = low.map((p, i) => { const w = deep * (.45 + .55 * Math.sin(Math.PI * (.12 + .8 * i / 8))); return { x: p.x + down.x * w, y: p.y + down.y * w }; });
    const tip = { x: low[0].x + out.x * far - down.x * far * .35, y: low[0].y + out.y * far - down.y * far * .35 };
    const shape = [...low.map((p, i) => mix(p, P[s.up[i]], .3)), ...edge.slice().reverse(), tip];
    const z = readZone(src, shape, eye * .25, opt); if (!z) return null;
    const mask = z.fill(c => curve(c, shape), eye * .035), open = z.fill(eyeShape(P, s), eye * .008), map = lidMap(P, s, low, edge, -1);
    for (let i = 0; i < mask.length; i++) mask[i] *= (1 - open[i]) * seen;
    z.each(mask, (x, y) => 1 - .5 * smooth(.2, 1.1, map(x, y)[1]));
    const weights = tones(z, mask, kind.at, map);
    return skipObjects(finishZone({ ...z, weights }, mask, eye * .03), .2);
  }),
  delineador: (src, P, opt, style) => sides(P, (s, seen) => {
    const up = s.up.map(i => P[i]), eye = dist(up[0], up[8]); if (eye < 4) return null;
    // grosor, largo de la cola, cuánto sube la cola, grosor junto al lagrimal
    const [thick, wing, lift, inner] = { fino: [.035, .05, .45, .2], medio: [.06, .12, .45, .2], redondo: [.075, .02, .1, .5], alado: [.065, .3, .45, .2], gatuno: [.11, .38, .7, .2],
      doble: [.05, .26, .5, .2], grueso: [.12, .2, .5, .35], exterior: [.07, .2, .5, 0] }[style];
    const rise = unit(P[s.low[4]], P[s.crease[3]]), low = unit(P[s.low[2]], up[0]);
    const body = t => style === 'exterior' ? smooth(.45, 1, t) : style === 'redondo' ? inner + (1 - inner) * Math.sin(Math.PI * clamp(.15 + t * .6, 0, 1)) : inner + (1 - inner) * t;
    const edge = up.map((p, i) => { const w = eye * thick * body(1 - i / 8); return { x: p.x + rise.x * w, y: p.y + rise.y * w }; });
    const dir = unit({ x: 0, y: 0 }, { x: low.x + rise.x * lift, y: low.y + rise.y * lift });
    const tip = { x: up[0].x + dir.x * eye * wing, y: up[0].y + dir.y * eye * wing };
    const shape = [...up.slice().reverse(), tip, ...edge];      // de adentro hacia afuera y de vuelta
    const z = readZone(src, shape, eye * (style === 'doble' ? .25 : .12) + 2, opt); if (!z) return null;
    const mask = z.fill(c => curve(c, shape, i => i === 0 || i >= 8 && i <= 10 || i === 18), eye * .004);
    if (style === 'doble') {                                     // segunda línea, sobre el pliegue
      const over = [...up.slice(0, 7).map((p, i) => { const w = eye * (.13 + .03 * Math.sin(Math.PI * i / 6)); return { x: p.x + rise.x * w, y: p.y + rise.y * w }; })];
      over.unshift({ x: tip.x + rise.x * eye * .07, y: tip.y + rise.y * eye * .07 });
      const second = z.fill(c => line(c, over), eye * .004, eye * .022);
      for (let i = 0; i < mask.length; i++) mask[i] = Math.max(mask[i], second[i]);
    }
    z.match(mask);
    for (let i = 0; i < mask.length; i++) mask[i] *= seen;
    return finishZone(z, mask, eye * .03);
  }),
  delineadorInf: (src, P, opt, style) => sides(P, (s, seen) => {
    const low = s.low.map(i => P[i]), eye = dist(low[0], low[8]); if (eye < 4) return null;
    const [thick, wing] = { fino: [.022, 0], medio: [.04, .02], exterior: [.045, .02], alado: [.05, .24], completo: [.06, .04] }[style];
    const down = unit(P[s.crease[3]], low[4]), out = unit(low[8], low[0]);
    const body = t => style === 'exterior' ? smooth(.35, 1, t) : style === 'completo' ? .7 + .3 * t : .25 + .75 * t;      // t = 1 afuera
    const edge = low.map((p, i) => { const w = eye * thick * body(1 - i / 8); return { x: p.x + down.x * w, y: p.y + down.y * w }; });
    const tip = { x: low[0].x + (out.x - down.x * .4) * eye * wing, y: low[0].y + (out.y - down.y * .4) * eye * wing };
    const shape = [...low.slice().reverse(), tip, ...edge];
    const z = readZone(src, shape, eye * .12 + 2, opt); if (!z) return null;
    const mask = z.match(z.fill(c => curve(c, shape, i => i === 0 || i >= 8 && i <= 10 || i === 18), eye * .006));
    for (let i = 0; i < mask.length; i++) mask[i] *= seen;
    return finishZone(z, mask, eye * .03);
  }),
  pestanas: (src, P, opt, style) => lashes(src, P, opt, false, { natural: { n: 30, len: .17, w: .0075 }, delicadas: { n: 22, len: .15, w: .006 }, largas: { n: 34, len: .29, w: .008 }, volumen: { n: 50, len: .25, w: .0105 },
    muneca: { n: 36, len: .27, w: .0085, shape: t => .5 + .5 * Math.sin(Math.PI * clamp(t * 1.15, 0, 1)) }, gato: { n: 36, len: .33, w: .0085, shape: t => .25 + .75 * (1 - t) ** 1.2 }, mechones: { n: 36, len: .28, w: .0085, tuft: 5 } }[style]),
  pestanasInf: (src, P, opt, style) => lashes(src, P, opt, true, { natural: { n: 17, len: .06, w: .005 }, largas: { n: 20, len: .11, w: .0055 }, densas: { n: 34, len: .085, w: .0065 },
    mechones: { n: 24, len: .11, w: .006, tuft: 4 }, esquina: { n: 14, len: .1, w: .006, to: .42, shape: t => 1 - .5 * t } }[style]),
  ojeras(src, P, opt, style, face) {
    const k = skinOf(src, P, opt, face, true); if (!k) return [];
    const { z, mask: skin, ref, size, n } = k, mask = new Float32Array(n);
    for (const [side, s] of Object.entries(SIDES)) {
      const seen = visible(P, side), m = seen > .02 && z.fill(c => curve(c, underEye(P, s, style)), size * .018);
      if (m) for (let i = 0; i < n; i++) mask[i] = Math.max(mask[i], m[i] * seen);
    }
    for (let i = 0; i < n; i++) mask[i] *= skin[i];
    const even = v => blur(v.slice(), z.pw, z.ph, size * .012 * z.s);
    return [light({ ...z, mask, ref, el: even(z.L), ea: even(z.A), eb: even(z.B) }, src, opt)];
  },
  rubor: (src, P, opt, style) => sides(P, (s, seen) => {
    const e = cheekEllipse(P, s), M = e.major; if (M < 3) return null;
    const box = [-1, 1].flatMap(i => [-1, 1].map(j => ({ x: e.c.x + i * M * 2.2, y: e.c.y + j * M * 2 })));
    const z = readZone(src, box, 0, opt); if (!z) return null;
    const mask = z.fill(c => curve(c, OVAL.map(i => P[i])), M * .12), up = e.d.x > 0 ? -1 : 1;
    const spots = BLUSH[style].at.map(([du, dv, a, b]) => (x, y) => {
      const u = (((x - e.c.x) * e.d.x + (y - e.c.y) * e.d.y) / M - du) / a, v = (((y - e.c.y) * e.d.x - (x - e.c.x) * e.d.y) * up / M - dv) / b, r = u * u + v * v;
      return Math.exp(-1.5 * r) * (1 - smooth(1.2, 2.2, r));
    });
    const weights = tones(z, mask, spots, (x, y) => [x, y]);
    for (let i = 0; i < mask.length; i++) mask[i] *= seen;
    return skipObjects(finishZone({ ...z, weights }, mask, M * .08), 1);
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
// Reparte la máscara entre los colores de un estilo; devuelve el peso de cada uno (o null si es uno solo).
function tones(z, mask, zones, map) {
  const w = zones.length > 1 ? zones.map(() => new Float32Array(mask.length)) : null;
  z.each(mask, (x, y, i) => {
    const [u, v] = map(x, y); let sum = 0;
    for (let k = 0; k < zones.length; k++) { const q = zones[k](u, v); sum += q; if (w) w[k][i] = q; }
    return Math.min(1, sum);
  });
  return w;
}
// Convierte un punto de la foto en posición sobre el párpado: a lo largo (u) y entre dos líneas (v).
function lidMap(P, s, from, to, dir) {
  const a = P[s.up[0]], b = P[s.up[8]], eye = dist(a, b) || 1, d = unit(a, b), c = P[s.crease[3]];
  const flip = Math.sign((c.y - a.y) * d.x - (c.x - a.x) * d.y) || 1;
  const loc = (x, y) => [((x - a.x) * d.x + (y - a.y) * d.y) / eye, ((y - a.y) * d.x - (x - a.x) * d.y) * flip * dir / eye];
  const track = pts => { const l = pts.map(p => loc(p.x, p.y)).sort((p, q) => p[0] - q[0]); return u => { let i = 0; while (i < l.length - 2 && l[i + 1][0] < u) i++; const [p, q] = [l[i], l[i + 1]]; return p[1] + (q[1] - p[1]) * clamp((u - p[0]) / (q[0] - p[0] || 1), 0, 1); }; };
  const lo = track(from), hi = track(to), out = [0, 0];
  return (x, y) => { const [u, h] = loc(x, y), l = lo(u); out[0] = u; out[1] = (h - l) / Math.max(.06, hi(u) - l); return out; };
}
// Zona de la ojera: del borde del párpado inferior hacia la mejilla.
function underEye(P, s, style) {
  const r = s === SIDES.r, near = r ? [226, 31, 228, 229, 230, 231, 232, 233] : [446, 261, 448, 449, 450, 451, 452, 453], far = r ? [35, 117, 117, 118, 119, 120, 121, 128] : [265, 346, 346, 347, 348, 349, 350, 357];
  const t = { grande: 1.05, pequeno: 0, eliminador: .35 }[style] ?? .35;
  return [...s.low.slice(1, 8).map((i, k) => mix(P[i], P[near[k + 1]], .12)), ...near.map((i, k) => mix(P[i], P[far[k]], t * (k === 0 ? .3 : 1))).reverse()];
}
const noise = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v) - .5; };
const lashes = (src, P, opt, lower, k) => sides(P, (s, seen) => {
  const up = s.up.map(i => P[i]), low = s.low.map(i => P[i]), eye = dist(up[0], up[8]); if (eye < 4) return null;
  const rise = unit(low[4], P[s.crease[3]]), out = unit(up[8], up[0]), closed = dist(up[4], low[4]) < eye * .09;   // ojo cerrado: las pestañas caen
  if (lower && closed) return null;
  const at = (l, t) => { const f = clamp(t, 0, 1) * 8, i = Math.min(7, f | 0); return mix(l[i], l[i + 1], f - i); };
  // t: 0 = esquina de afuera, 1 = lagrimal
  const lash = (c, l, t, aim, len, dir, width, i) => {
    const root = at(l, t), fan = (.62 - aim) * 1.25 + noise(i) * .16, far = eye * len * (1 + noise(i + 99) * .3), hw = eye * width / 2;
    const mid = { x: root.x + (out.x * fan * .75 + rise.x * dir * .42) * far, y: root.y + (out.y * fan * .75 + rise.y * dir * .42) * far };
    const tip = { x: root.x + (out.x * fan * .95 + rise.x * dir) * far, y: root.y + (out.y * fan * .95 + rise.y * dir) * far };
    c.moveTo(root.x - out.x * hw, root.y - out.y * hw);
    c.quadraticCurveTo(mid.x - out.x * hw * .7, mid.y - out.y * hw * .7, tip.x, tip.y);
    c.quadraticCurveTo(mid.x + out.x * hw * .7, mid.y + out.y * hw * .7, root.x + out.x * hw, root.y + out.y * hw);
    c.closePath();
  };
  const z = readZone(src, [...up, ...low], eye * .4, opt); if (!z) return null;
  const shape = k.shape ?? (lower ? () => 1 : t => .38 + .62 * Math.sin(Math.PI * clamp(1.02 - t * .93, 0, 1) ** .62));
  const from = lower ? .04 : .01, span = k.to ?? (lower ? .68 : .82);
  const mask = z.fill(c => {
    for (let i = 0; i < k.n; i++) {
      const t = from + (i + noise(i + 7) * .5) / k.n * span;
      // En mechones, las puntas de cada grupo se juntan y la del centro es la más larga.
      const g = k.tuft ? (i % k.tuft) / (k.tuft - 1) - .5 : 0, aim = k.tuft ? t - g * k.tuft / k.n * span * (lower ? 3 : 4) : t;
      lash(c, lower ? low : up, t, aim, k.len * shape(t) * (k.tuft ? 1.1 - 1.1 * Math.abs(g) : 1), lower || closed ? -1 : 1, k.w, i + (lower ? 300 : 0));
    }
  }, 0);
  z.match(mask);
  // Al difuminarse, las pestañas finas pierden fuerza: se compensa para que el efecto se siga notando.
  const gain = 1 + Math.min(.8, .16 * (opt.soft ?? 0) / (eye * k.w));
  for (let i = 0; i < mask.length; i++) mask[i] = Math.min(1, mask[i] * gain) * seen;
  return finishZone(z, mask, eye * .03);
});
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
  const inside = z.fill(c => curve(c, oval), size * .06), sure = z.fill(c => curve(c, OVAL.map(i => P[i])), size * .02);
  const holes = z.fill(c => {
    curve(c, OUTER.map(i => P[i]), lipCorner);
    for (const s of Object.values(SIDES)) eyeShape(P, s)(c);      // los pelos de la ceja se excluyen por su color
  }, size * .008);
  for (let i = 0; i < n; i++) mask[i] *= 1 - Math.min(1, holes[i] * 1.6);
  const ref = reference(z, mask); if (!ref) return null;
  const near = blur(z.L.slice(), z.pw, z.ph, size * .006 * z.s), skin = new Float32Array(n);
  for (let i = 0; i < n; i++) skin[i] = smooth(ref.L - .32, ref.L - .17, near[i]) * (1 - smooth(.03 + .035 * sure[i], .06 + .06 * sure[i], Math.hypot(z.A[i] - ref.a, z.B[i] - ref.b)));   // fuera del óvalo se exige más parecido
  // Cerca del contorno, lo muy claro y sin color es fondo, no piel.
  const chroma = Math.hypot(ref.a, ref.b) + 1e-4;
  for (let i = 0; i < n; i++) skin[i] *= 1 - (1 - smooth(.7, .98, inside[i])) * smooth(.04, .11, near[i] - ref.L) * (1 - smooth(.45, .8, Math.hypot(z.A[i], z.B[i]) / chroma));
  blur(skin, z.pw, z.ph, size * .006 * z.s);
  for (let i = 0; i < n; i++) mask[i] *= skin[i];
  return { z, mask, ref, size, n };
}
// La zona de piel no cambia con el maquillaje: se calcula una vez por cara y la usan todos los productos.
const FINE = 480;
function skinOf(src, P, opt, face, pixels) {
  const k = face.skin ??= skinZone(src, P, { ...opt, under: [] }, FINE); if (!k || !pixels) return k;
  const z = readZone(src, wideOval(P), k.size * .06, { ...opt, maxW: Math.min(opt.maxW ?? Infinity, FINE) });
  if (!z || z.pw !== k.z.pw || z.ph !== k.z.ph) return skinZone(src, P, opt, FINE);
  return { ...k, z, ref: reference(z, k.mask) ?? k.ref };
}
const light = (p, src, opt) => ({ ...p, src, under: opt.under ?? [], L: null, A: null, B: null });

function prepareStrokes(tool, src, P, opt, style, face) {
  const k = skinOf(src, P, opt, face); if (!k) return [];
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
  const t = hexLab(color), { ref } = p, up = tool.startsWith('iluminador');
  const l = up ? Math.min(.13, (1.02 - ref.L) * .55) : clamp(-.15 + (t[0] - .55) * .3, -.2, -.1);
  const fill = v => new Float32Array(p.mask.length).fill(v), k = .22;
  return applyDelta(p, fill(l), fill((t[1] - ref.a) * k), fill((t[2] - ref.b) * k), maxW);
}

function prepareBase(src, P, opt, tool, face) {
  const k = skinOf(src, P, opt, face, true); if (!k) return [];
  const { z, mask, ref, size, n } = k;
  const total = blur(mask.slice(), z.pw, z.ph, size * .035 * z.s), small = blur(mask.slice(), z.pw, z.ph, size * .005 * z.s);
  const soft = (v, r, w) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = v[i] * mask[i]; blur(o, z.pw, z.ph, size * r * z.s); for (let i = 0; i < n; i++) o[i] /= w[i] + 1e-4; return o; };
  const band = v => { const wide = soft(v, .035, total), fine = soft(v, .005, small); for (let i = 0; i < n; i++) fine[i] -= wide[i]; return { wide, mid: fine }; };
  const p = { ...z, mask, ref, size, bl: tool === 'brillo' ? { wide: soft(z.L, .035, total) } : band(z.L) };
  if (tool !== 'brillo') { p.ba = band(z.A); p.bb = band(z.B); }
  if (tool === 'piel') p.raw = z.L.slice();
  if (tool === 'manchas') healSpots(p, z, face.spots ?? [], face.look.manchas.style === 'auto');
  return [light(p, src, opt)];
}
// Manchas: aclara lo oscuro o rojizo, y rellena lo que se tocó con el tono de alrededor.
function healSpots(p, z, spots, auto) {
  const n = p.mask.length, mask = new Float32Array(n), dl = new Float32Array(n), da = new Float32Array(n), db = new Float32Array(n);
  if (auto) for (let i = 0; i < n; i++) {
    const l = p.bl.mid[i], a = p.ba.mid[i], amount = Math.max(smooth(-.008, -.03, l), smooth(.004, .014, a)) * smooth(-.16, -.1, l);
    mask[i] = p.mask[i] * amount; dl[i] = -Math.min(0, l) * .95; da[i] = -a * .95; db[i] = -p.bb.mid[i] * .8;
  }
  for (const o of spots) {
    const cx = (o.x - z.x) * z.s, cy = (o.y - z.y) * z.s, r = Math.max(1.5, o.r * z.s), ring = [];
    for (let a = 0; a < 24; a++) {
      const x = Math.round(cx + Math.cos(a * Math.PI / 12) * r * 1.35), y = Math.round(cy + Math.sin(a * Math.PI / 12) * r * 1.35);
      if (x >= 0 && y >= 0 && x < z.pw && y < z.ph) ring.push([x, y, y * z.pw + x]);
    }
    if (ring.length < 8) continue;
    // Se descartan los puntos más oscuros del borde (pelo, otra mancha).
    ring.sort((a, b) => z.L[b[2]] - z.L[a[2]]); ring.length = Math.ceil(ring.length * .75);
    for (let y = Math.max(0, Math.floor(cy - r * 1.2)); y <= Math.min(z.ph - 1, cy + r * 1.2); y++) for (let x = Math.max(0, Math.floor(cx - r * 1.2)); x <= Math.min(z.pw - 1, cx + r * 1.2); x++) {
      const w = smooth(1.2, .8, Math.hypot(x - cx, y - cy) / r), i = y * z.pw + x; if (w <= mask[i]) continue;
      let sum = 0, l = 0, a = 0, b = 0;
      for (const [u, v, j] of ring) { const q = 1 / ((x - u) ** 2 + (y - v) ** 2 + 1); sum += q; l += z.L[j] * q; a += z.A[j] * q; b += z.B[j] * q; }
      mask[i] = w; dl[i] = l / sum - z.L[i]; da[i] = a / sum - z.A[i]; db[i] = b / sum - z.B[i];
    }
  }
  p.mask = mask; p.fix = [dl, da, db];
}
function paintTone(tool, p, { color, style }, maxW = Infinity) {
  if (p.fix) return applyDelta(p, ...p.fix, maxW);
  const n = p.mask.length, { ref } = p, dl = new Float32Array(n), da = new Float32Array(n), db = new Float32Array(n);
  if (tool === 'piel') {
    // Se quita la textura pequeña; los rasgos marcados y los poros más finos quedan.
    for (let i = 0; i < n; i++) {
      const m = p.raw[i] - p.bl.wide[i];
      dl[i] = -m * .85 * Math.exp(-((m / .06) ** 2)); da[i] = -p.ba.mid[i] * .7; db[i] = -p.bb.mid[i] * .7;
    }
  } else if (tool === 'complexion') {
    for (let i = 0; i < n; i++) {
      const m = p.bl.mid[i], q = p.bl.wide[i] - ref.L;
      dl[i] = -m * .4 * Math.exp(-((m / .085) ** 2)) - clamp(q, -.12, .12) * .4;
      da[i] = -(p.ba.wide[i] - ref.a) * .75 - p.ba.mid[i] * .5; db[i] = -(p.bb.wide[i] - ref.b) * .65 - p.bb.mid[i] * .5;
    }
  } else if (tool === 'brillo') {
    for (let i = 0; i < n; i++) { const room = clamp(1 - p.bl.wide[i], 0, .5); dl[i] = room * .3; da[i] = ref.a * .06; db[i] = ref.b * .04; }
  } else {
    const cover = { satinado: .65, mate: .7, suave: .9, humeda: .5 }[style];
    let tl = 0, ta = 0, tb = 0;
    if (color !== 'auto') {
      const t = hexLab(color), lit = 1 + .6 * (clamp(ref.L / .78, .45, 1.05) - 1);
      tl = clamp((t[0] * lit - ref.L) * .75, -.16, .12); ta = (t[1] * lit - ref.a) * .4; tb = (t[2] * lit - ref.b) * .4;
    }
    for (let i = 0; i < n; i++) {
      const m = p.bl.mid[i], blemish = Math.exp(-((m / .085) ** 2)), high = Math.max(0, p.bl.wide[i] - ref.L);     // los rasgos marcados se respetan
      dl[i] = tl - m * cover * blemish;
      if (style === 'mate') dl[i] -= high * .55 + Math.max(0, m) * .25;                    // apaga los reflejos
      if (style === 'humeda') dl[i] += Math.min(.09, high * .8) + Math.max(0, m) * .5 + .008;  // los realza
      da[i] = (ta - p.ba.mid[i] * cover - (p.ba.wide[i] - ref.a) * cover * .4);
      db[i] = (tb - p.bb.mid[i] * cover - (p.bb.wide[i] - ref.b) * cover * .4);
    }
  }
  return applyDelta(p, dl, da, db, maxW);
}
// Ojeras: acerca la zona al tono de la mejilla; con corrector, además suma un poco de su color.
function paintUnderEye(p, { color, style }, maxW = Infinity) {
  const n = p.mask.length, { ref } = p, dl = new Float32Array(n), da = new Float32Array(n), db = new Float32Array(n);
  const t = style === 'eliminador' ? null : hexLab(color);
  for (let i = 0; i < n; i++) {
    dl[i] = clamp(ref.L - p.el[i], 0, .16) * (t ? .6 : .85) + (t ? .03 : .008);
    da[i] = (ref.a - p.ea[i]) * (t ? .35 : .75) + (t ? (t[1] - ref.a) * .4 : 0);
    db[i] = (ref.b - p.eb[i]) * (t ? .35 : .75) + (t ? (t[2] - ref.b) * .4 : 0);
  }
  return applyDelta(p, dl, da, db, maxW);
}
// Suma una corrección suave de color a la foto, donde indica la máscara.
function applyDelta(p, dl, da, db, maxW = Infinity) {
  const M = p.mask;
  // Se aplica por franjas para no agotar la memoria con fotos grandes.
  const k = Math.min(p.src.k, maxW / p.w), W = Math.round(p.w * k), H = Math.round(p.h * k), out = [], STEP = 512;
  let c0 = p.pw, c1 = -1;
  for (let j = 0, i = 0; j < p.ph; j++) for (let x = 0; x < p.pw; x++, i++) if (M[i] >= .004) { if (x < c0) c0 = x; if (x > c1) c1 = x; }
  if (c1 < 0) return out;
  const X0 = Math.max(0, Math.floor((c0 - 1) * W / p.pw)), wide = Math.min(W, Math.ceil((c1 + 2) * W / p.pw)) - X0;
  for (let y0 = 0; y0 < H; y0 += STEP) {
    const h = Math.min(STEP, H - y0);
    let any = false;
    for (let i = Math.max(0, Math.floor(y0 * p.ph / H) - 1) * p.pw, e = Math.min(p.ph, Math.ceil((y0 + h) * p.ph / H) + 1) * p.pw; i < e && !any; i++) any = M[i] >= .004;
    if (!any) continue;
    const c = document.createElement('canvas'); c.width = wide; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: p.space });
    copy(ctx, p.src, p.x + X0 / k, p.y + y0 / k, wide / k, h / k, wide, h);
    for (const l of p.under) { ctx.globalAlpha = l.alpha; ctx.drawImage(l.canvas, (l.x - p.x) * k - X0, (l.y - p.y) * k - y0, l.w * k, l.h * k); }
    ctx.globalAlpha = 1;
    const img = ctx.getImageData(0, 0, wide, h), d = img.data;
    for (let y = 0, o = 0; y < h; y++) {
      const v = clamp((y + y0 + .5) * p.ph / H - .5, 0, p.ph - 1), j = Math.min(p.ph - 2, v | 0), fy = v - j;
      for (let x = 0; x < wide; x++, o += 4) {
        const u = clamp((x + X0 + .5) * p.pw / W - .5, 0, p.pw - 1), i = Math.min(p.pw - 2, u | 0), fx = u - i, q = j * p.pw + i, r = q + p.pw;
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
    out.push({ canvas: c, x: p.x + X0 / k, y: p.y + y0 / k, w: wide / k, h: h / k });
  }
  return out;
}

// Devuelve un lienzo transparente con solo el producto, listo para poner sobre la foto.
function paint(tool, p, { color, more, style, finish }) {
  const k = PAINT[tool] ?? PAINT[tool.replace('Inf', '')], { L, A, B, base, mask, ref } = p;
  const out = new ImageData(p.pw, p.ph, { colorSpace: p.space }), d = out.data;
  const light = 1 + .6 * (clamp(ref.L / k.white, .45, 1.05) - 1);      // misma luz que la piel
  const lips = tool === 'labios', gloss = lips && style === 'brillo', matte = lips && style === 'mate';
  const shine = matte ? .3 : gloss ? 1.7 : finish === 'satinado' ? 2 : k.fine;
  const tint = p.weights && [color, ...p.weights.slice(1).map((_, i) => more?.[i] ?? color)].map(hexLab);
  let [tl, ta, tb] = hexLab(color), target = tl * light * (1 - k.skin) + ref.L * k.skin;
  for (let i = 0; i < mask.length; i++) {
    const alpha = mask[i];
    if (alpha < .002) continue;
    if (tint) {                        // varios tonos: se funden según el peso de cada zona
      let sum = 1e-6; tl = ta = tb = 0;
      for (let j = 0; j < tint.length; j++) { const w = p.weights[j][i], t = tint[j]; sum += w; tl += t[0] * w; ta += t[1] * w; tb += t[2] * w; }
      tl /= sum; ta /= sum; tb /= sum; target = tl * light * (1 - k.skin) + ref.L * k.skin;
    }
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
const zones = (t, src, face, opt) => TONES.includes(t) ? prepareBase(src, face.pts, opt, t, face)
  : isStroke(t) ? prepareStrokes(t, src, face.pts, opt, face.look[t].style, face) : PREPARE[t](src, face.pts, opt, face.look[t].style, face);
const layers = (t, z, look, maxW) => TONES.includes(t) ? paintTone(t, z, look, maxW) : t === 'ojeras' ? paintUnderEye(z, look, maxW)
  : isStroke(t) ? paintStrokes(t, z, look, maxW) : [paint(t, z, look)];
const styled = t => !['base', 'labios', 'cejas', 'piel', 'complexion', 'brillo'].includes(t);      // su forma depende del estilo
const withAlpha = (l, face, t) => l.map(o => ({ ...o, alpha: face.look[t].intensity / 100 * (t === 'manchas' ? 1 : (face.level ?? 100) / 100) }));

// Capas para la pantalla: tamaño limitado y con memoria.
export function previewLayers(photo, face) {
  const crop = faceCrop(photo, face), under = []; let ctx = null;
  const add = l => { ctx.globalAlpha = l.alpha; ctx.drawImage(l.canvas, (l.x - crop.x) * crop.k, (l.y - crop.y) * crop.k, l.w * crop.k, l.h * crop.k); };
  // La piel con lo aplicado hasta el momento: una sola copia que se va completando.
  const skinNow = () => {
    if (!ctx) {
      const c = document.createElement('canvas'); c.width = crop.img === photo.bitmap ? photo.bitmap.width : crop.img.width; c.height = crop.img.height;
      ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: photo.p3 ? 'display-p3' : 'srgb' }); ctx.drawImage(crop.img, 0, 0); under.forEach(add);
    }
    return { ...crop, img: ctx.canvas };
  };
  return used(face).flatMap(t => {
    const look = face.look[t], key = styled(t) ? look.style : '', c = face.cache[t] ??= {}, skin = SKIN.includes(t);
    if (!c.zones || c.key !== key) { c.zones = null; c.key = key; c.layers = null; }
    if (!c.layers) {
      const src = skin ? skinNow() : crop;
      c.zones ??= zones(t, src, face, { soft: photoBlur(photo, face), maxW: 600, p3: photo.p3 });
      c.layers = c.zones.flatMap(z => layers(t, z.src ? { ...z, src } : z, look, 800));
      for (const z of c.zones) if (z.src) z.src = crop;        // no retener la copia
    }
    const l = withAlpha(c.layers, face, t);
    if (skin) { if (ctx) l.forEach(add); under.push(...l); }
    return l;
  });
}
// Avisa que cambió un producto. La intensidad sola no obliga a recalcularlo: es transparencia.
export function repaint(face, tool, onlyIntensity) {
  if (!onlyIntensity && face.cache[tool]) face.cache[tool].layers = null;
  for (const t of above(tool)) delete face.cache[t];
}
// Cambia el maquillaje completo. Las manchas ya corregidas se quedan: son de la foto, no del look.
export function applyLook(face, look) {
  const { manchas } = face.look;
  face.look = { ...(manchas && { manchas }), ...structuredClone(look) }; face.level = 100; face.cache = {};
}
// Pinta a tamaño original sobre ctx, que ya tiene la foto. Cada producto se mezcla con lo que hay debajo.
export async function paintFull(ctx, photo, face) {
  const done = { ...wholePhoto(ctx.canvas) }, original = wholePhoto(photo.bitmap), soft = photoBlur(photo, face);
  for (const t of used(face)) {
    const l = zones(t, SKIN.includes(t) ? done : original, face, { soft, p3: photo.p3 }).flatMap(z => layers(t, z, face.look[t]));
    for (const o of withAlpha(l, face, t)) { ctx.globalAlpha = o.alpha; ctx.drawImage(o.canvas, o.x, o.y, o.w, o.h); o.canvas.width = 0; }
    ctx.globalAlpha = 1;
    await new Promise(r => setTimeout(r));        // deja respirar a la pantalla
  }
}
