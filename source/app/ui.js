// ---------- map-app shell (search, chips, side panel / bottom sheet, floating controls) ----------
// Inlined into template.html by pipeline/assemble.py (placeholder /*__UI__*/), after plan.js. It re-hosts the existing
// card, route and plan panels inside one sheet and drives the existing (now hidden) bottom-bar buttons, so routing,
// cards and plan logic are untouched.
{
const P={lock:'M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1h1zm2 0h6V7a3 3 0 0 0-6 0v3z',star:'M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8l-6.3 3.6 1.5-7.1-5.4-4.9L9 8.6z',
 search:'M10 3a7 7 0 1 0 4.2 12.6l5.1 5.1 1.4-1.4-5.1-5.1A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
 dir:'M12 1.6 1.6 12 12 22.4 22.4 12 12 1.6zM13 14.5V12h-3v3H8v-4a1 1 0 0 1 1-1h4V7.5l3.5 3.5-3.5 3.5z',
 start:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',plus:'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',minus:'M5 11h14v2H5z',
 cal:'M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V2zM5 9v11h14V9H5zm2 2h4v4H7v-4z',
 home:'M12 3 2 11h3v9h5v-6h4v6h5v-9h3L12 3z',eye:'M12 5C6.5 5 2.7 8.6 1 12c1.7 3.4 5.5 7 11 7s9.3-3.6 11-7c-1.7-3.4-5.5-7-11-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-2a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
 pin:'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z',play:'M8 5v14l11-7z',
 trash:'M9 3h6l1 2h4v2H4V5h4l1-2zM6 9h12l-1 12H7L6 9z',ext:'M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14V3zM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
 locate:'M11 2h2v3.1A7 7 0 0 1 18.9 11H22v2h-3.1A7 7 0 0 1 13 18.9V22h-2v-3.1A7 7 0 0 1 5.1 13H2v-2h3.1A7 7 0 0 1 11 5.1V2zm1 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
 layers:'M12 2 1 8l11 6 11-6-11-6zm0 15-8.8-4.8L1 13.4l11 6 11-6-2.2-1.2L12 17z',back:'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z',
 close:'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z',swap:'M7 3 3 7h3v7h2V7h3L7 3zm10 18 4-4h-3v-7h-2v7h-3l4 4z',
 apres:'M4 5h13v3h1a3 3 0 0 1 0 6h-1.3A6 6 0 0 1 11 18h-1a6 6 0 0 1-6-6V5zm13 5v2h1a1 1 0 0 0 0-2h-1zM3 20h15v2H3z',
 hut:'M12 2 1 11h3v10h6v-6h4v6h6V11h3L12 2zm0 4.6 5 4V19h-1v-6H8v6H7v-8.4l5-4z',
 food:'M11 2v7H9V2H7v7H5V2H3v8a3 3 0 0 0 3 3v9h2v-9a3 3 0 0 0 3-3V2zm6 0c-2 0-3 2.2-3 5v6h2v9h2V2h-1z',
 lift:'M2 4.5 22 2v2l-9 1.1V7h4a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V9a2 2 0 0 1 2-2h4V5.4L2 6.5v-2zM7 9v4h4V9H7zm6 0v4h4V9h-4z',
 run:'M14 5l-3.8 5.2 2.9 3.8-1.6 1.2L7.5 10 2 19h20L14 5z',town:'M3 21V9l6-4v3l6-4v6h6v11H3zm4-3h2v-3H7v3zm4 0h2v-3h-2v3zm4 0h2v-3h-2v3z',
 walk:'M13 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.3 7.3 0 0 0 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5 0-.8.1L6 8.3V13h2V9.6l1.8-.7z',
 follow:'M12 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM6 21l2.5-9H11l-1.5 9H6zm12 0h-3.5L13 12h2.5L18 21zM4 21h16v2H4z',
 map:'M15 4.5 9 2.4 3 4.6v17l6-2.2 6 2.1 6-2.2V2.3l-6 2.2zM10 5l4 1.4v12.6L10 17.6V5z',dot:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
 info:'M11 7h2v2h-2V7zm0 4h2v6h-2v-6zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z',
 person:'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4 0-8 2-8 5v2h16v-2c0-3-4-5-8-5z',
 rotl:'M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z',rotr:'M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z'};
const svgURL=(d,fill)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path fill='${fill||'#000'}' d='${d}'/></svg>`)}")`;
const R=document.documentElement.style;Object.entries(P).forEach(([k,d])=>R.setProperty('--i-'+k,svgURL(d)));
R.setProperty('--bg-a',svgURL('M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z','#0f4c81'));
R.setProperty('--bg-b',svgURL(P.pin,'#d8322d'));R.setProperty('--bg-s',svgURL('M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z','#f2b632'));
const ic=n=>`<span class="ic" style="--ic:var(--i-${n})"></span>`;
const el=(tag,attrs={},html='')=>{const e=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));e.innerHTML=html;return e};
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const isPhone=()=>innerWidth<768;
const B=document.body;B.dataset.mode='over';

// ---------- build the shell ----------
const sbox=el('div',{id:'sbox',role:'search'},`${ic('search')}<input id="sq" type="search" placeholder="Search the ski area" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" aria-label="Search the ski area"><button id="sClr" aria-label="Clear search">${ic('close')}</button><button id="sDir" aria-label="Directions" title="Directions">${ic('dir')}</button><button id="sMe" aria-label="Account and groups" title="Account and groups"><span>${ic('person')}</span></button>`);
const sugg=el('div',{id:'sugg',role:'listbox'});
const CHIPS=[['favs','My places','home'],['apres','Après','apres'],['huts','Huts','hut'],['spots','Town spots','food'],['runs','Runs','run'],['lifts','Lifts','lift'],['days','Ski days','days'],['plan','Your plan','cal']];
const chips=el('div',{id:'chips'},CHIPS.map(([k,l,i])=>`<button data-c="${k}">${ic(i)}${l}</button>`).join(''));
const sheet=el('div',{id:'sheet','aria-label':'Details'},`<div id="shGrab" aria-hidden="true"></div><div id="shBar"><button id="shBack" aria-label="Back">${ic('back')}</button><button id="shClose" aria-label="Close">${ic('close')}</button></div><div id="shBody"></div>`);
const listp=el('div',{id:'listp',class:'pill panel hide'});
const fabs=el('div',{id:'fabs'},`<div id="rotG"><button class="fab sm" id="fRotL" aria-label="Rotate left" title="Rotate left (Shift+←)">${ic('rotl')}</button><button class="fab" id="fCompass" aria-label="Point north" title="Point north"><svg viewBox="0 0 24 24"><path d="M12 2 8.5 12h7z" fill="#d8322d"/><path d="M12 22l3.5-10h-7z" fill="#9aa4ad"/></svg></button><button class="fab sm" id="fRotR" aria-label="Rotate right" title="Rotate right (Shift+→)">${ic('rotr')}</button></div><button class="fab" id="fTilt" aria-label="Switch between 3D and flat view" title="Tilt (Shift+↑/↓)"><b>2D</b></button><button class="fab" id="fLocate" aria-label="Show where you are" title="You are here">${ic('locate')}</button><div id="zoomG"><button class="fab" id="fIn" aria-label="Zoom in">${ic('plus')}</button><button class="fab" id="fOut" aria-label="Zoom out">${ic('minus')}</button></div>`);
const fLayers=el('button',{id:'fLayers','aria-label':'Map view and legend'},`${ic('layers')}<span>Map</span>`);
const lyr=el('div',{id:'lyr'},`<h4>View</h4><div class="modes"><button data-m="bOver">${ic('map')}Map</button><button data-m="bWalk">${ic('walk')}Walk</button><button data-m="bFollow">${ic('follow')}Follow</button></div>`);
const backMap=el('button',{id:'backMap'},`${ic('back')}Back to map`);
const toast=el('div',{id:'toast',role:'status'});
[sheet,sbox,sugg,chips,fabs,fLayers,lyr,backMap,toast].forEach(e=>B.appendChild(e));
lyr.appendChild($('legend'));
// ---------- weather chip: first in the chip row, sticky on the left ----------
// Temperature now at the area's weather point (region.json weather; Open-Meteo: free, no key; only those coordinates are sent), the local
// time and where the sun is. Scrolling the chip row shrinks it to a circle with just the temperature; tap it to scroll back.
{const W={c:null,code:null,day:1,t:0,at:0},ck=$('clock');ck.id='wx';ck.className='';ck.setAttribute('role','button');ck.setAttribute('aria-label','Weather and time in '+REG.shortName);const WXP=Object.assign({lat:ORG.lat,lon:ORG.lon,name:REG.shortName},REG.weather||{}),WXK=RKEY('urc_wx');
 ck.innerHTML='<span class="wxi"></span><b class="wxt">--°</b><span class="wxd"><b></b><small></small></span>';chips.prepend(ck);
 const I={sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2zm0 19h2v3h-2zM1 11h3v2H1zm19 0h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zm12.1 12.1 1.4-1.4 2.1 2.1-1.4 1.4zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1zM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1z',
  moon:'M14.5 2A9.5 9.5 0 1 0 22 15.3 8 8 0 0 1 14.5 2z',cloud:'M6.5 19a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 17.7 9a5 5 0 0 1-.2 10z',
  snow:'M11 2h2v7.3l5.2-3 1 1.7L14 11l5.2 3-1 1.7-5.2-3V20h-2v-7.3l-5.2 3-1-1.7L10 11 4.8 8l1-1.7 5.2 3z',
  rain:'M6.5 15a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 17.7 5a5 5 0 0 1-.2 10zM8 17h2l-1 4H7zm5 0h2l-1 4h-2z'};
 Object.entries(I).forEach(([k,d])=>R.setProperty('--i-wx'+k,svgURL(d)));
 const kind=c=>c==null?(W.day?'sun':'moon'):c<=1?(W.day?'sun':'moon'):c<=48?'cloud':(c>=71&&c<=77)||c===85||c===86?'snow':'rain';
 const say={sun:'clear',moon:'clear',cloud:'cloudy',snow:'snowing',rain:'rain'};
 const render=()=>{ck.querySelector('.wxt').textContent=W.c==null?'--°':uTemp(W.c);ck.querySelector('.wxi').innerHTML=ic('wx'+kind(W.code))};
 window.wxClock=(time,sub)=>{ck.querySelector('.wxd b').textContent=time;ck.querySelector('.wxd small').textContent=sub};
 try{const o=JSON.parse(localStorage.getItem(WXK)||'null');if(o&&Date.now()-o.at<3*3600e3)Object.assign(W,o,{t:0})}catch(e){}   // last reading, for a quick start
 async function load(){if(document.hidden||Date.now()-W.t<20*60e3)return;W.t=Date.now();
  try{const j=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${WXP.lat}&longitude=${WXP.lon}${WXP.elev!=null?'&elevation='+WXP.elev:''}&current=temperature_2m,weather_code,is_day&timezone=${encodeURIComponent(REG.tz)}`)).json();
   const c=j.current;if(c&&isFinite(c.temperature_2m)){Object.assign(W,{c:c.temperature_2m,code:c.weather_code,day:c.is_day,at:Date.now()});render();try{localStorage.setItem(WXK,JSON.stringify({c:W.c,code:W.code,day:W.day,at:W.at}))}catch(e){}}}
  catch(e){W.t=Date.now()-15*60e3}}   // offline: try again in about 5 minutes
 render();load();setInterval(load,5*60e3);document.addEventListener('visibilitychange',load);addEventListener('units',render);
 chips.addEventListener('scroll',()=>{const m=chips.scrollLeft>6;ck.classList.toggle('mini',m);chips.classList.toggle('scrolled',m)},{passive:true});
 ck.onclick=()=>{if(ck.classList.contains('mini')){chips.scrollTo({left:0,behavior:'smooth'});return}
  showToast(W.c==null?'Weather unavailable right now.':`${WXP.name}: ${uTemp(W.c)}, ${say[kind(W.code)]}. Updated ${new Date(W.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}.`)};}
// ---------- settings (in the Map panel): units ----------
{const set=el('div',{class:'set'},`<h4>Settings</h4>
  <div class="setrow"><span>Temperature</span><div class="seg" data-u="t"><button data-v="c">°C</button><button data-v="f">°F</button></div></div>
  <div class="setrow"><span>Distance &amp; speed</span><div class="seg" data-u="d"><button data-v="m">Metric</button><button data-v="i">Imperial</button></div></div>
  <p class="note" style="margin:2px 0 0;font-size:12px;color:var(--sub)" id="uNote"></p>`);
 lyr.appendChild(set);
 const sync=()=>{set.querySelectorAll('[data-u]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===units[g.dataset.u])));
  $('uNote').textContent=units.d==='i'?'Heights in feet, distances in feet and miles, speeds in mph.':'Heights in metres, distances in metres and km, speeds in km/h.'};
 set.querySelectorAll('[data-u] button').forEach(b=>b.onclick=()=>{setUnits(b.parentElement.dataset.u,b.dataset.v);sync()});sync()}
addEventListener('units',()=>{IDX=null});
addEventListener('live',()=>{if(!listp.classList.contains('hide')&&(curList==='runs'||curList==='lifts'))renderList(curList);if(card.dataset.k==='run'||card.dataset.k==='lift')showCard(card.dataset.k,card.dataset.i)});
lyr.appendChild(el('p',{class:'note lvleg'},(REG.live?'Faded runs and lifts are closed today (live from the lift company; season dates when there is no live reading).':'Faded runs and lifts are closed today, going by the season dates. There is no live lift status for this area yet.')));lyr.appendChild(el('button',{class:'lnk',id:'lyrAreas'},'All ski areas'));lyr.appendChild(el('button',{class:'lnk',id:'lyrHelp'},'About this map and skis / board'));
lyr.appendChild(el('p',{class:'attr'},'Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'));
const shBody=$('shBody');[card,$('routep'),$('planp'),listp].forEach(p=>shBody.appendChild(p));

// Directions panel: Google-style stacked fields with a swap button.
{const rp=$('routep'),fields=el('div',{class:'rt-fields'});rp.insertBefore(el('div',{class:'rt-head'},'<h3>Directions</h3>'),rp.firstChild);
 rp.insertBefore(fields,$('rFrom'));['rFrom','rStops','rAdd','rTo','rSwap'].forEach(id=>fields.appendChild($(id)));
 $('rAdd').textContent='+ Add stop';$('rGo').textContent='Get directions';$('rFrom').setAttribute('aria-label','Start');$('rTo').setAttribute('aria-label','Destination')}

// Typing in any field must not drive the 3D camera (the map listens for keys on window).
['keydown','keyup'].forEach(t=>document.addEventListener(t,e=>{if(/^(INPUT|TEXTAREA)$/.test(e.target.tagName))e.stopPropagation()}));

const showToast=window.showToast=(msg,ms=3200)=>{toast.textContent=msg;toast.classList.add('show');clearTimeout(showToast.t);showToast.t=setTimeout(()=>toast.classList.remove('show'),ms)};

// ---------- camera fly-to ----------
let tw=null;
function fly(x,z,r){if(mode!=='over')$('bOver').click();const o=st.orb;let tx=x,tz=z;r=r||o.r;
 if(isPhone()){const k=r*.22;tx+=Math.sin(o.th)*k;tz+=Math.cos(o.th)*k}   // keep the place above the half-open sheet
 else{const px=204*r/900;tx-=Math.cos(o.th)*px;tz+=Math.sin(o.th)*px}     // centre it in the map area beside the side panel
 tw={t0:performance.now(),d:700,a:{x:o.tx,z:o.tz,r:o.r},b:{x:tx,z:tz,r}};mapInvalidate()}
renderer.domElement.addEventListener('pointerdown',()=>{tw=null},true);

// ---------- sheet manager ----------
const PAGES=[card,$('routep'),$('planp'),listp];
let active=null,hist=[],snap='half',restoring=false;
const SNAP=()=>({peek:Math.min(220,Math.round(innerHeight*.3)),half:Math.round(innerHeight*.52),full:sheet.offsetHeight||Math.round(innerHeight*.9)});
function setSnap(s){if(isPhone())snap=s;const h=isPhone()?SNAP()[snap]:0;R.setProperty('--sheetH',h+'px');sheet.classList.toggle('full',snap==='full'||!isPhone());B.classList.toggle('sheet-tall',isPhone()&&snap!=='peek')}
function openSheet(s){B.classList.add('sheet-open');setSnap(isPhone()?s:'full')}
function closeSheet(){B.classList.remove('sheet-open','sheet-tall');R.setProperty('--sheetH','0px');active=null;hist=[];sheet.classList.remove('can-back');setChip(null)}
function hidePage(p){if(!p)return;p.classList.add('hide');if(p===card)card.dataset.k='';if(p.id==='routep')$('bRoute').classList.remove('on');if(p.id==='planp')closePlan()}
const defSnap=p=>p===card?'half':p.id==='routep'?'half':'half';
const sheetObs=new MutationObserver(recs=>{const shown=recs.filter(r=>/\bhide\b/.test(r.oldValue||'')&&!r.target.classList.contains('hide')).map(r=>r.target);
 if(shown.length){const p=shown[shown.length-1],prev=active;
  if(restoring)restoring=false;else if(prev===listp&&p===card)hist.push(listp);else if(p!==card||prev!==card)hist=[];
  active=p;PAGES.forEach(q=>{if(q!==p&&!q.classList.contains('hide'))hidePage(q)});
  sheet.classList.toggle('can-back',hist.length>0);setChip(p===listp?curList:p.id==='planp'?'plan':null);
  if(!B.classList.contains('sheet-open'))openSheet(defSnap(p));else if(isPhone()&&snap==='peek'&&p!==prev)setSnap(defSnap(p));
  if(prev!==p)shBody.scrollTop=0;if(p===card)fitCard();return}
 if(active&&active.classList.contains('hide')){const vis=PAGES.find(q=>!q.classList.contains('hide'));if(vis)active=vis;else closeSheet()}});
// Short place cards: shrink the half-open sheet to the content, like a map app's place preview.
function fitCard(){if(!isPhone()||snap!=='half')return;requestAnimationFrame(()=>{const S=SNAP(),h=Math.min(S.half,card.offsetHeight+34);R.setProperty('--sheetH',h+'px');B.classList.toggle('sheet-tall',h>S.peek+40)})}
new MutationObserver(()=>{if(active===card){shBody.scrollTop=0;fitCard()}}).observe(card,{childList:true});
PAGES.forEach(p=>sheetObs.observe(p,{attributes:true,attributeFilter:['class'],attributeOldValue:true}));
$('shClose').onclick=()=>hidePage(active);
$('shBack').onclick=()=>{const p=hist.pop();if(!p)return;restoring=true;p.classList.remove('hide')};
// Route results arrive while the sheet may be collapsed: lift it so the steps show.
new MutationObserver(()=>{if(active&&active.id==='routep'&&isPhone()&&snap==='peek'&&$('rOut').innerHTML)setSnap('half')}).observe($('rOut'),{childList:true});

// Drag the bottom sheet (phone): grab anywhere when not fully open, or pull down from the top of the content.
{let y0=0,h0=0,drag=null,lastY=0,lastT=0,v=0;
 const cur=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sheetH'))||0;
 const begin=y=>{y0=lastY=y;lastT=performance.now();h0=cur();drag=null;v=0};
 const move=(y,e)=>{const dy=y-y0;if(drag===null){if(Math.abs(dy)<7)return;const scrolled=shBody.scrollTop>0;drag=!(snap==='full'&&(scrolled||dy<0))||e.target.closest('#shGrab')!=null;if(drag)sheet.classList.add('dragging')}
  if(!drag)return;if(e.cancelable)e.preventDefault();const now=performance.now();v=(y-lastY)/Math.max(1,now-lastT);lastY=y;lastT=now;
  const S=SNAP();R.setProperty('--sheetH',Math.max(60,Math.min(S.full,h0-dy))+'px')};
 const end=()=>{if(!drag){drag=null;return}sheet.classList.remove('dragging');const h=cur(),S=SNAP();drag=null;
  if(v>.9||h<S.peek*.55){if(snap==='peek'||h<S.peek*.55){hidePage(active);return}}
  const order=['peek','half','full'];let best=order.reduce((a,b)=>Math.abs(S[b]-h)<Math.abs(S[a]-h)?b:a);
  if(v<-.6)best=order[Math.min(2,order.indexOf(best)+(S[best]<h?1:0))];else if(v>.6)best=order[Math.max(0,order.indexOf(best)-(S[best]>h?1:0))];setSnap(best)};
 sheet.addEventListener('touchstart',e=>{if(!isPhone()||e.target.closest('input,select,textarea'))return;begin(e.touches[0].clientY)},{passive:true});
 sheet.addEventListener('touchmove',e=>{if(!isPhone()||e.target.closest('input,select,textarea'))return;move(e.touches[0].clientY,e)},{passive:false});
 sheet.addEventListener('touchend',()=>isPhone()&&end());
 const g=$('shGrab');g.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;g.setPointerCapture(e.pointerId);begin(e.clientY)});
 g.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&g.hasPointerCapture(e.pointerId))move(e.clientY,e)});
 g.addEventListener('pointerup',e=>{if(e.pointerType==='touch')return;if(drag)end();else setSnap(snap==='peek'?'half':snap==='half'?'full':'peek')});
 g.addEventListener('click',e=>{if(e.pointerType==='touch'||e.detail===0)setSnap(snap==='peek'?'half':snap==='half'?'full':'peek')})}
addEventListener('resize',()=>{if(B.classList.contains('sheet-open'))setSnap(snap)});

// ---------- search ----------
const fmtM=e=>e?uAlt(e):'';
const SPOTCAT={bar:'Bar',eat:'Restaurant',apres:'Après-ski',night:'Night venue'};
let IDX=null;
function index(){if(IDX)return IDX;IDX=[];
 huts.forEach((h,i)=>IDX.push({x:h.x,z:h.z,t:h.n,s:`${h.ap?'Après':'Mountain hut'} · ${h.a} · ${fmtM(h.e)}`,ic:h.ap?'apres':'hut',kind:h.ap?'apres':'hut',go:()=>{fly(h.x,h.z,2200);showCard('hut',i)}}));
 SPOTS.forEach((s,i)=>IDX.push({x:s.x,z:s.z,t:s.n,s:`${SPOTCAT[s.c]||'Town spot'} · ${s.t}`,ic:'food',kind:'spot',go:()=>{fly(s.x,s.z,1100);showCard('spot',i)}}));
 const seen=new Map();runs.forEach(o=>{if(!o.r.n||isShared(o.r))return;const k=runKey(o.r),c=seen.get(k);if(!c||o.r.L>c.r.L)seen.set(k,o)});
 [...seen.values()].sort((a,b)=>(a.r.no||999)-(b.r.no||999)).forEach(o=>IDX.push({t:runName(o),s:`${DN[o.r.k]} · ${o.r.a}`,e:fmtRunLen(o),dot:COL[o.r.k],kind:'run',area:o.r.a,no:o.r.no,ri:o.i,
  go:()=>{const m=o.sp[o.sp.length>>1];fly(m.x,m.z,2600);showCard('run',o.i)}}));
 liftObjs.forEach((o,i)=>{const L=o.L,m=o.path[o.path.length>>1];IDX.push({t:L.n,s:`${L.t==='g'?'Gondola':L.t==='s'?'Drag lift':'Chairlift'} · ${L.a} · last ride ${liftHM(L,italyNow().day).c}`,ic:'lift',kind:'lift',area:L.a,L,li:i,
  go:()=>{fly(m.x,m.z,2600);showCard('lift',i)}})});
 D.towns.forEach(t=>IDX.push({t:t.n,s:`Town · ${fmtM(t.e)}`,ic:'town',kind:'town',go:()=>{hidePage(active);fly(t.x,t.z,3200)}}));
 D.peaks.forEach(p=>IDX.push({t:p.n,s:`Peak · ${fmtM(p.e)}`,ic:'run',kind:'peak',go:()=>{hidePage(active);fly(p.x,p.z,4200)}}));
 return IDX}
const extras=()=>{const out=[];PL.forEach((p,i)=>{if((p.fav&&p.g==='My places')||(p.pin&&p.g==='Pins'))out.push({t:p.fav?p.n.replace(/^[^·]+ · /,''):p.n,s:p.fav?'Your '+FAVK[p.fav].t.toLowerCase():'Dropped pin',ic:p.fav?FAVK[p.fav].ic:'pin',go:()=>{fly(p.x,p.z,1600);showCard('pin',i)}})});return out};
function rowHTML(r,i){return `<button class="srow" data-i="${i}" role="option"><span class="bub${r.dot?' dot':''}" style="${r.dot?'--c:'+r.dot:''}">${r.dot?'':ic(r.ic||'pin')}</span><span><b>${esc(r.t)}</b><small>${esc(r.s||'')}</small></span><em>${esc(r.e||'')}</em></button>`}
let shown=[];
function search(q){const n=norm(q).trim();
 if(!n){shown=[];const ex=extras();let h='';
  if(hasMe)ex.unshift({t:'You are here',s:'Your saved position',ic:'locate',go:()=>fly(st.pos.x,st.pos.z,1500)});
  ex.forEach(r=>shown.push(r));
  CHIPS.forEach(([k,l,i])=>shown.push({t:l,s:k==='plan'?'The trip\'s day-by-day plan':k==='days'?'Your recorded days, run by run':'Browse the list',ic:i,go:()=>openList(k)}));
  h=(ex.length?'<div class="shead">Yours</div>'+ex.map((r,i)=>rowHTML(r,i)).join(''):'')+'<div class="shead">Browse</div>'+shown.slice(ex.length).map((r,i)=>rowHTML(r,i+ex.length)).join('');
  sugg.innerHTML=h;sugg.classList.add('show');return}
 const words=n.split(/\s+/);
 shown=[...index(),...extras()].map(r=>{const t=norm(r.t),s=norm(r.s);let sc=0;
  if(t.startsWith(n))sc=6;else if(t.split(/[\s'’-]+/).some(w=>w.startsWith(words[0])))sc=4;else if(t.includes(n))sc=3;
  if(r.no&&String(r.no)===n)sc=7;if(!sc&&words.every(w=>t.includes(w)||s.includes(w)))sc=1;return [sc,r]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]||a[1].t.localeCompare(b[1].t)).slice(0,12).map(x=>x[1]);
 sugg.innerHTML=shown.length?shown.map(rowHTML).join(''):`<div class="shead">No matches</div><p class="note" style="padding:0 16px 10px">Try a hut, run number, lift or town.</p>`;sugg.classList.add('show')}
const sq=$('sq');
sq.addEventListener('focus',()=>{search(sq.value);lyr.classList.remove('show')});
sq.addEventListener('input',()=>{sbox.classList.toggle('has',!!sq.value);search(sq.value)});
sq.addEventListener('keydown',e=>{if(e.key==='Enter'&&shown[0]){pick(0)}else if(e.key==='Escape'){closeSugg();sq.blur()}});
sugg.addEventListener('pointerdown',e=>e.preventDefault());   // keep focus so the click lands
sugg.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)pick(+b.dataset.i)});
function pick(i){const r=shown[i];if(!r)return;sq.value=r.t;sbox.classList.add('has');closeSugg();sq.blur();r.go()}
function closeSugg(){sugg.classList.remove('show')}
$('sClr').onclick=()=>{sq.value='';sbox.classList.remove('has');sq.focus();search('')};
$('sDir').onclick=()=>{closeSugg();openRoute()};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sbox,#sugg'))closeSugg();if(!e.target.closest('#lyr,#fLayers'))lyr.classList.remove('show')});

// ---------- category lists ----------
let listKind=null,listArea='All',curList=null,liveShow='all';
function setChip(k){listKind=k;chips.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===k))}
function openList(k){closeSugg();if(k==='plan'){openPlan();return}if(k==='favs'){openFavs();return}if(k==='days'){openDays();return}if(k==='stays'){openTrip();return}listArea='All';curList=k;renderList(k);listp.classList.remove('hide');setChip(k)}
// Where the user is, for "nearest first" lists: GPS when inside the ski area (outside = viewing, so the map centre);
// without GPS, the saved "You are here", else your Home, else your base camp, else the map centre.
function userRef(){if(gps.inside&&gps.fix)return{x:gps.fix.x,z:gps.fix.z,what:'your location'};if(gps.fix&&!gps.inside)return{x:st.orb.tx,z:st.orb.tz,what:'the middle of the map'};
 if(hasMe)return{x:st.pos.x,z:st.pos.z,what:'where you are'};for(const k of ['stay','base']){const b=PL.find(p=>p.fav===k&&p.g==='My places');if(b)return{x:b.x,z:b.z,what:k==='stay'?'where you\'re staying':'your base camp'}}
 return{x:st.orb.tx,z:st.orb.tz,what:'the middle of the map'}}
const fmtDist=m=>uLen(m);
function renderList(k){const all=index(),day=italyNow().day;let rows,title,areas=null;
 if(k==='apres'){title='Après';rows=all.filter(r=>r.kind==='apres'||(r.kind==='spot'&&/Après|Bar|Night/.test(r.s)))}
 else if(k==='huts'){title='Mountain huts';rows=all.filter(r=>r.kind==='hut'||r.kind==='apres')}
 else if(k==='spots'){title='Town spots';rows=all.filter(r=>r.kind==='spot')}
 else if(k==='runs'){title='Runs';areas=['All',...RUN_AREAS];rows=all.filter(r=>r.kind==='run'&&(listArea==='All'||r.area===listArea))}
 else{title='Lifts';areas=['All',...REG.areas.map(a=>a.name)];rows=all.filter(r=>r.kind==='lift'&&(listArea==='All'||liftArea(r.L)===listArea)).map(r=>{const lv=liveLift(r.li,day);return Object.assign({},r,{e:lv?(lv.open?(LIVE_DAILY?'Open today':'Open now'):lv.later?'Not open yet':'Closed'):liftOpen(r.L,day)?'Open today':'Closed today',shut:lv?!lv.open:!liftOpen(r.L,day)})})}
 if(k==='runs')rows=rows.map(r=>{const lv=liveRun(r.ri,day);return lv?Object.assign({},r,{e:(lv.open?'Open · ':lv.later?'Not open yet · ':'Closed · ')+r.e,shut:!lv.open}):runOpen(runs[r.ri],day)?r:Object.assign({},r,{e:'Closed today · '+r.e,shut:true})});
 // live status: show what's open first, or only open / only closed
 if((k==='runs'||k==='lifts')&&LIVE.ok&&LIVE.day===day){if(liveShow==='open')rows=rows.filter(r=>!r.shut);else if(liveShow==='closed')rows=rows.filter(r=>r.shut);else rows=rows.slice().sort((a,b)=>(a.shut?1:0)-(b.shut?1:0))}
 let near=null;if(k==='apres'||k==='huts'||k==='spots'){near=userRef();rows=rows.map(r=>Object.assign({},r,{d:Math.hypot(r.x-near.x,r.z-near.z)})).sort((a,b)=>a.d-b.d).map(r=>Object.assign(r,{e:fmtDist(r.d)}))}
 listp._rows=rows;
 listp.innerHTML=`<div class="lh"><h3 style="margin:0">${title}</h3></div>${areas?`<div class="lfil">${areas.map(a=>`<button data-a="${esc(a)}" class="${a===listArea?'on':''}">${esc(a)}</button>`).join('')}</div>`:''}${(k==='runs'||k==='lifts')&&typeof liveSummary==='function'?liveSummary(k,liveShow):''}<p class="note">${rows.length} ${rows.length===1?'place':'places'}${near?' · nearest to '+near.what+' first':''}${k==='lifts'?' · lifts run from '+OPEN_HM:''}</p>${rows.map(rowHTML).join('')}`;
 listp.querySelectorAll('[data-live]').forEach(b=>b.onclick=()=>{liveShow=b.dataset.live;renderList(k)});
 listp.querySelectorAll('.srow').forEach((b,j)=>{if(rows[j]&&rows[j].shut)b.classList.add('shut')});
 listp.querySelectorAll('.lfil [data-a]').forEach(b=>b.onclick=()=>{listArea=b.dataset.a;renderList(k)});
 listp.querySelectorAll('.srow').forEach(b=>b.onclick=()=>listp._rows[+b.dataset.i].go())}
chips.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;if(b.classList.contains('on')&&active){hidePage(active);return}openList(b.dataset.c)});

// ---------- floating controls ----------
$('fIn').onclick=()=>{tw=null;st.orb.r=Math.max(200,st.orb.r*.6)};
$('fOut').onclick=()=>{tw=null;st.orb.r=Math.min(30000,st.orb.r/.6)};
// Button animations stack: a new one starts from where the running one was heading.
const goal=()=>{const o=st.orb,g=tw&&tw.b.th!=null?tw.b:null;return{th:g?g.th:o.th,ph:g&&g.ph!=null?g.ph:o.ph}};
const turn=(dth,dph)=>{const o=st.orb,G=goal();tw={t0:performance.now(),d:350,a:{x:o.tx,z:o.tz,r:o.r,th:o.th,ph:o.ph},b:{x:o.tx,z:o.tz,r:o.r,th:G.th+dth,ph:Math.min(1.5,Math.max(.12,G.ph+dph))}}};
$('fRotL').onclick=()=>turn(-Math.PI/4,0);$('fRotR').onclick=()=>turn(Math.PI/4,0);
$('fTilt').onclick=()=>{const o=st.orb,G=goal(),flat=G.ph>1.2;tw={t0:performance.now(),d:500,a:{x:o.tx,z:o.tz,r:o.r,th:o.th,ph:o.ph},b:{x:o.tx,z:o.tz,r:o.r,th:G.th,ph:flat?.62:1.48}}};
$('fCompass').onclick=()=>{const o=st.orb,t=Math.round(o.th/(2*Math.PI))*2*Math.PI;tw={t0:performance.now(),d:500,a:{x:o.tx,z:o.tz,r:o.r,th:o.th},b:{x:o.tx,z:o.tz,r:o.r,th:t}}};
// ---------- GPS (own phone only) ----------
// Starts the first time the locate button is tapped (or silently on later visits once allowed). Inside the mapped ski
// area (towns included) it drives the blue "You are here" dot, an accuracy circle and a heading wedge; outside the area
// the map is viewing-only. Nothing is sent anywhere.
// Battery: the dot uses the app's one shared location watcher (geoSub in strava.js), so it never runs a second GPS
// session next to sharing, directions or recording. Watching pauses while the page is hidden. More than FAR_M from the
// ski area (at home, travelling) it asks for coarse fixes only. A fix that doesn't visibly change the dot doesn't redraw
// the 3D map. The screen-awake lock lets go after IDLE_MS without moving, unless directions are on.
// Inside the iOS app (Capacitor) the native permission check; on the website, the browser's.
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const CapGeo=NATIVE&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Geolocation||null;
if(NATIVE&&window.Capacitor.Plugins.StatusBar)window.Capacitor.Plugins.StatusBar.setStyle({style:'LIGHT'}).catch(()=>{});
const gps={on:false,fix:null,inside:false,follow:false,warned:false,id:null,far:false,movedAt:Date.now(),moveAt:null};
const FAR_M=30000,IDLE_MS=2*60e3,MOVE_M=15;
const areaDist=(x,z)=>Math.hypot(Math.max(G.x0-x,0,x-G.x1),Math.max(G.y0+z,0,-z-G.y1));
const locB=$('fLocate');
const setLocBtn=()=>{locB.classList.toggle('wait',gps.on&&!gps.fix);locB.classList.toggle('on',gps.inside);locB.classList.toggle('follow',gps.inside&&gps.follow);if(typeof wake==='function')wake();mapInvalidate()};
const accRing=(()=>{const g=new THREE.CircleGeometry(1,48);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x1a73e8,transparent:true,opacity:.15,depthTest:false,depthWrite:false}));m.renderOrder=19;m.visible=false;scene.add(m);return m})();
const headCone=(()=>{const g=new THREE.CircleGeometry(1,20,Math.PI/2-.42,.84);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x1a73e8,transparent:true,opacity:.35,depthTest:false,depthWrite:false}));m.renderOrder=20;m.visible=false;scene.add(m);return m})();
function onFix(p){const [x,z]=LL(p.lat,p.lon),acc=Math.max(5,p.acc||30),hd=(p.speed>.6&&p.heading!=null&&!isNaN(p.heading)&&p.heading>=0)?p.heading:null,prev=gps.fix;
 const far=areaDist(x,z)>FAR_M;if(far!==gps.far){gps.far=far;if(gps.id!=null)geoSub('map',mapGeoOpt(),mapGeoCb)}   // coarse fixes while far away
 const m=gps.moveAt;if(!m||Math.hypot(x-m[0],z-m[1])>MOVE_M){gps.moveAt=[x,z];if(m){gps.movedAt=Date.now();if(!wakeLock)wake()}}
 // Same spot, same circle, same heading: keep the new time but skip the redraw (and the camera follow).
 if(prev&&gps.inside===inArea(x,z)&&Math.hypot(x-prev.x,z-prev.z)<1.5&&Math.abs(acc-prev.acc)<prev.acc*.25&&(hd==null)===(prev.hd==null)&&(hd==null||Math.abs(((hd-prev.hd+540)%360)-180)<15)){prev.t=Date.now();if(gps.inside)favFix(prev);return}   // the après check still counts the time spent here
 mapInvalidate();gps.fix={x,z,acc,hd,t:Date.now()};
 if(!inArea(x,z)){if(gps.inside||!gps.warned)showToast('You\'re outside the ski area, so the map is in viewing mode.');if(gps.inside){hasMe=false;updateMe()}gps.warned=true;gps.inside=false;setLocBtn();return}
 const first=!gps.inside;gps.inside=true;
 if(mode==='over'&&!st.ride){st.pos.set(x,0,z);hasMe=true;updateMe()}
 if(first||gps.follow)fly(x,z,first?Math.min(st.orb.r,2200):st.orb.r);setLocBtn();favFix(gps.fix)}
function onErr(e){if(e.code===1){showToast(NATIVE?'Location is off for SkiTrip. Turn it on in Settings › SkiTrip › Location.':'Location is off for this site. On iPhone: Settings › Privacy & Security › Location Services › Safari Websites.',6000);stopGps()}
 else if(!gps.fix)showToast('Can\'t get a GPS fix yet. Keep the map open outdoors for a moment.');setLocBtn()}
const mapGeoOpt=()=>({filter:2,acc:gps.far?'low':'high'});   // no background message: the dot never keeps watching with the screen locked
const mapGeoCb=(p,err)=>{if(err)onErr(err);else if(p)onFix(p)};
function watch(){if(gps.id!=null)return;gps.id='hub';
 if(CapGeo){CapGeo.requestPermissions().then(()=>{if(gps.id==='hub')geoSub('map',mapGeoOpt(),mapGeoCb)}).catch(()=>{gps.id=null;onErr({code:1})});return}
 geoSub('map',mapGeoOpt(),mapGeoCb)}
function unwatch(){if(gps.id==null)return;gps.id=null;geoUnsub('map')}
function startGps(follow){if(!CapGeo&&!('geolocation' in navigator)){showToast('Location isn\'t available on this device.');return}gps.on=true;gps.follow=follow;gps.movedAt=Date.now();watch();setLocBtn()}
function stopGps(){unwatch();gps.on=false;gps.inside=false;setLocBtn();wake()}
document.addEventListener('visibilitychange',()=>{if(!gps.on)return;if(document.hidden)unwatch();else{gps.movedAt=Date.now();watch();wake()}});
// Keep the screen awake while the map is following your GPS (like a navigation app), but only while you're moving or
// directions are on: standing in a lift queue or at a hut for IDLE_MS lets the screen sleep. Released otherwise.
let wakeLock=null;function wake(){const navOn=!!(window.__nav&&window.__nav.nav.on),want=gps.inside&&gps.follow&&!document.hidden&&(navOn||Date.now()-gps.movedAt<IDLE_MS);if(want&&!wakeLock&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wakeLock=l;l.addEventListener('release',()=>{wakeLock=null})}).catch(()=>{});else if(!want&&wakeLock){wakeLock.release().catch(()=>{});wakeLock=null}}
setInterval(()=>{if(wakeLock)wake()},20e3);
locB.onclick=()=>{if(!gps.on){startGps(true);return}
 if(gps.inside){gps.follow=true;fly(gps.fix.x,gps.fix.z,Math.min(st.orb.r,2200));setLocBtn()}
 else if(gps.fix)showToast('You\'re outside the ski area, so the map is in viewing mode.');else showToast('Finding you…')};
renderer.domElement.addEventListener('pointerdown',()=>{if(gps.follow){gps.follow=false;setLocBtn()}});
// Already allowed on an earlier visit? Pick up GPS straight away (no prompt).
try{if(CapGeo)CapGeo.checkPermissions().then(r=>{if(r.location==='granted')startGps(false)}).catch(()=>{});else if(navigator.permissions)navigator.permissions.query({name:'geolocation'}).then(r=>{if(r.state==='granted')startGps(false)}).catch(()=>{})}catch(_){}
window.__gps=gps;
fLayers.onclick=()=>lyr.classList.toggle('show');
lyr.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{$(b.dataset.m).click();lyr.classList.remove('show')});
$('lyrHelp').onclick=()=>{lyr.classList.remove('show');$('bHelp').click()};$('lyrAreas').onclick=()=>{lyr.classList.remove('show');openPlan('areas')};
$('sMe').onclick=()=>{closeSugg();openPlan(authed()?(activeTrip()?'account':'groups'):'plan')};
// Account button shows your initials once signed in.
(function meBtn(){const b=$('sMe');const n=authed()&&plan.me&&plan.me.profile&&plan.me.profile.name;b.classList.toggle('in',!!n);const h=n?initials(n):ic('person');if(b._h!==h){b._h=h;b.firstChild.innerHTML=h}setTimeout(meBtn,1500)})();
backMap.onclick=()=>$('bOver').click();
// Mirror the view mode from the (hidden) mode buttons.
const syncMode=()=>{const m=$('bWalk').classList.contains('on')?'walk':$('bFollow').classList.contains('on')?'follow':'over';
 if(B.dataset.mode!==m){B.dataset.mode=m;if(m!=='over'&&isPhone()&&active)hidePage(active)}
 fLayers.querySelector('span').textContent={over:'Map',walk:'Walk',follow:'Follow'}[m];
 lyr.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m==='b'+{over:'Over',walk:'Walk',follow:'Follow'}[m]))};
['bOver','bWalk','bFollow'].forEach(id=>new MutationObserver(syncMode).observe($(id),{attributes:true,attributeFilter:['class']}));syncMode();
const needle=$('fCompass').querySelector('svg');const tiltB=$('fTilt').querySelector('b');
// Runs before every drawn frame (render scheduler hook): button / fly-to tweens, compass, GPS ring and heading wedge.
let needleTh=null,tiltTxt='';
mapHook(now=>{if(tw){const k=Math.min(1,(now-tw.t0)/tw.d),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,o=st.orb;
  o.tx=tw.a.x+(tw.b.x-tw.a.x)*e;o.tz=tw.a.z+(tw.b.z-tw.a.z)*e;o.r=tw.a.r+(tw.b.r-tw.a.r)*e;if(tw.b.th!=null)o.th=tw.a.th+(tw.b.th-tw.a.th)*e;if(tw.b.ph!=null)o.ph=tw.a.ph+(tw.b.ph-tw.a.ph)*e;if(k>=1)tw=null}
 if(st.orb.th!==needleTh){needleTh=st.orb.th;needle.style.transform=`rotate(${needleTh}rad)`}
 if(gps.inside&&gps.fix&&mode==='over'){const f=gps.fix,y=hAt(f.x,f.z)+4;accRing.position.set(f.x,y,f.z);accRing.scale.setScalar(f.acc);accRing.visible=true;headCone.visible=f.hd!=null;if(f.hd!=null){headCone.position.set(f.x,y+1,f.z);headCone.scale.setScalar(lineW.value*5);headCone.rotation.y=-f.hd*Math.PI/180}}else accRing.visible=headCone.visible=false;const tt=st.orb.ph>1.2?'3D':'2D';if(tt!==tiltTxt){tiltTxt=tt;tiltB.textContent=tt}return !!tw});

// ---------- map gestures: tap empty map to dismiss, long-press / right-click to drop a pin ----------
// Frame a freshly found route inside the visible map: beside the side panel, or above the half-open sheet.
window.uiFitRoute=()=>{tw=null;const o=st.orb;if(isPhone()){o.r=Math.min(24000,o.r*1.35);const k=o.r*.2;o.tx+=Math.sin(o.th)*k;o.tz+=Math.cos(o.th)*k}else{o.r*=1.15;const px=204*o.r/900;o.tx-=Math.cos(o.th)*px;o.tz+=Math.sin(o.th)*px}};
window.uiMapTap=()=>{if(sugg.classList.contains('show')){closeSugg();sq.blur();return}if(lyr.classList.contains('show')){lyr.classList.remove('show');return}
 if(active===card||active===listp)hidePage(active);else if(active&&isPhone())setSnap('peek')};
{const cv=renderer.domElement;let lp=null,n=0;
 const dropAt=(cx,cy)=>{nd.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(nd,cam);const g=groundHit();if(!g)return;if(favPickAt(g.x,g.z))return;const pi=addPin(g.x,g.z);showCard('pin',pi);if(navigator.vibrate)navigator.vibrate(15)};
 cv.addEventListener('pointerdown',e=>{n++;clearTimeout(lp&&lp.t);if(mode!=='over'||n>1){lp=null;return}
  lp={x:e.clientX,y:e.clientY,btn:e.button,moved:0};if(e.button===0&&e.pointerType!=='mouse')lp.t=setTimeout(()=>{if(lp&&lp.moved<10&&n===1){lp.fired=true;dropAt(lp.x,lp.y)}},520)});
 cv.addEventListener('pointermove',e=>{if(lp){lp.moved=Math.max(lp.moved,Math.hypot(e.clientX-lp.x,e.clientY-lp.y));if(lp.moved>=10)clearTimeout(lp.t)}});
 const upH=e=>{n=Math.max(0,n-1);if(!lp)return;clearTimeout(lp.t);if(e.type==='pointerup'&&lp.btn===2&&lp.moved<6&&mode==='over')dropAt(e.clientX,e.clientY);lp=null};
 cv.addEventListener('pointerup',upH);cv.addEventListener('pointercancel',upH)}
addEventListener('keydown',e=>{if(e.key==='Escape'){closeSugg();lyr.classList.remove('show');if(active)hidePage(active)}});
/*__FAVS__*/
/*__DAYS__*/
/*__TRIP__*/
}
