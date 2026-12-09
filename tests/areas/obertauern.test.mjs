// Obertauern (area/obertauern): the built area's facts, checked against the files. No network, no browser.
//   node --test tests/areas/obertauern.test.mjs
// Browser checks live in source/regions/obertauern/checks/ (route_check.py, skiday_lap.mjs, avalanche_proof.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js');
const D = new URL('../../source/regions/obertauern/', import.meta.url);
const J = f => JSON.parse(fs.readFileSync(new URL(f, D), 'utf8'));
const REG = J('region.json'), DATA = J('data.json'), RF = J('run_facts.json'), SL = J('slope.json'), RO = J('research/runs_official.json'), LO = J('research/lifts_official.json');
const COL = { blue: 'B', red: 'R', black: 'K', 'ski route': 'U' };

test('region.json: live (not hidden), Austria, 10 weather points inside the box, one booking town, live adapter named', () => {
  assert.equal(REG.slug, 'obertauern'); assert.equal(REG.hidden, false); assert.equal(REG.country, 'AT'); assert.equal(REG.tz, 'Europe/Vienna'); assert.equal(REG.currency, 'EUR');
  assert.equal(REG.difficulty, 'at'); assert.equal(REG.showUnconfirmed, true);
  assert.equal(REG.weather.points.length, 10);
  for (const p of REG.weather.points) assert.ok(p.lat > REG.bbox.s && p.lat < REG.bbox.n && p.lon > REG.bbox.w && p.lon < REG.bbox.e, p.name);
  assert.equal(REG.bookingTowns.length, 1); assert.equal(REG.bookingTowns[0].key, 'obertauern');
  assert.equal(REG.live.adapter, 'obertauern'); assert.match(REG.live.source, /obertauern\.com/);
  assert.deepEqual(REG.season, { start: '2026-11-20', end: '2027-05-02' });
  assert.match(REG.dataNotes, /Bundesamt für Eich- und Vermessungswesen/);
  assert.ok(REG.tripPrice.price > 0);
});

test('avalanche: at-05 owns both region ids; the fixture bulletin covers each exactly once', () => {
  assert.equal(REG.avalanche.source, 'at-05'); assert.deepEqual(REG.avalanche.regionIds, ['AT-05-04', 'AT-05-02']);
  for (const id of REG.avalanche.regionIds) assert.equal(A.sourceFor(REG.avalanche, id), 'at-05', id);
  const fx = JSON.parse(fs.readFileSync(new URL('../conditions/fixtures/obertauern-calm.json', import.meta.url), 'utf8'));
  for (const id of REG.avalanche.regionIds) assert.equal(fx.bulletins.filter(b => b.regions.some(r => r.regionID === id)).length, 1, id);
});

test('lifts: 25 drawn with the status page ids 01-26, research has 26 lifts and the 78 numbered runs', () => {
  assert.equal(LO.lifts.length, 26); assert.equal(RO.runs.length, 78);
  assert.equal(DATA.lifts.length, 25);
  const ids = DATA.lifts.map(l => l.id); assert.equal(new Set(ids).size, 25);
  assert.ok(ids.every(i => /^(0[1-9]|1\d|2[0-6])$/.test(i)) && !ids.includes('19'), 'lift 19 (magic carpet) is not drawn');
  assert.ok(DATA.lifts.every(l => ['Zehnerkar-Kehrkopf', 'Hochalm-Seekareck', 'Hundskogel-Kringsalm', 'Gamsleiten-Zentral', 'Plattenkar-Schaidberg'].includes(l.a)));
  const zk = DATA.lifts.find(l => l.n === 'Zehnerkar'); assert.ok(zk.p.length >= 20, 'both OSM legs of the gondola are joined (build.py CHAIN)'); assert.equal(zk.zt, 2192);
});

test('runs: every numbered run has its name label and the official colour (blue/red/black/ski route)', () => {
  const off = new Map(RO.runs.map(r => [r.no, r])), numbered = DATA.runs.filter(r => r.no);
  assert.ok(numbered.length >= 230);
  for (const r of numbered) { const o = off.get(String(r.no)); assert.ok(o, 'official ' + r.no); assert.equal(r.k, COL[o.colour], r.no + ' ' + o.colour); assert.ok(r.n && /piste|ski route/.test(r.n), r.no); }
  assert.equal(RO.runs.filter(r => r.colour === 'green').length, 0, 'no official green run: the AT novice->blue mapping cannot turn one blue');
  assert.ok(!DATA.runs.some(r => r.no === '19a'), 'the practice slope of the undrawn magic carpet is removed (graph island)');
  assert.ok(DATA.runs.every(r => 'AKBRU'.includes('B') && /^[GBRKUP]$/.test(r.k)));
});

test('run facts and slope grid: one fact per drawn run piece, BEV terrain only', () => {
  assert.equal(RF.runs, DATA.runs.length); assert.deepEqual(Object.keys(RF.src), ['bev-als-dtm']); assert.equal(RF.src['bev-als-dtm'].approx, false);
  assert.equal(Object.keys(RF.facts).length, DATA.runs.length);
  assert.ok(SL.nx > 0 && SL.nz > 0 && SL.cells.length > 0); assert.ok(!SL.approx);
});

test('huts and spots: Gnadenalm is not drawn (island), every drawn hut and spot has a position inside the box', () => {
  assert.ok(!DATA.huts.some(h => h.n === 'Gnadenalm'));
  assert.equal(DATA.huts.length, 19);
  const S = J('spots.json'); assert.equal(S.length, 21);
  for (const s of S) assert.ok(s.lat > REG.bbox.s && s.lat < REG.bbox.n && s.lon > REG.bbox.w && s.lon < REG.bbox.e, s.n);
});

test('bus links: only between drawn lifts, per-stop times from the printed sheets, a walk link per near pair', () => {
  const R = J('roads.json'), names = new Set(DATA.lifts.map(l => l.n));
  const bus = R.links.filter(l => l.kind === 'bus'), walk = R.links.filter(l => l.kind === 'walk');
  assert.ok(bus.length >= 20 && walk.length >= 5);
  for (const l of R.links) assert.ok(names.has(l.a) && names.has(l.b), l.a + ' ' + l.b);
  assert.ok(bus.every(l => l.t > 600 && l.t < 3600), 'ride + half the gap, between 10 and 60 minutes');
  const T = J('research/transport.json');
  assert.deepEqual(T.lines.map(l => l.ref).sort(), ['280', 'VS']);
  assert.equal(T.lines.find(l => l.ref === '280').stops.length, 36);
});

test('seed SQL is re-runnable (on conflict) and not applied; patches carry reasons', () => {
  const sql = fs.readFileSync(new URL('db/seed_obertauern.sql', D), 'utf8');
  assert.equal((sql.match(/on conflict/g) || []).length, 4); assert.match(sql, /'obertauern-v1'/);
  for (const r of J('patches.json').removeRuns) assert.ok(r.why && r.why.length > 20);
});
