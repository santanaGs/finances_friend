// Permite abrir sem internet: busca a versão nova na rede e, se não conseguir, usa a guardada.
const CACHE = 'gastos-v4';
const FILES = ['/', '/theme.js', '/app.js', '/db.js', '/news.js', '/cofre.js', '/style.css', '/manifest.webmanifest', '/icon-192.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !FILES.includes(url.pathname)) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(url.pathname, copy))); }
    return r;
  }).catch(async () => (await caches.match(url.pathname)) || Response.error()));
});
