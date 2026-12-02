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
   const hr=x.hrs.match(/(\d{1,2})[:.](\d\d)\s*-\s*(\d{1,2})[:.](\d\d)/),v={open:x.open,hrs:x.hrs,from:hr?(+hr[1]*60+ +hr[2])*60:null,to:hr?(+hr[3]*60+ +hr[4])*60:null};
   const prev=lifts.get(best);if(!prev||x.open)lifts.set(best,v)});   // listed twice (the Pinzolo link): open wins
  const S=items.filter(x=>x.kind==='slopes'),byKey=new Map(),byNo=new Map(),nNo=new Map();
  S.forEach(x=>{if(!x.no)return;const k=am[x.area]+'|'+x.no;if(!byKey.has(k))byKey.set(k,x);if(!byNo.has(x.no))byNo.set(x.no,x);nNo.set(x.no,(nNo.get(x.no)||0)+1)});
  const used=new Set();
  runs.forEach(o=>{const r=o.r,ar=areaOf(r.a),no=r.no!=null&&r.no!==''?String(r.no):null;let x=no?byKey.get(ar+'|'+no)||(nNo.get(no)===1?byNo.get(no):null):null;
   if(!x&&r.n){const rn=liveNrm(r.n);x=S.find(s=>liveNrm(s.name)===rn&&am[s.area]===ar)}
   if(x){rs.set(o.i,{open:x.open});used.add(x)}});
  S.forEach(x=>{if(!used.has(x))return;c.slopes[1]++;if(x.open)c.slopes[0]++});
  return{lifts,runs:rs,counts:c}}};
const LIVE_ADAPTERS={skiit};
const LIVE_AD=LIVE_CFG&&LIVE_ADAPTERS[LIVE_CFG.adapter]||null;
// A trip API reply: rows for this area only (the released API, without a region field, answers for Campiglio).
const liveRows=r=>r&&(r.region||'campiglio-dolomiti')===REG.slug?r.items||[]:[];
// kept for the harnesses and the console (window.__live)
const liveParse=html=>LIVE_AD&&LIVE_AD.parse?LIVE_AD.parse(html):[],liveMatch=items=>LIVE_AD?LIVE_AD.match(items,LIVE_CFG):{lifts:new Map(),runs:new Map(),counts:{lifts:[0,0],slopes:[0,0],unmatched:[]}};

function liveApply(items,at){const m=liveMatch(items);Object.assign(LIVE,{ok:true,day:italyNow().day,at:at||Date.now(),lifts:m.lifts,runs:m.runs,counts:m.counts});
 if(typeof routeFocus==='function'&&typeof lastFocus!=='undefined')routeFocus(lastFocus[0],lastFocus[1]);
 if(typeof invalidate==='function')invalidate();window.dispatchEvent(new Event('live'));return m.counts}

const liveFetch=()=>LIVE_AD?LIVE_AD.fetch(LIVE_CFG):Promise.reject(new Error('no live source for this area'));
let liveBusy=false,liveErr=LIVE_AD?'':'No live open / closed status for this area yet; showing the season calendar.';
async function liveRefresh(force){if(!LIVE_AD||liveBusy||(document.hidden&&!force))return;if(!force&&LIVE.ok&&Date.now()-LIVE.at<LIVE_EVERY-5e3)return;liveBusy=true;
 try{const items=await liveFetch();if(items.length<(LIVE_CFG.minItems||1))throw new Error('the status page looked different');
  const at=Date.now();liveApply(items,at);liveErr='';lsSet(LIVE_KEY,JSON.stringify({at,day:LIVE.day,items}))}
 catch(e){liveErr='Couldn\'t get live status right now; showing the season calendar.';window.dispatchEvent(new Event('live'))}
 finally{liveBusy=false}}
// Today's last reading first (offline, or before the first refresh lands).
try{const c=JSON.parse(lsGet(LIVE_KEY)||'null');if(c&&c.items&&c.day===italyNow().day)setTimeout(()=>liveApply(c.items,c.at),0)}catch(e){}
setTimeout(()=>liveRefresh(true),1500);setInterval(()=>liveRefresh(false),60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)liveRefresh(false)});

const liveHm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:REG.tz});
// The header of the Runs and Lifts lists: how many are open, when it was read, and an All / Open / Closed filter.
function liveSummary(k,show){if(!LIVE.ok||LIVE.day!==italyNow().day)return`<p class="note lvnote">${esc(liveErr||'Getting live open / closed status…')}</p>`;
 const [o,n]=LIVE.counts[k==='lifts'?'lifts':'slopes'];
 return`<div class="lvsum"><div><b>${o} of ${n} ${k==='lifts'?'lifts':'slopes'} open now</b><small>Live from the lift company · ${liveHm(LIVE.at)}${Date.now()-LIVE.at>30*60e3?' (not updated for a while)':''}</small></div>
  <div class="lvseg">${['all','open','closed'].map(v=>`<button data-live="${v}" class="${show===v?'on':''}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div></div>`}
window.__live={LIVE,apply:liveApply,parse:liveParse,match:liveMatch,refresh:liveRefresh,adapters:LIVE_ADAPTERS,cfg:LIVE_CFG};
