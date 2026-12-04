// Day Planner screens in the built website (repo root), headless Chromium at iPhone size (390x844), on the local group
// harness (tests/groups/dev-api.sh: the page + the real trip API on a throwaway Postgres, sign-in faked with ?as=user-a).
// The clock is fixed at 20 Jan 2027 08:50 local (Date only; timers run), the weather profile is W4's saved Campiglio day
// kept on the phone (urc_wxp), every other outside request is blocked (no live lift status: the season calendar).
// Checks:
//  - entry: "Plan my day" in the profile hub (the person button) and the card on the Plan panel open the questions; it is
//    no longer a chip on the map; the hub shows the profile (name, skis or board, level, units) and the sheet's Back returns
//    from the planner to the hub; the gear question starts from the saved skis / snowboard (urc_gear);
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
  // DOM clicks instead of Playwright's: its actionability wait ('element is not stable' while the sheet or map moves) timed out on a loaded machine; every handler here is a plain onclick
  page.click = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('no element ' + s); e.click(); }, sel);
  await page.clock.setFixedTime(FIXED);
  page.on('pageerror', e => errors.push(slug + ': ' + e));
  await page.goto(BASE + '?region=' + slug + (as ? '&as=' + as : '') + q);
  await page.waitForFunction(() => window.__dpui && window.skimap && window.__dayplan, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  return { ctx, page };
}
const shot = async (page, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await page.waitForTimeout(500); for (let i = 0; i < 3; i++) { try { await page.screenshot({ path: path.join(SHOTS, name), type: 'jpeg', quality: 72, timeout: 60000 }); log('saved', name); return; } catch (e) { log('screenshot retry', name, e.message.split('\n')[0]); } } };   // retried: a slow machine can time out waiting for fonts
// Plan my day lives in the profile hub: the person button, then its "Plan my day" row
const openDP = async page => { await page.click('#sMe'); await page.waitForSelector('#meDay', { state: 'visible', timeout: 20000 }); await page.click('#meDay'); };
const scr = page => page.evaluate(() => { const s = document.getElementById('dpScr'); return s ? s.dataset.k : null; });
// tap Next through every question (optionally answering some on the way); returns the screens seen
async function tapThrough(page, answers = {}, shots = null) {
  const seen = [];
  for (let i = 0; i < 20; i++) {
    const k = await scr(page); if (!k) break; seen.push(k);
    if (answers[k]) await answers[k](page);
    if (shots) await shot(page, `C-q${String(seen.length).padStart(2, '0')}-${k}.jpg`);
    const last = await page.evaluate(() => document.getElementById('dpNext').textContent);
    await dom(page, '#dpNext');
    if (last === 'Make my plan') break;
  }
  await page.waitForFunction(() => document.getElementById('dpList'), null, { timeout: 30000 });
  return seen;
}
// (the clock is frozen, so plans made in one run tie on `at`: the newest plan is the last row of its day)
const dom = (page, sel) => page.evaluate(s => document.querySelector(s).click(), sel);   // a DOM click: not held up by the sheet moving
const pick = v => page => dom(page, `[data-o="${v}"]`);
const planInfo = page => page.evaluate(() => { const P = __dpui.state.plan, d = __dpui.draw();
  return { steps: P.steps.length, cards: P.cards.length, level: P.level, km: P.totals.km, lifts: P.totals.lifts, lunch: P.lunch && P.lunch.hut, temps: P.steps.filter(s => s.tempC != null).length,
    colours: [...new Set(P.steps.filter(s => s.kind === 'run').map(s => s.colour))], uiColours: [...document.querySelectorAll('#dpList [data-colour]')].map(e => e.dataset.colour).join(''),
    rows: document.querySelectorAll('#dpList > li').length, drawn: d ? d.g.children.length : 0, labels: d ? d.labels.length : 0, wx: (document.getElementById('dpWx') || {}).textContent, warnings: P.warnings,
    off: P.offPiste.length, offBox: !!document.getElementById('dpOffIdeas') }; });
const grab = async (page, n = 1) => { for (let i = 0; i < n; i++) { await page.evaluate(() => document.getElementById('shGrab').click()); await page.waitForTimeout(350);   // DOM click (detail 0 cycles the snap): Playwright's click timed out scrolling it into view under load
    } };

try {
  // ---------------- Campiglio, signed in with the seed group ----------------
  {
    const { ctx, page } = await open('campiglio-dolomiti', { as: 'user-a', ls: { 'urc_skill': 'intermediate', 'urc_wxp:campiglio-dolomiti': JSON.stringify(profile('campiglio-dolomiti', 'normal', 9)) } });
    ok(!(await page.$('#dpChip')) && !(await page.$('#chips [data-c="days"],#chips [data-c="plan"],#chips [data-c="dayplan"]')), 'map: no Plan my day / Ski days / Your plan chips (the row is for search)');
    await shot(page, 'C-01-entry-map.jpg');
    // the profile hub: the person button opens it (not the account form), with the profile at a glance
    await page.click('#sMe'); await page.waitForSelector('#meDay', { state: 'visible', timeout: 20000 });
    await page.waitForFunction(() => !document.getElementById('meEdit').disabled, null, { timeout: 20000 });
    const hub = await page.evaluate(() => ({ name: document.querySelector('#planp .men h3').textContent, prefs: [...document.querySelectorAll('#planp .mep b')].map(e => e.textContent), rows: [...document.querySelectorAll('#planp .merow b')].map(e => e.textContent), form: !!document.getElementById('aName') }));
    log('hub', hub);
    ok(!hub.form && hub.rows.join() === 'Plan my day,Plan a trip,Find a stay,Ski days', 'person button: the profile hub with Plan my day, Plan a trip, Find a stay, Ski days (not the account form)');
    ok(hub.prefs[0] === 'Skis' && hub.prefs[1] === 'Intermediate' && /°C · Metric/.test(hub.prefs[2]), 'hub: skis, level and units shown at a glance');
    await shot(page, 'C-01b-profile-hub.jpg');
    await page.click('#meEdit'); await page.waitForSelector('#aName', { timeout: 20000 });
    ok(true, 'hub: Edit profile opens the account editor');
    await page.click('#pBackG'); await page.waitForSelector('#meDay', { state: 'visible', timeout: 20000 });
    ok(true, 'Edit profile: Done goes back to the hub');
    await page.click('#meDay'); ok(await scr(page) === 'who', 'hub: Plan my day opens the first question');
    await page.click('#shBack'); await page.waitForSelector('#meDay', { state: 'visible', timeout: 20000 });
    ok(true, 'sheet Back: from the planner back to the hub');
    await page.click('#meDays'); await page.waitForSelector('#listp .drec', { timeout: 20000 }); ok(true, 'hub: Ski days opens the ski days list');
    await page.click('#shBack'); await page.waitForSelector('#meStay', { state: 'visible', timeout: 20000 });
    await page.click('#meStay'); await page.waitForSelector('#tIn', { timeout: 20000 }); ok(true, 'hub: Find a stay opens the trip finder');
    await page.click('#shBack'); await page.waitForSelector('#meTrip', { state: 'visible', timeout: 20000 });
    await page.click('#meTrip'); await page.waitForSelector('#dpEntry', { timeout: 20000 }); ok(true, 'hub: Plan a trip opens the group plan (with its Plan my day card)');
    await page.evaluate(() => document.querySelector('#shClose').click()); await page.waitForTimeout(300);
    // Plan panel entry
    await page.evaluate(() => openPlan('plan'));
    await page.waitForSelector('#dpEntry', { timeout: 20000 });
    ok(true, 'Plan panel: "Plan my day" card shown');
    await shot(page, 'C-02-entry-plan-panel.jpg');
    await page.click('#dpEntry');
    ok(await scr(page) === 'who', 'Plan panel card opens the first question');
    await page.evaluate(() => { closeSugg(); document.querySelector('#listp').classList.add('hide'); });
    await openDP(page);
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
      await dom(page, '[data-open]');   // plans kept: My plans first (tap the row), then Change answers -> summary -> every question
      await page.click('#dpEdit'); await dom(page, '#dpSteps');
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
    await openDP(page); await dom(page, '[data-open]');   // a reload shows My plans: tap the plan
    ok(await page.evaluate(() => !!document.getElementById('dpList') && __dpui.state.plan.level === 'advanced'), 'the last plan is kept on the phone for the day');
    await ctx.close();
  }
  // ---------------- Advanced Plus: off-piste question hidden without a current bulletin ----------------
  {
    const { ctx, page } = await open('campiglio-dolomiti', { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1' } });
    const st = await page.evaluate(() => Conditions.state().allowOffPiste);
    ok(st === false, 'no bulletin: allowOffPiste false');
    await openDP(page);
    const seen = await page.evaluate(async () => { const out = []; for (let i = 0; i < 12; i++) { const k = document.getElementById('dpScr').dataset.k; out.push(k); if (k === 'breaks') break; document.getElementById('dpNext').click(); await new Promise(r => setTimeout(r, 50)); } return out; });
    ok(!seen.includes('offpiste') && !(await page.$('#dpOff')), 'off-piste question hidden when allowOffPiste is false');
    const why = await page.textContent('#dpOffNo'); log('reason', why);
    ok(/No current avalanche bulletin/.test(why), 'the reason is said instead');
    ok(!(await page.$('.dpdev')), 'S14: no TEST BULLETIN label without a dev fixture');
    await shot(page, 'C-30-offpiste-hidden.jpg');
    await ctx.close();
  }
  // ---------------- Advanced Plus with a current bulletin (dev fixture, danger 1-3): question shown, ideas in the plan ----------------
  {
    const { ctx, page } = await open('campiglio-dolomiti', { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1' }, q: '&dev=1&cond=campiglio-dolomiti-calm' });
    await page.waitForFunction(() => Conditions.state().allowOffPiste === true, null, { timeout: 20000 });
    await page.addStyleTag({ content: '#wxdevB,#wxdev{display:none!important}' });
    await openDP(page);
    let devQ = '';
    const seen = await tapThrough(page, { offpiste: async p => { devQ = await p.textContent('#dpDevQ').catch(() => ''); await p.click('#dpOff'); await shot(p, 'C-31-offpiste-shown.jpg'); } });
    ok(/TEST BULLETIN \(dev fixture/.test(devQ), 'S14: the off-piste question says TEST BULLETIN (dev fixture)');
    ok(seen.includes('offpiste'), 'off-piste question shown when allowOffPiste is true');
    const O = await planInfo(page); log('offpiste plan', O.off, O.offBox);
    const txt = await page.textContent('#dpOffIdeas');
    ok(O.offBox && /transceiver, shovel and probe/.test(txt) && /not a substitute for a qualified mountain guide/.test(txt) && !/\bsafe\b/i.test(txt), 'off-piste ideas as information with the gear and guide lines');
    const dev = await page.evaluate(() => ({ plan: (document.getElementById('dpDev') || {}).textContent || '', ideas: (document.querySelector('#dpOffIdeas #dpDevOff') || {}).textContent || '' }));
    ok(/TEST BULLETIN \(dev fixture "campiglio-dolomiti-calm"\)/.test(dev.plan) && /TEST BULLETIN/.test(dev.ideas), 'S14: the plan and its off-piste ideas say TEST BULLETIN (dev fixture)');
    await page.evaluate(() => document.getElementById('dpOffIdeas').scrollIntoView());
    await shot(page, 'C-32-offpiste-ideas.jpg');
    const offNow = async () => page.evaluate(() => ({ box: !!document.getElementById('dpOffIdeas'), why: (document.getElementById('dpOffNo') || {}).textContent || '',
      kept: JSON.parse(localStorage.getItem('urc_dp_plans:campiglio-dolomiti') || '[]').reduce((n, e) => n + ((e.plan || {}).offPiste || []).length, 0) }));
    const offPlan = async () => { await page.click('#dpNew'); await dom(page, '#dpSteps'); await tapThrough(page, { offpiste: p => p.click('#dpOff') }); return planInfo(page); };
    // M1: a level change in another tab drops the ideas at once (view and kept copy), with the reason
    const tab2 = await ctx.newPage(); await tab2.goto(BASE + 'regions/catalogue.json');
    await tab2.evaluate(() => localStorage.setItem('urc_skill', 'advanced'));
    await page.waitForFunction(() => !document.getElementById('dpOffIdeas'), null, { timeout: 10000 });
    let o = await offNow(); log('other tab level change', o);
    ok(!o.box && o.kept === 0 && /Advanced Plus/.test(o.why), 'M1: level changed in another tab: off-piste ideas dropped at once, from the kept plan too, reason shown');
    await tab2.evaluate(() => localStorage.setItem('urc_skill', 'advanced_plus')); await tab2.close();
    ok((await offPlan()).off > 0, 'a new plan has ideas again');
    // M1: a newer bulletin (here the danger-3 fixture): the kept ideas came from another bulletin, so they go, with the reason
    await page.goto(BASE + '?region=campiglio-dolomiti&dev=1&cond=campiglio-dolomiti-high'); await page.waitForFunction(() => window.__dpui && window.skimap, null, { timeout: 180000 });
    await page.waitForFunction(() => Conditions.state().danger === 3, null, { timeout: 20000 }); await openDP(page); await dom(page, '#dpPlans li:last-child [data-open]'); await page.waitForTimeout(300);
    o = await offNow(); log('kept plan, another bulletin', o);
    ok(!o.box && o.kept === 0 && /bulletin has changed/.test(o.why), 'M1: kept plan after a new bulletin: its ideas are dropped, "make a new plan"');
    // M2: a plan for another day doesn't use today's bulletin
    await page.goto(BASE + '?region=campiglio-dolomiti&dev=1&cond=campiglio-dolomiti-calm'); await page.waitForFunction(() => window.__dpui && window.skimap, null, { timeout: 180000 });
    await page.waitForFunction(() => Conditions.state().allowOffPiste === true, null, { timeout: 20000 }); await openDP(page);
    await dom(page, '#dpNewP'); await dom(page, '#dpSteps');
    const d0 = await page.evaluate(() => __dpui.state.q.day);
    let why2 = '';
    const seen2 = await tapThrough(page, { time: p => p.selectOption('#dpDay', String(d0 + 1)), breaks: async p => { why2 = await p.textContent('#dpOffNo').catch(() => ''); await shot(p, 'C-34-offpiste-other-day.jpg'); } });
    const O2 = await planInfo(page); log('other day', seen2.includes('offpiste'), why2, O2.off);
    ok(!seen2.includes('offpiste') && /covers today only/.test(why2) && O2.off === 0 && !O2.offBox, 'M2: plan for tomorrow: no off-piste question or ideas, "The avalanche bulletin covers today only"');
    await ctx.close();
  }
  // ---------------- M1: Livigno, a kept plan at danger 4 and with no bulletin (the Verifier's repro) ----------------
  {
    const { ctx, page } = await open('livigno', { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1' }, q: '&dev=1&cond=livigno-calm' });
    const go = async q => { await page.goto(BASE + '?region=livigno' + q); await page.waitForFunction(() => window.__dpui && window.skimap, null, { timeout: 180000 }); await page.waitForTimeout(800); };
    const offNow = async () => page.evaluate(() => ({ box: !!document.getElementById('dpOffIdeas'), why: (document.getElementById('dpOffNo') || {}).textContent || '',
      kept: JSON.parse(localStorage.getItem('urc_dp_plans:livigno') || '[]').reduce((n, e) => n + ((e.plan || {}).offPiste || []).length, 0) }));
    const offPlan = async () => { await page.waitForFunction(() => Conditions.state().allowOffPiste === true, null, { timeout: 20000 }); await openDP(page);
      if (await page.$('#dpNewP')) { await dom(page, '#dpNewP'); await dom(page, '#dpSteps'); } await tapThrough(page, { offpiste: p => p.click('#dpOff') }); return planInfo(page); };
    ok((await offPlan()).off > 0, 'Livigno danger 2: a plan with off-piste ideas');
    await go('&dev=1&cond=livigno-high'); await page.waitForFunction(() => Conditions.state().danger === 4, null, { timeout: 20000 }); await openDP(page); await dom(page, '#dpPlans li:last-child [data-open]'); await page.waitForTimeout(300);
    let o = await offNow(); log('livigno kept plan at danger 4', o);
    ok(!o.box && o.kept === 0 && /danger is level 4/.test(o.why), 'M1: kept plan at danger 4: no off-piste ideas, the danger reason shown');
    await shot(page, 'C-33-kept-plan-danger-4.jpg');
    await go('&dev=1&cond=livigno-calm'); ok((await offPlan()).off > 0, 'calm again: a new plan has ideas');
    await go(''); await openDP(page); await dom(page, '#dpPlans li:last-child [data-open]'); await page.waitForTimeout(300);
    o = await offNow(); log('livigno kept plan, no bulletin', o);
    ok(!o.box && o.kept === 0 && /No current avalanche bulletin/.test(o.why), 'M1: kept plan with no bulletin: no off-piste ideas, "No current avalanche bulletin"');
    await ctx.close();
  }
  // ---------------- M3: Advanced Plus in the planner needs the rules screen (Ski Arlberg, profile Advanced, not accepted) ----------------
  {
    const { ctx, page } = await open('ski-arlberg', { ls: { urc_skill: 'advanced' } });
    await openDP(page); await page.click('#dpNext');
    await page.click('[data-o="advanced_plus"]');
    ok(!!(await page.$('#apYes')) && !!(await page.$('#apNo')), 'M3: picking Advanced Plus in the planner shows the rules screen');
    await shot(page, 'C-35-ap-rules-in-planner.jpg');
    await page.click('#apNo');
    ok(await page.evaluate(() => __dpui.state.q.level === 'advanced' && document.getElementById('dpScr').dataset.k === 'level'), 'M3: "Not now" keeps the level (Advanced)');
    await page.evaluate(() => { __dpui.state.q.level = 'advanced_plus'; });   // even if the level got there some other way
    ok(await page.evaluate(() => __dpui.answers().level === 'advanced'), 'M3: without the rules accepted the planner plans Advanced at most');
    await page.evaluate(() => { __dpui.state.q.level = 'advanced'; });
    await tapThrough(page, { type: pick('explore') });
    const A = await planInfo(page); log('arlberg explore, not accepted', A.level, A.colours);
    ok(A.level === 'advanced' && !A.colours.includes('U'), 'M3: no ski route on the plan without the rules');
    await page.click('#dpEdit'); await dom(page, '#dpSteps'); await page.click('#dpNext'); await page.click('[data-o="advanced_plus"]'); await page.click('#apYes');
    ok(await page.evaluate(() => __dpui.state.q.level === 'advanced_plus' && localStorage.getItem('urc_ap_accept_v1') === '1'), 'M3: accepting sets the planner level to Advanced Plus');
    await ctx.close();
  }
  // ---------------- M4: Start day on a plan that starts with a wait (Les 3 Vallées, Beginner, before the first lift opens) ----------------
  {
    const { ctx, page } = await open('les-3-vallees', { ls: { urc_skill: 'beginner' } });
    await openDP(page);
    // M6: all defaults (no GPS: "a lift at your level" near the middle of the map, on the main terrain, not a small pocket)
    await tapThrough(page);
    const M6 = await page.evaluate(() => { const P = __dpui.state.plan, s = P.steps.find(x => x.kind === 'lift'); return { act: P.totals.activeMin, walk: P.totals.walkMin, start: s && s.name, short: P.short || null }; }); log('M6 default plan', M6);
    ok(M6.act >= 60 && M6.walk <= Math.max(30, M6.act), 'M6: Les 3 Vallées Beginner with every default: an hour or more of skiing and lifts, walking never more than that');
    await page.click('#dpNew'); await dom(page, '#dpSteps');
    await tapThrough(page, { time: p => p.selectOption('#dpT0', '08:00') });
    const W0 = await page.evaluate(() => { const s = __dpui.state.plan.steps[0]; return { kind: s.kind, wait: !!s.wait, name: s.name }; }); log('first step', W0);
    ok(W0.kind === 'break' && W0.wait, 'Les 3 Vallées plan starting at 08:00 begins with a wait for the first lift');
    await page.click('#dpStart'); await page.waitForTimeout(600);
    const N = await page.evaluate(() => { const n = __nav.nav; return { on: n.on, finite: n.cum.every(Number.isFinite), pts: n.P.length, say: (__nav.manoeuvres()[0] || {}).say || '', legs: __dpui.legs().length }; }); log('nav', N);
    ok(N.on && N.finite && N.pts > 2 && N.say && !/NaN/.test(N.say) && N.legs > 0, 'M4: Start day on a plan that starts with a wait: directions on, no "NaN"');
    ok(await page.evaluate(() => !__dpui.state.day.alert), 'M4: waiting for the first lift is not "behind the plan" (no GPS yet)');
    const eng = await page.evaluate(() => { const P = __nav.nav.P, q = P[Math.min(3, P.length - 1)]; for (let i = 0; i < 4; i++) __nav.navFix(q.x, q.z, 8, 1, Date.now() + i * 1000); return __nav.nav.engaged; });
    ok(eng, 'M4: a GPS fix on the plan engages the directions');
    await shot(page, 'C-36-start-day-after-wait.jpg');
    await page.click('#dpStop');
    // S7: a plan with nothing to save offers no Save button
    const s7 = await page.evaluate(() => { const P = __dpui.state.plan, keep = P.steps; P.steps = keep.filter(s => s.kind !== 'run' && s.kind !== 'lift' && s.kind !== 'lunch'); const n = __dpui.toItems().length; __dpui.render(); const b = !!document.getElementById('dpSave'); P.steps = keep; __dpui.render(); return { n, b }; });
    ok(s7.n === 0 && !s7.b, 'S7: no skiing and no lunch: no Save button (nothing saved, no "0 ski blocks")');
    await ctx.close();
  }
  // ---------------- Livigno, not signed in ----------------
  {
    const { ctx, page } = await open('livigno', { ls: { urc_skill: 'intermediate', urc_gear: 'board' } });
    // signed out: the hub shows the preferences kept on the phone and a sign-in entry
    await page.click('#sMe'); await page.waitForSelector('#meSignIn', { state: 'visible', timeout: 20000 });
    const hub2 = await page.evaluate(() => [...document.querySelectorAll('#planp .mep b')].map(e => e.textContent));
    ok(hub2[0] === 'Snowboard' && hub2[1] === 'Intermediate', 'signed out: the hub shows snowboard and the level kept on this phone, with Sign in');
    await page.click('#meEdit'); await page.waitForSelector('#planp [data-g="board"].pri', { timeout: 20000 }); ok(true, 'signed out: Edit preferences shows snowboard picked');
    await page.click('#pBackG'); await page.waitForSelector('#meDay', { state: 'visible' });
    await page.click('#meDay');
    const gearQ = await tapThrough(page, { gear: async pg => { const g = await pg.evaluate(() => ({ on: document.querySelector('#dpScr [data-o].on') && document.querySelector('#dpScr [data-o].on').dataset.o, sub: (document.querySelector('#dpScr .dpsub') || {}).textContent || '' }));
      ok(g.on === 'board' && /From your profile/.test(g.sub), 'gear question: snowboard (saved) preselected, can still be changed'); } });
    ok(await page.evaluate(() => __dpui.state.plan.answers.gear === 'board'), 'the plan is made for a snowboard');
    const L = await planInfo(page); log('livigno', L);
    ok(L.steps > 5 && L.cards > 2 && L.drawn > 4, 'Livigno: a plan renders and draws');
    ok(L.temps === 0 && /Weather unavailable/.test(L.wx), 'no weather profile: "Weather unavailable", no invented numbers');
    await page.click('#dpSave'); await page.waitForTimeout(300);
    ok(/kept on this phone only/.test(await page.textContent('#dpSaveMsg')), 'not signed in: kept on this phone, said so');
    await shot(page, 'C-40-livigno-plan.jpg');
    await page.click('#dpEdit'); await dom(page, '#dpSteps');
    await tapThrough(page, { level: pick('beginner') });
    const B = await planInfo(page); log('livigno beginner', B);
    ok(B.level === 'beginner' && !B.colours.some(c => 'RKUP'.includes(c)) && !/[RKUP]/.test(B.uiColours), 'Livigno beginner plan: no red, black or ski-route card');
    await page.click('#dpNew'); await dom(page, '#dpSteps');
    ok(await scr(page) === 'who' && await page.evaluate(() => !__dpui.draw()), 'New plan: back to the questions, map cleared');
    await page.evaluate(() => document.querySelector('#shClose').click());
    await ctx.close();
  }
  // ======================= Plans and flow (docs/day-planner-plans/PLAN.md section 2) =======================
  // My plans (several per area), Delete (with "remove from the group plan"), re-save replaces, the answers summary, expiry / cap /
  // migration, and the Advanced Plus gate per kept plan. The planner is opened with __dpui.open() (no chip); clicks are DOM clicks.
  {
    const SLUG = 'campiglio-dolomiti', KP = 'urc_dp_plans:' + SLUG;
    const tap = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('no element ' + s); e.click(); }, sel);
    const waitPlan = page => page.waitForFunction(() => __dpui.view() === 'plan' && document.getElementById('dpList'), null, { timeout: 60000 });
    const view = page => page.evaluate(() => __dpui.view());
    const plans = page => page.evaluate(() => __dpui.plans().map(e => ({ id: e.id, date: e.date, at: e.at, type: e.plan.dayType, level: e.plan.level, saved: e.saved && { n: e.saved.n, ids: e.saved.ids, trip_id: e.saved.trip_id }, off: (e.plan.offPiste || []).length, offWhy: e.plan.offWhy || null, offFrom: e.plan.offFrom || null })));
    const rowsOf = page => page.evaluate(() => [...document.querySelectorAll('#dpPlans .dprow')].map(r => ({ id: r.dataset.id, text: r.textContent.replace(/\s+/g, ' ').trim(), saved: !!r.querySelector('.dpb-saved'), run: !!r.querySelector('.dpb-run') })));
    const openRow = async (page, id) => { await tap(page, `[data-open="${id}"]`); await waitPlan(page); };
    const gitems = page => page.evaluate(async () => { const d = await (await fetch('/__api', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('urc_auth') }, body: JSON.stringify({ action: 'load', trip_id: localStorage.getItem('urc_group') }) })).json(); return d.items.map(i => ({ id: i.id, kind: i.kind, title: i.title, day: i.day, t: i.start_time })); });
    const saveMsg = (page, re) => page.waitForFunction(r => new RegExp(r).test((document.getElementById('dpSaveMsg') || {}).textContent || ''), re.source, { timeout: 60000 });
    // P-shots: the sheet full height, the named element at the top
    const shotP = async (page, name, sel) => { if (!SHOTS) return; await page.evaluate(s => { try { setSnap('full'); } catch (e) {} const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); }, sel); await shot(page, name); };
    const sumRowText = (page, k) => page.evaluate(k => (document.querySelector(`#dpSum [data-k="${k}"]`) || {}).textContent || '', k);
    const sumKeys = page => page.evaluate(() => [...document.querySelectorAll('#dpSum .dpsrow')].map(b => b.dataset.k));
    let planJSON = null, qJSON = null, d0 = 0;

    // ---- first-timer, then three plans ----
    const { ctx, page } = await open(SLUG, { as: 'user-a', ls: { urc_skill: 'intermediate' } });
    await page.evaluate(() => __dpui.open());
    ok(await scr(page) === 'who' && /^1 of 10$/.test(await page.textContent('.dpprog span')), 'first-timer (no saved answers): one question per screen with progress "1 of 10"');
    ok(await page.isDisabled('#dpBack'), 'first-timer: Back is disabled on the first question');
    await tap(page, '#dpNext'); const k2 = await scr(page); await tap(page, '#dpBack');
    ok(k2 === 'level' && await scr(page) === 'who' && !!(await page.$('#dpNow')), 'first-timer: Next, Back, and "Plan now" (#dpNow) all there');
    await tap(page, '#dpNow'); await waitPlan(page);
    let L = await plans(page); const P1 = L[0];
    ok(L.length === 1 && P1.type === 'classic' && await page.evaluate(id => __dpui.cur() === id, P1.id), 'Plan now makes plan 1 (Classic, today) and opens it');
    planJSON = await page.evaluate(() => JSON.parse(JSON.stringify(__dpui.state.plan))); qJSON = await page.evaluate(() => JSON.parse(JSON.stringify(__dpui.state.q))); d0 = qJSON.day;
    ok(!!(await page.$('#dpMine')) && !!(await page.$('#dpDel')) && !!(await page.$('#dpEdit')) && !!(await page.$('#dpNew')) && !!(await page.$('#dpStart')), 'plan view bar: My plans, Start day, Change answers, New plan, Delete plan');
    await shotP(page, 'P-07-plan-view-bar.jpg', '#dpMine');

    // New plan from a plan view: the old plan stays, the answers summary shows
    await tap(page, '#dpNew');
    ok(await view(page) === 'sum' && (await plans(page)).length === 1 && !!(await page.$('#dpSum')), 'New plan from a plan view: the answers summary, and the old plan is still kept');
    const keys = await sumKeys(page);
    ok(keys.join() === 'who,level,gear,type,start,time,finish,lunch,likes,breaks', 'the summary has one row per question (10 rows)');
    await tap(page, '#dpSum [data-k="type"]');
    ok(await scr(page) === 'type' && !!(await page.$('#dpDone')), 'tapping a row opens just that question (#dpScr data-k = "type") with Done');
    await tap(page, '[data-o="big"]'); await tap(page, '#dpDone');
    ok(await view(page) === 'sum' && /Big day/.test(await sumRowText(page, 'type')), 'Done: back to the summary with the new answer shown (Big day)');
    await tap(page, '#dpSum [data-k="time"]'); await page.selectOption('#dpDay', String(d0 + 1)); await tap(page, '#dpDone');
    ok(/Tomorrow/.test(await sumRowText(page, 'time')), 'the day changed to Tomorrow on the summary');
    await tap(page, '#dpGoTop'); await waitPlan(page);
    L = await plans(page); const P2 = L.find(e => e.id !== P1.id);
    ok(L.length === 2 && P2.type === 'big' && P2.date > P1.date, '"Plan with these answers" (#dpGoTop) is one tap: plan 2 (tomorrow, Big day), plan 1 kept');
    // a third: pre-filled with the last answers (Big day), changed to Chill, again for today
    await tap(page, '#dpNew');
    ok(/Big day/.test(await sumRowText(page, 'type')) && /Today/.test(await sumRowText(page, 'time')), 'a new plan pre-fills the last answers (Big day) and today');
    await tap(page, '#dpSum [data-k="type"]'); await tap(page, '[data-o="chill"]'); await tap(page, '#dpDone');
    await tap(page, '#dpGoTop'); await waitPlan(page);
    L = await plans(page); const P3 = L.find(e => e.id !== P1.id && e.id !== P2.id);
    ok(L.length === 3 && P3.type === 'chill' && P3.date === P1.date, 'plan 3: a second plan for today (Chill)');
    await tap(page, '#dpMine');
    let R = await rowsOf(page);
    ok(await view(page) === 'list' && R.length === 3, 'My plans: 3 rows (.dprow)');
    const rt = id => (R.find(r => r.id === id) || {}).text || '';   // by id: the frozen test clock ties the created times
    ok(/Today/.test(rt(P3.id)) && /Chill/.test(rt(P3.id)) && /Today/.test(rt(P1.id)) && /Classic/.test(rt(P1.id)) && /Tomorrow/.test(rt(P2.id)) && /Big day/.test(rt(P2.id)) && R[2].id === P2.id, 'rows show day (Today / Tomorrow) and type, tomorrow last: ' + R.map(r => r.text.slice(0, 40)).join(' | '));
    ok(R.every(r => /Intermediate/.test(r.text) && /\d\d:\d\d → \d\d:\d\d/.test(r.text)), 'each row shows the level and start → finish');
    ok(R.every(r => !r.saved && !r.run), 'nothing saved and no day on: no badges');
    await shotP(page, 'P-01-my-plans-3.jpg', '#dpPlans');
    // reload keeps the list; the planner opens on My plans, not the plan
    const ids0 = L.map(e => e.id).sort();
    await page.reload(); await page.waitForFunction(() => window.__dpui && window.skimap && window.__dayplan, null, { timeout: 180000 }); await page.waitForTimeout(800);
    ok(JSON.stringify((await plans(page)).map(e => e.id).sort()) === JSON.stringify(ids0), 'reload keeps the list of plans');
    await page.evaluate(() => __dpui.open());
    ok(await view(page) === 'list' && (await rowsOf(page)).length === 3, 'after a reload the planner opens My plans (3 rows), not the plan');

    // ---- delete an unsaved plan: tap again ----
    await tap(page, `[data-rdel="${P3.id}"]`);
    const t1 = await page.evaluate(id => document.querySelector(`[data-rdel="${id}"]`).textContent, P3.id);
    ok(/Tap again to delete/.test(t1) && (await plans(page)).length === 3 && !(await page.$('#dpDelBox')), 'row Delete, first tap: "Tap again to delete", nothing deleted');
    await shotP(page, 'P-02-delete-confirm.jpg', '#dpPlans');
    await tap(page, `[data-rdel="${P3.id}"]`);
    await page.waitForFunction(() => document.querySelectorAll('#dpPlans .dprow').length === 2, null, { timeout: 10000 });
    ok((await plans(page)).length === 2 && !(await plans(page)).some(e => e.id === P3.id), 'row Delete, second tap: the plan is deleted');
    await openRow(page, P2.id);
    await tap(page, '#dpDel');
    const t2 = await page.textContent('#dpDel');
    ok(/Tap again to delete/.test(t2) && (await plans(page)).length === 2 && await view(page) === 'plan' && !(await page.$('#dpDelBox')), 'plan view Delete (#dpDel), first tap: "Tap again to delete", nothing deleted');
    await tap(page, '#dpDel');
    ok(await view(page) === 'list' && (await plans(page)).map(e => e.id).join() === P1.id, 'plan view Delete, second tap: deleted, back to My plans with plan 1 left');

    // ---- save plan 1 to the group ----
    await openRow(page, P1.id);
    await tap(page, '#dpSave'); await saveMsg(page, /Saved to|Couldn|No group|Not signed/);
    ok(/^Saved to /.test(await page.textContent('#dpSaveMsg')), 'plan 1 saved to the group plan');
    ok(await page.evaluate(() => document.getElementById('dpSave').disabled && /Saved to group/.test(document.getElementById('dpSave').textContent)), 'after saving, the button reads "Saved to group" (disabled)');
    const ids1 = (await plans(page))[0].saved.ids, G1 = await gitems(page), others1 = G1.filter(i => !ids1.includes(i.id));
    ok(ids1.length >= 2 && ids1.every(id => G1.some(i => i.id === id)), `the group holds the plan's own items (${ids1.length}), their ids remembered on the phone`);
    ok(['Lunch at Rifugio Graffer', 'Dinner in Madonna'].every(t => others1.some(i => i.title === t)), 'the harness items (Lunch at Rifugio Graffer, Dinner in Madonna) are other people\'s items');
    await tap(page, '#dpMine');
    R = await rowsOf(page);
    ok(R.length === 1 && R[0].saved, 'after save, the row has the "Saved to group" badge (.dpb-saved)');

    // ---- re-save replaces: Change answers (summary) -> Make my plan -> Update group plan ----
    await page.clock.setFixedTime(FIXED + 120e3);   // the test clock is frozen: a minute later, so the change is newer than the save (as in real use)
    await openRow(page, P1.id);
    await tap(page, '#dpEdit');
    ok(await view(page) === 'sum' && (await sumKeys(page)).length === 10 && !(await page.$('#dpGoTop')), 'Change answers (#dpEdit): the summary with one row per question, "Make my plan" at the bottom');
    await shotP(page, 'P-04-answers-summary.jpg', '.dph');
    await tap(page, '#dpSum [data-k="type"]');
    ok(await scr(page) === 'type', 'Change answers: tapping a row opens just that question');
    await shotP(page, 'P-05-change-one-answer.jpg', '.dph');
    await tap(page, '[data-o="big"]'); await tap(page, '#dpDone');
    ok(await view(page) === 'sum' && /Big day/.test(await sumRowText(page, 'type')), 'Change answers: Done returns to the summary with Big day shown');
    await tap(page, '#dpGo'); await waitPlan(page);
    L = await plans(page);
    ok(L.length === 1 && L[0].id === P1.id && await page.evaluate(id => __dpui.cur() === id, P1.id) && L[0].type === 'big', 'Make my plan (#dpGo) remakes the SAME plan: same id, list length unchanged, now Big day');
    ok(L[0].saved && L[0].saved.ids.join() === ids1.join(), 'the remade plan still remembers its saved group items');
    ok(await page.evaluate(() => { const b = document.getElementById('dpSave'); return !b.disabled && /Update group plan/.test(b.textContent); }), 'after the change the button reads "Update group plan"');
    await tap(page, '#dpSave'); await saveMsg(page, /Updated in|Saved to|Couldn|No group|Not signed/);
    const um = await page.textContent('#dpSaveMsg'); ok(/^Updated in /.test(um), 'updating the group plan says "Updated in ...": ' + um);
    const ids2 = (await plans(page))[0].saved.ids, G2 = await gitems(page), own2 = G2.filter(i => ids2.includes(i.id)), others2 = G2.filter(i => !ids2.includes(i.id));
    const itemsNow = await page.evaluate(() => __dpui.toItems().length);
    log('P-06 items read back from the group plan:', JSON.stringify(G2.map(i => `${i.day} ${i.t || ''} ${i.kind}: ${i.title}${ids2.includes(i.id) ? '  [this plan]' : ''}`)));
    ok(own2.length === ids2.length && own2.length === itemsNow, `the group holds exactly one set of this plan's items (${own2.length} = the plan's ${itemsNow})`);
    ok(!G2.some(i => ids1.includes(i.id)), 'the old items from the first save are gone (replaced, not added to)');
    ok(new Set(own2.map(i => i.kind + '|' + i.title + '|' + i.t)).size === own2.length, 'no duplicate items among the plan\'s own');
    ok(others2.map(i => i.id).sort().join() === others1.map(i => i.id).sort().join(), 'other items untouched (same ids as before the update)');
    await shotP(page, 'P-06-resave-no-duplicates.jpg', '#dpSaveMsg');

    // ---- the running day: row badge, and delete stops it ----
    await tap(page, '#dpNew'); await tap(page, '#dpGoTop'); await waitPlan(page);
    const P4 = (await plans(page)).find(e => e.id !== P1.id);
    await tap(page, '#dpStart');
    ok(await page.evaluate(() => __nav.nav.on && !!__dpui.draw()), 'plan 4: Start day starts directions, the plan is drawn');
    await tap(page, '#dpMine'); R = await rowsOf(page);
    ok(R.length === 2 && R.filter(r => r.run).length === 1 && R.find(r => r.id === P4.id).run && !R.find(r => r.id === P1.id).run && R.find(r => r.id === P1.id).saved, 'while a day is on, only its row has the "Day on" badge (.dpb-run); plan 1 keeps "Saved to group"');
    await openRow(page, P4.id);
    await tap(page, '#dpDel');
    ok(/Tap again to delete/.test(await page.textContent('#dpDel')) && await page.evaluate(() => __nav.nav.on) && (await plans(page)).length === 2, 'deleting the running plan: first tap only asks, directions still on');
    await tap(page, '#dpDel');
    const af = await page.evaluate(() => ({ on: __nav.nav.on, draw: __dpui.draw(), day: !!__dpui.state.day, v: __dpui.view() }));
    ok(!af.on && af.draw === null && !af.day && af.v === 'list' && (await plans(page)).length === 1, 'second tap: the day stops (directions off), the map drawing is cleared, plan deleted');

    // ---- delete a saved plan: phone only (from a row), then from the group too (from the plan view) ----
    await tap(page, '#dpNewP'); await tap(page, '#dpGoTop'); await waitPlan(page);
    const P5 = (await plans(page)).find(e => e.id !== P1.id);
    await tap(page, '#dpSave'); await saveMsg(page, /Saved to|Couldn|No group|Not signed/);
    const ids5 = (await plans(page)).find(e => e.id === P5.id).saved.ids;
    ok(ids5.length >= 2 && (await gitems(page)).filter(i => ids5.includes(i.id)).length === ids5.length, 'plan 5 saved to the group too (a second saved plan)');
    await tap(page, '#dpMine');
    await tap(page, `[data-rdel="${P5.id}"]`);
    ok(!!(await page.$('#dpDelBox #dpDelPhone')) && !!(await page.$('#dpDelGroup')) && (await plans(page)).length === 2, 'a saved plan\'s row Delete opens #dpDelBox (phone only / group too), nothing deleted yet');
    await tap(page, '#dpDelPhone');
    const G5 = await gitems(page);
    ok((await plans(page)).map(e => e.id).join() === P1.id && ids5.every(id => G5.some(i => i.id === id)), '"Delete from this phone only" (#dpDelPhone): the plan is gone from the phone, its group items stay');
    await openRow(page, P1.id);
    await tap(page, '#dpDel');
    ok(!!(await page.$('#dpDelBox')) && (await plans(page)).length === 1 && await view(page) === 'plan', 'plan view Delete on a saved plan opens #dpDelBox, nothing deleted yet');
    await shotP(page, 'P-03-remove-from-group.jpg', '#dpDelBox');
    await tap(page, '#dpDelGroup');
    await page.waitForFunction(() => __dpui.plans().length === 0, null, { timeout: 30000 });
    const G6 = await gitems(page);
    ok(!G6.some(i => ids2.includes(i.id)), '#dpDelGroup: the plan and its own items are removed from the group plan');
    ok(ids5.every(id => G6.some(i => i.id === id)) && others1.every(o => G6.some(i => i.id === o.id)) && ['Lunch at Rifugio Graffer', 'Dinner in Madonna'].every(t => G6.some(i => i.title === t)), 'other items stay (plan 5\'s kept in the group, the harness\'s lunch and dinner too)');
    ok(/taken out of the group plan/.test(await page.evaluate(() => __dpui.state.msg)), 'it says the plan was taken out of the group plan');
    await ctx.close();

    // ---- expiry and cap ----
    {
      const mk = (id, at, date, day, extra = {}) => ({ id, at, upd: at, date, q: qJSON, plan: Object.assign({}, planJSON, { date, day }, extra), saved: null });
      const arr = [mk('old1', FIXED, '2027-01-19', d0 - 1)];
      for (let i = 0; i < 12; i++) arr.push(i === 11 ? mk('e11', FIXED - 1e6 + i * 1000, '2027-01-23', d0 + 3) : mk('e' + i, FIXED - 1e6 + i * 1000, '2027-01-20', d0));
      const { ctx, page } = await open(SLUG, { ls: { urc_skill: 'intermediate', [KP]: JSON.stringify(arr) } });
      const ids = (await plans(page)).map(e => e.id);
      ok(!ids.includes('old1'), 'expiry: a plan dated yesterday is dropped (even the newest one)');
      ok(ids.length === 10 && !ids.includes('e0') && !ids.includes('e1') && ['e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'e10', 'e11'].every(x => ids.includes(x)), 'cap: 12 plans in, 10 kept, the two oldest (by created time) dropped');
      ok(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).length === 10, KP), 'the cap is written back to the phone');
      await page.evaluate(() => __dpui.open()); R = await rowsOf(page);
      ok(R.length === 10 && R.filter(r => /^Today/.test(r.text)).length === 9 && /(Sat|Sat,) 23 Jan/.test(R.find(r => r.id === 'e11').text), 'My plans shows 10 rows; a later day is shown as a date');
      await ctx.close();
    }
    // ---- migration of the first release's single plan ----
    {
      const old = { plan: planJSON, date: planJSON.date, at: FIXED - 5000, q: qJSON, saved: { trip_id: 't1', trip: 'Old group', at: FIXED - 4000, n: 3 } };
      const { ctx, page } = await open(SLUG, { ls: { urc_skill: 'intermediate', ['urc_dp_last:' + SLUG]: JSON.stringify(old) } });
      const m = await plans(page);
      ok(m.length === 1 && m[0].date === planJSON.date && m[0].saved && m[0].saved.ids === null && m[0].saved.trip_id === 't1', 'migration: the old urc_dp_last plan becomes one entry (legacy save kept, no item ids)');
      ok(await page.evaluate(k => localStorage.getItem(k) === null, 'urc_dp_last:' + SLUG), 'migration: the old urc_dp_last key is removed');
      await page.evaluate(() => __dpui.open()); R = await rowsOf(page);
      ok(R.length === 1 && R[0].saved, 'migration: the entry shows in My plans with its "Saved to group" badge');
      await ctx.close();
    }
    // ---- Advanced Plus: a kept Advanced Plus plan is dropped when the rules are not accepted on the phone ----
    {
      const mk = (id, at, level) => ({ id, at, upd: at, date: planJSON.date, q: qJSON, plan: Object.assign({}, planJSON, { level }), saved: null });
      const seed = JSON.stringify([mk('ap1', FIXED - 1000, 'advanced_plus'), mk('ok1', FIXED - 2000, 'intermediate')]);
      let c = await open(SLUG, { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1', [KP]: seed } });
      ok((await plans(c.page)).map(e => e.id).sort().join() === 'ap1,ok1', 'Advanced Plus rules accepted: the kept Advanced Plus plan stays (control)');
      await c.ctx.close();
      c = await open(SLUG, { ls: { urc_skill: 'advanced_plus', [KP]: seed } });
      ok((await plans(c.page)).map(e => e.id).join() === 'ok1', 'rules NOT accepted on this phone: the Advanced Plus plan is dropped from My plans, the other plan stays');
      await c.page.evaluate(() => __dpui.open());
      ok(await c.page.evaluate(k => JSON.parse(localStorage.getItem(k)).map(e => e.id).join() === 'ok1', KP) && /Advanced Plus plan was removed/.test(await c.page.textContent('#dpListMsg').catch(() => '')), 'the drop is written back, and My plans says why');
      await c.ctx.close();
    }
    // ---- Advanced Plus: off-piste ideas are stripped from a kept plan (not open) when the bulletin changes ----
    {
      const { ctx, page } = await open(SLUG, { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1' }, q: '&dev=1&cond=campiglio-dolomiti-calm' });
      await page.waitForFunction(() => Conditions.state().allowOffPiste === true, null, { timeout: 20000 });
      await page.addStyleTag({ content: '#wxdevB,#wxdev{display:none!important}' });
      await page.evaluate(() => __dpui.open());
      await tapThrough(page, { offpiste: p => p.click('#dpOff') });
      let e = (await plans(page))[0];
      ok(e && e.off > 0 && e.offFrom && e.offFrom.danger <= 2, `an Advanced Plus plan made on the calm bulletin keeps its off-piste ideas (${e && e.off})`);
      await tap(page, '#dpMine');   // the plan is kept, not open
      await page.goto(BASE + '?region=' + SLUG + '&dev=1&cond=campiglio-dolomiti-high'); await page.waitForFunction(() => window.__dpui && window.skimap, null, { timeout: 180000 });
      await page.waitForFunction(() => Conditions.state().danger === 3, null, { timeout: 20000 });
      e = (await plans(page))[0];
      ok(e && e.off === 0 && !e.offFrom && /bulletin has changed/.test(e.offWhy || ''), 'new bulletin: the kept (not open) plan loses its off-piste ideas when the list is read, with the reason');
      await page.evaluate(() => __dpui.open()); await openRow(page, e.id);
      ok(!(await page.$('#dpOffIdeas')) && /bulletin has changed/.test(await page.textContent('#dpOffNo')), 'opening that plan shows no off-piste ideas and says why');
      await ctx.close();
    }
    // ---- Verifier B1: on a shared phone, another member can't take the first member's plan items out of the group ----
    {
      const { ctx, page } = await open(SLUG, { as: 'user-a', ls: { urc_skill: 'intermediate' } });
      await page.evaluate(() => __dpui.open()); await tap(page, '#dpNow'); await waitPlan(page);
      await tap(page, '#dpSave'); await saveMsg(page, /Saved to|Couldn|No group|Not signed/);
      const e = (await plans(page))[0], mine = e.saved && e.saved.ids || [];
      ok(mine.length > 0 && await page.evaluate(() => !!__dpui.plans()[0].saved.by), 'a save records who saved it');
      await page.goto(BASE + '?region=' + SLUG + '&as=user-b'); await page.waitForFunction(() => window.__dpui && window.skimap, null, { timeout: 180000 }); await page.waitForTimeout(1500);
      await page.evaluate(() => __dpui.open()); await tap(page, `[data-rdel="${e.id}"]`); await tap(page, '#dpDelGroup');
      await page.waitForFunction(() => /Someone else saved/.test((document.getElementById('dpListMsg') || {}).textContent || ''), null, { timeout: 30000 });
      const left = (await gitems(page)).map(i => i.id);
      ok(mine.every(id => left.includes(id)) && (await plans(page)).some(x => x.id === e.id), 'another member on the same phone: "remove from the group plan" deletes nothing, says why, the plan stays');
      await ctx.close();
    }
    // ---- Verifier B2: a running Advanced Plus day stops when the rules are withdrawn, even with another plan open ----
    {
      const { ctx, page } = await open(SLUG, { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1' } });
      await page.evaluate(() => __dpui.open()); await tapThrough(page);
      const A = await page.evaluate(() => __dpui.cur()); await tap(page, '#dpStart'); await page.waitForTimeout(500);
      await tap(page, '#dpNew'); await tap(page, '#dpSum [data-k="level"]'); await tap(page, '[data-o="advanced"]'); await tap(page, '#dpDone'); await tap(page, '#dpGoTop'); await waitPlan(page);
      const B = await page.evaluate(() => __dpui.cur());
      ok(A !== B && await page.evaluate(A => __dpui.state.day && __dpui.state.day.id === A && __nav.nav.on, A), 'Advanced Plus plan A running while Advanced plan B is open');
      await page.evaluate(() => { localStorage.removeItem('urc_ap_accept_v1'); __dpui.render(); }); await page.waitForTimeout(500);
      const st = await page.evaluate(() => ({ day: !!__dpui.state.day, nav: __nav.nav.on, ids: __dpui.plans().map(e => e.id), drawn: __dpui.draw() && __dpui.draw().p && __dpui.draw().p.level }));
      ok(!st.day && !st.nav && !st.ids.includes(A) && st.ids.includes(B) && st.drawn !== 'advanced_plus', 'rules withdrawn: plan A goes, its day and directions stop, the map no longer shows it; plan B stays');
      await ctx.close();
    }
    // ---- Verifier B2 re-check: same, with no plan open (My plans showing) and nothing rendered: the other tab's change alone stops the day ----
    {
      const { ctx, page } = await open(SLUG, { ls: { urc_skill: 'advanced_plus', urc_ap_accept_v1: '1' } });
      await page.evaluate(() => __dpui.open()); await tapThrough(page);
      const A = await page.evaluate(() => __dpui.cur()); await tap(page, '#dpStart'); await page.waitForTimeout(500); await tap(page, '#dpMine');
      ok(await page.evaluate(() => __dpui.view() === 'list' && !!__dpui.state.day && __nav.nav.on), 'Advanced Plus day on, My plans showing');
      await page.evaluate(() => { localStorage.removeItem('urc_ap_accept_v1'); dispatchEvent(new StorageEvent('storage', { key: 'urc_ap_accept_v1' })); }); await page.waitForTimeout(500);
      const st = await page.evaluate(() => ({ day: !!__dpui.state.day, nav: __nav.nav.on, ids: __dpui.plans().map(e => e.id), draw: !!__dpui.draw() }));
      ok(!st.day && !st.nav && !st.ids.includes(A) && !st.draw, 'rules withdrawn in another tab with no plan open: the day and directions stop, the plan and its map drawing go');
      await ctx.close();
    }
  }
  ok(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  console.log(`\nday planner UI check: ${pass} checks passed`);
} finally { await browser.close(); stopDev(); }
