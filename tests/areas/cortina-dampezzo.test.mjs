// Cortina d'Ampezzo (area/cortina-dampezzo): the built area's facts, checked against the files. No network, no browser.
//   node --test tests/areas/cortina-dampezzo.test.mjs
// Browser checks live in source/regions/cortina-dampezzo/checks/ (route_check.py, skiday_lap.mjs, avalanche_proof.py, graph_gaps.py).
// The live adapter test is on aust/shared (tests/live/cortina-dampezzo.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js');
const D = new URL('../../source/regions/cortina-dampezzo/', import.meta.url);
const J = f => JSON.parse(fs.readFileSync(new URL(f, D), 'utf8'));
const REG = J('region.json'), DATA = J('data.json'), RF = J('run_facts.json'), SL = J('slope.json'), RO = J('research/runs_official.json'), LO = J('research/lifts_official.json'), ROADS = J('roads.json');

test('region.json: live (not hidden), Italy, 10 weather points inside the box, one booking town with two stays, four areas', () => {
  assert.equal(REG.slug, 'cortina-dampezzo'); assert.equal(REG.hidden, false); assert.equal(REG.country, 'IT'); assert.equal(REG.tz, 'Europe/Rome'); assert.equal(REG.currency, 'EUR');
  assert.equal(REG.difficulty, 'it'); assert.equal(REG.showUnconfirmed, true);
  assert.equal(REG.weather.points.length, 10); assert.ok(REG.weather.model);
  for (const p of REG.weather.points) assert.ok(p.lat > REG.bbox.s && p.lat < REG.bbox.n && p.lon > REG.bbox.w && p.lon < REG.bbox.e, p.name);
  assert.deepEqual(REG.bookingTowns.map(b => b.key), ['cortina']); assert.equal(REG.bookingTowns[0].stays.length, 2);
  assert.deepEqual(REG.season, { start: '2026-11-27', end: '2027-05-02' });
  assert.deepEqual(REG.areas.map(a => a.name), ['Tofana–Socrepes–Pocol', 'Cristallo–Faloria–Mietres', 'Cinque Torri–Falzarego–Lagazuoi', 'Col Gallina']);
  assert.match(REG.dataNotes, /OpenStreetMap contributors \(ODbL\)|ODbL/); assert.match(REG.dataNotes, /GLO-30|Copernicus/);
  assert.ok(REG.tripPrice.price === 249 && REG.tripPrice.pm === 60 && REG.tripPrice.confirm === true);
});

test('live: Open Data Hub DSS adapter for region 1, the three out-of-area sectors and the duplicate record skipped', () => {
  assert.equal(REG.live.adapter, 'odhdss'); assert.deepEqual(REG.live.regionIds, ['1']); assert.deepEqual(REG.live.skipPids, ['101', '56', '57']); assert.deepEqual(REG.live.skipIds, ['1_219']);
  assert.ok(REG.live.minItems >= 20); assert.match(REG.live.credit, /CC0/);
});

test('avalanche: AINEVA owns the two Veneto regions, Euregio owns the South Tyrol region, one credit each', () => {
  assert.deepEqual(REG.avalanche.source, ['aineva', 'euregio']); assert.deepEqual(REG.avalanche.regionIds, ['IT-34-BL-02', 'IT-34-BL-01', 'IT-32-BZ-19']);
  assert.equal(A.sourceFor(REG.avalanche, 'IT-34-BL-02'), 'aineva'); assert.equal(A.sourceFor(REG.avalanche, 'IT-34-BL-01'), 'aineva'); assert.equal(A.sourceFor(REG.avalanche, 'IT-32-BZ-19'), 'euregio');
  assert.equal(A.credits(REG.avalanche).length, 2);
});

test('lifts: 27 drawn and 27 official in scope, 8 out of scope kept aside; the Freccia nel Cielo is one line; the Skyline is two sections; summit cable car and Skyline ride down', () => {
  assert.equal(DATA.lifts.length, 27); assert.equal(LO.lifts.length, 27); assert.equal(LO.lifts_out_of_scope.length, 8);
  const names = DATA.lifts.map(l => l.n);
  for (const n of ['Cortina – Col Drusciè', 'Col Drusciè – Ra Valles', 'Ra Valles – Cima Tofana', 'Faloria', 'Olimpia', 'Falzarego – Lagazuoi', '5 Torri', 'Col Gallina', 'Cortina Skyline 1 (Son dei Prade – Cianzopè)', 'Cortina Skyline 2 (Cianzopè – Bai de Dones)']) assert.ok(names.includes(n), n);
  assert.deepEqual(LO.lifts.filter(l => l.rideDown).map(l => l.name).sort(), ['Cortina Skyline 1 (Son dei Prade – Cianzopè)', 'Cortina Skyline 2 (Cianzopè – Bai de Dones)', 'Ra Valles – Cima Tofana']);
  assert.ok(LO.lifts.filter(l => l.rideDown).every(l => l.confirm_fields.includes('rideDown')), 'ride down is an assumption: confirm');
  const fr = DATA.lifts.find(l => l.n === 'Cortina – Col Drusciè'); assert.equal(fr.zb, 1215); assert.equal(fr.zt, 1769);
  assert.ok(DATA.lifts.every(l => l.id), 'every lift carries its Open Data Hub id');
});

test('runs: 63 official rows, 62 in scope matched to OSM; four sectors; colours G B R K U; Col Tondo OSM runs removed', () => {
  assert.equal(RO.runs.length, 63); assert.ok(DATA.runs.length >= 130);
  assert.ok(DATA.runs.every(r => /^[GBRKU]$/.test(r.k)));
  assert.equal(new Set(DATA.runs.map(r => r.a)).size, 4);
  const pa = J('patches.json'); assert.deepEqual(pa.removeRuns.map(r => r.osm).sort(), [909087148, 909088241, 909120044, 924137987]);
  assert.ok(DATA.runs.some(r => r.n === 'Faloria Normale' && r.no === 60), 'Faloria Normale (OSM typo renamed)');
});

test('Olimpia delle Tofane (2560 m, 760 m drop, confirm): the model Stratofana pair is 2.12 km, 664 m drop, 96 m short at the top', () => {
  const ps = DATA.runs.map((r, i) => [r, RF.facts[i]]).filter(([r]) => r.n.startsWith('Stratofana Olimpica'));
  assert.equal(ps.length, 2);
  const len = ps.reduce((s, [r]) => s + r.L, 0), top = Math.max(...ps.map(([, f]) => f.zTop)), bot = Math.min(...ps.map(([, f]) => f.zBot));
  assert.ok(len > 2050 && len < 2200, 'len ' + len); assert.ok(top - bot > 640 && top - bot < 690, 'drop ' + (top - bot));
});

test('run_facts and slope.json are made for these runs, from GLO-30 (approximate)', () => {
  assert.equal(RF.facts.length, DATA.runs.length);
  assert.ok(RF.facts.every((f, i) => (f.n || '') === (DATA.runs[i].n || '')));
  assert.equal(SL.format, 1); assert.equal(SL.slug, 'cortina-dampezzo'); assert.ok(SL.cells.length > 1000);
  assert.match(JSON.stringify(RF.src || RF.method).toLowerCase(), /glo/);
});

test('buses: S31-S34, S37, S38 and the Cortina Express; 12 bus links and 3 walk links; no link without a time; S37 is one run a day', () => {
  const tr = J('research/transport.json');
  assert.deepEqual(tr.lines.map(l => l.id), ['S31', 'S32', 'S33', 'S34', 'S38', 'S37', 'CE-WE']);
  assert.equal(ROADS.links.filter(l => l.kind === 'bus').length, 12); assert.equal(ROADS.links.filter(l => l.kind === 'walk').length, 3);
  assert.ok(ROADS.links.every(l => l.kind === 'walk' || l.t > 0));
  assert.ok(ROADS.links.some(l => l.kind === 'bus' && [l.a, l.b].includes('Faloria') && [l.a, l.b].includes('Olimpia')), 'S33 Faloria - Olimpia (Pocol)');
  assert.ok(ROADS.links.some(l => l.kind === 'bus' && [l.a, l.b].includes('Olimpia') && [l.a, l.b].includes('5 Torri')), 'S37 Pocol - Cinque Torri');
  assert.equal(tr.lines.find(l => l.id === 'S37').every_min, 1440);
});

test('huts, spots, seed: 23 huts and 17 spots placed from OpenStreetMap, the rest listed; the seed is re-runnable and not applied', () => {
  const hu = J('huts.json'), sp = J('spots.json'); assert.equal(hu.length, 23); assert.equal(sp.length, 17);
  const hr = J('research/huts.json').huts; assert.equal(hr.length - hr.filter(h => h.lat == null).length, 23);
  const sr = J('research/spots.json').spots; assert.equal(sr.length - sr.filter(h => h.lat == null).length, 17);
  const sql = fs.readFileSync(new URL('db/seed_cortina-dampezzo.sql', D), 'utf8');
  assert.equal((sql.match(/on conflict/g) || []).length, 4); assert.match(sql, /NOT APPLIED/); assert.ok(!/\);\non conflict/.test(sql), 'no semicolon before on conflict');
});

test('round 3: ride-down assumption on the lift cards and in dataNotes; 11 lifts without a winter season; season-end doubts; no stale files', () => {
  const L = n => J('lifts_official.json').lifts.find(l => l.n === n);
  for (const n of ['Ra Valles – Cima Tofana', 'Cortina Skyline 1 (Son dei Prade – Cianzopè)', 'Cortina Skyline 2 (Cianzopè – Bai de Dones)']) assert.match(L(n).note, /Riding down is assumed/, n);
  assert.match(REG.dataNotes, /Cima Tofana cable car is assumed to carry skiers down/); assert.doesNotMatch(REG.dataNotes, /lift-linked/);
  assert.equal(LO.lifts.filter(l => !l.opens).length, 11); assert.match(REG.seasonNote, /11 lifts have no published winter schedule/); assert.doesNotMatch(REG.seasonNote + REG.dataNotes, /13 lifts/);
  for (const n of ['Col Gallina', 'Falzarego', 'Faloria']) assert.ok(L(n).u.includes('hrs') && /unconfirmed/.test(L(n).note), n);
  assert.doesNotMatch(REG.dataNotes, /Only the black runs have a published length/); assert.doesNotMatch(REG.seasonNote, /mostly 09:00/);
  assert.ok(!fs.existsSync(new URL('checks/avalanche_proof.py.bak', D)));
});
