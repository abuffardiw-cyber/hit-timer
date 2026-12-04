const C='hiit-timer-v2';
const LOCAL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
const CDN=['https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js','https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js','https://cdn.jsdelivr.net/npm/htm@3.1.1/dist/htm.umd.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(LOCAL.map(u=>new Request(u,{cache:'reload'}))),...CDN.map(u=>fetch(u).then(r=>c.put(u,r)).catch(()=>{}))])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const rq=e.request;
  if(rq.method!=='GET')return;
  const u=new URL(rq.url);
  const page=rq.mode==='navigate'||(u.origin===location.origin&&(u.pathname.endsWith('/')||u.pathname.endsWith('index.html')));
  const save=r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(rq,cp))}return r};
  if(page){
    // Pagina: primero red (para ver actualizaciones), si no hay internet usa la copia guardada
    e.respondWith(fetch(rq,{cache:'no-cache'}).then(save).catch(()=>caches.match(rq,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(rq,{ignoreSearch:true}).then(hit=>hit||fetch(rq).then(save)));
});
