// Tiene una copia dell'app sul dispositivo: si apre anche offline e si aggiorna in sottofondo.
const V='finanze-3',FILE=['./','index.html','config.js','archivio.js','manifest.webmanifest','lib/firebase-app.js','lib/firebase-auth.js','lib/firebase-firestore.js','font/display.woff2','font/text.woff2','icone/192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('finanze-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(async c=>{const k=r.mode==='navigate'?'./':r,h=await c.match(k),n=fetch(r.mode==='navigate'?'./':r,{cache:'no-cache'}).then(x=>{if(x.ok)c.put(k,x.clone());return x});if(h){e.waitUntil(n.catch(()=>{}));return h}return n}))});
