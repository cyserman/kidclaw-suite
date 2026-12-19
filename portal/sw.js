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
  './harmonica-quest/icons/icon-192.png',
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

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !PORTAL_URLS.has(event.request.url)) return;
  event.respondWith(caches.open(CACHE_VERSION).then(async (cache) =>
    (await cache.match(event.request)) || fetch(event.request),
  ));
});
