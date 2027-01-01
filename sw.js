// SportText360 service worker. Sube VERSION a la vez que en app.js y ?v= en index.html.
const VERSION='v10',CACHE='sporttext360-'+VERSION,V='?v='+VERSION.slice(1);
const CORE=['./','app.css'+V,'motor.js'+V,'app.js'+V,'aviso360.js'+V,'guia.js'+V,'novedades.json','eventos.json','manifest.webmanifest','icon.svg','icon-192.png','fonts/plex-400.woff2','fonts/plex-600.woff2','fonts/plex-mono-500.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>null)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sporttext360-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Primero la red, y la copia guardada si no hay cobertura
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // Botón Actualizar: solo la red, para no dar por nueva la copia guardada
  if(r.cache==='reload'){e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put(r.url,c))}return x}));return}
  e.respondWith(fetch(r.mode==='navigate'?r.url:r,{cache:'no-cache'}).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put(r.mode==='navigate'?'./':r,c))}return x}).catch(()=>caches.match(r.mode==='navigate'?'./':r)))});
