// ---------- turn-by-turn guidance: spoken cues (AirPods) + Apple Watch ----------
// Inlined into template.html by pipeline/assemble.py (placeholder /*__NAV__*/), after ui.js, sharing the map's scope
// (V, runs, liftObjs, route(), near(), nearestV(), drawRoute(), routeFocus(), LL …); ui.js is a block, so its GPS state
// is read through window.__gps.
//
// While directions are shown, the route is turned into manoeuvres at each decision point (leaving one run for another,
// forks, joins, boarding / leaving a lift, stops, arrival). GPS progress along the route fires each cue once:
//   * advance cue "In 30 metres, fork left onto run 12, Spinale": fired when the distance to the manoeuvre drops below
//     the lead distance = max(30 m, 6 s at current speed), capped at 160 m. The spoken distance is the real distance,
//     rounded (10 m steps under 100 m, then 50 m, then 0.1 km).
//   * short "now" cue at the point ("Now fork left"), when within max(10 m, 2 s at current speed).
// Progress only moves forward (GPS jitter can't re-fire a cue). Leaving the route by more than ~60 m (pistes are wide)
// for 3 fixes and 8 s says "Off route" once and re-routes to the current destination (at most every 20 s).
// Voice: native AVSpeechSynthesizer with music ducking in the iOS app (NavVoice plugin, keeps talking screen-locked
// thanks to the audio + location background modes), speechSynthesis on the website. Watch: WatchBridge plugin.
//
// Watch message format (one dictionary, sent with WCSession updateApplicationContext + sendMessage when reachable):
//   {type:'nav', active:true, icon:'fork-left', text:'Fork left onto 12 Spinale', distance_m:30, cue:'ahead', seq:7}
//   {type:'nav', active:false, seq:8}
//   seq rises with every message; sid is random per app launch (the watch resets its seq check when sid changes).
//   icon: straight | turn-left | turn-right | fork-left | fork-right | keep-left | keep-right | lift | lift-off | walk | bus | stop | arrive | off-route
//   distance_m: metres to the manoeuvre (integer, -1 unknown).  cue: 'ahead' | 'now' | 'arrive' | 'off' | '' (non-empty = tap the wrist)
const NAV_VOICE_KEY='urc_nav_voice';
const NAV_NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const NAVP=NAV_NATIVE&&window.Capacitor.Plugins||{};
const nav={on:false,legs:null,P:[],cum:[],man:[],prog:0,engaged:false,off:false,offN:0,offT0:0,lastReroute:0,spd:0,last:null,
 voice:(()=>{try{return localStorage.getItem(NAV_VOICE_KEY)!=='off'}catch(e){return true}})(),
 seq:0,sid:Math.floor(Math.random()*1e9),lastSent:{t:0,d:-99,key:''},watchId:null,webId:null,arrivedT:0,log:[],day:0,mode:'fast',destName:''};

// ---------- geometry helpers (x east, z south, metres) ----------
const navBear=(a,b)=>{const t=Math.atan2(b.x-a.x,-(b.z-a.z))*180/Math.PI;return(t+360)%360};
const navRel=(b0,b1)=>{let d=b1-b0;while(d>180)d-=360;while(d<=-180)d+=360;return d}; // + = clockwise = right
function navAt(s){const P=nav.P,c=nav.cum;if(s<=0)return P[0];if(s>=c[c.length-1])return P[P.length-1];let lo=0,hi=c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<=s)lo=m;else hi=m}
 const f=(s-c[lo])/Math.max(1e-6,c[hi]-c[lo]);return{x:P[lo].x+(P[hi].x-P[lo].x)*f,z:P[lo].z+(P[hi].z-P[lo].z)*f}}
// bearing of a run 45 m onward from its vertex k
function navRunBear(ri,k){const sp=runs[ri].sp;let d=0,j=k;while(j<sp.length-1&&d<45){d+=Math.hypot(sp[j+1].x-sp[j].x,sp[j+1].z-sp[j].z);j++}return d<25?null:navBear(sp[k],sp[j])}
const navRunLeft=(ri,k)=>{const sp=runs[ri].sp;let d=0;for(let j=k;j<sp.length-1;j++)d+=Math.hypot(sp[j+1].x-sp[j].x,sp[j+1].z-sp[j].z);return d};

// ---------- words ----------
const navRunSay=o=>o.r.n?(o.r.no?`run ${o.r.no}, ${o.r.n}`:o.r.n):'';
const navLiftSay=L=>L.n+(/cabinovia|gondola|seggiovia|chair|express$|railway/i.test(L.n)?'':L.t==='g'?' gondola':L.t==='s'?' drag lift':L.t==='t'?' rack railway':' chairlift');
const navRunShort=o=>o.r.n?(o.r.no?`${o.r.no} ${o.r.n}`:o.r.n):'';
function navDistSay(m){if(units.d==='i'){const f=m*FT;if(f>=1000){const mi=m/1609.34;return mi<.95?(Math.round(mi*4)/4===.5?'half a mile':Math.round(mi*4)/4===.75?'three quarters of a mile':'a quarter of a mile'):(Math.round(mi*10)/10).toString().replace(/\.0$/,'')+(mi<1.05?' mile':' miles')}return(f>=600?Math.round(f/100)*100:Math.max(30,Math.round(f/10)*10))+' feet'}
 if(m>=1000)return(Math.round(m/100)/10).toString().replace(/\.0$/,'')+' kilometres';if(m>=200)return Math.round(m/50)*50+' metres';return Math.max(10,Math.round(m/10)*10)+' metres'}
const navDistShort=m=>uLen(m,true);
const navCap=s=>s.charAt(0).toUpperCase()+s.slice(1);

// ---------- route → polyline with tags ----------
// legs: [{path:[{v,e,from}], src, dst, name, last}] (path from route()). Each point carries the edge that arrives at it.
function navBuild(legs){const P=[],legEnd=[];const add=(x,z,tag)=>{const q=P[P.length-1];if(q&&Math.hypot(q.x-x,q.z-z)<.5){if(tag.v!=null&&q.v==null)q.v=tag.v;return}P.push(Object.assign({x,z},tag))};
 legs.forEach((L,li)=>{if(!P.length){if(L.from)add(L.from.x,L.from.z,{kind:'start',leg:li});add(V[L.src].x,V[L.src].z,{kind:L.from?'link':'start',v:L.src,leg:li})}
  L.path.forEach(s=>{const e=s.e;if(e.kind==='lift'){const p=e.dn?[...liftObjs[e.ref].path].reverse():liftObjs[e.ref].path;add(p[0].x,p[0].z,{kind:'walk',leg:li});for(let i=1;i<p.length;i++)add(p[i].x,p[i].z,{kind:'lift',ref:e.ref,dn:!!e.dn,leg:li});P[P.length-1].v=s.v}
   else add(V[s.v].x,V[s.v].z,{kind:e.kind,ref:e.ref,v:s.v,leg:li})});legEnd.push(P.length-1)});
 const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z));
 nav.P=P;nav.cum=cum;
 // segments: what you're on between decision points
 const ident=q=>{if(q.kind==='run'){const o=runs[q.ref];return o.r.n&&!isShared(o.r)?'run:'+runKey(o.r):'run:~'}if(q.kind==='lift')return'lift:'+q.ref+(q.dn?':dn':'');if(q.kind==='bus')return'bus';if(q.kind==='walk')return'walk';return null};
 let segs=[];for(let i=1;i<P.length;i++){const id=ident(P[i]);if(id==null)continue;const g=segs[segs.length-1];
  if(g&&g.id===id&&g.leg===P[i].leg){g.i1=i;continue}segs.push({id,i0:i-1,i1:i,leg:P[i].leg,kind:P[i].kind,ref:P[i].ref,dn:P[i].dn})}
 const segLen=g=>cum[g.i1]-cum[g.i0];
 // short walks between ski stretches and short unnamed connectors between named runs are just links
 segs=segs.filter((g,k)=>{const a=segs[k-1],b=segs[k+1];if(g.kind==='walk'&&segLen(g)<60&&a&&b&&a.kind==='run'&&b.kind==='run')return false;
  if(g.id==='run:~'&&a&&b&&a.kind==='run'&&b.kind==='run'&&a.id!=='run:~'&&b.id!=='run:~'&&(segLen(g)<100||a.id===b.id))return false;return true});
 // re-merge neighbours that became adjacent with the same ident
 const sg=[];segs.forEach(g=>{const p=sg[sg.length-1];if(p&&p.id===g.id&&p.leg===g.leg)p.i1=g.i1;else sg.push(Object.assign({},g))});
 const man=[];
 const M=(i,o)=>man.push(Object.assign({i,at:cum[i],ann:false,now:false,done:false},o));
 for(let k=0;k<sg.length;k++){const A=sg[k-1],B=sg[k],Bn=sg[k+1];
  if(B.kind==='lift'){const L=liftObjs[B.ref].L;M(B.i0,{icon:'lift',say:`take the ${navLiftSay(L)}`,short:`Take ${L.n}`,nowSay:'board the lift'});
   const after=Bn&&Bn.kind==='run'?runs[Bn.ref]:null;let tail='',tailS='';
   if(after&&after.r.n){const b0=navBear(P[Math.max(B.i0,B.i1-3)],P[B.i1]),b1=navBear(navAt(cum[B.i1]),navAt(cum[B.i1]+60)),r=navRel(b0,b1);
    tail=`, then take ${navRunSay(after)}${r<-60?' to the left':r>60?' to the right':''}`;tailS=` → ${navRunShort(after)}`}
   const end=B.dn?'bottom':'top';M(B.i1,{icon:'lift-off',say:`get off at the ${end}`+tail,short:`Get off at ${end}`+tailS,nowSay:'get off',dn:B.dn});continue}
  if(B.kind==='bus'){M(B.i0,{icon:'bus',say:'take the ski bus',short:'Ski bus',nowSay:'take the ski bus'});continue}
  if(B.kind==='walk'){if(segLen(B)>=100){const nx=Bn&&Bn.leg===B.leg?(Bn.kind==='lift'?liftObjs[Bn.ref].L.n:Bn.kind==='bus'?'the ski bus':''):legs[B.leg].name,v=A&&A.kind==='run'?'leave the piste and walk':'walk';
   M(B.i0,{icon:'walk',say:nx?`${v} to ${nx}`:v,short:'Walk'+(nx?' to '+nx.replace(/^the /,''):''),nowSay:v})}continue}
  if(B.kind==='run'&&A&&A.kind==='run'){const m=navSkiTurn(A,B);if(m)M(m.i,m)}}
 // stops and arrival
 legs.forEach((L,li)=>{const i=legEnd[li];M(i,L.last?{leg:li,icon:'arrive',say:`you have arrived at ${L.name}`,short:'Arrived',arrive:true}:{leg:li,icon:'stop',say:`you have reached your stop, ${L.name}`,short:'Stop: '+L.name,stop:true})});
 man.sort((a,b)=>a.at-b.at);
 for(let k=man.length-1;k>0;k--){const a=man[k-1],b=man[k];if(a.icon==='lift-off'&&(b.arrive||b.stop)&&b.at-a.at<45){b.aheadSay=`get off at the ${a.dn?'bottom':'top'}, that's ${legs[b.leg].name}`;man.splice(k-1,1)}}
 // join manoeuvres that come close together into one announcement ("…, then take the …")
 for(let k=0;k<man.length-1;k++){const a=man[k],b=man[k+1];if(b.at-a.at<45&&!a.arrive&&!b.arrive){a.then=b}}
 nav.man=man;nav.segs=sg;return man}

// A ski → ski transition (A's run ends or we leave it for B). Returns a manoeuvre or null.
function navSkiTurn(A,B){const P=nav.P,cum=nav.cum;const ia=A.i1,q=P[ia];const oB=runs[B.ref];
 const at=cum[ia],b0=navBear(navAt(at-40),navAt(at)),b1=navBear(navAt(at),navAt(at+45)),rel=navRel(b0,b1);
 // other ways on: runs passing within 25 m that continue downhill ≥ 40 m (including the run we're leaving)
 const best=new Map();near(q.x,q.z,25).forEach(([id,d])=>{const inf=V[id].info;if(inf.run==null)return;const c=best.get(inf.run);if(!c||d<c[1])best.set(inf.run,[inf.k,d])});
 const opts=[];best.forEach(([k],ri)=>{if(runs[ri].r.n&&oB.r.n&&runKey(runs[ri].r)===runKey(oB.r))return;if(navRunLeft(ri,k)<40)return;const b=navRunBear(ri,k);if(b==null)return;const r=navRel(b0,b);if(Math.abs(r)>120)return;
  if(Math.abs(navRel(b,b1))<20)return;if(opts.some(x=>Math.abs(x-r)<20))return;opts.push(r)});
 const name=navRunSay(oB),nameS=navRunShort(oB),onto=name?` onto ${name}`:'',ontoS=nameS?` onto ${nameS}`:'';
 const side=rel<0?'left':'right';let verb,icon;
 if(!opts.length){ // a join: only worth a cue if the new run has a name, or the direction changes a lot
  if(!name&&Math.abs(rel)<60)return null;
  if(Math.abs(rel)>=60){verb='turn '+side;icon='turn-'+side}else if(Math.abs(rel)>=30){verb='keep '+side;icon='keep-'+side}else{verb='continue straight';icon='straight'}}
 else{const all=[...opts,rel].sort((a,b)=>a-b),pos=all.indexOf(rel),gap=Math.min(...opts.map(o=>Math.abs(o-rel)));
  if(Math.abs(rel)>=60){verb='turn '+side;icon='turn-'+side}
  else if(pos>0&&pos<all.length-1||(Math.abs(rel)<12&&gap>35)){verb='continue straight';icon='straight'}
  else{const s=pos===0?'left':'right';if(gap<30){verb='keep '+s;icon='keep-'+s}else{verb='fork '+s;icon='fork-'+s}}}
 return{i:ia,icon,say:verb+onto,short:navCap(verb)+ontoS,nowSay:verb,opts:opts.length,quiet:!opts.length&&icon==='straight'}}

// ---------- voice ----------
function navSpeak(text){if(!nav.voice||!text||navigator.webdriver)return;text=navCap(text);
 if(NAVP.NavVoice){NAVP.NavVoice.speak({text,rate:0.52}).catch(()=>{});return}
 try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=1.05;if(speechSynthesis.speaking&&speechSynthesis.pending)speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function navHush(){try{if(NAVP.NavVoice)NAVP.NavVoice.stop().catch(()=>{});else if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}

// ---------- watch, Live Activity and Siri ----------
// Every state message goes to the Apple Watch app (WatchBridge) and to NavLive, which shows it as a Live Activity on the
// Lock Screen / Dynamic Island / Apple Watch Smart Stack (a cue makes it pop up) and keeps it for Siri ("next direction").
function navWatch(msg,force){const W=NAVP.WatchBridge,L=NAVP.NavLive;msg=Object.assign({type:'nav'},msg,{seq:++nav.seq,sid:nav.sid});nav.lastMsg=msg;
 if(window.__navWatchLog)window.__navWatchLog.push(msg);if(L)L.update(Object.assign({dest:nav.destName||''},msg)).catch(()=>{});if(!W)return;W.send(msg).catch(()=>{})}
// Siri commands (SiriIntents.swift -> NavLive 'command' event): stop, repeat the next direction, voice on / off.
function navCommand(cmd){if(cmd==='stop'){if(nav.on)navStop(true)}
 else if(cmd==='repeat'){const m=nav.on&&navNext();if(!m)return;const d=Math.max(0,m.at-nav.prog),v=nav.voice;nav.voice=true;navSpeak(nav.off?'off route, finding a new way':m.arrive||d<=10?m.say:`in ${navDistSay(d)}, ${m.say}`);nav.voice=v}
 else if(cmd==='voice-on'||cmd==='voice-off')navSetVoice(cmd==='voice-on')}
if(NAVP.NavLive&&NAVP.NavLive.addListener)NAVP.NavLive.addListener('command',e=>navCommand(e&&e.cmd));
function navPushState(cue){const m=navNext();if(!m){return}const d=Math.max(0,Math.round(m.at-nav.prog));const key=m.icon+'|'+m.short+'|'+(nav.off?'off':'');const now=Date.now();
 if(!cue&&key===nav.lastSent.key&&(Math.abs(d-nav.lastSent.d)<5||now-nav.lastSent.t<1000))return;nav.lastSent={t:now,d,key};
 navWatch(nav.off?{active:true,icon:'off-route',text:'Off route',distance_m:-1,cue:cue||''}:{active:true,icon:m.icon,text:m.short,distance_m:d,cue:cue||''})}

// ---------- cues ----------
const navNext=()=>nav.man.find(m=>!m.done);
function navCue(kind,m,text,dist){nav.log.push({t:nav.last?nav.last.t:Date.now(),kind,at:m?Math.round(m.at):null,text:navCap(text),dist:dist==null?null:Math.round(dist),spd:+nav.spd.toFixed(1),prog:Math.round(nav.prog),icon:m&&m.icon});navSpeak(text)}
// lead = max(30 m, 6 s ahead) ≤ 160 m, plus half a GPS interval so a slow fix rate doesn't make the cue late
function navTick(){const sp=nav.spd,lead=Math.min(160,Math.max(30,sp*6))+sp*Math.min(3,nav.fixDt||1)*.5,nowD=Math.max(10,sp*2);
 for(const m of nav.man){if(m.done)continue;const d=m.at-nav.prog;
  if(m.arrive||m.stop){if(d<=Math.max(20,nowD)){m.done=m.ann=m.now=true;navCue(m.arrive?'arrive':'stop',m,m.say,d);navWatch({active:true,icon:m.icon,text:m.short,distance_m:0,cue:'arrive'});if(m.arrive){nav.arrivedT=Date.now();setTimeout(()=>{if(nav.on&&nav.arrivedT)navStop(true)},8000)}continue}
   if(!m.ann&&d<=lead&&(m.stop||m.aheadSay)){m.ann=true;navCue('ahead',m,`in ${navDistSay(d)}, ${m.aheadSay||m.say}`,d);navPushState('ahead')}break}
  if(d<-nowD){m.done=true;continue}
  if(!m.now&&d<=nowD&&m.quiet&&m.ann){m.now=m.done=true;continue}
  if(!m.now&&d<=nowD){m.now=m.ann=true;const tx=m.annT?'now '+(m.nowSay||m.say):m.say+(m.then?', then '+m.then.say:'');if(m.then&&!m.annT)m.then.annT=true;m.annT=true;navCue('now',m,tx,d);navPushState('now');m.done=true;continue}
  if(!m.ann&&d<=lead){m.ann=true;m.annT=true;let tx=`in ${navDistSay(d)}, ${m.say}`;if(m.then){tx+=`, then ${m.then.say}`;m.then.annT=true;m.then.ann=true}navCue('ahead',m,tx,d);navPushState('ahead')}
  break}
 navPushState('');navStatus()}

// ---------- progress along the route ----------
// nearest point of the route between s0 and s1; with `expect`, points far from where we expect to be cost extra, so a
// lift line or another stretch of the route passing close by doesn't steal the position
function navProject(x,z,s0,s1,expect,slack){const P=nav.P,c=nav.cum;let best=null;for(let i=1;i<P.length;i++){if(c[i]<s0||c[i-1]>s1)continue;const a=P[i-1],b=P[i],dx=b.x-a.x,dz=b.z-a.z,L2=dx*dx+dz*dz||1e-6;
  let f=((x-a.x)*dx+(z-a.z)*dz)/L2;f=Math.max(0,Math.min(1,f));const px=a.x+dx*f,pz=a.z+dz*f,d=Math.hypot(x-px,z-pz),sv=c[i-1]+f*Math.sqrt(L2),k=d+(expect==null?0:.5*Math.max(0,Math.abs(sv-expect)-slack));if(!best||k<best.k)best={d,s:sv,k}}return best}
// one GPS fix in map metres. t: ms. speed: m/s if the device gives one.
function navFix(x,z,acc,speed,t){if(!nav.on||!nav.P.length)return;t=t||Date.now();acc=acc||15;if(acc>80)return;
 const L=nav.last,dev=speed!=null&&speed>=0&&isFinite(speed)?Math.min(speed,40):null;
 if(dev!=null)nav.devSpd=nav.devSpd==null?dev:nav.devSpd*.4+dev*.6;
 const dt=L?Math.max(.2,(t-L.t)/1000):1;nav.last={x,z,t};nav.fixDt=nav.fixDt?nav.fixDt*.7+Math.min(dt,5)*.3:dt;
 const tol=Math.max(60,Math.min(acc,60)*1.5),ahead=Math.max(250,nav.spd*dt*3+150);
 let pr=navProject(x,z,nav.prog-60,nav.prog+ahead,nav.sf==null?null:nav.sf+nav.vs*dt,25+10*dt);
 if(!pr||pr.d>tol){const g=navProject(x,z,nav.prog,1e12);if(g&&g.d<=Math.min(tol,40))pr=g} // rejoined further along (took a shortcut)
 if(pr&&pr.d<=tol){if(!nav.engaged){nav.engaged=true}
  if(nav.off){nav.off=false;navCue('back',null,'back on route',null);}
  // progress: predict with speed, correct halfway to the measurement (smooths jitter without lagging at speed)
  // (alpha-beta filter on distance along the route; its rate is the speed when the phone doesn't report one)
  const pred=nav.sf==null?pr.s:nav.sf+nav.vs*dt,r=pr.s-pred;
  if(nav.sf==null||Math.abs(r)>60)nav.sf=pr.s;else{nav.sf=pred+.5*r;nav.vs=Math.max(0,Math.min(40,nav.vs+.2*r/dt))}
  nav.spd=dev!=null?nav.devSpd:nav.vs;
  nav.offN=0;nav.prog=Math.max(nav.prog-15,nav.sf);
  navTick();return}
 // not near the route
 if(!nav.engaged){navStatus('Get to the start of the route to begin guidance.');return}
 if(!nav.offN)nav.offT0=t;nav.offN++;
 if(nav.offN>=3&&t-nav.offT0>=8000){if(!nav.off){nav.off=true;navCue('off',null,'off route',null);navPushState('off')}
  if(t-nav.lastReroute>=20000){nav.lastReroute=t;navReroute(x,z)}}
 navStatus()}

// ---------- re-route from where you are to the current leg's destination ----------
function navReroute(x,z){const legs=nav.legs;if(!legs)return;const ix=nav.cum.findIndex(c=>c>=nav.prog),li=Math.min(legs.length-1,(nav.P[ix<0?nav.P.length-1:ix]||{}).leg||0);
 const leg=legs[li],src=nearestV(x,z)[0];const N=italyNow(),t0=N.h*3600;
 let R=route(src,leg.dst,t0,nav.day,nav.mode,false,nav.opt)||route(src,leg.dst,t0,nav.day,nav.mode,true,nav.opt);if(!R)return;
 const nl=[Object.assign({},leg,{path:R.path,src,from:{x,z}}),...legs.slice(li+1)];const keep=nav.last;navLoad(nl);nav.last=keep;nav.off=false;nav.engaged=true;
 navCue('reroute',null,'new route found',null);
 if(nav.onReroute){nav.onReroute(nl);navTick();return}
 const pts=navDrawPts(nl);if(typeof drawRoute==='function'){drawRoute(pts);const fR=new Set(),fL=new Set();nl.forEach(L=>L.path.forEach(s=>{if(s.e.kind==='run')fR.add(s.e.ref);else if(s.e.kind==='lift')fL.add(s.e.ref)}));routeFocus(fR,fL);if(lastRoute)lastRoute.pts=pts;if(typeof mapInvalidate==='function')mapInvalidate()}
 navTick()}
function navDrawPts(legs){const pts=[{x:V[legs[0].src].x,y:V[legs[0].src].y,z:V[legs[0].src].z}];legs.forEach(L=>L.path.forEach(s=>{const e=s.e,a=V[s.from],b=V[s.v];
 if(e.kind==='lift')(e.dn?[...liftObjs[e.ref].path].reverse():liftObjs[e.ref].path).forEach(q=>pts.push({x:q.x,y:q.y-2.4,z:q.z,air:1,lift:1}));else if(e.kind==='bus')pts.push({x:a.x,y:a.y,z:a.z,bus:1},{x:b.x,y:b.y,z:b.z,bus:1});else pts.push({x:b.x,y:b.y,z:b.z,k:e.k||'B'})}));return pts}

// ---------- location feed (the app's one shared watcher, geoSub in strava.js, so it keeps running screen-locked in the app) ----------
function navWatchStart(){if(nav.watchId!=null)return;nav.watchId='hub';
 geoSub('nav',{filter:3,msg:'Directions are on.'},(p,err)=>{if(err||!p)return;const [x,z]=LL(p.lat,p.lon);navFix(x,z,p.acc,p.speed,p.t)})}
function navWatchStop(){if(nav.watchId!=null){geoUnsub('nav');nav.watchId=null}}

// ---------- lifecycle ----------
function navLoad(legs){nav.legs=legs;navBuild(legs);nav.prog=0;nav.offN=0;nav.off=false;nav.arrivedT=0;nav.last=null;nav.sf=null;nav.vs=0;nav.devSpd=null;nav.fixDt=0}
// Called by findRoute() with the route it just drew (and by the Day Planner's "Start day", which passes routeOpt {runOk}
// so a re-route off the plan stays on runs at the rider's level, and onReroute instead of drawing the yellow route).
// Called by findRoute() with the route it just drew. Guidance starts by itself if location is already on; otherwise the
// "Guide me" button starts it (so planning a route at home never asks for location or starts talking).
function navSetRoute(legs,opts){opts=opts||{};navStop(true);if(!legs||!legs.length){nav.legs=null;navBar();return}legs.forEach((L,i)=>L.last=i===legs.length-1);
 nav.day=opts.day||0;nav.mode=opts.mode||'fast';nav.destName=opts.dest||'';nav.opt=opts.routeOpt||null;nav.onReroute=opts.onReroute||null;navLoad(legs);navBar();
 const G=window.__gps,auto=opts.auto!=null?opts.auto:!!(G&&G.on&&G.inside);if(auto)navStart()}
function navStart(){if(!nav.legs)return;nav.on=true;nav.engaged=false;navLoad(nav.legs);navUnlockVoice();
 const first=nav.segs.find(g=>g.kind==='run'&&g.id!=='run:~'),m=navNext();
 let intro='directions on';if(nav.segs[0]&&nav.segs[0].kind==='run'&&first===nav.segs[0]&&!(m&&m.at<=160)){const o=runs[first.ref];intro+=`. Follow ${navRunSay(o)}`+(m?` for ${navDistSay(m.at)}`:'')}
 let folded=null;
 if(m&&!m.arrive&&m.at<=160){folded=m;intro+=`. ${m.at>10?`In ${navDistSay(m.at)}, ${m.say}`:navCap(m.say)}`+(m.then?`, then ${m.then.say}`:'');m.ann=m.annT=true;if(m.then)m.then.ann=m.then.annT=true;if(m.at<=10)m.now=m.done=true}
 else if(m&&!m.arrive&&!(nav.segs[0]&&nav.segs[0].kind==='run'&&first===nav.segs[0]))intro+=`. In ${navDistSay(m.at)}, ${m.say}`;
 navCue('start',folded,intro,folded?folded.at:null);navWatchStart();navPushState('');navBar();navStatus()}
function navStop(keepRoute){const was=nav.on;nav.on=false;navWatchStop();navHush();if(was||nav.lastMsg&&nav.lastMsg.active)navWatch({active:false});nav.arrivedT=0;if(!keepRoute){nav.legs=null;nav.man=[];nav.P=[]}navBar()}
function navUnlockVoice(){try{if(!NAVP.NavVoice&&window.speechSynthesis&&nav.voice&&!navigator.webdriver){const u=new SpeechSynthesisUtterance('');speechSynthesis.speak(u)}}catch(e){}}
function navSetVoice(on){nav.voice=on;try{localStorage.setItem(NAV_VOICE_KEY,on?'on':'off')}catch(e){}if(!on)navHush();navBar()}

// ---------- UI: a small bar under the route summary ----------
(()=>{const s=document.createElement('style');s.textContent='#navBar{margin:8px 0 4px;padding:8px 10px;border-radius:12px;background:#eef4fa}#navBar .row button{border-radius:20px;font-size:14px;padding:0 10px;min-height:36px}#navBar .row button.on{background:var(--accent);color:#fff}#navNext{font-size:14px;line-height:1.3;margin:0 0 6px;font-weight:600}#navNext span{font-weight:400;opacity:.75}';document.head.appendChild(s)})();
function navBar(){const out=$('rOut');if(!out)return;let b=$('navBar');if(!nav.legs){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.id='navBar';const sum=$('rsum');const note=sum&&sum.nextElementSibling;if(note&&note.parentNode===out)out.insertBefore(b,note.nextSibling);else out.prepend(b)}
 b.innerHTML=`<p id="navNext"></p><div class="row"><button id="navGo" class="${nav.on?'on':''}">${nav.on?'Stop guiding':'Guide me'}</button><button id="navVoice" class="${nav.voice?'on':''}" aria-pressed="${nav.voice}">${nav.voice?'Voice on':'Voice off'}</button></div>`;
 $('navGo').onclick=()=>{if(nav.on)navStop(true);else navStart()};$('navVoice').onclick=()=>navSetVoice(!nav.voice);navStatus()}
function navStatus(msg){const el=$('navNext');if(!el)return;if(!nav.on){el.innerHTML=`Turn-by-turn: ${nav.man.length} cue${nav.man.length===1?'':'s'} on this route<span> · spoken${NAVP.WatchBridge?' and on your Apple Watch':''}</span>`;return}
 if(msg){el.innerHTML=msg;return}if(nav.off){el.innerHTML='Off route<span> · finding a new way</span>';return}
 const m=navNext();el.innerHTML=m?`${m.short}<span> · ${nav.engaged?navDistShort(Math.max(0,m.at-nav.prog)):'waiting for GPS on the route'}</span>`:'Arrived'}

window.__nav={nav,navFix,navCommand,navStart,navStop,navSetRoute,navSetVoice,manoeuvres:()=>nav.man.map(m=>({at:Math.round(m.at),icon:m.icon,say:m.say,short:m.short,opts:m.opts})),
 pointAt:s=>navAt(s),kindAt:s=>{const c=nav.cum;let i=c.findIndex(v=>v>=s);if(i<1)i=1;return(nav.P[i]||{}).kind},length:()=>nav.cum.length?nav.cum[nav.cum.length-1]:0,log:()=>nav.log};
