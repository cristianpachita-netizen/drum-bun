// Service worker: face aplicația instalabilă pe telefon și o deschide și fără semnal
// (ultima versiune descărcată). Întâi rețeaua, ca actualizările să apară imediat; cache doar ca rezervă.
// Nu atinge /api/ (planuri, conturi, poze) și nici cererile care nu sunt GET.
const CACHE = 'drum-bun-v13';
const SHELL = ['/', '/translations.js', '/i18n-account.js', '/i18n-prices.js', '/i18n-tolls.js',
  '/i18n-citybreak.js', '/i18n-mobile.js', '/i18n-route.js', '/i18n-safety.js', '/i18n-wish.js', '/route-key.js', '/manifest.webmanifest', '/icons/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('/') : Response.error())))
  );
});
