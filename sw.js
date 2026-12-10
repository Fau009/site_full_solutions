/* Full Solutions — service worker (cache leve, offline básico) */
const CACHE = 'fs-site-v14';
const ASSETS = [
  './',
  './index.html',
  './produto.html',
  './portfolio.html',
  './sobre.html',
  './quem-somos.html',
  './contato.html',
  './css/styles.css',
  './js/main.js',
  './marca/simbolo-preto.png',
  './marca/simbolo-branco.png',
  './marca/favicon.png',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Rede primeiro (sempre a versão mais nova do site); cache só como reserva offline.
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
