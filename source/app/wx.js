// ---------- weather chip: the weather where you are, at your height ----------
// Inlined by pipeline/assemble.py into ui.js (placeholder /*__WX__*/, after wxpoint.js), so it shares ui.js's scope (chips,
// el, ic, uTemp, R, svgURL), the map's (REG, st, hAt, unLL, LL, mode, liftObjs, runs, huts, SPOTS, PL, mapHook) and plan.js's
// (TRIP_API, NAT). Plan §2E.
// The phone asks the trip API for the area's weather profile (action weather: Open-Meteo at the area's sample points, kept
// 15 minutes on the server) and works out its own point with WxPoint.at: the phone never calls Open-Meteo and never sends
// its position. The last profile (48 hours, hourly) is kept per area (urc_wxp:<slug>) for use with no signal; its age shows
// once it is over an hour old.
// Where "here" is: riding or walking (Walk / Follow) = the rider's point and height (st.pos.y: terrain, or the cable on a
// lift); with GPS inside the area = the GPS point at the terrain height there (GPS altitude is too noisy); else your saved
// point; else the area's weather point (region.json weather).
// Updates: on a ride every 50 m of height change or 20 s (the number glides to the new value), on GPS moves, every minute,
// and a toast when a lift / run / hut / place card opens ("At the top: −9°, wind 35 km/h").
{const ck=$('clock'),WK=RKEY('urc_wxp'),DEFP=Object.assign({lat:ORG.lat,lon:ORG.lon,elev:null,name:REG.shortName},REG.weather||{});
 ck.id='wx';ck.className='';ck.setAttribute('role','button');ck.setAttribute('aria-label','Weather and time in '+REG.shortName);
 ck.innerHTML='<span class="wxi"></span><b class="wxt">--°</b><span class="wxd"><b></b><small></small></span>';chips.prepend(ck);
 const css=document.createElement('style');css.textContent=`#chips #wx{max-width:280px}#chips #wx .wxd small.inv{color:#b45309;font-weight:700}
body:not([data-mode="over"]) #chips{display:flex;pointer-events:none}body:not([data-mode="over"]) #chips>:not(#wx){display:none}body:not([data-mode="over"]) #chips #wx{pointer-events:auto}
@media (max-width:767px){body:not([data-mode="over"]) #chips{top:calc(var(--safeT) + 128px)}body:not([data-mode="over"]) #ride{top:calc(var(--safeT) + 184px)!important}}
#wxdev{position:fixed;left:8px;bottom:8px;z-index:60;width:min(360px,calc(100vw - 16px));max-height:70vh;overflow:auto;background:var(--surf,#fff);color:var(--ink,#14202b);border-radius:14px;box-shadow:0 4px 18px rgba(0,0,0,.25);font:12px/1.35 system-ui,sans-serif;padding:10px}
#wxdev h4{margin:0 0 4px;font-size:13px}#wxdev canvas{width:100%;height:220px;display:block}#wxdev table{width:100%;border-collapse:collapse;margin-top:6px}#wxdev td{padding:1px 3px;border-top:1px solid rgba(0,0,0,.08)}
#wxdev input{width:100%}#wxdev .wxlg{font-size:11px;line-height:1.5;margin-top:4px}#wxdev .x{position:absolute;right:8px;top:6px;border:0;background:none;font-size:18px;cursor:pointer;color:inherit}#wxdevB{position:fixed;left:8px;bottom:8px;z-index:59;font:700 12px system-ui;padding:6px 10px;border-radius:14px;border:0;background:#14202b;color:#fff}`;
 document.head.appendChild(css);
 const I={sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2zm0 19h2v3h-2zM1 11h3v2H1zm19 0h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zm12.1 12.1 1.4-1.4 2.1 2.1-1.4 1.4zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1zM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1z',
  moon:'M14.5 2A9.5 9.5 0 1 0 22 15.3 8 8 0 0 1 14.5 2z',cloud:'M6.5 19a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 17.7 9a5 5 0 0 1-.2 10z',
  snow:'M11 2h2v7.3l5.2-3 1 1.7L14 11l5.2 3-1 1.7-5.2-3V20h-2v-7.3l-5.2 3-1-1.7L10 11 4.8 8l1-1.7 5.2 3z',
  rain:'M6.5 15a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 17.7 5a5 5 0 0 1-.2 10zM8 17h2l-1 4H7zm5 0h2l-1 4h-2z'};
 Object.entries(I).forEach(([k,d])=>R.setProperty('--i-wx'+k,svgURL(d)));
 const isDay=()=>!window.st||!st.sunV||st.sunV.y>0;
 const kind=c=>c==null||c<=1?(isDay()?'sun':'moon'):c<=48?'cloud':(c>=71&&c<=77)||c===85||c===86?'snow':'rain';
 const say={sun:'clear',moon:'clear',cloud:'cloudy',snow:'snowing',rain:'rain'};
 const kmh=v=>units.d==='i'?Math.round(v/1.609)+' mph':Math.round(v)+' km/h';
 const W={P:null,t:0,here:null,shown:null,target:null,lastAlt:null,lastAt:0,anim:0,inv:null};
 const lsRead=()=>{try{return JSON.parse(localStorage.getItem(WK)||'null')}catch(e){return null}};
 const lsWrite=P=>{try{localStorage.setItem(WK,JSON.stringify(P))}catch(e){}};
 W.P=(s=>s&&s.h&&s.pts?s:null)(lsRead());   // kept even once it has run out, so the chip can say so
 const gpsNow=()=>{try{return gps.inside&&gps.fix?gps.fix:null}catch(e){return null}};   // gps is declared further down ui.js
 // where "here" is, in map metres and real altitude, plus the lift's top station while riding a lift
 function here(){let x,z,alt,src,lift=null;
  if(mode!=='over'&&st.pos.lengthSq()){x=st.pos.x;z=st.pos.z;alt=st.pos.y||hAt(x,z);src=st.ride?'ride':mode;
   const R=st.ride;if(R&&R.P[0]&&R.P[0].lift){const T=R.P[R.P.length-1];const [la,lo]=unLL(T.x,T.z);lift={lat:la,lon:lo,alt:T.y+2.4}}}
  else{const f=gpsNow();if(f){x=f.x;z=f.z;src='gps'}else if(hasMe&&st.pos.lengthSq()){x=st.pos.x;z=st.pos.z;src='me'}
   if(x!=null)alt=hAt(x,z)}
  if(x==null){const p=[DEFP.lat,DEFP.lon];const [xx,zz]=LL(p[0],p[1]);return{lat:p[0],lon:p[1],x:xx,z:zz,alt:DEFP.elev??hAt(xx,zz),src:'area',name:DEFP.name}}
  const [la,lo]=unLL(x,z);return{lat:la,lon:lo,x,z,alt,src,lift}}
 const read=(q,t)=>W.P&&WxPoint.covers(W.P,t??Date.now())?WxPoint.at(W.P,Object.assign({},q,{t:t??Date.now()})):null;
 // ---- the chip ----
 function paint(){const r=W.shown,h=W.here,now=Date.now();
  ck.querySelector('.wxt').textContent=r?uTemp(r.t):'--°';ck.querySelector('.wxi').innerHTML=ic('wx'+kind(r&&r.c));
  const b=ck.querySelector('.wxd b'),s=ck.querySelector('.wxd small');
  if(!r||!h){const end=W.P&&!WxPoint.covers(W.P,now);b.textContent=end?'Forecast ended':'Weather';s.textContent=end?'updates with signal':'unavailable right now';s.classList.remove('inv');return}
  const age=WxPoint.ageText(W.P,now);b.textContent=`at ${uAlt(h.alt)}${age?' · '+age:W.clock?' · '+W.clock:''}`;
  const inv=W.warm;
  s.textContent=`feels ${uTemp(r.f)}`+(inv?' · warmer up high':r.w>=5?` · ${kmh(r.w)}`:'');s.classList.toggle('inv',!!inv)}
 // glide the shown numbers to the new reading
 function glide(){cancelAnimationFrame(W.anim);const a=W.shown,b=W.target;if(!a||!b||Math.abs(a.t-b.t)<.05&&Math.abs(a.f-b.f)<.05){W.shown=b;paint();return}
  const t0=performance.now(),from={t:a.t,f:a.f,w:a.w};
  const step=n=>{const k=Math.min(1,(n-t0)/1200),e=k*(2-k);W.shown=Object.assign({},b,{t:from.t+(b.t-from.t)*e,f:from.f+(b.f-from.f)*e,w:from.w+(b.w-from.w)*e});paint();if(k<1)W.anim=requestAnimationFrame(step)};W.anim=requestAnimationFrame(step)}
 function update(force){const h=here(),now=Date.now();W.here=h;W.lastAlt=h.alt;W.lastAt=now;W.lastXZ=[h.x,h.z];
  const ok=W.P&&WxPoint.covers(W.P,now);W.inv=ok?WxPoint.inversion(W.P,now):null;W.warm=ok&&WxPoint.warmerUp(W.P,now,h.alt,Math.max(...W.P.pts.map(p=>p.e)));W.target=read(h,now);if(!W.shown||force)W.shown=W.target;glide()}
 window.__wx={state:W,update,here,lift:re=>liftObjs.findIndex(o=>re.test(o.L.n))};   // for checks (tests/weather/chip.check.mjs)
 // on a ride / walking: every 50 m of height or 20 s, whichever first
 mapHook(()=>{if(mode==='over'||!W.P)return false;const y=st.pos.y,now=Date.now();if(W.lastAlt==null||Math.abs(y-W.lastAlt)>=50||now-W.lastAt>=20e3)update();return false});
 // map view: GPS moves (over 100 m) and the clock
 setInterval(()=>{if(document.hidden||!W.P)return;if(mode!=='over'){return}const h=here(),m=W.lastXZ;
  if(!m||Math.hypot(h.x-m[0],h.z-m[1])>100||Math.abs(h.alt-(W.lastAlt??h.alt))>=50||Date.now()-W.lastAt>=60e3)update()},3000);
 // ---- the profile from the trip API (kept 15 min there; asked again here every 15 min while the map is open) ----
 const SERVER=NAT||/github\.io$/.test(location.hostname)||location.port==='8765';
 async function load(){if(document.hidden||Date.now()-W.t<15*60e3)return;W.t=Date.now();
  if(!SERVER){update(true);return}
  try{const r=await fetch(`${TRIP_API}?action=weather&region=${encodeURIComponent(REG.slug)}`);const P=await r.json();
   if(!r.ok||!P||!P.h)throw new Error((P&&P.error)||'no profile');
   if(!W.P||P.at>=W.P.at||!WxPoint.covers(W.P,Date.now())){W.P=P;lsWrite(P)}}
  catch(e){W.t=Date.now()-12*60e3}   // no signal: keep the saved profile, try again in about 3 minutes
  update(!W.shown);if(devOn)devDraw()}
 update(true);load();setInterval(load,60e3);document.addEventListener('visibilitychange',load);addEventListener('units',()=>{paint();if(devOn)devDraw()});
 window.wxClock=time=>{const c=time.split(' · ')[0];if(c!==W.clock){W.clock=c;paint()}};   // the time; the sun's direction is in the tap toast
 // Scrolling the chip row shrinks the weather chip with the finger, pixel for pixel, down to a 40 px circle showing only the
 // temperature (no jump at the first pixel). Its place in the row keeps the full width (margin), so the next chips follow its
 // edge and slide under it only once it is a circle; --wxw tells the row's mask where the chip ends.
 const wxi=ck.querySelector('.wxi'),wxt=ck.querySelector('.wxt'),wxd=ck.querySelector('.wxd');let wxFull=0,wxRaf=0;
 const wxFit=()=>{wxRaf=0;const s=Math.max(0,chips.scrollLeft);
  if(!ck.style.maxWidth)wxFull=ck.offsetWidth;   // natural width, measured while not shrunk
  const on=s>0&&wxFull>40;ck.classList.toggle('mini',s>6);chips.classList.toggle('scrolled',on);
  if(!on){for(const e of [ck,wxi,wxt,wxd])e.removeAttribute('style');chips.style.removeProperty('--wxw');return}
  const w=Math.max(40,wxFull-s),k=(wxFull-w)/(wxFull-40),end=Math.max(0,(40-wxt.offsetWidth)/2);
  Object.assign(ck.style,{maxWidth:w+'px',marginRight:wxFull-w+'px',gap:7*(1-k)+'px',paddingLeft:9+(end-9)*k+'px',paddingRight:12*(1-k)+'px'});
  Object.assign(wxi.style,{width:20*(1-k)+'px',opacity:1-k,overflow:'hidden',flex:'none'});
  wxd.style.opacity=Math.max(0,1-2*k);wxt.style.fontSize=16-2*k+'px';chips.style.setProperty('--wxw',w+'px')};
 chips.addEventListener('scroll',()=>{if(!wxRaf)wxRaf=requestAnimationFrame(wxFit)},{passive:true});addEventListener('resize',wxFit);
 const where=h=>h.src==='area'?`${h.name} (${uAlt(h.alt)})`:h.src==='gps'?`Your position (${uAlt(h.alt)})`:h.src==='ride'?`On the ride (${uAlt(h.alt)})`:`Here (${uAlt(h.alt)})`;
 const invText=v=>`Warmer up high today: ${uTemp(v.tHi)} at ${uAlt(v.hi)}, ${uTemp(v.tLo)} at ${uAlt(v.lo)}.`;
 ck.onclick=()=>{if(ck.classList.contains('mini')){chips.scrollTo({left:0,behavior:'smooth'});return}
  update(true);const r=W.target,h=W.here,N=italyNow(),S=sunPos(Date.now()),dirs=['north','north-east','east','south-east','south','south-west','west','north-west'];
  const sun=S.alt>0?`Sun in the ${dirs[Math.round(S.az/(Math.PI/180)/45)%8]}`:'Sun has set';
  if(!r){showToast(W.P?'The saved forecast has run out. It updates when you have signal.':'Weather unavailable right now.');return}
  const age=WxPoint.ageText(W.P,Date.now());
  showToast(`${where(h)}: ${uTemp(r.t)}, feels ${uTemp(r.f)}, ${say[kind(r.c)]}, wind ${kmh(r.w)}${r.g>r.w+10?` (gusts ${kmh(r.g)})`:''}.${r.z!=null?` Freezing level ${uAlt(r.z)}.`:''}${W.inv?' '+invText(W.inv):''} ${fmtT(N.h)} · ${sun}. Forecast from ${new Date(W.P.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:REG.tz})}${age?` (${age})`:''}.`,7000)};
 // ---- cards: base / top temperatures, and a toast for where the card points ----
 const ptAt=(x,z,alt,lift)=>{const [la,lo]=unLL(x,z);return read({lat:la,lon:lo,alt,lift})};
 const feelsTxt=(r,wind)=>r.f<r.t-1.5?`, feels ${uTemp(r.f)}${wind?' in the wind':''}`:'';
 let lastToast='';
 // the note only when the profile gets warmer between this lift's or run's own base and top heights
 const wxWarm=(k,i)=>{const now=Date.now();if(!WxPoint.covers(W.P,now))return'';let lo,hi;
  if(k==='lift'){const L=liftObjs[i].L;lo=Math.min(L.zb,L.zt);hi=Math.max(L.zb,L.zt)}else{const sp=runs[i].sp;lo=Math.min(sp[0].y,sp[sp.length-1].y);hi=Math.max(sp[0].y,sp[sp.length-1].y)}
  return WxPoint.warmerUp(W.P,now,lo,hi)?' · <b>warmer up high today</b>':''};
 window.wxCard=(k,i)=>{if(!W.P)return'';try{let line='',toast='';i=+i;
   if(k==='lift'){const o=liftObjs[i],a=o.path[0],b=o.path[o.path.length-1],L=o.L,[tl,to]=unLL(b.x,b.z),top={lat:tl,lon:to,alt:L.zt};
    const rb=ptAt(a.x,a.z,L.zb),rt=ptAt(b.x,b.z,L.zt),rr=ptAt(b.x,b.z,L.zt,top);if(!rb||!rt)return'';
    line=`Base ${uTemp(rb.t)}, top ${uTemp(rt.t)}${feelsTxt(rr,rt.w>=10)}`;toast=`At the top: ${uTemp(rt.t)}, wind ${kmh(rt.w)}`}
   else if(k==='run'){const o=runs[i],a=o.sp[0],b=o.sp[o.sp.length-1],rt=ptAt(a.x,a.z,a.y),rb=ptAt(b.x,b.z,b.y);if(!rb||!rt)return'';
    line=`Base ${uTemp(rb.t)}, top ${uTemp(rt.t)}${feelsTxt(rt,rt.w>=10)}`;toast=`At the top: ${uTemp(rt.t)}, wind ${kmh(rt.w)}`}
   else if(k==='hut'){const u=huts[i],r=ptAt(u.x,u.z,u.e||hAt(u.x,u.z));if(!r)return'';line=`Now ${uTemp(r.t)}${feelsTxt(r,r.w>=10)}`;toast=`At ${u.n}: ${uTemp(r.t)}, wind ${kmh(r.w)}`}
   else{const p=k==='spot'?SPOTS[i]:PL[i];if(!p)return'';const r=ptAt(p.x,p.z,hAt(p.x,p.z));if(!r)return'';line=`Now ${uTemp(r.t)}${feelsTxt(r,r.w>=10)}`;toast=`${k==='spot'?'In town':'There'}: ${uTemp(r.t)}, wind ${kmh(r.w)}`}
   const inv=k==='lift'||k==='run'?wxWarm(k,i):'';
   const key=k+i;if(toast&&key!==lastToast){lastToast=key;setTimeout(()=>window.showToast(toast+'.'),0);setTimeout(()=>{if(lastToast===key)lastToast=''},60e3)}
   return`<p class="wxc">${line}${inv}</p>`}catch(e){return''}};
 // data source credits (Map panel and the About line)
 addEventListener('load',()=>{const a=document.querySelector('#lyr .attr');if(a&&!/Open-Meteo/.test(a.innerHTML))a.insertAdjacentHTML('beforeend',' · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Weather data by Open-Meteo.com</a>');
  const s=$('hSmall');if(s&&!/Open-Meteo/.test(s.textContent))s.textContent+=' Weather data by Open-Meteo.com (CC BY 4.0).'});
 // ---- dev view (?dev=1): temperature against height now and for the next 12 hours, the sample points, a height slider ----
 const DEV=/[?&]dev=1\b/.test(location.search);let devOn=false,dv=null,devAlt=null;
 function devDraw(){if(!dv||!W.P)return;const P=W.P,now=Date.now(),es=P.pts.map(p=>p.e),lo=Math.floor((Math.min(...es)-300)/100)*100,hi=Math.ceil((Math.max(...es)+300)/100)*100;
  const alts=[];for(let a=lo;a<=hi;a+=25)alts.push(a);const hrs=[0,3,6,9,12],cols=['#d8322d','#e3a008','#2e9e5b','#1a73e8','#7b3fbf'];
  const lines=hrs.map(h=>WxPoint.column(P,now+h*36e5,alts)),pts=WxPoint.pointTemps(P,now),all=lines.flat().concat(pts).filter(v=>v!=null);
  const t0=Math.floor(Math.min(...all))-1,t1=Math.ceil(Math.max(...all))+1,cv=dv.querySelector('canvas'),dpr=devicePixelRatio||1,Wd=cv.clientWidth,Hd=cv.clientHeight;
  cv.width=Wd*dpr;cv.height=Hd*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);g.clearRect(0,0,Wd,Hd);const X=t=>34+(t-t0)/(t1-t0)*(Wd-44),Y=a=>Hd-18-(a-lo)/(hi-lo)*(Hd-28);
  g.font='10px system-ui';g.fillStyle='#5b6773';g.strokeStyle='rgba(0,0,0,.08)';
  for(let a=Math.ceil(lo/500)*500;a<=hi;a+=500){g.beginPath();g.moveTo(34,Y(a));g.lineTo(Wd-10,Y(a));g.stroke();g.fillText(String(a),2,Y(a)+3)}
  for(let t=Math.ceil(t0/2)*2;t<=t1;t+=2){g.beginPath();g.moveTo(X(t),10);g.lineTo(X(t),Hd-18);g.stroke();g.fillText(t+'°',X(t)-6,Hd-5)}
  g.strokeStyle='rgba(0,0,0,.35)';g.beginPath();g.moveTo(X(0),10);g.lineTo(X(0),Hd-18);g.stroke();
  lines.forEach((L,j)=>{g.strokeStyle=cols[j];g.lineWidth=j?1.2:2.2;g.beginPath();L.forEach((t,k)=>{if(t==null)return;k?g.lineTo(X(t),Y(alts[k])):g.moveTo(X(t),Y(alts[k]))});g.stroke()});
  g.fillStyle='#d8322d';pts.forEach((t,i)=>{if(t==null)return;g.beginPath();g.arc(X(t),Y(es[i]),3,0,7);g.fill()});
  const h=W.here||here(),a=devAlt??Math.round(h.alt),r=read(Object.assign({},h,{alt:a}));
  if(r){g.strokeStyle='#14202b';g.setLineDash([3,3]);g.beginPath();g.moveTo(34,Y(a));g.lineTo(Wd-10,Y(a));g.stroke();g.setLineDash([])}
  dv.querySelector('.wxlg').innerHTML=hrs.map((x,j)=>`<span style="color:${cols[j]}">━ ${x?'+'+x+' h':'now'}</span>`).join(' ')+' <span style="color:#d8322d">● sample points (now)</span>';
  dv.querySelector('.rd').textContent=r?`At ${a} m here: ${r.t.toFixed(1)}°, feels ${r.f.toFixed(1)}°, wind ${Math.round(r.w)} km/h${r.m15?' (15-min data)':''}. In 12 h: ${(read(Object.assign({},h,{alt:a}),now+12*36e5)||{t:NaN}).t.toFixed(1)}°.`:'No reading';
  const inv=W.inv;dv.querySelector('.iv').textContent=inv?`Inversion now: ${inv.tLo.toFixed(1)}° at ${Math.round(inv.lo)} m → ${inv.tHi.toFixed(1)}° at ${Math.round(inv.hi)} m.`:'No inversion now.';
  dv.querySelector('.meta').textContent=`Model ${P.model} (then ${P.models.slice(1).join(', ')||'–'}) · fetched ${new Date(P.at).toLocaleString('en-GB',{timeZone:REG.tz})} · ${P.h.n} h from ${new Date(P.h.t0).toLocaleString('en-GB',{timeZone:REG.tz})} · band ${P.opt.band} m, vz ${P.opt.vz} · source: ${h.src}`;
  dv.querySelector('tbody').innerHTML=P.pts.map((p,i)=>`<tr><td>${p.n.replace(/\s*\(.*\)$/,'')}</td><td>${p.e} m</td><td>${pts[i]==null?'–':pts[i].toFixed(1)+'°'}</td><td title="grid cell used">${p.cl?p.cl.map(v=>(+v).toFixed(3)).join(', '):''}</td></tr>`).join('')}
 if(DEV){const b=el('button',{id:'wxdevB'},'Weather profile');document.body.appendChild(b);
  b.onclick=()=>{devOn=true;b.style.display='none';if(!dv){dv=el('div',{id:'wxdev'},`<button class="x" aria-label="Close">×</button><h4>Weather profile: temperature by height</h4><div class="meta"></div><canvas></canvas><div class="wxlg"></div>
<label>Height: <b class="hv"></b><input type="range" min="500" max="3500" step="10"></label><div class="rd"></div><div class="iv"></div><table><tbody></tbody></table>`);document.body.appendChild(dv);
   const s=dv.querySelector('input'),es=W.P?W.P.pts.map(p=>p.e):[1000,3000];s.min=Math.floor((Math.min(...es)-300)/10)*10;s.max=Math.ceil((Math.max(...es)+300)/10)*10;s.value=Math.round((W.here||here()).alt);
   dv.querySelector('.hv').textContent=s.value+' m';s.oninput=()=>{devAlt=+s.value;dv.querySelector('.hv').textContent=s.value+' m';devDraw()};
   dv.querySelector('.x').onclick=()=>{devOn=false;dv.style.display='none';b.style.display=''}}dv.style.display='';devDraw()};
  setInterval(()=>{if(devOn)devDraw()},5000);if(/[?&]wxdev=1\b/.test(location.search))setTimeout(()=>b.click(),500)}}
