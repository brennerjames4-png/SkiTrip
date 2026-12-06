// Five-more-areas Phase 0: the trip finder's currency (source/app/trip.js) follows region.json `currency` (default EUR):
// price text, input prefixes, Booking.com and Airbnb parameters; euro areas keep the exact text they had. trip.js runs in a
// vm with the few shell globals it touches at load time stubbed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const SRC = fs.readFileSync(new URL('../../source/app/trip.js', import.meta.url), 'utf8') + '\nwindow.__fmt={eur,TRIP_SYM,TRIP_CUR};';
function load(REG, saved) {
  const store = saved ? { urc_trip: JSON.stringify(saved) } : {}, window = {};
  vm.runInNewContext(SRC, { URLSearchParams, R: { setProperty() {} }, svgURL: () => '', REG, D: { runs: [], lifts: [] }, window, esc: s => String(s),
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } });
  return Object.assign(window.__trip, window.__fmt);
}
const stay = { b: 'Zermatt, Switzerland', ab: 'Zermatt--Switzerland' };
test('no currency = EUR, the same text and links as before', () => {
  const t = load({ bookingTowns: [] });
  assert.equal(t.TRIP_CUR, 'EUR'); assert.equal(t.TRIP_SYM, '€');
  assert.equal(t.eur(1234.5), '€' + Math.round(1234.5).toLocaleString('en'), 'old formatter output');
  assert.equal(t.eur(100), '€100');
  const q = t.tripQ, b = new URL(t.bookingURL(stay, q)), a = new URL(t.airbnbURL(stay, q)), { lo, hi } = t.tripBand(q);
  assert.equal(b.searchParams.get('selected_currency'), 'EUR'); assert.equal(b.searchParams.get('nflt'), `price=EUR-${lo}-${hi}-1`);
  assert.equal(a.searchParams.get('currency'), 'EUR'); assert.equal(q.price, 100); assert.equal(q.pm, 30);
});
test('CHF and GEL areas: symbol, both sites, formatter', () => {
  const c = load({ bookingTowns: [], currency: 'CHF' }), q = c.tripQ;
  assert.equal(c.TRIP_SYM, 'CHF'); assert.equal(c.eur(1234), 'CHF 1,234');
  assert.equal(new URL(c.bookingURL(stay, q)).searchParams.get('selected_currency'), 'CHF');
  assert.match(new URL(c.bookingURL(stay, q)).searchParams.get('nflt'), /^price=CHF-\d+-\d+-1$/);
  assert.equal(new URL(c.airbnbURL(stay, q)).searchParams.get('currency'), 'CHF');
  const g = load({ bookingTowns: [], currency: 'GEL', tripPrice: { price: 250, pm: 80 } });
  assert.equal(g.TRIP_SYM, '₾'); assert.equal(g.eur(250), '₾250'); assert.equal(g.tripQ.price, 250); assert.equal(g.tripQ.pm, 80);
});
test('a price saved in another currency is not reused; old euro saves stay in euro areas', () => {
  const saved = { price: 180, pm: 40, n: 4 };   // saved before currencies existed = euros
  assert.equal(load({ bookingTowns: [] }, saved).tripQ.price, 180);
  const c = load({ bookingTowns: [], currency: 'CHF' }, saved).tripQ;
  assert.equal(c.price, 100); assert.equal(c.pm, 30); assert.equal(c.n, 4, 'group size kept'); assert.equal(c.cur, 'CHF');
  assert.equal(load({ bookingTowns: [], currency: 'CHF' }, Object.assign({}, saved, { cur: 'CHF' })).tripQ.price, 180);
  assert.equal(load({ bookingTowns: [], currency: 'nope' }).TRIP_CUR, 'EUR', 'a bad code falls back to EUR (assemble.py rejects it anyway)');
});
