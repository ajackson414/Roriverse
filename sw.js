const CACHE = 'roriverse-v9-20261212-starlight';
const FILES = ['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./aisy.webp'];
self.addEventListener('install', e => {e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));});
self.addEventListener('activate', e => {e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('roriverse-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => {if(r.ok) {const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)).catch(() => {});} return r;}).catch(() => caches.match('./index.html')));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
