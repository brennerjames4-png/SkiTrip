// ---------- Ski days: look back at each day, run by run ----------
// Inlined by pipeline/assemble.py at the end of ui.js (placeholder /*__DAYS__*/), inside ui.js's block, so it can use the
// shell's helpers (listp, setChip, ic, esc, showToast). The recording itself is strava.js (window.__ski) and the maths
// is skiday.js: each finished day keeps its runs (list: pistes, metres down, distance, top speed, off-piste) and its stops
// (stops: lunch, après or a break, and at which hut or bar). Recording doesn't need Strava or an account; days stay on this
// phone (the last 14). Units follow Map › Settings.
R.setProperty('--i-days',svgURL('M3 17.6 9 11.6l4 4 6.6-6.6H17V7h6v6h-2v-2.6l-8 8-4-4-4.6 4.6z'));
const dayHm=t=>t?new Date(t*1000).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:REG.tz}):'';   // the open area's time zone (all areas so far are on Central European time)
const dayDate=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
const dayDur=s=>{const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
const KCOL={G:'#1f9d55',B:'#2f6fd6',R:'#d8322d',K:'#16181b',U:'#e8590c',S:'#5b8fe0',P:'#f08a1c'};
let dayOpen=null;   // which day is expanded

// One run, and one stop, in the day's timeline.
const dayRunRow=(r,i)=>`<div class="drun"><span class="dno" style="--c:${r.off?'#7a5b2e':KCOL[r.k]||'#8a96a3'}">${i+1}</span>
 <div class="dmain"><b>${esc(r.name)}${r.off?' <em class="dtag">off-piste</em>':''}</b><small>${dayHm(r.t0)} · ${dayDur(r.t1-r.t0)}</small></div>
 <div class="dnums"><b>${uLen(r.dist,true)}</b><small>${uAlt(r.drop)} down · top ${uSpd(r.top)}</small></div></div>`;
const dayStopRow=s=>`<div class="dstop">${ic(s.kind==='Après'?'apres':s.kind==='Lunch'?'food':'dot')}<span>${s.kind}${s.place?' at '+esc(s.place):''} · ${dayHm(s.t0)}–${dayHm(s.t1)} (${dayDur(s.t1-s.t0)})</span></div>`;
function dayTimeline(list,stops){const items=[...(list||[]).map((r,i)=>({t:r.t0,h:dayRunRow(r,i)})),...(stops||[]).map(s=>({t:s.t0,h:dayStopRow(s)}))].sort((a,b)=>a.t-b.t);
 return items.length?items.map(x=>x.h).join(''):'<p class="note">No runs counted yet.</p>'}
const dayTotals=d=>`${d.runs||0} run${d.runs===1?'':'s'} · ${uAlt(d.vertical||0)} down · ${uLen(d.distance||0)} skied${d.top?` · top ${uSpd(d.top)}`:''}`;

function openDays(){closeSugg();card.classList.add('hide');curList='days';const S=window.__ski;if(!S){listp.innerHTML='<p class="note">Ski days aren\'t available here.</p>';listp.classList.remove('hide');return}
 const ski=S.ski,on=ski.auto,R=ski.R,rec=R&&R.s.mode==='recording',live=rec?S.skLive():null,app=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
 const status=rec?`<b>Recording</b> since ${dayHm(R.s.track.t0)}`:!on?'Switch it on and your next ski day records itself.':ski.watch==='armed'||ski.watch==='awake'?'Watching for skiing: recording starts by itself on your first lift or run.'
  :ski.far?'You\'re far from the ski area, so it stopped watching. It starts again when you open SkiTrip there.':'Paused for the night. It starts watching again from 07:30.';
 const days=ski.days.filter(d=>d.state!=='recording').slice().reverse();
 listp.innerHTML=`<div class="lh"><h3 style="margin:0">Ski days</h3></div>
  <div class="drec"><div><b>Record my ski days</b><small>${app?'Notices when you start skiing (07:30–18:00, in the ski area), even with the phone in your pocket. GPS eases off on lifts and during stops to save battery.':'Records while SkiTrip stays open on screen.'}</small></div><button id="dAuto" class="${on?'pri':''}">${on?'On':'Off'}</button></div>
  <p class="note" style="margin:4px 0 10px">${status}${ski.err?`<br><span style="color:#b42318">${esc(ski.err)}</span>`:''}</p>
  ${rec?`<div class="dday open"><div class="dhead"><div><b>Today so far</b><small>${live?dayTotals({runs:live.runs,vertical:live.vertical,distance:live.distance,top:live.topSpeed}):'Waiting for your first run'}</small></div></div>
   <div class="dbody">${live?dayTimeline(live.list,live.stops):''}<div class="row" style="margin-top:8px"><button class="pri" id="dFinish">Finish the day</button><button id="dDiscard">Discard</button></div></div></div>`:''}
  ${days.length?days.map(d=>`<div class="dday${dayOpen===d.id?' open':''}" data-d="${esc(d.id)}"><button class="dhead"><div><b>${dayDate(d.day)}</b><small>${d.state==='empty'?'No runs counted':dayTotals(d)}</small></div><span class="dchev">›</span></button>
   <div class="dbody">${d.list?dayTimeline(d.list,d.stops):'<p class="note">Recorded before run-by-run details existed: totals only.</p>'}${d.state==='sent'&&d.url?`<p class="note"><a href="${esc(d.url)}" target="_blank" rel="noopener">See it on Strava</a></p>`:''}</div></div>`).join('')
   :(rec?'':'<p class="note">No ski days yet. Switch recording on and go skiing: each day shows up here with every run, its top speed and distance.</p>')}`;
 listp.classList.remove('hide');setChip('days');
 $('dAuto').onclick=()=>{S.setAuto(!ski.auto);if(ski.auto)showToast(ski.watch==='armed'||ski.watch==='awake'?'Recording is on: go skiing!':'Recording is on. It watches for skiing from 07:30 in the ski area.');openDays()};
 listp.querySelectorAll('.dday[data-d] .dhead').forEach(b=>b.onclick=()=>{const id=b.parentElement.dataset.d;dayOpen=dayOpen===id?null:id;openDays()});
 if($('dFinish'))$('dFinish').onclick=()=>{const d=S.skiFinish('finished by you');if(d)dayOpen=d.id;openDays()};
 if($('dDiscard'))$('dDiscard').onclick=()=>{const b=$('dDiscard');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to discard today';return}S.skiDiscard();openDays()}}
addEventListener('units',()=>{if(curList==='days'&&!listp.classList.contains('hide'))openDays()});
