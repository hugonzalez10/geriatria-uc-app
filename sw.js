/* Uso sin señal: primero la red (máx. 4 s) y, si falla, la última copia guardada. La copia sigue cifrada. */
const C = 'geriatria-uc';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate' || e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(C), clave = new URL(e.request.url).pathname.replace(/index\.html$/, '');
    const red = fetch(e.request).then(async r => { if (r.ok) await c.put(clave, r.clone()); return r; });
    e.waitUntil(red.catch(() => {}));
    const copia = await c.match(clave);
    if (!copia) return red;
    return Promise.race([red.catch(() => copia), new Promise(s => setTimeout(() => s(copia), 4000))]);
  })());
});
