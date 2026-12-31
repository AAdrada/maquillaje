// Servidor local de prueba: node tools/servir.mjs [--red]
// Con --red también se puede abrir desde un celular en el mismo wifi.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = 8123;
const red = process.argv.includes('--red');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg' };

http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(root, p);
    const rel = path.relative(root, file);
    // No servir nada fuera de la app, ni carpetas ocultas ni fotos.
    if (rel.startsWith('..') || rel.startsWith('.') || rel.startsWith('fotos-prueba')) throw 0;
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch { res.writeHead(404); res.end('No encontrado'); }
}).listen(port, red ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`En este computador: http://localhost:${port}`);
  if (red) for (const i of Object.values(os.networkInterfaces()).flat())
    if (i.family === 'IPv4' && !i.internal) console.log(`En el celular: http://${i.address}:${port}`);
});
