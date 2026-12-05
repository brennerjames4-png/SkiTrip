// Battery changes vs location accuracy. Loads the built site in headless Chromium at iPhone size with a fake GPS and
// checks that saving battery never costs accuracy where it matters:
//   1. the blue dot, directions and ski-day recording always get the precise (GPS) watcher;
//   2. the dot still follows every real move: skipping redraws for "no visible change" never leaves it more than 1.5 m
//      behind the newest fix, and its accuracy circle and heading still update;
//   3. coarse (no-GPS) fixes are only used when nothing needs precision: far from the ski area, or sharing / waiting for
//      skiing with the map closed;
//   4. a real ski day on the map data, with the recorder waiting on coarse fixes until you move, records the same runs,
//      vertical and distance as the old always-precise watcher;
//   5. stopped mid-day (GPS resting on rough fixes), precise GPS comes back as soon as you move: from the motion chip
//      (faked here through window.__ski.mwOnAct), a rough fix that has certainly moved, or a fix at skiing speed.
// Run (from tests/strava, after `python3 source/pipeline/publish.py` at the repo root):  node geo.check.mjs
// It serves the repo root itself on a free port. Needs playwright (npm install in tests/strava).
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { laps, ll } from './realdata.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '');
const threePath = new URL('../../mobile/node_modules/three/build/three.min.js', import.meta.url);
const THREE = fs.existsSync(threePath) ? fs.readFileSync(threePath) : null;
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.webmanifest': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const PROFILE = { id: '11111111-1111-4111-8111-111111111111', name: 'Alice', gear: 'ski' };
const TRIP = { id: '22222222-2222-4222-8222-222222222222', name: 'Test trip', start_date: '2026-12-12', end_date: '2026-12-19', status: 'planned', invite_code: 'ski-abc', role: 'owner', region_slug: 'campiglio-dolomiti', region_name: 'Campiglio' };
const CONNECTED = { configured: true, connected: true, can_upload: true, sport_type: 'AlpineSki', athlete: { id: '1', name: 'Alice' }, uploads: [] };
function mock(action, b) {
  switch (action) {
    case 'me': return { email: 'alice@skitrip.test', profile: PROFILE, trips: [TRIP] };
    case 'load': return { trip: { ...TRIP, region: { slug: 'campiglio-dolomiti', name: 'Campiglio', timezone: 'Europe/Rome' } }, me: PROFILE.id, members: [{ id: PROFILE.id, name: 'Alice', role: 'owner', claimed: true, sharing: false }], places: [], items: [] };
    case 'strava_status': return CONNECTED;
    case 'strava_upload': return { upload: { track_id: b.track_id, day: b.track_id.slice(0, 10), status: 'ready', url: 'https://www.strava.com/activities/1', runs: b.stats.runs } };
    default: return { ok: true };
  }
}
// Fake GPS: records every watchPosition call and its options; window.__push(fix) delivers a fix to the live watchers.
function fakeGps(auth) {
  const G = window.__geo = { calls: [], live: new Map(), n: 0 };
  navigator.geolocation.watchPosition = (ok, err, opt) => { const id = ++G.n; G.live.set(id, { ok, err, opt: { ...opt } }); G.calls.push({ ...opt }); return id; };
  navigator.geolocation.clearWatch = id => { G.live.delete(id); };
  window.__push = f => { for (const w of G.live.values()) w.ok({ coords: { latitude: f.lat, longitude: f.lon, accuracy: f.acc, altitude: f.alt ?? null, speed: f.speed ?? null, heading: f.heading ?? null }, timestamp: f.t || Date.now() }); };
  window.__mode = () => { const w = [...G.live.values()]; return w.length === 0 ? 'off' : w.length > 1 ? 'two watchers!' : w[0].opt.enableHighAccuracy ? 'precise' : 'coarse'; };
  let hidden = false; Object.defineProperty(document, 'hidden', { get: () => hidden }); Object.defineProperty(document, 'visibilityState', { get: () => hidden ? 'hidden' : 'visible' });
  window.__hide = h => { hidden = h; document.dispatchEvent(new Event('visibilitychange')); };
  const q = navigator.permissions.query.bind(navigator.permissions); navigator.permissions.query = d => d && d.name === 'geolocation' ? Promise.resolve({ state: 'granted' }) : q(d);
  if (auth && !localStorage.getItem('urc_auth')) { localStorage.setItem('urc_auth', 'tok-test'); localStorage.setItem('urc_group', '22222222-2222-4222-8222-222222222222'); localStorage.setItem('urc_ski_auto', '1');
    localStorage.setItem('urc_strava', JSON.stringify(auth)); }
}
async function open(browser, auth) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  await ctx.route('**/*', async route => { const u = route.request().url();
    if (u.includes('neon.tech')) { const b = JSON.parse(route.request().postData() || '{}'); return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(mock(b.action, b)) }); }
    if (THREE && u.includes('cdnjs.cloudflare.com') && u.endsWith('three.min.js')) return route.fulfill({ status: 200, contentType: 'application/javascript', body: THREE });
    if (u.startsWith(BASE) || u.includes('cdnjs.cloudflare.com')) return route.continue();
    return route.fulfill({ status: 204, body: '' }); });
  await ctx.addInitScript(fakeGps, auth || null);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  if (auth) await page.clock.setFixedTime(new Date('2026-12-14T07:40:00Z'));   // 08:40 in Campiglio, in season
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__gps && window.__mode, null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return { ctx, page, errors };
}
const mode = page => page.evaluate(() => window.__mode());
const push = (page, f) => page.evaluate(f => { window.__push(f); return new Promise(r => setTimeout(r, 0)); }, f);
const settle = page => page.waitForTimeout(50);   // the shared watcher restarts on a promise chain
const off = (a, b) => { const [ax, az] = [(a.lon - 10.8262) * 77030, -(a.lat - 46.2297) * 111190]; return Math.hypot(ax - b.x, az - b.z); };
const results = [];
const ok = (name, detail) => { results.push([name, detail]); console.log('  ok  ' + name + (detail ? ' · ' + detail : '')); };

const browser = await chromium.launch();
try {
  // ---------- 1-3: the blue dot ----------
  {
    const { ctx, page, errors } = await open(browser);
    const start = { lat: 46.2297, lon: 10.8262, acc: 6 };   // Madonna di Campiglio
    await push(page, start); await settle(page);
    assert.equal(await mode(page), 'precise'); ok('Map open in the ski area: one watcher, precise GPS');
    // walk 300 fixes in small and bigger steps and check the dot never trails the newest fix by more than 1.5 m
    let worst = 0, redraws = 0, lat = start.lat, lon = start.lon; const steps = [0.3, 0.8, 1.2, 2, 3, 5, 10];
    for (let i = 0; i < 300; i++) { const m = steps[i % steps.length]; lat += m / 111190 * Math.cos(i / 40); lon += m / 77030 * Math.sin(i / 40);
      const before = await page.evaluate(() => window.__gps.fix && window.__gps.fix.x);
      await push(page, { lat, lon, acc: 6 });
      const f = await page.evaluate(() => ({ ...window.__gps.fix })); if (f.x !== before) redraws++;
      worst = Math.max(worst, off({ lat, lon }, f)); }
    assert.ok(worst <= 1.5, 'dot trails the fix by ' + worst.toFixed(2) + ' m'); ok('Blue dot follows every move', `furthest behind the newest fix: ${worst.toFixed(2)} m (GPS error itself is 5 m+); redrew on ${redraws} of 300 fixes`);
    await push(page, { lat, lon, acc: 25 }); assert.equal(await page.evaluate(() => window.__gps.fix.acc), 25); ok('Accuracy circle updates when the fix gets worse');
    await push(page, { lat, lon, acc: 25, speed: 3, heading: 90 }); assert.equal(await page.evaluate(() => window.__gps.fix.hd), 90);
    await push(page, { lat, lon, acc: 25, speed: 3, heading: 130 }); assert.equal(await page.evaluate(() => window.__gps.fix.hd), 130); ok('Heading wedge updates when you turn');
    // far from the ski area -> coarse; back -> precise again
    await push(page, { lat: 45.4642, lon: 9.19, acc: 30 }); await settle(page); assert.equal(await mode(page), 'coarse');
    await push(page, start); await settle(page); assert.equal(await mode(page), 'precise'); ok('Far away (Milan): coarse; back in the ski area: precise again');
    // page hidden -> nothing watching (map only)
    await page.evaluate(() => window.__hide(true)); await settle(page); assert.equal(await mode(page), 'off');
    await page.evaluate(() => window.__hide(false)); await settle(page); assert.equal(await mode(page), 'precise'); ok('Screen off / app in background: map stops watching; back: precise');
    // other features share the one watcher; precise wins whenever anyone needs it
    await page.evaluate(() => window.__hide(true)); await settle(page);
    await page.evaluate(() => geoSub('share', { filter: 15, acc: 'low', msg: 'x' }, () => {})); await settle(page); assert.equal(await mode(page), 'coarse');
    await page.evaluate(() => window.__hide(false)); await settle(page); assert.equal(await mode(page), 'precise');
    await page.evaluate(() => window.__hide(true)); await page.evaluate(() => geoSub('nav', { filter: 3, msg: 'Directions are on.' }, () => {})); await settle(page); assert.equal(await mode(page), 'precise');
    await page.evaluate(() => { geoUnsub('nav'); geoUnsub('share'); }); await settle(page); assert.equal(await mode(page), 'off');
    ok('Sharing alone: coarse; with the map open or directions on: precise; never two watchers at once');
    assert.deepEqual(errors, []); await ctx.close();
  }
  // ---------- 4: a real ski day, old always-precise watcher vs the new coarse-until-you-move one ----------
  const t0 = Date.parse('2026-12-14T07:45:00Z') / 1000, track = laps(t0, 3);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  async function day(precision) {
    const { ctx, page, errors } = await open(browser, CONNECTED);
    await page.evaluate(() => window.__hide(true)); await settle(page);   // phone in the pocket: only the recorder watches
    const armedMode = await mode(page); let coarseFixes = 0, coarseRec = 0, startedAt = null; const phases = {};
    for (const [t, lat, lon, alt] of track) {
      await page.clock.setFixedTime(new Date(t * 1000));
      const m = precision === 'old' ? 'precise' : await mode(page);
      if (m === 'coarse') { coarseFixes++; if (startedAt != null) coarseRec++; const r = 60 * rnd(), a = rnd() * 6.283; await push(page, { lat: lat + r * Math.cos(a) / 111190, lon: lon + r * Math.sin(a) / 77030, acc: 100, alt: null, t: t * 1000 }); }
      else await push(page, { lat, lon, acc: 5, alt, t: t * 1000 });
      await settle(page);
      if (startedAt != null) { const ph = await page.evaluate(() => window.__ski.ski.ph.k); phases[ph] = (phases[ph] || 0) + 1; }
      if (startedAt == null && await page.evaluate(() => { const s = window.__ski.ski; return !!(s.R && s.R.s.mode === 'recording'); })) { startedAt = t; if (precision === 'new') assert.equal(await mode(page), 'precise', 'recording uses precise GPS'); }
    }
    const d = await page.evaluate(() => { const d = window.__ski.skiFinish('test'); return d && { runs: d.runs, vertical: d.vertical, distance: d.distance, list: d.list }; });
    assert.deepEqual(errors, []); await ctx.close();
    return { armedMode, coarseFixes: coarseFixes - coarseRec, coarseRec, phases, startedAt, ...d };
  }
  const oldDay = await day('old'), newDay = await day('new');
  if (process.env.DEBUG) console.log(JSON.stringify({ oldDay, newDay }, null, 1));
  assert.equal(newDay.armedMode, 'coarse', 'waiting for skiing uses coarse fixes');
  assert.ok(newDay.startedAt != null, 'the day started');
  assert.equal(newDay.runs, oldDay.runs); assert.equal(newDay.vertical, oldDay.vertical);
  assert.ok(Math.abs(newDay.distance - oldDay.distance) <= Math.max(30, oldDay.distance * .01), `distance ${newDay.distance} vs ${oldDay.distance}`);
  ok('Ski day: waiting for skiing on coarse fixes, precise once you move', `${newDay.coarseFixes} coarse fixes before the first lift`);
  assert.ok(newDay.coarseRec > 0 && newDay.phases.lift > 0 && newDay.phases.still > 0, 'GPS eased off on lifts and in the queue: ' + JSON.stringify(newDay.phases));
  const share = Math.round(100 * newDay.coarseRec / (Object.values(newDay.phases).reduce((a, b) => a + b, 0) || 1));
  ok('While recording, GPS eases off in the lift queue and on lifts', `${share}% of fixes coarse · ${JSON.stringify(newDay.phases)}`);
  assert.equal(newDay.list.length, oldDay.list.length);
  newDay.list.forEach((r, i) => { const o = oldDay.list[i]; assert.equal(r.name, o.name); assert.equal(r.drop, o.drop);
    assert.ok(Math.abs(r.dist - o.dist) <= Math.max(20, o.dist * .01), `run ${i + 1} distance ${r.dist} vs ${o.dist}`); assert.ok(Math.abs(r.top - o.top) <= .5, `run ${i + 1} top ${r.top} vs ${o.top}`); });
  ok('Every run has the same piste, distance and top speed as before', newDay.list.map((r, i) => `run ${i + 1}: ${r.name}, ${r.dist} m, top ${(r.top * 3.6).toFixed(0)} km/h`).join(' · '));
  ok('Same day recorded as before', `old: ${oldDay.runs} runs, ${oldDay.vertical} m down, ${(oldDay.distance / 1000).toFixed(2)} km · new: ${newDay.runs} runs, ${newDay.vertical} m down, ${(newDay.distance / 1000).toFixed(2)} km`);
  // ---------- 5: stopped mid-day (lunch): waking precise GPS again ----------
  {
    const { ctx, page, errors } = await open(browser, CONNECTED);
    await page.evaluate(() => window.__hide(true)); await settle(page);
    let at = null;
    for (const [t, lat, lon, alt] of track) {
      await page.clock.setFixedTime(new Date(t * 1000)); await push(page, { lat, lon, acc: 5, alt, t: t * 1000 }); await settle(page);
      if (await page.evaluate(() => window.__ski.ski.R.s.mode === 'recording')) { at = { t, lat, lon }; break; }
    }
    assert.ok(at, 'recording started');
    let now = at.t;
    const still = async () => { now += 60; await page.clock.setFixedTime(new Date(now * 1000));
      await page.evaluate(([lat, lon]) => window.__ski.phSet('still', { a: window.__ski.xy(lat, lon) }), [at.lat, at.lon]); await settle(page);
      assert.equal(await mode(page), 'coarse'); };
    const ph = () => page.evaluate(() => window.__ski.ski.ph.k);
    const act = a => page.evaluate(a => window.__ski.mwOnAct(a), a);
    const moveBy = (m, deg) => ({ lat: at.lat + m * Math.cos(deg) / 111190, lon: at.lon + m * Math.sin(deg) / 77030 });
    const base = { stationary: false, walking: false, running: false, cycling: false, automotive: false, unknown: false };
    // rough fixes wandering inside their own error don't wake it
    await still();
    for (let i = 0; i < 12; i++) { now += 20; await page.clock.setFixedTime(new Date(now * 1000)); await push(page, { ...moveBy(55, i), acc: 100, t: now * 1000 }); await settle(page); }
    assert.equal(await ph(), 'still'); ok('Lunch: rough fixes jumping around within their error keep the GPS resting');
    // motion chip: sitting, walking and one medium jolt don't wake it
    await act({ ...base, stationary: true, confidence: 2 }); await act({ ...base, walking: true, confidence: 2 }); await act({ ...base, unknown: true, confidence: 0 });
    await act({ ...base, automotive: true, confidence: 1 }); now += 45; await page.clock.setFixedTime(new Date(now * 1000)); await act({ ...base, automotive: true, confidence: 1 });
    assert.equal(await ph(), 'still'); ok('Motion chip: sitting, walking round the hut and single jolts don\'t wake the GPS');
    // two medium readings close together, or one high-confidence one, wake it at once
    now += 5; await page.clock.setFixedTime(new Date(now * 1000)); await act({ ...base, automotive: true, confidence: 1 }); await settle(page);
    assert.equal(await ph(), 'ski'); assert.equal(await mode(page), 'precise');
    await still(); await act({ ...base, unknown: true, confidence: 2 }); await settle(page);
    assert.equal(await ph(), 'ski'); assert.equal(await mode(page), 'precise'); ok('Motion chip: setting off wakes precise GPS straight away');
    // no motion chip (website, permission off): a rough fix that has certainly moved wakes it sooner than before (150 m)
    await still(); now += 20; await page.clock.setFixedTime(new Date(now * 1000)); await push(page, { ...moveBy(110, 2.2), acc: 65, t: now * 1000 }); await settle(page);
    assert.notEqual(await ph(), 'still'); ok('No motion chip: a rough fix 110 m away (error 65 m) wakes it', 'needed 150 m before');
    // a GPS fix that reports skiing speed wakes it even before it has gone far
    await still(); now += 20; await page.clock.setFixedTime(new Date(now * 1000)); await push(page, { ...moveBy(15, 1), acc: 8, speed: 6, t: now * 1000 }); await settle(page);
    assert.equal(await ph(), 'ski'); assert.equal(await mode(page), 'precise'); ok('A fix moving at skiing speed wakes it at once');
    assert.deepEqual(errors, []); await ctx.close();
  }
  console.log(`\ngeo.check: all ${results.length} checks passed`);
} finally { await browser.close(); server.close(); }
