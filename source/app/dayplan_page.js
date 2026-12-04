// ---------- Day Planner: the page side (ctx for DayPlan from the map's routing graph) ----------
// Inlined by pipeline/assemble.py into ui.js (placeholder /*__DAYPLAN__*/, after dayplan.js and the conditions modules), so
// it shares the map's scope (V, adj, liftV, runV, liftObjs, runs, huts, PL, RF, route, liveLift, liveRun, liftOpen, liftHM,
// runOpen, SEASON0, tzOff, italyNow, unLL, REG) and ui.js's (SnowRules, Avalanche, WxPoint). The planner itself is pure
// (dayplan.js); the question screens and plan view (Builder C2) call window.__dayplan.
// window.__dayplan: {ctx(o), plan(answers, o), replan(plan, state, o), check(plan, state, o), offGate(date, level), DayPlan}
//   o: {day (season day; default today), now (ms), conditions (a Conditions.state() result to use instead of the live one)}
{const hutPL=new Map();PL.forEach(p=>{if(p.hut!=null&&!hutPL.has(p.hut))hutPL.set(p.hut,p)});
 const dpHuts=huts.map((h,i)=>{const p=hutPL.get(i);return{n:h.n,a:h.a,e:h.e,ap:h.ap,hrs:h.hrs,ph:h.ph,note:h.note,x:h.x,z:h.z,i,v:p?p.v:null,walk:p?p.walk:null}});
 const dpLifts=liftObjs.map(o=>o.L),dpRuns=runs.map(o=>o.r);
 // the same rules as route(): live reading for that day when there is one, else the season calendar and liftHM's hours
 function liftState(li,day){const L=liftObjs[li].L,lv=liveLift(li,day),H=liftHM(L,day);
  return{open:!!(lv?lv.open:liftOpen(L,day)),os:lv&&lv.from?lv.from:H.os,cs:lv&&lv.to?lv.to:H.cs,last:lv&&lv.to?fmtT(lv.to/3600):H.c,liveClosed:!!(lv&&!lv.open&&liftOpen(L,day))}}   // liveClosed: a live closure of a lift the calendar has open (the plan's 'shorter day' line names it)
 function runOpenDay(ri,day){const lv=liveRun(ri,day);return lv?!!lv.open:runOpen(runs[ri],day)}
 function ctx(o={}){const N=italyNow(),day=o.day??N.day,mid=SEASON0+day*864e5,date=new Date(mid).toISOString().slice(0,10);
  const dayStartMs=mid-tzOff(mid+12*36e5)*36e5;
  let cond=o.conditions;if(cond===undefined){try{cond=window.Conditions?window.Conditions.state():null}catch(e){cond=null}}
  if(o.conditions===undefined&&cond&&cond.allowOffPiste===true&&!offGate(date,null).ok)cond=Object.assign({},cond,{allowOffPiste:false,snowTable:null});   // a day the bulletin doesn't cover
  let extra=null;try{const b=window.Conditions&&window.Conditions.brief&&window.Conditions.brief(),f=b&&b.wx&&b.wx.facts&&b.wx.facts.top;if(f)extra={hs24:f.hs24,hs48:f.hs48,hs72:f.hs72}}catch(e){}
  const P=()=>window.__wx&&window.__wx.state&&window.__wx.state.P;
  return{V,adj,liftV,runV,lifts:dpLifts,runs:dpRuns,facts:RF?RF.facts:null,huts:dpHuts,liftState,runOpen:runOpenDay,route,day,date,dayStartMs,now:o.now??Date.now(),
   wx:o.wx!==undefined?o.wx:(x,z,alt,ms)=>{const p=P();if(!p||!WxPoint.covers(p,ms))return null;const [lat,lon]=unLL(x,z);return WxPoint.at(p,{lat,lon,alt,t:ms})},
   conditions:cond,SnowRules,snowExtra:extra,gear:Avalanche.GEAR,guide:Avalanche.GUIDE,slug:REG.slug,treeline:SnowRules.TREELINE[REG.slug]||2000,_dp:CACHE}}
 // Off-piste gate for a plan's day (fails closed). Conditions.state() answers for the bulletin's ski day; a plan for any
 // other day gets nothing from it. In ?dev=1&cond= fixture mode Conditions' "now" is the fixture's day: the phone's ski
 // day (today, tomorrow after 17:00) is mapped onto it, so a plan for today counts as the fixture's day.
 // level: the plan's (effective) level. Returns {ok, st, why}.
 function offGate(date,level){let st=null;try{st=window.Conditions?window.Conditions.state():null}catch(e){st=null}
  const no=why=>({ok:false,st,why});
  if(level&&level!=='advanced_plus')return no('Off-piste ideas are for Advanced Plus only.');
  if(typeof apAccepted==='function'&&apAccepted()!==true)return no('Accept the Advanced Plus rules first.');
  if(!st)return no('No current avalanche bulletin.');
  try{if(window.Conditions.area&&window.Conditions.area()!==REG.slug)return no('No current avalanche bulletin for this area.')}catch(e){return no('No current avalanche bulletin.')}
  if(st.noSuggest)return no(`Avalanche danger is level ${st.danger}: no off-piste ideas anywhere.`);
  if(!st.current)return no('No current avalanche bulletin.');
  if(!st.rated)return no('The bulletin has no danger rating for part of this area: no off-piste ideas.');
  if(!st.rider)return no(typeof mySkill==='function'&&mySkill()!=='advanced_plus'?'Off-piste ideas need Advanced Plus as the level in your profile.':'Accept the Advanced Plus rules first.');
  if(st.allowOffPiste!==true)return no('No current avalanche bulletin.');
  if(date){let d=date;try{const mine=Avalanche.skiDay(Date.now(),REG.tz),shift=Math.round((Date.parse(st.skiDay)-Date.parse(mine))/864e5);d=Avalanche.addDay(date,shift)}catch(e){return no('No current avalanche bulletin.')}
   if(!st.bulletinDay||d!==st.bulletinDay){let today='';try{today=Avalanche.skiDay(Date.now(),REG.tz)}catch(e){}
    const bd=st.bulletinDay&&Avalanche.addDay(st.bulletinDay,-Math.round((Date.parse(st.skiDay)-Date.parse(today))/864e5));
    return no(bd===today?'The avalanche bulletin covers today only.':bd?`The avalanche bulletin covers ${new Date(bd+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})} only.`:'No current avalanche bulletin.')}}
  return{ok:true,st}}
 const CACHE={desc:new Map(),fit:null};   // descents per lift top: kept across plans (cleared when live status changes the day's closures)
 let liveAt=0;const fresh=()=>{if(LIVE.at!==liveAt){liveAt=LIVE.at;CACHE.desc.clear()}};
 window.__dayplan={DayPlan,ctx,plan:(a,o)=>{fresh();return DayPlan.planDay(a,ctx(o))},replan:(p,s,o)=>{fresh();return DayPlan.replan(p,s,ctx(o))},check:(p,s,o)=>DayPlan.check(p,s,ctx(o)),
  liftsFor:(level,o,opt)=>DayPlan.liftsFor(level,ctx(o),opt),offGate,
  places:()=>PL.map((p,i)=>({i,n:p.n,g:p.g,v:p.v,lift:p.lift,liftB:p.liftB,hut:p.hut}))}}
