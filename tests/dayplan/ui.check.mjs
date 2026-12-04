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
  await page.clock.setFixedTime(FIXED);
  page.on('pageerror', e => errors.push(slug + ': ' + e));
  await page.goto(BASE + '?region=' + slug + (as ? '&as=' + as : '') + q);
  await page.waitForFunction(() => window.__dpui && window.skimap && window.__dayplan, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  return { ctx, page };
}
const shot = async (page, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await page.waitForTimeout(500); await page.screenshot({ path: path.join(SHOTS, name), type: 'jpeg', quality: 72 }); log('saved', name); };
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
    await openDP(page);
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
      kept: ((JSON.parse(localStorage.getItem('urc_dp_last:campiglio-dolomiti') || '{}').plan || {}).offPiste || []).length }));
    const offPlan = async () => { await page.click('#dpNew'); await tapThrough(page, { offpiste: p => p.click('#dpOff') }); return planInfo(page); };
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
    await page.waitForFunction(() => Conditions.state().danger === 3, null, { timeout: 20000 }); await openDP(page); await page.waitForTimeout(300);
    o = await offNow(); log('kept plan, another bulletin', o);
    ok(!o.box && o.kept === 0 && /bulletin has changed/.test(o.why), 'M1: kept plan after a new bulletin: its ideas are dropped, "make a new plan"');
    // M2: a plan for another day doesn't use today's bulletin
    await page.goto(BASE + '?region=campiglio-dolomiti&dev=1&cond=campiglio-dolomiti-calm'); await page.waitForFunction(() => window.__dpui && window.skimap, null, { timeout: 180000 });
    await page.waitForFunction(() => Conditions.state().allowOffPiste === true, null, { timeout: 20000 }); await openDP(page);
    await page.click('#dpNew');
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
      kept: ((JSON.parse(localStorage.getItem('urc_dp_last:livigno') || '{}').plan || {}).offPiste || []).length }));
    const offPlan = async () => { await page.waitForFunction(() => Conditions.state().allowOffPiste === true, null, { timeout: 20000 }); await openDP(page);
      if (await page.$('#dpNew')) await page.click('#dpNew'); await tapThrough(page, { offpiste: p => p.click('#dpOff') }); return planInfo(page); };
    ok((await offPlan()).off > 0, 'Livigno danger 2: a plan with off-piste ideas');
    await go('&dev=1&cond=livigno-high'); await page.waitForFunction(() => Conditions.state().danger === 4, null, { timeout: 20000 }); await openDP(page); await page.waitForTimeout(300);
    let o = await offNow(); log('livigno kept plan at danger 4', o);
    ok(!o.box && o.kept === 0 && /danger is level 4/.test(o.why), 'M1: kept plan at danger 4: no off-piste ideas, the danger reason shown');
    await shot(page, 'C-33-kept-plan-danger-4.jpg');
    await go('&dev=1&cond=livigno-calm'); ok((await offPlan()).off > 0, 'calm again: a new plan has ideas');
    await go(''); await openDP(page); await page.waitForTimeout(300);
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
    await page.click('#dpEdit'); await page.click('#dpNext'); await page.click('[data-o="advanced_plus"]'); await page.click('#apYes');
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
    await page.click('#dpNew');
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
