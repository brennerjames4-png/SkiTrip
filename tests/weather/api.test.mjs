// The trip API's `weather` action with Open-Meteo mocked by the saved fixtures (no network, no database).
// Run: node --test tests/weather/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const fx = f => JSON.parse(fs.readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8'));
const region = slug => JSON.parse(fs.readFileSync(new URL(`../../source/regions/${slug}/region.json`, import.meta.url), 'utf8'));
delete process.env.DATABASE_URL;   // weather needs no database
let calls = [], down = false, clock = Date.parse('2026-02-24T07:00:00Z');
const realNow = Date.now;
Date.now = () => clock;
globalThis.fetch = async (u, o = {}) => {
  u = String(u); calls.push(u);
  const h = new URL(u).hostname;
  if (h !== 'api.open-meteo.com') throw new Error('Unexpected network call: ' + u);
  if (down) return new Response('{"error":true,"reason":"down"}', { status: 502 });
  const lat = new URL(u).searchParams.get('latitude').split(',')[0];
  const slug = { '46.16352': 'campiglio-dolomiti', '46.54343': 'livigno', '47.12814': 'ski-arlberg', '45.43164': 'les-3-vallees', '45.50624': 'tignes-val-disere' }[lat];
  return new Response(JSON.stringify(fx(slug + '-inversion.json')), { status: 200, headers: { 'Content-Type': 'application/json' } });
};
const api = (await import('../../db/api/index.mjs')).default;
const post = async body => { const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost' }, body: JSON.stringify(body) })); return { status: r.status, j: await r.json(), h: r.headers }; };
const get = async q => { const r = await api.fetch(new Request('https://fn.test/?' + q, { headers: { Origin: 'https://brennerjames4-png.github.io' } })); return { status: r.status, j: await r.json(), h: r.headers }; };

test('the trip API carries the current copy of wxpoint.js and the areas\' weather points', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../../db/sync_wx.mjs', import.meta.url)), '--check']);
});

test('weather {region}: one Open-Meteo request with every sample point, its own elevation, default cell selection', async () => {
  const r = await post({ action: 'weather', region: 'campiglio-dolomiti' });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  assert.equal(calls.length, 1);
  const u = new URL(calls[0]), w = region('campiglio-dolomiti').weather;
  assert.equal(u.searchParams.get('latitude'), w.points.map(p => p.lat).join(','));
  assert.equal(u.searchParams.get('longitude'), w.points.map(p => p.lon).join(','));
  assert.equal(u.searchParams.get('elevation'), w.points.map(p => p.elev).join(','));
  assert.equal(u.searchParams.get('cell_selection'), null, 'never cell_selection=nearest (or any override)');
  for (const v of ['temperature_2m', 'apparent_temperature', 'wind_speed_10m', 'wind_gusts_10m', 'wind_direction_10m', 'weather_code', 'cloud_cover', 'snowfall', 'freezing_level_height', 'visibility'])
    assert.ok(u.searchParams.get('hourly').split(',').includes(v), v);
  assert.equal(u.searchParams.get('minutely_15'), 'temperature_2m');
  assert.equal(u.searchParams.get('forecast_hours'), '48');
  assert.ok(+u.searchParams.get('past_hours') >= 2, 'a few past hours so "now" interpolates');
  // compact profile: the points, 24 hours of every field, the 15-minute temperatures, the credit
  const P = r.j;
  assert.equal(P.region, 'campiglio-dolomiti'); assert.equal(P.pts.length, 10); assert.equal(P.h.n, 24); assert.equal(P.m.n, 96);
  assert.equal(P.src, 'Weather data by Open-Meteo.com');
  assert.equal(P.h.t0, Date.parse('2026-02-23T23:00:00Z'), 'local fixture times become UTC ms (Europe/Rome, +1 h)');
  assert.deepEqual(P.h.t[2].slice(8, 9), [1.6], 'Madonna di Campiglio 08:00 from the fixture');
  for (const k of ['t', 'f', 'w', 'g', 'd', 'c', 'cc', 's', 'z', 'v']) assert.equal(P.h[k].length, 10, k);
  assert.ok(JSON.stringify(P).length < 60000, 'small enough for a phone on the mountain');
  assert.equal(r.h.get('access-control-allow-origin'), 'capacitor://localhost');
});

test('kept 15 minutes per area: no second request inside that, a new one after', async () => {
  calls = [];
  clock += 5 * 60e3;
  assert.equal((await post({ action: 'weather', region: 'campiglio-dolomiti' })).status, 200);
  assert.equal(calls.length, 0);
  assert.equal((await post({ action: 'weather', region: 'livigno' })).status, 200);
  assert.equal(calls.length, 1, 'each area has its own copy');
  clock += 11 * 60e3;
  assert.equal((await post({ action: 'weather', region: 'campiglio-dolomiti' })).status, 200);
  assert.equal(calls.length, 2);
});

test('GET ?action=weather&region=: same profile, cacheable until the server copy is due', async () => {
  calls = [];
  const r = await get('action=weather&region=campiglio-dolomiti');
  assert.equal(r.status, 200); assert.equal(calls.length, 0);
  assert.equal(r.j.pts.length, 10);
  const m = /public, max-age=(\d+)/.exec(r.h.get('cache-control'));
  assert.ok(m && +m[1] > 0 && +m[1] <= 900, r.h.get('cache-control'));
  assert.equal(r.h.get('access-control-allow-origin'), 'https://brennerjames4-png.github.io');
  assert.equal((await get('action=weather&region=nowhere')).status, 404);
  assert.equal((await get('action=weather')).status, 404);
});

test('unknown area: 404; upstream down: the last profile for up to 3 hours, then 503; retried at most once a minute', async () => {
  assert.equal((await post({ action: 'weather', region: 'nowhere' })).status, 404);
  assert.equal((await post({ action: 'weather', region: '../etc' })).status, 404);
  down = true; calls = [];
  clock += 20 * 60e3;
  const r = await post({ action: 'weather', region: 'campiglio-dolomiti' });
  assert.equal(r.status, 200, 'stale copy served'); assert.equal(calls.length, 1);
  clock += 30e3;
  await post({ action: 'weather', region: 'campiglio-dolomiti' });
  assert.equal(calls.length, 1, 'no new try within a minute of a failure');
  clock += 3 * 3600e3;
  assert.equal((await post({ action: 'weather', region: 'campiglio-dolomiti' })).status, 503);
  assert.equal((await post({ action: 'weather', region: 'ski-arlberg' })).status, 503, 'never fetched, upstream down');
  down = false; clock += 2 * 60e3;
  assert.equal((await post({ action: 'weather', region: 'ski-arlberg' })).status, 200);
});

test('every live area answers, with a profile the app can read at any point', async () => {
  const W = (await import('../../source/app/wxpoint.js')).default;
  for (const slug of ['campiglio-dolomiti', 'livigno', 'ski-arlberg', 'les-3-vallees', 'tignes-val-disere']) {
    clock += 16 * 60e3;
    const r = await post({ action: 'weather', region: slug });
    assert.equal(r.status, 200, slug);
    const w = region(slug).weather, P = r.j;
    assert.equal(P.model, w.model, slug);
    const x = W.at(P, { lat: w.points[0].lat, lon: w.points[0].lon, alt: w.points[0].elev, t: P.h.t0 + 8 * 3600e3 });
    assert.ok(Number.isFinite(x.t) && Number.isFinite(x.f) && x.w >= 0, slug);
  }
  Date.now = realNow;
});
