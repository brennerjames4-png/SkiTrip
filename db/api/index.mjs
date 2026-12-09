// SkiTrip trip API: a Neon Function (slug "tripapi") between the map page / iOS app and Postgres + Neon Auth.
// No dependencies: Postgres via Neon's SQL-over-HTTP endpoint, auth via Neon Auth (Managed Better Auth) server-to-server.
//
// Sign-in (email one-time code) goes through this function, because Safari blocks Neon Auth's cross-site cookie on the
// github.io page. The function keeps the signed session cookie value and hands it to the client as an opaque token; the
// client sends it back as `Authorization: Bearer <token>` and the function checks it with Neon Auth (cached briefly).
//
// POST JSON {action, ...}. Public: regions (also GET ?action=regions, cacheable 5 min), lift_status {region?} (live lifts and slopes; Campiglio from ski.it),
//   weather {region} (also GET ?action=weather&region=<slug>, cacheable: the area's weather profile, see wxpoint.js),
//   conditions {region} (also GET ?action=conditions&region=<slug>, cacheable: avalanche bulletins + weather history + snow tables for
//   the off-piste brief, see avalanche.js / snowrules.js), auth_send {email}, auth_verify {email, otp}, auth_password (example.com test accounts).
// Signed in: auth_signout, delete_account {confirm:'DELETE'}, me, update_me {name?, gear?, skill?}, create_trip {region, name, start_date?, end_date?},
//   join_trip {code}, claim_member {trip_id, profile_id}, load {trip_id}, leave_trip {trip_id}, delete_trip {trip_id, confirm:'DELETE'},
//   remove_placeholder {trip_id, profile_id},
//   save_item {trip_id, item (party_size on lunch / dinner / apres)}, delete_item {trip_id, id}, rsvp {trip_id, id, status},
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
const SEATED = new Set(['lunch', 'dinner', 'apres']);   // plan items that can say how many people the table is booked for
const SKILLS = ['beginner', 'intermediate', 'advanced', 'advanced_plus'];   // trip_members.skill (migration 015)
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
// Who may delete a group: its owner, or, while the owner is still an unclaimed placeholder (a group from before sign-in),
// the signed-in member who joined first.
const CAN_DELETE = `select (m.role = 'owner' and p.auth_user_id is not null) or (
    not exists (select 1 from trip_members o join profiles q on q.id = o.profile_id where o.trip_id = $1 and o.role = 'owner' and q.auth_user_id is not null)
    and $2 = (select x.profile_id from trip_members x join profiles q on q.id = x.profile_id
              where x.trip_id = $1 and q.auth_user_id is not null order by x.joined_at, x.profile_id limit 1)) as ok
  from trip_members m join profiles p on p.id = m.profile_id where m.trip_id = $1 and m.profile_id = $2`;
// Placeholder profiles (no login) from $1 that no group and no record points at any more: removed.
const DROP_PLACEHOLDERS = `delete from profiles p where p.id = any($1::uuid[]) and p.auth_user_id is null
   and not exists (select 1 from trip_members m where m.profile_id = p.id)
   and not exists (select 1 from trips t where t.created_by = p.id)
   and not exists (select 1 from plan_items i where i.created_by = p.id)
   and not exists (select 1 from reservations r where r.created_by = p.id or r.paid_by = p.id)
   and not exists (select 1 from trip_pins x where x.created_by = p.id)
   and not exists (select 1 from polls x where x.created_by = p.id)`;
const uuids = a => '{' + a.join(',') + '}';
async function itemOf(trip, id) {
  if (!UUID.test(id || '')) throw new Bad('Bad item id');
  const it = await one(`select id from plan_items where id = $1 and trip_id = $2 and archived_at is null`, [id, trip.id]);
  if (!it) throw new Bad('Plan item not found', 404);
  return id;
}
const newCode = () => 'ski-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

const ITEMS = `select i.id, i.day, to_char(i.start_time, 'HH24:MI') as start_time, to_char(i.end_time, 'HH24:MI') as end_time,
    i.kind, i.title, i.place_id, i.notes, i.route, i.sort_order, i.created_by, i.updated_at, (to_jsonb(i)->>'party_size')::int as party_size,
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
// ---- end live_parsers.js ----
const UA = { 'Accept-Language': 'en', 'User-Agent': 'SkiTrip (live status)' };
const getText = (u, o = {}) => fetch(u, { ...o, headers: { ...UA, ...(o.headers || {}) } }).then(r => r.ok ? r.text() : '');
const postForm = (u, form, h = {}) => getText(u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...h }, body: new URLSearchParams(form).toString() });
// Live status sources per area slug (region.json live.adapter): read() -> rows; a reading is kept unless it has at least minItems.
let ischglRuns = { at: 0, rows: [] };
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
  // Silvretta Arena Ischgl/Samnaun: the operator's open-facilities pages (robots allow them; not winter.intermaps.com). Lifts page
  // (1.2 MB) on every 10-minute read, runs page kept for 20 minutes.
  'ischgl-samnaun': { minItems: 100, read: async () => {
    const base = 'https://www.ischgl.com/en/winter/silvretta-arena/open-facilities', l = await getText(base);
    if (Date.now() - ischglRuns.at > 20 * 60e3 - 5000) { const s = LiveParsers.ischgl(await getText(base + '?type=slope'), 'slopes'); if (s.length) ischglRuns = { at: Date.now(), rows: s }; }
    return [...LiveParsers.ischgl(l, 'lifts'), ...ischglRuns.rows];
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
  // Paradiski: La Plagne from Lumiplan's Lumiplay map feed (public JSON), Les Arcs / Peisey-Vallandry from the lesarcs.com live page.
  // Both tourist offices' terms restrict reuse, so (like Les 3 Vallées) it is read at most ONCE A DAY, after 09:45 Paris time, with
  // one retry an hour after a failed try (liveDaily). Lumiplay 556 pois (La Plagne and Les Arcs, lifts and runs) + the Arcs page 52 lifts and 115 runs (6 Dec 2026, pre-season).
  paradiski: { every: 'daily', after: '09:45', tz: 'Europe/Paris', tries: 2, retryMin: 60,
    ok: rows => rows.filter(x => x.src === 'lumi').length >= 250 && rows.filter(x => x.src === 'arcs' && x.kind === 'lifts').length >= 40,   // Lumiplay 556 rows (297 in the old shape)
    read: async () => {
      const sig = () => ({ signal: AbortSignal.timeout(20000) });
      const [l, a] = await Promise.all([getText(LUMI + 'e6302a83-ce5b-4717-bab8-4f282b1083d7/dynamicPoiData?lang=en', sig()), getText('https://www.lesarcs.com/en/practical-guide-les-arcs/ski-resorts-and-ski-lifts', sig())]);
      return [...LiveParsers.paradiskiLumi(l), ...LiveParsers.paradiskiArcs(a)];
    } },
  // Zermatt-Cervinia: two sources, two rates. Cervino S.p.A.'s cervinia.it page (no data clause) every 10 minutes (Cervinia, Valtournenche); Zermatt Bergbahnen's
  // matterhornparadise.ch facility tabs (terms restrict public / commercial reuse without consent) ONCE A DAY after 09:45 Zurich time, by the daily rule below under their
  // own key 'zermatt-cervinia-zbag' (live_reads row, tries and retry as Paradiski), and appended to the 10-minute reply when today's reading exists (none before it,
  // none if the database is out of reach). The cervinia.it ZERMATT sector is not used. Tabs: 3000412 Gornergrat, 3000415 Sunnegga-Rothorn, 3000416 Glacier Paradise.
  'zermatt-cervinia-zbag': { every: 'daily', after: '09:45', tz: 'Europe/Zurich', tries: 2, retryMin: 60,
    ok: rows => rows.filter(x => x.src === 'zbag' && x.kind === 'lifts').length >= 15,   // 21 lifts on 7 Dec 2026
    read: async () => {
      const sig = () => ({ signal: AbortSignal.timeout(20000) });
      const tabs = [['3000412', 'Gornergrat'], ['3000415', 'Sunnegga-Rothorn'], ['3000416', 'Glacier Paradise']];
      const rows = [];
      for (const [t, s] of tabs) rows.push(...LiveParsers.matterhornTab(await getText(`https://www.matterhornparadise.ch/en/facility-tab?tab=${t}&date=`, sig()), s));
      return rows;
    } },
  // Skicircus Saalbach, SkiWelt, Portes du Soleil (added 9 Dec 2026; owner to confirm the cadence). Each source's terms are unclear
  // (a copyright line, no data licence), so like Les 3 Vallées they are read at most ONCE A DAY, with one retry an hour after a failed try.
  // saalbach.com Lifts and Pistes: 70 lifts and 157 pistes and ski routes on 9 Dec 2026 (not the Intermaps feed: robots.txt disallows it).
  'skicircus-saalbach': { every: 'daily', after: '09:30', tz: 'Europe/Vienna', tries: 2, retryMin: 60,
    ok: rows => rows.filter(x => x.kind === 'lifts').length >= 60 && rows.filter(x => x.kind === 'slopes').length >= 120,
    read: async () => LiveParsers.saalbach(await getText('https://www.saalbach.com/en/live-info/lifts-and-pistes', { signal: AbortSignal.timeout(20000) })) },
  // skiwelt.at's facility feed (the JSON its own status pages load; robots.txt allows /webapi/): 83 lifts and 227 runs on 9 Dec 2026.
  skiwelt: { every: 'daily', after: '09:30', tz: 'Europe/Vienna', tries: 2, retryMin: 60,
    ok: rows => rows.filter(x => x.kind === 'lifts').length >= 70 && rows.filter(x => x.kind === 'slopes').length >= 180,
    read: async () => {
      const base = 'https://www.skiwelt.at/webapi/micadoweb?api=Micado.Ski.Web/Micado.Ski.Web.IO.Api.FacilityApi/List.api&client=https%3A%2F%2Fsgm.skiwelt.at&lang=en&region=skiwelt&season=winter&typeIDs=';
      const sig = () => ({ signal: AbortSignal.timeout(20000), headers: { Accept: 'application/json' } });
      const [l, s] = await Promise.all([getText(base + '1', sig()), getText(base + '2&pageSize=300', sig())]);
      return [...LiveParsers.skiwelt(l, 'lifts'), ...LiveParsers.skiwelt(s, 'slopes')];
    } },
  // The Portes du Soleil association's per-resort pages (robots.txt allows them; not the Intermaps map feed). Six pages, read one after
  // another; Les Gets has no winter list yet. 127 lifts and 254 runs on 9 Dec 2026 (pre-season).
  'portes-du-soleil': { every: 'daily', after: '09:45', tz: 'Europe/Paris', tries: 2, retryMin: 60,
    ok: rows => rows.filter(x => x.kind === 'lifts').length >= 110 && rows.filter(x => x.kind === 'slopes').length >= 200,
    read: async () => {
      const rows = [];
      for (const p of ['avoriaz-1800-ski-lifts', 'morzine-ski-lifts', 'chatel-ski-lifts', 'ski-lifts-la-chapelle-dabondance', 'champery-lifts', 'morgins-ski-lifts'])
        rows.push(...LiveParsers.pds(await getText(`https://en.portesdusoleil.com/in-winter/openings-slopes-and-lifts/${p}/`, { signal: AbortSignal.timeout(20000) })));
      return rows;
    } },
  // Gudauri: the operator MTA's portal feed (robots.txt allows all; site in testing mode; terms PDF is about ski-pass sales and was not read
  // in full), 21 lifts and 41 trails on 09/12/2026. Once a day after 10:15 Tbilisi (lifts open 10:00) until the owner decides otherwise.
  gudauri: { every: 'daily', after: '10:15', tz: 'Asia/Tbilisi', tries: 2, retryMin: 60,
    ok: rows => rows.filter(x => x.kind === 'lifts').length >= 15 && rows.filter(x => x.kind === 'slopes').length >= 30,
    read: async () => LiveParsers.mta(await getText('https://mta.ski/api/operations-inventory?slug=gudauri-kobi&locale=en', { signal: AbortSignal.timeout(20000), headers: { Accept: 'application/json' } }), 'Asia/Tbilisi') },
  // Bansko: banskoski.com lifts and slopes block (robots.txt allows all; terms silent on reuse), once a day after 09:15 Sofia (lifts open 08:30-08:45),
  // owner's choice 09/12/2026. 14 lifts and 17 runs on the page.
  bansko: { every: 'daily', after: '09:15', tz: 'Europe/Sofia', tries: 2, retryMin: 60,
    ok: rows => rows.filter(x => x.kind === 'lifts').length >= 10 && rows.filter(x => x.kind === 'slopes').length >= 12,
    read: async () => LiveParsers.bansko(await getText('https://www.banskoski.com/en/page/lifts-and-ski-slopes', { signal: AbortSignal.timeout(20000), headers: { 'Accept-Language': 'en' } })) },
  'zermatt-cervinia': { minItems: 40, read: async () => {
    const it = LiveParsers.cervinoImpianti(await getText('https://www.cervinia.it/en/impianti', { signal: AbortSignal.timeout(20000) }));
    let z = [];
    try { z = (await liveDaily('zermatt-cervinia-zbag', LIVE_SOURCES['zermatt-cervinia-zbag'])).items || []; } catch (e) { z = []; }
    return [...it, ...z];
  } },
  // ---- Ten-more-areas joint Check (9 Dec 2026). Code only: the trip API redeploy waits for the owner's go-live answers
  // (Austria-Italy A1-A3, A11; West Q2). An area the owner does not allow is taken out of this map before the deploy.
  // area: obertauern. Tourismusverband Obertauern lift table (no reuse clause), every 10 minutes; lifts only.
  obertauern: { minItems: 20, read: async () => LiveParsers.obertauern(await getText('https://www.obertauern.com/en/winter/lift-systems.html', { signal: AbortSignal.timeout(20000) })) },
  // area: kitzbuehel. KitzSki's own lift feed (the JSON its lift-status page calls, no key, no terms on automated use), every 10 minutes; lifts only.
  kitzbuehel: { minItems: 40, read: async () => LiveParsers.kitzbuehel(await getText('https://www.kitzski.at/webapi/micadoweb?api=SkigebieteManager/Micado.SkigebieteManager.Plugin.FacilityApi/ListFacilities.api&client=https://sgm.kitzski.at&lang=en&region=kitzski&season=winter&type=lift', { signal: AbortSignal.timeout(20000) })) },
  // area: soelden. soelden.com status page (no clause against it; it updates daily from 08:00), every 10 minutes.
  soelden: { minItems: 25, read: async () => LiveParsers.soelden(await getText('https://www.soelden.com/en/live-information/status', { signal: AbortSignal.timeout(20000) })) },
  // area: cortina-dampezzo. Open Data Hub import of Dolomiti Superski data (CC0), region 1 only, minus the Misurina / San Vito / Auronzo
  // sides and the ski-bus record (same lists as region.json live). Two GETs; the importer runs every few hours, so 'open' = open today.
  'cortina-dampezzo': { minItems: 20, read: async () => {
    const cfg = { regionIds: ['1'], skipPids: ['101', '56', '57'], skipIds: ['1_219'] };
    const url = tag => 'https://tourism.api.opendatahub.com/v1/ODHActivityPoi?source=dss&odhtagfilter=' + tag + '&pagesize=' + (tag === 'pisten' ? 1000 : 500)
      + '&rawfilter=' + encodeURIComponent('in(Mapping.dss.regionId,' + cfg.regionIds.map(r => '"' + r + '"').join(',') + ')')
      + '&fields=' + encodeURIComponent('Id,Number,IsOpen,LastChange,Mapping.dss,Detail.it.Title');
    const [l, s] = await Promise.all(['aufstiegsanlagen', 'pisten'].map(t => getText(url(t), { headers: { Accept: '*/*' }, signal: AbortSignal.timeout(20000) })));
    return [...LiveParsers.odhdss(l, cfg), ...LiveParsers.odhdss(s, cfg)];
  } },
  // area: sella-ronda. Same Open Data Hub import (CC0), Dolomiti Superski regions 3-6 (Val Gardena/Alpe di Siusi, Alta Badia,
  // Val di Fassa/Carezza, Arabba/Marmolada); rows for lifts outside the map are ignored by the app's id match.
  'sella-ronda': { minItems: 100, read: async () => {
    const cfg = { regionIds: ['3', '4', '5', '6'] };
    const url = tag => 'https://tourism.api.opendatahub.com/v1/ODHActivityPoi?source=dss&odhtagfilter=' + tag + '&pagesize=' + (tag === 'pisten' ? 1000 : 500)
      + '&rawfilter=' + encodeURIComponent('in(Mapping.dss.regionId,' + cfg.regionIds.map(r => '"' + r + '"').join(',') + ')')
      + '&fields=' + encodeURIComponent('Id,Number,IsOpen,LastChange,Mapping.dss,Detail.it.Title');
    const [l, s] = await Promise.all(['aufstiegsanlagen', 'pisten'].map(t => getText(url(t), { headers: { Accept: '*/*' }, signal: AbortSignal.timeout(20000) })));
    return [...LiveParsers.odhdss(l, cfg), ...LiveParsers.odhdss(s, cfg)];
  } },
  // area: verbier-4-vallees. Téléverbier SA live page (reuse allowed with the credit), every 10 minutes; NV Remontées lifts are not on it.
  'verbier-4-vallees': { minItems: 60, read: async () => LiveParsers.v4v(await getText('https://verbier4vallees.ch/en/useful-information/live-information-winter', { headers: { 'Accept-Language': 'en' }, signal: AbortSignal.timeout(20000) })) },
};
// ---- wxpoint.js (copy of source/app/wxpoint.js + region.json weather: edit those, then run `node db/sync_wx.mjs`) ----
// ---------- weather at your point: the area's weather profile (pure functions, no DOM) ----------
// Inlined into the page by pipeline/assemble.py (with wx.js, inside ui.js), copied into the trip API by db/sync_wx.mjs, and
// loaded by node for tests/weather and the backtest (source/pipeline/wx_backtest.py). Plan §5.1.
//
// The trip API asks Open-Meteo once per area for all of the area's sample points (region.json weather.points: valleys,
// villages, mid stations and tops on every side), each with its own `elevation` and the default cell selection, so points
// on different grid cells carry the model's real vertical structure, inversions included. (Inside one grid cell Open-Meteo
// only shifts temperature by a fixed ~6.5 °C/km, so a top is never derived from a valley point.) `build` turns that reply
// into a compact profile; the phone fetches the profile for the whole area and works out its own point with `at`, so its
// location never leaves the phone.
//
// Temperature at (lat, lon, altitude, time):
//  1. vertical profile for the hour: sample points sorted by altitude, points within `band` metres of each other merged into
//     one node (mean altitude, mean value), straight lines between nodes (no fixed lapse rate); above the top or below the
//     bottom node the nearest segment's slope continues, capped at 10 °C/km;
//  2. horizontal correction: each point's residual from that profile, spread by inverse-distance weighting (1/d²) over the
//     nearest 3 points, d counting `vz` metres of horizontal distance per metre of height difference;
//  3. between hours: linear; within the 15-minute window, 15-minute temperatures (same method), and the hourly feels-like
//     shifted by the same amount;
//  4. feels-like: Open-Meteo's apparent temperature through the same profile; on a lift, also wind chill with the wind at
//     the lift's top station (the most exposed part of the ride).
const WxPoint=(()=>{
 const VARS={t:'temperature_2m',f:'apparent_temperature',w:'wind_speed_10m',g:'wind_gusts_10m',d:'wind_direction_10m',c:'weather_code',cc:'cloud_cover',s:'snowfall',z:'freezing_level_height',v:'visibility'};
 const ROUND={t:10,f:10,w:10,g:10,d:1,c:1,cc:1,s:100,z:1,v:1};
 const H=3600e3,Q=900e3,CAP=0.010,BAND=150,VZ=10,PAST_H=6,AHEAD_H=48;
 const CREDIT='Weather data by Open-Meteo.com';
 // Models asked for in one request, best first: a model's empty hours or fields (ICON-CH1 stops after ~33 h; most
 // high-resolution models have no freezing level, snowfall or visibility) are filled from the next one.
 const CHAIN={meteoswiss_icon_ch1:['meteoswiss_icon_ch1','meteoswiss_icon_ch2','best_match'],meteoswiss_icon_ch2:['meteoswiss_icon_ch2','best_match'],
  italia_meteo_arpae_icon_2i:['italia_meteo_arpae_icon_2i','best_match'],icon_d2:['icon_d2','best_match'],
  meteofrance_arome_france_hd:['meteofrance_arome_france_hd','meteofrance_arome_france','best_match'],best_match:['best_match']};
 const chain=m=>CHAIN[m]||(m?[m,'best_match']:['best_match']);
 const num=x=>typeof x==='number'&&isFinite(x);

 // ---- the request (trip API) ----
 // area: {points:[{lat, lon, elev}], model}. Default cell selection (never `nearest`).
 function url(area,o={}){const p=area.points,m=chain(area.model),q=new URLSearchParams({
   latitude:p.map(x=>x.lat).join(','),longitude:p.map(x=>x.lon).join(','),elevation:p.map(x=>x.elev).join(','),
   hourly:Object.values(VARS).join(','),minutely_15:'temperature_2m',timeformat:'unixtime',
   past_hours:String(o.pastHours??PAST_H),forecast_hours:String(o.hours??AHEAD_H),past_minutely_15:'8',forecast_minutely_15:'24'});
  if(m.length>1||m[0]!=='best_match')q.set('models',m.join(','));
  return(o.base||'https://api.open-meteo.com/v1/forecast')+'?'+q.toString().replace(/%2C/g,',')}

 // ---- Open-Meteo reply -> compact profile ----
 // Times may be unix seconds (timeformat=unixtime) or local ISO text (the saved fixtures): both become ms since 1970.
 const tms=(x,off)=>typeof x==='number'?x*1000:Date.parse(x+'Z')-(off||0)*1000;
 const pick=(sec,v,models)=>{const keys=[...models.map(m=>v+'_'+m),v];const arrs=keys.map(k=>sec[k]).filter(Array.isArray);
  if(!arrs.length)return null;const n=sec.time.length,out=new Array(n);
  for(let i=0;i<n;i++){let x=null;for(const a of arrs)if(num(a[i])){x=a[i];break}out[i]=x}return out};
 const rnd=(a,r)=>a&&a.map(x=>x==null?null:Math.round(x*r)/r);
 // a single-hour jump of more than 6 °C that the hours either side don't share (seen in archived model output, e.g.
 // Pinzolo 24 Feb 2026 10:00: 3.2, -6.2, -0.9) is replaced by the mean of its neighbours
 const despike=a=>a&&a.map((x,i)=>{const p=a[i-1],n=a[i+1];return num(x)&&num(p)&&num(n)&&Math.abs(p-n)<5&&Math.abs(x-(p+n)/2)>6?(p+n)/2:x});
 function build(raw,area,o={}){const arr=Array.isArray(raw)?raw:[raw],pts=area.points||[];
  if(arr.length!==pts.length)throw new Error(`weather reply has ${arr.length} points, expected ${pts.length}`);
  const models=chain(area.model),off=arr[0].utc_offset_seconds||0,hs=arr[0].hourly,ms=arr[0].minutely_15;
  if(!hs||!Array.isArray(hs.time)||!hs.time.length)throw new Error('weather reply has no hourly data');
  const P={v:1,region:area.slug||null,model:models[0],models,at:o.now||Date.now(),src:CREDIT,opt:{band:area.band??BAND,vz:area.vz??VZ},
   pts:pts.map((p,i)=>({n:p.name||'',r:p.role||'',lat:p.lat,lon:p.lon,e:p.elev,cl:[arr[i].latitude,arr[i].longitude]})),
   h:{t0:tms(hs.time[0],off),n:hs.time.length}};
  for(const [k,v] of Object.entries(VARS))P.h[k]=arr.map(o2=>rnd((k==='t'||k==='f'?despike:x=>x)(pick(o2.hourly,v,models)),ROUND[k]));
  if(ms&&Array.isArray(ms.time)&&ms.time.length){P.m={t0:tms(ms.time[0],off),n:ms.time.length,t:arr.map(o2=>rnd(pick(o2.minutely_15,'temperature_2m',models),10))};
   if(P.m.t.every(a=>!a||a.every(x=>x==null)))delete P.m}
  if(P.h.t.every(a=>!a||a.every(x=>x==null)))throw new Error('weather reply has no temperatures');
  return P}

 // ---- geometry ----
 const dist=(a,b)=>{const kx=111320*Math.cos((a.lat+b.lat)/2*Math.PI/180);return Math.hypot((a.lon-b.lon)*kx,(a.lat-b.lat)*111190)};

 // Vertical profile from (elevation, value) pairs: nodes (points within `band` m merged), straight lines between them,
 // the end segments' slopes beyond the ends (capped at `cap` per metre; cap 0 = flat).
 function nodes(es,vs,band){const ps=[];for(let i=0;i<es.length;i++)if(num(vs[i])&&num(es[i]))ps.push([es[i],vs[i]]);ps.sort((a,b)=>a[0]-b[0]);
  const out=[];let g=null;for(const [e,v] of ps){if(g&&e-g.e0<=band){g.se+=e;g.sv+=v;g.k++}else{g={e0:e,se:e,sv:v,k:1};out.push(g)}}
  return out.map(g=>({e:g.se/g.k,v:g.sv/g.k}))}
 // fewer than two nodes: no profile (never one point plus a lapse rate)
 function profileFn(N,cap){
  if(N.length<2)return null;
  const cl=s=>cap==null?s:Math.max(-cap,Math.min(cap,s));
  return e=>{if(e<=N[0].e){const s=cl((N[1].v-N[0].v)/(N[1].e-N[0].e));return N[0].v+s*(e-N[0].e)}
   const L=N.length-1;if(e>=N[L].e){const s=cl((N[L].v-N[L-1].v)/(N[L].e-N[L-1].e));return N[L].v+s*(e-N[L].e)}
   let i=0;while(N[i+1].e<e)i++;const f=(e-N[i].e)/(N[i+1].e-N[i].e);return N[i].v+(N[i+1].v-N[i].v)*f}}
 // value at q from per-point values vs: profile + IDW of the residuals over the nearest 3 points
 function field(pts,vs,q,o){const band=o.band??BAND,vz=o.vz??VZ,es=pts.map(p=>p.e),N=nodes(es,vs,band),prof=profileFn(N,o.cap);if(!prof)return null;
  const ok=[];for(let i=0;i<pts.length;i++)if(num(vs[i]))ok.push({i,d:Math.hypot(dist(pts[i],q),vz*(es[i]-q.alt)),r:vs[i]-prof(es[i])});
  ok.sort((a,b)=>a.d-b.d);let sw=0,sr=0;
  for(const x of ok.slice(0,3)){if(x.d<1)return prof(q.alt)+x.r;const w=1/(x.d*x.d);sw+=w;sr+=w*x.r}
  return prof(q.alt)+(sw?sr/sw:0)}
 const nearest=(pts,q,vz)=>{let b=-1,bd=1e18;pts.forEach((p,i)=>{const d=Math.hypot(dist(p,q),vz*(p.e-q.alt));if(d<bd){bd=d;b=i}});return b};
 const col=(A,k)=>A?A.map(a=>a?a[k]:null):[];
 const TOPT={cap:CAP};   // temperature: extrapolation capped at 10 °C/km

 // hour position of t in the hourly block: {k0, f} (clamped)
 const hpos=(P,t)=>{const x=Math.max(0,Math.min(P.h.n-1,(t-P.h.t0)/H)),k0=Math.min(P.h.n-2,Math.floor(x));return k0<0?{k0:0,f:0}:{k0,f:x-k0}};
 const lerp=(a,b,f)=>a==null?b:b==null?a:a+(b-a)*f;
 const fAt=(P,key,q,t,o)=>{const {k0,f}=hpos(P,t);const a=field(P.pts,col(P.h[key],k0),q,o);if(P.h.n<2)return a;return lerp(a,field(P.pts,col(P.h[key],k0+1),q,o),f)};

 const windChill=(T,V)=>T>10||V<4.8?T:13.12+0.6215*T-11.37*Math.pow(V,0.16)+0.3965*T*Math.pow(V,0.16);

 // Weather at a point. q: {lat, lon, alt (m), t (ms; default now), lift?: {lat, lon, alt} (the lift's top station)}.
 // Returns {t, f, w, g, d, c, cc, s, z, v, alt, at, m15} (°C, km/h, °, WMO code, %, cm, m, m) or null without data.
 function at(P,q){if(!P||!P.h)return null;const t=q.t??Date.now(),o=Object.assign({},P.opt||{}),to=Object.assign({},o,TOPT);
  let T=fAt(P,'t',q,t,to),F=fAt(P,'f',q,t,to);if(T==null)return null;let m15=false;
  if(P.m&&P.m.n>1&&t>=P.m.t0&&t<=P.m.t0+(P.m.n-1)*Q){const x=(t-P.m.t0)/Q,k0=Math.min(P.m.n-2,Math.floor(x)),f=x-k0;
   const a=field(P.pts,col(P.m.t,k0),q,to),b=field(P.pts,col(P.m.t,k0+1),q,to),tm=lerp(a,b,f);
   if(tm!=null){if(F!=null)F+=tm-T;T=tm;m15=true}}
  const flat=Object.assign({},o,{cap:0});
  const W=Math.max(0,fAt(P,'w',q,t,flat)??0),Gs=Math.max(W,fAt(P,'g',q,t,flat)??W);
  const k=Math.round(Math.max(0,Math.min(P.h.n-1,(t-P.h.t0)/H))),ni=nearest(P.pts,q,o.vz??VZ),hv=key=>P.h[key]&&P.h[key][ni]?P.h[key][ni][k]:null;
  const zs=col(P.h.z,k).filter(num).sort((a,b)=>a-b),Z=zs.length?zs[zs.length>>1]:null;
  if(F==null)F=T;
  if(q.lift){const wt=Math.max(0,fAt(P,'w',q.lift,t,flat)??0);F=Math.min(F,windChill(T,Math.max(W,wt)))}
  return{t:T,f:F,w:W,g:Gs,d:hv('d'),c:hv('c'),cc:hv('cc'),s:hv('s'),v:hv('v'),z:Z,alt:q.alt,at:t,m15}}

 // Is it warmer higher up? Nodes of the hour's temperature profile: the biggest rise between a lower and a higher node at
 // least `minDz` m apart. Returns {lo, hi, tLo, tHi, dT} when the rise is at least `minDT` °C, else null.
 function inversion(P,t,o={}){if(!P||!P.h)return null;const k=Math.round(Math.max(0,Math.min(P.h.n-1,((t??Date.now())-P.h.t0)/H)));
  const N=nodes(P.pts.map(p=>p.e),col(P.h.t,k),(P.opt&&P.opt.band)??BAND);let best=null;
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const d=N[j].v-N[i].v;if(N[j].e-N[i].e>=(o.minDz??200)&&(!best||d>best.dT))best={lo:N[i].e,hi:N[j].e,tLo:N[i].v,tHi:N[j].v,dT:d}}
  return best&&best.dT>=(o.minDT??1)?best:null}

 // Does the profile get warmer going up anywhere between heights lo and hi (by at least minDT, 1 °C as for inversion()) at time t? For the
 // "warmer up high" notes: a lift or run gets it only when its own height range is inverted, the chip only when it is
 // warmer somewhere above you within the area's heights.
 function warmerUp(P,t,lo,hi,minDT=1){if(!P||!P.h||!(hi>lo))return false;const as=[];for(let a=lo;a<hi;a+=25)as.push(a);as.push(hi);
  const c=column(P,t??Date.now(),as);let mn=Infinity;for(const v of c){if(v==null)continue;if(v-mn>=minDT)return true;mn=Math.min(mn,v)}return false}
 // The vertical profile alone (no horizontal correction) at time t, for altitudes alts: the dev view's chart.
 function column(P,t,alts){const {k0,f}=hpos(P,t),es=P.pts.map(p=>p.e),band=(P.opt&&P.opt.band)??BAND;
  const p0=profileFn(nodes(es,col(P.h.t,k0),band),CAP),p1=P.h.n>1?profileFn(nodes(es,col(P.h.t,k0+1),band),CAP):p0;
  return alts.map(a=>p0&&p1?lerp(p0(a),p1(a),f):null)}
 // each sample point's own temperature at time t (hourly, interpolated)
 const pointTemps=(P,t)=>{const {k0,f}=hpos(P,t);return P.pts.map((p,i)=>{const a=P.h.t[i];return a?lerp(a[k0],a[Math.min(P.h.n-1,k0+1)],f):null})};

 // how far the profile reaches: true while t is inside its hourly data
 const covers=(P,t)=>!!(P&&P.h&&t>=P.h.t0-H&&t<=P.h.t0+(P.h.n-1)*H);
 const age=(P,now)=>P&&P.at?Math.max(0,(now??Date.now())-P.at):Infinity;
 // Offline: which profile to use, the one just fetched or the one kept on the phone (the newer one that still covers now),
 // and how old it is in words once it is over an hour old ('' when fresh).
 const choose=(a,b,now)=>[a,b].filter(P=>covers(P,now)).sort((x,y)=>y.at-x.at)[0]||null;
 function ageText(P,now){const a=age(P,now);if(a<H)return'';if(a<48*H)return`${Math.round(a/H)} h old`;return`${Math.floor(a/(24*H))} days old`}

 return{VARS,CHAIN,CREDIT,url,build,at,field,nodes,profileFn,inversion,warmerUp,column,pointTemps,covers,age,choose,ageText,windChill,dist,chain}})();
// weather sample points per area (region.json weather.points)
const WX_AREAS = {"alpe-dhuez":{"slug":"alpe-dhuez","model":"best_match","points":[{"name":"Vaujany (Vaujany-Alpette base)","role":"valley, Vaujany (north, lowest village base)","lat":45.15738,"lon":6.07904,"elev":1231},{"name":"Oz-en-Oisans (Eau d'Olle Express top)","role":"valley, Oz (north-west)","lat":45.12731,"lon":6.07237,"elev":1375},{"name":"Huez (Huez Express base)","role":"valley, Huez village (south-west, lowest resort point)","lat":45.08263,"lon":6.05628,"elev":1468},{"name":"Villard-Reculas (Le Villarais base)","role":"mid, Villard-Reculas (west)","lat":45.09718,"lon":6.0361,"elev":1555},{"name":"Auris-en-Oisans (Auris Express base)","role":"mid, Auris (south)","lat":45.05679,"lon":6.07663,"elev":1601},{"name":"Alpe d'Huez (Alpe Express base)","role":"village, Alpe d'Huez resort centre","lat":45.08956,"lon":6.06625,"elev":1779},{"name":"Chalvet Express (top)","role":"mid-high, Sarenne side (south-east)","lat":45.09384,"lon":6.10296,"elev":2217},{"name":"Pic Blanc (cable car top)","role":"top, Pic Blanc, highest lift","lat":45.12524,"lon":6.12793,"elev":3307},{"name":"Pic Blanc 2 (top station)","role":"mid-high, Pic Blanc 2 top","lat":45.11791,"lon":6.10341,"elev":2609},{"name":"Poutran 2 (top)","role":"high, Poutran / Oz 3300 side","lat":45.10602,"lon":6.08447,"elev":2098}]},"bansko":{"slug":"bansko","model":"best_match","points":[{"name":"Bansko (gondola base)","role":"valley, Bansko town, the gondola station","lat":41.82702,"lon":23.47727,"elev":994},{"name":"Chalin Valog (gondola mid-station)","role":"mid, Chalin Valog, 1,467 m","lat":41.79861,"lon":23.46587,"elev":1467},{"name":"Banderishka Poliana (gondola top)","role":"mid, Banderishka Poliana, the hub of the ski area","lat":41.78128,"lon":23.43949,"elev":1594},{"name":"Shiligarnika (chair bottom)","role":"mid, Shiligarnika, junction of several runs","lat":41.77962,"lon":23.44875,"elev":1721},{"name":"Kolarski (chair top)","role":"mid, Kolarski","lat":41.77426,"lon":23.4413,"elev":1914},{"name":"Plato (chair top)","role":"top, Plato plateau","lat":41.75786,"lon":23.43576,"elev":2518},{"name":"Mosta (chair top)","role":"top, east side, Mosta","lat":41.76004,"lon":23.44948,"elev":2207},{"name":"Banderitsa 1 (chair top)","role":"top, Banderitsa","lat":41.76568,"lon":23.43911,"elev":2230},{"name":"Banderitsa 2 (chair top)","role":"top, highest chair in the area","lat":41.75796,"lon":23.43485,"elev":2529},{"name":"Todorka (chair top)","role":"top, Todorka","lat":41.76126,"lon":23.43697,"elev":2428}]},"campiglio-dolomiti":{"slug":"campiglio-dolomiti","model":"meteoswiss_icon_ch1","points":[{"name":"Pinzolo (Pinzolo–Prà Rodont base)","role":"valley, south (Val Rendena)","lat":46.16352,"lon":10.7657,"elev":787},{"name":"Doss del Sabion (Prà Rodont–Doss del Sabion top)","role":"top, Pinzolo side","lat":46.16736,"lon":10.8063,"elev":2100},{"name":"Madonna di Campiglio (Spinale Express base)","role":"village base, centre","lat":46.22841,"lon":10.82942,"elev":1510},{"name":"Spinale top (Spinale Express top)","role":"top, east of Campiglio","lat":46.22324,"lon":10.84778,"elev":2098},{"name":"Passo Grostè (Grostè 2 express top)","role":"highest top, Brenta side (east)","lat":46.21511,"lon":10.90089,"elev":2444},{"name":"Pradalago top (Pradalago gondola top)","role":"top, west/north of Campiglio","lat":46.24724,"lon":10.81298,"elev":2110},{"name":"Monte Vigo (Vigo chair top)","role":"top, Folgarida–Marilleva ridge","lat":46.27554,"lon":10.82774,"elev":2167},{"name":"Folgarida (Folgarida gondola base)","role":"village base, Val di Sole side (north-east)","lat":46.30331,"lon":10.8589,"elev":1302},{"name":"Marilleva 1400 (Panciana gondola base)","role":"village base, Val di Sole side (north-west)","lat":46.30195,"lon":10.8121,"elev":1445},{"name":"Daolasa (Daolasa 1 gondola base)","role":"valley floor, Val di Sole","lat":46.31918,"lon":10.8362,"elev":814}]},"chamonix":{"slug":"chamonix","model":"best_match","points":[{"name":"Chamonix (Planpraz gondola base)","role":"valley, Chamonix town centre","lat":45.92403,"lon":6.86319,"elev":1095},{"name":"Les Houches (Prarion gondola base)","role":"valley, Les Houches (west end)","lat":45.8946,"lon":6.78164,"elev":1016},{"name":"Argentière (Plan Joran gondola base)","role":"valley, Argentière","lat":45.97901,"lon":6.92822,"elev":1244},{"name":"Le Tour (Charamillon gondola base)","role":"valley, Le Tour (Balme side, north end)","lat":46.00412,"lon":6.94738,"elev":1491},{"name":"Brévent (cable car top)","role":"top, Le Brévent","lat":45.93334,"lon":6.83791,"elev":2408},{"name":"Flégère (gondola top)","role":"mid, La Flégère","lat":45.96033,"lon":6.88705,"elev":1884},{"name":"Lognan (Bochard gondola base)","role":"mid, Grands Montets, Lognan plateau","lat":45.96791,"lon":6.94295,"elev":1964},{"name":"Balme (Tête de Balme chair top)","role":"top, Balme / Col de Balme side","lat":46.03075,"lon":6.96251,"elev":2249},{"name":"Aiguille du Midi (top station)","role":"top, Aiguille du Midi, highest lift","lat":45.87929,"lon":6.88699,"elev":3842},{"name":"Prarion (gondola top)","role":"mid, Les Houches, Prarion","lat":45.88623,"lon":6.75311,"elev":1900}]},"cortina-dampezzo":{"slug":"cortina-dampezzo","model":"best_match","points":[{"name":"Cortina town (Faloria cable car valley station)","role":"valley","lat":46.538,"lon":12.14068,"elev":1226},{"name":"Socrepes (Lacedel – Socrepes gondola valley station)","role":"valley","lat":46.53519,"lon":12.12096,"elev":1334},{"name":"Rio Gere (Rio Gere – Son Forca chair valley station)","role":"mid","lat":46.55178,"lon":12.18938,"elev":1691},{"name":"Col Drusciè (Freccia nel Cielo, middle station)","role":"mid","lat":46.54357,"lon":12.10398,"elev":1769},{"name":"Faloria (cable car top station)","role":"mid","lat":46.53262,"lon":12.17267,"elev":2120},{"name":"Passo Falzarego (Lagazuoi cable car valley station)","role":"mid","lat":46.51911,"lon":12.00844,"elev":2105},{"name":"Cima Tofana (Freccia nel Cielo top station)","role":"top","lat":46.55175,"lon":12.06764,"elev":3192},{"name":"Vitelli (chair top station, Faloria)","role":"top","lat":46.5277,"lon":12.18364,"elev":2359},{"name":"Lagazuoi (cable car top station)","role":"top","lat":46.5275,"lon":12.00893,"elev":2740},{"name":"Averau / Nuvolau (Averau chair top station)","role":"top","lat":46.50012,"lon":12.04045,"elev":2424}]},"grandvalira":{"slug":"grandvalira","model":"best_match","points":[{"name":"Encamp (Funicamp base)","role":"valley","lat":42.53545,"lon":1.58759,"elev":1330},{"name":"Canillo (gondola base)","role":"valley","lat":42.56582,"lon":1.60145,"elev":1548},{"name":"El Tarter (gondola base)","role":"mid","lat":42.57851,"lon":1.64609,"elev":1675},{"name":"Soldeu (gondola base)","role":"mid","lat":42.57611,"lon":1.66837,"elev":1818},{"name":"Peretol (Bordes chair base)","role":"mid","lat":42.55724,"lon":1.68441,"elev":1950},{"name":"Grau Roig (Cubil chair base)","role":"mid","lat":42.53043,"lon":1.69673,"elev":2108},{"name":"Pas de la Casa (Els Pioners base)","role":"mid","lat":42.54061,"lon":1.73339,"elev":2114},{"name":"Pic Blanc (top)","role":"top","lat":42.52549,"lon":1.7238,"elev":2623},{"name":"Llac del Cubil (chair top)","role":"top","lat":42.53429,"lon":1.68244,"elev":2464},{"name":"Costa Rodona (chair top)","role":"top","lat":42.53097,"lon":1.71959,"elev":2530}]},"gudauri":{"slug":"gudauri","model":"best_match","points":[{"name":"Pirveli base (lowest station, Gudauri)","role":"valley","lat":42.46213,"lon":44.48514,"elev":1989},{"name":"Goodaura gondola base (New Gudauri)","role":"valley","lat":42.47115,"lon":44.49219,"elev":2157},{"name":"Truso gondola valley station (Kobi, Kazbegi side)","role":"valley","lat":42.55672,"lon":44.49752,"elev":2000},{"name":"Soliko top station","role":"mid","lat":42.48971,"lon":44.49897,"elev":2689},{"name":"Shino / Goodaura top station","role":"mid","lat":42.49278,"lon":44.49411,"elev":2724},{"name":"Kobi middle station (Truso top, Kobi base)","role":"mid","lat":42.53174,"lon":44.49322,"elev":2519},{"name":"Kikilo top station","role":"mid","lat":42.49236,"lon":44.50342,"elev":2750},{"name":"Snow Park top station","role":"top","lat":42.49707,"lon":44.50197,"elev":2850},{"name":"Firni top station (Kobi Pass)","role":"top","lat":42.51116,"lon":44.4927,"elev":2963},{"name":"Kudebi top station","role":"top","lat":42.49704,"lon":44.50748,"elev":2993}]},"ischgl-samnaun":{"slug":"ischgl-samnaun","model":"best_match","points":[{"name":"Ischgl valley (Silvrettabahn base)","role":"valley","lat":47.01014,"lon":10.28801,"elev":1360},{"name":"Fimbabahn valley station (Ischgl)","role":"valley","lat":47.01156,"lon":10.29373,"elev":1380},{"name":"Silvrettabahn mid station","role":"mid","lat":46.99612,"lon":10.30221,"elev":1690},{"name":"Pardoramabahn valley station","role":"mid","lat":46.99949,"lon":10.30907,"elev":1890},{"name":"Idalp (Idjochbahn valley station)","role":"mid","lat":46.98117,"lon":10.31639,"elev":2305},{"name":"Pardatschgrat (Pardatschgratbahn top)","role":"top","lat":46.99155,"lon":10.32412,"elev":2637},{"name":"Palinkopf (Palinkopfbahn top)","role":"top","lat":46.9507,"lon":10.30942,"elev":2867},{"name":"Greitspitz (Greitspitzbahn top)","role":"top","lat":46.97014,"lon":10.33422,"elev":2878},{"name":"Alp Trider Sattel (Alp Trida, Swiss side)","role":"mid","lat":46.96996,"lon":10.3663,"elev":2511},{"name":"Samnaun-Ravaisch (Bergbahn) valley station","role":"valley","lat":46.95121,"lon":10.37524,"elev":1778}]},"kitzbuehel":{"slug":"kitzbuehel","model":"best_match","points":[{"name":"Hahnenkammbahn valley station (Kitzbühel)","role":"valley","lat":47.443231,"lon":12.389363,"elev":782},{"name":"Fleckalmbahn valley station (Kirchberg)","role":"valley","lat":47.450375,"lon":12.335082,"elev":814},{"name":"Wagstättbahn valley station (Jochberg)","role":"valley","lat":47.377607,"lon":12.418182,"elev":933},{"name":"Hornbahn I valley station (Kitzbühel)","role":"valley","lat":47.45018,"lon":12.394847,"elev":770},{"name":"Hahnenkammbahn top station","role":"mid","lat":47.42681,"lon":12.37252,"elev":1660},{"name":"Hornbahn I top / Hornbahn II valley station","role":"mid","lat":47.463595,"lon":12.407765,"elev":1276},{"name":"Resterhöhe chair valley station (Pass Thurn side)","role":"mid","lat":47.310946,"lon":12.405144,"elev":1270},{"name":"Zweitausender top station","role":"top","lat":47.32086,"lon":12.348494,"elev":1999},{"name":"Horngipfelbahn top station","role":"top","lat":47.475155,"lon":12.429248,"elev":1966},{"name":"Panoramabahn II top station","role":"top","lat":47.306924,"lon":12.382755,"elev":1896}]},"les-3-vallees":{"slug":"les-3-vallees","model":"best_match","points":[{"name":"Le Praz (Praz gondola base)","role":"low village, Courchevel valley","lat":45.43164,"lon":6.61924,"elev":1261},{"name":"Courchevel 1850 (Verdons base)","role":"village, Courchevel 1850","lat":45.41479,"lon":6.63308,"elev":1784},{"name":"La Saulire (Saulire gondola top, Courchevel)","role":"top, ridge Courchevel/Méribel","lat":45.38343,"lon":6.6105,"elev":2698},{"name":"Méribel centre (Saulire 1 base)","role":"village, Méribel valley","lat":45.39142,"lon":6.56711,"elev":1445},{"name":"Méribel-Mottaret (Pas du Lac 1 base)","role":"village, upper Méribel valley","lat":45.37213,"lon":6.58009,"elev":1689},{"name":"Saint-Martin-de-Belleville (Saint-Martin 1 base)","role":"village, Belleville valley (west)","lat":45.3767,"lon":6.50456,"elev":1427},{"name":"Les Menuires (Croisette base)","role":"village, Belleville valley","lat":45.31938,"lon":6.5349,"elev":1710},{"name":"Val Thorens (Péclet base)","role":"high village, Belleville valley head","lat":45.29546,"lon":6.57589,"elev":2241},{"name":"Cime Caron (Cime Caron top)","role":"highest top, Val Thorens","lat":45.26387,"lon":6.56029,"elev":3186},{"name":"Brides-les-Bains (Olympe 1 base)","role":"lowest village, mouth of the Méribel valley (Tarentaise side)","lat":45.45049,"lon":6.56572,"elev":612}]},"livigno":{"slug":"livigno","model":"best_match","points":[{"name":"Livigno centre (Livigno Centro–Tagliede base)","role":"valley floor, town centre","lat":46.54343,"lon":10.1366,"elev":1817},{"name":"San Rocco (Carosello 3000 I base)","role":"valley floor, south end of town","lat":46.5207,"lon":10.12246,"elev":1880},{"name":"Carosello mid (Carosello 3000 I top)","role":"mid station, Carosello (west) side","lat":46.51946,"lon":10.11009,"elev":2234},{"name":"Carosello 3000 (Carosello 3000 II top)","role":"top, Carosello side","lat":46.51691,"lon":10.08796,"elev":2750},{"name":"Federia (Federia chair base)","role":"back valley (Val Federia), west","lat":46.51203,"lon":10.07281,"elev":2461},{"name":"Tagliede–Costaccia top","role":"mid, Sitas side (north-west)","lat":46.54305,"lon":10.11756,"elev":2358},{"name":"Fontane Vetta top","role":"top, Sitas side","lat":46.52985,"lon":10.09398,"elev":2699},{"name":"Mottolino top (Mottolino gondola top)","role":"top, Mottolino (east) side","lat":46.52807,"lon":10.16272,"elev":2402},{"name":"Monte della Neve (Valfin chair top)","role":"highest top, Mottolino side","lat":46.51035,"lon":10.15182,"elev":2708},{"name":"Trepalle (Trepalle chair base)","role":"east valley (Trepalle)","lat":46.52883,"lon":10.17316,"elev":2123}]},"mayrhofen":{"slug":"mayrhofen","model":"best_match","points":[{"name":"Penkenbahn valley station (Mayrhofen)","role":"valley","lat":47.16342,"lon":11.86064,"elev":645},{"name":"Finkenberger Almbahn I valley station (Finkenberg)","role":"valley","lat":47.1525,"lon":11.82217,"elev":878},{"name":"Horbergbahn valley station (Schwendau)","role":"valley","lat":47.19056,"lon":11.85778,"elev":625},{"name":"Rastkogelbahn valley station (Vorderlanersbach)","role":"mid","lat":47.16367,"lon":11.74311,"elev":1286},{"name":"Möslbahn valley station (Hochschwendberg, Hippach)","role":"mid","lat":47.20592,"lon":11.8189,"elev":1394},{"name":"Horbergbahn top station","role":"mid","lat":47.18263,"lon":11.81048,"elev":1625},{"name":"Finkenberger Almbahn I top station","role":"mid","lat":47.16215,"lon":11.80757,"elev":1767},{"name":"Kombibahn Penken top station (Penken)","role":"top","lat":47.17596,"lon":11.81604,"elev":1993},{"name":"Rastkogelbahn top station","role":"top","lat":47.18301,"lon":11.74555,"elev":2115},{"name":"Ahornbahn top station (Filzenboden)","role":"top","lat":47.13656,"lon":11.8705,"elev":1968}]},"obertauern":{"slug":"obertauern","model":"best_match","points":[{"name":"Zehnerkarbahn valley station (Obertauern village)","role":"valley","lat":47.2508753,"lon":13.5455146,"elev":1670},{"name":"Schaidbergbahn valley station","role":"valley","lat":47.2409598,"lon":13.5721693,"elev":1631},{"name":"Achenrainbahn valley station","role":"valley","lat":47.2416731,"lon":13.5708459,"elev":1638},{"name":"Angerbahn valley station","role":"mid","lat":47.2585245,"lon":13.5649739,"elev":1789},{"name":"Seekarspitzbahn valley station","role":"mid","lat":47.2646138,"lon":13.5636126,"elev":1807},{"name":"Hochalmbahn valley station","role":"mid","lat":47.2616242,"lon":13.545304,"elev":1944},{"name":"Gamsleitenbahn 2 top station","role":"top","lat":47.2392748,"lon":13.5480593,"elev":2313},{"name":"Panoramabahn top station","role":"top","lat":47.2705601,"lon":13.546757,"elev":2208},{"name":"Seekarspitzbahn top station","role":"top","lat":47.2709451,"lon":13.5470638,"elev":2203},{"name":"Zehnerkar top station (end of gondola, OSM final station)","role":"top","lat":47.2403606,"lon":13.5335425,"elev":2192}]},"paradiski":{"slug":"paradiski","model":"best_match","points":[{"name":"Villaroger (Villaroger gondola base)","role":"valley, Villaroger (east, lowest Les Arcs point)","lat":45.59468,"lon":6.86445,"elev":1200},{"name":"Champagny-en-Vanoise (Champagny gondola base)","role":"valley, Champagny (south)","lat":45.45622,"lon":6.69313,"elev":1244},{"name":"Montchavin (Montchavin chair base)","role":"valley, Montchavin-Les Coches (west)","lat":45.55933,"lon":6.73759,"elev":1250},{"name":"Peisey (Peisey chair base)","role":"valley, Peisey-Nancroix (Les Arcs)","lat":45.55072,"lon":6.7635,"elev":1610},{"name":"Arc 1800 (Villards gondola base)","role":"village, Arc 1800 (Les Arcs, mid)","lat":45.57198,"lon":6.77903,"elev":1707},{"name":"Arc 2000 (Varet gondola base)","role":"village, Arc 2000 (Les Arcs, high)","lat":45.56947,"lon":6.82809,"elev":2120},{"name":"Aiguille Rouge (cable car top)","role":"top, highest Les Arcs lift","lat":45.55166,"lon":6.84748,"elev":3210},{"name":"Plagne Centre (Funiplagne base)","role":"village, Plagne Centre (La Plagne)","lat":45.50529,"lon":6.6772,"elev":1990},{"name":"Belle Plagne (Col de Forcle base)","role":"village, Belle Plagne area (La Plagne, east): nearest drawn lift station to the village","lat":45.50661,"lon":6.70288,"elev":2060},{"name":"Roche de Mio (Roche de Mio 2 top)","role":"top, La Plagne","lat":45.49402,"lon":6.73419,"elev":2719}]},"portes-du-soleil":{"slug":"portes-du-soleil","model":"best_match","points":[{"name":"Morzine (Super-Morzine base)","role":"valley, Morzine (west)","lat":46.18355,"lon":6.70353,"elev":966},{"name":"Les Gets (Chavannes Express base)","role":"village base, Les Gets (south-west)","lat":46.15678,"lon":6.66828,"elev":1168},{"name":"Pointe de Nyon (chair top)","role":"top, Morzine side (south)","lat":46.14768,"lon":6.72254,"elev":1944},{"name":"Avoriaz (Tour chair top)","role":"resort, Avoriaz","lat":46.19424,"lon":6.77661,"elev":1903},{"name":"Les Mossettes (chair top)","role":"highest top, French–Swiss border","lat":46.1916,"lon":6.81515,"elev":2245},{"name":"Les Lindarets (Ardent gondola base)","role":"valley base, Lindarets / Montriond","lat":46.21378,"lon":6.76098,"elev":1213},{"name":"Châtel (Super-Châtel gondola base)","role":"village base, Châtel (north)","lat":46.26669,"lon":6.8424,"elev":1209},{"name":"Morgins (gondola base)","role":"village base, Morgins (Swiss, north-east)","lat":46.23669,"lon":6.85812,"elev":1315},{"name":"Champéry (Croix de Culet base)","role":"valley, Champéry (Swiss, east)","lat":46.17498,"lon":6.87121,"elev":1034},{"name":"Pointe de l'Au (chair top)","role":"top, Champoussin (Swiss side)","lat":46.19932,"lon":6.84102,"elev":2134}]},"sella-ronda":{"slug":"sella-ronda","model":"best_match","points":[{"name":"Ortisei (Ortisei–Furnes base)","role":"valley floor, Val Gardena (west)","lat":46.57642,"lon":11.67508,"elev":1261},{"name":"Seceda (Fermeda top)","role":"top, Val Gardena north side","lat":46.60054,"lon":11.72723,"elev":2519},{"name":"Ciampinoi (Sochers–Ciampinoi top)","role":"top, Selva / Santa Cristina","lat":46.53874,"lon":11.75243,"elev":2259},{"name":"Corvara (Boè gondola base)","role":"village base, Alta Badia","lat":46.54874,"lon":11.87151,"elev":1541},{"name":"Piz La Ila (gondola top)","role":"top, Alta Badia (east)","lat":46.56549,"lon":11.90607,"elev":2084},{"name":"Arabba (Porta Vescovo base)","role":"village base, Arabba (south-east)","lat":46.49542,"lon":11.87444,"elev":1616},{"name":"Porta Vescovo (cable car top)","role":"top, Arabba side","lat":46.47312,"lon":11.8671,"elev":2478},{"name":"Canazei (Canazei–Pecol base)","role":"village base, Val di Fassa (south-west)","lat":46.47437,"lon":11.77479,"elev":1446},{"name":"Sass Pordoi (cable car top)","role":"high top, Sella massif","lat":46.50029,"lon":11.80775,"elev":2950},{"name":"Punta Rocca (Marmolada top)","role":"highest top, Marmolada (south)","lat":46.43365,"lon":11.86238,"elev":3265}]},"ski-arlberg":{"slug":"ski-arlberg","model":"best_match","points":[{"name":"St. Anton (Galzigbahn base)","role":"valley, St. Anton (east)","lat":47.12814,"lon":10.26298,"elev":1320},{"name":"Galzig top","role":"mid/top, St. Anton","lat":47.13083,"lon":10.23075,"elev":2086},{"name":"Valluga (Vallugabahn II top)","role":"highest top","lat":47.15757,"lon":10.21301,"elev":2811},{"name":"Rendl (Rendlbahn top)","role":"top, Rendl (south side of St. Anton)","lat":47.10501,"lon":10.26775,"elev":2031},{"name":"Stuben (Albonabahn I base)","role":"valley, Stuben (west)","lat":47.13774,"lon":10.15998,"elev":1405},{"name":"Zürs (Trittkopfbahn I base)","role":"village, Zürs (Flexen pass)","lat":47.1681,"lon":10.16456,"elev":1724},{"name":"Trittkopf (Trittkopfbahn II top)","role":"top, Zürs","lat":47.16178,"lon":10.18494,"elev":2420},{"name":"Lech (Rüfikopfbahn I base)","role":"valley, Lech (north)","lat":47.20798,"lon":10.14243,"elev":1460},{"name":"Rüfikopf top (Rüfikopfbahn I top)","role":"top, Lech","lat":47.20237,"lon":10.16633,"elev":2350},{"name":"Warth (Steffisalp-Express base)","role":"village, Warth (far north)","lat":47.26002,"lon":10.1757,"elev":1518}]},"skicircus-saalbach":{"slug":"skicircus-saalbach","model":"best_match","points":[{"name":"Leogang (Steinbergbahn I base)","role":"valley, Leogang (east)","lat":47.43954,"lon":12.7331,"elev":822},{"name":"Asitzkogel (chair top)","role":"top, Leogang side","lat":47.40208,"lon":12.70254,"elev":1911},{"name":"Fieberbrunn (Streuböden I base)","role":"valley, Fieberbrunn (north-west)","lat":47.46724,"lon":12.55113,"elev":839},{"name":"Hochhörndl (chair top)","role":"top, Fieberbrunn side","lat":47.42746,"lon":12.54448,"elev":2020},{"name":"Saalbach (Schattberg X-press base)","role":"village base, Saalbach centre","lat":47.3903,"lon":12.63528,"elev":997},{"name":"Schattberg (Schattberg Sprinter top)","role":"highest top, south side","lat":47.36455,"lon":12.62328,"elev":2096},{"name":"Kohlmaiskopf (gondola top)","role":"top, north side of Saalbach","lat":47.40996,"lon":12.65341,"elev":1794},{"name":"Hinterglemm (Zwölferkogel base)","role":"village base, Hinterglemm","lat":47.37544,"lon":12.58927,"elev":1060},{"name":"Zwölferkogel (gondola top)","role":"top, Hinterglemm south side","lat":47.36012,"lon":12.56946,"elev":1984},{"name":"Hochalm (chair top)","role":"top, head of the valley (west)","lat":47.39705,"lon":12.55045,"elev":1920}]},"skiwelt":{"slug":"skiwelt","model":"best_match","points":[{"name":"Hopfgarten (Salvenbahn I base)","role":"valley floor, Hopfgarten (west)","lat":47.44688,"lon":12.16252,"elev":631},{"name":"Hohe Salve (gondola top)","role":"top, centre","lat":47.46532,"lon":12.20409,"elev":1818},{"name":"Söll (Knolln base)","role":"valley, Söll (north-west)","lat":47.4991,"lon":12.19523,"elev":708},{"name":"Scheffau (Brandstadl base)","role":"valley, Scheffau (north)","lat":47.51965,"lon":12.24689,"elev":682},{"name":"Ellmau (Maxilift base)","role":"valley, Ellmau (north-east)","lat":47.51292,"lon":12.32318,"elev":790},{"name":"Tanzboden (chair top)","role":"top, Ellmau / Going side","lat":47.48529,"lon":12.25616,"elev":1583},{"name":"Brixen im Thale (Sonnenlift base)","role":"valley, Brixental (south-east)","lat":47.4485,"lon":12.24711,"elev":787},{"name":"Hochbrixen ridge (SkiWeltbahn top)","role":"top, Brixen side","lat":47.41987,"lon":12.24444,"elev":1795},{"name":"Westendorf (Schneeberg base)","role":"valley, Westendorf (south)","lat":47.43164,"lon":12.21673,"elev":789},{"name":"Fleiding (chair top)","role":"highest top, Westendorf side","lat":47.40282,"lon":12.24987,"elev":1865}]},"soelden":{"slug":"soelden","model":"best_match","points":[{"name":"Giggijochbahn valley station (Sölden)","role":"valley","lat":46.9725038,"lon":11.0086824,"elev":1362},{"name":"Gaislachkoglbahn I valley station (Sölden)","role":"valley","lat":46.9599985,"lon":11.0094183,"elev":1363},{"name":"Innerwald I valley station","role":"valley","lat":46.9635625,"lon":11.0039828,"elev":1470},{"name":"Rotkoglbahn valley station (Hochsölden)","role":"mid","lat":46.9749724,"lon":10.9897889,"elev":1938},{"name":"Giggijochbahn top station","role":"mid","lat":46.9752626,"lon":10.9759819,"elev":2283},{"name":"Gaislachkoglbahn I top / II valley station","role":"mid","lat":46.9509576,"lon":10.9879864,"elev":2175},{"name":"Gletscherexpress valley station (Rettenbach)","role":"mid","lat":46.9552247,"lon":10.9403944,"elev":2672},{"name":"Gaislachkoglbahn II top station","role":"top","lat":46.9424686,"lon":10.9671931,"elev":3040},{"name":"Schwarze Schneid Bahn II top station","role":"top","lat":46.9258642,"lon":10.9295067,"elev":3250},{"name":"Tiefenbachbahn top station","role":"top","lat":46.9205866,"lon":10.9185388,"elev":3249}]},"tignes-val-disere":{"slug":"tignes-val-disere","model":"best_match","points":[{"name":"Les Brévières (Brévières gondola base)","role":"lowest village, Tignes (north)","lat":45.50624,"lon":6.92115,"elev":1560},{"name":"Tignes Le Lac (Tovière base)","role":"village, Tignes Le Lac","lat":45.46823,"lon":6.90723,"elev":2088},{"name":"Val Claret (Funiculaire Perce-Neige base)","role":"village, Val Claret","lat":45.45196,"lon":6.8989,"elev":2111},{"name":"Grande Motte (Funiculaire Perce-Neige top)","role":"glacier top, Tignes (south-west)","lat":45.4239,"lon":6.89186,"elev":3032},{"name":"Aiguille Percée (chair top)","role":"top, Tignes north-west side","lat":45.48451,"lon":6.88872,"elev":2728},{"name":"Val d'Isère centre (L'Olympique base)","role":"village, Val d'Isère","lat":45.44672,"lon":6.97622,"elev":1835},{"name":"Bellevarde (L'Olympique top)","role":"top, between the two resorts","lat":45.44298,"lon":6.95149,"elev":2689},{"name":"Solaise (Solaise gondola top)","role":"top, Val d'Isère south-east","lat":45.43214,"lon":6.99383,"elev":2551},{"name":"Le Fornet (Le Fornet cable car base)","role":"hamlet, upper Isère valley (east)","lat":45.45036,"lon":7.01157,"elev":1944},{"name":"Pissaillas (Cascade chair top)","role":"highest top, Pissaillas glacier (far east)","lat":45.42204,"lon":7.06031,"elev":3121}]},"verbier-4-vallees":{"slug":"verbier-4-vallees","model":"meteoswiss_icon_ch1","points":[{"name":"Le Châble (Châble-Verbier gondola base)","role":"valley, Le Châble (train station, lowest point)","lat":46.07868,"lon":7.21471,"elev":824},{"name":"Verbier (Médran 4 base)","role":"village, Verbier centre","lat":46.09348,"lon":7.23379,"elev":1531},{"name":"Les Ruinettes (Médran 4 top)","role":"mid, Les Ruinettes (south-east of Verbier)","lat":46.0911,"lon":7.25266,"elev":2190},{"name":"Mont-Fort (cable car top)","role":"top, Mont-Fort, highest lift","lat":46.08006,"lon":7.31835,"elev":3290},{"name":"Savoleyres (gondola top)","role":"mid-high, Savoleyres (north of Verbier)","lat":46.12278,"lon":7.21989,"elev":2334},{"name":"La Tzoumaz (Savoleyres gondola base)","role":"village, La Tzoumaz (north, in the Rhône valley side)","lat":46.14481,"lon":7.23312,"elev":1528},{"name":"Mayens de Bruson (Châble-Bruson gondola top)","role":"mid, Bruson side (south-west)","lat":46.06039,"lon":7.19639,"elev":1648},{"name":"Haute-Nendaz (Tracouet gondola base)","role":"village, Haute-Nendaz (north-east)","lat":46.17982,"lon":7.29117,"elev":1391},{"name":"Siviez (Siviez-Plan du Fou gondola base)","role":"mid, Siviez and Tortin (centre, link to Verbier)","lat":46.13531,"lon":7.31576,"elev":1735},{"name":"Thyon 2000 (Veysonnaz gondola top)","role":"mid-high, Thyon 2000 (east, link to Veysonnaz)","lat":46.18032,"lon":7.36607,"elev":2115}]},"zell-am-see-kaprun":{"slug":"zell-am-see-kaprun","model":"best_match","points":[{"name":"areitXpress valley station (Schüttdorf, Zell am See)","role":"valley","lat":47.3,"lon":12.7884,"elev":766},{"name":"MK Maiskogelbahn valley station (Kaprun)","role":"valley","lat":47.27374,"lon":12.75667,"elev":768},{"name":"Gletscherjet 1 valley station (Kitzsteinhorn)","role":"valley","lat":47.22898,"lon":12.72597,"elev":911},{"name":"Maiskogel (MK Maiskogelbahn top station)","role":"mid","lat":47.25792,"lon":12.71518,"elev":1570},{"name":"trassXpress top station (Schmittenhöhe)","role":"mid","lat":47.32423,"lon":12.73688,"elev":1901},{"name":"Langwied (Langwiedbahn base, Gletscherjet 1 top)","role":"mid","lat":47.21986,"lon":12.69876,"elev":1976},{"name":"Alpincenter (Gletscherjet 2 top station)","role":"mid","lat":47.20917,"lon":12.68959,"elev":2453},{"name":"Schmittenhöhe (Schmittenhöhebahn top station)","role":"top","lat":47.32884,"lon":12.73845,"elev":1955},{"name":"Kristallbahn top station (Kitzsteinhorn)","role":"top","lat":47.20355,"lon":12.67722,"elev":2678},{"name":"Kitzsteinhorn summit (Gipfelbahn top station)","role":"top","lat":47.18924,"lon":12.68517,"elev":3029}]},"zermatt-cervinia":{"slug":"zermatt-cervinia","model":"best_match","points":[{"name":"Zermatt (Matterhorn Express valley station)","role":"valley","lat":46.0146,"lon":7.7427,"elev":1620},{"name":"Sunnegga (funicular top, Blauherd gondola base)","role":"mid","lat":46.0174,"lon":7.7699,"elev":2283},{"name":"Rothorn (Rothorn Paradise)","role":"top","lat":46.0215,"lon":7.7971,"elev":3103},{"name":"Gornergrat (railway terminus)","role":"top","lat":45.98332,"lon":7.7822,"elev":3089},{"name":"Furi (Matterhorn Express)","role":"mid","lat":46.0015,"lon":7.7321,"elev":1864},{"name":"Schwarzsee paradise","role":"mid","lat":45.9923,"lon":7.7092,"elev":2583},{"name":"Trockener Steg","role":"top","lat":45.9716,"lon":7.7215,"elev":2939},{"name":"Plateau Rosa / Testa Grigia","role":"top","lat":45.9344,"lon":7.7075,"elev":3480},{"name":"Breuil-Cervinia (Plan Maison cable car base)","role":"valley","lat":45.9341,"lon":7.6336,"elev":2050},{"name":"Valtournenche (Salette gondola base)","role":"valley","lat":45.8882,"lon":7.624,"elev":1559}]}};
// ---- end wxpoint.js ----
// Weather profile per area: one Open-Meteo request for all of the area's sample points (no key: free, non-commercial,
// CC BY 4.0, "Weather data by Open-Meteo.com"), kept 15 minutes per area. Only the area's fixed points are sent; the phone
// never sends its position (it works out its own point from the profile). A failed read is retried after a minute; until
// then, and while it fails, the last profile is served for up to 3 hours.
const WX_EVERY = 15 * 60e3, WX_RETRY = 60e3, WX_STALE = 3 * 3600e3, wxCache = new Map();
async function wxProfile(region) {
  const A = Object.hasOwn(WX_AREAS, region) ? WX_AREAS[region] : wxFromDb(region, await dbArea(region));
  if (!A) throw new Bad('No weather for this area', 404);
  const c = wxCache.get(region) || { at: 0, body: null, tried: 0, p: null };
  wxCache.set(region, c);
  if (c.body && Date.now() - c.at < WX_EVERY) return c;
  if (!c.p && Date.now() - c.tried > WX_RETRY) {
    c.tried = Date.now();
    c.p = (async () => {
      const r = await fetch(WxPoint.url(A), { headers: { 'User-Agent': 'SkiTrip (weather)' }, ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(10000) } : {}) });
      if (!r.ok) throw new Error('open-meteo ' + r.status);
      return WxPoint.build(await r.json(), A, { now: Date.now() });
    })().then(P => { c.body = P; c.at = P.at; }, e => console.error('weather', region, e.message)).finally(() => { c.p = null; });
  }
  if (c.p) await c.p;
  if (c.body && Date.now() - c.at < WX_STALE) return c;
  throw new Bad('Weather is unavailable right now', 503);
}
// browsers may keep a profile until the server's copy is due for a refresh
const wxCacheHeader = c => ({ 'Cache-Control': `public, max-age=${Math.max(30, Math.round((WX_EVERY - (Date.now() - c.at)) / 1000))}` });
// ---- conditions (copy of source/app/snowrules.js + avalanche.js + region.json avalanche: edit those, then run `node db/sync_conditions.mjs`) ----
// ---------- snow rules: how the snow will likely feel to ski, by slope direction, height and time (pure, no DOM) ----------
// Plan §5.4. The rule table is docs/next-update/B/snow-rules.md (W3), rules R01–R29, in code below with each rule's sources.
// Loaded in the page (inlined by pipeline/assemble.py with avalanche.js and cond.js; the Day Planner, Session 4, reuses it),
// by node for tests/snowrules and tests/conditions, and copied into the trip API by `node db/sync_conditions.mjs`.
//
// What this is NOT: an avalanche assessment. The labels describe how the snow is likely to feel; they never say a slope is
// safe. The bulletin is the only source of danger information (plan §7). The flags `wet-snow` / `drift-deposits` only let the
// brief point at the bulletin's own matching avalanche problem when the bulletin lists one.
//
// evaluate(inputs, {context:'piste'|'offpiste'}) -> {label, confidence, reason, ruleId, key, flags}
//   labels: powder / packed / soft / heavy / crust / icy / wind-affected; confidence: high / med / low.
// Inputs (snow-rules.md §2): aspect (deg, 0 = N, facing downhill), z (m), hour (local, decimal), date ('YYYY-MM-DD'), T (°C at
//   z), FL (freezing level, m), hs24/hs48/hs72 (new snow cm), W/G (wind, gusts km/h at z), Wdir (deg, wind comes FROM), C
//   (cloud %), sunH (geometric sun hours today), effSunH (sun hours weighted by cloud), inSun, hShade, and the derived history
//   values Tmin_n, Cn, FLmin_n, Tmax_y, meltY, Tmax48, Wmax24, Wmax72, rain3h, rain72, invNight; plus warmH3 (hours of the
//   last 3 at or above T_WARM), warmRun (hours in a row at or above T_WARM), TdayMax, Cday, wasWet (soft/heavy earlier today),
//   snowing, precipRate (mm/h), aheadH (hours ahead of the forecast run), treeline (m).
// A missing input never makes a rule match: conditions that need it are false. A rule that matches while one of the inputs
// it names in `needs` is missing has its confidence lowered one step (snow-rules.md §5.2).
//
// table(H, o): the brief's snow-quality-by-aspect-and-time table (snow-rules.md §5.4): 8 aspect sectors x the area's altitude
// bands, 08:00–17:00 every 30 min, collapsed into phrases like "Crust early, softens 10:30, best before 12:00, then heavy".
// H is the weather history built by wxBuild from one Open-Meteo request (the area's weather sample points and model, as the
// weather chip uses, with ~4 days of past hours for new snow, night minimum, yesterday's maximum, wind and rain).
const SnowRules=(()=>{
 // ---- tunable constants (snow-rules.md §4; published figures say so) ----
 const K={
  LEE_DEG:60,POWDER_24:10,POWDER_KEEP_72:15,T_POWDER:-3,T_KEEP:-4,
  W_LOOSE:15,W_DENSE:36,W_MOD:20,W_STRONG:40,W_VSTRONG:60,   // EAWS glossary: transported snow, wind-speed classes (published)
  G_VSTRONG:80,RAIN_MM:0.5,RAIN72_MM:2,SNOWLINE_OFFSET:300,SNOWLINE_OFFSET_HEAVY:600,   // snowfall level: EAWS glossary (published)
  SOFT_H:{EARLY:2.5,MID:2.5,LATE:1.5,SPRING:1.0},T_SOFT:{EARLY:0,MID:0,LATE:-2,SPRING:-4},CORN_H:{EARLY:1.5,MID:1.5,LATE:1.5,SPRING:2.0},
  STRONG_FREEZE_DELAY:0.5,T_WARM:3,T_HOT:6,REFREEZE_LAG_H:1.0,HIGH_DRY_Z:2800,MARGIN:200,
  SLOPE:30,HORIZON:8};   // sun geometry for the table: a 30° slope, sun counted once it is 8° above the horizon (mountain horizon)
 // tree line per area (SLF interpretation guide: ~2200 m inner-alpine (Engadine borders Livigno), ~2000 m elsewhere). Confirm on the map.
 const TREELINE={'campiglio-dolomiti':2000,'ski-arlberg':2000,'livigno':2200,'les-3-vallees':2000,'tignes-val-disere':2000};
 const SECTORS=[['N',0],['NE',45],['E',90],['SE',135],['S',180],['SW',225],['W',270],['NW',315]];
 const LABEL_WORD={powder:'powder',packed:'firm, packed',soft:'soft (corn)',heavy:'heavy, wet',crust:'crust',icy:'icy, hard','wind-affected':'wind-affected'};
 const CAVEAT='Snow feel is estimated from the weather forecast, not observed. It doesn’t know about grooming, snowmaking, skier traffic or local wind, and it is not an avalanche assessment.';
 const num=x=>typeof x==='number'&&isFinite(x);
 const angDiff=(a,b)=>{const d=Math.abs(((a-b)%360+360)%360);return d>180?360-d:d};
 const inArc=(a,lo,hi)=>{a=((a%360)+360)%360;return lo<=hi?a>=lo&&a<=hi:a>=lo||a<=hi};
 const shaded=a=>inArc(a,292.5,67.5),eastish=a=>inArc(a,45,135),sunny=a=>inArc(a,112.5,247.5),westish=a=>inArc(a,225,315);
 // season by date (snow-rules.md §2.3; tunable). June–October count as SPRING (glaciers).
 function season(date){const m=+String(date).slice(5,7),d=+String(date).slice(8,10);
  if(m===11)return'EARLY';if(m===12||m===1||(m===2&&d<=10))return'MID';if((m===2)||(m===3&&d<=10))return'LATE';return'SPRING'}
 // refreeze quality from the night's minimum and cloud (snow-rules.md §2.3)
 function refreeze(Tn,Cn){if(!num(Tn)||!num(Cn))return null;
  if((Tn<=-3&&Cn<=50)||(Tn<=-1&&Cn<=20))return'strong';if(Tn<=0||(Tn<=2&&Cn<=30))return'weak';return'failed'}
 const lower=c=>c==='high'?'med':'low';
 const fmt=v=>Math.round(v);

 // ---- the rules, in priority order (first match wins); R26 is checked just before R14 when invNight is set ----
 // c: the context built in evaluate(): {s (season), lee, windward, aboveTL, rf (refreeze), soft/corn window numbers, piste}
 const RULES=[
  {id:'R01',key:'rain-on-snow',src:'AR-DP dp.3; EAWS-P; SLF-WET; EAWS-G #snowfall-level',needs:['rain3h'],snowLine:true,
   when:(x,c)=>num(x.rain3h)&&x.rain3h>=K.RAIN_MM,
   out:()=>({label:'heavy',conf:'high',flags:['wet-snow'],reason:'Raining at this height: wet, heavy snow.'})},
  {id:'R02',key:'rain-crust',src:'EAWS-G #melt-freeze-metamorphism, #crust; AR-DP dp.3',needs:['rain72','Tmin_n'],
   when:(x,c)=>num(x.rain72)&&x.rain72>=K.RAIN72_MM&&num(x.T)&&x.T<=-1&&(x.hs24??0)<K.POWDER_24,
   out:x=>num(x.Tmin_n)&&x.Tmin_n<=-3?{label:'icy',conf:'high',reason:'Rain then frost: hard, glazed crust.'}:{label:'crust',conf:'med',reason:'Rain-wetted snow has frozen into a crust.'}},
  {id:'R03',key:'storm-wind',src:'EAWS-G #transported-snow, #wind-speed, #lee-slope; SLF-WIND; AR-DP dp.6; MF',needs:[],
   when:(x,c)=>((x.hs24??0)>=5||x.snowing)&&num(x.W)&&x.W>=K.W_STRONG&&c.aboveTL,
   out:(x,c)=>c.lee?{label:'wind-affected',conf:'high',flags:['drift-deposits'],reason:'Strong wind is piling new snow here: deep, dense drifts.'}
    :{label:'wind-affected',conf:'high',reason:'Strong wind is stripping the new snow: scoured and uneven.'}},
  {id:'R04',key:'warm-new-snow',src:'EAWS-G #snowfall-level; MF (dry vs wet snow density)',needs:[],snowLine:true,
   when:x=>(x.hs24??0)>=K.POWDER_24&&((num(x.T)&&x.T>=-1)||(num(x.FL)&&x.z<x.FL+300)),
   out:x=>({label:'heavy',conf:'med',reason:`${fmt(x.hs24)} cm fell near the snow line: dense, heavy new snow.`})},
  {id:'R05',key:'fresh-cold-powder',src:'EAWS-G #new-fallen-snow, #very-light-new-snow; SLF-TR',needs:['Wmax24'],
   when:x=>(x.hs24??0)>=K.POWDER_24&&num(x.T)&&x.T<=K.T_POWDER&&num(x.Wmax24)&&x.Wmax24<K.W_MOD,
   out:x=>({label:'powder',conf:x.hs24<20?'med':'high',reason:`${fmt(x.hs24)} cm of cold new snow, little wind: powder.`})},
  {id:'R06',key:'fresh-snow-moderate-wind',src:'EAWS-G #transported-snow, #wind-speed; SLF-WIND; SLF-IG (forest shelters)',needs:['Wmax24'],
   when:x=>(x.hs24??0)>=K.POWDER_24&&num(x.T)&&x.T<=-1&&num(x.Wmax24)&&x.Wmax24>=K.W_MOD&&x.Wmax24<K.W_STRONG,
   out:(x,c)=>c.aboveTL&&c.lee?{label:'wind-affected',conf:'med',flags:['drift-deposits'],reason:'New snow drifted in by wind: deeper but dense and slabby.'}
    :c.aboveTL&&c.windward?{label:'wind-affected',conf:'med',reason:'Wind has thinned and packed the new snow.'}
    :{label:'powder',conf:'med',reason:`${fmt(x.hs24)} cm new; sheltered from the wind: powder.`}},
  {id:'R07',key:'thin-new-snow',src:'EAWS-G #new-fallen-snow (5–10 cm band is judgement)',needs:['Wmax24'],
   when:x=>(x.hs24??0)>=5&&x.hs24<K.POWDER_24&&num(x.T)&&x.T<=K.T_POWDER&&num(x.Wmax24)&&x.Wmax24<K.W_MOD,
   out:x=>({label:'powder',conf:'low',reason:`Only ${fmt(x.hs24)} cm new: light powder over a ${num(x.rain72)&&x.rain72>=K.RAIN72_MM?'hard crust':'firmer base'}.`})},
  {id:'R08',key:'sun-on-new-snow',src:'EAWS-G #incoming-radiation; MF; SLF-IG (sunny slopes settle faster)',needs:['effSunH'],
   when:(x,c)=>(x.hs48??0)>=5&&x.inSun&&num(x.effSunH)&&x.effSunH>=1&&((num(x.T)&&x.T>=-3)||c.s==='LATE'||c.s==='SPRING')
    &&(sunny(x.aspect)||(c.s==='SPRING'&&(eastish(x.aspect)||westish(x.aspect)))),
   out:()=>({label:'heavy',conf:'med',reason:'Sun on recent snow: turning moist and sticky.'})},
  {id:'R09',key:'sun-crust',src:'EAWS-G #breakable-crust, #melt-freeze-crust; AIN',needs:['meltY','Tmin_n','effSunH'],
   when:(x,c)=>(x.hs72??0)>=5&&x.meltY===true&&num(x.Tmin_n)&&x.Tmin_n<=-1&&num(x.effSunH)&&x.effSunH<K.SOFT_H[c.s],
   out:(x,c)=>({label:c.piste?'icy':'crust',conf:'med',reason:'Yesterday’s sun wetted the new snow; it froze overnight into a crust.'})},
  {id:'R10',key:'cold-powder-kept',src:'SLF-IG "Shady and sunny slopes"; EAWS-G #shady-slope, #sintering',needs:['Tmax48','Wmax72'],
   when:(x,c)=>(x.hs72??0)>=K.POWDER_KEEP_72&&(x.hs24??0)<K.POWDER_24&&num(x.T)&&x.T<=K.T_KEEP&&num(x.Tmax48)&&x.Tmax48<=-2&&num(x.Wmax72)&&x.Wmax72<K.W_DENSE
    &&(shaded(x.aspect)||(num(x.effSunH)&&x.effSunH<=0.5&&c.s==='MID')),
   out:x=>({label:'powder',conf:x.hs72>=30&&x.T<=-8?'high':'med',reason:'Shaded and cold since it snowed: powder kept.'})},
  {id:'R11',key:'post-storm-wind',src:'EAWS-G #transported-snow; SLF-WIND; AR-DP dp.5',needs:['Wmax24','Tmax48'],
   when:(x,c)=>(x.hs72??0)>=5&&(x.hs24??0)<5&&num(x.Wmax24)&&num(x.Tmax48)&&c.aboveTL&&(x.Tmax48<=0?x.Wmax24>=K.W_LOOSE:x.Wmax24>=K.W_DENSE),
   out:(x,c)=>c.lee?{label:'wind-affected',conf:'med',flags:['drift-deposits'],reason:'Wind after the snowfall has drifted snow onto this slope.'}
    :{label:'wind-affected',conf:'med',reason:'Wind after the snowfall has scoured this slope.'}},
  {id:'R12',key:'sastrugi-wind-crust',src:'EAWS-G #sastrugi, #wind-crust, #transported-snow; SLF-TR',needs:['Wmax72'],
   when:(x,c)=>(x.hs72??0)<5&&num(x.Wmax72)&&x.Wmax72>=K.W_DENSE&&c.aboveTL,
   out:(x,c)=>c.lee?{label:'wind-affected',conf:'low',reason:'Old wind drifts: firm and uneven.'}:{label:'wind-affected',conf:'med',reason:'Wind-hardened surface with ridges (sastrugi, wind crust).'}},
  {id:'R13',key:'very-strong-wind-now',src:'EAWS-G #wind-speed, #blowing-snow',needs:[],
   when:(x,c)=>((num(x.W)&&x.W>=K.W_VSTRONG)||(num(x.G)&&x.G>=K.G_VSTRONG))&&c.aboveTL,
   out:()=>({label:'wind-affected',conf:'med',reason:'Very strong wind now: blowing snow, wind-packed and scoured surfaces.'})},
  // D. the melt-freeze cycle: only with no deciding new snow (hs72 < 5) or new snow already wetted (meltY); R20 is exempt
  {id:'R26',key:'inversion-night',src:'EAWS-G #outgoing-longwave-radiation; E profile (inversion); confirm: true',needs:['meltY','Tmin_n','Cn'],inv:true,
   when:(x,c)=>c.meltCycle&&x.invNight===true&&c.rf==='failed'&&((num(x.Cn)&&x.Cn>30)||(num(x.Tmin_n)&&x.Tmin_n>2)),
   out:()=>({label:'heavy',conf:'med',flags:['wet-snow'],reason:'Inversion: warmer up high overnight, so these slopes didn’t freeze.'})},
  {id:'R14',key:'failed-refreeze',src:'SLF-WET; AR-AP; AVC-F',needs:['meltY','Tmin_n','Cn'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&c.rf==='failed',
   out:()=>({label:'heavy',conf:'high',flags:['wet-snow'],reason:'No overnight freeze (mild, cloudy night): wet and heavy from the start.'})},
  {id:'R15',key:'above-freezing-all-night',src:'EAWS-G #zero-degree-level; AVC-F; SLF-IG "Marginal areas"',needs:['meltY','FLmin_n','Cn'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&num(x.FLmin_n)&&x.z<x.FLmin_n-K.MARGIN&&num(x.Cn)&&x.Cn>30,
   out:()=>({label:'heavy',conf:'high',flags:['wet-snow'],reason:'The freezing level stayed above this height all night: no refreeze, slushy.'})},
  // R16/R17: "not softened yet" also covers the corn window while the air is still too cold to soften (T < T_SOFT)
  {id:'R16',key:'weak-refreeze',src:'AVC-F; SLF-WET',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&c.rf==='weak'&&num(x.effSunH)&&(x.effSunH<c.softStart||(x.effSunH<c.softEnd&&num(x.T)&&x.T<K.T_SOFT[c.s])),
   out:(x,c)=>c.piste?{label:'icy',conf:'low',reason:'Only a light overnight freeze: thin crust that will soften early.'}:{label:'crust',conf:'med',reason:'Only a light overnight freeze: thin crust that will soften early.'}},
  {id:'R17',key:'refrozen-hard',src:'SLF-WET; AR-AP; EAWS-G #melt-freeze-crust; MF; AVC-S',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&c.rf==='strong'&&num(x.effSunH)&&(x.effSunH<c.softStart||(x.effSunH<c.softEnd&&num(x.T)&&x.T<K.T_SOFT[c.s])),
   out:(x,c)=>({label:c.piste?'icy':'crust',conf:'high',reason:'Frozen hard overnight and not softened yet.'})},
  // R18: also past the window while the air stays below 0 °C (R19 needs T >= 0): still soft rather than nothing
  {id:'R18',key:'corn-window',src:'EAWS-G #corn-snow, #daytime-changes-during-the-course-of-the-day; AR-DP dp.10; AVC-S; SLF-IG "Double map"',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&(c.rf==='strong'||c.rf==='weak')&&num(x.effSunH)&&x.effSunH>=c.softStart&&num(x.T)&&x.T>=K.T_SOFT[c.s]
    &&!(x.effSunH>=c.softEnd&&x.T>=0),
   out:(x,c)=>({label:'soft',conf:c.rf==='strong'?'high':'med',reason:'Frozen overnight, now softened on top: corn snow. Best now.'})},
  {id:'R19',key:'past-corn',src:'SLF-IG "Double map"; SLF-WET; MF; AIN',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&c.rf&&c.rf!=='failed'&&num(x.effSunH)&&x.effSunH>=c.softEnd&&num(x.T)&&x.T>=0,
   out:x=>({label:'heavy',conf:'high',flags:['wet-snow'],reason:`${Math.round(x.effSunH*10)/10} h of sun: crust has broken down, wet and heavy.`})},
  {id:'R20',key:'warm-air-melt',src:'SLF-WET; EAWS-P; EAWS-G #isothermal-snow-cover; MF',needs:[],
   when:x=>num(x.warmH3)&&x.warmH3>=2,
   out:x=>(num(x.T)&&x.T>=K.T_HOT)||(num(x.C)&&x.C>=80&&num(x.warmRun)&&x.warmRun>=4)
    ?{label:'heavy',conf:'med',flags:['wet-snow'],reason:'Air well above freezing at this height: snow soaked and heavy.'}
    :{label:'soft',conf:'med',reason:'Air well above freezing at this height: snow softening even without sun.'}},
  // R21 (confirm: true): needs a melt day before (meltY) like the other refreeze rules; with no melt there is no crust to keep
  {id:'R21',key:'overcast-stays-firm',src:'EAWS-G #incoming-radiation; SLF-WET; confirm: true',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&(c.rf==='strong'||c.rf==='weak')&&num(x.effSunH)&&x.effSunH<0.5&&num(x.sunH)&&x.sunH>=K.SOFT_H[c.s]
    &&num(x.Cday)&&x.Cday>=80&&num(x.T)&&x.T<2,
   out:(x,c)=>({label:c.rf==='strong'?'icy':'crust',conf:'med',reason:'Cloud has kept the sun off: still firm from the night.'})},
  {id:'R22',key:'evening-refreeze',src:'EAWS-G #melt-freeze-crust; AVC-S',needs:[],
   when:(x,c)=>(c.s==='LATE'||c.s==='SPRING')&&x.wasWet===true&&num(x.hShade)&&x.hShade>=K.REFREEZE_LAG_H&&num(x.T)&&x.T<=-1,
   out:(x,c)=>({label:x.T<=-4||c.piste?'icy':'crust',conf:'med',reason:'Sun has left the slope and it’s freezing: re-hardening.'})},
  // E. dry and winter snow by aspect and altitude
  {id:'R23',key:'midwinter-sun-too-cold',src:'EAWS-G #incoming-radiation; SLF-IG',needs:[],
   when:(x,c)=>(c.s==='EARLY'||c.s==='MID')&&sunny(x.aspect)&&(x.hs72??0)<5&&num(x.T)&&x.T<=-5,
   out:()=>({label:'packed',conf:'med',reason:'In the sun but too cold to soften: firm packed snow.'})},
  {id:'R24',key:'midwinter-sun-mild',src:'SLF-IG; EAWS-G #sunny-slope; confirm: true',needs:['effSunH'],
   when:(x,c)=>(c.s==='EARLY'||c.s==='MID')&&sunny(x.aspect)&&x.z<2000&&num(x.T)&&x.T>=K.T_SOFT.MID&&num(x.effSunH)&&x.effSunH>=K.SOFT_H.MID,
   out:()=>({label:'soft',conf:'low',reason:'Low winter sun but mild: south slopes soften a little after midday.'})},
  {id:'R25',key:'high-shaded-dry',src:'SLF-WET; EAWS-P; EAWS-G #altitudes, #shady-slope',needs:['TdayMax'],
   when:(x,c)=>(c.s==='LATE'||c.s==='SPRING')&&shaded(x.aspect)&&(x.z>=K.HIGH_DRY_Z||(num(x.FLdayMax)&&x.z>=x.FLdayMax+800))&&num(x.TdayMax)&&x.TdayMax<=-3,
   out:x=>(x.hs72??0)>=K.POWDER_24?{label:'powder',conf:'med',reason:'High and north-facing: snow stays dry and wintry.'}:{label:'packed',conf:'med',reason:'High and north-facing: snow stays dry and wintry.'}},
  {id:'R27',key:'new-snow-settled-mild',src:'EAWS-G #sintering, #settlement; SLF-IG; SLF-NEW',needs:['Tmax48'],
   when:x=>(x.hs72??0)>=K.POWDER_KEEP_72&&(x.hs24??0)<2&&num(x.Tmax48)&&x.Tmax48>-2&&!shaded(x.aspect),
   out:()=>({label:'packed',conf:'med',reason:'Recent snow has settled fast in mild weather: firm, packed.'})},
  {id:'R28',key:'old-settled-snow',src:'EAWS-G #settlement, #sintering',needs:['meltY'],
   when:x=>(x.hs72??0)<5&&x.meltY!==true&&num(x.T)&&x.T<0,
   out:()=>({label:'packed',conf:'med',reason:'No new snow for 3 days: settled, firm snow.'})},
  {id:'R29',key:'fallback',src:'(default)',needs:[],when:()=>true,
   out:()=>({label:'packed',conf:'low',reason:'No clear signal from the weather: probably firm, packed snow.'})}];
 const ORDER=RULES.filter(r=>!r.inv);   // R26 is placed just before R14 only when invNight is set
 const R26=RULES.find(r=>r.id==='R26');

 function evaluate(x,o={}){
  const s=season(x.date||'2027-01-15'),tl=num(x.treeline)?x.treeline:2000,piste=(o.context||x.context)==='piste';
  const rf=refreeze(x.Tmin_n,x.Cn),weak=rf==='weak',delay=rf==='strong'&&num(x.Tmin_n)&&x.Tmin_n<=-6?K.STRONG_FREEZE_DELAY:0;
  const softStart=weak?0.5*K.SOFT_H[s]:K.SOFT_H[s]+delay,softEnd=softStart+(weak?K.CORN_H[s]-0.5:K.CORN_H[s]);
  const c={s,piste,rf,softStart,softEnd,aboveTL:num(x.z)&&x.z>=tl,meltCycle:(x.hs72??0)<5||x.meltY===true,
   lee:num(x.Wdir)&&angDiff(x.aspect,(x.Wdir+180)%360)<=K.LEE_DEG,windward:num(x.Wdir)&&angDiff(x.aspect,x.Wdir)<=K.LEE_DEG};
  const list=x.invNight===true?ORDER.flatMap(r=>r.id==='R14'?[R26,r]:[r]):ORDER;
  for(const r of list){if(!r.when(x,c))continue;const out=r.out(x,c);let conf=out.conf;
   if(r.needs.some(k=>x[k]==null))conf=lower(conf);                                     // a history input it uses is missing
   const fl=num(x.FL)?(r.snowLine?x.FL-((x.precipRate??0)>=3?K.SNOWLINE_OFFSET_HEAVY:K.SNOWLINE_OFFSET):x.FL):null;
   if(fl!=null&&num(x.z)&&Math.abs(x.z-fl)<=K.MARGIN)conf=lower(conf);                   // altitude limits are bands, not lines
   if(num(x.aheadH)&&x.aheadH>24)conf=lower(conf);                                      // far ahead in the forecast
   let reason=out.reason;if(r.id>'R07'&&(x.hs24??0)>0&&x.hs24<5&&!/new/.test(reason))reason+=' A dusting of new snow on top.';
   return{label:out.label,confidence:conf,reason,ruleId:r.id,key:r.key,flags:out.flags||[]}}}

 // ---------- weather history: one Open-Meteo request at the area's weather sample points ----------
 const HV={t:'temperature_2m',w:'wind_speed_10m',g:'wind_gusts_10m',d:'wind_direction_10m',cc:'cloud_cover',s:'snowfall',p:'precipitation',z:'freezing_level_height',v:'visibility',c:'weather_code'};
 const HR={t:10,w:10,g:10,d:1,cc:1,s:100,p:100,z:1,v:1,c:1};
 const CHAIN={meteoswiss_icon_ch1:['meteoswiss_icon_ch1','meteoswiss_icon_ch2','best_match'],meteoswiss_icon_ch2:['meteoswiss_icon_ch2','best_match'],best_match:['best_match']};
 const chain=m=>CHAIN[m]||(m?[m,'best_match']:['best_match']);
 // area: {points:[{lat,lon,elev}], model}. o.base: other host (the historical-forecast API for fixtures), o.start/o.end: dates.
 function wxUrl(area,o={}){const p=area.points,m=chain(area.model),q=new URLSearchParams({latitude:p.map(x=>x.lat).join(','),longitude:p.map(x=>x.lon).join(','),
   elevation:p.map(x=>x.elev).join(','),hourly:Object.values(HV).join(','),timeformat:'unixtime',timezone:area.tz||'auto'});
  if(o.start){q.set('start_date',o.start);q.set('end_date',o.end||o.start)}else{q.set('past_hours',String(o.pastHours??96));q.set('forecast_hours',String(o.hours??48))}
  if(m.length>1||m[0]!=='best_match')q.set('models',m.join(','));
  return(o.base||'https://api.open-meteo.com/v1/forecast')+'?'+q.toString().replace(/%2C/g,',')}
 const pick=(sec,v,models)=>{const arrs=[...models.map(m=>v+'_'+m),v].map(k=>sec[k]).filter(Array.isArray);if(!arrs.length)return null;
  const n=sec.time.length,out=new Array(n);for(let i=0;i<n;i++){let y=null;for(const a of arrs)if(num(a[i])){y=a[i];break}out[i]=y}return out};
 // Open-Meteo reply (one object per point) -> {v, at, off (s), t0 (ms), n, pts:[{e,lat,lon}], h:{key:[per point [per hour]]}}
 function wxBuild(raw,area,o={}){const arr=Array.isArray(raw)?raw:[raw],pts=area.points||[];
  if(arr.length!==pts.length)throw new Error(`weather reply has ${arr.length} points, expected ${pts.length}`);
  const models=chain(area.model),hs=arr[0].hourly;if(!hs||!Array.isArray(hs.time)||!hs.time.length)throw new Error('weather reply has no hourly data');
  const t0=typeof hs.time[0]==='number'?hs.time[0]*1000:Date.parse(hs.time[0]+'Z')-(arr[0].utc_offset_seconds||0)*1000;
  const H={v:1,at:o.now||Date.now(),off:arr[0].utc_offset_seconds||0,t0,n:hs.time.length,pts:pts.map(p=>({e:p.elev,lat:p.lat,lon:p.lon})),h:{}};
  for(const [k,v] of Object.entries(HV))H.h[k]=arr.map(a=>{const y=pick(a.hourly,v,models);return y&&y.map(q=>q==null?null:Math.round(q*HR[k])/HR[k])});
  if(H.h.t.every(a=>!a||a.every(q=>q==null)))throw new Error('weather reply has no temperatures');
  return H}
 // value at altitude z from per-point values: straight lines between points sorted by altitude (points within 150 m merged),
 // the end segment's slope beyond the ends capped at `cap` per metre (temperature 0.010 = 10 °C/km; others flat). The same
 // vertical profile idea as wxpoint.js (no horizontal correction: the table is for the whole area).
 function vert(es,vs,z,cap){const ps=[];for(let i=0;i<es.length;i++)if(num(vs[i]))ps.push([es[i],vs[i]]);if(!ps.length)return null;ps.sort((a,b)=>a[0]-b[0]);
  const N=[];let g=null;for(const [e,v] of ps){if(g&&e-g.e0<=150){g.se+=e;g.sv+=v;g.k++}else{g={e0:e,se:e,sv:v,k:1};N.push(g)}}
  const M=N.map(q=>({e:q.se/q.k,v:q.sv/q.k}));if(M.length===1)return M[0].v;const cl=s=>Math.max(-cap,Math.min(cap,s)),L=M.length-1;
  if(z<=M[0].e)return M[0].v+cl((M[1].v-M[0].v)/(M[1].e-M[0].e))*(z-M[0].e);if(z>=M[L].e)return M[L].v+cl((M[L].v-M[L-1].v)/(M[L].e-M[L-1].e))*(z-M[L].e);
  let i=0;while(M[i+1].e<z)i++;return M[i].v+(M[i+1].v-M[i].v)*(z-M[i].e)/(M[i+1].e-M[i].e)}
 const col=(A,k)=>A?A.map(a=>a?a[k]:null):[];
 const median=a=>{const b=a.filter(num).sort((p,q)=>p-q);return b.length?b[b.length>>1]:null};
 const mean=a=>{const b=a.filter(num);return b.length?b.reduce((p,q)=>p+q,0)/b.length:null};
 // hourly series at altitude z: T (vertical profile), wind and gusts and snowfall (vertical, flat beyond the ends), direction
 // from the point nearest in height, cloud and precipitation as the area's mean, freezing level as the median.
 function series(H,z){const es=H.pts.map(p=>p.e),n=H.n,S={z,t0:H.t0,n,off:H.off,T:[],W:[],G:[],D:[],C:[],SN:[],P:[],FL:[],V:[],WC:[]};
  let near=0;es.forEach((e,i)=>{if(Math.abs(e-z)<Math.abs(es[near]-z))near=i});
  for(let k=0;k<n;k++){S.T.push(vert(es,col(H.h.t,k),z,0.010));S.W.push(vert(es,col(H.h.w,k),z,0));S.G.push(vert(es,col(H.h.g,k),z,0));
   S.SN.push(vert(es,col(H.h.s,k),z,0));S.D.push(H.h.d&&H.h.d[near]?H.h.d[near][k]:null);S.C.push(mean(col(H.h.cc,k)));S.P.push(mean(col(H.h.p,k)));
   S.FL.push(median(col(H.h.z,k)));S.V.push(H.h.v&&H.h.v[near]?H.h.v[near][k]:null);S.WC.push(H.h.c&&H.h.c[near]?H.h.c[near][k]:null)}
  return S}

 // ---------- sun on a slope (for the table's aspect sectors) ----------
 const RAD=Math.PI/180;
 // sun altitude and azimuth (deg, azimuth from north, clockwise) at time ms (UTC), lat/lon in degrees (low-precision formulae)
 function sunPos(ms,lat,lon){const d=ms/864e5-10957.5,g=(357.529+0.98560028*d)*RAD,q=280.459+0.98564736*d,L=(q+1.915*Math.sin(g)+0.020*Math.sin(2*g))*RAD,e=(23.439-0.00000036*d)*RAD;
  const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L)),gmst=((18.697374558+24.06570982441908*d)%24+24)%24;
  const H=(gmst*15+lon)*RAD-ra,la=lat*RAD,alt=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H));
  const az=(Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(la)-Math.tan(dec)*Math.cos(la))/RAD+180+360)%360;return{alt:alt/RAD,az}}
 // is a slope of `slope` degrees facing `aspect` in direct sun? (terrain shading is not modelled beyond a fixed horizon)
 function slopeSun(aspect,sp,slope=K.SLOPE){if(sp.alt<K.HORIZON)return false;const a=sp.alt*RAD,b=slope*RAD;
  return Math.cos(b)*Math.sin(a)+Math.sin(b)*Math.cos(a)*Math.cos((sp.az-aspect)*RAD)>0.1}

 // ---------- derived inputs and the table ----------
 // local date/hour -> UTC ms with the reply's UTC offset (constant over the few days used)
 const localMs=(S,date,h)=>Date.UTC(+date.slice(0,4),+date.slice(5,7)-1,+date.slice(8,10))+h*3600e3-S.off*1000;
 const addDays=(date,n)=>new Date(Date.UTC(+date.slice(0,4),+date.slice(5,7)-1,+date.slice(8,10))+n*864e5).toISOString().slice(0,10);
 const idx=(S,ms)=>(ms-S.t0)/3600e3;
 const atN=(S,a,ms)=>{const k=Math.round(idx(S,ms));return k<0||k>S.n-1?null:a[k]};   // nearest hour (direction, weather code)
 const at=(S,a,ms)=>{const x=idx(S,ms);if(x<0||x>S.n-1)return null;const k=Math.floor(x),f=x-k,p=a[k],q=a[Math.min(S.n-1,k+1)];return num(p)&&num(q)?p+(q-p)*f:num(p)?p:null};
 // hourly values with times in (t1, t2]; null when the window is not fully inside the data
 function win(S,a,t1,t2){const k1=Math.ceil(idx(S,t1)+1e-9),k2=Math.floor(idx(S,t2)+1e-9);if(k1<0||k2>S.n-1||k2<k1)return null;
  const out=[];for(let k=k1;k<=k2;k++)out.push(a[k]);return out.some(v=>v==null)?null:out}
 const sum=a=>a?a.reduce((p,q)=>p+q,0):null,max=a=>a&&a.length?Math.max(...a):null,min=a=>a&&a.length?Math.min(...a):null,avg=a=>a&&a.length?sum(a)/a.length:null;
 // aspect-independent inputs for band series S at time ms (and the day's night/yesterday values)
 function bandInputs(S,ms,day,base){const H=3600e3,x={z:S.z,T:at(S,S.T,ms),W:at(S,S.W,ms),G:at(S,S.G,ms),Wdir:atN(S,S.D,ms),C:at(S,S.C,ms),FL:at(S,S.FL,ms)};
  // new snow as of the start of the ski day (08:00) plus any falling since: snow that fell yesterday morning doesn't turn old
  // halfway through today's table just because it slipped out of a sliding 24 h window
  const s0=Math.min(ms,day.start??ms);x.hs24=sum(win(S,S.SN,s0-24*H,ms));x.hs48=sum(win(S,S.SN,s0-48*H,ms));x.hs72=sum(win(S,S.SN,s0-72*H,ms));
  x.Wmax24=max(win(S,S.W,ms-24*H,ms));x.Wmax72=max(win(S,S.W,ms-72*H,ms));x.Tmax48=max(win(S,S.T,ms-48*H,ms));
  const liquid=(t1,t2)=>{const k1=Math.ceil(idx(S,t1)+1e-9),k2=Math.floor(idx(S,t2)+1e-9);if(k1<0||k2>S.n-1||k2<k1)return null;let r=0;
   for(let k=k1;k<=k2;k++){const p=S.P[k],T=S.T[k],F=S.FL[k];if(p==null||T==null)return null;if((F!=null&&S.z<F-K.SNOWLINE_OFFSET)||T>=1)r+=p}return r};
  x.rain3h=liquid(ms-3*H,ms);x.rain72=liquid(ms-72*H,ms);
  const pr=win(S,S.P,ms-H,ms);x.precipRate=pr?pr[0]:null;const sn=win(S,S.SN,ms-H,ms);x.snowing=!!(sn&&sn[0]>=0.2);
  const t3=win(S,S.T,ms-3*H,ms);x.warmH3=t3?t3.slice(-3).filter(v=>v>=K.T_WARM).length:null;
  let run=0;for(let k=Math.floor(idx(S,ms));k>=0&&S.T[k]!=null&&S.T[k]>=K.T_WARM;k--)run++;x.warmRun=run;
  for(const k in day)if(k!=='start')x[k]=day[k];return x}
 function dayInputs(S,date,base){const n0=localMs(S,date,0);
  const d={start:n0+8*3600e3,Tmin_n:min(win(S,S.T,n0-6*3600e3-1,n0+8*3600e3)),Cn:avg(win(S,S.C,n0-2*3600e3-1,n0+6*3600e3)),FLmin_n:min(win(S,S.FL,n0-2*3600e3-1,n0+6*3600e3)),
   Tmax_y:max(win(S,S.T,n0-24*3600e3-1,n0)),TdayMax:max(win(S,S.T,n0+8*3600e3-1,n0+17*3600e3)),FLdayMax:max(win(S,S.FL,n0+8*3600e3-1,n0+17*3600e3))};
  // inversion night: warmer at this height than at the area's base for >= 3 hours between 22:00 and 06:00, while the base froze
  if(base&&base!==S){const a=win(S,S.T,n0-2*3600e3-1,n0+6*3600e3),b=win(base,base.T,n0-2*3600e3-1,n0+6*3600e3);
   d.invNight=a&&b?a.filter((v,i)=>v>b[i]).length>=3&&Math.min(...b)<=0:null}else d.invNight=false;
  return d}
 // effective (cloud-weighted) and geometric sun hours on one aspect from 06:00 to hour h of `date`, half-hour steps
 function sunHours(S,date,aspect,h,lat,lon){let eff=0,geo=0,last=null;for(let t=6;t<h-1e-9;t+=0.5){const ms=localMs(S,date,t+0.25),g=slopeSun(aspect,sunPos(ms,lat,lon));
   const C=at(S,S.C,ms);if(g){geo+=0.5;if(C!=null){eff+=0.5*(1-C/100);if(C<60)last=t+0.5}}}
  return{eff,geo,last}}
 // The table. H: wxBuild output. o: {date ('YYYY-MM-DD' local), lat, lon (area centre, for the sun), treeline, bands?, slug,
 //  context ('offpiste'), now (ms: hours ahead of the forecast lower confidence)}
 // -> {date, from:'08:00', to:'17:00', bands:[{lo, hi, z, name, rows:[{aspects, text, confidence, labels, flags, ruleIds}]}], caveat}
 function table(H,o){const tl=o.treeline??TREELINE[o.slug]??2000,es=H.pts.map(p=>p.e),lo=Math.min(...es),hi=Math.max(...es);
  const bands=o.bands||bandsFor(tl,lo,hi),base=series(H,lo),slots=[];for(let h=8;h<=17+1e-9;h+=0.5)slots.push(h);
  const out={date:o.date,from:'08:00',to:'17:00',slots:slots.length,bands:[],caveat:CAVEAT};
  for(const B of bands){const S=series(H,B.z),day=dayInputs(S,o.date,base),yday=addDays(o.date,-1),rows=[];
   for(const [name,asp] of SECTORS){
    // yesterday's sun on this aspect (meltY): Tmax_y >= +3, or >= -2 with yesterday's effective sun >= SOFT_H(season)
    const ys=sunHours(S,yday,asp,18,o.lat,o.lon),sz=season(o.date),meltY=day.Tmax_y==null?null:day.Tmax_y>=3||(day.Tmax_y>=-2&&ys.eff>=K.SOFT_H[sz]);
    const seq=[];let wasWet=false,Cacc=[];
    for(const h of slots){const ms=localMs(S,o.date,h),x=bandInputs(S,ms,day,base),sh=sunHours(S,o.date,asp,h,o.lat,o.lon);
     Cacc.push(x.C);const sp=sunPos(ms,o.lat,o.lon),g=slopeSun(asp,sp);
     Object.assign(x,{aspect:asp,hour:h,date:o.date,treeline:tl,meltY,effSunH:sh.eff,sunH:sh.geo,inSun:g&&x.C!=null&&x.C<60,
      hShade:g&&x.C!=null&&x.C<60?0:sh.last==null?null:h-sh.last,wasWet,Cday:avg(Cacc.filter(num)),aheadH:o.now?(ms-o.now)/3600e3:null});
     const r=evaluate(x,{context:o.context||'offpiste'});seq.push(Object.assign(r,{h}));if(r.label==='soft'||r.label==='heavy')wasWet=true}
    rows.push({sector:name,seq})}
   // collapse: sectors with the same phrase share a row
   const groups=new Map();for(const r of rows){const text=phrase(r.seq),key=text;let g=groups.get(key);
    if(!g)groups.set(key,g={aspects:[],text,confidence:'high',labels:[],flags:[],ruleIds:[]});g.aspects.push(r.sector);
    for(const s of r.seq){if(rank(s.confidence)<rank(g.confidence))g.confidence=s.confidence;if(!g.labels.includes(s.label))g.labels.push(s.label);
     for(const f of s.flags)if(!g.flags.includes(f))g.flags.push(f);if(!g.ruleIds.includes(s.ruleId))g.ruleIds.push(s.ruleId)}}
   out.bands.push({lo:B.lo,hi:B.hi,z:B.z,name:B.name,rows:[...groups.values()]})}
  return out}
 const rank=c=>c==='high'?2:c==='med'?1:0;
 // the area's altitude bands: below the tree line, the tree line to +500 m, and above that when the area reaches 100 m higher
 function bandsFor(tl,lo,hi){const r=v=>Math.round(v/100)*100,B=[];const top=Math.max(hi,tl+300);
  B.push({lo:null,hi:tl,z:Math.max(r(lo)+200,tl-250),name:`Below ${tl.toLocaleString('en-GB')} m`});
  if(top>tl+600){B.push({lo:tl,hi:tl+500,z:tl+250,name:`${tl.toLocaleString('en-GB')}–${(tl+500).toLocaleString('en-GB')} m`});
   B.push({lo:tl+500,hi:null,z:Math.min(r(top),tl+750),name:`Above ${(tl+500).toLocaleString('en-GB')} m`})}
  else B.push({lo:tl,hi:null,z:tl+Math.max(150,Math.min(300,(top-tl)/2)),name:`Above ${tl.toLocaleString('en-GB')} m`});
  return B}
 // label sequence (one per slot, 08:00 every 30 min) -> phrase
 const hm=h=>String(Math.floor(h)).padStart(2,'0')+':'+(h%1?'30':'00');
 function phrase(seq){let segs=[];for(const s of seq){const L=segs[segs.length-1];if(L&&L.label===s.label)L.end=s.h;else segs.push({label:s.label,start:s.h,end:s.h})}
  // a single half-hour that flips to another label and back (wind direction wobbling around lee) joins the one before it
  for(let i=1;i<segs.length-1;i++)if(segs[i].start===segs[i].end){segs[i-1].end=segs[i].end;segs.splice(i,1);i--}
  segs=segs.reduce((a,s)=>{const L=a[a.length-1];if(L&&L.label===s.label)L.end=s.end;else a.push(s);return a},[]);
  const w=l=>LABEL_WORD[l]||l,parts=[];
  segs.slice(0,5).forEach((s,i)=>{const nx=segs[i+1];
   if(segs.length===1)parts.push(`${w(s.label)} all day`);
   else if(s.label==='soft'){parts.push(i===0?`soft (corn) from 08:00`:`softens ${hm(s.start)}`);if(nx)parts.push(`best before ${hm(nx.start)}`)}
   else if(i===0)parts.push(nx&&nx.label==='soft'?`${w(s.label)} early`:`${w(s.label)} until ${hm(nx.start)}`);
   else if(segs[i-1].label==='soft')parts.push(`then ${w(s.label)}`);
   else parts.push(`${w(s.label)} after ${hm(s.start)}`)});
  const t=parts.join(', ');return t.charAt(0).toUpperCase()+t.slice(1)}

 // weather facts for the brief at time ms: base and top of the area (lowest and highest sample point heights)
 function facts(H,ms){const es=H.pts.map(p=>p.e),lo=Math.min(...es),hi=Math.max(...es),B=series(H,lo),T=series(H,hi),h=3600e3;
  const r=(v,k=10)=>v==null?null:Math.round(v*k)/k;
  const f=S=>({z:S.z,t:r(at(S,S.T,ms)),w:r(at(S,S.W,ms),1),g:r(at(S,S.G,ms),1),d:atN(S,S.D,ms),hs24:r(sum(win(S,S.SN,ms-24*h,ms)),1),hs48:r(sum(win(S,S.SN,ms-48*h,ms)),1),hs72:r(sum(win(S,S.SN,ms-72*h,ms)),1)});
  return{at:ms,base:f(B),top:f(T),fl:r(at(T,T.FL,ms),0.1),cc:r(at(T,T.C,ms),1),vis:r(at(T,T.V,ms),0.01),code:atN(T,T.WC,ms)}}
 // compact hourly series for the phone (base and top, from local midnight of `date` for `hours` hours), so the brief can show
 // "now" values offline without the whole history
 function hourly(H,date,hours=48){const es=H.pts.map(p=>p.e),B=series(H,Math.min(...es)),T=series(H,Math.max(...es)),t0=localMs(T,date,0),o={t0,n:hours,step:3600e3,base:{z:B.z,t:[]},top:{z:T.z,t:[],w:[],g:[],d:[]},fl:[],cc:[],vis:[],code:[]};
  const r=(v,k=10)=>v==null?null:Math.round(v*k)/k;
  for(let k=0;k<hours;k++){const ms=t0+k*3600e3;o.base.t.push(r(at(B,B.T,ms)));o.top.t.push(r(at(T,T.T,ms)));o.top.w.push(r(at(T,T.W,ms),1));o.top.g.push(r(at(T,T.G,ms),1));
   o.top.d.push(atN(T,T.D,ms));o.fl.push(r(at(T,T.FL,ms),0.1));o.cc.push(r(at(T,T.C,ms),1));o.vis.push(r(at(T,T.V,ms),0.01));o.code.push(atN(T,T.WC,ms))}
  return o}

 return{K,TREELINE,SECTORS,LABEL_WORD,CAVEAT,RULES,season,refreeze,evaluate,angDiff,wxUrl,wxBuild,series,sunPos,slopeSun,table,bandsFor,phrase,facts,hourly,localMs,addDays,chain}})();
// ---------- avalanche bulletins for the off-piste brief (pure, no DOM) ----------
// Plan §2B, §5.2, §7. Sources, licences and region IDs: docs/next-update/B/sources.md (W2).
// Loaded in the page (inlined by pipeline/assemble.py after snowrules.js, before cond.js), by node for tests/conditions, and
// copied into the trip API by `node db/sync_conditions.mjs` (the API fetches and parses; the phone re-checks).
//
//  - SOURCES: one entry per bulletin feed (Euregio, AINEVA, LWD Vorarlberg, LWD Salzburg, Météo-France via the EAWS aggregate, SLF): URLs for a
//    given time, issuer and licence per region, and whether its prose may be shown (Vorarlberg: no licence found, so facts only).
//    `ids` is the pattern of the EAWS region IDs the feed owns: sourceFor() routes each of an area's region IDs to the one listed
//    source that owns it, and an ID no listed source owns gets no bulletin (fail closed). SLF: docs/five-more-areas/SLF.md.
//    Salzburg (at-05) and AINEVA Veneto (IT-34): docs/areas-austria-italy/AT05.md.
//  - parse(json, source, regionIds): CAAMLv6 -> compact bulletins, only the ones naming one of the area's regions, regions
//    cut down to the area's. Elevation bounds are kept as given ("2000", "treeline", or none).
//  - brief(...): the compact JSON the trip API's `conditions` action returns (and the dev fixture mode builds on the phone).
//  - assess(brief, now, area): the safety logic, run on the phone with its own clock (also for an offline copy):
//      a bulletin is current only if now is inside its validTime AND it was published 24 h ago or less;
//      every one of the area's regions needs a current bulletin, else "No current avalanche bulletin" and no off-piste content;
//      area danger = the highest level across the area's regions, elevation bands and times of day;
//      danger 4–5: bulletin facts only, no snow table, no overlay; danger 3: warning first, guide recommended; never "safe".
const Avalanche=(()=>{
 const LEVEL={low:1,moderate:2,considerable:3,high:4,very_high:5};
 // EAWS mainValue -> 1..5, case and spacing ignored ("HIGH", "Very high", "very-high"). no_snow counts as low. Anything else
 // (missing, "no_rating", unknown words) is null = NOT RATED, and an unrated bulletin never allows off-piste content (fail closed)
 const levelOf=v=>{if(typeof v!=='string')return null;const k=v.trim().toLowerCase().replace(/[\s-]+/g,'_');return k==='no_snow'?1:Object.prototype.hasOwnProperty.call(LEVEL,k)?LEVEL[k]:null};   // own keys only ("__proto__", "constructor" are not levels)
 const LEVEL_NAME=['','Low','Moderate','Considerable','High','Very high'];
 const PROBLEM={new_snow:'New snow',wind_slab:'Wind slab',persistent_weak_layers:'Persistent weak layers',wet_snow:'Wet snow',gliding_snow:'Gliding snow',cornices:'Cornices',no_distinct_avalanche_problem:'No distinct avalanche problem',favourable_situation:'Favourable situation'};
 const TEND={increasing:'Increasing',steady:'Steady',decreasing:'Decreasing'};
 const ASPECTS=['N','NE','E','SE','S','SW','W','NW'];
 const H=3600e3,MAX_AGE=24*H;
 const UA='SkiTrip avalanche brief (github.com/brennerjames4-png/SkiTrip)';
 const GEAR='Off-piste: carry an avalanche transceiver, shovel and probe and know how to use them. In Italy this is required by law in avalanche terrain.';
 const GUIDE='This is not a substitute for a qualified mountain guide.';
 const NONE='No current avalanche bulletin';
 // local calendar date (YYYY-MM-DD) of ms in time zone tz. No time zone is an error, never a silent default (an area without
 // `tz` would be dated in the wrong country): assess() fails closed for such an area, callers that mean UTC pass 'UTC'
 const NOTZ=tz=>{if(!tz)throw new Error('no time zone')};
 const ymd=(ms,tz)=>{NOTZ(tz);try{return new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms))}catch(e){return new Date(ms).toISOString().slice(0,10)}};
 const localHour=(ms,tz)=>{NOTZ(tz);try{const p=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(ms)).split(':');return +p[0]+p[1]/60}catch(e){return new Date(ms).getUTCHours()+1}};
 const addDay=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
 // ---- sources (sources.md) ----
 const EUREGIO_LIC={name:'CC BY 4.0',url:'https://avalanche.report/more/open-data'};
 const SOURCES={
  euregio:{name:'Euregio avalanche report',prose:true,ids:/^(AT-07|IT-32)(-|$)/,
   urls:()=>['https://avalanche.report/bulletins/latest/EUREGIO_en_CAAMLv6.json'],
   issuer:id=>/^IT-32-TN/.test(id)?'Avalanche Warning Service of the Autonomous Province of Trento':/^IT-32-BZ/.test(id)?'Avalanche Warning Service of South Tyrol':'Avalanche Warning Service of the Province of Tyrol',
   link:d=>`https://avalanche.report/simple/${d}/EUREGIO_en.html`,lic:EUREGIO_LIC,
   credit:'Avalanche bulletin: Euregio avalanche report (Avalanche Warning Services of Tyrol and of the Autonomous Province of Trento), CC BY 4.0, shown unchanged; not endorsed by them.'},
  // AINEVA's albina feed, one file per EAWS region group: IT-25 Lombardia (Livigno), IT-23 Valle d'Aosta (Cervinia, Valtournenche),
  // IT-34 Veneto (Cortina d'Ampezzo; docs/areas-austria-italy/AT05.md)
  aineva:{name:'AINEVA',prose:true,ids:/^IT-(23|25|34)(-|$)/,
   // "latest" turns to tomorrow's bulletin at 17:00 although it is valid from midnight: today's dated file too. One pair of
   // files per region group the area's IDs name (IT-25 when called without IDs, as before)
   urls:(now,tz,ids)=>{const g=[...new Set((ids||[]).map(id=>(/^IT-(23|25|34)(-|$)/.exec(id)||[])[0]).filter(Boolean).map(x=>x.replace(/-$/,'')))],d=ymd(now,tz);
    return(g.length?g:['IT-25']).flatMap(x=>[`https://bollettini.aineva.it/albina_files/latest/${x}_en_CAAMLv6.json`,`https://bollettini.aineva.it/albina_files/${d}/${d}_${x}_en_CAAMLv6.json`])},
   issuer:id=>/^IT-23/.test(id||'')?"Ufficio neve e valanghe of the Autonomous Region of Valle d'Aosta (via AINEVA)":/^IT-34/.test(id||'')?'ARPAV, the Regional Agency for Environmental Prevention and Protection of Veneto (via AINEVA)':'Centro Nivometeorologico of ARPA Lombardia (via AINEVA)',link:()=>'https://bollettini.aineva.it/bulletin/latest',
   credits:[[/^IT-23/,"Avalanche bulletin: Ufficio neve e valanghe of the Autonomous Region of Valle d'Aosta via AINEVA, CC BY 4.0, shown unchanged; not endorsed by them."],
    [/^IT-34/,'Avalanche bulletin: ARPAV (Agenzia Regionale per la Prevenzione e Protezione Ambientale del Veneto) via AINEVA, CC BY 4.0, shown unchanged; not endorsed by them.']],
   lic:{name:'CC BY 4.0',url:'https://bollettini.aineva.it/content/more/open-data/en.html'},
   credit:'Avalanche bulletin: Centro Nivometeorologico of ARPA Lombardia via AINEVA, CC BY 4.0, shown unchanged; not endorsed by them.'},
  'at-08':{name:'LWD Vorarlberg',prose:false,ids:/^AT-08(-|$)/,   // no reuse licence found (sources.md §3): structured facts only, link to its portal
   urls:()=>['https://static.at-08.lawinen-warnung.eu/bulletins/latest/AT-08_en_CAAMLv6.json'],
   issuer:()=>'Avalanche Warning Service of Vorarlberg (LWD, Landeswarnzentrale Vorarlberg)',link:()=>'https://warnung.vorarlberg.at/vtgdb/dist/index.html#//lwd_lagebericht_en.html',
   lic:{name:'facts only; read the full report on its site',url:'https://warnung.vorarlberg.at/vtgdb/dist/index.html#//lwd_lagebericht_en.html'},
   credit:'Avalanche danger facts for Lech, Zürs, Stuben and Warth: © Landeswarnzentrale Vorarlberg (LWD Vorarlberg); only the ratings are shown, read the full report on its site.'},
  // LWD Salzburg: CAAMLv6 on its own host (static.lawinen-warnung.eu without the at-05 prefix redirects to at-08's host). Open
  // licence CC BY 4.0 with a required attribution (imprint of lawine.salzburg.at, docs/areas-austria-italy/AT05.md), so prose is
  // shown. Issued 17:00 local, valid 17:00 to 17:00 like Euregio and at-08, so the latest file alone always holds the current one
  'at-05':{name:'Salzburg avalanche report',prose:true,ids:/^AT-05(-|$)/,
   urls:()=>['https://static.at-05.lawinen-warnung.eu/bulletins/latest/AT-05_en_CAAMLv6.json'],
   issuer:()=>'Avalanche Warning Service of Salzburg (Lawinenwarndienst Salzburg)',link:()=>'https://lawine.salzburg.at/en/',
   lic:{name:'CC BY 4.0',url:'https://lawine.salzburg.at/en/translate-to-english-impressum'},
   credit:'Avalanche bulletin: State of Salzburg, Salzburg Avalanche Warning Service, CC BY 4.0, shown unchanged; not endorsed by them.'},
  // Météo-France has no keyless API (its DonneesPubliquesBRA API needs an account the owner creates). Until then: the keyless
  // EAWS aggregate, a CAAMLv6 conversion of the BRA (danger by elevation and the most exposed aspects; no problems, no
  // tendency). Never files.data.gouv.fr (robots.txt disallows it). A Météo-France API adapter would plug in here: a source
  // 'meteofrance-api' with urls() for DonneesPubliquesBRA (key from the Neon Function's environment) and a parse step from the
  // BRA XML (CARTOUCHERISQUE/RISQUE, PENTE, SitAvalTyp) into the same compact bulletin shape as parse() below.
  // The aggregate carries the French massifs only: no Andorre (massif 71) and no AD- ids, so Andorra is not ours to read here
  // (Andorra's own EAWS ids AD-01..03 come from SMA, not used: docs/areas-west/AVALANCHE.md).
  meteofrance:{name:'Météo-France (BRA)',prose:false,ids:/^FR-/,
   urls:(now,tz)=>{const d=ymd(now,tz);return[`https://static.avalanche.report/eaws_bulletins/${d}/${d}-FR.json`,`https://static.avalanche.report/eaws_bulletins/${addDay(d,1)}/${addDay(d,1)}-FR.json`]},
   issuer:()=>'Météo-France',link:()=>'https://meteofrance.com/meteo-montagne/alpes-du-nord/risques-avalanche',
   lic:{name:'Licence Ouverte 2.0, Source: Météo-France',url:'https://www.data.gouv.fr/datasets/archive-des-bulletins-avalanches'},
   credit:'Avalanche danger for the French areas: Source: Météo-France (BRA), Licence Ouverte 2.0, via the EAWS aggregate on avalanche.report; only the ratings and most exposed aspects are shown.'},
  // SLF, Switzerland: open CAAMLv6 API, no key, CC BY 4.0 (docs/five-more-areas/SLF.md). One bulletin per micro-region (CH-4222).
  // Its own shape: no highlights or avalancheActivity; the danger description is each problem's comment and the tendency is
  // comment-only (slfText). Issued 17:00 local, valid to 17:00 the next day; an 08:00 update only on some days.
  slf:{name:'SLF avalanche bulletin',prose:true,slfText:true,ids:/^CH-/,
   urls:()=>['https://aws.slf.ch/api/bulletin/caaml/v5/en/json'],
   issuer:()=>'WSL Institute for Snow and Avalanche Research SLF',link:()=>'https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/',
   lic:{name:'CC BY 4.0',url:'https://www.slf.ch/en/services-and-products/slf-data-service/'},
   credit:'Avalanche bulletin: WSL Institute for Snow and Avalanche Research SLF (www.slf.ch), CC BY 4.0, shown unchanged; not endorsed by them.'}};
 // names for regions a feed gives without one (the EAWS aggregate's French massifs; names as regions.avalanches.org gives them).
 // FR-03 Chamonix (all four areas), FR-12 Alpe d'Huez: docs/areas-west/AVALANCHE.md
 const RNAME={'FR-01':'Chablais','FR-06':'Haute-Tarentaise','FR-09':'Maurienne','FR-10':'Vanoise','FR-11':'Haute-Maurienne','FR-03':'Mont-Blanc','FR-12':'Grandes-Rousses'};
 const srcList=s=>Array.isArray(s)?s:s?[s]:[];
 // which of the area's listed feeds covers a region ID (Arlberg uses two, Ischgl–Samnaun euregio + slf): the one whose `ids`
 // own it, else null = no bulletin for that region (fail closed: the area shows "No current avalanche bulletin")
 const sourceFor=(av,id)=>{const L=srcList(av&&av.source);return L.find(s=>Object.prototype.hasOwnProperty.call(SOURCES,s)&&typeof id==='string'&&SOURCES[s].ids.test(id))||null};
 const idsFor=(av,s)=>((av&&av.regionIds)||[]).filter(id=>sourceFor(av,id)===s);
 // the attribution lines for an area: per source, the line of the region group its IDs are in (AINEVA: Lombardia or Valle d'Aosta)
 const credits=av=>[...new Set(srcList(av&&av.source).flatMap(s=>{const S=SOURCES[s];if(!S)return[];
   return idsFor(av,s).map(id=>((S.credits||[]).find(c=>c[0].test(id))||[0,S.credit])[1])}).filter(Boolean))];

 // ---- parsing ----
 const bound=v=>v==null||v===''?null:/^\d+$/.test(String(v))?+v:String(v);   // metres, or "treeline"
 const text=v=>typeof v==='string'&&v.trim()?v.replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'').replace(/[ \t]+\n/g,'\n').trim():null;
 const elev=e=>({lo:bound(e&&e.lowerBound),hi:bound(e&&e.upperBound)});
 const ms=s=>{const t=Date.parse(s);return isFinite(t)?t:null};
 function parse(json,source,regionIds){const S=SOURCES[source];if(!S)throw new Error('unknown source '+source);
  const list=json&&Array.isArray(json.bulletins)?json.bulletins:Array.isArray(json)?json:[];const want=new Set(regionIds),out=[];
  for(const b of list){if(!b||!Array.isArray(b.regions))continue;const regs=b.regions.filter(r=>r&&want.has(r.regionID)).map(r=>({id:r.regionID,name:r.name&&r.name!==r.regionID?r.name:RNAME[r.regionID]||r.regionID}));
   if(!regs.length)continue;const vt=b.validTime||{};
   const d={id:String(b.bulletinID||''),src:source,iss:S.issuer(regs[0].id),pub:ms(b.publicationTime),from:ms(vt.startTime),to:ms(vt.endTime),unsch:!!b.unscheduled,regions:regs,
    danger:(b.dangerRatings||[]).map(r=>({lv:levelOf(r.mainValue),v:r.mainValue||null,...elev(r.elevation),per:r.validTimePeriod||'all_day',...(Array.isArray(r.aspects)&&r.aspects.length?{asp:r.aspects.filter(a=>ASPECTS.includes(a))}:{})})),
    probs:(b.avalancheProblems||[]).map(p=>({type:p.problemType||null,asp:Array.isArray(p.aspects)?p.aspects.filter(a=>ASPECTS.includes(a)):[],...elev(p.elevation),per:p.validTimePeriod||'all_day',
     ...(p.frequency?{freq:p.frequency}:{}),...(p.avalancheSize!=null?{size:p.avalancheSize}:{}),...(p.snowpackStability?{stab:p.snowpackStability}:{})})),
    tend:(Array.isArray(b.tendency)?b.tendency:b.tendency?[b.tendency]:[]).filter(t=>t&&t.tendencyType).map(t=>({type:t.tendencyType,from:ms(t.validTime&&t.validTime.startTime),to:ms(t.validTime&&t.validTime.endTime)})),
    link:S.link(ymd(ms(vt.endTime)||Date.now(),'UTC'))};
   // official prose, unchanged (line breaks kept, markup removed), only where its licence allows showing it
   if(S.prose){const t={hl:text(b.highlights),actHl:text(b.avalancheActivity&&b.avalancheActivity.highlights),act:text(b.avalancheActivity&&b.avalancheActivity.comment),
     snow:text(b.snowpackStructure&&b.snowpackStructure.comment),tendHl:(Array.isArray(b.tendency)?b.tendency:[]).map(x=>text(x&&x.highlights)).filter(Boolean).join('\n')||null};
    if(S.slfText){const pc=(b.avalancheProblems||[]).map(p=>text(p&&p.comment)).filter(Boolean);if(!t.act&&pc.length)t.act=[...new Set(pc)].join('\n\n');
     if(!t.tendHl)t.tendHl=(Array.isArray(b.tendency)?b.tendency:[]).map(x=>text(x&&x.comment)).filter(Boolean).join('\n')||null}
    for(const k in t)if(t[k]==null)delete t[k];if(Object.keys(t).length)d.text=t}
   if(!d.id||d.pub==null||d.from==null||d.to==null)continue;   // without times a bulletin can never count as current
   out.push(d)}
  return out}
 // the same bulletin from two files (latest + dated): keep the newest publication
 function merge(lists){const m=new Map();for(const b of lists.flat()){const k=b.src+':'+b.id+':'+b.pub,o=m.get(b.src+':'+b.id);if(!o||b.pub>o.pub)m.set(b.src+':'+b.id,b)}
  return[...m.values()].sort((a,b)=>a.from-b.from||a.pub-b.pub)}

 // ---- the safety logic ----
 const isCurrent=(b,now)=>b.from!=null&&b.to!=null&&b.pub!=null&&now>=b.from&&now<b.to&&now>=b.pub-5*60e3&&now-b.pub<=MAX_AGE;
 const num=x=>typeof x==='number'&&isFinite(x);
 const toM=(v,tl)=>v==='treeline'?tl:num(v)?v:null;
 // a bulletin is rated only when it has danger ratings and every one of them is a known level (one unrated band = unrated)
 const lvOf=r=>r&&(num(r.lv)&&r.lv>=1&&r.lv<=5?r.lv:levelOf(r.v));   // r.v again: a copy parsed by an older API with case-sensitive values
 const rated=b=>!!(b&&Array.isArray(b.danger)&&b.danger.length&&b.danger.every(r=>lvOf(r)!=null));
 const maxLv=b=>rated(b)?Math.max(...b.danger.map(lvOf)):null;   // null = not rated, never 0
 // the ski day the brief is for: today until 17:00 local, then tomorrow (the evening bulletin covers tomorrow)
 const skiDay=(now,tz)=>localHour(now,tz)>=17?addDay(ymd(now,tz),1):ymd(now,tz);
 // area: {slug, tz, avalanche:{source, regionIds}, treeline}
 function assess(brief,now,area){const av=(area&&area.avalanche)||(brief&&brief.avalanche)||{},ids=av.regionIds||[],tl=(area&&area.treeline)||(brief&&brief.treeline)||2000;
  const st={current:false,partial:false,reason:'none',danger:null,dangerName:'',allowOffPiste:false,warn:false,noSuggest:false,flagged:[],snowTable:null,
   issuedAt:null,validUntil:null,bulletins:[],missing:[],unrated:[],rated:false,bulletinDay:null,split:[],issuers:[],skiDay:null,at:brief&&brief.at||null,stale:[]};
  const tz=(area&&area.tz)||(brief&&brief.tz);if(!tz){st.missing=ids.slice();st.reason='no-tz';return st}   // no time zone: never dated by a guess
  st.skiDay=skiDay(now,tz);
  if(!brief||!Array.isArray(brief.bulletins)||!ids.length){st.missing=ids.slice();return st}
  const per=ids.map(id=>{const c=brief.bulletins.filter(b=>b.regions.some(r=>r.id===id)&&isCurrent(b,now)).sort((a,b)=>b.pub-a.pub);return{id,b:c[0]||null}});
  st.missing=per.filter(p=>!p.b).map(p=>p.id);
  st.stale=brief.bulletins.filter(b=>!isCurrent(b,now)&&b.regions.some(r=>st.missing.includes(r.id))).map(b=>({id:b.id,pub:b.pub,to:b.to}));
  const bs=[...new Set(per.filter(p=>p.b).map(p=>p.b))];st.bulletins=bs;
  if(!bs.length){st.reason=brief.bulletins.length?'stale':'none';return st}
  st.current=!st.missing.length;st.partial=!st.current;st.reason=st.current?'ok':'partial';
  st.issuedAt=Math.max(...bs.map(b=>b.pub));st.validUntil=Math.min(...bs.map(b=>b.to));st.issuers=[...new Set(bs.map(b=>b.iss))];
  // the highest level counts; a region whose current bulletin has no usable rating makes the whole area "not rated"
  st.unrated=per.filter(p=>p.b&&!rated(p.b)).map(p=>p.id);st.covered=per.filter(p=>p.b).length;
  const levels=bs.map(maxLv).filter(x=>x!=null);st.danger=levels.length?Math.max(...levels):null;st.dangerName=st.danger?LEVEL_NAME[st.danger]:'';
  st.rated=!st.unrated.length&&st.danger!=null;
  // the day the shown bulletins are for (validity ends at 17:00/18:00, or midnight for AINEVA: the minute before the end)
  st.bulletinDay=ymd(st.validUntil-1,(area&&area.tz)||(brief&&brief.tz));
  // per region when the levels differ across the area's regions
  st.split=per.filter(p=>p.b).map(p=>({id:p.id,name:(p.b.regions.find(r=>r.id===p.id)||{}).name||p.id,lv:maxLv(p.b),iss:p.b.iss}));
  if(new Set(st.split.map(s=>s.lv)).size<2)st.split=[];   // lv null = not rated
  // aspects/elevations the bulletins flag: every problem, and danger ratings that name aspects (Météo-France's most exposed)
  const fl=[];for(const b of bs){for(const p of b.probs)if(p.asp&&p.asp.length&&p.type!=='no_distinct_avalanche_problem'&&p.type!=='favourable_situation')fl.push({aspects:p.asp.slice(),lower:toM(p.lo,tl),upper:toM(p.hi,tl),type:p.type});
   for(const r of b.danger)if(r.asp&&r.asp.length&&(r.lv||0)>=2)fl.push({aspects:r.asp.slice(),lower:toM(r.lo,tl),upper:toM(r.hi,tl),type:'danger'})}
  const seen=new Set();st.flagged=fl.filter(f=>{const k=f.aspects.join()+'|'+f.lower+'|'+f.upper;if(seen.has(k))return false;seen.add(k);return true});
  st.warn=st.current&&st.rated&&st.danger===3;st.noSuggest=st.danger!=null&&st.danger>=4;
  st.allowOffPiste=st.current&&st.rated&&st.danger>=1&&st.danger<=3;
  // the table is for the ski day; shown only when the bulletins shown are that day's too (S3), never otherwise
  st.snowTable=st.allowOffPiste&&brief.tables&&st.bulletinDay===st.skiDay?brief.tables[st.skiDay]||null:null;
  return st}
 // S1: the rider on top of the bulletin rules. Off-piste content needs level advanced_plus AND the current rules screen
 // accepted; otherwise allowOffPiste is false whatever the bulletin says (the Day Planner relies on this alone).
 function riderGate(st,rider){const ok=!!(rider&&rider.skill==='advanced_plus'&&rider.accepted===true);
  return Object.assign({},st,{rider:ok},ok?{}:{allowOffPiste:false,snowTable:null})}
 // M3: keeps the slope overlay inside the rules. o: {state:()=>Conditions-style state, overlay:()=>SlopeOverlay|null}.
 // check() (on a timer, visibilitychange, level change, every refresh) turns it off and clears the flags as soon as the state
 // stops allowing off-piste content, and keeps the flags in step with the bulletin while it stays allowed.
 function overlayGuard(o){let on=false,key='';
  const flagsOf=st=>(st.flagged||[]).map(f=>({aspects:f.aspects,lower:f.lower,upper:f.upper}));
  const ov=()=>{try{const x=o.overlay();return x&&typeof x.set==='function'&&typeof x.flag==='function'?x:null}catch(e){return null}};
  function off(){const x=ov();on=false;key='';if(x){try{x.set(false)}catch(e){}try{x.flag([])}catch(e){}}return false}
  function turnOn(){const st=o.state(),x=ov();if(!st||!st.allowOffPiste||!x||(x.available&&!x.available()))return off();
   const f=flagsOf(st);try{x.set(true);x.flag(f)}catch(e){return off()}on=true;key=JSON.stringify(f);return true}
  function check(){if(!on)return false;const st=o.state();if(!st||!st.allowOffPiste||!ov())return off();
   const f=flagsOf(st),k=JSON.stringify(f);if(k!==key){key=k;try{ov().flag(f)}catch(e){return off()}}return true}
  return{turnOn,off,check,toggle:()=>on?off():turnOn(),isOn:()=>on}}
 // does a flagged aspect/elevation overlap this table row (aspects + band)?
 function rowFlagged(flagged,aspects,lo,hi){return flagged.filter(f=>f.aspects.some(a=>aspects.includes(a))&&(f.lower==null||hi==null||hi>f.lower)&&(f.upper==null||lo==null||lo<f.upper))}

 // ---- the brief (trip API `conditions`, and the dev fixture mode on the phone) ----
 // area: {slug, tz, lat, lon, avalanche, treeline}; bulletins: merge()d; H: SnowRules.wxBuild output or null;
 // sources: [{key, ok, error?, at}]; now: ms. Tables are built for today and tomorrow, and only for a day whose bulletins cover
 // every region at danger 1–3 (the phone checks again with its own clock).
 function brief(area,bulletins,H,sources,now,SR){const SRx=SR||(typeof SnowRules!=='undefined'?SnowRules:null);
  const out={v:1,region:area.slug,at:now,tz:area.tz,treeline:area.treeline,avalanche:area.avalanche,sources,bulletins,wx:null,tables:{},credit:credits(area.avalanche)};
  if(H&&SRx){const today=ymd(now,area.tz);try{out.wx={facts:SRx.facts(H,now),hourly:SRx.hourly(H,today,48),src:'Weather data by Open-Meteo.com'}}catch(e){out.wx=null}
   for(const d of [today,addDay(today,1)]){const noon=Date.parse(d+'T11:00:00Z');   // ~noon local: a bulletin valid for that day's skiing
    const cover=area.avalanche.regionIds.map(id=>bulletins.filter(b=>b.regions.some(r=>r.id===id)&&noon>=b.from&&noon<b.to).sort((a,b)=>b.pub-a.pub)[0]);
    if(cover.some(b=>!b||!rated(b)))continue;const lv=Math.max(...cover.map(maxLv));if(!(lv>=1&&lv<=3))continue;
    try{out.tables[d]=SRx.table(H,{date:d,lat:area.lat,lon:area.lon,slug:area.slug,treeline:area.treeline,now,context:'offpiste'})}catch(e){}}}
  return out}

 // Dev fixture mode only (?dev=1&cond=<fixture>): the fixture's ski day at 08:00 UTC (09:00 in the Alps) counts as "now", so a
 // past bulletin can be shown. The ski day is the day its validity ends (Euregio/Vorarlberg 17:00, AINEVA midnight, Météo-France 18:00).
 const devNow=bulletins=>{const t=Math.max(...bulletins.map(b=>b.to).filter(x=>x!=null));return isFinite(t)?Date.parse(new Date(t).toISOString().slice(0,10)+'T08:00:00Z'):null};
 return{devNow,levelOf,rated,maxLv,riderGate,overlayGuard,LEVEL,LEVEL_NAME,PROBLEM,TEND,ASPECTS,SOURCES,UA,GEAR,GUIDE,NONE,MAX_AGE,parse,merge,assess,isCurrent,brief,sourceFor,idsFor,credits,srcList,rowFlagged,skiDay,ymd,localHour,addDay,bound}})();
// conditions per area (region.json avalanche + weather points; tree line from SnowRules.TREELINE)
const COND_AREAS = {"alpe-dhuez":{"slug":"alpe-dhuez","tz":"Europe/Paris","lat":45.1,"lon":6.07,"avalanche":{"source":"meteofrance","regionIds":["FR-12"]},"model":"best_match","points":[{"lat":45.15738,"lon":6.07904,"elev":1231},{"lat":45.12731,"lon":6.07237,"elev":1375},{"lat":45.08263,"lon":6.05628,"elev":1468},{"lat":45.09718,"lon":6.0361,"elev":1555},{"lat":45.05679,"lon":6.07663,"elev":1601},{"lat":45.08956,"lon":6.06625,"elev":1779},{"lat":45.09384,"lon":6.10296,"elev":2217},{"lat":45.12524,"lon":6.12793,"elev":3307},{"lat":45.11791,"lon":6.10341,"elev":2609},{"lat":45.10602,"lon":6.08447,"elev":2098}]},"campiglio-dolomiti":{"slug":"campiglio-dolomiti","tz":"Europe/Rome","lat":46.2297,"lon":10.8262,"avalanche":{"source":"euregio","regionIds":["IT-32-TN-04","IT-32-TN-19","IT-32-TN-05"]},"model":"meteoswiss_icon_ch1","points":[{"lat":46.16352,"lon":10.7657,"elev":787},{"lat":46.16736,"lon":10.8063,"elev":2100},{"lat":46.22841,"lon":10.82942,"elev":1510},{"lat":46.22324,"lon":10.84778,"elev":2098},{"lat":46.21511,"lon":10.90089,"elev":2444},{"lat":46.24724,"lon":10.81298,"elev":2110},{"lat":46.27554,"lon":10.82774,"elev":2167},{"lat":46.30331,"lon":10.8589,"elev":1302},{"lat":46.30195,"lon":10.8121,"elev":1445},{"lat":46.31918,"lon":10.8362,"elev":814}]},"chamonix":{"slug":"chamonix","tz":"Europe/Paris","lat":45.96,"lon":6.865,"avalanche":{"source":"meteofrance","regionIds":["FR-03"]},"model":"best_match","points":[{"lat":45.92403,"lon":6.86319,"elev":1095},{"lat":45.8946,"lon":6.78164,"elev":1016},{"lat":45.97901,"lon":6.92822,"elev":1244},{"lat":46.00412,"lon":6.94738,"elev":1491},{"lat":45.93334,"lon":6.83791,"elev":2408},{"lat":45.96033,"lon":6.88705,"elev":1884},{"lat":45.96791,"lon":6.94295,"elev":1964},{"lat":46.03075,"lon":6.96251,"elev":2249},{"lat":45.87929,"lon":6.88699,"elev":3842},{"lat":45.88623,"lon":6.75311,"elev":1900}]},"cortina-dampezzo":{"slug":"cortina-dampezzo","tz":"Europe/Rome","lat":46.537,"lon":12.1,"avalanche":{"source":["aineva","euregio"],"regionIds":["IT-34-BL-02","IT-34-BL-01","IT-32-BZ-19"]},"model":"best_match","points":[{"lat":46.538,"lon":12.14068,"elev":1226},{"lat":46.53519,"lon":12.12096,"elev":1334},{"lat":46.55178,"lon":12.18938,"elev":1691},{"lat":46.54357,"lon":12.10398,"elev":1769},{"lat":46.53262,"lon":12.17267,"elev":2120},{"lat":46.51911,"lon":12.00844,"elev":2105},{"lat":46.55175,"lon":12.06764,"elev":3192},{"lat":46.5277,"lon":12.18364,"elev":2359},{"lat":46.5275,"lon":12.00893,"elev":2740},{"lat":46.50012,"lon":12.04045,"elev":2424}]},"ischgl-samnaun":{"slug":"ischgl-samnaun","tz":"Europe/Vienna","lat":46.975,"lon":10.33,"avalanche":{"source":["euregio","slf"],"regionIds":["AT-07-13","AT-07-12","CH-7121"]},"model":"best_match","points":[{"lat":47.01014,"lon":10.28801,"elev":1360},{"lat":47.01156,"lon":10.29373,"elev":1380},{"lat":46.99612,"lon":10.30221,"elev":1690},{"lat":46.99949,"lon":10.30907,"elev":1890},{"lat":46.98117,"lon":10.31639,"elev":2305},{"lat":46.99155,"lon":10.32412,"elev":2637},{"lat":46.9507,"lon":10.30942,"elev":2867},{"lat":46.97014,"lon":10.33422,"elev":2878},{"lat":46.96996,"lon":10.3663,"elev":2511},{"lat":46.95121,"lon":10.37524,"elev":1778}]},"kitzbuehel":{"slug":"kitzbuehel","tz":"Europe/Vienna","lat":47.37,"lon":12.385,"avalanche":{"source":["euregio","at-05"],"regionIds":["AT-07-17-02","AT-07-18","AT-05-15"]},"model":"best_match","points":[{"lat":47.443231,"lon":12.389363,"elev":782},{"lat":47.450375,"lon":12.335082,"elev":814},{"lat":47.377607,"lon":12.418182,"elev":933},{"lat":47.45018,"lon":12.394847,"elev":770},{"lat":47.42681,"lon":12.37252,"elev":1660},{"lat":47.463595,"lon":12.407765,"elev":1276},{"lat":47.310946,"lon":12.405144,"elev":1270},{"lat":47.32086,"lon":12.348494,"elev":1999},{"lat":47.475155,"lon":12.429248,"elev":1966},{"lat":47.306924,"lon":12.382755,"elev":1896}]},"les-3-vallees":{"slug":"les-3-vallees","tz":"Europe/Paris","lat":45.329,"lon":6.585,"avalanche":{"source":"meteofrance","regionIds":["FR-10","FR-09"]},"model":"best_match","points":[{"lat":45.43164,"lon":6.61924,"elev":1261},{"lat":45.41479,"lon":6.63308,"elev":1784},{"lat":45.38343,"lon":6.6105,"elev":2698},{"lat":45.39142,"lon":6.56711,"elev":1445},{"lat":45.37213,"lon":6.58009,"elev":1689},{"lat":45.3767,"lon":6.50456,"elev":1427},{"lat":45.31938,"lon":6.5349,"elev":1710},{"lat":45.29546,"lon":6.57589,"elev":2241},{"lat":45.26387,"lon":6.56029,"elev":3186},{"lat":45.45049,"lon":6.56572,"elev":612}]},"livigno":{"slug":"livigno","tz":"Europe/Rome","lat":46.53817,"lon":10.13599,"avalanche":{"source":"aineva","regionIds":["IT-25-SO-03"]},"model":"best_match","points":[{"lat":46.54343,"lon":10.1366,"elev":1817},{"lat":46.5207,"lon":10.12246,"elev":1880},{"lat":46.51946,"lon":10.11009,"elev":2234},{"lat":46.51691,"lon":10.08796,"elev":2750},{"lat":46.51203,"lon":10.07281,"elev":2461},{"lat":46.54305,"lon":10.11756,"elev":2358},{"lat":46.52985,"lon":10.09398,"elev":2699},{"lat":46.52807,"lon":10.16272,"elev":2402},{"lat":46.51035,"lon":10.15182,"elev":2708},{"lat":46.52883,"lon":10.17316,"elev":2123}]},"mayrhofen":{"slug":"mayrhofen","tz":"Europe/Vienna","lat":47.165,"lon":11.795,"avalanche":{"source":["euregio"],"regionIds":["AT-07-15","AT-07-16","AT-07-23-01"]},"model":"best_match","points":[{"lat":47.16342,"lon":11.86064,"elev":645},{"lat":47.1525,"lon":11.82217,"elev":878},{"lat":47.19056,"lon":11.85778,"elev":625},{"lat":47.16367,"lon":11.74311,"elev":1286},{"lat":47.20592,"lon":11.8189,"elev":1394},{"lat":47.18263,"lon":11.81048,"elev":1625},{"lat":47.16215,"lon":11.80757,"elev":1767},{"lat":47.17596,"lon":11.81604,"elev":1993},{"lat":47.18301,"lon":11.74555,"elev":2115},{"lat":47.13656,"lon":11.8705,"elev":1968}]},"obertauern":{"slug":"obertauern","tz":"Europe/Vienna","lat":47.2535,"lon":13.555,"avalanche":{"source":"at-05","regionIds":["AT-05-04","AT-05-02"]},"model":"best_match","points":[{"lat":47.2508753,"lon":13.5455146,"elev":1670},{"lat":47.2409598,"lon":13.5721693,"elev":1631},{"lat":47.2416731,"lon":13.5708459,"elev":1638},{"lat":47.2585245,"lon":13.5649739,"elev":1789},{"lat":47.2646138,"lon":13.5636126,"elev":1807},{"lat":47.2616242,"lon":13.545304,"elev":1944},{"lat":47.2392748,"lon":13.5480593,"elev":2313},{"lat":47.2705601,"lon":13.546757,"elev":2208},{"lat":47.2709451,"lon":13.5470638,"elev":2203},{"lat":47.2403606,"lon":13.5335425,"elev":2192}]},"paradiski":{"slug":"paradiski","tz":"Europe/Paris","lat":45.535,"lon":6.775,"avalanche":{"source":"meteofrance","regionIds":["FR-06","FR-10"]},"model":"best_match","points":[{"lat":45.59468,"lon":6.86445,"elev":1200},{"lat":45.45622,"lon":6.69313,"elev":1244},{"lat":45.55933,"lon":6.73759,"elev":1250},{"lat":45.55072,"lon":6.7635,"elev":1610},{"lat":45.57198,"lon":6.77903,"elev":1707},{"lat":45.56947,"lon":6.82809,"elev":2120},{"lat":45.55166,"lon":6.84748,"elev":3210},{"lat":45.50529,"lon":6.6772,"elev":1990},{"lat":45.50661,"lon":6.70288,"elev":2060},{"lat":45.49402,"lon":6.73419,"elev":2719}]},"portes-du-soleil":{"slug":"portes-du-soleil","tz":"Europe/Paris","lat":46.2275,"lon":6.7625,"avalanche":{"source":["meteofrance","slf"],"regionIds":["FR-01","CH-1312","CH-1311"]},"model":"best_match","points":[{"lat":46.18355,"lon":6.70353,"elev":966},{"lat":46.15678,"lon":6.66828,"elev":1168},{"lat":46.14768,"lon":6.72254,"elev":1944},{"lat":46.19424,"lon":6.77661,"elev":1903},{"lat":46.1916,"lon":6.81515,"elev":2245},{"lat":46.21378,"lon":6.76098,"elev":1213},{"lat":46.26669,"lon":6.8424,"elev":1209},{"lat":46.23669,"lon":6.85812,"elev":1315},{"lat":46.17498,"lon":6.87121,"elev":1034},{"lat":46.19932,"lon":6.84102,"elev":2134}]},"ski-arlberg":{"slug":"ski-arlberg","tz":"Europe/Vienna","lat":47.187,"lon":10.187,"avalanche":{"source":["euregio","at-08"],"regionIds":["AT-07-07","AT-07-10","AT-08-03-01","AT-08-03-02","AT-08-04","AT-08-02"]},"model":"best_match","points":[{"lat":47.12814,"lon":10.26298,"elev":1320},{"lat":47.13083,"lon":10.23075,"elev":2086},{"lat":47.15757,"lon":10.21301,"elev":2811},{"lat":47.10501,"lon":10.26775,"elev":2031},{"lat":47.13774,"lon":10.15998,"elev":1405},{"lat":47.1681,"lon":10.16456,"elev":1724},{"lat":47.16178,"lon":10.18494,"elev":2420},{"lat":47.20798,"lon":10.14243,"elev":1460},{"lat":47.20237,"lon":10.16633,"elev":2350},{"lat":47.26002,"lon":10.1757,"elev":1518}]},"skicircus-saalbach":{"slug":"skicircus-saalbach","tz":"Europe/Vienna","lat":47.4175,"lon":12.63,"avalanche":{"source":["at-05","euregio"],"regionIds":["AT-05-14","AT-05-18","AT-07-18"]},"model":"best_match","points":[{"lat":47.43954,"lon":12.7331,"elev":822},{"lat":47.40208,"lon":12.70254,"elev":1911},{"lat":47.46724,"lon":12.55113,"elev":839},{"lat":47.42746,"lon":12.54448,"elev":2020},{"lat":47.3903,"lon":12.63528,"elev":997},{"lat":47.36455,"lon":12.62328,"elev":2096},{"lat":47.40996,"lon":12.65341,"elev":1794},{"lat":47.37544,"lon":12.58927,"elev":1060},{"lat":47.36012,"lon":12.56946,"elev":1984},{"lat":47.39705,"lon":12.55045,"elev":1920}]},"skiwelt":{"slug":"skiwelt","tz":"Europe/Vienna","lat":47.455,"lon":12.23,"avalanche":{"source":["euregio"],"regionIds":["AT-07-17-02","AT-07-06"]},"model":"best_match","points":[{"lat":47.44688,"lon":12.16252,"elev":631},{"lat":47.46532,"lon":12.20409,"elev":1818},{"lat":47.4991,"lon":12.19523,"elev":708},{"lat":47.51965,"lon":12.24689,"elev":682},{"lat":47.51292,"lon":12.32318,"elev":790},{"lat":47.48529,"lon":12.25616,"elev":1583},{"lat":47.4485,"lon":12.24711,"elev":787},{"lat":47.41987,"lon":12.24444,"elev":1795},{"lat":47.43164,"lon":12.21673,"elev":789},{"lat":47.40282,"lon":12.24987,"elev":1865}]},"soelden":{"slug":"soelden","tz":"Europe/Vienna","lat":46.945,"lon":10.97,"avalanche":{"source":"euregio","regionIds":["AT-07-20"]},"model":"best_match","points":[{"lat":46.9725038,"lon":11.0086824,"elev":1362},{"lat":46.9599985,"lon":11.0094183,"elev":1363},{"lat":46.9635625,"lon":11.0039828,"elev":1470},{"lat":46.9749724,"lon":10.9897889,"elev":1938},{"lat":46.9752626,"lon":10.9759819,"elev":2283},{"lat":46.9509576,"lon":10.9879864,"elev":2175},{"lat":46.9552247,"lon":10.9403944,"elev":2672},{"lat":46.9424686,"lon":10.9671931,"elev":3040},{"lat":46.9258642,"lon":10.9295067,"elev":3250},{"lat":46.9205866,"lon":10.9185388,"elev":3249}]},"tignes-val-disere":{"slug":"tignes-val-disere","tz":"Europe/Paris","lat":45.4595,"lon":6.9635,"avalanche":{"source":"meteofrance","regionIds":["FR-06","FR-10","FR-11"]},"model":"best_match","points":[{"lat":45.50624,"lon":6.92115,"elev":1560},{"lat":45.46823,"lon":6.90723,"elev":2088},{"lat":45.45196,"lon":6.8989,"elev":2111},{"lat":45.4239,"lon":6.89186,"elev":3032},{"lat":45.48451,"lon":6.88872,"elev":2728},{"lat":45.44672,"lon":6.97622,"elev":1835},{"lat":45.44298,"lon":6.95149,"elev":2689},{"lat":45.43214,"lon":6.99383,"elev":2551},{"lat":45.45036,"lon":7.01157,"elev":1944},{"lat":45.42204,"lon":7.06031,"elev":3121}]},"verbier-4-vallees":{"slug":"verbier-4-vallees","tz":"Europe/Zurich","lat":46.13,"lon":7.3,"avalanche":{"source":"slf","regionIds":["CH-4115","CH-4122","CH-4113"]},"model":"meteoswiss_icon_ch1","points":[{"lat":46.07868,"lon":7.21471,"elev":824},{"lat":46.09348,"lon":7.23379,"elev":1531},{"lat":46.0911,"lon":7.25266,"elev":2190},{"lat":46.08006,"lon":7.31835,"elev":3290},{"lat":46.12278,"lon":7.21989,"elev":2334},{"lat":46.14481,"lon":7.23312,"elev":1528},{"lat":46.06039,"lon":7.19639,"elev":1648},{"lat":46.17982,"lon":7.29117,"elev":1391},{"lat":46.13531,"lon":7.31576,"elev":1735},{"lat":46.18032,"lon":7.36607,"elev":2115}]},"zell-am-see-kaprun":{"slug":"zell-am-see-kaprun","tz":"Europe/Vienna","lat":47.2775,"lon":12.745,"avalanche":{"source":"at-05","regionIds":["AT-05-10","AT-05-14"]},"model":"best_match","points":[{"lat":47.3,"lon":12.7884,"elev":766},{"lat":47.27374,"lon":12.75667,"elev":768},{"lat":47.22898,"lon":12.72597,"elev":911},{"lat":47.25792,"lon":12.71518,"elev":1570},{"lat":47.32423,"lon":12.73688,"elev":1901},{"lat":47.21986,"lon":12.69876,"elev":1976},{"lat":47.20917,"lon":12.68959,"elev":2453},{"lat":47.32884,"lon":12.73845,"elev":1955},{"lat":47.20355,"lon":12.67722,"elev":2678},{"lat":47.18924,"lon":12.68517,"elev":3029}]},"zermatt-cervinia":{"slug":"zermatt-cervinia","tz":"Europe/Zurich","lat":45.955,"lon":7.705,"avalanche":{"source":["slf","aineva"],"regionIds":["CH-4222","CH-4224","IT-23-AO-20","IT-23-AO-24"]},"model":"best_match","points":[{"lat":46.0146,"lon":7.7427,"elev":1620},{"lat":46.0174,"lon":7.7699,"elev":2283},{"lat":46.0215,"lon":7.7971,"elev":3103},{"lat":45.98332,"lon":7.7822,"elev":3089},{"lat":46.0015,"lon":7.7321,"elev":1864},{"lat":45.9923,"lon":7.7092,"elev":2583},{"lat":45.9716,"lon":7.7215,"elev":2939},{"lat":45.9344,"lon":7.7075,"elev":3480},{"lat":45.9341,"lon":7.6336,"elev":2050},{"lat":45.8882,"lon":7.624,"elev":1559}]}};
for (const a of Object.values(COND_AREAS)) a.treeline = SnowRules.TREELINE[a.slug] || 2000;
// ---- end conditions ----
// Off-piste conditions per area (plan §5.2, §7; sources: docs/next-update/B/sources.md): the area's avalanche bulletins
// (CAAMLv6, parsed and cut to the area's regions), the weather history and forecast at the area's weather sample points (one
// Open-Meteo request, same points and model as `weather`, 4 days back for new snow, the night's minimum, yesterday's maximum,
// wind and rain) and the snow-quality-by-aspect-and-time tables. Kept 30 minutes per area; each feed URL is fetched at most
// once per 30 minutes whichever area asks (Campiglio and Arlberg share the Euregio file), with a unique User-Agent (Euregio's
// fair-use policy). No database. The phone decides whether a bulletin is current (Avalanche.assess) with its own clock: this
// only collects. A source that fails is reported in `sources` and its regions then have no bulletin (no off-piste content).
const COND_EVERY = 30 * 60e3, COND_RETRY = 60e3, COND_STALE = 6 * 3600e3, condCache = new Map(), feedCache = new Map();
const tmo = ms => (AbortSignal.timeout ? { signal: AbortSignal.timeout(ms) } : {});
async function feed(url) {
  const c = feedCache.get(url);
  if (c && Date.now() - c.at < (c.err ? COND_RETRY : COND_EVERY)) { if (c.err) throw new Error(c.err); return c.json; }
  try {
    const r = await fetch(url, { headers: { 'User-Agent': Avalanche.UA, Accept: 'application/json' }, ...tmo(10000) });
    const json = r.status === 404 ? { bulletins: [] } : r.ok ? await r.json() : null;   // 404: a dated file not published yet
    if (!json) throw new Error(new URL(url).hostname + ' ' + r.status);
    feedCache.set(url, { at: Date.now(), json }); return json;
  } catch (e) { feedCache.set(url, { at: Date.now(), err: e.message }); throw e; }
}
// Areas added through the database (a `regions` row, no redeploy): their region.json (regions.region_json) carries the
// weather sample points and the avalanche regions. The copies above (WX_AREAS, COND_AREAS, from region.json at deploy time)
// stay first for the areas they list, so those answer exactly as before. Rows are read at most every 10 minutes per area;
// if the database can't be read, the last row read is used (none: the area has no weather / conditions, 404).
const DB_AREA_EVERY = 10 * 60e3, DB_SLUG = /^[a-z0-9_][a-z0-9-]{1,62}$/, dbAreaCache = new Map();
async function dbArea(region) {
  if (!DB_SLUG.test(region)) return null;
  const c = dbAreaCache.get(region);
  if (c && Date.now() - c.at < DB_AREA_EVERY) return c.row;
  try {
    const row = await one(`select r.region_json as region, r.timezone as tz from regions r where r.slug = $1`, [region]);
    dbAreaCache.set(region, { at: Date.now(), row });
    return row;
  } catch (e) { console.error('area row', region, e.message); return c ? c.row : null; }
}
const inRange = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
function dbPoints(w) {
  const P = w && Array.isArray(w.points) ? w.points : null;
  if (!P || P.length < 2 || P.length > 12) return null;
  if (!P.every(p => p && inRange(p.lat, -90, 90) && inRange(p.lon, -180, 180) && inRange(p.elev, -500, 9000))) return null;
  return P.map(p => ({ name: String(p.name || '').slice(0, 120), role: String(p.role || '').slice(0, 120), lat: p.lat, lon: p.lon, elev: Math.round(p.elev) }));
}
const dbModel = w => (w && typeof w.model === 'string' && Object.hasOwn(WxPoint.CHAIN, w.model)) ? w.model : 'best_match';
function wxFromDb(slug, row) {
  const w = row && row.region && row.region.weather, points = dbPoints(w);
  if (!points) return null;
  return { slug, model: dbModel(w), ...(inRange(w.band, 0, 5000) ? { band: w.band } : {}), ...(inRange(w.vz, 0, 5000) ? { vz: w.vz } : {}), points };
}
function condFromDb(slug, row) {
  const r = row && row.region, av = r && r.avalanche, points = r && dbPoints(r.weather);
  if (!points || !av || !Array.isArray(av.regionIds) || !av.regionIds.length || av.regionIds.length > 20) return null;
  if (!av.regionIds.every(id => typeof id === 'string' && /^[A-Z]{2}(-[A-Za-z0-9]{1,8}){0,4}$/.test(id))) return null;
  const src = Avalanche.srcList(av.source);
  if (!src.length || !src.every(k => typeof k === 'string' && Object.hasOwn(Avalanche.SOURCES, k))) return null;
  if (!av.regionIds.every(id => Avalanche.sourceFor(av, id))) return null;   // every region ID owned by one of the listed sources
  const tz = (typeof r.tz === 'string' && r.tz) || row.tz, o = r.origin || {};
  if (!tz || !inRange(o.lat, -90, 90) || !inRange(o.lon, -180, 180)) return null;
  return { slug, tz, lat: o.lat, lon: o.lon, avalanche: { source: av.source, regionIds: av.regionIds }, model: dbModel(r.weather),
    points: points.map(p => ({ lat: p.lat, lon: p.lon, elev: p.elev })), treeline: SnowRules.TREELINE[slug] || 2000 };
}
async function condBrief(region) {
  const A = Object.hasOwn(COND_AREAS, region) ? COND_AREAS[region] : condFromDb(region, await dbArea(region));
  if (!A) throw new Bad('No conditions for this area', 404);
  const c = condCache.get(region) || { at: 0, body: null, tried: 0, p: null };
  condCache.set(region, c);
  if (c.body && Date.now() - c.at < COND_EVERY) return c;
  if (!c.p && Date.now() - c.tried > COND_RETRY) {
    c.tried = Date.now();
    c.p = (async () => {
      const now = Date.now(), ids = A.avalanche.regionIds, sources = [], lists = [];
      await Promise.all(Avalanche.srcList(A.avalanche.source).map(async key => {
        // only the region IDs this source owns (an ID no listed source owns gets no bulletin: fail closed)
        const own = Avalanche.idsFor(A.avalanche, key), urls = Avalanche.SOURCES[key].urls(now, A.tz, own), got = await Promise.allSettled(urls.map(feed));
        const okd = got.filter(g => g.status === 'fulfilled');
        for (const g of okd) { try { lists.push(Avalanche.parse(g.value, key, own)); } catch (e) { /* malformed file: as if missing */ } }
        sources.push(okd.length ? { key, ok: true, at: now } : { key, ok: false, at: now, error: String((got[0] && got[0].reason && got[0].reason.message) || 'unavailable').slice(0, 120) });
      }));
      let H = null;
      try {
        const r = await fetch(SnowRules.wxUrl(A), { headers: { 'User-Agent': 'SkiTrip (conditions)' }, ...tmo(10000) });
        if (!r.ok) throw new Error('open-meteo ' + r.status);
        H = SnowRules.wxBuild(await r.json(), A, { now });
        sources.push({ key: 'open-meteo', ok: true, at: now });
      } catch (e) { sources.push({ key: 'open-meteo', ok: false, at: now, error: String(e.message).slice(0, 120) }); }
      sources.sort((a, b) => a.key < b.key ? -1 : 1);
      return Avalanche.brief(A, Avalanche.merge(lists), H, sources, now, SnowRules);
    })().then(B => {
      // a run where every bulletin feed failed doesn't replace a good brief (the phone still checks every bulletin's time)
      if (B.sources.some(x => x.ok && x.key !== 'open-meteo') || !c.body) { c.body = B; c.at = B.at; }
    }, e => console.error('conditions', region, e.message)).finally(() => { c.p = null; });
  }
  if (c.p) await c.p;
  if (c.body && Date.now() - c.at < COND_STALE) return c;
  throw new Bad('Conditions are unavailable right now', 503);
}
const condCacheHeader = c => ({ 'Cache-Control': `public, max-age=${Math.max(30, Math.round((COND_EVERY - (Date.now() - c.at)) / 1000))}` });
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
  async weather(b) { return (await wxProfile((b && str(b.region, 64, 'region')) || '')).body; },
  async conditions(b) { return (await condBrief((b && str(b.region, 64, 'region')) || '')).body; },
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
      [`delete from member_locations where profile_id = $1`, [me.id]],
      [`delete from member_location_history where profile_id = $1`, [me.id]],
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
    // Advanced Plus replaced Expert (migration 015). Older app builds still send 'expert': refused, and they fall back to 'advanced'.
    const skill = b.skill == null ? null : SKILLS.includes(b.skill) ? b.skill : (() => { throw new Bad('bad skill'); })();
    await sql(`update profiles set display_name = coalesce($2, display_name), default_gear = coalesce($3, default_gear) where id = $1`, [me.id, name, gear]);
    if (gear || skill) {
      try { await sql(`update trip_members set gear = coalesce($2, gear), skill = coalesce($3, skill) where profile_id = $1`, [me.id, gear, skill]); }
      catch (e) {   // until 015 is applied the database's check still lists 'expert', not 'advanced_plus': say so, so the app saves 'advanced'
        if (/skill_check/.test(e.message)) throw new Bad('bad skill: advanced_plus needs migration 015');
        throw e;
      }
    }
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

  // Leave a group: your membership, your "going" marks and your shared locations in it go; plan items you added stay.
  // An owner hands the group to the signed-in member who joined first. The last signed-in member deletes it instead.
  async leave_trip(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    const next = await one(`select x.profile_id as id from trip_members x join profiles p on p.id = x.profile_id
      where x.trip_id = $1 and x.profile_id <> $2 and p.auth_user_id is not null order by x.joined_at, x.profile_id limit 1`, [trip.id, me.id]);
    if (!next) throw new Bad('You\'re the only one signed in to this group. Delete the group instead.', 409);
    await tx([
      ...(trip.role === 'owner' ? [[`update trip_members set role = 'owner' where trip_id = $1 and profile_id = $2`, [trip.id, next.id]]] : []),
      [`delete from plan_item_people pp using plan_items i where i.id = pp.plan_item_id and i.trip_id = $1 and pp.profile_id = $2`, [trip.id, me.id]],
      [`delete from member_locations where trip_id = $1 and profile_id = $2`, [trip.id, me.id]],
      [`delete from member_location_history where trip_id = $1 and profile_id = $2`, [trip.id, me.id]],
      [`delete from trip_members where trip_id = $1 and profile_id = $2`, [trip.id, me.id]],
    ]);
    return { ok: true };
  },

  // Delete a group for everyone (owner only, typed confirmation): the plan, reservations, pins, polls and shared
  // locations go with it (ON DELETE CASCADE). Placeholder names nobody claimed, that were only in this group, go too.
  async delete_trip(b, user, me) {
    if (b.confirm !== 'DELETE') throw new Bad('Confirm first');
    const trip = await tripOf(me, b.trip_id);
    const ok = await one(CAN_DELETE, [trip.id, me.id]);
    if (!ok || !ok.ok) throw new Bad('Only the group\'s owner can delete it. You can leave it instead.', 403);
    const ph = (await many(`select p.id from trip_members m join profiles p on p.id = m.profile_id where m.trip_id = $1 and p.auth_user_id is null`, [trip.id])).map(x => x.id);
    await tx([
      [`delete from trips where id = $1`, [trip.id]],
      [DROP_PLACEHOLDERS, [uuids(ph)]],
    ]);
    return { ok: true };
  },

  // Take a name nobody has claimed (e.g. "Rider 4" from before sign-in) off the group, so the group is the people really
  // in it. Same people as delete_trip may do it. Their "going" marks in the group go; plan items they added stay.
  async remove_placeholder(b, user, me) {
    const trip = await tripOf(me, b.trip_id);
    const ok = await one(CAN_DELETE, [trip.id, me.id]);
    if (!ok || !ok.ok) throw new Bad('Only the group\'s owner can remove names', 403);
    if (!UUID.test(b.profile_id || '')) throw new Bad('Pick a name');
    const ph = await one(`select p.id from trip_members m join profiles p on p.id = m.profile_id
      where m.trip_id = $1 and m.profile_id = $2 and p.auth_user_id is null and m.role <> 'owner'`, [trip.id, b.profile_id]);
    if (!ph) throw new Bad('That name has signed in, is the group\'s owner, or isn\'t in this group', 409);
    await tx([
      [`delete from plan_item_people pp using plan_items i where i.id = pp.plan_item_id and i.trip_id = $1 and pp.profile_id = $2`, [trip.id, ph.id]],
      [`delete from trip_members where trip_id = $1 and profile_id = $2`, [trip.id, ph.id]],
      [DROP_PLACEHOLDERS, [uuids([ph.id])]],
    ]);
    return { ok: true };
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
    trip.can_delete = !!((await one(CAN_DELETE, [trip.id, me.id])) || {}).ok;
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
    // how many people the table is booked for (lunch, dinner, après); empty = not said
    // an app from before this field doesn't send it: an edit from there keeps the stored number
    const sent = Object.hasOwn(it, 'party_size');
    const ps = SEATED.has(it.kind) && it.party_size != null && it.party_size !== '' ? Number(it.party_size) : null;
    if (ps != null && !(Number.isInteger(ps) && ps >= 1 && ps <= 200)) throw new Bad('Booked for: a number of people from 1 to 200');
    let row;
    if (it.id) {
      await itemOf(trip, it.id);
      row = await write1(`t as (update plan_items set day = $3, start_time = $4, end_time = $5, kind = $6, title = $7, place_id = $8, notes = $9, route = $10::jsonb,
                       party_size = case when $12::boolean then $11::smallint else party_size end where id = $1 and trip_id = $2 returning id)`,
                       [it.id, trip.id, it.day, st, et, it.kind, title, place, notes, route, ps, sent]);
    } else {
      row = await write1(`ins as (
          insert into plan_items (trip_id, day, start_time, end_time, kind, title, place_id, notes, route, created_by, party_size, sort_order)
          values ($1, $2::date, $3::time, $4::time, $5, $6, $7::uuid, $8, $9::jsonb, $10::uuid, $11::smallint,
                  (select coalesce(max(sort_order), 0) + 1 from plan_items where trip_id = $1 and day = $2::date))
          returning id),
        t as (insert into plan_item_people (plan_item_id, profile_id, status) select id, $10::uuid, 'going' from ins returning plan_item_id as id)`,
        [trip.id, it.day, st, et, it.kind, title, place, notes, route, me.id, ps]);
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
      const qs = new URL(request.url).searchParams;
      // GET ?action=weather&region=<slug>: the same profile as POST {action:'weather', region}, cacheable until it is refreshed
      if (qs.get('action') === 'weather') {
        try { const c = await wxProfile(str(qs.get('region'), 64, 'region') || ''); return json(c.body, 200, origin, wxCacheHeader(c)); }
        catch (e) { if (e instanceof Bad) return json({ error: e.message }, e.status, origin); console.error(e); return json({ error: 'Server error' }, 500, origin); }
      }
      // GET ?action=conditions&region=<slug>: the same brief as POST {action:'conditions', region}, cacheable until it is refreshed
      if (qs.get('action') === 'conditions') {
        try { const c = await condBrief(str(qs.get('region'), 64, 'region') || ''); return json(c.body, 200, origin, condCacheHeader(c)); }
        catch (e) { if (e instanceof Bad) return json({ error: e.message }, e.status, origin); console.error(e); return json({ error: 'Server error' }, 500, origin); }
      }
      // GET ?action=regions: the same area list as POST {action:'regions'}, cacheable
      if (qs.get('action') === 'regions') {
        try { if (!SQL_URL) throw new Error('DATABASE_URL missing'); return json(await PUBLIC.regions({}), 200, origin, CATALOGUE_CACHE); }
        catch (e) { console.error(e); return json({ error: 'Server error' }, 500, origin); }
      }
      return json({ ok: true, service: 'skitrip trip api' }, 200, origin);
    }
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405, origin);
    try {
      const raw = await request.text();
      if (raw.length > 20000) throw new Bad('Request too large', 413);
      const b = JSON.parse(raw || '{}');
      if (!SQL_URL && b.action !== 'weather' && b.action !== 'conditions') throw new Error('DATABASE_URL missing');   // weather and conditions need no database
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
