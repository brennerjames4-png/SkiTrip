// ---------- Strava: auto-record ski days and send them to Strava ----------
// Inlined into template.html by pipeline/assemble.py (placeholder /*__STRAVA__*/, after skiday.js and plan.js), so it
// shares the map's scope (LL, inside, hAt, G, D, REG, tzOff, SEASON0, SEASON_N) and plan.js's (api, postNative, authed, lsGet/lsSet, NAT, esc).
//
//  Connect:  Account › Connect with Strava -> trip API strava_start (signed state) -> Strava authorize page
//            -> strava-callback.html (website: back to the map; app: the SkiTrip URL scheme) -> strava_connect.
//            Tokens stay on the server; this page only learns the athlete's name.
//  Record:   with "Auto-record ski days" on, one shared location watcher (geoSub) feeds SkiDay.recorder: it arms from
//            07:30, starts on your first lift ride or run, keeps the track on this phone (survives restarts) and ends
//            the day when you leave the area, stop for 90 minutes, at 18:00, or when you tap Finish.
//  Send:     the finished day becomes a gzipped GPX -> strava_upload (AlpineSki / Snowboard from your profile), retried
//            when offline; the server makes sure a day is never sent twice.
// Strava's API takes finished activities only (no live tracking), so the activity appears when the day ends.

// ---------- one location watcher for the whole app (location sharing + ski-day recording) ----------
// Every feature (the map's blue dot, location sharing, directions, ski-day recording) subscribes here instead of starting
// its own watcher, so the phone only ever runs one. Native: one watcher with the smallest distance filter anyone asked
// for; website: one watchPosition.
// Battery: each subscriber says how precise it needs to be (opt.acc). 'high' keeps the GPS chip on; 'low' asks for
// ~100 m fixes, which iOS serves from Wi-Fi and cell towers (needs the plugin patch in mobile/scripts/patch-plugins.mjs).
// The watcher runs at 'high' only while someone needs it. It keeps running with the screen locked only while a
// subscriber that gives a background message (sharing, directions, recording) is on; the map alone is foreground-only.
const geoHub={subs:new Map(),id:null,key:'',chain:Promise.resolve(),want:null};
const BGeo=()=>NAT&&window.Capacitor.Plugins.BackgroundGeolocation;
function geoSub(name,opt,cb){geoHub.subs.set(name,{opt,cb});geoApply()}
function geoUnsub(name){if(geoHub.subs.delete(name))geoApply()}
function geoFix(p,err){for(const s of geoHub.subs.values()){try{s.cb(p,err)}catch(e){console.error(e)}}}
function geoApply(){const S=[...geoHub.subs.values()];
 const want=S.length?{filter:Math.min(...S.map(s=>s.opt.filter||10)),msg:[...new Set(S.map(s=>s.opt.msg).filter(Boolean))].join(' '),
  acc:S.some(s=>s.opt.acc!=='low')?'high':'low'}:null;
 const key=want?want.filter+'|'+want.msg+'|'+want.acc:'';if(key===geoHub.key)return;geoHub.key=key;geoHub.want=want;
 geoHub.chain=geoHub.chain.then(async()=>{const id=geoHub.id;geoHub.id=null;
  if(id!=null){if(BGeo())await BGeo().removeWatcher({id}).catch(()=>{});else navigator.geolocation.clearWatch(id)}
  if(!want)return;
  if(BGeo()){try{geoHub.id=await BGeo().addWatcher({...(want.msg?{backgroundMessage:want.msg,backgroundTitle:'SkiTrip'}:{}),requestPermissions:true,stale:false,distanceFilter:want.filter,accuracy:want.acc},
    (loc,err)=>{if(err)geoFix(null,{code:err.code==='NOT_AUTHORIZED'?1:2,message:err.message});else if(loc)geoFix({lat:loc.latitude,lon:loc.longitude,acc:loc.accuracy,alt:loc.altitude,speed:loc.speed,heading:loc.bearing,t:loc.time||Date.now()})})}
   catch(e){geoFix(null,{code:2,message:e.message})}}
  else if('geolocation' in navigator)geoHub.id=navigator.geolocation.watchPosition(p=>{const c=p.coords;geoFix({lat:c.latitude,lon:c.longitude,acc:c.accuracy,alt:c.altitude,speed:c.speed,heading:c.heading,t:p.timestamp})},
   e=>geoFix(null,{code:e.code,message:e.message}),want.acc==='high'?{enableHighAccuracy:true,maximumAge:2000,timeout:30000}:{enableHighAccuracy:false,maximumAge:60000,timeout:60000});
  else geoFix(null,{code:2,message:'Location isn\'t available on this device.'})})}

// ---------- state ----------
const SV_SCHEME='io.github.brennerjames4png.skitrip';   // the app's URL scheme (Info.plist CFBundleURLTypes)
const STRAVA_ASSETS=false;   // set true once Strava's official button + logo files are in static/icons/strava/ (connect.svg, powered.svg)
const SVK='urc_strava',SAK='urc_ski_auto',SSK=RKEY('urc_ski_state'),SDK='urc_ski_days',SK_CHUNK=250;   // recorder state per area (its anchor is local x/z); days global, each with its area
const sv={status:null,busy:false,err:''};
try{sv.status=JSON.parse(lsGet(SVK)||'null')}catch(e){}
const ski={ph:{k:'ski',a:null,at:Date.now(),lift:null},auto:lsGet(SAK)==='1',watch:'off',err:'',far:false,days:[],R:null,saved:0,lastOut:0,wakeUntil:0,wakeAt:null};
try{ski.days=JSON.parse(lsGet(SDK)||'[]')}catch(e){ski.days=[]}
const skiClock=ms=>{const d=new Date(ms+tzOff(ms)*36e5);return{day:d.toISOString().slice(0,10),h:d.getUTCHours()+d.getUTCMinutes()/60}};
const skInSeason=day=>{const i=Math.round((Date.parse(day+'T00:00:00Z')-SEASON0)/864e5);return i>=-3&&i<=SEASON_N+4};
const svOn=()=>!!(sv.status&&sv.status.configured&&sv.status.connected&&sv.status.can_upload);
const svBrowser=()=>NAT&&window.Capacitor.Plugins.Browser;
const svOpenExt=url=>{if(svBrowser())svBrowser().open({url}).catch(()=>{location.href=url});else window.open(url,'_blank','noopener')};

SkiDay.init({xy:LL,inside:inArea,runs:D.runs,lifts:D.lifts,towns:D.towns,clock:skiClock,name:REG.resortName||REG.name,resort:Object.fromEntries((REG.subAreas||[]).filter(s=>s.resort).map(s=>[s.name,s.resort])),
 venues:[...D.huts.map(h=>({n:h.n,x:h.x,z:h.z,ap:!!h.ap})),...SPOTS.filter(p=>/apres|bar|night|eat/.test(p.c||'')).map(p=>({n:p.n,x:p.x,z:p.z,ap:/apres|bar|night/.test(p.c)}))],
 elev:(x,z)=>x>G.x0&&x<G.x1&&-z>G.y0&&-z<G.y1?hAt(x,z):null});
SkiDay.setLevel(typeof mySkill==='function'?mySkill():'');
const skExpert=()=>typeof mySkill==='function'&&mySkill()==='advanced_plus';   // Advanced Plus (off-piste) riders

// ---------- persistence: recorder state + the day's points in chunks (only the newest chunk is rewritten) ----------
const skPtsKey=(tid,k)=>'urc_ski_p_'+tid+'_'+k;
function skSaveDays(){ski.days=ski.days.slice(-14);lsSet(SDK,JSON.stringify(ski.days))}
const skDayOf=tid=>ski.days.find(d=>d.id===tid);
function skSavePts(force){const R=ski.R;if(!R||R.s.mode!=='recording')return;const tid=R.s.track.id,P=R.s.pts;
 const from=force?0:Math.floor(Math.max(0,ski.saved-1)/SK_CHUNK);
 for(let k=from;k*SK_CHUNK<P.length;k++)lsSet(skPtsKey(tid,k),JSON.stringify(P.slice(k*SK_CHUNK,(k+1)*SK_CHUNK)));
 ski.saved=P.length;const d=skDayOf(tid);if(d){d.n=P.length;skSaveDays()}}
function skLoadPts(tid){const out=[];for(let k=0;k<400;k++){const c=lsGet(skPtsKey(tid,k));if(!c)break;try{out.push(...JSON.parse(c))}catch(e){break}}return out}
function skDropPts(tid){for(let k=0;k<400;k++){if(lsGet(skPtsKey(tid,k))==null)break;lsSet(skPtsKey(tid,k),null)}}
function skSaveState(){const R=ski.R;if(!R)return;const {pts,...s}=R.s;lsSet(SSK,JSON.stringify(s))}
function skRestore(){let s=null;try{s=JSON.parse(lsGet(SSK)||'null')}catch(e){}
 const pts=s&&s.mode==='recording'&&s.track?skLoadPts(s.track.id):[];
 ski.R=SkiDay.recorder(skiClock,s?{...s,pts}:{});ski.saved=pts.length;
 if(s&&s.mode==='recording'&&!pts.length)ski.R.reset()}

// ---------- recording ----------
function skNewId(day){const used=new Set(ski.days.map(d=>d.id));if(!used.has(day))return day;for(let i=2;i<99;i++)if(!used.has(day+'-'+i))return day+'-'+i;return day+'-99'}
function skOnStart(){const R=ski.R,tid=skNewId(R.s.track.day);R.s.track.id=tid;
 ski.days.push({id:tid,day:R.s.track.day,state:'recording',t0:R.s.track.t0,region:REG.slug,tz:REG.tz});skSaveDays();skSavePts(true);skSaveState();skiGeoUpdate();
 phSet('ski');showToast('Ski day started: SkiTrip is recording it. See it in Ski days.')}
function skiFinish(reason){const R=ski.R;if(!R||R.s.mode!=='recording')return null;const tid=R.s.track.id,d=skDayOf(tid)||{id:tid,day:R.s.track.day};
 skSavePts(true);const sum=SkiDay.summarize(R.s.pts);
 Object.assign(d,{state:!sum.runs?'empty':svOn()?'queued':'saved',reason,list:sum.list,stops:sum.stops,moving:sum.moving,name:sum.name,runs:sum.runs,vertical:sum.vertical,distance:sum.distance,top:sum.topSpeed,start:sum.start,end:sum.end,tries:0,next:0});
 if(!skDayOf(tid))ski.days.push(d);if(d.state!=='queued')skDropPts(tid);   // points are only kept to send to Strava
 R.reset();ski.saved=0;skSaveDays();skSaveState();skiGeoUpdate();
 showToast(sum.runs?`Ski day done (${reason}): ${sum.runs} run${sum.runs===1?'':'s'}.${d.state==='queued'?' Sending to Strava…':' See it in Ski days.'}`:'Ski day ended: no runs recorded.');
 if(sum.runs)skiSend(d);return d}
function skiDiscard(){const R=ski.R;if(!R||R.s.mode!=='recording')return;const tid=R.s.track.id;skDropPts(tid);ski.days=ski.days.filter(d=>d.id!==tid);R.reset();ski.saved=0;skSaveDays();skSaveState();skiGeoUpdate()}
// ---------- GPS while recording: precise when it matters, coarse (no GPS chip) when it can't change the day ----------
// 'ski'  : precise. Moving, or just arrived somewhere.
// 'still': coarse. Stopped long enough: 60 s by a lift's bottom station (the queue: next comes the lift), 6 min anywhere
//          else (8 for Advanced Plus), huts included: many top stations have a hut next door, and a pause of a few minutes at
//          the top usually means skiing again, while lunch or après lasts much longer. (Stops are named by summarize.)
// 'lift' : coarse while riding a lift, until 90 s before the top at the lift's own speed or once near its top station, so
//          the arrival and the run after it are precise.
// From 'still' it wakes onto a lift ('lift') or back to skiing ('ski') when any of these says you're moving again:
//   * the phone's motion chip (iPhone app, MotionWake plugin): within seconds of setting off, see mwOnAct below;
//   * a fix that has certainly moved: more than PH_WAKE m from where you stopped, and at least PH_WAKE_PAD m beyond the
//     fix's own error (rough Wi-Fi / phone-mast fixes up a mountain can be hundreds of metres out);
//   * a fix whose own speed (measured by the GPS, not from jumps between fixes) is above walking pace.
const PH_MOVE=30,PH_WAKE=80,PH_WAKE_PAD=40,PH_FAST=2.5;
function phSet(k,o){ski.ph=Object.assign({k,t:Date.now(),a:null,at:Date.now(),lift:null},o||{});skiGeoUpdate()}
function phLift(L,now){return L.eta>120?{until:now+(L.eta-90)*1000,top:L.top,max:now+(L.len/L.v)*1600+60e3,lid:L.id}:null}
function skiPhase(p){const now=Date.now(),[x,z]=LL(p.lat,p.lon),acc=p.acc||30,P=ski.ph;
 if(P.k==='ski'){if(acc>60)return;
  if(!P.a||Math.hypot(x-P.a[0],z-P.a[1])>PH_MOVE){P.a=[x,z];P.at=now}
  const L=SkiDay.liftAt(x,z,30);
  if(L){if(P.lift&&P.lift.id===L.id&&now-P.lift.t<60e3){if(L.s-P.lift.s>=40){const o=phLift(L,now);if(o){phSet('lift',o);return}}}else P.lift={id:L.id,s:L.s,t:now}}else P.lift=null;
  const wait=SkiDay.nearBottom(x,z)?60e3:skExpert()?480e3:360e3;
  if(now-P.at>=wait)phSet('still',{a:P.a})}
 else if(P.k==='still'){const a=P.a||[x,z],fast=p.speed!=null&&isFinite(p.speed)&&p.speed>=PH_FAST&&acc<=60;
  if(!fast&&Math.hypot(x-a[0],z-a[1])<=Math.max(PH_WAKE,acc+PH_WAKE_PAD))return;
  const L=SkiDay.liftAt(x,z,Math.max(60,acc)),L0=L&&SkiDay.liftAt(a[0],a[1],Math.max(80,acc)),o=L&&L0&&L0.id===L.id&&L.s-L0.s>=60?phLift(L,now):null;
  if(o)phSet('lift',o);else phSet('ski')}
 else if(P.k==='lift'){if(now>=P.until||now>=P.max||Math.hypot(x-P.top[0],z-P.top[1])<=Math.max(150,acc*1.2))phSet('ski')}}
// ---------- motion chip (iPhone app): precise GPS again the moment a stopped day gets moving ----------
// Listens only while the recording is 'still'. Walking (to the toilet, round the hut, to the lift in boots) doesn't wake
// it: the next thing after walking to the lift is the lift or the run, which does. Any other movement does: skiing and
// riding show up as automotive, cycling, running or unknown, depending on the phone. A high-confidence reading wakes it
// at once; a medium one needs a second moving reading within 30 s, so one jolt at the lunch table doesn't.
const mwPlugin=()=>NAT&&window.Capacitor.isPluginAvailable&&window.Capacitor.isPluginAvailable('MotionWake')?window.Capacitor.Plugins.MotionWake:null;
const mw={on:false,heard:false,last:0};
function mwOnAct(a){const R=ski.R;if(!R||R.s.mode!=='recording'||ski.ph.k!=='still'||!a)return;
 const moving=!a.stationary&&!a.walking&&(a.automotive||a.cycling||a.running||a.unknown),now=Date.now();
 if(!moving||a.confidence<1){mw.last=0;return}
 if(a.confidence>=2||(mw.last&&now-mw.last<=30e3)){mw.last=0;phSet('ski')}else mw.last=now}
function mwSync(){const M=mwPlugin();if(!M)return;const want=!!(ski.R&&ski.R.s.mode==='recording'&&ski.ph.k==='still');
 if(!mw.heard){mw.heard=true;M.addListener('activity',mwOnAct)}
 if(want===mw.on)return;mw.on=want;mw.last=0;(want?M.start():M.stop()).catch(()=>{})}
// Motion & Fitness permission: asked in the foreground (switching Auto-record on, or opening the app with it on), never
// from the background where iOS can't show the prompt. Without it recording still works on the GPS checks above.
function mwAsk(){const M=mwPlugin();if(M&&ski.auto&&!document.hidden)M.prepare().catch(()=>{})}
function skiOnFix(p,err){
 if(err){ski.err=err.code===1?(NAT?'Location permission is off. Turn on "Always" in Settings › SkiTrip › Location.':'Location permission is off for this site.'):'';renderStravaCard();return}
 ski.err='';const R=ski.R;if(!R||!isFinite(p.lat)||!isFinite(p.lon))return;
 // far from the ski area (home, the airport): stop watching until SkiTrip is opened again
 if(R.s.mode!=='recording'){const [x,z]=LL(p.lat,p.lon),dx=Math.max(G.x0-x,0,x-G.x1),dz=Math.max(G.y0+z,0,-z-G.y1);if(Math.hypot(dx,dz)>30000){ski.far=true;skiGeoUpdate();return}
  // waiting on coarse fixes: once you've moved SKI_WAKE_M, switch to precise fixes for a while so the first lift is seen
  const now=Date.now(),a=ski.wakeAt;if(!a||Math.hypot(x-a[0],z-a[1])>Math.max(SKI_WAKE_M,(p.acc||0)*1.5)){ski.wakeAt=[x,z];if(a){const was=now<ski.wakeUntil;ski.wakeUntil=now+SKI_WAKE_MS;if(!was)skiGeoUpdate()}}
  else if(ski.watch==='awake'&&now>=ski.wakeUntil)skiGeoUpdate()}
 const pt=[Math.round((p.t||Date.now())/1000),+p.lat.toFixed(6),+p.lon.toFixed(6),p.alt==null||!isFinite(p.alt)?null:Math.round(p.alt),p.acc==null?null:Math.round(p.acc),p.speed==null||p.speed<0?null:+(+p.speed).toFixed(1)];
 let r=R.point(pt);
 if(r==='start')skOnStart();
 else if(r&&r.startsWith('finish:')){const why=r.slice(7);skiFinish(why);if(why==='next day'){if(ski.R.point(pt)==='start')skOnStart()}}
 if(R.s.mode==='recording'){skiPhase(p);if(R.s.pts.length>ski.saved)skSavePts()}
 skSaveState();
 if(Date.now()-ski.lastOut>60000)skiOutbox();
 if($('pStrava')&&!document.hidden)renderStravaCard()}
// Which watcher the recorder needs right now: precise while recording; while waiting for the first run, coarse (no GPS
// chip, about 100 m) until you move SKI_WAKE_M, then precise for SKI_WAKE_MS so the recorder can spot the lift ride;
// none at night, far from the area, or when it's off. (Location sharing keeps its own subscription.)
const SKI_WAKE_M=150,SKI_WAKE_MS=10*60e3;
function skiGeoUpdate(){const R=ski.R,c=skiClock(Date.now()),rec=R&&R.s.mode==='recording';
 const armed=ski.auto&&skInSeason(c.day)&&c.h>=6&&c.h<SkiDay.C.cutH&&!ski.far,awake=armed&&Date.now()<ski.wakeUntil;
 if(rec){const ph=ski.ph.k;geoSub('ski',{filter:ph==='ski'?(skExpert()?5:10):25,acc:ph==='ski'?'high':'low',msg:'Recording your ski day.'},skiOnFix)}
 else if(armed)geoSub('ski',{filter:25,msg:'Watching for skiing to record your ski day.',acc:awake?'high':'low'},skiOnFix);
 else geoUnsub('ski');
 if(!armed||rec){ski.wakeUntil=0;ski.wakeAt=null}
 ski.watch=rec?'recording':armed?(awake?'awake':'armed'):'off';mwSync()}
function skiTick(){const R=ski.R;if(R&&R.s.mode==='recording'&&ski.ph.k==='lift'&&Date.now()>=Math.min(ski.ph.until,ski.ph.max))phSet('ski');if(R&&R.s.mode==='recording'){const r=R.check(Date.now());if(r)skiFinish(r.slice(7))}skiGeoUpdate();skiOutbox()}

// ---------- sending ----------
async function skPack(xml){const raw=new TextEncoder().encode(xml);let bytes=raw,dt='gpx';
 if(typeof CompressionStream==='function'){try{bytes=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());dt='gpx.gz'}catch(e){bytes=raw}}
 let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));return{file:btoa(s),data_type:dt}}
const svKmh=v=>Math.round(v*3.6);
const skDesc=d=>`${d.runs} run${d.runs===1?'':'s'} · ${(d.vertical||0).toLocaleString('en')} m down · ${((d.distance||0)/1000).toFixed(1)} km on the pistes${d.top?` · top speed ${svKmh(d.top)} km/h`:''}\nRecorded automatically by SkiTrip`;
const svCall=(action,body)=>NAT&&window.Capacitor.Plugins.CapacitorHttp?postNative({action,...body}):api(action,body);
function skApply(d,u){if(!u)return;d.status=u.status;d.url=u.url||null;
 if(u.status==='ready'||u.status==='duplicate'){d.state='sent';d.err='';skDropPts(d.id)}
 else if(u.status==='processing')d.state='processing';
 else{d.state='queued';d.err=u.error||'Strava couldn\'t read the track';d.next=Date.now()+15*60e3}}
async function skiSend(d){if(!d||d.sending||!authed()||!svOn())return;d.sending=true;
 try{if(d.state==='processing'){const r=await svCall('strava_upload_status',{track_id:d.id});skApply(d,r.uploads&&r.uploads[0])}
  else{const pts=skLoadPts(d.id),sum=SkiDay.summarize(pts);
   if(!sum.runs){d.state='empty';return}
   const g=await skPack(SkiDay.gpx(sum,{type:(sv.status&&sv.status.sport_type)==='Snowboard'?'snowboard':'alpine_ski'}));
   d.state='sending';renderStravaCard();
   const r=await svCall('strava_upload',{track_id:d.id,...g,name:sum.name,description:skDesc({...d,...sum,top:sum.topSpeed}),stats:{runs:sum.runs,vertical:sum.vertical,distance:sum.distance}});
   skApply(d,r.upload)}
  if(d.state==='processing')setTimeout(()=>skiSend(d),8000);
  if(d.state==='sent')showToast('Your ski day is on Strava')}
 catch(e){d.tries=(d.tries||0)+1;d.err=e.message||'Couldn\'t send';
  if(e.status===409){d.state='queued';d.err='Connect Strava again to send this day.';svRefresh()}
  else if(e.status===400||e.status===413){d.state='failed'}
  else{d.state='queued';d.err=e.offline||!e.status?'Waiting for a connection. SkiTrip will try again.':d.err;d.next=Date.now()+Math.min(3600e3,60e3*2**Math.min(6,d.tries))}}
 finally{d.sending=false;skSaveDays();renderStravaCard()}}
function skiOutbox(force){ski.lastOut=Date.now();if(!authed()||!svOn()||(navigator.onLine===false&&!force))return;
 ski.days.filter(d=>(d.state==='queued'||d.state==='processing'||(force&&d.state==='failed'))&&(force||!d.next||d.next<=Date.now())).slice(0,3).forEach(d=>skiSend(d))}

// ---------- connect / disconnect ----------
async function svRefresh(){if(!authed())return;try{sv.status=await api('strava_status');lsSet(SVK,JSON.stringify(sv.status));sv.err=''}
 catch(e){if(/unknown action/i.test(e.message||'')){sv.status={configured:false};sv.err=''}else sv.err=e.offline?'':e.message}   // server without Strava yet: "not switched on yet"
 skiGeoUpdate();renderStravaCard();skiOutbox()}
async function svConnect(){sv.busy=true;sv.err='';renderStravaCard();
 try{const web=/^https?:/.test(location.protocol),r=await api('strava_start',{platform:NAT?'ios':'web',mobile:coarse,redirect:web?new URL('strava-callback.html',location.href).href:undefined});
  if(svBrowser())await svBrowser().open({url:r.url,presentationStyle:'popover'});else location.href=r.url}
 catch(e){sv.err=e.message}sv.busy=false;renderStravaCard()}
// The code Strava sent back (from strava-callback.html via localStorage on the website, or the URL scheme in the app).
async function svFinish(q){if(svBrowser())svBrowser().close().catch(()=>{});
 if(q.error||!q.code){showToast('Strava wasn\'t connected');return}
 if(!authed()){showToast('Sign in again, then connect Strava');return}
 try{sv.status=await api('strava_connect',{code:q.code,state:q.state,scope:q.scope});lsSet(SVK,JSON.stringify(sv.status));sv.err='';
  showToast('Strava connected'+(sv.status.athlete&&sv.status.athlete.name?' as '+sv.status.athlete.name:''))}
 catch(e){sv.err=e.message;showToast(e.message,5000)}
 if(typeof openPlan==='function')openPlan('account');skiGeoUpdate();renderStravaCard()}
async function svDisconnect(){try{await api('strava_disconnect')}catch(e){sv.err=e.message;renderStravaCard();return}
 ski.auto=false;lsSet(SAK,null);if(ski.R&&ski.R.s.mode==='recording')skiDiscard();
 ski.days=ski.days.filter(d=>d.state==='sent'||d.state==='empty');skSaveDays();
 showToast('Strava disconnected. SkiTrip no longer has access to your Strava.');await svRefresh()}

// ---------- UI (Account › Strava card, plus a one-line status on the group plan) ----------
const svCss=document.createElement('style');svCss.textContent=`
#pStrava .svb{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;border-radius:6px;background:#FC5200;color:#fff;font:700 16px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;box-shadow:none;letter-spacing:.01em}
#pStrava .svb img{height:48px;display:block}
#planp #pStrava b{display:inline;font-size:inherit}#planp #pStrava .ph>b{font-size:15px}
#pStrava .ph button.pri{background:var(--accent);color:#fff}
#pStrava .svpw{font-size:11px;font-weight:700;color:#FC5200;white-space:nowrap}#pStrava .svpw img{height:16px;display:block}
#pStrava a.svv,#planp a.svv{color:#FC5200;font-weight:800;text-decoration:underline}
#pStrava .svd{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center;font-size:13px;padding:6px 0;border-top:1px solid rgba(15,76,129,.1)}
#pStrava .svd small{display:block;opacity:.7;font-size:12px}
#pStrava .svd button,#pStrava .row button{min-height:40px;font-size:13px;padding:0 12px;box-shadow:none;background:rgba(15,76,129,.09)}
#planp .svchip{font-size:13px;font-weight:700;padding:8px 10px;border-radius:12px;background:rgba(252,82,0,.1);display:flex;gap:8px;align-items:center;justify-content:space-between}
#planp .svchip button{min-height:36px;font-size:12.5px;padding:0 10px;box-shadow:none;background:#FC5200;color:#fff}
`;document.head.appendChild(svCss);
const svHm=t=>t?new Date(t*1000).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:REG.tz}):'';
const svLinkHtml=url=>url?` <a class="svv" href="${esc(url)}" target="_blank" rel="noopener" data-ext="${esc(url)}">View on Strava</a>`:'';
function skLive(){const R=ski.R;return R&&R.s.mode==='recording'&&R.s.pts.length?SkiDay.summarize(R.s.pts):null}
// One line for the group plan while a day is being recorded.
function stravaChip(){if(!ski.R||ski.R.s.mode!=='recording')return'';const s=skLive();
 return `<div class="svchip"><span>● Recording your ski day${s?` · ${s.runs} run${s.runs===1?'':'s'} · ${uAlt(s.vertical)} down`:''}</span><button data-svfin="1">Finish</button></div>`}
function svDayLine(d){const st={saved:'Saved on this phone',recording:'Recording…',queued:d.err?esc(d.err):'Waiting to send',sending:'Sending…',processing:'Strava is processing it…',sent:'On Strava ✓',failed:'Couldn\'t send: '+esc(d.err||''),empty:'No runs, nothing sent'}[d.state]||esc(d.state);
 return `<div class="svd"><span><b>${esc(dayLabel(d.day))}</b>${d.runs!=null?` · ${d.runs} run${d.runs===1?'':'s'} · ${uAlt(d.vertical||0)}`:''}<small>${st}${d.state==='sent'?svLinkHtml(d.url):''}</small></span>
  ${d.state==='queued'||d.state==='failed'?`<button data-svsend="${esc(d.id)}">Send now</button>`:''}</div>`}
function renderStravaCard(){const el=document.getElementById('pStrava');if(!el)return;const S=sv.status,R=ski.R;
 const pw=STRAVA_ASSETS?'<span class="svpw"><img src="icons/strava/powered.svg" alt="Powered by Strava"></span>':'<span class="svpw">Powered by Strava</span>';
 let h=`<div class="ph"><b style="font-size:15px">Strava</b>${pw}</div>`;
 if(!S){h+=`<p class="note">${esc(sv.err||'Loading…')}</p>`}
 else if(!S.configured){h+=`<p class="sub" style="margin:4px 0">Post your ski days to Strava automatically. Not switched on yet. Your days are recorded in Ski days either way.</p>`}
 else if(!S.connected||!S.can_upload){
  h+=`<p class="sub" style="margin:4px 0">Connect Strava and SkiTrip can notice when you're skiing, record the day and post it to your Strava when you're done.</p>
   <button class="svb" id="svConnect" ${sv.busy?'disabled':''}>${STRAVA_ASSETS?'<img src="icons/strava/connect.svg" alt="Connect with Strava">':'Connect with Strava'}</button>
   <p class="note">SkiTrip asks Strava for permission to upload activities. It never sees your Strava password.</p>`}
 else{const on=ski.auto,sport=S.sport_type==='Snowboard'?'Snowboard':'Alpine Ski',s=R&&R.s.mode==='recording'?skLive():null;
  h+=`<p class="sub" style="margin:4px 0">Connected as <b>${esc((S.athlete&&S.athlete.name)||'you')}</b> ·${svLinkHtml(S.athlete&&S.athlete.url)}</p>
   <div class="ph"><b style="font-size:15px">Auto-record ski days</b><button id="svAuto" class="${on?'pri':''}" style="min-width:76px">${on?'On':'Off'}</button></div>
   <p class="sub" style="margin:4px 0">${on?(NAT?'SkiTrip watches for skiing from 07:30 to 18:00 while you\'re in the ski area, records the day on this phone, even in the background, and posts it to your Strava when you finish.':'Records while SkiTrip stays open on screen in your browser. For whole days with the phone in your pocket, use the iPhone app.')
    :(NAT?'Records your ski days by itself and posts each one to your Strava. Uses iPhone background location during ski hours, which costs some battery; turn it off any time.':'Records your ski day while SkiTrip is open and posts it to your Strava.')}
    Your track goes only to your own Strava account (as ${sport}, from Skis or board above), not to your group.</p>`;
  if(on||s){const st=s?`<b>Recording</b> since ${svHm(s.start||R.s.track.t0)} · ${s.runs} run${s.runs===1?'':'s'} · ${uAlt(s.vertical)} down`
    :ski.watch==='armed'||ski.watch==='awake'?'Watching for skiing: recording starts by itself on your first lift or run.'
    :ski.far?'You\'re far from the ski area, so SkiTrip stopped watching. It starts again when you open it there.'
    :'Paused for the night to save battery. Open SkiTrip in the morning and it starts watching again.';
   h+=`<p class="note" style="margin:2px 0">${st}${ski.err?`<br><span style="color:#b42318">${esc(ski.err)}</span>`:''}</p>`;
   if(s)h+=`<div class="row"><button class="pri" id="svFinish">Finish &amp; send now</button><button id="svDiscard">Discard</button></div>`}
  const days=ski.days.slice(-5).reverse();if(days.length)h+=days.map(svDayLine).join('');
  else if(S.uploads&&S.uploads.length)h+=S.uploads.slice(0,3).map(u=>svDayLine({id:u.track_id,day:u.day,runs:u.runs,vertical:u.vertical_m,state:u.status==='ready'||u.status==='duplicate'?'sent':u.status==='processing'?'processing':'failed',err:u.error,url:u.url})).join('');
  h+=`<button class="lnk" id="svDisc" style="color:#b42318">Disconnect Strava</button>`}
 if(sv.err&&S)h+=`<p class="warn">${esc(sv.err)}</p>`;
 el.innerHTML=h;
 const b=id=>document.getElementById(id);
 if(b('svConnect'))b('svConnect').onclick=svConnect;
 if(b('svAuto'))b('svAuto').onclick=()=>{ski.auto=!ski.auto;lsSet(SAK,ski.auto?'1':null);ski.far=false;skiGeoUpdate();renderStravaCard();mwAsk();
  if(ski.auto)showToast(ski.watch==='armed'||ski.watch==='awake'?'Auto-record is on: go skiing!':'Auto-record is on. It watches for skiing from 07:30 in the ski area.')};
 if(b('svFinish'))b('svFinish').onclick=()=>{if(!skiFinish('finished by you'))showToast('Nothing recorded yet');renderStravaCard()};
 if(b('svDiscard'))b('svDiscard').onclick=e=>{const x=e.currentTarget;if(!x.dataset.sure){x.dataset.sure=1;x.textContent='Tap again to delete today\'s track';setTimeout(()=>{if(x.isConnected){delete x.dataset.sure;x.textContent='Discard'}},4000);return}skiDiscard();renderStravaCard();showToast('Today\'s track was deleted from this phone')};
 if(b('svDisc'))b('svDisc').onclick=e=>{const x=e.currentTarget;if(!x.dataset.sure){x.dataset.sure=1;x.textContent='Tap again to disconnect Strava';setTimeout(()=>{if(x.isConnected){delete x.dataset.sure;x.textContent='Disconnect Strava'}},4000);return}svDisconnect()};
 el.querySelectorAll('[data-svsend]').forEach(x=>x.onclick=()=>{const d=skDayOf(x.dataset.svsend);if(d){d.next=0;if(d.state==='failed')d.state='queued';skiSend(d)}})}
// External links (View on Strava) open in the in-app browser sheet on iPhone; Finish on the plan's status line.
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-ext]');if(a&&svBrowser()){e.preventDefault();svOpenExt(a.dataset.ext);return}
 const f=e.target.closest&&e.target.closest('[data-svfin]');if(f){if(!skiFinish('finished by you'))showToast('Nothing recorded yet');if(typeof renderPlan==='function')renderPlan()}});

// ---------- start-up: restore the recorder, pick up a Strava sign-in that just came back, keep the outbox moving ----------
skRestore();
setTimeout(()=>{
 // website: strava-callback.html left the code here
 let cb=null;try{cb=JSON.parse(lsGet('urc_strava_cb')||'null')}catch(e){}lsSet('urc_strava_cb',null);
 if(/^#strava/.test(location.hash)&&/^https?:/.test(location.protocol))history.replaceState(null,'',location.pathname+location.search);
 if(cb&&Date.now()-(cb.at||0)<15*60e3)svFinish(cb);
 // app: strava-callback.html opened the app's URL scheme
 const App=NAT&&window.Capacitor.Plugins.App;
 if(App){const take=url=>{if(!url||url.indexOf(SV_SCHEME+'://strava')!==0)return;svFinish(Object.fromEntries(new URLSearchParams(url.split('?')[1]||'')))};
  App.addListener('appUrlOpen',e=>take(e&&e.url));App.getLaunchUrl&&App.getLaunchUrl().then(r=>take(r&&r.url)).catch(()=>{});
  App.addListener('resume',()=>{ski.far=false;skiTick();if(authed())svRefresh()})}
 const R=ski.R,r=R&&R.check(Date.now());if(r)skiFinish(r.slice(7));
 skiGeoUpdate();mwAsk();if(authed())svRefresh();
 setInterval(skiTick,60000)},1200);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){ski.far=false;skiTick();renderStravaCard()}});
addEventListener('online',()=>skiOutbox(false));
window.__ski={ski,skiFinish,skiOnFix,skiGeoUpdate,mwOnAct,phSet,xy:LL,skLive,skiDiscard,skSaveDays,setAuto:on=>{ski.auto=on;lsSet(SAK,on?'1':null);ski.far=false;skiGeoUpdate()}};   // for the checks in tests/strava (geo.check.mjs)
