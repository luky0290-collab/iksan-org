const C = 'iksan-region-v7';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', '../assets/style.css', '../assets/app-v6.js', '../assets/logo.png', '../assets/region-icon-192.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});