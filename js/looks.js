// Looks de un toque y looks guardados en este dispositivo.
import { TOOLS, palette } from './makeup.js';

const L = (labios, sombra, delineador, pestanas, rubor, cejas, base, contorno, iluminador) => {
  const make = (v, style = true) => v && (style ? { color: v[0], intensity: v[1], style: v[2] } : { color: v[0], intensity: v[1] });
  const o = { labios: make(labios), sombra: make(sombra), delineador: make(delineador), pestanas: make(pestanas), rubor: make(rubor, false),
    cejas: make(cejas, false), base: base && { color: 'auto', intensity: base[0], style: base[1] }, contorno: make(contorno), iluminador: make(iluminador) };
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v));
};
// Pasa un look hecho con la primera versión (menos estilos) al formato actual, para que se vea igual.
function migrate(old) {
  const o = structuredClone(old), put = (id, from, style, k = 1) => { o[id] ??= { color: from.color, intensity: Math.round(from.intensity * k), style }; };
  if (o.base) { if (o.base.style === 'ligera') o.base.intensity = Math.round(o.base.intensity * .65); o.base.style = o.base.style === 'alta' ? 'suave' : 'satinado'; }
  if (o.sombra) o.sombra = { ...o.sombra, style: 'difuminada', finish: o.sombra.style };
  if (o.rubor) o.rubor.style = 'clasico';
  if (o.pestanas) put('pestanasInf', o.pestanas, o.pestanas.style === 'volumen' ? 'densas' : o.pestanas.style === 'largas' ? 'largas' : 'natural', .55);
  if (o.contorno && o.contorno.style !== 'mejillas') {
    const c = o.contorno; put('contornoNariz', c, 'clasica');
    if (c.style === 'nariz') delete o.contorno; else { put('contornoBarbilla', c, 'mandibula'); put('contornoFrente', c, 'lados'); c.style = 'mejillas'; }
  }
  if (o.iluminador?.style === 'completo') {
    const g = o.iluminador; put('iluminadorNariz', g, 'puente'); put('iluminadorBarbilla', g, 'arco'); put('iluminadorFrente', g, 'arcoceja'); g.style = 'mejillas';
  }
  return o;
}
const N = '#141012', P = '#100d0e', C = '#3d241a', CEJA = ['#402c23', 35];

export const LOOKS = [
  ['Natural', L(['#b9736c', 45, 'satinado'], null, null, [P, 45, 'natural'], ['#dd6b83', 20], ['#402c23', 20], [45, 'ligera'])],
  ['Recién levantada', L(['#d9688a', 35, 'brillo'], ['#dcbfa2', 35, 'satinado'], null, [P, 40, 'natural'], ['#e58468', 28], null, [50, 'ligera'], null, ['#f3d9c4', 35, 'mejillas'])],
  ['Oficina', L(['#b9736c', 65, 'mate'], ['#a9674a', 40, 'mate'], [C, 65, 'fino'], [P, 60, 'natural'], ['#dd6b83', 25], CEJA, [55, 'media'])],
  ['Entrevista', L(['#a0634f', 60, 'satinado'], ['#7a4a35', 35, 'mate'], [N, 60, 'fino'], [P, 55, 'natural'], ['#b65a78', 22], CEJA, [60, 'media'], ['#8a6249', 30, 'mejillas'])],
  ['Rojo clásico', L(['#b3122a', 78, 'satinado'], ['#dcbfa2', 40, 'mate'], [N, 85, 'medio'], [P, 80, 'largas'], ['#dd6b83', 22], CEJA, [60, 'media'])],
  ['Años 50', L(['#b3122a', 85, 'mate'], ['#dcbfa2', 45, 'mate'], [N, 92, 'alado'], [P, 88, 'largas'], ['#dd5f55', 28], ['#2a2322', 40], [65, 'media'], null, ['#f3d9c4', 35, 'mejillas'])],
  ['Durazno', L(['#d97b63', 60, 'brillo'], ['#d98d6f', 55, 'satinado'], [C, 55, 'fino'], [P, 60, 'natural'], ['#e58468', 40], CEJA, [50, 'ligera'], null, ['#f2c9a6', 40, 'mejillas'])],
  ['Bronceada', L(['#a0634f', 60, 'brillo'], ['#96593a', 60, 'satinado'], [C, 70, 'fino'], [P, 70, 'largas'], ['#b9583f', 32], CEJA, [55, 'media'], ['#8f5b3a', 55, 'completo'], ['#e8c48c', 50, 'completo'])],
  ['Atardecer', L(['#a3452f', 68, 'satinado'], ['#d39a68', 65, 'satinado'], [C, 75, 'medio'], [P, 75, 'largas'], ['#b9583f', 34], CEJA, [55, 'media'], null, ['#e8c48c', 45, 'mejillas'])],
  ['Rosa romántico', L(['#d9688a', 60, 'satinado'], ['#b56f73', 52, 'satinado'], [C, 55, 'fino'], [P, 70, 'largas'], ['#dd6b83', 38], CEJA, [55, 'media'], null, ['#f2cdd0', 40, 'mejillas'])],
  ['Malva elegante', L(['#96526b', 68, 'mate'], ['#b56f73', 55, 'mate'], [N, 75, 'fino'], [P, 75, 'largas'], ['#b65a78', 30], CEJA, [60, 'media'], ['#8a6249', 35, 'mejillas'])],
  ['Cena de noche', L(['#6b1230', 75, 'satinado'], ['#7a4a35', 65, 'mate'], [N, 88, 'medio'], [P, 85, 'largas'], ['#a83858', 25], CEJA, [65, 'media'], ['#7d5842', 45, 'mejillas'], ['#f3d9c4', 45, 'mejillas'])],
  ['Ojos ahumados', L(['#b9736c', 60, 'mate'], ['#4b474c', 78, 'mate'], [N, 95, 'medio'], [P, 92, 'volumen'], ['#b65a78', 20], ['#2a2322', 40], [65, 'media'], ['#8a6249', 45, 'completo'])],
  ['Ahumado café', L(['#a0634f', 65, 'satinado'], ['#7a4a35', 80, 'mate'], [C, 90, 'medio'], [P, 85, 'volumen'], ['#e58468', 24], CEJA, [60, 'media'], ['#8f5b3a', 40, 'mejillas'])],
  ['Vino', L(['#6b1230', 82, 'mate'], ['#6e2438', 58, 'mate'], [N, 80, 'fino'], [P, 80, 'largas'], ['#a83858', 28], CEJA, [60, 'media'])],
  ['Ciruela', L(['#55193f', 75, 'satinado'], ['#5e3560', 62, 'satinado'], [N, 82, 'medio'], [P, 82, 'largas'], ['#b65a78', 28], CEJA, [60, 'media'], null, ['#f2cdd0', 40, 'mejillas'])],
  ['Azul noche', L(['#b9736c', 58, 'brillo'], ['#2f416b', 65, 'satinado'], [N, 85, 'medio'], [P, 85, 'largas'], ['#dd6b83', 22], CEJA, [60, 'media'])],
  ['Fiesta dorada', L(['#b3122a', 72, 'brillo'], ['#d39a68', 80, 'satinado'], [N, 92, 'alado'], [P, 95, 'volumen'], ['#dd5f55', 30], CEJA, [65, 'media'], ['#8f5b3a', 45, 'completo'], ['#e8c48c', 65, 'completo'])],
  ['Fucsia', L(['#cf2a7f', 78, 'satinado'], ['#dcbfa2', 45, 'satinado'], [N, 85, 'alado'], [P, 80, 'largas'], ['#dd6b83', 32], CEJA, [55, 'media'], null, ['#f2cdd0', 40, 'mejillas'])],
  ['Boda', L(['#b9736c', 68, 'satinado'], ['#dcbfa2', 65, 'satinado'], [N, 72, 'fino'], [P, 85, 'largas'], ['#dd6b83', 32], CEJA, [70, 'media'], ['#8a6249', 38, 'completo'], ['#f3d9c4', 60, 'completo'])],
].map(([name, look]) => ({ name, look: migrate(look) }));

const KEY = 'maquillaje.looks';

// Acepta solo datos válidos: una copia puede venir de otro archivo.
const hex = v => /^#[0-9a-f]{6}$/i.test(v);
function clean(item) {
  const name = String(item?.name ?? '').trim().slice(0, 30), look = {};
  let from = item?.look; if (!from || typeof from !== 'object') return null;
  if (item.v !== 2) try { from = migrate(from); } catch { return null; }
  for (const [id, t] of Object.entries(TOOLS)) {
    const v = from[id]; if (!v || id === 'manchas' || !Number.isFinite(v.intensity)) continue;
    const o = { intensity: Math.round(Math.min(100, Math.max(0, v.intensity))) };
    if (t.colors) { o.color = hex(v.color) || (id === 'base' && v.color === 'auto') ? v.color : t.start.color; }
    if (t.styles) o.style = Object.hasOwn(t.styles, v.style) ? v.style : t.start.style;
    if (t.finish) o.finish = v.finish === 'satinado' ? 'satinado' : 'mate';
    const tones = palette(id, o.style); if (tones) o.more = tones.slice(1).map((c, i) => hex(v.more?.[i]) ? v.more[i] : c);
    look[id] = o;
  }
  return name && Object.keys(look).length ? { v: 2, name, look } : null;
}
export function savedLooks() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.map(clean).filter(Boolean) : []; } catch { return []; }
}
const store = list => localStorage.setItem(KEY, JSON.stringify(list));

// Un nombre repetido reemplaza al anterior.
export function saveLook(name, look) {
  const item = clean({ v: 2, name, look }); if (!item) throw new Error('Escribe un nombre para el look.');
  store([item, ...savedLooks().filter(o => o.name !== item.name)]);
  navigator.storage?.persist?.().catch(() => {});      // pide al navegador que no lo borre
  return item;
}
export const removeLook = name => store(savedLooks().filter(o => o.name !== name));
export const backup = () => new Blob([JSON.stringify({ app: 'maquillaje', looks: savedLooks() }, null, 1)], { type: 'application/json' });
export function restore(text) {
  let list; try { list = JSON.parse(text).looks.map(clean).filter(Boolean); } catch { list = []; }
  if (!list.length) throw new Error('Ese archivo no contiene looks.');
  const names = new Set(list.map(o => o.name));
  store([...list, ...savedLooks().filter(o => !names.has(o.name))]);
  return list.length;
}
