// ---------- ski-day detection, segmentation and GPX (pure: no DOM, no storage, no network) ----------
// Inlined by pipeline/assemble.py (placeholder /*__STRAVA__*/, ahead of strava.js). Also loaded by the Node tests in
// tests/strava/, which is why it only touches what init() is given.
//
// Points are compact arrays [t, lat, lon, alt, acc, speed]: t in unix seconds, alt (GPS, m) / acc (m) / speed (m/s) may be null.
// Each point is labelled from a ±20 s window: 'lift' (moving steadily along a lift line, climbing), 'run' (near a piste,
// moving, not climbing), 'out' (outside the mapped area), 'town', 'idle' or 'other'. Short blips are absorbed into their
// neighbours, lifts must last a minute and climb 30 m, and a "run" is everything you ski between two lift rides that
// drops at least 50 m. Elevation for detection comes from the map's terrain model (steady), GPS altitude is the fallback.
const SkiDay=(()=>{
const C={maxAcc:60,win:20,liftNear:40,runNear:80,slack:25,liftProg:.6,liftClimb:.2,runSpeed:1.8,runClimbMax:.15,idleSpeed:.6,
 minSeg:25,liftMinDur:60,liftMinClimb:30,runMinDrop:50,startDrop:40,gap:300,cell:150,
 thinM:5,thinS:20,preS:480,moveM:30,stopS:90*60,leftS:20*60,cutH:18,armH:7.5};
// Sub-areas in the map data -> the resort name used in the activity title.
const RESORT={'Spinale':'Madonna di Campiglio','Grostè':'Madonna di Campiglio','5 Laghi':'Madonna di Campiglio','Pradalago':'Madonna di Campiglio',
 'Pinzolo':'Pinzolo','Folgarida':'Folgarida–Marilleva','Marilleva':'Folgarida–Marilleva'};
let G=null;
const hyp=Math.hypot;

// geo: {xy(lat,lon)->[x,z] metres, elev(x,z)->m|null, inside(x,z)->bool, runs:[{a,p:[x,z,...]}], lifts:[{n,a,p}], towns:[{n,k,x,z}]}
function init(geo){const idx=new Map(),R=C.runNear+C.slack+10,cs=C.cell;
 const add=(kind,id,P)=>{let s=0;const len=[0];for(let k=2;k<P.length;k+=2){s+=hyp(P[k]-P[k-2],P[k+1]-P[k-1]);len.push(s)}
  for(let k=0;k+3<P.length;k+=2){const ax=P[k],az=P[k+1],bx=P[k+2],bz=P[k+3],sg={kind,id,ax,az,bx,bz,s0:len[k/2],L:hyp(bx-ax,bz-az)};
   for(let i=Math.floor((Math.min(ax,bx)-R)/cs);i<=Math.floor((Math.max(ax,bx)+R)/cs);i++)for(let j=Math.floor((Math.min(az,bz)-R)/cs);j<=Math.floor((Math.max(az,bz)+R)/cs);j++){
    const key=i+','+j;let a=idx.get(key);if(!a)idx.set(key,a=[]);a.push(sg)}}return s};
 const lifts=(geo.lifts||[]).map((L,id)=>({n:L.n,a:L.a,len:add('lift',id,L.p)}));
 const runs=(geo.runs||[]).map((r,id)=>{add('run',id,r.p);return{a:r.a,n:r.n}});
 G={xy:geo.xy,elev:geo.elev||(()=>null),inside:geo.inside||(()=>true),towns:geo.towns||[],lifts,runs,idx};return G}

// Nearest lift and run to (x,z); for the lift also the distance travelled along it from its bottom station (s).
function near(x,z){const a=G.idx.get(Math.floor(x/C.cell)+','+Math.floor(z/C.cell));const o={lift:null,run:null};if(!a)return o;
 for(const g of a){const dx=g.bx-g.ax,dz=g.bz-g.az,L2=dx*dx+dz*dz;let t=L2?((x-g.ax)*dx+(z-g.az)*dz)/L2:0;t=Math.max(0,Math.min(1,t));
  const d=hyp(x-g.ax-t*dx,z-g.az-t*dz),cur=o[g.kind];if(!cur||d<cur.d)o[g.kind]={id:g.id,d,s:g.s0+t*g.L}}return o}
function along(liftId,x,z){let best=null;const a=G.idx.get(Math.floor(x/C.cell)+','+Math.floor(z/C.cell))||[];
 for(const g of a){if(g.kind!=='lift'||g.id!==liftId)continue;const dx=g.bx-g.ax,dz=g.bz-g.az,L2=dx*dx+dz*dz;let t=L2?((x-g.ax)*dx+(z-g.az)*dz)/L2:0;t=Math.max(0,Math.min(1,t));
  const d=hyp(x-g.ax-t*dx,z-g.az-t*dz);if(!best||d<best.d)best={d,s:g.s0+t*g.L}}return best}
const inTown=(x,z)=>G.towns.some(t=>hyp(x-t.x,z-t.z)<(t.k==='town'?560:200));

// Raw points -> enriched points {t,lat,lon,x,z,e,alt,acc,spd}, cleaned (bad fixes, duplicates, out of order).
function prep(raw){const out=[];let last=-1;
 for(const p of [...raw].sort((a,b)=>a[0]-b[0])){const [t,lat,lon,alt,acc,spd]=p;
  if(!isFinite(t)||!isFinite(lat)||!isFinite(lon)||t<=last||(acc!=null&&acc>C.maxAcc))continue;
  const [x,z]=G.xy(lat,lon);const de=G.elev(x,z);
  out.push({t,lat,lon,x,z,e:de!=null&&isFinite(de)?de:(alt!=null?alt:0),alt:alt==null?null:+alt,acc:acc==null?10:+acc,spd:spd==null||spd<0?null:+spd});last=t}
 return out}

function label(P){const n=P.length,L=new Array(n),cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+hyp(P[i].x-P[i-1].x,P[i].z-P[i-1].z));
 let j0=0,j1=0;
 for(let i=0;i<n;i++){const p=P[i];while(P[j0].t<p.t-C.win)j0++;if(j1<i)j1=i;while(j1+1<n&&P[j1+1].t<=p.t+C.win)j1++;
  let a=j0,b=j1;if(a===b){a=Math.max(0,i-1);b=Math.min(n-1,i+1)}
  const dt=Math.max(1,P[b].t-P[a].t),path=cum[b]-cum[a],spd=path/dt,v=(P[b].e-P[a].e)/dt,nb=near(p.x,p.z),sl=Math.min(p.acc,C.slack);
  let k=null;
  if(nb.lift&&nb.lift.d<=C.liftNear+sl&&a!==b){const A=along(nb.lift.id,P[a].x,P[a].z),B=along(nb.lift.id,P[b].x,P[b].z);
   if(A&&B&&A.d<=C.liftNear+C.slack&&B.d<=C.liftNear+C.slack){const ds=(B.s-A.s)/dt,straight=hyp(P[b].x-P[a].x,P[b].z-P[a].z)/Math.max(1,path);
    if(ds>=C.liftProg&&v>=C.liftClimb)k='lift';
    // riding a gondola down: steady, straight, along the line, and not on top of a piste
    else if(ds<=-C.liftProg&&v<=-C.liftClimb&&straight>.97&&(!nb.run||nb.run.d>40))k='lift'}}
  if(!k&&nb.run&&nb.run.d<=C.runNear+sl&&spd>=C.runSpeed&&v<=C.runClimbMax)k='run';
  if(!k&&!G.inside(p.x,p.z))k='out';
  if(!k&&inTown(p.x,p.z))k='town';
  if(!k)k=spd<C.idleSpeed?'idle':'other';
  L[i]=k}
 return L}

const dur=(P,s,next)=>(next?P[next.i0].t:P[s.i1].t)-P[s.i0].t;
function merge(S){const o=[];for(const s of S){const l=o[o.length-1];if(l&&l.k===s.k)l.i1=s.i1;else o.push({...s})}return o}
function absorb(P,S,test){for(let guard=0;guard<1e5;guard++){let w=-1,wd=Infinity;
  S.forEach((s,i)=>{const d=dur(P,s,S[i+1]);if(test(s,d,i)&&d<wd){wd=d;w=i}});if(w<0)break;
  const pv=S[w-1],nx=S[w+1];let k;if(!pv&&!nx)break;
  if(pv&&nx&&pv.k===nx.k)k=pv.k;else if(!pv)k=nx.k;else if(!nx)k=pv.k;else k=dur(P,pv,S[w])>=dur(P,nx,S[w+2])?pv.k:nx.k;
  if(k===S[w].k)break;S[w].k=k;S=merge(S)}return S}
function segments(P,L=label(P)){if(!P.length)return[];let S=[];L.forEach((k,i)=>{const l=S[S.length-1];if(l&&l.k===k)l.i1=i;else S.push({k,i0:i,i1:i})});
 S=absorb(P,S,(s,d)=>d<C.minSeg);
 // a lift ride has to last a minute and climb (or drop) 30 m, otherwise it was skiing near the lift line
 S=absorb(P,S,(s,d)=>s.k==='lift'&&(d<C.liftMinDur||Math.abs(P[s.i1].e-P[s.i0].e)<C.liftMinClimb));
 return S.map((s,i)=>Object.assign(s,{t0:P[s.i0].t,t1:S[i+1]?P[S[i+1].i0].t:P[s.i1].t,drop:P[s.i0].e-P[s.i1].e}))}

const path=(P,a,b)=>{let d=0;for(let i=a+1;i<=b;i++)d+=hyp(P[i].x-P[i-1].x,P[i].z-P[i-1].z);return d};
// Everything the upload needs: counts, totals, the activity title and which stretches of the track to send.
function summarize(raw){const P=prep(raw),S=segments(P);let runs=0,grp=0,vert=0,dist=0,top=0,lifts=0,moving=0;const area={};
 const close=()=>{if(grp>=C.runMinDrop)runs++;grp=0};
 for(const s of S){if(s.k==='lift'){close();if(s.drop<0)lifts++;moving+=s.t1-s.t0}
  else if(s.k==='run'){const d=Math.max(0,s.drop);grp+=d;vert+=d;dist+=path(P,s.i0,s.i1);moving+=s.t1-s.t0;
   const m=P[(s.i0+s.i1)>>1],nb=near(m.x,m.z),r=nb.run&&G.runs[nb.run.id],res=r&&RESORT[r.a];if(res)area[res]=(area[res]||0)+d+1;
   for(let i=s.i0+1;i<=s.i1;i++){let v=P[i].spd;if(v==null){let j=i-1;while(j>s.i0&&P[i].t-P[j].t<4)j--;const dt=P[i].t-P[j].t;v=dt>0?hyp(P[i].x-P[j].x,P[i].z-P[j].z)/dt:0}
    if(v<35&&v>top)top=v}}}
 close();
 // Upload from the first lift/run to the last one, leaving out long stops, time in town and outside the area.
 const ski=S.map((s,i)=>s.k==='lift'||s.k==='run'?i:-1).filter(i=>i>=0),keep=[];
 if(ski.length){for(let i=ski[0];i<=ski[ski.length-1];i++){const s=S[i];
  if(s.k==='lift'||s.k==='run'||(s.k!=='town'&&s.k!=='out'&&s.t1-s.t0<=C.gap)){const l=keep[keep.length-1];if(l&&l[1]===s.i0-1)l[1]=s.i1;else keep.push([s.i0,s.i1])}}}
 const ar=Object.entries(area).sort((a,b)=>b[1]-a[1]),tot=ar.reduce((s,a)=>s+a[1],0);
 const place=!ar.length?'Skirama Dolomiti':ar[1]&&ar[1][1]>=tot*.3?ar[0][0]+' & '+ar[1][0]:ar[0][0];
 const first=keep.length?P[keep[0][0]].t:null,last=keep.length?P[keep[keep.length-1][1]].t:null;
 return{P,S,keep,runs,lifts,vertical:Math.round(vert),distance:Math.round(dist),topSpeed:+top.toFixed(1),moving:Math.round(moving),
  start:first,end:last,place,name:`SkiTrip: ${place}, ${runs} run${runs===1?'':'s'}`,points:keep.reduce((s,k)=>s+k[1]-k[0]+1,0)}}

// Start trigger: a real lift ride or a real descent in the recent points.
function isSkiing(raw){const P=prep(raw);if(P.length<4)return false;const S=segments(P);
 let grp=0;for(const s of S){if(s.k==='lift'&&s.t1-s.t0>=C.liftMinDur)return true;if(s.k==='run'){grp+=Math.max(0,s.drop);if(grp>=C.startDrop)return true}}return false}

// ---------- GPX 1.1 ----------
const iso=t=>new Date(t*1000).toISOString().replace(/\.\d{3}Z$/,'Z');
const xesc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
// GPS altitude (median of 5, which iPhones fuse with the barometer) when the phone gave one, else the terrain model.
function gpx(sum,meta={}){const P=sum.P,ele=i=>{const w=[];for(let j=Math.max(0,i-2);j<=Math.min(P.length-1,i+2);j++)if(P[j].alt!=null)w.push(P[j].alt);
  if(w.length<3)return P[i].e;w.sort((a,b)=>a-b);return w[w.length>>1]};
 let o=`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="SkiTrip" xmlns="http://www.topografix.com/GPX/1/1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">\n`;
 o+=`<metadata><name>${xesc(meta.name||sum.name)}</name>${sum.start?`<time>${iso(sum.start)}</time>`:''}</metadata>\n<trk><name>${xesc(meta.name||sum.name)}</name><type>${xesc(meta.type||'alpine_ski')}</type>\n`;
 for(const [a,b] of sum.keep){o+='<trkseg>\n';for(let i=a;i<=b;i++){const p=P[i];o+=`<trkpt lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}"><ele>${ele(i).toFixed(1)}</ele><time>${iso(p.t)}</time></trkpt>\n`}o+='</trkseg>\n'}
 return o+'</trk>\n</gpx>\n'}

// ---------- the day recorder (state machine; the page persists its state and points) ----------
// clock(ms) -> {day:'YYYY-MM-DD', h: hour of day} in the ski area's time zone.
// state: {mode:'armed'|'recording', pre:[pts], track:{id,day,t0}|null, lastT, lastInsideT, lastMoveT, anchor:[x,z]}
function recorder(clock,st={}){const s=Object.assign({mode:'armed',pre:[],track:null,pts:[],lastT:0,lastInsideT:0,lastMoveT:0,anchor:null,nTry:0},st);
 const keepPt=p=>{const l=s.pts.length?s.pts[s.pts.length-1]:s.pre[s.pre.length-1];if(!l)return true;const [ax,az]=G.xy(l[1],l[2]),[bx,bz]=G.xy(p[1],p[2]);return p[0]>l[0]&&(hyp(bx-ax,bz-az)>=C.thinM||p[0]-l[0]>=C.thinS)};
 // feed one point; returns 'start' | 'finish:<reason>' | null
 function point(p){if(!keepPt(p))return null;const [x,z]=G.xy(p[1],p[2]);s.lastT=p[0];
  if(G.inside(x,z))s.lastInsideT=p[0];
  if(!s.anchor||hyp(x-s.anchor[0],z-s.anchor[1])>=C.moveM){s.anchor=[x,z];s.lastMoveT=p[0]}
  if(s.mode==='recording'){if(s.track&&clock(p[0]*1000).day!==s.track.day)return'finish:next day';s.pts.push(p);return check(p[0]*1000)}
  const c=clock(p[0]*1000);if(c.h<C.armH||c.h>=C.cutH)return null;
  s.pre.push(p);while(s.pre.length&&s.pre[0][0]<p[0]-C.preS)s.pre.shift();
  if(s.pre.length>=4&&s.pre[s.pre.length-1][0]-s.pre[0][0]>=60&&(++s.nTry%3===0)&&isSkiing(s.pre)){s.mode='recording';s.track={day:c.day,t0:s.pre[0][0]};s.pts=s.pre;s.pre=[];return'start'}
  return null}
 // reasons to end the day (also called on a timer / when the app comes back)
 function check(now){if(s.mode!=='recording')return null;const c=clock(now),T=now/1000;
  if(c.day!==s.track.day)return'finish:next day';
  if(c.h>=C.cutH)return'finish:evening';
  if(s.lastInsideT&&T-s.lastInsideT>=C.leftS&&s.lastT>s.lastInsideT)return'finish:left the ski area';
  if(s.lastMoveT&&T-s.lastMoveT>=C.stopS)return'finish:stopped for 90 minutes';
  return null}
 function reset(){s.mode='armed';s.track=null;s.pts=[];s.pre=[];s.nTry=0}
 return{s,point,check,reset}}

return{C,init,prep,label,segments,summarize,isSkiing,gpx,recorder,near};
})();
if(typeof module==='object'&&module&&module.exports)module.exports=SkiDay;
