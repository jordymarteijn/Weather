/* Weer: opent meteen uit de cache en ververst op de achtergrond. Weerdata gaat hier nooit doorheen. */
const C='weer-v1',SHELL=new URL('./',self.location).href;
const STATIC=['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request(SHELL,{cache:'reload'}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('weer-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
const fresh=async()=>{const r=await fetch(SHELL,{cache:'reload'});if(r.ok)await (await caches.open(C)).put(SHELL,r.clone());return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(q.mode==='navigate'&&u.href.startsWith(SHELL)){
  e.respondWith((async()=>{const hit=await caches.match(SHELL);
   if(u.searchParams.has('u')||!hit)try{return await fresh()}catch(x){return hit||Response.error()} // ?u= = net bijgewerkt: altijd de nieuwe versie
   e.waitUntil(fresh().catch(()=>{}));return hit})());return}
 if(STATIC.includes(u.hostname)||(u.href.startsWith(SHELL)&&/\.(png|webmanifest)$/.test(u.pathname)))
  e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(q);if(hit)return hit;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r})())});
