// ---------- the off-piste conditions brief as HTML (pure: state in, markup out, no DOM) ----------
// Inlined by pipeline/assemble.py (after avalanche.js, before cond.js) and loaded by node for tests/conditions. Plan §2B, §7.
// view(st, brief, o): st = Avalanche.assess(...), brief = the trip API's `conditions` reply (or the dev fixture's),
// o = {name (area), tz, now, fT(°C)->text, fZ(m)->text, fW(km/h)->text, routes:[names of marked ski routes], overlay (the
// slope overlay exists), overlayOn, offline (shown from the copy kept on the phone)}.
// Order and rules (plan §7, never relax):
//  - No current bulletin (none, failed, older than 24 h, or a region of the area without one): "No current avalanche bulletin",
//    weather facts only, no snow table, no overlay, no flagged slopes, no marked routes.
//  - Danger 3: the warning comes first, with the guide recommendation; the bulletin's flagged aspects/elevations next; then the rest.
//  - Danger 4–5: the bulletin's facts, a plain line that SkiTrip makes no off-piste suggestions today; no table, no overlay.
//  - Always: issuer, issue time, link, licence attribution, the gear line and the guide line. Never "safe".
//  - The official bulletin is shown unchanged in its own box; our additions (weather, snow table) are in separate boxes, labelled.
const CondView=(()=>{
 const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const A=typeof Avalanche!=='undefined'?Avalanche:require('./avalanche.js');
 const SR=typeof SnowRules!=='undefined'?SnowRules:require('./snowrules.js');
 // no time zone: UTC, said so (never a silent guess of the area's country)
 const when=(ms,tz,o={})=>ms==null?'':new Date(ms).toLocaleString('en-GB',Object.assign({timeZone:tz||'UTC',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'},o))+(tz?'':' UTC');
 const dayName=(d,tz)=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
 const lvTxt=lv=>lv?`${lv} (${A.LEVEL_NAME[lv].toLowerCase()})`:'not rated';
 const COLOR=['#9aa4ad','#ccff66','#ffff00','#ff9900','#ff0000','#a60000'];   // EAWS danger colours (no icons)
 const chip=lv=>`<span class="cvlv" style="--lc:${COLOR[lv||0]}">${lv||'–'}</span>`;
 // an elevation bound as text ("2,000 m", "the treeline")
 const zTxt=(v,fZ)=>v==='treeline'?'the treeline':typeof v==='number'?fZ(v):'';
 const band=(lo,hi,fZ)=>lo!=null&&hi!=null?`${zTxt(lo,fZ)} to ${zTxt(hi,fZ)}`:lo!=null?`above ${zTxt(lo,fZ)}`:hi!=null?`below ${zTxt(hi,fZ)}`:'all elevations';
 const per=p=>p==='earlier'?' (earlier in the day)':p==='later'?' (later in the day)':'';
 const aspTxt=a=>a&&a.length?(a.length===8?'all aspects':A.ASPECTS.filter(x=>a.includes(x)).join(', ')):'';
 // a small compass with the named aspects filled (8 sectors)
 function rose(a){if(!a||!a.length)return'';const on=new Set(a);let p='';A.ASPECTS.forEach((k,i)=>{const a0=(i*45-22.5-90)*Math.PI/180,a1=(i*45+22.5-90)*Math.PI/180,r=10;
   p+=`<path d="M12 12L${(12+r*Math.cos(a0)).toFixed(2)} ${(12+r*Math.sin(a0)).toFixed(2)}A${r} ${r} 0 0 1 ${(12+r*Math.cos(a1)).toFixed(2)} ${(12+r*Math.sin(a1)).toFixed(2)}Z" fill="${on.has(k)?'#14202b':'#fff'}" stroke="#14202b" stroke-width=".6"/>`});
  return`<svg class="cvrose" viewBox="0 0 24 24" aria-hidden="true">${p}<text x="12" y="4.2" font-size="3.4" text-anchor="middle" fill="#d8322d" font-weight="700">N</text></svg>`}
 const issuers=bs=>[...new Set(bs.map(b=>b.iss))];
 const byBull=bs=>issuers(bs).length>1?`the bulletins of ${E(issuerList(bs))}`:`${E(issuerList(bs))}'s bulletin`;   // HTML   // the PLAN §7 wording, plural when two services cover the area
 const issuerList=bs=>{const L=issuers(bs);return L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]||'the avalanche service'};
 // the official bulletin, unchanged, in its own box
 function bulletinBox(b,st,o,showText){const fZ=o.fZ,S=A.SOURCES[b.src]||{};
  const rows=b.danger.slice().sort((x,y)=>(y.lv||0)-(x.lv||0)).map(r=>`<li>${chip(r.lv)} <b>${E(lvTxt(r.lv))}</b> ${E(band(r.lo,r.hi,fZ))}${E(per(r.per))}${r.asp?`, most exposed: ${E(aspTxt(r.asp))} ${rose(r.asp)}`:''}</li>`).join('');
  const probs=b.probs.map(p=>`<li class="cvprob">${rose(p.asp)}<div><b>${E(A.PROBLEM[p.type]||p.type||'Avalanche problem')}</b><small>${E(aspTxt(p.asp)||'aspects not given')} · ${E(band(p.lo,p.hi,fZ))}${E(per(p.per))}${p.freq?' · frequency: '+E(p.freq.replace(/_/g,' ')):''}${p.size!=null?' · size '+E(p.size):''}${p.stab?' · snowpack stability: '+E(p.stab.replace(/_/g,' ')):''}</small></div></li>`).join('');
  const tend=b.tend.map(t=>`${E(A.TEND[t.type]||t.type)}${t.to?` (to ${E(when(t.to,o.tz))})`:''}`).join('; ');
  const T=b.text&&showText?b.text:null;
  return`<div class="cvoff"><div class="cvoffh"><b>Official avalanche bulletin</b><small>${E(b.iss)}</small></div>
   <p class="cvmeta">${E(b.regions.map(r=>r.name).join(', '))}<br>Issued ${E(when(b.pub,o.tz))}${b.unsch?' (update)':''} · valid until ${E(when(b.to,o.tz))}</p>
   <p class="cvsub">Danger by elevation</p><ul class="cvdl">${rows||'<li>No rating given.</li>'}</ul>
   ${b.probs.length?`<p class="cvsub">Avalanche problems</p><ul class="cvpl">${probs}</ul>`:b.src==='meteofrance'?`<p class="cvnote">Avalanche problems and the trend aren't in this copy of the Météo-France bulletin: read them on its site.</p>`:''}
   ${tend?`<p class="cvsub">Tendency</p><p class="cvtxt">${tend}</p>`:''}
   ${T?`<details class="cvtext"><summary>Bulletin text (unchanged)</summary>${['hl','actHl','act','snow','tendHl'].filter(k=>T[k]).map(k=>`<p>${E(T[k]).replace(/\n/g,'<br>')}</p>`).join('')}</details>`:''}
   ${!S.prose?`<p class="cvnote">${b.src==='at-08'?'Only the danger facts are shown here.':'Only the danger ratings and most exposed aspects are shown here.'} Read the full report on the service's site.</p>`:''}
   <p class="cvsrc"><a href="${E(b.link)}" target="_blank" rel="noopener">Read the bulletin on the service's site</a> · ${S.lic?`<a href="${E(S.lic.url)}" target="_blank" rel="noopener">${E(S.lic.name)}</a>`:''}</p></div>`}
 // the bulletin's flagged slopes (problems with their aspects and elevations), for danger 3 "listed first"
 function flaggedBox(st,o){const L=[];for(const b of st.bulletins)for(const p of b.probs)if(p.asp&&p.asp.length)L.push(`<li>${rose(p.asp)}<div><b>${E(A.PROBLEM[p.type]||p.type)}</b><small>${E(aspTxt(p.asp))} · ${E(band(p.lo,p.hi,o.fZ))}</small></div></li>`);
  for(const b of st.bulletins)for(const r of b.danger)if(r.asp&&r.asp.length&&(r.lv||0)>=2)L.push(`<li>${rose(r.asp)}<div><b>Most exposed slopes (danger ${E(r.lv)})</b><small>${E(aspTxt(r.asp))} · ${E(band(r.lo,r.hi,o.fZ))}</small></div></li>`);
  return L.length?`<div class="cvflag"><p class="cvsub">Slopes the bulletin names</p><ul class="cvpl">${[...new Set(L)].join('')}</ul><p class="cvnote">From ${byBull(st.bulletins)}, unchanged.</p></div>`:''}
 // weather facts (ours, from the forecast model): new snow, wind, temperatures base and top, freezing level, cloud, visibility
 function weatherBox(brief,o){const W=brief&&brief.wx;if(!W||!W.hourly)return'';const h=W.hourly,k=Math.round((o.now-h.t0)/h.step);
  const F=W.facts||{},v=(a)=>a&&k>=0&&k<a.length?a[k]:null,top=h.top,base=h.base;if(v(top.t)==null&&F.top==null)return'';
  const n=x=>x==null?'–':o.fS?o.fS(x):Math.round(x)+' cm',dir=d=>d==null?'':['N','NE','E','SE','S','SW','W','NW'][Math.round(d/45)%8];
  const vis=v(h.vis),cc=v(h.cc),fl=v(h.fl),tw=v(top.w),tg=v(top.g);
  const fresh=k>=0&&k<h.n;
  return`<div class="cvwx"><div class="cvoffh"><b>Weather</b><small>forecast model, not measured${o.factsOnly?'; weather facts only, not an off-piste suggestion':''}</small></div>
   ${fresh?`<div class="cvgrid"><div><small>Base (${E(o.fZ(base.z))})</small><b>${E(o.fT(v(base.t)))}</b></div><div><small>Top (${E(o.fZ(top.z))})</small><b>${E(o.fT(v(top.t)))}</b></div>
   <div><small>Wind at the top</small><b>${tw==null?'–':E(o.fW(tw))}${tw!=null&&tw>=5?' '+dir(v(top.d)):''}</b>${tg!=null&&tg>(tw||0)+10?`<small>gusts ${E(o.fW(tg))}</small>`:''}</div>
   <div><small>Freezing level</small><b>${fl==null?'–':E(o.fZ(fl))}</b></div><div><small>Cloud</small><b>${cc==null?'–':Math.round(cc)+'%'}</b></div><div><small>Visibility</small><b>${vis==null?'–':o.fV?o.fV(vis):vis>=10000?'over 10 km':vis>=1000?(vis/1000).toFixed(1)+' km':Math.round(vis)+' m'}</b></div></div>`
   :`<p class="cvnote">The kept forecast doesn't reach today.</p>`}
   ${F.top&&fresh?`<p class="cvtxt">New snow to ${E(when(F.at,o.tz,{weekday:undefined,day:undefined,month:undefined}))}, last 24 / 48 / 72 h: top ${n(F.top.hs24)} / ${n(F.top.hs48)} / ${n(F.top.hs72)}; base ${n(F.base.hs24)} / ${n(F.base.hs48)} / ${n(F.base.hs72)}.</p>`:''}
   <p class="cvsrc"><a href="https://open-meteo.com/" target="_blank" rel="noopener">Weather data by Open-Meteo.com</a></p></div>`}
 // the snow table (ours): only when off-piste content is allowed
 function tableBox(st,o){const T=st.snowTable;if(!T)return'';const rank=c=>c==='high'?'':c==='med'?' cvmed':' cvlow';
  const bands=T.bands.slice().reverse().map(B=>{let rows=B.rows.map(r=>({r,f:A.rowFlagged(st.flagged,r.aspects,B.lo,B.hi)}));
   if(st.warn)rows.sort((a,b)=>(b.f.length?1:0)-(a.f.length?1:0));   // danger 3: the slopes the bulletin names first
   const bn=!o.fZ?B.name:B.lo==null?`Below ${o.fZ(B.hi)}`:B.hi==null?`Above ${o.fZ(B.lo)}`:`${o.fZ(B.lo)} – ${o.fZ(B.hi)}`;   // the rider's units
   return`<p class="cvsub">${E(bn)}</p><ul class="cvtl">${rows.map(({r,f})=>`<li${f.length?' class="cvf"':''}><b>${E(r.aspects.join(', '))}</b> ${E(r.text)}<small class="cvc${rank(r.confidence)}">${E(r.confidence==='med'?'medium':r.confidence)} confidence</small>${f.length?`<small class="cvfn">Slope named in the bulletin${r.flags.includes('drift-deposits')&&f.some(x=>x.type==='wind_slab')?' (wind slab)':r.flags.includes('wet-snow')&&f.some(x=>x.type==='wet_snow'||x.type==='gliding_snow')?' (wet snow)':''}</small>`:''}</li>`).join('')}</ul>`}).join('');
  return`<div class="cvsnow"><div class="cvoffh"><b>Snow by slope direction</b><small>our estimate for ${E(dayName(T.date))}, ${E(T.from)}–${E(T.to)}; not part of the bulletin</small></div>${bands}
   <p class="cvnote">${E(SR.CAVEAT)}</p></div>`}
 function view(st,brief,o){const fT=o.fT||(v=>v==null?'–':Math.round(v)+'°'),fZ=o.fZ||(v=>Math.round(v).toLocaleString('en-GB')+' m'),fW=o.fW||(v=>Math.round(v)+' km/h');o=Object.assign({},o,{fT,fZ,fW});
  const bs=st.bulletins,iss=issuerList(bs),by=byBull(bs),out=[];
  out.push(`<div class="lh cvh"><h3 style="margin:0">Off-piste conditions</h3><small>${E(o.name||'')} · ${E(dayName(st.current&&st.bulletinDay?st.bulletinDay:st.skiDay))}${brief&&brief.at?` · brief from ${E(when(brief.at,o.tz))}${o.offline?' (kept on this phone)':''}`:''}</small></div>`);
  if(o.devNote)out.push(`<p class="cvdev">${E(o.devNote)}</p>`);
  // S3: the bulletin shown is for another day than the ski day ahead (e.g. after 17:00, tomorrow's isn't out yet)
  if(st.current&&st.bulletinDay&&st.bulletinDay!==st.skiDay)out.push(`<p class="cvnote">This is the bulletin for ${E(dayName(st.bulletinDay))}. SkiTrip doesn't have the one for ${E(dayName(st.skiDay))} yet, so there is no snow table for that day.</p>`);
  // S1: the rider gate (level Advanced Plus + rules accepted); only reachable in ?dev=1
  if(st.rider===false)out.push(`<p class="cvnote">Off-piste extras (snow table, slope overlay, marked ski routes) show only for Advanced Plus riders who accepted the rules.</p>`);
  if(!st.current){
   out.push(`<div class="cvnone"><b>${E(A.NONE)}</b><p>${st.partial?`There is no current bulletin for part of this area (${E(st.missing.join(', '))}), so SkiTrip shows no off-piste information.`
    :st.reason==='stale'?'The last bulletin SkiTrip has is no longer valid or was published more than 24 hours ago, so SkiTrip shows no off-piste information.'
    :'SkiTrip couldn’t get the avalanche bulletin for this area, so it shows no off-piste information.'} Check the avalanche service yourself before going off-piste.</p>
    ${st.reason==='stale'&&brief&&brief.bulletins&&brief.bulletins.length?`<p class="cvnote">Last bulletin SkiTrip has: ${[...new Map(brief.bulletins.map(b=>[b.iss+b.pub,b])).values()].map(b=>`${E(b.iss)}, issued ${E(when(b.pub,o.tz))}, valid until ${E(when(b.to,o.tz))}`).join('; ')}. Not current.</p>`:''}
    <p>${[...new Set((brief&&brief.avalanche?A.srcList(brief.avalanche.source):[]).map(s=>A.SOURCES[s]).filter(Boolean))].map(S=>`<a href="${E(S.link(st.skiDay))}" target="_blank" rel="noopener">${E(S.name)}</a>`).join(' · ')}</p></div>`);
   if(st.partial)bs.forEach(b=>out.push(bulletinBox(b,st,o,true)));
   out.push(weatherBox(brief,o))}
  else{const lv=st.danger,known=lv===1||lv===2||lv===3||lv===4||lv===5,nr=!known||st.rated===false||(st.unrated&&st.unrated.length>0);
   const nrNames=()=>{const L=(st.unrated||[]).map(id=>{for(const b of bs){const r=b.regions.find(x=>x.id===id);if(r)return r.name||id}return id});return L.length?` (${E(L.join(', '))})`:''};
   if(known&&lv>=4){out.push(`<div class="cvwarn cv4"><b>Avalanche danger ${E(lvTxt(lv))} according to ${by}.</b><p>Conditions look unfavourable according to ${by}. SkiTrip makes no off-piste suggestions today.</p></div>`);
    if(nr)out.push(`<p class="cvnote">The bulletin gives no danger rating for part of this area${nrNames()}.</p>`)}
   // §7 danger 3: the warning and the guide line come first, also when part of the area is unrated (then no off-piste content either)
   else if(known&&lv===3){out.push(`<div class="cvwarn"><b>Avalanche danger 3 (considerable) according to ${by}.</b><p>Conditions look unfavourable according to ${by}. If you go off-piste today, go with a qualified mountain guide.</p></div>`);
    out.push(flaggedBox(st,o));
    if(nr)out.push(`<p class="cvnote">The bulletin gives no danger rating for part of this area${nrNames()}, so SkiTrip shows no further off-piste information.</p>`)}
   // M1: no usable danger rating (missing, empty, no_rating, unknown value) is never favourable: no verdict, no off-piste content
   else if(nr){out.push(`<div class="cvnone"><b>Danger not rated</b><p>The bulletin gives no danger rating for ${st.unrated&&st.unrated.length&&st.unrated.length<(st.covered||0)?'part of this area'+nrNames():'this area'}, so SkiTrip shows no off-piste information. Check the avalanche service yourself before going off-piste.</p></div>`)}
   else if(lv===1||lv===2)out.push(`<div class="cvok">${chip(lv)}<p>Conditions look ${lv===1?'favourable':'mostly favourable'} according to ${by}: avalanche danger ${E(lvTxt(lv))}.${lv===2?' Note the avalanche problems below.':''}</p></div>`);
   if(st.split.length)out.push(`<p class="cvsplit">Danger differs across the area: ${st.split.map(s=>`${E(s.name)} ${s.lv==null?'not rated':E(s.lv)}`).join(', ')}. The highest counts.</p>`);
   bs.forEach(b=>out.push(bulletinBox(b,st,o,true)));
   out.push(weatherBox(brief,Object.assign({},o,{factsOnly:!st.allowOffPiste||nr||!(lv<=3)})));   // M4: facts at 4–5, never advice
   if(st.allowOffPiste&&!nr&&lv<=3){out.push(tableBox(st,o));   // belt and braces: the view checks the level itself too
    if(o.overlay)out.push(`<div class="cvov"><div><b>Slope angle and aspect on the map</b><small>Highlights the aspects and elevations the bulletin names. Off by default.</small></div><button id="cvOv" class="${o.overlayOn?'pri':''}">${o.overlayOn?'On':'Off'}</button></div>`);
    if(o.routes&&o.routes.length)out.push(`<div class="cvroutes"><p class="cvsub">Marked ski routes (published by the resort)</p><ul>${o.routes.map(n=>`<li>${E(n)} <small>marked ski route</small></li>`).join('')}</ul><p class="cvnote">Marked and checked by the resort but not groomed; check they are open.</p></div>`)}}
  // always: the source lines, the gear line, the guide line
  const credits=(brief&&brief.credit)||[];
  out.push(`<div class="cvfoot"><p><b>${E(A.GEAR)}</b></p><p><b>${E(A.GUIDE)}</b></p>
   ${bs.length?`<p>Bulletin: ${E(iss)}, issued ${E(when(st.issuedAt,o.tz))}. ${[...new Map(bs.map(b=>[b.link,b])).values()].map(b=>`<a href="${E(b.link)}" target="_blank" rel="noopener">${issuers(bs).length>1?E(b.iss.replace(/\s*\(.*\)$/,''))+' page':'Bulletin page'}</a>`).join(' · ')}</p>`:''}
   ${credits.map(c=>`<p class="cvnote">${E(c)}</p>`).join('')}<p class="cvnote">No off-piste directions are given anywhere in SkiTrip.</p></div>`);
  return out.join('\n')}
 return{view,rose}})();
if(typeof module!=='undefined')module.exports=CondView;
