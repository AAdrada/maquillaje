// Abrir y guardar a tamaño original, conservando los datos (fecha, cámara) del JPG.
import { bodyFull, isShaped, shapeFull } from './shape.js';
import { hasBody } from './body.js';
import { paintFull } from './makeup.js';

export async function openPhoto(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const info = readJpeg(bytes);
  let bitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw new Error('El navegador no pudo abrir esta foto. Si es HEIC, conviértela a JPG e inténtalo de nuevo.'); }
  if (info.width && bitmap.width * bitmap.height !== info.width * info.height)
    throw new Error('Esta foto es demasiado grande para abrirla sin reducirla en este dispositivo.');
  return { bitmap, exif: info.exif, p3: hasP3(bytes), name: file.name.replace(/\.[^.]+$/, '') || 'foto' };
}

function readJpeg(b) {
  const out = {};
  if (b[0] !== 0xFF || b[1] !== 0xD8) return out;
  let i = 2;
  while (i + 9 < b.length && b[i] === 0xFF) {
    const m = b[i + 1], len = b[i + 2] << 8 | b[i + 3];
    if (m === 0xFF) { i++; continue; }
    if (m === 0xDA || len < 2) break;
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
      out.height = b[i + 5] << 8 | b[i + 6]; out.width = b[i + 7] << 8 | b[i + 8];
    }
    if (m === 0xE1 && !out.exif && String.fromCharCode(...b.subarray(i + 4, i + 8)) === 'Exif')
      out.exif = cleanExif(b.slice(i, i + 2 + len));
    i += 2 + len;
  }
  return out;
}

// La foto ya sale derecha: orientación = 1, y se quita la miniatura vieja sin maquillaje.
function cleanExif(seg) {
  try {
    const v = new DataView(seg.buffer), t = 10, le = v.getUint16(t) === 0x4949;
    const ifd = t + v.getUint32(t + 4, le), n = v.getUint16(ifd, le);
    for (let k = 0; k < n; k++) {
      const e = ifd + 2 + k * 12;
      if (v.getUint16(e, le) === 0x0112) v.setUint16(e + 8, 1, le);
    }
    v.setUint32(ifd + 2 + n * 12, 0, le);
    return seg;
  } catch { return undefined; }
}

function hasP3(b) {
  const head = new TextDecoder('latin1').decode(b.subarray(0, 400000)).replace(/\0/g, '');
  return head.includes('Display P3');
}

export async function exportPhoto(photo, type, faces = [], body = null) {
  const { width, height } = photo.bitmap;
  const c = document.createElement('canvas'); c.width = width; c.height = height;
  const ctx = c.getContext('2d', { colorSpace: photo.p3 ? 'display-p3' : 'srgb', willReadFrequently: true });
  const tooBig = () => new Error('No hay memoria suficiente para guardar a tamaño original. No se redujo ni se guardó nada.');
  if (!ctx) throw tooBig();
  if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height); }
  ctx.drawImage(photo.bitmap, 0, 0);
  if (type === 'image/jpeg' && ctx.getImageData(width - 1, height - 1, 1, 1).data[3] !== 255) throw tooBig();
  for (const f of faces) await paintFull(ctx, photo, f);
  for (const f of faces) if (isShaped(f) && !shapeFull(ctx, f, photo.p3)) throw tooBig();
  if (body && hasBody(body) && !bodyFull(ctx, body, photo.p3)) throw tooBig();
  const blob = await new Promise(r => c.toBlob(r, type, .97));
  c.width = c.height = 0;
  if (!blob) throw tooBig();
  if (type !== 'image/jpeg' || !photo.exif) return blob;
  return new Blob([blob.slice(0, 2), photo.exif, blob.slice(2)], { type });
}
