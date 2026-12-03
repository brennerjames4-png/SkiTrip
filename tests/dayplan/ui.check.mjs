// Day Planner screens in the built website (repo root), headless Chromium at iPhone size (390x844), on the local group
// harness (tests/groups/dev-api.sh: the page + the real trip API on a throwaway Postgres, sign-in faked with ?as=user-a).
// The clock is fixed at 20 Jan 2027 08:50 local (Date only; timers run), the weather profile is W4's saved Campiglio day
// kept on the phone (urc_wxp), every other outside request is blocked (no live lift status: the season calendar).
// Checks:
//  - entry: the "Plan my day" chip on the map and the card on the Plan panel open the questions;
//  - tapping Next through every screen with the defaults gives a plan (Campiglio, then Livigno): ride cards, totals, the
//    map line drawn, temperatures from the profile (Campiglio) or "Weather unavailable" (Livigno, no profile);
//  - a Beginner plan shows no red, black or ski-route card or step (Campiglio and Livigno);
//  - Start day starts directions (nav.js) on the plan's legs; a lift on the plan closing (live) offers a re-plan, which
//    only happens when tapped and avoids that lift; Stop day ends directions;
//  - Save to group plan calls save_item: ski_route items + a lunch item land in the group's plan (read back with `load`);
//    not signed in: kept on this phone, said so;
//  - Advanced Plus: the off-piste question is hidden when Conditions.state().allowOffPiste is false (no bulletin) and shown
//    when it is true (?dev=1 bulletin fixture), with the gear line and the guide line in the plan;
//  - the plan is kept on the phone for the day (a reload shows it again).
// Needs: python3 source/pipeline/publish.py, tests/areas/node_modules (playwright), tests/groups/node_modules (pg),
// initdb/pg_ctl/psql, mobile/node_modules/three.   Run: node tests/dayplan/ui.check.mjs
// SHOTS=<folder> saves iPhone-size JPEG screenshots (docs/next-update/screens uses the C-*.jpg names written here).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('../areas/node_modules/playwright');
const W = require('../../source/app/wxpoint.js');
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'), SHOTS = process.env.SHOTS || '';
const PORT = +(process.env.DEV_PORT || 8784), BASE = `http://127.0.0.1:${PORT}/`;
const THREE = fs.readFileSync(path.join(ROOT, 'mobile/node_modules/three/build/three.min.js'), 'utf8');
const FIXED = Date.parse('2027-01-20T07:50:00Z');   // 08:50 in the Alps
const log = (...a) => console.log('·', ...a);
let pass = 0; const ok = (c, m) => { assert.ok(c, m); pass++; log('ok', m); };

// the harness
// a harness left over from an earlier run would answer instead of a fresh one (its database still holds that run's items)
if (await fetch(BASE + 'regions/catalogue.json').then(r => r.ok, () => false)) throw new Error(`port ${PORT} is already in use (an old harness?): stop it or set DEV_PORT`);
const dev = spawn('sh', [path.join(ROOT, 'tests/groups/dev-api.sh')], { env: { ...process.env, DEV_PORT: String(PORT), PG_TEST_PORT: String(PORT + 45600) }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let devOut = ''; dev.stdout.on('data', d => devOut += d); dev.stderr.on('data', d => devOut += d);
const stopDev = () => { try { process.kill(-dev.pid, 'SIGTERM') } catch (e) {} };   // the whole group: sh (stops Postgres), node dev-api.mjs
process.on('exit', stopDev);
for (let i = 0; ; i++) { try { const r = await fetch(BASE + 'regions/catalogue.json'); if (r.ok) break } catch (e) {} if (i > 120) throw new Error('dev-api did not start:\n' + devOut); await new Promise(r => setTimeout(r, 500)); }
log('harness up on', PORT);

function profile(slug, kind, hh) {
  const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'source/regions', slug, 'region.json'), 'utf8'));
  const P = W.build(JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/weather/fixtures', `${slug}-${kind}.json`), 'utf8')), { slug, ...reg.weather }, { now: FIXED });
  const shift = FIXED - (P.h.t0 + hh * 3600e3); P.h.t0 += shift; if (P.m) P.m.t0 += shift; P.at = FIXED - 20 * 60e3; return P;
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
async function open(slug, { as = null, ls = {}, q = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(kv => { try { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); } catch (e) {} }, { urc_units: JSON.stringify({ t: 'c', d: 'm' }), ...ls });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => /three(\.min)?\.js/.test(r.request().url()) ? r.fulfill({ contentType: 'application/javascript', body: THREE }) : r.abort());
  const page = await ctx.newPage();
  await page.clock.setFixedTime(FIXED);
  page.on('pageerror', e => errors.push(slug + ': ' + e));
  await page.goto(BASE + '?region=' + slug + (as ? '&as=' + as : '') + q);
  await page.waitForFunction(() => window.__dpui && window.skimap && window.__dayplan, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  return { ctx, page };
}
const shot = async (page, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await page.waitForTimeout(500); await page.screenshot({ path: path.join(SHOTS, name), type: 'jpeg', quality: 72 }); log('saved', name); };
const scr = page => page.evaluate(() => { const s = document.getElementById('dpScr'); return s ? s.dataset.k : null; });
// tap Next through every question (optionally answering some on the way); returns the screens seen
async function tapThrough(page, answers = {}, shots = null) {
  const seen = [];
  for (let i = 0; i < 20; i++) {
    const k = await scr(page); if (!k) break; seen.push(k);
    if (answers[k]) await answers[k](page);
    if (shots) await shot(page, `C-q${String(seen.length).padStart(2, '0')}-${k}.jpg`);
    const last = await page.evaluate(() => document.getElementById('dpNext').textContent);
    await page.click('#dpNext');
    if (last === 'Make my plan') break;
  }
  await page.waitForFunction(() => document.getElementById('dpList'), null, { timeout: 30000 });
  return seen;
}
const pick = v => page => page.click(`[data-o="${v}"]`);
const planInfo = page => page.evaluate(() => { const P = __dpui.state.plan, d = __dpui.draw();
  return { steps: P.steps.length, cards: P.cards.length, level: P.level, km: P.totals.km, lifts: P.totals.lifts, lunch: P.lunch && P.lunch.hut, temps: P.steps.filter(s => s.tempC != null).length,
    colours: [...new Set(P.steps.filter(s => s.kind === 'run').map(s => s.colour))], uiColours: [...document.querySelectorAll('#dpList [data-colour]')].map(e => e.dataset.colour).join(''),
    rows: document.querySelectorAll('#dpList > li').length, drawn: d ? d.g.children.length : 0, labels: d ? d.labels.length : 0, wx: (document.getElementById('dpWx') || {}).textContent, warnings: P.warnings,
    off: P.offPiste.length, offBox: !!document.getElementById('dpOffIdeas') }; });
const grab = async (page, n = 1) => { for (let i = 0; i < n; i++) { await page.click('#shGrab'); await page.waitForTimeout(350); } };

try {
  // ---------------- Campiglio, signed in with the seed group ----------------
  {
    const { ctx, page } = await open('campiglio-dolomiti', { as: 'user-a', ls: { 'urc_skill': 'intermediate', 'urc_wxp:campiglio-dolomiti': JSON.stringify(profile('campiglio-dolomiti', 'normal', 9)) } });
    ok(await page.isVisible('#dpChip'), 'map: "Plan my day" chip shown');
    await shot(page, 'C-01-entry-map.jpg');
    // Plan panel entry
    await page.evaluate(() => openPlan('plan'));
    await page.waitForSelector('#dpEntry', { timeout: 20000 });
    ok(true, 'Plan panel: "Plan my day" card shown');
    await shot(page, 'C-02-entry-plan-panel.jpg');
    await page.click('#dpEntry');
    ok(await scr(page) === 'who', 'Plan panel card opens the first question');
    await page.evaluate(() => { closeSugg(); document.querySelector('#listp').classList.add('hide'); });
    await page.click('#dpChip');
    ok(await scr(page) === 'who', 'chip opens the first question');
    const prog = await page.textContent('.dpprog span');
    // defaults: tap Next through every screen
    const seen = await tapThrough(page, {}, true);
    log('screens', seen.join(' > '), prog);
    ok(seen.join() === 'who,level,gear,type,start,time,finish,lunch,likes,breaks', 'ten question screens for an Intermediate (no off-piste screen)');
    let I = await planInfo(page); log('intermediate', I);
    ok(I.steps > 5 && I.cards > 3 && I.rows > 3, 'a plan with ride cards renders');
    ok(I.drawn > 4 && I.labels >= 2, 'the plan is drawn on the map (lines + start / lunch / finish marks)');
    ok(I.temps > 0 && /live weather profile/.test(I.wx), 'temperatures from the weather profile at each step');
    ok(!I.colours.some(c => c === 'K' || c === 'U'), 'intermediate: no black or ski route');
    await shot(page, 'C-10-plan-intermediate.jpg');
    // the lunch card: phone as a link, hours
    const lunch = await page.evaluate(() => { const e = document.querySelector('#dpList .lunch'); return e && { text: e.textContent, tel: !!e.querySelector('a[href^="tel:"]') }; });
    log('lunch row', lunch && lunch.text.slice(0, 160));
    if (I.lunch) ok(lunch && /Lunch at/.test(lunch.text), 'lunch stop listed with its hours');
    // tapping a card focuses that leg
    await page.click('#dpList [data-card="1"]');
    ok(await page.evaluate(() => __dpui.state.focus === 1 && !!document.querySelector('#dpList .dpc.on')), 'tapping a card focuses that leg');
    await grab(page, 2);   // half -> full -> peek: the map
    await shot(page, 'C-11-map-plan-focused.jpg');
    await page.evaluate(() => { __dpui.state.focus = null; __dpui.render(); });
    await page.click('#dpList [data-card="0"]'); await page.click('#dpList [data-card="0"]');
    await shot(page, 'C-12-map-plan.jpg');
    await grab(page, 1);

    // Start day -> nav
    await page.click('#dpStart');
    const nv = await page.evaluate(() => ({ on: __nav.nav.on, legs: __dpui.legs().length, man: __nav.nav.man.length, opt: !!__nav.nav.opt, len: Math.round(__nav.length()) }));
    log('start day', nv);
    ok(nv.on && nv.legs >= 1 && nv.man > 3 && nv.opt && nv.len > 1000, 'Start day starts directions on the plan (level-safe re-routes)');
    await shot(page, 'C-13-start-day.jpg');
    // a lift on the plan closes (live status): a re-plan is offered, not done
    const closed = await page.evaluate(() => { const P = __dpui.state.plan, s = P.steps.find(x => x.kind === 'lift' && x.t0 > 11 * 3600) || P.steps.find(x => x.kind === 'lift');
      LIVE.ok = true; LIVE.day = P.day; LIVE.at = Date.now(); LIVE.lifts.set(s.ref, { open: false }); dispatchEvent(new Event('live')); return { li: s.ref, name: s.name, plan: P }; });
    await page.waitForSelector('#dpAlert', { timeout: 10000 });
    const al = await page.textContent('#dpAlert');
    ok(al.includes(closed.name) && al.includes('closed'), 'a closed lift on the plan offers a re-plan: ' + al.slice(0, 60));
    ok(await page.evaluate(() => !__dpui.state.plan.replanned), 'no silent re-plan');
    await shot(page, 'C-14-replan-offer.jpg');
    await page.click('#dpRe');
    const rp = await page.evaluate(li => { const P = __dpui.state.plan; return { re: !!P.replanned, uses: P.steps.some(s => s.kind === 'lift' && s.ref === li), on: __nav.nav.on }; }, closed.li);
    ok(rp.re && !rp.uses && rp.on, 're-plan on tap: avoids the closed lift, directions continue');
    await page.evaluate(li => { LIVE.lifts.delete(li); LIVE.ok = false; }, closed.li);
    await page.click('#dpStop');
    ok(await page.evaluate(() => !__nav.nav.on && !__dpui.state.day), 'Stop day ends directions');

    // Save to group plan (real trip API on the local harness)
    const saves = []; page.on('request', r => { const b = r.postData() || ''; if (/__api/.test(r.url()) && /"save_item"/.test(b)) saves.push(b); });
    await page.click('#dpSave');
    await page.waitForFunction(() => /Saved to|Couldn|No group|Not signed/.test((document.getElementById('dpSaveMsg') || {}).textContent || ''), null, { timeout: 20000 });
    const sm = await page.textContent('#dpSaveMsg'); log('save', sm);
    ok(/^Saved to /.test(sm), 'saved to the group plan');
    const items = await page.evaluate(async () => { const d = await (await fetch('/__api', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('urc_auth') }, body: JSON.stringify({ action: 'load', trip_id: localStorage.getItem('urc_group') }) })).json(); return d.items.filter(i => i.day === '2027-01-20').map(i => ({ kind: i.kind, title: i.title, t: i.start_time, place: !!i.place_id, route: !!i.route })); });
    log('group items', items);

    ok(items.filter(i => i.kind === 'ski_route' && i.route).length >= 1 && (!I.lunch || items.some(i => i.kind === 'lunch' && /^Lunch at/.test(i.title))), 'save_item wrote ski_route items and the lunch item');
    ok(saves.length === items.length - 2,   // the seed has a lunch and a dinner on that day
       `each item saved once (${saves.length} save_item calls)`);
    await page.evaluate(() => openPlan('plan')); await page.waitForTimeout(800);
    await page.evaluate(() => { const d = [...document.querySelectorAll('#planp .day')].find(e => /20 Jan/.test(e.textContent)); if (d) d.scrollIntoView(); });
    await grab(page, 1);
    await page.evaluate(() => { const d = [...document.querySelectorAll('#planp .day')].find(e => /20 Jan/.test(e.textContent)); if (d) d.scrollIntoView(); });
    await shot(page, 'C-15-saved-group-plan.jpg');

    // Beginner and Advanced plans (Change answers)
    for (const lv of ['beginner', 'advanced']) {
      await page.evaluate(() => openDayPlan());
      await page.click('#dpEdit');
      await tapThrough(page, { level: pick(lv) });
      const B = await planInfo(page); log(lv, B);
      if (lv === 'beginner') {
        ok(B.level === 'beginner' && !B.colours.some(c => 'RKUP'.includes(c)) && !/[RKUP]/.test(B.uiColours), 'Campiglio beginner plan: no red, black or ski-route card');
        await page.evaluate(() => document.getElementById('shBody').scrollTop = 0);
        await shot(page, 'C-20-plan-beginner.jpg');
      } else { ok(B.level === 'advanced' && B.cards > 3, 'Campiglio advanced plan renders'); await shot(page, 'C-21-plan-advanced.jpg'); }
    }
    // kept for the day: a reload shows the plan again
    await page.reload(); await page.waitForFunction(() => window.__dpui && window.skimap, null, { timeout: 180000 }); await page.waitForTimeout(800);
    await page.click('#dpChip');
    ok(await page.evaluate(() => !!document.getElementById('dpList') && __dpui.state.plan.level === 'advanced'), 'the last plan is kept on the phone for the day');
    await ctx.close();
  }
  // ---------------- Advanced Plus: off-piste question hidden without a current bulletin ----------------
  {
    const { ctx, page } = await open('campiglio-dolomiti', { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1' } });
    const st = await page.evaluate(() => Conditions.state().allowOffPiste);
    ok(st === false, 'no bulletin: allowOffPiste false');
    await page.click('#dpChip');
    const seen = await page.evaluate(async () => { const out = []; for (let i = 0; i < 12; i++) { const k = document.getElementById('dpScr').dataset.k; out.push(k); if (k === 'breaks') break; document.getElementById('dpNext').click(); await new Promise(r => setTimeout(r, 50)); } return out; });
    ok(!seen.includes('offpiste') && !(await page.$('#dpOff')), 'off-piste question hidden when allowOffPiste is false');
    const why = await page.textContent('#dpOffNo'); log('reason', why);
    ok(/No current avalanche bulletin/.test(why), 'the reason is said instead');
    await shot(page, 'C-30-offpiste-hidden.jpg');
    await ctx.close();
  }
  // ---------------- Advanced Plus with a current bulletin (dev fixture, danger 1-3): question shown, ideas in the plan ----------------
  {
    const { ctx, page } = await open('campiglio-dolomiti', { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1' }, q: '&dev=1&cond=campiglio-dolomiti-calm' });
    await page.waitForFunction(() => Conditions.state().allowOffPiste === true, null, { timeout: 20000 });
    await page.addStyleTag({ content: '#wxdevB,#wxdev{display:none!important}' });
    await page.click('#dpChip');
    const seen = await tapThrough(page, { offpiste: async p => { await p.click('#dpOff'); await shot(p, 'C-31-offpiste-shown.jpg'); } });
    ok(seen.includes('offpiste'), 'off-piste question shown when allowOffPiste is true');
    const O = await planInfo(page); log('offpiste plan', O.off, O.offBox);
    const txt = await page.textContent('#dpOffIdeas');
    ok(O.offBox && /transceiver, shovel and probe/.test(txt) && /not a substitute for a qualified mountain guide/.test(txt) && !/\bsafe\b/i.test(txt), 'off-piste ideas as information with the gear and guide lines');
    await page.evaluate(() => document.getElementById('dpOffIdeas').scrollIntoView());
    await shot(page, 'C-32-offpiste-ideas.jpg');
    await ctx.close();
  }
  // ---------------- Livigno, not signed in ----------------
  {
    const { ctx, page } = await open('livigno', { ls: { urc_skill: 'intermediate' } });
    await page.click('#dpChip');
    await tapThrough(page);
    const L = await planInfo(page); log('livigno', L);
    ok(L.steps > 5 && L.cards > 2 && L.drawn > 4, 'Livigno: a plan renders and draws');
    ok(L.temps === 0 && /Weather unavailable/.test(L.wx), 'no weather profile: "Weather unavailable", no invented numbers');
    await page.click('#dpSave'); await page.waitForTimeout(300);
    ok(/kept on this phone only/.test(await page.textContent('#dpSaveMsg')), 'not signed in: kept on this phone, said so');
    await shot(page, 'C-40-livigno-plan.jpg');
    await page.click('#dpEdit');
    await tapThrough(page, { level: pick('beginner') });
    const B = await planInfo(page); log('livigno beginner', B);
    ok(B.level === 'beginner' && !B.colours.some(c => 'RKUP'.includes(c)) && !/[RKUP]/.test(B.uiColours), 'Livigno beginner plan: no red, black or ski-route card');
    await page.click('#dpNew');
    ok(await scr(page) === 'who' && await page.evaluate(() => !__dpui.draw()), 'New plan: back to the questions, map cleared');
    await page.evaluate(() => document.querySelector('#shClose').click());
    await ctx.close();
  }
  ok(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  console.log(`\nday planner UI check: ${pass} checks passed`);
} finally { await browser.close(); stopDev(); }
