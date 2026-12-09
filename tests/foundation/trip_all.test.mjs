// Trip finder "All ski areas" (source/app/trip.js): towns from every live area in the area list (window.SKI_REGIONS, with
// assemble.py's tripMix), hidden areas left out, ranked by level fit and the area's price guide against the budget.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const SRC = fs.readFileSync(new URL('../../source/app/trip.js', import.meta.url), 'utf8');
const town = (key, title) => ({ key, title, subAreas: [key], mapTown: title, desc: '', stays: [{ name: title, booking: title, airbnb: title }] });
const mix = (G, B, R, K, U = 0) => ({ G, B, R, K, U, O: 100 - G - B - R - K - U, km: 50, lifts: 10 });
function load(REG, regions) {
  const window = { SKI_REGIONS: regions }, store = {};
  vm.runInNewContext(SRC, { URLSearchParams, R: { setProperty() {} }, svgURL: () => '', REG, D: { runs: [{ n: 'a', a: 'here', k: 'B', L: 1000 }], lifts: [] }, window,
    location: { search: '' }, esc: s => String(s), localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } });
  return window.__trip;
}
const here = { slug: 'here', bookingTowns: [town('here', 'Here')] };
const regions = [here,
  { slug: 'easy', bookingTowns: [town('easy', 'Easy')], tripMix: { easy: mix(20, 60, 15, 5) } },
  { slug: 'steep', bookingTowns: [town('steep', 'Steep')], tripMix: { steep: mix(0, 10, 40, 30, 20) }, currency: 'CHF', tripPrice: { price: 300, pm: 50, perPerson: true } },
  { slug: 'old', bookingTowns: [town('old', 'Old')] },   // an area list without tripMix
  { slug: 'gone', hidden: true, bookingTowns: [town('gone', 'Gone')], tripMix: { gone: mix(0, 50, 50, 0) } }];
test('lists every visible area\'s towns, the open area with its live mix', () => {
  const t = load(here, regions), L = t.tripAllTowns();
  assert.equal(L.map(x => x.k).join(), 'here,easy,steep,old');
  assert.equal(L[0].here, true); assert.equal(L[0].mix.B, 100);
  assert.equal(L.find(x => x.k === 'old').mix, null);
});
test('level fit follows the group level', () => {
  const t = load(here, regions), L = t.tripAllTowns(), q = Object.assign({}, t.tripQ);
  const beg = t.tripRank(L, Object.assign(q, { lv: 'beg' })).map(x => x.t.k);
  assert.equal(beg[0], 'easy', 'easy and Here both fit beginners; the bigger area first'); assert.equal(beg.at(-1), 'steep');
  assert.equal(t.tripRank(L, Object.assign(q, { lv: 'adv' }))[0].t.k, 'steep');
  assert.equal(t.tripLevelFit(null, 'mix'), null);
});
test('budget: price guide converted to the budget currency, unknown = null', () => {
  const t = load(here, regions), L = t.tripAllTowns(), q = Object.assign({}, t.tripQ, { price: 100, pm: 30, per: 'pp', n: 2 });
  assert.equal(t.tripBudget(L.find(x => x.k === 'easy'), q), null);
  const b = t.tripBudget(L.find(x => x.k === 'steep'), q);
  assert.ok(b.conv && b.over && b.fit === 0, 'CHF 300 is well over a €130 top');
  const ok = t.tripBudget(L.find(x => x.k === 'steep'), Object.assign(q, { price: 320, pm: 40 }));
  assert.ok(!ok.over && ok.fit === 1);
});
