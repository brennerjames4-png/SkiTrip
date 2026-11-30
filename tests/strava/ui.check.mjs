// Loads the built site in headless Chromium at iPhone size with the trip API mocked, and walks the Strava UI:
// not switched on -> Connect with Strava -> callback page -> connected -> auto-record on; then a restored recording
// (a ski day saved on the phone) -> status line on the plan -> Finish -> gzipped GPX uploaded -> "On Strava".
// Needs the site served:  python3 -m http.server 8774 --bind 127.0.0.1   (from the repo root, after publish.py)
import { chromium } from 'playwright';
import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { laps } from './realdata.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:8774/';
const SHOTS = process.env.SHOTS || '';      // folder for screenshots (optional)
const threePath = new URL('../../mobile/node_modules/three/build/three.min.js', import.meta.url);
const THREE = fs.existsSync(threePath) ? fs.readFileSync(threePath) : null;
const PROFILE = { id: '11111111-1111-4111-8111-111111111111', name: 'Alice', gear: 'ski' };
const TRIP = { id: '22222222-2222-4222-8222-222222222222', name: 'URC Campiglio 2027', start_date: '2026-12-12', end_date: '2026-12-19', status: 'planned', invite_code: 'ski-abc', role: 'owner', region_slug: 'campiglio-dolomiti', region_name: 'Campiglio Dolomiti', members: 1 };
const CONNECTED = { configured: true, connected: true, can_upload: true, sport_type: 'AlpineSki', athlete: { id: '9876', name: 'Alice Alpine', url: 'https://www.strava.com/athletes/9876' }, uploads: [] };
let SV = { configured: false, connected: false, uploads: [] };
const uploads = [], errors = [];
const state = Buffer.from(JSON.stringify({ p: PROFILE.id, pf: 'web', x: 9999999999, n: 'x' })).toString('base64url') + '.sig';

function mock(action, b) {
  switch (action) {
    case 'me': return { email: 'alice@skitrip.test', profile: PROFILE, trips: [TRIP] };
    case 'load': return { trip: { ...TRIP, region: { slug: 'campiglio-dolomiti', name: 'Campiglio Dolomiti (Skirama)', timezone: 'Europe/Rome' } }, me: PROFILE.id,
      members: [{ id: PROFILE.id, name: 'Alice', role: 'owner', claimed: true, sharing: false }], places: [], items: [] };
    case 'strava_status': return SV;
    case 'strava_start': return { url: `${BASE}strava-callback.html?state=${state}&code=abc123&scope=read,activity:write` };
    case 'strava_connect': assert.equal(b.code, 'abc123'); assert.equal(b.state, state); SV = CONNECTED; return SV;
    case 'strava_upload': uploads.push(b); return { upload: { track_id: b.track_id, day: b.track_id.slice(0, 10), status: 'ready', url: 'https://www.strava.com/activities/123456', runs: b.stats.runs } };
    default: return { ok: true };
  }
}
async function context(browser, init, arg) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    permissions: ['geolocation'], geolocation: { latitude: 46.2297, longitude: 10.8262 }, serviceWorkers: 'block' });
  await ctx.route('**/*', async route => {
    const u = route.request().url();
    if (u.includes('neon.tech')) { const b = JSON.parse(route.request().postData() || '{}'); return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(mock(b.action, b)) }); }
    if (THREE && u.includes('cdnjs.cloudflare.com') && u.endsWith('three.min.js')) return route.fulfill({ status: 200, contentType: 'application/javascript', body: THREE });
    if (/fonts\.(googleapis|gstatic)\.com/.test(u)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (u.startsWith(BASE)) return route.continue();
    return route.fulfill({ status: 204, body: '' });
  });
  await ctx.addInitScript(init, arg);
  return ctx;
}
async function open(ctx, url = BASE) {
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('crash', () => console.error('PAGE CRASHED'));
  page.setDefaultTimeout(90000);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('#load.hide', { state: 'attached', timeout: 120000 });
  await page.waitForTimeout(1800);   // plan.js + strava.js start-up timers
  if (await page.isVisible('#gSki')) await page.click('#gSki');
  return page;
}
const shot = (page, n) => SHOTS ? page.screenshot({ path: `${SHOTS}/${n}.png` }) : null;
const text = (page, sel) => page.$eval(sel, e => e.innerText);

const browser = await chromium.launch();
try {
  // 1) connect flow
  if (!process.env.ONLY || process.env.ONLY === '1') {
    const ctx = await context(browser, () => { if (!localStorage.getItem('urc_auth')) { localStorage.setItem('urc_auth', 'tok-test'); localStorage.setItem('urc_group', '22222222-2222-4222-8222-222222222222'); } });
    const page = await open(ctx);
    await page.evaluate(() => window.campiglio.openPlan('account'));
    await page.waitForFunction(() => /Not switched on yet/.test(document.getElementById('pStrava')?.innerText || ''));
    await shot(page, '1-not-configured');
    SV = { configured: true, connected: false, uploads: [] };
    await page.evaluate(() => window.campiglio.openPlan('account'));
    await page.waitForSelector('#svConnect');
    assert.match(await text(page, '#pStrava'), /Powered by Strava/);
    assert.equal(await page.$eval('#svConnect', e => getComputedStyle(e).backgroundColor), 'rgb(252, 82, 0)');
    assert.ok((await page.$eval('#svConnect', e => e.getBoundingClientRect().height)) >= 48);
    await shot(page, '2-connect');
    await Promise.all([page.waitForURL(/#strava$|\/$/), page.click('#svConnect')]);
    await page.waitForSelector('#load.hide', { state: 'attached', timeout: 120000 });
    await page.waitForFunction(() => /Connected as/.test(document.getElementById('pStrava')?.innerText || ''), null, { timeout: 15000 });
    assert.equal(new URL(page.url()).hash, '', 'callback hash cleared');
    assert.match(await text(page, '#pStrava'), /Connected as\s+Alice Alpine/);
    assert.equal(await page.$eval('#pStrava a.svv', a => a.textContent), 'View on Strava');
    if (await page.isVisible('#gSki')) await page.click('#gSki');   // the map asks skis or board on every open
    await page.click('#svAuto');
    assert.equal(await text(page, '#svAuto'), 'On');
    assert.match(await text(page, '#pStrava'), /only to your own Strava account/);
    assert.equal(await page.evaluate(() => localStorage.getItem('urc_ski_auto')), '1');
    await shot(page, '3-connected');
    await ctx.close();
  }
  // 2) a ski day recorded earlier on this phone (app was closed): status line, Finish, upload
  if (!process.env.ONLY || process.env.ONLY === '2') {
    SV = CONNECTED;
    const t0 = Date.UTC(2026, 11, 14, 9, 0) / 1000;      // 10:00 in Italy
    const pts = laps(t0, 2), last = pts.at(-1)[0];
    const now = (last + 600) * 1000;                       // 10 min after the last point
    const seed = { pts, st: { mode: 'recording', pre: [], track: { id: '2026-12-14', day: '2026-12-14', t0 }, lastT: last, lastInsideT: last, lastMoveT: last, anchor: null, nTry: 0 },
      days: [{ id: '2026-12-14', day: '2026-12-14', state: 'recording', t0 }], sv: CONNECTED };
    const ctx = await context(browser, s => {
      if (localStorage.getItem('urc_auth')) return;
      localStorage.setItem('urc_auth', 'tok-test'); localStorage.setItem('urc_group', '22222222-2222-4222-8222-222222222222');
      localStorage.setItem('urc_ski_auto', '1'); localStorage.setItem('urc_strava', JSON.stringify(s.sv));
      localStorage.setItem('urc_ski_state', JSON.stringify(s.st)); localStorage.setItem('urc_ski_days', JSON.stringify(s.days));
      for (let k = 0; k * 250 < s.pts.length; k++) localStorage.setItem('urc_ski_p_2026-12-14_' + k, JSON.stringify(s.pts.slice(k * 250, (k + 1) * 250)));
    }, seed);
    await ctx.clock.setFixedTime(new Date(now));          // Date.now() is "10 minutes after the last point" from the first script on
    const p2 = await open(ctx);
    assert.equal(uploads.length, 0, 'the restored day keeps recording (not finished at start-up)');
    await p2.evaluate(() => window.campiglio.openPlan('plan'));
    if (process.env.DEBUG) { await p2.waitForTimeout(4000); console.log(await p2.evaluate(() => [Date(), localStorage.getItem('urc_ski_state'), localStorage.getItem('urc_ski_days'), document.getElementById('planp').innerText.slice(0, 600)])); }
    await p2.waitForSelector('.svchip', { timeout: 15000 });
    assert.match(await text(p2, '.svchip'), /Recording your ski day · 2 runs/);
    await shot(p2, '4-plan-recording');
    await p2.evaluate(() => window.campiglio.openPlan('account'));
    await p2.waitForSelector('#svFinish');
    assert.match(await text(p2, '#pStrava'), /Recording since/);
    await shot(p2, '5-account-recording');
    await p2.click('#svFinish');
    await p2.waitForFunction(() => /On Strava ✓/.test(document.getElementById('pStrava')?.innerText || ''), null, { timeout: 15000 });
    assert.equal(uploads.length, 1);
    const u = uploads[0];
    assert.equal(u.track_id, '2026-12-14'); assert.equal(u.data_type, 'gpx.gz');
    assert.equal(u.name, 'SkiTrip: Madonna di Campiglio, 2 runs'); assert.equal(u.stats.runs, 2);
    assert.match(u.description, /2 runs · [\d,]+ m down/);
    const gpx = zlib.gunzipSync(Buffer.from(u.file, 'base64')).toString();
    assert.match(gpx, /^<\?xml[^>]+\?>\n<gpx version="1.1" creator="SkiTrip"/);
    assert.ok((gpx.match(/<trkpt /g) || []).length > 100);
    assert.equal(await p2.evaluate(() => localStorage.getItem('urc_ski_p_2026-12-14_0')), null, 'sent day removed from the phone');
    assert.equal(await p2.$eval('#pStrava .svd a.svv', a => a.getAttribute('href')), 'https://www.strava.com/activities/123456');
    await shot(p2, '6-sent');
    await ctx.close();
  }
} finally { await browser.close(); }
const real = errors.filter(e => !/WebGL|GPU stall|GL Driver|GroupMarkerNotSet/i.test(e));
if (real.length) { console.error('Console errors:\n' + real.join('\n')); process.exit(1); }
console.log('UI check passed: connect flow, auto-record switch, restored recording, finish + upload. No console errors.' + (errors.length ? ` (${errors.length} WebGL driver messages ignored)` : ''));
