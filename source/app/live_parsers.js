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

// Zermatt-Cervinia: two sources with two rates (plan section 7, Q2).
// (1) Cervino S.p.A.: https://www.cervinia.it/en/impianti, a Nuxt page with no data clause or robots file: read every 10 minutes. The page's data is
// window.__NUXT__=(function(a,b,...){return{...impianti:{SECTEUR:[{"@attributes":{nom:" VALTOURNENCHE"},REMONTEE:[{"@attributes":{nom,etat,type,msg,attente}}],
// PISTE:[{"@attributes":{nom:"10 Du Col",etat,type,niveau,...}}]}...]}}}("",...)): minified, repeated strings are parameters, so values are looked up in the
// call's argument list (read as data, never evaluated). Only the Italian sectors are returned (VALTOURNENCHE, CERVINIA IMPIANTI, CERVINIA PISTE): the ZERMATT,
// Liaison, CHAMOIS and TORGNON sectors are other companies' lifts or links, and the Zermatt copy is deliberately NOT used (matterhornparadise.ch's terms restrict
// reuse; cervinia.it's copy would get around them). etat "F" = closed; the open code was not seen before the season (6-7 Dec 2026): only a code read as open in
// CZ_OPEN is open, any other unknown code is no information (null), never open. Runs carry the official number as the name's first word ("10 Du Col", "5A ...").
const CZ_OPEN=/^(O|OUVERT|A|OPEN)$/i,CZ_SHUT=/^(F|FERME|C|CLOSED)$/i,CZ_SECTORS=/^\s*(VALTOURNENCHE|CERVINIA\s+(IMPIANTI|PISTE))\s*$/i;
function cervinoImpianti(html){const h=String(html||''),i=h.indexOf('window.__NUXT__=(function(');if(i<0)return[];
 const e=h.indexOf('</scr'+'ipt>',i),sc=h.slice(i,e<0?h.length:e),pe=sc.indexOf('){return '),k=sc.lastIndexOf('}(');if(pe<0||k<pe)return[];
 const params=sc.slice(sc.indexOf('(function(')+10,pe).split(',').map(x=>x.trim()),body=sc.slice(pe+8,k),argText=sc.slice(k+2).replace(/\)\)\s*;?\s*$/,'');
 const args=[];{let d='',q=false,esc=false;for(const ch of argText){if(q){d+=ch;if(esc)esc=false;else if(ch==='\\')esc=true;else if(ch==='"')q=false;continue}
  if(ch==='"'){q=true;d+=ch}else if(ch===','){args.push(d.trim());d=''}else d+=ch}args.push(d.trim())}
 const lit=t=>{if(t==null)return'';if(t[0]==='"'){try{return JSON.parse(t)}catch(x){return t.slice(1,-1)}}if(t==='void 0'||t==='null')return'';if(t==='!0')return'true';if(t==='!1')return'false';return t};
 const env=new Map();params.forEach((n,j)=>env.set(n,lit(args[j])));
 const V='("(?:[^"\\\\]|\\\\.)*"|[A-Za-z_$][\\w$]*|-?\\d+(?:\\.\\d+)?)',val=t=>t[0]==='"'?lit(t):env.has(t)?env.get(t):t;
 const at=body.indexOf('impianti:{SECTEUR:');if(at<0)return[];
 const re=new RegExp('\\{"@attributes":\\{nom:'+V+'\\}(?=,)|\\{"@attributes":\\{nom:'+V+',etat:'+V+',type:'+V+'(?:,niveau:'+V+')?,msg:','g'),out=[];let sector='';
 re.lastIndex=at;let m;while((m=re.exec(body))){if(m[1]!==undefined){sector=un(val(m[1]));continue}
  if(!CZ_SECTORS.test(sector))continue;const nom=un(val(m[2])).trim(),st=String(val(m[3])).trim(),ty=String(val(m[4])).trim(),nv=m[5]!==undefined?String(val(m[5])).trim():null;
  const open=CZ_OPEN.test(st)?true:CZ_SHUT.test(st)?false:null;
  if(nv===null)out.push({src:'cervino',kind:'lifts',sector:sector.trim(),no:'',name:nom,open,state:st,hrs:'',type:ty});
  else{const n=nom.match(/^(\d+(?:\.\d+)?[A-Za-z]{0,3})\s+(.*)$/)||nom.match(/^(\d+(?:\.\d+)?[A-Za-z]{0,3})$/);
   out.push({src:'cervino',kind:'slopes',sector:sector.trim(),no:n?n[1].replace(/\.0+$/,''):'',name:n&&n[2]?n[2].trim():n?'':nom,open,state:st,hrs:'',diff:{B:'B',R:'R',N:'K'}[nv]||''})}}
 return out}
// (2) Zermatt Bergbahnen (matterhornparadise.ch): GET /en/facility-tab?tab=<id>&date= answers {"html": fragment, "success": true}; one tab per sector (3000412 Gornergrat,
// 3000415 Sunnegga-Rothorn, 3000416 Matterhorn Glacier Paradise-Schwarzsee; the Italian tabs 3000413 / 3000414 are not read). Its terms restrict public or
// commercial reuse without written consent, so this is read ONCE A DAY by the trip API only, with a credit (owner decision on Q2, plan section 7). Each facility is
// an accordion item with a numeric id (accordion-liftsHeading<id>, slopesHeading<id>), a name, a state dot (is-closed; the open class was not seen before the
// season: only is-open is open, anything else is no information) and today's hours. Rows {src:'zbag', kind, id, sector, name, open, state, hrs}.
function matterhornTab(body,sector){let h=String(body||'');if(/^\s*\{/.test(h)){try{h=JSON.parse(h).html||''}catch(x){h=''}}
 const out=[],parts=h.split(/<div class="accordion-header" id="accordion-(lifts|slopes)Heading(\d+)">/);
 for(let k=1;k+2<parts.length+0;k+=3){const kind=parts[k],id=parts[k+1],seg=parts[k+2],nm=seg.match(/facilities-collapse-item__name">([^<]*)</);if(!nm)continue;
  const dot=(seg.match(/facilities-collapse-item__dot is-(\w+)/)||[])[1]||'',txt=un((seg.match(/facilities-collapse-item__text">([^<]*)</)||[])[1]||'').trim(),
   open=dot==='open'&&/^open/i.test(txt)?true:dot==='closed'?false:null,hr=seg.match(/<span>\s*(\d{1,2}:\d\d\s*-\s*\d{1,2}:\d\d)\s*<\/span>/);
  const name=un(nm[1]).trim(),no=kind==='slopes'?(name.match(/^(\d+[a-z]?)\s/i)||[])[1]||'':'';
  out.push({src:'zbag',kind,id,sector:sector||'',no,name:no?name.slice(no.length).trim():name,open,state:dot||txt.toLowerCase(),hrs:open&&hr?hrsOf(hr[1]):''})}
 return out}

// Matching for Zermatt-Cervinia (pure, so it is testable): items = both sources' rows; lifts = [{i, name}], runs = [{i, name, no, area}] of the map; cfg = region.json live.
// Lifts by name through cfg.liftAlias (cervinia.it name -> map name) and cfg.zermattAlias (Zermatt facility name -> map name), compared without accents, case or
// punctuation; cfg.rail [{lift, legs:[facility names]}]: the rack railway is open when every leg is, closed when every leg has an answer and one is closed.
// Italian runs by sector (cfg.runSectors: map sub-area -> cervinia.it sector) + the official number, and the name where the number is ambiguous; Zermatt runs are
// not matched (the Zermatt page lists none before the slopes open: the shape of a slope row is not known yet).
function matchZC(items,lifts,runs,cfg){cfg=cfg||{};const nrm=s=>String(s==null?'':s).normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,''),
 L=new Map(lifts.map(o=>[nrm(o.name),o.i])),out={lifts:new Map(),runs:new Map(),used:new Set()},
 amap=al=>{const m=new Map();Object.entries(al||{}).forEach(([k,v])=>m.set(nrm(k),nrm(v)));return m},ia=amap(cfg.liftAlias),za=amap(cfg.zermattAlias);
 items.forEach(x=>{if(x.kind!=='lifts')return;const t=(x.src==='zbag'?za:ia).get(nrm(x.name)),i=t!=null?L.get(t):undefined;if(i==null)return;out.lifts.set(i,x);out.used.add(x)});
 (cfg.rail||[]).forEach(g=>{const i=L.get(nrm(g.lift));if(i==null)return;const legs=g.legs.map(n=>items.find(x=>x.src==='zbag'&&x.kind==='lifts'&&nrm(x.name)===nrm(n)));
  if(legs.some(x=>!x||x.open==null))return;legs.forEach(x=>out.used.add(x));const open=legs.every(x=>x.open);
  out.lifts.set(i,{src:'zbag',kind:'lifts',name:g.lift,open,state:open?'open':'closed',hrs:open?legs[0].hrs||'':''})});
 const sect=cfg.runSectors||{},nno=n=>String(n==null?'':n).toLowerCase().replace(/\.0+$/,''),cnt=new Map();
 runs.forEach(r=>{const k=r.area+'|'+nno(r.no);cnt.set(k,(cnt.get(k)||0)+1)});
 runs.forEach(r=>{const sc=sect[r.area];if(!sc||r.no==null||r.no==='')return;const no=nno(r.no),c=items.filter(x=>x.src==='cervino'&&x.kind==='slopes'&&nrm(x.sector)===nrm(sc)&&nno(x.no)===no);let h=null;
  if(c.length===1&&cnt.get(r.area+'|'+no)===1)h=c[0];else{const rn=nrm(r.name),m=c.filter(x=>x.name&&rn&&(nrm(x.name)===rn||nrm(x.name).includes(rn)||rn.includes(nrm(x.name))));if(m.length===1)h=m[0]}
  if(h){out.runs.set(r.i,h);out.used.add(h)}});
 return out}

// Skicircus Saalbach Hinterglemm Leogang Fieberbrunn: https://www.saalbach.com/en/live-info/lifts-and-pistes (server-rendered; checked 9 Dec 2026).
// div#lifte (lifts) then div#pisten (pistes, then a "ski routes" group headed by span.state-tour). One div.info-row.fz20 per item: the state
// icon (state-open "operating" / state-close "closed" / state-inactive "no status") and a cell whose first <span> is the official code
// (lifts A1…L13, pistes 161a, routes 4a; a route's code can follow an empty <span>), the lift name after it. Open/closed only: no hours.
// Not the Intermaps feed behind the map (robots.txt disallows it). Rows {src:'saalbach', kind, route, no, name, open, state}.
function saalbach(html){const h=String(html||''),out=[],a=h.indexOf('id="lifte"'),b=h.indexOf('id="pisten"');if(a<0||b<a)return out;
 let e=h.indexOf('id="alpincard"',b);if(e<0)e=h.length;
 [['lifts',h.slice(a,b)],['slopes',h.slice(b,e)]].forEach(([kind,s])=>{let route=false;
  for(const t of s.split(/<div class="info-row/).slice(1)){
   if(/^--head/.test(t)){route=/state-tour/.test(t.slice(0,200));continue}
   if(!/^ fz20/.test(t))continue;
   const st=/state-open/.test(t)?'open':/state-close/.test(t)?'closed':/state-inactive/.test(t)?'none':'',c=t.match(/col-xs-(?:10|8)">([\s\S]*?)<\/div>/);if(!c)continue;
   const sp=c[1].match(/<span[^>]*>([^<]*)<\/span>([\s\S]*)$/);let no=sp?un(sp[1]):'',name=sp?un(sp[2]):un(c[1]);
   if(!no){const m=name.match(/^(\S+)\s*(.*)$/);if(m){no=m[1];name=m[2]}}
   if(!no)continue;
   out.push({src:'saalbach',kind,route:kind==='slopes'&&route,no,name:kind==='lifts'?name:'',open:st==='open'?true:st==='closed'?false:null,state:st,hrs:''})}});
 return out}
// Matching for the Skicircus (pure): lifts [{i, no}] by the official code; runs [{i, name}] by the code in the map's run name ("Run 161a" -> piste
// 161a, "Ski route 4a" -> ski route 4a), pistes and ski routes kept apart (40a is both a black piste and a ski route). A code listed twice in
// one group with different states is left out.
function matchSaalbach(items,lifts,runs){const out={lifts:new Map(),runs:new Map(),used:new Set()},key=(k,no)=>k+'|'+String(no).toLowerCase(),idx=new Map();
 items.forEach(x=>{const k=key(x.kind==='lifts'?'L':x.route?'S':'P',x.no);if(!idx.has(k))idx.set(k,[]);idx.get(k).push(x)});
 const pick=k=>{const c=idx.get(k);if(!c||!c.length||c.some(x=>x.open!==c[0].open))return null;c.forEach(x=>out.used.add(x));return c[0]};
 lifts.forEach(o=>{if(o.no==null||o.no==='')return;const x=pick(key('L',o.no));if(x)out.lifts.set(o.i,x)});
 runs.forEach(o=>{const m=String(o.name||'').match(/^(Run|Ski route)\s+(\d+[a-z]?)$/i);if(!m)return;const x=pick(key(/^ski/i.test(m[1])?'S':'P',m[2]));if(x)out.runs.set(o.i,x)});
 return out}

// SkiWelt Wilder Kaiser – Brixental: skiwelt.at's own facility feed (the JSON its lift and slope status pages load; robots.txt allows /webapi/):
// .../FacilityApi/List.api&…&typeIDs=1 (lifts, 83) and typeIDs=2&pageSize=300 (runs, 227). Items {number, title, location, state: opened|closed,
// facilityTypeIdentifier, operatingTimes}; meta.lastUpdate. Lift numbers are unique; run numbers are not (one number can be a run and its
// variants), so runs are matched by number + name. Rows {src:'skiwelt', kind, no, name, area, open, state, type}.
// Hours: operatingTimes[] {dateFrom, dateTo, timeFrom, timeTo, weekdays} are the published periods; today's hours come from the periods
// that cover today (Vienna date) with weekdays 127 (every day), the latest-starting one winning (the 12 Feb 07:30 early-bird period
// overrides the season one). Periods for some weekdays only (8, 119) are skipped: which bit is which day is not documented.
function skiweltHrs(times,day){const c=(times||[]).filter(t=>t&&t.weekdays===127&&/^\d\d:\d\d$/.test(t.timeFrom||'')&&/^\d\d:\d\d$/.test(t.timeTo||'')
  &&String(t.dateFrom||'').slice(0,10)<=day&&day<=String(t.dateTo||'').slice(0,10)).sort((a,b)=>String(b.dateFrom).localeCompare(String(a.dateFrom)));
 return c.length?c[0].timeFrom+' - '+c[0].timeTo:''}
function skiwelt(body,kind,now){let j=body;if(typeof body==='string'){try{j=JSON.parse(body)}catch(e){return[]}}
 let day='';try{day=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'}).format(now||new Date())}catch(e){}
 return((j&&j.items)||[]).map(it=>({src:'skiwelt',kind,no:String(it.number==null?'':it.number).trim(),name:un(it.title),area:it.location||'',
  open:it.state==='opened'?true:it.state==='closed'?false:null,state:String(it.state||''),hrs:kind==='lifts'&&it.state==='opened'&&day?skiweltHrs(it.operatingTimes,day):'',type:it.facilityTypeIdentifier||''}))}
// Matching for SkiWelt (pure): lifts [{i, no}] by number; runs [{i, no, name}] by number + name (accents, case and punctuation ignored), else by
// name alone where the feed has that name once. Rows with the same key and different states are left out (no guess).
function matchSkiwelt(items,lifts,runs){const nrm=s=>String(s==null?'':s).normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,''),
 out={lifts:new Map(),runs:new Map(),used:new Set()},add=(m,k,x)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(x)},L=new Map(),NN=new Map(),N=new Map();
 items.forEach(x=>{if(x.kind==='lifts'){if(x.no)add(L,x.no.toLowerCase(),x)}else{add(NN,x.no.toLowerCase()+'|'+nrm(x.name),x);add(N,nrm(x.name),x)}});
 const one=c=>c&&c.length&&c.every(x=>x.open===c[0].open)?c:null;
 lifts.forEach(o=>{if(o.no==null||o.no==='')return;const c=one(L.get(String(o.no).toLowerCase()));if(c&&c.length===1){out.lifts.set(o.i,c[0]);out.used.add(c[0])}});
 runs.forEach(o=>{if(!o.name)return;const no=o.no==null?'':String(o.no).toLowerCase();let c=one(NN.get(no+'|'+nrm(o.name)));
  if(!c){const g=N.get(nrm(o.name));if(g&&g.length===1)c=g}
  if(c){out.runs.set(o.i,c[0]);c.forEach(x=>out.used.add(x))}});
 return out}

// Portes du Soleil: the Portes du Soleil association's per-resort pages, en.portesdusoleil.com/in-winter/openings-slopes-and-lifts/<page>/
// (server-rendered; robots.txt allows them; checked 9 Dec 2026). Per sector a card (span.sector-name) with groups "Slopes", "Ski lifts",
// "Liaisons" (span.title in div.sector-sub-header), one li.item per row: span.title (name; lifts start with a type word "Td6", "Tsd",
// "Tk"…; Swiss lifts and runs start with their official number), div.horaires (today's hours, only while open), span.status open|closed|
// prepare ("Coming soon"). Slopes carry data-color. prepare is read as NO INFORMATION (null), not as open or closed: before the season it is
// on every run although the sector counter can count those runs as open (Super Châtel "23/23" on 9 Dec 2026 with every row "Coming soon"),
// so its meaning on a season day is not known yet. Liaison rows (resort-to-resort links) are not returned. The Swiss pages' sector names
// ("Remontees champery", "Pistes champery") lose the first word, so lifts and runs of one resort share a sector ("champery").
// Rows {src:'pds', kind, valley, no, name, open, state, hrs, diff}.
const PDS_LIFT=/^(?:td\d|ts\d|tsd|ts|tk|tph|tlc|tc|tapis(?:\s+de)?)\s+/i;
function pds(html){const h=String(html||''),out=[],marks=[...h.matchAll(/class="sector-name">([^<]*)<|sector-sub-header"><span class="title">([^<]*)<|<li class="item"/g)];let valley='',grp='';
 marks.forEach((m,k)=>{if(m[1]!==undefined){valley=un(m[1]).replace(/^(remontees|pistes|liaisons)\s+/i,'');grp='';return}if(m[2]!==undefined){grp=un(m[2]);return}
  const kind=grp==='Ski lifts'?'lifts':grp==='Slopes'?'slopes':null;if(!kind||!valley)return;
  const seg=h.slice(m.index,k+1<marks.length?marks[k+1].index:h.length),t=seg.match(/<span class="title">([^<]*)</),st=(seg.match(/<span class="status ([a-z]+)/)||[])[1]||'';if(!t)return;
  let name=un(t[1]),no='';const n=name.match(/^(\d+[a-z]?)\s+(.*)$/i);if(n){no=n[1];name=n[2]}if(kind==='lifts')name=name.replace(PDS_LIFT,'');
  const c=(seg.match(/data-color="(\w+)"/)||[])[1]||'',open=st==='open'?true:st==='closed'?false:null;
  out.push({src:'pds',kind,valley,no,name,open,state:st,hrs:open?hrsOf(un((seg.match(/<div class="horaires">([\s\S]*?)<\/div>/)||[])[1]||'')):'',diff:{green:'G',blue:'B',red:'R',black:'K'}[c]||''})});
 return out}

// Gudauri: the operator MTA's own portal (mta.ski, "website is in testing mode"), JSON at /api/operations-inventory?slug=gudauri-kobi&locale=en,
// found 09/12/2026 (robots.txt: Allow /). {state, assets:[{assetId, name, type: lift|trail, liftType, difficulty, effectiveStatus, reason,
// lastVerifiedAt, operatingFrom, operatingTo}]}: 21 lifts and 41 trails, all CLOSED (PLANNED_OPEN_CLOSE) before the 20/12/2026 opening.
// Only CLOSED was seen: a status starting OPEN is read as open, CLOSED as closed, anything else as no information. Hours are today's
// operatingFrom / operatingTo in Tbilisi time. Rows {src:'mta', kind, id, name, open, state, hrs, type, diff}.
const MTA_T={gondola:'g',chairlift:'c','drag-lift':'s','magic-carpet':'m'},MTA_D={green:'G',easy:'B',blue:'B',medium:'R',red:'R',black:'K',difficult:'K'};
function mta(body,tz){let j=body;if(typeof body==='string'){try{j=JSON.parse(body)}catch(e){return[]}}
 const hm=s=>{if(!s)return'';try{return new Intl.DateTimeFormat('en-GB',{timeZone:tz||'Asia/Tbilisi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(s))}catch(e){return''}};
 return((j&&j.assets)||[]).filter(a=>a&&(a.type==='lift'||a.type==='trail')).map(a=>{const st=String(a.effectiveStatus||''),open=/^OPEN/i.test(st)?true:/^CLOSED/i.test(st)?false:null;
  return{src:'mta',kind:a.type==='lift'?'lifts':'slopes',id:String(a.assetId||''),valley:'',name:un(a.name),open,state:st,hrs:open&&a.operatingFrom&&a.operatingTo?hm(a.operatingFrom)+' - '+hm(a.operatingTo):'',type:MTA_T[a.liftType]||'',diff:MTA_D[String(a.difficulty||'').toLowerCase()]||''}})}


// area: obertauern
// Obertauern: https://www.obertauern.com/en/winter/lift-systems.html (Tourismusverband Obertauern, server-rendered TYPO3 table "Obertauern Daten", no timestamp, no hours).
// Section "Lifte" = the 26 official lifts: status icon 1.gif (open) / 0.gif (closed; the page has no legend, so the reading is unconfirmed), two-digit lift number
// (= the operator's list number = lifts_official live_id), name, type text. The other sections (ski links, valley rides, night skiing, Bibo, "Guten Morgen") are left out.
function obertauern(html){const out=[],i=String(html||'').search(/od-obertauerndaten-section__title">\s*Lifte\s*</);if(i<0)return out;
 let seg=html.slice(i);const j=seg.search(/<\/section>/);if(j>0)seg=seg.slice(0,j);
 for(const m of seg.matchAll(/<tr class="od-obertauerndaten-row">([\s\S]*?)<\/tr>/g)){const r=m[1],st=r.match(/liftstatus[\s\S]*?Images\/([01])\.gif/),id=r.match(/class="liftid">\s*(\d{1,2})\s*</),nm=r.match(/class="liftname">([\s\S]*?)<\/td>/);
  if(!id||!nm)continue;const no=String(+id[1]);out.push({kind:'lifts',id:id[1].padStart(2,'0'),no,name:un(nm[1]),open:st?st[1]==='1':null,state:st?(st[1]==='1'?'open':'closed'):'',hrs:''})}
 return out}

// area: kitzbuehel
// Kitzbuehel: KitzSki's own lift feed, https://www.kitzski.at/webapi/micadoweb?api=SkigebieteManager/Micado.SkigebieteManager.Plugin.FacilityApi/ListFacilities.api&client=https://sgm.kitzski.at&lang=en&region=kitzski&season=winter&type=lift
// (the call the operator's own lift-status page makes; JSON, no key). facilities[]: identifier A1..H12 (= the operator's lift code), status 1 open / 2 closed,
// operatingTimePeriod "08:30 - 16:00", operatingDateFrom/To (the lift's published window, not the season end). H11 Bichlalm and H12 Schneekatze are the Bichlalm
// sector, outside the area: left out here. Hours are given for an open lift and for a closed one inside its window (a lift that has not started its season has none).
function kitzbuehel(body){const out=[];let j;try{j=typeof body==='string'?JSON.parse(body):body}catch(e){return out}
 const f=j&&Array.isArray(j.facilities)?j.facilities:[],today=String((j&&j.meta&&j.meta.lastUpdate)||'').slice(0,10);
 for(const x of f){const id=String(x&&x.identifier||'');if(!/^[A-H]\d{1,2}$/.test(id)||id==='H11'||id==='H12')continue;
  const open=x.status===1?true:x.status===2?false:null,per=String(x.operatingTimePeriod||'').trim(),from=String(x.operatingDateFrom||'').slice(0,10),to=String(x.operatingDateTo||'').slice(0,10),
   inWin=!!(today&&from&&to&&today>=from&&today<=to);
  out.push({kind:'lifts',id,no:id,name:String(x.title||'').replace(/^[A-H]\d{1,2}\s+/,''),open,state:open===true?'open':open===false?'closed':'',hrs:/^\d{1,2}:\d\d\s*-\s*\d{1,2}:\d\d$/.test(per)&&(open||inWin)?per:''})}
 return out}
// area: soelden
// Soelden: the operator's status page, https://www.soelden.com/en/live-information/status (server-rendered; the data is HTML-escaped JSON in the data-data attribute of
// <section class="live-infos">: items[].detail.type 'lifts' / 'tracks', each with groups = the operator's sub-areas Gaislachkogl, Giggijoch, Glacier). Lifts: title "8EUB Gaislachkogl I"
// (type code + name, the id), state open/closed, text "Operating time: 08:00 - 16:00<br>Last descent: 16:30". Slopes: title "Piste Nr. 1" / "Skiroute Nr. 60", state, difficulty label.
// "Piste Nr. 19" is listed twice (two sections with one number): the first of a repeated number takes the OR of both states, the second row is kept under its own name ("Piste 19 (row 2)").
// The operator updates the page daily from 08:00.
function soelden(body){const out=[];const m=String(body||'').match(/<section[^>]*\blive-infos\b[^>]*?\bdata-data="([^"]*)"/);if(!m)return out;
 const unq=s=>s.replace(/&quot;/g,'"').replace(/&#0?39;|&#x27;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
 let j;try{j=JSON.parse(unq(m[1]))}catch(e){return out}
 const it=Array.isArray(j&&j.items)?j.items:[],groups=ty=>{const x=it.find(y=>y&&y.detail&&y.detail.type===ty),g=x&&x.detail&&x.detail.data&&x.detail.data.groups;return g&&typeof g==='object'?Object.values(g):[]};
 const gname=g=>String(g&&g.headline||'').replace(/\s+\d+\/\d+$/,'').trim(),st=s=>s==='open'?true:s==='closed'?false:null;
 for(const g of groups('lifts'))for(const x of g.items||[]){const id=String(x&&x.title||'').trim();if(!id)continue;const open=st(x.state),tx=String(x.text||''),h=tx.match(/Operating time:\s*(\d{1,2}:\d\d)\s*-\s*(\d{1,2}:\d\d)/),d=tx.match(/Last descent:\s*(\d{1,2}:\d\d)/);
  out.push({kind:'lifts',id,name:id.replace(/^\d+[A-Z]{2,3}\s+|^SL\s+/,''),group:gname(g),open,state:open===true?'open':open===false?'closed':'',hrs:h?h[1]+' - '+h[2]:'',last:d?d[1]:''})}
 const seen=new Map();
 for(const g of groups('tracks'))for(const x of g.items||[]){const t=String(x&&x.title||'').trim(),n=t.match(/^(Piste|Skiroute)\s+Nr\.\s*(\w+)$/i);if(!t)continue;const open=st(x.state),diff={Blue:'B',Red:'R',Black:'K','Ski route':'U',Skiroute:'U'}[x.difficulty&&x.difficulty.label]||'';
  let name=n?n[1][0].toUpperCase()+n[1].slice(1).toLowerCase()+' '+n[2]:t,no=n?n[2]:'';const key=gname(g)+'|'+name,prev=seen.get(key);
  const row={kind:'slopes',id:gname(g)+'|'+t+'|'+(prev?2:1),name,no,group:gname(g),open,state:open===true?'open':open===false?'closed':'',hrs:'',diff};
  if(prev){row.name=name+' (row 2)';if(open===true&&prev.open!==true){prev.open=true;prev.state='open'}}else seen.set(key,row);out.push(row)}
 return out}
// area: cortina-dampezzo
// Open Data Hub DSS import (Dolomiti Superski data, licence CC0): https://tourism.api.opendatahub.com/v1/ODHActivityPoi?source=dss&odhtagfilter=aufstiegsanlagen (lifts) or =pisten (slopes), rawfilter
// in(Mapping.dss.regionId,"<region>") (Cortina = "1"). One JSON answer: {Items:[{Id:"urn:odhactivitypoi:dss:lift:1_217", Number:"4", IsOpen:true, LastChange, Mapping.dss:{pid, regionId, skiresort_pid, lifttype_rid,
// onlyForExport}, Detail.it.Title}]}. The id is "<regionId>_<pid>" (= lifts_official live_id = data.json id). The importer runs every few hours (LastChange), so "open" means open today, not now.
// Dropped: the ski-bus record (lifttype_rid 14, Armentarola-Passo Falzarego), slope rows that are link pieces (onlyForExport "true"), and, with cfg.skipPids / cfg.skipIds, the sectors outside the area
// (Cortina: skiresort_pid 101 Misurina, 56 San Vito, 57 Auronzo). Reusable for any DSS region by passing its cfg (Sella Ronda could use it with its region ids); no region-specific default.
function odhdss(body,cfg){const out=[];let j;try{j=typeof body==='string'?JSON.parse(body):body}catch(e){return out}
 const it=j&&Array.isArray(j.Items)?j.Items:[],c=cfg||{},skipP=new Set((c.skipPids||[]).map(String)),skipI=new Set((c.skipIds||[]).map(String));
 for(const x of it){const m=String(x&&x.Id||'').match(/^urn:odhactivitypoi:dss:(lift|slope):(\d+_\d+)$/);if(!m)continue;
  const d=(x['Mapping.dss']||(x.Mapping&&x.Mapping.dss))||{},id=m[2],lift=m[1]==='lift';
  if(skipI.has(id)||skipP.has(String(d.skiresort_pid))||(lift&&String(d.lifttype_rid)==='14')||(!lift&&String(d.onlyForExport)==='true'))continue;
  const t=x['Detail.it.Title']||(x.Detail&&x.Detail.it&&x.Detail.it.Title)||'',open=x.IsOpen===true?true:x.IsOpen===false?false:null;
  out.push({kind:lift?'lifts':'slopes',id,no:x.Number==null?'':String(x.Number),name:String(t).replace(/\s+/g,' ').trim(),group:String(d.skiresort_pid||''),open,state:open===true?'open':open===false?'closed':'',hrs:'',changed:String(x.LastChange||'').slice(0,16)})}
 return out}

// area: verbier-4-vallees
// Verbier 4 Vallées: https://verbier4vallees.ch/en/useful-information/live-information-winter (Téléverbier SA, server-rendered, today's view only; the page's
// date and sector filters are scripts and are not used). Sections "Lifts in <sector>" and "Slopes in <sector>" (sectors Verbier, La Tzoumaz, Bruson, 4 Vallées), then
// "All activities" (not read). One <section class="facility-item"> per row: icon-<type>, h3 name, subtitle (lifts: type; slopes: Blue / Red / Black / Yellow
// (freeride route) / Blue/Red / Connection slope), optional times "HH:MM - HH:MM", status text open | closed | in preparation. Facts only. There are no run or lift
// numbers (a few ids "infoRow--n" exist and are not used): rows are matched by name and, for slopes, colour (duplicate names: Lacs blue/red/black, Chaux blue/red).
const V4V_DIFF={blue:'B',red:'R',black:'K',yellow:'U','blue/red':'BR','connection slope':'C'};
function v4v(html){const h=String(html||''),out=[],un2=s=>un(String(s||'').replace(/&eacute;/g,'é').replace(/&egrave;/g,'è').replace(/&ocirc;/g,'ô').replace(/&oelig;/g,'œ').replace(/&acirc;/g,'â').replace(/&ecirc;/g,'ê'));
 let kind=null,valley='';
 for(const m of h.matchAll(/<h2[^>]*>\s*(Lifts|Slopes) in\s+([^<]*?)\s*<\/h2>|<h2[^>]*>\s*All activities\s*<\/h2>|<section class="facility-item\b[\s\S]*?<\/section>/g)){
  if(m[1]){kind=m[1]==='Lifts'?'lifts':'slopes';valley=un2(m[2]);continue}
  if(!/^<section/.test(m[0])){kind=null;continue}
  if(!kind)continue;const s=m[0],name=un2((s.match(/facility-item__title">([\s\S]*?)<\/h3>/)||[])[1]),sub=un2((s.match(/facility-item__subtitle">([\s\S]*?)<\/div>/)||[])[1]),
   times=un2((s.match(/\btimes">([\s\S]*?)<\/div>/)||[])[1]),state=un2((s.match(/facility-item__status-text">([\s\S]*?)<\/span>/)||[])[1]).toLowerCase();
  if(!name)continue;
  out.push({src:'v4v',kind,valley,name,sub,diff:kind==='slopes'?V4V_DIFF[sub.toLowerCase()]||'':'',open:state==='open'?true:state==='closed'||state==='in preparation'?false:null,state,hrs:hrsOf(times)})}
 return out}
const v4vNm=s=>String(s==null?'':s).normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/\([^)]*\)/g,' ').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(le|la|les|l|the) /,'').trim();
const V4V_LIFT_ALIAS={'barnes line':'medran 4','chaux express':'chaux express'};
const v4vOk=(d,k)=>d==='C'||(d==='BR'?k==='B'||k==='R':d===k);
// lifts: [{i,name}], runs: [{i,name,diff}] (diff = the map's kind letter B R K U). A lift by name (Barnes Line is Médran 4); a slope by name AND colour; a connection row by name only.
function matchV4V(items,lifts,runs){const out={lifts:new Map(),runs:new Map(),used:new Set()},ls=new Map(),rs=new Map();
 (items||[]).forEach(x=>{if(x.open==null)return;const k=v4vNm(x.name);if(x.kind==='lifts'){const a=V4V_LIFT_ALIAS[k]||k;if(!ls.has(a))ls.set(a,x)}else if(x.kind==='slopes'){if(!rs.has(k))rs.set(k,[]);rs.get(k).push(x)}});
 (lifts||[]).forEach(l=>{const x=ls.get(v4vNm(l.name));if(x){out.lifts.set(l.i,x);out.used.add(x)}});
 (runs||[]).forEach(r=>{const c=(rs.get(v4vNm(r.name))||[]).filter(x=>v4vOk(x.diff,r.diff)),x=c.find(y=>y.diff!=='C')||c[0];if(x){out.runs.set(r.i,x);out.used.add(x)}});
 return out}

// Bansko: banskoski.com (operator Yulen AD), the "Lifts and ski slopes" block (div.lifts-menu) that every page carries, read from
// /en/page/lifts-and-ski-slopes (robots.txt disallows nothing; site terms silent on reuse, so once a day, owner's choice 09/12/2026).
// Rows: icon, English title, open.png / close.png. No ids, no hours. Run rows' icon file is the run number (16-new = 16, 1-road = 17,
// 2-road = 18, as on the map). Lift rows are matched by name; "Cabin" is the gondola (both sections on the map). Rows {src:'bansko', kind, no, name, open, state}.
function bansko(html){const h=String(html||''),i=h.indexOf('lifts-menu');if(i<0)return[];const b=h.slice(i),out=[];
 const sl=b.indexOf('<h3>Ski slopes'),cut=sl<0?Infinity:sl;
 for(const m of b.matchAll(/icons\/([\w-]+)\.png"[^>]*><\/span>\s*<span class="title">([^<]*)<\/span>\s*(?:<span class="status"><img[^>]*icons\/(open|close)\.png)?/g)){
  const kind=m.index<cut?'lifts':'slopes',ic=m[1],st=m[3]||'';let no='';
  if(kind==='slopes'){const r=ic.match(/^(\d+)-road$/);no=r?String(16+ +r[1]):(ic.match(/^(\d+)/)||[])[1]||''}
  out.push({src:'bansko',kind,no,name:un(m[2]),open:st==='open'?true:st==='close'?false:null,state:st,hrs:''})}
 return out}
function matchBansko(items,lifts,runs){const nrm=s=>String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]/g,''),out={lifts:new Map(),runs:new Map(),used:new Set()};
 const L=new Map(),R=new Map();items.forEach(x=>{if(x.kind==='lifts')L.set(nrm(x.name),x);else if(x.no)R.set(x.no,x)});
 const AKA={shiligarnika:'shiligarnik'};   // map name (operator's lift table) -> the status list's spelling
 lifts.forEach(o=>{const k=nrm(o.name),x=o.type==='g'?L.get('cabin'):L.get(k)||L.get(AKA[k]);if(x){out.lifts.set(o.i,x);out.used.add(x)}});
 runs.forEach(o=>{if(o.no==null||!/^\d+$/.test(String(o.no)))return;const x=R.get(String(o.no));if(x){out.runs.set(o.i,x);out.used.add(x)}});
 return out}

return{bansko,matchBansko,skiweltHrs,mta,pds,saalbach,matchSaalbach,skiwelt,matchSkiwelt,matchZC,cervinoImpianti,matterhornTab,skipasslivigno,skiarlberg,ischgl,lumiplay,tignesnet,les3vallees,match3v,l3vName,hrsOf,un,paradiskiLumi,paradiskiArcs,obertauern,kitzbuehel,soelden,odhdss,v4v,matchV4V}})();
if(typeof module!=='undefined')module.exports=LiveParsers;
