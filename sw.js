// SportText360 service worker. Sube VERSION a la vez que en app.js y ?v= en index.html.
const VERSION='v15',CACHE='sporttext360-'+VERSION,V='?v='+VERSION.slice(1);
const CORE=['./','app.css'+V,'motor.js'+V,'avisos.js'+V,'app.js'+V,'aviso360.js'+V,'guia.js'+V,'novedades.json','eventos.json','manifest.webmanifest','icon.svg','icon-192.png','fonts/plex-400.woff2','fonts/plex-600.woff2','fonts/plex-mono-500.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>null)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sporttext360-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Primero la red, y la copia guardada si no hay cobertura
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // Botón Actualizar: solo la red, para no dar por nueva la copia guardada
  if(r.cache==='reload'){e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put(r.url,c))}return x}));return}
  e.respondWith(fetch(r.mode==='navigate'?r.url:r,{cache:'no-cache'}).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put(r.mode==='navigate'?'./':r,c))}return x}).catch(()=>caches.match(r.mode==='navigate'?'./':r)))});
// Avisos push
const ruta=u=>/^\/(#[0-9a-f]{6})?$/.test(u)?u:'/';
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(String(d.title||'SportText360').slice(0,140),{body:String(d.body||'').slice(0,300),tag:String(d.tag||'st360').slice(0,60),icon:'icon-192.png',lang:'es',data:{url:ruta(d.url)}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(ruta(e.notification.data&&e.notification.data.url),self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{for(const c of l)if('focus'in c){try{const w=await c.focus();await w.navigate(u);return}catch(x){}}return self.clients.openWindow(u)}))});
