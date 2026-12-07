// ---------- live status parsers (pure: strings in, rows out; no DOM, no network) ----------
// Shared by the map (inlined by pipeline/assemble.py ahead of status.js), the trip API (db/api/index.mjs carries a copy
// between the "live_parsers.js" markers, refreshed by `node db/sync_live_parsers.mjs`) and the Node tests in tests/live/.
// A row: {kind:'lifts'|'slopes'|null, id, no, name, open:true|false|null (null = no information), state, hrs:'HH:MM - HH:MM'}.
// Campiglio's ski.it tables are parsed in status.js (DOM) and in the trip API (regex) as before.
const LiveParsers=(()=>{
const un=s=>String(s||'').replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#0?39;|&rsquo;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/&#8211;|&ndash;/g,'–').replace(/\s+/g,' ').trim();
const hrsOf=s=>{const m=String(s||'').match(/(\d{1,2})[:.](\d\d)\s*[-–]\s*(\d{1,2})[:.](\d\d)/);return m?`${m[1].padStart(2,'0')}:${m[2]} - ${m[3].padStart(2,'0')}:${m[4]}`:''};

// Livigno: https://www.skipasslivigno.com/en/lifts-and-slopes/ (server-rendered). The status table gives number, name and
// opened/closed per lift ("runs today", a day-level flag); the lift cards' info modals give the opening hours.
function skipasslivigno(html){const out=[],byNo=new Map();
 for(const m of html.matchAll(/one-col-title-text-resorts-table__resort-number[^>]*>([\s\S]*?)<\/div>[\s\S]*?one-col-title-text-resorts-table__resort-name[^>]*>([\s\S]*?)<\/div>[\s\S]*?one-col-title-text-resorts-table__resort-state--(opened|closed)/g)){
  const no=un(m[1]).replace(/^N\.?\s*/i,'').trim(),r={kind:'lifts',id:null,no,name:un(m[2]),open:m[3]==='opened',state:m[3],hrs:''};if(!no||byNo.has(no))continue;byNo.set(no,r);out.push(r)}
 for(const seg of html.split(/class="resort-card card/).slice(1)){const n=seg.match(/resort-card__number[^>]*>([\s\S]*?)<\/span>/),h=seg.match(/Opening hours:[\s\S]*?<span>([\s\S]*?)<\/span>/);
  if(!n||!h)continue;const r=byNo.get(un(n[1]).replace(/^N\.?\s*/i,'').trim());if(r)r.hrs=hrsOf(un(h[1]))}
 return out}

// Ski Arlberg: the skiarlberg.at live tables (POST /en/live-info/table/lifts and /table/slopes, X-Requested-With:
// XMLHttpRequest; the reply is {success, html}). One <tbody> per lift or run; the id is in the map link (focus=L_41361,
// focus=R_41167_group). State text: open / closed / Unknown. Hours only while a lift is open. Pass the html or the JSON.
function skiarlberg(body,kind){let html=body;if(/^\s*\{/.test(body)){try{html=JSON.parse(body).html||''}catch(e){html=''}}
 const out=[],cell=(b,h)=>{const m=b.match(new RegExp('<td[^>]*headers="liveInfoTable-'+h+'"[^>]*>([\\s\\S]*?)</td>'));return m?un(m[1]):''};
 for(const t of html.split(/<tbody/).slice(1)){const b=t.split('</tbody>')[0],id=(b.match(/focus=([LR]_\d+)/)||[])[1]||null,st=cell(b,'state').toLowerCase(),name=cell(b,'name');if(!name&&!id)continue;
  const k=kind||(id&&id[0]==='L'?'lifts':'slopes'),no=k==='slopes'?(name.match(/^(\d+[a-z]?)\s/i)||[])[1]||'':'';
  out.push({kind:k,id,no,name:no?name.slice(no.length).trim():name,open:st==='open'?true:st==='closed'?false:null,state:st,hrs:k==='lifts'?hrsOf(cell(b,'uptime')):'',type:cell(b,'type'),diff:k==='slopes'?cell(b,'difficulty'):''})}
 return out}

// Silvretta Arena Ischgl/Samnaun: https://www.ischgl.com/en/winter/silvretta-arena/open-facilities (lifts) and ?type=slope (runs),
// server-rendered accordion, one .facilities-accordion-item per lift or run: status icon (status-icon--open / --closed), the lift
// code (A1, L2...) or run number (1, 1a...) as the last plain <span> of the type cell, the name (h5) and the map button's
// focus=L_32800_group / R_32713_group (kept as written: it is the id in the research). An id that appears twice (L_34464: L1
// double-decker, L2 Luftseilbahn) gets "#code" after its first row. Operating hours sit in the item's panel ("Operating hours
// 08:30 - 16:00"); they are kept only while the item is open. A lift's panel also lists the runs it serves: only the item
// headers are read, so those nested rows never count.
function ischgl(html,kind){const out=[],seen=new Set();
 for(const it of String(html||'').split(/<div class="accordion-item facilities-accordion-item">/).slice(1)){
  const i=it.indexOf('accordion-collapse'),head=i<0?it:it.slice(0,i),body=i<0?'':it.slice(i),nm=head.match(/<h5[^>]*>([\s\S]*?)<\/h5>/);if(!nm)continue;
  const open=/status-icon--open/.test(head)?true:/status-icon--closed/.test(head)?false:null,typ=head.match(/grid__typ">([\s\S]*?)<\/div>/),
   sp=typ?[...typ[1].matchAll(/<span>([^<]*)<\/span>/g)].map(m=>un(m[1])).filter(Boolean):[],label=sp.length?sp[sp.length-1]:'';
  let id=(head.match(/focus=([LR]_\d+(?:_group)?)/)||[])[1]||null;if(id){if(seen.has(id))id+='#'+label;seen.add(id)}
  const k=kind||(id&&id[0]==='L'?'lifts':'slopes'),hm=body.match(/Operating hours[\s\S]{0,200}?(\d{1,2}[:.]\d\d\s*[-\u2013]\s*\d{1,2}[:.]\d\d)/);
  out.push({kind:k,id,no:label,name:un(nm[1]),open,state:open===true?'open':open===false?'closed':'',hrs:open&&hm?hrsOf(hm[1]):''})}
 return out}

// Tignes–Val d'Isère: Lumiplan's Lumiplay JSON (public.lumiplay.link .../dynamicPoiData), both resorts in one call. Items
// carry the stable Lumiplan id, openingStatus and today's real hours. OPEN* = open; FORECAST* / DELAYED* = planned to
// open today (open, later); STOPPED*, CLOSED*, OUT_OF_PERIOD* = closed; NONE = no information.
const lumiOpen=s=>{s=String(s||'');return /^OPEN/.test(s)?true:/^(FORECAST|DELAYED)/.test(s)?true:/^(STOPPED|CLOSED|OUT_OF_PERIOD)/.test(s)?false:null};
function lumiplay(body){let j=body;if(typeof body==='string'){try{j=JSON.parse(body)}catch(e){return[]}}
 return((j&&j.items)||[]).map(it=>{const t=(it.openingTimesReal||it.openingTimesTheoretic||[])[0];
  return{kind:null,id:String(it.id),no:'',name:'',open:lumiOpen(it.openingStatus),state:it.openingStatus||'',hrs:t&&t.beginTime?`${t.beginTime} - ${t.endTime}`:''}})}

// Fallback for Tignes–Val d'Isère: tignes.net admin-ajax (action=get_lumiplan_data_pistes), the same Lumiplan data as
// HTML inside {success, data:{resume, details}}. No ids: names like "TSD DES LANCHES - Télésiège débrayable". The icon
// says lift or run. Status classes: ouvert, prevision, retarde (open / later), ferme, hors-periode, arrete (closed).
const LIFT_ICONS=/icon-(funiculaire|telepherique|telecabine|telesiege|telesiege-debrayable|teleski|tapis-roulant|telemix|fil-neige)\b/;
function tignesnet(body){let html=body;if(/^\s*\{/.test(body)){try{const j=JSON.parse(body);html=(j.data&&(j.data.details||''))||''}catch(e){html=''}}
 const out=[];
 for(const seg of html.split(/<div class="datas__detail">/).slice(1)){const ic=(seg.match(/<i class="(icon-[^"]+)"/)||[])[1]||'',nm=seg.match(/datas__detail-name">((?:<span[^>]*><\/span>)?[\s\S]*?)<\/span>/),st=(seg.match(/datas__detail-status ([a-z-]+)/)||[])[1]||'';if(!nm)continue;
  const full=un(nm[1]),name=full.split(' - ')[0].trim();
  out.push({kind:LIFT_ICONS.test(ic)?'lifts':'slopes',id:null,no:'',name,open:/^(ouvert|prevision|retarde)/.test(st)?true:/^(ferme|hors-periode|arrete)/.test(st)?false:null,state:st,hrs:hrsOf(un((seg.match(/datas__detail-horaires">([\s\S]*?)<\/div>/)||[])[1]))})}
 return out}

// Les 3 Vallées: https://www.les3vallees.com/en/live/lifts-and-trails-opening, one server-rendered page for all 8 resorts.
// Read at most once a day, by the trip API only (owner decision 2 Dec 2026: the site's terms limit reuse of its data).
// The page has four valley blocks (prl__state-action-name), each with categories (prl__state-table-action-name: Lifts,
// Alpine ski slopes, Sledding trails, Pedestrian trails, Fun zones) of items (prl__state-track-item). Only lifts and alpine
// runs are kept. No ids: an item is its valley, kind and name. Status tag: success = Opened, warning = Forecast (scheduled
// today: counted as open today, like Lumiplan's FORECAST), error = Closed, disabled = Closed (off season: no information,
// the app keeps the season calendar). Hours "HH:MM HH:MM". Lift type only from its icon (hash of the SVG paths: g gondola,
// cable car, funitel, open gondola; c chairlifts; s drag lift, rope tow; m magic carpet). Run colour from the dot.
const L3V_STATE={success:'open',warning:'forecast',error:'closed',disabled:'off'};
const L3V_ICON={'47dbb62e':'g','1bbd8bc1':'g','0a6a1599':'g','88b1d21d':'g','39e195e2':'c','7165b12b':'c','ca2806bb':'c','e036d632':'s','65f4e922':'s','9525d5a8':'m'};
const L3V_DIFF={'#32a071':'G','#00a0ff':'B','#d71b0d':'R','#000':'K','#000000':'K'};
const fnv=s=>{let x=0x811c9dc5;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,0x01000193)>>>0}return x.toString(16).padStart(8,'0')};
function les3vallees(html){const out=[],marks=[...String(html||'').matchAll(/prl__state-(action-name|table-action-name|track-item)"/g)];let valley='',kind=null;
 marks.forEach((m,k)=>{const seg=html.slice(m.index+m[0].length,k+1<marks.length?marks[k+1].index:html.length);
  if(m[1]==='action-name'){valley=un(seg.split('</span>')[0].replace(/^>/,''));kind=null;return}
  if(m[1]==='table-action-name'){const c=un(seg.replace(/<svg[\s\S]*?<\/svg>/g,'').split('</span>')[0].replace(/^>/,''));kind=/^(lifts|remont)/i.test(c)?'lifts':/^(alpine|pistes? de ski alpin)/i.test(c)?'slopes':null;return}
  if(!kind)return;
  const [label,rest='']=seg.split('prl__state-track-tag'),nm=label.match(/prl__state-track-label-container">\s*<span>([\s\S]*?)<\/span>/),tag=(rest.match(/tag tag--([a-z]+)"/)||[])[1]||'';
  if(!nm)return;const h=label.match(/label-schedule">\s*(\d{1,2})[:h](\d\d)\s*[-–]?\s*(\d{1,2})[:h](\d\d)/),state=L3V_STATE[tag]||'';
  const r={kind,valley,name:un(nm[1]),open:state==='open'||state==='forecast'?true:state==='closed'?false:null,state,hrs:h?`${h[1].padStart(2,'0')}:${h[2]} - ${h[3].padStart(2,'0')}:${h[4]}`:''};
  if(kind==='lifts'){const svg=(label.match(/<svg[\s\S]*?<\/svg>/)||[''])[0];r.type=L3V_ICON[fnv([...svg.matchAll(/\sd="([^"]*)"/g)].map(x=>x[1]).join('|'))]||''}
  else r.diff=L3V_DIFF[((label.match(/<circle[^>]*fill="([^"]+)"/)||[])[1]||'').toLowerCase()]||'';
  out.push(r)});
 return out}
// Les 3 Vallées rows -> the map's lifts and runs. Names repeat across valleys (Altiport, Granges, Doron, Stade), so a row
// matches only inside its valley: cfg.valleys {"Courchevel Valley": ["Courchevel", "La Tania"], …} maps each valley block to
// the map's sub-areas (data.json "a"). Names compare without accents, case, punctuation, trailing dots ("Altiport.") and a
// trailing "(…)" the map adds to tell repeated names apart. A name listed twice in one valley (Reberty chair + carpet,
// "3 Vallées" chairlift + funitel) is split by lift type (data.json "t") or run colour ("k"); if that still leaves more than
// one row and they disagree, the item keeps the season calendar. cfg.alias {"Olympe 3": "Olympe 2"} (lifts only): a map lift that the page
// lists under another name. A name found in no valley of its own but exactly once on the whole page is taken from there.
// things: [{kind:'lifts'|'slopes', i, name, area, type|diff}] -> {lifts: Map(i -> row), runs: Map(i -> row), used: Set(row)}
const l3vName=s=>String(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/\s*\([^)]*\)\s*$/,'').replace(/[.\s]+$/,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function match3v(rows,things,cfg){cfg=cfg||{};const valleyOf=new Map(),idx=new Map(),all=new Map(),out={lifts:new Map(),runs:new Map(),used:new Set()};
 Object.entries(cfg.valleys||{}).forEach(([v,as])=>as.forEach(a=>valleyOf.set(a,l3vName(v))));
 rows.forEach(x=>{if(x.kind!=='lifts'&&x.kind!=='slopes')return;const n=l3vName(x.name),k=l3vName(x.valley)+'|'+x.kind+'|'+n,g=x.kind+'|'+n;
  if(!idx.has(k))idx.set(k,[]);idx.get(k).push(x);if(!all.has(g))all.set(g,[]);all.get(g).push(x)});
 things.forEach(t=>{const n=l3vName(t.kind==='lifts'&&(cfg.alias||{})[t.name]||t.name);let c=idx.get(valleyOf.get(t.area)+'|'+t.kind+'|'+n);
  if(!c){const g=all.get(t.kind+'|'+n);if(g&&g.length===1)c=g}
  if(!c||!c.length)return;
  if(c.length>1){const f=t.kind==='lifts'?c.filter(x=>x.type&&x.type===t.type):c.filter(x=>x.diff&&x.diff===t.diff);if(f.length)c=f}
  if(c.length>1&&c.some(x=>x.state!==c[0].state))return;
  (t.kind==='lifts'?out.lifts:out.runs).set(t.i,c[0]);c.forEach(x=>out.used.add(x))});
 return out}

// Paradiski (La Plagne + Les Arcs): two sources, read once a day by the trip API only (plan section 7: both tourist offices' terms
// restrict reuse). (1) The Lumiplay map feed .../map/<id>/dynamicPoiData (two shapes, see paradiskiLumi): rows {src:'lumi', kind, id} matched by the Lumiplay id
// (lifts_official lumiplan_id): La Plagne lifts and runs, and (shape B) the Les Arcs lifts too. (2) Les Arcs: the lesarcs.com page (server-rendered; per sector an accordion of li.LiveSkiLiftItem, data-item-type lift /
// trail, name, opening times, LiveSkiLiftItem-status data-status): rows {src:'arcs', kind, valley: sector, name, type|diff}, matched by
// sector + name (match3v). data-is-open is true on every trail even when closed: only data-status counts ("closed"; the value for an
// open item was not seen yet, 6 Dec 2026, pre-season: "open" is read as open, anything else as no information).
function paradiskiLumi(body){let j=body;if(typeof body==='string'){try{j=JSON.parse(body)}catch(e){return[]}}
 const out=[];
 // shape B (served from 6 Dec 2026 evening): {items:[{id, openingStatus, operating}], totals}: one flat list of every poi of the map, La Plagne and
 // Les Arcs, lifts and runs together; the kind is not in this reply (ids are unique across the map), so kind is ''. Shape A (earlier the same
 // day): {poi:[{id, lifts:[...], trails:[...]}]}, La Plagne only, with the kind. The same URL has served both: read either.
 if(j&&Array.isArray(j.items))j.items.forEach(it=>{if(it&&it.id!=null)out.push({src:'lumi',kind:'',id:String(it.id),no:'',name:'',open:lumiOpen(it.openingStatus),state:it.openingStatus||'',hrs:''})});
 else((j&&j.poi)||[]).forEach(s=>[['lifts','lifts'],['trails','slopes']].forEach(([k,kind])=>(s[k]||[]).forEach(it=>{
  const t=(it.openings||[])[0];out.push({src:'lumi',kind,id:String(it.id),no:'',name:'',open:lumiOpen(it.openingStatus),state:it.openingStatus||'',hrs:typeof t==='string'?t:''})})));
 return out}
const PD_ICON=[[/funicular|gondola|cabin|cable/,'g'],[/chairlift|chair/,'c'],[/carpet|tapis/,'m'],[/tow|drag|button|platter|surface|ski-?lift/,'s']];
function paradiskiArcs(html){const h=String(html||''),out=[],marks=[...h.matchAll(/LiveSkiLiftsSector-name[^>]*>([^<]*)<|<li class="LiveSkiLiftItem"/g)];let sector='';
 marks.forEach((m,k)=>{if(m[1]!==undefined){sector=un(m[1]).trim();return}
  const seg=h.slice(m.index,k+1<marks.length?marks[k+1].index:h.length),ty=(seg.match(/data-item-type="(\w+)"/)||[])[1],nm=seg.match(/LiveSkiLiftItem-name">([^<]*)</);if(!nm||!sector)return;
  const tm=[...seg.matchAll(/<time datetime="(\d{1,2}):(\d\d)"/g)],hrs=tm.length>=2?`${tm[0][1].padStart(2,'0')}:${tm[0][2]} - ${tm[1][1].padStart(2,'0')}:${tm[1][2]}`:'';
  const st=(seg.match(/LiveSkiLiftItem-status"\s+data-status="([^"]*)"/)||[])[1]||'',open=st==='closed'?false:st==='open'?true:null;
  if(ty==='lift'){const ic=(seg.match(/#([a-z-]+?)(?:-fill)?"/)||[])[1]||'',t=(PD_ICON.find(([re])=>re.test(ic))||[])[1]||'';out.push({src:'arcs',kind:'lifts',valley:sector,name:un(nm[1]).trim(),open,state:st,hrs,type:t})}
  else if(ty==='trail'&&/DOWNHILL_SKIING/.test(seg)){const c=(seg.match(/data-trail-color="(\w+)"/)||[])[1]||'';out.push({src:'arcs',kind:'slopes',valley:sector,name:un(nm[1]).trim(),open,state:st,hrs,diff:{green:'G',blue:'B',red:'R',black:'K'}[c]||''})}});
 return out}

return{skipasslivigno,skiarlberg,ischgl,lumiplay,tignesnet,les3vallees,match3v,l3vName,hrsOf,un,paradiskiLumi,paradiskiArcs}})();
if(typeof module!=='undefined')module.exports=LiveParsers;
