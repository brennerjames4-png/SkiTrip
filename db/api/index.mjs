// SkiTrip trip API: a Neon Function (slug "tripapi") between the map page / iOS app and Postgres + Neon Auth.
// No dependencies: Postgres via Neon's SQL-over-HTTP endpoint, auth via Neon Auth (Managed Better Auth) server-to-server.
//
// Sign-in (email one-time code) goes through this function, because Safari blocks Neon Auth's cross-site cookie on the
// github.io page. The function keeps the signed session cookie value and hands it to the client as an opaque token; the
// client sends it back as `Authorization: Bearer <token>` and the function checks it with Neon Auth (cached briefly).
//
// POST JSON {action, ...}. Public: regions (also GET ?action=regions, cacheable 5 min), lift_status {region?} (live lifts and slopes; Campiglio from ski.it), auth_send {email}, auth_verify {email, otp}, auth_password (example.com test accounts).
// Signed in: auth_signout, delete_account {confirm:'DELETE'}, me, update_me {name?, gear?, skill?}, create_trip {region, name, start_date?, end_date?},
//   join_trip {code}, claim_member {trip_id, profile_id}, load {trip_id},
//   save_item {trip_id, item}, delete_item {trip_id, id}, rsvp {trip_id, id, status},
//   set_sharing {trip_id, on}, share_location {trip_id, points[]}, location_status {trip_id}.
// Groups are trips (one group per trip). Invite codes are only for joining; plans need membership.

const ORIGINS = new Set([
  'https://brennerjames4-png.github.io',
  'http://localhost:8765', 'http://127.0.0.1:8765',
  'capacitor://localhost',            // the SkiTrip iOS app (Capacitor)
]);
const SITE = 'https://brennerjames4-png.github.io';   // origin presented to Neon Auth (a trusted origin)
const AUTH = process.env.NEON_AUTH_BASE_URL || 'https://ep-cold-rain-bg9qsluv.neonauth.c-9.eu-central-1.aws.neon.tech/neondb/auth';
const COOKIE = '__Secure-neon-auth.session_token';
const KINDS = new Set(['ski_route', 'lunch', 'apres', 'dinner', 'lesson', 'rental', 'transfer', 'meetup', 'free', 'custom']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;

class Bad extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }

const DB = process.env.DATABASE_URL;
const SQL_URL = DB ? `https://${new URL(DB).hostname}/sql` : null;
const enc = p => p == null ? null : typeof p === 'object' ? JSON.stringify(p) : String(p);
async function sql(query, params = []) {
  const r = await fetch(SQL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': DB },
    body: JSON.stringify({ query, params: params.map(enc) }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || `db ${r.status}`);
  return j.rows;
}
// Several statements in one transaction.
async function tx(queries) {
  const r = await fetch(SQL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': DB, 'Neon-Batch-Isolation-Level': 'ReadCommitted' },
    body: JSON.stringify({ queries: queries.map(([query, params = []]) => ({ query, params: params.map(enc) })) }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || `db ${r.status}`);
  return j;
}
const many = async (q, p) => (await sql(`select coalesce(json_agg(t), '[]'::json) as j from (${q}) t`, p))[0].j;
const one = async (q, p) => (await many(q, p))[0] || null;
const write1 = async (ctes, p) => ((await sql(`with ${ctes} select coalesce(json_agg(t), '[]'::json) as j from t`, p))[0].j)[0] || null;

const str = (v, max, name) => {
  if (v == null || v === '') return null;
  if (typeof v !== 'string') throw new Bad(`${name} must be text`);
  return v.trim().slice(0, max) || null;
};

// ---------- auth (Neon Auth, server-to-server) ----------
async function authCall(path, { body, token } = {}) {
  const headers = { Origin: SITE };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Cookie = `${COOKIE}=${token}`;
  const r = await fetch(AUTH + path, { method: body ? 'POST' : 'GET', headers, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => null);
  return { r, j };
}
const sessionCache = new Map();   // token -> {user, until}
async function userFor(request) {
  const h = request.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  if (!token || token.length > 400) throw new Bad('Sign in first', 401);
  const c = sessionCache.get(token);
  if (c && c.until > Date.now()) return { ...c.user, token };
  const { r, j } = await authCall('/get-session', { token });
  if (!r.ok || !j || !j.user) { sessionCache.delete(token); throw new Bad('Your sign-in has expired. Sign in again.', 401); }
  const user = { id: j.user.id, email: j.user.email, name: j.user.name };
  if (sessionCache.size > 500) sessionCache.clear();
  sessionCache.set(token, { user, until: Date.now() + 120000 });
  return { ...user, token };
}
// The person's profile row (created on first sign-in).
async function profileFor(user) {
  let p = await one(`select id, display_name as name, default_gear as gear from profiles where auth_user_id = $1`, [user.id]);
  if (!p) {
    const nm = (user.name && user.name.trim()) || String(user.email || 'Skier').split('@')[0].replace(/[._-]+/g, ' ').slice(0, 40);
    p = await write1(`t as (insert into profiles (display_name, auth_user_id) values ($1, $2)
      on conflict (auth_user_id) do update set auth_user_id = excluded.auth_user_id returning id, display_name as name, default_gear as gear)`, [nm, user.id]);
  }
  return p;
}
async function tripOf(profile, tripId) {
  if (!UUID.test(tripId || '')) throw new Bad('Pick a group first', 400);
  const t = await one(`select tr.id, tr.name, tr.start_date, tr.end_date, tr.status, tr.invite_code, tr.region_id, m.role,
      json_build_object('slug', r.slug, 'name', r.name, 'timezone', r.timezone, 'map_version', r.map_version) as region
    from trips tr join regions r on r.id = tr.region_id join trip_members m on m.trip_id = tr.id and m.profile_id = $2
    where tr.id = $1`, [tripId, profile.id]);
  if (!t) throw new Bad('You are not in this group', 403);
  return t;
}
async function itemOf(trip, id) {
  if (!UUID.test(id || '')) throw new Bad('Bad item id');
  const it = await one(`select id from plan_items where id = $1 and trip_id = $2 and archived_at is null`, [id, trip.id]);
  if (!it) throw new Bad('Plan item not found', 404);
  return id;
}
const newCode = () => 'ski-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

const ITEMS = `select i.id, i.day, to_char(i.start_time, 'HH24:MI') as start_time, to_char(i.end_time, 'HH24:MI') as end_time,
    i.kind, i.title, i.place_id, i.notes, i.route, i.sort_order, i.created_by, i.updated_at,
    coalesce((select json_agg(json_build_object('profile_id', pp.profile_id, 'status', pp.status))
              from plan_item_people pp where pp.plan_item_id = i.id), '[]'::json) as people
  from plan_items i where i.trip_id = $1 and i.archived_at is null`;
const MEMBERS = `select p.id, p.display_name as name, m.role, m.gear, m.skill, (p.auth_user_id is not null) as claimed, m.sharing_location as sharing
  from trip_members m join profiles p on p.id = m.profile_id where m.trip_id = $1 and m.status <> 'declined'
  order by (m.role = 'owner') desc, p.created_at`;
const MY_TRIPS = `select tr.id, tr.name, tr.start_date, tr.end_date, tr.status, tr.invite_code, m.role, r.slug as region_slug, r.name as region_name,
    (select count(*) from trip_members x where x.trip_id = tr.id and x.status <> 'declined')::int as members
  from trip_members m join trips tr on tr.id = m.trip_id join regions r on r.id = tr.region_id
  where m.profile_id = $1 order by tr.start_date nulls last, tr.created_at`;

// Live lift and slope status for the website (the iPhone app reads the source itself, see source/app/status.js): each area's
// lift company tables, parsed into the same rows as status.js, cached for 5 minutes per area and server instance.
// {region} picks the area; without it (the app before areas existed) it is Campiglio. One source per area: {read, minItems}.
const LIVE_URLS = ['https://www.ski.it/en/info-live/lift-status', 'https://www.ski.it/en/info-live/slopes'];
const liveCache = new Map();   // region slug -> {at, items}
const unhtml = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&rsquo;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
function liveParse(html) {
  const out = [];
  for (const tb of html.matchAll(/<table class="default-table" id="tb-(lifts|slopes)-[^"]*-(\d)">([\s\S]*?)<\/table>/g)) {
    const [, kind, area, body] = tb, head = (body.match(/<thead>([\s\S]*?)<\/thead>/) || [, ''])[1];
    const heads = [...head.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => unhtml(m[1]).toLowerCase()), col = k => heads.findIndex(h => h.startsWith(k));
    for (const tr of body.matchAll(/<tr class="py-3 tr-data"[^>]*>([\s\S]*?)<\/tr>/g)) {
      const td = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => unhtml(m[1])), st = tr[1].match(/data-state="(\d)"/), g = k => { const i = col(k); return i >= 0 ? td[i] || '' : ''; };
      out.push({ kind, area: +area, no: g('n.'), name: g(kind === 'lifts' ? 'lift name' : 'slope name'), open: st ? st[1] === '1' : /^open/i.test(g('status')), hrs: g('hours'), h: g('top and base') });
    }
  }
  return out;
}
// Live status sources per area slug (region.json live.adapter). Campiglio: ski.it.
// ---- live_parsers.js (copy of source/app/live_parsers.js: edit that file, then run `node db/sync_live_parsers.mjs`) ----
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

return{skipasslivigno,skiarlberg,lumiplay,tignesnet,les3vallees,match3v,l3vName,hrsOf,un}})();
// ---- end live_parsers.js ----
const UA = { 'Accept-Language': 'en', 'User-Agent': 'SkiTrip (live status)' };
const getText = (u, o = {}) => fetch(u, { ...o, headers: { ...UA, ...(o.headers || {}) } }).then(r => r.ok ? r.text() : '');
const postForm = (u, form, h = {}) => getText(u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...h }, body: new URLSearchParams(form).toString() });
// Live status sources per area slug (region.json live.adapter): read() -> rows; a reading is kept unless it has at least minItems.
const LUMI = 'https://public.lumiplay.link/interactive-map/v1/map/';
const LIVE_SOURCES = {
  // Campiglio: ski.it lift and slope tables
  'campiglio-dolomiti': { minItems: 20, read: async () => (await Promise.all(LIVE_URLS.map(u => getText(u)))).flatMap(liveParse) },
  // Livigno: the joint ski-pass office's lifts page (no per-run status; the app works runs out from the lifts)
  livigno: { minItems: 25, read: async () => LiveParsers.skipasslivigno(await getText('https://www.skipasslivigno.com/en/lifts-and-slopes/')) },
  // Ski Arlberg: skiarlberg.at live tables (allowed by robots.txt; not the Intermaps feed)
  'ski-arlberg': { minItems: 200, read: async () => {
    const h = { 'X-Requested-With': 'XMLHttpRequest' }, base = 'https://www.skiarlberg.at/en/live-info/table/';
    const [l, s] = await Promise.all([getText(base + 'lifts?regionId=3&loadMore=1&orderState=ASC', { method: 'POST', headers: h }),
      getText(base + 'slopes?regionId=3&loadMore=1&orderState=ASC&orderDifficulty=ASC', { method: 'POST', headers: h })]);
    return [...LiveParsers.skiarlberg(l, 'lifts'), ...LiveParsers.skiarlberg(s, 'slopes')];
  } },
  // Tignes–Val d'Isère: Lumiplan's Lumiplay feed (map id looked up by name if the stored one stops working); tignes.net fallback
  'tignes-val-disere': { minItems: 30, read: async () => {   // Lumiplay ~340 rows; the tignes.net fallback fewer (in-period items only)
    let rows = LiveParsers.lumiplay(await getText(LUMI + '2c0c9c6c-8f92-47e1-9840-c150288250ff/dynamicPoiData?lang=en'));
    if (rows.length < 100) { try { const m = JSON.parse(await getText(LUMI + 'name/Tignes-Val-d-isere')); if (m && m.id) rows = LiveParsers.lumiplay(await getText(LUMI + encodeURIComponent(m.id) + '/dynamicPoiData?lang=en')); } catch (e) {} }
    if (rows.length >= 100) return rows;
    const pages = await Promise.all(['653', '664'].map(st => postForm('https://www.tignes.net/wp-admin/admin-ajax.php', { action: 'get_lumiplan_data_pistes', saison: 'hiver', station: st, type: 'all', lang: 'en_GB' })));
    return pages.flatMap(LiveParsers.tignesnet);
  } },
  // Les 3 Vallées: the les3vallees.com live page (all 8 resorts). Its terms limit reuse of its data, so by owner decision
  // (2 Dec 2026) it is read at most ONCE A DAY, after 09:45 Paris time, with one retry an hour after a failed try (liveDaily).
  // A reading needs 140 lifts and 340 runs (1 Dec 2026: 158 and 383). Lifts and alpine runs only.
  'les-3-vallees': { every: 'daily', after: '09:45', tz: 'Europe/Paris', tries: 2, retryMin: 60,
    ok: rows => rows.filter(x => x.kind === 'lifts').length >= 140 && rows.filter(x => x.kind === 'slopes').length >= 340,
    read: async () => LiveParsers.les3vallees(await getText('https://www.les3vallees.com/en/live/lifts-and-trails-opening', { signal: AbortSignal.timeout(20000) })) },
};
const LIVE_EVERY = 10 * 60e3;   // at most one read per area per 10 minutes, failed reads included
// Sources read once a day (every: 'daily'). The rule: at most one read that returns data per calendar day in the area's time
// zone, made after `after` (local time); one retry `retryMin` minutes after a failed try; never more than `tries` tries a
// day. Tries and the day's reading live in the live_reads table (migration 014), so the rule holds when the function
// restarts, scales to zero or runs twice at once: a try is claimed in ONE statement (insert, or update under the rule's
// conditions; Postgres serialises the two on the row), and only the request whose claim returned a row contacts the source.
// A retry needs the earlier try recorded as failed (live_reads.failed): if a read's outcome is unknown (the function stopped
// mid-read, or a good reading couldn't be saved), there is no retry that day, so the source never returns data twice a day.
// If the database can't be reached, the source is not read. Everyone else gets today's stored reading, or 503.
const localDay = (tz, ms) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms);
const localHM = (tz, ms) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms);
async function liveDaily(region, src) {
  const now = Date.now(), iso = new Date(now).toISOString(), day = localDay(src.tz, now);
  const answer = (at, items) => ({ region, at, items, every: 'daily' });
  const mem = liveCache.get(region);
  if (mem && mem.day === day && mem.items) return answer(mem.at, mem.items);   // today's reading, already in this instance
  const wait = new Bad(`Live status is checked once a day after ${src.after}`, 503);
  if (localHM(src.tz, now) < src.after) throw wait;
  const claim = await write1(`t as (insert into live_reads as l (region, day, tried_at)
      select $1, ($2::timestamptz at time zone $3)::date, array[$2::timestamptz]
      where ($2::timestamptz at time zone $3)::time >= $4::time
      on conflict (region, day) do update set tried_at = l.tried_at || excluded.tried_at
        where l.ok_at is null and cardinality(l.tried_at) < $5::int and l.failed = cardinality(l.tried_at)
          and l.tried_at[cardinality(l.tried_at)] <= $2::timestamptz - make_interval(mins => $6::int)
      returning day::text as day, cardinality(tried_at) as n)`, [region, iso, src.tz, src.after, src.tries, src.retryMin]);
  if (claim) {
    let items = [];
    try { items = await src.read(); } catch (e) { items = []; }
    if (src.ok(items)) {
      liveCache.set(region, { day: claim.day, at: now, items });
      try {
        await sql(`update live_reads set ok_at = $3::timestamptz, items = $4::jsonb where region = $1 and day = $2::date`, [region, claim.day, iso, items]);
        await sql(`update live_reads set items = null where region = $1 and day < $2::date and items is not null`, [region, claim.day]);   // kept for its own day only
      } catch (e) { console.error(e); }
      return answer(now, items);
    }
    // recorded as failed, so one retry is allowed later; if this write is lost, the outcome stays unknown and no retry happens
    try { await sql(`update live_reads set failed = $3::int where region = $1 and day = $2::date and ok_at is null`, [region, claim.day, claim.n]); } catch (e) { console.error(e); }
  }
  const row = await one(`select day::text as day, ok_at, items from live_reads
    where region = $1 and day = ($2::timestamptz at time zone $3)::date and ok_at is not null and items is not null`, [region, iso, src.tz]);
  if (!row) throw wait;
  const at = Date.parse(row.ok_at);
  liveCache.set(region, { day: row.day, at, items: row.items });
  return answer(at, row.items);
}
const PUBLIC = {
  async lift_status(b) {
    const region = (b && str(b.region, 64, 'region')) || 'campiglio-dolomiti', src = LIVE_SOURCES[region];
    if (!src) throw new Bad('No live status for this area yet', 404);
    if (src.every === 'daily') return liveDaily(region, src);
    let c = liveCache.get(region) || { at: 0, items: null, tried: 0 };
    if (Date.now() - c.tried > LIVE_EVERY) {
      c.tried = Date.now(); liveCache.set(region, c);
      let items = [];
      try { items = await src.read(); } catch (e) { items = []; }
      if (items.length >= src.minItems) Object.assign(c, { at: Date.now(), items });
    }
    if (!c.items) throw new Bad('Live status is unavailable right now', 503);
    return { region, at: c.at, items: c.items };
  },
  // The ski-area list. Old apps read slug, name, country, center_lat/lon, map_version and areas from `regions`; those
  // stay. The app catalogue (008) adds per area: v (content version = map_version), files [{name, bytes}], bytes, region
  // (region.json), minApp, sort. `regions` lists only areas switched on; `hidden` lists the switched-off ones (the app
  // uses it to hide an area its built-in list still has). Before 008 is applied it answers the old way.
  async regions() {
    const areas = `coalesce((select json_agg(json_build_object('name', a.name, 'open', a.season_open, 'close', a.season_close) order by a.name)
                  from region_areas a where a.region_id = r.id), '[]'::json) as areas`;
    let rows;
    try {
      rows = await many(`select r.slug, r.name, r.country, r.center_lat, r.center_lon, r.map_version, ${areas},
          r.map_version as v, r.files, r.bytes, r.region_json as region, r.hidden, r.min_app as "minApp", r.sort_order as sort
        from regions r order by r.sort_order, r.name`);
    } catch (e) {
      if (!/column .* does not exist/i.test(e.message)) throw e;
      return { regions: await many(`select r.slug, r.name, r.country, r.center_lat, r.center_lon, r.map_version, ${areas} from regions r order by r.name`) };
    }
    return { format: 1, regions: rows.filter(r => !r.hidden), hidden: rows.filter(r => r.hidden) };
  },
  async auth_send(b) {
    const email = str(b.email, 254, 'email');
    if (!email || !EMAIL.test(email)) throw new Bad('Enter a valid email address');
    const { r, j } = await authCall('/email-otp/send-verification-otp', { body: { email: email.toLowerCase(), type: 'sign-in' } });
    if (!r.ok) throw new Bad((j && j.message) || 'Could not send the code. Try again in a minute.', r.status === 429 ? 429 : 400);
    return { ok: true };
  },
  // Test / App Review demo accounts: addresses at example.com (which can never receive mail) sign in with a password.
  async auth_password(b) {
    const email = str(b.email, 254, 'email'), password = typeof b.password === 'string' ? b.password : '';
    if (!email || !/@example\.com$/i.test(email) || password.length < 8) throw new Bad('Password sign-in is only for test accounts');
    const r = await fetch(AUTH + '/sign-in/email', { method: 'POST', headers: { Origin: SITE, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.toLowerCase(), password }) });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || !j.user) throw new Bad('Wrong email or password', 400);
    const ck = (r.headers.getSetCookie ? r.headers.getSetCookie() : [r.headers.get('set-cookie') || '']).find(c => c.startsWith(COOKIE + '='));
    const token = ck && ck.slice(COOKIE.length + 1).split(';')[0];
    if (!token) throw new Error('no session cookie from auth');
    const user = { id: j.user.id, email: j.user.email, name: j.user.name };
    sessionCache.set(token, { user, until: Date.now() + 120000 });
    return { token, email: user.email, profile: await profileFor(user) };
  },
  async auth_verify(b) {
    const email = str(b.email, 254, 'email'), otp = str(b.otp, 12, 'code');
    if (!email || !otp) throw new Bad('Enter the code from the email');
    const r = await fetch(AUTH + '/sign-in/email-otp', { method: 'POST', headers: { Origin: SITE, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.toLowerCase(), otp: otp.replace(/\s+/g, '') }) });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || !j.user) throw new Bad(j && j.code === 'TOO_MANY_ATTEMPTS' ? 'Too many tries. Ask for a new code.' : 'That code didn\'t work. Check it or ask for a new one.', 400);
    const ck = (r.headers.getSetCookie ? r.headers.getSetCookie() : [r.headers.get('set-cookie') || '']).find(c => c.startsWith(COOKIE + '='));
    const token = ck && ck.slice(COOKIE.length + 1).split(';')[0];
    if (!token) throw new Error('no session cookie from auth');
    const user = { id: j.user.id, email: j.user.email, name: j.user.name };
    sessionCache.set(token, { user, until: Date.now() + 120000 });
    const profile = await profileFor(user);
    return { token, email: user.email, profile };
  },
};

const PRIVATE = {
  async auth_signout(_b, user) { sessionCache.delete(user.token); await authCall('/sign-out', { body: {}, token: user.token }); return { ok: true }; },

  // Delete your account (required by Apple for apps with sign-in): removes the login, takes you out of every group,
  // hands groups you own to another signed-in member, and leaves plan items you added credited to "Former member".
  async delete_account(b, user, me) {
    if (b.confirm !== 'DELETE') throw new Bad('Confirm first');
    await tx([
      [`delete from trips t where exists (select 1 from trip_members m where m.trip_id = t.id and m.profile_id = $1)
         and not exists (select 1 from trip_members m where m.trip_id = t.id and m.profile_id <> $1)`, [me.id]],
      [`update trip_members m set role = 'owner' where m.trip_id in (select trip_id from trip_members where profile_id = $1 and role = 'owner')
         and m.profile_id = (select x.profile_id from trip_members x join profiles p on p.id = x.profile_id
           where x.trip_id = m.trip_id and x.profile_id <> $1 and p.auth_user_id is not null order by x.joined_at limit 1)`, [me.id]],
      [`delete from trip_members where profile_id = $1`, [me.id]],
      [`delete from plan_item_people where profile_id = $1`, [me.id]],
      [`update profiles set auth_user_id = null, display_name = 'Former member', avatar_url = null, default_gear = null where id = $1`, [me.id]],
      [`delete from neon_auth."user" where id::text = $1`, [user.id]],
    ]);
    sessionCache.delete(user.token);
    return { ok: true };
  },

  async me(_b, user, me) { return { email: user.email, profile: me, trips: await many(MY_TRIPS, [me.id]) }; },

  async update_me(b, user, me) {
    const name = str(b.name, 40, 'name');
    const gear = b.gear == null ? null : ['ski', 'board'].includes(b.gear) ? b.gear : (() => { throw new Bad('gear is ski or board'); })();
    const skill = b.skill == null ? null : ['beginner', 'intermediate', 'advanced'].includes(b.skill) ? b.skill : (() => { throw new Bad('bad skill'); })();
    await sql(`update profiles set display_name = coalesce($2, display_name), default_gear = coalesce($3, default_gear) where id = $1`, [me.id, name, gear]);
    if (gear || skill) await sql(`update trip_members set gear = coalesce($2, gear), skill = coalesce($3, skill) where profile_id = $1`, [me.id, gear, skill]);
    return { ok: true };
  },

  async create_trip(b, user, me) {
    const name = str(b.name, 80, 'name'); if (!name) throw new Bad('Give the group a name');
    const sd = b.start_date || null, ed = b.end_date || null;
    if ((sd && !DAY.test(sd)) || (ed && !DAY.test(ed))) throw new Bad('Dates are YYYY-MM-DD');
    if (sd && ed && ed < sd) throw new Bad('The trip ends before it starts');
    const region = await one(`select id from regions where slug = $1`, [String(b.region || 'campiglio-dolomiti')]);
    if (!region) throw new Bad('Unknown ski area');
    const n = await one(`select count(*)::int as n from trip_members where profile_id = $1 and role = 'owner'`, [me.id]);
    if (n.n >= 20) throw new Bad('You already run 20 groups');
    const t = await write1(`ins as (insert into trips (region_id, name, start_date, end_date, created_by, invite_code)
        values ($1, $2, $3::date, $4::date, $5, $6) returning id, invite_code),
      t as (insert into trip_members (trip_id, profile_id, role) select id, $5, 'owner' from ins returning trip_id as id)`,
      [region.id, name, sd, ed, me.id, newCode()]);
    return { trip: (await many(MY_TRIPS, [me.id])).find(x => x.id === t.id) };
  },

  async join_trip(b, user, me) {
    const code = str(b.code, 40, 'code');
    const t = code && await one(`select id from trips where invite_code = $1`, [code]);
    if (!t) throw new Bad('That invite link isn\'t valid any more. Ask for a new one.', 404);
    await sql(`insert into trip_members (trip_id, profile_id, role) values ($1, $2, 'member') on conflict do nothing`, [t.id, me.id]);
    const unclaimed = await many(`select p.id, p.display_name as name from trip_members m join profiles p on p.id = m.profile_id
      where m.trip_id = $1 and p.auth_user_id is null order by p.created_at`, [t.id]);
    return { trip: (await many(MY_TRIPS, [me.id])).find(x => x.id === t.id), unclaimed };
  },

  // Take over a placeholder member (e.g. "Rider 2" from before sign-in existed): their plan history becomes yours.
  async claim_member(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    if (!UUID.test(b.profile_id || '')) throw new Bad('Pick a name');
    const ph = await one(`select p.id from profiles p join trip_members m on m.profile_id = p.id and m.trip_id = $1
      where p.id = $2 and p.auth_user_id is null`, [trip.id, b.profile_id]);
    if (!ph) throw new Bad('Someone has already taken that name');
    const auto = String(user.email || '').split('@')[0].replace(/[._-]+/g, ' ').slice(0, 40);
    const keepName = me.name && me.name !== auto && me.name !== user.name;
    // Move everything the signed-in profile has onto the placeholder, then give the placeholder this login.
    await tx([
      [`delete from trip_members m where m.profile_id = $1 and exists (select 1 from trip_members x where x.trip_id = m.trip_id and x.profile_id = $2)`, [me.id, ph.id]],
      [`update trip_members set profile_id = $2 where profile_id = $1`, [me.id, ph.id]],
      [`delete from plan_item_people pp where pp.profile_id = $1 and exists (select 1 from plan_item_people x where x.plan_item_id = pp.plan_item_id and x.profile_id = $2)`, [me.id, ph.id]],
      [`update plan_item_people set profile_id = $2 where profile_id = $1`, [me.id, ph.id]],
      [`update plan_items set created_by = $2 where created_by = $1`, [me.id, ph.id]],
      [`update trips set created_by = $2 where created_by = $1`, [me.id, ph.id]],
      [`update profiles set auth_user_id = null where id = $1`, [me.id]],
      [`update profiles set auth_user_id = $2 where id = $1`, [ph.id, user.id]],
      [`delete from profiles where id = $1`, [me.id]],
      // Someone who already chose their own name keeps it; a brand-new sign-in takes the placeholder's name.
      ...(keepName ? [[`update profiles set display_name = $2 where id = $1`, [ph.id, me.name]]] : []),
    ]);
    return { ok: true, profile: await one(`select id, display_name as name, default_gear as gear from profiles where id = $1`, [ph.id]) };
  },

  // ---------- location sharing (opt-in per group; also used to verify background tracking works) ----------
  async set_sharing(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    await sql(`update trip_members set sharing_location = $3 where trip_id = $1 and profile_id = $2`, [trip.id, me.id, !!b.on]);
    if (!b.on) await sql(`delete from member_locations where trip_id = $1 and profile_id = $2`, [trip.id, me.id]);
    return { ok: true, on: !!b.on };
  },
  async share_location(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    const on = await one(`select sharing_location as on from trip_members where trip_id = $1 and profile_id = $2`, [trip.id, me.id]);
    if (!on || !on.on) throw new Bad('Location sharing is off', 409);
    const pts = (Array.isArray(b.points) ? b.points : []).slice(0, 100).map(p => ({
      lat: +p.lat, lon: +p.lon, acc: p.acc == null ? null : +p.acc, heading: p.heading == null ? null : +p.heading,
      speed: p.speed == null ? null : +p.speed, alt: p.alt == null ? null : +p.alt,
      at: new Date(Number.isFinite(+p.at) ? +p.at : Date.now()).toISOString(),
      state: p.state === 'background' ? 'background' : 'foreground', device: String(p.device || '').slice(0, 60) || null,
      battery: p.battery == null ? null : Math.max(0, Math.min(1, +p.battery)), in_area: p.in_area == null ? null : !!p.in_area,
      source: p.source === 'web' ? 'web' : 'app' }))
      .filter(p => Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 && !(p.lat === 0 && p.lon === 0));
    if (!pts.length) return { ok: true, stored: 0 };
    await sql(`insert into member_location_history (trip_id, profile_id, lat, lon, accuracy_m, heading, speed, altitude, source, recorded_at, app_state, device, battery, in_area)
      select $1, $2, x.lat, x.lon, x.acc, x.heading, x.speed, x.alt, x.source, x.at, x.state, x.device, x.battery, x.in_area
      from json_to_recordset($3::json) as x(lat float8, lon float8, acc real, heading real, speed real, alt real, source text, at timestamptz, state text, device text, battery real, in_area boolean)`,
      [trip.id, me.id, pts]);
    const last = pts.reduce((a, p) => p.at > a.at ? p : a);
    await sql(`insert into member_locations (trip_id, profile_id, lat, lon, accuracy_m, heading, speed, source, recorded_at, app_state, device, received_at)
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, now())
      on conflict (trip_id, profile_id) do update set lat = excluded.lat, lon = excluded.lon, accuracy_m = excluded.accuracy_m, heading = excluded.heading,
        speed = excluded.speed, source = excluded.source, recorded_at = excluded.recorded_at, app_state = excluded.app_state, device = excluded.device, received_at = now()
      where member_locations.recorded_at <= excluded.recorded_at`,
      [trip.id, me.id, last.lat, last.lon, last.acc, last.heading, last.speed, last.source, last.at, last.state, last.device]);
    return { ok: true, stored: pts.length };
  },
  async location_status(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    return { status: await one(`select m.sharing_location as on,
        (select count(*) from member_location_history h where h.trip_id = m.trip_id and h.profile_id = m.profile_id and h.received_at > now() - interval '1 hour')::int as last_hour,
        (select count(*) from member_location_history h where h.trip_id = m.trip_id and h.profile_id = m.profile_id and h.app_state = 'background' and h.received_at > now() - interval '1 hour')::int as last_hour_bg,
        (select max(received_at) from member_location_history h where h.trip_id = m.trip_id and h.profile_id = m.profile_id) as last_received
      from trip_members m where m.trip_id = $1 and m.profile_id = $2`, [trip.id, me.id]) };
  },

  async load(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    const [members, places, items] = await Promise.all([
      many(MEMBERS, [trip.id]),
      many(`select id, map_key, kind, name, lat, lon, elevation_m, is_apres from places where region_id = $1 order by name`, [trip.region_id]),
      many(ITEMS + ` order by i.day, i.start_time nulls last, i.sort_order, i.created_at`, [trip.id]),
    ]);
    delete trip.region_id;
    return { trip, me: me.id, members, places, items };
  },

  async save_item(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    const it = b.item || {};
    if (!DAY.test(it.day || '')) throw new Bad('Pick a day');
    if (!KINDS.has(it.kind)) throw new Bad('Unknown kind');
    const title = str(it.title, 120, 'title'); if (!title) throw new Bad('Give it a title');
    const st = it.start_time || null, et = it.end_time || null;
    if ((st && !TIME.test(st)) || (et && !TIME.test(et))) throw new Bad('Times are HH:MM');
    let place = null;
    if (it.place_id) {
      if (!UUID.test(it.place_id)) throw new Bad('Bad place');
      const p = await one(`select id from places where id = $1 and region_id = $2`, [it.place_id, trip.region_id]);
      if (!p) throw new Bad('Unknown place'); place = p.id;
    }
    const route = it.route && typeof it.route === 'object' ? it.route : null;
    if (route && JSON.stringify(route).length > 8000) throw new Bad('Route too large');
    const notes = str(it.notes, 2000, 'notes');
    let row;
    if (it.id) {
      await itemOf(trip, it.id);
      row = await write1(`t as (update plan_items set day = $3, start_time = $4, end_time = $5, kind = $6, title = $7, place_id = $8, notes = $9, route = $10::jsonb
                       where id = $1 and trip_id = $2 returning id)`, [it.id, trip.id, it.day, st, et, it.kind, title, place, notes, route]);
    } else {
      row = await write1(`ins as (
          insert into plan_items (trip_id, day, start_time, end_time, kind, title, place_id, notes, route, created_by, sort_order)
          values ($1, $2::date, $3::time, $4::time, $5, $6, $7::uuid, $8, $9::jsonb, $10::uuid,
                  (select coalesce(max(sort_order), 0) + 1 from plan_items where trip_id = $1 and day = $2::date))
          returning id),
        t as (insert into plan_item_people (plan_item_id, profile_id, status) select id, $10::uuid, 'going' from ins returning plan_item_id as id)`,
        [trip.id, it.day, st, et, it.kind, title, place, notes, route, me.id]);
    }
    return { item: await one(ITEMS + ` and i.id = $2`, [trip.id, row.id]) };
  },

  async delete_item(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    await sql(`update plan_items set archived_at = now() where id = $1 and trip_id = $2`, [await itemOf(trip, b.id), trip.id]);
    return { ok: true };
  },

  async rsvp(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    if (!['going', 'maybe', 'out'].includes(b.status)) throw new Bad('status is going, maybe or out');
    const id = await itemOf(trip, b.id);
    await sql(`insert into plan_item_people (plan_item_id, profile_id, status) values ($1, $2, $3)
               on conflict (plan_item_id, profile_id) do update set status = excluded.status`, [id, me.id, b.status]);
    return { ok: true };
  },
};

function cors(origin) {
  const h = { 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400' };
  if (ORIGINS.has(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}
const json = (body, status, origin, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(origin), ...extra } });
// the area list changes only when an area is published or switched: browsers and caches may keep it for 5 minutes
const CATALOGUE_CACHE = { 'Cache-Control': 'public, max-age=300' };

export default {
  async fetch(request) {
    const origin = request.headers.get('origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method === 'GET') {
      // GET ?action=regions: the same area list as POST {action:'regions'}, cacheable
      if (new URL(request.url).searchParams.get('action') === 'regions') {
        try { if (!SQL_URL) throw new Error('DATABASE_URL missing'); return json(await PUBLIC.regions({}), 200, origin, CATALOGUE_CACHE); }
        catch (e) { console.error(e); return json({ error: 'Server error' }, 500, origin); }
      }
      return json({ ok: true, service: 'skitrip trip api' }, 200, origin);
    }
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405, origin);
    try {
      if (!SQL_URL) throw new Error('DATABASE_URL missing');
      const raw = await request.text();
      if (raw.length > 20000) throw new Bad('Request too large', 413);
      const b = JSON.parse(raw || '{}');
      if (Object.hasOwn(PUBLIC, b.action)) return json(await PUBLIC[b.action](b), 200, origin, b.action === 'regions' ? CATALOGUE_CACHE : {});
      if (!Object.hasOwn(PRIVATE, b.action)) throw new Bad('Unknown action');
      const user = await userFor(request);
      const me = await profileFor(user);
      return json(await PRIVATE[b.action](b, user, me), 200, origin);
    } catch (e) {
      if (e instanceof Bad) return json({ error: e.message }, e.status, origin);
      if (e instanceof SyntaxError) return json({ error: 'Bad JSON' }, 400, origin);
      console.error(e);
      return json({ error: 'Server error' }, 500, origin);
    }
  },
};
