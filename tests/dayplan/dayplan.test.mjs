// Day Planner core (source/app/dayplan.js): pure-function tests on a small fixture area, with the page's real route()
// (taken from source/app/template.html), plus the level rule checked against every run of every live area.
// Run: node --test tests/dayplan/dayplan.test.mjs        (the five-area headless harness is tests/dayplan/areas.test.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const SRC = path.join(ROOT, 'source');
const DP = createRequire(import.meta.url)(path.join(SRC, 'app/dayplan.js'));
const TEMPLATE = fs.readFileSync(path.join(SRC, 'app/template.html'), 'utf8');
const LIVE = ['livigno', 'ski-arlberg', 'campiglio-dolomiti', 'les-3-vallees', 'tignes-val-disere'];
const H = h => h * 3600;

function fn(src, name) {    // the source of one top-level `function name(...){...}` (brace matched)
  const i = src.indexOf(`function ${name}(`);
  assert.ok(i >= 0, `function ${name} found`);
  let d = 0;
  for (let j = src.indexOf('{', i); j < src.length; j++) {
    if (src[j] === '{') d++;
    else if (src[j] === '}' && --d === 0) return src.slice(i, j + 1);
  }
  throw new Error('unbalanced ' + name);
}
const ROUTE_SRC = fn(TEMPLATE, 'route');

// ---------- the fixture area ----------
// One base (v0) with two lifts. Blue Chair -> Easy Street (blue, gentle) back to the base. Red Gondola -> Red Devil (red)
// and Wild Route (ski route) back to the base. Steep Bit (black) is a short cut from the Blue Chair top onto Easy Street:
// the link-hop leak test (a beginner or intermediate must never enter it, even through link edges).
// Huts: Sunny Hut on Easy Street (lunch), Apres Bar at the bottom (après only), Red Hut on Red Devil (beginners can't reach).
function area(o = {}) {
  const V = [], adj = [];
  const vx = (x, y, z, info) => { V.push({ x, y, z, info }); adj.push([]); return V.length - 1; };
  const ed = (a, b, kind, extra = {}) => { const d = extra.d ?? Math.hypot(V[a].x - V[b].x, V[a].z - V[b].z); adj[a].push(Object.assign({ to: b, kind, d, t: extra.t ?? d / 1.2 }, extra)); };
  const v0 = vx(0, 1000, 0, { lift: 0, end: 0 });
  const v1 = vx(0, 1500, 2000, { lift: 0, end: 1 });
  const v2 = vx(600, 1600, 2000, { lift: 1, end: 1 });
  const v3 = vx(20, 1450, 1980, { run: 0, k: 'B' }), v4 = vx(40, 1200, 1100, { run: 0, k: 'B' }), v5 = vx(10, 1010, 30, { run: 0, k: 'B' });
  const v6 = vx(620, 1580, 1980, { run: 1, k: 'R' }), v7 = vx(600, 1050, 300, { run: 1, k: 'R' });
  const v8 = vx(10, 1490, 1970, { run: 2, k: 'K' }), v9 = vx(35, 1210, 1120, { run: 2, k: 'K' });
  const v10 = vx(640, 1590, 1990, { run: 3, k: 'U' }), v11 = vx(400, 1040, 200, { run: 3, k: 'U' });
  ed(v0, v1, 'lift', { ref: 0, t: 600, d: 2060 }); ed(v0, v2, 'lift', { ref: 1, t: 480, d: 2100 });
  ed(v1, v3, 'link', { t: 5 }); ed(v3, v4, 'run', { ref: 0, k: 'B', d: 900, t: 130 }); ed(v4, v5, 'run', { ref: 0, k: 'B', d: 1100, t: 160 }); ed(v5, v0, 'link', { t: 8 });
  ed(v2, v6, 'link', { t: 5 }); ed(v6, v7, 'run', { ref: 1, k: 'R', d: 1800, t: 240 }); ed(v7, v0, o.side ? 'walk' : 'link', o.side ? { t: 60, d: 80 } : { t: 60 });
  ed(v1, v8, 'link', { t: 3 }); ed(v8, v9, 'run', { ref: 2, k: 'K', d: 900, t: 60 }); ed(v9, v4, 'link', { t: 3 });
  ed(v2, v10, 'link', { t: 5 }); ed(v10, v11, 'run', { ref: 3, k: 'U', d: 1900, t: 300 }); ed(v11, v0, 'link', { t: 40 });
  const runs = [{ n: 'Easy Street', no: '1', k: 'B', a: 'Alpha', L: 2000 }, { n: 'Red Devil', no: '2', k: 'R', a: 'Alpha', L: 1800 },
    { n: 'Steep Bit', no: '3', k: 'K', a: 'Alpha', L: 900 }, { n: 'Wild Route', no: '', k: 'U', a: 'Beta', L: 1900 }];
  const fact = (p, len, zTop, zBot) => ({ pitch50: p, avg: p * 0.7, max: p + 3, len, zTop, zBot, src: 'test', asp: ['N', 0] });
  const facts = [fact(15, 2000, 1450, 1010), fact(30, 1800, 1580, 1050), fact(48, 900, 1490, 1210), fact(40, 1900, 1590, 1040)];
  const lifts = [{ n: 'Blue Chair', t: 'c', zb: 1000, zt: 1500, a: 'Alpha' }, { n: 'Red Gondola', t: 'g', zb: 1000, zt: 1600, a: 'Alpha' }];
  const liftV = [[v0, v1], [v0, v2]], runV = [[v3, v5], [v6, v7], [v8, v9], [v10, v11]];
  const huts = [{ n: 'Sunny Hut', hrs: 'Daily 9:00–16:30', ph: '+39 0123 456', e: 1200, x: 45, z: 1100, v: v4, walk: 12 },
    { n: 'Apres Bar', hrs: 'Après 15:00–19:00', ap: true, e: 1000, x: 5, z: 10, v: v5, walk: 5 },
    { n: 'Red Hut', hrs: 'Lunch 11:30–15:00', e: 1050, x: 600, z: 300, v: v7, walk: 10 }];
  // o.side (C2): a third lift whose bottom is a 70 s walk (90 m) from the base, with a blue back to a point a 60 s walk (80 m)
  // from the base, and Red Devil ending in a walk to the base, so one loop can end with a walk and the next start with one (the planner merges neighbouring connections)
  if (o.side) {
    const b = vx(300, 1000, -60, { lift: 2, end: 0 }), t = vx(300, 1400, 1500, { lift: 2, end: 1 });
    const r0 = vx(310, 1390, 1480, { run: 4, k: 'B' }), r1 = vx(320, 1200, 700, { run: 4, k: 'B' }), r2 = vx(260, 1005, 60, { run: 4, k: 'B' });
    ed(v0, b, 'walk', { t: 70, d: 90 }); ed(b, t, 'lift', { ref: 2, t: 420, d: 1600 }); ed(t, r0, 'link', { t: 4 });
    ed(r0, r1, 'run', { ref: 4, k: 'B', d: 800, t: 120 }); ed(r1, r2, 'run', { ref: 4, k: 'B', d: 700, t: 110 }); ed(r2, v0, 'walk', { t: 60, d: 80 });
    runs.push({ n: 'Side Run', no: '5', k: 'B', a: 'Alpha', L: 1500 }); facts.push(fact(14, 1500, 1390, 1005));
    lifts.push({ n: 'Side Chair', t: 'c', zb: 1000, zt: 1400, a: 'Alpha' }); liftV.push([b, t]); runV.push([r0, r2]);
  }
  // o.beta: a richer beginner zone (Beta: two lifts, three gentle runs) up the Valley Gondola, which can be ridden down
  if (o.beta) {
    const L0 = lifts.length, R0 = runs.length;
    const b0 = vx(3000, 1800, 0, { lift: L0, end: 1 }), b1 = vx(3000, 2200, 1500, { lift: L0 + 1, end: 1 }), b2 = vx(3600, 2100, 1200, { lift: L0 + 2, end: 1 });
    const m1 = vx(3050, 2000, 800, { run: R0, k: 'B' }), m2 = vx(3020, 1810, 20, { run: R0, k: 'B' });
    const w1 = vx(2900, 1990, 700, { run: R0 + 1, k: 'G' }), w2 = vx(2980, 1805, 15, { run: R0 + 1, k: 'G' });
    const l1 = vx(3500, 1950, 600, { run: R0 + 2, k: 'B' }), l2 = vx(3030, 1808, 25, { run: R0 + 2, k: 'B' });
    ed(v0, b0, 'lift', { ref: L0, t: 600, d: 3100 }); ed(b0, v0, 'lift', { ref: L0, t: 600, d: 3100, dn: true });
    ed(b0, b1, 'lift', { ref: L0 + 1, t: 420, d: 1550 }); ed(b0, b2, 'lift', { ref: L0 + 2, t: 360, d: 1350 });
    ed(b1, m1, 'link', { t: 5 }); ed(m1, m2, 'run', { ref: R0, k: 'B', d: 1000, t: 150 }); ed(m2, b0, 'link', { t: 5 });
    ed(b1, w1, 'link', { t: 5 }); ed(w1, w2, 'run', { ref: R0 + 1, k: 'G', d: 1100, t: 170 }); ed(w2, b0, 'link', { t: 5 });
    ed(b2, l1, 'link', { t: 5 }); ed(l1, l2, 'run', { ref: R0 + 2, k: 'B', d: 1000, t: 150 }); ed(l2, b0, 'link', { t: 5 });
    runs.push({ n: 'Meadow', no: '6', k: 'B', a: 'Beta', L: 1000 }, { n: 'Wide Way', no: '7', k: 'G', a: 'Beta', L: 1100 }, { n: 'Long Blue', no: '8', k: 'B', a: 'Beta', L: 1000 });
    facts.push(fact(12, 1000, 2000, 1810), fact(10, 1100, 1990, 1805), fact(18, 1000, 1950, 1808));
    lifts.push({ n: 'Valley Gondola', t: 'g', zb: 1000, zt: 1800, a: 'Beta' }, { n: 'Beta Chair', t: 'c', zb: 1800, zt: 2200, a: 'Beta' }, { n: 'Beta Drag', t: 's', zb: 1800, zt: 2100, a: 'Beta' });
    liftV.push([v0, b0], [b0, b1], [b0, b2]); runV.push([m1, m2], [w1, w2], [l1, l2]);
  }
  // lift hours / closures, shared by the planner (liftState, runOpen) and route() (liftOpen, liftHM, runOpen)
  const hours = o.hours || lifts.map(() => [H(8.5), H(16.5)]), closedLift = new Set(o.closedLift || []), closedRun = new Set(o.closedRun || []);
  const hm = DP.hm;
  const W = vm.createContext({
    V, adj, liftObjs: lifts.map((L, i) => ({ L: Object.assign({ _i: i }, L) })), runs: runs.map((r, i) => ({ r, _i: i })),
    liveLift: () => null, liveRun: () => null,
    liftOpen: L => !closedLift.has(L._i), liftHM: L => ({ os: hours[L._i][0], cs: hours[L._i][1], c: hm(hours[L._i][1]) }),
    runOpen: o => !closedRun.has(o._i), Float64Array, Int32Array, Infinity
  });
  vm.runInContext(ROUTE_SRC + ';this.route=route', W);
  const ctx = {
    V, adj, liftV, runV, lifts, runs, facts: o.noFacts ? null : facts, huts,
    liftState: li => ({ open: !closedLift.has(li), os: hours[li][0], cs: hours[li][1], last: hm(hours[li][1]) }),
    runOpen: ri => !closedRun.has(ri), route: W.route, day: 60, date: '2027-01-20', dayStartMs: Date.UTC(2027, 0, 19, 23), now: 0,
    wx: o.wx === undefined ? (() => ({ t: -4, f: -8, w: 10, g: 20, d: 0, cc: 20, z: 2200, c: 0 })) : o.wx,
    conditions: o.conditions ?? null, gear: 'GEAR LINE', guide: 'GUIDE LINE', slug: 'test', treeline: 2000
  };
  return { ctx, V, W, closedLift, closedRun, hours, v: { v0, v1, v2, v4, v5, v7, v8, v9 } };
}
const runsOf = p => p.steps.filter(s => s.kind === 'run').flatMap(s => s.runs);
const vertsOf = p => p.steps.flatMap(s => s.vs || []);
const base = (o = {}) => Object.assign({ level: 'intermediate', dayType: 'classic', start: { v: 0 }, startTime: '09:00', finishTime: '16:00', lunch: { type: 'hut', at: '12:30' } }, o);

// ---------- the level rule ----------
test('levelFit: steepest 50 m and colour; colour only makes a run harder; GLO-30 margin on the beginner limit', () => {
  const F = (p, src = 'ign-rgealti') => ({ pitch50: p, src });
  assert.equal(DP.levelFit(F(22), 'B'), 'beginner');
  assert.equal(DP.levelFit(F(22.1), 'B'), 'intermediate');
  assert.equal(DP.levelFit(F(10), 'G'), 'beginner');
  assert.equal(DP.levelFit(F(10), 'S'), 'beginner');
  assert.equal(DP.levelFit(F(10), 'R'), 'intermediate', 'a gentle red is still intermediate');
  assert.equal(DP.levelFit(F(10), 'P'), 'intermediate');
  assert.equal(DP.levelFit(F(10), 'K'), 'advanced', 'a gentle black is still advanced');
  assert.equal(DP.levelFit(F(35), 'R'), 'intermediate');
  assert.equal(DP.levelFit(F(35.1), 'B'), 'advanced', 'a steep blue is advanced');
  assert.equal(DP.levelFit(F(5), 'U'), 'advanced_plus', 'ski routes are Advanced Plus whatever the gradient');
  assert.equal(DP.levelFit(F(18, 'glo30'), 'B'), 'intermediate', 'GLO-30: beginner limit 22 - 5');
  assert.equal(DP.levelFit(F(17, 'glo30'), 'B'), 'beginner');
  assert.equal(DP.levelFit(F(35, 'glo30'), 'R'), 'intermediate', 'no margin on the intermediate limit');
  assert.equal(DP.levelFit(null, 'B'), 'intermediate', 'no facts: greens/blues on the safe side');
  assert.equal(DP.levelFit(null, 'R'), 'advanced');
  assert.equal(DP.levelFit(null, 'U'), 'advanced_plus');
  assert.equal(DP.lvIdx('expert'), 3);
});

test('levelFit uses the numbers in run_facts.py and agrees with the fit of every run of every live area', () => {
  const PY = fs.readFileSync(path.join(SRC, 'pipeline/run_facts.py'), 'utf8');
  const num = k => +PY.match(new RegExp(`^${k} = ([\\d.]+)`, 'm'))[1];
  assert.equal(DP.BANDS.beginner_pitch50, num('BEGINNER_PITCH50'));
  assert.equal(DP.BANDS.intermediate_pitch50, num('INTERMEDIATE_PITCH50'));
  assert.equal(DP.BANDS.glo30_margin, num('GLO30_MARGIN'));
  let n = 0;
  for (const slug of LIVE) {
    const data = JSON.parse(fs.readFileSync(path.join(SRC, 'regions', slug, 'data.json'), 'utf8'));
    const rf = JSON.parse(fs.readFileSync(path.join(SRC, 'regions', slug, 'run_facts.json'), 'utf8'));
    for (const k of ['beginner_pitch50', 'intermediate_pitch50', 'glo30_margin']) assert.equal(rf.method.bands[k], DP.BANDS[k], `${slug} method.bands.${k}`);
    data.runs.forEach((r, i) => { assert.equal(DP.levelFit(rf.facts[i], r.k), rf.facts[i].fit[0], `${slug} run ${i} ${r.n}`); n++; });
  }
  assert.ok(n > 1000, `${n} runs checked`);
});

// ---------- hut hours ----------
test('hutHours: never invents hours; après-only, evenings, off-piste and out-of-season huts are not lunch stops', () => {
  const at = (hrs, extra = {}, date = '2027-01-20', tL = H(12.5), dur = 60) => DP.hutHours(Object.assign({ hrs }, extra), date, tL, dur);
  assert.deepEqual(at('Daily 9:00–16:30'), { known: true, open: true, why: '' });
  assert.deepEqual(at(''), { known: false, open: true, why: '' }, 'no hours: open with the lifts as far as we know ("check hours")');
  assert.equal(at('Après 15:00–19:00', { ap: true }).open, false);
  assert.equal(at('Après 15:00–19:00', { ap: true }).why, 'après only');
  assert.equal(at('', { ap: true }).why, 'après bar');
  assert.equal(at('Not on a piste (by the road)').open, false);
  assert.equal(at('Evenings only: fondue').why, 'evenings');
  assert.equal(at('Kitchen 11:30–14:30', {}, '2027-01-20', H(15)).why, 'not open at lunchtime');
  assert.equal(at('Lunch 11:30–15:00; bar 9:00–17:00').open, true);
  const season = '4 Dec 2026–18 Apr 2027, daily 9:00–17:00';
  assert.equal(at(season, {}, '2027-01-20').open, true);
  assert.deepEqual(at(season, {}, '2027-04-25'), { known: true, open: false, why: 'closed on this date' });
  assert.equal(at('Restaurant 18:30–23:00').why, 'evenings', 'evening hours only');
  assert.equal(at('Lunch daily; dinner 19:00–22:00').open, true, 'lunch without times: check hours');
  assert.equal(DP.hm(H(9.5)), '09:30'); assert.equal(DP.secs('08:45'), H(8.75)); assert.equal(DP.secs(100), 100); assert.equal(DP.secs('x'), null);
});

// ---------- route(): the one approved change ----------
test('route(): without opt it is the 826d7cd route() exactly (source and behaviour)', () => {
  const OLD = fs.readFileSync(path.join(HERE, 'fixtures/route_826d7cd.js'), 'utf8').trim();
  const stripped = ROUTE_SRC
    .replace('function route(src,dst,t0,day,modeR,ignoreClose,opt){', 'function route(src,dst,t0,day,modeR,ignoreClose){')
    .replace('if(opt&&opt.runOk){const rr=V[e.to].info.run;if(rr!=null&&!opt.runOk(rr))continue}', '')
    .replace(';if(opt&&opt.runW)w*=opt.runW(e.ref)}', '}');
  // the comment line above route() is the only other addition
  assert.equal(stripped, fn(OLD, 'route'));
  const A = area({ hours: [[H(8.5), H(12)], [H(9), H(16.5)]], closedRun: [3] });
  vm.runInContext(OLD.replace('function route(', 'function routeOld(') + ';this.routeOld=routeOld', A.W);
  let n = 0;
  for (let s = 0; s < A.V.length; s++) for (let d = 0; d < A.V.length; d++) for (const t of [H(8), H(11.9), H(15)]) for (const m of [null, 'easy', 'noblack']) for (const ig of [false, true]) {
    const a = A.W.route(s, d, t, 60, m, ig), b = A.W.routeOld(s, d, t, 60, m, ig), c = A.W.route(s, d, t, 60, m, ig, {});
    assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), `route ${s}->${d}`);
    assert.deepEqual(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(b)));
    n++;
  }
  assert.ok(n > 1000);
});

test('route() opt.runOk closes the link-hop leak: a rejected run is never entered, not even through link edges', () => {
  const { ctx, v } = area();
  const free = ctx.route(v.v1, v.v0, H(10), 60, null, false);
  assert.ok(free.path.some(s => s.v === v.v8), 'without opt the black short cut is quickest');
  const safe = ctx.route(v.v1, v.v0, H(10), 60, null, false, { runOk: ri => ri !== 2 });
  assert.ok(safe && !safe.path.some(s => s.v === v.v8 || s.v === v.v9), 'with opt it is never entered');
  assert.equal(ctx.route(v.v2, v.v0, H(10), 60, null, false, { runOk: ri => ri === 0 }), null, 'no level-safe way: null');
  const w = ctx.route(v.v1, v.v0, H(10), 60, null, false, { runW: ri => ri === 2 ? 50 : 1 });
  assert.ok(!w.path.some(s => s.v === v.v8), 'runW weights run edges');
});

// ---------- planDay on the fixture ----------
test('planDay: output shape, ride cards, lunch at an open hut, finish on time, spare before last lifts', () => {
  const { ctx } = area();
  const p = DP.planDay(base(), ctx);
  for (const k of ['steps', 'lunch', 'totals', 'spareMin', 'warnings', 'groupNote', 'meetPoints', 'offPiste']) assert.ok(k in p, k);
  for (const k of ['km', 'vert', 'lifts', 'skiMin', 'liftMin', 'breakMin']) assert.ok(Number.isFinite(p.totals[k]), k);
  for (const s of p.steps) for (const k of ['t0', 't1', 'kind', 'name', 'mins']) assert.ok(k in s, `step ${k}`);
  assert.ok(p.steps.some(s => s.kind === 'lift') && p.steps.some(s => s.kind === 'run'));
  for (let i = 1; i < p.steps.length; i++) assert.ok(p.steps[i].t0 >= p.steps[i - 1].t1 - 1, 'steps in time order');
  assert.equal(p.steps.at(-1).kind, 'finish');
  assert.ok(p.steps.at(-1).t0 <= H(16) + 60, 'finished by the finish time');
  assert.ok(p.spareMin >= 30, `spare ${p.spareMin}`);
  for (const s of p.steps.filter(s => s.kind === 'lift')) assert.ok(s.t0 <= ctx.liftState(s.ref).cs - 1800, 'boarded 30+ min before the last ride');
  assert.ok(p.cards.some(c => /^Take (Blue Chair|Red Gondola), ski .+, \d+ min$/.test(c.text)), p.cards.map(c => c.text).join(' | '));
  // (the fixture's two loops hit their lap caps by noon: the way to Sunny Hut would be a 7th lap of Easy Street, so the
  // planner keeps a lap of Red Devil for the way to Red Hut: S3 caps also on the way to lunch)
  assert.ok(['Sunny Hut', 'Red Hut'].includes(p.lunch.hut), `the hut open at lunchtime, not the après bar: ${p.lunch.hut}`);
  assert.equal(p.lunch.phone, p.lunch.hut === 'Sunny Hut' ? '+39 0123 456' : '');
  assert.equal(p.lunch.checkHours, false);
  assert.equal(p.lunch.bookAhead && !p.lunch.phone, false, 'no "book ahead" without a phone number (S8)');
  const L = p.steps.find(s => s.kind === 'lunch');
  assert.ok(L.t0 >= H(12.5) - 1800 && L.t0 <= H(12.5) + 1500, `lunch at ${DP.hm(L.t0)}`);
  assert.ok(Number.isFinite(p.steps.find(s => s.kind === 'run').tempC), 'temperature per step from ctx.wx');
  assert.ok(runsOf(p).every(ri => ri === 0 || ri === 1), 'intermediate: no black, no ski route');
});

// (the real areas, where a loop's last walk does get merged with the next loop's first one, are checked the same way in
// tests/dayplan/areas.test.mjs: before the C2 fix every card after such a merge was one step off)
test('ride cards point at their own steps: one lift each, in order, starting at their first step (connections under 45 s are folded away)', () => {
  const { ctx } = area({ side: true });
  for (const level of ['beginner', 'intermediate', 'advanced']) for (const dayType of ['chill', 'classic', 'big', 'explore']) for (const lunch of [{ type: 'hut', at: '12:30' }, { type: 'skip' }]) {
    const p = DP.planDay(base({ level, dayType, lunch }), ctx);
    let prevTo = 0;
    for (const c of p.cards) {
      assert.ok(c.from >= prevTo && c.to > c.from && c.to <= p.steps.length, `card ${c.from}-${c.to} in order (${level} ${dayType})`);
      const S = p.steps.slice(c.from, c.to), L = S.filter(s => s.kind === 'lift');
      // its first walk can be joined to the walk before it (one connection step); then the card starts inside that step
      const pv = p.steps[c.from - 1], joined = pv && pv.kind === 'link' && pv.t0 <= c.t0 + 1 && pv.t1 >= c.t0 - 1;
      assert.ok(joined || (S[0].t0 - c.t0 > -1 && S[0].t0 - c.t0 <= 46), `card starts at its first step (${c.text}: ${DP.hm(c.t0)} vs ${DP.hm(S[0].t0)})`);
      prevTo = c.to;
      if (c.transfer) continue;   // "Go to the bottom of ...": no lift of its own
      assert.equal(L.length, 1, `one lift per ride card: ${c.text} -> ${S.map(s => s.kind).join(',')}`);
      // "[Ski <runs> to the lift, t]ake <lift>, ski <runs>, N min" (S1: the runs skied for a minute or more, in order)
      assert.match(c.text, new RegExp(`^(Ski .+ to the lift, t|T)ake ${L[0].name}(,| up)`), `${c.text} vs ${L[0].name}`);
    }
  }
});

test('planDay: a beginner never skis a red, black or ski route, connections included', () => {
  const { ctx, v } = area();
  for (const dayType of Object.keys(DP.TYPES)) {
    const p = DP.planDay(base({ level: 'beginner', dayType }), ctx);
    assert.ok(runsOf(p).length, dayType);
    assert.deepEqual([...new Set(runsOf(p))], [0], dayType);
    assert.ok(!vertsOf(p).some(x => x === v.v8 || x === v.v9 || x === v.v7), 'never enters Steep Bit or Red Devil');
    if (dayType === 'progress') assert.ok(p.warnings.some(w => /Progress days start at Intermediate/.test(w)));
  }
  // no facts: blues are judged intermediate (safe side) and a beginner gets no runs
  const nf = DP.planDay(base({ level: 'beginner' }), area({ noFacts: true }).ctx);
  assert.equal(runsOf(nf).length, 0);
  assert.ok(nf.warnings.some(w => /No gradient data/.test(w)) && nf.warnings.some(w => /No runs at Beginner level|no runs open at Beginner/.test(w)));
});

test('planDay: only Advanced Plus can get a ski route; advanced never does', () => {
  const { ctx } = area();
  for (let i = 0; i < 4; i++) {
    const adv = DP.planDay(base({ level: 'advanced', dayType: ['classic', 'big', 'explore', 'chill'][i] }), ctx);
    assert.ok(!runsOf(adv).includes(3));
  }
  const ap = DP.planDay(base({ level: 'advanced_plus', dayType: 'explore' }), ctx);
  assert.ok(runsOf(ap).length);
});

test('planDay: lift hours and waits are obeyed exactly', () => {
  // the Blue Chair opens at 08:30 and its last ride is 12:00; the Red Gondola runs to 16:30
  const { ctx } = area({ hours: [[H(8.5), H(12)], [H(9), H(16.5)]] });
  const p = DP.planDay(base({ level: 'intermediate', startTime: '08:00' }), ctx);
  const wait = p.steps[0];
  assert.equal(wait.kind, 'break'); assert.equal(wait.wait, true); assert.match(wait.name, /^Wait for Blue Chair/);
  assert.equal(wait.t1, H(8.5));
  for (const s of p.steps.filter(s => s.kind === 'lift')) {
    const st = ctx.liftState(s.ref);
    assert.ok(s.t0 >= st.os && s.t0 <= st.cs - 1800, `${s.name} at ${DP.hm(s.t0)}`);
  }
  assert.ok(p.steps.some(s => s.kind === 'lift' && s.ref === 1), 'the Red Gondola is used');
  // a beginner has only the Blue Chair: the day ends with it, and the plan says so
  const b = DP.planDay(base({ level: 'beginner', startTime: '08:00' }), ctx);
  assert.ok(b.steps.filter(s => s.kind === 'lift').every(s => s.ref === 0 && s.t0 <= H(11.5)));
  assert.ok(b.warnings.some(w => /^Only \d+ min of skiing fits|^Beginner terrain here is small|practice laps/.test(w)), b.warnings.join(' | '));
});

test('planDay: live closures are obeyed; no level-safe way says so', () => {
  const closed = area({ closedLift: [0] });
  const b = DP.planDay(base({ level: 'beginner' }), closed.ctx);
  assert.equal(b.steps.filter(s => s.kind === 'lift').length, 0);
  assert.ok(b.warnings.some(w => /no runs open at Beginner level today|No runs at Beginner level/.test(w)), b.warnings.join(' | '));
  const run = area({ closedRun: [0] });
  const i = DP.planDay(base({ level: 'intermediate' }), run.ctx);
  assert.ok(!runsOf(i).includes(0) && runsOf(i).includes(1));
  // finish point only reachable through a red: a beginner is told there is no way back on runs at the level
  const f = DP.planDay(base({ level: 'beginner', start: { v: area().v.v2 }, finishPlace: { v: 0 } }), area().ctx);
  assert.ok(f.warnings.some(w => /no way to your finish point|No way back|No runs at Beginner/i.test(w)), f.warnings.join(' | '));
});

test('planDay: lunch choices (packed, skip, quick, no hours known, unreachable hut)', () => {
  const { ctx } = area();
  const packed = DP.planDay(base({ lunch: { type: 'packed', at: '12:30' } }), ctx);
  assert.equal(packed.steps.find(s => s.kind === 'lunch').name, 'Packed lunch'); assert.equal(packed.lunch.hut, null);
  const skip = DP.planDay(base({ lunch: { type: 'skip' } }), ctx);
  assert.ok(!skip.steps.some(s => s.kind === 'lunch') && !skip.lunch);
  // no hours on Sunny Hut: still a lunch stop, but "check hours"; never made-up times
  const A = area(); A.ctx.huts[0].hrs = '';
  const ch = DP.planDay(base({ level: 'beginner' }), A.ctx);
  assert.equal(ch.lunch.hut, 'Sunny Hut'); assert.equal(ch.lunch.checkHours, true);
  assert.match(ch.steps.find(s => s.kind === 'lunch').note, /check hours/);
  // the only open hut is beside the red: a beginner can't get there
  const B = area(); B.ctx.huts[0].hrs = 'Evenings only: fondue';
  const bl = DP.planDay(base({ level: 'beginner' }), B.ctx);
  assert.ok(!bl.lunch || bl.lunch.hut !== 'Red Hut');
  assert.ok(bl.warnings.some(w => /packed lunch|Lunch didn't fit|before your lunch time/i.test(w)), bl.warnings.join(' | '));
  const ir = DP.planDay(base({ level: 'intermediate' }), B.ctx);
  assert.equal(ir.lunch && ir.lunch.hut, 'Red Hut', 'an intermediate can reach the hut on the red');
});

test('planDay: group mode plans to the lowest level and lists meeting points', () => {
  const { ctx } = area();
  const p = DP.planDay(base({ who: 'group', level: 'advanced', groupLowest: 'beginner' }), ctx);
  assert.equal(p.level, 'beginner');
  assert.deepEqual([...new Set(runsOf(p))], [0]);
  assert.match(p.groupNote, /lowest level \(Beginner\)/);
  assert.ok(p.meetPoints.some(m => m.kind === 'lift-bottom') && p.meetPoints.some(m => m.kind === 'lunch') && p.meetPoints.some(m => m.kind === 'finish'));
  assert.ok(p.meetPoints.length <= 10);
  const me = DP.planDay(base({ level: 'advanced' }), ctx);
  assert.equal(me.groupNote, ''); assert.equal(me.meetPoints.length, 0);
});

test('planDay: must-do run above the level is left out with a warning', () => {
  const { ctx } = area();
  const p = DP.planDay(base({ level: 'intermediate', likes: { mustDo: { run: 2 } } }), ctx);
  assert.ok(p.warnings.some(w => /Steep Bit is above the plan's level/.test(w)));
  assert.ok(!runsOf(p).includes(2));
});

// ---------- off-piste ideas ----------
test('off-piste ideas: only Advanced Plus + ticked + allowOffPiste; information only, with the gear and guide lines', () => {
  const cond = (o = {}) => Object.assign({ allowOffPiste: true, current: true, danger: 2, dangerName: 'moderate', issuers: ['Test Service'], issuedAt: '2027-01-20T07:00:00Z',
    flagged: [{ aspects: ['NE', 'N'], lower: 2200 }] }, o);
  const plan = (c, o = {}) => DP.planDay(base(Object.assign({ level: 'advanced_plus', offPiste: true }, o)), area({ conditions: c }).ctx);
  const ok = plan(cond());
  const kinds = ok.offPiste.map(x => x.kind);
  assert.ok(kinds.includes('source') && kinds.includes('flagged') && kinds.includes('note') && kinds.includes('gear') && kinds.includes('guide'), kinds.join());
  assert.equal(ok.offPiste.find(x => x.kind === 'gear').text, 'GEAR LINE');
  assert.equal(ok.offPiste.find(x => x.kind === 'guide').text, 'GUIDE LINE');
  assert.match(ok.offPiste.find(x => x.kind === 'flagged').text, /^The bulletin flags N, NE slopes above 2,200 m: conditions there look unfavourable according to Test Service\.$/);
  assert.match(ok.offPiste.find(x => x.kind === 'source').text, /^According to Test Service's bulletin issued 2027-01-20 07:00 UTC: danger level 2/);
  const three = plan(cond({ danger: 3 })).offPiste;
  assert.equal(three[0].kind, 'warning'); assert.equal(three[1].kind, 'guide');
  assert.equal(three.filter(x => x.kind === 'guide').length, 1);
  for (const [why, c, o] of [['danger 4', cond({ danger: 4 }), {}], ['danger 5', cond({ danger: 5 }), {}], ['not allowed', cond({ allowOffPiste: false }), {}],
    ['stale', cond({ current: false }), {}], ['no suggestions', cond({ noSuggest: true }), {}], ['no bulletin', null, {}], ['unticked', cond(), { offPiste: false }],
    ['advanced', cond(), { level: 'advanced' }], ['group lowest advanced', cond(), { who: 'group', groupLowest: 'advanced' }], ['truthy, not true', cond({ allowOffPiste: 'yes' }), {}]])
    assert.deepEqual(plan(c, o).offPiste, [], why);
  // never routed: the plan's steps are the same with and without the ideas
  const without = plan(cond(), { offPiste: false });
  assert.deepEqual(ok.steps.map(s => [s.kind, s.ref, s.t0]), without.steps.map(s => [s.kind, s.ref, s.t0]));
});

// ---------- variety: lap caps, zone moves, shorter days ----------
test('lap caps: no loop more than 6 times (fewer for short loops), repeats cost more each time; a small zone gives a shorter day, said so', () => {
  // the fixture's only beginner loop: practice laps (owner question 8, first version): sessions of laps with a rest between,
  // at most 12 laps of one loop, and the plan says why one run is lapped
  const p = DP.planDay(base({ level: 'beginner', dayType: 'big' }), area().ctx);
  const laps = p.cards.filter(c => c.key).length;
  assert.ok(p.laps.practice >= 1 && p.laps.maxLoop <= 12 && p.laps.maxLift <= 14, JSON.stringify(p.laps));
  assert.ok(laps <= 12, `${laps} laps of the only beginner loop`);
  assert.ok(p.steps.some(s => s.kind === 'break' && s.note === 'rest between practice laps'), 'a rest between sessions');
  assert.ok(p.warnings.some(w => /^Beginner terrain here is small: .+ is the only beginner loop near you that comes back to a lift, so the plan does practice laps with a 20-min rest between sessions \(at most \d+ laps of one run\) and then stops: this is a shorter day \(\d+ min of skiing, \d+ min on lifts\)\./.test(w)), p.warnings.join(' | '));
  // the minutes in the line are the plan's own totals (VERIFY R3-7 minor)
  { const m = p.warnings.join(' ').match(/\((\d+) min of skiing, (\d+) min on lifts\)/); assert.ok(m && +m[1] === p.totals.skiMin && +m[2] === p.totals.liftMin, `${m} vs ${JSON.stringify(p.totals)}`) }
  // an intermediate never gets practice laps
  assert.equal(DP.planDay(base({ level: 'intermediate', dayType: 'big' }), area().ctx).laps.practice, 0);
  assert.ok(!p.warnings.some(w => /^Only \d+ min/.test(w)), 'the reason is the small terrain, not the generic one');
  // two loops of similar value: variety wins (the planner alternates instead of lapping one)
  const i = DP.planDay(base({ level: 'intermediate', dayType: 'classic' }), area().ctx);
  const seq = i.cards.filter(c => c.key).map(c => c.li);
  let run = 1, most = 1; for (let k = 1; k < seq.length; k++) { run = seq[k] === seq[k - 1] ? run + 1 : 1; most = Math.max(most, run); }
  assert.ok(new Set(seq).size === 2 && most <= 3, `lifts in order ${seq.join('')}`);
});

test('zone move: a beginner whose zone runs out is taken to a richer beginner zone, with a card that says how', () => {
  const A = area({ beta: true });
  const p = DP.planDay(base({ level: 'beginner' }), A.ctx);
  const card = p.cards.find(c => c.zone);
  assert.ok(card, p.cards.map(c => c.text).join(' | '));
  assert.match(card.text, /^Take Valley Gondola up to the beginner slopes at Beta, \d+ min$/);
  const rs = new Set(runsOf(p));
  assert.ok(rs.has(0) && [4, 5, 6].filter(r => rs.has(r)).length >= 2, [...rs].join());
  assert.ok([...rs].every(r => [0, 4, 5, 6].includes(r)), 'only beginner runs');
  assert.ok(p.laps.maxLoop <= 6 && p.laps.zoneMoves >= 1, JSON.stringify(p.laps));
  assert.equal(p.steps.at(-2).kind === "lift" && p.steps.at(-2).ref === 2 && p.steps.at(-2).dn, true, "rides the Valley Gondola down to the finish");
  assert.ok(p.steps.at(-1).t0 <= H(16) + 60 && p.spareMin >= 30);
  assert.ok(!p.warnings.some(w => /terrain here is small|^Only/.test(w)), p.warnings.join(' | '));
  // the Valley Gondola closed: no move, a shorter day
  const q = DP.planDay(base({ level: 'beginner' }), area({ beta: true, closedLift: [2] }).ctx);
  assert.ok(!q.cards.some(c => c.zone) && q.warnings.some(w => /^Beginner terrain here is small/.test(w)), q.warnings.join(' | '));
});

// ---------- determinism, check, replan, liftsFor ----------
test('planDay is deterministic (fresh context or shared cache)', () => {
  const a = DP.planDay(base({ dayType: 'explore' }), area().ctx);
  const b = DP.planDay(base({ dayType: 'explore' }), area().ctx);
  const A = area(); DP.planDay(base({ level: 'beginner' }), A.ctx); const c = DP.planDay(base({ dayType: 'explore' }), A.ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(c)));
});

test('check() and replan(): a closed lift ahead or 20+ min behind asks for a re-plan; the re-plan starts where the rider is', () => {
  const A = area();
  const p = DP.planDay(base({ level: 'advanced' }), A.ctx);
  const firstLift = p.steps.find(s => s.kind === 'lift');
  assert.deepEqual(DP.check(p, { t: firstLift.t0 }, A.ctx), { replan: false });
  const late = DP.check(p, { t: firstLift.t0 + 1500, stepIndex: p.steps.indexOf(firstLift) }, A.ctx);
  assert.equal(late.replan, true); assert.match(late.reason, /^25 min behind the plan$/);
  const used = 1;   // the Red Gondola: on the plan after 09:06
  assert.ok(p.steps.some(s => s.kind === 'lift' && s.ref === used && s.t0 > H(9.1)));
  A.closedLift.add(used);
  const c = DP.check(p, { t: H(9.1) }, A.ctx);
  assert.deepEqual(c, { replan: true, reason: `${A.ctx.lifts[used].n} has closed` });
  const tR = p.lunch.t0 + p.lunch.mins * 60 + 600;   // after lunch
  const r = DP.replan(p, { v: 0, t: tR, reason: c.reason }, A.ctx);
  assert.equal(r.replanned.at, tR); assert.equal(r.replanned.reason, c.reason);
  assert.ok(r.steps[0].t0 >= tR);
  assert.ok(!r.steps.some(s => s.kind === 'lift' && s.ref === used), 'the closed lift is left out');
  assert.equal(r.lunch.hut, p.lunch.hut, 'lunch already had: kept, not planned again');
  assert.ok(!r.steps.some(s => s.kind === 'lunch'));
  // laps already ridden count towards the caps: the morning's Blue Chair laps plus the re-plan's stay under the lift cap
  const morning = p.cards.filter(x => x.li === 0 && x.t0 < tR).length, after = r.cards.filter(x => x.li === 0).length;
  assert.ok(morning > 0 && morning + after <= 8, `Blue Chair laps ${morning} + ${after}`);
  assert.deepEqual(r.answers.prior.usedLift.find(x => x[0] === 0), [0, morning]);
  // a closed run ahead
  const B = area(); const q = DP.planDay(base({ level: 'beginner' }), B.ctx); B.closedRun.add(0);
  assert.deepEqual(DP.check(q, { t: H(10) }, B.ctx), { replan: true, reason: '1 · Easy Street has closed' });
});

// ---------- Verifier round 2 (docs/next-update/C/VERIFY.md): M5, S1-S11, check() ----------
const every = (fn) => { for (const o of [{}, { side: true }, { beta: true }]) for (const level of ['beginner', 'intermediate', 'advanced']) for (const dayType of ['chill', 'classic', 'big', 'explore'])
  for (const lunch of [{ type: 'hut', at: '12:30' }, { type: 'hut', at: '12:00' }, { type: 'packed', at: '12:30' }]) fn(DP.planDay(base({ level, dayType, lunch }), area(o).ctx), `${JSON.stringify(o)} ${level} ${dayType} ${lunch.type} ${lunch.at}`, { level, dayType, lunch }) };

test('M5: Chill <= Classic <= Big by active time for the same answers', () => {
  for (const o of [{}, { side: true }, { beta: true }]) for (const level of ['beginner', 'intermediate', 'advanced']) for (const startTime of ['08:30', '09:00', '10:00']) {
    const act = Object.fromEntries(['chill', 'classic', 'big'].map(dayType => [dayType, DP.planDay(base({ level, dayType, startTime }), area(o).ctx).totals.activeMin]));
    assert.ok(act.chill <= act.classic + 5 && act.classic <= act.big + 5, `${JSON.stringify(o)} ${level} ${startTime}: ${act.chill}/${act.classic}/${act.big}`);
  }
});

test('S1/S5/S9/S4/S3: cards name every lift and every run skied a minute or more; no gaps; walking never dominates; caps hold the whole day', () => {
  every((p, w) => {
    const cov = new Set(); p.cards.forEach(c => { for (let j = c.from; j < c.to; j++) cov.add(j) });
    p.steps.forEach((s, j) => { if (s.kind === 'lift') assert.ok(cov.has(j), `${w}: ${s.name} at ${DP.hm(s.t0)} on no card`) });
    for (const c of p.cards) {
      const S = p.steps.slice(c.from, c.to);
      for (const x of S.filter(x => x.kind === 'lift' && !c.zone)) assert.ok(c.text.includes(x.name), `${w}: "${c.text}" names ${x.name}`);
      if (c.key) for (const x of S.filter(x => x.kind === 'run' && x.t1 - x.t0 >= 60)) assert.ok(c.text.includes(x.name.replace(' · ', ' ')), `${w}: "${c.text}" names ${x.name}`);
    }
    for (let j = 1; j < p.steps.length; j++) assert.ok(p.steps[j].t0 - p.steps[j - 1].t1 <= 45, `${w}: gap before ${p.steps[j].name} at ${DP.hm(p.steps[j].t0)}`);
    assert.ok(p.totals.walkMin <= Math.max(30, p.totals.activeMin), `${w}: walking ${p.totals.walkMin} vs active ${p.totals.activeMin}`);
    // laps the Verifier's way: each lift up and the named runs after it until the next lift (ways to lunch and home included)
    const K = new Map(); let cur = null; const lap = () => { if (cur && cur.size) { const k = [...cur].sort().join('+'); K.set(k, (K.get(k) || 0) + 1) } };
    for (const x of p.steps) { if (x.kind === 'lift') { lap(); cur = x.dn ? null : new Set([`L${x.ref}`]); continue } if (cur && x.kind === 'run') x.runs.forEach(r => cur.add(r)) }
    lap(); assert.ok(Math.max(0, ...K.values()) <= (p.laps.practice ? 12 : 6), `${w}: a lap ${Math.max(...K.values())} times`);
    // S3: a move to new slopes never rides a lift down to ride it straight back up (lunch down the valley may)
    const inMove = j => p.cards.some(c => (c.zone || c.transfer) && j >= c.from && j < c.to);
    p.steps.forEach((x, j) => { if (x.kind === 'lift' && x.dn && inMove(j)) { const up = p.steps.findIndex((y, k) => k > j && y.kind === 'lift' && y.ref === x.ref && !y.dn);
      if (up > 0 && inMove(up)) assert.ok(p.cards.filter(c => c.key && c.from > j && c.to <= up).length >= 2, `${w}: ${x.name} down at ${DP.hm(x.t0)} and straight back up`) } });
  });
});

test('S2: lunch within 45 min of the chosen time, or the plan says why; a short morning rests or eats early rather than ending', () => {
  every((p, w, a) => {
    if (a.lunch.type !== 'hut' || !p.lunch) return;
    const tL = DP.secs(a.lunch.at);
    assert.ok(Math.abs(p.lunch.t0 - tL) <= 2700 || p.warnings.some(x => /^Lunch is at \d\d:\d\d, (earlier|later) than your/.test(x)), `${w}: lunch at ${DP.hm(p.lunch.t0)}`);
  });
  // the fixture's beginner loop is used up by 10:48: lunch early (said), not a day that ends at 10:48
  const b = DP.planDay(base({ level: 'beginner' }), area().ctx);
  assert.ok(b.lunch && b.lunch.hut === 'Sunny Hut', JSON.stringify(b.lunch));
  assert.ok(b.warnings.some(x => /^Lunch is at 10:\d\d, earlier than your 12:30: nothing more at your level fits before it/.test(x)), b.warnings.join(' | '));
  // S9: the walk from the piste to the hut is its own step, right before lunch
  const i = DP.planDay(base(), area().ctx), li = i.steps.findIndex(s => s.kind === 'lunch');
  assert.ok(i.steps[li - 1].kind === 'link' && i.steps[li - 1].t1 === i.steps[li].t0, `${i.steps[li - 1].name} before lunch`);
});

test('S8/S11: "book ahead" only with a phone number; huts without published hours say "check hours"', () => {
  const A = area(); A.ctx.huts[0].ph = '';
  const p = DP.planDay(base({ level: 'beginner' }), A.ctx);
  assert.equal(p.lunch.hut, 'Sunny Hut'); assert.equal(p.lunch.bookAhead, false);
  assert.doesNotMatch(p.steps.find(s => s.kind === 'lunch').note || '', /book ahead/);
  for (const hrs of ['Hours not yet published', 'Daily 9:00–16:30 (last season)']) {
    const B = area(); B.ctx.huts[0].hrs = hrs;
    const q = DP.planDay(base({ level: 'beginner' }), B.ctx);
    assert.equal(q.lunch.checkHours, true, hrs); assert.match(q.steps.find(s => s.kind === 'lunch').note, /check hours/, hrs);
  }
});

test('S10: a shorter day names its cause: lift closures, lift hours, terrain', () => {
  // the Red Gondola closed today (live): only the Blue Chair loop is left
  const C = area({ closedLift: [1] }), ls = C.ctx.liftState; C.ctx.liftState = li => Object.assign(ls(li), { liveClosed: li === 1 });
  const c = DP.planDay(base({ level: 'intermediate' }), C.ctx);
  assert.ok(c.warnings.some(x => /^Lift closures today cut this day short \(Red Gondola is closed\)/.test(x)), c.warnings.join(' | '));
  assert.equal(c.short, 'closed');
  // every lift stops at 11:30
  const h = DP.planDay(base({ level: 'intermediate' }), area({ hours: [0, 1].map(() => [H(8.5), H(11.5)]) }).ctx);
  assert.ok(h.warnings.some(x => /^The lifts here stop early today \(last rides by 11:30/.test(x)), h.warnings.join(' | '));
  assert.equal(h.short, 'hours');
  // the only beginner loop at its cap: terrain, said as such
  const t = DP.planDay(base({ level: 'beginner', lunch: { type: 'skip' } }), area().ctx);
  assert.equal(t.short, 'terrain'); assert.ok(t.warnings.some(x => /^Beginner terrain here is small/.test(x)));
  // S10b: small terrain is not blamed on the way back
  assert.ok(!t.warnings.some(x => /Getting back/.test(x)), t.warnings.join(' | '));
});

test('S13: "bring a packed lunch" comes with a packed-lunch stop in the plan', () => {
  // the beginner's only lunch hut serves evenings only; the day goes on in the Beta zone, where there is no hut
  const A = area({ beta: true }); A.ctx.huts[0].hrs = 'Evenings only: fondue';
  const p = DP.planDay(base({ level: 'beginner' }), A.ctx), L = p.steps.find(s => s.kind === 'lunch');
  assert.ok(L && L.name === 'Packed lunch' && L.ref == null, p.steps.map(s => s.kind).join(','));
  assert.ok(p.lunch && p.lunch.packed && p.lunch.fallback && p.lunch.hut == null, JSON.stringify(p.lunch));
  assert.ok(p.warnings.some(w => new RegExp(`bring a packed lunch \\(the plan stops for it at ${DP.hm(L.t0)}\\)`).test(w)), p.warnings.join(' | '));
  assert.ok(Math.abs(L.t0 - H(12.5)) <= 2700, 'near the chosen time');
});

test('S15: runs at the level reached from the start but none back to it: the plan skis them and says so (never "no runs reachable")', () => {
  // the bottom of Red Devil (finish = start): a beginner can ski Easy Street from the Blue Chair, but nothing at beginner level comes back
  const A = area(), p = DP.planDay(base({ level: 'beginner', start: { v: A.v.v7 } }), A.ctx);
  assert.ok(p.totals.activeMin >= 60, `${p.totals.activeMin} min`);
  assert.ok(!p.warnings.some(w => /No runs at Beginner level can be reached/.test(w)), p.warnings.join(' | '));
  assert.ok(p.warnings.some(w => /^None of the runs at your level near your start lead back to/.test(w)), p.warnings.join(' | '));
  const end = p.steps.at(-1); assert.ok(end.unreached && end.name === 'End of plan' && end.note, JSON.stringify(end));
});

test('S6: a finish out of reach at the level: the plan ends where it really ends and says how to get to the finish', () => {
  const { ctx, v } = area();
  const f = DP.planDay(base({ level: 'beginner', start: { v: v.v2 }, finishPlace: { v: 0 } }), ctx);
  const end = f.steps.at(-1);
  assert.equal(end.kind, 'finish');
  if (end.unreached) { assert.equal(end.name, 'End of plan'); assert.ok(end.note && end.where, JSON.stringify(end)) }
  assert.ok(!f.steps.some((s, j) => j < f.steps.length - 1 && s.kind === 'finish'));
});

test('check(): a lunch, break or wait is behind only once it should have ended; without a step number time alone is not behind', () => {
  const A = area(), p = DP.planDay(base(), A.ctx), li = p.steps.findIndex(s => s.kind === 'lunch'), L = p.steps[li];
  assert.deepEqual(DP.check(p, { t: L.t1 - 60, stepIndex: li }, A.ctx), { replan: false });
  assert.deepEqual(DP.check(p, { t: L.t1 + 600, stepIndex: li }, A.ctx), { replan: false });
  const late = DP.check(p, { t: L.t1 + 1300, stepIndex: li }, A.ctx); assert.ok(late.replan && /^2\d min behind the plan$/.test(late.reason), JSON.stringify(late));
  assert.deepEqual(DP.check(p, { t: L.t1 - 60 }, A.ctx), { replan: false });
  assert.deepEqual(DP.check(p, { t: L.t0 + 3 * 3600 }, A.ctx), { replan: false });
});

test('liftsFor: lifts with a way down at the level', () => {
  const { ctx } = area();
  assert.deepEqual(DP.liftsFor('beginner', ctx).map(x => x.n), ['Blue Chair']);
  assert.deepEqual(DP.liftsFor('intermediate', ctx, { loop: true }).map(x => x.n), ['Blue Chair', 'Red Gondola']);
  assert.deepEqual(DP.liftsFor('beginner', area({ closedLift: [0] }).ctx), []);
  // M6: zone = m of runs at the level within an hour; a default start prefers the main terrain (a third of the largest zone or more)
  const Z = DP.liftsFor('beginner', area({ beta: true }).ctx, { zone: true }), by = Object.fromEntries(Z.map(x => [x.n, x.zone]));
  assert.ok(by['Beta Chair'] >= 3000 && by['Blue Chair'] >= 2000, JSON.stringify(by));
  const fake = [{ n: 'Pocket', zone: 900 }, { n: 'Main', zone: 30000 }, { n: 'Side', zone: 11000 }];
  assert.deepEqual(DP.mainLifts(fake).map(x => x.n), ['Main', 'Side']);
  assert.deepEqual(DP.mainLifts([{ n: 'A' }, { n: 'B' }]).map(x => x.n), ['A', 'B'], 'no zones: all');
});
