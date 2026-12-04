// ---------- groups & trip plan (sign-in with email code, groups = trips, shared itinerary) ----------
// Inlined into template.html by pipeline/assemble.py (placeholder /*__PLAN__*/), so it shares scope with the map code.
// Maps stay free; signing in is only needed for groups. Sign-in runs through the trip API (Safari blocks Neon Auth's
// cross-site cookie), which returns an opaque session token kept on this device and sent as a Bearer header.
const TRIP_API='https://br-nameless-darkness-bg308duf-tripapi.compute.c-9.eu-central-1.aws.neon.tech/';
const SITE_URL='https://brennerjames4-png.github.io/SkiTrip/';
const AK='urc_auth',EK='urc_email',GK='urc_group',JK='urc_join',CK='urc_plan_cache',DK='urc_plan_day';
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
// Invite links: ?join=CODE (and the older ?trip=CODE links) are remembered until the person is signed in, then used.
{const u=new URL(location.href),c=u.searchParams.get('join')||u.searchParams.get('trip');
 if(c){lsSet(JK,c);u.searchParams.delete('join');u.searchParams.delete('trip');if(/^https?:/.test(location.protocol))history.replaceState(null,'',u.pathname+u.search+u.hash)}}
// People who used the trip link before sign-in existed still have its code saved: turn it into a pending invite.
{const old=lsGet('urc_trip_code');if(old&&!lsGet(JK))lsSet(JK,old)}
['urc_trip_code','urc_member'].forEach(k=>lsSet(k,null));   // pre-login keys, no longer used
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugK=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const KIND={ski_route:'Ski route',lunch:'Lunch',apres:'Après',dinner:'Dinner',meetup:'Meet-up',lesson:'Lesson',rental:'Rental',transfer:'Transfer',free:'Free time',custom:'Other'};
const KCOL={ski_route:'#ffd23f',lunch:'#7d5a3c',apres:'#f2b632',dinner:'#b42318',meetup:'#1a73e8',lesson:'#2f6fd6',rental:'#5a6672',transfer:'#c9d3dc',free:'#9fd3a8',custom:'#c9d3dc'};
const dayLabel=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const dateRange=(a,b)=>a?(b&&b!==a?dayLabel(a)+' – '+dayLabel(b):dayLabel(a)):'Dates not set';
const isoOfDay=i=>new Date(SEASON0+i*864e5).toISOString().slice(0,10);
const dayIdx=iso=>Math.max(0,Math.min(SEASON_N,Math.round((Date.parse(iso+'T00:00:00Z')-SEASON0)/864e5)));
const hhmm=h=>{const m=Math.round(h*60);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
// view: plan | groups | create | join | claim | account | areas | form
const plan={data:null,me:null,trips:null,regions:null,err:'',view:'plan',edit:null,claim:null,timer:0,step:'email'};
try{const c=JSON.parse(lsGet(CK)||'null');if(c&&c.trip&&c.trip.id===lsGet(GK))plan.data=c}catch(e){}
// The trip's ski area (the API returns it with the trip) and whether it is the map that is open.
const tripRegion=()=>{const t=plan.data&&plan.data.trip;return t&&((t.region&&t.region.slug)||t.region_slug)||null};
const tripOnThisMap=()=>{const s=tripRegion();return !s||s===REG.slug};
// Open another ski area: the page reloads with ?region=<slug> (remembered as the last area) and fetches that area's files.
function openRegion(slug){lsSet('urc_region',slug);const u=new URL(location.href);u.searchParams.set('region',slug);location.href=u.pathname+u.search+u.hash}

const css=document.createElement('style');css.textContent=`
#planp h3{font:800 20px/1.15 Archivo,sans-serif;margin:0}
#planp .ph{display:flex;align-items:center;justify-content:space-between;gap:8px}
#planp .phb{display:flex;gap:6px;flex-shrink:0}#planp #aRef .rfi{display:inline-block;font-style:normal}#planp #aRef.busy{opacity:.7;pointer-events:none}#planp #aRef.busy .rfi{animation:rfspin .9s linear infinite}@keyframes rfspin{to{transform:rotate(360deg)}}
#planp .ph button,#planp .lnk{min-height:40px;font-size:13px;box-shadow:none;background:rgba(15,76,129,.09);padding:0 12px}
#planp .sub{font-size:13px;color:var(--sub,#5b6773);margin:2px 0 6px}
#planp .day{font:800 14px Archivo,sans-serif;margin:10px 0 2px;opacity:.85}
#planp .it{display:grid;grid-template-columns:46px minmax(0,1fr);gap:8px;background:rgba(15,76,129,.04);border-radius:12px;padding:8px;border-left:5px solid var(--kc,#ccc)}
#planp .it .t{font-weight:800;font-size:14px}#planp .it .t small{display:block;font-weight:600;opacity:.6;font-size:11px}
#planp .it b{display:block;font-size:15px;line-height:1.2}#planp .it p{margin:2px 0;font-size:13px;opacity:.82;overflow-wrap:anywhere}
#planp .it .ia{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
#planp .it .ia button{min-height:40px;font-size:13px;padding:0 12px;box-shadow:none;background:rgba(15,76,129,.09)}
#planp .it .ia button.in{background:var(--accent);color:#fff}
#planp .it p.seat{font-weight:700;opacity:.9}#planp .it p.seat.warn{color:#b54708}#planp .it p.seat.warn i{font-style:normal;margin-right:3px}
#planp .gact{display:flex;gap:6px;flex-wrap:wrap;margin-top:14px}#planp .gact button{background:transparent;color:#b42318;box-shadow:none;min-height:40px;font-size:13px}
#planp .gdel{margin-top:8px;padding:10px;border-radius:12px;background:rgba(200,30,30,.06)}#planp .gdel p{margin:0 0 6px;font-size:13px}
#planp .gdel button.dz{background:#b42318;color:#fff}#planp .gdel button.dz:disabled{opacity:.45}
#planp .who{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.aprules{margin:6px 0 12px;padding-left:20px;font-size:14px;line-height:1.4}.aprules li{margin:0 0 7px}.aprules li:nth-last-child(-n+2){font-weight:700}
.apacc h3{margin:0}#apYes{background:var(--accent);color:#fff;width:100%;min-height:48px;border-radius:24px;margin:4px 0}#apNo{width:100%;min-height:44px;background:transparent;box-shadow:none;color:var(--sub)}
#planp .who button{min-height:48px;font-weight:800;background:rgba(15,76,129,.09);box-shadow:none}
#planp input,#planp textarea{font:600 16px Archivo,system-ui,sans-serif;width:100%;min-height:46px;border:0;border-radius:12px;padding:8px 12px;background:rgba(15,76,129,.08);color:var(--ink);-webkit-user-select:text;user-select:text}
#planp input.code{letter-spacing:.35em;font-size:22px;text-align:center}
#planp textarea{min-height:64px;resize:vertical}
#planp .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#planp .pri{background:var(--accent);color:#fff;box-shadow:none}
#planp .empty{font-size:14px;opacity:.75;margin:6px 0}
#planp .card{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px;border-radius:14px;background:rgba(15,76,129,.05);text-align:left;width:100%;box-shadow:none;min-height:64px}
#planp .card .av{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:var(--accent);color:#fff;font:800 18px Archivo,sans-serif}
#planp .card b{display:block;font-size:15px}#planp .card small{display:block;font-size:12.5px;color:var(--sub,#5b6773);font-weight:600}
#planp .acard{display:grid;gap:4px;margin:0 0 8px}#planp .acard .card{margin:0}
#planp .adl{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:0 4px 0 58px;font-size:12.5px;font-weight:600;color:var(--sub,#5b6773)}#planp .adl span{flex:1}#planp .adl .ok{color:#1d6b3a}
#planp .adl button{min-height:34px;padding:0 14px;border-radius:17px;font-size:13px;box-shadow:none;background:rgba(15,76,129,.09);color:var(--accent)}#planp .adl button[data-sure]{background:rgba(200,30,30,.1);color:#b42318}
#planp .abar{flex-basis:100%;display:block;height:6px;border-radius:3px;background:rgba(15,76,129,.12);overflow:hidden}#planp .abar b{display:block;height:100%;background:var(--accent);border-radius:3px;transition:width .2s}
#planp .card.on{outline:2px solid var(--accent)}#planp .card.on[data-area]{color:var(--ink)}
#planp .mem{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}#planp .mem button{min-height:0;box-shadow:none;border:0;font:inherit;font-size:12.5px;font-weight:700;padding:4px 9px;border-radius:12px;background:rgba(15,76,129,.08);opacity:.55;font-style:italic;color:inherit;cursor:pointer}#planp .mem button[data-sure]{opacity:1;font-style:normal;background:rgba(200,30,30,.12);color:#b42318}#planp .mem span{font-size:12.5px;font-weight:700;padding:4px 9px;border-radius:12px;background:rgba(15,76,129,.08)}
#planp .mem span.ph{opacity:.55;font-style:italic}
#planp .sep{height:1px;background:rgba(15,76,129,.12);margin:8px 0}
#planp .mehd{justify-content:flex-start;gap:12px;margin:2px 0 12px}
#planp .meav{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.6);box-shadow:var(--g-soft-shadow,none);color:var(--sub,#5b6773);font:800 19px Archivo,sans-serif}
#planp .meav.in{background:#7c3aed;color:#fff}#planp .meav .ic{width:28px;height:28px}
#planp .men{min-width:0}#planp .men h3{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#planp .men small{display:block;font-size:13px;color:var(--sub,#5b6773);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#planp .meprefs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#planp .mep{padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.6);box-shadow:var(--g-soft-shadow,none);min-width:0}
#planp .mep small{display:block;font-size:11.5px;font-weight:700;color:var(--sub,#5b6773);text-transform:uppercase;letter-spacing:.04em}
#planp .mep b{display:block;font:800 15px/1.25 Archivo,sans-serif;margin-top:2px;overflow-wrap:anywhere}#planp .mep b.unset{color:var(--sub,#5b6773);font-weight:700}
#planp .meedit{width:100%;min-height:44px;margin:10px 0 4px;border-radius:22px;background:rgba(15,76,129,.09);box-shadow:var(--g-soft-shadow,none);color:var(--accent);font:700 15px Archivo,sans-serif}#planp .meedit:disabled{opacity:.6}
#planp .mever{margin:14px 2px 2px;font-size:12.5px;color:var(--sub,#5b6773);font-weight:600}
#planp .mever summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;min-height:32px}#planp .mever summary::-webkit-details-marker{display:none}
#planp .mever .wn{color:var(--accent);font-weight:700}#planp .mever .wn::after{content:' ›'}#planp .mever[open] .wn::after{content:' ⌄'}
#planp .mever ul{margin:6px 0 0;padding-left:18px;font-size:13px;line-height:1.4;color:var(--ink,#1b2733);font-weight:500}#planp .mever li{margin:0 0 6px}
#planp .mesec{font:800 12px Archivo,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--sub,#5b6773);margin:16px 2px 6px}
#planp .merow{margin:0 0 8px;background:rgba(255,255,255,.6);box-shadow:var(--g-soft-shadow,none)}
#planp .merow .av{background:var(--g-tint,var(--accent));box-shadow:var(--g-tint-shadow,none)}#planp .merow .av .ic{color:#fff;width:22px;height:22px}#planp #meDay .av{background:#1d6b3a;box-shadow:none}
#planp .merow .go{font-size:22px;color:var(--sub,#5b6773)}
#planp .mein{margin:14px 0 4px;padding:12px;border-radius:16px;background:rgba(15,76,129,.06)}#planp .mein p{margin:0 0 8px;font-size:13.5px;line-height:1.35}#planp .mein .pri{width:100%;min-height:46px;border-radius:23px}
#planp .urow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 0;font-size:14px;font-weight:600}
#planp .useg{display:flex;flex:none;background:rgba(15,76,129,.08);border-radius:20px;padding:3px;gap:2px}
#planp .useg button{min-height:34px;padding:0 14px;border-radius:17px;box-shadow:none;background:transparent;font-size:13px;font-weight:700}
#planp .useg button.on{background:var(--g-tint,var(--accent));color:#fff;box-shadow:var(--g-tint-shadow,none)}
#planp .who button.pri{background:var(--g-tint,var(--accent));color:#fff}

`;document.head.appendChild(css);
const pp=document.createElement('div');pp.id='planp';pp.className='pill panel hide';document.body.appendChild(pp);

const authed=()=>!!lsGet(AK);
async function api(action,body={}){const h={'Content-Type':'application/json'},t=lsGet(AK);if(t)h.Authorization='Bearer '+t;
 let r;try{r=await fetch(TRIP_API,{method:'POST',headers:h,body:JSON.stringify({action,...body})})}catch(e){throw Object.assign(new Error('You\'re offline. Showing what was saved on this phone.'),{offline:true})}
 const j=await r.json().catch(()=>({error:'Server error'}));
 if(r.status===401&&t){lsSet(AK,null);plan.me=null;plan.trips=null;plan.data=null}
 if(!r.ok)throw Object.assign(new Error(j.error||'Request failed'),{status:r.status});return j}
const activeTrip=()=>plan.trips&&plan.trips.find(t=>t.id===lsGet(GK));
const me=()=>plan.data&&plan.data.members.find(m=>m.id===plan.data.me);
// Seats (lunch, dinner, après): who an item is for is the whole group as it is now, minus anyone who marked themselves
// out of it, so the warning follows people joining and leaving. Booked for fewer than that: a warning sign.
const SEATED={lunch:1,dinner:1,apres:1};
function seatInfo(it,members){if(!SEATED[it.kind]||!(it.party_size>0))return null;const ids=new Set(members.map(m=>m.id)),out=(it.people||[]).filter(p=>p.status==='out'&&ids.has(p.profile_id)).length,n=Math.max(0,members.length-out);
 return {booked:it.party_size,n,out,short:it.party_size<n,text:'Booked for '+it.party_size+(it.party_size<n?(out?', '+n+' people coming':', group is '+n):'')}}
window.__seatInfo=seatInfo;
const placeById=id=>plan.data&&plan.data.places.find(p=>p.id===id);
const memberName=id=>(plan.data.members.find(m=>m.id===id)||{}).name||'?';
const ready=()=>authed()&&plan.data&&me();

// Refresh who you are + your groups, use a pending invite, then the active group's plan.
// ---------- ski level: beginner / intermediate / advanced / advanced_plus. Kept on this phone too (urc_skill), because ski-day
// recording uses it without an account: Advanced Plus riders get off-piste descents counted as runs (SkiDay.setLevel), and
// the off-piste conditions brief (cond.js). Advanced Plus replaced the old "expert" level (owner, 2 Dec 2026; migration 015).
const SKK='urc_skill';
if(lsGet(SKK)==='expert')lsSet(SKK,'advanced_plus');   // once: phones that picked "Expert" before the rename
const SKILLS=[['beginner','Beginner'],['intermediate','Intermediate'],['advanced','Advanced'],['advanced_plus','Advanced Plus']];
const AP_LINE='Advanced Plus: off-piste, for strong, experienced riders';
function mySkill(){return lsGet(SKK)||''}
// ---------- Advanced Plus: the screen someone must accept the first time they pick it (plan §7). Accepting is remembered on
// this phone under a versioned key: change AP_KEY when the rules on the screen change, so everyone sees them again.
const AP_KEY='urc_ap_accept_v1';
const apAccepted=()=>lsGet(AP_KEY)==='1';
const AP_RULES=['Advanced Plus adds off-piste information for the ski area: the official avalanche bulletin, the weather, and our own estimate of how the snow will feel by slope direction and time of day.',
 'It is information, never a verdict. SkiTrip never calls a slope safe. It only says whether conditions look favourable or unfavourable according to the avalanche service\'s bulletin.',
 'With no current avalanche bulletin (none, or one published more than 24 hours ago) SkiTrip shows no off-piste information at all.',
 'At avalanche danger level 4 or 5, SkiTrip makes no off-piste suggestions anywhere. At level 3 it warns you first and recommends a qualified mountain guide.',
 'There are no off-piste turn-by-turn directions. Only marked ski routes published by the resort are listed, labelled "marked ski route".',
 'Off-piste: carry an avalanche transceiver, shovel and probe and know how to use them. In Italy this is required by law in avalanche terrain.',
 'This is not a substitute for a qualified mountain guide.'];
// host: the panel to draw in; yes/no: what happens after Accept / Not now (declining never sets the level)
function apAcceptScreen(host,yes,no){host.innerHTML=`<div class="ph apacc"><h3>Advanced Plus: please read</h3></div><p class="sub">${esc(AP_LINE)}.</p>
  <ul class="aprules">${AP_RULES.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
  <button class="pri" id="apYes">I understand and accept</button><button class="lnk" id="apNo">Not now</button>`;
 host.querySelector('#apYes').onclick=()=>{lsSet(AP_KEY,'1');yes&&yes()};host.querySelector('#apNo').onclick=()=>{no&&no()}}
// A phone with no level of its own takes the one on your group profile (Advanced Plus only once its rules are accepted here).
function skillFromProfile(){const m=me();if(mySkill()||!m||!m.skill)return;let k=m.skill==='expert'?'advanced_plus':m.skill;if(k==='advanced_plus'&&!apAccepted())k='advanced';if(SKILLS.some(s=>s[0]===k))setMySkill(k)}
function setMySkill(k){lsSet(SKK,k||null);if(typeof SkiDay!=='undefined'&&SkiDay.setLevel)SkiDay.setLevel(k);window.dispatchEvent(new Event('skill'))}
// ---------- gear (skis / snowboard): profile is the source of truth, cached on the device (urc_gear) ----------
const GPK='urc_gear_pending';
// A choice made offline is pushed first; otherwise the profile wins. Right after a fresh sign-in with no gear on the profile we ask once.
async function gearSync(m){const P=m.profile;
 if(lsGet(GPK)){try{await api('update_me',{gear:lsGet(GPK)});P.gear=lsGet(GPK);lsSet(GPK,null)}catch(e){}}
 if(P.gear){setGear(P.gear,true);plan.needGear=false}
 else if(plan.askGear||plan.needGear)plan.needGear=true;
 plan.askGear=false}
function gearChosen(k){if(!authed()||!plan.me)return;lsSet(GPK,k);api('update_me',{gear:k}).then(()=>{lsSet(GPK,null);if(plan.me)plan.me.profile.gear=k;if(!pp.classList.contains('hide')&&(plan.view==='account'||plan.view==='me'))renderPlan()}).catch(()=>{})}
function renderGearAsk(){pp.innerHTML=`<div class="ph"><h3>One quick question</h3></div><p class="sub">Skis or snowboard? We'll remember it for next time. You can change it any time in your account.</p>
  <div class="who"><button id="gaSki"${lsGet('urc_gear')==='ski'?' class="pri"':''}>Skis</button><button id="gaBoard"${lsGet('urc_gear')==='board'?' class="pri"':''}>Snowboard</button></div><p class="note" id="pMsg"></p>`;
 const pick=async k=>{pp.querySelectorAll('button').forEach(b=>b.disabled=true);setGear(k,true);try{await api('update_me',{gear:k});plan.me.profile.gear=k;lsSet(GPK,null)}catch(e){lsSet(GPK,k)}go(activeTrip()?'plan':'groups')};
 $('gaSki').onclick=()=>pick('ski');$('gaBoard').onclick=()=>pick('board')}
async function planLoad(){plan.err='';
 if(!authed()){renderPlan();return}
 try{const m=await api('me');plan.me=m;plan.trips=m.trips;
  await gearSync(m);
  const jc=lsGet(JK);if(jc){lsSet(JK,null);try{const j=await api('join_trip',{code:jc});lsSet(GK,j.trip.id);plan.trips=(await api('me')).trips;
     if(j.unclaimed&&j.unclaimed.length){plan.claim={trip:j.trip,list:j.unclaimed};plan.view='claim'}else{plan.view='plan';showToast('You joined '+j.trip.name)}}
   catch(e){plan.err=e.message}}
  const was=lsGet(GK);if(was&&!activeTrip()){let nm='';try{nm=JSON.parse(lsGet(CK)||'null').trip.name}catch(e){}lsSet(GK,null);lsSet(CK,null);plan.data=null;
   showToast((nm||'Your group')+' isn\'t in your groups any more. Its owner may have deleted it.',5000)}
  if(!activeTrip()&&plan.trips.length)lsSet(GK,plan.trips[0].id);
  if(activeTrip()){const d=await api('load',{trip_id:lsGet(GK)});plan.data=d;lsSet(CK,JSON.stringify(d));syncShare()}else{plan.data=null;syncShare()}}
 catch(e){plan.err=e.message}
 skillFromProfile();
 if(plan.needGear&&plan.me&&plan.view!=='claim'){plan.needGear=false;plan.view='gear'}
 renderPlan()}

// ---------- location sharing (opt-in, per group) ----------
// iPhone app: native background location ("Always"), so positions keep arriving with the screen locked or the app closed
// to the background; uploads use Capacitor's native HTTP so they aren't throttled with the web view. Website: browser
// location while the page is open. Every point is tagged foreground/background and in/out of the ski area, so the
// database shows whether background tracking really works (the map still only shows you inside the ski area).
const SK='urc_share_q',NAT=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const share={on:false,trip:null,watcher:null,q:[],sent:0,lastSent:null,lastErr:'',flushing:false,timer:0};
try{share.q=JSON.parse(lsGet(SK)||'[]')}catch(e){share.q=[]}
const DEVICE=(()=>{const u=navigator.userAgent,m=u.match(/(iPhone|iPad).*?OS (\d+)_(\d+)/);return (NAT?'app ':'web ')+(m?m[1]+' iOS '+m[2]+'.'+m[3]:/Android/.test(u)?'Android':'desktop')})();
// Battery: a point is kept only when you've moved (more than the fix's own error) or every 2 minutes when you stand still,
// and the queue goes up at most once a minute: each upload wakes the phone's radio.
const SHARE_EVERY=60e3,SHARE_STILL=120e3;
function sharePoint(lat,lon,acc,heading,speed,alt,at){if(!share.on||!isFinite(lat)||!isFinite(lon))return;const [x,z]=LL(lat,lon),t=at||Date.now(),L=share.lastPt;
 if(L&&Math.hypot(x-L.x,z-L.z)<Math.max(15,(acc||0)/2)&&t-L.t<SHARE_STILL)return;share.lastPt={x,z,t};
 share.q.push({lat:+lat.toFixed(6),lon:+lon.toFixed(6),acc:acc==null?null:Math.round(acc),heading:heading==null||heading<0?null:Math.round(heading),speed:speed==null||speed<0?null:+speed.toFixed(1),alt:alt==null?null:Math.round(alt),
  at:at||Date.now(),state:document.hidden?'background':'foreground',device:DEVICE,in_area:tripOnThisMap()&&inArea(x,z),source:NAT?'app':'web',trip:share.trip});
 if(share.q.length>500)share.q=share.q.slice(-500);lsSet(SK,JSON.stringify(share.q));
 if(Date.now()-(share.lastSent||0)>=SHARE_EVERY)flushShare()}
async function postNative(body){const t=lsGet(AK),H=window.Capacitor.Plugins.CapacitorHttp;
 const r=await H.request({url:TRIP_API,method:'POST',headers:{'Content-Type':'application/json','Origin':'capacitor://localhost',...(t?{Authorization:'Bearer '+t}:{})},data:body});
 if(r.status>=400)throw Object.assign(new Error((r.data&&r.data.error)||'Upload failed'),{status:r.status});return r.data}
async function flushShare(){if(share.flushing||!share.q.length||!share.trip||!authed())return;
 const mine=share.q.filter(p=>!p.trip||p.trip===share.trip);if(mine.length!==share.q.length){share.q=mine;lsSet(SK,JSON.stringify(mine));if(!mine.length)return}
 share.flushing=true;const batch=share.q.slice(0,100);
 try{const body={action:'share_location',trip_id:share.trip,points:batch};const r=NAT&&window.Capacitor.Plugins.CapacitorHttp?await postNative(body):await api('share_location',{trip_id:share.trip,points:batch});
  share.q=share.q.slice(batch.length);lsSet(SK,JSON.stringify(share.q));share.sent+=batch.length;share.lastSent=Date.now();share.lastErr='';if(share.q.length)setTimeout(flushShare,500)}
 catch(e){share.lastErr=e.message;if(e.status===409||e.status===403){stopShare(false)}}
 finally{share.flushing=false;renderShareCard()}}
// One shared location watcher (geoSub in strava.js) serves both location sharing and ski-day recording.
async function startShare(tripId){share.trip=tripId;share.on=true;share.watcher='hub';
 geoSub('share',{filter:15,acc:'low',msg:'Sharing your location with your SkiTrip group.'},(p,err)=>{   // coarse is enough to find friends; precise whenever the map, directions or recording are on
  if(err){share.lastErr=err.code===1?(NAT?'Location permission is off. Turn on "Always" in Settings › SkiTrip › Location.':'Location permission is off for this site.'):(err.message||'No GPS fix yet');renderShareCard();return}
  sharePoint(p.lat,p.lon,p.acc,p.heading,p.speed,p.alt,p.t)});
 clearInterval(share.timer);share.timer=setInterval(flushShare,SHARE_EVERY);renderShareCard()}
function stopShare(){share.on=false;share.lastPt=null;share.q=[];lsSet(SK,'[]');clearInterval(share.timer);if(share.watcher!=null){geoUnsub('share');share.watcher=null}renderShareCard()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&share.on)flushShare()});
// Keep sharing in step with the server's switch for the active group.
function syncShare(){const d=plan.data,m=d&&me();const want=!!(m&&m.sharing);if(want&&(!share.on||share.trip!==d.trip.id))startShare(d.trip.id);else if(!want&&(share.on||share.q.length))stopShare()}
let shareStatus=null;
async function refreshShareStatus(){if(!plan.data)return;try{shareStatus=(await api('location_status',{trip_id:plan.data.trip.id})).status}catch(e){}renderShareCard()}
function renderShareCard(){const el=document.getElementById('pShare');if(!el)return;const m=me()||{},on=!!m.sharing,S=shareStatus||{};
 const t=v=>v?new Date(v).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'never';
 el.innerHTML=`<div class="ph"><b style="font-size:15px">Share my location</b><button id="pShareT" class="${on?'pri':''}" style="min-width:76px">${on?'On':'Off'}</button></div>
  <p class="sub" style="margin:4px 0">${on?(NAT?'Your group can see where you are, even when SkiTrip is in the background.':'Shared while SkiTrip is open in your browser.'):(NAT?'Lets your group see you on the mountain. Uses iPhone background location; turn it off any time.':'Lets your group see you while SkiTrip is open.')}</p>
  ${on?`<p class="note" style="margin:2px 0">This phone: ${share.sent} sent, ${share.q.length} waiting · last sent ${t(share.lastSent)}${share.lastErr?`<br><span style="color:#b42318">${esc(share.lastErr)}</span>`:''}</p>
  <p class="note" style="margin:2px 0">Server: ${S.last_hour||0} points in the last hour (${S.last_hour_bg||0} in background) · last received ${t(S.last_received)}</p>`:''}`;
 $('pShareT').onclick=async()=>{const b=$('pShareT');b.disabled=true;try{await api('set_sharing',{trip_id:plan.data.trip.id,on:!on});m.sharing=!on;if(!on)startShare(plan.data.trip.id);else stopShare();refreshShareStatus()}catch(e){share.lastErr=e.message}b.disabled=false;renderShareCard()}}

function openPlan(view){if(view)plan.view=view;else if(plan.view==='me'||plan.view==='prefs')plan.view='plan';pp.classList.remove('hide');$('bPlan').classList.add('on');$('routep').classList.add('hide');$('bRoute').classList.remove('on');renderPlan();planLoad();
 clearInterval(plan.timer);plan.timer=setInterval(()=>{if(!pp.classList.contains('hide')&&plan.view==='plan'&&!plan.edit&&authed())planLoad()},30000)}
function closePlan(){pp.classList.add('hide');$('bPlan').classList.remove('on');clearInterval(plan.timer)}
const go=v=>{plan.view=v;plan.edit=null;renderPlan()};
const initials=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const errP=()=>plan.err?`<p class="warn">${esc(plan.err)}</p>`:'';

function renderPlan(){
 if(plan.edit&&typeof plan.edit==='object')return renderForm(plan.edit);
 if(plan.view==='areas')return renderAreas();
 if(plan.view==='me')return renderMe();
 if(plan.view==='prefs')return renderPrefs();
 if(!authed())return renderSignIn();
 if(!plan.me){pp.innerHTML=`<div class="ph"><h3>Your group</h3></div><p class="note">${esc(plan.err||'Loading…')}</p>`;return}
 if(plan.view==='gear')return renderGearAsk();
 if(plan.view==='account')return renderAccount();
 if(plan.view==='create')return renderCreate();
 if(plan.view==='join')return renderJoin();
 if(plan.view==='claim'&&plan.claim)return renderClaim();
 if(plan.view==='groups'||!activeTrip())return renderGroups();
 renderTrip()}

function renderSignIn(){const email=lsGet(EK)||'';
 if(plan.step==='password'){pp.innerHTML=`<div class="ph"><h3>Test account</h3><button id="pBackE">Back</button></div><p class="sub">${esc(email)} is a test account: sign in with its password.</p>
   <input id="pPass" type="password" autocomplete="current-password" placeholder="Password"><button class="pri" id="pPw">Sign in</button><p class="note" id="pMsg"></p>`;
  $('pBackE').onclick=()=>{plan.step='email';renderPlan()};
  $('pPw').onclick=async()=>{const b=$('pPw');b.disabled=true;try{const r=await api('auth_password',{email,password:$('pPass').value});lsSet(AK,r.token);plan.askGear=true;plan.step='email';plan.view='plan';await planLoad()}catch(e){$('pMsg').textContent=e.message;b.disabled=false}};return}
 if(plan.step==='code'){pp.innerHTML=`<div class="ph"><h3>Check your email</h3><button id="pBackE">Back</button></div><p class="sub">We sent a 6-digit code to <b>${esc(email)}</b>. It can take a minute; check spam too.</p>
   <input id="pCode" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="••••••"><button class="pri" id="pVerify">Sign in</button><button class="lnk" id="pResend">Send a new code</button><p class="note" id="pMsg">${esc(plan.err)}</p>`;
  $('pBackE').onclick=()=>{plan.step='email';plan.err='';renderPlan()};
  const verify=async()=>{const b=$('pVerify');b.disabled=true;$('pMsg').textContent='';try{const r=await api('auth_verify',{email,otp:$('pCode').value});lsSet(AK,r.token);plan.askGear=true;plan.step='email';plan.view='plan';await planLoad()}catch(e){$('pMsg').textContent=e.message;b.disabled=false}};
  $('pVerify').onclick=verify;$('pCode').oninput=e=>{if(/^\d{6}$/.test(e.target.value))verify()};
  $('pResend').onclick=async()=>{try{await api('auth_send',{email});$('pMsg').textContent='New code sent.'}catch(e){$('pMsg').textContent=e.message}};setTimeout(()=>$('pCode')&&$('pCode').focus(),50);return}
 pp.innerHTML=`<div class="ph"><h3>Plan with your group</h3></div><p class="sub">Sign in to create or join a group, and share one day-by-day plan with routes, lunches and après. The maps stay free to use without signing in.</p>
  <input id="pEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="Your email" value="${esc(email)}">
  <button class="pri" id="pSend">Email me a code</button><p class="note">No password: we email you a 6-digit code. <a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p>${lsGet(JK)?'<p class="note">You have a group invite waiting: sign in to join it.</p>':''}<p class="note" id="pMsg">${esc(plan.err)}</p>`;
 const send=async()=>{const e=$('pEmail').value.trim(),b=$('pSend');b.disabled=true;$('pMsg').textContent='';
  if(/@example\.com$/i.test(e)){lsSet(EK,e);plan.step='password';plan.err='';renderPlan();return}   // test / App Review demo accounts
  try{await api('auth_send',{email:e});lsSet(EK,e);plan.step='code';plan.err='';renderPlan()}catch(x){$('pMsg').textContent=x.message;b.disabled=false}};
 $('pSend').onclick=send;$('pEmail').onkeydown=e=>{if(e.key==='Enter')send()}}

function tripCard(t,on){return `<button class="card${on?' on':''}" data-trip="${esc(t.id)}"><span class="av">${esc(initials(t.name))}</span><span><b>${esc(t.name)}</b><small>${esc(t.region_name)} · ${esc(dateRange(t.start_date,t.end_date))} · ${t.members} ${t.members===1?'person':'people'}</small></span><span>${t.role==='owner'?'<small>Owner</small>':''}</span></button>`}
function renderGroups(){const T=plan.trips||[];
 pp.innerHTML=`<div class="ph"><h3>Your groups</h3><button id="pAcct">${esc(initials(plan.me.profile.name))} · Account</button></div>${errP()}
  ${T.length?T.map(t=>tripCard(t,t.id===lsGet(GK))).join(''):'<p class="empty">You\'re not in a group yet. Create one for your trip and invite your friends, or join with an invite link.</p>'}
  <div class="row"><button class="pri" id="pNew">+ Create a group</button><button id="pJoin">Join with a code</button></div>`;
 pp.querySelectorAll('[data-trip]').forEach(b=>b.onclick=()=>{lsSet(GK,b.dataset.trip);plan.data=null;go('plan');planLoad()});
 $('pNew').onclick=()=>go('create');$('pJoin').onclick=()=>go('join');$('pAcct').onclick=()=>go('account')}

async function regions(){if(!plan.regions){try{plan.regions=(await api('regions')).regions}catch(e){plan.regions=[]}}return plan.regions}
async function renderCreate(){const R=await regions();
 pp.innerHTML=`<div class="ph"><h3>Create a group</h3><button id="pBackG">Cancel</button></div><p class="sub">One group per trip: who's going, where and when. You can invite people straight after.</p>
  <label for="gName">Group name</label><input id="gName" maxlength="80" placeholder="e.g. URC Campiglio 2027">
  <label for="gRegion">Ski area</label><select id="gRegion">${R.map(r=>`<option value="${esc(r.slug)}">${esc(r.name)}</option>`).join('')}</select>
  <div class="two"><div><label for="gStart">From</label><input id="gStart" type="date"></div><div><label for="gEnd">Until</label><input id="gEnd" type="date"></div></div>
  <button class="pri" id="gSave">Create group</button><p class="note" id="pMsg"></p>`;
 $('pBackG').onclick=()=>go('groups');
 $('gSave').onclick=async()=>{const b=$('gSave');b.disabled=true;try{const r=await api('create_trip',{name:$('gName').value,region:$('gRegion').value,start_date:$('gStart').value||null,end_date:$('gEnd').value||null});
  lsSet(GK,r.trip.id);plan.data=null;plan.view='plan';await planLoad();invite()}catch(e){$('pMsg').textContent=e.message;b.disabled=false}}}
function renderJoin(){pp.innerHTML=`<div class="ph"><h3>Join a group</h3><button id="pBackG">Cancel</button></div><p class="sub">Paste the invite link or code a friend sent you.</p>
  <input id="jCode" autocapitalize="off" spellcheck="false" placeholder="Invite link or code"><button class="pri" id="jGo">Join</button><p class="note" id="pMsg">${esc(plan.err)}</p>`;
 $('pBackG').onclick=()=>go('groups');
 $('jGo').onclick=()=>{const v=$('jCode').value.trim(),m=v.match(/[?&](?:join|trip)=([\w-]+)/);const c=m?m[1]:v;if(!c)return;lsSet(JK,c);plan.view='plan';planLoad()}}
function renderClaim(){const C=plan.claim;
 pp.innerHTML=`<div class="ph"><h3>Which of these is you?</h3></div><p class="sub">${esc(C.trip.name)} was planned before sign-in existed. Pick your name to keep your plan history, or carry on as a new member.</p>
  <div class="who">${C.list.map(x=>`<button data-c="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div><button class="lnk" id="cNew">None of these: I'm new</button><p class="note" id="pMsg"></p>`;
 pp.querySelectorAll('[data-c]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await api('claim_member',{trip_id:C.trip.id,profile_id:b.dataset.c});plan.claim=null;plan.view='plan';showToast('Welcome, '+b.textContent);await planLoad();if(/^Rider \d|^Jimbo$/.test(b.textContent))go('account')}catch(e){$('pMsg').textContent=e.message;b.disabled=false}});
 $('cNew').onclick=()=>{plan.claim=null;go('plan')}}
function renderAccount(){const P=plan.me.profile,m=me()||{};
 pp.innerHTML=`<div class="ph"><h3>Edit profile</h3><button id="pBackG">Done</button></div><p class="sub">Signed in as ${esc(plan.me.email)}</p>
  <label for="aName">Your name (what your group sees)</label><input id="aName" maxlength="40" value="${esc(P.name)}">
  <div class="two"><select id="aGear"><option value="">Skis or board?</option><option value="ski">Skis</option><option value="board">Snowboard</option></select>
  <select id="aSkill"><option value="">Level?</option>${SKILLS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
  <p class="note" id="aSkillNote" style="margin:4px 0 0"></p>
  <button class="pri" id="aSave">Save</button><p class="note" id="pMsg"></p>
  <div id="pStrava" class="card" style="display:block;cursor:default"></div>${unitsRow()}<div class="sep"></div>
  <button class="lnk" id="aGroups">Your groups</button><button class="lnk" id="aAreas">Ski areas</button><button class="lnk" id="aOut" style="color:#b42318">Sign out</button><button class="lnk" id="aDel" style="color:#b42318;background:transparent">Delete my account</button>`;
 $('aGear').value=P.gear||m.gear||gear.kind;$('aSkill').value=plan.apPick||(m.skill==null||m.skill==='expert'||(m.skill==='advanced'&&mySkill()==='advanced_plus')?mySkill():m.skill);plan.apPick=null;
 const skNote=()=>{$('aSkillNote').textContent=$('aSkill').value==='advanced_plus'?AP_LINE+'. Ski days also count off-piste descents as runs, and the off-piste conditions brief appears on the map.':''};skNote();
 // first time someone picks Advanced Plus: the rules screen; Not now puts the level back
 let skWas=$('aSkill').value;$('aSkill').onchange=()=>{const v=$('aSkill').value;
  if(v==='advanced_plus'&&!apAccepted()){const name=$('aName').value,g=$('aGear').value,back=skWas;
   apAcceptScreen(pp,()=>{plan.apPick='advanced_plus';renderAccount();$('aName').value=name;$('aGear').value=g;skNote()},()=>{plan.apPick=back||'';renderAccount();$('aName').value=name;$('aGear').value=g});return}
  skWas=v;skNote()};
 bindUnits();$('pBackG').onclick=()=>{const b=plan.back;plan.back=null;go(b||(activeTrip()?'plan':'groups'))};$('aGroups').onclick=()=>go('groups');$('aAreas').onclick=()=>go('areas');
 $('aSave').onclick=async()=>{const sk=$('aSkill').value||null;setMySkill(sk);
  // until the server knows "advanced_plus" (db/migrations/015), save it on this phone and show the group "advanced"
  const up=k=>api('update_me',{name:$('aName').value,gear:$('aGear').value||null,skill:k});
  try{try{await up(sk)}catch(e){if(sk==='advanced_plus'&&/skill/i.test(e.message))await up('advanced');else throw e}$('pMsg').textContent='Saved.';if($('aGear').value)setGear($('aGear').value,true);await planLoad();if(plan.view==='account')renderAccount()}catch(e){$('pMsg').textContent=e.message}};
 $('aDel').onclick=async()=>{const b=$('aDel');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to permanently delete your account';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Delete my account'}},5000);return}
  stopShare();try{await api('delete_account',{confirm:'DELETE'})}catch(e){$('pMsg').textContent=e.message;return}lsSet(AK,null);lsSet(CK,null);lsSet(GK,null);plan.me=plan.trips=plan.data=null;plan.view=plan.back==='me'?'me':'plan';plan.back=null;renderPlan();showToast('Your account has been deleted')};
 renderStravaCard();svRefresh();
 $('aOut').onclick=async()=>{stopShare();try{await api('auth_signout')}catch(e){}lsSet(AK,null);lsSet(CK,null);plan.me=plan.trips=plan.data=null;plan.view=plan.back==='me'?'me':'plan';plan.back=null;renderPlan();showToast('Signed out')}}
// ---------- profile hub: what the person button (top right of the search bar) opens ----------
// Who you are, your preferences at a glance (skis or board, level, units), the planning actions (Plan my day, Plan a trip,
// Find a stay, Ski days) and Edit profile. Signed out it shows the preferences kept on this phone and a way to sign in.
// The actions that open other panels go through window.__hub (ui.js), so the sheet's Back button returns here.
const PHONE=()=>NAT||innerWidth<768;
const skillName=k=>(SKILLS.find(s=>s[0]===k)||[])[1]||'';
function myLevel(){const m=me(),d=mySkill();if(d)return d;const k=m&&m.skill;return k==='expert'?'advanced_plus':k||''}
const unitsTxt=()=>(units.t==='f'?'°F':'°C')+' · '+(units.d==='i'?'Imperial':'Metric');
const hubIc=n=>`<span class="ic" style="--ic:var(--i-${n})"></span>`;
// The release at the bottom of the hub (window.SKI_VERSION from app/version.json): "SkiTrip 2.0 · 4 Dec 2026", plus the
// build number in the iPhone app, and the What's new list folded underneath.
function verBlock(){const V=window.SKI_VERSION;if(!V||!V.version)return'';
 let d=V.date||'';try{d=new Date(V.date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}catch(e){}
 const w=Array.isArray(V.whatsNew)?V.whatsNew:[];const line=`SkiTrip ${esc(V.version)}${NAT&&V.build?' (build '+esc(String(V.build))+')':''}${d?' · '+esc(d):''}`;
 return w.length?`<details class="mever" id="meVer"><summary>${line}<span class="wn">What's new</span></summary><ul>${w.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:`<div class="mever" id="meVer">${line}</div>`}
function renderMe(){const signed=authed(),M=plan.me,P=M&&M.profile,name=P&&P.name,lv=myLevel(),g=(P&&P.gear)||gear.kind,d=plan.data,t=signed&&activeTrip()&&d&&d.trip;
 const row=(id,icn,b,sm)=>`<button class="card merow" id="${id}"><span class="av">${hubIc(icn)}</span><span><b>${b}</b><small>${sm}</small></span><span class="go" aria-hidden="true">›</span></button>`;
 pp.innerHTML=`<div class="ph mehd"><span class="meav${name?' in':''}">${name?esc(initials(name)):hubIc('person')}</span><span class="men"><h3>${esc(name||(signed?'Your profile':'You'))}</h3><small>${signed?esc(M?M.email:(lsGet(EK)||'Signed in')):'Not signed in'}</small></span></div>
  <div class="meprefs" aria-label="Your preferences">
   <div class="mep"><small>Rides</small><b>${g==='board'?'Snowboard':'Skis'}</b></div>
   <div class="mep"><small>Level</small><b${lv?'':' class="unset"'}>${esc(skillName(lv)||'Not set')}</b></div>
   <div class="mep"><small>Units</small><b>${unitsTxt()}</b></div>
  </div>
  <button class="meedit" id="meEdit"${signed&&!M?' disabled':''}>${signed?(M?'Edit profile':'Loading…'):'Edit preferences'}</button>
  <div class="mesec">Plan</div>
  ${row('meDay','dayp','Plan my day','A timed ski day for your level, with lunch')}
  ${row('meTrip','cal','Plan a trip',t?esc(t.name)+' · '+esc(dateRange(t.start_date,t.end_date)):signed?'Create a group for your trip, or join one':'Plan with your group: sign in to start')}
  ${row('meStay','bed','Find a stay','Places to stay on Booking.com and Airbnb')}
  <div class="mesec">On the mountain</div>
  ${row('meDays','days','Ski days','Your recorded days, run by run')}
  ${signed?'':`<div class="mein"><p>Your preferences are kept on this ${PHONE()?'phone':'device'}. Sign in to plan with your group and keep them on your profile.</p><button class="pri" id="meSignIn">Sign in</button></div>`}
  <div class="sep"></div>${signed?'<button class="lnk" id="meGroups">Your groups</button>':''}<button class="lnk" id="meAreas">Ski areas</button>${verBlock()}`;
 const hub=k=>{if(window.__hub)window.__hub(k)};
 $('meEdit').onclick=()=>{if(signed){if(!plan.me)return;plan.back='me';go('account')}else go('prefs')};
 $('meDay').onclick=()=>hub('day');$('meDays').onclick=()=>hub('days');
 $('meStay').onclick=()=>hub('stay');
 $('meTrip').onclick=()=>go('plan');
 if($('meSignIn'))$('meSignIn').onclick=()=>{plan.step='email';go('plan')};
 if($('meGroups'))$('meGroups').onclick=()=>go('groups');$('meAreas').onclick=()=>go('areas')}
// Find a stay from the hub: the group's dates and size when its trip is still ahead (like the plan's "Where are you staying?").
function hubStayPre(){const d=plan.data,t=authed()&&activeTrip()&&d&&d.trip;if(!t||!(!t.start_date||t.start_date>romeToday()))return null;return{in:t.start_date,out:t.end_date,n:d.members.length,name:t.name}}
// Units, shared by Edit profile and the phone-only preferences (the Map panel has the same switches).
const unitsRow=()=>`<div class="urow"><span>Temperature</span><div class="useg" data-u="t"><button data-v="c">°C</button><button data-v="f">°F</button></div></div>
  <div class="urow"><span>Distance &amp; speed</span><div class="useg" data-u="d"><button data-v="m">Metric</button><button data-v="i">Imperial</button></div></div>`;
function bindUnits(){const sync=()=>pp.querySelectorAll('[data-u]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===units[g.dataset.u])));
 pp.querySelectorAll('[data-u] button').forEach(b=>b.onclick=()=>{setUnits(b.parentElement.dataset.u,b.dataset.v);sync()});sync()}
// Signed out: skis or board, level and units, kept on this phone. Every tap saves; Done goes back to the hub.
function renderPrefs(){const lv=mySkill();
 pp.innerHTML=`<div class="ph"><h3>Preferences</h3><button id="pBackG">Done</button></div><p class="sub">Kept on this ${PHONE()?'phone':'device'}. Sign in to keep them on your profile too.</p>
  <label>Skis or snowboard</label><div class="who"><button data-g="ski">Skis</button><button data-g="board">Snowboard</button></div>
  <label for="aSkill">Your level</label><select id="aSkill"><option value="">Not set</option>${SKILLS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select>
  <p class="note" id="aSkillNote" style="margin:4px 0 0"></p>${unitsRow()}`;
 const gsync=()=>pp.querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('pri',b.dataset.g===gear.kind));gsync();
 pp.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{setGear(b.dataset.g);gsync()});
 $('aSkill').value=plan.apPick||lv;plan.apPick=null;
 const skNote=()=>{$('aSkillNote').textContent=$('aSkill').value==='advanced_plus'?AP_LINE+'. Ski days also count off-piste descents as runs, and the off-piste conditions brief appears on the map.':''};skNote();
 $('aSkill').onchange=()=>{const v=$('aSkill').value;
  if(v==='advanced_plus'&&!apAccepted()){apAcceptScreen(pp,()=>{setMySkill(v);renderPrefs()},()=>renderPrefs());return}
  setMySkill(v||null);skNote()};
 bindUnits();$('pBackG').onclick=()=>go('me')}
// Ski areas (the area picker): every map in SkiTrip. Website: the region index inlined in the page (works offline). App:
// the area list from areas.js (the catalogue last fetched from the server, else the built-in list), and per area whether
// it is kept on the phone: "Downloaded" with Remove, or its download size with Download, a progress bar while it
// downloads, and a plain line when offline. Areas marked hidden (the _stub test area) only show with ?dev=1; areas that
// need a newer app build ask for an update. Picking another area reloads the map there (the app downloads it first).
function renderAreas(){const A=window.SkiAreas,app=!!(A&&A.NATIVE),dev=/[?&]dev=1\b/.test(location.search)||lsGet('urc_dev')==='1',list=()=>(window.SKI_REGIONS||[]).filter(r=>!r.hidden||dev||r.slug===REG.slug);
 // countries: region.json `countries` (an area across a border lists each, e.g. Portes du Soleil FR + CH), else `country`
 const ccOf=r=>[...new Set((Array.isArray(r.countries)&&r.countries.length?r.countries:r.country?[r.country]:[]).map(c=>String(c).toUpperCase()).filter(c=>/^[A-Z]{2}$/.test(c)))];
 const ccName=c=>{try{return new Intl.DisplayNames(['en'],{type:'region'}).of(c)||c}catch(e){return c}};
 const season=r=>{const a=r.areas||[];return a.length&&a[0].open?'Season '+dayLabel(a.map(x=>x.open).sort()[0])+' – '+dayLabel(a.map(x=>x.close).sort().pop()):''};
 const dl=r=>{if(!app)return'';const s=A.status(r.slug),on=navigator.onLine!==false,size=A.fmtMB(r.bytes||0);
  if(!A.usable(r))return`<div class="adl"><span>Needs a newer SkiTrip. Update the app to open it.</span></div>`;
  if(s.busy){const p=Math.min(100,Math.round(s.busy.got/Math.max(1,s.busy.total)*100));return`<div class="adl"><span>Downloading… ${p}%</span><i class="abar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="Downloading ${esc(r.name)}"><b style="width:${p}%"></b></i></div>`}
  if(s.kept)return`<div class="adl"><span class="ok">Downloaded · ${esc(A.fmtMB(s.bytes||r.bytes||0))}${s.v!==r.v?' · update next time it opens':''}</span><button data-rm="${esc(r.slug)}">Remove</button></div>`;
  return on?`<div class="adl"><span>Not downloaded · ${esc(size)}</span><button data-dl="${esc(r.slug)}">Download</button></div>`:`<div class="adl"><span>Not downloaded. You're offline: connect to the internet to download it.</span></div>`};
 const card=r=>{const c=`<button class="card${r.slug===REG.slug?' on':''}" data-area="${esc(r.slug)}"><span class="av">${esc(initials(r.name))}</span><span><b>${esc(r.name.replace(/\s*\(.*\)/,''))}</b><small>${esc((r.areas||[]).map(a=>a.dbName||a.label||a.name).sort().join(' · '))}</small><small>${esc([ccOf(r).map(ccName).join(' & '),season(r)].filter(Boolean).join(' · '))}</small></span><span><small>${r.slug===REG.slug?'Open':'Switch'}</small></span></button>`;return app?`<div class="acard">${c}${dl(r)}</div>`:c};
 pp.innerHTML=`<div class="ph"><h3>Ski areas</h3><span class="phb"><button id="aRef" title="Check for new and updated ski areas"><i class="rfi" aria-hidden="true">↻</i> Refresh</button><button id="pBackG">Back</button></span></div><p class="sub">Every 3D ski map in SkiTrip.${app?' Areas you open are kept on this phone, so they work with no signal.':''} More areas are on the way.</p>
  <input id="aFind" class="favin" type="search" placeholder="Find a ski area or town" aria-label="Find a ski area or town" autocomplete="off" style="width:100%;margin:2px 0 8px"><div id="aCc" class="lfil" role="group" aria-label="Show ski areas in"></div><div id="aList"></div>`;
 const nrm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const draw=()=>{if(!$('aFind'))return;const q=nrm($('aFind').value).trim(),R=list();
  // country filter: one button per country with areas in it (an area across a border counts in each); hidden with one country
  const CC=[...new Set(R.flatMap(ccOf))].sort((a,b)=>ccName(a).localeCompare(ccName(b)));if(!CC.includes(renderAreas.cc))renderAreas.cc='';const cc=renderAreas.cc;
  $('aCc').hidden=CC.length<2;$('aCc').innerHTML=CC.length<2?'':[['',`All (${R.length})`],...CC.map(c=>[c,`${ccName(c)} (${R.filter(r=>ccOf(r).includes(c)).length})`])].map(([c,t])=>`<button data-cc="${c}" class="${c===cc?'on':''}" aria-pressed="${c===cc}">${esc(t)}</button>`).join('');
  $('aCc').querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{renderAreas.cc=b.dataset.cc;draw()});
  const L=R.filter(r=>(!cc||ccOf(r).includes(cc))&&(!q||nrm([r.name,r.shortName,r.country,...ccOf(r).map(ccName),...(r.areas||[]).map(a=>a.label+' '+a.town),...(r.subAreas||[]).map(s=>s.name)].join(' ')).includes(q)));
  $('aList').innerHTML=L.map(card).join('')||'<p class="empty">No ski area matches that.</p>';
  pp.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>{const s=b.dataset.area,r=R.find(x=>x.slug===s);
   if(app&&r&&!A.usable(r)){showToast('Update SkiTrip from the App Store to open '+r.name);return}
   if(s!==REG.slug){if(app&&!A.status(s).kept&&navigator.onLine===false){showToast('You\'re offline. Connect to the internet to download '+r.name+'.');return}openRegion(s);return}
   closePlan();setMode('over');st.orb.tx=CAM.tx;st.orb.tz=CAM.tz;st.orb.r=CAM.r;showToast('You\'re on the '+b.querySelector('b').textContent+' map')});
  pp.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>{const s=b.dataset.dl,r=R.find(x=>x.slug===s);
   A.download(s).then(()=>showToast((r?r.name:'The area')+' is downloaded. It works with no signal now.'),e=>showToast(e&&e.offline?'You\'re offline. Connect to the internet to download it.':'Couldn\'t download it. Try again.'));draw()});
  pp.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to remove';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Remove'}},4000);return}
   const s=b.dataset.rm;A.remove(s).then(()=>showToast(s===REG.slug?'Removed from this phone. The map stays open until you switch area.':'Removed from this phone.'))})};
 $('aFind').oninput=draw;draw();$('pBackG').onclick=()=>go(authed()?'account':'plan');
 // Refresh: checks the server's area list now. App: new areas appear and kept areas with a newer version download.
 // Website: the list comes with the page, so a change reloads the page to pick it up.
 $('aRef').onclick=async()=>{const b=$('aRef');if(!A||!A.refresh||b.classList.contains('busy'))return;b.classList.add('busy');b.setAttribute('aria-busy','true');let r;
  try{r=await A.refresh(true)}catch(e){r={ok:false}}plan.regions=null;
  if(b.isConnected){b.classList.remove('busy');b.removeAttribute('aria-busy')}
  if(!r||!r.ok){showToast(r&&r.offline?'No connection, try again':'Couldn\'t check for updates. Try again.');return}
  const n=r.updated.length,msg=r.added.length?'New area'+(r.added.length>1?'s':'')+': '+r.added.join(', ')+(n?' · '+n+' updated':''):n?n+' area'+(n>1?'s':'')+' updated':'Up to date';
  if(r.reload){showToast(msg+'. Reloading…');setTimeout(()=>location.reload(),1400);return}
  showToast(msg);if(plan.view==='areas')draw()};
 // the app redraws as downloads progress and when a fresh area list arrives
 if(app&&!renderAreas.hooked){renderAreas.hooked=1;let t=0;window.addEventListener('skiareas',()=>{if(plan.view!=='areas'||t)return;t=setTimeout(()=>{t=0;if(plan.view==='areas'&&renderAreas.draw)renderAreas.draw()},120)})}
 renderAreas.draw=draw}
function invite(){const t=activeTrip()||(plan.data&&plan.data.trip);if(!t)return;const url=SITE_URL+'?join='+encodeURIComponent(t.invite_code),text='Join "'+t.name+'" on SkiTrip';
 if(navigator.share)navigator.share({title:'SkiTrip',text,url}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>showToast('Invite link copied: send it to your group')).catch(()=>prompt('Copy this invite link',url));else prompt('Copy this invite link',url)}

// "Where are you staying?" while the trip is still ahead: opens the trip finder (trip.js) with the trip's dates and group
// size. Gone from the day the trip starts: by then the stay is booked.
const romeToday=()=>new Date().toLocaleDateString('en-CA',{timeZone:(plan.data&&plan.data.trip&&plan.data.trip.region&&plan.data.trip.region.timezone)||REG.tz});
function stayCard(d){const t=d.trip,up=!t.start_date||t.start_date>romeToday();if(!up)return'';const n=d.members.length;
 return `<button class="card stay" id="pStay"><span class="av">⌂</span><span><b>Where are you staying?</b><small>${t.start_date&&t.end_date?`Compare places on Booking.com and Airbnb for ${dateRange(t.start_date,t.end_date)}${n>1?`, ${n} people`:''}`:'Add the trip dates, then compare places on Booking.com and Airbnb'}</small></span><span class="go">›</span></button>`}
function renderTrip(){const d=plan.data;
 if(!d){pp.innerHTML=`<div class="ph"><h3>${esc((activeTrip()||{}).name||'Your group')}</h3></div><p class="note">${esc(plan.err||'Loading the plan…')}</p>`;return}
 const m=me(),items=d.items||[],byDay={};items.forEach(it=>(byDay[it.day]=byDay[it.day]||[]).push(it));
 let h=`<div class="ph"><h3>${esc(d.trip.name)}</h3><button id="pGroups">Groups</button></div>
  <p class="sub">${esc(d.trip.region.name.replace(/\s*\(.*\)/,''))} · ${esc(dateRange(d.trip.start_date,d.trip.end_date))}</p>
  <div class="mem">${d.members.map(x=>!x.claimed&&d.trip.can_delete?`<button class="ph" data-rmph="${esc(x.id)}" title="Not signed in yet. Tap to take this name off the group">${esc(x.name)}</button>`:`<span class="${x.claimed?'':'ph'}" title="${x.claimed?'':'Not signed in yet'}">${esc(x.name)}${x.id===d.me?' (you)':''}</span>`).join('')}</div>
  ${d.trip.can_delete&&d.members.some(x=>!x.claimed)?'<p class="note" style="margin:0 0 4px">Grey names haven\'t signed in yet. Tap one to take it off the group if that person isn\'t coming.</p>':''}
  <div class="row"><button class="pri" id="pAdd">+ Add to plan</button><button id="pInvite">Invite</button><button id="pAcct">${esc(initials(m&&m.name))}</button></div>${errP()}${stayCard(d)}
  <div id="pShare" class="card" style="display:block;cursor:default"></div>${stravaChip()}`;
 const days=Object.keys(byDay).sort();
 if(!days.length)h+=`<p class="empty">Nothing planned yet. Add a lunch, an après or a ski route. From any hut or bar card, tap <b>Add to plan</b>; after finding a route, tap <b>Save to plan</b>.</p>`;
 days.forEach(day=>{h+=`<div class="day">${dayLabel(day)}</div>`;byDay[day].forEach(it=>{const pl=placeById(it.place_id),going=it.people.filter(p=>p.status==='going'),mine=it.people.find(p=>p.profile_id===d.me);
  h+=`<div class="it" style="--kc:${KCOL[it.kind]||'#ccc'}"><div class="t">${it.start_time||'—'}${it.end_time?`<small>to ${it.end_time}</small>`:''}<small>${esc(KIND[it.kind]||it.kind)}</small></div><div>
   <b>${esc(it.title)}</b>${pl?`<p>${esc(pl.name)}</p>`:''}${(si=>si?`<p class="seat${si.short?' warn':''}"${si.short?` role="status" aria-label="Warning: ${esc(si.text)}"`:''}>${si.short?'<i aria-hidden="true">⚠</i>':''}${esc(si.text)}</p>`:'')(seatInfo(it,d.members))}${it.notes?`<p>${esc(it.notes)}</p>`:''}
   <p>${going.length?`Going: ${going.map(p=>esc(memberName(p.profile_id))).join(', ')}`:'Nobody in yet'}</p>
   <div class="ia"><button data-in="${esc(it.id)}" class="${mine&&mine.status==='going'?'in':''}">${mine&&mine.status==='going'?'I\'m in ✓':'I\'m in'}</button>
   ${it.route||pl?`<button data-show="${esc(it.id)}">${it.route?'Show route':'Show on map'}</button>`:''}<button data-ed="${esc(it.id)}">Edit</button></div></div></div>`})});
 const others=d.members.some(x=>x.claimed&&x.id!==d.me);
 h+=`<div class="gact">${others?'<button id="gLeave">Leave group</button>':''}${d.trip.can_delete?'<button id="gDel">Delete group</button>':''}</div><div id="gDelBox"></div>`;
 pp.innerHTML=h;
 $('pGroups').onclick=()=>go('groups');
 pp.querySelectorAll('[data-rmph]').forEach(b=>b.onclick=async()=>{const nm=b.textContent;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Remove '+nm+'?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=nm}},4000);return}
  b.disabled=true;try{await api('remove_placeholder',{trip_id:d.trip.id,profile_id:b.dataset.rmph});showToast(b.textContent.replace(/^Remove |\?$/g,'')+' is off the group');await planLoad()}catch(e){plan.err=e.message;renderPlan()}});
 const gone=msg=>{lsSet(GK,null);lsSet(CK,null);plan.data=null;plan.trips=(plan.trips||[]).filter(t=>t.id!==d.trip.id);plan.view='groups';showToast(msg);planLoad()};
 if($('gLeave'))$('gLeave').onclick=async()=>{const b=$('gLeave');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to leave '+d.trip.name;setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Leave group'}},4000);return}
  b.disabled=true;if(m&&m.sharing)stopShare();try{await api('leave_trip',{trip_id:d.trip.id});gone('You left '+d.trip.name)}catch(e){plan.err=e.message;renderPlan()}};
 if($('gDel'))$('gDel').onclick=()=>{const box=$('gDelBox');if(box.innerHTML){box.innerHTML='';return}
  box.innerHTML=`<div class="gdel"><p><b>Delete ${esc(d.trip.name)} for everyone?</b> The whole plan and any shared locations go, for all ${d.members.length} ${d.members.length===1?'member':'members'}. Nobody's account is deleted. This can't be undone.</p>
   <label for="gDelIn">Type DELETE to confirm</label><input id="gDelIn" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="DELETE">
   <div class="row"><button class="dz" id="gDelGo" disabled>Delete group</button><button id="gDelNo">Cancel</button></div><p class="note" id="gDelMsg"></p></div>`;
  $('gDelIn').oninput=()=>{$('gDelGo').disabled=$('gDelIn').value.trim()!=='DELETE'};$('gDelNo').onclick=()=>{box.innerHTML=''};$('gDelIn').focus();
  $('gDelGo').onclick=async()=>{const g=$('gDelGo');g.disabled=true;if(m&&m.sharing)stopShare();try{await api('delete_trip',{trip_id:d.trip.id,confirm:'DELETE'});gone(d.trip.name+' was deleted')}catch(e){$('gDelMsg').textContent=e.message;g.disabled=false}}};$('pAcct').onclick=()=>go('account');$('pAdd').onclick=()=>{plan.edit={};renderPlan()};$('pInvite').onclick=invite;
 if($('pStay'))$('pStay').onclick=()=>{if(window.__trip)window.__trip.openTrip({in:d.trip.start_date,out:d.trip.end_date,n:d.members.length,name:d.trip.name})};
 pp.querySelectorAll('[data-in]').forEach(b=>b.onclick=async()=>{const it=items.find(x=>x.id===b.dataset.in),mine=it.people.find(p=>p.profile_id===d.me);
  b.disabled=true;try{await api('rsvp',{trip_id:d.trip.id,id:it.id,status:mine&&mine.status==='going'?'out':'going'});await planLoad()}catch(e){plan.err=e.message;renderPlan()}});
 pp.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{plan.edit=Object.assign({},items.find(x=>x.id===b.dataset.ed));renderPlan()});
 pp.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>showItem(items.find(x=>x.id===b.dataset.show)));
 renderShareCard();if(m&&m.sharing)refreshShareStatus()}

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
  <div id="pSeatW"><label for="pSeat">Booked for (people)</label><input id="pSeat" type="number" inputmode="numeric" min="1" max="200" step="1" value="${esc(it.party_size||'')}" placeholder="Not booked / not sure"><p class="note" id="pSeatN" style="margin:2px 0 0"></p></div>
  <label for="pNotes">Notes</label><textarea id="pNotes" maxlength="2000" placeholder="Booking name, who's paying, meet at the gondola…">${esc(it.notes||'')}</textarea>
  ${it.route?`<p class="note">Includes a saved ski route: ${esc(it.route.name||'')}</p>`:''}
  <div class="row"><button class="pri" id="pSave">${isNew?'Add':'Save'}</button>${isNew?'':'<button id="pDel" style="background:rgba(200,30,30,.09);color:#b42318">Delete</button>'}</div><p class="note" id="pMsg"></p>`;
 $('pBack').onclick=()=>{plan.edit=null;renderPlan()};
 const seatUI=()=>{const k=$('pKind').value,on=!!SEATED[k];$('pSeatW').style.display=on?'':'none';if(!on)return;const v=parseInt($('pSeat').value,10),si=v>0&&seatInfo({kind:k,party_size:v,people:it.people||[]},plan.data.members);
  $('pSeatN').textContent=si&&si.short?'⚠ '+si.text:'The group is '+plan.data.members.length+' people now.'};
 $('pKind').addEventListener('change',seatUI);$('pSeat').oninput=seatUI;seatUI();
 $('pPlace').onchange=()=>{if(!$('pTitle').value){const p=placeById($('pPlace').value);if(p)$('pTitle').value=(KIND[$('pKind').value]||'')+' at '+p.name}};
 $('pSave').onclick=async()=>{const item={id:it.id,day:$('pDay').value,start_time:$('pSt').value||null,end_time:$('pEt').value||null,kind:$('pKind').value,title:$('pTitle').value,place_id:$('pPlace').value||null,notes:$('pNotes').value,route:it.route||null,party_size:SEATED[$('pKind').value]&&$('pSeat').value?parseInt($('pSeat').value,10):null};
  $('pSave').disabled=true;try{await api('save_item',{trip_id:plan.data.trip.id,item});lsSet(DK,item.day);plan.edit=null;await planLoad()}catch(e){$('pMsg').textContent=e.message;$('pSave').disabled=false}};
 if($('pDel'))$('pDel').onclick=async()=>{const b=$('pDel');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete for everyone';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Delete'}},4000);return}try{await api('delete_item',{trip_id:plan.data.trip.id,id:it.id});plan.edit=null;await planLoad()}catch(e){$('pMsg').textContent=e.message}}}

// From a hut or town-spot card: open the add form pre-filled with that place.
function planAddFromPlace(k,i){const key=k==='hut'?'hut:'+slugK(huts[i].n):'spot:'+slugK(SPOTS[i].n);openPlan();
 const go2=()=>{if(!ready()){renderPlan();return}const p=plan.data.places.find(q=>q.map_key===key);
  const kind=k==='hut'?(huts[i].ap&&italyNow().h>=14?'apres':'lunch'):SPOTS[i].c==='eat'?'dinner':'apres';
  plan.edit={kind,place_id:p?p.id:null,title:(KIND[kind])+' at '+(p?p.name:(k==='hut'?huts[i].n:SPOTS[i].n)),start_time:kind==='lunch'?'12:30':kind==='dinner'?'20:00':'16:00'};renderPlan()};
 ready()?go2():planLoad().then(go2)}

// From the route planner: store what the planner needs to re-run the route (names + coords, never PL indexes).
const plRef=i=>{const p=PL[i];return p?{n:p.n,x:Math.round(p.x),z:Math.round(p.z)}:null};
function planSaveRoute(){if(!lastRoute)return;const fv=$('rFrom').value,tv=$('rTo').value,dI=+$('rDay').value,tm=$('rTime').value;
 const route={region:REG.slug,name:lastRoute.name,from:fv==='me'?'me':plRef(+fv),to:plRef(+tv),stops:stops.map(s=>Object.assign(plRef(s.p)||{},{stay:s.stay})),mode:rMode,leave:tm,day:isoOfDay(dI)};
 const dest=PL[+tv],key=dest&&(dest.hut!=null?'hut:'+slugK(huts[dest.hut].n):dest.spot!=null?'spot:'+slugK(SPOTS[dest.spot].n):null);
 openPlan();const go2=()=>{if(!ready()){renderPlan();return}const p=key&&plan.data.places.find(q=>q.map_key===key);
  plan.edit={kind:'ski_route',day:route.day,start_time:tm==='now'?null:hhmm(+tm),title:lastRoute.name,place_id:p?p.id:null,route};renderPlan()};ready()?go2():planLoad().then(go2)}

const findPL=r=>{if(!r||r==='me')return r==='me'?'me':'';let i=PL.findIndex(p=>p.n===r.n&&p.g!=='Removed');
 if(i<0){let bd=1e9;PL.forEach((p,k)=>{if(p.g==='Removed')return;const d=Math.hypot(p.x-r.x,p.z-r.z);if(d<bd){bd=d;i=k}});if(bd>400)i=-1}return i<0?'':String(i)};
function showItem(it){if(!it)return;
 // a route or place on another ski area's map: open that map
 const other=it.route&&it.route.region||(!tripOnThisMap()&&tripRegion());if(other&&other!==REG.slug&&(window.SKI_REGIONS||[]).some(r=>r.slug===other)){closePlan();showToast('Opening the '+((window.SKI_REGIONS.find(r=>r.slug===other)||{}).name||'other')+' map…');openRegion(other);return}
 if(it.route){const R=it.route;closePlan();setMode('over');openRoute();$('rFrom').value=findPL(R.from)||$('rFrom').value;$('rTo').value=findPL(R.to);
  stops.length=0;(R.stops||[]).forEach(s=>{const i=findPL(s);if(i)stops.push({p:+i,stay:s.stay||0})});renderStops();
  rMode=R.mode||'fast';document.querySelectorAll('#rMode button').forEach(x=>x.classList.toggle('on',x.dataset.m===rMode));
  $('rDay').value=String(dayIdx(it.day||R.day));$('rTime').value=R.leave&&[...$('rTime').options].some(o=>o.value===String(R.leave))?String(R.leave):'now';
  if($('rTo').value)findRoute();return}
 const p=placeById(it.place_id);if(!p)return;const [x,z]=LL(p.lat,p.lon);
 const hi=p.map_key&&p.map_key.startsWith('hut:')?huts.findIndex(h=>'hut:'+slugK(h.n)===p.map_key):-1,si=p.map_key&&p.map_key.startsWith('spot:')?SPOTS.findIndex(s=>'spot:'+slugK(s.n)===p.map_key):-1;
 if(coarse)closePlan();setMode('over');st.orb.tx=x;st.orb.tz=z;st.orb.r=si>=0?1100:2200;if(hi>=0)showCard('hut',hi);else if(si>=0)showCard('spot',si)}

$('bPlan').onclick=()=>pp.classList.contains('hide')?openPlan():closePlan();
// Signed in with a group: load quietly at start so location sharing resumes without opening the panel.
if(authed()&&lsGet(GK))setTimeout(()=>planLoad(),1500);
