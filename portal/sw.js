const CACHE_PREFIX = 'kidclaw-portal-';
const CACHE_VERSION = CACHE_PREFIX + 'v2';
const PORTAL_FILES = [
  './',
  './index.html',
  './brand/studio-icon.svg',
  './brand/studio-lockup.svg',
  './explorer/icons/icon-192.png',
  './kidatlas/icons/icon-192.png',
  './recorder-quest/icons/icon-192.png',
  './builders-bench/icons/icon-192.png',
  './heart-pocket/icons/icon-192.png',
];
const PORTAL_URLS = new Set(PORTAL_FILES.map((path) => new URL(path, self.registration.scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(PORTAL_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

// The launcher page itself is network-first, so a tablet that opened the portal
// before a new app was added still sees the new card next time it is online.
// Icons and brand art stay cache-first. Offline, everything falls back to the cache.
const PAGE_URLS = new Set(['./', './index.html'].map((path) => new URL(path, self.registration.scope).href));

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !PORTAL_URLS.has(event.request.url)) return;
  if (PAGE_URLS.has(event.request.url)) {
    event.respondWith(caches.open(CACHE_VERSION).then(async (cache) => {
      try {
        const fresh = await fetch(event.request, { cache: 'no-cache' });
        if (fresh.ok) cache.put(event.request, fresh.clone());
        return fresh;
      } catch {
        return (await cache.match(event.request)) || (await cache.match('./index.html')) || Response.error();
      }
    }));
    return;
  }
  event.respondWith(caches.open(CACHE_VERSION).then(async (cache) =>
    (await cache.match(event.request)) || fetch(event.request),
  ));
});
