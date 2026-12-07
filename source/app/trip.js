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
const TRIP_TOWNS=(REG.bookingTowns||[]).map(t=>({k:t.key,t:t.title,areas:t.subAreas,map:t.mapTown,d:t.desc,s:(t.stays||[]).map(x=>({n:x.name,b:x.booking,ab:x.airbnb}))}));
// Level mix: share of named run length (unnamed bits are short links between runs). Green and ski routes where the area
// has them; other = ski paths and snowpark.
const tripMix=areas=>{const m={G:0,B:0,R:0,K:0,U:0,O:0};D.runs.forEach(r=>{if(!r.n||!areas.includes(r.a))return;m[r.k in m?r.k:'O']+=r.L});
 const tot=m.G+m.B+m.R+m.K+m.U+m.O||1,pc=k=>Math.round(m[k]/tot*100);
 return{G:pc('G'),B:pc('B'),R:pc('R'),K:pc('K'),U:pc('U'),O:pc('O'),km:tot/1000,lifts:D.lifts.filter(l=>areas.includes(l.a)).length}};
TRIP_TOWNS.forEach(t=>t.mix=tripMix(t.areas));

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
 return{in:i,out:addDays(i,7),price:tp.price>0?tp.price:100,pm:tp.pm>=0?tp.pm:30,per:'pp',n:2,site:'both',cur:TRIP_CUR}}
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

function tripCard(t,q,bad){const m=t.mix,seg=(k,c)=>m[k]?`<i style="width:${m[k]}%;background:${c}"></i>`:'';
 const btn=(site,s)=>{const url=site==='b'?bookingURL(s,q):airbnbURL(s,q),name=site==='b'?'Booking.com':'Airbnb';
  return`<a class="tbtn ${site==='b'?'bk':'ab'}${bad?' off':''}" ${bad?'aria-disabled="true"':`href="${esc(url)}"`} target="_blank" rel="noopener">${ic('ext')}${t.s.length>1?esc(s.n)+' on '+name:'See places on '+name}</a>`};
 const sites=q.site==='both'?['b','a']:[q.site];
 return`<div class="tcard"><div class="th"><h4>${esc(t.t)}</h4><button class="tmap" data-tm="${t.k}">${ic('pin')}Map</button></div>
  <small class="tsub">${t.areas.length>1?t.areas.length+' ski areas · ':''}${uLen(m.km*1000)} of named runs · ${m.lifts} lifts</small>
  <div class="tbar" role="img" aria-label="${m.G?`Green ${m.G}%, `:''}Blue ${m.B}%, red ${m.R}%, black ${m.K}%, ${m.U?`ski route ${m.U}%, `:''}other ${m.O}%">${seg('G',COL.G)}${seg('B',COL.B)}${seg('R',COL.R)}${seg('K',COL.K)}${seg('U',COL.U)}${seg('O','#aab4bf')}</div>
  <div class="tleg">${m.G?`<span><b style="background:${COL.G}"></b>Green ${m.G}%</span>`:''}<span><b style="background:${COL.B}"></b>Blue ${m.B}%</span><span><b style="background:${COL.R}"></b>Red ${m.R}%</span><span><b style="background:${COL.K}"></b>Black ${m.K}%</span>${m.U?`<span><b style="background:${COL.U}"></b>Ski route ${m.U}%</span>`:''}${m.O?`<span><b style="background:#aab4bf"></b>Other ${m.O}%</span>`:''}</div>
  <p>${esc(t.d)}</p><div class="tbtns">${sites.map(site=>t.s.map(s=>btn(site,s)).join('')).join('')}</div></div>`}

function tripResults(){const q=tripQ,bad=tripProblem(q),box=$('tRes');if(!box)return;
 const n=bad?0:nightsOf(q),{lo,hi}=tripBand(q);
 box.innerHTML=`<p class="tsum${bad?' warn':''}">${bad?esc(bad):`${fmtD(q.in)} – ${fmtD(q.out)} · ${n} night${n>1?'s':''} · ${q.n} ${q.n>1?'people':'person'}<br>${eur(lo)}–${eur(hi)} a night for ${q.per==='pp'&&q.n>1?'the group':'the place'}`}</p>`
  +TRIP_TOWNS.map(t=>tripCard(t,q,!!bad)).join('')
  +`<p class="note tfoot">Opens the booking site with your dates, group and price filled in; you see live prices and book there. Booking.com searches the town itself; Airbnb also shows places nearby.</p>`;
 box.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{const t=TRIP_TOWNS.find(x=>x.k===b.dataset.tm),tw=D.towns.find(x=>x.n===t.map);if(tw){if(isPhone())setSnap('peek');fly(tw.x,tw.z,2600)}});
 box.querySelectorAll('a.off').forEach(a=>a.onclick=e=>{e.preventDefault();showToast(bad)});
 // In the iPhone app, open the booking site in an in-app Safari sheet so SkiTrip stays one swipe away.
 const Br=NATIVE&&window.Capacitor.Plugins.Browser;if(Br)box.querySelectorAll('a.tbtn:not(.off)').forEach(a=>a.onclick=e=>{e.preventDefault();Br.open({url:a.href}).catch(()=>{location.href=a.href})})}

// Opened from a group's plan while the trip is still ahead (plan.js), with that trip's dates and group size filled in.
// pre: {in, out, n, name}. Not on the top row: finding a stay belongs to planning a trip, not to the trip itself.
function openTrip(pre){closeSugg();card.classList.add('hide');curList='stays';const q=tripQ;
 if(pre){const today=isoDay(new Date());if(pre.in&&pre.out&&pre.out>pre.in&&pre.in>today){q.in=pre.in;q.out=pre.out}if(pre.n>1)q.n=Math.min(30,pre.n);q.trip=pre.name||'';tripSave()}
 const seg=(name,val,opts)=>`<div class="tseg" data-ts="${name}">${opts.map(([v,l])=>`<button data-v="${v}" class="${String(q[name])===v?'on':''}">${l}</button>`).join('')}</div>`;
 listp.innerHTML=`<div class="lh"><h3 style="margin:0">Find a stay</h3></div><p class="note">${q.trip?`For <b>${esc(q.trip)}</b>: places`:'Places'} to stay near every ski area on the map, on Booking.com and Airbnb.</p>
  <div class="tform">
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
 listp.querySelectorAll('[data-ts]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{q[g.dataset.ts]=b.dataset.v;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));upd()}));
 listp.querySelectorAll('[data-tn]').forEach(b=>b.onclick=()=>{q.n=Math.max(1,Math.min(30,q.n+ +b.dataset.tn));$('tN').textContent=q.n;upd()});
 tripResults()}
window.__trip={tripQ,TRIP_TOWNS,bookingURL,airbnbURL,tripBand,openTrip};
