/* Offline support: network-first updates, cached fallback. */
const VERSION = 'maceio-v7-2026-12-17-network-first';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './assets/sereia.webp', './assets/ipioca.webp', './assets/frances.webp',
  './assets/pajucara.webp', './assets/paripueira.webp', './assets/barra.webp',
  './assets/sonho.webp', './assets/tabuba.webp', './assets/saco_provisorio.webp',
  './assets/garca_palmeiras.webp', './assets/garca_aerea.webp',
  './assets/mirante_gunga.webp'
];
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith('maceio-') && key !== VERSION)
        .map(key => caches.delete(key))
    )),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      // Prefer fresh HTML and images when online. Save successes for offline use.
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(VERSION);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      // Offline: serve previously cached files.
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return (await caches.match('./index.html')) || Response.error();
      }
      return Response.error();
    }
  })());
});
