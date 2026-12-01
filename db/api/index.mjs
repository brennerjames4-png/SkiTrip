// SkiTrip trip API: a Neon Function (slug "tripapi") between the map page / iOS app and Postgres + Neon Auth.
// No dependencies: Postgres via Neon's SQL-over-HTTP endpoint, auth via Neon Auth (Managed Better Auth) server-to-server.
//
// Sign-in (email one-time code) goes through this function, because Safari blocks Neon Auth's cross-site cookie on the
// github.io page. The function keeps the signed session cookie value and hands it to the client as an opaque token; the
// client sends it back as `Authorization: Bearer <token>` and the function checks it with Neon Auth (cached briefly).
//
// POST JSON {action, ...}. Public: regions, auth_send {email}, auth_verify {email, otp}, auth_password (example.com test accounts).
// Signed in: auth_signout, delete_account {confirm:'DELETE'}, me, update_me {name?, gear?, skill?}, create_trip {region, name, start_date?, end_date?},
//   join_trip {code}, claim_member {trip_id, profile_id}, load {trip_id},
//   save_item {trip_id, item}, delete_item {trip_id, id}, rsvp {trip_id, id, status},
//   set_sharing {trip_id, on}, share_location {trip_id, points[]}, location_status {trip_id},
//   strava_status, strava_start {platform, redirect?, mobile?}, strava_connect {code, state, scope?}, strava_disconnect,
//   strava_upload {track_id, file (base64), data_type, name?, description?, stats?}, strava_upload_status {track_id?}.
// Groups are trips (one group per trip). Invite codes are only for joining; plans need membership.
// Strava: set STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET (optional STRAVA_REDIRECT_URI) on the function. Tokens stay in
// strava_connections; the app never sees them.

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

// ---------- Strava (connect + upload ski days; tokens never leave this function) ----------
const STRAVA = 'https://www.strava.com';
const sv = () => ({ id: process.env.STRAVA_CLIENT_ID || '', secret: process.env.STRAVA_CLIENT_SECRET || '' });
const stravaOn = () => !!(sv().id && sv().secret);
// Where Strava sends people back to: a small page on the site that hands the code to the website or the iPhone app.
// Strava only accepts redirects inside the app's "Authorization Callback Domain" (localhost is always allowed).
const stravaRedirects = () => [process.env.STRAVA_REDIRECT_URI || SITE + '/SkiTrip/strava-callback.html',
  'http://localhost:8765/strava-callback.html', 'http://127.0.0.1:8765/strava-callback.html'];
const TRACK = /^\d{4}-\d{2}-\d{2}(-\d{1,2})?$/;
const te = new TextEncoder();
const b64u = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function stateSig(body) {
  const k = await crypto.subtle.importKey('raw', te.encode('skitrip-strava-state:' + sv().secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(new Uint8Array(await crypto.subtle.sign('HMAC', k, te.encode(body))));
}
// OAuth state: signed, 15-minute, tied to the signed-in profile, and says whether to return to the website or the app.
async function makeState(me, pf) {
  const body = b64u(te.encode(JSON.stringify({ p: me.id, pf, x: Math.floor(Date.now() / 1000) + 900, n: b64u(crypto.getRandomValues(new Uint8Array(8))) })));
  return body + '.' + await stateSig(body);
}
async function readState(state, me) {
  const [body, sig] = String(state || '').split('.'), want = body ? await stateSig(body) : '';
  let diff = !sig || sig.length !== want.length ? 1 : 0; for (let i = 0; i < want.length; i++) diff |= (want.charCodeAt(i) ^ (sig || '').charCodeAt(i));
  if (diff) throw new Bad('That Strava sign-in link isn\'t valid. Tap Connect with Strava again.');
  const s = JSON.parse(new TextDecoder().decode(unb64u(body)));
  if (s.p !== me.id) throw new Bad('That Strava sign-in was started on another SkiTrip account.', 403);
  if (s.x < Date.now() / 1000) throw new Bad('That Strava sign-in took too long. Tap Connect with Strava again.');
  return s;
}
async function stravaFetch(path, opts = {}) {
  let r; try { r = await fetch(STRAVA + path, opts); } catch (e) { throw new Bad('Can\'t reach Strava right now. SkiTrip will try again.', 503); }
  const txt = await r.text(); let j = {}; try { j = JSON.parse(txt) || {}; } catch (e) { }
  return { r, j };
}
const stravaToken = params => stravaFetch('/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ client_id: sv().id, client_secret: sv().secret, ...params }).toString() });
const CONN = `select profile_id, athlete_id, athlete_name, scope, access_token, refresh_token, expires_at from strava_connections where profile_id = $1`;
// A usable access token, refreshed when it has under 5 minutes left (Strava tokens last 6 h; the refresh token may rotate).
async function stravaAccess(me, force = false) {
  const c = await one(CONN, [me.id]);
  if (!c) throw new Bad('Connect Strava first', 409);
  if (!force && Date.parse(c.expires_at) - Date.now() > 300000) return c;
  const { r, j } = await stravaToken({ grant_type: 'refresh_token', refresh_token: c.refresh_token });
  const dead = (r.status === 400 || r.status === 401) && JSON.stringify(j.errors || j.message || '').match(/refresh_token|RefreshToken|invalid/i);
  if (dead) { await sql(`delete from strava_connections where profile_id = $1`, [me.id]); throw new Bad('Strava access was removed. Connect Strava again.', 409); }
  if (!r.ok || !j.access_token) throw new Bad('Strava isn\'t answering. SkiTrip will try again.', 503);
  await sql(`update strava_connections set access_token = $2, refresh_token = $3, expires_at = to_timestamp($4), updated_at = now() where profile_id = $1`,
    [me.id, j.access_token, j.refresh_token || c.refresh_token, j.expires_at || Math.floor(Date.now() / 1000) + 21600]);
  return { ...c, access_token: j.access_token, refresh_token: j.refresh_token || c.refresh_token };
}
// Tell Strava to drop SkiTrip's access (new revoke endpoint, then the legacy deauthorize). Best effort.
async function stravaRevoke(c) {
  try {
    const { r } = await stravaFetch('/oauth/revoke', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + btoa(sv().id + ':' + sv().secret) },
      body: new URLSearchParams({ token: c.refresh_token, token_type_hint: 'refresh_token' }).toString() });
    if (r.ok) return true;
    const d = await stravaFetch('/oauth/deauthorize', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ access_token: c.access_token }).toString() });
    return d.r.ok;
  } catch (e) { return false; }
}
const UPL = `select track_id, to_char(day, 'YYYY-MM-DD') as day, name, sport_type, upload_id::text as upload_id, activity_id::text as activity_id, status, error,
    runs, vertical_m, distance_m, updated_at from strava_uploads`;
const uplView = u => u && ({ track_id: u.track_id, day: u.day, name: u.name, sport_type: u.sport_type, status: u.status, error: u.error,
  activity_id: u.activity_id || null, url: u.activity_id ? `${STRAVA}/activities/${u.activity_id}` : null,
  runs: u.runs, vertical_m: u.vertical_m, distance_m: u.distance_m, updated_at: u.updated_at });
// Ask Strava how an upload is doing and record the answer. "duplicate of activity N" counts as done: it's already there.
async function pollUpload(me, u) {
  if (!u.upload_id) return u;
  let c = await stravaAccess(me), { r, j } = await stravaFetch(`/api/v3/uploads/${u.upload_id}`, { headers: { Authorization: 'Bearer ' + c.access_token } });
  if (r.status === 401) { c = await stravaAccess(me, true); ({ r, j } = await stravaFetch(`/api/v3/uploads/${u.upload_id}`, { headers: { Authorization: 'Bearer ' + c.access_token } })); }
  if (r.status === 429 || r.status >= 500) return u;
  let status = 'processing', act = null, err = null;
  if (r.status === 404) { status = 'error'; err = 'Strava lost this upload. SkiTrip will send it again.'; }
  else if (j.activity_id) { status = 'ready'; act = String(j.activity_id); }
  else if (j.error) { const m = String(j.error).match(/duplicate of (?:activity )?(\d+)/i); if (m) { status = 'duplicate'; act = m[1]; } else { status = 'error'; err = String(j.error).slice(0, 300); } }
  else if (/deleted/i.test(j.status || '')) { status = 'error'; err = 'The activity was deleted on Strava.'; }
  if (status === 'processing') return u;
  return await write1(`u as (update strava_uploads set status = $3, activity_id = $4::bigint, error = $5, updated_at = now()
      where profile_id = $1 and track_id = $2 returning *), t as (${UPL.replace('from strava_uploads', 'from u')})`, [me.id, u.track_id, status, act, err]);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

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

// Live lift and slope status for the website (the iPhone app reads ski.it itself, see source/app/status.js): the lift
// company's real-time tables, parsed into the same rows as status.js, cached for 5 minutes per server instance.
const LIVE_URLS = ['https://www.ski.it/en/info-live/lift-status', 'https://www.ski.it/en/info-live/slopes'];
let liveCache = { at: 0, items: null };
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
const PUBLIC = {
  async lift_status() {
    if (!liveCache.items || Date.now() - liveCache.at > 5 * 60e3) {
      const pages = await Promise.all(LIVE_URLS.map(u => fetch(u, { headers: { 'Accept-Language': 'en', 'User-Agent': 'SkiTrip (live status)' } }).then(r => r.ok ? r.text() : '')));
      const items = pages.flatMap(liveParse);
      if (items.length >= 20) liveCache = { at: Date.now(), items };
      else if (!liveCache.items) throw new Bad('Live status is unavailable right now', 503);
    }
    return { at: liveCache.at, items: liveCache.items };
  },
  async regions() {
    return { regions: await many(`select r.slug, r.name, r.country, r.center_lat, r.center_lon, r.map_version,
        coalesce((select json_agg(json_build_object('name', a.name, 'open', a.season_open, 'close', a.season_close) order by a.name)
                  from region_areas a where a.region_id = r.id), '[]'::json) as areas
      from regions r order by r.name`) };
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
    // Strava: revoke SkiTrip's access and forget the tokens and upload records (skipped if Strava isn't set up).
    try { const sc = await one(CONN, [me.id]); if (sc) await stravaRevoke(sc);
      await tx([[`delete from strava_connections where profile_id = $1`, [me.id]], [`delete from strava_uploads where profile_id = $1`, [me.id]]]); } catch (e) { }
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
    const skill = b.skill == null ? null : ['beginner', 'intermediate', 'advanced', 'expert'].includes(b.skill) ? b.skill : (() => { throw new Bad('bad skill'); })();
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

  // ---------- Strava ----------
  async strava_status(_b, user, me) {
    if (!stravaOn()) return { configured: false, connected: false, uploads: [] };
    const c = await one(`select athlete_id::text as athlete_id, athlete_name, scope from strava_connections where profile_id = $1`, [me.id]);
    const uploads = await many(UPL + ` where profile_id = $1 order by created_at desc limit 10`, [me.id]);
    return { configured: true, connected: !!c, athlete: c ? { id: c.athlete_id, name: c.athlete_name, url: `${STRAVA}/athletes/${c.athlete_id}` } : null,
      can_upload: !!c && /activity:write/.test(c.scope), sport_type: me.gear === 'board' ? 'Snowboard' : 'AlpineSki', uploads: uploads.map(uplView) };
  },
  // Step 1 of connecting: the Strava authorize URL, with a signed state. The app opens it in a browser sheet.
  async strava_start(b, user, me) {
    if (!stravaOn()) throw new Bad('Strava isn\'t switched on for SkiTrip yet.', 503);
    const pf = b.platform === 'ios' ? 'ios' : 'web', R = stravaRedirects();
    const q = new URLSearchParams({ client_id: sv().id, redirect_uri: R.includes(b.redirect) ? b.redirect : R[0], response_type: 'code',
      approval_prompt: 'auto', scope: 'read,activity:write', state: await makeState(me, pf) });
    return { url: `${STRAVA}/oauth/${pf === 'ios' || b.mobile ? 'mobile/' : ''}authorize?${q}` };
  },
  // Step 2: the code Strava sent back to strava-callback.html. Swap it for tokens and keep them here.
  async strava_connect(b, user, me) {
    if (!stravaOn()) throw new Bad('Strava isn\'t switched on for SkiTrip yet.', 503);
    await readState(b.state, me);
    const code = str(b.code, 200, 'code'); if (!code) throw new Bad('Strava didn\'t send a sign-in code. Try again.');
    const { r, j } = await stravaToken({ grant_type: 'authorization_code', code });
    if (!r.ok || !j.access_token || !j.refresh_token || !j.athlete || !j.athlete.id) throw new Bad('Strava didn\'t accept that sign-in. Tap Connect with Strava again.');
    const scope = String(j.scope || b.scope || '').trim().split(/[\s,]+/).filter(Boolean).join(',');
    if (!/(^|,)activity:write(,|$)/.test(scope)) {
      await stravaRevoke(j);
      throw new Bad('SkiTrip needs permission to upload your activities. Connect again and leave "Upload your activities" ticked.');
    }
    const name = [j.athlete.firstname, j.athlete.lastname].filter(Boolean).join(' ').slice(0, 80) || null;
    await tx([
      [`delete from strava_connections where athlete_id = $1 and profile_id <> $2`, [String(j.athlete.id), me.id]],
      [`insert into strava_connections (profile_id, athlete_id, athlete_name, scope, access_token, refresh_token, expires_at)
         values ($1, $2::bigint, $3, $4, $5, $6, to_timestamp($7))
         on conflict (profile_id) do update set athlete_id = excluded.athlete_id, athlete_name = excluded.athlete_name, scope = excluded.scope,
           access_token = excluded.access_token, refresh_token = excluded.refresh_token, expires_at = excluded.expires_at, connected_at = now(), updated_at = now()`,
        [me.id, String(j.athlete.id), name, scope, j.access_token, j.refresh_token, j.expires_at || Math.floor(Date.now() / 1000) + 21600]],
    ]);
    return PRIVATE.strava_status(b, user, me);
  },
  async strava_disconnect(_b, user, me) {
    const c = await one(CONN, [me.id]);
    const revoked = c ? await stravaRevoke(c) : true;
    await tx([[`delete from strava_connections where profile_id = $1`, [me.id]], [`delete from strava_uploads where profile_id = $1`, [me.id]]]);
    return { ok: true, revoked };
  },
  // Send one finished ski day. Safe to call again: a day that's already on Strava isn't sent twice.
  async strava_upload(b, user, me) {
    const tid = String(b.track_id || '');
    if (!TRACK.test(tid)) throw new Bad('Bad track id');
    const prev = await one(UPL + ` where profile_id = $1 and track_id = $2`, [me.id, tid]);
    if (prev && (prev.status === 'ready' || prev.status === 'duplicate')) return { upload: uplView(prev), already: true };
    if (prev && prev.status === 'processing' && prev.upload_id) return { upload: uplView(await pollUpload(me, prev)) };
    const dt = b.data_type === 'gpx.gz' ? 'gpx.gz' : 'gpx';
    let bytes; try { bytes = Uint8Array.from(atob(String(b.file || '')), c => c.charCodeAt(0)); } catch (e) { throw new Bad('The track file is damaged'); }
    if (bytes.length < 100 || bytes.length > 2500000) throw new Bad('The track file is empty or too large');
    if (dt === 'gpx.gz' ? !(bytes[0] === 0x1f && bytes[1] === 0x8b) : !/^<\?xml[^>]*\?>\s*<gpx[\s>]/.test(new TextDecoder().decode(bytes.subarray(0, 300)))) throw new Bad('That isn\'t a GPX track');
    const sport = me.gear === 'board' ? 'Snowboard' : 'AlpineSki';
    const name = str(b.name, 120, 'name') || 'SkiTrip ski day', desc = str(b.description, 1000, 'description');
    const st = b.stats && typeof b.stats === 'object' ? b.stats : {}, int = v => Number.isFinite(+v) ? Math.max(0, Math.min(1e6, Math.round(+v))) : null;
    const send = c => {
      const fd = new FormData();
      fd.append('file', new Blob([bytes], { type: dt === 'gpx' ? 'application/gpx+xml' : 'application/gzip' }), `skitrip-${tid}.${dt}`);
      fd.append('data_type', dt); fd.append('sport_type', sport); fd.append('name', name);
      if (desc) fd.append('description', desc);
      fd.append('external_id', `skitrip-${me.id.slice(0, 8)}-${tid}`);
      return stravaFetch('/api/v3/uploads', { method: 'POST', headers: { Authorization: 'Bearer ' + c.access_token }, body: fd });
    };
    let { r, j } = await send(await stravaAccess(me));
    if (r.status === 401) ({ r, j } = await send(await stravaAccess(me, true)));
    if (r.status === 429) throw new Bad('Strava is busy right now. SkiTrip will try again later.', 503);
    if (r.status >= 500) throw new Bad('Strava isn\'t answering. SkiTrip will try again.', 503);
    if (r.status === 401 || r.status === 403) throw new Bad('Strava refused the upload. Connect Strava again.', 409);
    const dup = String(j.error || '').match(/duplicate of (?:activity )?(\d+)/i);
    if (!r.ok && !dup) throw new Bad(String(j.error || j.message || 'Strava rejected the track').slice(0, 300), 400);
    const row = await write1(`t as (insert into strava_uploads (profile_id, track_id, day, name, sport_type, upload_id, activity_id, status, error, runs, vertical_m, distance_m)
        values ($1, $2, $3::date, $4, $5, $6::bigint, $7::bigint, $8, $9, $10, $11, $12)
        on conflict (profile_id, track_id) do update set name = excluded.name, sport_type = excluded.sport_type, upload_id = excluded.upload_id,
          activity_id = excluded.activity_id, status = excluded.status, error = excluded.error, runs = excluded.runs, vertical_m = excluded.vertical_m,
          distance_m = excluded.distance_m, updated_at = now()
        returning track_id, to_char(day, 'YYYY-MM-DD') as day, name, sport_type, upload_id::text as upload_id, activity_id::text as activity_id, status, error, runs, vertical_m, distance_m, updated_at)`,
      [me.id, tid, tid.slice(0, 10), name, sport, j.id_str || (j.id != null ? String(j.id) : null), dup ? dup[1] : (j.activity_id ? String(j.activity_id) : null),
        dup ? 'duplicate' : j.activity_id ? 'ready' : 'processing', null, int(st.runs), int(st.vertical), int(st.distance)]);
    // Strava usually finishes in under 2 s: wait a moment so the app can show the link straight away.
    let u = row;
    for (let i = 0; i < 3 && u.status === 'processing'; i++) { await sleep(1500); u = await pollUpload(me, u); }
    return { upload: uplView(u) };
  },
  async strava_upload_status(b, user, me) {
    const rows = b.track_id ? [await one(UPL + ` where profile_id = $1 and track_id = $2`, [me.id, String(b.track_id)])].filter(Boolean)
      : await many(UPL + ` where profile_id = $1 and status = 'processing' order by created_at desc limit 5`, [me.id]);
    const out = []; for (const u of rows) out.push(uplView(u.status === 'processing' ? await pollUpload(me, u) : u));
    return { uploads: out };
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
  const h = { 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400' };
  if (ORIGINS.has(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}
const json = (body, status, origin) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

export default {
  async fetch(request) {
    const origin = request.headers.get('origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method === 'GET') return json({ ok: true, service: 'skitrip trip api' }, 200, origin);
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405, origin);
    try {
      if (!SQL_URL) throw new Error('DATABASE_URL missing');
      const raw = await request.text();
      if (raw.length > 3500000) throw new Bad('Request too large', 413);
      const b = JSON.parse(raw || '{}');
      if (raw.length > 20000 && b.action !== 'strava_upload') throw new Bad('Request too large', 413);   // only a ski-day track is big
      if (Object.hasOwn(PUBLIC, b.action)) return json(await PUBLIC[b.action](b), 200, origin);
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
