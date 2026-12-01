// ---------- trip finder: places to stay (Step 1, links only) ----------
// Inlined by pipeline/assemble.py at the end of ui.js (placeholder /*__TRIP__*/, after days.js), inside ui.js's block, so it can use
// the shell's helpers (ic, el, esc, fly, the list panel…). Plan and checked facts: docs/TRIP_FINDER_PLAN.md.
// The person enters dates, a nightly price ± range, the group size and Booking.com / Airbnb / both. Each town the map
// covers gets a card with its run mix (worked out from the map's own run data) and buttons that open a search on the
// booking site with the dates, guests and price already filled in. No API, no account: prices are seen on the site.
// Both sites filter on the nightly price of the whole booking, so a per-person price is multiplied by the group size.
R.setProperty('--i-bed',svgURL('M3 5h2v8h6V8h7a3 3 0 0 1 3 3v8h-2v-3H5v3H3V5zm4 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'));
const TRIP_KEY='urc_trip';
// People book a town, not a lift, so the map's ski areas are grouped by the town you'd stay in.
// b = the place name Booking.com's search box takes (it searches that town only); ab = Airbnb's place slug.
const TRIP_TOWNS=[
 {k:'campiglio',t:'Madonna di Campiglio',areas:['Grostè','Pradalago','Spinale','5 Laghi'],map:'Madonna di Campiglio',
  d:'The biggest and best-known of the three, high up under the Brenta Dolomites. Four linked ski areas, mostly blue and red, with the steepest blacks on Spinale, the liveliest après and the priciest beds.',
  s:[{n:'Madonna di Campiglio',b:'Madonna di Campiglio, Trentino, Italy',ab:'Madonna-di-Campiglio--Italy'}]},
 {k:'pinzolo',t:'Pinzolo',areas:['Pinzolo'],map:'Pinzolo',
  d:'A real valley town at 770 m, with a gondola from the edge of town up to Doss del Sabion and a lift link over to Campiglio. Mostly long reds and some serious blacks; quieter, and usually cheaper to stay.',
  s:[{n:'Pinzolo',b:'Pinzolo, Trentino, Italy',ab:'Pinzolo--Italy'}]},
 {k:'folgarida',t:'Folgarida–Marilleva',areas:['Folgarida','Marilleva'],map:'Folgarida',
  d:'Two linked resorts in Val di Sole, joined to Campiglio over Campo Carlo Magno. Wide blue and red runs through the woods, good for mixed groups and families, with lifts from the valley at Daolasa and Marilleva 900.',
  s:[{n:'Folgarida',b:'Folgarida, Trentino, Italy',ab:'Folgarida--Italy'},{n:'Marilleva',b:'Marilleva, Trentino, Italy',ab:'Marilleva--Italy'}]}];
// Level mix: share of named run length (unnamed bits are short links between runs). Other = ski paths and snowpark.
const tripMix=areas=>{const m={B:0,R:0,K:0,O:0};D.runs.forEach(r=>{if(!r.n||!areas.includes(r.a))return;m[r.k in m?r.k:'O']+=r.L});
 const tot=m.B+m.R+m.K+m.O||1,pc=k=>Math.round(m[k]/tot*100);
 return{B:pc('B'),R:pc('R'),K:pc('K'),O:pc('O'),km:tot/1000,lifts:D.lifts.filter(l=>areas.includes(l.a)).length}};
TRIP_TOWNS.forEach(t=>t.mix=tripMix(t.areas));

const isoDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return isoDay(d)};
const nightsOf=q=>Math.round((new Date(q.out+'T12:00:00')-new Date(q.in+'T12:00:00'))/864e5);
// Default: the next Saturday to Saturday week, €100 ± €30 a night each, 6 people, both sites.
function tripDefaults(){const d=new Date();d.setDate(d.getDate()+((6-d.getDay()+7)%7||7));const i=isoDay(d);
 return{in:i,out:addDays(i,7),price:100,pm:30,per:'pp',n:6,site:'both'}}
const tripQ=(()=>{const def=tripDefaults();let q=null;try{q=JSON.parse(localStorage.getItem(TRIP_KEY)||'null')}catch(e){}
 q=Object.assign(def,q||{});if(!(q.in>isoDay(new Date())))Object.assign(q,{in:def.in,out:def.out});return q})();   // old dates roll forward
const tripSave=()=>{try{localStorage.setItem(TRIP_KEY,JSON.stringify(tripQ))}catch(e){}};

// Nightly price range for the whole booking, in whole euros.
function tripBand(q){const k=q.per==='pp'?q.n:1,lo=Math.max(0,Math.round((q.price-q.pm)*k)),hi=Math.max(lo+10,Math.round((q.price+q.pm)*k));return{lo,hi}}
function bookingURL(s,q){const{lo,hi}=tripBand(q),u=new URLSearchParams({ss:s.b,checkin:q.in,checkout:q.out,group_adults:q.n,group_children:0,no_rooms:1,selected_currency:'EUR',nflt:`price=EUR-${lo}-${hi}-1`});
 return'https://www.booking.com/searchresults.html?'+u}
function airbnbURL(s,q){const{lo,hi}=tripBand(q),u=new URLSearchParams({checkin:q.in,checkout:q.out,adults:q.n,price_min:lo,price_max:hi,currency:'EUR'});
 return`https://www.airbnb.com/s/${s.ab}/homes?`+u}

const tripProblem=q=>!q.in||!q.out?'Pick both dates.':nightsOf(q)<1?'Check-out has to be after check-in.':nightsOf(q)>30?'That\'s more than 30 nights. Pick a shorter stay.':!(q.price>0)?'Enter a price per night.':null;
const eur=n=>'€'+Math.round(n).toLocaleString('en');
const fmtD=s=>new Date(s+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});

function tripCard(t,q,bad){const m=t.mix,seg=(k,c)=>m[k]?`<i style="width:${m[k]}%;background:${c}"></i>`:'';
 const btn=(site,s)=>{const url=site==='b'?bookingURL(s,q):airbnbURL(s,q),name=site==='b'?'Booking.com':'Airbnb';
  return`<a class="tbtn ${site==='b'?'bk':'ab'}${bad?' off':''}" ${bad?'aria-disabled="true"':`href="${esc(url)}"`} target="_blank" rel="noopener">${ic('ext')}${t.s.length>1?esc(s.n)+' on '+name:'See places on '+name}</a>`};
 const sites=q.site==='both'?['b','a']:[q.site];
 return`<div class="tcard"><div class="th"><h4>${esc(t.t)}</h4><button class="tmap" data-tm="${t.k}">${ic('pin')}Map</button></div>
  <small class="tsub">${t.areas.length>1?t.areas.length+' ski areas · ':''}${uLen(m.km*1000)} of named runs · ${m.lifts} lifts</small>
  <div class="tbar" role="img" aria-label="Blue ${m.B}%, red ${m.R}%, black ${m.K}%, other ${m.O}%">${seg('B',COL.B)}${seg('R',COL.R)}${seg('K',COL.K)}${seg('O','#aab4bf')}</div>
  <div class="tleg"><span><b style="background:${COL.B}"></b>Blue ${m.B}%</span><span><b style="background:${COL.R}"></b>Red ${m.R}%</span><span><b style="background:${COL.K}"></b>Black ${m.K}%</span>${m.O?`<span><b style="background:#aab4bf"></b>Other ${m.O}%</span>`:''}</div>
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
   <label class="tf"><span>Price a night</span><span class="tin"><em>€</em><input class="favin" type="number" inputmode="numeric" min="0" step="10" id="tPrice" value="${q.price}"></span></label>
   <label class="tf"><span>Give or take</span><span class="tin"><em>± €</em><input class="favin" type="number" inputmode="numeric" min="0" step="10" id="tPm" value="${q.pm}"></span></label>
   <div class="tf full">${seg('per',q.per,[['pp','Per person'],['group','For the whole group']])}</div>
   <div class="trow"><div class="tf"><span>People</span><div class="tstep"><button data-tn="-1" aria-label="One fewer">${ic('minus')}</button><b id="tN">${q.n}</b><button data-tn="1" aria-label="One more">${ic('plus')}</button></div></div>
   <div class="tf"><span>Look on</span>${seg('site',q.site,[['both','Both'],['b','Booking'],['a','Airbnb']])}</div></div>
  </div><div id="tRes"></div>`;
 listp.classList.remove('hide');setChip('stays');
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
