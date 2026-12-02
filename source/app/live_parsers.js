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

return{skipasslivigno,skiarlberg,lumiplay,tignesnet,hrsOf,un}})();
if(typeof module!=='undefined')module.exports=LiveParsers;
