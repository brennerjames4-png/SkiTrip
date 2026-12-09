// Day Planner on the real routing graphs of all five live areas, in the built page (headless Chromium).
// The page builds each area's graph exactly as it does for everyone; window.__dayplan (source/app/dayplan_page.js) hands
// the planner that graph, route(), lift hours and live status. Many seeded random plans per area (every level x day type x
// several starts, start / finish times, lunch kinds, likes, group mode), checked here in node against the area's files:
//  - a beginner plan never enters a red, black or ski route, nor a run whose steepest 50 m is over 22% (17% on GLO-30
//    terrain), connections included (every vertex of every leg, not just the named runs);
//  - an intermediate plan never enters a black or ski route, nor a run steeper than 35% over 50 m (Progress days: only on
//    the loops marked "stretch", at most 1 in 4, never blacks);
//  - every lift is open that day and boarded inside its hours, at least 30 min before its last ride;
//  - steps run in time order, the finish is on time (or the plan says why), lunch (hut / quick) is at a hut open at lunch;
//  - Advanced Plus off-piste ideas only when Conditions.state().allowOffPiste is true (danger 4-5, a stale bulletin, rules
//    not accepted: none), always with the gear and guide lines, never the word "safe";
//  - the same inputs give the same plan; a lift closing (live) makes check() ask for a re-plan that avoids it;
//  - Verifier round 2 (docs/next-update/C/VERIFY.md): every lift ride is on a card that names it, a loop card names every run
//    skied for a minute or more (S1/S5); laps counted the Verifier's way (each lift up + the named runs after it, the whole day,
//    ways to lunch and home included) stay within the caps (S3); lunch within 45 min of the chosen time or the plan says why
//    (S2); walking never more than the active time (S4); no gap between steps (S9); "book ahead" only with a phone (S8); a hut
//    without published hours says "check hours" (S11); an unreachable finish ends at an "End of plan" step that says how to
//    get there (S6); walks off the piste map only where the area has no way out (≤ 400 m, said); Chill ≤ Classic ≤ Big by
//    active time for the same answers (M5); the two M5 repros plan a full day (Les 3 Vallées Mont de la Chambre, Arlberg
//    Übungslift Flühen); check() counts a lunch, break or wait as behind only once it should have ended.
//  - Verifier round 2 re-check (VERIFY.md M6, S12, S13, S15): no recorded start (tests/dayplan/baseline-starts.json) loses more
//    than 30 min against min(baseline, Classic's low end); the default start with every default is a real day or a shorter
//    day that names its cause (Les 3 Vallées Beginner: an hour or more; Cairn by hand: short, "need long walks"); a day that
//    ends 3 h early, well under target, says why (calmer fallbacks too); "bring a packed lunch" comes with a packed-lunch stop;
//    Campiglio Beginner from the bottom of Folgarida skis Bamby and says it can't get back (never "no runs reachable").
// Needs: python3 source/pipeline/publish.py (the built index.html + regions/), mobile/node_modules/three and playwright
// (tests/areas/node_modules). Skipped when playwright can't be loaded.  Run: node --test tests/dayplan/*.test.mjs
// PLANS=<n> sets the random plans per area (default 48). DP_STATS=1 prints per-area stats.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LIVE = ['campiglio-dolomiti', 'livigno', 'ski-arlberg', 'les-3-vallees', 'tignes-val-disere'];
const LEVELS = ['beginner', 'intermediate', 'advanced', 'advanced_plus'];
const TYPES = ['chill', 'classic', 'big', 'progress', 'explore'];
const N = +process.env.PLANS || 48;
// Areas where a level has no loop at all on the live data (reported in docs/next-update/C/STATUS.md): Ski Arlberg's
// beginner runs (GLO-30 terrain: beginner limit 17% over 50 m) are only the Gampen practice lifts, whose way down ends at the
// Kapall mid-station with nothing at beginner level from there, and Mattun, whose way down doesn't come back to a lift
// at beginner level. The planner says so instead of stranding a beginner.
const KNOWN_GAPS = { 'ski-arlberg': ['beginner'] };
// variety (Lead review 3 Dec): no loop (lift + the same way down) more than LOOP_CAP times a day, no lift more than LIFT_CAP
// times on loops; a beginner day is not mostly lift riding (over LIFT_FREE min of lifts, at most LIFT_SHARE of skiing + lift minutes)
// (the planner allows 60 min of lifts before the 70 % rule; 75 here leaves room for a zone move's lifts)
// practice laps (owner question 8, first version): a beginner in a small zone with nowhere to move gets up to 2 more sessions
// of 4 laps after a rest, so one loop at most 12 times (plan.laps.practice says how many sessions were opened)
const PRACTICE_CAP = 12;
const LOOP_CAP = 6, LIFT_CAP = 8, LIFT_SHARE = +(process.env.DP_LIFT_SHARE || 0.7), LIFT_FREE = 75;
let chromium = null;
try { chromium = createRequire(path.join(ROOT, 'tests/areas/package.json'))('playwright').chromium } catch (e) {}
const THREE = path.join(ROOT, 'mobile/node_modules/three/build/three.min.js');
const SKIP = !chromium ? 'playwright not installed (tests/areas/node_modules)' : !fs.existsSync(THREE) ? 'mobile/node_modules/three missing' :
  !fs.existsSync(path.join(ROOT, 'regions/catalogue.json')) ? 'run python3 source/pipeline/publish.py first' : false;
const read = (slug, f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'source/regions', slug, f), 'utf8'));
// M6 (Verifier round 2): every suggested start (liftsFor loop) x Beginner / Intermediate / Advanced, Classic 09:00–16:00, hut lunch
// 12:30, back to the start, with this harness's weather: the best active minutes of 6180beb and adf297a whose plan was valid
// (walking ≤ max(30, active), no loop over 6 times, no lift over 9). No start may lose more than 30 min against
// min(baseline, the Classic target's low end), so a start that already reaches a full Classic day may trade minutes for variety.
const BASELINE = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'baseline-starts.json'), 'utf8')).areas;

function serve(dir) {
  const T = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.txt': 'text/plain', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'); let p = path.join(dir, decodeURIComponent(u.pathname));
    if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); res.end(fs.readFileSync(p));
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok({ port: srv.address().port, close: () => new Promise(c => srv.close(c)) })));
}
function exe() {
  if (process.env.CHROME) return process.env.CHROME;
  try { if (fs.existsSync(chromium.executablePath())) return undefined } catch (e) {}
  const c = path.join(process.env.HOME || '', 'Library/Caches/ms-playwright');
  const d = fs.existsSync(c) ? fs.readdirSync(c).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse() : [];
  for (const n of d) { const f = path.join(c, n, 'chrome-headless-shell-mac-arm64/chrome-headless-shell'); if (fs.existsSync(f)) return f }
  return undefined;
}

// ---- runs inside the page: many plans, returned compactly with what node needs to check them ----
function runPlans({ n, seed, LEVELS, TYPES, slug, BASE }) {
  const D = window.__dayplan;
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
  const c0 = D.ctx({ day: 0, conditions: null });
  const day = Math.round((Date.parse('2027-01-20T00:00:00Z') - Date.parse(c0.date + 'T00:00:00Z')) / 864e5);
  // deterministic synthetic weather: colder and windier up high, coldest early
  const wx = (x, z, alt, ms) => { const h = ((ms / 3600e3) % 24 + 24) % 24, t = 1 - 0.0065 * (alt - 1500) + 3 * Math.sin((h - 9) / 24 * 2 * Math.PI);
    return { t, f: t - 3 - alt / 1000, w: 8 + alt / 150, g: 12 + alt / 80, d: 300, cc: 30, z: 2300, c: 1 } };
  const ctx = o => D.ctx(Object.assign({ day, wx, conditions: null }, o || {}));
  const P = D.places(), towns = P.filter(p => p.g === 'Towns'), bottoms = P.filter(p => p.g === 'Lift bottoms');
  const LIFTS = new Map();
  const pack = (p, c) => {
    const st = p.steps.map(s => {
      if (s.kind === 'lift' && !LIFTS.has(s.ref)) { const x = c.liftState(s.ref, c.day); LIFTS.set(s.ref, [x.open, x.os, x.cs]) }
      return { k: s.kind, t0: Math.round(s.t0), t1: Math.round(s.t1), ref: s.ref, vs: s.vs, vr: (s.vs || []).map(v => c.V[v].info.run ?? -1), colour: s.colour, stretch: !!s.stretch, name: s.name, tempC: s.tempC, text: s.text,
        runs: s.runs, dn: !!s.dn, offNet: !!s.offNet, d: s.d, unreached: !!s.unreached, note: s.note, hutWalk: !!s.hutWalk }
    });
    return { steps: st, lunch: p.lunch, totals: p.totals, spareMin: p.spareMin, warnings: p.warnings, offPiste: p.offPiste, cards: p.cards.map(x => ({ text: x.text, transfer: !!x.transfer, zone: !!x.zone, key: x.key, li: x.li, from: x.from, to: x.to, t0: Math.round(x.t0) })), laps: p.laps, level: p.level, groupNote: p.groupNote, dayType: p.dayType, lo: D.DayPlan.TYPES[p.dayType].active[0], short: p.short || null, calmerPlan: p.calmerPlan || null, meetPoints: p.meetPoints, short: p.short };
  };
  const out = [], t0 = performance.now();
  const starts = [...towns.slice(0, 2), ...[0, 1, 2].map(() => pick(bottoms))];
  // one start per level guaranteed to have runs at that level: a lift bottom whose lift has a descent at the level
  const good = Object.fromEntries(LEVELS.map(l => [l, D.liftsFor(l, { day, conditions: null }, { loop: true })]));
  for (let i = 0; i < n; i++) {
    const level = LEVELS[i % 4], dayType = TYPES[Math.floor(i / 4) % 5], gl = good[level], start = (Math.floor(i / 4) + i) % 2 && gl.length ? (g => ({ v: g.v, n: 'Bottom of ' + g.n }))(pick(gl)) : starts[i % starts.length];
    const lunchType = pick(['hut', 'hut', 'quick', 'packed', 'skip']);
    const group = rnd() < 0.25, lower = LEVELS[Math.floor(rnd() * (LEVELS.indexOf(level) + 1))];
    const a = { who: group ? 'group' : 'me', groupLowest: group ? lower : undefined, level, dayType, gear: rnd() < 0.3 ? 'board' : 'ski',
      start: { v: start.v }, startTime: pick(['08:30', '09:00', '09:30', '10:00']), finishTime: pick(['15:30', '16:00', '16:30']),
      finishPlace: rnd() < 0.3 ? { v: pick(towns.length ? towns : bottoms).v } : undefined,
      lunch: { type: lunchType, at: pick(['12:00', '12:30', '13:00']) },
      likes: { sun: pick([null, 'sun', 'shade']), quiet: rnd() < 0.3, long: rnd() < 0.3, views: rnd() < 0.3 }, breaks: pick([undefined, 0, 1, 2]) };
    const c = ctx(); const tt = performance.now(); const p = D.plan(a, { day, wx, conditions: null });
    out.push({ i, a: Object.assign({}, a, { startName: start.n }), ms: Math.round(performance.now() - tt), p: pack(p, c) });
  }
  // Chill <= Classic <= Big by active time for the same answers (M5)
  const order = [];
  for (let k = 0; k < 16 && order.length < 8; k++) {
    const level = LEVELS[k % 3], gl = good[level]; if (!gl.length) continue;
    const g = pick(gl), at = { start: { v: g.v }, finishPlace: rnd() < 0.5 ? { v: g.v } : undefined, startTime: pick(['08:30', '09:00', '09:30']), finishTime: pick(['15:30', '16:00', '16:30']), lunch: { type: pick(['hut', 'quick', 'packed']), at: pick(['12:00', '12:30', '13:00']) } };
    const act = {}; for (const dayType of ['chill', 'classic', 'big']) act[dayType] = D.plan(Object.assign({ level, dayType }, at), { day, wx, conditions: null }).totals.activeMin;
    order.push({ w: `${level} from Bottom of ${g.n} ${at.startTime}–${at.finishTime}${at.finishPlace ? ' (back there)' : ''}`, act });
  }
  // the Verifier's M5 repros: a full day, not a few minutes
  const m5 = [], LI = nm => D.ctx().lifts.findIndex(L => L.n === nm);
  const rep = { 'les-3-vallees': ['Mont de la Chambre', '09:00', '16:30'], 'ski-arlberg': ['Übungslift Flühen', '09:00', '16:00'] }[slug];
  if (rep) { const li = LI(rep[0]), v = D.ctx().liftV[li][0];
    for (const dayType of ['chill', 'classic', 'big']) { const p = D.plan({ level: 'advanced', dayType, start: { v }, finishPlace: { v }, startTime: rep[1], finishTime: rep[2], lunch: { type: 'hut', at: '12:30' } }, { day, wx, conditions: null });
      m5.push({ dayType, act: p.totals.activeMin, end: p.steps[p.steps.length - 1].t0, lunch: p.lunch && p.lunch.t0, short: p.short, warnings: p.warnings, offNet: p.steps.filter(s => s.offNet).map(s => s.d) }) } }
  // M6: the recorded starts (tests/dayplan/baseline-starts.json: Classic 09:00–16:00, hut lunch 12:30, back to the start)
  const lo = D.DayPlan.TYPES.classic.active[0], C0 = D.ctx(), bl = [];
  for (const [level, li, name, base] of BASE || []) {
    if (!C0.lifts[li] || C0.lifts[li].n !== name) { bl.push({ level, li, name, base, missing: true }); continue }
    const p = D.plan({ level, dayType: 'classic', start: { lift: li }, finishPlace: { lift: li }, startTime: '09:00', finishTime: '16:00', lunch: { type: 'hut', at: '12:30' } }, { day, wx, conditions: null });
    bl.push({ level, li, name, base, lo, act: p.totals.activeMin, walk: p.totals.walkMin, short: p.short || null, warnings: p.warnings });
  }
  // M6: the default start with no GPS ("a lift at your level" near the middle of the map, on the main terrain) and every default
  const dflt = [], u = userRef();
  for (const level of ['beginner', 'intermediate', 'advanced']) {
    let L = D.liftsFor(level, { day, conditions: null }, { loop: true, zone: true }); if (!L.length) L = D.liftsFor(level, { day, conditions: null }, { zone: true });
    if (!L.length) { dflt.push({ level, none: true }); continue }
    let b = null, bd = Infinity; for (const x of D.DayPlan.mainLifts(L)) { const v = C0.V[x.v], d = Math.hypot(v.x - u.x, v.z - u.z); if (d < bd) { bd = d; b = x } }
    const p = D.plan({ level, dayType: 'classic', start: { lift: b.li }, startTime: '09:00', finishTime: '16:00', lunch: { type: 'hut', at: '12:30' } }, { day, wx, conditions: null });
    dflt.push({ level, start: b.n, act: p.totals.activeMin, walk: p.totals.walkMin, short: p.short || null, warnings: p.warnings });
  }
  // S15: Campiglio Beginner from the bottom of Folgarida (not a suggested start): Bamby is reached by the gondola
  const s15 = [];
  if (slug === 'campiglio-dolomiti') { const F = C0.lifts.findIndex(L => L.n === 'Folgarida'), Dl = C0.lifts.findIndex(L => L.n === 'Daolasa 2');
    for (const fin of [undefined, { lift: Dl }]) { const p = D.plan({ level: 'beginner', dayType: 'classic', start: { lift: F }, finishPlace: fin, startTime: '09:00', finishTime: '16:00', lunch: { type: 'hut', at: '12:30' } }, { day, wx, conditions: null });
      s15.push({ fin: fin ? 'Daolasa 2' : 'start', act: p.totals.activeMin, warnings: p.warnings, runs: p.steps.filter(s => s.kind === 'run').map(s => s.name) }) } }
  // check() on a lunch (or wait / break) step: not behind while it should still be going on, nor without a step number
  let still = null;
  { const o = out.find(o => o.p.steps.some(s => s.k === 'lunch' && s.t1 - s.t0 >= 1800)); if (o) { const p0 = D.plan(o.a, { day, wx, conditions: null }), li = p0.steps.findIndex(s => s.kind === 'lunch'), L = p0.steps[li];
    still = { during: D.check(p0, { v: L.vs[0], t: L.t1 - 60, stepIndex: li }, { day, wx, conditions: null }), noIndex: D.check(p0, { v: L.vs[0], t: L.t1 - 60 }, { day, wx, conditions: null }),
      after: D.check(p0, { v: L.vs[0], t: L.t1 + 1300, stepIndex: li }, { day, wx, conditions: null }) } } }
  // determinism: the same inputs twice (fresh descents cache in between) give the same plan
  const a0 = out[1].a, again = () => JSON.stringify(pack(D.plan(a0, { day, wx, conditions: null }), ctx()));
  const det1 = again(); D.ctx()._dp.desc.clear(); const det2 = again();
  // Advanced Plus off-piste gates (conditions as Conditions.state() returns them)
  const flagged = [{ aspects: ['N', 'NE'], lower: 2200, upper: null, type: 'wind_slab' }];
  const COND = {
    allowed2: { current: true, rated: true, danger: 2, dangerName: 'moderate', allowOffPiste: true, flagged, issuers: ['Test service'], issuedAt: Date.parse('2027-01-20T07:00:00Z'), snowTable: null },
    allowed3: { current: true, rated: true, danger: 3, dangerName: 'considerable', allowOffPiste: true, warn: true, flagged, issuers: ['Test service'], issuedAt: Date.parse('2027-01-20T07:00:00Z') },
    danger4: { current: true, rated: true, danger: 4, dangerName: 'high', allowOffPiste: false, noSuggest: true, flagged },
    danger5: { current: true, rated: true, danger: 5, allowOffPiste: false, noSuggest: true, flagged },
    stale: { current: false, reason: 'stale', danger: null, allowOffPiste: false, flagged: [] },
    rulesNotAccepted: { current: true, rated: true, danger: 2, allowOffPiste: false, rider: false, flagged },
    lying: { current: false, danger: 4, allowOffPiste: true, flagged },   // a broken state: the planner's own gates still hold
    none: null };
  const ap = {};
  for (const [k, cond] of Object.entries(COND)) for (const [lvl, tick] of [['advanced_plus', true], ['advanced_plus', false], ['advanced', true]]) {
    const p = D.plan({ level: lvl, dayType: 'classic', start: { v: starts[0].v }, startTime: '09:00', finishTime: '16:00', offPiste: tick, lunch: { type: 'hut', at: '12:30' } }, { day, wx, conditions: cond });
    ap[`${k}|${lvl}|${tick}`] = p.offPiste;
  }
  // a lift on the plan closes (live): check() asks for a re-plan, and the new plan avoids that lift
  let repl = null;
  const base = out.find(o => o.p.steps.filter(s => s.k === 'lift').length >= 3 && o.a.level !== 'beginner');
  if (base) {
    const L = window.LIVE, keep = { ok: L.ok, day: L.day, lifts: L.lifts };
    const p0 = D.plan(base.a, { day, wx, conditions: null }), lifts = p0.steps.filter(s => s.kind === 'lift'), shut = lifts[Math.floor(lifts.length / 2)].ref;
    const at = p0.steps.find(s => s.kind === 'lift' && s.ref === shut), idx = p0.steps.indexOf(at), prev = p0.steps[Math.max(0, idx - 1)];
    L.ok = true; L.day = day; L.lifts = new Map([[shut, { open: false }]]);
    try {
      const st = { v: prev.vs[prev.vs.length - 1], t: prev.t1, stepIndex: idx };
      const chk = D.check(p0, st, { day, wx, conditions: null });
      const p1 = D.replan(p0, st, { day, wx, conditions: null });
      repl = { chk, shut, usesShut: p1.steps.some(s => s.kind === 'lift' && s.ref === shut), from: p1.replanned, t0: p1.steps[0] ? p1.steps[0].t0 : null, startT: st.t, n: p1.steps.length };
    } finally { L.ok = keep.ok; L.day = keep.day; L.lifts = keep.lifts }
    repl.behind = D.check(p0, { v: prev.vs[prev.vs.length - 1], t: at.t0 + 1300, stepIndex: idx }, { day, wx, conditions: null });
    repl.onTime = D.check(p0, { v: prev.vs[prev.vs.length - 1], t: at.t0 + 300, stepIndex: idx }, { day, wx, conditions: null });
  }
  return { day, date: ctx().date, out, det: det1 === det2 && det1 === JSON.stringify(out[1].p), ap, repl, order, m5, still, bl, dflt, s15, ms: Math.round(performance.now() - t0), hours: [...LIFTS] };
}

// ---- checks in node ----
function checkArea(slug, R) {
  const data = read(slug, 'data.json'), rf = read(slug, 'run_facts.json'), F = rf.facts, M = rf.method.bands.glo30_margin;
  const hours = new Map(R.hours), fails = [], stats = {};
  const lvOf = l => LEVELS.indexOf(l);
  for (const { i, a, p } of R.out) {
    const w = `${slug} plan ${i} (${a.level}${a.who === 'group' ? '→' + a.groupLowest : ''} ${a.dayType} from ${a.startName} ${a.startTime}–${a.finishTime})`;
    const lv = Math.min(lvOf(a.level), a.who === 'group' && a.groupLowest ? lvOf(a.groupLowest) : 9);
    assert.equal(p.level, LEVELS[lv], `${w}: planned to the lowest level`);
    if (a.who === 'group') assert.match(p.groupNote, /lowest level/, `${w}: group note`);
    const first = p.steps[0] && p.steps[0].vs ? p.steps[0].vs[0] : null;
    let prevT = -1, stretchLoops = 0;
    for (const s of p.steps) {
      if (s.t0 < prevT - 1) fails.push(`${w}: step ${s.k} ${s.name} at ${s.t0} before the previous ended (${prevT})`);
      if (prevT >= 0 && s.t0 > prevT + 45) fails.push(`${w}: a ${Math.round(s.t0 - prevT)} s gap before step ${s.k} ${s.name} (S9)`);
      if (s.offNet && !(s.d <= 400 && p.warnings.some(x => /through the village/.test(x)))) fails.push(`${w}: an off-map walk of ${s.d} m (${s.name}) not said or over 400 m`);
      prevT = Math.max(prevT, s.t1);
      if (s.k === 'lift') {
        const [open, os, cs] = hours.get(s.ref);
        if (!open) fails.push(`${w}: lift ${s.name} is not running`);
        if (s.t0 < os - 1) fails.push(`${w}: ${s.name} boarded ${s.t0} before its first ride ${os}`);
        if (s.t0 > cs - 1800 + 1) fails.push(`${w}: ${s.name} boarded ${s.t0}, less than 30 min before its last ride ${cs}`);
      }
      // every vertex entered: the level rule on the run it belongs to (the start vertex itself excepted)
      (s.vr || []).forEach((ri, j) => {
        if (ri < 0 || (s.vs[j] === first)) return;
        const r = data.runs[ri], f = F[ri], m = f.src === 'glo30' ? M : 0;
        if (lv === 0) {
          if ('RKUP'.includes(r.k)) fails.push(`${w}: beginner plan enters ${r.k} run ${ri} ${r.n || '(connecting)'} in step ${s.name}`);
          if (f.pitch50 > 22 - m) fails.push(`${w}: beginner plan enters run ${ri} ${r.n || '(connecting)'} with pitch50 ${f.pitch50} in step ${s.name}`);
        }
        if (lv === 1) {
          if ('KU'.includes(r.k)) fails.push(`${w}: intermediate plan enters ${r.k} run ${ri} ${r.n || '(connecting)'}`);
          if (f.pitch50 > 35 && !(a.dayType === 'progress' && s.stretch && f.pitch50 <= 42)) fails.push(`${w}: intermediate plan enters run ${ri} ${r.n || ''} with pitch50 ${f.pitch50}${s.stretch ? ' (stretch)' : ''}`);
        }
        if (lv === 2 && r.k === 'U') fails.push(`${w}: advanced plan enters ski route ${ri}`);
        if (LEVELS.indexOf(f.fit[0]) > lv && !(a.dayType === 'progress' && s.stretch)) fails.push(`${w}: run ${ri} ${r.n || ''} fit ${f.fit[0]} above ${LEVELS[lv]}`);
      });
    }
    const loops = p.cards.filter(c => !c.transfer).length;
    // ride cards point at their own steps (C2: after neighbouring connections were merged they were one step off)
    let prevTo = 0;
    for (const c of p.cards) {
      if (!(c.from >= prevTo && c.to > c.from && c.to <= p.steps.length)) { fails.push(`${w}: card ${c.from}-${c.to} out of order`); break }
      prevTo = c.to; const S = p.steps.slice(c.from, c.to);
      const pv = p.steps[c.from - 1], joined = pv && pv.k === 'link' && pv.t0 <= c.t0 + 1 && pv.t1 >= c.t0 - 1;   // its first walk joined to the walk before
      if (!joined && (S[0].t0 - c.t0 < -1 || S[0].t0 - c.t0 > 46)) {   // connections under 45 s are folded away
        fails.push(`${w}: card "${c.text}" starts at ${c.t0}, its first step at ${S[0].t0}`); break }
      const L = S.filter(s => s.k === 'lift');
      if (c.key) {
        // a loop card: one lift ridden up, "[Ski <runs> to the lift, t]ake <lift>, ski <runs>, N min", every named run skied
        // for a minute or more named (S1)
        const m = c.text.match(/^(?:Ski .+? to the lift, t|T)ake (.*)$/);
        if (L.length !== 1 || L[0].dn || !m || !m[1].startsWith(L[0].name)) { fails.push(`${w}: card "${c.text}" holds ${S.map(s => s.k + (s.k === 'lift' ? ' ' + s.name : '')).join(', ')}`); break }
        const miss = S.filter(s => s.k === 'run' && s.t1 - s.t0 >= 61 && s.ref != null && data.runs[s.ref] && data.runs[s.ref].n && !c.text.includes(data.runs[s.ref].n));
        if (miss.length) { fails.push(`${w}: card "${c.text}" doesn't name ${miss.map(s => data.runs[s.ref].n).join(', ')} (S1)`); break }
      } else if (!c.zone) {
        // the way to lunch, home, a transfer: every lift on it named (S5)
        const miss = L.filter(s => !c.text.includes(s.name));
        if (miss.length) { fails.push(`${w}: card "${c.text}" doesn't name ${miss.map(s => s.name).join(', ')} (S5)`); break }
      }
    }
    // every lift ride is on a card (S5)
    { const cov = new Set(); for (const c of p.cards) for (let j = c.from; j < c.to; j++) cov.add(j);
      const off = p.steps.filter((s, j) => s.k === 'lift' && !cov.has(j)); if (off.length) fails.push(`${w}: lift ${off.map(s => s.name).join(', ')} on no card (S5)`) }
    if (a.dayType === 'progress') { const st = new Set(); p.steps.forEach(s => { if (s.stretch) st.add(s.t0) }); }
    // variety: lap caps, counted the Verifier's way on the whole day (each lift ridden up and the named runs skied after it,
    // until the next lift: ways to lunch and home included, S3), and the beginner lift-time share
    const byKey = new Map(), byLift = new Map(); let cur = null;
    const lc = p.cards[p.cards.length - 1], home = lc && /back to the finish|to the end of the plan/.test(lc.text) && lc.to >= p.steps.length - 1 ? lc.from : Infinity;
    const lap = () => { if (cur && cur.names.size) { const k = cur.li + '>' + [...cur.names].sort().join('+'); byKey.set(k, (byKey.get(k) || 0) + 1) } };
    p.steps.forEach((s, j) => {
      if (s.k === 'lift') { lap(); cur = s.dn ? null : { li: s.ref, names: new Set() }; if (!s.dn && j < home) byLift.set(s.ref, (byLift.get(s.ref) || 0) + 1); return }
      if (cur && s.k === 'run' && s.ref != null && data.runs[s.ref] && data.runs[s.ref].n) cur.names.add(data.runs[s.ref].n);
    });
    lap();
    const maxLoop = Math.max(0, ...byKey.values()), maxLift = Math.max(0, ...byLift.values());
    const practice = p.laps && p.laps.practice || 0;
    if (practice && lv !== 0) fails.push(`${w}: practice laps on a ${LEVELS[lv]} plan`);
    if (practice && !p.warnings.some(x => /practice laps/.test(x))) fails.push(`${w}: practice laps without the line that says so`);
    const loopCap = practice ? PRACTICE_CAP : LOOP_CAP, liftCap = practice ? PRACTICE_CAP + 2 : LIFT_CAP;
    if (maxLoop > loopCap) fails.push(`${w}: one loop ${maxLoop} times (cap ${loopCap}): ${[...byKey].filter(x => x[1] > loopCap).map(x => x[0]).join(', ')}`);
    if (maxLift > liftCap) fails.push(`${w}: one lift ridden up ${maxLift} times before the way home (cap ${liftCap})`);
    if (!p.laps || p.laps.maxLoop !== maxLoop || p.laps.maxLift !== maxLift) fails.push(`${w}: plan.laps ${JSON.stringify(p.laps)} doesn't match the steps (${maxLoop}, ${maxLift})`);
    // walking never more than the active time (S4)
    if (p.totals.walkMin > Math.max(30, p.totals.activeMin)) fails.push(`${w}: ${p.totals.walkMin} min walking, ${p.totals.activeMin} min active (S4)`);
    // the share is taken over the loops (ride cards): a lunch hut up a gondola or the way home by lift is not lapping
    let loopLift = 0, loopSki = 0;
    for (const c of p.cards) if (c.key) for (const x of p.steps.slice(c.from, c.to)) { if (x.k === 'lift') loopLift += x.t1 - x.t0; else if (x.k === 'run') loopSki += x.t1 - x.t0 }
    const share = loopLift / Math.max(1, loopLift + loopSki);
    if (lv === 0 && share > LIFT_SHARE && loopLift > LIFT_FREE * 60) fails.push(`${w}: beginner loops are ${Math.round(share * 100)} % lift riding (ski ${Math.round(loopSki / 60)}, lifts ${Math.round(loopLift / 60)} min)`);
    for (const c of p.cards) if (c.zone && !/^(Take .+|Ski across) to the (beginner|intermediate|advanced|advanced plus) slopes at .+, \d+ min$/.test(c.text)) fails.push(`${w}: zone card "${c.text}"`);
    // finish on time, else said
    const fin = p.steps[p.steps.length - 1], tF = +a.finishTime.slice(0, 2) * 3600 + +a.finishTime.slice(3) * 60;
    assert.equal(fin.k, 'finish', `${w}: ends with the finish`);
    if (fin.t0 > tF + 60 && !p.warnings.some(x => /after your finish time|No way back/.test(x))) fails.push(`${w}: finish ${fin.t0} after ${tF} without a warning`);
    // the finish can't be reached at the level: the plan ends where it really ends and says how to get there (S6)
    if (fin.unreached && !(fin.name === 'End of plan' && fin.note && p.warnings.some(x => /No way back|no way to your finish|no way out|There is no way from your start/i.test(x)))) fails.push(`${w}: ends short of the finish without saying how to get there`);
    if (p.spareMin != null && p.spareMin < 30) fails.push(`${w}: spare ${p.spareMin} min`);
    // a day that ends an hour or more early, under its day type's target, says why (S12: calmer fallbacks too; VERIFY R3-7 found
    // L3V i=4 / i=8 and Tignes i=29 silent, which the old 3-hour threshold let through)
    { const t0 = +a.startTime.slice(0, 2) * 3600 + +a.startTime.slice(3) * 60;
      if (fin.t0 < tF - 3600 && tF - t0 > 3 * 3600 && p.totals.activeMin < p.lo - 20 && p.totals.activeMin > 0 && !p.warnings.some(x => /shorter day|No runs at|no runs open|No way back|no way to your finish|There is no way from your start|stop early|closures|after your finish time/i.test(x)))
        fails.push(`${w}: ${p.totals.activeMin} min${p.calmerPlan ? ' (calmer ' + p.dayType + ')' : ''}, ends ${Math.round((tF - fin.t0) / 60)} min early, no word why (S12)`) }
    // lunch at a hut open at lunch
    const lunchStep = p.steps.find(s => s.k === 'lunch');
    if (['hut', 'quick'].includes(a.lunch.type)) {
      if (lunchStep && lunchStep.ref == null) {
        // no hut open at lunch reachable at the level: a packed-lunch stop, said so (S13)
        if (!(lunchStep.name === 'Packed lunch' && p.lunch && p.lunch.packed && p.lunch.fallback && p.warnings.some(x => /bring a packed lunch \(the plan stops for it at/.test(x)))) fails.push(`${w}: a lunch stop with no hut and no word why`);
      } else if (lunchStep) {
        const h = data.huts[lunchStep.ref];
        if (!h) fails.push(`${w}: lunch not at a hut`);
        else if (/not on a piste/i.test(h.hrs || '')) fails.push(`${w}: lunch at ${h.n}, not on a piste`);
        if (!p.lunch || p.lunch.hutIndex !== lunchStep.ref || p.lunch.hut !== lunchStep.name) fails.push(`${w}: lunch summary doesn't match the step`);
        if (p.lunch && p.lunch.phone !== (h && h.ph || '')) fails.push(`${w}: lunch phone`);
        if (p.lunch && p.lunch.bookAhead && !p.lunch.phone) fails.push(`${w}: "book ahead" at ${p.lunch.hut} without a phone number (S8)`);
        if (h && /not yet published|last season/i.test(h.hrs || '') && !(p.lunch && p.lunch.checkHours)) fails.push(`${w}: ${h.n} has no published hours but no "check hours" (S11)`);
        const tL = +a.lunch.at.slice(0, 2) * 3600 + +a.lunch.at.slice(3) * 60;
        if (Math.abs(lunchStep.t0 - tL) > 2700 && !p.warnings.some(x => /^Lunch is at/.test(x))) fails.push(`${w}: lunch at ${lunchStep.t0}, more than 45 min from ${a.lunch.at}, without a word why (S2)`);
      } else if (!p.warnings.some(x => /lunch|Lunch|No runs at|no runs open|terrain here is small/.test(x))) fails.push(`${w}: no lunch and no word why`);
      // "bring a packed lunch" only with a lunch stop in the plan (S13)
      if (p.warnings.some(x => /bring a packed lunch/.test(x)) && !lunchStep) fails.push(`${w}: "bring a packed lunch" with no lunch stop (S13)`);
    }
    if (a.lunch.type === 'skip' && lunchStep) fails.push(`${w}: lunch skipped but planned`);
    // stats
    const k = a.level; stats[k] = stats[k] || { plans: 0, withRuns: 0, active: 0, km: 0, lifts: 0, vert: 0, lunch: 0, ms: 0, ski: 0, lift: 0, maxLoop: 0, zone: 0, short: 0 };
    const S = stats[k]; S.plans++; S.ms += R.out.find(o => o.i === i).ms; if (loops) { S.withRuns++; S.active += p.totals.activeMin; S.km += p.totals.km; S.lifts += p.totals.lifts; S.vert += p.totals.vert; S.ski += p.totals.skiMin; S.lift += p.totals.liftMin; S.maxLoop = Math.max(S.maxLoop, maxLoop); if (p.cards.some(c => c.zone)) S.zone++; if (p.warnings.some(x => /terrain here is small/.test(x))) S.short++ }
    if (lunchStep && lunchStep.ref != null) S.lunch++;
  }
  return { fails, stats };
}

test('Day Planner on the five live areas (headless page)', { skip: SKIP, timeout: 30 * 60e3 }, async t => {
  const srv = await serve(ROOT);
  const b = await chromium.launch({ executablePath: exe(), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const results = {};
  try {
    await Promise.all(LIVE.map(async (slug, k) => {
      const pg = await (await b.newContext({ viewport: { width: 900, height: 700 } })).newPage();
      const errs = []; pg.on('pageerror', e => errs.push(String(e)));
      await pg.route(/cdnjs\.cloudflare\.com\/.*three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(THREE, 'utf8') }));
      await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
      await pg.goto(`http://127.0.0.1:${srv.port}/index.html?region=${slug}`);
      await pg.waitForFunction(() => window.__dayplan && window.skimap, null, { timeout: 180000 });
      results[slug] = await pg.evaluate(runPlans, { n: N, seed: 1234 + k, LEVELS, TYPES, slug, BASE: BASELINE[slug] || [] });
      results[slug].errs = errs;
      await pg.close();
    }));
  } finally { await b.close(); await srv.close() }
  if (process.env.DP_DUMP) fs.writeFileSync(process.env.DP_DUMP, JSON.stringify(results));
  for (const slug of LIVE) await t.test(slug, () => {
    const R = results[slug];
    assert.deepEqual(R.errs, [], `${slug}: no page errors`);
    const { fails, stats } = checkArea(slug, R);
    assert.deepEqual(fails.slice(0, 20), [], `${slug}: ${fails.length} failures`);
    assert.ok(R.det, `${slug}: the same inputs give the same plan`);
    // at least some plans at every level actually ski (an area with nothing for a level would show here)
    for (const l of LEVELS) {
      if (stats[l] && stats[l].withRuns > 0) continue;
      assert.ok((KNOWN_GAPS[slug] || []).includes(l), `${slug}: some ${l} plans have runs`);
      // a known gap: every plan at that level says so plainly
      for (const o of R.out.filter(o => o.p.level === l)) assert.ok(o.p.warnings.some(w => /No runs at|no runs open/.test(w)), `${slug} plan ${o.i}: says there are no runs at ${l} level`);
    }
    // off-piste gates
    for (const [k, v] of Object.entries(R.ap)) {
      const [cond, lvl, tick] = k.split('|'), allowed = (cond === 'allowed2' || cond === 'allowed3') && lvl === 'advanced_plus' && tick === 'true';
      if (!allowed) { assert.deepEqual(v, [], `${slug}: no off-piste ideas for ${k}`); continue }
      const txt = v.map(x => x.text).join('\n');
      assert.ok(v.length >= 4, `${slug}: off-piste ideas for ${k}`);
      assert.match(txt, /transceiver, shovel and probe/, `${slug}: gear line`);
      assert.match(txt, /not a substitute for a qualified mountain guide/, `${slug}: guide line`);
      assert.match(txt, /bulletin/, `${slug}: names the bulletin`);
      assert.doesNotMatch(txt, /\bsafe\b/i, `${slug}: never "safe"`);
      if (cond === 'allowed3') { assert.equal(v[0].kind, 'warning', `${slug}: level 3 warning first`); assert.equal(v[1].kind, 'guide', `${slug}: then the guide line`) }
      assert.ok(v.findIndex(x => x.kind === 'flagged') < v.findIndex(x => x.kind === 'gear'), `${slug}: flagged aspects before the rest`);
    }
    // Chill <= Classic <= Big by active time (5 min slack each)
    const bad = R.order.filter(o => !(o.act.chill <= o.act.classic + 5 && o.act.classic <= o.act.big + 5));
    assert.deepEqual(bad.map(o => `${o.w}: ${o.act.chill}/${o.act.classic}/${o.act.big}`), [], `${slug}: Chill <= Classic <= Big`);
    assert.ok(R.order.length >= 6, `${slug}: ordering compared on ${R.order.length} answers`);
    // M5 repros: a full day (the Verifier saw 104 min ending 10:55, and 28 min ending 09:29)
    for (const m of R.m5) {
      assert.ok(m.act >= 180 && m.end >= 14.5 * 3600, `${slug} M5 ${m.dayType}: ${m.act} min active, ends ${m.end}`);
      assert.ok(m.lunch != null && Math.abs(m.lunch - 12.5 * 3600) <= 2700, `${slug} M5 ${m.dayType}: lunch near 12:30`);
      // Übungslift Flühen's bottom has no way out on the piste map: a short walk through the village joins it, said so
      if (slug === 'ski-arlberg') assert.ok(m.offNet.length && m.offNet.every(d => d <= 400) && m.warnings.some(x => /no way out on the piste map/.test(x)), `${slug} M5 ${m.dayType}: the village walk ${JSON.stringify(m.offNet)}`);
    }
    // M6: recorded starts don't lose more than 30 min (against min(baseline, Classic's low end))
    const lost = R.bl.filter(x => x.missing || Math.min(x.base, x.lo) - x.act > 30);
    assert.deepEqual(lost.map(x => x.missing ? `${x.level} ${x.name}: lift ${x.li} not found` : `${x.level} from ${x.name}: ${x.base} -> ${x.act} min (${x.short || ''}) ${x.warnings.filter(w => /shorter day/.test(w)).join(' ')}`), [], `${slug}: recorded starts`);
    assert.ok(R.bl.length === (BASELINE[slug] || []).length && R.bl.length > 0, `${slug}: ${R.bl.length} recorded starts planned`);
    // M6: the default start, every default: a real day, or a known gap, or a shorter day that names its cause
    for (const d of R.dflt) {
      if (d.none) { assert.ok((KNOWN_GAPS[slug] || []).includes(d.level), `${slug} ${d.level}: a default start`); continue }
      if ((KNOWN_GAPS[slug] || []).includes(d.level) && d.act === 0) continue;
      assert.ok(d.walk <= Math.max(30, d.act), `${slug} ${d.level} default from ${d.start}: walking ${d.walk} > active ${d.act}`);
      assert.ok(d.act >= 60 || (d.short && d.warnings.some(w => /shorter day/.test(w))), `${slug} ${d.level} default from ${d.start}: ${d.act} min, no cause said`);
    }
    if (slug === 'les-3-vallees') {
      const d = R.dflt.find(x => x.level === 'beginner');
      assert.ok(d.act >= 60, `M6 repro: Les 3 Vallées Beginner, every default (start ${d.start}): ${d.act} min`);
      // Cairn picked by hand: still a short day (a walk-bound pocket), with its real cause
      const c = R.bl.find(x => x.level === 'beginner' && x.name === 'Cairn');
      assert.ok(c && c.short === 'walk' && c.warnings.some(w => /need long walks/.test(w)) && c.walk <= Math.max(30, c.act), `Cairn by hand: ${c && c.act} min, ${c && c.short}`);
    }
    for (const x of R.s15) assert.ok(x.act > 0 && !x.warnings.some(w => /No runs at Beginner level can be reached/.test(w)) && x.warnings.some(w => /None of the runs at your level near your start lead back/.test(w)),
      `S15: Campiglio Beginner from the bottom of Folgarida (finish ${x.fin}): ${x.act} min | ${x.warnings.join(' | ')}`);
    if (R.still) {
      assert.equal(R.still.during.replan, false, `${slug}: still at lunch: not behind`);
      assert.equal(R.still.noIndex.replan, false, `${slug}: no step number: time alone isn't behind`);
      assert.ok(R.still.after.replan && /behind/.test(R.still.after.reason), `${slug}: 20+ min past the end of lunch is behind`);
    }
    // re-plan
    if (R.repl) {
      assert.ok(R.repl.chk.replan && /closed/.test(R.repl.chk.reason), `${slug}: closed lift asks for a re-plan (${JSON.stringify(R.repl.chk)})`);
      assert.ok(R.repl.behind.replan && /behind/.test(R.repl.behind.reason), `${slug}: 20+ min behind asks for a re-plan`);
      assert.equal(R.repl.onTime.replan, false, `${slug}: 5 min behind with everything open: no re-plan`);
      assert.equal(R.repl.usesShut, false, `${slug}: the re-plan avoids the closed lift`);
      assert.ok(R.repl.from && R.repl.t0 >= R.repl.startT - 1, `${slug}: the re-plan starts now`);
    }
    if (process.env.DP_STATS) {
      const f = x => Math.round(x);
      console.log(`${slug} (${R.date}, ${R.out.length} plans, ${R.ms} ms)`);
      for (const [l, s] of Object.entries(stats)) console.log(`  ${l.padEnd(14)} ${s.withRuns}/${s.plans} ski · active ${f(s.active / Math.max(1, s.withRuns))} min · ${(s.km / Math.max(1, s.withRuns)).toFixed(1)} km · ${f(s.vert / Math.max(1, s.withRuns))} m vert · ${(s.lifts / Math.max(1, s.withRuns)).toFixed(1)} lifts · ski ${f(s.ski / Math.max(1, s.withRuns))} / lifts ${f(s.lift / Math.max(1, s.withRuns))} min · laps max ${s.maxLoop} · zone moves ${s.zone} · shorter day ${s.short} · lunch at a hut ${s.lunch} · ${f(s.ms / s.plans)} ms/plan`);
    }
  });
});
