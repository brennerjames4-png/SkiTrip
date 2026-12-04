// The trip API's `conditions` action (db/api/index.mjs), with fetch mocked: the bulletin feeds answer with the fixtures, Open-Meteo
// with a reply rebuilt from the fixture's weather history. Checks: POST and GET, no database needed, 30-minute cache (each feed
// fetched once), the unique User-Agent, a source that is down (its regions get no bulletin: no off-piste content), Open-Meteo
// down (bulletins still served, no tables), an unknown area. Never touches the network.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js'), SR = req('../../source/app/snowrules.js');
delete process.env.DATABASE_URL;
const FX = new URL('./fixtures/', import.meta.url);
const raw = n => JSON.parse(fs.readFileSync(new URL(n + '.json', FX), 'utf8'));
const wx = n => JSON.parse(fs.readFileSync(new URL('wx/' + n + '.json', FX), 'utf8'));
const reg = s => JSON.parse(fs.readFileSync(new URL(`../../source/regions/${s}/region.json`, import.meta.url), 'utf8'));
// an Open-Meteo reply (one object per point, unixtime) from a compact history
function omReply(H) {
  const names = { t: 'temperature_2m', w: 'wind_speed_10m', g: 'wind_gusts_10m', d: 'wind_direction_10m', cc: 'cloud_cover', s: 'snowfall', p: 'precipitation', z: 'freezing_level_height', v: 'visibility', c: 'weather_code' };
  return H.pts.map((p, i) => ({ latitude: p.lat, longitude: p.lon, elevation: p.e, utc_offset_seconds: H.off,
    hourly: Object.fromEntries([['time', Array.from({ length: H.n }, (_, k) => H.t0 / 1000 + k * 3600)], ...Object.entries(names).map(([k, v]) => [v, H.h[k][i]])]) }));
}
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
function mock({ down = [], wxName }) {
  const calls = [];
  globalThis.fetch = async (url, o = {}) => {
    const u = new URL(url); calls.push({ url: String(url), ua: (o.headers || {})['User-Agent'] });
    if (down.includes(u.hostname)) return J({ error: 'down' }, 503);
    if (u.hostname === 'avalanche.report') return J({ bulletins: [...raw('campiglio-dolomiti-high').bulletins, ...raw('ski-arlberg-calm').bulletins.filter(b => b.regions.some(r => /^AT-07/.test(r.regionID)))] });
    if (u.hostname === 'static.at-08.lawinen-warnung.eu') return J({ bulletins: raw('ski-arlberg-calm').bulletins.filter(b => b.regions.some(r => /^AT-08/.test(r.regionID))) });
    if (u.hostname === 'bollettini.aineva.it') return /latest/.test(u.pathname) ? J(raw('livigno-high')) : J({ error: 'not found' }, 404);
    if (u.hostname === 'static.avalanche.report') return J(raw('les-3-vallees-high'));
    if (u.hostname === 'api.open-meteo.com') return J(omReply(wx(wxName)));
    throw new Error('Unexpected network call: ' + url);
  };
  return calls;
}
const load = async tag => (await import('../../db/api/index.mjs?' + tag)).default;
const post = (api, body) => api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost' }, body: JSON.stringify(body) }));
const realNow = Date.now;
test.afterEach(() => { Date.now = realNow; });

test('POST conditions for Campiglio (level 3 fixture day): parsed bulletins, weather, a table; cached 30 min; unique User-Agent', async () => {
  const now = Date.parse('2026-02-05T08:00:00Z'); Date.now = () => now;
  const calls = mock({ wxName: 'campiglio-dolomiti-high' }), api = await load('a');
  const r = await post(api, { action: 'conditions', region: 'campiglio-dolomiti' }); assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.region, 'campiglio-dolomiti'); assert.deepEqual(j.sources.map(s => [s.key, s.ok]), [['euregio', true], ['open-meteo', true]]);
  assert.ok(j.bulletins.length === 1 && j.bulletins[0].regions.every(x => /^IT-32-TN-(04|05|19)$/.test(x.id)), 'only the area\'s regions');
  assert.ok(j.wx && j.wx.facts && j.tables['2026-02-05'], 'weather and the ski day\'s table');
  const st = A.assess(j, now, { slug: 'campiglio-dolomiti', tz: 'Europe/Rome', avalanche: reg('campiglio-dolomiti').avalanche, treeline: 2000 });
  assert.equal(st.danger, 3); assert.equal(st.allowOffPiste, true); assert.equal(st.warn, true);
  assert.ok(calls.filter(c => /avalanche\.report|aineva|lawinen|open-meteo/.test(c.url)).every(c => /SkiTrip/.test(c.ua)));
  assert.ok(calls.some(c => c.ua === A.UA), 'bulletin feeds get the unique User-Agent');
  const n = calls.length; Date.now = () => now + 10 * 60e3;
  assert.equal((await post(api, { action: 'conditions', region: 'campiglio-dolomiti' })).status, 200); assert.equal(calls.length, n, 'served from the 30-minute cache');
  // Arlberg shares the Euregio file: fetched once for both areas
  const ra = await (await post(api, { action: 'conditions', region: 'ski-arlberg' })).json();
  assert.equal(calls.filter(c => c.url.includes('avalanche.report/bulletins/latest')).length, 1);
  assert.deepEqual(new Set(ra.bulletins.map(b => b.src)), new Set(['euregio', 'at-08']));
  Date.now = () => now + 31 * 60e3; await post(api, { action: 'conditions', region: 'campiglio-dolomiti' });
  assert.equal(calls.filter(c => c.url.includes('avalanche.report/bulletins/latest')).length, 2, 'fetched again after 30 minutes');
});

test('GET ?action=conditions&region=: same brief, cacheable; unknown area 404', async () => {
  const now = Date.parse('2026-02-20T08:00:00Z'); Date.now = () => now; mock({ wxName: 'livigno-high' }); const api = await load('b');
  const r = await api.fetch(new Request('https://fn.test/?action=conditions&region=livigno', { headers: { Origin: 'capacitor://localhost' } }));
  assert.equal(r.status, 200); assert.match(r.headers.get('cache-control'), /max-age=\d+/);
  const j = await r.json(); assert.equal(j.bulletins[0].src, 'aineva');
  const st = A.assess(j, now, { slug: 'livigno', tz: 'Europe/Rome', avalanche: reg('livigno').avalanche, treeline: 2200 });
  assert.equal(st.danger, 4); assert.equal(st.allowOffPiste, false); assert.equal(st.snowTable, null); assert.deepEqual(j.tables, {}, 'no table on a level-4 day');
  assert.equal((await api.fetch(new Request('https://fn.test/?action=conditions&region=nowhere'))).status, 404);
  assert.equal((await post(api, { action: 'conditions', region: '_stub' })).status, 404);
});

test('a source down: Vorarlberg fails -> reported, its regions have no bulletin, the phone shows no off-piste content', async () => {
  const now = Date.parse('2026-03-10T08:00:00Z'); Date.now = () => now; mock({ down: ['static.at-08.lawinen-warnung.eu'], wxName: 'ski-arlberg-calm' }); const api = await load('c');
  const j = await (await post(api, { action: 'conditions', region: 'ski-arlberg' })).json();
  const at08 = j.sources.find(s => s.key === 'at-08'); assert.equal(at08.ok, false); assert.match(at08.error, /503/);
  const st = A.assess(j, now, { slug: 'ski-arlberg', tz: 'Europe/Vienna', avalanche: reg('ski-arlberg').avalanche, treeline: 2000 });
  assert.equal(st.current, false); assert.equal(st.partial, true); assert.equal(st.allowOffPiste, false); assert.equal(st.snowTable, null);
  assert.deepEqual(j.tables, {}, 'no table without every region covered');
});

test('Open-Meteo down: bulletins still served, no weather, no tables; all feeds down: 200 with failures listed (phone: no bulletin)', async () => {
  const now = Date.parse('2026-02-06T08:00:00Z'); Date.now = () => now; mock({ down: ['api.open-meteo.com'], wxName: 'les-3-vallees-high' }); const api = await load('d');
  const j = await (await post(api, { action: 'conditions', region: 'les-3-vallees' })).json();
  assert.equal(j.wx, null); assert.deepEqual(j.tables, {}); assert.equal(j.sources.find(s => s.key === 'open-meteo').ok, false);
  assert.ok(j.bulletins.length >= 2 && j.bulletins.every(b => b.src === 'meteofrance' && !b.text && !b.probs.length));
  mock({ down: ['avalanche.report', 'api.open-meteo.com'], wxName: 'campiglio-dolomiti-calm' });
  const k = await (await post(api, { action: 'conditions', region: 'campiglio-dolomiti' })).json();
  assert.equal(k.sources.find(s => s.key === 'euregio').ok, false); assert.equal(k.bulletins.length, 0);
  const st = A.assess(k, now, { slug: 'campiglio-dolomiti', tz: 'Europe/Rome', avalanche: reg('campiglio-dolomiti').avalanche, treeline: 2000 });
  assert.equal(st.reason, 'none'); assert.equal(st.allowOffPiste, false);
});

test('db/api/index.mjs carries an up-to-date copy of snowrules.js, avalanche.js and the areas\' avalanche settings', async () => {
  const { execFileSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url');
  assert.match(execFileSync(process.execPath, [fileURLToPath(new URL('../../db/sync_conditions.mjs', import.meta.url)), '--check'], { encoding: 'utf8' }), /up to date/);
});
