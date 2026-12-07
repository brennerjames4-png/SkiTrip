// Mid-season lift closures: lifts_official.json closed [{from, to, why}] (Zermatt's Matterhorn Glacier Ride II, 7 Jan-26 Feb 2027).
// The page's own LOFF / liftOpen / liftSeasonTxt (taken from source/app/template.html) shut the lift on those days, before the
// season and alsoOpenUntil rules; a lift without `closed` gives exactly the old answers; the page's route() and the Day Planner
// go another way on a closed day and over the lift on an open one. Run: node --test tests/foundation/closure.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const T = fs.readFileSync(path.join(ROOT, 'source/app/template.html'), 'utf8');
const DP = createRequire(import.meta.url)(path.join(ROOT, 'source/app/dayplan.js'));
function fn(src, name) {
  const i = src.indexOf(`function ${name}(`); let d = 0;
  for (let j = src.indexOf('{', i); j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) return src.slice(i, j + 1); }
}
const between = (a, b) => { const i = T.indexOf(a), j = T.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return T.slice(i, T.indexOf('\n', j)); };
const LIFT_SRC = between('const hrsOf=', 'const liftClosure=') + '\n' + fn(T, 'liftOpen') + '\n' + T.match(/const liftSeasonTxt=.*\n/)[0];
const dShort = T.match(/const dShort=(.*);\n/)[1];

const OFF = [{ n: 'Matterhorn Glacier Ride II', season: { from: '2026-11-28', to: '2027-05-02' },
               closed: [{ from: '2027-01-07', to: '2027-02-26', why: 'maintenance', source: 'https://example.test' }] },
             { n: 'Plain Chair' }, { n: 'Late Lift', alsoOpenUntil: '2027-05-01' },
             { n: 'Late Closed', alsoOpenUntil: '2027-05-01', closed: [{ from: '2027-04-20', to: '2027-04-25', why: '' }] }];
function page(off) {
  const W = vm.createContext({ RG: { liftsOff: { lifts: off } }, SEAS: { Z: [0, 130] }, liftArea: L => L.a, Date, Math, Map, Object, Array });
  vm.runInContext(`const SEASON0=Date.parse('2026-11-28T00:00:00Z'),dayISO=iso=>Math.round((Date.parse(iso+'T00:00:00Z')-SEASON0)/864e5);const dShort=${dShort};`
    + LIFT_SRC + ';this.liftOpen=liftOpen;this.liftSeasonTxt=liftSeasonTxt;this.dayISO=dayISO;this.LOFF=LOFF', W);
  return W;
}

test('liftOpen: shut inside a closed range (both ends), open just outside; other lifts and alsoOpenUntil as before', () => {
  const W = page(OFF), d = W.dayISO, L = n => ({ n, a: 'Z' });
  const G = L('Matterhorn Glacier Ride II');
  assert.equal(W.liftOpen(G, d('2027-01-06')), true);
  assert.equal(W.liftOpen(G, d('2027-01-07')), false);
  assert.equal(W.liftOpen(G, d('2027-02-01')), false);
  assert.equal(W.liftOpen(G, d('2027-02-26')), false);
  assert.equal(W.liftOpen(G, d('2027-02-27')), true);
  assert.equal(W.liftOpen(L('Late Lift'), d('2027-04-22')), true, 'alsoOpenUntil (after the area season) unchanged');
  assert.equal(W.liftOpen(L('Late Closed'), d('2027-04-22')), false, 'a closure wins over alsoOpenUntil');
  assert.equal(W.liftOpen(L('Late Closed'), d('2027-04-26')), true);
  // rows without `closed`: identical answers to the page without the feature, every day of the year
  const old = page(OFF.map(({ closed, ...r }) => r));
  for (const n of ['Plain Chair', 'Late Lift', 'Unknown Lift']) for (let day = -20; day < 200; day++) assert.equal(W.liftOpen(L(n), day), old.liftOpen(L(n), day), `${n} day ${day}`);
  assert.equal('cD' in W.LOFF.get('Plain Chair'), false, 'no closure field on a lift without closed');
});

test('card / warning text names the closure and its reason on a closed day, the season otherwise', () => {
  const W = page(OFF), d = W.dayISO, G = { n: 'Matterhorn Glacier Ride II', a: 'Z' };
  assert.equal(W.liftSeasonTxt(G, d('2027-01-20')), 'closed 7 Jan–26 Feb: maintenance');
  assert.equal(W.liftSeasonTxt(G, d('2027-03-01')), 'season 28 Nov–2 May');
  assert.equal(W.liftSeasonTxt({ n: 'Late Closed', a: 'Z' }, d('2027-04-21')), 'closed 20 Apr–25 Apr');
  assert.equal(W.liftSeasonTxt({ n: 'Plain Chair', a: 'Z' }, d('2027-01-20')), 'Z season');
  assert.equal(W.liftSeasonTxt({ n: 'Plain Chair', a: 'Z' }), 'Z season', 'no day given: as before');
});

// ---------- router + Day Planner: base -> top by the link lift (10 min) or a slow chair + traverse (30 min)
function area(W) {
  const V = [], adj = [], hm = DP.hm, H = h => h * 3600;
  const vx = (x, y, z, info) => { V.push({ x, y, z, info }); adj.push([]); return V.length - 1; };
  const ed = (a, b, kind, e) => adj[a].push(Object.assign({ to: b, kind, d: 1000 }, e));
  const v0 = vx(0, 2000, 0, { lift: 0, end: 0 }), v1 = vx(0, 3800, 3000, { lift: 0, end: 1 }), v2 = vx(500, 3000, 2000, { lift: 1, end: 1 });
  const r0 = vx(20, 3780, 2980, { run: 0, k: 'B' }), r1 = vx(30, 2010, 20, { run: 0, k: 'B' }), v3 = vx(500, 2000, 0, { lift: 1, end: 0 });
  ed(v0, v1, 'lift', { ref: 0, t: 600 }); ed(v0, v3, 'walk', { t: 30 }); ed(v3, v2, 'lift', { ref: 1, t: 1500 }); ed(v2, v1, 'walk', { t: 300 });
  ed(v1, r0, 'link', { t: 5 }); ed(r0, r1, 'run', { ref: 0, k: 'B', d: 3000, t: 500 }); ed(r1, v0, 'link', { t: 5 });
  const lifts = [{ n: 'Matterhorn Glacier Ride II', t: 'g', zb: 2000, zt: 3800, a: 'Z' }, { n: 'Plain Chair', t: 'c', zb: 2000, zt: 3000, a: 'Z' }];
  const liftObjs = lifts.map(L => ({ L }));
  const R = vm.createContext({ V, adj, liftObjs, runs: [{ r: { n: 'Glacier Blue', k: 'B', a: 'Z' } }], liveLift: () => null, liveRun: () => null,
    liftOpen: W.liftOpen, liftHM: () => ({ os: H(8.5), cs: H(16.5), c: '16:30' }), runOpen: () => true, Float64Array, Int32Array, Infinity });
  vm.runInContext(fn(T, 'route') + ';this.route=route', R);
  const ctx = day => ({ V, adj, liftV: [[v0, v1], [v3, v2]], runV: [[r0, r1]], lifts, runs: [{ n: 'Glacier Blue', no: '1', k: 'B', a: 'Z', L: 3000 }],
    facts: [{ pitch50: 15, avg: 10, max: 18, len: 3000, zTop: 3780, zBot: 2010, src: 'test', asp: ['N', 0] }], huts: [],
    liftState: li => ({ open: !!W.liftOpen(lifts[li], day), os: H(8.5), cs: H(16.5), last: '16:30' }), runOpen: () => true, route: R.route,
    day, date: '2027-01-20', dayStartMs: 0, now: 0, wx: () => ({ t: -4, f: -8, w: 10, g: 20, d: 0, cc: 20, z: 2200, c: 0 }), conditions: null, gear: 'G', guide: 'G', slug: 'test', treeline: 2000 });
  return { R, ctx, v0, v1 };
}

test("the page's route() and the Day Planner skip the closed lift on a closed day and use it on an open one", () => {
  const W = page(OFF), { R, ctx, v0, v1 } = area(W);
  const used = (day) => { const r = R.route(v0, v1, 9 * 3600, day, null, false); assert.ok(r, 'a route'); return r; };
  const open = W.dayISO('2027-03-10'), shut = W.dayISO('2027-01-20');
  const ridesLift0 = r => r.path.some(s => s.e.kind === 'lift' && s.e.ref === 0);
  assert.equal(ridesLift0(used(open)), true, 'open day: over the link lift');
  assert.equal(ridesLift0(used(shut)), false, 'closed day: round by the chair');
  const plan = day => DP.planDay({ level: 'intermediate', dayType: 'classic', start: { v: v0 }, finish: { v: v0 }, startTime: '09:00', finishTime: '15:00', lunch: { type: 'skip' } }, ctx(day));
  const L0 = p => p.steps.filter(s => s.kind === 'lift' && s.ref === 0).length;
  assert.ok(L0(plan(open)) > 0, 'Day Planner rides it on an open day');
  const p = plan(shut);
  assert.equal(L0(p), 0, 'Day Planner never boards it on a closed day');
  assert.ok(p.steps.some(s => s.kind === 'lift' && s.ref === 1), 'and goes up the chair instead');
});
