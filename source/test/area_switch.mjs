// Area switching end to end: node source/test/area_switch.mjs <siteDir> [shotsDir]
// An existing Campiglio user (the old global localStorage keys) opens the map: the keys move into the Campiglio slot;
// they switch to the _stub area through the area picker (?dev=1), the last area is remembered, then they switch back and
// My places, gear, plans, position and ski days are all still there. Fails on any console error.
// Needs `npm install` in tests/strava (Playwright) and mobile (three.js); CHROME=<path> for another Chromium.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import(process.env.PW || new URL('../../tests/strava/node_modules/playwright/index.mjs', import.meta.url).href);
const site = process.argv[2], SHOTS = process.argv[3];
const THREE = fs.readFileSync(process.env.THREE_JS || new URL('../../mobile/node_modules/three/build/three.min.js', import.meta.url), 'utf8');
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(site, p);
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.json') ? 'application/json' : 'text/plain' }); r.end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: process.env.CHROME || process.env.HOME + '/Library/Caches/ms-playwright/chromium-1217/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await ctx.route('**/*', r => { const u = r.request().url(); if (u.includes('three.min.js')) return r.fulfill({ body: THREE, contentType: 'application/javascript' }); return u.startsWith(BASE) ? r.continue() : r.abort(); });
const errs = [], fetched = [];
const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push('pageerror ' + e)); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource: net::ERR_FAILED/.test(m.text())) errs.push('console ' + m.text()); });
pg.on('request', r => { if (r.url().includes('/regions/')) fetched.push(new URL(r.url()).pathname.replace(/^\/regions\//, '')); });
const ok = (name, c, info) => { console.log((c ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : '')); if (!c) process.exitCode = 1; };
const ready = async () => { await pg.waitForSelector('#load.hide', { state: 'attached', timeout: 120000 }); await pg.waitForTimeout(1500); };
// 1. An existing user from before areas: the old global keys
await pg.goto(BASE + 'privacy.html');
await pg.evaluate(() => { localStorage.clear(); const S = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  S('urc_me', { x: 600, z: 400 }); S('urc_favs', { stay: { n: 'Hotel Test', addr: 'Via Test 1', type: 'Hotel', x: 300, z: 200 }, locker: null, base: null, lockerAtStay: false, apres: true });
  S('urc_dwell', { x: 1, z: 2, t0: 1, tl: 2 }); S('urc_wx', { c: -3, code: 0, day: 1, at: Date.now() }); S('urc_gear', 'board'); S('urc_units', { t: 'c', d: 'm' });
  S('urc_plan_cache', { trip: { id: 't1', name: 'Test trip' } }); S('urc_group', 't1'); S('urc_ski_days', [{ id: 'd1', day: '2027-01-10' }]); S('urc_ski_state', { mode: 'idle' }); });
await pg.goto(BASE + 'index.html?dev=1'); await ready();
const st1 = await pg.evaluate(() => ({ slug: skimap.region.slug, home: skimap.PL.filter(p => p.g === 'My places').map(p => p.n), keys: Object.keys(localStorage).sort(), gear: localStorage.getItem('urc_gear'), me: skimap.st.pos.x }));
ok('opens Campiglio by default', st1.slug === 'campiglio-dolomiti', st1.slug);
ok('old keys moved into the Campiglio slot', ['urc_me', 'urc_favs', 'urc_dwell', 'urc_wx', 'urc_ski_state'].every(k => !st1.keys.includes(k) && st1.keys.includes(k + ':campiglio-dolomiti')), st1.keys);
ok('global keys untouched', ['urc_gear', 'urc_units', 'urc_plan_cache', 'urc_group', 'urc_ski_days'].every(k => st1.keys.includes(k)));
ok('My places Home still there', st1.home.some(n => /Hotel Test/.test(n)), st1.home);
ok('saved position kept', st1.me === 600, st1.me);
ok('Campiglio files fetched', ['data.json', 'hm.txt', 'osm_towns.json', 'spots.json', 'roads.json'].every(f => fetched.some(u => u.startsWith('campiglio-dolomiti/' + f))) && !fetched.some(u => u.startsWith('_stub/')), fetched);
// 2. Switch through the picker: Map › All ski areas › the stub card
fetched.length = 0;
await pg.evaluate(() => { document.getElementById('fLayers').click(); }); await pg.waitForTimeout(300); await pg.evaluate(() => document.getElementById('lyrAreas').click()); await pg.waitForTimeout(500);
const cards = await pg.evaluate(() => [...document.querySelectorAll('[data-area]')].map(e => e.dataset.area));
ok('picker lists both areas with ?dev=1', cards.includes('campiglio-dolomiti') && cards.includes('_stub'), cards);
if (SHOTS) await pg.screenshot({ path: SHOTS + '/picker.png' });
await pg.fill('#aFind', 'stub'); await pg.waitForTimeout(200);
ok('picker search filters', (await pg.evaluate(() => [...document.querySelectorAll('[data-area]')].map(e => e.dataset.area))).join() === '_stub');
await Promise.all([pg.waitForNavigation(), pg.click('[data-area="_stub"]')]); await ready();
const st2 = await pg.evaluate(() => ({ slug: skimap.region.slug, url: location.search, home: skimap.PL.filter(p => p.g === 'My places').length, runs: skimap.runs.length, gear: localStorage.getItem('urc_gear'), last: localStorage.getItem('urc_region'), kinds: skimap.runs.map(o => o.r.k).join() }));
ok('stub area loaded through the picker', st2.slug === '_stub' && /region=_stub/.test(st2.url), st2);
ok('only the stub files fetched', fetched.length > 0 && fetched.every(u => u.startsWith('_stub/')), fetched);
ok('stub has its own (empty) My places; gear is global', st2.home === 0 && st2.gear === 'board', st2);
if (SHOTS) await pg.screenshot({ path: SHOTS + '/stub.png' });
// a route on the stub (green run + lift), and the ski-route card
const rt = await pg.evaluate(() => { const c = skimap, P = c.PL, i = n => P.findIndex(p => p.n === n); document.getElementById('rFrom').value = String(i('Stubdorf')); document.getElementById('rTo').value = String(P.findIndex(p => p.hut != null)); c.findRoute(); return document.getElementById('rOut').innerText.slice(0, 400); });
ok('a route works on the stub', /Ride Stub Express/.test(rt) && /green runs only/.test(rt), rt);
// 3. Reload with no ?region: the last area opened comes back
await pg.goto(BASE + 'index.html'); await ready();
ok('last area remembered', await pg.evaluate(() => skimap.region.slug) === '_stub');
// 4. Back to Campiglio through the picker
await pg.evaluate(() => { document.getElementById('fLayers').click(); }); await pg.waitForTimeout(300); await pg.evaluate(() => document.getElementById('lyrAreas').click()); await pg.waitForTimeout(500);
await Promise.all([pg.waitForNavigation(), pg.click('[data-area="campiglio-dolomiti"]')]); await ready();
const st3 = await pg.evaluate(() => ({ slug: skimap.region.slug, home: skimap.PL.filter(p => p.g === 'My places').map(p => p.n), gear: localStorage.getItem('urc_gear'), plan: localStorage.getItem('urc_plan_cache'), me: skimap.st.pos.x, days: localStorage.getItem('urc_ski_days') }));
ok('back on Campiglio', st3.slug === 'campiglio-dolomiti');
ok('My places, gear, plans, position and ski days kept', st3.home.some(n => /Hotel Test/.test(n)) && st3.gear === 'board' && /Test trip/.test(st3.plan) && st3.me === 600 && /d1/.test(st3.days), st3);
// 5. The default ?region= for an unknown slug falls back to the default area
await pg.goto(BASE + 'index.html?region=nowhere'); await ready();
ok('unknown ?region falls back to the default area', await pg.evaluate(() => skimap.region.slug) === 'campiglio-dolomiti');
ok('no console errors', !errs.length, errs);
await b.close(); srv.close();
