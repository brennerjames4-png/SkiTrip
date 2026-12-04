// The weather chip in the built website (repo root), headless Chromium at iPhone size (375x812), trip API mocked:
// its `weather` action answers with a profile built from W4's saved Open-Meteo days (tests/weather/fixtures), shifted so
// that "now" is that day at 10:00 (normal day) or 08:30 (inversion day). Checks:
//  - the chip shows a temperature "at <height>", and changes while riding a lift bottom -> middle -> top (Campiglio,
//    Grostè 2 express), going by the profile at the cable height;
//  - on the inversion day it gets warmer on the way up and says "warmer up high";
//  - lift card: "Base x°, top y°" plus the toast "At the top: ..."; the phone never calls Open-Meteo;
//  - offline with a profile kept on the phone: still a reading, with its age once it is over an hour old;
//  - ?dev=1: the profile chart opens.
// Needs: python3 source/pipeline/publish.py, tests/areas/node_modules (playwright). Run: node tests/weather/chip.check.mjs
// SHOTS=<folder> saves screenshots (PNG; the copies in docs/next-update/E/screens are JPEG).
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('../areas/node_modules/playwright');
const W = require('../../source/app/wxpoint.js');
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'), SHOTS = process.env.SHOTS || '';
const PORT = 8765, BASE = `http://127.0.0.1:${PORT}/`, API = 'https://br-nameless-darkness-bg308duf-tripapi.compute.c-9.eu-central-1.aws.neon.tech/';
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.txt': 'text/plain', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
// CHIP_ROUTE=1: another process already has port 8765 (the app only calls the trip API from :8765, so the port must stay):
// serve the files through Playwright's router on that origin instead of listening.
const ROUTE = !!process.env.CHIP_ROUTE;
const fileFor = u => { let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) f = path.join(f, 'index.html'); return (u.pathname === '/sw.js' || !f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) ? null : f; };
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, BASE); let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) f = path.join(f, 'index.html');
  if (u.pathname === '/sw.js' || !f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res);
});
if (!ROUTE) srv.listen(PORT, '127.0.0.1');
const log = (...a) => console.log('·', ...a);

// a profile from a fixture day, its hour `hh` (local) moved to now
function profile(slug, kind, hh) {
  const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'source/regions', slug, 'region.json'), 'utf8'));
  const P = W.build(JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', `${slug}-${kind}.json`), 'utf8')), { slug, ...reg.weather }, { now: Date.now() });
  const shift = Date.now() - (P.h.t0 + hh * 3600e3);
  P.h.t0 += shift; if (P.m) P.m.t0 += shift;
  return P;
}
const browser = await chromium.launch();
let openMeteo = 0, errors = [];
async function open(P, q = '', { offline = false, keep = null, slug = 'campiglio-dolomiti' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(([k, v]) => { try { localStorage.setItem('urc_units', JSON.stringify({ t: 'c', d: 'm' })); if (v) localStorage.setItem(k, v); } catch (e) {} }, ['urc_wxp:' + slug, keep ? JSON.stringify(keep) : null]);
  if (ROUTE) await ctx.route(BASE + '**', r => { const f = fileFor(new URL(r.request().url())); return f ? r.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', headers: { 'Cache-Control': 'no-store' }, body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
  await ctx.route(/open-meteo\.com/, r => { openMeteo++; r.abort(); });
  await ctx.route(API + '**', r => {
    const u = new URL(r.request().url());
    if (u.searchParams.get('action') === 'weather') return offline ? r.abort() : r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(P) });
    return r.fulfill({ status: 503, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"error":"mock"}' });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(BASE + '?region=' + slug + q);
  await page.waitForFunction(() => window.__wx && window.skimap && document.querySelector('#wx .wxt'), null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  return { ctx, page };
}
const chip = page => page.evaluate(() => ({ t: document.querySelector('#wx .wxt').textContent, b: document.querySelector('#wx .wxd b').textContent, s: document.querySelector('#wx .wxd small').textContent, y: Math.round(skimap.st.pos.y) }));
const shot = async (page, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name) }); log('saved', name); } };
// ride the lift to fraction f of its length: jump the ride there and let the chip catch up (it updates every 50 m / 20 s)
async function rideTo(page, f) {
  await page.evaluate(f => { const R = skimap.st.ride; let d = 0, k = 0; while (k < R.seg.length - 1 && d + R.seg[k] < f * R.L) { d += R.seg[k]; k++; } R.i = k; R.f = Math.min(.999, (f * R.L - d) / R.seg[k]); R.done = f * R.L; }, f);
  await page.waitForTimeout(400);
  await page.evaluate(() => __wx.update(true));
  await page.waitForTimeout(1600);
  return chip(page);
}
const num = s => parseFloat(s.replace('−', '-'));

try {
  for (const [kind, hh] of [['normal', 10], ['inversion', 8.5]]) {
    const P = profile('campiglio-dolomiti', kind, hh), { ctx, page } = await open(P);
    const c0 = await chip(page); log(kind, 'map view', c0);
    assert.match(c0.t, /^-?\d+°$/); assert.match(c0.b, /^at [\d,]+ m/);
    // normal day: Grostè 2 express (2,104 -> 2,455 m); inversion day: Daolasa 1 (814 -> 1,376 m), through the valley inversion
    const li = await page.evaluate(k => __wx.lift(k === 'normal' ? /Grost.*2/i : /^Daolasa 1/), kind);
    assert.ok(li >= 0, 'lift');
    await page.evaluate(i => skimap.startRide('l' + i, 'follow'), li);
    const seq = [];
    for (const [f, name] of [[0.02, 'bottom'], [0.5, 'middle'], [0.97, 'top']]) {
      const c = await rideTo(page, f); seq.push(c); log(kind, name, c);
      await shot(page, `${kind}-${name}.png`);
    }
    const alts = seq.map(c => num(c.b.replace(/^at /, '').replace(/,/g, '')));
    assert.ok(alts[0] < alts[1] && alts[1] < alts[2], 'height goes up on the lift: ' + alts);
    // the chip matches the profile at the cable height
    const P2 = await page.evaluate(() => __wx.state.P), h = await page.evaluate(() => __wx.state.here);
    const expect = W.at(P2, { lat: h.lat, lon: h.lon, alt: h.alt, t: Date.now(), lift: h.lift }).t;
    assert.equal(seq[2].t, Math.round(expect) + '°');
    if (kind === 'normal') assert.ok(num(seq[2].t) < num(seq[0].t), 'colder at the top on a normal day');
    else { assert.ok(num(seq[2].t) > num(seq[0].t) || seq.some(c => /warmer up high/.test(c.s)), 'inversion day: warmer up high'); assert.ok(seq.some(c => /warmer up high/.test(c.s))); }
    // lift card
    await page.evaluate(i => { skimap.setMode('over'); skimap.showCard('lift', i); }, li);
    await page.waitForTimeout(600);
    const card = await page.evaluate(() => ({ wx: (document.querySelector('#card .wxc') || {}).textContent, toast: document.getElementById('toast').textContent }));
    log(kind, 'card', card);
    assert.match(card.wx, /^Base -?\d+°, top -?\d+°/); assert.match(card.toast, /^At the top: -?\d+°, wind \d+ km\/h/);
    // "warmer up high today" only on a card whose own heights are inverted (Verifier S2)
    if (kind === 'normal') assert.doesNotMatch(card.wx, /warmer up high/);
    else {
      assert.match(card.wx, /warmer up high today/, 'Daolasa 1 climbs through the inversion');
      const pr = await page.evaluate(() => __wx.lift(/^Pradalago/));
      assert.ok(pr >= 0, 'Pradalago');
      await page.evaluate(i => skimap.showCard('lift', i), pr); await page.waitForTimeout(400);
      const wx = await page.evaluate(() => (document.querySelector('#card .wxc') || {}).textContent);
      log(kind, 'Pradalago card', wx); assert.doesNotMatch(wx, /warmer up high/, 'Pradalago sits above the inversion');
      await page.evaluate(i => skimap.showCard('lift', i), li); await page.waitForTimeout(400);
    }
    await shot(page, `${kind}-lift-card.png`);
    await ctx.close();
  }
  // offline: a profile kept on the phone from 3 hours ago
  {
    const P = profile('campiglio-dolomiti', 'normal', 10); P.at = Date.now() - 3 * 3600e3;
    const { ctx, page } = await open(P, '', { offline: true, keep: P });
    const c = await chip(page); log('offline', c);
    assert.match(c.t, /^-?\d+°$/); assert.match(c.b, /3 h old/);
    await shot(page, 'offline-3h-old.png'); await ctx.close();
  }
  // offline with a kept profile that has run out: says so, no number
  {
    const P = profile('campiglio-dolomiti', 'normal', 10); P.h.t0 -= 60 * 3600e3; if (P.m) P.m.t0 -= 60 * 3600e3; P.at -= 60 * 3600e3;
    const { ctx, page } = await open(P, '', { offline: true, keep: P });
    const c = await chip(page); log('offline, run out', c);
    assert.doesNotMatch(c.t, /\d/); assert.match(c.t + ' ' + c.b + ' ' + c.s, /Forecast ended/);
    await ctx.close();
  }
  // dev view
  {
    const P = profile('campiglio-dolomiti', 'inversion', 8.5), { ctx, page } = await open(P, '&dev=1&wxdev=1');
    await page.waitForSelector('#wxdev canvas'); await page.waitForTimeout(800);
    const t = await page.evaluate(() => document.getElementById('wxdev').innerText);
    assert.match(t, /Inversion now/); assert.match(t, /Doss del Sabion/);
    assert.ok(await page.evaluate(() => { const l = document.querySelector('#wxdev .wxlg'); return l && l.offsetHeight > 0 && /now/.test(l.textContent); }), 'hour-line legend shows on a phone');
    await shot(page, 'dev-view-inversion.png'); await ctx.close();
  }
  // the other live areas: a reading on the chip, base/top on a lift card, a ride changes the height
  for (const slug of ['livigno', 'ski-arlberg', 'les-3-vallees', 'tignes-val-disere']) {
    const P = profile(slug, 'normal', 10), { ctx, page } = await open(P, '', { slug });
    const c = await chip(page); assert.match(c.t, /^-?\d+°$/, slug); assert.match(c.b, /^at [\d,]+ m/, slug);
    const li = await page.evaluate(() => __wx.lift(/./));
    await page.evaluate(i => skimap.startRide('l' + i, 'follow'), li);
    const a = await rideTo(page, 0.05), b = await rideTo(page, 0.95);
    assert.notEqual(a.b, b.b, slug + ': height changes on the lift');
    await page.evaluate(i => { skimap.setMode('over'); skimap.showCard('lift', i); }, li); await page.waitForTimeout(500);
    const wx = await page.evaluate(() => (document.querySelector('#card .wxc') || {}).textContent);
    assert.match(wx || '', /^Base -?\d+°, top -?\d+°/, slug); log(slug, c.t, c.b, '|', a.b, '->', b.b, '|', wx);
    const credit = await page.evaluate(() => [document.querySelector('#lyr .attr')?.innerHTML || '', document.getElementById('hSmall')?.textContent || '']);
    assert.ok(credit.every(x => /Weather data by Open-Meteo\.com/.test(x)), slug + ': attribution');
    await ctx.close();
  }
  assert.equal(openMeteo, 0, 'the page never calls Open-Meteo');
  assert.deepEqual(errors, []);
  console.log('weather chip checks passed');
} finally { await browser.close(); srv.close(); }
