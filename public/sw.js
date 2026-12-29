// Permite abrir sem internet: busca a versão nova na rede e, se não conseguir em 3 segundos, usa a guardada.
const CACHE = 'gastos-v4';
const FILES = ['/', '/theme.js', '/app.js', '/dividas.js', '/db.js', '/news.js', '/cofre.js', '/style.css', '/manifest.webmanifest', '/icon-192.png'];
const WAIT = 3000;
let slowUntil = 0;
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !FILES.includes(url.pathname)) return;
  const net = fetch(e.request);
  const store = net.then((r) => { if (!r.ok) return; const copy = r.clone(); return caches.open(CACHE).then((c) => c.put(url.pathname, copy)); });
  e.waitUntil(store.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.match(url.pathname);
    if (!saved) return net.catch(() => Response.error());
    // Sinal fraco: depois da primeira demora, os outros arquivos da página também vêm do aparelho, para não misturar versões.
    if (Date.now() < slowUntil) return saved;
    const r = await Promise.race([net.catch(() => null), new Promise((ok) => { setTimeout(ok, WAIT); })]);
    if (r) return r;
    slowUntil = Date.now() + 10000;
    return saved;
  })());
});
