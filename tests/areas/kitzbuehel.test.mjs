// Kitzbühel / KitzSki (area/kitzbuehel): the built area's facts, checked against the files. No network, no browser.
//   node --test tests/areas/kitzbuehel.test.mjs
// Browser checks live in source/regions/kitzbuehel/checks/ (route_check.py, skiday_lap.mjs, avalanche_proof.py, graph_gaps.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js');
const D = new URL('../../source/regions/kitzbuehel/', import.meta.url);
const J = f => JSON.parse(fs.readFileSync(new URL(f, D), 'utf8'));
const REG = J('region.json'), DATA = J('data.json'), RF = J('run_facts.json'), SL = J('slope.json'), RO = J('research/runs_official.json'), LO = J('research/lifts_official.json');
const COL = { blue: 'B', red: 'R', black: 'K', 'ski route': 'U' };

test('region.json: live (not hidden), Austria, 10 weather points inside the box, four booking towns, live adapter named', () => {
  assert.equal(REG.slug, 'kitzbuehel'); assert.equal(REG.hidden, false); assert.equal(REG.country, 'AT'); assert.equal(REG.tz, 'Europe/Vienna'); assert.equal(REG.currency, 'EUR');
  assert.equal(REG.difficulty, 'at'); assert.equal(REG.showUnconfirmed, true);
  assert.equal(REG.weather.points.length, 10);
  for (const p of REG.weather.points) assert.ok(p.lat > REG.bbox.s && p.lat < REG.bbox.n && p.lon > REG.bbox.w && p.lon < REG.bbox.e, p.name);
  assert.deepEqual(REG.bookingTowns.map(b => b.key), ['kitzbuehel', 'kirchberg', 'jochberg', 'mittersill']);
  assert.equal(REG.live.adapter, 'kitzbuehel'); assert.match(REG.live.source, /kitzski\.at/);
  assert.deepEqual(REG.season, { start: '2026-11-27', end: '2027-04-04' });
  assert.deepEqual(REG.areas.map(a => a.name), ['KitzSki', 'Kitzbüheler Horn']);
  assert.match(REG.dataNotes, /Bundesamt für Eich- und Vermessungswesen/);
  assert.ok(REG.tripPrice.price > 0 && REG.tripPrice.confirm === true);
});

test('avalanche: euregio owns the two Tyrol regions, at-05 the Pinzgau one; the real mixed fixture covers each exactly once', () => {
  assert.deepEqual(REG.avalanche.source, ['euregio', 'at-05']); assert.deepEqual(REG.avalanche.regionIds, ['AT-07-17-02', 'AT-07-18', 'AT-05-15']);
  assert.equal(A.sourceFor(REG.avalanche, 'AT-07-17-02'), 'euregio'); assert.equal(A.sourceFor(REG.avalanche, 'AT-07-18'), 'euregio'); assert.equal(A.sourceFor(REG.avalanche, 'AT-05-15'), 'at-05');
  const fx = JSON.parse(fs.readFileSync(new URL('../conditions/fixtures/kitzbuehel-calm.json', import.meta.url), 'utf8'));
  for (const id of REG.avalanche.regionIds) assert.equal(fx.bulletins.filter(b => b.regions.some(r => r.regionID === id)).length, 1, id);
  const ar = { slug: 'kitzbuehel', name: REG.name, tz: REG.tz, avalanche: REG.avalanche, treeline: 2000 };
  const bs = A.merge(A.srcList(ar.avalanche.source).map(s => A.parse(fx, s, A.idsFor(ar.avalanche, s))));
  assert.deepEqual(bs.flatMap(b => b.regions.map(r => r.id)).sort(), ['AT-05-15', 'AT-07-17-02', 'AT-07-18'], 'both sources parse their own regions from the one fixture');
  assert.equal(A.credits(REG.avalanche).length, 2, 'both credits shown');
});

test('lifts: 47 drawn with the operator codes A1-H10, research has 57; the 3-S-Bahn is ridden both ways; the Gaisbergbahn has its walk link', () => {
  assert.equal(LO.lifts.length, 57); assert.equal(RO.runs.length, 108); assert.equal(DATA.lifts.length, 47);
  const ids = DATA.lifts.map(l => l.id); assert.equal(new Set(ids).size, 47);
  assert.ok(ids.every(i => /^[A-H]\d{1,2}$/.test(i)) && !ids.some(i => /^H1[12]$/.test(i)), 'Bichlalm (H11, H12) is out');
  assert.ok(LO.lifts.every(l => l.confirm_fields.includes('base_m') && l.confirm_fields.includes('top_m') && l.confirm_fields.includes('ride_min')), 'altitudes and ride minutes are aggregator values: unconfirmed');
  assert.ok(LO.lifts.every(l => !/(lift feed[^]*){2}/.test(l.confirm_note || '') || (l.confirm_note.match(/Hours and season start from/g) || []).length === 1), 'the confirm note is not repeated');
  assert.equal(LO.lifts.find(l => l.num === 'D9').rideDown, true);
  const ro = J('lifts_official.json'); assert.ok(JSON.stringify(ro).includes('rideDown'), 'built lifts_official.json carries rideDown for the router');
  assert.equal(DATA.lifts.find(l => l.n === 'Wagstättbahn').p.length >= 10, true);
});

test('runs: every numbered run has the official colour; Austria has no official green; the practice and race rows are marked', () => {
  const off = new Map(); for (const r of RO.runs) if (r.no != null) off.set(String(r.no) + '|' + r.name.toLowerCase(), r);
  const numbered = DATA.runs.filter(r => r.no); assert.ok(numbered.length >= 200);
  let bad = 0; for (const r of numbered) { const o = off.get(String(r.no) + '|' + String(r.n).toLowerCase()); if (!o || !o.colour) { bad++; continue; } assert.equal(r.k, COL[o.colour], r.no + ' ' + o.colour); }
  assert.ok(bad <= 5, 'only a few drawn pieces carry a differently spelled name, got ' + bad);
  assert.equal(RO.runs.filter(r => r.colour === 'green').length, 0);
  assert.ok(DATA.runs.every(r => /^[GBRKUP]$/.test(r.k)));
});

test('Streif: the race course stitched from the OSM pieces is within 5% of the published 3312 m / 860 m (the card shows only the black pieces, 2.8 km)', () => {
  // the race course = its own OSM pieces + the three pieces it shares with the family run (Walde link 66 m, 346 m and 669 m), start at the Starthaus
  const chain = [['Streif-Rennstrecke', 1661], ['Streif-Rennstrecke', 1622], ['Walde', 1534], ['Streif-Rennstrecke', 1523], ['Streif-Familienabfahrt', 1374], ['Streif-Rennstrecke', 1325],
    ['Streif-Rennstrecke', 1240], ['Streif-Familienabfahrt', 1194], ['Streif-Rennstrecke', 1041], ['Streif-Rennstrecke', 858]];
  let len = 0, top = 0, bot = 1e9;
  for (const [n, z] of chain) { const i = DATA.runs.findIndex((r, k) => r.n === n && RF.facts[k].zTop === z); assert.ok(i >= 0, n + ' ' + z); len += RF.facts[i].len; top = Math.max(top, RF.facts[i].zTop); bot = Math.min(bot, RF.facts[i].zBot); }
  assert.ok(Math.abs(len / 3312 - 1) <= 0.05, 'stitched length ' + len);
  assert.ok(Math.abs((top - 805) / 860 - 1) <= 0.05, 'drop to the finish line ' + (top - 805));
  const black = DATA.runs.map((r, k) => [r, k]).filter(([r]) => r.n === 'Streif-Rennstrecke').reduce((s, [, k]) => s + RF.facts[k].len, 0);
  assert.ok(black < 3312 * 0.9, 'the pieces named Streif-Rennstrecke alone are short: ' + black);
});

test('run facts and slope grid: one fact per drawn run piece, BEV terrain only', () => {
  assert.equal(RF.runs, DATA.runs.length); assert.deepEqual(Object.keys(RF.src), ['bev-als-dtm']); assert.equal(RF.src['bev-als-dtm'].approx, false);
  assert.equal(RF.facts.length, DATA.runs.length);
  assert.ok(SL.nx > 0 && SL.nz > 0 && SL.cells.length > 0); assert.ok(!SL.approx);
});

test('huts and spots: every drawn hut and spot has a position inside the box', () => {
  assert.equal(DATA.huts.length, 44);
  const S = J('spots.json'); assert.equal(S.length, 37);
  for (const s of S) assert.ok(s.lat > REG.bbox.s && s.lat < REG.bbox.n && s.lon > REG.bbox.w && s.lon < REG.bbox.e, s.n);
});

test('roads: walk links only between drawn lifts, no bus link (no 2026/27 per-stop times), Kirchberg joined to the main network', () => {
  const R = J('roads.json'), names = new Set(DATA.lifts.map(l => l.n));
  assert.equal(R.links.filter(l => l.kind === 'bus').length, 0, 'bus links need per-stop times; none were found, none invented');
  assert.ok(R.links.filter(l => l.kind === 'walk').length >= 12);
  for (const l of R.links) assert.ok(names.has(l.a) && names.has(l.b), l.a + ' ' + l.b);
  assert.ok(R.links.some(l => (l.a === 'Maierlbahn' && l.b === 'Gaisberg') || (l.b === 'Maierlbahn' && l.a === 'Gaisberg')), 'Kirchberg village (Gaisbergbahn) to the Maierlbahn');
  const T = J('research/transport.json'); assert.deepEqual(T.lines.map(l => String(l.ref || l.id)).sort(), ['4004', '4010', '850', '860', '861']);
  assert.equal(T.lines.find(l => String(l.id) === '4010').stops.length, 34); assert.equal(T.lines.find(l => String(l.id) === '4004').stops.length, 36);
});

test('seed SQL is re-runnable (on conflict) and not applied; patches carry reasons', () => {
  const sql = fs.readFileSync(new URL('db/seed_kitzbuehel.sql', D), 'utf8');
  assert.equal((sql.match(/on conflict/g) || []).length, 4); assert.match(sql, /'kitzbuehel-v1'/);
  for (const r of J('patches.json').removeRuns) assert.ok(r.why && r.why.length > 10);
});

test('Round 3 (Verifier G): foreign runs removed, run 32 named, connectors flagged, huts and texts marked unconfirmed', () => {
  const names = new Set(DATA.runs.map(r => r.n));
  assert.ok(!names.has('Ki-West Abfahrt') && !names.has('10 Stanglalm Umfahrung'), 'D3: runs whose lifts are not on the map are gone');
  assert.ok(DATA.runs.some(r => r.n === 'Hieslegg' && String(r.no) === '32' && r.L === 624), 'D4: the OSM way named "32" is official run 32 Hieslegg');
  const con = DATA.runs.filter(r => r.stopgap); assert.deepEqual(con.map(r => r.L).sort((a, b) => a - b), [170, 225], 'D1: two straight stopgap connectors, 170 m and 225 m');
  assert.ok(con.every(r => r.n === '' && r.k === 'B' && !r.no));
  const H = J('research/huts.json'); const rows = Array.isArray(H) ? H : H.huts;
  const generic = rows.filter(h => /^Opening hours not published/.test(h.hours || '')); assert.equal(generic.length, 19, 'D6: the 19 huts without published hours');
  assert.ok(generic.every(h => h.confirm_fields.includes('hours') && (h.phone ? /call ahead/.test(h.hours) : !/call ahead/.test(h.hours))), 'call ahead only where there is a phone number');
  assert.ok(!/bus ride or walk/.test(JSON.stringify(REG)), 'D7');
  assert.match(JSON.stringify(REG), /whether the KitzSki pass covers it is not confirmed/, 'D5');
  assert.match(REG.dataNotes, /Streif-Rennstrecke measures only the pieces/, 'D2');
});
