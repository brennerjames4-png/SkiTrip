// ---------- weather at your point: the area's weather profile (pure functions, no DOM) ----------
// Inlined into the page by pipeline/assemble.py (with wx.js, inside ui.js), copied into the trip API by db/sync_wx.mjs, and
// loaded by node for tests/weather and the backtest (source/pipeline/wx_backtest.py). Plan §5.1.
//
// The trip API asks Open-Meteo once per area for all of the area's sample points (region.json weather.points: valleys,
// villages, mid stations and tops on every side), each with its own `elevation` and the default cell selection, so points
// on different grid cells carry the model's real vertical structure, inversions included. (Inside one grid cell Open-Meteo
// only shifts temperature by a fixed ~6.5 °C/km, so a top is never derived from a valley point.) `build` turns that reply
// into a compact profile; the phone fetches the profile for the whole area and works out its own point with `at`, so its
// location never leaves the phone.
//
// Temperature at (lat, lon, altitude, time):
//  1. vertical profile for the hour: sample points sorted by altitude, points within `band` metres of each other merged into
//     one node (mean altitude, mean value), straight lines between nodes (no fixed lapse rate); above the top or below the
//     bottom node the nearest segment's slope continues, capped at 10 °C/km;
//  2. horizontal correction: each point's residual from that profile, spread by inverse-distance weighting (1/d²) over the
//     nearest 3 points, d counting `vz` metres of horizontal distance per metre of height difference;
//  3. between hours: linear; within the 15-minute window, 15-minute temperatures (same method), and the hourly feels-like
//     shifted by the same amount;
//  4. feels-like: Open-Meteo's apparent temperature through the same profile; on a lift, also wind chill with the wind at
//     the lift's top station (the most exposed part of the ride).
const WxPoint=(()=>{
 const VARS={t:'temperature_2m',f:'apparent_temperature',w:'wind_speed_10m',g:'wind_gusts_10m',d:'wind_direction_10m',c:'weather_code',cc:'cloud_cover',s:'snowfall',z:'freezing_level_height',v:'visibility'};
 const ROUND={t:10,f:10,w:10,g:10,d:1,c:1,cc:1,s:100,z:1,v:1};
 const H=3600e3,Q=900e3,CAP=0.010,BAND=150,VZ=10,PAST_H=6,AHEAD_H=48;
 const CREDIT='Weather data by Open-Meteo.com';
 // Models asked for in one request, best first: a model's empty hours or fields (ICON-CH1 stops after ~33 h; most
 // high-resolution models have no freezing level, snowfall or visibility) are filled from the next one.
 const CHAIN={meteoswiss_icon_ch1:['meteoswiss_icon_ch1','meteoswiss_icon_ch2','best_match'],meteoswiss_icon_ch2:['meteoswiss_icon_ch2','best_match'],
  italia_meteo_arpae_icon_2i:['italia_meteo_arpae_icon_2i','best_match'],icon_d2:['icon_d2','best_match'],
  meteofrance_arome_france_hd:['meteofrance_arome_france_hd','meteofrance_arome_france','best_match'],best_match:['best_match']};
 const chain=m=>CHAIN[m]||(m?[m,'best_match']:['best_match']);
 const num=x=>typeof x==='number'&&isFinite(x);

 // ---- the request (trip API) ----
 // area: {points:[{lat, lon, elev}], model}. Default cell selection (never `nearest`).
 function url(area,o={}){const p=area.points,m=chain(area.model),q=new URLSearchParams({
   latitude:p.map(x=>x.lat).join(','),longitude:p.map(x=>x.lon).join(','),elevation:p.map(x=>x.elev).join(','),
   hourly:Object.values(VARS).join(','),minutely_15:'temperature_2m',timeformat:'unixtime',
   past_hours:String(o.pastHours??PAST_H),forecast_hours:String(o.hours??AHEAD_H),past_minutely_15:'8',forecast_minutely_15:'24'});
  if(m.length>1||m[0]!=='best_match')q.set('models',m.join(','));
  return(o.base||'https://api.open-meteo.com/v1/forecast')+'?'+q.toString().replace(/%2C/g,',')}

 // ---- Open-Meteo reply -> compact profile ----
 // Times may be unix seconds (timeformat=unixtime) or local ISO text (the saved fixtures): both become ms since 1970.
 const tms=(x,off)=>typeof x==='number'?x*1000:Date.parse(x+'Z')-(off||0)*1000;
 const pick=(sec,v,models)=>{const keys=[...models.map(m=>v+'_'+m),v];const arrs=keys.map(k=>sec[k]).filter(Array.isArray);
  if(!arrs.length)return null;const n=sec.time.length,out=new Array(n);
  for(let i=0;i<n;i++){let x=null;for(const a of arrs)if(num(a[i])){x=a[i];break}out[i]=x}return out};
 const rnd=(a,r)=>a&&a.map(x=>x==null?null:Math.round(x*r)/r);
 // a single-hour jump of more than 6 °C that the hours either side don't share (seen in archived model output, e.g.
 // Pinzolo 24 Feb 2026 10:00: 3.2, -6.2, -0.9) is replaced by the mean of its neighbours
 const despike=a=>a&&a.map((x,i)=>{const p=a[i-1],n=a[i+1];return num(x)&&num(p)&&num(n)&&Math.abs(p-n)<5&&Math.abs(x-(p+n)/2)>6?(p+n)/2:x});
 function build(raw,area,o={}){const arr=Array.isArray(raw)?raw:[raw],pts=area.points||[];
  if(arr.length!==pts.length)throw new Error(`weather reply has ${arr.length} points, expected ${pts.length}`);
  const models=chain(area.model),off=arr[0].utc_offset_seconds||0,hs=arr[0].hourly,ms=arr[0].minutely_15;
  if(!hs||!Array.isArray(hs.time)||!hs.time.length)throw new Error('weather reply has no hourly data');
  const P={v:1,region:area.slug||null,model:models[0],models,at:o.now||Date.now(),src:CREDIT,opt:{band:area.band??BAND,vz:area.vz??VZ},
   pts:pts.map((p,i)=>({n:p.name||'',r:p.role||'',lat:p.lat,lon:p.lon,e:p.elev,cl:[arr[i].latitude,arr[i].longitude]})),
   h:{t0:tms(hs.time[0],off),n:hs.time.length}};
  for(const [k,v] of Object.entries(VARS))P.h[k]=arr.map(o2=>rnd((k==='t'||k==='f'?despike:x=>x)(pick(o2.hourly,v,models)),ROUND[k]));
  if(ms&&Array.isArray(ms.time)&&ms.time.length){P.m={t0:tms(ms.time[0],off),n:ms.time.length,t:arr.map(o2=>rnd(pick(o2.minutely_15,'temperature_2m',models),10))};
   if(P.m.t.every(a=>!a||a.every(x=>x==null)))delete P.m}
  if(P.h.t.every(a=>!a||a.every(x=>x==null)))throw new Error('weather reply has no temperatures');
  return P}

 // ---- geometry ----
 const dist=(a,b)=>{const kx=111320*Math.cos((a.lat+b.lat)/2*Math.PI/180);return Math.hypot((a.lon-b.lon)*kx,(a.lat-b.lat)*111190)};

 // Vertical profile from (elevation, value) pairs: nodes (points within `band` m merged), straight lines between them,
 // the end segments' slopes beyond the ends (capped at `cap` per metre; cap 0 = flat).
 function nodes(es,vs,band){const ps=[];for(let i=0;i<es.length;i++)if(num(vs[i])&&num(es[i]))ps.push([es[i],vs[i]]);ps.sort((a,b)=>a[0]-b[0]);
  const out=[];let g=null;for(const [e,v] of ps){if(g&&e-g.e0<=band){g.se+=e;g.sv+=v;g.k++}else{g={e0:e,se:e,sv:v,k:1};out.push(g)}}
  return out.map(g=>({e:g.se/g.k,v:g.sv/g.k}))}
 // fewer than two nodes: no profile (never one point plus a lapse rate)
 function profileFn(N,cap){
  if(N.length<2)return null;
  const cl=s=>cap==null?s:Math.max(-cap,Math.min(cap,s));
  return e=>{if(e<=N[0].e){const s=cl((N[1].v-N[0].v)/(N[1].e-N[0].e));return N[0].v+s*(e-N[0].e)}
   const L=N.length-1;if(e>=N[L].e){const s=cl((N[L].v-N[L-1].v)/(N[L].e-N[L-1].e));return N[L].v+s*(e-N[L].e)}
   let i=0;while(N[i+1].e<e)i++;const f=(e-N[i].e)/(N[i+1].e-N[i].e);return N[i].v+(N[i+1].v-N[i].v)*f}}
 // value at q from per-point values vs: profile + IDW of the residuals over the nearest 3 points
 function field(pts,vs,q,o){const band=o.band??BAND,vz=o.vz??VZ,es=pts.map(p=>p.e),N=nodes(es,vs,band),prof=profileFn(N,o.cap);if(!prof)return null;
  const ok=[];for(let i=0;i<pts.length;i++)if(num(vs[i]))ok.push({i,d:Math.hypot(dist(pts[i],q),vz*(es[i]-q.alt)),r:vs[i]-prof(es[i])});
  ok.sort((a,b)=>a.d-b.d);let sw=0,sr=0;
  for(const x of ok.slice(0,3)){if(x.d<1)return prof(q.alt)+x.r;const w=1/(x.d*x.d);sw+=w;sr+=w*x.r}
  return prof(q.alt)+(sw?sr/sw:0)}
 const nearest=(pts,q,vz)=>{let b=-1,bd=1e18;pts.forEach((p,i)=>{const d=Math.hypot(dist(p,q),vz*(p.e-q.alt));if(d<bd){bd=d;b=i}});return b};
 const col=(A,k)=>A?A.map(a=>a?a[k]:null):[];
 const TOPT={cap:CAP};   // temperature: extrapolation capped at 10 °C/km

 // hour position of t in the hourly block: {k0, f} (clamped)
 const hpos=(P,t)=>{const x=Math.max(0,Math.min(P.h.n-1,(t-P.h.t0)/H)),k0=Math.min(P.h.n-2,Math.floor(x));return k0<0?{k0:0,f:0}:{k0,f:x-k0}};
 const lerp=(a,b,f)=>a==null?b:b==null?a:a+(b-a)*f;
 const fAt=(P,key,q,t,o)=>{const {k0,f}=hpos(P,t);const a=field(P.pts,col(P.h[key],k0),q,o);if(P.h.n<2)return a;return lerp(a,field(P.pts,col(P.h[key],k0+1),q,o),f)};

 const windChill=(T,V)=>T>10||V<4.8?T:13.12+0.6215*T-11.37*Math.pow(V,0.16)+0.3965*T*Math.pow(V,0.16);

 // Weather at a point. q: {lat, lon, alt (m), t (ms; default now), lift?: {lat, lon, alt} (the lift's top station)}.
 // Returns {t, f, w, g, d, c, cc, s, z, v, alt, at, m15} (°C, km/h, °, WMO code, %, cm, m, m) or null without data.
 function at(P,q){if(!P||!P.h)return null;const t=q.t??Date.now(),o=Object.assign({},P.opt||{}),to=Object.assign({},o,TOPT);
  let T=fAt(P,'t',q,t,to),F=fAt(P,'f',q,t,to);if(T==null)return null;let m15=false;
  if(P.m&&P.m.n>1&&t>=P.m.t0&&t<=P.m.t0+(P.m.n-1)*Q){const x=(t-P.m.t0)/Q,k0=Math.min(P.m.n-2,Math.floor(x)),f=x-k0;
   const a=field(P.pts,col(P.m.t,k0),q,to),b=field(P.pts,col(P.m.t,k0+1),q,to),tm=lerp(a,b,f);
   if(tm!=null){if(F!=null)F+=tm-T;T=tm;m15=true}}
  const flat=Object.assign({},o,{cap:0});
  const W=Math.max(0,fAt(P,'w',q,t,flat)??0),Gs=Math.max(W,fAt(P,'g',q,t,flat)??W);
  const k=Math.round(Math.max(0,Math.min(P.h.n-1,(t-P.h.t0)/H))),ni=nearest(P.pts,q,o.vz??VZ),hv=key=>P.h[key]&&P.h[key][ni]?P.h[key][ni][k]:null;
  const zs=col(P.h.z,k).filter(num).sort((a,b)=>a-b),Z=zs.length?zs[zs.length>>1]:null;
  if(F==null)F=T;
  if(q.lift){const wt=Math.max(0,fAt(P,'w',q.lift,t,flat)??0);F=Math.min(F,windChill(T,Math.max(W,wt)))}
  return{t:T,f:F,w:W,g:Gs,d:hv('d'),c:hv('c'),cc:hv('cc'),s:hv('s'),v:hv('v'),z:Z,alt:q.alt,at:t,m15}}

 // Is it warmer higher up? Nodes of the hour's temperature profile: the biggest rise between a lower and a higher node at
 // least `minDz` m apart. Returns {lo, hi, tLo, tHi, dT} when the rise is at least `minDT` °C, else null.
 function inversion(P,t,o={}){if(!P||!P.h)return null;const k=Math.round(Math.max(0,Math.min(P.h.n-1,((t??Date.now())-P.h.t0)/H)));
  const N=nodes(P.pts.map(p=>p.e),col(P.h.t,k),(P.opt&&P.opt.band)??BAND);let best=null;
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const d=N[j].v-N[i].v;if(N[j].e-N[i].e>=(o.minDz??200)&&(!best||d>best.dT))best={lo:N[i].e,hi:N[j].e,tLo:N[i].v,tHi:N[j].v,dT:d}}
  return best&&best.dT>=(o.minDT??1)?best:null}

 // Does the profile get warmer going up anywhere between heights lo and hi (by at least minDT, 1 °C as for inversion()) at time t? For the
 // "warmer up high" notes: a lift or run gets it only when its own height range is inverted, the chip only when it is
 // warmer somewhere above you within the area's heights.
 function warmerUp(P,t,lo,hi,minDT=1){if(!P||!P.h||!(hi>lo))return false;const as=[];for(let a=lo;a<hi;a+=25)as.push(a);as.push(hi);
  const c=column(P,t??Date.now(),as);let mn=Infinity;for(const v of c){if(v==null)continue;if(v-mn>=minDT)return true;mn=Math.min(mn,v)}return false}
 // The vertical profile alone (no horizontal correction) at time t, for altitudes alts: the dev view's chart.
 function column(P,t,alts){const {k0,f}=hpos(P,t),es=P.pts.map(p=>p.e),band=(P.opt&&P.opt.band)??BAND;
  const p0=profileFn(nodes(es,col(P.h.t,k0),band),CAP),p1=P.h.n>1?profileFn(nodes(es,col(P.h.t,k0+1),band),CAP):p0;
  return alts.map(a=>p0&&p1?lerp(p0(a),p1(a),f):null)}
 // each sample point's own temperature at time t (hourly, interpolated)
 const pointTemps=(P,t)=>{const {k0,f}=hpos(P,t);return P.pts.map((p,i)=>{const a=P.h.t[i];return a?lerp(a[k0],a[Math.min(P.h.n-1,k0+1)],f):null})};

 // how far the profile reaches: true while t is inside its hourly data
 const covers=(P,t)=>!!(P&&P.h&&t>=P.h.t0-H&&t<=P.h.t0+(P.h.n-1)*H);
 const age=(P,now)=>P&&P.at?Math.max(0,(now??Date.now())-P.at):Infinity;
 // Offline: which profile to use, the one just fetched or the one kept on the phone (the newer one that still covers now),
 // and how old it is in words once it is over an hour old ('' when fresh).
 const choose=(a,b,now)=>[a,b].filter(P=>covers(P,now)).sort((x,y)=>y.at-x.at)[0]||null;
 function ageText(P,now){const a=age(P,now);if(a<H)return'';if(a<48*H)return`${Math.round(a/H)} h old`;return`${Math.floor(a/(24*H))} days old`}

 return{VARS,CHAIN,CREDIT,url,build,at,field,nodes,profileFn,inversion,warmerUp,column,pointTemps,covers,age,choose,ageText,windChill,dist,chain}})();
if(typeof module!=='undefined')module.exports=WxPoint;
