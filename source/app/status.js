// ---------- live lift and slope status ----------
// Inlined by pipeline/assemble.py (placeholder /*__STATUS__*/, after strava.js, before ui.js), so it shares the map's scope
// (runs, liftObjs, routeFocus, LIVE, italyNow, REG) and plan.js's (api, NAT, lsGet/lsSet).
// Each area names its source in region.json (live: {adapter, ...}); an adapter is {fetch, parse, match}:
//   fetch(cfg) -> rows: the lift company's real-time tables, parsed      parse(page) -> rows
//   match(rows) -> {lifts, runs, counts}: rows matched to our lift and run indices
// Rows: {kind:'lifts'|'slopes', area (the source's own area id), no, name, open, hrs, h (lifts: 'base - top mt.')}.
//   iPhone app: fetched straight from the source with the native HTTP plugin (no browser cross-site limits), the trip API as backup.
//   Website: the trip API's lift_status action (db/api/index.mjs) with {region}; the released API has no region parameter and
//   always answers for Campiglio, so a reply for another area is ignored.
// Rows the map doesn't have (fun parks, magic carpets, the zip line) are ignored; runs the source doesn't list keep the season
// calendar. The last reading is kept on the phone for the same day, so the map is right even offline.
// Effects: closed runs and lifts stay on the map almost fully faded (routeFocus in mapfx.js), directions go around them
// (route() in template.html), cards and the Runs / Lifts lists say Open now / Closed today, with an Open / Closed filter.
const LIVE_KEY=RKEY('urc_live'),LIVE_EVERY=10*60e3;
// The trip API only answers origins it accepts (the live site and the local preview on :8765), so other local test servers
// don't log refused requests.
const LIVE_SERVER=/github\.io$/.test(location.hostname)||location.port==='8765';
// a closing time at or before the opening one is after midnight ("07:00 - 01:00": the Lech–Oberlech village cable car)
const liveTo=hr=>{const f=+hr[1]*60+ +hr[2],t=+hr[3]*60+ +hr[4];return(t<=f?t+1440:t)*60};
const liveNrm=s=>(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const LIVE_CFG=REG.live||null;

// ---------- ski.it (Campiglio: Funivie Madonna di Campiglio, which also runs Pinzolo and Folgarida–Marilleva) ----------
// https://www.ski.it/en/info-live/lift-status and /slopes. Each row has the lift or slope number, name, open/closed, opening
// hours, season dates and (lifts) base and top height. cfg.areaMap: ski.it table number -> our season area.
// Matching: lifts by base and top height (within 30 m) plus name; slopes by area + piste number (a number the feed lists
// only once is trusted on its own), else name in the same area.
const skiit={
 parse(html){const doc=new DOMParser().parseFromString(html,'text/html'),out=[];
  doc.querySelectorAll('table.default-table[id^="tb-"]').forEach(tb=>{const m=tb.id.match(/^tb-(lifts|slopes)-.*-(\d)$/);if(!m)return;
   const heads=[...tb.querySelectorAll('thead td')].map(td=>td.textContent.replace(/\s+/g,' ').trim().toLowerCase()),col=k=>heads.findIndex(h=>h.startsWith(k));
   const cN=col('n.'),cName=col(m[1]==='lifts'?'lift name':'slope name'),cSt=col('status'),cH=col('hours'),cAlt=col('top and base');
   tb.querySelectorAll('tr.tr-data').forEach(tr=>{const td=[...tr.children].map(c=>c.textContent.replace(/\s+/g,' ').trim()),st=tr.querySelector('[data-state]');
    out.push({kind:m[1],area:+m[2],no:cN>=0?td[cN]:'',name:cName>=0?td[cName]:'',open:st?st.getAttribute('data-state')==='1':/^open/i.test(td[cSt]||''),hrs:cH>=0?td[cH]:'',h:cAlt>=0?td[cAlt]:''})})});
  return out},
 async fetch(cfg){const H=NAT&&window.Capacitor.Plugins.CapacitorHttp;
  if(H){try{const pages=await Promise.all(cfg.urls.map(url=>H.get({url,headers:{'Accept-Language':'en'},responseType:'text'})));
    const items=pages.flatMap(p=>skiit.parse(typeof p.data==='string'?p.data:''));if(items.length>=(cfg.minItems||1))return items}catch(e){}
   const r=await postNative({action:'lift_status',region:REG.slug});return liveRows(r)}
  if(!LIVE_SERVER)throw new Error('no live source on the website yet');return liveRows(await api('lift_status',{region:REG.slug}))},
 match(items,cfg){const lifts=new Map(),rs=new Map(),c={lifts:[0,0],slopes:[0,0],unmatched:[]},am=cfg.areaMap||{};
  items.filter(x=>x.kind==='lifts').forEach(x=>{const h=(x.h.match(/\d+/g)||[]).map(Number),xn=liveNrm(x.name);let best=-1,bs=1e9;
   liftObjs.forEach((o,i)=>{const L=o.L,nm=liveNrm(L.n);let sc=h.length>=2?Math.abs(L.zb-h[0])+Math.abs(L.zt-h[1]):200;if(xn&&(nm===xn||nm.includes(xn)||xn.includes(nm)))sc-=40;if(sc<bs){bs=sc;best=i}});
   if(best<0||bs>30){c.unmatched.push(x.name);return}
   c.lifts[1]++;if(x.open)c.lifts[0]++;
   const hr=x.hrs.match(/(\d{1,2})[:.](\d\d)\s*-\s*(\d{1,2})[:.](\d\d)/),v={open:x.open,hrs:x.hrs,from:hr?(+hr[1]*60+ +hr[2])*60:null,to:hr?liveTo(hr):null};
   const prev=lifts.get(best);if(!prev||x.open)lifts.set(best,v)});   // listed twice (the Pinzolo link): open wins
  const S=items.filter(x=>x.kind==='slopes'),byKey=new Map(),byNo=new Map(),nNo=new Map();
  S.forEach(x=>{if(!x.no)return;const k=am[x.area]+'|'+x.no;if(!byKey.has(k))byKey.set(k,x);if(!byNo.has(x.no))byNo.set(x.no,x);nNo.set(x.no,(nNo.get(x.no)||0)+1)});
  const used=new Set();
  runs.forEach(o=>{const r=o.r,ar=areaOf(r.a),no=r.no!=null&&r.no!==''?String(r.no):null;let x=no?byKey.get(ar+'|'+no)||(nNo.get(no)===1?byNo.get(no):null):null;
   if(!x&&r.n){const rn=liveNrm(r.n);x=S.find(s=>liveNrm(s.name)===rn&&am[s.area]===ar)}
   if(x){rs.set(o.i,{open:x.open});used.add(x)}});
  S.forEach(x=>{if(!used.has(x))return;c.slopes[1]++;if(x.open)c.slopes[0]++});
  return{lifts,runs:rs,counts:c}}};
// ---------- helpers for the adapters below (their parsers are in live_parsers.js, shared with the trip API) ----------
// Every source is read at most once per LIVE_EVERY per area: the trip API caches per area, and the app keeps its last
// reading (with its time) on the phone and doesn't fetch again before that (liveRefresh).
const liveV=x=>{const hr=(x.hrs||'').match(/(\d{1,2})[:.](\d\d)\s*-\s*(\d{1,2})[:.](\d\d)/);return{open:x.open,hrs:x.hrs||'',from:hr?(+hr[1]*60+ +hr[2])*60:null,to:hr?liveTo(hr):null,later:!!x.later,...(x.daily?{daily:true}:{})}};   // daily: a row read once a day in a mixed area (Zermatt side)
// lift names without the type words, so "Teola Pianoni bassi chair lift" or "TSD DES LANCHES" compare with the map's names
const liftNrm=s=>liveNrm(String(s||'').replace(/\b(chair ?lift|drag ?lift|gondola|cable ?car|ski ?lift|t-bar|funicular|tsd|ts|tc|tk|tph|tp|t[ée]l[ée]si[èe]ge( d[ée]brayable)?|t[ée]l[ée]ski|t[ée]l[ée]cabine|t[ée]l[ée]ph[ée]rique)\b/gi,''));
// the source's id for a lift or run: data.json "id", else lifts_official.json liveId / intermaps_id / lumiplan_id
const liftLiveId=L=>{const x=LOFF.get(L.n)||{},v=L.id!=null?L.id:x.liveId!=null?x.liveId:x.intermaps_id!=null?x.intermaps_id:x.lumiplan_id;return v==null?null:String(v)};
const runLiveId=r=>r.id==null?null:String(r.id);
// native HTTP in the app (straight from the source), else the trip API (website, and the app's backup)
async function liveVia(native,min){const H=NAT&&window.Capacitor.Plugins.CapacitorHttp;
 if(H){try{const items=await native(H);if(items.length>=min)return items}catch(e){}return liveRows(await postNative({action:'lift_status',region:REG.slug}))}
 if(!LIVE_SERVER)throw new Error('no live source on the website yet');return liveRows(await api('lift_status',{region:REG.slug}))}
const liveText=p=>typeof p.data==='string'?p.data:p.data&&typeof p.data==='object'?JSON.stringify(p.data):'';
// rows -> lift statuses: by the source's id, else its lift number, else the name without type words
function liveMatchLifts(items,c){const lifts=new Map(),byId=new Map(),byNo=new Map(),byNm=new Map();
 liftObjs.forEach((o,i)=>{const id=liftLiveId(o.L);if(id)byId.set(id,i);if(o.L.no!=null&&o.L.no!=='')byNo.set(String(o.L.no).toLowerCase(),i);byNm.set(liftNrm(o.L.n),i)});
 items.filter(x=>x.kind!=='slopes'&&x.open!=null).forEach(x=>{let i=x.id!=null&&byId.has(String(x.id))?byId.get(String(x.id)):x.no&&byNo.has(String(x.no).toLowerCase())?byNo.get(String(x.no).toLowerCase()):x.name?byNm.get(liftNrm(x.name)):undefined;
  if(i==null){if(x.kind==='lifts')c.unmatched.push(x.name||x.id);return}if(lifts.has(i))return;lifts.set(i,liveV(x));c.lifts[1]++;if(x.open)c.lifts[0]++});
 return lifts}
// rows -> run statuses (sources with per-run status): by id, else number + name in the same area, else name
function liveMatchRuns(items,c){const rs=new Map(),S=items.filter(x=>x.kind!=='lifts'&&x.open!=null),byId=new Map(),seen=new Set();S.forEach(x=>{if(x.id!=null)byId.set(String(x.id),x)});
 runs.forEach(o=>{const r=o.r,id=runLiveId(r);let x=id&&byId.get(id);
  if(!x&&r.n){const rn=liveNrm(r.n);x=S.find(s=>s.name&&liveNrm(s.name)===rn&&(!s.no||!r.no||String(s.no)===String(r.no)))}
  if(x){rs.set(o.i,{open:x.open,via:'run',later:!!x.later});const k=r.n?runKey(r):'#'+o.i;if(!seen.has(k)){seen.add(k);c.slopes[1]++;if(x.open)c.slopes[0]++}}});
 return rs}
// Runs from lifts (no per-run source): a run is open today when a lift it is reached from (ride up, then ski and walk
// without another lift) is open. Runs no lift reaches keep the season calendar. Cards say "Lift open" / "Lifts closed".
function liveRunsFromLifts(lifts,c){const st=new Map();
 lifts.forEach((v,li)=>{const seen=new Uint8Array(V.length),stk=[liftV[li][1]];seen[stk[0]]=1;
  while(stk.length){const u=stk.pop();for(const e of adj[u]){if(e.kind==='lift'||e.kind==='bus'||seen[e.to])continue;seen[e.to]=1;stk.push(e.to);
   if(e.kind==='run'){const p=st.get(e.ref);st.set(e.ref,{open:!!((p&&p.open)||v.open),via:'lift'})}}}});
 const seen=new Map();st.forEach((v,i)=>{const r=runs[i].r;if(!r.n)return;const k=runKey(r);seen.set(k,(seen.get(k)||false)||v.open)});
 seen.forEach(o=>{c.slopes[1]++;if(o)c.slopes[0]++});return st}
const liveCounts=()=>({lifts:[0,0],slopes:[0,0],unmatched:[]});

// ---------- skipasslivigno.com (Livigno: the joint ski-pass office, all 32 lifts; no per-run status) ----------
// Lifts by lift number. The flag means "runs today"; "Open now" adds the hours from the lift's info card.
const skipasslivigno={urls:['https://www.skipasslivigno.com/en/lifts-and-slopes/'],minItems:25,parse:h=>LiveParsers.skipasslivigno(h),
 fetch(cfg){const u=cfg.urls||skipasslivigno.urls,min=cfg.minItems||skipasslivigno.minItems;
  return liveVia(async H=>LiveParsers.skipasslivigno(liveText(await H.get({url:u[0],headers:{'Accept-Language':'en'},responseType:'text'}))),min)},
 match(items){const c=liveCounts(),lifts=liveMatchLifts(items,c);return{lifts,runs:liveRunsFromLifts(lifts,c),counts:c}}};

// ---------- skiarlberg.at (Ski Arlberg: the official live tables, 85 lifts and 205 runs and ski routes) ----------
// Matched by the ids in the tables' map links (L_… lifts, R_… runs), the same ids as lifts_official / runs_official.
// Not the Intermaps feed (its robots.txt disallows it).
const skiarlberg={parse:h=>LiveParsers.skiarlberg(h),urls:['https://www.skiarlberg.at/en/live-info/table/lifts?regionId=3&loadMore=1&orderState=ASC','https://www.skiarlberg.at/en/live-info/table/slopes?regionId=3&loadMore=1&orderState=ASC&orderDifficulty=ASC'],minItems:200,
 fetch(cfg){const u=cfg.urls||skiarlberg.urls,min=cfg.minItems||skiarlberg.minItems;
  return liveVia(async H=>{const p=await Promise.all(u.map(url=>H.post({url,headers:{'X-Requested-With':'XMLHttpRequest','Accept-Language':'en'},data:''})));
   return[...LiveParsers.skiarlberg(liveText(p[0]),'lifts'),...LiveParsers.skiarlberg(liveText(p[1]),'slopes')]},min)},
 match(items){const c=liveCounts();return{lifts:liveMatchLifts(items,c),runs:liveMatchRuns(items,c),counts:c}}};

// ---------- ischgl.com (Silvretta Arena Ischgl/Samnaun: the operator's "Open facilities" pages, 46 lifts and 88 runs) ----------
// Lifts page every 10 minutes, runs page every 20 (the trip API keeps the runs reading for 20 minutes); matched by the map id (data.json id,
// lifts_official intermaps_id). Credit: region.json live.credit. Not winter.intermaps.com (robots).
const ischgl={parse:h=>LiveParsers.ischgl(h),urls:['https://www.ischgl.com/en/winter/silvretta-arena/open-facilities','https://www.ischgl.com/en/winter/silvretta-arena/open-facilities?type=slope'],minItems:100,
 fetch(cfg){const u=cfg.urls||ischgl.urls,min=cfg.minItems||ischgl.minItems;
  return liveVia(async H=>{const p=await Promise.all(u.map(url=>H.get({url,headers:{'Accept-Language':'en'}})));
   return[...LiveParsers.ischgl(liveText(p[0]),'lifts'),...LiveParsers.ischgl(liveText(p[1]),'slopes')]},min)},
 match(items){const c=liveCounts();return{lifts:liveMatchLifts(items,c),runs:liveMatchRuns(items,c),counts:c}}};

// ---------- Lumiplan (Tignes–Val d'Isère: the lift companies' Lumiplay feed; tignes.net as the fallback) ----------
// Matched by Lumiplan id (data.json id / lifts_official lumiplan_id); tignes.net rows (no ids) by name.
const lumiplan={parse:j=>LiveParsers.lumiplay(j),urls:['https://public.lumiplay.link/interactive-map/v1/map/2c0c9c6c-8f92-47e1-9840-c150288250ff/dynamicPoiData?lang=en'],minItems:100,
 fetch(cfg){const u=cfg.urls||lumiplan.urls,min=cfg.minItems||lumiplan.minItems;
  return liveVia(async H=>LiveParsers.lumiplay(liveText(await H.get({url:u[0],headers:{'Accept':'application/json'}}))),min)},
 match(items){const c=liveCounts(),its=lumiDay(items);return{lifts:liveMatchLifts(its,c),runs:liveMatchRuns(its,c),counts:c}}};
// FORECAST / DELAYED (tignes.net: prevision / retarde) mean "planned to open today". Before the lifts start, every item says
// that, so it counts as open (a plan for later today goes as normal). Once any lift or run in the reading is OPEN, the day
// has started, and an item still planned or delayed is not open yet (Verifier 2 Dec 2026, 11:48: the Golf run was FORECAST
// while the app said "Run open" and routed over it): closed for directions, "Not open yet" on cards. The next reading (at
// most 10 minutes later) opens it.
const LUMI_OPEN=/^(OPEN|ouvert)/,LUMI_LATER=/^(FORECAST|DELAYED|prevision|retarde)/;
const lumiDay=items=>items.some(x=>LUMI_OPEN.test(x.state||''))?items.map(x=>LUMI_LATER.test(x.state||'')?Object.assign({},x,{open:false,later:true}):x):items;

// ---------- les3vallees.com (Les 3 Vallées: one page for all 8 resorts, 158 lifts and 383 runs) ----------
// Read ONCE A DAY, after 09:45 Paris time, by the trip API only (owner decision 2 Dec 2026: the site's terms limit reuse of
// its data; region.json live.every = "daily"). Never fetched from the phone, not even as a fallback. The reply carries the
// time the API read the page, which the lists and cards show ("checked today at 09:46"). Matched by valley + name
// (LiveParsers.match3v). Off season, and Closed while the season calendar says closed too (Les Menuires before its opening
// day), keep the season calendar. Forecast (scheduled) counts as open today: there is no later reading to open it.
// The reading time travels as items.readAt (never items.at: every array already has a built-in .at function).
const les3vallees={parse:h=>LiveParsers.les3vallees(h),
 async fetch(){const r=NAT&&window.Capacitor.Plugins.CapacitorHttp?await postNative({action:'lift_status',region:REG.slug}):LIVE_SERVER?await api('lift_status',{region:REG.slug}):null;
  if(!r)throw new Error('no live source on the website yet');const items=liveRows(r);items.readAt=r.at;return items},
 match(items,cfg){const c=liveCounts(),day=italyNow().day,lifts=new Map(),rs=new Map();
  const m=LiveParsers.match3v(items,[...liftObjs.map((o,i)=>({kind:'lifts',i,name:o.L.n,area:o.L.a,type:o.L.t})),
   ...runs.filter(o=>o.r.n).map(o=>({kind:'slopes',i:o.i,name:o.r.n,area:o.r.a,diff:o.r.k}))],cfg);
  m.lifts.forEach((x,i)=>{if(x.open==null||(!x.open&&!liftOpen(liftObjs[i].L,day)))return;lifts.set(i,liveV(x))});
  m.runs.forEach((x,i)=>{const o=runs[i];if(x.open==null||(!x.open&&!runOpen(o,day)))return;rs.set(i,{open:x.open,via:'run'})});
  // The header counts every lift and run in the lists, not only those with a live status: off season most rows are
  // "off" and keep the season calendar, so "19 of 19 lifts open" would hide the 111 closed for the season. Same rule
  // as the Lifts / Runs lists: the live status when there is one, else the season calendar; a run once per name
  // (its longest segment, as in the Runs list).
  liftObjs.forEach((o,i)=>{const v=lifts.get(i);c.lifts[1]++;if(v?v.open:liftOpen(o.L,day))c.lifts[0]++});
  const rep=new Map();runs.forEach(o=>{if(!o.r.n||(typeof isShared==='function'&&isShared(o.r)))return;const k=runKey(o.r),p=rep.get(k);if(!p||o.r.L>p.r.L)rep.set(k,o)});
  rep.forEach(o=>{const v=rs.get(o.i);c.slopes[1]++;if(v?v.open:runOpen(o,day))c.slopes[0]++});
  c.unmatched=items.filter(x=>!m.used.has(x)).map(x=>x.valley+': '+x.name);
  return{lifts,runs:rs,counts:c}}};
// ---------- Paradiski (La Plagne: the Lumiplay map feed; Les Arcs: the lesarcs.com page) ----------
// Read ONCE A DAY, after 09:45 Paris time, by the trip API only (plan section 7: both tourist offices' terms restrict reuse;
// region.json live.every = "daily"). Never fetched from the phone. La Plagne lifts and runs, and the Les Arcs lifts, are matched by the Lumiplay id
// (data.json "id" = lifts_official lumiplan_id), Les Arcs runs (and any Les Arcs lift without an id) by sector + name from the lesarcs.com page (LiveParsers.match3v, cfg.valleys maps a page
// sector to the map's sub-areas; only Les Arcs things go through it, so an Arcs row never lands on a La Plagne lift of the same name,
// e.g. "Arpette"). The Vanoise Express has no source: it keeps the season calendar. Off season and Closed while the calendar says
// closed keep the calendar, as in Les 3 Vallées.
const paradiski={parse:h=>LiveParsers.paradiskiArcs(h),
 async fetch(){const r=NAT&&window.Capacitor.Plugins.CapacitorHttp?await postNative({action:'lift_status',region:REG.slug}):LIVE_SERVER?await api('lift_status',{region:REG.slug}):null;
  if(!r)throw new Error('no live source on the website yet');const items=liveRows(r);items.readAt=r.at;return items},
 match(items,cfg){const c=liveCounts(),day=italyNow().day,lifts=new Map(),rs=new Map(),byId=new Map(),arcsAreas=new Set(Object.values(cfg.valleys||{}).flat());
  items.forEach(x=>{if(x.src==='lumi')byId.set(x.id,x)});   // ids are unique across the map, lifts and runs
  liftObjs.forEach((o,i)=>{const id=liftLiveId(o.L),x=id&&byId.get(id);if(x&&x.open!=null&&(x.open||liftOpen(o.L,day)))lifts.set(i,liveV(x))});
  runs.forEach(o=>{const id=runLiveId(o.r),x=id&&byId.get(id);if(x&&x.open!=null&&(x.open||runOpen(o,day)))rs.set(o.i,{open:x.open,via:'run'})});
  const arcs=items.filter(x=>x.src==='arcs'),m=LiveParsers.match3v(arcs,[...liftObjs.filter(o=>arcsAreas.has(o.L.a)).map(o=>({kind:'lifts',i:liftObjs.indexOf(o),name:o.L.n,area:o.L.a,type:o.L.t})),
   ...runs.filter(o=>o.r.n&&arcsAreas.has(o.r.a)).map(o=>({kind:'slopes',i:o.i,name:o.r.n,area:o.r.a,diff:o.r.k}))],cfg);
  m.lifts.forEach((x,i)=>{if(lifts.has(i)||x.open==null||(!x.open&&!liftOpen(liftObjs[i].L,day)))return;lifts.set(i,liveV(x))});   // the page only fills lifts the Lumiplay ids did not give
  m.runs.forEach((x,i)=>{const o=runs[i];if(rs.has(i)||x.open==null||(!x.open&&!runOpen(o,day)))return;rs.set(i,{open:x.open,via:'run'})});
  liftObjs.forEach((o,i)=>{const v=lifts.get(i);c.lifts[1]++;if(v?v.open:liftOpen(o.L,day))c.lifts[0]++});
  const rep=new Map();runs.forEach(o=>{if(!o.r.n||(typeof isShared==='function'&&isShared(o.r)))return;const k=runKey(o.r),p=rep.get(k);if(!p||o.r.L>p.r.L)rep.set(k,o)});
  rep.forEach(o=>{const v=rs.get(o.i);c.slopes[1]++;if(v?v.open:runOpen(o,day))c.slopes[0]++});
  c.unmatched=arcs.filter(x=>!m.used.has(x)).map(x=>x.valley+': '+x.name);
  return{lifts,runs:rs,counts:c}}};
// ---------- Zermatt-Cervinia (Cervino S.p.A.: cervinia.it, every 10 minutes; Zermatt Bergbahnen: matterhornparadise.ch, once a day) ----------
// Always through the trip API (never from the phone: the Zermatt page's terms restrict reuse). The API's reply for this area is the cervinia.it reading (Cervinia and
// Valtournenche lifts and runs, every 10 minutes) plus, once the API has made its one read of the day (after 09:45 Zurich), the Zermatt lifts of today's
// matterhornparadise.ch tabs (rows src 'zbag'). Zermatt rows are labelled "checked once a day" in the hours text; a Zermatt lift read as closed stays closed for the
// day (the safe side), as in Les 3 Vallées. Matching is LiveParsers.matchZC (names through region.json live aliases; the Italian runs by sector + number). A closed reading
// only applies where the season calendar says open (a Closed on a calendar-closed day changes nothing). The cervinia.it ZERMATT sector is not used.
const zermattCervinia={parse:h=>LiveParsers.cervinoImpianti(h),
 async fetch(){const r=NAT&&window.Capacitor.Plugins.CapacitorHttp?await postNative({action:'lift_status',region:REG.slug}):LIVE_SERVER?await api('lift_status',{region:REG.slug}):null;
  if(!r)throw new Error('no live source on the website yet');return liveRows(r)},
 match(items,cfg){const c=liveCounts(),day=italyNow().day,lifts=new Map(),rs=new Map(),
  m=LiveParsers.matchZC(items,liftObjs.map((o,i)=>({i,name:o.L.n})),runs.filter(o=>o.r.n).map(o=>({i:o.i,name:o.r.n,no:o.r.no,area:areaOf(o.r.a)})),cfg);
  m.lifts.forEach((x,i)=>{if(x.open==null||(!x.open&&!liftOpen(liftObjs[i].L,day)))return;lifts.set(i,liveV(x.src==='zbag'?Object.assign({},x,{daily:true}):x))});
  m.runs.forEach((x,i)=>{const o=runs[i];if(x.open==null||(!x.open&&!runOpen(o,day)))return;rs.set(i,{open:x.open,via:'run'})});
  liftObjs.forEach((o,i)=>{const v=lifts.get(i);c.lifts[1]++;if(v?v.open:liftOpen(o.L,day))c.lifts[0]++});
  const rep=new Map();runs.forEach(o=>{if(!o.r.n||(typeof isShared==='function'&&isShared(o.r)))return;const k=runKey(o.r),p=rep.get(k);if(!p||o.r.L>p.r.L)rep.set(k,o)});
  rep.forEach(o=>{const v=rs.get(o.i);c.slopes[1]++;if(v?v.open:runOpen(o,day))c.slopes[0]++});
  c.unmatched=items.filter(x=>!m.used.has(x)&&x.open!=null).map(x=>(x.sector||'')+': '+x.name);
  return{lifts,runs:rs,counts:c}}};
// ---------- Skicircus Saalbach, SkiWelt, Portes du Soleil (9 Dec 2026, waiting for the owner's go-ahead on cadence) ----------
// All three sources have unclear reuse terms (research terms.md per area: a copyright line, no data licence), so like Les 3 Vallées and
// Paradiski they are read ONCE A DAY by the trip API only (region.json live.every = "daily"), never from the phone. The trip API's reply
// carries the reading time. A Closed reading on a day the season calendar says closed changes nothing; an item the source does not list,
// or lists without a state, keeps the season calendar. Counts are the les3vallees ones (live status where there is one, else the calendar).
//   saalbach: saalbach.com Lifts and Pistes, matched by the official code (lift A1…, piste number from the map's "Run 161a" name)
//   skiwelt: skiwelt.at's facility feed, lifts by number, runs by number + name
//   pds: the six Portes du Soleil resort pages (not Les Gets: no winter list yet), matched by sector + name (match3v, cfg.valleys)
const viaApiDaily=async()=>{const r=NAT&&window.Capacitor.Plugins.CapacitorHttp?await postNative({action:'lift_status',region:REG.slug}):LIVE_SERVER?await api('lift_status',{region:REG.slug}):null;
 if(!r)throw new Error('no live source on the website yet');const items=liveRows(r);items.readAt=r.at;return items};
function dailyResult(m,items,label){const c=liveCounts(),day=italyNow().day,lifts=new Map(),rs=new Map();
 m.lifts.forEach((x,i)=>{if(x.open==null||(!x.open&&!liftOpen(liftObjs[i].L,day)))return;lifts.set(i,liveV(x))});
 m.runs.forEach((x,i)=>{const o=runs[i];if(x.open==null||(!x.open&&!runOpen(o,day)))return;rs.set(i,{open:x.open,via:'run'})});
 liftObjs.forEach((o,i)=>{const v=lifts.get(i);c.lifts[1]++;if(v?v.open:liftOpen(o.L,day))c.lifts[0]++});
 const rep=new Map();runs.forEach(o=>{if(!o.r.n||(typeof isShared==='function'&&isShared(o.r)))return;const k=runKey(o.r),p=rep.get(k);if(!p||o.r.L>p.r.L)rep.set(k,o)});
 rep.forEach(o=>{const v=rs.get(o.i);c.slopes[1]++;if(v?v.open:runOpen(o,day))c.slopes[0]++});
 c.unmatched=items.filter(x=>!m.used.has(x)&&x.open!=null).map(label);
 return{lifts,runs:rs,counts:c}}
const saalbachLive={parse:h=>LiveParsers.saalbach(h),fetch:viaApiDaily,
 match(items){const m=LiveParsers.matchSaalbach(items,liftObjs.map((o,i)=>({i,no:o.L.no})),runs.filter(o=>o.r.n).map(o=>({i:o.i,name:o.r.n})));
  return dailyResult(m,items,x=>(x.route?'route ':x.kind==='lifts'?'':'piste ')+x.no)}};
const skiweltLive={parse:j=>[...LiveParsers.skiwelt(j,'lifts')],fetch:viaApiDaily,
 match(items){const m=LiveParsers.matchSkiwelt(items,liftObjs.map((o,i)=>({i,no:o.L.no})),runs.filter(o=>o.r.n).map(o=>({i:o.i,no:o.r.no,name:o.r.n})));
  return dailyResult(m,items,x=>(x.no?x.no+' ':'')+x.name)}};
const pdsLive={parse:h=>LiveParsers.pds(h),fetch:viaApiDaily,
 match(items,cfg){const m=LiveParsers.match3v(items,[...liftObjs.map((o,i)=>({kind:'lifts',i,name:o.L.n,area:o.L.a,type:o.L.t})),
   ...runs.filter(o=>o.r.n).map(o=>({kind:'slopes',i:o.i,name:o.r.n,area:o.r.a,diff:o.r.k}))],cfg);
  return dailyResult(m,items,x=>x.valley+': '+x.name)}};
// Gudauri: MTA's portal feed (mta.ski /api/operations-inventory), once a day after 10:15 Tbilisi through the trip API, matched by name (match3v; one
// empty sector for the whole area, so the two KOBI gondola rows match the one Kobi lift when they agree).
const mtaLive={parse:j=>LiveParsers.mta(j,REG.tz),fetch:viaApiDaily,
 match(items,cfg){const m=LiveParsers.match3v(items,[...liftObjs.map((o,i)=>({kind:'lifts',i,name:o.L.n,area:o.L.a,type:o.L.t})),
   ...runs.filter(o=>o.r.n).map(o=>({kind:'slopes',i:o.i,name:o.r.n,area:o.r.a,diff:o.r.k}))],cfg);
  return dailyResult(m,items,x=>x.name)}};

// Bansko: banskoski.com's lifts and slopes block, once a day through the trip API (owner's choice 09/12/2026), lifts by name, runs by number.
const banskoLive={parse:h=>LiveParsers.bansko(h),fetch:viaApiDaily,
 match(items){const m=LiveParsers.matchBansko(items,liftObjs.map((o,i)=>({i,name:o.L.n,type:o.L.t})),runs.filter(o=>o.r.n).map(o=>({i:o.i,no:o.r.no})));
  return dailyResult(m,items,x=>(x.no?x.no+' ':'')+x.name)}};

// area: obertauern
// ---------- obertauern.com (Obertauern: the tourist board's lift table, 26 lifts, open or closed per lift; no hours, no runs) ----------
// Every 10 minutes (owner decision pending at the joint Check; policy: research/terms.md). Matched by the lift number on the page (lifts_official live_id, "01"-"26").
// No per-run status: runs are open when a lift they are reached from is open (liveRunsFromLifts), as in Livigno. Credit: region.json live.credit.
const obertauern={urls:['https://www.obertauern.com/en/winter/lift-systems.html'],minItems:20,parse:h=>LiveParsers.obertauern(h),
 fetch(cfg){const u=cfg.urls||obertauern.urls,min=cfg.minItems||obertauern.minItems;
  return liveVia(async H=>LiveParsers.obertauern(liveText(await H.get({url:u[0],headers:{'Accept-Language':'en'},responseType:'text'}))),min)},
 match(items){const c=liveCounts(),lifts=liveMatchLifts(items,c);return{lifts,runs:liveRunsFromLifts(lifts,c),counts:c}}};
// area: kitzbuehel
// ---------- kitzski.at (KitzSki Kitzbuehel: the operator's own lift feed, 57 lifts of the area, open or closed per lift with hours; no runs) ----------
// Every 10 minutes (owner decision pending at the joint Check; policy: research/terms.md, `open_with_caution`: the site's own front-end JSON, robots allow all, no clause against it).
// One GET per poll, a plain client. Matched by the operator's lift code (A1..H10 = lifts_official live_id = data.json id); the Bichlalm rows H11/H12 are dropped by the parser.
// No per-run status: runs are open when a lift they are reached from is open (liveRunsFromLifts). Credit: region.json live.credit.
const kitzbuehel={urls:['https://www.kitzski.at/webapi/micadoweb?api=SkigebieteManager/Micado.SkigebieteManager.Plugin.FacilityApi/ListFacilities.api&client=https://sgm.kitzski.at&lang=en&region=kitzski&season=winter&type=lift'],minItems:40,parse:j=>LiveParsers.kitzbuehel(j),
 fetch(cfg){const u=cfg.urls||kitzbuehel.urls,min=cfg.minItems||kitzbuehel.minItems;
  return liveVia(async H=>LiveParsers.kitzbuehel(liveText(await H.get({url:u[0],headers:{'Accept':'application/json'}}))),min)},
 match(items){const c=liveCounts(),lifts=liveMatchLifts(items,c);return{lifts,runs:liveRunsFromLifts(lifts,c),counts:c}}};
// area: soelden
// ---------- soelden.com (Soelden: the operator's status page, 31 lifts and 59 slope rows in three sub-areas, hours per lift) ----------
// Every 10 minutes (owner decision pending at the joint Check; policy: research/terms.md, `open_with_caution`: robots allow it, no clause against it; the operator updates the page daily from 08:00,
// so 10 minutes between 08:00 and 17:00 is the most that is useful). One GET (about 1 MB HTML) per poll, a plain client. Lifts matched by the page's lift title (lifts_official live_id = data.json id);
// slopes by name and number ("Piste 1", "Skiroute 60"); runs the page does not list keep the season calendar. Credit: region.json live.credit.
const soelden={urls:['https://www.soelden.com/en/live-information/status'],minItems:25,parse:h=>LiveParsers.soelden(h),
 fetch(cfg){const u=cfg.urls||soelden.urls,min=cfg.minItems||soelden.minItems;
  return liveVia(async H=>LiveParsers.soelden(liveText(await H.get({url:u[0],headers:{'Accept-Language':'en'},responseType:'text'}))),min)},
 match(items){const c=liveCounts();return{lifts:liveMatchLifts(items,c),runs:liveMatchRuns(items,c),counts:c}}};
// area: cortina-dampezzo
// ---------- Open Data Hub DSS import (Cortina d'Ampezzo; Dolomiti Superski data, CC0): lifts and slopes, open or closed today per row; no hours ----------
// Every 10 minutes server-side is the most that is useful (the importer runs every few hours: LastChange 06:00, 09:00, 12:00, 18:00 UTC seen; "open" means open today, not now). Owner decision
// A11 pending at the joint Check; policy: research/terms.md (CC0, licence holder dolomitisuperski.com). Two GETs per poll (lifts, slopes), a plain client, no key. Region by region.json live
// {regionIds:["1"], skipPids:["101","56","57"], skipIds:["1_219"]}; matched by the feed's id (lifts_official live_id = data.json id; runs by id too). Reusable for another DSS region by cfg.
// The Cortina Skyline is two gondola sections on the map but one record in the feed (both sections take its status). Credit: region.json live.credit.
const odhdssUrl=(cfg,tag)=>'https://tourism.api.opendatahub.com/v1/ODHActivityPoi?source=dss&odhtagfilter='+tag+'&pagesize='+(tag==='pisten'?1000:500)+'&rawfilter='+encodeURIComponent('in(Mapping.dss.regionId,'+((cfg&&cfg.regionIds)||['1']).map(r=>'"'+r+'"').join(',')+')')+'&fields='+encodeURIComponent('Id,Number,IsOpen,LastChange,Mapping.dss,Detail.it.Title');
const odhdss={urls:[odhdssUrl(null,'aufstiegsanlagen'),odhdssUrl(null,'pisten')],minItems:20,parse:j=>LiveParsers.odhdss(j),
 async fetch(cfg){const min=cfg.minItems||odhdss.minItems;
  return liveVia(async H=>{const g=async tag=>LiveParsers.odhdss(liveText(await H.get({url:odhdssUrl(cfg,tag),headers:{'Accept':'*/*'},responseType:'text'})),cfg);return[...await g('aufstiegsanlagen'),...await g('pisten')]},min)},
 match(items,cfg){const c=liveCounts(),lifts=liveMatchLifts(items,c);
  const by=new Map();liftObjs.forEach((o,i)=>{const id=liftLiveId(o.L);if(id&&lifts.has(i))by.set(id,lifts.get(i))});
  liftObjs.forEach((o,i)=>{const id=liftLiveId(o.L);if(id&&!lifts.has(i)&&by.has(id)){lifts.set(i,by.get(id));c.lifts[1]++;if(by.get(id).open)c.lifts[0]++}});
  return{lifts,runs:liveMatchRuns(items,c),counts:c}}};
// area: verbier-4-vallees
// ---------- Verbier 4 Vallées (Téléverbier SA, verbier4vallees.ch: every 10 minutes, facts only) ----------
// The operator's live page (robots allow it, reuse allowed with a named credit "Téléverbier SA (verbier4vallees.ch)"): 19 lifts (Verbier, La Tzoumaz, and Matze, Siviez - Plan du Fou, Tortin of the 4 Vallées sector) and
// 107 slopes of all four sectors, which includes the Nendaz, Veysonnaz, Thyon and link slopes. Most Nendaz / Veysonnaz / Thyon lifts, Mont-Fort and most Bruson lifts are not on the page, so they keep
// the season calendar (no live status from NV Remontées Mécaniques). Slopes are matched by name and colour, lifts by name (LiveParsers.matchV4V). The phone reads the page itself, the website goes through the
// trip API. A closed or in-preparation reading only applies where the season calendar says open (a Closed on a calendar-closed day changes nothing).
const verbier4vallees={urls:['https://verbier4vallees.ch/en/useful-information/live-information-winter'],minItems:60,parse:h=>LiveParsers.v4v(h),
 fetch(cfg){const u=cfg.urls||verbier4vallees.urls,min=cfg.minItems||verbier4vallees.minItems;
  return liveVia(async H=>LiveParsers.v4v(liveText(await H.get({url:u[0],headers:{'Accept-Language':'en'},responseType:'text'}))),min)},
 match(items){const c=liveCounts(),day=italyNow().day,lifts=new Map(),rs=new Map(),
  m=LiveParsers.matchV4V(items,liftObjs.map((o,i)=>({i,name:o.L.n})),runs.filter(o=>o.r.n).map(o=>({i:o.i,name:o.r.n,diff:o.r.k})));
  m.lifts.forEach((x,i)=>{if(x.open==null||(!x.open&&!liftOpen(liftObjs[i].L,day)))return;lifts.set(i,liveV(x))});
  m.runs.forEach((x,i)=>{const o=runs[i];if(x.open==null||(!x.open&&!runOpen(o,day)))return;rs.set(i,{open:x.open,via:'run'})});
  liftObjs.forEach((o,i)=>{const v=lifts.get(i);c.lifts[1]++;if(v?v.open:liftOpen(o.L,day))c.lifts[0]++});
  const rep=new Map();runs.forEach(o=>{if(!o.r.n||(typeof isShared==='function'&&isShared(o.r)))return;const k=runKey(o.r),p=rep.get(k);if(!p||o.r.L>p.r.L)rep.set(k,o)});
  rep.forEach(o=>{const v=rs.get(o.i);c.slopes[1]++;if(v?v.open:runOpen(o,day))c.slopes[0]++});
  c.unmatched=items.filter(x=>!m.used.has(x)&&x.open!=null).map(x=>x.valley+': '+x.name);
  return{lifts,runs:rs,counts:c}}};
const LIVE_ADAPTERS={obertauern,skiit,skipasslivigno,skiarlberg,ischgl,lumiplan,les3vallees,paradiski,zermattCervinia,kitzbuehel,odhdss,soelden,verbier4vallees,saalbach:saalbachLive,skiwelt:skiweltLive,pds:pdsLive,mta:mtaLive,bansko:banskoLive};
const LIVE_AD=LIVE_CFG&&LIVE_ADAPTERS[LIVE_CFG.adapter]&&(LIVE_CFG.adapter!=='odhdss'||(LIVE_CFG.regionIds&&LIVE_CFG.regionIds.length))?LIVE_ADAPTERS[LIVE_CFG.adapter]:null; // odhdss needs the area's own regionIds: an area that names it without them (Sella Ronda) stays without live status, it never reads another area's region
// A trip API reply: rows for this area only (the released API, without a region field, answers for Campiglio).
const liveRows=r=>r&&(r.region||'campiglio-dolomiti')===REG.slug?r.items||[]:[];
// kept for the harnesses and the console (window.__live)
const liveParse=html=>LIVE_AD&&LIVE_AD.parse?LIVE_AD.parse(html):[],liveMatch=items=>LIVE_AD?LIVE_AD.match(items,LIVE_CFG):{lifts:new Map(),runs:new Map(),counts:{lifts:[0,0],slopes:[0,0],unmatched:[]}};

function liveApply(items,at){const m=liveMatch(items);Object.assign(LIVE,{ok:true,day:italyNow().day,at:at||Date.now(),lifts:m.lifts,runs:m.runs,counts:m.counts});
 if(typeof routeFocus==='function'&&typeof lastFocus!=='undefined')routeFocus(lastFocus[0],lastFocus[1]);
 if(typeof invalidate==='function')invalidate();window.dispatchEvent(new Event('live'));return m.counts}

const liveFetch=()=>LIVE_AD?LIVE_AD.fetch(LIVE_CFG):Promise.reject(new Error('no live source for this area'));
let liveBusy=false,liveErr=LIVE_AD?'':'No live open / closed status for this area yet; showing the season calendar.';
// Once-a-day sources (LIVE_DAILY): today's reading, once on the phone, is final until midnight in the area. Before it the app
// asks the trip API (which answers from its database) at most every 30 minutes, and not at all before live.after.
const LIVE_TRY=RKEY('urc_live_try'),LIVE_ASK=30*60e3,LIVE_AFTER=LIVE_CFG&&LIVE_CFG.after||'00:00';
function liveDaily(){let c=null;try{c=JSON.parse(lsGet(LIVE_KEY)||'null')}catch(e){}const day=italyNow().day;
 if(c&&c.items&&c.day===day){if(!LIVE.ok||LIVE.day!==day)liveApply(c.items,c.at);return false}
 if(liveHm(Date.now())<LIVE_AFTER){liveErr=`Live status is checked once a day, after ${LIVE_AFTER}; until then the season calendar.`;window.dispatchEvent(new Event('live'));return false}
 let t=0;try{t=+lsGet(LIVE_TRY)||0}catch(e){}if(Date.now()-t<LIVE_ASK)return false;
 try{lsSet(LIVE_TRY,String(Date.now()))}catch(e){}return true}
async function liveRefresh(force){if(!LIVE_AD||liveBusy||(document.hidden&&!force))return;
 if(LIVE_DAILY){if(!liveDaily())return}
 else if(!force&&LIVE.ok&&Date.now()-LIVE.at<LIVE_EVERY-5e3)return;
 // never more than one read per LIVE_EVERY per area, even across reloads: a fresh reading on the phone is used as it is
 if(!LIVE_DAILY&&LIVE_AD!==skiit){let c=null;try{c=JSON.parse(lsGet(LIVE_KEY)||'null')}catch(e){}if(c&&c.items&&c.day===italyNow().day&&Date.now()-c.at<LIVE_EVERY-5e3){if(!LIVE.ok)liveApply(c.items,c.at);return}}
 liveBusy=true;
 try{const items=await liveFetch();if(items.length<(LIVE_CFG.minItems||1))throw new Error('the status page looked different');
  const at=typeof items.readAt==='number'?items.readAt:Date.now();liveApply(items,at);liveErr='';lsSet(LIVE_KEY,JSON.stringify({at,day:LIVE.day,items:[...items]}))}
 catch(e){liveErr=LIVE_DAILY?`Today's live status isn't in yet (it is checked once a day, after ${LIVE_AFTER}); showing the season calendar.`:'Couldn\'t get live status right now; showing the season calendar.';window.dispatchEvent(new Event('live'))}
 finally{liveBusy=false}}
// Today's last reading first (offline, or before the first refresh lands).
try{const c=JSON.parse(lsGet(LIVE_KEY)||'null');if(c&&c.items&&c.day===italyNow().day)setTimeout(()=>liveApply(c.items,c.at),0)}catch(e){}
setTimeout(()=>liveRefresh(true),1500);setInterval(()=>liveRefresh(false),60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)liveRefresh(false)});

const liveHm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:REG.tz});
// when the reading was taken: "Live from the lift company · 10:42", or for once-a-day sources "Live status checked today at 09:46"
const liveWhen=()=>LIVE_DAILY?`Live status checked today at ${liveHm(LIVE.at)} · read once a day`:`Live from the lift company · ${liveHm(LIVE.at)}${Date.now()-LIVE.at>30*60e3?' (not updated for a while)':''}`;
// The header of the Runs and Lifts lists: how many are open, when it was read, and an All / Open / Closed filter.
function liveSummary(k,show){if(!LIVE.ok||LIVE.day!==italyNow().day)return`<p class="note lvnote">${esc(liveErr||'Getting live open / closed status…')}</p>`;
 const [o,n]=LIVE.counts[k==='lifts'?'lifts':'slopes'];
 return`<div class="lvsum"><div><b>${o} of ${n} ${k==='lifts'?'lifts':'slopes'} open ${LIVE_DAILY?'today':'now'}</b><small>${liveWhen()}</small></div>
  <div class="lvseg">${['all','open','closed'].map(v=>`<button data-live="${v}" class="${show===v?'on':''}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div></div>`}
window.__live={LIVE,apply:liveApply,parse:liveParse,match:liveMatch,refresh:liveRefresh,adapters:LIVE_ADAPTERS,cfg:LIVE_CFG};
