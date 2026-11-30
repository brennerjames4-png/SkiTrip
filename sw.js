// SkiTrip offline support: the map opens with weak or no signal on the mountain.
// Pages: network first (always fresh when online), cached copy when offline.
// Libraries, fonts and icons: cache first. The trip API is never cached here (the app keeps its own plan cache).
const CACHE='skitrip-v1';
const PRECACHE=['./','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.hostname.endsWith('neon.tech'))return;
 // only the map itself is cached as the offline page (not e.g. strava-callback.html or privacy.html)
 if(r.mode==='navigate'){const root=/\/(index\.html)?$/.test(u.pathname);e.respondWith(fetch(r).then(res=>{if(root&&res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put('./',c))}return res}).catch(()=>caches.match('./')));return}
 if(u.origin===location.origin||/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)){
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res})))}});
