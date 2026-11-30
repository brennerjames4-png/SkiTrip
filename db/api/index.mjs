// SkiTrip trip API: a Neon Function (slug "tripapi") between the static map page and Postgres.
// No dependencies: it talks to Postgres through Neon's SQL-over-HTTP endpoint with plain fetch.
// Every request carries the trip's invite code; nothing is reachable without it.
// The page never sees a database credential: DATABASE_URL is injected into the function by Neon.
//
// POST JSON {code, action, member?, ...}. Actions:
//   load                                    → trip, members, places, plan items
//   update_member {member, name?, gear?, skill?}
//   save_item     {member, item:{id?, day, start_time?, end_time?, kind, title, place_id?, notes?, route?}}
//   delete_item   {member, id}               (soft delete: archived_at)
//   rsvp          {member, id, status}       ('going' | 'maybe' | 'out')

const ORIGINS = new Set([
  'https://brennerjames4-png.github.io',
  'http://localhost:8765', 'http://127.0.0.1:8765',
  'capacitor://localhost',            // the SkiTrip iOS app (Capacitor)
]);
const KINDS = new Set(['ski_route', 'lunch', 'apres', 'dinner', 'lesson', 'rental', 'transfer', 'meetup', 'free', 'custom']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

class Bad extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }

const DB = process.env.DATABASE_URL;
const SQL_URL = DB ? `https://${new URL(DB).hostname}/sql` : null;

async function sql(query, params = []) {
  const r = await fetch(SQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': DB },
    body: JSON.stringify({ query, params: params.map(p => p == null ? null : typeof p === 'object' ? JSON.stringify(p) : String(p)) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || `db ${r.status}`);
  return j.rows;
}
// Wrap a query so it returns one JSON array (avoids per-type parsing on the HTTP endpoint).
const many = async (q, p) => (await sql(`select coalesce(json_agg(t), '[]'::json) as j from (${q}) t`, p))[0].j;
const one = async (q, p) => (await many(q, p))[0] || null;
// Data-modifying statements can't sit in a subquery, so writes run as top-level CTEs ending in `select ... from t`.
const write1 = async (ctes, p) => ((await sql(`with ${ctes} select coalesce(json_agg(t), '[]'::json) as j from t`, p))[0].j)[0] || null;

const str = (v, max, name) => {
  if (v == null || v === '') return null;
  if (typeof v !== 'string') throw new Bad(`${name} must be text`);
  return v.trim().slice(0, max) || null;
};

async function tripFor(code) {
  if (typeof code !== 'string' || code.length < 6 || code.length > 40) throw new Bad('Unknown trip code', 403);
  const t = await one(`select tr.id, tr.name, tr.start_date, tr.end_date, tr.status, tr.basecamp_place_id,
      json_build_object('slug', r.slug, 'name', r.name, 'timezone', r.timezone, 'map_version', r.map_version) as region,
      tr.region_id
    from trips tr join regions r on r.id = tr.region_id where tr.invite_code = $1`, [code]);
  if (!t) throw new Bad('Unknown trip code', 403);
  return t;
}
async function memberOf(trip, member) {
  if (!UUID.test(member || '')) throw new Bad('Pick who you are first', 403);
  const m = await one(`select profile_id from trip_members where trip_id = $1 and profile_id = $2`, [trip.id, member]);
  if (!m) throw new Bad('Not a member of this trip', 403);
  return member;
}
async function itemOf(trip, id) {
  if (!UUID.test(id || '')) throw new Bad('Bad item id');
  const it = await one(`select id from plan_items where id = $1 and trip_id = $2 and archived_at is null`, [id, trip.id]);
  if (!it) throw new Bad('Plan item not found', 404);
  return id;
}

const ITEMS = `select i.id, i.day, to_char(i.start_time, 'HH24:MI') as start_time, to_char(i.end_time, 'HH24:MI') as end_time,
    i.kind, i.title, i.place_id, i.notes, i.route, i.sort_order, i.created_by, i.updated_at,
    coalesce((select json_agg(json_build_object('profile_id', pp.profile_id, 'status', pp.status))
              from plan_item_people pp where pp.plan_item_id = i.id), '[]'::json) as people
  from plan_items i where i.trip_id = $1 and i.archived_at is null`;

const actions = {
  async load(trip) {
    const [members, places, items] = await Promise.all([
      many(`select p.id, p.display_name as name, m.role, m.gear, m.skill
            from trip_members m join profiles p on p.id = m.profile_id
            where m.trip_id = $1 and m.status <> 'declined' order by (m.role = 'owner') desc, p.created_at`, [trip.id]),
      many(`select id, map_key, kind, name, lat, lon, elevation_m, is_apres from places where region_id = $1 order by name`, [trip.region_id]),
      many(ITEMS + ` order by i.day, i.start_time nulls last, i.sort_order, i.created_at`, [trip.id]),
    ]);
    delete trip.region_id;
    return { trip, members, places, items };
  },

  async update_member(trip, b) {
    const me = await memberOf(trip, b.member);
    const name = str(b.name, 40, 'name');
    const gear = b.gear == null ? null : ['ski', 'board'].includes(b.gear) ? b.gear : (() => { throw new Bad('gear is ski or board'); })();
    const skill = b.skill == null ? null : ['beginner', 'intermediate', 'advanced'].includes(b.skill) ? b.skill : (() => { throw new Bad('bad skill'); })();
    if (name) await sql(`update profiles set display_name = $2 where id = $1`, [me, name]);
    if (gear || skill) await sql(`update trip_members set gear = coalesce($3, gear), skill = coalesce($4, skill)
                                  where trip_id = $1 and profile_id = $2`, [trip.id, me, gear, skill]);
    return { ok: true };
  },

  async save_item(trip, b) {
    const me = await memberOf(trip, b.member);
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
        [trip.id, it.day, st, et, it.kind, title, place, notes, route, me]);
    }
    return { item: await one(ITEMS + ` and i.id = $2`, [trip.id, row.id]) };
  },

  async delete_item(trip, b) {
    await memberOf(trip, b.member);
    await sql(`update plan_items set archived_at = now() where id = $1 and trip_id = $2`, [await itemOf(trip, b.id), trip.id]);
    return { ok: true };
  },

  async rsvp(trip, b) {
    const me = await memberOf(trip, b.member);
    if (!['going', 'maybe', 'out'].includes(b.status)) throw new Bad('status is going, maybe or out');
    const id = await itemOf(trip, b.id);
    await sql(`insert into plan_item_people (plan_item_id, profile_id, status) values ($1, $2, $3)
               on conflict (plan_item_id, profile_id) do update set status = excluded.status`, [id, me, b.status]);
    return { ok: true };
  },
};

function cors(origin) {
  const h = { 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
  if (ORIGINS.has(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}
const json = (body, status, origin) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

export default {
  async fetch(request) {
    const origin = request.headers.get('origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method === 'GET') return json({ ok: true, service: 'urcskitrip trip api' }, 200, origin);
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405, origin);
    try {
      if (!SQL_URL) throw new Error('DATABASE_URL missing');
      const raw = await request.text();
      if (raw.length > 20000) throw new Bad('Request too large', 413);
      const b = JSON.parse(raw || '{}');
      const fn = Object.hasOwn(actions, b.action) ? actions[b.action] : null;
      if (!fn) throw new Bad('Unknown action');
      const trip = await tripFor(b.code);
      return json(await fn(trip, b), 200, origin);
    } catch (e) {
      if (e instanceof Bad) return json({ error: e.message }, e.status, origin);
      if (e instanceof SyntaxError) return json({ error: 'Bad JSON' }, 400, origin);
      console.error(e);
      return json({ error: 'Server error' }, 500, origin);
    }
  },
};
