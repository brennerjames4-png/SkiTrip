// ---------- live lift and slope status ----------
// Inlined by pipeline/assemble.py (placeholder /*__STATUS__*/, after strava.js, before ui.js), so it shares the map's scope
// (runs, liftObjs, routeFocus, LIVE, italyNow) and plan.js's (api, NAT, lsGet/lsSet).
// Source: the lift company's own real-time tables at ski.it (Funivie Madonna di Campiglio, which also runs Pinzolo and
// Folgarida–Marilleva): https://www.ski.it/en/info-live/lift-status and /slopes. Each row has the lift or slope number,
// name, open/closed, opening hours, season dates and (lifts) base and top height.
//   iPhone app: fetched straight from ski.it with the native HTTP plugin (no browser cross-site limits).
//   Website: the trip API's lift_status action reads the same tables (db/api/index.mjs, released 1 Dec 2026).
// Matching to the map: lifts by base and top height (within 30 m) plus name, slopes by piste number, else name in the
// same area. Rows the map doesn't have (fun parks, magic carpets, the zip line) are ignored; runs ski.it doesn't list keep
// the season calendar. The last reading is kept on the phone for the same day, so the map is right even offline.
// Effects: closed runs and lifts stay on the map almost fully faded (routeFocus in mapfx.js), directions go around them
// (route() in template.html), cards and the Runs / Lifts lists say Open now / Closed today, with an Open / Closed filter.
const LIVE_KEY='urc_live',LIVE_EVERY=10*60e3;
// The trip API's lift_status action (db/api/index.mjs), released 1 Dec 2026. Only from origins the API accepts (the live
// site and the local preview on :8765), so other local test servers don't log refused requests.
const LIVE_SERVER=/github\.io$/.test(location.hostname)||location.port==='8765';
const LIVE_URLS=['https://www.ski.it/en/info-live/lift-status','https://www.ski.it/en/info-live/slopes'];
const liveNrm=s=>(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
// ski.it table number -> our area names
const LIVE_AREAS={1:['Spinale','Grostè','Pradalago','5 Laghi'],2:['Pinzolo'],3:['Folgarida','Marilleva']};

// One ski.it page -> [{kind:'lifts'|'slopes', area:1|2|3, no, name, open, hrs, h:'1651 - 2085 mt.'}]
function liveParse(html){const doc=new DOMParser().parseFromString(html,'text/html'),out=[];
 doc.querySelectorAll('table.default-table[id^="tb-"]').forEach(tb=>{const m=tb.id.match(/^tb-(lifts|slopes)-.*-(\d)$/);if(!m)return;
  const heads=[...tb.querySelectorAll('thead td')].map(td=>td.textContent.replace(/\s+/g,' ').trim().toLowerCase()),col=k=>heads.findIndex(h=>h.startsWith(k));
  const cN=col('n.'),cName=col(m[1]==='lifts'?'lift name':'slope name'),cSt=col('status'),cH=col('hours'),cAlt=col('top and base');
  tb.querySelectorAll('tr.tr-data').forEach(tr=>{const td=[...tr.children].map(c=>c.textContent.replace(/\s+/g,' ').trim()),st=tr.querySelector('[data-state]');
   out.push({kind:m[1],area:+m[2],no:cN>=0?td[cN]:'',name:cName>=0?td[cName]:'',open:st?st.getAttribute('data-state')==='1':/^open/i.test(td[cSt]||''),hrs:cH>=0?td[cH]:'',h:cAlt>=0?td[cAlt]:''})})});
 return out}

// ski.it rows -> LIVE.lifts / LIVE.runs keyed by our indices, plus counts for the summary.
function liveMatch(items){const lifts=new Map(),rs=new Map(),c={lifts:[0,0],slopes:[0,0],unmatched:[]};
 items.filter(x=>x.kind==='lifts').forEach(x=>{const h=(x.h.match(/\d+/g)||[]).map(Number),xn=liveNrm(x.name);let best=-1,bs=1e9;
  liftObjs.forEach((o,i)=>{const L=o.L,nm=liveNrm(L.n);let sc=h.length>=2?Math.abs(L.zb-h[0])+Math.abs(L.zt-h[1]):200;if(xn&&(nm===xn||nm.includes(xn)||xn.includes(nm)))sc-=40;if(sc<bs){bs=sc;best=i}});
  if(best<0||bs>30){c.unmatched.push(x.name);return}
  c.lifts[1]++;if(x.open)c.lifts[0]++;
  const hr=x.hrs.match(/(\d{1,2})[:.](\d\d)\s*-\s*(\d{1,2})[:.](\d\d)/),v={open:x.open,hrs:x.hrs,from:hr?(+hr[1]*60+ +hr[2])*60:null,to:hr?(+hr[3]*60+ +hr[4])*60:null};
  const prev=lifts.get(best);if(!prev||x.open)lifts.set(best,v)});   // listed twice (the Pinzolo link): open wins
 const S=items.filter(x=>x.kind==='slopes'),byNo=new Map();S.forEach(x=>{if(x.no&&!byNo.has(x.no))byNo.set(x.no,x)});
 const used=new Set();
 runs.forEach(o=>{const r=o.r;let x=r.no!=null&&r.no!==''?byNo.get(String(r.no)):null;
  if(!x&&r.n){const rn=liveNrm(r.n);x=S.find(s=>liveNrm(s.name)===rn&&(LIVE_AREAS[s.area]||[]).includes(r.a))}
  if(x){rs.set(o.i,{open:x.open});used.add(x)}});
 S.forEach(x=>{if(!used.has(x))return;c.slopes[1]++;if(x.open)c.slopes[0]++});
 return{lifts,runs:rs,counts:c}}

function liveApply(items,at){const m=liveMatch(items);Object.assign(LIVE,{ok:true,day:italyNow().day,at:at||Date.now(),lifts:m.lifts,runs:m.runs,counts:m.counts});
 if(typeof routeFocus==='function'&&typeof lastFocus!=='undefined')routeFocus(lastFocus[0],lastFocus[1]);
 if(typeof invalidate==='function')invalidate();window.dispatchEvent(new Event('live'));return m.counts}

// iPhone app: straight from ski.it, with the trip API as a backup. Website: the trip API (browsers can't read ski.it).
async function liveFetch(){const H=NAT&&window.Capacitor.Plugins.CapacitorHttp;
 if(H){try{const pages=await Promise.all(LIVE_URLS.map(url=>H.get({url,headers:{'Accept-Language':'en'},responseType:'text'})));
   const items=pages.flatMap(p=>liveParse(typeof p.data==='string'?p.data:''));if(items.length>=20)return items}catch(e){}
  const r=await postNative({action:'lift_status'});return r&&r.items||[]}
 if(!LIVE_SERVER)throw new Error('no live source on the website yet');const r=await api('lift_status',{});return r&&r.items||[]}
let liveBusy=false,liveErr='';
async function liveRefresh(force){if(liveBusy||(document.hidden&&!force))return;if(!force&&LIVE.ok&&Date.now()-LIVE.at<LIVE_EVERY-5e3)return;liveBusy=true;
 try{const items=await liveFetch();if(items.length<20)throw new Error('the status page looked different');
  const at=Date.now();liveApply(items,at);liveErr='';lsSet(LIVE_KEY,JSON.stringify({at,day:LIVE.day,items}))}
 catch(e){liveErr='Couldn\'t get live status right now; showing the season calendar.';window.dispatchEvent(new Event('live'))}
 finally{liveBusy=false}}
// Today's last reading first (offline, or before the first refresh lands).
try{const c=JSON.parse(lsGet(LIVE_KEY)||'null');if(c&&c.items&&c.day===italyNow().day)setTimeout(()=>liveApply(c.items,c.at),0)}catch(e){}
setTimeout(()=>liveRefresh(true),1500);setInterval(()=>liveRefresh(false),60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)liveRefresh(false)});

const liveHm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Rome'});
// The header of the Runs and Lifts lists: how many are open, when it was read, and an All / Open / Closed filter.
function liveSummary(k,show){if(!LIVE.ok||LIVE.day!==italyNow().day)return`<p class="note lvnote">${esc(liveErr||'Getting live open / closed status…')}</p>`;
 const [o,n]=LIVE.counts[k==='lifts'?'lifts':'slopes'];
 return`<div class="lvsum"><div><b>${o} of ${n} ${k==='lifts'?'lifts':'slopes'} open now</b><small>Live from the lift company · ${liveHm(LIVE.at)}${Date.now()-LIVE.at>30*60e3?' (not updated for a while)':''}</small></div>
  <div class="lvseg">${['all','open','closed'].map(v=>`<button data-live="${v}" class="${show===v?'on':''}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div></div>`}
window.__live={LIVE,apply:liveApply,parse:liveParse,match:liveMatch,refresh:liveRefresh};
