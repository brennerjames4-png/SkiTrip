// SkiTrip trip API: a Neon Function (slug "tripapi") between the map page / iOS app and Postgres + Neon Auth.
// No dependencies: Postgres via Neon's SQL-over-HTTP endpoint, auth via Neon Auth (Managed Better Auth) server-to-server.
//
// Sign-in (email one-time code) goes through this function, because Safari blocks Neon Auth's cross-site cookie on the
// github.io page. The function keeps the signed session cookie value and hands it to the client as an opaque token; the
// client sends it back as `Authorization: Bearer <token>` and the function checks it with Neon Auth (cached briefly).
//
// POST JSON {action, ...}. Public: regions (also GET ?action=regions, cacheable 5 min), lift_status {region?} (live lifts and slopes; Campiglio from ski.it),
//   weather {region} (also GET ?action=weather&region=<slug>, cacheable: the area's weather profile, see wxpoint.js), auth_send {email}, auth_verify {email, otp}, auth_password (example.com test accounts).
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
const SEATED = new Set(['lunch', 'dinner', 'apres']);
const SKILLS = ['beginner', 'intermediate', 'advanced', 'advanced_plus'];   // trip_members.skill (migration 015)   // plan items that can say how many people the table is booked for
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
const WX_AREAS = {"campiglio-dolomiti":{"slug":"campiglio-dolomiti","model":"meteoswiss_icon_ch1","points":[{"name":"Pinzolo (Pinzolo–Prà Rodont base)","role":"valley, south (Val Rendena)","lat":46.16352,"lon":10.7657,"elev":787},{"name":"Doss del Sabion (Prà Rodont–Doss del Sabion top)","role":"top, Pinzolo side","lat":46.16736,"lon":10.8063,"elev":2100},{"name":"Madonna di Campiglio (Spinale Express base)","role":"village base, centre","lat":46.22841,"lon":10.82942,"elev":1510},{"name":"Spinale top (Spinale Express top)","role":"top, east of Campiglio","lat":46.22324,"lon":10.84778,"elev":2098},{"name":"Passo Grostè (Grostè 2 express top)","role":"highest top, Brenta side (east)","lat":46.21511,"lon":10.90089,"elev":2444},{"name":"Pradalago top (Pradalago gondola top)","role":"top, west/north of Campiglio","lat":46.24724,"lon":10.81298,"elev":2110},{"name":"Monte Vigo (Vigo chair top)","role":"top, Folgarida–Marilleva ridge","lat":46.27554,"lon":10.82774,"elev":2167},{"name":"Folgarida (Folgarida gondola base)","role":"village base, Val di Sole side (north-east)","lat":46.30331,"lon":10.8589,"elev":1302},{"name":"Marilleva 1400 (Panciana gondola base)","role":"village base, Val di Sole side (north-west)","lat":46.30195,"lon":10.8121,"elev":1445},{"name":"Daolasa (Daolasa 1 gondola base)","role":"valley floor, Val di Sole","lat":46.31918,"lon":10.8362,"elev":814}]},"les-3-vallees":{"slug":"les-3-vallees","model":"best_match","points":[{"name":"Le Praz (Praz gondola base)","role":"low village, Courchevel valley","lat":45.43164,"lon":6.61924,"elev":1261},{"name":"Courchevel 1850 (Verdons base)","role":"village, Courchevel 1850","lat":45.41479,"lon":6.63308,"elev":1784},{"name":"La Saulire (Saulire gondola top, Courchevel)","role":"top, ridge Courchevel/Méribel","lat":45.38343,"lon":6.6105,"elev":2698},{"name":"Méribel centre (Saulire 1 base)","role":"village, Méribel valley","lat":45.39142,"lon":6.56711,"elev":1445},{"name":"Méribel-Mottaret (Pas du Lac 1 base)","role":"village, upper Méribel valley","lat":45.37213,"lon":6.58009,"elev":1689},{"name":"Saint-Martin-de-Belleville (Saint-Martin 1 base)","role":"village, Belleville valley (west)","lat":45.3767,"lon":6.50456,"elev":1427},{"name":"Les Menuires (Croisette base)","role":"village, Belleville valley","lat":45.31938,"lon":6.5349,"elev":1710},{"name":"Val Thorens (Péclet base)","role":"high village, Belleville valley head","lat":45.29546,"lon":6.57589,"elev":2241},{"name":"Cime Caron (Cime Caron top)","role":"highest top, Val Thorens","lat":45.26387,"lon":6.56029,"elev":3186},{"name":"Brides-les-Bains (Olympe 1 base)","role":"lowest village, mouth of the Méribel valley (Tarentaise side)","lat":45.45049,"lon":6.56572,"elev":612}]},"livigno":{"slug":"livigno","model":"best_match","points":[{"name":"Livigno centre (Livigno Centro–Tagliede base)","role":"valley floor, town centre","lat":46.54343,"lon":10.1366,"elev":1817},{"name":"San Rocco (Carosello 3000 I base)","role":"valley floor, south end of town","lat":46.5207,"lon":10.12246,"elev":1880},{"name":"Carosello mid (Carosello 3000 I top)","role":"mid station, Carosello (west) side","lat":46.51946,"lon":10.11009,"elev":2234},{"name":"Carosello 3000 (Carosello 3000 II top)","role":"top, Carosello side","lat":46.51691,"lon":10.08796,"elev":2750},{"name":"Federia (Federia chair base)","role":"back valley (Val Federia), west","lat":46.51203,"lon":10.07281,"elev":2461},{"name":"Tagliede–Costaccia top","role":"mid, Sitas side (north-west)","lat":46.54305,"lon":10.11756,"elev":2358},{"name":"Fontane Vetta top","role":"top, Sitas side","lat":46.52985,"lon":10.09398,"elev":2699},{"name":"Mottolino top (Mottolino gondola top)","role":"top, Mottolino (east) side","lat":46.52807,"lon":10.16272,"elev":2402},{"name":"Monte della Neve (Valfin chair top)","role":"highest top, Mottolino side","lat":46.51035,"lon":10.15182,"elev":2708},{"name":"Trepalle (Trepalle chair base)","role":"east valley (Trepalle)","lat":46.52883,"lon":10.17316,"elev":2123}]},"ski-arlberg":{"slug":"ski-arlberg","model":"best_match","points":[{"name":"St. Anton (Galzigbahn base)","role":"valley, St. Anton (east)","lat":47.12814,"lon":10.26298,"elev":1320},{"name":"Galzig top","role":"mid/top, St. Anton","lat":47.13083,"lon":10.23075,"elev":2086},{"name":"Valluga (Vallugabahn II top)","role":"highest top","lat":47.15757,"lon":10.21301,"elev":2811},{"name":"Rendl (Rendlbahn top)","role":"top, Rendl (south side of St. Anton)","lat":47.10501,"lon":10.26775,"elev":2031},{"name":"Stuben (Albonabahn I base)","role":"valley, Stuben (west)","lat":47.13774,"lon":10.15998,"elev":1405},{"name":"Zürs (Trittkopfbahn I base)","role":"village, Zürs (Flexen pass)","lat":47.1681,"lon":10.16456,"elev":1724},{"name":"Trittkopf (Trittkopfbahn II top)","role":"top, Zürs","lat":47.16178,"lon":10.18494,"elev":2420},{"name":"Lech (Rüfikopfbahn I base)","role":"valley, Lech (north)","lat":47.20798,"lon":10.14243,"elev":1460},{"name":"Rüfikopf top (Rüfikopfbahn I top)","role":"top, Lech","lat":47.20237,"lon":10.16633,"elev":2350},{"name":"Warth (Steffisalp-Express base)","role":"village, Warth (far north)","lat":47.26002,"lon":10.1757,"elev":1518}]},"tignes-val-disere":{"slug":"tignes-val-disere","model":"best_match","points":[{"name":"Les Brévières (Brévières gondola base)","role":"lowest village, Tignes (north)","lat":45.50624,"lon":6.92115,"elev":1560},{"name":"Tignes Le Lac (Tovière base)","role":"village, Tignes Le Lac","lat":45.46823,"lon":6.90723,"elev":2088},{"name":"Val Claret (Funiculaire Perce-Neige base)","role":"village, Val Claret","lat":45.45196,"lon":6.8989,"elev":2111},{"name":"Grande Motte (Funiculaire Perce-Neige top)","role":"glacier top, Tignes (south-west)","lat":45.4239,"lon":6.89186,"elev":3032},{"name":"Aiguille Percée (chair top)","role":"top, Tignes north-west side","lat":45.48451,"lon":6.88872,"elev":2728},{"name":"Val d'Isère centre (L'Olympique base)","role":"village, Val d'Isère","lat":45.44672,"lon":6.97622,"elev":1835},{"name":"Bellevarde (L'Olympique top)","role":"top, between the two resorts","lat":45.44298,"lon":6.95149,"elev":2689},{"name":"Solaise (Solaise gondola top)","role":"top, Val d'Isère south-east","lat":45.43214,"lon":6.99383,"elev":2551},{"name":"Le Fornet (Le Fornet cable car base)","role":"hamlet, upper Isère valley (east)","lat":45.45036,"lon":7.01157,"elev":1944},{"name":"Pissaillas (Cascade chair top)","role":"highest top, Pissaillas glacier (far east)","lat":45.42204,"lon":7.06031,"elev":3121}]}};
// ---- end wxpoint.js ----
// Weather profile per area: one Open-Meteo request for all of the area's sample points (no key: free, non-commercial,
// CC BY 4.0, "Weather data by Open-Meteo.com"), kept 15 minutes per area. Only the area's fixed points are sent; the phone
// never sends its position (it works out its own point from the profile). A failed read is retried after a minute; until
// then, and while it fails, the last profile is served for up to 3 hours.
const WX_EVERY = 15 * 60e3, WX_RETRY = 60e3, WX_STALE = 3 * 3600e3, wxCache = new Map();
async function wxProfile(region) {
  const A = Object.hasOwn(WX_AREAS, region) ? WX_AREAS[region] : null;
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
const LIVE_EVERY = 10 * 60e3;   // at most one read per area per 10 minutes, failed reads included
const PUBLIC = {
  async weather(b) { return (await wxProfile((b && str(b.region, 64, 'region')) || '')).body; },
  async lift_status(b) {
    const region = (b && str(b.region, 64, 'region')) || 'campiglio-dolomiti', src = LIVE_SOURCES[region];
    if (!src) throw new Bad('No live status for this area yet', 404);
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
      if (!SQL_URL && b.action !== 'weather') throw new Error('DATABASE_URL missing');   // weather needs no database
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
