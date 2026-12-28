const V='perfumes-7', BASE=['./','index.html','style.css','data.js','frasco3d.js','app.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.hostname==='api.open-meteo.com') return;
  e.respondWith(fetch(e.request).then(r=>{ if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))} return r }).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||Response.error())) });
