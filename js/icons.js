// Íconos propios, dibujados con líneas en una cuadrícula de 32 × 32.
const p = d => `<path d="${d}"/>`, dot = (x, y, r = 1.1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const soft = d => `<path d="${d}" fill="currentColor" stroke="none" opacity=".28"/>`, dash = d => `<path d="${d}" stroke-dasharray="1.6 2.6"/>`;
const HEAD = p('M8 13c0-10 16-10 16 0v3c0 6-4.500 11-8 11s-8-5-8-11z');
const HAIR = p('M8 15C4 6 11 3 16 3s12 3 8 12c-1-3-3-5-5-6-3 2-7 3-9 3-1 1-2 2-2 3z');
const FACE = HAIR + p('M8 15c0 7 4.500 12 8 12s8-5 8-12');
const EYE = p('M4 17c5-8 19-8 24 0-5 7-19 7-24 0z') + `<circle cx="16" cy="16.500" r="3.500"/>`;
const arrow = (x, y, dx, dy) => { const l = Math.hypot(dx, dy), u = dx / l, v = dy / l, X = x + dx, Y = y + dy; return p(`M${x} ${y}L${X} ${Y}M${X - u * 2.4 - v * 2} ${Y - v * 2.4 + u * 2}L${X} ${Y}L${X - u * 2.4 + v * 2} ${Y - v * 2.4 - u * 2}`); };
const inOut = (y, n = 4) => arrow(1.5, y, n, 0) + arrow(30.5, y, -n, 0);
const drop = (x, y) => p(`M${x} ${y}c2 2.600 3 4 3 5.200a3 3 0 0 1-6 0c0-1.200 1-2.600 3-5.200z`), star = (x, y, r) => p(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`);
const TORSO = p('M9 3c0 5 3 8 3 12s-4 7-4 14M23 3c0 5-3 8-3 12s4 7 4 14');

const ICONS = {
  // menú
  looks: star(13, 14, 9) + star(25, 7, 4) + star(25, 25, 4), cara: FACE, ojos: EYE, labios: p('M3 16c5-3 8-7 11-6l2 1 2-1c3-1 6 3 11 6-5 6-8 8-13 8S8 22 3 16zM3 16c6 1 9 0 13 0s7 1 13 0'),
  forma: HEAD + inOut(20, 5), cuerpo: `<circle cx="16" cy="6" r="3.500"/>` + p('M9 14c3-3 11-3 14 0l1 7M9 14l-1 7M12 14c0 4 1 5 0 8l1 8M20 14c0 4-1 5 0 8l-1 8M16 23v7'),
  // cara
  piel: FACE + star(18, 18, 4), manchas: FACE + dot(13, 17) + dot(17, 20) + dot(19, 15) + dot(14, 22), complexion: FACE + soft('M16 8c3 1 7 3 8 7 0 7-4.500 12-8 12z') + p('M16 9v18'),
  ojeras: EYE + soft('M7 22c5 5 13 5 18 0 0 9-18 9-18 0z') + dash('M7 23c4 7 14 7 18 0'), rubor: FACE + soft('M8.500 17a3.500 3 0 1 0 6 0 3.500 3 0 1 0-6 0z') + soft('M17.500 17a3.500 3 0 1 0 6 0 3.500 3 0 1 0-6 0z'),
  brillo: `<circle cx="16" cy="16" r="5.500"/>` + p('M16 3v4M16 25v4M3 16h4M25 16h4M7 7l2.600 2.600M22.400 22.400L25 25M25 7l-2.600 2.600M9.600 22.400L7 25'),
  base: p('M10 12h12v14a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2zM13 12V8h6v4M12 4h8v4h-8zM10 18h12'), contorno: HEAD + soft('M8 15l6 4-3 5c-2-2-3-5-3-9z') + soft('M24 15l-6 4 3 5c2-2 3-5 3-9z'),
  iluminador: HEAD + star(12, 15, 3) + star(20, 15, 3) + star(16, 22, 2.5),
  'ojeras-eliminador': EYE + dash('M7 23c4 7 14 7 18 0') + star(27, 25, 3), 'base-satinado': FACE + p('M12 19c1 2 3 3 5 3'), 'base-mate': FACE + p('M12 17q1.300-1.600 2.700 0t2.700 0 2.700 0M12 21q1.300-1.600 2.700 0t2.700 0 2.700 0'), 'base-suave': FACE + star(15, 19, 4) + star(20, 15, 2), 'base-humeda': FACE + drop(16, 14.5),
  'manchas-auto': FACE + dot(13, 17) + dot(18, 20) + dot(19, 15), 'manchas-toque': p('M13 27l-5-6c-2-3 1-4 3-2l2 2V8c0-3 4-3 4 0v8l6 2c2 1 2 3 1 6l-1 3z') + dash('M9 9a6 6 0 0 1 12 0'),
  // ojos
  sombra: p('M4 19c5-7 19-7 24 0') + soft('M4 18C6 6 26 6 28 18c-6-6-18-6-24 0z') + p('M12 20a4 4 0 0 0 8 0'), delineador: p('M5 27l2-6L21 7l4 4-14 14zM18 10l4 4M7 21l4 4'), pestanas: p('M4 16c5 7 19 7 24 0M6 19l-3 4M11 21.500l-2 5M16 22v6M21 21.500l2 5M26 19l3 4'),
  cejas: p('M3 17C9 8 20 7 29 14c-8-3-17-2-23 4z') + p('M8 24c4-4 12-4 16 0'),
  // forma de la cara
  'f-cara': HEAD + arrow(2, 25, 6, -2) + arrow(30, 25, -6, -2), 'f-ancho': HEAD + inOut(15, 5), 'f-mandibula': HEAD + arrow(2, 21, 6, 0) + arrow(30, 21, -6, 0) + dash('M9 21h14'), 'f-menton': HEAD + arrow(16, 20, 0, 4.5) + p('M11 30.500h10'),
  'f-pomulos': HEAD + arrow(10, 17, 3.5, 0) + arrow(22, 17, -3.500, 0), 'f-mejillas': HEAD + arrow(12, 21, -1, -5) + arrow(20, 21, 1, -5), 'f-relleno': HEAD + `<circle cx="12" cy="17" r="2.600"/><circle cx="20" cy="17" r="2.600"/>`,
  'f-frente': HEAD + arrow(16, 11, 0, -5) + dash('M10 13h12'), 'f-ojos': EYE + arrow(8, 8, -4, -4) + arrow(24, 8, 4, -4), 'f-nariz': p('M14 5c0 8-5 12-5 16 0 3 3 3 4 2 1 2 5 2 6 0 1 1 4 1 4-2 0-4-5-8-5-16') + inOut(13, 5),
  'f-labios': p('M6 16c4-3 6-5 8-5l2 1 2-1c2 0 4 2 8 5-4 4-6 6-10 6s-6-2-10-6zM6 16h20') + arrow(16, 8, 0, -5) + arrow(16, 25, 0, 5), 'f-sonrisa': `<circle cx="16" cy="16" r="12"/>` + p('M9.500 18c3 6 10 6 13 0') + dot(12, 12, 1.4) + dot(20, 12, 1.4),
  'f-cejas': p('M4 20c6-8 16-9 24-3-8-3-16-2-22 4z') + arrow(16, 9, 0, -6),
  // cuerpo
  cintura: TORSO + arrow(3, 15, 6, 0) + arrow(29, 15, -6, 0), vientre: TORSO + dash('M12 17a4 5 0 1 0 8 0 4 5 0 1 0-8 0z') + dot(16, 18), caderas: p('M11 3c0 5-6 9-6 16 0 4 2 7 2 10M21 3c0 5 6 9 6 16 0 4-2 7-2 10M16 21v8M6 18c6 4 14 4 20 0'),
  brazos: p('M6 28c0-6 1-9 5-10 5 2 9 0 9-4l-3-3c-2 1-4 0-3-2l3-5c3-1 6 0 7 3 2 6 3 12-1 16-4 3-8 3-11 2'), pecho: p('M7 4c1 5-2 7-2 11s3 7 6 7 5-2 5-4c0 2 2 4 5 4s6-3 6-7-3-6-2-11M11 22l-1 7M21 22l1 7'),
  piernas: p('M8 3c-1 8 1 12 1 17l1 9M24 3c1 8-1 12-1 17l-1 9M16 9c-1 5-1 8-2 12v8M16 9c1 5 1 8 2 12v8'), hombros: p('M13 3v5c0 3-9 2-10 9v7M19 3v5c0 3 9 2 10 9v7') + arrow(12, 19, -5, 0) + arrow(20, 19, 5, 0),
  // acciones
  volver: p('M20 6L10 16l10 10'), foto: p('M4 7h24v19H4zM4 22l7-7 6 6 4-4 7 6') + `<circle cx="21" cy="12" r="2"/>`, camara: p('M4 10h6l2-4h8l2 4h6v16H4z') + `<circle cx="16" cy="17" r="5"/>`, persona: `<circle cx="16" cy="11" r="5.500"/>` + p('M5 28c1-8 21-8 22 0'),
  guardar: p('M16 4v16M10 14l6 6 6-6M5 22v6h22v-6'), marcador: p('M8 4h16v24l-8-6-8 6z'), lista: p('M12 8h16M12 16h16M12 24h16') + dot(6, 8, 1.8) + dot(6, 16, 1.8) + dot(6, 24, 1.8), puntos: dash('M6 24C6 10 14 6 26 8') + `<circle cx="6" cy="25" r="2.500"/><circle cx="13" cy="12" r="2.500"/><circle cx="26" cy="8" r="2.500"/>`,
  deshacer: p('M7 12h13a7 7 0 0 1 0 14h-8M12 6l-6 6 6 6'), comparar: EYE, quitar: `<circle cx="16" cy="16" r="11"/>` + p('M8.500 23.500l15-15'),
};
export function icon(name) {
  const s = document.createElement('span'); s.className = 'icon'; s.ariaHidden = 'true';
  s.innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] ?? ''}</svg>`;
  return s;
}
export const hasIcon = name => name in ICONS;
