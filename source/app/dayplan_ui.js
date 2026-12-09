// ---------- Day Planner screens (plan §2C): questions, the plan, the map drawing, "Start day", saving to the group ----------
// Inlined by pipeline/assemble.py into ui.js (placeholder /*__DAYPLAN__*/, after dayplan.js and dayplan_page.js), so it shares
// ui.js's scope (listp, card, chips, el, ic, R, svgURL, fly, setChip, closeSugg, curList, gps, startGps, showToast, isPhone,
// sheet) and the map's (V, adj, liftObjs, runs, huts, PL, route, ribbon, mkL, dropLabel, routeFocus, hAt, scene, COL,
// italyNow, fmtD, SEASON_N, uTemp, uLen, uAlt, nearestV, LIVE, plan.js's plan/api/ready/planLoad/openPlan/esc/KIND/slugK,
// nav.js's navSpeak, Conditions, WxPoint). The planning itself is window.__dayplan (pure core, dayplan.js).
// Shown in the list sheet (like Off-piste and Ski days): curList 'dayplan'.
// Kept on the phone (per area): the last answers (urc_dp_ans:<slug>) and up to 10 plans, each until its day has passed
// (urc_dp_plans:<slug>, "My plans"), so plans work with no signal and survive a reload. The single kept plan of the first
// release (urc_dp_last:<slug>) moves into the list once. docs/day-planner-plans/NOTES.md has the shapes.
{
const DPK_ANS=RKEY('urc_dp_ans'),DPK_LAST=RKEY('urc_dp_last'),DPK_PLANS=RKEY('urc_dp_plans'),DP_CAP=10;
const DPL=DayPlan.LEVELS,DPN=DayPlan.LEVEL_NAME,dpHM=DayPlan.hm,dpSecs=DayPlan.secs;
const dpDate=d=>new Date(SEASON0+d*864e5).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});   // (trip.js has its own fmtD in this scope)
const dpGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},dpSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
R.setProperty('--i-dayp',svgURL('M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v6h-2V9H5v11h7v2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V2zm10 12 5 4-5 4v-3h-4v-2h4v-3zM7 11h4v4H7v-4z'));
const css=document.createElement('style');css.textContent=`
#listp .dph{display:flex;align-items:center;justify-content:space-between;gap:8px}#listp .dph h3{margin:0}
#listp .dpprog{display:flex;align-items:center;gap:10px;margin:6px 0 2px;font-size:12.5px;font-weight:700;color:var(--sub)}#listp .dpprog i{flex:1;height:6px;border-radius:3px;background:var(--tint);overflow:hidden}#listp .dpprog i b{display:block;height:100%;background:var(--accent);border-radius:3px}
#listp .dpq{font:800 20px/1.2 Archivo,sans-serif;margin:12px 0 2px}#listp .dpsub{font-size:13.5px;color:var(--sub);margin:0 0 10px}
#listp .dpopts{display:grid;gap:8px}#listp .dpopts.two{grid-template-columns:1fr 1fr}
#listp .dpo{display:block;width:100%;text-align:left;min-height:52px;padding:10px 14px;border-radius:14px;background:var(--tint);color:var(--ink);box-shadow:none;border:2px solid transparent;font:700 15px Archivo,sans-serif}
#listp .dpo small{display:block;font:500 13px/1.3 Archivo,system-ui,sans-serif;color:var(--sub);margin-top:2px}
#listp .dpo.on{border-color:var(--accent);background:#fff}#listp .dpo:disabled{opacity:.5}
#listp .dpsel{display:block;width:100%;min-height:46px;margin:6px 0 2px;border-radius:12px;padding:0 10px;font:600 15px Archivo,system-ui,sans-serif;background:var(--tint);border:0;color:var(--ink)}
#listp .dplab{display:block;font:700 13px Archivo,sans-serif;margin:12px 0 0;color:var(--ink)}
#listp .dptog{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:50px;padding:8px 14px;border-radius:14px;background:var(--tint);box-shadow:none;color:var(--ink);font:700 15px Archivo,sans-serif;text-align:left;margin:0 0 8px}
#listp .dptog small{display:block;font:500 12.5px Archivo,system-ui,sans-serif;color:var(--sub)}#listp .dptog em{flex:none;font-style:normal;min-width:44px;text-align:center;padding:4px 8px;border-radius:12px;background:#fff;font-size:13px;color:var(--sub)}
#listp .dptog.on em{background:var(--accent);color:#fff}
#listp .dpseg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}#listp .dpseg button{min-height:44px;border-radius:12px;background:var(--tint);box-shadow:none;color:var(--accent);font:700 14px Archivo,sans-serif;padding:0 4px}#listp .dpseg button.on{background:var(--accent);color:#fff}
#listp .dpnav{display:grid;grid-template-columns:auto 1fr;gap:8px;margin:16px 0 4px}#listp .dpnav button{min-height:48px;border-radius:24px;box-shadow:none;font:800 15px Archivo,sans-serif;padding:0 18px}
#listp .dpnav .pri,#listp .dpbar .pri{background:var(--accent);color:#fff}#listp .dpnav .bk{background:var(--tint);color:var(--accent)}
#listp .dpskip{display:block;margin:4px auto 0;background:transparent;box-shadow:none;color:var(--accent);font:700 14px Archivo,sans-serif;min-height:40px}
#listp .dpnote{font-size:13px;color:var(--sub);margin:8px 0}#listp .dpgrp{background:#fff4d6;border-radius:12px;padding:8px 12px;font-size:13.5px;margin:8px 0}
#listp .dpsum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}#listp .dpsum div{background:var(--tint);border-radius:12px;padding:8px}#listp .dpsum b{display:block;font:800 17px Archivo,sans-serif}#listp .dpsum small{font-size:11.5px;color:var(--sub)}
#listp .dptime{font-size:13px;color:var(--ink);margin:4px 0}#listp .dptime span{color:var(--sub)}
#listp .dpwarn{background:#fdf0e6;border-left:4px solid #b54708;border-radius:10px;padding:8px 10px;font-size:13.5px;margin:6px 0}
#listp .dpshort{background:#eef4fb;border-left:4px solid #2a6db5;border-radius:10px;padding:8px 10px;margin:8px 0}#listp .dpshort b{display:block;font-size:14px;margin-bottom:2px}#listp .dpshort p{margin:0;font-size:13.5px}
#listp .dpalert{background:#fde8e6;border:2px solid #d8322d;border-radius:14px;padding:10px 12px;margin:8px 0}#listp .dpalert b{display:block;font-size:15px}#listp .dpalert .row{margin-top:8px}
#listp .dplist{list-style:none;margin:8px 0;padding:0}
#listp .dpc{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:8px;padding:9px 8px;border-radius:12px;border-left:6px solid var(--kc,#c9d3dc);background:rgba(15,76,129,.04);margin:0 0 6px;cursor:pointer}
#listp .dpc.on{outline:2px solid var(--accent);background:#fff}#listp .dpc .t{font:800 14px Archivo,sans-serif}#listp .dpc b{display:block;font-size:14.5px;line-height:1.25}
#listp .dpc p{margin:2px 0 0;font-size:12.5px;color:var(--sub)}#listp .dpc .tc{font:700 13px Archivo,sans-serif;color:var(--sub);white-space:nowrap}
#listp .dpc ol{margin:4px 0 0;padding:0;list-style:none}#listp .dpc ol li{font-size:12.5px;color:var(--sub);padding:1px 0}#listp .dpc ol li i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;background:var(--kc2,#999);vertical-align:0}
#listp .dpc.lunch{background:#f6efe8}#listp .dpc.stop{background:#f2f5f8}#listp .dpc a{color:var(--accent);font-weight:700}
#listp .dpbadge{display:inline-block;font:800 11px Archivo,sans-serif;padding:2px 7px;border-radius:9px;background:#b54708;color:#fff;margin-left:4px;vertical-align:1px}
#listp .dpmeet{font-size:13px;margin:4px 0 8px;padding-left:18px}
#listp .dpdev{background:#fff3c4;border:2px dashed #b54708;border-radius:10px;padding:6px 10px;margin:8px 0;font:800 13px Archivo,sans-serif;color:#7a2e0e;letter-spacing:.02em}
#listp .dpoff{border:2px solid #14202b;border-radius:14px;padding:10px 12px;margin:12px 0;background:#fff}#listp .dpoff h4{margin:0 0 4px;font:800 15px Archivo,sans-serif}
#listp .dpoff p{margin:6px 0;font-size:13.5px}#listp .dpoff p.w{background:#fde8e6;border-radius:8px;padding:6px 8px;font-weight:700}#listp .dpoff p.g{font-weight:700}
#listp .dpbar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 6px}#listp .dpbar button{min-height:44px;border-radius:22px;padding:0 16px;box-shadow:none;background:var(--tint);color:var(--accent);font:700 14px Archivo,sans-serif}
#listp .dpbar button.stop{background:#b42318;color:#fff}
#listp .dpbar button.del{color:#b42318}#listp .dpbar button.del.sure,#listp .dprdel.sure{background:#b42318;color:#fff}
#listp .dph .dpmine{flex:none;min-height:36px;padding:0 12px;border-radius:18px;background:var(--tint);box-shadow:none;color:var(--accent);font:700 13.5px Archivo,sans-serif}
#listp .dprows{list-style:none;margin:10px 0;padding:0;display:grid;gap:8px}
#listp .dprow{display:flex;flex-wrap:wrap;align-items:center;gap:4px;background:var(--tint);border-radius:14px;padding:4px 6px 4px 4px}#listp .dprow.run{box-shadow:inset 0 0 0 2px #1d6b3a}
#listp .dpopen{flex:1;min-width:0;text-align:left;background:transparent;box-shadow:none;color:var(--ink);padding:8px 10px;min-height:58px;font:800 15px/1.25 Archivo,sans-serif}
#listp .dpopen small{display:block;font:500 13px/1.3 Archivo,system-ui,sans-serif;color:var(--sub);margin-top:2px}
#listp .dpopen em{display:inline-block;font:800 11px Archivo,sans-serif;font-style:normal;padding:2px 7px;border-radius:9px;margin:5px 5px 0 0;background:var(--accent);color:#fff}#listp .dpopen em.dpb-run{background:#1d6b3a}
#listp .dprdel{flex:none;min-height:40px;padding:0 12px;border-radius:20px;background:#fff;box-shadow:none;color:#b42318;font:700 13px Archivo,sans-serif}
#listp .dpdelbox{flex-basis:100%;background:#fff;border:2px solid #b42318;border-radius:12px;padding:10px 12px;margin:6px 0 4px}#listp .dpdelbox b{display:block;font-size:15px}#listp .dpdelbox p{margin:4px 0 6px;font-size:13.5px;color:var(--sub)}
#listp .dpdelbox button{display:block;width:100%;min-height:44px;border-radius:22px;box-shadow:none;margin:6px 0 0;font:700 14px Archivo,sans-serif;background:var(--tint);color:var(--accent)}#listp .dpdelbox button.danger{background:#b42318;color:#fff}#listp .dpdelbox button.dpx{background:transparent}
#listp .dpgo{display:block;width:100%;min-height:50px;border-radius:25px;box-shadow:none;background:var(--accent);color:#fff;font:800 15px Archivo,sans-serif;margin:10px 0}
#listp .dpsl{list-style:none;margin:8px 0;padding:0;display:grid;gap:6px}
#listp .dpsrow{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;align-items:center;width:100%;text-align:left;min-height:52px;padding:7px 14px;border-radius:14px;background:var(--tint);box-shadow:none;color:var(--ink)}
#listp .dpsrow small{grid-column:1;font:600 12px Archivo,sans-serif;color:var(--sub)}#listp .dpsrow b{grid-column:1;font:700 15px/1.25 Archivo,sans-serif}#listp .dpsrow .go{grid-column:2;grid-row:1/3;color:var(--accent);font:700 20px Archivo,sans-serif}
#listp .dpday{background:#e7f4ec;border-radius:14px;padding:10px 12px;margin:8px 0}#listp .dpday b{display:block}#listp .dpday p{margin:4px 0 0;font-size:13.5px}
#listp .dpleg{font-size:12px;color:var(--sub);margin:4px 0}
.lb.dpm{background:#14202b;color:#fff;font-size:12.5px}.lb.dpm.lunch{background:#7d5a3c}.lb.dpm.fin{background:#1d6b3a}
#planp #dpEntry{margin:8px 0}#planp #dpEntry .av{background:#1d6b3a}`;document.head.appendChild(css);

// ---------- the answers (what the screens fill), kept between plans ----------
// view: 'list' (My plans) | 'plan' | 'sum' (answers summary) | 'one' (one question from the summary) | 'ask' (every question)
// cur: the open plan's id in My plans; edit: the answers are for the open plan (Change answers) rather than a new one
const DP={step:0,q:null,plan:null,cur:null,view:null,edit:false,one:null,delAsk:null,focus:null,day:null,group:null,busy:false,msg:'',saveMsg:''};
const today=()=>Math.max(0,Math.min(SEASON_N,italyNow().day));
const defDay=()=>{const N=italyNow();return Math.max(0,Math.min(SEASON_N,N.day+(N.h>=15?1:0)))};
const q15=h=>{const m=Math.ceil(h*4)/4;return dpHM(m*3600)};
const favPL=k=>PL.find(p=>p.fav===k&&p.g==='My places')||null;
const gpsHere=()=>!!(gps.inside&&gps.fix);
function freshQ(){const s=dpGet(DPK_ANS)||{};const sk=typeof mySkill==='function'&&mySkill();const lv=apLv(DPL.includes(sk)?sk:'intermediate');
 const q=Object.assign({who:'me',level:lv,groupLowest:lv,gear:gear.kind,dayType:'classic',start:{kind:'lift',lift:null},finish:{kind:'same',lift:null},startTime:'09:00',finishTime:'16:00',
  lunch:{type:'hut',at:'12:30'},likes:{sun:'any',quiet:false,long:false,views:false,must:''},breaks:'auto',offPiste:false},s);
 q.level=lv;q.gear=gear.kind;q.likes=Object.assign({sun:'any',quiet:false,long:false,views:false,must:''},s.likes||{});q.lunch=Object.assign({type:'hut',at:'12:30'},s.lunch||{});
 q.day=defDay();const N=italyNow();q.startTime=q.day===N.day&&N.h>=7.5&&N.h<14?q15(N.h):(s.startTime||'09:00');
 if(q.start.kind==='gps'&&!gpsHere())q.start={kind:'lift',lift:null};
 if((q.start.kind==='home'&&!favPL('stay'))||(q.start.kind==='base'&&!favPL('base')))q.start={kind:'lift',lift:null};
 if(q.start.kind==='lift'&&(q.start.lift==null||!liftObjs[q.start.lift]))q.start.lift=null;
 if(!q.start.lift&&q.start.kind==='lift'&&gpsHere())q.start={kind:'gps'};
 if((q.finish.kind==='home'&&!favPL('stay'))||(q.finish.kind==='base'&&!favPL('base'))||(q.finish.kind==='lift'&&!liftObjs[q.finish.lift]))q.finish={kind:'same',lift:null};
 q.offPiste=false;return q}
// skis or board saved in your profile / on this phone (urc_gear): the gear screen starts from it (freshQ: q.gear=gear.kind)
const gearSaved=()=>{try{return !!localStorage.getItem('urc_gear')}catch(e){return false}};
const saveQ=()=>{const q=Object.assign({},DP.q);delete q.day;dpSet(DPK_ANS,q)};
// the group's lowest level, from the members' profiles (signed in with a group)
function groupLevels(){const d=typeof plan!=='undefined'&&plan.data;if(!d||!d.members)return null;const me=d.members.find(m=>m.id===d.me);
 const set=d.members.filter(m=>m.claimed||m.skill).map(m=>({name:m.name,skill:m.id===d.me&&!m.skill?mySkill():m.skill==='expert'?'advanced_plus':m.skill}));
 const known=set.filter(m=>DPL.includes(m.skill));if(!known.length)return{lowest:null,who:null,missing:set.length,group:d.trip.name};
 const low=known.reduce((a,b)=>DPL.indexOf(b.skill)<DPL.indexOf(a.skill)?b:a);
 return{lowest:low.skill,who:low.name+(me&&low.name===me.name?' (you)':''),missing:set.length-known.length,group:d.trip.name}}
const effLevel=q=>q.who==='group'?DPL[Math.min(DPL.indexOf(q.level),DPL.indexOf(q.groupLowest||q.level))]:q.level;
// off-piste: shown only to Advanced Plus, and only while Conditions.state() allows it
// (the gate is __dayplan.offGate: Conditions.state() now, this area, the rider's level and rules, and the plan's day = the bulletin's day)
const dpISO=d=>new Date(SEASON0+d*864e5).toISOString().slice(0,10);
function offState(q){q=q||DP.q;try{return __dayplan.offGate(dpISO(q.day),effLevel(q))}catch(e){return{ok:false,st:null,why:'No current avalanche bulletin.'}}}
// S14: with ?dev=1&cond=<fixture> the bulletin is a test file: say so wherever the planner shows conditions or off-piste ideas
const devFix=()=>{try{return window.Conditions&&typeof Conditions.fixture==='function'?Conditions.fixture():null}catch(e){return null}};
const devTag=id=>{const f=devFix();return f?`<p class="dpdev" id="${id}" role="note">TEST BULLETIN (dev fixture "${esc(f)}"): not a real avalanche bulletin.</p>`:''};
// Advanced Plus (ski routes, off-piste ideas) needs the rules screen accepted on this phone; without it, Advanced at most
const apOK=()=>typeof apAccepted==='function'&&apAccepted()===true;
const apLv=l=>l==='advanced_plus'&&!apOK()?'advanced':l;
// lifts to start from: ones with a way down at the level that comes back (cached per level and day)
const liftCache=new Map();
function startLifts(lv,day){const k=lv+'|'+day;if(liftCache.has(k))return liftCache.get(k);let L=[];try{L=__dayplan.liftsFor(lv,{day},{loop:true,zone:true})}catch(e){}
 if(!L.length)try{L=__dayplan.liftsFor(lv,{day},{zone:true})}catch(e){}
 L=L.slice().sort((a,b)=>a.a.localeCompare(b.a)||a.n.localeCompare(b.n));liftCache.set(k,L);return L}
addEventListener('live',()=>liftCache.clear());
const nearLift=L0=>{if(!L0.length)return null;const L=DayPlan.mainLifts(L0),u=userRef();let b=L[0],bd=1e12;L.forEach(x=>{const v=V[x.v];if(!v)return;const d=Math.hypot(v.x-u.x,v.z-u.z);if(d<bd){bd=d;b=x}});return b.li};
// must-do choices: named runs at the level, huts, lift tops (a peak)
function mustOpts(lv){const ctx=__dayplan.ctx({day:DP.q.day}),facts=ctx.facts&&ctx.facts.length===runs.length?ctx.facts:null,li=DPL.indexOf(lv),seen=new Set(),rs=[];
 runs.forEach((o,i)=>{const r=o.r;if(!r.n||r.k==='U'&&li<3)return;if(DPL.indexOf(DayPlan.levelFit(facts&&facts[i],r.k))>li)return;const k=runName(o);if(seen.has(k))return;seen.add(k);rs.push([i,k])});
 rs.sort((a,b)=>(runs[a[0]].r.no||999)-(runs[b[0]].r.no||999)||a[1].localeCompare(b[1]));
 const hs=huts.map((h,i)=>[i,h]).filter(([,h])=>!h.ap).sort((a,b)=>a[1].n.localeCompare(b[1].n));
 const ls=liftObjs.map((o,i)=>[i,o.L]).sort((a,b)=>(b[1].zt||0)-(a[1].zt||0)).slice(0,40);
 return `<option value="">Nothing in particular</option><optgroup label="Runs">${rs.map(([i,k])=>`<option value="r:${i}">${esc(k)}</option>`).join('')}</optgroup>
  <optgroup label="Huts">${hs.map(([i,h])=>`<option value="h:${i}">${esc(h.n)}</option>`).join('')}</optgroup>
  <optgroup label="Peaks (top of a lift)">${ls.map(([i,L])=>`<option value="l:${i}">Top of ${esc(L.n)}${L.zt?' · '+uAlt(L.zt):''}</option>`).join('')}</optgroup>`}
// UI answers -> the core's answers object (docs/next-update/C/STATUS.md)
function placeRef(p,q,isStart){if(p.kind==='gps'&&gpsHere())return{v:nearestV(gps.fix.x,gps.fix.z)[0]};if(p.kind==='home'||p.kind==='base'){const f=favPL(p.kind==='home'?'stay':'base');if(f)return{v:f.v}}
 if(p.kind==='lift'&&p.lift!=null&&liftObjs[p.lift])return{lift:p.lift};if(isStart){const li=nearLift(startLifts(effLevel(q),q.day));if(li!=null)return{lift:li}}return undefined}
function toAnswers(q){const o=offState(),m=/^([rhl]):(\d+)$/.exec(q.likes.must||'');
 return{who:q.who,level:apLv(q.level),groupLowest:q.who==='group'?apLv(q.groupLowest||q.level):undefined,gear:q.gear,dayType:q.dayType,start:placeRef(q.start,q,true),startTime:q.startTime,finishTime:q.finishTime,
  finishPlace:q.finish.kind==='same'?undefined:placeRef(q.finish,q,false),lunch:{type:q.lunch.type,at:q.lunch.at},
  likes:{sun:q.likes.sun==='any'?undefined:q.likes.sun,quiet:!!q.likes.quiet,long:!!q.likes.long,views:!!q.likes.views,mustDo:m?{[{r:'run',h:'hut',l:'lift'}[m[1]]]:+m[2]}:undefined},
  breaks:q.breaks==='auto'?undefined:q.breaks,offPiste:apLv(effLevel(q))==='advanced_plus'&&q.offPiste===true&&o.ok}}
const placeName=(p,isStart)=>p.kind==='gps'?'Where you are now':p.kind==='home'?'Home':p.kind==='base'?'Base camp':p.kind==='same'?'Where you started':p.lift!=null&&liftObjs[p.lift]?'Bottom of '+liftObjs[p.lift].L.n:isStart?'A lift at your level':'';

// ---------- question screens ----------
const TYPE_TXT={chill:['Chill','Easy pace, long lunch, about 3 hours on the snow'],classic:['Classic','A full, steady day: about 4 to 5 hours of skiing'],big:['Big day','As much skiing as the lifts allow, short lunch'],
 progress:['Progress','Mostly your usual runs, plus a few one step harder (the easiest of them)'],explore:['Explore','New lifts and corners of the area']};
const LEVEL_TXT={beginner:'Green and easy blue runs only',intermediate:'Blue and red runs, no blacks',advanced:'Every piste, blacks included',advanced_plus:'Every piste, plus off-piste information when the bulletin allows'};
const LUNCH_TXT={hut:['Sit-down at a hut','A table at a mountain hut'],quick:['Quick bite','Self-service or a snack bar'],packed:['Packed lunch','Your own food, at a lift station'],skip:['Skip lunch','Keep skiing']};
const timeOpts=(a,b,sel)=>{let o='';for(let t=a;t<=b+1e-6;t+=.25){const v=dpHM(t*3600);o+=`<option value="${v}"${v===sel?' selected':''}>${v}</option>`}return o};
function screens(){const q=DP.q,lv=effLevel(q),S=['who','level','gear','type','start','time','finish','lunch','likes','breaks'];if(lv==='advanced_plus'&&offState().ok)S.push('offpiste');return S}
const opt=(id,on,title,sub,dis)=>`<button class="dpo${on?' on':''}" data-o="${esc(id)}" aria-pressed="${!!on}"${dis?' disabled':''}><span>${esc(title)}</span>${sub?`<small>${esc(sub)}</small>`:''}</button>`;
function askHTML(){DP.offOK=offState().ok;const q=DP.q,S=screens(),one=DP.view==='one',k=one?DP.one:S[Math.min(DP.step,S.length-1)],n=S.length,i=S.indexOf(k)+1,lv=effLevel(q);let h='';
 const head=(t,s)=>`<p class="dpq">${t}</p>${s?`<p class="dpsub">${s}</p>`:''}`;
 if(k==='who'){h=head('Who is skiing?')+`<div class="dpopts">${opt('me',q.who==='me','Just me','Planned for your level')}${opt('group',q.who==='group','Our group','Planned for the lowest level in the group, with meeting points')}</div>`}
 else if(k==='level'){if(q.who==='group'){const g=DP.group;h=head('Lowest level in the group','Everyone can ski every run on the plan.')+
   (g&&g.lowest?`<p class="dpgrp">From ${esc(g.group)}: ${esc(g.who)} is ${esc(DPN[g.lowest])}, the lowest level set in the group${g.missing?` (${g.missing} ${g.missing===1?'member has':'members have'} no level set)`:''}.</p>`:'<p class="dpgrp">Pick the level of the least experienced rider.</p>')+
   `<div class="dpopts">${DPL.map(l=>opt(l,q.groupLowest===l,DPN[l],LEVEL_TXT[l])).join('')}</div>`}
  else h=head('Your level',typeof mySkill==='function'&&mySkill()?'From your profile. You can change it here for this plan.':'')+`<div class="dpopts">${DPL.map(l=>opt(l,q.level===l,DPN[l],LEVEL_TXT[l])).join('')}</div>`}
 else if(k==='gear')h=head('Skis or snowboard?',gearSaved()?'From your profile. You can change it here for this plan.':'')+`<div class="dpopts two">${opt('ski',q.gear==='ski','Skis','')}${opt('board',q.gear==='board','Snowboard','Fewer drag lifts and flat runs')}</div>`;
 else if(k==='type')h=head('What kind of day?')+`<div class="dpopts">${Object.entries(TYPE_TXT).map(([t,[a,b]])=>opt(t,q.dayType===t,a,b)).join('')}</div>`+(q.dayType==='progress'&&lv==='beginner'?'<p class="dpnote">Progress days start at Intermediate: a Beginner plan stays on Beginner runs.</p>':'');
 else if(k==='start'){const L=startLifts(lv,q.day),home=favPL('stay'),base=favPL('base');fixLift(q);
  h=head('Where do you start?')+`<div class="dpopts">${opt('gps',q.start.kind==='gps','Where I am now',gpsHere()?'Your GPS position':'Turn on location on the map first (the locate button)',!gpsHere())}
   ${opt('home',q.start.kind==='home','Home',home?home.n.replace(/^[^·]+ · /,''):'Set Home in My places first',!home)}${opt('base',q.start.kind==='base','Base camp',base?base.n.replace(/^[^·]+ · /,''):'Set a base camp in My places first',!base)}
   ${opt('lift',q.start.kind==='lift','At a lift',L.length?'Lifts with runs at your level back to them':'No lift has runs at this level on this day')}</div>`+
   (q.start.kind==='lift'&&L.length?`<label class="dplab" for="dpLift">Lift</label><select class="dpsel" id="dpLift">${L.map(x=>`<option value="${x.li}"${x.li===(q.start.lift??nearLift(L))?' selected':''}>${esc(x.n)} · ${esc(x.a)}</option>`).join('')}</select>`:'')}
 else if(k==='time'){const t=today();let d='';for(let x=t;x<=SEASON_N&&x<=t+120;x++)d+=`<option value="${x}"${x===q.day?' selected':''}>${x===t?'Today, ':x===t+1?'Tomorrow, ':''}${dpDate(x)}</option>`;
  h=head('When do you start?')+`<label class="dplab" for="dpDay">Day</label><select class="dpsel" id="dpDay">${d}</select><label class="dplab" for="dpT0">Start time</label><select class="dpsel" id="dpT0">${timeOpts(7.5,15,q.startTime)}</select>`}
 else if(k==='finish'){const L=liftObjs.map((o,i)=>[i,o.L]).sort((a,b)=>a[1].n.localeCompare(b[1].n)),home=favPL('stay'),base=favPL('base');
  h=head('When and where do you finish?')+`<label class="dplab" for="dpT1">Finish by</label><select class="dpsel" id="dpT1">${timeOpts(11,18,q.finishTime)}</select><label class="dplab">Finish at</label>
   <div class="dpopts">${opt('same',q.finish.kind==='same','Back where I started','')}${home?opt('home',q.finish.kind==='home','Home',''):''}${base?opt('base',q.finish.kind==='base','Base camp',''):''}${opt('lift',q.finish.kind==='lift','At a lift','The bottom of a lift')}</div>`+
   (q.finish.kind==='lift'?`<select class="dpsel" id="dpFLift" aria-label="Finish lift">${L.map(([i,Lx])=>`<option value="${i}"${i===q.finish.lift?' selected':''}>Bottom of ${esc(Lx.n)}</option>`).join('')}</select>`:'')}
 else if(k==='lunch')h=head('Lunch')+`<div class="dpopts two">${Object.entries(LUNCH_TXT).map(([t,[a,b]])=>opt(t,q.lunch.type===t,a,b)).join('')}</div>`+(q.lunch.type!=='skip'?`<label class="dplab" for="dpL">Around</label><select class="dpsel" id="dpL">${timeOpts(11.5,14.5,q.lunch.at)}</select>`:'');
 else if(k==='likes'){const L=q.likes,tg=(id,on,t,s)=>`<button class="dptog${on?' on':''}" data-t="${id}" aria-pressed="${!!on}"><span>${t}${s?`<small>${s}</small>`:''}</span><em>${on?'Yes':'No'}</em></button>`;
  h=head('What do you like?','All optional.')+`<label class="dplab">Sun or shade</label><div class="dpseg">${[['sun','Sun'],['shade','Shade'],['any','No preference']].map(([v,t])=>`<button data-sun="${v}" class="${L.sun===v?'on':''}">${t}</button>`).join('')}</div>
   ${tg('quiet',L.quiet,'Quiet runs','Away from the main way down late in the day')}${tg('long',L.long,'Long runs','')}${tg('views',L.views,'Views','Higher lifts and huts')}
   <label class="dplab" for="dpMust">A must-do</label><select class="dpsel" id="dpMust">${mustOpts(lv)}</select>`}
 else if(k==='breaks'){const o=offState();h=head('Breaks','Coffee or a rest, as well as lunch.')+`<div class="dpopts">${[['auto','As usual for a '+TYPE_TXT[q.dayType][0]+' day'],['none','No breaks'],['some','A couple'],['lots','Plenty']].map(([v,t])=>opt(v,q.breaks===v,t,'')).join('')}</div>`+
   (lv==='advanced_plus'&&!o.ok?`<p class="dpnote" id="dpOffNo">Off-piste ideas: not available. ${esc(o.why)}</p>${devTag('dpDevB')}`:'')}
 else if(k==='offpiste'){const o=offState(),iss=(o.st.issuers||[]).join(', ')||'the avalanche service';
  h=head('Include off-piste ideas?',`Information only, from ${esc(iss)}'s avalanche bulletin. Nothing off-piste is put on your route.`)+devTag('dpDevQ')+
   `<button class="dptog${q.offPiste?' on':''}" id="dpOff" data-t="off"><span>Off-piste ideas<small>Danger level ${o.st.danger}${o.st.danger===3?': considerable. Go with a qualified mountain guide.':''}</small></span><em>${q.offPiste?'Yes':'No'}</em></button>`}
 // one question from the answers summary: Done (or Back) returns to the summary
 if(one)return `<div class="dph"><h3>${DP.edit?'Change answers':'New plan'}</h3></div><div id="dpScr" data-k="${k}">${h}</div>
  <div class="dpnav"><button class="bk" id="dpBack">Back</button><button class="pri" id="dpDone">Done</button></div>`;
 const last=i===n;
 return `<div class="dph"><h3>Plan my day</h3></div><div class="dpprog" aria-label="Question ${i} of ${n}"><span>${i} of ${n}</span><i><b style="width:${Math.round(i/n*100)}%"></b></i></div>
  <div id="dpScr" data-k="${k}">${h}</div>
  <div class="dpnav"><button class="bk" id="dpBack"${i===1?' disabled':''}>Back</button><button class="pri" id="dpNext">${last?'Make my plan':'Next'}</button></div>
  ${last?'':'<button class="dpskip" id="dpNow">Plan now with these answers</button>'}${DP.plan?'<button class="dpskip" id="dpToPlan">Back to my plan</button>':readPlans().length?'<button class="dpskip" id="dpToList">My plans</button>':''}${DP.msg?`<p class="dpnote">${esc(DP.msg)}</p>`:''}`}
function bindAsk(){const q=DP.q,k=$('dpScr').dataset.k;
 listp.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const v=b.dataset.o;
  if(k==='who'){q.who=v;if(v==='group'&&DP.group&&DP.group.lowest)q.groupLowest=DP.group.lowest}else if(k==='level'){const set=()=>{if(q.who==='group')q.groupLowest=v;else q.level=v};
   if(v==='advanced_plus'&&!apOK()&&typeof apAcceptScreen==='function'){apAcceptScreen(listp,()=>{set();liftCache.clear();render()},()=>render());shBody.scrollTop=0;return}if(v==='advanced_plus'&&!apOK())return;set()}else if(k==='gear')q.gear=v;else if(k==='type')q.dayType=v;
  else if(k==='start')q.start={kind:v,lift:v==='lift'?(q.start.lift??null):null};else if(k==='finish')q.finish={kind:v,lift:v==='lift'?(q.finish.lift??(q.start.lift??0)):null};
  else if(k==='lunch')q.lunch.type=v;else if(k==='breaks')q.breaks=v;render()});
 const sel=(id,f)=>{const s=$(id);if(s)s.onchange=()=>{f(s.value);render()}};
 sel('dpLift',v=>q.start.lift=+v);sel('dpFLift',v=>q.finish.lift=+v);sel('dpDay',v=>q.day=+v);sel('dpT0',v=>q.startTime=v);sel('dpT1',v=>q.finishTime=v);sel('dpL',v=>q.lunch.at=v);
 if($('dpMust')){$('dpMust').value=q.likes.must||'';$('dpMust').onchange=()=>{q.likes.must=$('dpMust').value}}
 listp.querySelectorAll('[data-sun]').forEach(b=>b.onclick=()=>{q.likes.sun=b.dataset.sun;render()});
 listp.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='off')q.offPiste=!q.offPiste;else q.likes[t]=!q.likes[t];render()});
 const liftNow=()=>{if(k==='start'&&q.start.kind==='lift'&&q.start.lift==null)q.start.lift=nearLift(startLifts(effLevel(q),q.day))};
 if(DP.view==='one'){$('dpBack').onclick=$('dpDone').onclick=()=>{liftNow();go('sum')};return}
 $('dpBack').onclick=()=>{DP.step=Math.max(0,DP.step-1);render()};
 $('dpNext').onclick=()=>{liftNow();if(DP.step>=screens().length-1)makePlan();else{DP.step++;render()}};
 if($('dpNow'))$('dpNow').onclick=makePlan;if($('dpToPlan'))$('dpToPlan').onclick=()=>{DP.edit=false;DP.q=qOf(getEntry(DP.cur));go('plan')};if($('dpToList'))$('dpToList').onclick=()=>go('list')}

// ---------- the answers summary: every answer on one screen; tap one to change just that ----------
const SUM_T={who:'Who',level:'Level',gear:'Skis or board',type:'Kind of day',start:'Start',time:'Day and start time',finish:'Finish',lunch:'Lunch',likes:'Likes',breaks:'Breaks',offpiste:'Off-piste ideas'};
function mustName(m){const x=/^([rhl]):(\d+)$/.exec(m||'');if(!x)return'';const i=+x[2];
 return x[1]==='r'?(runs[i]?runName(runs[i]):''):x[1]==='h'?(huts[i]?huts[i].n:''):liftObjs[i]?'Top of '+liftObjs[i].L.n:''}
const dayName=d=>{const t=today();return d===t?'Today':d===t+1?'Tomorrow':dpDate(d)};
function sumVal(k,q){
 if(k==='who')return q.who==='group'?'Our group':'Just me';
 if(k==='level')return q.who==='group'?'Lowest in the group: '+DPN[q.groupLowest||q.level]:DPN[q.level];
 if(k==='gear')return q.gear==='board'?'Snowboard':'Skis';
 if(k==='type')return(TYPE_TXT[q.dayType]||[q.dayType])[0];
 if(k==='start')return placeName(q.start,true);
 if(k==='time')return dayName(q.day)+', '+q.startTime;
 if(k==='finish')return 'By '+q.finishTime+' · '+placeName(q.finish,false);
 if(k==='lunch')return(LUNCH_TXT[q.lunch.type]||[q.lunch.type])[0]+(q.lunch.type!=='skip'?', around '+q.lunch.at:'');
 if(k==='likes'){const L=q.likes,m=mustName(L.must);return [L.sun==='sun'?'Sun':L.sun==='shade'?'Shade':'',L.quiet?'Quiet runs':'',L.long?'Long runs':'',L.views?'Views':'',m?'Must-do: '+m:''].filter(Boolean).join(' · ')||'No preference'}
 if(k==='breaks')return{auto:'As usual for the day',none:'No breaks',some:'A couple',lots:'Plenty'}[q.breaks]||q.breaks;
 if(k==='offpiste')return q.offPiste?'Yes':'No';return''}
function sumHTML(){DP.offOK=offState().ok;const q=DP.q,S=screens(),gt=DP.edit?'Make my plan':'Plan with these answers',back=DP.edit||readPlans().length;
 return `<div class="dph"><h3>${DP.edit?'Change answers':'New plan'}</h3></div>
  <p class="dpsub">${DP.edit?'Tap an answer to change just that one.':'Your last answers. Tap one to change it, or plan straight away.'}</p>
  ${DP.edit?'':`<button class="dpgo" id="dpGoTop">${gt}</button>`}
  <ul class="dpsl" id="dpSum">${S.map(k=>`<li><button class="dpsrow" data-k="${k}"><small>${SUM_T[k]}</small><b>${esc(sumVal(k,q))}</b><span class="go">›</span></button></li>`).join('')}</ul>
  <div class="dpnav"><button class="bk" id="dpSumBack"${back?'':' disabled'}>Back</button><button class="pri" id="dpGo">${gt}</button></div>
  <button class="dpskip" id="dpSteps">Go through every question</button>${DP.msg?`<p class="dpnote">${esc(DP.msg)}</p>`:''}`}
function bindSum(){listp.querySelectorAll('.dpsrow').forEach(b=>b.onclick=()=>{DP.one=b.dataset.k;go('one')});
 $('dpGo').onclick=makePlan;if($('dpGoTop'))$('dpGoTop').onclick=makePlan;
 $('dpSteps').onclick=()=>{DP.step=0;go('ask')};
 $('dpSumBack').onclick=()=>{if(DP.edit){DP.edit=false;DP.q=qOf(getEntry(DP.cur));go('plan')}else go('list')}}

// ---------- My plans ----------
function delBox(e){return `<div class="dpdelbox" id="dpDelBox"><b>Delete this plan?</b><p>It is saved in ${esc(e.saved.trip||'your group')}'s plan too.</p>
  <button id="dpDelPhone">Delete from this phone only</button><button class="danger" id="dpDelGroup">Delete, and remove it from the group plan</button><button class="dpx" id="dpDelX">Cancel</button></div>`}
function listHTML(){const L=readPlans().slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:b.at-a.at);
 return `<div class="dph"><h3>My plans</h3></div>
  <ul class="dprows" id="dpPlans">${L.map(e=>{const p=e.plan,s=p.steps||[],run=DP.day&&DP.day.id===e.id,t=s.length?`${dpHM(s[0].t0)} → ${dpHM(s[s.length-1].t1)}`:'';
   return `<li class="dprow${run?' run':''}" data-id="${esc(e.id)}"><button class="dpopen" data-open="${esc(e.id)}"><b>${esc(dayName(p.day))} · ${esc((TYPE_TXT[p.dayType]||[p.dayType])[0])}</b>
    <small>${esc(DPN[p.level]||p.level)}${p.answers&&p.answers.gear==='board'?' · snowboard':''}${t?' · '+t:''}</small>${run?'<em class="dpb-run">Day on</em>':''}${e.saved?'<em class="dpb-saved">Saved to group</em>':''}</button>
    <button class="dprdel" data-rdel="${esc(e.id)}">Delete</button>${DP.delAsk===e.id&&groupIds(e)?delBox(e):''}</li>`}).join('')}</ul>
  <button class="dpgo" id="dpNewP">New plan</button>${DP.msg?`<p class="dpnote" id="dpListMsg">${esc(DP.msg)}</p>`:''}
  <p class="dpnote">Plans stay on this phone until their day has passed (up to ${DP_CAP} per area).</p>`}
function bindList(){listp.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openEntry(b.dataset.open));
 listp.querySelectorAll('[data-rdel]').forEach(b=>b.onclick=()=>delTap(b,b.dataset.rdel));
 $('dpNewP').onclick=startNew;bindDel()}
function openEntry(id){const e=getEntry(id);if(!e)return render();DP.cur=id;DP.plan=e.plan;DP.upd=e.upd;DP.q=qOf(e);DP.edit=false;DP.focus=null;DP.delAsk=null;DP.saveMsg='';DP.msg='';
 offCheck();go('plan',true);if(DP.plan)fitPlan()}
function startNew(){DP.cur=null;DP.plan=null;DP.focus=null;DP.edit=false;DP.delAsk=null;DP.saveMsg='';DP.msg='';DP.q=freshQ();DP.step=0;go(hasAns()?'sum':'ask')}
// a saved plan asks first (phone only, or the group plan too); one that isn't: "Tap again to delete", as on the Plan panel
function delTap(b,id){const e=getEntry(id);if(!e)return render();
 if(groupIds(e)){DP.delAsk=DP.delAsk===id?null:id;render();return}
 if(!b.dataset.sure){const t=b.textContent;b.dataset.sure=1;b.classList.add('sure');b.textContent='Tap again to delete';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.classList.remove('sure');b.textContent=t}},4000);return}
 deletePlan(id,false)}
function bindDel(){const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('dpDelPhone',()=>deletePlan(DP.delAsk,false));on('dpDelX',()=>{DP.delAsk=null;render()});
 on('dpDelGroup',()=>{const b=$('dpDelGroup');b.disabled=true;b.textContent='Removing…';deletePlan(DP.delAsk,true)})}
async function deletePlan(id,fromGroup){const e=getEntry(id);if(!e){DP.delAsk=null;return render()}
 const say=t=>{DP.delAsk=null;if(DP.view==='plan')DP.saveMsg=t;else DP.msg=t;render()};
 if(DP.saving===id)return say('This plan is still being saved to the group. Try again in a moment.');
 if(fromGroup){const r=await groupRemove(e);if(r)return say(r)}
 if(DP.day&&DP.day.id===id)stopDay(false);dropEntry(id);
 if(DP.cur===id){DP.cur=null;DP.plan=null;DP.focus=null;DP.edit=false}
 DP.delAsk=null;DP.saveMsg='';goHome();DP.msg=fromGroup?'Plan deleted, and taken out of the group plan.':'Plan deleted.';redraw();render()}
// take this plan's own items out of the group plan (only the ids its saves created); returns why not, or '' when done
async function groupRemove(e){const s=e.saved,ids=groupIds(e);if(!ids)return '';
 if(typeof authed!=='function'||!authed())return 'Not signed in: nothing was deleted. Sign in to take it out of the group plan, or delete it from this phone only.';
 if(!ready()||!plan.data)await planLoad();
 if(ready()&&plan.data&&plan.data.trip.id===s.trip_id&&!savedByMe(s))return 'Someone else saved this plan to the group: only they can take its items out. You can delete it from this phone only.';
 if(!ready()||!plan.data||plan.data.trip.id!==s.trip_id)return `This phone isn’t showing ${s.trip||'that group'} now: nothing was deleted. Open that group on the Plan panel first, or delete the plan from this phone only.`;
 const left=ids.slice();
 for(const x of ids){try{await api('delete_item',{trip_id:s.trip_id,id:x})}catch(err){if(err.status!==404){const n=getEntry(e.id);if(n&&n.saved){n.saved.ids=left;putEntry(n)}
   return (err.offline?'You’re offline: ':'Couldn’t take it out of the group plan: '+err.message+' ')+'the plan is still on this phone. Try again, or delete it from this phone only.'}}
  left.splice(left.indexOf(x),1)}
 planLoad().catch(()=>{});return ''}

// ---------- planning ----------
const fixLift=q=>{if(q.start.kind!=='lift')return;const L=startLifts(effLevel(q),q.day);if(q.start.lift==null||(L.length&&!L.some(x=>x.li===q.start.lift)))q.start.lift=nearLift(L)};
function makePlan(){const q=DP.q;fixLift(q)
 saveQ();DP.busy=true;listp.innerHTML='<div class="dph"><h3>Plan my day</h3></div><p class="dpnote">Planning…</p>';
 setTimeout(()=>{let p=null;try{p=__dayplan.plan(toAnswers(q),{day:q.day})}catch(e){DP.busy=false;DP.msg='Couldn’t make a plan: '+e.message;render();return}
  // Change answers remakes the same plan (same place in My plans, its group items replaced on the next save); otherwise a new one
  DP.busy=false;DP.msg='';DP.view='plan';const now=Date.now(),qq=Object.assign({},q),same=DP.edit&&getEntry(DP.cur),wasOn=!!(same&&DP.day&&DP.day.id===DP.cur);
  if(wasOn)stopDay(false);if(!same)DP.cur=newId();
  setPlan(p,same?{q:qq,upd:now}:{q:qq,at:now,upd:now,saved:null});DP.edit=false;DP.saveMsg='';if(wasOn)startDay();render();if(isPhone())setSnap('half');fitPlan()},30)}
function setPlan(p,extra){p.region=REG.slug;const q=DP.q||{};p.offWanted=!!(p.answers&&p.answers.offPiste)||(q.offPiste===true&&apLv(effLevel(q))==='advanced_plus');
 const g=__dayplan.offGate(p.date,p.level);p.offFrom=p.offPiste&&p.offPiste.length&&g.ok?{at:g.st.issuedAt,danger:g.st.danger,day:g.st.bulletinDay}:null;if(!p.offFrom)p.offPiste=[];
 DP.plan=p;DP.focus=null;keepPlan(extra);offCheck();drawPlan()}
// Fail closed, every time the plan is shown and whenever the conditions, the level, the rules or the clock move on: a plan
// keeps its off-piste ideas only while __dayplan.offGate allows them NOW for its day and level, from the same bulletin
// (issue time and danger) they were made from. Otherwise they are dropped from the view and from the kept copy, and the
// reason is shown. An Advanced Plus plan (it may hold ski routes) needs the rules accepted on this phone, or it goes.
// gatePlan works on any plan (the open one, and every plan in My plans each time the list is read): 'drop' (Advanced Plus
// without the rules accepted), true (off-piste ideas taken out or the reason changed: keep the new copy), false (as it was).
const AP_GONE='Your Advanced Plus plan was removed: the Advanced Plus rules aren’t accepted on this phone.';
function gatePlan(p){if(p.level==='advanced_plus'&&!apOK())return 'drop';let changed=false;
 const g=__dayplan.offGate(p.date,p.level);
 if(p.offPiste&&p.offPiste.length){const f=p.offFrom;
  const why=!g.ok?g.why:!f||f.at!==g.st.issuedAt||f.danger!==g.st.danger||f.day!==g.st.bulletinDay?'The avalanche bulletin has changed since this plan was made. Make a new plan for current ideas.':null;
  if(why){p.offPiste=[];p.offFrom=null;p.offWhy=why;changed=true}}
 else if(p.level==='advanced_plus'){const why=!g.ok?g.why:p.offWanted?(p.offWhy||'The avalanche bulletin has changed since this plan was made. Make a new plan for current ideas.'):null;if(why!==(p.offWhy||null)){p.offWhy=why;changed=true}}
 return changed}
function offCheck(){const p=DP.plan;if(!p)return false;
 if(p.region&&p.region!==REG.slug){DP.plan=null;DP.cur=null;clearDraw();return true}
 const r=gatePlan(p);
 if(r==='drop'){const id=DP.cur;DP.plan=null;DP.cur=null;if(DP.day)stopDay(false);clearDraw();if(id)dropEntry(id);DP.view=null;DP.msg=AP_GONE;return true}
 if(r)keepPlan();return r}

// ---------- My plans: the kept plans of this area (read-modify-write per plan, so two tabs don't wipe each other's) ----------
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const isoToday=()=>dpISO(today());
function capPlans(L){L.sort((a,b)=>b.at-a.at);const run=DP.day&&DP.day.id;while(L.length>DP_CAP){let i=L.length-1;while(i>0&&L[i].id===run)i--;L.splice(i,1)}return L}
function readPlans(){let L=dpGet(DPK_PLANS),ch=false;if(!Array.isArray(L))L=[];
 const old=dpGet(DPK_LAST);   // the first release kept one plan: move it into the list, once
 if(old){dpSet(DPK_LAST,null);if(old.plan&&old.date){const t=old.saved&&old.saved.at||old.at||Date.now();L.push({id:newId(),at:old.at||t,upd:t,date:old.date,q:old.q||null,plan:old.plan,saved:old.saved?Object.assign({ids:null},old.saved):null})}ch=true}
 const iso=isoToday(),n=L.length;
 L=L.filter(e=>e&&e.id&&e.plan&&e.date&&e.date>=iso&&(!e.plan.region||e.plan.region===REG.slug));if(L.length!==n)ch=true;
 let runGone=false;L=L.filter(e=>{const r=gatePlan(e.plan);if(r==='drop'){ch=true;if(e.id!==DP.cur)DP.msg=AP_GONE;if(DP.day&&DP.day.id===e.id)runGone=true;return false}if(r)ch=true;return true});
 if(L.length>DP_CAP){capPlans(L);ch=true}
 if(ch)dpSet(DPK_PLANS,L);
 // an Advanced Plus plan whose day is on, dropped by the gate: its day stops and the map clears, even when another plan is open
 if(runGone){const D=DP.day;setTimeout(()=>{if(DP.day!==D)return;stopDay(false);if(DP.draw&&DP.draw.p===D.plan)clearDraw();if(DP.plan===D.plan){DP.plan=null;DP.cur=null}if(isOpen())render()},0)}
 return L}
const getEntry=id=>id?readPlans().find(e=>e.id===id)||null:null;
function putEntry(e){const L=readPlans().filter(x=>x.id!==e.id);L.push(e);dpSet(DPK_PLANS,capPlans(L))}
function dropEntry(id){dpSet(DPK_PLANS,readPlans().filter(x=>x.id!==id))}
// the open plan into its entry; extra.at (a new plan) creates the entry, otherwise a plan deleted meanwhile stays deleted
function keepPlan(extra){if(!DP.plan||!DP.cur)return;const e=getEntry(DP.cur);if(!e&&!(extra&&extra.at))return;
 const n=Object.assign(e||{id:DP.cur,saved:null},extra||{},{plan:DP.plan,date:DP.plan.date});DP.upd=n.upd;putEntry(n)}
const hasAns=()=>!!dpGet(DPK_ANS);
const qOf=e=>Object.assign(freshQ(),e&&e.q||{});
const groupIds=e=>e&&e.saved&&Array.isArray(e.saved.ids)&&e.saved.ids.length?e.saved.ids:null;
const meId=()=>typeof plan!=='undefined'&&plan.data&&plan.data.me||null;
const savedByMe=s=>!!(s&&s.by&&s.by===meId());

// ---------- the plan view ----------
const KC=s=>s.kind==='run'?COL[s.colour]||COL.B:s.kind==='lift'?'#14202b':s.kind==='lunch'?'#7d5a3c':s.kind==='finish'?'#1d6b3a':'#c9d3dc';
const tmp=s=>s.tempC==null?'':uTemp(s.tempC)+(s.feelsC!=null?` <span title="feels like">(${uTemp(s.feelsC)})</span>`:'');
const dur=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');
function rows(p){const out=[],byFrom=new Map();p.cards.forEach((c,ci)=>byFrom.set(c.from,ci));
 for(let i=0;i<p.steps.length;){const ci=byFrom.get(i);if(ci!=null&&p.cards[ci].to>i){const c=p.cards[ci];
   // laps of the same loop back to back (practice laps on a nursery lift, say) read as one card: "…, 4 laps, 27 min"
   const l=out[out.length-1];if(c.key&&l&&l.c&&l.c.key===c.key&&l.i1===c.from){l.laps=(l.laps||1)+1;l.i1=c.to;l.all=l.all.concat(p.steps.slice(c.from,c.to));
    const m=Math.max(1,Math.round((p.steps[c.to-1].t1-p.steps[l.i0].t0)/60));l.c=Object.assign({},l.c,{text:l.c.text.replace(/(, \d+ laps)?, \d+ min$/,'')+`, ${l.laps} laps, ${m} min`});i=c.to;continue}
   out.push({card:ci,c,steps:p.steps.slice(c.from,c.to),all:p.steps.slice(c.from,c.to),i0:c.from,i1:c.to});i=c.to;continue}out.push({step:i,s:p.steps[i]});i++}
 return out}
function cardHTML(r,p){const S=r.steps.filter(s=>s.kind!=='link'||s.mins>=2),runsS=S.filter(s=>s.kind==='run'),order={G:0,S:1,B:2,P:3,R:4,K:5,U:6};
 const col=runsS.map(s=>s.colour).sort((a,b)=>order[a]-order[b]).pop()||'B',lift=S.find(s=>s.kind==='lift'),t=lift&&lift.tempC!=null?lift:S.find(s=>s.tempC!=null);
 const route=runsS.some(s=>s.colour==='U');
 return `<li class="dpc${DP.focus===r.card?' on':''}" data-card="${r.card}" data-colour="${runsS.map(s=>s.colour).join('')}" style="--kc:${COL[col]||'#c9d3dc'}"><span class="t">${dpHM(r.c.t0)}</span><div><b>${esc(r.c.text)}</b>
  ${route?'<p>Ski route · marked, not groomed</p>':''}<ol>${S.map(s=>`<li style="--kc2:${KC(s)}"><i></i>${dpHM(s.t0)} ${esc(s.text)}${s.kind==='lift'&&s.note?' · '+esc(s.note):''}${s.tempC!=null?' · '+uTemp(s.tempC):''}</li>`).join('')}${r.laps>1?`<li style="--kc2:${KC(S[0]||{})}"><i></i>Then the same lap ${r.laps-1} more time${r.laps>2?'s':''}, until ${dpHM(r.all[r.all.length-1].t1)}</li>`:''}</ol></div><span class="tc">${t?tmp(t):''}</span></li>`}
function stepHTML(r,p){const s=r.s;if(s.kind==='lunch'){const L=p.lunch||{},ph=String(L.phone||'').trim(),tel=ph.replace(/[^\d+]/g,'');
  return `<li class="dpc lunch" data-step="${r.step}" style="--kc:${KC(s)}"><span class="t">${dpHM(s.t0)}</span><div><b>${esc(s.text)}${L.bookAhead?'<span class="dpbadge">Book ahead</span>':''}</b><p>${s.mins} min${s.note?' · '+esc(s.note):''}</p>
   ${L.hrs?`<p>Hours: ${esc(L.hrs)}</p>`:''}${ph?`<p>Phone: <a href="tel:${esc(tel)}">${esc(ph)}</a></p>`:''}</div><span class="tc">${tmp(s)}</span></li>`}
 if(s.kind==='finish')return `<li class="dpc stop" data-step="${r.step}" style="--kc:${KC(s)}"><span class="t">${dpHM(s.t0)}</span><div><b>${s.unreached?`End of plan: ${esc(s.where||'here')}`:`Finish: ${esc(DP.finishName||'your finish point')}`}</b>${s.note?`<p>${esc(s.note)}</p>`:''}</div><span class="tc">${tmp(s)}</span></li>`;
 if(s.kind==='link'&&s.mins<2)return'';
 return `<li class="dpc${s.kind==='break'?' stop':''}" data-step="${r.step}" data-colour="${s.kind==='run'?s.colour:''}" style="--kc:${KC(s)}"><span class="t">${dpHM(s.t0)}</span><div><b>${esc(s.kind==='link'?s.name+', '+s.mins+' min':s.text)}</b><p>${s.kind==='break'?s.mins+' min'+(s.note?' · '+esc(s.note):''):esc(s.note||'')}</p></div><span class="tc">${tmp(s)}</span></li>`}
function wxLine(p){const has=p.steps.some(s=>s.tempC!=null),P=window.__wx&&__wx.state&&__wx.state.P;
 if(!has)return `<p class="dpnote" id="dpWx">Weather unavailable${P?' for this day':''}: no temperatures shown.</p>`;
 const age=P&&P.at?Date.now()-P.at:0;return `<p class="dpnote" id="dpWx">Temperatures from the live weather profile at each step's height${age>3600e3?`, kept on this phone (${Math.round(age/3600e3)} h old)`:''}.</p>`}
function offHTML(p){offCheck();if(!p.offPiste||!p.offPiste.length)return p.offWhy?`<p class="dpnote" id="dpOffNo">Off-piste ideas: not shown. ${esc(p.offWhy)}</p>${devTag('dpDevOff')}`:'';let st=null;try{st=window.Conditions&&Conditions.state()}catch(e){}
 const links=st&&st.bulletins?[...new Map(st.bulletins.filter(b=>b.link).map(b=>[b.link,b])).values()]:[];
 return `<div class="dpoff" id="dpOffIdeas">${devTag('dpDevOff')}<h4>Off-piste ideas (information only)</h4>${p.offPiste.map(o=>`<p class="${o.kind==='warning'?'w':o.kind==='gear'||o.kind==='guide'?'g':''}">${esc(o.text)}</p>`).join('')}
  ${links.length?`<p>${links.map(b=>`<a href="${esc(b.link)}" target="_blank" rel="noopener">Bulletin: ${esc(String(b.iss||'avalanche service').replace(/\s*\(.*\)$/,''))}</a>`).join(' · ')}</p>`:''}</div>`}
function dayHTML(){const D=DP.day;if(!D)return'';const N=window.__nav&&__nav.nav,m=N&&N.on&&N.man.find(x=>!x.done);
 return `<div class="dpday" id="dpDay"><b>Your day is on</b><p>${m?esc(m.short):N&&N.on?'Arrived':'Directions paused'}${N&&N.on&&!N.engaged?' · waiting for GPS on the plan':''}${D.behind!=null&&D.behind>=5?` · ${D.behind} min behind`:D.behind!=null?' · on time':''}</p>
  ${D.alert?`<div class="dpalert" id="dpAlert" role="alert"><b>${esc(D.alert)}</b><p>Re-plan from where you are now? Nothing changes until you say so.</p><div class="row"><button class="pri" id="dpRe">Re-plan from here</button><button id="dpKeep">Keep my plan</button></div></div>`:''}
  <div class="dpbar"><button class="stop" id="dpStop">Stop day</button><button id="dpVoice">${N&&N.voice?'Voice on':'Voice off'}</button></div></div>`}
// the line that says why a day is shorter than its type (or why one run is lapped): shown on its own, above the totals
const isWhy=w=>/shorter day|practice laps/.test(w);
function whyHTML(p){const w=p.warnings.find(isWhy);if(!w)return'';const short=/shorter day/.test(w);
 return `<div class="dpshort" id="dpShort"><b>${short?'Why this day is shorter':'Why the same run again'}</b><p>${esc(w)}</p></div>`}
function planHTML(){const p=DP.plan,T=p.totals,q=DP.q||{};const lv=DPN[p.level]||p.level,dt=(TYPE_TXT[p.dayType]||[p.dayType])[0];
 DP.finishName=p.answers&&p.answers.finishPlace?(q.finish?placeName(q.finish):'your finish point'):placeName(q.start||{kind:'lift'},true);
 const R=rows(p);
 const e=getEntry(DP.cur),sv=e&&e.saved,stale=!!(sv&&e.upd>sv.at),run=!!(DP.day&&DP.day.id===DP.cur);
 return `<div class="dph"><h3>Your day</h3><button class="dpmine" id="dpMine">‹ My plans</button></div><p class="dpsub">${esc(dt)} · ${esc(lv)}${p.answers&&p.answers.gear==='board'?' · snowboard':''} · ${dpDate(p.day)}${p.replanned?` · re-planned at ${dpHM(p.replanned.at)}`:''}</p>
  ${run?dayHTML():''}
  ${whyHTML(p)}
  ${p.steps.length>1?`<div class="dpsum"><div><b>${uLen(T.km*1000)}</b><small>skiing</small></div><div><b>${uAlt(T.vert)}</b><small>down</small></div><div><b>${T.lifts}</b><small>lift ride${T.lifts===1?'':'s'}</small></div></div>
  <p class="dptime">Skiing ${dur(T.skiMin)} · lifts ${dur(T.liftMin)} · breaks ${dur(T.breakMin+T.lunchMin+T.waitMin)}${T.walkMin?` · walking ${dur(T.walkMin)}`:''}${T.busMin?` · ski bus ${dur(T.busMin)}`:''}</p>
  ${p.spareMin!=null?`<p class="dptime" id="dpSpare"><span>Every lift boarded at least ${p.spareMin} min before its last ride.</span></p>`:''}`:''}
  ${devTag('dpDev')}${p.warnings.filter((w,i)=>!(isWhy(w)&&p.warnings.findIndex(isWhy)===i)).map(w=>`<p class="dpwarn">${esc(w)}</p>`).join('')}
  ${p.groupNote?`<p class="dpgrp" id="dpGroup">${esc(p.groupNote)}</p>${p.meetPoints.length?`<p class="dplab">Meeting points</p><ul class="dpmeet">${p.meetPoints.map(m=>`<li>${dpHM(m.t)} · ${esc(m.name)}</li>`).join('')}</ul>`:''}`:''}
  <div class="dpbar">${run?'':`<button class="pri" id="dpStart">Start day</button>`}${toItems(p).length?`<button id="dpSave"${sv&&!stale?' disabled':''}>${sv?(stale?'Update group plan':'Saved to group'):'Save to group plan'}</button>`:''}<button id="dpEdit">Change answers</button><button id="dpNew">New plan</button><button class="del" id="dpDel">Delete plan</button></div>
  ${DP.delAsk===DP.cur&&groupIds(e)?delBox(e):''}
  ${DP.saveMsg?`<p class="dpnote" id="dpSaveMsg">${esc(DP.saveMsg)}</p>`:'<p class="dpnote" id="dpSaveMsg" hidden></p>'}
  ${wxLine(p)}
  <ol class="dplist" id="dpList">${R.map(r=>r.c?cardHTML(r,p):stepHTML(r,p)).join('')}</ol>
  <p class="dpleg">On the map: runs in their colour with a yellow edge, lifts dark, walks grey. Tap a card to see that part.</p>
  ${offHTML(p)}
`}
function bindPlan(){listp.querySelectorAll('[data-card]').forEach(b=>b.onclick=e=>{if(e.target.closest('a'))return;const c=+b.dataset.card;DP.focus=DP.focus===c?null:c;drawPlan();render();if(DP.focus!=null)fitPlan(DP.focus)});
 const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('dpStart',startDay);on('dpStop',()=>stopDay(true));on('dpVoice',()=>{const N=__nav.nav;__nav.navSetVoice(!N.voice);render()});
 on('dpSave',saveToGroup);on('dpEdit',()=>{DP.q=qOf(getEntry(DP.cur));DP.edit=true;DP.step=0;DP.delAsk=null;go('sum')});
 // New plan never wipes this one: it stays in My plans (and keeps running if its day is on)
 on('dpNew',startNew);on('dpMine',()=>{DP.delAsk=null;go('list')});on('dpDel',()=>delTap($('dpDel'),DP.cur));bindDel();
 on('dpRe',()=>doReplan());on('dpKeep',()=>{const D=DP.day;if(D){D.dismissed[D.alertKey]=Date.now();D.alert=null}render()})}

// ---------- the sheet ----------
const isOpen=()=>curList==='dayplan'&&!listp.classList.contains('hide');
function render(){if(DP.busy)return;offCheck();
 if(DP.view==='one'&&DP.q&&!screens().includes(DP.one))DP.view='sum';   // that question went (e.g. off-piste no longer allowed)
 if(DP.view==='plan'&&!DP.plan||DP.view==='list'&&!readPlans().length||!DP.view)goHome();
 const v=DP.view;if(v!=='list'&&v!=='plan'&&!DP.q)DP.q=freshQ();
 if(v==='plan'){listp.innerHTML=planHTML();bindPlan()}else if(v==='list'){listp.innerHTML=listHTML();bindList()}else if(v==='sum'){listp.innerHTML=sumHTML();bindSum()}else{listp.innerHTML=askHTML();bindAsk()}}
// where the planner starts: My plans if any are kept, else the answers summary (answers saved), else every question
function goHome(){DP.edit=false;DP.delAsk=null;const v=readPlans().length?'list':hasAns()?'sum':'ask';if(v!=='list'){DP.cur=null;DP.plan=null;DP.q=freshQ();DP.step=0}DP.view=v}
function go(v,keepScroll){DP.view=v;redraw();render();if(isPhone())setSnap(v==='plan'?'half':'full');if(!keepScroll)shBody.scrollTop=0}
// the map shows the open plan; with no plan open, the plan whose day is on (if any)
function redraw(){const p=DP.view==='plan'&&DP.plan?DP.plan:DP.day?DP.day.plan:null;if(!p)return clearDraw();if(!DP.draw||DP.draw.p!==p)drawPlan(p)}
function openDayPlan(){closeSugg();card.classList.add('hide');curList='dayplan';DP.msg=DP.msg===AP_GONE?DP.msg:'';DP.saveMsg='';DP.delAsk=null;
 if(DP.day){DP.cur=DP.day.id;DP.plan=DP.day.plan;DP.q=qOf(getEntry(DP.cur));DP.edit=false;DP.view='plan'}else goHome();
 DP.group=groupLevels();if(typeof authed==='function'&&authed()&&!DP.group&&typeof planLoad==='function')planLoad().then(()=>{DP.group=groupLevels();if(isOpen()&&(DP.view==='ask'||DP.view==='one'))render()}).catch(()=>{});
 render();listp.classList.remove('hide');setChip('dayplan');redraw();if(isPhone())requestAnimationFrame(()=>setSnap(DP.view==='plan'?'half':'full'))}
window.openDayPlan=openDayPlan;
addEventListener('units',()=>{if(isOpen())render()});
// closing the plan clears the map (unless the day is running); a place card opened from the plan keeps it (Back returns)
new MutationObserver(()=>{setTimeout(()=>{if(DP.day){if(!isOpen()&&DP.draw&&DP.draw.p!==DP.day.plan)drawPlan(DP.day.plan);return}if(!DP.draw)return;const viaCard=!card.classList.contains('hide')&&sheet.classList.contains('can-back');if(!isOpen()&&!viaCard)clearDraw()},0)}).observe(listp,{attributes:true,attributeFilter:['class'],childList:true});

// entry points: the profile hub (the person button, plan.js renderMe) and a card on the Plan panel
{const pp=$('planp');const add=()=>{if(pp.classList.contains('hide')||$('dpEntry')||typeof plan==='undefined'||plan.edit||!['plan','groups'].includes(plan.view))return;const h=pp.querySelector('.ph');if(!h)return;
  const b=el('button',{class:'card',id:'dpEntry'},`<span class="av">${ic('dayp')}</span><span><b>Plan my day</b><small>A timed ski day for your level, with lunch</small></span><span class="go">›</span>`);
  h.insertAdjacentElement('afterend',b);b.onclick=()=>{closePlan();openDayPlan()}};
 new MutationObserver(add).observe(pp,{childList:true,attributes:true,attributeFilter:['class']})}

// ---------- the map: the plan drawn step by step, lunch / start / finish marked; a card focuses its part ----------
function stepPts(s){if(s.kind==='lift'){const P=liftObjs[s.ref].path;return(s.dn?[...P].reverse():P).map(q=>new THREE.Vector3(q.x,q.y-2.4,q.z))}
 return s.vs.filter(v=>V[v]).map(v=>new THREE.Vector3(V[v].x,hAt(V[v].x,V[v].z)+6,V[v].z))}
function clearDraw(){const d=DP.draw;if(!d)return;scene.remove(d.g);d.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});d.labels.forEach(dropLabel);DP.draw=null;routeFocus(null);mapInvalidate()}
function drawPlan(p){clearDraw();p=p||DP.plan;if(!p)return;const g=new THREE.Group(),fR=new Set(),fL=new Set(),labels=[],fc=p===DP.plan?DP.focus:null;
 const inFocus=i=>{if(fc==null)return true;const c=p.cards[fc];return c&&i>=c.from&&i<c.to};
 const rib=(pts,col,sc,ord,a)=>{if(pts.length<2)return;const m=ribbon(pts,col,sc,ord,a);scene.remove(m);m.material.depthTest=false;g.add(m)};
 p.steps.forEach((s,i)=>{const f=inFocus(i),a=f?1:.3;if(s.kind==='run')(s.runs||[]).forEach(r=>{if(f)fR.add(r)});if(s.kind==='lift'&&f)fL.add(s.ref);
  if(s.kind!=='run'&&s.kind!=='lift'&&s.kind!=='link')return;const P=stepPts(s);
  if(s.kind==='run'){rib(P,'#ffd23f',1.9,8,a);rib(P,COL[s.colour]||COL.B,1.05,9,a)}else if(s.kind==='lift'){rib(P,'#ffd23f',1.5,8,a);rib(P,'#14202b',.7,9,a)}else rib(P,'#5b6773',.6,8,a*.9)});
 const mark=(cls,html,v,onclick)=>{if(v==null||!V[v])return;labels.push(mkL('dpm '+cls,html,new THREE.Vector3(V[v].x,hAt(V[v].x,V[v].z)+30,V[v].z),150,'pin',onclick))};
 const s0=p.steps[0],sF=p.steps[p.steps.length-1];if(s0)mark('',`Start ${dpHM(s0.t0)}`,s0.vs[0]);
 p.steps.forEach(s=>{if(s.kind==='lunch')mark('lunch',`Lunch ${dpHM(s.t0)}<small>${esc(s.ref==null?'packed lunch':s.name)}</small>`,s.vs[0],s.ref!=null?()=>showCard('hut',s.ref):null)});
 if(sF&&sF.kind==='finish')mark('fin',`Finish ${dpHM(sF.t0)}`,sF.vs[0]);
 scene.add(g);DP.draw={g,labels,p};routeFocus(fR,fL);mapInvalidate()}
function fitPlan(ci){const p=DP.plan;if(!p||mode!=='over')return;const c=ci!=null?p.cards[ci]:null,S=c?p.steps.slice(c.from,c.to):p.steps;const pts=[];S.forEach(s=>stepPts(s).forEach(q=>pts.push(q)));if(!pts.length)return;
 let mx=0,mz=0;pts.forEach(q=>{mx+=q.x;mz+=q.z});mx/=pts.length;mz/=pts.length;let r=0;pts.forEach(q=>r=Math.max(r,Math.hypot(q.x-mx,q.z-mz)));fly(mx,mz,Math.max(1600,Math.min(20000,r*2.6)))}
window.__dpui={state:DP,open:openDayPlan,render,draw:()=>DP.draw,legs:()=>DP.day&&DP.day.legs,tick:()=>tick(),answers:()=>DP.q&&toAnswers(DP.q),toItems:()=>DP.plan&&toItems(DP.plan),
 plans:()=>readPlans(),cur:()=>DP.cur,view:()=>DP.view};
// re-check whenever something moves: another tab (level, rules, kept bulletin), this tab's level, a conditions refresh, the clock
function reCheck(){if(DP.day)readPlans();   // the gate on every kept plan: a dropped plan whose day is on stops, even with nothing rendered
 const was=DP.plan,c=offCheck();if(!isOpen())return;
 if(c||was!==DP.plan||(DP.view==='ask'&&DP.q&&offState().ok!==DP.offOK))render()}
// another tab changed My plans: the open plan follows it (changed: its new copy; deleted: back to My plans, unless its day is on here)
function plansChanged(){if(DP.busy||!DP.cur)return reCheck();const e=getEntry(DP.cur),run=DP.day&&DP.day.id===DP.cur;
 if(!e&&!run){DP.cur=null;DP.plan=null;DP.delAsk=null;if(DP.view==='plan'||DP.edit)goHome();redraw();if(isOpen())render();return}
 if(e&&e.upd!==DP.upd&&!run){DP.plan=e.plan;DP.upd=e.upd;DP.focus=null;redraw()}
 if(isOpen()&&(DP.view==='plan'||DP.view==='list'))render();reCheck()}
addEventListener('storage',e=>{if(e.key===DPK_PLANS)plansChanged();else reCheck()});addEventListener('skill',reCheck);addEventListener('conditions',reCheck);setInterval(reCheck,60e3);document.addEventListener('visibilitychange',reCheck);

// ---------- Start day: the plan as directions (nav.js), leg by leg; re-plan offers, never silent ----------
// The plan's own vertices become route() paths: each pair of neighbours is an edge of the graph (the core's steps are
// walked edges); a gap (a short connection the core folds away) is filled with route() kept to the level's runs.
function levelOk(p){const ctx=__dayplan.ctx({day:p.day}),facts=ctx.facts&&ctx.facts.length===runs.length?ctx.facts:null,lv=DPL.indexOf(p.level);
 const fit=runs.map((o,i)=>DPL.indexOf(DayPlan.levelFit(facts&&facts[i],o.r.k)));return ri=>fit[ri]<=lv||(p.dayType==='progress'&&p.steps.some(s=>s.kind==='run'&&s.stretch&&(s.runs||[]).includes(ri)))}
function edgesOf(chain,t0,day,runOk){const path=[];
 for(let k=1;k<chain.length;k++){const a=chain[k-1],b=chain[k].v,want=chain[k].kind;if(a.v===b)continue;
  let e=adj[a.v].find(x=>x.to===b&&(want==='lift'?x.kind==='lift':x.kind!=='lift'&&x.kind!=='bus'))||adj[a.v].find(x=>x.to===b&&(want==='lift'||x.kind!=='lift'));
  if(e){path.push({v:b,e,from:a.v});continue}
  const Rr=route(a.v,b,t0,day,'fast',false,{runOk})||route(a.v,b,t0,day,'fast',true,{runOk});if(Rr)Rr.path.forEach(x=>path.push(x))}
 return path}
function navLegs(p){const runOk=levelOk(p),legs=[];let cur=null;
 const close=(name,i)=>{if(cur&&cur.chain.length>1){const path=edgesOf(cur.chain,cur.t0,p.day,runOk);if(path.length)legs.push({path,src:cur.chain[0].v,dst:path[path.length-1].v,name,s0:cur.s0,s1:i})}cur=null};
 p.steps.forEach((s,i)=>{if(s.kind==='lunch'||s.kind==='finish'||(s.kind==='break'&&!s.wait)){close(s.kind==='lunch'?(s.ref==null?'your lunch stop':s.name):s.kind==='finish'?'the finish':s.name.replace(/^Break at /,''),i);return}
  if(s.offNet){close('the village walk',i);return}   // a walk off the piste map (core: pocket lifts) splits legs: nothing to route
  if(s.kind!=='run'&&s.kind!=='lift'&&s.kind!=='link')return;   // waits for a lift and anything else that isn't a movement
  const vs=(s.kind==='lift'?[s.vs[0],s.vs[s.vs.length-1]]:s.vs||[]).filter(v=>v!=null&&V[v]);if(!vs.length)return;if(!cur)cur={chain:[],t0:s.t0,s0:i};
  vs.forEach((v,j)=>{const L=cur.chain[cur.chain.length-1];if(L&&L.v===v)return;cur.chain.push({v,kind:s.kind==='lift'&&j>0?'lift':'ski'})})});
 close('the finish',p.steps.length-1);return legs}
const nowT=()=>Math.round(italyNow().h*3600);
function startDay(){const p=DP.plan;if(!p||!window.__nav)return;const legs=navLegs(p);if(!legs.length){showToast('Nothing to follow on this plan.');return}
 const other=DP.day&&DP.day.id!==DP.cur;if(DP.day)stopDay(false);   // one day on at a time: starting this plan stops another plan's day
 const runOk=levelOk(p);
 __nav.navSetRoute(legs,{day:p.day,mode:'fast',dest:'the finish',auto:false,routeOpt:{runOk},onReroute:()=>{if(DP.draw)drawPlan(DP.draw.p)}});__nav.navStart();
 if(!gps.on)startGps(true);
 DP.day={id:DP.cur,plan:p,legs,dismissed:{},alert:null,alertKey:'',behind:null,timer:setInterval(tick,30e3)};
 if(p.day!==italyNow().day)showToast(`This plan is for ${dpDate(p.day)}: directions are on, re-plan checks run on the day itself.`,5000);else showToast(other?'Your other plan’s day is stopped. This plan’s day is on.':'Your day is on: directions follow the plan.');
 render();tick()}
function stopDay(say){const D=DP.day;if(!D)return;clearInterval(D.timer);DP.day=null;if(window.__nav)__nav.navStop();if(say)showToast('Day stopped. The plan stays here.');if(isOpen())render()}
// which step the rider is on: from the directions' progress (the vertex last passed on the current leg)
function curStep(){const N=__nav.nav,D=DP.day,p=D.plan;if(!N.on||!N.engaged||!N.P.length)return null;let ix=N.cum.findIndex(c=>c>=N.prog);if(ix<0)ix=N.P.length-1;
 let k=ix;while(k>0&&N.P[k].v==null)k--;const pt=N.P[k],L=D.legs[pt.leg];if(!L||pt.v==null)return null;const t=nowT();let pick=null;
 for(let i=L.s0;i<=Math.min(p.steps.length-1,L.s1);i++){const s=p.steps[i];if(s.vs.includes(pt.v)){if(pick==null||s.t0<=t)pick=i}}
 return pick==null?null:{i:pick,v:pt.v}}
const STILL=s=>s.kind==='lunch'||s.kind==='break'||s.kind==='finish';
function tick(){const D=DP.day,p=D&&D.plan;if(!D||!p)return;if(p.day!==italyNow().day){if(isOpen())render();return}
 const c=curStep(),t=nowT();let st={t};
 if(c){const s=p.steps[c.i];// a long stop (lunch, a break): behind only once its planned end has passed
  st={t:STILL(s)?s.t0+Math.max(0,t-s.t1):t,stepIndex:c.i};D.behind=Math.max(0,Math.round((st.t-s.t0)/60))}
 else{D.behind=null;const i=p.steps.findIndex(s=>s.t1>t);   // no GPS on the plan: the step the clock is in; waiting for a lift, lunch or a break is never "behind"
  if(i>=0){const s=p.steps[i];st={t:STILL(s)?s.t0+Math.max(0,t-s.t1):t,stepIndex:i}}}
 let r={replan:false};try{r=__dayplan.check(p,st)}catch(e){}
 if(r.replan){const key=r.reason.replace(/\d+ min/,'min');const last=D.dismissed[key];if(!last||Date.now()-last>15*60e3){if(D.alertKey!==key||!D.alert){D.alert=r.reason[0].toUpperCase()+r.reason.slice(1)+'.';D.alertKey=key;
   showToast(D.alert+' Open Plan my day to re-plan.',6000);if(typeof navSpeak==='function')navSpeak(r.reason+'. Open the planner to re-plan.')}}}
 else{D.alert=null;D.alertKey=''}
 if(isOpen()&&DP.view==='plan')render()}
addEventListener('live',()=>{if(DP.day)tick()});
function doReplan(){const D=DP.day,p=D?D.plan:DP.plan;if(!p)return;if(D)DP.cur=D.id;const c=D&&curStep();let v=c?c.v:null;if(v==null&&gps.fix)v=nearestV(gps.fix.x,gps.fix.z)[0];if(v==null)v=p.steps[0].vs[0];
 let np=null;try{np=__dayplan.replan(p,{v,t:nowT(),reason:D&&D.alert||''},{day:p.day})}catch(e){showToast('Couldn’t re-plan: '+e.message);return}
 const wasOn=!!D;if(wasOn)stopDay(false);setPlan(np,{upd:Date.now()});if(wasOn)startDay();render()}

// ---------- save to the group plan (plan.js save path): ski_route items for the skiing blocks, a lunch item ----------
const plRef=(v,name)=>({n:name,x:Math.round(V[v].x),z:Math.round(V[v].z)});
function vName(v){const I=V[v]&&V[v].info;if(I&&I.lift!=null&&liftObjs[I.lift])return(I.end?'Top of ':'Bottom of ')+liftObjs[I.lift].L.n;const p=PL.find(x=>x.v===v&&x.g!=='Removed');return p?p.n:'Point on the map'}
function toItems(p){const iso=p.date,lunch=p.steps.find(s=>s.kind==='lunch'),dt=(TYPE_TXT[p.dayType]||[p.dayType])[0],items=[];
 const block=(a,b,label)=>{const S=p.steps.slice(a,b).filter(s=>s.kind==='run'||s.kind==='lift'||s.kind==='link');if(!S.some(s=>s.kind==='run'||s.kind==='lift'))return;
  const v0=S[0].vs[0],v1=S[S.length-1].vs[S[S.length-1].vs.length-1],stops=[];S.forEach(s=>{if(s.kind==='lift'&&stops.length<6&&s.vs[0]!==v0)stops.push(Object.assign(plRef(s.vs[0],'Bottom of '+liftObjs[s.ref].L.n),{stay:0}))});
  // a short note the group can read at a glance: the lifts in order (the map route is under Show route)
  const lifts=[];S.forEach(s=>{if(s.kind!=='lift')return;const n=liftObjs[s.ref].L.n,l=lifts[lifts.length-1];if(l&&l.n===n)l.k++;else lifts.push({n,k:1})});
  items.push({day:iso,kind:'ski_route',start_time:dpHM(S[0].t0),end_time:dpHM(S[S.length-1].t1),title:`${label} skiing (${dt}, ${DPN[p.level]})`.slice(0,120),place_id:null,party_size:null,
   notes:(`Lifts: ${lifts.map(l=>l.n+(l.k>1?' ×'+l.k:'')).join(' → ')}.`).slice(0,1990),route:{region:REG.slug,name:`Day plan: ${label.toLowerCase()}`,from:plRef(v0,vName(v0)),to:plRef(v1,vName(v1)),stops,mode:'fast',leave:'now',day:iso,dayplan:{level:p.level,dayType:p.dayType}}})};
 const li=lunch?p.steps.indexOf(lunch):-1;
 if(li>=0){block(0,li,'Morning');const L=p.lunch||{},h=lunch.ref!=null?huts[lunch.ref]:null;
  items.push({day:iso,kind:'lunch',start_time:dpHM(lunch.t0),end_time:dpHM(lunch.t1),title:(h?'Lunch at '+h.n:'Packed lunch').slice(0,120),place_key:h?'hut:'+slugK(h.n):null,party_size:null,
   notes:[L.bookAhead?'Book ahead.':'',L.phone?'Phone: '+L.phone:'',L.hrs?'Hours: '+String(L.hrs).replace(/\.?$/,'.'):''].filter(Boolean).join(' ').slice(0,1990)});
  block(li+1,p.steps.length,'Afternoon')}
 else block(0,p.steps.length,'Day');
 return items}
// Saving again replaces this plan's own items: the ids its last save created are deleted first (one someone already removed
// is fine), then the new items are added, each id kept as it lands, so a save cut short is replaced on the next try.
// Other people's items, and this phone's other plans, are never touched.
async function saveToGroup(){const p=DP.plan,id=DP.cur;if(!p||!id)return;const msg=t=>{DP.saveMsg=t;if(isOpen())render()};keepPlan();
 if(typeof authed!=='function'||!authed()){msg('Not signed in: this plan is kept on this phone only. Sign in and join a group to share it.');return}
 const b=$('dpSave');if(b){b.disabled=true;b.textContent='Saving…'}
 try{if(!ready())await planLoad();if(!ready()||!plan.data){msg('No group yet: this plan is kept on this phone only. Create or join a group to share it.');return}
  const T=plan.data.trip;
  if(T.region&&T.region.slug&&T.region.slug!==REG.slug){msg(`Your group ${T.name} is for another ski area: this plan is kept on this phone only.`);return}
  const its=toItems(p);if(!its.length){msg('Nothing to save: this plan has no skiing and no lunch.');return}
  const e0=getEntry(id);if(!e0){msg('This plan was deleted.');return}
  // saved in another group: its items there would be left behind with nothing pointing at them, so don't move it
  if(groupIds(e0)&&e0.saved.trip_id!==T.id){msg(`This plan is saved in ${e0.saved.trip||'another group'}. Open that group on the Plan panel to update it, or make a new plan for ${T.name}.`);return}
  const mine=savedByMe(e0.saved),old=mine&&groupIds(e0)?e0.saved.ids.slice():[],ids=old.slice();
  const mark=at=>{const e=getEntry(id);if(!e)return;e.saved={trip_id:T.id,trip:T.name,by:meId(),ids:ids.slice(),at,n:ids.length};putEntry(e)};
  DP.saving=id;
  for(const x of old){try{await api('delete_item',{trip_id:T.id,id:x})}catch(err){if(err.status!==404)throw err}ids.splice(ids.indexOf(x),1);mark(0)}
  for(const it of its){const k=it.place_key;delete it.place_key;if(k){const pl=(plan.data.places||[]).find(x=>x.map_key===k);if(pl)it.place_id=pl.id}
   const r=await api('save_item',{trip_id:T.id,item:it});if(r&&r.item&&r.item.id){ids.push(r.item.id);mark(0)}}
  mark(Math.max(Date.now(),(getEntry(id)||{}).upd||0));await planLoad();
  const nb=its.filter(i=>i.kind==='ski_route').length,what=[nb?`${nb} ski block${nb===1?'':'s'}`:'',its.some(i=>i.kind==='lunch')?'lunch':''].filter(Boolean).join(' and ');
  msg(`${old.length?'Updated in':'Saved to'} ${T.name}: ${what}, on ${dpDate(p.day)}.`)}
 catch(e){msg((e.offline?'You’re offline: ':'Couldn’t save: ')+e.message+' The plan is kept on this phone.')}
 finally{if(DP.saving===id)DP.saving=null}}
}
