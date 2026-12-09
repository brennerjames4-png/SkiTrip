// ---------- Day Planner core: a timed plan for one ski day (pure functions, no DOM) ----------
// Plan §2C, §5.3, §6. Inlined into the page by pipeline/assemble.py (placeholder /*__DAYPLAN__*/, with dayplan_page.js,
// which builds `ctx` from the map's routing graph and exposes window.__dayplan), and loaded by node for tests/dayplan.
//
// planDay(answers, ctx) -> plan;  replan(plan, state, ctx) -> plan (from where the rider is now);  check(plan, state, ctx)
// says whether a re-plan is due (a lift on the plan closed, or the rider is 20+ min behind).
//
// Everything comes in through ctx (nothing global):
//   V, adj          the page's routing graph (template.html "routing graph"): V[i] = {x, y, z, info:{run,k}|{lift,end}},
//                   adj[i] = [{to, kind:'run'|'link'|'walk'|'lift'|'bus', t (s), d (m), ref, k, dn}]
//   liftV[li]       [bottom vertex, top vertex] of lift li;  lifts[li] = data.json lift {n, t, m, zb, zt, a}
//   runs[ri]        data.json run {n, no, k, a, L};  facts = run_facts.json facts (same order) or null
//   huts[]          data.json huts + {v (vertex), walk (m off the network)}
//   liftState(li, day) -> {open, os, cs, last, liveClosed}   open today and first/last ride (s), exactly as route() decides
//   runOpen(ri, day) -> bool                      exactly as route() decides
//   route(src, dst, t0, day, mode, ignoreClose, opt) -> {path:[{v, e, from}], arr} | null   (template.html route())
//   day (season day), date 'YYYY-MM-DD', dayStartMs (local midnight, ms), now (ms)
//   wx(x, z, alt, ms) -> {t, f, w, g, d, cc, z, c} | null   (WxPoint.at on the area's weather profile)
//   conditions      Conditions.state() result (allowOffPiste is already false unless Advanced Plus + rules accepted + a
//                   current, rated bulletin at danger 1–3);  SnowRules (optional), snowExtra {hs24, hs48, hs72, ...}
//   gear, guide     the §7 lines (Avalanche.GEAR / GUIDE);  slug, treeline
//
// Times in a plan are seconds since local midnight of the plan day (t0, t1); `hm(t)` formats them.
const DayPlan=(()=>{
 const LEVELS=['beginner','intermediate','advanced','advanced_plus'];
 const LEVEL_NAME={beginner:'Beginner',intermediate:'Intermediate',advanced:'Advanced',advanced_plus:'Advanced Plus'};
 // Level bands (owner decision 3 Dec 2026): the steepest 50 m (run facts pitch50) and the colour; colour only makes a run
 // harder. The same rule as source/pipeline/run_facts.py fit_of (tests/dayplan checks every run of every area agrees).
 const BANDS={beginner_pitch50:22,intermediate_pitch50:35,glo30_margin:5};
 const FLOOR={G:0,B:0,S:0,R:1,P:1,K:2,U:3};
 const COLOUR={G:'green',B:'blue',S:'ski path',R:'red',K:'black',U:'ski route',P:'snowpark'};
 const num=x=>typeof x==='number'&&isFinite(x);
 const lvIdx=l=>{const i=LEVELS.indexOf(l==='expert'?'advanced_plus':l);return i<0?0:i};
 // the level a run needs. fact: run facts entry (pitch50, src); kind: data.json colour letter.
 // No fact (no run facts for the area): the safe side of the colour (greens/blues intermediate, reds advanced).
 function levelFit(fact,kind){
  if(kind==='U')return'advanced_plus';
  const fl=FLOOR[kind]??0;
  if(!fact||!num(fact.pitch50))return LEVELS[Math.max(fl,kind==='K'||kind==='R'||kind==='P'?2:1)];
  const m=fact.src==='glo30'?BANDS.glo30_margin:0,p=fact.pitch50;
  const t=p<=BANDS.beginner_pitch50-m?0:p<=BANDS.intermediate_pitch50?1:2;
  return LEVELS[Math.max(t,fl)]}

 // ---- day types (PLAN §6; tuned on the five live areas, see docs/next-update/C/STATUS.md) ----
 // active: minutes of skiing + lifts + connections aimed for [lo, hi]; lunch minutes by kind; breaks (count, minutes);
 // eff: weight of "skiing per minute"; gentle: preference for gentler runs; rep: penalty per repeat of the same loop;
 // explore: bonus for new lifts / sub-areas; long: bonus for long descents; pace: ski-time factor on top of the level's.
 const TYPES={
  chill:{active:[150,210],lunch:{hut:90,quick:40,packed:30},breaks:2,breakMin:25,eff:.6,gentle:1,rep:.05,explore:0,long:0,pace:1.15},
  classic:{active:[240,300],lunch:{hut:60,quick:30,packed:20},breaks:1,breakMin:15,eff:1,gentle:.3,rep:.25,explore:.1,long:.1,pace:1},
  big:{active:[330,390],lunch:{hut:35,quick:25,packed:15},breaks:0,breakMin:10,eff:1.5,gentle:0,rep:.2,explore:.15,long:.3,pace:1},
  progress:{active:[210,270],lunch:{hut:60,quick:30,packed:20},breaks:1,breakMin:15,eff:.8,gentle:0,rep:.03,explore:0,long:0,pace:1.05,stretch:.25},
  explore:{active:[240,330],lunch:{hut:60,quick:30,packed:20},breaks:1,breakMin:15,eff:1,gentle:.2,rep:.4,explore:.5,long:.15,pace:1}};
 // ski-time factor by level (the routing graph's speeds are a confident skier's: 7 m/s on a blue)
 const PACE=[1.6,1.25,1,1];
 const SPARE=1800;          // every lift is boarded at least 30 min before its last ride
 const LUNCH_EARLY=1800,LUNCH_LATE=1500;   // lunch lands within -30 / +25 min of the chosen time when it can
 const REACH=600;           // lift bottoms within 10 min on runs and walks (no lift, no bus) count as "here"
 const DESC_WALK=300;       // a way down (lift top to a lift bottom) walks at most 5 min
 const WALK_DAY=3600,WALK_PEN=.03;   // walking on loops: at most 60 min a day, and on zone moves and transfers another 60 (M6: one budget for both cut whole days); each minute on a loop costs .03 of score
 const WALK_LOOP=600,WALK_FREE=1800;   // a loop walks at most 10 min, or as long as its lift ride and skiing take (walking never dominates a loop: S4); a day walks at most 30 min or its active time
 // variety (Lead review 3 Dec: an instructor moves a beginner on rather than lapping one lift all day)
 const loopCap=D=>D.t<90?3:D.t<240?4:6;   // laps of one loop (lift + the same way down) a day; fewer for very short loops
 const LIFT_EXTRA=2;        // laps of one lift a day: its longest loop's cap + 2 (a lift with two ways down)
 // practice laps (owner question 8, first version, GUESS: 4 more laps per session, 2 sessions, 20-min rest): a beginner whose
 // loops are all at their cap and who has no richer zone to move to (Campiglio Bamby, Grual) gets another session of laps
 // after a rest rather than a day that ends at 09:30. At most 4 + 2 x 4 = 12 laps of one loop (3 + 8 = 11 for very short ones)
 const NURSE_LAPS=4,NURSE_SESSIONS=2,NURSE_REST=1200,NURSE_MAX=12;   // and never more than 12 laps of one loop (14 rides of one lift)
 const SMALL_ZONE=[1500,4000,4000,4000];
 const ZONE_CAP=30000;   // liftsFor zone: m of runs counted at most (a default start only needs to tell pockets from the main terrain)   // m of level-safe runs still to ski "here" (by level): below it, look for a richer zone elsewhere
 const ZONE_T=3600;         // a zone move takes at most 60 min (lifts up or down, level-safe runs, walks, buses)
 const LIFT_SHARE=.7,LIFT_FREE=3600;   // beginners: after the first hour of lifts, lift time stays under 70 % of skiing + lifts
 const TRANSIT_DAY=4500;    // zone moves, transfers and the way to lunch: at most 75 min a day in all (a move also counts the longer way home)
 const TRANSFER_WALK=600;   // a transfer walks at most 10 min (S4: no 15-min walks back to the same lift, again and again)
 const ZONE_GAIN=800,ZONE_RATIO=1.5,ZONE_M_PER_MIN=50;   // move only for 1.5x and +800 m; each transfer minute costs 50 m
 // Verifier M5: a start or finish in a "pocket" (a practice lift whose only way out on the piste map is its own lift, e.g.
 // Übungslift Flühen in Lech) is joined to the nearest lift bottom with a real network, on foot through the village: at most
 // 400 m in a straight line and 60 m of height, walked at 1.1 m/s over 1.3x the straight distance
 const OFFNET_M=400,OFFNET_DZ=60,POCKET_BASES=3,HUB_BASES=10;
 const RETRIES=4;           // a day that ends short with time left: try up to 4 other choices at the last zone changes
 const LUNCH_SLACK=2700;    // lunch starts within 45 min of the chosen time (else the plan says why)

 const pad=n=>String(n).padStart(2,'0');
 const hm=t=>{t=Math.round(t/60);return pad(Math.floor(t/60)%24)+':'+pad(t%60)};
 const secs=x=>typeof x==='number'?x:typeof x==='string'&&/^\d{1,2}:\d{2}$/.test(x)?(+x.split(':')[0])*3600+(+x.split(':')[1])*60:null;
 const runLabel=r=>r&&r.n?(r.no?r.no+' · ':'')+r.n:'connecting run';
 const runCard=r=>r&&r.n?(r.no?r.no+' ':'')+r.n:'a connecting run';
 const liftWord=t=>t==='g'?'gondola':t==='s'?'drag lift':t==='t'?'rack railway':'chairlift';
 const liftCard=L=>/gondola|chair|lift|bahn|cabin|t[ée]l[ée]|sesselbahn|railway/i.test(L.n)?L.n:L.n+' '+liftWord(L.t);

 // ---- a small binary heap Dijkstra over ctx.adj (or its reverse) ----
 function heap(){const h=[];return{h,push(c,i){h.push([c,i]);let k=h.length-1;while(k>0){const p=(k-1)>>1;if(h[p][0]<h[k][0]||(h[p][0]===h[k][0]&&h[p][1]<=h[k][1]))break;[h[p],h[k]]=[h[k],h[p]];k=p}},
  pop(){const top=h[0],last=h.pop();if(h.length){h[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;const lt=(a,b)=>h[a][0]<h[b][0]||(h[a][0]===h[b][0]&&h[a][1]<h[b][1]);if(l<h.length&&lt(l,m))m=l;if(r<h.length&&lt(r,m))m=r;if(m===k)break;[h[m],h[k]]=[h[k],h[m]];k=m}}return top}}}
 // generic search. edgeCost(e, from) -> seconds or null (not allowed); sources: [[vertex, cost0]]; stop(v, cost) -> true to end;
 // maxC: give up past this cost. Returns {cost: Float64Array, prev: Int32Array, pe: Array}
 function search(n,adjOf,sources,edgeCost,maxC=Infinity,stop=null){const cost=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),pe=new Array(n),H=heap();
  for(const [v,c] of sources){if(c<cost[v]){cost[v]=c;H.push(c,v)}}
  while(H.h.length){const [c,i]=H.pop();if(c>cost[i])continue;if(c>maxC)break;if(stop&&stop(i,c))break;
   for(const e of adjOf(i)){const w=edgeCost(e,i);if(w==null)continue;const nc=c+w,to=e.to;if(nc<cost[to]){cost[to]=nc;prev[to]=i;pe[to]=e;H.push(nc,to)}}}
  return{cost,prev,pe}}
 // the same search for a small radius (maxC): sparse maps instead of arrays over the whole graph (S16: the 10-min "here"
 // searches run thousands of times a plan). Same order, same results; cost[v] is undefined where the array's is Infinity
 function searchS(adjOf,sources,edgeCost,maxC){const cost=Object.create(null),prev=Object.create(null),pe=Object.create(null),H=heap();
  for(const [v,c] of sources){if(c<(cost[v]??Infinity)){cost[v]=c;H.push(c,v)}}
  while(H.h.length){const [c,i]=H.pop();if(c>cost[i])continue;if(c>maxC)break;
   for(const e of adjOf(i)){const w=edgeCost(e,i);if(w==null)continue;const nc=c+w,to=e.to;if(nc<(cost[to]??Infinity)){cost[to]=nc;prev[to]=i;pe[to]=e;H.push(nc,to)}}}
  return{cost,prev,pe}}
 const pathTo=(S,src,dst)=>{if(!isFinite(S.cost[dst]))return null;const p=[];for(let i=dst;i!==src&&i>=0;i=S.prev[i]){p.push({v:i,e:S.pe[i],from:S.prev[i]});if(p.length>1e6)return null}return p.reverse()};
 // reverse adjacency, built once per graph
 const REV=new WeakMap();
 function revAdj(adj){let r=REV.get(adj);if(r)return r;r=adj.map(()=>[]);adj.forEach((es,i)=>es.forEach(e=>r[e.to].push(Object.assign({},e,{to:i,orig:e.to}))));REV.set(adj,r);return r}

 // ---- hut opening hours (free text): never invented. {known, open, lunchOnly, why} ----
 const MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
 function hutHours(h,date,tL,dur){const s=String(h.hrs||''),low=s.toLowerCase(),out={known:false,open:true,why:''};
  if(/not on a piste/.test(low))return Object.assign(out,{open:false,why:'not on a piste'});
  // season dates "4 Dec 2026–18 Apr 2027" (skipped when they are last season's)
  const dm=/(\d{1,2}) ([a-z]{3})[a-z]* (\d{4})\s*[–-]\s*(\d{1,2}) ([a-z]{3})[a-z]* (\d{4})/.exec(low);
  if(dm&&!/last season|not yet published|\(20\d\d\/\d\d:/.test(low.slice(0,dm.index))&&MON[dm[2]]!=null&&MON[dm[5]]!=null&&date){
   const a=Date.UTC(+dm[3],MON[dm[2]],+dm[1]),b=Date.UTC(+dm[6],MON[dm[5]],+dm[4]),d=Date.parse(date+'T00:00:00Z');
   if(d<a||d>b)return Object.assign(out,{open:false,known:true,why:'closed on this date'})}
  const R=[];let eve=0;const re=/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/g;let m;
  while((m=re.exec(s))){const a=+m[1]*3600+ +m[2]*60;let b=+m[3]*3600+ +m[4]*60;if(b<=a)b+=86400;const pre=low.slice(Math.max(0,m.index-28),m.index);
   if(a>=17*3600){eve++;continue}   // evenings
   R.push({a,b,food:/lunch|kitchen|food|hot food/.test(pre),apres:/apr[eè]s|dj|party|music/.test(pre)&&!/lunch|kitchen|food/.test(pre)})}
  const from=/(?:daily|winter|open|kitchen)[^.;]*?from (\d{1,2}):(\d{2})/.exec(low);
  if(!R.length&&from&&+from[1]<17)R.push({a:+from[1]*3600+ +from[2]*60,b:17*3600,food:false});
  const food=R.filter(r=>r.food),day=R.filter(r=>!r.apres&&r.a<14*3600),use=food.length?food:day;
  // hours copied from last season (this season's not yet published) still judge "open at lunch", but say "check hours"
  if(use.length){out.known=!/not yet published|last season/.test(low);const ok=use.some(r=>r.a<=tL+600&&r.b>=tL+Math.min(dur,45)*60);if(!ok)Object.assign(out,{open:false,why:'not open at lunchtime'});return out}
  if(R.length)return Object.assign(out,{open:false,known:true,why:'après only'});
  if(eve&&!/lunch|daily|lift hours|with the lifts|kitchen|food/.test(low))return Object.assign(out,{open:false,known:true,why:'evenings'});
  if(h.ap&&!/lift hours|with the lifts|lunch|food|kitchen|restaurant/.test(low))return Object.assign(out,{open:false,why:'après bar'});
  if(/evenings? (only|from)|fondue/.test(low)&&!/lunch|daily \d/.test(low))return Object.assign(out,{open:false,why:'evenings'});
  return out}   // open with the lifts as far as we know: "check hours"
 const selfService=h=>/\bsb[- ]|self[- ]service|bbq|schirmbar|beach bar|snack|bar$/i.test(h.n+' '+(h.hrs||''));
 const noReserv=h=>/no (table )?reservations/i.test(h.hrs||'');

 // ---- the planner ----
 function norm(a,ctx){const A=Object.assign({who:'me',dayType:'classic',gear:'ski',likes:{},lunch:{type:'hut',at:'12:30'}},a||{});
  A.likes=Object.assign({},A.likes||{});A.lunch=Object.assign({type:'hut',at:'12:30'},A.lunch||{});
  if(!TYPES[A.dayType])A.dayType='classic';
  let lv=lvIdx(A.level||'intermediate');
  if(A.who==='group'&&A.groupLowest)lv=Math.min(lv,lvIdx(A.groupLowest));
  if(A.dayType==='progress'&&lv===0)A.progressNote='Progress days start at Intermediate: this plan stays on Beginner runs.';
  A.lv=lv;A.levelName=LEVELS[lv];
  A.t0=secs(A.startTime)??9*3600;A.tF=secs(A.finishTime)??16*3600;A.tL=secs(A.lunch.at)??12.5*3600;
  const br=A.breaks;A.nBreaks=br==null?TYPES[A.dayType].breaks:typeof br==='number'?Math.max(0,Math.min(4,br|0)):br==='none'?0:br==='lots'?3:br==='some'?2:TYPES[A.dayType].breaks;
  return A}
 function vertexOf(p,ctx){if(!p)return null;if(num(p.v))return p.v;if(num(p.lift)&&ctx.liftV[p.lift])return ctx.liftV[p.lift][p.top?1:0];if(num(p.hut)&&ctx.huts[p.hut])return ctx.huts[p.hut].v;return null}

 function planDay0(answers,ctx){
  const A=norm(answers,ctx),T=TYPES[A.dayType],lv=A.lv,day=ctx.day,V=ctx.V,adj=ctx.adj,n=V.length;
  const C=ctx._dp||(ctx._dp={desc:new Map(),fit:null});
  const warnings=[];if(A.progressNote)warnings.push(A.progressNote);
  const facts=ctx.facts&&ctx.facts.length===ctx.runs.length?ctx.facts:null;
  if(!facts)warnings.push('No gradient data for this area: runs are judged by colour only, on the safe side.');
  if(!C.fit||C.facts!==facts){C.facts=facts;C.fit=ctx.runs.map((r,i)=>lvIdx(levelFit(facts&&facts[i],r.k)))}
  const fit=C.fit;
  // the run pool: fit <= level; Progress adds the easiest runs one level up (intermediates only: reds/blues with a 50 m
  // pitch up to 7 points over the intermediate limit; never blacks or ski routes, never on connections, at most 1 loop in 4)
  const pace=PACE[lv]*T.pace;
  const stretchOk=ri=>T.stretch&&lv===1&&fit[ri]===2&&ctx.runs[ri].k!=='U'&&ctx.runs[ri].k!=='K'&&facts&&facts[ri]&&facts[ri].pitch50<=BANDS.intermediate_pitch50+7;
  const runOk=ri=>fit[ri]<=lv;
  // (open today: asked once per run and plan request, S16)
  const RM=ctx._rm||null;let ORC=RM&&RM.get('open|'+day);if(!ORC){ORC=new Int8Array(ctx.runs.length);if(RM)RM.set('open|'+day,ORC)}
  const openRun=ri=>{let x=ORC[ri];if(!x){x=ctx.runOpen(ri,day)?1:2;ORC[ri]=x}return x===1};
  const pitch=ri=>facts&&facts[ri]&&num(facts[ri].pitch50)?facts[ri].pitch50:BANDS.intermediate_pitch50;
  const gentleW=ri=>1+T.gentle*Math.max(0,pitch(ri)-12)/40+(lv<=1?Math.max(0,pitch(ri)-15)/60:0);
  const LS=new Map();const ls=li=>{let s=LS.get(li);if(!s){s=ctx.liftState(li,day)||{open:false};LS.set(li,s)}return s};
  // vertex rule (the same as route()'s opt.runOk): never enter a vertex of a run outside the pool
  const vOk=(to,ok)=>{const r=V[to].info.run;return r==null||(ok(r)&&openRun(r))};
  const skiCost=(ok,w)=>(e)=>{if(e.kind==='lift'||e.kind==='bus')return null;if(!vOk(e.to,ok))return null;return e.kind==='walk'?e.t:e.t*pace*(e.kind==='run'&&w?w(e.ref):1)};
  const routeOpt={runOk:ri=>runOk(ri),runW:ri=>gentleW(ri)};
  const isBase=new Map();ctx.liftV.forEach(([b],li)=>{if(!isBase.has(b))isBase.set(b,[]);isBase.get(b).push(li)});
  const liftEdge=li=>{const [b,t]=ctx.liftV[li];return adj[b].find(e=>e.kind==='lift'&&e.ref===li&&!e.dn&&e.to===t)};
  const wxAt=(x,z,alt,t)=>{if(!ctx.wx)return null;try{return ctx.wx(x,z,alt,ctx.dayStartMs+t*1000)}catch(e){return null}};
  // descents from the top of lift li to every lift bottom (cached per graph, pool, day)
  function descents(li,stretch){const key=`${lv}|${stretch?1:0}|${A.dayType}|${day}|${li}`;let D=C.desc.get(key);if(D)return D;
   const top=ctx.liftV[li][1],ok=stretch?(ri=>runOk(ri)||stretchOk(ri)):runOk;
   const S=search(n,i=>adj[i],[[top,0]],skiCost(ok,gentleW),4*3600);
   D=[];for(const [b,lis] of isBase){if(!isFinite(S.cost[b]))continue;const p=pathTo(S,top,b);if(!p)continue;
    let d=0,ski=0,tt=0,vert=0,str=false;const rs=[],rd=new Map();
    for(const s of p){const e=s.e;tt+=e.kind==='walk'?e.t:e.t*pace;if(e.kind==='run'||e.kind==='link'){d+=e.d||0;vert+=Math.max(0,V[s.from].y-V[s.v].y)}if(e.kind==='run'){ski+=e.d||0;rd.set(e.ref,(rd.get(e.ref)||0)+(e.d||0));if(!rs.includes(e.ref))rs.push(e.ref);if(!runOk(e.ref))str=true}}
    let wk=0;for(const s of p)if(s.e.kind==='walk')wk+=s.e.t;
    if(ski<150||wk>DESC_WALK)continue;
    // a loop is the lift and the named runs skied after it, as the plan's steps show them (the same runs to another bottom
    // count as the same loop)
    const nm=[...new Set(walk(p,0).steps.filter(x=>x.kind==='run'&&x.ref!=null&&ctx.runs[x.ref].n).map(x=>ctx.runs[x.ref].n))].sort();D.push({b,lis,path:p,t:tt,d,vert,runs:rs,rd,stretch:str,key:li+'>'+(nm.length?nm.join('+'):'@'+b)})}
   C.desc.set(key,D);return D}
  // approximate time to a set of targets (reverse search; lifts open today, hours ignored): for look-ahead only
  const R=revAdj(adj);
  // off-network walks that join a pocket start / finish to the network (XE forward, RX reverse; see bridge() below)
  const XE=new Map(),RX=new Map();
  const adjX=i=>{const x=XE.get(i);return x?adj[i].concat(x):adj[i]},revX=i=>{const x=RX.get(i);return x?R[i].concat(x):R[i]};
  const addX=(a,b,d)=>{const dd=Math.round(d*1.3),e={to:b,kind:'walk',t:Math.round(dd/1.1),d:dd,offNet:true};if(!XE.has(a))XE.set(a,[]);XE.get(a).push(e);if(!RX.has(b))RX.set(b,[]);RX.get(b).push(Object.assign({},e,{to:a,orig:b}))};
  // (S16: these searches don't depend on the time of day, so one plan request asks each of them once: kept in ctx._rm once the
  // off-network walks are known, XK)
  let XK=null;const memo=(k,f)=>{if(XK==null||!RM)return f();k=k+'|'+XK;let r=RM.get(k);if(!r){r=f();RM.set(k,r)}return r};
  function toward(targets){if(!targets.length)return null;return memo('T|'+targets.join(','),()=>search(n,revX,targets.map(v=>[v,0]),e=>{
   if(e.kind==='lift'){const s=ls(e.ref);return s.open?e.t:null}
   if(!vOk(e.orig,runOk))return null;return e.kind==='run'||e.kind==='link'?e.t*pace:e.t}).cost)}
  const fwdCost=e=>{if(e.kind==='lift'){const s=ls(e.ref);return s.open?e.t:null}if(!vOk(e.to,runOk))return null;return e.kind==='run'||e.kind==='link'?e.t*pace:e.t};
  const fwdAll=(src,maxC=4*3600)=>memo('F|'+maxC+'|'+src,()=>({cost:search(n,adjX,[[src,0]],fwdCost,maxC).cost}));   // (callers read .cost only)
  const nBases=cost=>{let k=0;for(const b of isBase.keys())if(isFinite(cost[b]))k++;return k};
  // a pocket: from v (or, rev, to v) the network at this level reaches fewer than 3 lift bottoms. Join its nearest lift bottom
  // to the nearest lift bottom outside it that reaches (and is reached from) 10+ others, on foot (OFFNET_M, OFFNET_DZ)
  function bridge(v,rev){const cost=rev?toward([v]):fwdAll(v,2*3600).cost;if(nBases(cost)>=POCKET_BASES)return null;const opts=[];
   for(const p of isBase.keys()){if(!isFinite(cost[p]))continue;const P=V[p];
    for(const q of isBase.keys()){if(isFinite(cost[q]))continue;const Q=V[q],d=Math.hypot(P.x-Q.x,P.z-Q.z);if(d<=OFFNET_M&&Math.abs(P.y-Q.y)<=OFFNET_DZ)opts.push([d,p,q])}}
   opts.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
   for(const [d,p,q] of opts.slice(0,8)){if(nBases(fwdAll(q,2*3600).cost)<HUB_BASES||nBases(toward([q]))<HUB_BASES)continue;addX(p,q,d);addX(q,p,d);return{p,q,d}}
   return null}
  // route() with the level rule, also through the off-network walks (route() itself doesn't know them)
  // (S16: one plan request asks route() the same question many times over: retries, calmer weights, the walking rules.
  // plan() keeps the answers for the request in ctx._rm, keyed by everything route() reads that can differ between them)
  const rk=`${lv}|${A.dayType}|${day}|`;
  // Once every lift running today has opened, route() waits for none, so its costs no longer depend on the time and a later
  // start only takes edges away (lifts past their last ride). The best way found from a to b at t0 is then still the best at
  // t0+d while every lift on it is still boarded by its last ride (d up to its slack), arriving d later; no way at t0 stays no way.
  let openAll=null;const allOpen=()=>{if(openAll==null){openAll=0;ctx.liftV.forEach((x,li)=>{const s=ls(li);if(s.open)openAll=Math.max(openAll,s.os)})}return openAll};
  const slackOf=(r,t)=>{if(!r)return Infinity;let now=t,sl=Infinity;for(const x of r.path){const e=x.e;if(e.kind==='lift')sl=Math.min(sl,ls(e.ref).cs-now);now+=e.t}return sl};
  const rte=(a,b,t)=>{if(!RM)return ctx.route(a,b,t,day,null,false,routeOpt);const k=rk+a+','+b+','+t;let r=RM.get(k);if(r!==undefined)return r;
   const kk='S'+rk+a+','+b,L=RM.get(kk);
   if(L)for(const x of L){const d=t-x.t0;if(d>=0&&d<=x.sl){r=x.r?{path:x.r.path,arr:x.r.arr+d}:null;RM.set(k,r);return r}}
   r=ctx.route(a,b,t,day,null,false,routeOpt);RM.set(k,r);
   if(t>=allOpen()){const x={t0:t,r,sl:slackOf(r,t)};if(L)L.push(x);else RM.set(kk,[x])}
   return r};
  function routeX(a,b,t){const r=rte(a,b,t);if(r||!XE.size)return r;let best=null;
   for(const [x,es] of XE)for(const e of es){const r1=a===x?{path:[],arr:t}:rte(a,x,t);if(!r1)continue;const t1=(r1.arr??t)+e.t;
    const r2=e.to===b?{path:[],arr:t1}:rte(e.to,b,t1);if(!r2)continue;if(!best||(r2.arr??0)<best.arr)best={path:r1.path.concat([{v:e.to,e,from:x}],r2.path),arr:r2.arr??0}}
   return best}

  // ---- weather, sun and snow per run / lift (cached per half hour) ----
  const md=(ctx.date||'2027-01-15').slice(5);const doy=(()=>{const [m,d]=md.split('-').map(Number);let x=[0,31,59,90,120,151,181,212,243,273,304,334][m-1]+d;if(m>=9)x-=365;return x})();
  const sunKey=doy<=44?'01-15':'03-15';
  const sunShare=(ri,t)=>{const f=facts&&facts[ri],a=f&&f.sun&&f.sun[sunKey];if(!a)return null;const x=Math.max(0,Math.min(9,t/3600-8)),i=Math.floor(x),j=Math.min(9,i+1);return(a[i]+(a[j]-a[i])*(x-i))/100};
  const season=ctx.SnowRules?ctx.SnowRules.season(ctx.date||'2027-01-15'):'MID';
  const SN=new Map();
  function snow(ri,t){if(!ctx.SnowRules||!facts||!facts[ri])return null;const slot=Math.round(t/1800),k=ri+'|'+slot;if(SN.has(k))return SN.get(k);
   const f=facts[ri],r=ctx.runs[ri],v=V[ctx.runV?ctx.runV[ri][0]:0];const z=(f.zTop+f.zBot)/2,w=v?wxAt(v.x,v.z,z,slot*1800):null;let out=null;
   if(w){const sh=sunShare(ri,slot*1800);const x=Object.assign({aspect:f.asp[1],z,hour:slot/2,date:ctx.date,T:w.t,FL:w.z,W:w.w,G:w.g,Wdir:w.d,C:w.cc,
     inSun:sh!=null&&sh>=.5&&(w.cc==null||w.cc<60),treeline:ctx.treeline||2000,snowing:w.c!=null&&((w.c>=71&&w.c<=77)||w.c===85||w.c===86)},ctx.snowExtra||{});
    try{out=ctx.SnowRules.evaluate(x,{context:'piste'})}catch(e){out=null}if(out)out.T=w.t}
   SN.set(k,out);return out}
  const WX=new Map();
  function liftTopWx(li,t){const slot=Math.round(t/1800),k=li+'|'+slot;if(WX.has(k))return WX.get(k);const tv=V[ctx.liftV[li][1]];const w=wxAt(tv.x,tv.z,ctx.lifts[li].zt||tv.y,slot*1800);WX.set(k,w);return w}

  // ---- area altitude range (views, quiet) ----
  let zmin=Infinity,zmax=-Infinity;ctx.lifts.forEach(L=>{if(num(L.zb))zmin=Math.min(zmin,L.zb);if(num(L.zt))zmax=Math.max(zmax,L.zt)});if(!isFinite(zmin)){zmin=0;zmax=3000}

  // ---- the path walker: exact timings, lift hours, the 30-min spare; builds steps ----
  function walk(path,t0,o={}){let t=t0;const steps=[],bad=[];let cur=null,minSpare=Infinity;const flush=()=>{if(cur){steps.push(cur);cur=null}};
   for(const s of path){const e=s.e,a=V[s.from],b=V[s.v];
    if(e.kind==='lift'){flush();const st=ls(e.ref),L=ctx.lifts[e.ref];
     if(!st.open){bad.push(`${L.n} is not running`);}
     const wait=Math.max(0,(st.os||0)-t);if(wait>=120)steps.push({t0:t,t1:t+wait,kind:'break',ref:e.ref,name:`Wait for ${L.n}`,note:`first ride ${hm(st.os)}`,wait:true,vs:[s.from]});
     const board=t+wait;if(board>st.cs)bad.push(`${L.n} closes at ${st.last||hm(st.cs)}`);else if(board>st.cs-SPARE)bad.push(`${L.n}: less than 30 min before its last ride`);
     minSpare=Math.min(minSpare,st.cs-board);
     steps.push({t0:board,t1:board+e.t,kind:'lift',ref:e.ref,name:L.n,dn:!!e.dn,lift:L.t,note:`${e.dn?'ride down · ':''}last ride ${st.last||hm(st.cs)}`,vs:[s.from,s.v],top:e.dn?L.zb:L.zt});t=board+e.t;continue}
    if(e.kind==='run'||e.kind==='link'){const dt=e.t*pace,ri=e.kind==='run'?e.ref:null;
     if(ri!=null&&!openRun(ri))bad.push(`${runLabel(ctx.runs[ri])} is closed`);
     const r=ri!=null?ctx.runs[ri]:null,named=r&&r.n;
     if(cur&&cur.kind==='run'&&(!named||cur.unnamed||cur.ref===ri||(cur.rn&&r&&r.n===cur.rn))){
      if(named&&cur.unnamed){cur.ref=ri;cur.rn=r.n;cur.unnamed=false}
     }else{flush();cur={t0:t,t1:t,kind:'run',ref:ri,rn:named?r.n:null,unnamed:!named,d:0,vert:0,ks:[],runs:[],vs:[s.from]}}
     cur.t1=t+dt;cur.d+=e.d||0;cur.vert+=Math.max(0,a.y-b.y);cur.vs.push(s.v);if(r){if(!cur.ks.includes(r.k))cur.ks.push(r.k);if(!cur.runs.includes(ri))cur.runs.push(ri)}t+=dt;continue}
    // walk / bus; an off-network walk (pocket) is a step of its own
    if(e.offNet){flush();steps.push({t0:t,t1:t+e.t,kind:'link',offNet:true,d:e.d||0,vs:[s.from,s.v]});t+=e.t;continue}
    if(e.kind==='walk'&&cur&&cur.kind==='run'&&(e.d||0)<60){cur.t1=t+e.t;cur.vs.push(s.v);t+=e.t;continue}
    if(cur&&cur.kind==='link'&&cur.bus===(e.kind==='bus')){cur.t1=t+e.t;cur.d+=e.d||0;cur.vs.push(s.v);t+=e.t;continue}
    flush();cur={t0:t,t1:t+e.t,kind:'link',bus:e.kind==='bus',d:e.d||0,vs:[s.from,s.v]};t+=e.t}
   flush();
   // a few seconds on a named run (where runs touch) joins the run step before it (or after it)
   for(let i=0;i<steps.length;i++){const x=steps[i];if(x.kind!=='run'||x.t1-x.t0>=40)continue;
    const j=steps[i-1]&&steps[i-1].kind==='run'?i-1:steps[i+1]&&steps[i+1].kind==='run'?i+1:-1;if(j<0)continue;const y=steps[j];
    if(j<i){y.t1=x.t1;y.vs=y.vs.concat(x.vs.slice(1))}else{y.t0=x.t0;y.vs=x.vs.concat(y.vs.slice(1))}
    y.d+=x.d;y.vert+=x.vert;x.ks.forEach(k=>{if(!y.ks.includes(k))y.ks.push(k)});x.runs.forEach(r=>{if(!y.runs.includes(r))y.runs.push(r)});if(y.unnamed&&!x.unnamed){y.ref=x.ref;y.rn=x.rn;y.unnamed=false}
    steps.splice(i,1);i--}
   // name the ski steps
   for(const st of steps)if(st.kind==='run'){const order={G:0,S:1,B:2,P:3,R:4,K:5,U:6};st.colour=st.ks.slice().sort((x,y)=>order[x]-order[y]).pop()||'B';
    const r=st.ref!=null?ctx.runs[st.ref]:null;st.name=r&&r.n?runLabel(r):'Connecting run';st.mins=Math.max(1,Math.round((st.t1-st.t0)/60))}
   else if(st.kind==='link'){st.name=st.offNet?`Walk ${Math.round(st.d/10)*10} m through the village (not on the piste map)`:st.bus?'Ski bus / transfer':'Walk or skate';st.mins=Math.max(1,Math.round((st.t1-st.t0)/60))}
   else st.mins=Math.max(0,Math.round((st.t1-st.t0)/60));
   return{steps:steps.filter(s=>!(s.kind==='link'&&s.t1-s.t0<45&&!s.bus)),t,bad,minSpare}}

  // ---- start, finish, lunch targets ----
  const src=vertexOf(A.start,ctx)??vertexOf({lift:0},ctx);
  const fin=vertexOf(A.finishPlace,ctx)??src;
  const plan={answers:A,level:A.levelName,dayType:A.dayType,day,date:ctx.date,steps:[],lunch:null,totals:null,spareMin:null,warnings,groupNote:'',meetPoints:[],offPiste:[],cards:[]};
  if(src==null){warnings.push('No start point.');return plan}
  const lunchKind=A.lunch.type==='skip'?null:A.lunch.type;
  const lunchMin=lunchKind?(num(A.lunch.mins)?A.lunch.mins:T.lunch[lunchKind==='quick'?'quick':lunchKind==='packed'?'packed':'hut']):0;
  // huts open around lunch, on the network, not après-only; the must-do hut first
  const hutInfo=ctx.huts.map((h,i)=>({h,i,hrs:hutHours(h,ctx.date,A.tL,lunchMin)}));
  // each hut's way in at this level: its own network point when the level allows it, else the nearest allowed point within
  // 150 m (a hut beside a red run is still reachable from the blue next to it)
  {const key=`hut|${lv}|${day}`;let HV=C.desc.get(key);
   if(!HV){HV=ctx.huts.map(h=>{if(h.v==null||(h.walk||0)>250)return null;if(vOk(h.v,runOk))return{v:h.v,walk:h.walk||0};let best=null,bd=150;
     for(let i=0;i<n;i++){const p=V[i],dx=p.x-h.x;if(dx>bd||dx<-bd)continue;const d=Math.hypot(dx,p.z-h.z);if(d<bd&&vOk(i,runOk)){bd=d;best=i}}
     return best==null?null:{v:best,walk:bd}});C.desc.set(key,HV)}
   hutInfo.forEach((x,i)=>{x.v=HV[i]?HV[i].v:null;x.walk=HV[i]?HV[i].walk:null})}
  const lunchHuts=lunchKind&&lunchKind!=='packed'?hutInfo.filter(x=>x.hrs.open&&x.v!=null):[];
  const mustHut=A.likes.mustDo&&num(A.likes.mustDo.hut)?A.likes.mustDo.hut:null;
  const toHut=lunchHuts.length?toward(lunchHuts.map(x=>x.v)):null;
  // every loop must end where the finish can still be reached at this level (no stranding). Pockets first (M5): a start or
  // finish whose network reaches almost nothing is joined to the network on foot. When the start still can't reach the
  // finish, the plan aims for the reachable lift bottom nearest to it, ends there and says how to get to the finish (S6)
  const bridged=[bridge(src,false),bridge(fin,true)].filter(Boolean);XK=`${lv}|${pace}|${day}|${bridged.map(x=>x.p+'>'+x.q).join(',')}`;
  let finT=fin,toFin=toward([fin]),finAway=0;
  if(!isFinite(toFin[src])){const Fc=fwdAll(src,8*3600).cost,P=V[fin];let best=null,bd=Infinity;
   for(const b of isBase.keys()){if(!isFinite(Fc[b]))continue;const d=Math.hypot(V[b].x-P.x,V[b].z-P.z);if(d<bd-.5||(Math.abs(d-bd)<=.5&&b<best)){bd=d;best=b}}
   if(best!=null){finT=best;finAway=bd;toFin=toward([best])}}
  // (A._finSoft, S15: no loop at the level here gets back to the finish, but there are runs to ski: plan them anyway and end
  // where they end, saying how to get to the finish)
  const finKnown=isFinite(toFin[src]),finSoft=!finKnown||!!A._finSoft,canFin=v=>isFinite(toFin[v]);
  const placeOf=v=>{const b=isBase.get(v);if(b)return'the bottom of '+ctx.lifts[b[0]].n;const h=ctx.huts.findIndex(x=>x.v===v);return h>=0?ctx.huts[h].n:null};
  const finName=placeOf(fin)||'your finish point';
  // how to get from v to the finish without skiing: lifts up or down, walks, the ski bus (any level: no runs at all)
  function howTo(v,t){let r=null;try{r=ctx.route(v,fin,t,day,null,false,{runOk:()=>false})}catch(e){r=null}
   if(r&&r.path.length){const L=[],seen=new Set();let bus=false;for(const x of r.path){if(x.e.kind==='lift'&&!seen.has(x.e.ref)){seen.add(x.e.ref);L.push(`${ctx.lifts[x.e.ref].n} ${x.e.dn?'down':'up'}`)}if(x.e.kind==='bus')bus=true}
    if(bus)L.push('the ski bus');if(L.length)return`take ${L.slice(0,-1).join(', ')+(L.length>1?' and ':'')+L[L.length-1]} to ${finName}`}
   const d=Math.hypot(V[v].x-V[fin].x,V[v].z-V[fin].z);
   return d<=OFFNET_M?`walk about ${Math.round(d*1.3/10)*10} m to ${finName}`:`take a lift down, the ski bus or a taxi to ${finName}, or ask the lift staff`}
  const finTWarn=()=>`There is no way from your start to ${finName} on lifts and runs at your level: the plan ends at ${placeOf(finT)||'the nearest point'}, about ${Math.round(finAway/10)*10} m from it. From there, ${howTo(finT,A.tF)}.`;
  if(A._finSoft)warnings.push(`None of the runs at your level near your start lead back to ${finName} on lifts and runs at that level: the plan skis them and ends where they end, then says how to get to ${finName}.`);
  else if(finT!==fin)warnings.push(finTWarn());
  else if(finSoft)warnings.push(`There is no way from your start to ${finName} on lifts and runs at your level: the plan stays near the lifts. At the end, ${howTo(src,A.tF)}.`);
  const cap=t=>t[0].toUpperCase()+t.slice(1);
  bridged.forEach(x=>warnings.push(`${cap(placeOf(x.p)||'your start')} has no way out on the piste map at your level: the plan walks about ${Math.round(x.d*1.3/10)*10} m through the village to or from ${placeOf(x.q)}.`));
  // must-do run / lift / peak
  const must=A.likes.mustDo||{};let mustV=null,mustDone=false;
  if(num(must.run)&&ctx.runV&&ctx.runV[must.run]){if(fit[must.run]>lv){warnings.push(`${runLabel(ctx.runs[must.run])} is above the plan's level (${LEVEL_NAME[A.levelName]}), so it's left out.`);mustDone=true}else mustV=ctx.runV[must.run][0]}
  else if(num(must.lift)&&ctx.liftV[must.lift])mustV=ctx.liftV[must.lift][1];
  const toMust=mustV!=null?toward([mustV]):null;
  // a lift bottom is "alive" when another loop at the level can start from it (no dead ends before the last hour)
  const reachCost=e=>{if(e.kind==='lift'||e.kind==='bus')return null;if(!vOk(e.to,runOk))return null;return e.kind==='run'||e.kind==='link'?e.t*pace:e.t};
  let trWalk=false;   // a transfer was turned down for its walk (rule 1)
  const ALIVE=new Map(),LC=new Map(),RS=new Map(),KC=new Map(),PRIOR_L=new Map(A.prior&&A.prior.usedLift||[]),PRIOR_K=new Map(A.prior&&A.prior.used||[]);

  // ---- state and the greedy loop ----
  // via: {prev (the state before), kind, ban (what was chosen there)}: the day as a chain, for stepping back and retries
  const S0={v:src,t:A.t0,active:0,steps:[],loops:0,stretch:0,used:new Map(A.prior&&A.prior.used||[]),usedLift:new Map(A.prior&&A.prior.usedLift||[]),subs:new Set(),lunch:null,breaks:0,mustDone,cards:[],transfers:0,left:new Set(),tried:new Set(),zoneMoves:0,walk:0,transit:0,liftT:0,skiT:0,skied:new Set(),noUp:new Map(),via:null,ban:null,why:null,lunchFail:false,gi:0};
  const GUIDE=Array.isArray(A._guide)&&A._guide.length?A._guide:null;
  const deadline=A.tF;
  const breakAt=[];if(A.nBreaks){const span=deadline-A.t0;for(let k=0;k<A.nBreaks;k++){let tb=A.t0+span*(k+1)/(A.nBreaks+1);if(lunchKind&&Math.abs(tb-A.tL)<5400)tb=tb<A.tL?A.tL-5400:A.tL+lunchMin*60+5400;breakAt.push(tb)}breakAt.sort((a,b)=>a-b)}
  const finishLeg=(v,t)=>{if(v===finT)return{steps:[],t,bad:[],minSpare:Infinity,ok:t<=deadline+60};const r=routeX(v,finT,t);if(!r)return null;const w=walk(r.path,t);w.ok=!w.bad.length&&w.t<=deadline+60;return w};
  const clone=s=>Object.assign({},s,{steps:s.steps.slice(),cards:s.cards.slice(),left:new Set(s.left),tried:new Set(s.tried),skied:new Set(s.skied),used:new Map(s.used),usedLift:new Map(s.usedLift),subs:new Set(s.subs),noUp:new Map(s.noUp),ban:null,why:null});
  const walkOf=steps=>steps.reduce((a,x)=>a+(x.kind==='link'&&!x.bus?x.t1-x.t0:0),0);
  const add=(s,steps)=>{for(const x of steps){s.steps.push(x);if(x.kind==='run'||x.kind==='lift'){s.active+=x.t1-x.t0;if(x.kind==='lift')s.liftT+=x.t1-x.t0;else{s.skiT+=x.t1-x.t0;(x.runs||[]).forEach(r=>s.skied.add(r))}}}};   // active: skiing + lifts (walks, buses and waits don't count)
  const targetHi=T.active[1]*60,targetLo=T.active[0]*60;
  let W=T;   // the scoring weights (eff, rep, explore, long): the day type's; a short day may retry with a calmer type's
  const W0=()=>({hours:0,closed:0,cap:0,walk:0,share:0,fin:0,away:0,lunch:0,time:0,dead:0,target:0});
  // grow the day greedily from st; strict: every loop is checked against the real way home (after stepping back)
  function grow(st0,strict){let guard=0,st=clone(st0);st.ban=st0.ban;   // a copy: retries start again from the same states
   for(;;){if(++guard>160)break;
    // lunch now?
    if(lunchKind&&!st.lunch){const dH=toHut?toHut[st.v]:Infinity;
     if(lunchKind==='packed'||!isFinite(dH)?st.t>=A.tL-600:st.t+dH>=A.tL-600||st.t>=A.tL){const s2=clone(st);if(doLunch(s2)){s2.via={prev:st,kind:'lunch'};st=s2;continue}
      // no hut at the level: a packed-lunch stop here (S13: the plan says "bring a packed lunch" and has the stop)
      const s3=clone(st);packedStop(s3,true);s3.lunchFail=true;s3.via={prev:st,kind:'lunch'};st=s3;continue}}
    // a break now?
    if(st.breaks<breakAt.length&&st.t>=breakAt[st.breaks]&&st.t+T.breakMin*60+(canFin(st.v)?toFin[st.v]:0)<=deadline-900){const s2=clone(st);s2.steps.push(breakStep(st.v,st.t,T.breakMin*60));s2.t+=T.breakMin*60;s2.breaks++;s2.via={prev:st,kind:'break'};st=s2;continue}
    if(st.active>=targetHi-300){st.why=null;break}
    // little left to ski here at this level (a small zone, or its loops at their lap cap): move to a richer zone if one is near
    // guided (plan() replays a calmer day type's choices first): its next zone move, else its next loop
    const tok=GUIDE&&st.gi<GUIDE.length?GUIDE[st.gi]:null;
    if(tok&&tok[0]!=='L'){const s2=tok[0]==='Z'?moveZone(st,0,true,+tok.slice(1)):transfer(st,+tok.slice(1));if(s2){s2.gi=st.gi+1;st=s2;continue}st.gi=Infinity}
    if(!tok&&st.transfers<3&&!st.tried.has(st.v)&&st.t<deadline-3*3600){const zv=zoneValue(st.v,st,st.t);if(zv<SMALL_ZONE[lv]){st.tried.add(st.v);const s2=moveZone(st,zv);if(s2){st=s2;continue}}}
    let cand=candidates(st,tok);const why=cand.why;let took=false,lok,hw;const FL=new Map();
    if(tok){const g=cand.find(c=>'L'+c.li+'@'+c.end===tok);if(g)cand=[g].concat(cand.filter(c=>c!==g));else st.gi=Infinity}
    for(const c of cand){const w=walk(c.path,st.t);if(w.bad.length){why.hours++;continue}
     if(w.t>A.tF){why.time++;continue}
     // look-ahead: the finish (validated with route() once it gets near, or always when strict) and lunch
     const est=canFin(c.end)?toFin[c.end]:finSoft?0:Infinity;if(!isFinite(est)){why.away++;continue}
     // (the estimate can be long where the real way home takes a bus: then route() decides, once per end point)
     if(w.t+est>deadline-300){let ok=false;if(canFin(c.end)&&w.t<deadline-1800){if(!FL.has(c.end)){const f=finishLeg(c.end,w.t);FL.set(c.end,!!(f&&f.ok&&f.t<=deadline-300))}ok=FL.get(c.end)}if(!ok){why.fin++;continue}}
     if(!canFin(c.end)&&w.t>deadline-1800){why.away++;continue}
     const s2=clone(st);
     if(c.stretch)w.steps.forEach(x=>{x.stretch=true});
     add(s2,w.steps);s2.t=w.t;s2.v=c.end;s2.loops++;s2.walk+=c.walkT;if(c.stretch)s2.stretch++;
     s2.used.set(c.key,(s2.used.get(c.key)||0)+1);s2.usedLift.set(c.li,(s2.usedLift.get(c.li)||0)+1);c.subs.forEach(x=>s2.subs.add(x));
     if(c.must)s2.mustDone=true;
     if(overCap(st,w.steps)){why.cap++;continue}
     // near lunch, once a loop or lift is at its cap: a hut reachable now (inside the caps and the lunch window) must still be
     // reachable after this loop (else the way to lunch would be one lap too many)
     if(lunchKind&&lunchKind!=='packed'&&!st.lunch&&w.t>=A.tL-7200&&atCap(s2.steps,s2)){if(lok===undefined)lok=doLunch(clone(st));if(lok&&!doLunch(clone(s2))){why.lunch++;continue}}
     // near the end (or when strict): the real way home from here, which must not lap a loop or lift past its cap either
     // (also for a loop that ends 20+ min from the finish after lunch: its way home mustn't add a long walk, S4; and once a
     // loop or lift is at its cap: the way home mustn't be one lap too many)
     if(canFin(c.end)&&(strict||w.t+est>deadline-5400||(st.lunch&&est>1200)||atCap(s2.steps,s2))){const f=finishLeg(c.end,w.t);if(!f||!f.ok){why.fin++;continue}if(overCap(s2,f.steps)){why.cap++;continue}
      const fw=walkOf(f.steps);if(fw>WALK_LOOP){if(hw===undefined){const h=finishLeg(st.v,st.t);hw=h?walkOf(h.steps):0}if(fw>hw+120){why.walk++;continue}}}
     const ix=w.steps.findIndex(x=>x.kind==='lift'&&x.ref===c.li&&!x.dn),pre=skiedTxt(w.steps.slice(0,ix)).filter(()=>w.steps.slice(0,ix).some(x=>x.kind==='run'&&x.t1-x.t0>=60)),post=skiedTxt(w.steps.slice(ix+1));
     const text=`${pre.length?'Ski '+pre.join(' → ')+' to the lift, t':'T'}ake ${liftCard(ctx.lifts[c.li])}, ski ${post.length?post.join(' → '):'the connecting runs'}, ${Math.max(1,Math.round(c.dt/60))} min`;
     s2.cards.push({t0:st.t,text,from:st.steps.length,to:s2.steps.length,key:c.key,li:c.li});
     s2.via={prev:st,kind:'loop',ban:c.key+'>'+c.end,tok:'L'+c.li+'@'+c.end};if(tok)s2.gi=c===cand[0]&&'L'+c.li+'@'+c.end===tok?st.gi+1:Infinity;st=s2;took=true;break}
    if(!took){
     // nothing to ski from here at this level: move to lifts that have runs at the level (a lift, bus or walk away)
     if(st.transfers<3){const s2=moveZone(st,zoneValue(st.v,st,st.t),true)||transfer(st);if(s2){if(tok)s2.gi=Infinity;st=s2;continue}}
     // a beginner in a small zone with every loop at its cap and nowhere to move: rest, then another session of practice laps
     // (only when the day would be short, and only when the new session really has a lap to ski)
     if(lv===0&&why.cap>0&&st.loops>0&&st.active<targetLo-900&&(st.nurse||0)<NURSE_SESSIONS&&st.t+NURSE_REST<deadline-3600&&(()=>{const s1=clone(st);s1.nurse=(st.nurse||0)+1;s1.t+=NURSE_REST;return candidates(s1).length>0})()){const s2=clone(st);s2.nurse=(st.nurse||0)+1;
      if(!(lunchKind&&!st.lunch&&st.t+NURSE_REST>=A.tL-600)){s2.steps.push(Object.assign(breakStep(st.v,st.t,NURSE_REST),{note:'rest between practice laps'}));s2.t+=NURSE_REST}
      s2.via={prev:st,kind:'break'};if(tok)s2.gi=Infinity;st=s2;continue}
     // stuck up to 90 min before lunch: rest, then lunch (it often opens new runs near the hut) rather than ending the day
     if(lunchKind&&!st.lunch&&st.t>=A.tL-5400&&st.t<A.tL-LUNCH_SLACK){const s2=clone(st),d=A.tL-LUNCH_SLACK-st.t;s2.steps.push(Object.assign(breakStep(st.v,st.t,d),{note:'rest before lunch'}));s2.t+=d;s2.via={prev:st,kind:'break'};st=s2;continue}
     // lunch early rather than ending the day before it: from 45 min before the chosen time (after a rest), or up to 2 h
     // before it when even a rest wouldn't get there (the plan then says why lunch is early: S2)
     if(lunchKind&&!st.lunch&&st.t>=A.tL-7200){const s2=clone(st);if(doLunch(s2)){s2.via={prev:st,kind:'lunch'};st=s2;continue}
      if(st.t>=A.tL-LUNCH_SLACK){const s3=clone(st);packedStop(s3,true);s3.lunchFail=true;s3.via={prev:st,kind:'lunch'};st=s3;continue}st.lunch={failed:true};st.lunchFail=true}
     st.why=why;break}}
   return st}
  // the way home from the end of the day; else step back (loop by loop) only as far as needed for it to work
  // (S4: and never more walking than skiing and lifts once past 30 min, the way home and walks to huts included)
  const walkOver=(st,F)=>walkOf(st.steps)+(F?walkOf(F.steps):0)>Math.max(WALK_FREE,st.active)+29;
  function finish(st){let F=finishLeg(st.v,st.t),back=0,capBack=0;const why=st.why,peak=st.active;
   for(;;){if(st.via&&(F?!F.ok:!finSoft)){st=st.via.prev;F=finishLeg(st.v,st.t);back++;continue}
    if(st.via&&walkOver(st,F)){st=st.via.prev;F=finishLeg(st.v,st.t);continue}
    // (only loops and moves are undone for a cap: never lunch or a break, so the way home may ride a lift once more instead)
    if(st.via&&(st.via.kind==='loop'||st.via.kind==='move')&&F&&capBack<3&&overCap(st,F.steps)){st=st.via.prev;F=finishLeg(st.v,st.t);capBack++;continue}break}
   return{st,F,back,why,peak}}
  const actv=r=>r.st.active+(r.st.lunch&&!r.st.lunch.failed?1:0);
  let res=finish(grow(S0,false));
  // stepped back: grow again from there, now checking each loop against the real way home (backs off only as far as needed)
  if(res.back&&res.st.t<deadline-1800){const r2=finish(grow(clone(res.st),true));r2.back+=res.back;r2.peak=Math.max(r2.peak,res.peak);if(actv(r2)>actv(res))res=r2}
  // a short day with time left: try other choices where the day changed zone (latest first), keep the longest day
  const isShort=r=>r.st.active<targetLo-900&&(r.F?r.F.t:r.st.t)<deadline-3600;
  if(isShort(res)){const pts=[];for(let s=res.st;s&&s.via&&pts.length<RETRIES;s=s.via.prev){const p=s.via.prev;
    if(s.via.kind==='move'||(s.via.kind==='loop'&&!reachSet(p.v).includes(s.v)))pts.push(s.via)}
   for(const x of pts){const b=clone(x.prev);b.via=x.prev.via;b.ban=new Set([...(x.prev.ban||[]),x.ban]);const r2=finish(grow(b,false));if(actv(r2)>actv(res)+600)res=r2}
  }
  // under its target: the same day with a calmer day type's choices (a Classic or Big day is never shorter than the Chill day
  // the same answers would give, where the terrain allows: M5)
  for(const k of ['chill','classic']){if(res.st.active>=targetLo-900||W===TYPES[k]||TYPES[k].active[1]>=T.active[1])continue;const W1=W;W=TYPES[k];const r2=finish(grow(S0,false));W=W1;if(actv(r2)>actv(res)+300)res=r2}
  let st=res.st,F=res.F;
  {const ch=[];for(let x=st;x&&x.via;x=x.via.prev)if(x.via.kind==='loop')ch.push(x.via.tok);else if(x.via.kind==='move')ch.push(x.via.ban);plan._choices=ch.reverse()}
  let endV=finT,unreached=finT!==fin;
  if(!F){unreached=true;endV=st.v;F={steps:[],t:st.t,bad:[],minSpare:Infinity}}
  else if(!F.ok){F.bad.forEach(b=>warnings.push(b));if(F.t>deadline+60)warnings.push(`Getting back takes until ${hm(F.t)}, after your finish time.`)}
  if(unreached&&(finT===fin||(A._finSoft&&endV!==finT)))warnings.push(`No way back to ${finName} on runs at your level from ${placeOf(endV)||'here'}: the plan ends there. Then ${howTo(endV,F.t)}.`);
  else if(A._finSoft&&finT!==fin)warnings.push(finTWarn());
  if(st.lunch&&st.lunch.fallback)warnings.push(`No hut open at lunchtime is reachable on runs at your level: bring a packed lunch (the plan stops for it at ${hm(st.lunch.t0)}).`);
  const short=isShort({st,F});
  const endsEarly=short&&F.t<A.tL-3600;   // a short morning: no lunch to plan (said in the shorter-day line)
  if(lunchKind&&!(st.lunch&&!st.lunch.failed)&&!endsEarly)warnings.push(lunchKind==='packed'?'Packed lunch: no stop planned (eat at a lift station or a picnic spot).':'Lunch didn\'t fit in this plan: no hut at your level is reachable near your lunch time.');
  if(st.lunch&&st.lunch.failed)st.lunch=null;
  // lunch far from the chosen time (S2): say why
  if(st.lunch&&Math.abs(st.lunch.t0-A.tL)>LUNCH_SLACK)warnings.push(st.lunch.t0<A.tL?`Lunch is at ${hm(st.lunch.t0)}, earlier than your ${hm(A.tL)}: nothing more at your level fits before it from where you are.`:`Lunch is at ${hm(st.lunch.t0)}, later than your ${hm(A.tL)}: no hut at your level is nearer in time.`);
  // neighbouring connections become one step; `at` maps each old step index to its new one, so the ride cards' from / to
  // (indexes into st.steps) still point at their own steps (C2 fix: without it every card after a merge was one step off)
  const steps=[],at=[];for(const x of st.steps.concat(F.steps)){const l=steps[steps.length-1];
   if(l&&x.kind==='link'&&l.kind==='link'&&!!l.bus===!!x.bus&&!l.offNet&&!x.offNet&&!l.hutWalk&&!x.hutWalk&&Math.abs(l.t1-x.t0)<1){l.t1=x.t1;l.d=(l.d||0)+(x.d||0);l.vs=l.vs.concat(x.vs.slice(1));l.mins=Math.max(1,Math.round((l.t1-l.t0)/60));at.push(steps.length-1);continue}at.push(steps.length);steps.push(x)}
  const end=F.t;
  if(unreached)steps.push({t0:end,t1:end,kind:'finish',ref:fin,name:'End of plan',where:placeOf(endV)||'here',unreached:true,mins:0,vs:[endV],note:`${cap(finName)}: ${howTo(endV,end)}`});
  else steps.push({t0:end,t1:end,kind:'finish',ref:fin,name:'Finish',mins:0,vs:[fin],note:end<deadline-1200?`${Math.round((deadline-end)/60)} min before your finish time`:''});
  plan.steps=steps;plan.lunch=st.lunch;
  // the laps as the plan reads (each lift ridden up and the named runs after it, the whole day, laps before a re-plan included)
  // (lift rides: the way home not counted, it may ride a lift once more when nothing else gets there)
  {const cc=capCounts(st.steps.concat(F.steps)),cl=capCounts(st.steps);plan.laps={maxLoop:Math.max(0,...cc.K.values()),maxLift:Math.max(0,...cl.L.values()),loops:st.loops,zoneMoves:st.zoneMoves,practice:practiced(cc,cl)?st.nurse:0}}
  plan.cards=(st.cards||[]).map(c=>{let from=at[c.from]??steps.length-1;if(c.from>0&&at[c.from-1]===from)from++;const to=c.to>0?(at[c.to-1]??steps.length-2)+1:from;return Object.assign({},c,{from,to:Math.max(from,to)})});
  plan.cards=plan.cards.filter(c=>c.to>c.from);   // a connection card whose walk was joined to the one before has no step of its own
  // every lift ride is on a card (S5): the ways to lunch and home, and anything else between cards, get one too
  {const cov=new Array(steps.length).fill(false);plan.cards.forEach(c=>{for(let i=c.from;i<c.to;i++)cov[i]=true});
   const mov=x=>x.kind==='run'||x.kind==='lift'||x.kind==='link'||(x.kind==='break'&&x.wait);const extra=[];
   for(let i=0;i<steps.length;){if(cov[i]||!mov(steps[i])){i++;continue}let j=i;while(j<steps.length&&!cov[j]&&mov(steps[j]))j++;
    const seg=steps.slice(i,j);if(seg.some(x=>x.kind==='lift')){const nx=steps[j];extra.push({t0:seg[0].t0,text:legText(seg,nx),from:i,to:j,leg:nx?(nx.kind==='lunch'?'lunch':nx.kind==='finish'?'home':'link'):'home'})}i=j}
   if(extra.length)plan.cards=plan.cards.concat(extra).sort((a,b)=>a.from-b.from)}
  if(must&&(num(must.run)||num(must.lift))&&!st.mustDone&&!S0.mustDone)warnings.push('The must-do didn\'t fit: try an earlier start or a longer day.');

  if(!st.loops){const where=new Set();ctx.liftV.forEach((_,li)=>{if(ls(li).open&&descents(li,false).some(D=>alive(D.b)))where.add(ctx.lifts[li].a)});
   const fromHere=candidates(S0).length>0;
   // S15: runs at the level that can be reached from the start (lifts, runs at the level, walks, the ski bus), whether or not
   // they lead back to the finish: then the message must not say they can't be reached, and planDay() plans them (A._finSoft)
   const Fc=fwdAll(src,ZONE_T).cost,lvHere=[];ctx.liftV.forEach(([b],li)=>{if(isFinite(Fc[b])&&ls(li).open&&descents(li,false).some(D=>alive(D.b)))lvHere.push(li)});
   if(lvHere.length&&!finSoft)plan._finBlocked=true;
   warnings.push(fromHere?`No runs at ${LEVEL_NAME[A.levelName]} level from here lead back to your finish point on runs at that level. Choose a finish at the bottom of the lifts you'll ski, or plan to take a lift down at the end.`:lvHere.length?`Runs at ${LEVEL_NAME[A.levelName]} level can be reached from your start (from ${andJ([...new Set(lvHere.map(li=>ctx.lifts[li].n))].slice(0,3))}), but none of them lead back to ${finName} on lifts and runs at that level. Choose a finish at the bottom of those lifts, or plan to take a lift down at the end.`:where.size?`No runs at ${LEVEL_NAME[A.levelName]} level can be reached from your start on lifts and runs at that level. Runs at this level are in: ${[...where].join(', ')}.`:`This ski area has no runs open at ${LEVEL_NAME[A.levelName]} level today.`)}
  else if(short&&A.tF-A.t0>3*3600)warnings.push(shortWhy(st,res));
  // practice laps on a day that isn't short (or too short a window for the shorter-day line): still say why one run is lapped
  if(st.loops&&!warnings.some(w=>/practice laps/.test(w))&&practiceTxt(st)){const t=practiceTxt(st);warnings.push(t[0].toUpperCase()+t.slice(1)+'.')}
  plan.short=short?shortCause(st,res):null;plan._walkCut=!!(trWalk||(res.why&&res.why.walk));   // walking turned loops down where the day ended: plan2() also tries rule 2
  plan._why=()=>({cause:shortCause(st,res),line:shortWhy(st,res)});   // S12: was inside the comment above, so calmer fallbacks never said why
  return plan;

  // ---- helpers that use the closure ----
  function breakStep(v,t,dur){const p=V[v];let near=null,nd=160;ctx.huts.forEach((h,i)=>{const d=Math.hypot(h.x-p.x,h.z-p.z);if(d<nd&&hutInfo[i].hrs.open){nd=d;near=h}});
   const base=isBase.get(v);const where=near?near.n:base?'Bottom of '+ctx.lifts[base[0]].n:'a lift station';
   return{t0:t,t1:t+dur,kind:'break',ref:near?ctx.huts.indexOf(near):null,name:near?`Break at ${near.n}`:`Break at ${where}`,mins:Math.round(dur/60),vs:[v],note:near?'coffee, warm up':'rest'}}
  function andJ(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
  // the main runs of a stretch of steps: the longest (by distance) named runs, in the order skied (S1)
  function mainRuns(dist,k){const top=new Set([...dist].filter(x=>x[1]>=40).sort((a,b)=>b[1]-a[1]).slice(0,k).map(x=>x[0]));return[...dist.keys()].filter(x=>top.has(x))}
  // a card for steps between cards that ride a lift (the way to lunch, the way home, a transfer): S5
  function legText(seg,nx,toTxt){const L=[];seg.forEach(x=>{if(x.kind==='lift'){const t=`${liftCard(ctx.lifts[x.ref])}${x.dn?' down':''}`;if(L[L.length-1]!==t)L.push(t)}});
   // runs skied before the first lift (from a hut, say) come first: "Ski A, take L, ski B …" (in the order they're done)
   const k=seg.findIndex(x=>x.kind==='lift'),pre=k>0&&seg.slice(0,k).some(x=>x.kind==='run'&&x.t1-x.t0>=60)?skiedTxt(seg.slice(0,k)):[];
   const R=skiedTxt(pre.length?seg.slice(k):seg),bus=seg.some(x=>x.kind==='link'&&x.bus),mins=seg.length?Math.max(1,Math.round((seg[seg.length-1].t1-seg[0].t0)/60)):1;
   const to=toTxt!=null?toTxt:nx&&nx.kind==='lunch'?(nx.ref==null?' to your lunch stop':` to lunch at ${nx.name}`):!nx||nx.kind==='finish'?(unreached?' to the end of the plan':' back to the finish'):'';
   return`${L.length?(pre.length?'Ski '+pre.join(' → ')+', take ':'Take ')+andJ(L):'Go'}${bus?(L.length?', ':' by ')+'the ski bus':''}${R.length?', ski '+R.join(' → '):''}${to}, ${mins} min`}
  // lift rides of a move, transfer or the way to lunch count towards the lift caps (S3: never a 7th lap round the caps);
  // a lift ridden down isn't ridden straight back up (not for the next 2 loops). capped: refuse a ride over the cap
  function rides(s,steps,capped){if(capped&&overCap(s,steps))return false;
   for(const x of steps)if(x.kind==='lift'){if(x.dn)s.noUp.set(x.ref,s.loops);else s.usedLift.set(x.ref,(s.usedLift.get(x.ref)||0)+1)}
   for(const l of lapsOf(steps))s.used.set(l.key,(s.used.get(l.key)||0)+1);return true}
  // the laps in a stretch of steps: each lift ridden up and the named runs skied after it (until the next lift)
  function lapsOf(steps){const out=[];let cur=null;for(const x of steps){if(x.kind==='lift'){if(cur)out.push(cur);cur=x.dn?null:{li:x.ref,names:new Set()};continue}
    if(cur&&x.kind==='run'&&x.ref!=null&&ctx.runs[x.ref].n)cur.names.add(ctx.runs[x.ref].n)}if(cur)out.push(cur);
   return out.filter(l=>l.names.size).map(l=>({li:l.li,key:l.li+'>'+[...l.names].sort().join('+')}))}
  function keyCap(key,s){let c=KC.get(key);if(c==null){const D=descents(+key.split('>')[0],false).find(D=>D.key===key);c=D?loopCap(D):6;KC.set(key,c)}return withPractice(c,s,NURSE_MAX)}
  // the practice-lap sessions a beginner day has opened (0 for every other level and day): extra laps on every cap
  function nb(s){return s&&s.nurse?s.nurse*NURSE_LAPS:0}
  // a cap with the practice sessions opened so far, never over max (and never under the normal cap)
  function withPractice(c,s,max){return s&&s.nurse?Math.max(c,Math.min(c+nb(s),max)):c}
  // would the day so far plus these steps (a loop, the way home or to lunch, a move) ride a lift or lap a loop past its cap?
  // Counted on the whole day's steps (laps ridden before a re-plan included), the way the plan reads: a lap is a lift and
  // the named runs after it, also when they are skied after lunch at its top
  // (only what the new steps add counts: a way to lunch allowed past a cap earlier doesn't block the rest of the day)
  function capCounts(steps){const L=new Map(PRIOR_L),K=new Map(PRIOR_K);for(const x of steps)if(x.kind==='lift'&&!x.dn)L.set(x.ref,(L.get(x.ref)||0)+1);
   for(const l of lapsOf(steps))K.set(l.key,(K.get(l.key)||0)+1);return{L,K}}
  function atCap(steps,s){const c=capCounts(steps);for(const [li,k] of c.L)if(k>=liftCap(li,s))return true;for(const [key,k] of c.K)if(k>=keyCap(key,s))return true;return false}
  function overCap(s,steps){if(s._ccn!==s.steps.length){s._cc=capCounts(s.steps);s._ccn=s.steps.length}const o=s._cc,a=capCounts(s.steps.concat(steps));
   for(const [li,k] of a.L)if(k>(o.L.get(li)||0)&&k>liftCap(li,s))return true;
   for(const [key,k] of a.K)if(k>(o.K.get(key)||0)&&k>keyCap(key,s))return true;return false}
  // the runs a card names: every named run skied for a minute or more, in order (else the longest): S1
  function skiedTxt(steps){const t=new Map();for(const x of steps)if(x.kind==='run'&&x.ref!=null&&ctx.runs[x.ref].n){const k=runCard(ctx.runs[x.ref]);t.set(k,(t.get(k)||0)+x.t1-x.t0)}
   const long=[...t].filter(x=>x[1]>=60).map(x=>x[0]);return long.length?long:[...t].sort((a,b)=>b[1]-a[1]).slice(0,1).map(x=>x[0])}
  function noUp(s,li){return s.noUp.has(li)&&s.loops-s.noUp.get(li)<2}
  // ---- zones: how much level-safe skiing is left near a point, and moving to a richer one ----
  function liftCap(li,s){let c=LC.get(li);if(c==null){c=Math.max(0,...descents(li,false).map(loopCap))+LIFT_EXTRA;LC.set(li,c)}return withPractice(c,s,NURSE_MAX+LIFT_EXTRA)}
  function reachSet(v){let r=RS.get(v);if(r)return r;const S=searchS(adjX,[[v,0]],reachCost,REACH);r=[];for(const b of isBase.keys())if(isFinite(S.cost[b]))r.push(b);RS.set(v,r);return r}
  // m of distinct level-safe runs on loops still open to the rider from v (lift open with 30+ min to spare, under the lap caps,
  // ending where another loop starts and the finish can be reached)
  function zoneValue(v,s,t){let tot=0;const seen=new Set();
   for(const b of reachSet(v))for(const li of isBase.get(b)){const x=ls(li);if(!x.open||t>x.cs-SPARE-1200||(s.usedLift.get(li)||0)>=liftCap(li,s)||noUp(s,li))continue;
    for(const D of descents(li,false)){if(!alive(D.b)||!(finSoft||canFin(D.b))||(s.used.get(D.key)||0)>=withPractice(loopCap(D),s,NURSE_MAX))continue;
     for(const ri of D.runs)if(!seen.has(ri)){seen.add(ri);const f=facts&&facts[ri];tot+=f&&num(f.len)?f.len:ctx.runs[ri].L||100}}}
   return tot}
  // the richest zone within ZONE_T (lifts up or down, level-safe runs and walks, buses), routed with the level rule;
  // any: also when it is no richer than here (nothing left here at all)
  function moveZone(s,cur,any,only){const F=fwdAll(s.v),here=new Set(reachSet(s.v)),opts=[],need=any?1:Math.max(cur*ZONE_RATIO,cur+ZONE_GAIN);
   for(const b of isBase.keys()){if(only!=null&&b!==only)continue;if(here.has(b)||s.left.has(b)||(s.ban&&s.ban.has('Z'+b))||!isFinite(F.cost[b])||F.cost[b]>ZONE_T)continue;
    const val=zoneValue(b,s,s.t+F.cost[b]);if(val<need)continue;
    opts.push([val-ZONE_M_PER_MIN*F.cost[b]/60,b,val])}
   opts.sort((x,y)=>y[0]-x[0]||x[1]-y[1]);
   for(const [,b] of opts.slice(0,6)){const r=routeX(s.v,b,s.t);if(!r)continue;const w=walk(r.path,s.t);if(w.bad.length||w.t>deadline-2*3600||s.transit+w.t-s.t+back(s.v,b)>TRANSIT_DAY)continue;
    if(canFin(b)?w.t+toFin[b]>deadline-2400:!finSoft)continue;
    // a move on foot is walked back at the end of the day too (S4: never more walking than skiing because of a move)
    const wk=walkOf(w.steps);if((s.walkMv||0)+wk+(wk>WALK_LOOP?Math.min(wk,back(s.v,b)):0)>WALK_DAY)continue;
    const s2=clone(s);if(!rides(s2,w.steps,true))continue;
    here.forEach(x=>s2.left.add(x));s2.left.add(s.v);add(s2,w.steps);s2.t=w.t;s2.v=b;s2.transfers++;s2.zoneMoves++;s2.transit+=w.t-s.t;s2.walkMv=(s.walkMv||0)+wk;s2.tried.add(b);   // no second move straight away
    if(zoneValue(b,s2,w.t)<need)continue;   // still worth it without the lift just ridden down (S3)
    if(!candidates(s2).length)continue;   // something to ski there once we arrive (lift hours, lunch, the way home)
    const L=ctx.lifts[isBase.get(b)[0]],from=ctx.lifts[(isBase.get(s.v)||[])[0]],ups=w.steps.filter(x=>x.kind==='lift').map(x=>`${x.name} ${x.dn?'down':'up'}`);
    if(w.steps.some(x=>x.kind==='link'&&x.bus))ups.push('the ski bus');
    const rd=new Map();w.steps.forEach(x=>{if(x.kind==='run'&&x.ref!=null&&ctx.runs[x.ref].n){const k=runCard(ctx.runs[x.ref]);rd.set(k,(rd.get(k)||0)+(x.d||0))}});const via=mainRuns(rd,3);
    const where=L.a&&(!from||from.a!==L.a)?L.a:'the bottom of '+L.n,lvW=LEVEL_NAME[A.levelName].toLowerCase(),mins=Math.max(1,Math.round((w.t-s.t)/60));
    s2.cards.push({t0:s.t,text:`${ups.length?'Take '+andJ(ups)+(via.length?', ski '+via.join(' → ')+',':''):'Ski '+(via.length?via.join(' → '):'across')} to the ${lvW} slopes at ${where}, ${mins} min`,from:s.steps.length,to:s2.steps.length,transfer:true,zone:true});
    s2.via={prev:s,kind:'move',ban:'Z'+b};return s2}
   return null}
  // the extra time the way home takes from b than from a (a move far from the finish pays for coming back too)
  function back(a,b){return canFin(a)&&canFin(b)?Math.max(0,toFin[b]-toFin[a]):0}
  function transfer(s,only){const F=fwdAll(s.v),opts=[];
   for(const [b,lis] of isBase){if(only!=null&&b!==only)continue;if(b===s.v||s.left.has(b)||(s.ban&&s.ban.has('T'+b))||!isFinite(F.cost[b]))continue;
    if(!lis.some(li=>{const x=ls(li);return x.open&&s.t+F.cost[b]<=x.cs-SPARE-1800&&descents(li,false).length})||zoneValue(b,s,s.t+F.cost[b])<=0)continue;opts.push([F.cost[b],b])}
   opts.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);
   for(const [,b] of opts.slice(0,6)){const r=routeX(s.v,b,s.t);if(!r)continue;const w=walk(r.path,s.t);if(w.bad.length||w.t>deadline-3600||s.transit+w.t-s.t>TRANSIT_DAY)continue;
    if(canFin(b)?w.t+toFin[b]>deadline-600:!finSoft)continue;
    // (rule 2: a longer walk to the next lifts, while the day's walking stays under 30 min or its active time)
    const wk=walkOf(w.steps);if((s.walkMv||0)+wk>WALK_DAY)continue;if(wk>TRANSFER_WALK&&(A._walkMode!==2||s.walk+(s.walkMv||0)+wk>Math.max(WALK_FREE,s.active))){trWalk=true;continue}
    const s2=clone(s);if(!rides(s2,w.steps,true))continue;s2.left.add(s.v);add(s2,w.steps);s2.t=w.t;s2.v=b;s2.transfers++;s2.transit+=w.t-s.t;s2.walkMv=(s.walkMv||0)+wk;
    if(zoneValue(b,s2,w.t)<=0||!candidates(s2).length)continue;
    const L=ctx.lifts[isBase.get(b)[0]];s2.cards.push({t0:s.t,text:legText(w.steps,null,` to the bottom of ${L.n}`),from:s.steps.length,to:s2.steps.length,transfer:true});
    s2.via={prev:s,kind:'move',ban:'T'+b};return s2}
   return null}
  // a packed lunch where the rider is (fallback: a hut lunch was asked for but no hut at the level can be reached)
  function packedStop(s,fallback){const base=isBase.get(s.v),m=fallback?(num(A.lunch.mins)?A.lunch.mins:T.lunch.packed):lunchMin,where=base?`at the bottom of ${ctx.lifts[base[0]].n}: find a bench or picnic area`:'find a bench or picnic area';
   s.steps.push({t0:s.t,t1:s.t+m*60,kind:'lunch',ref:null,name:'Packed lunch',mins:m,vs:[s.v],note:fallback?`no hut at your level is reachable: bring food · ${where}`:where});
   s.lunch={hut:null,packed:true,t0:s.t,mins:m,fallback:!!fallback};s.t+=m*60;return true}
  function doLunch(s){
   if(lunchKind==='packed')return packedStop(s,false);
   const F=fwdAll(s.v);const opts=[];
   for(const x of lunchHuts){const d=F.cost[x.v];if(!isFinite(d))continue;const arr=s.t+d;
    if(arr>A.tL+LUNCH_SLACK&&x.i!==mustHut)continue;   // S2: within 45 min of the chosen time (the must-do hut excepted)
    let sc=Math.abs(arr-A.tL)/60;if(x.i===mustHut)sc-=1000;if(x.hrs.known)sc-=5;if(x.h.ph)sc-=3;if(lunchKind==='quick'&&selfService(x.h))sc-=8;if(A.likes.views&&num(x.h.e))sc-=(x.h.e-zmin)/(zmax-zmin+1)*10;
    if(A.likes.sun==='sun'||A.likes.sun==null){/* sun: higher huts are sunnier at midday in midwinter */sc-=num(x.h.e)?(x.h.e-zmin)/(zmax-zmin+1)*4:0}
    opts.push({x,sc,d})}
   opts.sort((a,b)=>a.sc-b.sc||a.x.i-b.x.i);
   // (first the huts within a 10 min walk of the way there, then any: S4; and first huts from where the afternoon can be
   // skied, i.e. the finish is reachable on runs and lifts, when more than 90 min of the day is left after lunch: M6, a
   // hut reached by bus whose lifts can't get back left the whole afternoon empty)
   const legs=new Map(),aftOk=new Map();
   for(const [short,fit] of [[true,true],[false,true],[true,false],[false,false]])for(const o of opts.slice(0,8)){let w=legs.get(o);if(w===undefined){const r=o.x.v===s.v?null:routeX(s.v,o.x.v,s.t);w=!r&&o.x.v!==s.v?null:r?walk(r.path,s.t):{steps:[],t:s.t,bad:[]};legs.set(o,w)}
    if(!w||w.bad.length||overCap(s,w.steps))continue;   // never a lap or lift ride past its cap, also on the way to lunch
    if(short&&walkOf(w.steps)>TRANSFER_WALK)continue;
    const wk=Math.round((o.x.walk||0)/1.1),ta=w.t+wk;
    if(fit&&ta+lunchMin*60<deadline-5400){if(!aftOk.has(o)){const s3=clone(s);add(s3,w.steps);s3.v=o.x.v;s3.t=ta+lunchMin*60+wk;s3.lunch={hut:o.x.h.n};aftOk.set(o,candidates(s3).length>0)}if(!aftOk.get(o))continue}
    const fl=finishLeg(o.x.v,ta+lunchMin*60+wk);if(!fl||!fl.ok)continue;
    // a lift up to the hut and the run down after lunch are one lap the way the plan reads: within the caps too
    {const k=fl.steps.findIndex(x=>x.kind==='lift');if(overCap(s,w.steps.concat(k<0?fl.steps:fl.steps.slice(0,k))))continue}
    const h=o.x.h,self=selfService(h),ph=String(h.ph||'').trim();
    // "book ahead" only with a phone number to book on (S8)
    const book=!!ph&&lunchKind==='hut'&&!self&&!noReserv(h)&&(/reserv|book/i.test(h.hrs||'')||(ta>=11.75*3600&&ta<=13.5*3600));
    add(s,w.steps);rides(s,w.steps,false);s.transit+=w.t-s.t;
    // the walk between the piste and the hut is a step (S9)
    if(wk>0)s.steps.push({t0:w.t,t1:ta,kind:'link',hutWalk:true,d:Math.round(o.x.walk||0),name:`Walk to ${h.n}`,vs:[o.x.v]});
    const note=[o.x.walk>40?`${Math.round(o.x.walk)} m walk from the piste`:'',o.x.hrs.known?'':'check hours',book?'book ahead':'',noReserv(h)?'no reservations: go before 12:00 or after 13:30':''].filter(Boolean).join(' · ');
    s.steps.push({t0:ta,t1:ta+lunchMin*60,kind:'lunch',ref:o.x.i,name:h.n,mins:lunchMin,vs:[o.x.v],note,top:h.e,walk:Math.round(o.x.walk||0)});
    if(wk>0)s.steps.push({t0:ta+lunchMin*60,t1:ta+lunchMin*60+wk,kind:'link',hutWalk:true,d:Math.round(o.x.walk||0),name:'Walk back to the piste',vs:[o.x.v]});
    s.lunch={hut:h.n,hutIndex:o.x.i,hrs:h.hrs||'',phone:ph,bookAhead:book,checkHours:!o.x.hrs.known,t0:ta,mins:lunchMin,alt:h.e||null};
    s.t=ta+lunchMin*60+wk;s.v=o.x.v;return true}
   return false}
  function alive(b){if(ALIVE.has(b))return ALIVE.get(b);const Rb=searchS(adjX,[[b,0]],reachCost,REACH);let ok=false;
   for(const [bb,lis] of isBase){if(isFinite(Rb.cost[bb])&&lis.some(li=>ls(li).open&&descents(li,false).length)){ok=true;break}}ALIVE.set(b,ok);return ok}
  // why a day ended short (S10): the last search's reasons for turning loops down, else stepping back for the way home
  // ('finish' when stepping back for the way home cut 15+ min of the day; else the largest count. S10b: a day that ran out of
  // terrain and then lost its last loop to the way home is a small-terrain day)
  function shortCause(st,res){if(res.back&&(res.peak||0)-st.active>=900)return'finish';const w=res.why||W0();
   const c=[['closed',w.closed],['hours',w.hours],['finish',w.fin],['away',w.away],['walk',w.walk],['terrain',w.cap+w.share+w.dead+w.lunch]].sort((a,b)=>b[1]-a[1]);
   return c[0][1]>0?c[0][0]:'terrain'}
  function shortWhy(st,res){const c=shortCause(st,res),Lv=LEVEL_NAME[A.levelName],mins=`${Math.round(st.skiT/60)} min of skiing, ${Math.round(st.liftT/60)} min on lifts`;
   const endT=res.F?res.F.t:st.t,early=lunchKind&&!st.lunch&&endT<A.tL-1800?` It ends at ${hm(endT)}, before your lunch time.`:'';
   const S=fwdAll(st.v,3600).cost,near=[];ctx.liftV.forEach(([b],li)=>{if(isFinite(S[b]))near.push(li)});
   if(c==='closed'){const names=[...new Set(near.filter(li=>ls(li).liveClosed).map(li=>ctx.lifts[li].n))].slice(0,3);return`Lift closures today cut this day short${names.length?` (${andJ(names)} ${names.length>1?'are':'is'} closed)`:''}: this is a shorter day (${mins}).${early}`}
   if(c==='hours'){const cs=near.map(li=>ls(li)).filter(x=>x.open&&num(x.cs)).map(x=>x.cs);const lt=cs.length?Math.max(...cs):null;return`The lifts here stop early today${lt!=null?` (last rides by ${hm(lt)}; every lift is boarded 30 min before its last ride)`:''}: this is a shorter day (${mins}).${early}`}
   if(c==='walk')return`More lifts at your level from here need long walks, and walking never takes more of the day than skiing and lifts: this is a shorter day (${mins}) rather than a day on foot.${elsewhere(st)}${early}`;
   if(c==='finish')return`Getting back to ${finName} by your finish time limits this day: this is a shorter day (${mins}). A finish nearer the lifts you ski, a later finish time or a lift down at the end gives a longer day.${early}`;
   if(c==='away')return`Every loop has to end where ${finName} can still be reached on runs at your level, and the other lifts near here don't: this is a shorter day (${mins}). A finish nearer the lifts you ski or a lift down at the end gives a longer day.${early}`;
   if(practiceTxt(st))return`${Lv} terrain here is small: ${practiceTxt(st)} and then stops: this is a shorter day (${mins}).${elsewhere(st)}${early}`;
   return`${Lv} terrain here is small: this is a shorter day (${mins}) rather than more laps of the same runs.${elsewhere(st)}${early}`}
  // laps past the normal caps (so the practice sessions were used)
  function practiced(cc,cl){for(const [k,n] of cc.K)if(n>keyCap(k))return true;for(const [li,n] of cl.L)if(n>liftCap(li))return true;return false}
  // "Bamby is the only beginner loop you can reach and come back from, so the plan does practice laps …" ('' without practice laps)
  function practiceTxt(st){if(!st.nurse||!practiced(capCounts(st.steps),capCounts(st.steps)))return'';const Lv=LEVEL_NAME[A.levelName].toLowerCase();
   const nm=[...new Set(st.cards.filter(c=>c.key&&c.li!=null).map(c=>ctx.lifts[c.li].n))].slice(0,3),k=nm.length;
   return`${k?andJ(nm)+(k>1?' are the only '+Lv+' loops':' is the only '+Lv+' loop'):'there are few '+Lv+' loops'} near you that come${k===1?'s':''} back to a lift, so the plan does practice laps with a ${NURSE_REST/60}-min rest between sessions (at most ${keyCapMax(st)} laps of one run)`}
  function keyCapMax(st){let m=0;for(const k of st.used.keys())m=Math.max(m,keyCap(k,st));return m}
  // larger zones at the level elsewhere in the area (sub-areas): " More Beginner runs are in X, Y: start there for a longer day."
  function elsewhere(st){const Lv=LEVEL_NAME[A.levelName],cur=zoneValue(src,S0,A.t0),big=new Set();for(const b of isBase.keys()){const L=ctx.lifts[isBase.get(b)[0]];if(L.a&&!big.has(L.a)&&zoneValue(b,S0,A.t0)>=Math.max(cur*ZONE_RATIO,cur+ZONE_GAIN))big.add(L.a)}
   const here=ctx.lifts[(isBase.get(st.v)||isBase.get(src)||[0])[0]].a;big.delete(here);
   return big.size?` More ${Lv} runs are in ${[...big].slice(0,4).join(', ')}: start there for a longer day.`:''}
  function candidates(s,tok){const out=[],why=W0();
   const reach=searchS(adjX,[[s.v,0]],reachCost,REACH);
   const stretchAllowed=T.stretch&&lv===1&&(s.stretch+1)<=T.stretch*(s.loops+1);
   for(const [b,lis] of isBase){const rc=reach.cost[b];if(!isFinite(rc))continue;
    for(const li of lis){const st=ls(li);if(!st.open){if(st.liveClosed)why.closed++;continue}const le=liftEdge(li);if(!le)continue;
     const tb=Math.max(s.t+rc,st.os||0);if(tb>st.cs-SPARE){why.hours++;continue}
     if(noUp(s,li))continue;
     const L=ctx.lifts[li];
     const tTop=tb+le.t,w=liftTopWx(li,tTop);
     let topPen=0;if(w){const early=tTop<10.5*3600?1.5:1;topPen=(Math.max(0,-12-(w.f??w.t))/8+Math.max(0,(w.g||0)-45)/25)*early*.4}
     const pools=stretchAllowed?[false,true]:[false];
     const lrep=s.usedLift.get(li)||0;if(lrep>=liftCap(li,s)){out.capped=true;why.cap++;continue}
     for(const stretch of pools)for(const D of descents(li,stretch)){if(stretch&&!D.stretch)continue;
      const key=D.key,rep=s.used.get(key)||0;if(rep>=withPractice(loopCap(D),s,NURSE_MAX)){out.capped=true;why.cap++;continue}
      const end=D.b,tEnd=tTop+D.t,loopT=tEnd-s.t;if(tEnd>A.tF){why.time++;continue}
      if(s.ban&&s.ban.has(key+'>'+end))continue;
      if(!alive(end)&&!(canFin(end)&&tEnd>=deadline-3600)){why.dead++;continue}
      // quality of the descent (length-weighted over its runs)
      let q=0,wsum=0;const subs=new Set();let mustHit=false;
      for(const ri of D.runs){const r=ctx.runs[ri],f=facts&&facts[ri],len=f?f.len:r.L||100;wsum+=len;let x=0;subs.add(r.a);
       const tr=tTop+(D.t*(D.runs.indexOf(ri)+.5)/D.runs.length);
       const sh=sunShare(ri,tr);if(sh!=null){x+=A.likes.sun==='shade'?.4*(1-sh):A.likes.sun==='sun'?.4*sh:.15*sh}
       const sn=snow(ri,tr);if(sn){const cf=sn.confidence==='low'?.5:1;x+=cf*({powder:.3,packed:0,soft:(tr<13*3600?.1:-.2),heavy:-.6,icy:tr<10*3600?-.4:-.3,crust:-.25,'wind-affected':-.15}[sn.label]||0)}
       if((season==='LATE'||season==='SPRING')&&sh!=null&&sh>=.5&&tr>=13*3600&&sn&&sn.T!=null&&sn.T>=2)x-=.5;   // spring: past its soft point
       if(T.gentle||lv<=1)x-=Math.max(0,pitch(ri)-(lv===0?14:lv===1?25:32))/40*(T.gentle+(lv<=1?.5:0));
       if(A.gear==='board'&&f&&f.avg<6&&f.len>250)x-=.3;
       if(f&&tr>=15*3600&&tr<=16.5*3600&&f.zBot<=zmin+(zmax-zmin)*.25)x-=A.likes.quiet?.6:.25;   // the main way down at 15:30
       if(A.likes.quiet&&f&&f.zBot<=zmin+(zmax-zmin)*.15)x-=.1;
       if(num(must.run)&&ri===must.run)mustHit=true;
       q+=x*len}
      q=wsum?q/wsum:0;
      if(A.likes.views)q+=.25*((L.zt||zmin)-zmin)/(zmax-zmin+1);
      if(A.likes.long||W.long)q+=(A.likes.long?.3:W.long)*Math.min(1,D.d/3000);
      if(A.gear==='board'&&L.t==='s')q-=.3;
      q-=topPen;
      // repeats cost more each time (variety wins when it exists)
      let bonus=-(W.rep+.1)*rep*(1+rep/2)-.05*lrep*(1+lrep/2);
      if(W.explore){if(!lrep)bonus+=.3*W.explore*2;for(const a of subs)if(!s.subs.has(a))bonus+=.2*W.explore*2}
      if(D.stretch)bonus+=.4;
      if(mustHit&&!s.mustDone)bonus+=3;
      if(num(must.lift)&&li===must.lift&&!s.mustDone)bonus+=3;
      const reachP=pathTo(reach,s.v,b)||[];let walkT=0;for(const x of reachP)if(x.e.kind==='walk')walkT+=x.e.t;for(const x of D.path)if(x.e.kind==='walk')walkT+=x.e.t;
      // S4, two rules (core() keeps the longer day; M6: either alone cut some whole days):
      //  1 (first): a loop walks at most max(10 min, its lifts and skiing): walking never dominates a loop;
      //  2 (only when walking turned loops down where the day ended, under its target): any loop while the day's walking stays
      //    under 30 min or its active time (a long walk to the next lifts, once, rather than ending the day)
      // and on both, at most 60 min of walking on loops a day
      {const la=le.t+D.t,m=A._walkMode||1;
       if(s.walk+walkT>WALK_DAY||(m===2&&s.walk+(s.walkMv||0)+walkT>Math.max(WALK_FREE,s.active+la))){out.capped=true;why.walk++;continue}
       if(m===1&&walkT>Math.max(WALK_LOOP,la)){out.capped=true;why.walk++;continue}}
      // the day type's pace doesn't change the share (a Chill day gets no extra laps for skiing them slower)
      if(lv===0){const lt=s.liftT+le.t,sk=(s.skiT+D.t)/T.pace;if(lt>LIFT_FREE&&lt>(s.nurse?LIFT_SHARE-.02:LIFT_SHARE)*(lt+sk)){out.capped=true;why.share++;continue}}
      const skiMin=D.t/60,value=skiMin*(1+q)+bonus*10;
      let score=W.eff*value/(loopT/60)+(1-W.eff)*(1+q)+bonus;
      // look-ahead: lunch near its time, the finish, the must-do
      if(lunchKind&&lunchKind!=='packed'&&!s.lunch&&toHut){const dh=toHut[end];if(!isFinite(dh))score-=2;else{const slack=A.tL-(tEnd+dh);if(slack<-LUNCH_LATE){why.lunch++;continue}const urg=Math.max(0,Math.min(1,1-(A.tL-tEnd)/5400));score-=urg*dh/600*.5}}
      if(!canFin(end)){if(!finSoft){why.away++;continue}score-=.4}else{const df=toFin[end];const urg=Math.max(0,Math.min(1,1-(A.tF-tEnd-df)/5400));score-=urg*df/600*.6}
      if(toMust&&!s.mustDone){const dm=toMust[end];if(isFinite(dm))score-=Math.min(1,(s.t-A.t0)/14400)*dm/1200}
      score-=WALK_PEN*walkT/60;
      if(s.active+loopT>targetHi+600){why.target++;continue}
      out.push({li,end,key,score,walkT,dt:D.t,path:reachP.concat([{v:ctx.liftV[li][1],e:le,from:b}],D.path),stretch:D.stretch,subs,must:mustHit||(num(must.lift)&&li===must.lift)})}}}
   out.sort((a,b)=>b.score-a.score||a.li-b.li||a.end-b.end);const top=out.slice(0,25);top.capped=!!out.capped;top.why=why;
   if(tok&&tok[0]==='L'){const g=out.find(c=>'L'+c.li+'@'+c.end===tok);if(g&&!top.includes(g))top.push(g)}   // the guided loop, wherever it ranks
   return top}
 }

 // S15: no loop at the level can get back to the finish but runs at the level can be reached: plan them anyway (the plan ends
 // where they end and says how to get to the finish) rather than a day with no skiing that says nothing can be reached
 function planDay(answers,ctx){const p=planDay0(answers,ctx);if(!p._finBlocked||(answers&&answers._finSoft))return p;
  const q=planDay0(Object.assign({},answers,{_finSoft:true}),ctx);return actOf(q)>0?q:p}

 // totals, temperatures, group notes, off-piste: shared by planDay and replan
 function decorate(plan,ctx){const A=plan.answers,V=ctx.V;let km=0,vert=0,lifts=0,ski=0,lift=0,br=0,wait=0,lunch=0,walk=0,bus=0;
  const wxAt=(x,z,alt,t)=>{if(!ctx.wx)return null;try{return ctx.wx(x,z,alt,ctx.dayStartMs+t*1000)}catch(e){return null}};
  for(const s of plan.steps){const d=s.t1-s.t0;
   if(s.kind==='run'){km+=s.d||0;vert+=s.vert||0;ski+=d}else if(s.kind==='lift'){lifts++;lift+=d}else if(s.kind==='break'){if(s.wait)wait+=d;else br+=d}else if(s.kind==='lunch')lunch+=d;else if(s.kind==='link'){if(s.bus)bus+=d;else walk+=d}
   const v=V[s.kind==='lift'?s.vs[s.vs.length-1]:s.vs[0]];
   if(v){const alt=s.kind==='lift'?(s.top??v.y):s.kind==='lunch'&&num(s.top)?s.top:v.y;const w=wxAt(v.x,v.z,alt,s.kind==='lift'?s.t1:s.t0);s.tempC=w&&num(w.t)?Math.round(w.t):null;if(w&&num(w.f)&&w.f<=(w.t??0)-4)s.feelsC=Math.round(w.f)}else s.tempC=null;
   if(s.kind==='run'){const r=s.ref!=null?ctx.runs[s.ref]:null;s.note=[COLOUR[s.colour]||'',(s.d>=50?((s.d/1000).toFixed(1)+' km'):'')].filter(Boolean).join(' · ')}
   s.mins=Math.max(s.kind==='finish'?0:s.kind==='lift'?1:0,Math.round(d/60));
   s.text=s.kind==='lift'?`${s.dn?'Ride down':'Take'} ${liftCard(ctx.lifts[s.ref])}, ${s.mins} min`:s.kind==='run'?`Ski ${s.name}, ${s.mins} min`:s.kind==='lunch'?(s.ref==null?'Packed lunch':`Lunch at ${s.name}`):s.kind==='finish'?'Finish':s.name}
  if(!ctx.wx)plan.warnings.push('No weather forecast here: temperatures are not shown.');
  plan.totals={km:Math.round(km/100)/10,vert:Math.round(vert),lifts,skiMin:Math.round(ski/60),liftMin:Math.round(lift/60),breakMin:Math.round(br/60),lunchMin:Math.round(lunch/60),waitMin:Math.round(wait/60),walkMin:Math.round(walk/60),busMin:Math.round(bus/60),activeMin:Math.round((ski+lift)/60)};
  // the shorter-day line's minutes are counted where the day ended (before the way home and the merged steps): say the plan's own
  // totals, so the line and the summary agree (VERIFY R3-7 minor)
  plan.warnings=plan.warnings.map(w=>w.replace(/\(\d+ min of skiing, \d+ min on lifts\)/,`(${plan.totals.skiMin} min of skiing, ${plan.totals.liftMin} min on lifts)`));
  // spare before the relevant last lift: the smallest gap between boarding a lift and its last ride
  let sp=Infinity;for(const s of plan.steps)if(s.kind==='lift'){const st=ctx.liftState(s.ref,plan.day);if(st&&num(st.cs))sp=Math.min(sp,(st.cs-s.t0)/60)}
  plan.spareMin=isFinite(sp)?Math.floor(sp):null;
  // group: planned to the lowest level; regroup at lift bottoms and lunch
  if(A.who==='group'){plan.groupNote=`Planned for the group's lowest level (${LEVEL_NAME[A.levelName]}): everyone can ski every run on it.`;
   const seen=new Set();for(const s of plan.steps){if(s.kind==='lift'&&!seen.has('L'+s.ref)){seen.add('L'+s.ref);plan.meetPoints.push({t:s.t0,name:`Bottom of ${ctx.lifts[s.ref].n}`,v:s.vs[0],kind:'lift-bottom'})}
    else if(s.kind==='lunch'){plan.meetPoints.push({t:s.t0,name:s.name,v:s.vs[0],kind:'lunch'})}else if(s.kind==='finish')plan.meetPoints.push({t:s.t0,name:'Finish',v:s.vs[0],kind:'finish'})}
   if(plan.meetPoints.length>10){const keep=plan.meetPoints.filter(m=>m.kind!=='lift-bottom'),lb=plan.meetPoints.filter(m=>m.kind==='lift-bottom');const step=Math.ceil(lb.length/7);plan.meetPoints=lb.filter((m,i)=>i%step===0).concat(keep).sort((a,b)=>a.t-b.t)}}
  plan.offPiste=offPiste(A,ctx);
  plan.lunch=plan.lunch?Object.assign({},plan.lunch):null;
  return plan}

 // ---- off-piste ideas: information only, Advanced Plus + ticked + Conditions.state().allowOffPiste (plan §7) ----
 const ASP_ORDER=['N','NE','E','SE','S','SW','W','NW'];
 function offPiste(A,ctx){const c=ctx.conditions;
  if(A.levelName!=='advanced_plus'||A.offPiste!==true||!c||c.allowOffPiste!==true)return[];
  if(c.current!==true||!num(c.danger)||c.danger<1||c.danger>3||c.noSuggest)return[];   // belt and braces: the same gates again
  const gear=ctx.gear||'Off-piste: carry an avalanche transceiver, shovel and probe and know how to use them. In Italy this is required by law in avalanche terrain.';
  const guide=ctx.guide||'This is not a substitute for a qualified mountain guide.';
  const iss=(c.issuers||[]).join(', ')||'the avalanche service',at=c.issuedAt?new Date(c.issuedAt).toISOString().slice(0,16).replace('T',' ')+' UTC':'';
  const out=[];
  if(c.danger===3){out.push({kind:'warning',text:`Considerable avalanche danger (level 3) according to ${iss}'s bulletin. Off-piste needs expert judgement: go with a qualified mountain guide.`});out.push({kind:'guide',text:guide})}
  out.push({kind:'source',text:`According to ${iss}'s bulletin${at?' issued '+at:''}: danger level ${c.danger}${c.dangerName?' ('+c.dangerName+')':''}.`});
  const m=x=>x==null?null:Math.round(x).toLocaleString('en-GB')+' m';
  for(const f of (c.flagged||[]).slice(0,6)){const asp=(f.aspects||[]).slice().sort((a,b)=>ASP_ORDER.indexOf(a)-ASP_ORDER.indexOf(b)).join(', '),band=f.lower!=null&&f.upper!=null?`between ${m(f.lower)} and ${m(f.upper)}`:f.lower!=null?`above ${m(f.lower)}`:f.upper!=null?`below ${m(f.upper)}`:'at all heights';
   out.push({kind:'flagged',text:`The bulletin flags ${asp} slopes ${band}${f.type&&f.type!=='danger'?' ('+String(f.type).replace(/_/g,' ')+')':''}: conditions there look unfavourable according to ${iss}.`})}
  const T=c.snowTable;if(T&&Array.isArray(T.bands))for(const b of T.bands)for(const r of (b.rows||[]).slice(0,3))out.push({kind:'snow',text:`${b.name}, ${r.aspects.join('/')}: ${r.text}.`});
  out.push({kind:'note',text:'Ideas only: no off-piste lines are planned or routed. Marked ski routes on the plan are labelled "Ski route · marked, not groomed".'});
  out.push({kind:'gear',text:gear});if(c.danger!==3)out.push({kind:'guide',text:guide});
  return out}

 // Chill <= Classic <= Big by active time for the same answers, where the terrain allows (Verifier M5): a Classic or Big day
 // under its target is planned again following the choices of the next calmer type's day (which has less time free, so it
 // fits) and then carries on; kept when longer
 const CALMER={classic:'chill',big:'classic'};
 const core=(answers,ctx)=>core1(answers,ctx);
 // S12: the calmer day kept for a Classic / Big day that still ends an hour or more early, under the day type's target: it says
 // why, the way a short day of its own does (the calmer type's own target was met, so it had no line)
 function shortLine(q){const A=q.answers,end=q.steps.length?q.steps[q.steps.length-1].t0:A.t0;
  if(q._why&&actOf(q)<(TYPES[q.dayType].active[0]-15)*60&&end<A.tF-3600&&A.tF-A.t0>3*3600&&!q.warnings.some(w=>/shorter day/.test(w))){const y=q._why();q.warnings.push(y.line);q.short=y.cause}
  return q}
 const actOf=x=>x.steps.reduce((a,s)=>a+(s.kind==='run'||s.kind==='lift'?s.t1-s.t0:0),0);
 // the day type's plan with walking rule 1; when that rule turned a loop down and the day is under its target, also with rule 2,
 // and the longer day kept (10+ min longer)
 function plan2(answers,ctx){const p=planDay(answers,ctx);if(answers&&answers._walkMode||!p._walkCut||actOf(p)>=TYPES[p.dayType].active[0]*60)return p;
  const q=planDay(Object.assign({},answers,{_walkMode:2}),ctx);if(actOf(q)>actOf(p)+300){delete q.answers._walkMode;q._walkMode=2;return q}return p}
 function core1(answers,ctx){const p=plan2(answers,ctx),dt=p.dayType,lo=CALMER[dt];
  if(lo&&!(answers&&answers._guide)){const act=x=>x.steps.reduce((a,s)=>a+(s.kind==='run'||s.kind==='lift'?s.t1-s.t0:0),0);
   if(act(p)<(TYPES[dt].active[0]-15)*60){const q=core1(Object.assign({},answers,{dayType:lo}),ctx);
    if(act(q)>act(p)+300){let best=p;const g=planDay(Object.assign({},answers,{_guide:q._choices,_walkMode:q._walkMode}),ctx);if(act(g)>act(p)){delete g.answers._guide;g._choices=p._choices;best=g}
     // still shorter than the calmer day: that day itself (same answers and rules, planned at the calmer pace, so a faster
     // rider has time to spare): a Classic day is never shorter than the Chill one, a Big day never than the Classic one
     if(act(best)<act(q)-300)return shortLine(Object.assign(q,{dayType:dt,answers:p.answers,calmerPlan:q.calmerPlan||lo}));
     return best}}}
  return p}
 function plan(answers,ctx){const own=!ctx._rm;if(own)ctx._rm=new Map();try{const p=core(answers,ctx);for(const k of ['_choices','_walkCut','_walkMode','_why','_finBlocked'])delete p[k];return decorate(p,ctx)}finally{if(own)delete ctx._rm}}
 // lifts with at least one way down at this level (open on ctx.day): where to start, or where a level's runs are
 // o.loop: only lifts you can come back to at the level (a way down ends where the lift's bottom can be reached again)
 function liftsFor(level,ctx,o={}){const lv=lvIdx(level),facts=ctx.facts&&ctx.facts.length===ctx.runs.length?ctx.facts:null,V=ctx.V,adj=ctx.adj,n=V.length;
  const fit=ctx.runs.map((r,i)=>lvIdx(levelFit(facts&&facts[i],r.k))),base=new Set(ctx.liftV.map(x=>x[0])),out=[];
  const okV=to=>{const r=V[to].info.run;return r==null||(fit[r]<=lv&&ctx.runOpen(r,ctx.day))};
  const R=o.loop?revAdj(adj):null;
  ctx.liftV.forEach(([b,t],li)=>{const st=ctx.liftState(li,ctx.day);if(!st||!st.open)return;const ends=[];
   const S=search(n,i=>adj[i],[[t,0]],e=>{if(e.kind==='lift'||e.kind==='bus')return null;if(!okV(e.to))return null;return e.t},3*3600);
   for(const x of base)if(x!==t&&isFinite(S.cost[x])){let d=0;for(let i=x;i!==t&&i>=0;i=S.prev[i])if(S.pe[i]&&S.pe[i].kind==='run')d+=S.pe[i].d||0;if(d>=150)ends.push(x)}
   if(!ends.length)return;
   if(o.loop){const back=search(n,i=>R[i],[[b,0]],e=>{if(e.kind==='lift')return ctx.liftState(e.ref,ctx.day).open?e.t:null;if(!okV(e.orig))return null;return e.t},4*3600).cost;
    if(!ends.some(x=>isFinite(back[x])))return}
   out.push({li,n:ctx.lifts[li].n,a:ctx.lifts[li].a,v:b})});
  // zone: m of distinct runs at the level within an hour of the bottom (open lifts, runs at the level, walks; no bus), counted
  // up to ZONE_CAP (the main terrain is far above it), so a default start can prefer the main terrain over a small pocket
  if(o.zone){const Z=new Map(),len=r=>{const f=facts&&facts[r];return f&&num(f.len)?f.len:ctx.runs[r].L||100};
   for(const L of out){if(Z.has(L.v)){L.zone=Z.get(L.v);continue}const seen=new Set();let z=0;
    search(n,i=>adj[i],[[L.v,0]],e=>{if(e.kind==='bus')return null;if(e.kind==='lift')return ctx.liftState(e.ref,ctx.day).open?e.t:null;if(!okV(e.to))return null;return e.t},3600,
     i=>{const r=V[i].info.run;if(r!=null&&fit[r]<=lv&&!seen.has(r)){seen.add(r);z+=len(r)}return z>=ZONE_CAP});
    L.zone=Math.round(Math.min(z,ZONE_CAP));Z.set(L.v,L.zone)}}
  return out}
 // default start lifts: the main terrain at the level (zone at least a third of the largest), so "a lift at your level" is not a small pocket
 const mainLifts=L=>{const zs=L.map(x=>x.zone||0),m=Math.max(0,...zs);return m>0?L.filter(x=>(x.zone||0)>=m/3):L};

 // ---- re-plan from where the rider is now ----
 // state: {v (vertex), t (s since local midnight), stepIndex?, lunchDone?}
 function replan(old,state,ctx){const A=Object.assign({},old.answers);
  A.start={v:state.v};A.startTime=state.t;
  const lunchDone=state.lunchDone||(old.lunch&&old.lunch.t0!=null&&old.lunch.t0<state.t);
  if(lunchDone)A.lunch=Object.assign({},A.lunch,{type:'skip'});
  const before=old.steps.filter(s=>s.kind==='break'&&!s.wait&&s.t1<=state.t).length;A.breaks=Math.max(0,(A.nBreaks||0)-before);
  // laps already ridden count towards the caps
  const pr=old.answers&&old.answers.prior||{},used=new Map(pr.used||[]),usedLift=new Map(pr.usedLift||[]);for(const c of old.cards||[])if(c.key&&c.t0<state.t){used.set(c.key,(used.get(c.key)||0)+1);usedLift.set(c.li,(usedLift.get(c.li)||0)+1)}
  A.prior={used:[...used],usedLift:[...usedLift]};
  delete A.lv;delete A.t0;delete A.tF;delete A.tL;delete A.nBreaks;delete A.progressNote;delete A.levelName;
  const p=plan(A,ctx);if(lunchDone&&old.lunch){p.lunch=old.lunch;p.warnings=p.warnings.filter(w=>!/^Lunch|^Packed/.test(w))}
  p.replanned={at:state.t,reason:state.reason||''};return p}
 // is a re-plan due? A lift or run still ahead on the plan has closed, or the rider is 20+ min behind.
 function check(p,state,ctx){const i=num(state.stepIndex)?state.stepIndex:p.steps.findIndex(s=>s.t1>state.t);
  if(i<0)return{replan:false};
  for(const s of p.steps.slice(i)){if(s.kind==='lift'){const st=ctx.liftState(s.ref,p.day);if(!st||!st.open)return{replan:true,reason:`${ctx.lifts[s.ref].n} has closed`}}
   if(s.kind==='run')for(const ri of s.runs||[])if(!ctx.runOpen(ri,p.day))return{replan:true,reason:`${runLabel(ctx.runs[ri])} has closed`}}
  // behind: only when the rider's step is known (stepIndex). A wait, lunch or break is behind only once it should have ended;
  // without a step, time alone says nothing (the rider may be at lunch or waiting for a lift: C2's note)
  if(num(state.stepIndex)){const s=p.steps[i],still=s.kind==='lunch'||s.kind==='break'||s.kind==='finish';const behind=state.t-(still?s.t1:s.t0);
   if(behind>=1200)return{replan:true,reason:`${Math.round(behind/60)} min behind the plan`}}
  return{replan:false}}

 return{LEVELS,LEVEL_NAME,BANDS,TYPES,PACE,SPARE,levelFit,lvIdx,hutHours,liftsFor,mainLifts,planDay:plan,replan,check,hm,secs,search}})();
if(typeof module!=='undefined')module.exports=DayPlan;
