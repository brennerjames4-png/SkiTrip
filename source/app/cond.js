// ---------- Off-piste conditions brief (Advanced Plus) ----------
// Inlined by pipeline/assemble.py into ui.js (placeholder /*__COND__*/, after snowrules.js, avalanche.js and condview.js), so it
// shares ui.js's scope (chips, listp, setChip, closeSugg, card, ic, showToast), plan.js's (TRIP_API, NAT, lsGet, lsSet,
// mySkill, apAccepted, apAcceptScreen, esc) and the map's (REG, D, units, uTemp, uAlt, RKEY). Plan §2B, §5.2, §7.
// - The "Off-piste" chip shows for Advanced Plus riders (and with ?dev=1). Opening it the first time asks for the Advanced Plus
//   rules screen (plan.js) if this phone hasn't accepted it yet (e.g. a phone moved from "Expert" to Advanced Plus).
// - The brief comes from the trip API (action conditions, kept 30 min there); the last one is kept per area (urc_cond:<slug>)
//   for use with no signal. Every time it is shown or asked for, Avalanche.assess re-checks it with this phone's clock: an
//   offline copy whose bulletin ran out or is older than 24 h shows "No current avalanche bulletin" and no off-piste content.
// - Dev / screenshots: ?dev=1&cond=<fixture> (tests/conditions/fixtures/<fixture>.json + wx/<fixture>.json) builds the brief
//   on the phone; the fixture's ski day (09:00) counts as "now" ONLY in that mode; &condnow=<ISO time> moves "now".
// - Conditions.state() is what the Day Planner (Session 4) uses: {current, danger, allowOffPiste, warn, noSuggest, flagged,
//   (allowOffPiste is false unless the rider is Advanced Plus AND accepted the current rules screen: Avalanche.riderGate)
//   snowTable, issuedAt, validUntil, skiDay, ...}. With no brief, allowOffPiste is false.
// - Slope overlay (BB2's SlopeOverlay, if present): a toggle in the brief, off by default, only while off-piste content is
//   allowed for this area. Avalanche.overlayGuard turns it off and clears the flags as soon as that stops: checked every 60 s
//   (panel open or not), on visibilitychange, on a level change and after every refresh. Another area = a page reload = off.
//   allowed; it gets the bulletin's flagged aspects/elevations. Switched off whenever the state stops allowing it.
{const CK=RKEY('urc_cond'),DEVQ=new URLSearchParams(location.search),DEVC=/[?&]dev=1\b/.test(location.search),FIX=DEVC?DEVQ.get('cond'):null;
 const SERVER=NAT||/github\.io$/.test(location.hostname)||location.port==='8765';
 const AREA=()=>({slug:REG.slug,tz:REG.tz,lat:(REG.origin||{}).lat,lon:(REG.origin||{}).lon,avalanche:REG.avalanche||null,treeline:SnowRules.TREELINE[REG.slug]||2000});
 const C={brief:null,area:null,fixNow:null,devNote:'',t:0,busy:false,err:'',offline:false};
 try{const b=JSON.parse(localStorage.getItem(CK)||'null');if(b&&b.v===1&&Array.isArray(b.bulletins))C.brief=b}catch(e){}
 const now=()=>C.fixNow??Date.now();
 const css=document.createElement('style');css.textContent=`
#listp .cvh small{display:block;font-size:13px;color:var(--sub);margin-top:2px}
#listp .cvdev{background:#fff4d6;border-radius:10px;padding:6px 10px;font-size:12px;margin:8px 0}
#listp .cvwarn{background:#fde8e6;border:2px solid #d8322d;border-radius:14px;padding:10px 12px;margin:10px 0}#listp .cvwarn.cv4{background:#d8322d;color:#fff}
#listp .cvwarn b{font-size:15px}#listp .cvwarn p{margin:6px 0 0;font-size:14px}
#listp .cvok{display:flex;gap:10px;align-items:center;background:var(--tint);border-radius:14px;padding:10px 12px;margin:10px 0}#listp .cvok p{margin:0;font-size:14px}
#listp .cvnone{background:#eef1f4;border:2px solid #5b6773;border-radius:14px;padding:12px;margin:10px 0}#listp .cvnone b{font-size:16px}#listp .cvnone p{margin:6px 0 0;font-size:14px}
#listp .cvlv{display:inline-grid;place-items:center;min-width:26px;height:26px;border-radius:7px;background:var(--lc);color:#14202b;font:800 14px Archivo,sans-serif;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25);flex:none}
#listp .cvoff{border:2px solid #14202b;border-radius:14px;padding:10px 12px;margin:12px 0;background:#fff}
#listp .cvwx,#listp .cvsnow,#listp .cvflag,#listp .cvroutes{border:1px dashed #9aa4ad;border-radius:14px;padding:10px 12px;margin:12px 0;background:rgba(232,239,247,.5)}
#listp .cvoffh{display:flex;flex-direction:column;margin-bottom:4px}#listp .cvoffh b{font:800 15px Archivo,sans-serif}#listp .cvoffh small{font-size:12px;color:var(--sub)}
#listp .cvmeta{font-size:13px;color:var(--sub);margin:2px 0 6px}#listp .cvsub{font:700 13px Archivo,sans-serif;margin:10px 0 4px;text-transform:uppercase;letter-spacing:.03em;color:#3c4650}
#listp .cvdl,#listp .cvpl,#listp .cvtl,#listp .cvroutes ul{list-style:none;margin:0;padding:0}
#listp .cvdl li{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14px;padding:3px 0}
#listp .cvpl li{display:flex;gap:10px;align-items:center;padding:5px 0;border-top:1px solid var(--line)}#listp .cvpl li:first-child{border-top:0}
#listp .cvpl li b{display:block;font-size:14px}#listp .cvpl li small{display:block;font-size:12.5px;color:var(--sub)}
#listp .cvrose{width:34px;height:34px;flex:none}#listp .cvdl .cvrose{width:22px;height:22px}
#listp .cvtl li{padding:6px 0;border-top:1px solid var(--line);font-size:14px}#listp .cvtl li:first-child{border-top:0}#listp .cvtl li b{margin-right:4px}
#listp .cvtl li.cvf{background:#fff4d6;margin:0 -6px;padding:6px}#listp .cvtl small{display:block;font-size:12px;color:var(--sub)}#listp .cvtl small.cvlow{color:#b45309}#listp .cvtl small.cvfn{color:#9a3412;font-weight:700}
#listp .cvgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#listp .cvgrid div{background:#fff;border-radius:10px;padding:6px 8px}
#listp .cvgrid small{display:block;font-size:11.5px;color:var(--sub)}#listp .cvgrid b{font:800 16px Archivo,sans-serif}
#listp .cvtxt,#listp .cvsplit{font-size:14px;margin:6px 0}#listp .cvnote{font-size:12.5px;color:var(--sub);margin:6px 0}#listp .cvsrc{font-size:12.5px;margin:8px 0 0}
#listp .cvtext summary{cursor:pointer;font-weight:700;font-size:13px;margin-top:8px}#listp .cvtext p{font-size:13.5px;margin:6px 0}
#listp .cvov{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;border-radius:14px;padding:10px 12px;margin:12px 0;background:var(--tint)}
#listp .cvov b{display:block}#listp .cvov small{display:block;font-size:12.5px;color:var(--sub)}#listp .cvov button,#listp .cvbar button{min-height:40px;border-radius:20px;padding:0 14px;background:#fff;box-shadow:none}#listp .cvov button.pri{background:var(--accent);color:#fff}
#listp .cvroutes li{font-size:14px;padding:3px 0}#listp .cvroutes small{color:#e8590c;font-weight:700;margin-left:4px}
#listp .cvfoot{margin:14px 0 6px;font-size:13.5px}#listp .cvfoot p{margin:6px 0}
#listp .cvbar{display:flex;gap:8px;margin:8px 0}`;
 document.head.appendChild(css);
 const vis=v=>units.d==='i'?(v>=16000?'over 10 mi':v>=1609?(v/1609).toFixed(1)+' mi':Math.round(v*3.281).toLocaleString('en-US')+' ft'):v>=10000?'over 10 km':v>=1000?(v/1000).toFixed(1)+' km':Math.round(v)+' m';
 const kmh=v=>units.d==='i'?Math.round(v/1.609)+' mph':Math.round(v)+' km/h';
 const routes=()=>{const seen=new Set();return(D.runs||[]).filter(r=>r.k==='U'&&r.n&&!seen.has(r.n)&&seen.add(r.n)).map(r=>r.n).sort((a,b)=>a.localeCompare(b))};
 const overlayOK=()=>typeof SlopeOverlay!=='undefined'&&SlopeOverlay&&typeof SlopeOverlay.available==='function'&&SlopeOverlay.available()&&!(C.area&&C.area.slug!==REG.slug);
 // ---- the state the rest of the app (Day Planner) reads ----
 const rider=()=>({skill:typeof mySkill==='function'?mySkill():'',accepted:typeof apAccepted==='function'&&apAccepted()===true});
 function state(t){const area=C.area||AREA();
  return Avalanche.riderGate(Avalanche.assess(area.avalanche?C.brief:null,t??now(),area),rider())}   // S1: level + rules on top of the bulletin
 // M3: the overlay never outlives the rules (this area only; a fixture for another area never drives it)
 const guard=Avalanche.overlayGuard({state:()=>{const s=state();return overlayOK()?s:Object.assign({},s,{allowOffPiste:false})},overlay:()=>typeof SlopeOverlay!=='undefined'?SlopeOverlay:null});
 // ---- fetching (trip API) and the dev fixture ----
 async function load(force){if(FIX)return loadFix();if(!SERVER||!REG.avalanche||C.busy)return;if(!force&&C.brief&&Date.now()-C.t<30*60e3)return;
  C.busy=true;C.t=Date.now();
  try{const r=await fetch(`${TRIP_API}?action=conditions&region=${encodeURIComponent(REG.slug)}`);const b=await r.json();
   if(!r.ok||!b||b.v!==1)throw new Error((b&&b.error)||'no brief');
   if(!C.brief||b.at>=C.brief.at){C.brief=b;try{localStorage.setItem(CK,JSON.stringify(b))}catch(e){}}C.err='';C.offline=false}
  catch(e){C.err='Couldn’t refresh: '+(navigator.onLine===false?'no connection':e.message);C.offline=!!C.brief;C.t=Date.now()-25*60e3}   // retry in ~5 min
  finally{C.busy=false}
  dispatchEvent(new Event('conditions'));guard.check();if(open())render()}
 async function loadFix(){if(C.fixLoaded)return;C.fixLoaded=true;const slug=FIX.replace(/-(calm|high)$/,'');
  try{const g=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
   const [json,H,reg]=await Promise.all([g(`tests/conditions/fixtures/${FIX}.json`),g(`tests/conditions/fixtures/wx/${FIX}.json`).catch(()=>null),slug===REG.slug?Promise.resolve(REG):g(`regions/${slug}/region.json`)]);
   const area={slug,name:reg.shortName||reg.name,tz:reg.tz,lat:reg.origin.lat,lon:reg.origin.lon,avalanche:reg.avalanche,treeline:SnowRules.TREELINE[slug]||2000};
   const lists=Avalanche.srcList(area.avalanche.source).map(s=>Avalanche.parse(json,s,area.avalanche.regionIds.filter(id=>Avalanche.sourceFor(area.avalanche,id)===s)));
   const bs=Avalanche.merge(lists),t=DEVQ.get('condnow')?Date.parse(DEVQ.get('condnow')):Avalanche.devNow(bs);
   C.area=area;C.fixNow=t;C.brief=Avalanche.brief(area,bs,H,[{key:'fixture',ok:true}],Avalanche.devNow(bs),SnowRules);
   C.devNote=`Dev fixture "${FIX}"${slug!==REG.slug?` (${reg.shortName||slug})`:''}: ${new Date(t).toISOString().slice(0,16).replace('T',' ')} UTC counts as now, in dev mode only.`}
  catch(e){C.err='Fixture: '+e.message}
  dispatchEvent(new Event('conditions'));guard.check();if(open())render()}
 // ---- the panel (in the list sheet, like Ski days) ----
 const open=()=>curList==='cond'&&!listp.classList.contains('hide')&&apAccepted();   // not while the rules screen is up
 function render(){if(!REG.avalanche&&!FIX){listp.innerHTML='<div class="lh"><h3 style="margin:0">Off-piste conditions</h3></div><p class="note">There is no avalanche bulletin source for this area yet, so SkiTrip shows no off-piste information here.</p>';return}
  const st=state(),reg=C.area&&C.area.slug!==REG.slug?C.area:null;
  let h=CondView.view(st,C.brief,{name:reg?reg.name||reg.slug:REG.shortName||REG.name,tz:(C.area||AREA()).tz,now:now(),fT:v=>v==null?'–':uTemp(v),fZ:v=>v==null?'–':uAlt(v),fW:kmh,fV:vis,fS:v=>units.d==='i'?Math.round(v/2.54)+' in':Math.round(v)+' cm',
   routes:reg?[]:routes(),overlay:overlayOK(),overlayOn:guard.isOn(),offline:C.offline||(!FIX&&C.brief&&Date.now()-C.brief.at>60*60e3),devNote:C.devNote});
  h+=`<div class="cvbar">${FIX?'':`<button id="cvRef">${C.busy?'Refreshing…':'Refresh'}</button>`}</div>${C.err?`<p class="note" style="color:#b42318">${esc(C.err)}</p>`:''}${!SERVER&&!FIX?'<p class="note">Live bulletins come through the trip API, which this page doesn’t call (local preview). Use ?dev=1&cond=&lt;fixture&gt;.</p>':''}`;
  listp.innerHTML=h;
  const rb=listp.querySelector('#cvRef');if(rb)rb.onclick=()=>{load(true);render()};
  const ob=listp.querySelector('#cvOv');if(ob)ob.onclick=()=>{guard.toggle();render()}}
 function openCond(){closeSugg();card.classList.add('hide');curList='cond';listp.classList.remove('hide');setChip('cond');
  if(!apAccepted()){apAcceptScreen(listp,()=>{render();load()},()=>{listp.classList.add('hide');setChip(null)});return}
  render();load()}
 window.openCond=openCond;
 // ---- the chip: Advanced Plus riders, or ?dev=1 ----
 R.setProperty('--i-cond',svgURL('M12 3 2 20h20L12 3zm0 4.5 6.6 11.5H5.4L12 7.5zM11 11v4h2v-4h-2zm0 5v2h2v-2h-2z'));
 const chipB=el('button',{'data-c':'cond'},`${ic('cond')}Off-piste`);
 const syncChip=()=>{const on=DEVC||mySkill()==='advanced_plus';if(on&&!chipB.isConnected){const ref=chips.querySelector('[data-c="days"]');chips.insertBefore(chipB,ref||null)}else if(!on&&chipB.isConnected)chipB.remove()};
 syncChip();addEventListener('skill',()=>{syncChip();guard.check();if(mySkill()==='advanced_plus')load();if(open())render()});   // away from Advanced Plus: overlay off
 addEventListener('units',()=>{if(open())render()});
 // a level or rules change in another tab: close the gate here at once, not at the next minute tick
 addEventListener('storage',()=>{syncChip();guard.check();open()&&render()});
 // the kept brief ages: redraw while open (a bulletin can run out), refresh every 30 min while open, once at start for AP riders
 setInterval(()=>{guard.check();if(open()){if(!document.hidden)load();render()}},60e3);   // the guard runs with the panel closed too
 document.addEventListener('visibilitychange',()=>{guard.check();if(!document.hidden&&open())render()});
 if(FIX&&DEVQ.get('condopen')==='1')setTimeout(openCond,300);
 if(mySkill()==='advanced_plus'||FIX)setTimeout(()=>load(),4000);
 // ---- credits (Map panel line and the About text): every bulletin source this area uses ----
 addEventListener('load',()=>{const L=REG.avalanche?Avalanche.srcList(REG.avalanche.source).map(s=>Avalanche.SOURCES[s]).filter(Boolean):[];if(!L.length)return;
  const s=$('hSmall');if(s&&!/Avalanche bulletin/.test(s.textContent))s.textContent+=' '+L.map(x=>x.credit).join(' ');
  const a=document.querySelector('#lyr .attr');if(a&&!/avalanche/i.test(a.innerHTML))a.insertAdjacentHTML('beforeend',' · Avalanche bulletins: '+L.map(x=>`<a href="${esc(x.lic.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`).join(', '))});
 window.Conditions={state,area:()=>(C.area||AREA()).slug,fixture:()=>FIX&&C.brief?FIX:null,open:openCond,refresh:()=>load(true),brief:()=>C.brief,check:()=>guard.check(),overlayOn:()=>guard.isOn(),toggleOverlay:()=>{const r=guard.toggle();if(open())render();return r}}}
