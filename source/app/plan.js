// ---------- trip plan (shared itinerary, backed by Neon through the trip API) ----------
// Inlined into template.html by pipeline/assemble.py (placeholder /*__PLAN__*/), so it shares scope with the map code.
// Identity without login: pick yourself from the trip's members; remembered on this phone.
// Access: the trip code comes from the shared link (?trip=CODE) and is remembered; the API rejects anything without it.
const TRIP_API='https://br-nameless-darkness-bg308duf-tripapi.compute.c-9.eu-central-1.aws.neon.tech/';
const TK='urc_trip_code',MK='urc_member',CK='urc_plan_cache',DK='urc_plan_day';
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
// Keep ?trip=CODE in the address so "Add to Home Screen" (which has its own storage on iPhone) still opens the trip.
{const u=new URL(location.href),c=u.searchParams.get('trip')||(location.hash.match(/trip=([\w-]+)/)||[])[1];
 if(c)lsSet(TK,c);const k=lsGet(TK);if(k&&u.searchParams.get('trip')!==k&&/^https?:/.test(location.protocol)){u.searchParams.set('trip',k);u.hash='';history.replaceState(null,'',u.pathname+u.search)}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugK=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const KIND={ski_route:'Ski route',lunch:'Lunch',apres:'Après',dinner:'Dinner',meetup:'Meet-up',lesson:'Lesson',rental:'Rental',transfer:'Transfer',free:'Free time',custom:'Other'};
const KCOL={ski_route:'#ffd23f',lunch:'#7d5a3c',apres:'#f2b632',dinner:'#b42318',meetup:'#1a73e8',lesson:'#2f6fd6',rental:'#5a6672',transfer:'#c9d3dc',free:'#9fd3a8',custom:'#c9d3dc'};
const dayLabel=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const isoOfDay=i=>new Date(SEASON0+i*864e5).toISOString().slice(0,10);
const dayIdx=iso=>Math.max(0,Math.min(141,Math.round((Date.parse(iso+'T00:00:00Z')-SEASON0)/864e5)));
const hhmm=h=>{const m=Math.round(h*60);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const plan={data:null,err:'',edit:null,busy:false,timer:0};
try{plan.data=JSON.parse(lsGet(CK)||'null')}catch(e){}

const css=document.createElement('style');css.textContent=`
#planp h3{font:800 18px/1.15 Archivo,sans-serif;margin:0}
#planp .ph{display:flex;align-items:center;justify-content:space-between;gap:8px}
#planp .ph button,#planp .lnk{min-height:36px;font-size:13px;box-shadow:none;background:rgba(15,76,129,.09);padding:0 10px}
#planp .day{font:800 14px Archivo,sans-serif;margin:10px 0 2px;opacity:.85}
#planp .it{display:grid;grid-template-columns:46px minmax(0,1fr);gap:8px;background:rgba(255,255,255,.7);border-radius:12px;padding:8px;border-left:5px solid var(--kc,#ccc)}
#planp .it .t{font-weight:800;font-size:14px}#planp .it .t small{display:block;font-weight:600;opacity:.6;font-size:11px}
#planp .it b{display:block;font-size:15px;line-height:1.2}#planp .it p{margin:2px 0;font-size:13px;opacity:.82;overflow-wrap:anywhere}
#planp .it .ia{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
#planp .it .ia button{min-height:34px;font-size:13px;padding:0 10px;box-shadow:none;background:rgba(15,76,129,.09)}
#planp .it .ia button.in{background:var(--accent);color:#fff}
#planp .who{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#planp .who button{min-height:48px;font-weight:800;background:rgba(15,76,129,.09);box-shadow:none}
#planp input,#planp textarea{font:600 15px Archivo,system-ui,sans-serif;width:100%;min-height:44px;border:0;border-radius:12px;padding:8px 12px;background:rgba(15,76,129,.08);color:var(--ink)}
#planp textarea{min-height:64px;resize:vertical}
#planp .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#planp .pri{background:var(--accent);color:#fff;box-shadow:none}
#planp .empty{font-size:14px;opacity:.75;margin:6px 0}
`;document.head.appendChild(css);
const pp=document.createElement('div');pp.id='planp';pp.className='pill panel hide';document.body.appendChild(pp);

async function api(action,body={}){const code=lsGet(TK);if(!code)throw new Error('No trip code');
 const r=await fetch(TRIP_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,action,member:lsGet(MK),...body})});
 const j=await r.json().catch(()=>({error:'Server error'}));if(!r.ok)throw Object.assign(new Error(j.error||'Request failed'),{status:r.status});return j}
async function planLoad(){if(!lsGet(TK))return renderPlan();try{const d=await api('load');plan.data=d;plan.err='';lsSet(CK,JSON.stringify(d));
  if(lsGet(MK)&&!d.members.some(m=>m.id===lsGet(MK)))lsSet(MK,null)}
 catch(e){plan.err=e.status===403?'That trip code isn\'t valid. Ask for the trip link again.':'Offline: showing the last saved plan.';if(e.status===403){lsSet(TK,null);plan.data=null}}
 renderPlan()}
const me=()=>plan.data&&plan.data.members.find(m=>m.id===lsGet(MK));
const placeById=id=>plan.data&&plan.data.places.find(p=>p.id===id);
const memberName=id=>(plan.data.members.find(m=>m.id===id)||{}).name||'?';

function openPlan(){pp.classList.remove('hide');$('bPlan').classList.add('on');$('routep').classList.add('hide');$('bRoute').classList.remove('on');renderPlan();planLoad();
 clearInterval(plan.timer);plan.timer=setInterval(()=>{if(!pp.classList.contains('hide')&&!plan.edit)planLoad()},30000)}
function closePlan(){pp.classList.add('hide');$('bPlan').classList.remove('on');clearInterval(plan.timer)}

function renderPlan(){const d=plan.data;let h='';
 if(!lsGet(TK)){h=`<div class="ph"><h3>Trip plan</h3></div><p class="note">Open the trip link from the group chat, or paste the trip code here.</p>
  <input id="pCode" placeholder="Trip code, e.g. urc-…" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="pri" id="pJoin">Join trip</button>${plan.err?`<p class="warn">${esc(plan.err)}</p>`:''}`;
  pp.innerHTML=h;$('pJoin').onclick=()=>{const v=$('pCode').value.trim();if(v){lsSet(TK,v);plan.err='';planLoad()}};return}
 if(!d){pp.innerHTML=`<div class="ph"><h3>Trip plan</h3></div><p class="note">${esc(plan.err||'Loading the plan…')}</p>`;return}
 const m=me();
 if(!m||plan.edit==='who'){h=`<div class="ph"><h3>Who are you?</h3>${m?'<button id="pBack">Back</button>':''}</div><p class="note">${esc(d.trip.name)}. Pick yourself. This phone remembers it.</p>
  <div class="who">${d.members.map(x=>`<button data-m="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div>`;
  pp.innerHTML=h;pp.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{lsSet(MK,b.dataset.m);plan.edit=null;renderPlan()});if($('pBack'))$('pBack').onclick=()=>{plan.edit=null;renderPlan()};return}
 if(plan.edit==='rename'){pp.innerHTML=`<div class="ph"><h3>Your name</h3><button id="pBack">Back</button></div><input id="pName" maxlength="40" value="${esc(m.name)}">
  <div class="two"><select id="pGear"><option value="">Skis or board?</option><option value="ski">Skis</option><option value="board">Snowboard</option></select>
  <select id="pSkill"><option value="">Level?</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></div>
  <button class="pri" id="pSaveMe">Save</button><p class="note" id="pMsg"></p>`;$('pGear').value=m.gear||'';$('pSkill').value=m.skill||'';
  $('pBack').onclick=()=>{plan.edit=null;renderPlan()};
  $('pSaveMe').onclick=async()=>{try{await api('update_member',{name:$('pName').value,gear:$('pGear').value||null,skill:$('pSkill').value||null});plan.edit=null;await planLoad()}catch(e){$('pMsg').textContent=e.message}};return}
 if(plan.edit&&typeof plan.edit==='object')return renderForm(plan.edit);
 const items=d.items||[],byDay={};items.forEach(it=>(byDay[it.day]=byDay[it.day]||[]).push(it));
 h=`<div class="ph"><h3>Trip plan</h3><button id="pWho" title="Switch person">You: ${esc(m.name)}</button></div>
  <div class="row"><button class="pri" id="pAdd">+ Add to plan</button><button id="pRename">Edit me</button></div>${plan.err?`<p class="warn">${esc(plan.err)}</p>`:''}`;
 const days=Object.keys(byDay).sort();
 if(!days.length)h+=`<p class="empty">Nothing planned yet. Add a lunch, an après or a ski route. From any hut or bar card, tap <b>Add to plan</b>; after finding a route, tap <b>Save to plan</b>.</p>`;
 days.forEach(day=>{h+=`<div class="day">${dayLabel(day)}</div>`;byDay[day].forEach(it=>{const pl=placeById(it.place_id),going=it.people.filter(p=>p.status==='going'),mine=it.people.find(p=>p.profile_id===m.id);
  h+=`<div class="it" style="--kc:${KCOL[it.kind]||'#ccc'}"><div class="t">${it.start_time||'—'}${it.end_time?`<small>to ${it.end_time}</small>`:''}<small>${esc(KIND[it.kind]||it.kind)}</small></div><div>
   <b>${esc(it.title)}</b>${pl?`<p>${esc(pl.name)}</p>`:''}${it.notes?`<p>${esc(it.notes)}</p>`:''}
   <p>${going.length?`Going: ${going.map(p=>esc(memberName(p.profile_id))).join(', ')}`:'Nobody in yet'}</p>
   <div class="ia"><button data-in="${esc(it.id)}" class="${mine&&mine.status==='going'?'in':''}">${mine&&mine.status==='going'?'I\'m in ✓':'I\'m in'}</button>
   ${it.route||pl?`<button data-show="${esc(it.id)}">${it.route?'Show route':'Show on map'}</button>`:''}<button data-ed="${esc(it.id)}">Edit</button></div></div></div>`})});
 pp.innerHTML=h;
 $('pWho').onclick=()=>{plan.edit='who';renderPlan()};$('pRename').onclick=()=>{plan.edit='rename';renderPlan()};$('pAdd').onclick=()=>{plan.edit={};renderPlan()};
 pp.querySelectorAll('[data-in]').forEach(b=>b.onclick=async()=>{const it=items.find(x=>x.id===b.dataset.in),mine=it.people.find(p=>p.profile_id===m.id);
  b.disabled=true;try{await api('rsvp',{id:it.id,status:mine&&mine.status==='going'?'out':'going'});await planLoad()}catch(e){plan.err=e.message;renderPlan()}});
 pp.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{plan.edit=Object.assign({},items.find(x=>x.id===b.dataset.ed));renderPlan()});
 pp.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>showItem(items.find(x=>x.id===b.dataset.show)))}

function placeOptsDB(sel){const d=plan.data,g={hut:'Huts',apres:'Après',restaurant:'Town spots',bar:'Town spots',town_spot:'Town spots',town:'Towns'},grp={};
 d.places.forEach(p=>{const k=g[p.kind]||'Other';(grp[k]=grp[k]||[]).push(p)});
 return '<option value="">No place</option>'+['Après','Huts','Town spots','Towns','Other'].filter(k=>grp[k]).map(k=>`<optgroup label="${k}">${grp[k].map(p=>`<option value="${esc(p.id)}"${p.id===sel?' selected':''}>${esc(p.name)}</option>`).join('')}</optgroup>`).join('')}
function renderForm(it){const isNew=!it.id,day=it.day||lsGet(DK)||isoOfDay(Math.max(0,italyNow().day));
 pp.innerHTML=`<div class="ph"><h3>${isNew?'Add to plan':'Edit plan item'}</h3><button id="pBack">Cancel</button></div>
  <label for="pDay">Day</label><input id="pDay" type="date" value="${esc(day)}">
  <div class="two"><div><label for="pSt">From</label><input id="pSt" type="time" value="${esc(it.start_time||'')}"></div><div><label for="pEt">Until</label><input id="pEt" type="time" value="${esc(it.end_time||'')}"></div></div>
  <label for="pKind">What</label><select id="pKind">${Object.entries(KIND).map(([k,v])=>`<option value="${k}"${(it.kind||'lunch')===k?' selected':''}>${v}</option>`).join('')}</select>
  <label for="pTitle">Title</label><input id="pTitle" maxlength="120" value="${esc(it.title||'')}" placeholder="e.g. Lunch at Graffer">
  <label for="pPlace">Where</label><select id="pPlace">${placeOptsDB(it.place_id)}</select>
  <label for="pNotes">Notes</label><textarea id="pNotes" maxlength="2000" placeholder="Booking name, who's paying, meet at the gondola…">${esc(it.notes||'')}</textarea>
  ${it.route?`<p class="note">Includes a saved ski route: ${esc(it.route.name||'')}</p>`:''}
  <div class="row"><button class="pri" id="pSave">${isNew?'Add':'Save'}</button>${isNew?'':'<button id="pDel" style="background:rgba(200,30,30,.09);color:#b42318">Delete</button>'}</div><p class="note" id="pMsg"></p>`;
 $('pBack').onclick=()=>{plan.edit=null;renderPlan()};
 $('pPlace').onchange=()=>{if(!$('pTitle').value){const p=placeById($('pPlace').value);if(p)$('pTitle').value=(KIND[$('pKind').value]||'')+' at '+p.name}};
 $('pSave').onclick=async()=>{const item={id:it.id,day:$('pDay').value,start_time:$('pSt').value||null,end_time:$('pEt').value||null,kind:$('pKind').value,title:$('pTitle').value,place_id:$('pPlace').value||null,notes:$('pNotes').value,route:it.route||null};
  $('pSave').disabled=true;try{await api('save_item',{item});lsSet(DK,item.day);plan.edit=null;await planLoad()}catch(e){$('pMsg').textContent=e.message;$('pSave').disabled=false}};
 if($('pDel'))$('pDel').onclick=async()=>{const b=$('pDel');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete for everyone';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Delete'}},4000);return}try{await api('delete_item',{id:it.id});plan.edit=null;await planLoad()}catch(e){$('pMsg').textContent=e.message}}}

// From a hut or town-spot card: open the add form pre-filled with that place.
function planAddFromPlace(k,i){const key=k==='hut'?'hut:'+slugK(huts[i].n):'spot:'+slugK(SPOTS[i].n);openPlan();
 const go=()=>{if(!plan.data||!me()){renderPlan();return}const p=plan.data.places.find(q=>q.map_key===key);
  const kind=k==='hut'?(huts[i].ap&&italyNow().h>=14?'apres':'lunch'):SPOTS[i].c==='eat'?'dinner':'apres';
  plan.edit={kind,place_id:p?p.id:null,title:(KIND[kind])+' at '+(p?p.name:(k==='hut'?huts[i].n:SPOTS[i].n)),start_time:kind==='lunch'?'12:30':kind==='dinner'?'20:00':'16:00'};renderPlan()};
 plan.data?go():planLoad().then(go)}

// From the route planner: store what the planner needs to re-run the route (names + coords, never PL indexes).
const plRef=i=>{const p=PL[i];return p?{n:p.n,x:Math.round(p.x),z:Math.round(p.z)}:null};
function planSaveRoute(){if(!lastRoute)return;const fv=$('rFrom').value,tv=$('rTo').value,dI=+$('rDay').value,tm=$('rTime').value;
 const route={name:lastRoute.name,from:fv==='me'?'me':plRef(+fv),to:plRef(+tv),stops:stops.map(s=>Object.assign(plRef(s.p)||{},{stay:s.stay})),mode:rMode,leave:tm,day:isoOfDay(dI)};
 const dest=PL[+tv],key=dest&&(dest.hut!=null?'hut:'+slugK(huts[dest.hut].n):dest.spot!=null?'spot:'+slugK(SPOTS[dest.spot].n):null);
 openPlan();const go=()=>{if(!plan.data||!me()){renderPlan();return}const p=key&&plan.data.places.find(q=>q.map_key===key);
  plan.edit={kind:'ski_route',day:route.day,start_time:tm==='now'?null:hhmm(+tm),title:lastRoute.name,place_id:p?p.id:null,route};renderPlan()};plan.data?go():planLoad().then(go)}

const findPL=r=>{if(!r||r==='me')return r==='me'?'me':'';let i=PL.findIndex(p=>p.n===r.n&&p.g!=='Removed');
 if(i<0){let bd=1e9;PL.forEach((p,k)=>{if(p.g==='Removed')return;const d=Math.hypot(p.x-r.x,p.z-r.z);if(d<bd){bd=d;i=k}});if(bd>400)i=-1}return i<0?'':String(i)};
function showItem(it){if(!it)return;
 if(it.route){const R=it.route;closePlan();setMode('over');openRoute();$('rFrom').value=findPL(R.from)||$('rFrom').value;$('rTo').value=findPL(R.to);
  stops.length=0;(R.stops||[]).forEach(s=>{const i=findPL(s);if(i)stops.push({p:+i,stay:s.stay||0})});renderStops();
  rMode=R.mode||'fast';document.querySelectorAll('#rMode button').forEach(x=>x.classList.toggle('on',x.dataset.m===rMode));
  $('rDay').value=String(dayIdx(it.day||R.day));$('rTime').value=R.leave&&[...$('rTime').options].some(o=>o.value===String(R.leave))?String(R.leave):'now';
  if($('rTo').value)findRoute();return}
 const p=placeById(it.place_id);if(!p)return;const [x,z]=LL(p.lat,p.lon);
 const hi=p.map_key&&p.map_key.startsWith('hut:')?huts.findIndex(h=>'hut:'+slugK(h.n)===p.map_key):-1,si=p.map_key&&p.map_key.startsWith('spot:')?SPOTS.findIndex(s=>'spot:'+slugK(s.n)===p.map_key):-1;
 if(coarse)closePlan();setMode('over');st.orb.tx=x;st.orb.tz=z;st.orb.r=si>=0?1100:2200;if(hi>=0)showCard('hut',hi);else if(si>=0)showCard('spot',si)}

$('bPlan').onclick=()=>pp.classList.contains('hide')?openPlan():closePlan();
