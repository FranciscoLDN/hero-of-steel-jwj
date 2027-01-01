const CACHE='hero-of-steel-v5-chefe-veiculo-transformacao';
const FILES=['./','index.html','style.css','game.js','manifest.json','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 if(/assets-data-\d+\.js$/.test(u.pathname)){ // assets grandes: cache depois do 1o uso, offline nas proximas
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{const c=resp.clone();caches.open(CACHE).then(cc=>cc.put(e.request,c)).catch(()=>{});return resp;})));
 }else if(u.pathname.endsWith('.js')||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){ // codigo sempre fresco; cache so offline
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(cc=>cc.put(e.request,c)).catch(()=>{});return r;}).catch(()=>caches.match(e.request)));
 }else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
