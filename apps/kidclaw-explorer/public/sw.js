// KidClaw Explorer service worker.
// Goal: let the app open instantly and work offline for anything that
// doesn't need Gemini (home screen, library, marble run, UI shell).
// AI calls (/api/*) always go to the network -- caching those would mean
// stale or wrong answers, which isn't worth it for a couple hundred KB.

const CACHE_VERSION = 'kidclaw-v3';
const PRECACHE_URLS = ['./', './index.html', './manifest.json', './favicon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {}),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // never cache AI responses

  event.respondWith(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const cached = await cache.match(request);
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => new Response('', { status: 504, statusText: 'Offline' }));

      // Cache-first for instant loads; refresh in the background so the
      // next launch picks up new deploys.
      return cached || networkFetch;
    }),
  );
});
