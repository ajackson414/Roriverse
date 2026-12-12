self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('roriverse-') && key !== CACHE) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

const scope = self.registration.scope;
const shell = new URL('index.html', scope).href;
const assets = new Set(FILES.map((path) => new URL(path, scope).href));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const page =
    request.mode === 'navigate' &&
    (url.origin + url.pathname === scope || url.origin + url.pathname === shell);
  if (!page && !assets.has(url.href)) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      return (await cache.match(page ? shell : request)) || fetch(request);
    }),
  );
});
