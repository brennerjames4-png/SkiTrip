// Groups, end to end through the trip API's fetch handler (next update, workstream D2 + D3):
//  - Neon's SQL-over-HTTP endpoint (single queries and batches) is emulated on a throwaway local Postgres
//    (run via run-groups-test.sh, which loads 001 + 002 + 003: the seed group of six placeholders),
//  - Neon Auth's get-session is mocked: the bearer token is the user id,
//  - delete_trip: owner only (or the first signed-in member while the owner is an unclaimed placeholder), typed
//    confirmation, cascades, unclaimed placeholders cleaned up,
//  - leave_trip: membership, "going" marks and shared locations go; an owner hands over; the last signed-in member can't leave,
//  - party_size on lunch / dinner / après, before and after migration 016; delete_account takes location history too,
//  - skill advanced_plus before and after migration 015 (Advanced Plus replaces Expert).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import pg from 'pg';

const db = new pg.Client({ host: process.env.PG_TEST_HOST, port: +process.env.PG_TEST_PORT, user: 'postgres', database: 'postgres' });
await db.connect();
process.env.DATABASE_URL = 'postgresql://u:p@fake-neon.test/neondb';
process.env.NEON_AUTH_BASE_URL = 'https://auth.test/neondb/auth';
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const run = (q, p) => db.query(q, (p || []).map(x => x == null ? null : x));
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url);
  if (u.hostname === 'auth.test') {
    const tok = ((o.headers || {}).Cookie || '').split('=')[1];
    return tok ? J({ user: { id: tok, email: tok + '@example.com', name: tok } }) : J({}, 401);
  }
  if (u.hostname !== 'fake-neon.test') throw new Error('Unexpected network call: ' + url);
  const b = JSON.parse(o.body);
  try {
    if (b.queries) {
      await db.query('begin');
      try { const results = []; for (const q of b.queries) results.push({ rows: (await run(q.query, q.params)).rows }); await db.query('commit'); return J({ results }); }
      catch (e) { await db.query('rollback'); throw e; }
    }
    return J({ rows: (await run(b.query, b.params)).rows });
  } catch (e) { return J({ message: e.message }, 400); }
};
const api = (await import('../../db/api/index.mjs')).default;
const as = who => async (action, body = {}) => {
  const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost', Authorization: 'Bearer ' + who },
    body: JSON.stringify({ action, ...body }) }));
  return { status: r.status, j: await r.json() };
};
const A = as('user-a'), B = as('user-b'), C = as('user-c'), Dd = as('user-d');
const M = f => fs.readFileSync(new URL('../../db/migrations/' + f, import.meta.url), 'utf8');
const q1 = async (q, p) => (await db.query(q, p)).rows[0];
const ok = r => { assert.equal(r.status, 200, JSON.stringify(r.j)); return r.j; };

let seed, code, ph;
test('setup: three people join the seed group; A claims Jimbo (owner), B claims Rider 2, C stays new', async () => {
  for (const f of ['005_expert_level.sql', '007_plan_item_region.sql']) await db.query(M(f));   // as on the live database
  seed = await q1(`select id, invite_code from trips`); code = seed.invite_code;
  for (const P of [A, B, C]) ok(await P('join_trip', { code }));
  ph = Object.fromEntries((await db.query(`select display_name, id from profiles where auth_user_id is null`)).rows.map(r => [r.display_name, r.id]));
  // before anyone claims Jimbo, the owner is a placeholder: the first signed-in member (A) may delete, the others may not
  assert.equal(ok(await A('load', { trip_id: seed.id })).trip.can_delete, true);
  assert.equal(ok(await B('load', { trip_id: seed.id })).trip.can_delete, false);
  assert.equal((await A('remove_placeholder', { trip_id: seed.id, profile_id: ph.Jimbo })).status, 409);   // never the owner's name
  ok(await A('claim_member', { trip_id: seed.id, profile_id: ph.Jimbo }));
  ok(await B('claim_member', { trip_id: seed.id, profile_id: ph['Rider 2'] }));
  const d = ok(await A('load', { trip_id: seed.id }));
  assert.equal(d.members.length, 7);                       // 6 seed names (2 now claimed) + C: no fixed size
  assert.equal(d.trip.can_delete, true);
  assert.equal(ok(await C('load', { trip_id: seed.id })).trip.can_delete, false);
});

let lunch;
test('party_size: read before 016 is null; saved after 016 on lunch/dinner/après only, 1-200', async () => {
  // before 016 the new API still loads plans (party_size reads as null) but can't save: 016 goes first (its header)
  await db.query(`insert into plan_items (trip_id, day, kind, title) values ($1, '2027-01-19', 'lunch', 'Old lunch')`, [seed.id]);
  assert.equal(ok(await A('load', { trip_id: seed.id })).items[0].party_size, null);
  assert.notEqual((await A('save_item', { trip_id: seed.id, item: { day: '2027-01-20', kind: 'ski_route', title: 'Morning loop' } })).status, 200);
  await db.query(M('016_plan_item_party_size.sql')); await db.query(M('016_plan_item_party_size.sql'));   // re-runnable
  assert.equal(ok(await A('save_item', { trip_id: seed.id, item: { day: '2027-01-20', kind: 'ski_route', title: 'Morning loop' } })).item.party_size, null);
  lunch = ok(await A('save_item', { trip_id: seed.id, item: { day: '2027-01-20', kind: 'lunch', title: 'Lunch at Graffer', party_size: 4 } })).item;
  assert.equal(lunch.party_size, 4);
  const ed = ok(await A('save_item', { trip_id: seed.id, item: { id: lunch.id, day: '2027-01-20', kind: 'lunch', title: 'Lunch at Graffer', party_size: '9' } })).item;
  assert.equal(ed.party_size, 9);
  assert.equal(ok(await A('save_item', { trip_id: seed.id, item: { day: '2027-01-20', kind: 'ski_route', title: 'r', party_size: 4 } })).item.party_size, null);
  for (const bad of [0, -1, 201, 2.5, 'four']) assert.equal((await A('save_item', { trip_id: seed.id, item: { day: '2027-01-20', kind: 'dinner', title: 'd', party_size: bad } })).status, 400, String(bad));
  assert.equal(ok(await A('save_item', { trip_id: seed.id, item: { day: '2027-01-20', kind: 'apres', title: 'a', party_size: '' } })).item.party_size, null);
});

test('party_size: an edit from an app that doesn\'t send the field keeps the stored number', async () => {
  const it = ok(await A('save_item', { trip_id: seed.id, item: { day: '2027-01-21', kind: 'dinner', title: 'Old-app dinner', party_size: 5 } })).item;
  const ed = ok(await A('save_item', { trip_id: seed.id, item: { id: it.id, day: '2027-01-21', kind: 'dinner', title: 'Old-app dinner, renamed' } })).item;
  assert.equal(ed.party_size, 5);
  assert.equal(ok(await A('save_item', { trip_id: seed.id, item: { id: it.id, day: '2027-01-21', kind: 'dinner', title: 'cleared', party_size: null } })).item.party_size, null);
});

test('remove_placeholder: the owner takes an unclaimed name off; nobody else can, and claimed names can\'t be removed', async () => {
  const r6 = ph['Rider 6'];
  ok(await A('save_item', { trip_id: seed.id, item: { day: '2027-01-22', kind: 'lunch', title: 'l' } }));
  await db.query(`insert into plan_item_people (plan_item_id, profile_id, status) select id, $1, 'going' from plan_items where title = 'l'`, [r6]);
  assert.equal((await B('remove_placeholder', { trip_id: seed.id, profile_id: r6 })).status, 403);
  assert.equal((await A('remove_placeholder', { trip_id: seed.id, profile_id: ph['Rider 2'] })).status, 409);   // B claimed it
  assert.equal((await A('remove_placeholder', { trip_id: seed.id, profile_id: 'nope' })).status, 400);
  ok(await A('remove_placeholder', { trip_id: seed.id, profile_id: r6 }));
  assert.equal((await q1(`select count(*)::int n from profiles where id = $1`, [r6])).n, 0);
  assert.equal(ok(await A('load', { trip_id: seed.id })).members.length, 6);
  assert.equal((await A('remove_placeholder', { trip_id: seed.id, profile_id: r6 })).status, 409);
});

test('leave_trip: C leaves; their going marks and shared locations go, the plan stays', async () => {
  ok(await C('rsvp', { trip_id: seed.id, id: lunch.id, status: 'going' }));
  ok(await C('set_sharing', { trip_id: seed.id, on: true }));
  ok(await C('share_location', { trip_id: seed.id, points: [{ lat: 46.2, lon: 10.8, at: Date.now() }] }));
  const cid = (await q1(`select id from profiles where auth_user_id = 'user-c'`)).id;
  ok(await C('leave_trip', { trip_id: seed.id }));
  for (const [t, w] of [['trip_members', 'trip_id = $1 and profile_id = $2'], ['member_locations', 'trip_id = $1 and profile_id = $2'], ['member_location_history', 'trip_id = $1 and profile_id = $2']])
    assert.equal((await q1(`select count(*)::int n from ${t} where ${w}`, [seed.id, cid])).n, 0, t);
  assert.equal((await q1(`select count(*)::int n from plan_item_people where plan_item_id = $1 and profile_id = $2`, [lunch.id, cid])).n, 0);
  assert.equal((await C('load', { trip_id: seed.id })).status, 403);
  assert.equal(ok(await A('load', { trip_id: seed.id })).members.length, 5);
});

test('delete_trip: needs the owner and the typed confirmation', async () => {
  assert.equal((await A('delete_trip', { trip_id: seed.id })).status, 400);
  assert.equal((await A('delete_trip', { trip_id: seed.id, confirm: 'delete' })).status, 400);
  assert.equal((await B('delete_trip', { trip_id: seed.id, confirm: 'DELETE' })).status, 403);
  assert.equal((await C('delete_trip', { trip_id: seed.id, confirm: 'DELETE' })).status, 403);   // not a member any more
  assert.ok(await q1(`select id from trips where id = $1`, [seed.id]));
});

test('delete_trip: the owner deletes it; everything in it goes, unclaimed placeholders too, real people stay', async () => {
  ok(await B('set_sharing', { trip_id: seed.id, on: true }));
  ok(await B('share_location', { trip_id: seed.id, points: [{ lat: 46.2, lon: 10.8, at: Date.now() }] }));
  ok(await A('delete_trip', { trip_id: seed.id, confirm: 'DELETE' }));
  for (const t of ['trips where id', 'trip_members where trip_id', 'plan_items where trip_id', 'member_locations where trip_id', 'member_location_history where trip_id'])
    assert.equal((await q1(`select count(*)::int n from ${t} = $1`, [seed.id])).n, 0, t);
  assert.equal((await q1(`select count(*)::int n from profiles where display_name in ('Rider 3','Rider 4','Rider 5')`)).n, 0);
  assert.equal((await q1(`select count(*)::int n from profiles where auth_user_id in ('user-a','user-b','user-c')`)).n, 3);
  assert.deepEqual(ok(await A('me')).trips, []);
});

test('leave_trip: an owner hands the group over; the last signed-in member must delete instead', async () => {
  const t = ok(await A('create_trip', { name: 'Arlberg week', region: 'campiglio-dolomiti' })).trip;
  assert.equal((await A('leave_trip', { trip_id: t.id })).status, 409);   // alone: delete instead
  ok(await B('join_trip', { code: t.invite_code })); ok(await Dd('join_trip', { code: t.invite_code }));
  ok(await A('leave_trip', { trip_id: t.id }));
  const d = ok(await B('load', { trip_id: t.id }));
  assert.equal(d.members.find(m => m.role === 'owner').name, 'Rider 2');   // B claimed Rider 2 earlier and kept that name
  assert.equal(d.trip.can_delete, true);
  assert.equal(ok(await Dd('load', { trip_id: t.id })).trip.can_delete, false);
});

test('delete_account: the person\'s shared location history goes too', async () => {
  const t = ok(await B('me')).trips[0];
  ok(await Dd('set_sharing', { trip_id: t.id, on: true }));
  ok(await Dd('share_location', { trip_id: t.id, points: [{ lat: 46.2, lon: 10.8, at: Date.now() }] }));
  const did = (await q1(`select id from profiles where auth_user_id = 'user-d'`)).id;
  ok(await Dd('delete_account', { confirm: 'DELETE' }));
  assert.equal((await q1(`select count(*)::int n from member_location_history where profile_id = $1`, [did])).n, 0);
  assert.equal((await q1(`select count(*)::int n from member_locations where profile_id = $1`, [did])).n, 0);
});

test('skill: advanced_plus is refused (as "skill") until 015, which moves "expert" rows across; "expert" is refused after', async () => {
  const pid = (await q1(`select id from profiles where auth_user_id = 'user-b'`)).id;
  const r0 = await B('update_me', { skill: 'advanced_plus' });          // 005's check (live today) has no advanced_plus
  assert.equal(r0.status, 400); assert.match(r0.j.error, /skill/);      // the app then saves 'advanced' and keeps Advanced Plus on the phone
  ok(await B('update_me', { skill: 'advanced' }));
  assert.equal((await B('update_me', { skill: 'expert' })).status, 400);   // never written by the API (old apps fall back to advanced)
  await db.query(`update trip_members set skill = 'expert' where profile_id = $1`, [pid]);   // as if set by hand under 005
  await db.query(M('015_advanced_plus.sql')); await db.query(M('015_advanced_plus.sql'));    // re-runnable
  assert.equal((await q1(`select count(*)::int n from trip_members where skill = 'expert'`)).n, 0);
  assert.equal((await q1(`select skill from trip_members where profile_id = $1 limit 1`, [pid])).skill, 'advanced_plus');
  ok(await B('update_me', { skill: 'advanced_plus' }));
  assert.equal(ok(await B('load', { trip_id: ok(await B('me')).trips[0].id })).members.find(m => m.id === pid).skill, 'advanced_plus');
  assert.equal((await B('update_me', { skill: 'expert' })).status, 400);
  await assert.rejects(db.query(`update trip_members set skill = 'expert' where profile_id = $1`, [pid]), /skill_check/);
});

test.after(() => db.end());
