// Lift type t (rack railway, Gornergrat Bahn) in the app sources: every place that names a lift type says "Rack railway" /
// "rack railway" for t and exactly what it said before for g, c and s; the Day Planner plans a day on a t lift (up and down)
// without crashing, with lift:'t' in its steps. The headless page check is tests/foundation/train_app_check.py.
// Run: node --test tests/foundation/train.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const APP = f => fs.readFileSync(path.join(ROOT, 'source/app', f), 'utf8');
const DP = createRequire(import.meta.url)(path.join(ROOT, 'source/app/dayplan.js'));
const OLD = { g: 'Gondola', c: 'Chairlift', s: 'Drag lift' };

test('card, route step and search subtitle: Rack railway for t, the old words for g/c/s', () => {
  const re = /L\.t==='g'\?'Gondola':L\.t==='s'\?'Drag lift':(?:L\.t==='t'\?'Rack railway':)?'Chairlift'/g;
  const found = { 'template.html': (APP('template.html').match(re) || []), 'ui.js': (APP('ui.js').match(re) || []) };
  assert.equal(found['template.html'].length, 2, 'lift card + route step in template.html');
  assert.equal(found['ui.js'].length, 1, 'search subtitle in ui.js');
  for (const [f, list] of Object.entries(found)) for (const ex of list) {
    const say = new Function('L', 'return ' + ex);
    assert.equal(say({ t: 't' }), 'Rack railway', f);
    for (const [t, w] of Object.entries(OLD)) assert.equal(say({ t }), w, `${f} ${t}`);
  }
});

test('navigation voice line: "<name> rack railway"; names with a type word and g/c/s as before', () => {
  const src = APP('nav.js').match(/const navLiftSay=(L=>[^;]+);/);
  assert.ok(src, 'navLiftSay found');
  const say = eval(src[1]);
  assert.equal(say({ n: 'Gornergrat', t: 't' }), 'Gornergrat rack railway');
  assert.equal(say({ n: 'Gornergrat Bahn (rack railway Zermatt-Gornergrat)', t: 't' }), 'Gornergrat Bahn (rack railway Zermatt-Gornergrat)', 'no second "rack railway"');
  assert.equal(say({ n: 'Galzig', t: 'g' }), 'Galzig gondola');
  assert.equal(say({ n: 'Valluga', t: 's' }), 'Valluga drag lift');
  assert.equal(say({ n: 'Muttler', t: 'c' }), 'Muttler chairlift');
  assert.equal(say({ n: 'Funitel Express', t: 'g' }), 'Funitel Express');
});

test('the map draws t along its track (trainObj), in a colour, ridden down like a valley gondola', () => {
  const T = APP('template.html');
  assert.match(T, /function trainObj\(L,li,raw\)/);
  assert.match(T, /if\(L\.t==='t'&&raw\.length>1\)\{liftObjs\.push\(trainObj\(L,li,raw\)\);return\}/);
  const col = eval('(' + T.match(/const LIFTCOL=(\{[^}]+\})/)[1] + ')');
  assert.deepEqual(col, { g: '#7c3aed', c: '#111418', s: '#111418', t: '#7c3aed' });
  assert.match(T, /\(o\.L\.t==='g'\|\|o\.L\.t==='t'\)&&!inSki\[b\]/);
});

// ---------- Day Planner on a tiny area with one rack railway ----------
function fn(src, name) {
  const i = src.indexOf(`function ${name}(`); let d = 0;
  for (let j = src.indexOf('{', i); j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) return src.slice(i, j + 1); }
}
const H = h => h * 3600;
function area(name) {
  const V = [], adj = [];
  const vx = (x, y, z, info) => { V.push({ x, y, z, info }); adj.push([]); return V.length - 1; };
  const ed = (a, b, kind, extra = {}) => { const d = extra.d ?? Math.hypot(V[a].x - V[b].x, V[a].z - V[b].z); adj[a].push(Object.assign({ to: b, kind, d, t: extra.t ?? d / 1.2 }, extra)); };
  const v0 = vx(0, 1600, 0, { lift: 0, end: 0 }), v1 = vx(0, 3000, 6000, { lift: 0, end: 1 });
  const v2 = vx(30, 2980, 5980, { run: 0, k: 'B' }), v3 = vx(60, 2600, 4000, { run: 0, k: 'B' }), v4 = vx(80, 2560, 3900, { lift: 1, end: 0 });
  const v5 = vx(90, 2990, 5900, { lift: 1, end: 1 });
  ed(v0, v1, 'lift', { ref: 0, t: 33 * 60 + 120, d: 9300 }); ed(v1, v0, 'lift', { ref: 0, t: 33 * 60 + 120, d: 9300, dn: true });
  ed(v1, v2, 'link', { t: 5 }); ed(v2, v3, 'run', { ref: 0, k: 'B', d: 2100, t: 300 }); ed(v3, v4, 'link', { t: 10 });
  ed(v4, v5, 'lift', { ref: 1, t: 420, d: 2000 }); ed(v5, v2, 'link', { t: 5 }); ed(v5, v1, 'link', { t: 60 });   // chair top -> railway top (Gornergrat): the way home is the train down
  const runs = [{ n: 'Riffel Blue', no: '1', k: 'B', a: 'Gornergrat', L: 2100 }];
  const facts = [{ pitch50: 15, avg: 10, max: 18, len: 2100, zTop: 2980, zBot: 2600, src: 'test', asp: ['N', 0] }];
  const lifts = [{ n: name, t: 't', zb: 1600, zt: 3000, a: 'Gornergrat' }, { n: 'Riffel Chair', t: 'c', zb: 2560, zt: 2990, a: 'Gornergrat' }];
  const liftV = [[v0, v1], [v4, v5]], runV = [[v2, v3]];
  const hours = lifts.map(() => [H(8.5), H(16.5)]), hm = DP.hm;
  const W = vm.createContext({
    V, adj, liftObjs: lifts.map((L, i) => ({ L: Object.assign({ _i: i }, L) })), runs: runs.map((r, i) => ({ r, _i: i })),
    liveLift: () => null, liveRun: () => null, liftOpen: () => true,
    liftHM: L => ({ os: hours[L._i][0], cs: hours[L._i][1], c: hm(hours[L._i][1]) }), runOpen: () => true, Float64Array, Int32Array, Infinity
  });
  vm.runInContext(fn(APP('template.html'), 'route') + ';this.route=route', W);
  return {
    V, adj, liftV, runV, lifts, runs, facts, huts: [],
    liftState: li => ({ open: true, os: hours[li][0], cs: hours[li][1], last: hm(hours[li][1]) }),
    runOpen: () => true, route: W.route, day: 60, date: '2027-01-20', dayStartMs: Date.UTC(2027, 0, 19, 23), now: 0,
    wx: () => ({ t: -4, f: -8, w: 10, g: 20, d: 0, cc: 20, z: 2200, c: 0 }), conditions: null, gear: 'G', guide: 'G', slug: 'test', treeline: 2000
  };
}

test('Day Planner: a day up the rack railway and back down it, lift:"t" in the steps, "rack railway" in the text', () => {
  const ctx = area('Gornergrat');
  const p = DP.planDay({ level: 'intermediate', dayType: 'classic', start: { v: 0 }, finish: { v: 0 }, startTime: '09:00', finishTime: '16:00', lunch: { type: 'skip' } }, ctx);
  const L = p.steps.filter(s => s.kind === 'lift');
  assert.ok(L.length >= 2, 'rides lifts');
  const up = L.find(s => s.ref === 0 && !s.dn), dn = L.find(s => s.ref === 0 && s.dn);
  assert.ok(up, 'rides the railway up'); assert.equal(up.lift, 't');
  assert.ok(dn, 'rides the railway down to the start'); assert.equal(dn.lift, 't');
  const txt = JSON.stringify(p);
  assert.match(txt, /Gornergrat rack railway/, 'card text names it a rack railway');
  assert.doesNotMatch(txt, /Gornergrat (gondola|chairlift|drag lift)/);
  for (let i = 1; i < p.steps.length; i++) assert.ok(p.steps[i].t0 >= p.steps[i - 1].t0 - 1, 'steps in time order');
});

test('Day Planner: a rack railway whose name says Bahn keeps its name only', () => {
  const p = DP.planDay({ level: 'intermediate', dayType: 'classic', start: { v: 0 }, finish: { v: 0 }, startTime: '09:00', finishTime: '16:00', lunch: { type: 'skip' } }, area('Gornergrat Bahn'));
  const txt = JSON.stringify(p);
  assert.match(txt, /Gornergrat Bahn/); assert.doesNotMatch(txt, /Gornergrat Bahn (rack railway|gondola|chairlift)/);
});
