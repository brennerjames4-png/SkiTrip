// SkiTrip offline support: the map opens with weak or no signal on the mountain.
// Pages: network first (always fresh when online), cached copy when offline.
// Libraries, fonts, icons and ski-area files: cache first. An area's files (regions/<slug>/<file>?v=<version>) are cached the
// first time that area is opened; the page asks for a new version only when the data changed, and older versions of the
// same file are dropped then. The trip API is never cached here (the app keeps its own plan cache).
const CACHE='skitrip-v2';
const PRECACHE=['./','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// a new version of an area file replaces the old one in the cache
const dropOld=(c,u)=>c.keys().then(ks=>Promise.all(ks.filter(k=>{const o=new URL(k.url);return o.pathname===u.pathname&&o.search!==u.search}).map(k=>c.delete(k))));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.hostname.endsWith('neon.tech'))return;
 // the area list check (Map › All ski areas › Refresh) always goes to the network and isn't kept
 if(/\/regions\/catalogue\.json$/.test(u.pathname))return;
 // only the map itself is cached as the offline page (not e.g. strava-callback.html or privacy.html)
 if(r.mode==='navigate'){const root=/\/(index\.html)?$/.test(u.pathname);e.respondWith(fetch(r).then(res=>{if(root&&res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put('./',c))}return res}).catch(()=>caches.match('./')));return}
 if(u.origin===location.origin||/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)){
  const area=u.origin===location.origin&&/\/regions\/[^/]+\/[^/]+$/.test(u.pathname);
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(x=>(area?dropOld(x,u):Promise.resolve()).then(()=>x.put(r,c)))}return res})))}});
