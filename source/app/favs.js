// ---------- favourite places + après check ----------
// Inlined by pipeline/assemble.py at the end of ui.js (placeholder /*__FAVS__*/), inside ui.js's block, so it can use
// the shell's helpers (ic, fly, gps, the list panel…). What the map code in template.html calls is put on window below.
// Three favourite places, saved on this phone only (localStorage), shown on the map and in "My places":
//   stay   – where you're staying: hotel, Airbnb, apartment or chalet
//   locker – your ski locker. Skipped when your kit stays at your place.
//   base   – your base camp: where you go drinking after the slopes. This replaces the old single "basecamp".
// Après check: while location is on, if you stay put at an après bar or your base camp for APRES_MIN minutes and then
// move off, a screen asks: easiest route home, or stick to your level? Time with the phone locked counts as time
// there (GPS pauses while the page is hidden), unless the gap is longer than 6 hours. It can be switched off in My places.
const FAV_KEY=RKEY('urc_favs'),DWELL_KEY=RKEY('urc_dwell'),APRES_MIN=30,LEAVE_M=150;   // saved per ski area (local x/z)
const FAVK={stay:{t:'Home',lb:'⌂ Home',ic:'home',what:'where you\'re staying',ph:'e.g. Hotel Bellavista'},
 locker:{t:'Locker',lb:'▣ Locker',ic:'lock',what:'your ski locker',ph:'e.g. Spinale ski room, locker 42'},
 base:{t:'Base camp',lb:'★ Base camp',ic:'star',what:'your après spot',ph:'e.g. Bar Suisse'}};
const STAY_T=['Hotel','Airbnb','Apartment','Chalet'];
const favs=(()=>{let f=null;try{f=JSON.parse(localStorage.getItem(FAV_KEY)||'null')}catch(e){}
 if(!f){f={stay:null,locker:null,base:null,lockerAtStay:false,apres:true};
  try{const b=JSON.parse(localStorage.getItem(RKEY('urc_basecamp'))||'null');if(b&&isFinite(b.x))f.base={n:b.n,x:b.x,z:b.z}}catch(e){}}  // old basecamp → base camp
 return f})();
const favSave=()=>{try{localStorage.setItem(FAV_KEY,JSON.stringify(favs))}catch(e){}};
const favL={};
const favPL=k=>PL.findIndex(p=>p.fav===k&&p.g==='My places');
const favName=k=>favs[k]?favs[k].n:'';
function applyFav(k){const f=favs[k];let i=favPL(k);if(favL[k]){dropLabel(favL[k]);favL[k]=null}
 if(!f){if(i>=0){PL[i].fav=null;dropPlace(i)}return}
 // Home and locker are in town: join the network at the nearest lift station, so a route ends with a walk from the
 // valley station instead of riding up to reach a run that passes near the door.
 const [v]=nearestV(f.x,f.z,k==='base'?undefined:'lift'),d=Math.hypot(V[v].x-f.x,V[v].z-f.z),e={n:FAVK[k].t+' · '+f.n,g:'My places',v,x:f.x,z:f.z,walk:d,fav:k};
 if(i>=0)PL[i]=e;else PL.push(e);
 favL[k]=mkL('base',`${FAVK[k].lb}<small>${esc(f.n)}</small>`,new THREE.Vector3(f.x,hAt(f.x,f.z)+55,f.z),120,'town',()=>showCard('pin',favPL(k)));
 renderSelects()}
function setFav(k,data){favs[k]=data;favSave();applyFav(k)}
// Old names, still used by the cards: "basecamp" is now the base camp favourite.
function loadBase(){return favs.base}
function setBase(i){favFromPlace('base',i)}
function clearBase(){setFav('base',null)}
// Save a map place (hut, town spot, pin…) as a favourite. Home also opens the edit form so the address can be added.
function favFromPlace(k,i){const p=PL[i];if(!p)return;let n=cleanN(p.n);
 if(p.spot!=null)n=SPOTS[p.spot].n;else if(p.hut!=null)n=huts[p.hut].n;else if(p.pin)n=k==='stay'?'My place':FAVK[k].t;
 setFav(k,{n,x:Math.round(p.x),z:Math.round(p.z),addr:'',type:k==='stay'?'Hotel':''});
 showToast(`Saved as your ${FAVK[k].t.toLowerCase()}: ${n}`);
 if(k==='stay'||p.pin)openFavEdit(k);else showCard('pin',favPL(k))}

// ---------- the card for a saved place, and the "Save place" picker on other cards ----------
function favCard(i){const p=PL[i],k=p.fav,f=favs[k]||{},K=FAVK[k];
 const sub=[k==='stay'&&f.type,f.addr].filter(Boolean).join(' · ');
 const h=`<h2>${K.lb} · ${esc(f.n||'')}</h2>${sub?`<p>${esc(sub)}</p>`:''}<p>${k==='stay'?'Where you\'re staying.':k==='locker'?'Your ski locker. Routes home stop here first.':'Your base camp for après.'} Saved on this phone${p.walk>60?` · ${uLen(p.walk,true)} from the nearest run or lift`:''}.</p>`;
 const acts=(k==='stay'?`<button class="pri" data-a="home" data-m="easy">Easiest route home</button><button data-a="home" data-m="fast">Quickest route home</button>`:`<button class="pri" data-a="B" data-p="${i}">Directions</button>`)
  +`<button data-a="A" data-p="${i}">Start here</button><button data-a="here" data-p="${i}">I'm here</button><button data-a="favedit">Edit</button><button class="rm" data-a="favclr">Remove</button>`;
 return{h,acts}}
// Card actions handled here. Returns true when handled.
function favAct(a,b,k,i){if(a==='home'){favGoHome(b.dataset.m||'easy');return true}
 if(a==='favedit'){openFavEdit(PL[i].fav);return true}
 if(a==='favclr'){const fk=PL[i].fav;setFav(fk,null);showToast(FAVK[fk].t+' removed');return true}
 if(a==='favsave'){const pi=+b.dataset.p,box=b.parentElement;
  box.innerHTML=Object.keys(FAVK).map(fk=>`<button data-fk="${fk}">${FAVK[fk].lb}${favs[fk]?'<small style="display:block;font-weight:500;opacity:.7">replaces '+esc(favs[fk].n)+'</small>':''}</button>`).join('')+'<button class="rm" data-fk="">Cancel</button>';
  box.querySelectorAll('[data-fk]').forEach(x=>x.onclick=()=>{if(x.dataset.fk)favFromPlace(x.dataset.fk,pi);else showCard(card.dataset.k,card.dataset.i)});return true}
 return false}

// ---------- route home ----------
// From where you are to your Home, stopping at the locker first unless your kit stays at your place.
function favGoHome(modeR){const h=favPL('stay');
 if(h<0){favAfter='home-'+modeR;openFavEdit('stay');showToast('First, tell the map where you\'re staying.');return}
 const mb=document.querySelector(`#rMode [data-m="${modeR}"]`);if(mb)mb.click();
 stops.length=0;const L=favPL('locker');
 if(L>=0&&!favs.lockerAtStay&&Math.hypot(PL[L].x-PL[h].x,PL[L].z-PL[h].z)>150)stops.push({p:L,stay:15});
 renderStops();stops.forEach((s,j)=>{const a=document.querySelector(`[data-si="${j}"]`),b=document.querySelector(`[data-st="${j}"]`);if(a)a.value=String(s.p);if(b)b.value=String(s.stay)});
 card.classList.add('hide');card.dataset.k='';openRoute();
 $('rFrom').value='me';$('rTo').value=String(h);
 if(!hasMe&&!(gps.inside&&gps.fix))showToast('Tap the locate button so the route can start from where you are.',4500);
 findRoute()}
let favAfter=null;   // what to do after Home is saved from the après screen

// ---------- My places panel ----------
const FAV_LIST=()=>`<div class="lh"><h3 style="margin:0">My places</h3></div><p class="note">Saved on this phone. Used for routes home and the après check.</p>`
 +Object.keys(FAVK).map(k=>{const f=favs[k],K=FAVK[k],i=favPL(k);let sub=f?[k==='stay'&&f.type,f.addr||'',].filter(Boolean).join(' · '):'';
  if(k==='locker'&&favs.lockerAtStay)sub='Not needed: your kit stays at your place';
  const ref=f&&typeof userRef==='function'?userRef():null,dist=f&&ref&&ref.what!=='the middle of the map'?fmtDist(Math.hypot(f.x-ref.x,f.z-ref.z)):'';
  return`<div class="favrow"><span class="bub">${ic(K.ic)}</span><button class="favmain" data-fo="${k}"><b>${K.t}${f?' · '+esc(f.n):''}</b><small>${f?esc(sub||'Placed on the map'):'Add '+K.what}</small></button><em>${dist}</em>
   <div class="favacts">${k==='stay'&&f?'<button class="pri" data-fh="easy">Easiest home</button><button data-fh="fast">Quickest</button>':f&&i>=0?`<button class="pri" data-fd="${i}">Directions</button>`:''}<button data-fe="${k}">${f?'Edit':'Add'}</button></div>
   ${k==='locker'?`<label class="favchk"><input type="checkbox" id="favAtStay"${favs.lockerAtStay?' checked':''}> My kit stays at my place, no locker</label>`:''}</div>`}).join('')
 +`<label class="favchk"><input type="checkbox" id="favApres"${favs.apres!==false?' checked':''}> Après check: after ${APRES_MIN} min at an après bar, offer a route home when I head off</label>`;
function openFavs(){closeSugg();card.classList.add('hide');curList='favs';listp.innerHTML=FAV_LIST();listp.classList.remove('hide');setChip('favs');
 listp.querySelectorAll('[data-fo]').forEach(b=>b.onclick=()=>{const k=b.dataset.fo,f=favs[k];if(!f){openFavEdit(k);return}fly(f.x,f.z,1600);showCard('pin',favPL(k))});
 listp.querySelectorAll('[data-fe]').forEach(b=>b.onclick=()=>openFavEdit(b.dataset.fe));
 listp.querySelectorAll('[data-fh]').forEach(b=>b.onclick=()=>favGoHome(b.dataset.fh));
 listp.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>setB(+b.dataset.fd));
 $('favAtStay').onchange=e=>{favs.lockerAtStay=e.target.checked;favSave();openFavs()};
 $('favApres').onchange=e=>{favs.apres=e.target.checked;favSave();if(!favs.apres){dwell=null;try{localStorage.removeItem(DWELL_KEY)}catch(_){}}}}

// ---------- add / edit one place ----------
// Place it by: looking up the address on OpenStreetMap (only when the button is tapped), using your location,
// or pressing and holding on the map.
let favDraft=null,favPick=null;
// Lat/lon box of the mapped area (inverse of LL) for the address lookup.
const favBox=()=>{const lo=x=>(x/KX+ORG.lon).toFixed(4),la=y=>(ORG.lat+y/KY).toFixed(4);return`${lo(G.x0)},${la(G.y1)},${lo(G.x1)},${la(G.y0)}`};
function openFavEdit(k,keep){const f=favs[k],K=FAVK[k];
 if(!keep)favDraft=Object.assign({k,n:'',addr:'',type:k==='stay'?'Hotel':'',x:null,z:null},f||{},{k});
 const d=favDraft,placed=d.x!=null;closeSugg();card.classList.add('hide');curList='favs';
 const near=placed?(()=>{let b=null,bd=1e9;PL.forEach(p=>{if((p.g==='Towns'||p.g==='Town spots'||p.g==='Lift bottoms')&&p.g!=='Removed'){const dd=Math.hypot(p.x-d.x,p.z-d.z);if(dd<bd){bd=dd;b=p}}});return b?`${fmtDist(bd)} from ${esc(cleanN(b.n).replace(/ · .*/,''))}`:''})():'';
 listp.innerHTML=`<div class="lh"><h3 style="margin:0">${f?'Edit':'Add'} ${K.t.toLowerCase()}</h3></div>
  ${k==='stay'?`<div class="lfil">${STAY_T.map(t=>`<button data-ft="${t}" class="${d.type===t?'on':''}">${t}</button>`).join('')}</div>`:''}
  <label class="favlb" for="fvN">Name</label><input id="fvN" class="favin" value="${esc(d.n)}" placeholder="${esc(K.ph)}" autocomplete="off">
  ${k!=='base'?`<label class="favlb" for="fvA">Address</label><input id="fvA" class="favin" value="${esc(d.addr)}" placeholder="Street, number, town" autocomplete="off">`:''}
  <p class="favlb">Where it is on the map</p>
  <p class="note" id="fvAt">${placed?`<b>Placed</b> · ${near}`:'Not placed yet.'}</p>
  <div class="favgrid">${k!=='base'?'<button id="fvFind">Find the address</button>':''}<button id="fvMe">Use my location</button><button id="fvPick">Pick on the map</button>${k==='base'?'<button id="fvApres">Choose an après bar</button>':''}</div>
  <div id="fvRes"></div>
  <div class="favgrid"><button class="pri" id="fvSave">Save</button><button id="fvBack">${f?'Cancel':'Back'}</button></div>
  ${k!=='base'?'<p class="note">“Find the address” looks it up on OpenStreetMap. Nothing else leaves your phone.</p>':''}`;
 listp.classList.remove('hide');setChip('favs');
 const keepText=()=>{d.n=$('fvN').value.trim();if($('fvA'))d.addr=$('fvA').value.trim()};
 listp.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{keepText();d.type=b.dataset.ft;openFavEdit(k,true)});
 if($('fvFind'))$('fvFind').onclick=()=>{keepText();favLookup(k)};
 $('fvMe').onclick=()=>{keepText();if(gps.inside&&gps.fix){d.x=Math.round(gps.fix.x);d.z=Math.round(gps.fix.z);openFavEdit(k,true)}
  else if(gps.fix)showToast('You\'re outside the ski area right now. Find the address or pick it on the map.');
  else{showToast('Finding you… tap again once the blue dot shows.');if(typeof locB!=='undefined'&&!gps.on)locB.click()}};
 $('fvPick').onclick=()=>{keepText();favPick=k;hidePage(listp);closeSheet();favPickBar(true)};
 if($('fvApres'))$('fvApres').onclick=()=>{keepText();openList('apres');showToast('Tap a bar, then “Save place” › Base camp.',5000)};
 $('fvBack').onclick=()=>{favDraft=null;openFavs()};
 $('fvSave').onclick=()=>{keepText();if(d.x==null){showToast('Place it on the map first: find the address, use your location or pick it on the map.',4500);return}
  setFav(k,{n:d.n||K.t,addr:d.addr||'',type:d.type||'',x:d.x,z:d.z});favDraft=null;showToast(K.t+' saved');
  if(k==='stay'&&favAfter){const m=favAfter.split('-')[1];favAfter=null;favGoHome(m);return}openFavs()}}
async function favLookup(k){const d=favDraft,q=[d.addr,d.k==='stay'&&!d.addr?d.n:''].filter(Boolean).join(', ');const out=$('fvRes');
 if(!q){showToast('Type the address first.');return}out.innerHTML='<p class="note">Looking it up…</p>';
 try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&bounded=1&accept-language=en&viewbox='+favBox()+'&q='+encodeURIComponent(q));
  const js=(await r.json()).map(p=>{const [x,z]=LL(+p.lat,+p.lon);return{x,z,t:p.display_name}}).filter(p=>inside(p.x,p.z)).filter((p,j,all)=>all.findIndex(q=>q.t===p.t)===j);  // streets come back in pieces
  if(!js.length){out.innerHTML='<p class="note">Not found in the ski area. Try just the street and town, or pick it on the map.</p>';return}
  out.innerHTML=js.map((p,j)=>`<button class="srow" data-j="${j}"><span class="bub">${ic('pin')}</span><span><b>${esc(p.t.split(',')[0])}</b><small>${esc(p.t.split(',').slice(1,4).join(','))}</small></span><em></em></button>`).join('');
  out.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const p=js[+b.dataset.j];d.x=Math.round(p.x);d.z=Math.round(p.z);fly(p.x,p.z,1400);openFavEdit(k,true)})}
 catch(e){out.innerHTML='<p class="note">Couldn\'t reach the address search. Pick it on the map instead.</p>'}}
// "Pick on the map": the next press-and-hold places it instead of dropping a pin.
let favBar=null;
function favPickBar(on){if(!favBar){favBar=document.createElement('div');favBar.id='favPick';document.body.appendChild(favBar)}
 if(!on){favBar.classList.remove('show');return}
 favBar.innerHTML=`<span>Press and hold on the map where your ${FAVK[favPick].t.toLowerCase()} is</span><button>Cancel</button>`;favBar.classList.add('show');
 favBar.querySelector('button').onclick=()=>{const k=favPick;favPick=null;favPickBar(false);openFavEdit(k,true)}}
function favPickAt(x,z){if(!favPick)return false;const k=favPick;favPick=null;favPickBar(false);
 if(!inside(x,z)){showToast('That\'s outside the mapped area.');return true}
 favDraft.x=Math.round(x);favDraft.z=Math.round(z);if(navigator.vibrate)navigator.vibrate(15);openFavEdit(k,true);return true}

// ---------- après check ----------
const APRES_V=[...huts.filter(u=>u.ap).map(u=>({n:u.n,x:u.x,z:u.z})),...SPOTS.filter(s=>/apres|bar|night/.test(s.c)).map(s=>({n:s.n,x:s.x,z:s.z}))];
function venueAt(x,z,acc){const r=Math.max(80,Math.min(120,acc||0)+40);let best=null,bd=1e9;
 [...APRES_V,...(favs.base?[favs.base]:[])].forEach(v=>{const d=Math.hypot(v.x-x,v.z-z);if(d<r&&d<bd){bd=d;best=v.n}});return best}
let dwell=(()=>{try{return JSON.parse(localStorage.getItem(DWELL_KEY)||'null')}catch(e){return null}})();
const dwellSave=()=>{try{localStorage.setItem(DWELL_KEY,JSON.stringify(dwell))}catch(e){}};
// Called by the GPS code on every fix inside the ski area.
function favFix(f){if(favs.apres===false||!f||f.acc>150)return;const now=f.t||Date.now();
 if(dwell&&Math.hypot(f.x-dwell.x,f.z-dwell.z)<=LEAVE_M){dwell.tl=now;if(!dwell.v)dwell.v=venueAt(f.x,f.z,f.acc);dwellSave();return}
 if(dwell&&dwell.v){const mins=(now-dwell.t0)/6e4,gap=now-dwell.tl,hm=favs.stay,atHome=hm&&Math.hypot(hm.x-dwell.x,hm.z-dwell.z)<200;
  if(mins>=APRES_MIN&&gap<6*3600e3&&!atHome)apresAsk(dwell.v,mins)}
 dwell={x:Math.round(f.x),z:Math.round(f.z),t0:now,tl:now,v:venueAt(f.x,f.z,f.acc)};dwellSave()}
const fmtMins=m=>m<60?Math.round(m)+' min':Math.floor(m/60)+' h'+(Math.round(m%60)?' '+Math.round(m%60)+' min':'');
let apQ=null;
function apresAsk(venue,mins){if(!apQ){apQ=document.createElement('div');apQ.id='apresQ';apQ.setAttribute('role','dialog');apQ.setAttribute('aria-modal','true');apQ.setAttribute('aria-labelledby','apQh');document.body.appendChild(apQ)}
 const h=favs.stay,lk=favs.locker&&!favs.lockerAtStay;
 apQ.innerHTML=`<div class="apbox"><span class="apic">${ic('apres')}</span><h3 id="apQh">Heading back out?</h3><p>You've been at <b>${esc(venue)}</b> for ${fmtMins(mins)}.</p>
  <button class="pri" data-q="easy">Easiest route home<small>${h?`${lk?'Via your locker, then ':'To '}${esc(h.n)} · blue runs wherever possible`:'Tell the map where you\'re staying first'}</small></button>
  <button data-q="level">I'm happy to stick to my level<small>Keep skiing. Routes stay as you had them.</small></button>
  <button class="lnk" data-q="x">Not now</button></div>`;
 apQ.classList.add('show');if(navigator.vibrate)navigator.vibrate([20,60,20]);
 apQ.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{apQ.classList.remove('show');const q=b.dataset.q;
  if(q==='easy')favGoHome('easy');else if(q==='level')showToast('Enjoy! Ski safe.')});mapInvalidate()}

// ---------- start up ----------
Object.keys(FAVK).forEach(k=>{if(favs[k])applyFav(k)});favSave();
Object.assign(window,{favAct,favCard,favPL,setBase,clearBase,loadBase});
window.__favs={favs,favFix,apresAsk,setFav,favGoHome,openFavEdit,dwell:()=>dwell,APRES_MIN};
