// Sölden (area/soelden): the built area's facts, checked against the files. No network, no browser.
//   node --test tests/areas/soelden.test.mjs
// Browser checks live in source/regions/soelden/checks/ (route_check.py, skiday_lap.mjs, avalanche_proof.py, graph_gaps.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js');
const D = new URL('../../source/regions/soelden/', import.meta.url);
const J = f => JSON.parse(fs.readFileSync(new URL(f, D), 'utf8'));
const REG = J('region.json'), DATA = J('data.json'), RF = J('run_facts.json'), SL = J('slope.json'), RO = J('research/runs_official.json'), LO = J('research/lifts_official.json');
const COL = { blue: 'B', red: 'R', black: 'K', 'ski route': 'U' };

test('region.json: live (not hidden), Austria, 10 weather points inside the box, two booking towns, two season windows, live adapter named', () => {
  assert.equal(REG.slug, 'soelden'); assert.equal(REG.hidden, false); assert.equal(REG.country, 'AT'); assert.equal(REG.tz, 'Europe/Vienna'); assert.equal(REG.currency, 'EUR');
  assert.equal(REG.difficulty, 'at'); assert.equal(REG.showUnconfirmed, true);
  assert.equal(REG.weather.points.length, 10); assert.equal(REG.weather.model, 'best_match');
  for (const p of REG.weather.points) assert.ok(p.lat > REG.bbox.s && p.lat < REG.bbox.n && p.lon > REG.bbox.w && p.lon < REG.bbox.e && p.confirm === true, p.name);
  assert.deepEqual(REG.bookingTowns.map(b => b.key), ['soelden', 'hochsoelden']);
  assert.equal(REG.live.adapter, 'soelden'); assert.match(REG.live.source, /soelden\.com/);
  assert.deepEqual(REG.areas.map(a => [a.name, a.open, a.close]), [['Sölden', '2026-11-06', '2027-04-18'], ['Sölden glaciers', '2026-10-09', '2027-05-02']]);
  assert.deepEqual(REG.season, { start: '2026-10-09', end: '2027-05-02' });
  assert.match(REG.dataNotes, /Bundesamt für Eich- und Vermessungswesen/); assert.match(REG.dataNotes, /OpenStreetMap contributors \(ODbL\)/);
  assert.ok(REG.tripPrice.price === 170 && REG.tripPrice.pm === 60 && REG.tripPrice.confirm === true);
});

test('avalanche: euregio, AT-07-20 only (proof: checks/avalanche_proof.txt, all 62 lift ends and every run node inside it)', () => {
  assert.equal(REG.avalanche.source, 'euregio'); assert.deepEqual(REG.avalanche.regionIds, ['AT-07-20']);
  assert.equal(A.sourceFor(REG.avalanche, 'AT-07-20'), 'euregio');
  const proof = fs.readFileSync(new URL('checks/avalanche_proof.txt', D), 'utf8');
  assert.match(proof, /AT-07-20 62 \|/); assert.match(proof, /run nodes per region[^\n]*\{'AT-07-20': \d+\}/);
});

test('lifts: 31 official, 30 drawn (Gletscherband magic carpet is not), the operator groups 10 / 12 / 8 drawn, titles as ids, per-lift hours and seasons', () => {
  assert.equal(LO.lifts.length, 31); assert.equal(DATA.lifts.length, 30);
  const ids = DATA.lifts.map(l => l.id); assert.equal(new Set(ids).size, 30);
  assert.deepEqual(['Gaislachkogl', 'Giggijoch', 'Glacier'].map(g => DATA.lifts.filter(l => l.a === g).length), [10, 12, 8]);
  assert.deepEqual(['Gaislachkogl', 'Giggijoch', 'Glacier'].map(g => LO.lifts.filter(l => l.sub_area === g).length), [10, 12, 9]);
  assert.ok(LO.lifts.every(l => l.confirm === true && l.confirm_fields.includes('base_m') && l.confirm_fields.includes('top_m') && l.confirm_fields.includes('ride_min') && l.live_id));
  assert.ok(DATA.lifts.every(l => ['g', 'c', 's', 'm'].includes(l.t)), 'app lift types only (drag = s, funicular = g, carpet = m)');
  const by = n => LO.lifts.find(l => l.name === n);
  assert.deepEqual(by('Gaislachkoglbahn II').closes, [{ opens: '08:15', time: '15:30' }]); assert.equal(by('Gaislachkoglbahn II').season.from, '2026-11-12');
  assert.equal(by('Schwarze Schneid Bahn II').season.from, '2026-10-09'); assert.equal(by('Schwarze Schneid Bahn II').season.to, '2027-05-02'); assert.equal(by('Giggijochbahn').season.to, '2027-04-18');
  assert.equal(by('Zentrum Shuttle').closes[0].time, '18:00');
  assert.equal(by('Gletscherexpress').rideDown, true); assert.ok(JSON.stringify(J('lifts_official.json')).includes('rideDown'));
  assert.ok(DATA.lifts.some(l => l.n === 'Zentrum Shuttle' && l.t === 'g'), 'the funicular is drawn from OSM railway=funicular (build.py FUNI)');
  assert.ok(DATA.lifts.find(l => l.n === 'Rotkoglbahn').p.length >= 6, 'Rotkoglbahn: the two OSM gondola sections are one lift line (build.py CHAIN)');
});

test('runs: official colours kept (Austria has no green; OSM novice is drawn blue); one row per number; the World Cup slope is checked, not forced', () => {
  assert.equal(RO.runs.length, 58); assert.equal(RO.runs.filter(r => r.colour === 'green').length, 0);
  assert.equal(RO.runs.find(r => r.key === 'giggijoch:19-2').status, 'same_as:19');
  const off = new Map(RO.runs.filter(r => r.no != null).map(r => [String(r.no), r]));
  const numbered = DATA.runs.filter(r => r.no); assert.ok(numbered.length >= 130);
  for (const r of numbered) { const o = off.get(String(r.no)); assert.ok(o, 'no official run ' + r.no); assert.equal(r.k, COL[o.colour], 'Piste ' + r.no); }
  assert.ok(DATA.runs.every(r => /^[GBRKUP]$/.test(r.k)));
  assert.ok(DATA.runs.some(r => r.n === 'Mini' && r.k === 'B'), 'OSM novice (the kids\' piece by the Mini Giggijoch) is blue, not green');
  assert.equal(RO.validation_runs.length, 1); assert.equal(RO.validation_runs[0].length_m, 1198); assert.equal(RO.validation_runs[0].drop_m, 370);
  const wc = DATA.runs.map((r, k) => [r, RF.facts[k]]).filter(([r]) => r.no === 31);
  const len = wc.reduce((s, [, f]) => s + f.len, 0), bot = Math.min(...wc.map(([, f]) => f.zBot)), top = Math.max(...wc.map(([, f]) => f.zTop));
  assert.ok(Math.abs(len / 1198 - 1) <= 0.1, 'piste 31 pieces ' + len + ' m vs 1198 m published (within 10%; the OSM line starts at the lift top, 50 m under the race start)');
  assert.ok(Math.abs(bot - 2670) <= 10, 'finish ' + bot); assert.ok(top >= 2980 && top < 3040, 'top ' + top);
});

test('round 2 stopgap: one straight connector (build.py CONNECT) from the end of Piste 21 to the Zentrum Shuttle base, flagged, unnamed, and the lift base is its end', () => {
  const sg = DATA.runs.filter(r => r.stopgap);
  assert.equal(sg.length, 1); const c = sg[0];
  assert.equal(c.n, ''); assert.equal(c.no ?? null, null); assert.equal(c.k, 'B'); assert.ok(!c.osm); assert.ok(c.L > 300 && c.L < 400, 'a 352 m straight line');
  const zs = DATA.lifts.find(l => l.n === 'Zentrum Shuttle');
  assert.deepEqual(c.p.slice(-2), [zs.p[0], zs.p[1]]);
  const p21 = DATA.runs.find(r => r.n === 'Piste 21' && Math.abs(r.p[r.p.length - 2] - c.p[0]) <= 3 && Math.abs(r.p[r.p.length - 1] - c.p[1]) <= 3);
  assert.ok(p21, 'starts at the end of a Piste 21 piece');
});

test('run facts and slope grid: one fact per drawn run piece, BEV terrain only', () => {
  assert.equal(RF.runs, DATA.runs.length); assert.deepEqual(Object.keys(RF.src), ['bev-als-dtm']); assert.equal(RF.src['bev-als-dtm'].approx, false);
  assert.equal(RF.facts.length, DATA.runs.length);
  assert.ok(SL.nx > 0 && SL.nz > 0 && SL.cells.length > 0); assert.ok(!SL.approx);
});

test('huts and spots: every drawn hut and spot has a position inside the box; three huts have none', () => {
  assert.equal(DATA.huts.length, 18);
  const S = J('spots.json'); assert.equal(S.length, 37);
  for (const s of S) assert.ok(s.lat > REG.bbox.s && s.lat < REG.bbox.n && s.lon > REG.bbox.w && s.lon < REG.bbox.e, s.n);
  const H = J('research/huts.json'); assert.equal(H.huts.filter(h => h.lat == null).length, 3);
  assert.ok(H.huts.filter(h => h.lat != null).every(h => ['Gaislachkogl', 'Giggijoch', 'Glacier'].includes(h.sub_area) && h.confirm_fields.includes('lat') && /OpenStreetMap/.test(h.coord_source || '')));
});

test('roads: line 60 links the two valley stations by bus (time from the sheet), walk links to the funicular and Innerwald lifts, none to unnamed lifts', () => {
  const R = J('roads.json'), names = new Set(DATA.lifts.map(l => l.n));
  const bus = R.links.filter(l => l.kind === 'bus'); assert.equal(bus.length, 1);
  assert.deepEqual([bus[0].a, bus[0].b].sort(), ['Gaislachkoglbahn I', 'Giggijochbahn']); assert.ok(bus[0].t > 0 && bus[0].t < 1800, 'ride + half the headway, seconds: ' + bus[0].t);
  assert.ok(R.links.filter(l => l.kind === 'walk').length >= 8);
  for (const l of R.links) assert.ok(names.has(l.a) && names.has(l.b), l.a + ' ' + l.b);
  const T = J('research/transport.json');
  assert.equal(T.lines.length, 17); assert.ok(T.lines.some(l => l.ref === '60' && l.stops.length >= 15)); assert.ok(T.lines.find(l => l.id === 'glacier-skibus').stops.length === 0, 'glacier skibus: no winter stops or times published, none invented');
  assert.ok(T.lift_access.every(a => typeof a.stop === 'string'), 'no null stop (shared guard places.py:132)');
  assert.ok(T.lines.flatMap(l => l.stops).filter(s => s.lat != null).length >= 140, 'bus stops placed from OSM by name');
});

test('seed SQL is re-runnable (on conflict) and not applied; patches carry reasons', () => {
  const sql = fs.readFileSync(new URL('db/seed_soelden.sql', D), 'utf8');
  assert.equal((sql.match(/on conflict/g) || []).length, 4); assert.match(sql, /'soelden-v1'/);
  for (const r of J('patches.json').removeRuns) assert.ok(r.why && r.why.length > 10);
});
