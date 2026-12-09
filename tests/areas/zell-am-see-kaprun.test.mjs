// Zell am See-Kaprun (area/zell-am-see-kaprun): the built area's facts, checked against the files. No network, no browser.
//   node --test tests/areas/zell-am-see-kaprun.test.mjs
// Browser checks live in source/regions/zell-am-see-kaprun/checks/ (route_check.py, skiday_lap.mjs, avalanche_proof.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js');
const D = new URL('../../source/regions/zell-am-see-kaprun/', import.meta.url);
const J = f => JSON.parse(fs.readFileSync(new URL(f, D), 'utf8'));
const REG = J('region.json'), DATA = J('data.json'), RF = J('run_facts.json'), SL = J('slope.json'), RO = J('research/runs_official.json'), LO = J('research/lifts_official.json'), ROADS = J('roads.json');

test('region.json: live (not hidden), Austria, 10 weather points inside the box, two booking towns, no live adapter', () => {
  assert.equal(REG.slug, 'zell-am-see-kaprun'); assert.equal(REG.hidden, false); assert.equal(REG.country, 'AT'); assert.equal(REG.tz, 'Europe/Vienna'); assert.equal(REG.currency, 'EUR');
  assert.equal(REG.difficulty, 'at'); assert.equal(REG.showUnconfirmed, true);
  assert.equal(REG.weather.points.length, 10); assert.ok(REG.weather.model);
  for (const p of REG.weather.points) assert.ok(p.lat > REG.bbox.s && p.lat < REG.bbox.n && p.lon > REG.bbox.w && p.lon < REG.bbox.e, p.name);
  assert.deepEqual(REG.bookingTowns.map(b => b.key), ['zell-am-see', 'kaprun']);
  assert.equal(REG.live, undefined, 'no live status: both operators bar storing their data');
  assert.deepEqual(REG.season, { start: '2026-10-10', end: '2027-05-02' });
  assert.deepEqual(REG.areas.map(a => [a.name, a.open, a.close]), [['Schmittenhöhe', '2026-12-04', '2027-04-04'], ['Kitzsteinhorn-Kaprun', '2026-10-10', '2027-05-02']]);
  assert.match(REG.dataNotes, /Bundesamt für Eich- und Vermessungswesen/); assert.match(REG.dataNotes, /OpenStreetMap contributors \(ODbL\)/);
  assert.ok(REG.tripPrice.price === 155 && REG.tripPrice.pm === 40 && REG.tripPrice.confirm === true);
  assert.doesNotMatch(JSON.stringify(REG), /408/, 'the Ski ALPIN CARD figure is not used');
});

test('avalanche: at-05 owns both regions', () => {
  assert.equal(REG.avalanche.source, 'at-05'); assert.deepEqual(REG.avalanche.regionIds, ['AT-05-10', 'AT-05-14']);
  for (const id of REG.avalanche.regionIds) assert.equal(A.sourceFor(REG.avalanche, id), 'at-05');
  assert.equal(A.credits(REG.avalanche).length, 1);
});

test('lifts: 48 drawn of 51 official; K-ONNECTION axis drawn; valley gondolas ridden both ways; the Gletschershuttle funicular drawn from OSM railway=funicular', () => {
  assert.equal(LO.lifts.length, 51); assert.equal(DATA.lifts.length, 48);
  const names = DATA.lifts.map(l => l.n);
  for (const n of ['MK Maiskogelbahn', '3K K-onnection', 'Gletscherjet 1', 'Gletscherjet 2', 'Gletscherjet 3', 'Gletscherjet 4', 'Gipfelbahn', 'Gletschershuttle', 'Kapellenbahn', 'zellamseeXpress I (Viehhofen - Winkelstation)']) assert.ok(names.includes(n), n);
  assert.ok(!names.includes('Bambilift'), 'Bambilift is not in OpenStreetMap: not drawn');
  const shuttle = DATA.lifts.find(l => l.n === 'Gletschershuttle'); assert.equal(shuttle.t, 'g'); assert.ok(Math.abs(shuttle.zt - shuttle.zb) > 80 && Math.abs(shuttle.zt - shuttle.zb) < 120, 'funicular 2928 to 3029 m');
  for (const n of ['Gletscherjet 1', 'Panoramabahn', '3K K-onnection', 'MK Maiskogelbahn']) assert.equal(LO.lifts.find(l => l.name === n).rideDown, true, n);
  assert.ok(LO.lifts.every(l => l.confirm_fields.includes('base_m') && l.confirm_fields.includes('top_m') && l.confirm_fields.includes('ride_min')));
  assert.ok(!LO.lifts.some(l => l.type_letter === 'f'), 'the funicular letter f is mapped to g (the app knows g, c, s, m, t)');
  const kap = DATA.lifts.find(l => l.n === 'Kapellenbahn'); assert.equal(kap.zb, 1728); assert.equal(kap.zt, 1964);
});

test('runs: Schmitten and Kitzsteinhorn numbers are matched per area; the two-colour runs take OSM colours; no official green', () => {
  assert.equal(RO.runs.length, 78); assert.ok(DATA.runs.length >= 200);
  assert.ok(DATA.runs.every(r => /^[GBRKUP]$/.test(r.k)));
  assert.equal(DATA.runs.filter(r => r.k === 'G').length, 0, 'AT maps OSM novice to blue');
  const two = RO.runs.filter(r => r.colour_hardest); assert.deepEqual(two.map(r => r.no).sort(), ['1', '15', '2', '5', '8', '9']); assert.ok(two.every(r => r.colour === null));
  const trass = DATA.runs.filter(r => r.n === 'Trass Abfahrt'); assert.ok(trass.length >= 2 && trass.every(r => r.no === 14 && r.a === 'Schmittenhöhe'));
  const mamba = DATA.runs.filter(r => r.n === 'Black Mamba'); assert.ok(mamba.length >= 1 && mamba.every(r => r.no === 14 && r.a === 'Kitzsteinhorn-Kaprun'));
  assert.ok(new Set(DATA.runs.map(r => r.a)).size === 2);
});

test('Trass: model length between 3.4 and 4.4 km (operator says over 4 km, the OSM line is shorter)', () => {
  const ps = DATA.runs.filter(r => r.n === 'Trass Abfahrt');
  const L = ps.reduce((s, r) => s + r.L, 0); assert.ok(L > 3400 && L < 4400, 'length ' + L);
});

test('run_facts and slope.json are made for these runs, from the BEV laser model', () => {
  assert.equal(RF.facts.length, DATA.runs.length);
  assert.ok(RF.facts.every((f, i) => (f.n || '') === (DATA.runs[i].n || '')));
  assert.equal(SL.format, 1); assert.equal(SL.slug, 'zell-am-see-kaprun'); assert.ok(SL.cells.length > 1000);
  assert.match(JSON.stringify(RF).slice(0, 4000) + JSON.stringify(RF.sources || RF.source || ''), /bev-als-dtm/);
});

test('buses: line 660, K, D, 71 and the Schüttdorf shuttle; Zell-Kaprun links exist; no link invented without times', () => {
  const tr = J('research/transport.json');
  assert.deepEqual(tr.lines.map(l => l.id), ['660', 'K', 'D', '71', 'shuttle-schuettdorf-areitxpress']);
  const z = ROADS.links.filter(l => l.kind === 'bus' && /^660/.test(l.line));
  assert.ok(z.some(l => [l.a, l.b].sort().join() === ['MK Maiskogelbahn', 'areitXpress'].sort().join()), 'Schüttdorf to Kaprun by bus 660');
  assert.ok(z.some(l => [l.a, l.b].includes('cityXpress') && [l.a, l.b].includes('Gletscherjet 1')), 'Zell to the glacier by bus 660');
  assert.ok(ROADS.links.every(l => l.kind === 'walk' || l.t > 0));
  const l660 = tr.lines.find(l => l.id === '660'); const f = n => l660.stops.find(s => s.name === n).first;
  assert.deepEqual([f('Zell am See Postplatz'), f('Schüttdorf Areitbahn'), f('Kaprun Maiskogelbahn (A / Sigm.-Thun-Str.)'), f('Kaprun Kitzsteinhorn Bergbahn')], ['07:20', '07:29', '07:41', '07:54']);
});

test('huts, spots, seed: 28 huts and 16 spots placed from OpenStreetMap, the rest listed; the seed is re-runnable and not applied', () => {
  const hu = J('huts.json'), sp = J('spots.json'); assert.equal(hu.length, 28); assert.equal(sp.length, 16);
  const hr = J('research/huts.json').huts; assert.equal(hr.length, 39); assert.equal(hr.filter(h => h.lat == null).length, 11);
  const sr = J('research/spots.json').spots; assert.equal(sr.length, 23); assert.equal(sr.filter(h => h.lat == null).length, 7);
  const sql = fs.readFileSync(new URL('db/seed_zell-am-see-kaprun.sql', D), 'utf8');
  assert.equal((sql.match(/on conflict/g) || []).length, 4); assert.match(sql, /NOT APPLIED/);
});

test('round 3: last ascent and the rideDown assumption are on the lift cards (note), dataNotes says no live status, Zell text agrees with the map', () => {
  const L = n => J('lifts_official.json').lifts.find(l => l.n === n);
  assert.match(L('Gletscherjet 1').note, /Last ascent 15:30.*until 16:45/); assert.match(L('Panoramabahn').note, /Last ascent 15:30.*until 16:30/);
  assert.match(L('Gipfelbahn').note, /Last ascent 15:30/); assert.match(L('Gletschershuttle').note, /Last ascent 15:15/);
  for (const n of ['Gletscherjet 1', 'Panoramabahn', '3K K-onnection', 'MK Maiskogelbahn']) assert.match(L(n).note, /Riding down is assumed/);
  assert.equal(L('Gletscherjet 3').note, undefined);
  assert.match(REG.dataNotes, /no live open or closed status/); assert.match(REG.dataNotes, /scheduled hours/);
  const zell = REG.bookingTowns.find(b => b.key === 'zell-am-see'); assert.doesNotMatch(zell.desc, /about 4 km/); assert.match(zell.desc, /3\.7 km/);
});
