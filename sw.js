const CACHE='mcflash-v3';
const FILES=['./','./index.html','./d.bin','./manifest.webmanifest','./icon-180.png','./icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
// network-first with a short timeout (so updates arrive when online), cache fallback (works offline / on slow links)
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET' || new URL(e.request.url).origin!==location.origin) return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{ if(r&&r.ok) cache.put(e.request,r.clone()); return r; });
    if(!hit) return net;
    const timeout=new Promise(res=>setTimeout(()=>res(hit),3000));
    return Promise.race([net.catch(()=>hit), timeout]);
  })());
});
