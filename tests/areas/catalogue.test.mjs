// The area catalogue in the database, end to end through the trip API's fetch handler:
//  - Neon's SQL-over-HTTP endpoint is emulated on top of a throwaway local Postgres (run via run-db-test.sh, which loads
//    001 + 002, i.e. what the live database has),
//  - before 008 the `regions` action answers exactly the old way (the live app reads it today),
//  - after 006 + 008 + 009 it carries the app catalogue, keeps the old fields, lists hidden areas separately,
//  - the migrations re-run cleanly, and GET ?action=regions is cacheable.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import pg from 'pg';

const db = new pg.Client({ host: process.env.PG_TEST_HOST, port: +process.env.PG_TEST_PORT, user: 'postgres', database: 'postgres' });
await db.connect();
process.env.DATABASE_URL = 'postgresql://u:p@fake-neon.test/neondb';
process.env.NEON_AUTH_BASE_URL = 'https://auth.test/neondb/auth';
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url);
  if (u.hostname !== 'fake-neon.test') throw new Error('Unexpected network call: ' + url);
  const b = JSON.parse(o.body);
  try { return J({ rows: (await db.query(b.query, b.params)).rows }); } catch (e) { return J({ message: e.message }, 400); }
};
const api = (await import('../../db/api/index.mjs')).default;
const post = async (body, origin = 'capacitor://localhost') => {
  const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body) }));
  return { r, j: await r.json() };
};
const M = f => fs.readFileSync(new URL('../../db/migrations/' + f, import.meta.url), 'utf8');
const CAT = JSON.parse(fs.readFileSync(new URL('../../regions/catalogue.json', import.meta.url), 'utf8'));
const OLD = ['slug', 'name', 'country', 'center_lat', 'center_lon', 'map_version', 'areas'];

test('before 008: regions answers the old way', async () => {
  const { r, j } = await post({ action: 'regions' });
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(j), ['regions']);
  assert.deepEqual(j.regions.map(x => x.slug), ['campiglio-dolomiti']);
  assert.deepEqual(Object.keys(j.regions[0]).sort(), [...OLD].sort());
  assert.equal(r.headers.get('access-control-allow-origin'), 'capacitor://localhost');
});

test('008 + 006 + 009 apply, and re-run cleanly', async () => {
  for (let i = 0; i < 2; i++) for (const f of ['008_region_catalogue.sql', '006_regions_seed.sql', '009_region_catalogue_seed.sql']) await db.query(M(f));
  const { rows } = await db.query(`select slug, map_version, bytes, hidden, min_app, sort_order, jsonb_array_length(files) n, region_json->>'name' name from regions order by sort_order`);
  const want = CAT.regions.filter(e => !e.slug.startsWith('_'));
  assert.deepEqual(rows.map(x => x.slug), want.map(e => e.slug));
  for (const e of want) {
    const row = rows.find(x => x.slug === e.slug);
    assert.equal(row.map_version, e.v); assert.equal(+row.bytes, e.bytes); assert.equal(row.n, e.files.length); assert.equal(row.name, e.region.name);
  }
  const { rows: a } = await db.query(`select count(*)::int n from region_areas a join regions r on r.id = a.region_id where r.slug = 'campiglio-dolomiti'`);
  assert.equal(a[0].n, 3);   // 002's three areas, updated in place, not duplicated
});

test('after 008: catalogue fields, old fields kept, short cache header', async () => {
  const { r, j } = await post({ action: 'regions' });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'public, max-age=300');
  assert.equal(j.format, 1);
  const want = CAT.regions.filter(e => !e.slug.startsWith('_') && !e.hidden);
  assert.deepEqual(j.regions.map(x => x.slug), want.map(e => e.slug));
  for (const x of j.regions) {
    for (const k of OLD) assert.ok(k in x, 'old field ' + k);
    const e = want.find(w => w.slug === x.slug);
    assert.equal(x.v, e.v); assert.equal(x.map_version, e.v); assert.deepEqual(x.files, e.files); assert.equal(x.bytes, e.bytes);
    assert.deepEqual(x.region, e.region); assert.equal(x.minApp, e.minApp || 1); assert.equal(x.hidden, false);
  }
  // 009 also seeds the hidden catalogue rows (areas built but not yet switched on); they must sit in `hidden`, never in `regions`
  assert.deepEqual(j.hidden.map(x => x.slug).sort(), CAT.regions.filter(e => !e.slug.startsWith('_') && e.hidden).map(e => e.slug).sort());
});

test('the hidden switch and min_app', async () => {
  await db.query(`update regions set hidden = true where slug = 'livigno'`);
  await db.query(`update regions set min_app = 7 where slug = 'ski-arlberg'`);
  const { j } = await post({ action: 'regions' });
  assert.ok(!j.regions.some(x => x.slug === 'livigno'), 'hidden areas are not in regions (old apps list those)');
  assert.deepEqual(j.hidden.map(x => x.slug).sort(), ['livigno', ...CAT.regions.filter(e => !e.slug.startsWith('_') && e.hidden).map(e => e.slug)].sort());
  assert.equal(j.regions.find(x => x.slug === 'ski-arlberg').minApp, 7);
  await assert.rejects(db.query(`update regions set min_app = 0 where slug = 'livigno'`));
  // re-seeding puts region.json's values back (region.json is the source of truth; a database-only switch lasts until then)
  await db.query(M('009_region_catalogue_seed.sql'));
  const { j: k } = await post({ action: 'regions' });
  assert.deepEqual(k.hidden.map(x => x.slug).sort(), CAT.regions.filter(e => !e.slug.startsWith('_') && e.hidden).map(e => e.slug).sort());
});

test('GET ?action=regions is the same list, cacheable; plain GET unchanged', async () => {
  const r = await api.fetch(new Request('https://fn.test/?action=regions', { headers: { Origin: 'https://brennerjames4-png.github.io' } }));
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'public, max-age=300');
  assert.equal(r.headers.get('access-control-allow-origin'), 'https://brennerjames4-png.github.io');
  const j = await r.json();
  assert.ok(j.regions.length >= 3);
  const g = await (await api.fetch(new Request('https://fn.test/'))).json();
  assert.deepEqual(g, { ok: true, service: 'skitrip trip api' });
  const { r: other } = await post({ action: 'lift_status_nope' });
  assert.equal(other.headers.get('cache-control'), null);
});

test.after(() => db.end());
