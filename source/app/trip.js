// ---------- trip finder: places to stay (Step 1, links only) ----------
// Inlined by pipeline/assemble.py at the end of ui.js (placeholder /*__TRIP__*/, after days.js), inside ui.js's block, so it can use
// the shell's helpers (ic, el, esc, fly, the list panel…). Plan and checked facts: docs/TRIP_FINDER_PLAN.md.
// The person enters dates, a nightly price ± range, the group size and Booking.com / Airbnb / both. Each town the map
// covers gets a card with its run mix (worked out from the map's own run data) and buttons that open a search on the
// booking site with the dates, guests and price already filled in. No API, no account: prices are seen on the site.
// Both sites filter on the nightly price of the whole booking, so a per-person price is multiplied by the group size.
R.setProperty('--i-bed',svgURL('M3 5h2v8h6V8h7a3 3 0 0 1 3 3v8h-2v-3H5v3H3V5zm4 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'));
const TRIP_KEY='urc_trip';
// People book a town, not a lift, so the map's ski areas are grouped by the town you'd stay in (region.json bookingTowns).
// b = the place name Booking.com's search box takes (it searches that town only); ab = Airbnb's place slug.
// slug / area / here: which ski area the town is in (the "All areas" search lists towns from every area); tp, cur: that
// area's price guide (region.json tripPrice) and its currency.
const tripTown=(t,r,mix)=>({k:t.key,t:t.title,areas:t.subAreas||[],map:t.mapTown,d:t.desc,s:(t.stays||[]).map(x=>({n:x.name,b:x.booking,ab:x.airbnb})),
 mix,slug:r.slug,area:r.shortName||r.name||r.slug,here:r.slug===REG.slug,tp:r.tripPrice||null,cur:typeof r.currency==='string'?r.currency:'EUR'});
const TRIP_TOWNS=(REG.bookingTowns||[]).map(t=>tripTown(t,REG,null));
// Level mix: share of named run length (unnamed bits are short links between runs). Green and ski routes where the area
// has them; other = ski paths and snowpark.
const tripMix=areas=>{const m={G:0,B:0,R:0,K:0,U:0,O:0};D.runs.forEach(r=>{if(!r.n||!areas.includes(r.a))return;m[r.k in m?r.k:'O']+=r.L});
 const tot=m.G+m.B+m.R+m.K+m.U+m.O||1,pc=k=>Math.round(m[k]/tot*100);
 return{G:pc('G'),B:pc('B'),R:pc('R'),K:pc('K'),U:pc('U'),O:pc('O'),km:tot/1000,lifts:D.lifts.filter(l=>areas.includes(l.a)).length}};
TRIP_TOWNS.forEach(t=>t.mix=tripMix(t.areas));

// ---------- All areas: the towns of every live ski area, ranked for the group ----------
// Other areas' run mix comes from the area list (assemble.py writes each area's `tripMix`, worked out like tripMix above),
// so nothing is downloaded. An area list without it (an older catalogue) still lists the towns, without a run mix.
// Hidden areas and ones this app build can't open are left out; the open area always uses its own live numbers.
function tripAllTowns(){const A=window.SkiAreas,dev=typeof location!=='undefined'&&/[?&]dev=1\b/.test(location.search),out=[];
 (window.SKI_REGIONS||[]).forEach(r=>{if(!r||!r.slug)return;if(r.slug===REG.slug){out.push(...TRIP_TOWNS);return}
  if(r.hidden&&!dev||A&&A.usable&&!A.usable(r))return;
  (r.bookingTowns||[]).forEach(t=>{if(!t||!t.key)return;const m=r.tripMix&&r.tripMix[t.key];out.push(tripTown(t,r,m&&typeof m.B==='number'?m:null))})});
 if(!out.some(t=>t.here))out.push(...TRIP_TOWNS);
 return out}
// GUESS (Dec 2026, rough): euros per unit, only to set a price guide in another currency against the budget (Gudauri's GEL
// guide with a euro budget). The booking links always send the person's own currency, so these never change a search.
const TRIP_FX={EUR:1,CHF:1.07,GEL:0.34,GBP:1.17,USD:0.88};
const fxTo=(v,from,to)=>from===to?v:TRIP_FX[from]&&TRIP_FX[to]?v*TRIP_FX[from]/TRIP_FX[to]:null;
// GUESS: how well a town's run mix suits the group, 0–1, from the shares of named run length (easy = green + blue, hard =
// black + ski route). Mixed = something for everyone: enough easy, red and hard runs (35%, 25%, 12%).
const TRIP_LV=[['mix','Mixed group'],['beg','Beginners'],['int','Intermediate'],['adv','Advanced']];
function tripLevelFit(m,lv){if(!m)return null;const E=(m.G+m.B)/100,Rd=m.R/100,H=(m.K+m.U)/100,c=x=>Math.max(0,Math.min(1,x));
 return lv==='beg'?c(E/0.6):lv==='int'?c((E*0.6+Rd)/0.7):lv==='adv'?c((Rd*0.4+H)/0.4):(c(E/0.35)+c(Rd/0.25)+c(H/0.12))/3}
// Budget fit against the area's price guide (region.json tripPrice, a typical nightly price, per person unless
// perPerson is false), both per person a night in the person's currency. Under the budget fits; over it fades out by half the
// guide price. null = the area has no price guide yet (most areas, Dec 2026).
function tripBudget(t,q){const tp=t.tp;if(!tp||!(tp.price>0))return null;let g=fxTo(tp.price,t.cur,TRIP_CUR);if(g==null)return null;
 if(tp.perPerson===false)g/=Math.max(1,q.n);
 const k=q.per==='pp'?1:Math.max(1,q.n),lo=Math.max(0,(q.price-q.pm)/k),hi=(q.price+q.pm)/k;
 return{g,conv:t.cur!==TRIP_CUR,under:g<lo,over:g>hi,fit:g>hi?Math.max(0,1-(g-hi)/(0.5*g)):1}}
// GUESS: the ranking, 60% runs and 40% budget; an unknown counts as half.
function tripRank(towns,q){return towns.map(t=>{const lf=tripLevelFit(t.mix,q.lv),b=tripBudget(t,q);
  return{t,lf,b,score:0.6*(lf==null?0.5:lf)+0.4*(b?b.fit:0.5)}}).sort((a,b)=>b.score-a.score||(b.t.mix?b.t.mix.km:0)-(a.t.mix?a.t.mix.km:0))}

const isoDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return isoDay(d)};
const nightsOf=q=>Math.round((new Date(q.out+'T12:00:00')-new Date(q.in+'T12:00:00'))/864e5);
// The area's currency (region.json `currency`, ISO 4217, default EUR: Zermatt CHF, Gudauri GEL): prices, the input prefixes and
// both sites' currency parameters. region.json `tripPrice: {price, pm}` sets the default in that currency (else 100 ± 30).
const TRIP_CUR=(()=>{const c=typeof REG.currency==='string'&&/^[A-Z]{3}$/.test(REG.currency)?REG.currency:'EUR';
 try{new Intl.NumberFormat('en',{style:'currency',currency:c});return c}catch(e){return'EUR'}})();
const tripFmt=new Intl.NumberFormat('en',{style:'currency',currency:TRIP_CUR,currencyDisplay:'narrowSymbol',minimumFractionDigits:0,maximumFractionDigits:0});
const TRIP_SYM=(tripFmt.formatToParts(0).find(p=>p.type==='currency')||{value:TRIP_CUR}).value;   // € / CHF / ₾
// Default: the next Saturday to Saturday week, €100 ± €30 a night each (in the area's currency), 2 people, both sites. From a
// group's plan it takes the group's size instead (openTrip pre.n).
function tripDefaults(){const d=new Date();d.setDate(d.getDate()+((6-d.getDay()+7)%7||7));const i=isoDay(d),tp=REG.tripPrice||{};
 return{in:i,out:addDays(i,7),price:tp.price>0?tp.price:100,pm:tp.pm>=0?tp.pm:30,per:'pp',n:2,site:'both',cur:TRIP_CUR,scope:'all',lv:'mix'}}
const tripQ=(()=>{const def=tripDefaults();let q=null;try{q=JSON.parse(localStorage.getItem(TRIP_KEY)||'null')}catch(e){}
 // a price saved in another currency (another area) is not this area's price: back to the default (old saves are euros)
 if(q&&(q.cur||'EUR')!==TRIP_CUR){delete q.price;delete q.pm}if(q)q.cur=TRIP_CUR;
 q=Object.assign(def,q||{});if(!(q.in>isoDay(new Date())))Object.assign(q,{in:def.in,out:def.out});return q})();   // old dates roll forward
const tripSave=()=>{try{localStorage.setItem(TRIP_KEY,JSON.stringify(tripQ))}catch(e){}};

// Nightly price range for the whole booking, in whole units of the area's currency.
function tripBand(q){const k=q.per==='pp'?q.n:1,lo=Math.max(0,Math.round((q.price-q.pm)*k)),hi=Math.max(lo+10,Math.round((q.price+q.pm)*k));return{lo,hi}}
function bookingURL(s,q){const{lo,hi}=tripBand(q),u=new URLSearchParams({ss:s.b,checkin:q.in,checkout:q.out,group_adults:q.n,group_children:0,no_rooms:1,selected_currency:TRIP_CUR,nflt:`price=${TRIP_CUR}-${lo}-${hi}-1`});
 return'https://www.booking.com/searchresults.html?'+u}
function airbnbURL(s,q){const{lo,hi}=tripBand(q),u=new URLSearchParams({checkin:q.in,checkout:q.out,adults:q.n,price_min:lo,price_max:hi,currency:TRIP_CUR});
 return`https://www.airbnb.com/s/${s.ab}/homes?`+u}

const tripProblem=q=>!q.in||!q.out?'Pick both dates.':nightsOf(q)<1?'Check-out has to be after check-in.':nightsOf(q)>30?'That\'s more than 30 nights. Pick a shorter stay.':!(q.price>0)?'Enter a price per night.':null;
const eur=n=>tripFmt.format(Math.round(n));   // the area's currency (the name is from when it was euros only)
const fmtD=s=>new Date(s+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});

const LV_WORD=f=>f==null?'':f>=0.8?'Good':f>=0.55?'OK':'Weak';
function tripFitLine(x,q){const lvName=(TRIP_LV.find(l=>l[0]===q.lv)||TRIP_LV[0])[1].toLowerCase(),b=x.b;
 const lv=x.lf==null?'Run mix not in this area list yet':`${LV_WORD(x.lf)} runs for ${q.lv==='mix'?'a mixed group':lvName}`;
 const bud=!b?'no price guide for this area yet':`price guide ${b.conv?'about ':''}${eur(b.g)} each a night: ${b.over?'over your budget':b.under?'under your budget':'in your range'}`;
 return`<small class="tfit">${esc(lv)} · ${esc(bud)}</small>`}
function tripCard(t,q,bad,x){const m=t.mix||{},seg=(k,c)=>m[k]?`<i style="width:${m[k]}%;background:${c}"></i>`:'';
 const btn=(site,s)=>{const url=site==='b'?bookingURL(s,q):airbnbURL(s,q),name=site==='b'?'Booking.com':'Airbnb';
  return`<a class="tbtn ${site==='b'?'bk':'ab'}${bad?' off':''}" ${bad?'aria-disabled="true"':`href="${esc(url)}"`} target="_blank" rel="noopener">${ic('ext')}${t.s.length>1?esc(s.n)+' on '+name:'See places on '+name}</a>`};
 const sites=q.site==='both'?['b','a']:[q.site];
 const mapBtn=t.here?`<button class="tmap" data-tm="${esc(t.k)}">${ic('pin')}Map</button>`:`<button class="tmap" data-to="${esc(t.slug)}">${ic('pin')}Open map</button>`;
 return`<div class="tcard"><div class="th"><h4>${esc(t.t)}</h4>${mapBtn}</div>
  <small class="tsub">${x?esc(t.area)+' · ':''}${t.areas.length>1?t.areas.length+' ski areas · ':''}${t.mix?`${uLen(m.km*1000)} of named runs · ${m.lifts} lifts`:''}</small>${x?tripFitLine(x,q):''}
  ${t.mix?`<div class="tbar" role="img" aria-label="${m.G?`Green ${m.G}%, `:''}Blue ${m.B}%, red ${m.R}%, black ${m.K}%, ${m.U?`ski route ${m.U}%, `:''}other ${m.O}%">${seg('G',COL.G)}${seg('B',COL.B)}${seg('R',COL.R)}${seg('K',COL.K)}${seg('U',COL.U)}${seg('O','#aab4bf')}</div>
  <div class="tleg">${m.G?`<span><b style="background:${COL.G}"></b>Green ${m.G}%</span>`:''}<span><b style="background:${COL.B}"></b>Blue ${m.B}%</span><span><b style="background:${COL.R}"></b>Red ${m.R}%</span><span><b style="background:${COL.K}"></b>Black ${m.K}%</span>${m.U?`<span><b style="background:${COL.U}"></b>Ski route ${m.U}%</span>`:''}${m.O?`<span><b style="background:#aab4bf"></b>Other ${m.O}%</span>`:''}</div>`:''}
  <p>${esc(t.d)}</p><div class="tbtns">${sites.map(site=>t.s.map(s=>btn(site,s)).join('')).join('')}</div></div>`}

let tripShowAll=false;const TRIP_TOP=12;
function tripResults(){const q=tripQ,bad=tripProblem(q),box=$('tRes');if(!box)return;
 const n=bad?0:nightsOf(q),{lo,hi}=tripBand(q),all=q.scope==='all';
 let cards;if(all){const towns=tripAllTowns(),ranked=tripRank(towns,q),areas=new Set(towns.map(t=>t.slug)).size,priced=new Set(towns.filter(t=>t.tp&&t.tp.price>0).map(t=>t.slug)).size;
  cards=`<p class="note">${towns.length} towns in ${areas} ski areas, best match first: how well the runs suit your group, and the area's price guide against your budget (${priced} of ${areas} areas have one so far).</p>`
   +(tripShowAll?ranked:ranked.slice(0,TRIP_TOP)).map(x=>tripCard(x.t,q,!!bad,x)).join('')
   +(!tripShowAll&&ranked.length>TRIP_TOP?`<button class="tmore" id="tMore">Show all ${ranked.length} towns</button>`:'')}
 else cards=TRIP_TOWNS.map(t=>tripCard(t,q,!!bad)).join('');
 box.innerHTML=`<p class="tsum${bad?' warn':''}">${bad?esc(bad):`${fmtD(q.in)} – ${fmtD(q.out)} · ${n} night${n>1?'s':''} · ${q.n} ${q.n>1?'people':'person'}<br>${eur(lo)}–${eur(hi)} a night for ${q.per==='pp'&&q.n>1?'the group':'the place'}`}</p>`
  +cards
  +`<p class="note tfoot">Opens the booking site with your dates, group and price filled in; you see live prices and book there. Booking.com searches the town itself; Airbnb also shows places nearby.</p>`;
 box.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{const t=TRIP_TOWNS.find(x=>x.k===b.dataset.tm),tw=D.towns.find(x=>x.n===t.map);if(tw){if(isPhone())setSnap('peek');fly(tw.x,tw.z,2600)}});
 // another area's town: open that area's map (the page reloads with ?region=; the search is kept, urc_trip)
 box.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{tripSave();const s=b.dataset.to;if(typeof openRegion==='function')openRegion(s);
  else{try{localStorage.setItem('urc_region',s)}catch(e){}location.href='?region='+encodeURIComponent(s)}});
 if($('tMore'))$('tMore').onclick=()=>{tripShowAll=true;tripResults()};
 box.querySelectorAll('a.off').forEach(a=>a.onclick=e=>{e.preventDefault();showToast(bad)});
 // In the iPhone app, open the booking site in an in-app Safari sheet so SkiTrip stays one swipe away.
 const Br=NATIVE&&window.Capacitor.Plugins.Browser;if(Br)box.querySelectorAll('a.tbtn:not(.off)').forEach(a=>a.onclick=e=>{e.preventDefault();Br.open({url:a.href}).catch(()=>{location.href=a.href})})}

// Opened from a group's plan while the trip is still ahead (plan.js), with that trip's dates and group size filled in.
// pre: {in, out, n, name}. Not on the top row: finding a stay belongs to planning a trip, not to the trip itself.
function openTrip(pre){closeSugg();card.classList.add('hide');curList='stays';const q=tripQ;
 if(pre){const today=isoDay(new Date());if(pre.in&&pre.out&&pre.out>pre.in&&pre.in>today){q.in=pre.in;q.out=pre.out}if(pre.n>1)q.n=Math.min(30,pre.n);q.trip=pre.name||'';tripSave()}
 const seg=(name,val,opts)=>`<div class="tseg" data-ts="${name}">${opts.map(([v,l])=>`<button data-v="${v}" class="${String(q[name])===v?'on':''}">${l}</button>`).join('')}</div>`;
 listp.innerHTML=`<div class="lh"><h3 style="margin:0">Find a stay</h3></div><p class="note">${q.trip?`For <b>${esc(q.trip)}</b>: places`:'Places'} to stay, on Booking.com and Airbnb: in ${esc(REG.shortName||'this area')} or in every ski area in the app, ranked for your group.</p>
  <div class="tform">
   <div class="tf full"><span>Search</span>${seg('scope',q.scope,[['all','All ski areas'],['here',esc(REG.shortName||'This area')]])}</div>
   <div class="tf full" id="tLvRow"${q.scope==='all'?'':' hidden'}><span>Group level</span>${seg('lv',q.lv,TRIP_LV.map(([v,l])=>[v,l.replace(' group','')]))}</div>
   <label class="tf"><span>Check in</span><input class="favin" type="date" id="tIn" value="${q.in}" min="${isoDay(new Date())}"></label>
   <label class="tf"><span>Check out</span><input class="favin" type="date" id="tOut" value="${q.out}" min="${addDays(q.in,1)}"></label>
   <label class="tf"><span>Price a night</span><span class="tin"><em>${esc(TRIP_SYM)}</em><input class="favin" type="number" inputmode="numeric" min="0" step="10" id="tPrice" value="${q.price}"></span></label>
   <label class="tf"><span>Give or take</span><span class="tin"><em>± ${esc(TRIP_SYM)}</em><input class="favin" type="number" inputmode="numeric" min="0" step="10" id="tPm" value="${q.pm}"></span></label>
   <div class="tf full">${seg('per',q.per,[['pp','Per person'],['group','For the whole group']])}</div>
   <div class="trow"><div class="tf"><span>People</span><div class="tstep"><button data-tn="-1" aria-label="One fewer">${ic('minus')}</button><b id="tN">${q.n}</b><button data-tn="1" aria-label="One more">${ic('plus')}</button></div></div>
   <div class="tf"><span>Look on</span>${seg('site',q.site,[['both','Both'],['b','Booking'],['a','Airbnb']])}</div></div>
  </div><div id="tRes"></div>`;
 listp.classList.remove('hide');setChip('stays');
 // a currency prefix wider than the box's left padding ("CHF", "± CHF", "± ₾"): pad the number past it (8 px, as € has). € / ± € fit
 // their CSS padding (30 / 46 px), so euro areas are untouched.
 listp.querySelectorAll('.tin').forEach(s=>{const e=s.querySelector('em'),i=s.querySelector('input'),r=e.offsetLeft+e.offsetWidth;if(r&&r+6>(parseFloat(getComputedStyle(i).paddingLeft)||0))i.style.paddingLeft=Math.ceil(r+8)+'px'});
 requestAnimationFrame(()=>{if(isPhone())setSnap('full')});   // a form and three cards: open the sheet all the way
 const upd=()=>{tripSave();tripResults()};
 $('tIn').onchange=e=>{q.in=e.target.value;if(q.in&&!(q.out>q.in))q.out=addDays(q.in,7),$('tOut').value=q.out;if(q.in)$('tOut').min=addDays(q.in,1);upd()};
 $('tOut').onchange=e=>{q.out=e.target.value;upd()};
 $('tPrice').oninput=e=>{q.price=Math.max(0,+e.target.value||0);upd()};
 $('tPm').oninput=e=>{q.pm=Math.max(0,+e.target.value||0);upd()};
 listp.querySelectorAll('[data-ts]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{q[g.dataset.ts]=b.dataset.v;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  if(g.dataset.ts==='scope'){$('tLvRow').hidden=q.scope!=='all';tripShowAll=false}upd()}));
 listp.querySelectorAll('[data-tn]').forEach(b=>b.onclick=()=>{q.n=Math.max(1,Math.min(30,q.n+ +b.dataset.tn));$('tN').textContent=q.n;upd()});
 tripResults()}
window.__trip={tripQ,TRIP_TOWNS,bookingURL,airbnbURL,tripBand,openTrip,tripAllTowns,tripLevelFit,tripBudget,tripRank};
