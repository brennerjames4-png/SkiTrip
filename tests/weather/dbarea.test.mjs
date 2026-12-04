// Areas added through the database (a `regions` row, no redeploy): the trip API's `weather` and `conditions` actions read
// the area's weather points and avalanche regions from regions.region_json when the deploy-time copies (WX_AREAS,
// COND_AREAS) don't list it. Database and Open-Meteo are mocked (no network).
// Run: node --test tests/weather/dbarea.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const fx = f => JSON.parse(fs.readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8'));
const region = slug => JSON.parse(fs.readFileSync(new URL(`../../source/regions/${slug}/region.json`, import.meta.url), 'utf8'));
process.env.DATABASE_URL = 'postgresql://u:p@fake-neon.test/neondb';
let clock = Date.parse('2026-02-24T07:00:00Z'), dbCalls = 0, dbDown = false, wxCalls = [];
Date.now = () => clock;
// an area only the database knows: Ski Arlberg's points under another slug (its fixture has 10 points in the same order)
const arl = region('ski-arlberg');
const ROWS = {
  'db-only-area': { region: { ...arl, slug: 'db-only-area', avalanche: undefined }, tz: 'Europe/Vienna' },
  'db-bad-points': { region: { ...arl, slug: 'db-bad-points', weather: { ...arl.weather, points: [{ lat: 'x', lon: 1, elev: 2 }] } }, tz: 'Europe/Vienna' },
  'db-avalanche': { region: { ...arl, slug: 'db-avalanche', avalanche: { source: 'not-a-source', regionIds: ['AT-08-01'] } }, tz: 'Europe/Vienna' },
};
globalThis.fetch = async (u, o = {}) => {
  u = String(u); const h = new URL(u).hostname;
  if (h === 'fake-neon.test') {
    dbCalls++;
    if (dbDown) return new Response('{"message":"down"}', { status: 500 });
    const b = JSON.parse(o.body), slug = b.params[0];
    assert.match(b.query, /from regions r where r\.slug = \$1/);
    const row = ROWS[slug];
    return new Response(JSON.stringify({ rows: [{ j: row ? [row] : [] }] }), { status: 200 });
  }
  if (h === 'api.open-meteo.com') { wxCalls.push(u); return new Response(JSON.stringify(fx('ski-arlberg-inversion.json')), { status: 200 }); }
  throw new Error('Unexpected network call: ' + u);
};
const api = (await import('../../db/api/index.mjs')).default;
const get = async q => { const r = await api.fetch(new Request('https://fn.test/?' + q, { headers: { Origin: 'https://brennerjames4-png.github.io' } })); return { status: r.status, j: await r.json() }; };

test('weather for an area only in the database: its region_json points, one Open-Meteo request', async () => {
  const r = await get('action=weather&region=db-only-area');
  assert.equal(r.status, 200, JSON.stringify(r.j));
  assert.equal(wxCalls.length, 1);
  const q = new URL(wxCalls[0]).searchParams;
  assert.equal(q.get('latitude'), arl.weather.points.map(p => p.lat).join(','));
  assert.equal(q.get('elevation'), arl.weather.points.map(p => p.elev).join(','));
  assert.equal(r.j.pts.length, arl.weather.points.length);
});

test('the row is read at most every 10 minutes; a database outage keeps the last row', async () => {
  const before = dbCalls;
  clock += 16 * 60e3;   // weather copy due again, row still fresh enough? no: 16 min > 10, so one more read
  await get('action=weather&region=db-only-area');
  assert.equal(dbCalls, before + 1);
  dbDown = true; clock += 16 * 60e3;
  const r = await get('action=weather&region=db-only-area');
  assert.equal(r.status, 200, 'served from the last row read');
  dbDown = false;
});

test('unknown area, bad points or a bad slug: 404, and live areas never ask the database', async () => {
  assert.equal((await get('action=weather&region=nowhere')).status, 404);
  assert.equal((await get('action=weather&region=db-bad-points')).status, 404);
  const before = dbCalls;
  assert.equal((await get('action=weather&region=' + encodeURIComponent('Bad Slug!'))).status, 404);
  assert.equal((await get('action=weather&region=livigno')).status, 200);
  assert.equal(dbCalls, before, 'bad slug and built-in areas: no database read');
});

test('conditions from the database only with a known avalanche source', async () => {
  assert.equal((await get('action=conditions&region=db-only-area')).status, 404, 'no avalanche regions: no conditions');
  assert.equal((await get('action=conditions&region=db-avalanche')).status, 404, 'unknown bulletin source: no conditions');
});
