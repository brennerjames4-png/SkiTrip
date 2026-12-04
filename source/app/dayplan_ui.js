// ---------- Day Planner screens (plan §2C): questions, the plan, the map drawing, "Start day", saving to the group ----------
// Inlined by pipeline/assemble.py into ui.js (placeholder /*__DAYPLAN__*/, after dayplan.js and dayplan_page.js), so it shares
// ui.js's scope (listp, card, chips, el, ic, R, svgURL, fly, setChip, closeSugg, curList, gps, startGps, showToast, isPhone,
// sheet) and the map's (V, adj, liftObjs, runs, huts, PL, route, ribbon, mkL, dropLabel, routeFocus, hAt, scene, COL,
// italyNow, fmtD, SEASON_N, uTemp, uLen, uAlt, nearestV, LIVE, plan.js's plan/api/ready/planLoad/openPlan/esc/KIND/slugK,
// nav.js's navSpeak, Conditions, WxPoint). The planning itself is window.__dayplan (pure core, dayplan.js).
// Shown in the list sheet (like Off-piste and Ski days): curList 'dayplan'.
// Kept on the phone (per area): the last answers (urc_dp_ans:<slug>) and the last plan until its day has passed
// (urc_dp_last:<slug>), so the plan works with no signal and survives a reload.
{
const DPK_ANS=RKEY('urc_dp_ans'),DPK_LAST=RKEY('urc_dp_last');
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
#listp .dpday{background:#e7f4ec;border-radius:14px;padding:10px 12px;margin:8px 0}#listp .dpday b{display:block}#listp .dpday p{margin:4px 0 0;font-size:13.5px}
#listp .dpleg{font-size:12px;color:var(--sub);margin:4px 0}
.lb.dpm{background:#14202b;color:#fff;font-size:12.5px}.lb.dpm.lunch{background:#7d5a3c}.lb.dpm.fin{background:#1d6b3a}
#planp #dpEntry{margin:8px 0}#planp #dpEntry .av{background:#1d6b3a}`;document.head.appendChild(css);

// ---------- the answers (what the screens fill), kept between plans ----------
const DP={step:0,q:null,plan:null,focus:null,day:null,group:null,busy:false,msg:'',saved:null};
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
function askHTML(){DP.offOK=offState().ok;const q=DP.q,S=screens(),k=S[Math.min(DP.step,S.length-1)],n=S.length,i=S.indexOf(k)+1,lv=effLevel(q);let h='';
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
 const last=i===n;
 return `<div class="dph"><h3>Plan my day</h3></div><div class="dpprog" aria-label="Question ${i} of ${n}"><span>${i} of ${n}</span><i><b style="width:${Math.round(i/n*100)}%"></b></i></div>
  <div id="dpScr" data-k="${k}">${h}</div>
  <div class="dpnav"><button class="bk" id="dpBack"${i===1?' disabled':''}>Back</button><button class="pri" id="dpNext">${last?'Make my plan':'Next'}</button></div>
  ${last?'':'<button class="dpskip" id="dpNow">Plan now with these answers</button>'}${DP.plan?'<button class="dpskip" id="dpToPlan">Back to my plan</button>':''}${DP.msg?`<p class="dpnote">${esc(DP.msg)}</p>`:''}`}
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
 $('dpBack').onclick=()=>{DP.step=Math.max(0,DP.step-1);render()};
 $('dpNext').onclick=()=>{if(k==='start'&&q.start.kind==='lift'&&q.start.lift==null)q.start.lift=nearLift(startLifts(effLevel(q),q.day))
  if(DP.step>=screens().length-1)makePlan();else{DP.step++;render()}};
 if($('dpNow'))$('dpNow').onclick=makePlan;if($('dpToPlan'))$('dpToPlan').onclick=()=>{DP.view='plan';render()}}

// ---------- planning ----------
const fixLift=q=>{if(q.start.kind!=='lift')return;const L=startLifts(effLevel(q),q.day);if(q.start.lift==null||(L.length&&!L.some(x=>x.li===q.start.lift)))q.start.lift=nearLift(L)};
function makePlan(){const q=DP.q;fixLift(q)
 saveQ();DP.busy=true;listp.innerHTML='<div class="dph"><h3>Plan my day</h3></div><p class="dpnote">Planning…</p>';
 setTimeout(()=>{let p=null;try{p=__dayplan.plan(toAnswers(q),{day:q.day})}catch(e){DP.busy=false;DP.msg='Couldn’t make a plan: '+e.message;render();return}
  DP.busy=false;DP.msg='';DP.view='plan';setPlan(p,{q:Object.assign({},q)});DP.saved=null;DP.saveMsg='';render();if(isPhone())setSnap('half');fitPlan()},30)}
function setPlan(p,extra){p.region=REG.slug;const q=DP.q||{};p.offWanted=!!(p.answers&&p.answers.offPiste)||(q.offPiste===true&&apLv(effLevel(q))==='advanced_plus');
 const g=__dayplan.offGate(p.date,p.level);p.offFrom=p.offPiste&&p.offPiste.length&&g.ok?{at:g.st.issuedAt,danger:g.st.danger,day:g.st.bulletinDay}:null;if(!p.offFrom)p.offPiste=[];
 DP.plan=p;DP.focus=null;offCheck();keepPlan(extra);drawPlan()}
// Fail closed, every time the plan is shown and whenever the conditions, the level, the rules or the clock move on: a plan
// keeps its off-piste ideas only while __dayplan.offGate allows them NOW for its day and level, from the same bulletin
// (issue time and danger) they were made from. Otherwise they are dropped from the view and from the kept copy, and the
// reason is shown. An Advanced Plus plan (it may hold ski routes) needs the rules accepted on this phone, or it goes.
function offCheck(){const p=DP.plan;if(!p)return false;let changed=false;
 if(p.region&&p.region!==REG.slug){DP.plan=null;clearDraw();return true}
 if(p.level==='advanced_plus'&&!apOK()){if(DP.day)stopDay(false);DP.plan=null;clearDraw();dpSet(DPK_LAST,null);DP.view='ask';DP.msg='Your Advanced Plus plan was removed: the Advanced Plus rules aren’t accepted on this phone.';return true}
 const g=__dayplan.offGate(p.date,p.level);
 if(p.offPiste&&p.offPiste.length){const f=p.offFrom;
  const why=!g.ok?g.why:!f||f.at!==g.st.issuedAt||f.danger!==g.st.danger||f.day!==g.st.bulletinDay?'The avalanche bulletin has changed since this plan was made. Make a new plan for current ideas.':null;
  if(why){p.offPiste=[];p.offFrom=null;p.offWhy=why;changed=true}}
 else if(p.level==='advanced_plus'){const why=!g.ok?g.why:p.offWanted?(p.offWhy||'The avalanche bulletin has changed since this plan was made. Make a new plan for current ideas.'):null;if(why!==(p.offWhy||null)){p.offWhy=why;changed=true}}
 if(changed)keepPlan();return changed}
function keepPlan(extra){if(!DP.plan)return;const k=dpGet(DPK_LAST)||{};dpSet(DPK_LAST,Object.assign({},k,extra||{},{plan:DP.plan,date:DP.plan.date,at:Date.now(),saved:DP.saved||k.saved||null}))}
// a kept plan counts until its day has passed
function restore(){const k=dpGet(DPK_LAST);if(!k||!k.plan||!k.date)return false;const iso=new Date(SEASON0+today()*864e5).toISOString().slice(0,10);if(k.date<iso){dpSet(DPK_LAST,null);return false}
 if(k.plan.region&&k.plan.region!==REG.slug)return false;
 DP.plan=k.plan;DP.saved=k.saved||null;if(k.q&&!DP.q)DP.q=Object.assign(freshQ(),k.q);offCheck();return !!DP.plan}

// ---------- the plan view ----------
const KC=s=>s.kind==='run'?COL[s.colour]||COL.B:s.kind==='lift'?'#14202b':s.kind==='lunch'?'#7d5a3c':s.kind==='finish'?'#1d6b3a':'#c9d3dc';
const tmp=s=>s.tempC==null?'':uTemp(s.tempC)+(s.feelsC!=null?` <span title="feels like">(${uTemp(s.feelsC)})</span>`:'');
const dur=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');
function rows(p){const out=[],byFrom=new Map();p.cards.forEach((c,ci)=>byFrom.set(c.from,ci));
 for(let i=0;i<p.steps.length;){const ci=byFrom.get(i);if(ci!=null&&p.cards[ci].to>i){const c=p.cards[ci];out.push({card:ci,c,steps:p.steps.slice(c.from,c.to),i0:c.from});i=c.to;continue}out.push({step:i,s:p.steps[i]});i++}
 return out}
function cardHTML(r,p){const S=r.steps.filter(s=>s.kind!=='link'||s.mins>=2),runsS=S.filter(s=>s.kind==='run'),order={G:0,S:1,B:2,P:3,R:4,K:5,U:6};
 const col=runsS.map(s=>s.colour).sort((a,b)=>order[a]-order[b]).pop()||'B',lift=S.find(s=>s.kind==='lift'),t=lift&&lift.tempC!=null?lift:S.find(s=>s.tempC!=null);
 const route=runsS.some(s=>s.colour==='U');
 return `<li class="dpc${DP.focus===r.card?' on':''}" data-card="${r.card}" data-colour="${runsS.map(s=>s.colour).join('')}" style="--kc:${COL[col]||'#c9d3dc'}"><span class="t">${dpHM(r.c.t0)}</span><div><b>${esc(r.c.text)}</b>
  ${route?'<p>Ski route · marked, not groomed</p>':''}<ol>${S.map(s=>`<li style="--kc2:${KC(s)}"><i></i>${dpHM(s.t0)} ${esc(s.text)}${s.kind==='lift'&&s.note?' · '+esc(s.note):''}${s.tempC!=null?' · '+uTemp(s.tempC):''}</li>`).join('')}</ol></div><span class="tc">${t?tmp(t):''}</span></li>`}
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
function planHTML(){const p=DP.plan,T=p.totals,q=DP.q||{};const lv=DPN[p.level]||p.level,dt=(TYPE_TXT[p.dayType]||[p.dayType])[0];
 DP.finishName=p.answers&&p.answers.finishPlace?(q.finish?placeName(q.finish):'your finish point'):placeName(q.start||{kind:'lift'},true);
 const R=rows(p);
 return `<div class="dph"><h3>Your day</h3></div><p class="dpsub">${esc(dt)} · ${esc(lv)}${p.answers&&p.answers.gear==='board'?' · snowboard':''} · ${dpDate(p.day)}${p.replanned?` · re-planned at ${dpHM(p.replanned.at)}`:''}</p>
  ${dayHTML()}
  ${p.steps.length>1?`<div class="dpsum"><div><b>${uLen(T.km*1000)}</b><small>skiing</small></div><div><b>${uAlt(T.vert)}</b><small>down</small></div><div><b>${T.lifts}</b><small>lift ride${T.lifts===1?'':'s'}</small></div></div>
  <p class="dptime">Skiing ${dur(T.skiMin)} · lifts ${dur(T.liftMin)} · breaks ${dur(T.breakMin+T.lunchMin+T.waitMin)}${T.walkMin?` · walking ${dur(T.walkMin)}`:''}${T.busMin?` · ski bus ${dur(T.busMin)}`:''}</p>
  ${p.spareMin!=null?`<p class="dptime" id="dpSpare"><span>Every lift boarded at least ${p.spareMin} min before its last ride.</span></p>`:''}`:''}
  ${devTag('dpDev')}${p.warnings.map(w=>`<p class="dpwarn">${esc(w)}</p>`).join('')}
  ${p.groupNote?`<p class="dpgrp" id="dpGroup">${esc(p.groupNote)}</p>${p.meetPoints.length?`<p class="dplab">Meeting points</p><ul class="dpmeet">${p.meetPoints.map(m=>`<li>${dpHM(m.t)} · ${esc(m.name)}</li>`).join('')}</ul>`:''}`:''}
  <div class="dpbar">${DP.day?'':`<button class="pri" id="dpStart">Start day</button>`}${toItems(p).length?`<button id="dpSave"${DP.saved?' disabled':''}>${DP.saved?'Saved to group':'Save to group plan'}</button>`:''}<button id="dpEdit">Change answers</button><button id="dpNew">New plan</button></div>
  ${DP.saveMsg?`<p class="dpnote" id="dpSaveMsg">${esc(DP.saveMsg)}</p>`:'<p class="dpnote" id="dpSaveMsg" hidden></p>'}
  ${wxLine(p)}
  <ol class="dplist" id="dpList">${R.map(r=>r.c?cardHTML(r,p):stepHTML(r,p)).join('')}</ol>
  <p class="dpleg">On the map: runs in their colour with a yellow edge, lifts dark, walks grey. Tap a card to see that part.</p>
  ${offHTML(p)}
`}
function bindPlan(){listp.querySelectorAll('[data-card]').forEach(b=>b.onclick=e=>{if(e.target.closest('a'))return;const c=+b.dataset.card;DP.focus=DP.focus===c?null:c;drawPlan();render();if(DP.focus!=null)fitPlan(DP.focus)});
 const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('dpStart',startDay);on('dpStop',()=>stopDay(true));on('dpVoice',()=>{const N=__nav.nav;__nav.navSetVoice(!N.voice);render()});
 on('dpSave',saveToGroup);on('dpEdit',()=>{if(!DP.q)DP.q=freshQ();DP.step=0;DP.view='ask';render();if(isPhone())setSnap('full');shBody.scrollTop=0});
 on('dpNew',()=>{if(DP.day)stopDay(false);DP.q=freshQ();DP.step=0;DP.plan=null;DP.saved=null;DP.saveMsg='';dpSet(DPK_LAST,null);clearDraw();DP.view='ask';render();if(isPhone())setSnap('full');shBody.scrollTop=0});
 on('dpRe',()=>doReplan());on('dpKeep',()=>{const D=DP.day;if(D){D.dismissed[D.alertKey]=Date.now();D.alert=null}render()})}

// ---------- the sheet ----------
const isOpen=()=>curList==='dayplan'&&!listp.classList.contains('hide');
function render(){if(DP.busy)return;offCheck();if(DP.view==='plan'&&!DP.plan)DP.view='ask';if(DP.view==='plan'&&DP.plan){listp.innerHTML=planHTML();bindPlan()}else{if(!DP.q)DP.q=freshQ();listp.innerHTML=askHTML();bindAsk()}}
function openDayPlan(){closeSugg();card.classList.add('hide');curList='dayplan';
 if(!DP.plan)restore();DP.view=DP.plan?'plan':'ask';if(!DP.plan){DP.q=freshQ();DP.step=0}
 DP.group=groupLevels();if(typeof authed==='function'&&authed()&&!DP.group&&typeof planLoad==='function')planLoad().then(()=>{DP.group=groupLevels();if(isOpen()&&DP.view==='ask')render()}).catch(()=>{});
 render();listp.classList.remove('hide');setChip('dayplan');if(DP.plan)drawPlan();if(isPhone())requestAnimationFrame(()=>setSnap(DP.plan?'half':'full'))}
window.openDayPlan=openDayPlan;
addEventListener('units',()=>{if(isOpen())render()});
// closing the plan clears the map (unless the day is running); a place card opened from the plan keeps it (Back returns)
new MutationObserver(()=>{setTimeout(()=>{if(DP.day||!DP.draw)return;const viaCard=!card.classList.contains('hide')&&sheet.classList.contains('can-back');if(!isOpen()&&!viaCard)clearDraw()},0)}).observe(listp,{attributes:true,attributeFilter:['class'],childList:true});

// entry points: the profile hub (the person button, plan.js renderMe) and a card on the Plan panel
{const pp=$('planp');const add=()=>{if(pp.classList.contains('hide')||$('dpEntry')||typeof plan==='undefined'||plan.edit||!['plan','groups'].includes(plan.view))return;const h=pp.querySelector('.ph');if(!h)return;
  const b=el('button',{class:'card',id:'dpEntry'},`<span class="av">${ic('dayp')}</span><span><b>Plan my day</b><small>A timed ski day for your level, with lunch</small></span><span class="go">›</span>`);
  h.insertAdjacentElement('afterend',b);b.onclick=()=>{closePlan();openDayPlan()}};
 new MutationObserver(add).observe(pp,{childList:true,attributes:true,attributeFilter:['class']})}

// ---------- the map: the plan drawn step by step, lunch / start / finish marked; a card focuses its part ----------
function stepPts(s){if(s.kind==='lift'){const P=liftObjs[s.ref].path;return(s.dn?[...P].reverse():P).map(q=>new THREE.Vector3(q.x,q.y-2.4,q.z))}
 return s.vs.filter(v=>V[v]).map(v=>new THREE.Vector3(V[v].x,hAt(V[v].x,V[v].z)+6,V[v].z))}
function clearDraw(){const d=DP.draw;if(!d)return;scene.remove(d.g);d.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});d.labels.forEach(dropLabel);DP.draw=null;routeFocus(null);mapInvalidate()}
function drawPlan(){clearDraw();const p=DP.plan;if(!p)return;const g=new THREE.Group(),fR=new Set(),fL=new Set(),labels=[];
 const inFocus=i=>{if(DP.focus==null)return true;const c=p.cards[DP.focus];return c&&i>=c.from&&i<c.to};
 const rib=(pts,col,sc,ord,a)=>{if(pts.length<2)return;const m=ribbon(pts,col,sc,ord,a);scene.remove(m);m.material.depthTest=false;g.add(m)};
 p.steps.forEach((s,i)=>{const f=inFocus(i),a=f?1:.3;if(s.kind==='run')(s.runs||[]).forEach(r=>{if(f)fR.add(r)});if(s.kind==='lift'&&f)fL.add(s.ref);
  if(s.kind!=='run'&&s.kind!=='lift'&&s.kind!=='link')return;const P=stepPts(s);
  if(s.kind==='run'){rib(P,'#ffd23f',1.9,8,a);rib(P,COL[s.colour]||COL.B,1.05,9,a)}else if(s.kind==='lift'){rib(P,'#ffd23f',1.5,8,a);rib(P,'#14202b',.7,9,a)}else rib(P,'#5b6773',.6,8,a*.9)});
 const mark=(cls,html,v,onclick)=>{if(v==null||!V[v])return;labels.push(mkL('dpm '+cls,html,new THREE.Vector3(V[v].x,hAt(V[v].x,V[v].z)+30,V[v].z),150,'pin',onclick))};
 const s0=p.steps[0],sF=p.steps[p.steps.length-1];if(s0)mark('',`Start ${dpHM(s0.t0)}`,s0.vs[0]);
 p.steps.forEach(s=>{if(s.kind==='lunch')mark('lunch',`Lunch ${dpHM(s.t0)}<small>${esc(s.ref==null?'packed lunch':s.name)}</small>`,s.vs[0],s.ref!=null?()=>showCard('hut',s.ref):null)});
 if(sF&&sF.kind==='finish')mark('fin',`Finish ${dpHM(sF.t0)}`,sF.vs[0]);
 scene.add(g);DP.draw={g,labels};routeFocus(fR,fL);mapInvalidate()}
function fitPlan(ci){const p=DP.plan;if(!p||mode!=='over')return;const c=ci!=null?p.cards[ci]:null,S=c?p.steps.slice(c.from,c.to):p.steps;const pts=[];S.forEach(s=>stepPts(s).forEach(q=>pts.push(q)));if(!pts.length)return;
 let mx=0,mz=0;pts.forEach(q=>{mx+=q.x;mz+=q.z});mx/=pts.length;mz/=pts.length;let r=0;pts.forEach(q=>r=Math.max(r,Math.hypot(q.x-mx,q.z-mz)));fly(mx,mz,Math.max(1600,Math.min(20000,r*2.6)))}
window.__dpui={state:DP,open:openDayPlan,render,draw:()=>DP.draw,legs:()=>DP.day&&DP.day.legs,tick:()=>tick(),answers:()=>DP.q&&toAnswers(DP.q),toItems:()=>DP.plan&&toItems(DP.plan)};
// re-check whenever something moves: another tab (level, rules, kept bulletin), this tab's level, a conditions refresh, the clock
function reCheck(){const was=DP.plan,c=offCheck();if(!isOpen())return;
 if(c||was!==DP.plan||(DP.view==='ask'&&DP.q&&offState().ok!==DP.offOK))render()}
addEventListener('storage',reCheck);addEventListener('skill',reCheck);addEventListener('conditions',reCheck);setInterval(reCheck,60e3);document.addEventListener('visibilitychange',reCheck);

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
 const runOk=levelOk(p);
 __nav.navSetRoute(legs,{day:p.day,mode:'fast',dest:'the finish',auto:false,routeOpt:{runOk},onReroute:()=>{drawPlan()}});__nav.navStart();
 if(!gps.on)startGps(true);
 DP.day={legs,dismissed:{},alert:null,alertKey:'',behind:null,timer:setInterval(tick,30e3)};
 if(p.day!==italyNow().day)showToast(`This plan is for ${dpDate(p.day)}: directions are on, re-plan checks run on the day itself.`,5000);else showToast('Your day is on: directions follow the plan.');
 render();tick()}
function stopDay(say){const D=DP.day;if(!D)return;clearInterval(D.timer);DP.day=null;if(window.__nav)__nav.navStop();if(say)showToast('Day stopped. The plan stays here.');if(isOpen())render()}
// which step the rider is on: from the directions' progress (the vertex last passed on the current leg)
function curStep(){const N=__nav.nav,D=DP.day,p=DP.plan;if(!N.on||!N.engaged||!N.P.length)return null;let ix=N.cum.findIndex(c=>c>=N.prog);if(ix<0)ix=N.P.length-1;
 let k=ix;while(k>0&&N.P[k].v==null)k--;const pt=N.P[k],L=D.legs[pt.leg];if(!L||pt.v==null)return null;const t=nowT();let pick=null;
 for(let i=L.s0;i<=Math.min(p.steps.length-1,L.s1);i++){const s=p.steps[i];if(s.vs.includes(pt.v)){if(pick==null||s.t0<=t)pick=i}}
 return pick==null?null:{i:pick,v:pt.v}}
const STILL=s=>s.kind==='lunch'||s.kind==='break'||s.kind==='finish';
function tick(){const D=DP.day,p=DP.plan;if(!D||!p)return;if(p.day!==italyNow().day){if(isOpen())render();return}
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
function doReplan(){const D=DP.day,p=DP.plan;if(!p)return;const c=D&&curStep();let v=c?c.v:null;if(v==null&&gps.fix)v=nearestV(gps.fix.x,gps.fix.z)[0];if(v==null)v=p.steps[0].vs[0];
 let np=null;try{np=__dayplan.replan(p,{v,t:nowT(),reason:D&&D.alert||''},{day:p.day})}catch(e){showToast('Couldn’t re-plan: '+e.message);return}
 const wasOn=!!D;if(wasOn)stopDay(false);setPlan(np,{});DP.saved=null;if(wasOn)startDay();render()}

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
async function saveToGroup(){const p=DP.plan;if(!p)return;const msg=t=>{DP.saveMsg=t;if(isOpen())render()};keepPlan();
 if(typeof authed!=='function'||!authed()){msg('Not signed in: this plan is kept on this phone only. Sign in and join a group to share it.');return}
 const b=$('dpSave');if(b){b.disabled=true;b.textContent='Saving…'}
 try{if(!ready())await planLoad();if(!ready()||!plan.data){msg('No group yet: this plan is kept on this phone only. Create or join a group to share it.');return}
  if(plan.data.trip.region&&plan.data.trip.region.slug&&plan.data.trip.region.slug!==REG.slug){msg(`Your group ${plan.data.trip.name} is for another ski area: this plan is kept on this phone only.`);return}
  const its=toItems(p);if(!its.length){msg('Nothing to save: this plan has no skiing and no lunch.');return}for(const it of its){const k=it.place_key;delete it.place_key;if(k){const pl=(plan.data.places||[]).find(x=>x.map_key===k);if(pl)it.place_id=pl.id}
   await api('save_item',{trip_id:plan.data.trip.id,item:it})}
  DP.saved={at:Date.now(),trip:plan.data.trip.name,n:its.length};keepPlan();await planLoad();
  const nb=its.filter(i=>i.kind==='ski_route').length,what=[nb?`${nb} ski block${nb===1?'':'s'}`:'',its.some(i=>i.kind==='lunch')?'lunch':''].filter(Boolean).join(' and ');
  msg(`Saved to ${plan.data.trip.name}: ${what}, on ${dpDate(p.day)}.`)}
 catch(e){msg((e.offline?'You’re offline: ':'Couldn’t save: ')+e.message+' The plan is kept on this phone.')}}
}
