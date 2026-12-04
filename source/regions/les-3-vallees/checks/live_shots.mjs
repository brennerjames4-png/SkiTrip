// Verifier (2 Dec 2026): Les 3 Vallées live status in the app at phone size (375 x 812), from the saved sample only.
// Needs: a static server on the worktree (python3 -m http.server 8783 --bind 127.0.0.1) and `npm install` in tests/areas
// (Playwright). Every request to les3vallees.com, the other Les 3 Vallées sites and the trip API is blocked and counted.
// Run: OUT=<scratch dir> node source/regions/les-3-vallees/checks/live_shots.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(new URL('../../../../tests/areas/package.json', import.meta.url))('playwright');
const OUT = process.env.OUT || '.'; fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://localhost:8783';
const BANNED = /les3vallees\.com|meribel\.net|courchevel\.com|valthorens\.com|lesmenuires\.com|neon\.tech|tripapi/;
const report = { requests: [], banned: [], console: [], checks: {} };
import vm from 'node:vm';
const rd = p => fs.readFileSync(new URL('../../../../' + p, import.meta.url), 'utf8');
const VMX = {}; vm.runInNewContext(rd('source/app/live_parsers.js') + ';this.P=LiveParsers', VMX);
const ROWS = VMX.P.les3vallees(rd('tests/live/fixtures/les3vallees_live.html')), DATA = JSON.parse(rd('source/regions/les-3-vallees/data.json'));
const CFG = JSON.parse(rd('source/regions/les-3-vallees/region.json')).live;
const LIVE_NAME = n => { const i = DATA.lifts.findIndex(L => L.n === n); const m = VMX.P.match3v(ROWS, DATA.lifts.map((L, i) => ({ kind: 'lifts', i, name: L.n, area: L.a, type: L.t })), CFG).lifts.get(i); return m && m.name };
const browser = await chromium.launch();

async function open(init) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  await page.route('**/*', r => {
    const u = r.request().url(); report.requests.push(u.slice(0, 140));
    if (BANNED.test(u)) { report.banned.push(u); return r.abort(); }
    if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u)) return r.abort();
    return r.continue();
  });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') report.console.push(m.type() + ': ' + m.text().slice(0, 200)); });
  page.on('pageerror', e => report.console.push('pageerror: ' + e.message));
  await page.goto(BASE + '/?region=les-3-vallees', { waitUntil: 'load' });
  await page.waitForFunction(() => window.skimap && window.__live && window.__RG && skimap.PL.length > 100 && document.getElementById('load').classList.contains('hide'), null, { timeout: 60000 });
  await page.waitForTimeout(2500);
  return { ctx, page };
}
const shot = (page, n) => page.screenshot({ path: `${OUT}/${n}.png` });
const text = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : null }, sel);

// ---------- 1. the saved sample applied, a few Val Thorens items marked closed ----------
{
  const { ctx, page } = await open();
  await shot(page, '01-loaded');
  report.checks.beforeApply = await page.evaluate(() => ({ ok: __live.LIVE.ok, cfg: __live.cfg && __live.cfg.adapter }));
  // a route that needs a Val Thorens lift: Val Thorens -> Orelle, leave 10:00 today
  const pick = await page.evaluate(() => {
    const PL = skimap.PL, vt = PL.findIndex(p => /^Val Thorens/i.test(p.n)), or = PL.findIndex(p => /^Orelle/i.test(p.n));
    return { vt, or, vtN: PL[vt] && PL[vt].n, orN: PL[or] && PL[or].n, names: PL.filter(p => /Thorens|Orelle/.test(p.n)).map(p => p.n).slice(0, 15) };
  });
  report.checks.routePick = pick;
  const runRoute = () => page.evaluate(({ vt, or }) => {
    const $ = id => document.getElementById(id); skimap.setA(vt); $('rTo').value = String(or); $('rDay').selectedIndex = [...$('rDay').options].findIndex(o => /^Today/.test(o.text)); $('rTime').value = '10'; skimap.findRoute();
    return { sum: (document.getElementById('rsum') || {}).innerText, steps: [...document.querySelectorAll('#steps li b')].map(b => b.innerText), warn: [...document.querySelectorAll('#rOut .warn')].map(w => w.innerText) };
  }, pick);
  const before = await runRoute();
  report.checks.routeBefore = before;
  // the lift the quickest route rides first (to be marked closed)
  const firstLift = (before.steps.find(s => /^Ride /.test(s)) || '').replace(/^Ride /, '');
  report.checks.closedLift = firstLift;
  const html = await page.evaluate(() => fetch('/tests/live/fixtures/les3vallees_live.html').then(r => r.text()));
  const liveName = LIVE_NAME(firstLift);
  const applied = await page.evaluate(({ html, liveName }) => {
    const items = window.__live.parse(html);
    const close = new Set([liveName, 'Caron', '2 Combes', 'Cime']);
    items.forEach(x => { if (x.valley === 'Val Thorens - Orelle' && close.has(x.name)) { x.state = 'closed'; x.open = false } });
    window.__live.apply(items, Date.parse('2026-12-02T08:46:00Z'));
    const L = __live.LIVE;
    return { liveName, closed: [...close], ok: L.ok, at: L.at, counts: L.counts && { lifts: L.counts.lifts, slopes: L.counts.slopes, unmatched: L.counts.unmatched.length }, liftsWithStatus: L.lifts.size, runsWithStatus: L.runs.size };
  }, { html, liveName });
  report.checks.applied = applied;
  await page.evaluate(() => { const c = document.getElementById('rClear'); if (c) c.click(); });
  await page.waitForTimeout(800);
  await shot(page, '02-applied-map');
  // fading: the map's closed-today test for the closed lift and an open one
  report.checks.fade = await page.evaluate(n => { const D = window.__RG.data, i = D.lifts.findIndex(L => L.n === n), j = D.lifts.findIndex(L => L.n === 'Orelle Caron');
    return { closedLift: n, live: __live.LIVE.lifts.get(i), orelleCaron: __live.LIVE.lifts.get(j) } }, firstLift);
  // lift cards
  for (const [n, f] of [[firstLift, '03-card-lift-closed'], ['Orelle Caron', '04-card-lift-open']]) {
    const t = await page.evaluate(n => { skimap.showCard('lift', window.__RG.data.lifts.findIndex(L => L.n === n)); return document.getElementById('card').innerText }, n);
    report.checks[f] = t; await page.waitForTimeout(600); await shot(page, f);
  }
  // run cards: one closed (Cime) and one open (Adrien Théaux)
  for (const [n, f] of [['Cime', '05-card-run-closed'], ['Adrien Théaux', '06-card-run-open']]) {
    const t = await page.evaluate(n => { const o = skimap.runs.find(o => o.r.n === n && o.r.a === 'Val Thorens'); if (!o) return 'no run ' + n; skimap.showCard('run', o.i); return document.getElementById('card').innerText }, n);
    report.checks[f] = t; await page.waitForTimeout(600); await shot(page, f);
  }
  await page.evaluate(() => { const c = document.getElementById('card'); c.classList.add('hide'); c.dataset.k = '' });
  // lists
  for (const k of ['lifts', 'runs']) {
    const t = await page.evaluate(k => { document.querySelector(`[data-c="${k}"]`).click(); return document.querySelector('.lvsum') ? document.querySelector('.lvsum').innerText : (document.querySelector('.lvnote') || {}).innerText }, k);
    report.checks['list-' + k] = t;
    report.checks['list-' + k + '-rows'] = await page.evaluate(() => [...document.getElementById('listp').querySelectorAll('li, .row, tr, button.item, .it')].slice(0, 12).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 90)));
    await page.waitForTimeout(600); await shot(page, '07-list-' + k);
  }
  await page.evaluate(() => document.querySelector('[data-c="lifts"]').click());
  // directions again, with the lift closed
  const after = await runRoute();
  report.checks.routeAfter = after;
  await page.waitForTimeout(1000); await shot(page, '08-route-after');
  // about text credit
    report.checks.aboutHasCredit = await page.evaluate(() => document.body.innerHTML.includes('Live lift and slope status: Les 3 Vallées (les3vallees.com)'));
  // the app's own refresh with a reading already applied must not go to the network either
  await page.evaluate(() => window.__live.refresh(true)); await page.waitForTimeout(500);
  await ctx.close();
}

// ---------- 2. before 09:45 Paris, no stored reading ----------
{
  const fake = Date.parse('2026-12-02T07:00:00Z');   // 08:00 Paris
  const { ctx, page } = await open(`Date.now=()=>${fake};`);
  await page.evaluate(() => window.__live.refresh(true)); await page.waitForTimeout(500);
  report.checks.before0945 = await page.evaluate(() => { document.querySelector('[data-c="lifts"]').click(); return { ok: __live.LIVE.ok, note: (document.querySelector('.lvnote') || {}).innerText } });
  await page.waitForTimeout(600); await shot(page, '09-before-0945-lifts');
  await ctx.close();
}
// ---------- 3. after 09:45, no stored reading, on the website (no trip API here): "isn't in yet" ----------
{
  const fake = Date.parse('2026-12-02T09:00:00Z');   // 10:00 Paris
  const { ctx, page } = await open(`Date.now=()=>${fake};`);
  await page.evaluate(() => window.__live.refresh(true)); await page.waitForTimeout(500);
  report.checks.after0945NoReading = await page.evaluate(() => { document.querySelector('[data-c="lifts"]').click(); return (document.querySelector('.lvnote') || {}).innerText });
  await ctx.close();
}
// ---------- 4. fading on the map: Val Thorens close-up before and after the reading (Deux Lacs and Caron closed) ----------
{
  const { ctx, page } = await open();
  const html = await page.evaluate(() => fetch('/tests/live/fixtures/les3vallees_live.html').then(r => r.text()));
  await page.evaluate(() => { const D = window.__RG.data, L = D.lifts.find(L => L.n === 'Deux Lacs'), C = D.lifts.find(L => L.n === 'Caron');
    const st = skimap.st; st.orb.tx = (L.p[0] + C.p[C.p.length - 2]) / 2; st.orb.tz = (L.p[1] + C.p[C.p.length - 1]) / 2; st.orb.r = 3200; skimap.invalidate(800) });
  await page.waitForTimeout(1500); await shot(page, '10-fade-before');
  await page.evaluate(html => { const items = window.__live.parse(html);
    items.forEach(x => { if (x.valley === 'Val Thorens - Orelle' && ['Deux Lacs', 'Caron', '2 Combes', 'Cime'].includes(x.name)) { x.state = 'closed'; x.open = false } });
    window.__live.apply(items, Date.parse('2026-12-02T08:46:00Z')); skimap.invalidate(800) }, html);
  await page.waitForTimeout(1500); await shot(page, '10-fade-after');
  await ctx.close();
}
await browser.close();
report.requestHosts = [...new Set(report.requests.map(u => new URL(u).host))];
delete report.requests;
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
