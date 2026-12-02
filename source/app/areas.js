// ---------- ski areas: which area opens, and where its files come from ----------
// Inlined into <head> by pipeline/assemble.py (/*__AREAS__*/), straight after window.SKI_REGIONS (the built-in area list).
// Website: unchanged. The area list is the built-in one and an area's files load from regions/<slug>/<file>?v=<v> next to
//   the page; the offline worker (sw.js) keeps every area that has been opened.
// iOS app: no area files ship inside the app. The first time an area is opened its files are downloaded from the website
//   (AREA_BASE) and kept on the phone (Capacitor Filesystem, Library/NoCloud: kept until removed, not backed up to iCloud),
//   so it opens with no signal afterwards. The area list is the catalogue last saved on the phone, else the built-in list;
//   the trip API's `regions` (else the website's regions/catalogue.json) refreshes it in the background, so new areas
//   reach the app with no app update. A new version of a kept area downloads in the background and is used from the next
//   open; the old copy stays usable until the new one is complete.
// Only data is downloaded (JSON and base64 text, parsed with JSON.parse / atob), never code. See docs/REMOTE_AREAS.md.
(()=>{
const APP_BUILD=2;   // this app build; keep equal to APP_BUILD in pipeline/assemble.py. Areas with a higher minApp ask for an update.
const AREA_BASE='https://brennerjames4-png.github.io/SkiTrip/regions/';   // where the app downloads area files (the website)
const TRIP_API='https://br-nameless-darkness-bg308duf-tripapi.compute.c-9.eu-central-1.aws.neon.tech/';   // as in plan.js
const FILES=['region.json','data.json','hm.txt','osm_towns.json','spots.json','roads.json','patches.json','runs_official.json','lifts_official.json','forest.txt'];
// Optional files newer than the catalogue's "files" list (older app builds drop a catalogue entry naming a file they don't
// know, so the catalogue lists these under "extra"). Downloads ask for them even when the catalogue doesn't name them (the
// trip API serves "files" only); a 404, a failed download or a copy that doesn't parse just leaves it out (the run card
// then shows its own estimate), it never stops the area downloading. See pipeline/assemble.py EXTRA_FILES.
const EXTRA=['run_facts.json','slope.json'];
const SLUG=/^[a-z0-9_][a-z0-9-]{1,62}$/,VER=/^[0-9a-f]{6,64}$/;
const C=window.Capacitor,NATIVE=!!(C&&C.isNativePlatform&&C.isNativePlatform());
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const BUILT=window.SKI_REGIONS.map(r=>Object.assign({},r,{bytes:r.bytes||Object.values(r.sizes||{}).reduce((a,b)=>a+b,0)}));
const usable=e=>!!e&&(e.minApp||1)<=APP_BUILD;
const emit=(type,detail)=>{try{window.dispatchEvent(new CustomEvent('skiareas',{detail:Object.assign({type},detail)}))}catch(e){}};

// A catalogue entry from the server ({slug, v, files:[{name, bytes}], bytes, hidden, minApp, sort, region}) checked and
// turned into the same shape as a built-in entry (region.json fields plus v, files, sizes, bytes). Anything unexpected
// (an unknown file name, a slug or version that isn't plain, a missing region) drops the entry.
function clean(e){
 if(!e||typeof e!=='object'||!SLUG.test(e.slug||'')||!VER.test(e.v||'')||!e.region||typeof e.region!=='object'||Array.isArray(e.region)||!Array.isArray(e.files))return null;
 const sizes={};for(const f of e.files){if(!f||!FILES.includes(f.name)||!(f.bytes>=0))return null;sizes[f.name]=+f.bytes}
 if(Array.isArray(e.extra))for(const f of e.extra)if(f&&EXTRA.includes(f.name)&&f.bytes>=0)sizes[f.name]=+f.bytes;
 if(!sizes['data.json']||!sizes['hm.txt']||typeof e.region.name!=='string')return null;
 return Object.assign({},e.region,{slug:e.slug,v:e.v,files:[...FILES,...EXTRA].filter(f=>f!=='region.json'&&f in sizes),sizes,bytes:Object.values(sizes).reduce((a,b)=>a+b,0),
  hidden:!!e.hidden,minApp:Math.max(1,parseInt(e.minApp,10)||1),sort:+e.sort||0,remote:true})}
// The area list: the website always uses its built-in list (it is published together with the files). The app lays the
// last saved catalogue over the built-in list, by slug; built-in areas the catalogue doesn't name stay.
function merged(){if(!NATIVE)return BUILT;let saved=[];try{saved=(JSON.parse(ls.get('urc_catalogue')||'null')||{}).regions||[]}catch(e){}
 const by=new Map(BUILT.map(r=>[r.slug,r]));for(const r of saved.map(clean))if(r)by.set(r.slug,r);
 const L=[...by.values()],d=L.find(r=>r.default);return L.sort((a,b)=>(b===d)-(a===d)||(!!a.hidden-!!b.hidden)||((a.sort||0)-(b.sort||0)))}
window.SKI_REGIONS=merged();
const bySlug=s=>s&&window.SKI_REGIONS.find(r=>r.slug===s);
let last=ls.get('urc_region');
const asked=bySlug(new URLSearchParams(location.search).get('region'));
// in the app an area switched off (hidden) since it was last opened doesn't reopen by itself (asking with ?region still can)
const okLast=e=>usable(e)&&(!NATIVE||!e.hidden||/[?&]dev=1\b/.test(location.search));
const reg=(usable(asked)&&asked)||(okLast(bySlug(last))&&bySlug(last))||window.SKI_REGIONS.find(r=>!r.hidden&&usable(r))||window.SKI_REGIONS[0];
window.SKI_REGION=reg;

// Turns an area's files into what the map script reads (window.__RG). get(f) gives a file's text.
function build(r,get){const opt=(f,d,text)=>r.files.includes(f)?get(f).then(t=>text?t:JSON.parse(t)):Promise.resolve(d);
 return Promise.all([get('data.json').then(JSON.parse),get('hm.txt'),opt('osm_towns.json',{boxes:[],names:[],B:[],R:[],A:[]}),opt('spots.json',[]),opt('roads.json',{}),opt('patches.json',{}),opt('runs_official.json',{}),opt('lifts_official.json',{}),opt('forest.txt',null,1),
  opt('run_facts.json',null).catch(()=>null),   // run facts are a nice-to-have: a bad copy never stops the map opening
  opt('slope.json',null).catch(()=>null)])   // so is the slope overlay (Advanced Plus): without it the overlay is just unavailable
  .then(([data,hm,osm,spots,roads,patches,runsOff,liftsOff,forest,runFacts,slope])=>({region:r,data,hm:hm.trim(),osm,spots,roads,patches,runsOff,liftsOff,forest:forest&&forest.trim(),runFacts,slope}))}

// ---------- website: files next to the page, one retry after a second for a dropped request on a weak connection ----------
function webLoad(r){const get=(f,again)=>fetch('regions/'+r.slug+'/'+f+'?v='+r.v).then(x=>{if(!x.ok)throw new Error(f+' '+x.status);return x.text()}).catch(e=>{if(again)throw e;return new Promise(ok=>setTimeout(ok,1000)).then(()=>get(f,1))});
 return build(r,f=>get(f))}

// ---------- app: kept on the phone ----------
// Storage: Capacitor Filesystem (Library/NoCloud). If the native plugin is missing (an app built before it was added),
// IndexedDB instead, so areas still download; iOS may clear that under storage pressure, the Filesystem copy it doesn't.
const FS=NATIVE&&C.isPluginAvailable&&C.isPluginAvailable('Filesystem')&&C.Plugins&&C.Plugins.Filesystem;
const DIR='LIBRARY_NO_CLOUD';
const store=FS?{kind:'filesystem',
 read:p=>FS.readFile({path:p,directory:DIR,encoding:'utf8'}).then(r=>r.data),
 write:(p,data)=>FS.writeFile({path:p,data,directory:DIR,encoding:'utf8',recursive:true}),
 rm:p=>FS.rmdir({path:p,directory:DIR,recursive:true}).catch(()=>{}),
 list:p=>FS.readdir({path:p,directory:DIR}).then(r=>(r.files||[]).map(f=>typeof f==='string'?f:f.name)).catch(()=>[])}:(()=>{
 let dbp=null;const db=()=>dbp||(dbp=new Promise((ok,no)=>{const q=indexedDB.open('skitrip-areas',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}));
 const tx=(mode,fn)=>db().then(d=>new Promise((ok,no)=>{const t=d.transaction('f',mode),s=t.objectStore('f');let out;Promise.resolve(fn(s,v=>out=v));t.oncomplete=()=>ok(out);t.onerror=t.onabort=()=>no(t.error)}));
 const keys=p=>tx('readonly',(s,set)=>{const q=s.getAllKeys();q.onsuccess=()=>set(q.result.filter(k=>k.startsWith(p+'/')))});
 return {kind:'indexeddb',
  read:p=>tx('readonly',(s,set)=>{const q=s.get(p);q.onsuccess=()=>set(q.result)}).then(v=>{if(v==null)throw new Error('not found: '+p);return v}),
  write:(p,data)=>tx('readwrite',s=>s.put(data,p)),
  rm:p=>keys(p).then(K=>tx('readwrite',s=>K.forEach(k=>s.delete(k)))).catch(()=>{}),
  list:p=>keys(p).then(K=>[...new Set(K.map(k=>k.slice(p.length+1).split('/')[0]))]).catch(()=>[])}})();
// Which areas are kept, and which version: areas/index.json ({slug: {v, bytes, at}}), mirrored in localStorage
// (urc_area_dl) so the picker can draw at once. Each copy is areas/<slug>/<v>/<file> plus manifest.json.
let IDX=null;
const mirror=()=>{try{return JSON.parse(ls.get('urc_area_dl')||'{}')||{}}catch(e){return {}}};
const index=()=>IDX||(IDX=store.read('areas/index.json').then(JSON.parse).catch(()=>({})).then(x=>{ls.set('urc_area_dl',JSON.stringify(x));return x}));
async function saveIndex(x){IDX=Promise.resolve(x);ls.set('urc_area_dl',JSON.stringify(x));await store.write('areas/index.json',JSON.stringify(x))}
async function readCopy(slug,v){const m=JSON.parse(await store.read(`areas/${slug}/${v}/manifest.json`)),dir=`areas/${slug}/${v}/`;
 const region=JSON.parse(await store.read(dir+'region.json'));if(region.slug!==slug)throw new Error('kept copy does not match '+slug);
 const r=Object.assign({},region,{v:m.v,files:m.files.filter(f=>f!=='region.json'),sizes:m.sizes,bytes:m.bytes});
 return build(r,f=>store.read(dir+f))}

const busy={},progress={};
const HTTP=NATIVE&&C.Plugins&&C.Plugins.CapacitorHttp;
const nativeText=url=>HTTP?HTTP.get({url,responseType:'text'}).then(r=>{if(r.status<200||r.status>299)throw new Error(url+' '+r.status);return typeof r.data==='string'?r.data:JSON.stringify(r.data)}):Promise.reject(new Error('no native http'));
const offlineErr=(slug,e)=>Object.assign(new Error('offline'),{offline:true,slug,cause:e});
// Download an area's current version (from the area list) and keep it. Resolves with the version kept.
function download(slug,onp){if(busy[slug])return busy[slug];
 const e=bySlug(slug);if(!e)return Promise.reject(new Error('unknown area '+slug));
 if(!usable(e))return Promise.reject(Object.assign(new Error('needs a newer app'),{tooNew:true}));
 const names=['region.json',...e.files.filter(f=>!EXTRA.includes(f))],total=e.bytes||1;let got=0;
 const tick=()=>{progress[slug]={got,total};if(onp)onp(got,total);emit('progress',{slug,got,total})};
 const one=async(f,maybe)=>{const url=AREA_BASE+slug+'/'+f+'?v='+e.v;let res;
  try{res=await fetch(url,{cache:'no-store'});if(maybe&&!res.ok)return null}catch(x){if(maybe)return null;
   // the web view's fetch failed: try the app's native HTTP once (no CORS or mixed-content rules, e.g. a test build's
   // plain-http Mac server) before calling it offline
   const t=await nativeText(url).catch(()=>null);if(t==null)throw offlineErr(slug,x);got+=t.length;tick();return t}
  if(!res.ok)throw new Error(f+' '+res.status);
  if(!res.body||!res.body.getReader){const t=await res.text();got+=t.length;tick();return t}
  const rd=res.body.getReader(),parts=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got+=value.length;tick()}
  const all=new Uint8Array(n);let o=0;for(const p of parts){all.set(p,o);o+=p.length}return new TextDecoder().decode(all)};
 const run=(async()=>{if(navigator.onLine===false)throw offlineErr(slug);tick();
  const T={};for(const f of names)T[f]=await one(f);
  for(const f of EXTRA){const t=await one(f,1).catch(()=>null);let ok=t!=null;try{if(ok&&f.endsWith('.json'))JSON.parse(t)}catch(x){ok=false}
   if(ok){T[f]=t;names.push(f)}}
  // only data: every JSON file must parse, region.json must be this area's, the heightmap must be base64 text
  for(const f of names)if(f.endsWith('.json'))JSON.parse(T[f]);
  const region=JSON.parse(T['region.json']);if(!region||region.slug!==slug)throw new Error('region.json is not '+slug);
  if(!/^[A-Za-z0-9+/=\s]+$/.test(T['hm.txt'])||(T['forest.txt']!=null&&!/^[A-Za-z0-9+/=\s]+$/.test(T['forest.txt'])))throw new Error('heightmap is not base64');
  const dir=`areas/${slug}/${e.v}/`,sizes={};for(const f of names){await store.write(dir+f,T[f]);sizes[f]=T[f].length}
  const bytes=Object.values(sizes).reduce((a,b)=>a+b,0);
  await store.write(dir+'manifest.json',JSON.stringify({slug,v:e.v,files:names,sizes,bytes,at:Date.now()}));
  const x=Object.assign({},await index());x[slug]={v:e.v,bytes,at:Date.now()};await saveIndex(x);
  // the new copy is complete: older versions of this area go (a map open now already has its data in memory)
  for(const old of await store.list('areas/'+slug))if(old!==e.v)await store.rm(`areas/${slug}/${old}`);
  return e.v})();
 busy[slug]=run.finally(()=>{delete busy[slug];delete progress[slug];emit('change',{slug})});return busy[slug]}
async function remove(slug){const x=Object.assign({},await index());delete x[slug];await saveIndex(x);await store.rm('areas/'+slug);emit('change',{slug})}

// Open an area in the app: the kept copy if there is one (and fetch a newer version in the background for next time),
// else download it now, with progress on the loading screen.
async function appLoad(r){const x=await index(),have=x[r.slug];
 if(have){try{const rg=await readCopy(r.slug,have.v);if(have.v!==r.v&&usable(r))setTimeout(()=>download(r.slug).catch(()=>{}),4000);return rg}
  catch(e){console.warn('SkiTrip: the kept copy of',r.slug,'could not be read; downloading it again',e)}}
 const L=()=>document.getElementById('load');
 await download(r.slug,(got,total)=>{const l=L();if(l)l.textContent='Downloading the '+(r.shortName||r.name)+' map… '+Math.min(99,Math.round(got/total*100))+'%'});
 const y=await index();return readCopy(r.slug,y[r.slug].v)}

// Refresh the area list from the server (app only, in the background): the trip API's catalogue, else the website's
// regions/catalogue.json (for a trip API that doesn't serve it yet). Then kept areas with a newer version update.
// A trip API that answers the old way (entries with no v / files / region, as before migration 008) gives nothing usable
// here, so the app falls back to catalogue.json, and with neither it keeps the list it has (saved, else built-in).
// Resolves with {ok, added:[area names], updated:[slugs], reload} or {ok:false, offline} (no server reached) / {ok:false}.
// `fresh` (the Refresh button) skips the 5-minute cache on catalogue.json. Website: the area list comes with the page, so
// it compares the page's list with catalogue.json and asks for a reload (`reload`) when an area was added or changed.
let REFRESHING=null;
const shown=r=>!r.hidden||/[?&]dev=1\b/.test(location.search)||ls.get('urc_dev')==='1';
function refresh(fresh){return REFRESHING||(REFRESHING=doRefresh(fresh).finally(()=>{REFRESHING=null}))}
async function doRefresh(fresh){const take=list=>{const ok=(Array.isArray(list)?list:[]).filter(e=>clean(e));return ok.length?ok:null};let list=null,net=false;
 if(navigator.onLine===false)return {ok:false,offline:true};
 const before=new Map(window.SKI_REGIONS.map(r=>[r.slug,r.v]));
 const diff=L=>{const added=[],updated=[];for(const r of L.map(clean).filter(Boolean)){if(!before.has(r.slug)){if(shown(r)&&usable(r))added.push(r.name)}else if(before.get(r.slug)!==r.v)updated.push(r.slug)}return {added,updated}};
 if(!NATIVE){try{const res=await fetch('regions/catalogue.json?t='+Date.now(),{cache:'no-store'});net=true;if(res.ok)list=take((await res.json()).regions)}catch(e){}
  if(!list)return {ok:false,offline:!net};
  const d=diff(list);return Object.assign({ok:true,reload:!!(d.added.length||d.updated.length)},d)}
 try{const res=await fetch(TRIP_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'regions'})});net=true;
  if(res.ok){const j=await res.json();list=take([...(Array.isArray(j.regions)?j.regions:[]),...(Array.isArray(j.hidden)?j.hidden:[])])}}catch(e){}
 if(!list){const url=AREA_BASE+'catalogue.json?t='+(fresh?Date.now():Math.floor(Date.now()/3e5));
  try{const res=await fetch(url,fresh?{cache:'no-store'}:{});net=true;if(res.ok)list=take((await res.json()).regions)}catch(e){try{list=take(JSON.parse(await nativeText(url)).regions);net=true}catch(x){}}}
 if(!list)return {ok:false,offline:!net};
 const {added}=diff(list),updated=[];
 ls.set('urc_catalogue',JSON.stringify({at:Date.now(),regions:list}));window.SKI_REGIONS=merged();emit('change',{catalogue:true});
 const x=await index();for(const s of Object.keys(x)){const e=bySlug(s);if(e&&e.v!==x[s].v&&usable(e))await download(s).then(()=>updated.push(s),()=>{})}
 return {ok:true,added,updated,reload:false}}

const fmtMB=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
window.SkiAreas={NATIVE,APP_BUILD,AREA_BASE,storage:NATIVE?store.kind:'website',usable,download,remove,refresh,fmtMB,
 // {kept, v, bytes, busy:{got,total}|null} for the picker (from the localStorage mirror, so it is instant)
 status:s=>{const m=mirror()[s];return {kept:!!m,v:m&&m.v,bytes:m&&m.bytes,busy:progress[s]||(busy[s]?{got:0,total:1}:null)}},
 kept:()=>Object.keys(mirror()),index};
window.__RG_P=NATIVE?appLoad(reg):webLoad(reg);
window.__RG_P.catch(()=>{});
// the app refreshes its area list once the map has started (or failed to), so the first download isn't slowed down
if(NATIVE)window.__RG_P.then(()=>1,()=>1).then(()=>setTimeout(()=>refresh().catch(()=>{}),1500));
})();
