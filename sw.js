// Permite usar la app sin internet. Lo propio se actualiza solo; MediaPipe se guarda una vez.
const APP = 'app-v7', LIB = 'mediapipe-1.5.0';
const app = ['./', 'css/app.css', 'js/app.js', 'js/detect.js', 'js/looks.js', 'js/makeup.js', 'js/template.js', 'js/photo.js', 'js/shape.js', 'js/body.js', 'js/icons.js', 'js/thumbs.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
const lib = ['vision_bundle.js', 'vision_wasm_internal.js', 'vision_wasm_internal.wasm', 'face_landmarker.task'].map(f => 'vendor/mediapipe/' + f);

self.addEventListener('install', e => e.waitUntil((async () => {
  await (await caches.open(APP)).addAll(app);
  const c = await caches.open(LIB);
  for (const u of lib) if (!await c.match(u)) await c.add(u);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if ((k.startsWith('app-') || k.startsWith('mediapipe-')) && k !== APP && k !== LIB) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const isLib = u.pathname.includes('/vendor/'), c = await caches.open(isLib ? LIB : APP);
    if (isLib) { const hit = await c.match(e.request); if (hit) return hit; }
    try {
      const r = await fetch(e.request);
      if (r.ok) await c.put(e.request, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return hit; throw err;
    }
  })());
});
