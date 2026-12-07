// Paradiski live status: the two parsers on real feed samples (6 Dec 2026, pre-season), the ids and names against the built area, and
// the trip API's once-a-day rule (no request to either source when the database is out of reach or before 09:45 Paris time).
// node --test tests/live/paradiski.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../../source/app/live_parsers.js');
const fx = n => fs.readFileSync(new URL('./fixtures/' + n, import.meta.url), 'utf8');
const R = n => JSON.parse(fs.readFileSync(new URL('../../source/regions/paradiski/' + n, import.meta.url), 'utf8'));
const D = R('data.json'), cfg = R('region.json').live;
const lumi = P.paradiskiLumi(fx('paradiski_lumiplay_dynamic.json')), arcs = P.paradiskiArcs(fx('paradiski_lesarcs_live.html'));

test('Lumiplay feed (La Plagne): 297 rows, 77 lifts, 220 runs, ids as text, states kept', () => {
  assert.equal(lumi.length, 297); assert.equal(lumi.filter(x => x.kind === 'lifts').length, 77); assert.equal(lumi.filter(x => x.kind === 'slopes').length, 220);
  assert.ok(lumi.every(x => x.src === 'lumi' && /^\d+$/.test(x.id) && typeof x.open === 'boolean' || x.open === null));
  assert.equal(lumi.filter(x => x.kind === 'lifts' && x.open).length, 7); assert.equal(lumi.filter(x => x.kind === 'slopes' && x.open).length, 21);
  assert.equal(lumi.filter(x => x.state === 'OUT_OF_PERIOD').length, 268); assert.equal(lumi.filter(x => x.state === 'CLOSED' && x.open === false).length, 1);
  assert.deepEqual(P.paradiskiLumi(''), []); assert.deepEqual(P.paradiskiLumi('{"poi":[]}'), []); assert.deepEqual(P.paradiskiLumi('not json'), []);
});

test('Lumiplay feed, shape B as served from the evening of 6 Dec 2026 ({items, totals}): 556 pois, ids as text, both halves of Paradiski', () => {
  const b = P.paradiskiLumi(fx('paradiski_lumiplay_dynamic_items.json'));
  assert.equal(b.length, 556); assert.ok(b.every(x => x.src === 'lumi' && x.kind === '' && /^\d+$/.test(x.id)));
  assert.equal(new Set(b.map(x => x.id)).size, 556);
  assert.equal(b.filter(x => x.open === true).length, 28); assert.equal(b.filter(x => x.state === 'CLOSED' && x.open === false).length, 71); assert.equal(b.filter(x => x.state === 'OUT_OF_PERIOD' && x.open === false).length, 457);
  assert.deepEqual(b[0], { src: 'lumi', kind: '', id: '3638', no: '', name: '', open: false, state: 'OUT_OF_PERIOD', hrs: '' });
  const ids = new Set(b.map(x => x.id)); assert.ok(lumi.every(x => ids.has(x.id)), 'every id of shape A is also in shape B');
  assert.deepEqual(P.paradiskiLumi({ items: [] }), []); assert.deepEqual(P.paradiskiLumi({ totals: [] }), []);
});

test('lesarcs.com page: 52 lifts and 115 runs in 5 sectors, closed before the season, opening times, lift type letters where the icon names one', () => {
  assert.equal(arcs.length, 167); assert.equal(arcs.filter(x => x.kind === 'lifts').length, 52); assert.equal(arcs.filter(x => x.kind === 'slopes').length, 115);
  assert.deepEqual([...new Set(arcs.map(x => x.valley))].sort(), ['ARC 1600', 'ARC 1800', 'ARC 2000', 'PEISEY-VALLANDRY', 'VILLAROGER']);
  assert.deepEqual(arcs[0], { src: 'arcs', kind: 'lifts', valley: 'ARC 1600', name: 'Funiculaire', open: false, state: 'closed', hrs: '07:30 - 21:00', type: 'g' });
  assert.ok(arcs.filter(x => x.kind === 'lifts' && x.type).every(x => /^[gcsm]$/.test(x.type)));
  assert.deepEqual(arcs.filter(x => x.kind === 'lifts' && !x.type).map(x => x.name), ['Dahu', 'Aiguille Rouge'], 'icons the page does not name a type for');
  assert.ok(arcs.every(x => x.open === false), 'before the season every item says closed');
  assert.deepEqual(P.paradiskiArcs(''), []); assert.deepEqual(P.paradiskiArcs('<html>maintenance</html>'), []);
});

test('the built area: every lift and run id is on the Lumiplay feed (both shapes for La Plagne, shape B for Les Arcs)', () => {
  const lid = new Set(lumi.filter(x => x.kind === 'lifts').map(x => x.id)), rid = new Set(lumi.filter(x => x.kind === 'slopes').map(x => x.id));
  const all = new Set(P.paradiskiLumi(fx('paradiski_lumiplay_dynamic_items.json')).map(x => x.id));
  const wl = D.lifts.filter(l => l.id), wr = D.runs.filter(r => r.id), A = new Set(Object.values(cfg.valleys).flat());
  assert.ok(wl.length >= 100, 'lifts with an id: ' + wl.length);
  assert.ok(wl.every(l => all.has(l.id)), 'lift ids not on the feed: ' + wl.filter(l => !all.has(l.id)).map(l => l.n));
  assert.ok(wl.filter(l => !A.has(l.a)).every(l => lid.has(l.id)), 'La Plagne lift ids are on shape A too');
  assert.ok(wr.length >= 200); assert.ok(wr.every(r => rid.has(r.id) && all.has(r.id)), 'run ids not on the feed');
  assert.equal(new Set(wl.map(l => l.id)).size, wl.length, 'one map lift per id');
  assert.ok(D.lifts.filter(l => A.has(l.a)).filter(l => !l.id).length <= 3, 'Les Arcs lifts without an id: ' + D.lifts.filter(l => A.has(l.a) && !l.id).map(l => l.n));
});

test('the built area: Les Arcs, Peisey-Vallandry and Villaroger lifts match the page by sector and name; nothing leaks onto La Plagne', () => {
  const A = new Set(Object.values(cfg.valleys).flat());
  const things = [...D.lifts.map((L, i) => ({ kind: 'lifts', i, name: L.n, area: L.a, type: L.t })).filter(t => A.has(t.area)),
    ...D.runs.map((r, i) => ({ kind: 'slopes', i, name: r.n, area: r.a, diff: r.k })).filter(t => t.name && A.has(t.area))];
  const m = P.match3v(arcs, things, cfg), nl = things.filter(t => t.kind === 'lifts').length;
  assert.equal(nl, 47); assert.equal(m.lifts.size, 47, 'unmatched: ' + things.filter(t => t.kind === 'lifts' && !m.lifts.has(t.i)).map(t => t.name));
  assert.ok(m.runs.size >= 340, 'runs matched: ' + m.runs.size);
  assert.ok([...m.lifts.keys()].every(i => A.has(D.lifts[i].a)) && [...m.runs.keys()].every(i => A.has(D.runs[i].a)));
  // the funicular is called "Funiculaire" on the page: the alias in region.json live
  const f = things.find(t => /^Funiculaire/.test(t.name)); assert.equal(m.lifts.get(f.i).name, 'Funiculaire');
  // both Arpettes: the page's Arc 1600 one goes to the Arc 1600 lift, never to La Plagne's
  const ar = D.lifts.map((L, i) => [L, i]).filter(([L]) => L.n === 'Arpette');
  assert.equal(ar.length, 2); ar.forEach(([L, i]) => assert.equal(m.lifts.has(i), L.a === 'Arc 1600'));
});

test('region.json live block: daily, after 09:45, the sectors map onto sub-areas that exist', () => {
  assert.equal(cfg.adapter, 'paradiski'); assert.equal(cfg.every, 'daily'); assert.equal(cfg.after, '09:45');
  const areas = new Set(D.lifts.map(l => l.a)); Object.values(cfg.valleys).flat().forEach(a => assert.ok(areas.has(a), a));
});

// ---- the trip API: the once-a-day rule (the daily read itself runs against Postgres in daily.test.mjs) ----
let calls = [];
globalThis.fetch = async (u, o = {}) => { u = String(u); calls.push(u); return new Response('', { status: 503 }); };
process.env.DATABASE_URL = 'postgresql://u:p@fake.test/db';
const api = (await import('../../db/api/index.mjs')).default;
const call = async body => { const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost' }, body: JSON.stringify({ action: 'lift_status', ...body }) })); return [r.status, await r.json()]; };

test('lift_status for paradiski: never reads lumiplay or lesarcs.com when the database is out of reach, nor before 09:45', async () => {
  const real = Date.now; Date.now = () => Date.parse('2026-12-15T10:30:00Z');   // 11:30 in Paris
  try {
    const n = calls.length, [s] = await call({ region: 'paradiski' });
    assert.equal(s, 500); assert.ok(calls.slice(n).every(c => !/lumiplay|lesarcs/.test(c)), 'no request to either source');
    Date.now = () => Date.parse('2026-12-15T08:00:00Z');   // 09:00 in Paris
    const m = calls.length, [s2, j2] = await call({ region: 'paradiski' });
    assert.equal(s2, 503); assert.equal(j2.error, 'Live status is checked once a day after 09:45'); assert.equal(calls.length, m);
  } finally { Date.now = real; }
});

// ---- the verifier's data fixes (VERIFY.md D2, D3, D4, D5, D6) ----
test('built lifts_official: Arc 1600 Arpette has its own altitudes, hours and season; the funicular has its season; Les Arcs altitudes are the operator\'s', () => {
  const LO = R('lifts_official.json').lifts, ar = LO.filter(l => l.n === 'Arpette');
  assert.equal(ar.length, 2);
  const arc = ar.find(l => l.bottom === 2030), lp = ar.find(l => l.bottom === 1935);
  assert.deepEqual([arc.top, arc.open, arc.lastRide, arc.season.note.slice(0, 8)], [2415, '09:10', '16:20', 'Les Arcs']);
  assert.ok(lp && lp.top === 2346 && /la-plagne/.test(lp.season.note));
  const f = LO.find(l => /^Funiculaire/.test(l.n)); assert.deepEqual([f.season.from, f.season.to], ['2026-12-12', '2027-04-25']);
  const v = LO.find(l => l.n === 'Varet'); assert.deepEqual([v.bottom, v.top], [2120, 2675]);
  assert.ok(R('region.json').areas.find(a => a.name === 'Bourg-Saint-Maurice').close === '2027-04-25');
});
test('huts and region: Plan Bois has its own phone; the avalanche note no longer mentions FR-05', () => {
  assert.equal(R('huts.json').find(h => h.n.startsWith('Chalet du Plan Bois')).ph, '+33 6 09 34 37 88');
  const r = R('region.json'); assert.deepEqual(r.avalanche.regionIds, ['FR-06', 'FR-10']); assert.ok(!/FR-05/.test(r.avalancheNote));
});
