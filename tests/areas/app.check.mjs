// The iOS app's remote areas, in headless Chromium at iPhone size (375x812), using the built mobile/www:
//  - mobile/www is built with AREA_BASE pointing at a local area server (a copy of the repo's regions/, sent slowly in
//    chunks with Access-Control-Allow-Origin: * like GitHub Pages) that the test starts and stops to go on and off line,
//  - Capacitor is faked: isNativePlatform() is true and the Filesystem plugin is backed by IndexedDB (it survives reloads),
//  - the trip API is mocked (its `regions` action serves the catalogue the test sets; offline it fails).
// Checks: very first launch with no network says "connect to the internet once" with a retry; the retry downloads
// Campiglio; a new area from the server catalogue appears in the picker; Download shows progress; areas open with the
// area server stopped; a version change downloads in the background and is used on the next open; Remove works; an
// area needing a newer app asks for an update. Then the website build (repo root) loads exactly as before.
// Needs: python3 source/pipeline/publish.py, mobile/node_modules (three, @fontsource) and this folder's node_modules.
// Run: node app.check.mjs   (SHOTS=<folder> saves screenshots)
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const SHOTS = process.env.SHOTS || '';
const APP_PORT = +process.env.APP_PORT || 8781, AREA_PORT = +process.env.AREA_PORT || 8782, WEB_PORT = +process.env.WEB_PORT || 8783;   // env: when another process has a port
const APP = `http://127.0.0.1:${APP_PORT}/`, AREAS = `http://127.0.0.1:${AREA_PORT}/regions/`, WEB = `http://127.0.0.1:${WEB_PORT}/`;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'skitrip-areas-'));
const errors = [], areaHits = [];
const log = (...a) => console.log('·', ...a);

// ---------- build mobile/www against the local area server ----------
execFileSync(process.execPath, [path.join(ROOT, 'mobile/scripts/build-www.mjs')], { env: { ...process.env, AREA_BASE: AREAS }, stdio: 'inherit' });
const WWW = path.join(ROOT, 'mobile/www');
assert.ok(!fs.existsSync(path.join(WWW, 'regions')), 'the app bundles no area files');
const html = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
assert.ok(html.includes(`const AREA_BASE="${AREAS}"`));

// ---------- servers ----------
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.txt': 'text/plain', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
function serve(dir, port, { cors = false, slow = false, hits = null } = {}) {
  const sockets = new Set();
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'); let p = path.join(dir, decodeURIComponent(u.pathname));
    if (!p.startsWith(dir)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    const h = { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-cache' };
    if (cors) h['Access-Control-Allow-Origin'] = '*';
    if (!fs.existsSync(p)) { res.writeHead(404, h); return res.end('not found'); }
    if (hits) hits.push(u.pathname + u.search);
    const buf = fs.readFileSync(p); h['Content-Length'] = buf.length; res.writeHead(200, h);
    if (!slow) return res.end(buf);
    for (let o = 0; o < buf.length; o += 32768) { res.write(buf.subarray(o, o + 32768)); await new Promise(r => setTimeout(r, 12)); }
    res.end();
  });
  srv.on('connection', s => { sockets.add(s); s.on('close', () => sockets.delete(s)); });
  return new Promise(ok => srv.listen(port, '127.0.0.1', () => ok({ close: () => new Promise(c => { for (const s of sockets) s.destroy(); srv.close(c); }) })));
}
// the area server's content: a copy of the published regions/ plus a server-only area made from the _stub test area
const AREA_DIR = path.join(TMP, 'site');
fs.cpSync(path.join(ROOT, 'regions'), path.join(AREA_DIR, 'regions'), { recursive: true });
{ const d = path.join(AREA_DIR, 'regions/new-test-area'); fs.cpSync(path.join(ROOT, 'regions/_stub'), d, { recursive: true });
  const r = JSON.parse(fs.readFileSync(path.join(d, 'region.json'), 'utf8')); delete r.hidden; Object.assign(r, { slug: 'new-test-area', name: 'Brand New Test Area', shortName: 'New area' });
  fs.writeFileSync(path.join(d, 'region.json'), JSON.stringify(r)); }
const catEntry = slug => {   // a catalogue entry for what the area server has now (v = a hash of the files)
  const d = path.join(AREA_DIR, 'regions', slug), region = JSON.parse(fs.readFileSync(path.join(d, 'region.json'), 'utf8'));
  const names = ['region.json', ...['data.json', 'hm.txt', 'osm_towns.json', 'spots.json', 'roads.json', 'patches.json', 'runs_official.json', 'lifts_official.json', 'forest.txt'].filter(f => fs.existsSync(path.join(d, f)))];
  const h = crypto.createHash('sha256'); for (const f of names) h.update(fs.readFileSync(path.join(d, f)));
  const files = names.map(f => ({ name: f, bytes: fs.statSync(path.join(d, f)).size }));
  return { slug, v: h.digest('hex').slice(0, 12), files, bytes: files.reduce((a, f) => a + f.bytes, 0), hidden: false, minApp: 1, sort: 50, region };
};
const BUILT = JSON.parse(fs.readFileSync(path.join(ROOT, 'regions/catalogue.json'), 'utf8')).regions;
let CATALOGUE = null, apiOnline = false;   // what the mocked trip API's `regions` serves

let areaSrv = null;
const areasUp = async () => { if (!areaSrv) areaSrv = await serve(AREA_DIR, AREA_PORT, { cors: true, slow: true, hits: areaHits }); apiOnline = true; };
const areasDown = async () => { if (areaSrv) { await areaSrv.close(); areaSrv = null; } apiOnline = false; };
const appSrv = await serve(WWW, APP_PORT);

// ---------- fake Capacitor (native platform + Filesystem on IndexedDB) ----------
function fakeCapacitor() {
  const DB = () => new Promise((ok, no) => { const q = indexedDB.open('fakefs', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const op = (mode, fn) => DB().then(d => new Promise((ok, no) => { const t = d.transaction('f', mode), s = t.objectStore('f'); let out; fn(s, v => out = v); t.oncomplete = () => ok(out); t.onerror = () => no(t.error); }));
  const key = o => o.directory + ':' + o.path.replace(/^\/+/, '');
  const dirs = new Set();
  const Filesystem = {
    async writeFile(o) { dirs.add(o.directory); if (o.encoding !== 'utf8') throw new Error('expected utf8'); await op('readwrite', s => s.put(o.data, key(o))); return { uri: 'file:///' + key(o) }; },
    async readFile(o) { const v = await op('readonly', (s, set) => { const q = s.get(key(o)); q.onsuccess = () => set(q.result); }); if (v == null) throw new Error('File does not exist.'); return { data: v }; },
    async rmdir(o) { const p = key(o) + '/'; const ks = await op('readonly', (s, set) => { const q = s.getAllKeys(); q.onsuccess = () => set(q.result); }); await op('readwrite', s => ks.filter(k => k.startsWith(p)).forEach(k => s.delete(k))); },
    async readdir(o) { const p = key(o) + '/'; const ks = await op('readonly', (s, set) => { const q = s.getAllKeys(); q.onsuccess = () => set(q.result); });
      return { files: [...new Set(ks.filter(k => k.startsWith(p)).map(k => k.slice(p.length).split('/')[0]))].map(name => ({ name, type: 'directory' })) }; },
  };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', isPluginAvailable: n => n === 'Filesystem', Plugins: { Filesystem } };
  window.__fsDirs = dirs;
  window.__fsKeys = () => op('readonly', (s, set) => { const q = s.getAllKeys(); q.onsuccess = () => set(q.result); });
  // navigator.onLine follows the test's switch (sessionStorage survives reloads)
  Object.defineProperty(Navigator.prototype, 'onLine', { get: () => sessionStorage.getItem('t_off') !== '1', configurable: true });
  // keep every loading-screen text, to see the download progress
  new MutationObserver(() => { const l = document.getElementById('load'); if (l && l.textContent) { const a = JSON.parse(sessionStorage.getItem('t_load') || '[]'); if (a[a.length - 1] !== l.textContent) { a.push(l.textContent.slice(0, 120)); sessionStorage.setItem('t_load', JSON.stringify(a)); } } })
    .observe(document, { subtree: true, childList: true, characterData: true });
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  serviceWorkers: 'block', permissions: [] });
const apiCalls = [];
await ctx.route('**/*', async route => {
  const u = route.request().url();
  if (u.includes('neon.tech')) {
    const b = JSON.parse(route.request().postData() || '{}'); apiCalls.push(b.action);
    if (!apiOnline) return route.abort('internetdisconnected');
    const body = b.action === 'regions' ? (CATALOGUE || { regions: [] }) : { ok: true };
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });
  }
  if (u.startsWith(APP) || u.startsWith(WEB)) return route.continue();
  if (u.startsWith(`http://127.0.0.1:${AREA_PORT}/`)) return areaSrv ? route.continue() : route.abort('connectionrefused');
  return route.fulfill({ status: 204, body: '' });   // weather, fonts, live status…: not part of this test
});
await ctx.addInitScript(fakeCapacitor);

let page = null;
const shot = async name => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
async function open(url, { map = true } = {}) {
  if (!page) { page = await ctx.newPage(); page.on('pageerror', e => errors.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|could not load the ski area|ERR_/.test(m.text())) errors.push(m.text()); }); page.setDefaultTimeout(60000); }
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  if (map) { await page.waitForSelector('#load.hide', { state: 'attached', timeout: 90000 }); await page.waitForTimeout(800); if (await page.isVisible('#gSki')) await page.click('#gSki'); }
}
const fsIndex = () => page.evaluate(async () => { const C = window.Capacitor.Plugins.Filesystem; try { return JSON.parse((await C.readFile({ path: 'areas/index.json', directory: 'LIBRARY_NO_CLOUD', encoding: 'utf8' })).data); } catch (e) { return {}; } });
const fsKeys = () => page.evaluate(() => window.__fsKeys());
const openPicker = async () => { await page.evaluate(() => document.getElementById('lyrAreas').click()); await page.waitForSelector('#aList .acard');
  await page.evaluate(() => { const g = document.getElementById('shGrab'); for (let i = 0; g && i < 3 && !g.closest('.full'); i++) g.click(); }); await page.waitForTimeout(500); };
const cardText = slug => page.$eval(`[data-area="${slug}"]`, b => b.parentElement.innerText.replace(/\s+/g, ' '));
const loaded = () => page.evaluate(() => ({ slug: window.__RG && window.__RG.region.slug, v: window.__RG && window.__RG.region.v, spots: window.__RG && window.__RG.spots.length }));
const step = async (name, fn) => { log(name); await fn(); };

try {
  await step('1. very first launch, no network: plain message and a retry button', async () => {
    await areasDown();
    await open(APP, { map: false });
    await page.waitForSelector('#loadRetry');
    const t = await page.textContent('#load');
    assert.match(t, /Connect to the internet once to download this ski area/);
    assert.match(t, /Campiglio/);
    await shot('1-first-launch-offline');
  });

  await step('2. back online, Try again: Campiglio downloads (progress on the loading screen) and opens', async () => {
    await areasUp();
    await page.evaluate(() => sessionStorage.removeItem('t_load'));
    await page.click('#loadRetry');
    await page.waitForSelector('#load.hide', { state: 'attached', timeout: 90000 });
    if (await page.isVisible('#gSki')) await page.click('#gSki');
    const L = await loaded(); assert.equal(L.slug, 'campiglio-dolomiti');
    const texts = await page.evaluate(() => JSON.parse(sessionStorage.getItem('t_load') || '[]'));
    assert.ok(texts.some(t => /Downloading the Campiglio map… \d+%/.test(t)), 'progress shown: ' + texts.join(' | '));
    const idx = await fsIndex(); assert.ok(idx['campiglio-dolomiti'], 'kept on the phone');
    const keys = await fsKeys(); assert.ok(keys.some(k => k === `LIBRARY_NO_CLOUD:areas/campiglio-dolomiti/${idx['campiglio-dolomiti'].v}/data.json`), 'Filesystem, Library/NoCloud');
    assert.deepEqual([...await page.evaluate(() => [...window.__fsDirs])], ['LIBRARY_NO_CLOUD']);
    assert.ok(areaHits.some(h => h.startsWith('/regions/campiglio-dolomiti/hm.txt?v=')));
    log('   progress texts:', texts.filter(t => /%/.test(t)).slice(0, 3).join(' | '), '…');
    await shot('2-campiglio-downloaded');
  });

  await step('2b. the live trip API\'s old `regions` answer: built-in list without errors, else the website catalogue.json', async () => {
    const OLD = { regions: [{ slug: 'campiglio-dolomiti', name: 'Campiglio Dolomiti (Skirama)', country: 'IT', center_lat: 46.2297, center_lon: 10.8262, map_version: 'campiglio-v1', areas: [] }] };
    const cat = path.join(AREA_DIR, 'regions/catalogue.json'), keep = fs.readFileSync(cat);
    CATALOGUE = OLD; fs.rmSync(cat);
    // step 2 saved one from catalogue.json: wait for that background refresh to finish first, or it can land just after the
    // removal below (it starts 1.5 s after the area's files are read, so it can still be running when the map shows)
    await page.waitForFunction(() => localStorage.getItem('urc_catalogue') !== null, null, { timeout: 15000 });
    await page.evaluate(() => localStorage.removeItem('urc_catalogue'));
    await open(APP); await page.waitForTimeout(3500);   // the refresh runs 1.5 s after the map starts
    assert.ok(await page.evaluate(() => localStorage.getItem('urc_catalogue') === null), 'nothing usable: nothing saved');
    assert.deepEqual(await page.evaluate(() => window.SKI_REGIONS.map(r => r.slug)), BUILT.map(e => e.slug));
    assert.ok(await page.evaluate(() => !window.SKI_REGIONS.some(r => r.remote)), 'still the built-in list');
    fs.writeFileSync(cat, keep);   // a test build's Mac server (or the website) has catalogue.json: that is used instead
    await open(APP);
    await page.waitForFunction(() => window.SKI_REGIONS.some(r => r.remote), null, { timeout: 15000 });
    assert.ok(areaHits.some(h => h.startsWith('/regions/catalogue.json')));
    await page.evaluate(() => localStorage.removeItem('urc_catalogue'));
  });

  await step('3. the server catalogue adds an area to the picker; sizes and Downloaded shown', async () => {
    CATALOGUE = { format: 1, regions: [...BUILT.filter(e => !e.hidden), catEntry('new-test-area')], hidden: BUILT.filter(e => e.hidden) };
    await open(APP);
    await page.waitForFunction(() => window.SKI_REGIONS.some(r => r.slug === 'new-test-area'), null, { timeout: 15000 });
    assert.ok(apiCalls.includes('regions'));
    await openPicker();
    // the kept copy includes run_facts.json (about 60 KB) and slope.json (about 200 KB): downloads ask for them even though the
    // catalogue lists them under "extra" only
    assert.match(await cardText('campiglio-dolomiti'), /Downloaded · 8[45]\d KB Remove/);
    assert.match(await cardText('livigno'), /Not downloaded · 8[5-7]\d KB Download/);   // with run_facts.json (49 KB) and slope.json (53 KB)
    assert.match(await cardText('ski-arlberg'), /Not downloaded · (1\.9|2\.[01]) MB Download/);   // with slope.json (210 KB)
    assert.match(await cardText('new-test-area'), /Brand New Test Area.*Not downloaded · \d+ KB Download/);
    assert.ok(!(await page.$('[data-area="_stub"]')), 'hidden areas stay hidden');
    await shot('3-picker');
  });

  await step('4. Download Livigno from the picker: progress bar, then Downloaded', async () => {
    await page.click('[data-dl="livigno"]');
    await page.waitForSelector('[data-area="livigno"] ~ .adl .abar', { timeout: 10000 });
    await shot('4-downloading');
    assert.match(await cardText('livigno'), /Downloading… \d+%/);
    await page.waitForFunction(() => /Downloaded/.test(document.querySelector('[data-area="livigno"]').parentElement.innerText), null, { timeout: 30000 });
    assert.ok((await fsIndex()).livigno);
    await shot('4-downloaded');
  });

  await step('5. area server stopped: Livigno and Campiglio open from the phone', async () => {
    await areasDown(); const before = areaHits.length;
    await page.evaluate(() => sessionStorage.setItem('t_off', '1'));
    await open(APP + '?region=livigno'); assert.equal((await loaded()).slug, 'livigno');
    await shot('5-livigno-offline');
    await open(APP + '?region=campiglio-dolomiti'); assert.equal((await loaded()).slug, 'campiglio-dolomiti');
    assert.equal(areaHits.length, before, 'nothing fetched from the area server');
  });

  await step('6. offline, not downloaded: the picker says so, opening it says connect once and offers a kept area', async () => {
    await openPicker();
    assert.match(await cardText('ski-arlberg'), /Not downloaded\. You're offline: connect to the internet to download it\./);
    await shot('6-picker-offline');
    await page.click('[data-area="ski-arlberg"]');
    await page.waitForTimeout(400);
    assert.match(await page.textContent('#toast'), /You're offline/);
    await open(APP + '?region=ski-arlberg', { map: false });
    await page.waitForSelector('#loadRetry');
    const t = await page.textContent('#load');
    assert.match(t, /Ski Arlberg[\s\S]*Connect to the internet once/);
    assert.match(t, /Open (Campiglio|Livigno)/);
    await shot('6-arlberg-offline');
  });

  await step('7. a new Livigno version downloads in the background and is used on the next open', async () => {
    await page.evaluate(() => sessionStorage.removeItem('t_off'));
    const oldV = (await fsIndex()).livigno.v;
    const sp = path.join(AREA_DIR, 'regions/livigno/spots.json'), spots = JSON.parse(fs.readFileSync(sp, 'utf8'));
    const n0 = spots.length; spots.push({ ...spots[0], name: 'Version swap test' }); fs.writeFileSync(sp, JSON.stringify(spots));
    const e = catEntry('livigno'); assert.notEqual(e.v, oldV);
    CATALOGUE = { ...CATALOGUE, regions: CATALOGUE.regions.map(x => x.slug === 'livigno' ? e : x) };
    await areasUp();
    await open(APP + '?region=livigno');
    let L = await loaded(); assert.equal(L.v, oldV); assert.equal(L.spots, n0, 'this open still uses the kept copy');
    await page.waitForFunction(async v => { const C = window.Capacitor.Plugins.Filesystem; try { return JSON.parse((await C.readFile({ path: 'areas/index.json', directory: 'LIBRARY_NO_CLOUD', encoding: 'utf8' })).data).livigno.v === v; } catch (x) { return false; } }, e.v, { timeout: 30000, polling: 500 });
    const keys = await fsKeys();
    assert.ok(!keys.some(k => k.includes(`areas/livigno/${oldV}/`)), 'old copy removed once the new one is complete');
    await areasDown();
    await open(APP + '?region=livigno');
    L = await loaded(); assert.equal(L.v, e.v); assert.equal(L.spots, n0 + 1, 'next open: the new version, offline');
  });

  await step('8. Remove Livigno (two taps)', async () => {
    await openPicker();
    await page.click('[data-rm="livigno"]');
    assert.match(await cardText('livigno'), /Tap again to remove/);
    await shot('8-remove-confirm');
    await page.click('[data-rm="livigno"]');
    await page.waitForFunction(() => /Not downloaded/.test(document.querySelector('[data-area="livigno"]').parentElement.innerText), null, { timeout: 10000 });
    assert.ok(!(await fsIndex()).livigno);
    assert.ok(!(await fsKeys()).some(k => k.includes('areas/livigno/')));
    assert.match(await page.textContent('#toast'), /Removed from this phone\. The map stays open until you switch area\./);
    await shot('8-removed');
  });

  await step('9. an area that needs a newer app build asks for an update', async () => {
    await areasUp();
    CATALOGUE = { ...CATALOGUE, regions: CATALOGUE.regions.map(x => x.slug === 'new-test-area' ? { ...x, minApp: 99 } : x) };
    await open(APP);
    await page.waitForFunction(() => (window.SKI_REGIONS.find(r => r.slug === 'new-test-area') || {}).minApp === 99, null, { timeout: 15000 });
    await openPicker();
    assert.match(await cardText('new-test-area'), /Needs a newer SkiTrip\. Update the app to open it\./);
    await page.click('[data-area="new-test-area"]'); await page.waitForTimeout(300);
    assert.match(await page.textContent('#toast'), /Update SkiTrip/);
    await open(APP + '?region=new-test-area');   // asked for directly: the last area opened (Livigno) opens instead
    assert.equal((await loaded()).slug, 'livigno');
    await shot('9-update-needed');
  });

  await step('10. a server-only area downloads and opens', async () => {
    CATALOGUE = { ...CATALOGUE, regions: CATALOGUE.regions.map(x => x.slug === 'new-test-area' ? { ...x, minApp: 1 } : x) };
    await open(APP);
    await page.waitForFunction(() => (window.SKI_REGIONS.find(r => r.slug === 'new-test-area') || {}).minApp === 1, null, { timeout: 15000 });
    await open(APP + '?region=new-test-area');
    assert.equal((await loaded()).slug, 'new-test-area');
  });

  await step('10b. an area switched off in the database disappears and doesn\'t reopen by itself', async () => {
    const liv = CATALOGUE.regions.find(x => x.slug === 'livigno');
    CATALOGUE = { ...CATALOGUE, regions: CATALOGUE.regions.filter(x => x.slug !== 'livigno'), hidden: [...CATALOGUE.hidden, { ...liv, hidden: true }] };
    await open(APP + '?region=livigno');
    await page.waitForFunction(() => (window.SKI_REGIONS.find(r => r.slug === 'livigno') || {}).hidden === true, null, { timeout: 15000 });
    await open(APP);   // last opened was Livigno: now switched off, so the default opens
    assert.equal((await loaded()).slug, 'campiglio-dolomiti');
    await openPicker();
    assert.ok(!(await page.$('[data-area="livigno"]')), 'not in the picker');
    CATALOGUE = { ...CATALOGUE, regions: [...CATALOGUE.regions, liv], hidden: CATALOGUE.hidden.filter(x => x.slug !== 'livigno') };
  });

  await step('11. Campiglio with no network at all (kept copy)', async () => {
    await areasDown(); await page.evaluate(() => sessionStorage.setItem('t_off', '1'));
    await open(APP + '?region=campiglio-dolomiti');
    assert.equal((await loaded()).slug, 'campiglio-dolomiti');
    await shot('11-campiglio-no-network');
    await page.close(); page = null;
  });

  await step('12. website build (repo root): same as before, files from regions/ next to the page, no catalogue call', async () => {
    const webHits = [], webSrv = await serve(ROOT, WEB_PORT, { hits: webHits });
    const wctx = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const calls = [];
    await wctx.route('**/*', r => { const u = r.request().url(); if (u.startsWith(WEB)) return r.continue(); calls.push(u);
      if (u.includes('three.min.js')) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(path.join(WWW, 'vendor/three.min.js')) });
      if (u.includes('neon.tech')) return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{}' });
      return r.fulfill({ status: 204, body: '' }); });
    const p = await wctx.newPage(); p.on('pageerror', e => errors.push('web pageerror: ' + e.message));
    for (const slug of ['campiglio-dolomiti', 'livigno', 'ski-arlberg']) {
      await p.goto(WEB + '?region=' + slug); await p.waitForSelector('#load.hide', { state: 'attached', timeout: 90000 });
      assert.equal(await p.evaluate(() => window.__RG.region.slug), slug);
      assert.equal(await p.evaluate(() => window.SkiAreas.storage), 'website');
    }
    const v = BUILT.find(e => e.slug === 'livigno').v;
    assert.ok(webHits.includes(`/regions/livigno/data.json?v=${v}`), 'relative regions/ path with ?v=');
    assert.ok(!webHits.some(h => h.includes('catalogue.json')), 'the website never reads the catalogue');
    const regionsCalls = calls.filter(u => u.includes('neon.tech'));
    assert.ok(!(await p.evaluate(() => !!window.Capacitor)), 'no Capacitor on the website');
    await p.evaluate(() => document.getElementById('lyrAreas').click()); await p.waitForSelector('#aList [data-area]');
    assert.equal(await p.$$eval('#aList .acard', a => a.length), 0, 'website picker cards are unchanged (no download line)');
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '12-website-picker.png') });
    log('   website trip-API calls during the run:', regionsCalls.length);
    await wctx.close(); await webSrv.close();
  });

  assert.deepEqual(errors, [], 'page errors');
  console.log('app.check: all remote-area checks passed');
} catch (e) {
  if (page) await shot('FAILED').catch(() => {});
  console.error(e); console.error('page errors:', errors); process.exitCode = 1;
} finally {
  await browser.close(); await areasDown(); await appSrv.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  execFileSync(process.execPath, [path.join(ROOT, 'mobile/scripts/build-www.mjs')], { stdio: 'inherit' });   // back to the real build
}
