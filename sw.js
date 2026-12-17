/* Página e fotografias guardadas após a primeira visita online. */
const VERSION='maceio-v4-2026-12-17';
const SHELL=['./','./index.html','./manifest.webmanifest',
  './assets/sereia.webp','./assets/ipioca.webp','./assets/frances.webp',
  './assets/pajucara.webp','./assets/paripueira.webp',
  './assets/barra.webp','./assets/sonho.webp'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([
    caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('maceio-')&&key!==VERSION).map(key=>caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  if(new URL(req.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cached=await caches.match(req);if(cached)return cached;
    try{const r=await fetch(req);if(r.ok){const c=await caches.open(VERSION);await c.put(req,r.clone());}return r;}
    catch(err){return req.mode==='navigate'?await caches.match('./index.html')||Response.error():Response.error();}
  })());
});
