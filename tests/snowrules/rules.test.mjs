// Snow rules (source/app/snowrules.js): the 12 worked examples of docs/next-update/B/snow-rules.md §8, plus the rule table's
// shape (every rule has an id, a source and a key), confidence lowering (§5.2), piste vs off-piste labels, and "never safe".
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('../../source/app/snowrules.js');
const TL = { treeline: 2000 };   // Campiglio-like terrain, tree line 2000 m (§8)
const ev = (x, o) => S.evaluate({ ...TL, ...x }, o);
const is = (r, id, label, conf, msg) => { assert.equal(r.ruleId, id, msg || JSON.stringify(r)); assert.equal(r.label, label, JSON.stringify(r)); if (conf) assert.equal(r.confidence, conf, JSON.stringify(r)); };

// day 4–6: 25 Mar, E slope, 2200 m, yesterday sunny (+5), night -5 °C under 10 % cloud: a strong refreeze
const corn = { date: '2027-03-25', aspect: 90, z: 2200, Tmax_y: 5, meltY: true, Tmin_n: -5, Cn: 10, hs24: 0, hs48: 0, hs72: 0 };

test('§8 #1: 15 Jan, N, 2300 m, 25 cm cold new snow, little wind -> R05 powder, high', () => {
  is(ev({ date: '2027-01-15', aspect: 0, z: 2300, hour: 10, hs24: 25, hs48: 25, hs72: 25, T: -9, Wmax24: 10 }), 'R05', 'powder', 'high');
});
test('§8 #2: same day, S slope, N wind 30 km/h in the last 24 h -> R06 lee, wind-affected, med, drift-deposits', () => {
  const r = ev({ date: '2027-01-15', aspect: 180, z: 2300, hour: 10, hs24: 25, hs48: 25, hs72: 25, T: -9, Wmax24: 30, Wdir: 0 });
  is(r, 'R06', 'wind-affected', 'med'); assert.deepEqual(r.flags, ['drift-deposits']);
});
test('§8 #3: 20 Jan, NE, 2400 m, 30 cm in 72 h, none today, cold, light wind -> R10 powder, high', () => {
  is(ev({ date: '2027-01-20', aspect: 45, z: 2400, hour: 14, hs72: 30, hs24: 0, T: -8, Tmax48: -6, Wmax72: 15 }), 'R10', 'powder', 'high');
});
test('§8 #4: 25 Mar, E, 08:30 (0.5 h of sun) after a strong refreeze -> R17 crust off-piste / icy on piste, high', () => {
  is(ev({ ...corn, hour: 8.5, effSunH: 0.5 }), 'R17', 'crust', 'high');
  is(ev({ ...corn, hour: 8.5, effSunH: 0.5 }, { context: 'piste' }), 'R17', 'icy', 'high');
});
test('§8 #5: same E slope at 10:00 (2 h of sun, +1 °C) -> R18 soft (corn), high', () => {
  const r = ev({ ...corn, hour: 10, effSunH: 2.0, T: 1 }); is(r, 'R18', 'soft', 'high'); assert.match(r.reason, /corn/);
});
test('§8 #6: same E slope at 12:30 (4.5 h of sun, +4 °C) -> R19 heavy, high, wet-snow', () => {
  const r = ev({ ...corn, hour: 12.5, effSunH: 4.5, T: 4 }); is(r, 'R19', 'heavy', 'high'); assert.deepEqual(r.flags, ['wet-snow']);
});
test('§8 #7: 25 Mar, S, 1800 m, mild cloudy night (+3 °C, 90 %), 09:00 -> R14 heavy, high, wet-snow', () => {
  // the example implies a melt day before (spring, 1800 m, south): Tmax_y +8
  const r = ev({ date: '2027-03-25', aspect: 180, z: 1800, hour: 9, Tmin_n: 3, Cn: 90, Tmax_y: 8, meltY: true, hs24: 0, hs72: 0, T: 4, effSunH: 0.5 });
  is(r, 'R14', 'heavy', 'high'); assert.deepEqual(r.flags, ['wet-snow']);
});
test('§8 #8: 25 Mar, N, 2900 m, at or below -4 °C all day, no new snow -> R25 packed, med', () => {
  is(ev({ date: '2027-03-25', aspect: 0, z: 2900, hour: 12, T: -5, TdayMax: -4, Tmax_y: -4, meltY: false, hs24: 0, hs48: 0, hs72: 0, Tmin_n: -10, Cn: 0, effSunH: 0 }), 'R25', 'packed', 'med');
});
test('§8 #9: 10 Feb, 1600 m, raining (3 mm in 3 h, freezing level 2200 m) -> R01 heavy, high', () => {
  is(ev({ date: '2027-02-10', aspect: 200, z: 1600, hour: 11, rain3h: 3, FL: 2200, T: 2, precipRate: 1 }), 'R01', 'heavy', 'high');
});
test('§8 #10: next morning, -5 °C, 12 mm of rain in 72 h, no new snow -> R02 icy, high', () => {
  is(ev({ date: '2027-02-11', aspect: 200, z: 1600, hour: 9, T: -5, rain72: 12, rain3h: 0, hs24: 0, Tmin_n: -6 }), 'R02', 'icy', 'high');
});
test('§8 #11: 5 Feb, W ridge, 2500 m, no new snow, 55 km/h W wind in 72 h (windward) -> R12 wind-affected, med', () => {
  is(ev({ date: '2027-02-05', aspect: 270, z: 2500, hour: 11, hs72: 0, hs24: 0, Wmax72: 55, Wdir: 270, T: -6 }), 'R12', 'wind-affected', 'med');
});
test('§8 #12: E slope as #4 but 2400 m with an inversion night (+2 °C, 60 % cloud) -> R26 (or R14) heavy, med', () => {
  const r = ev({ ...corn, z: 2400, hour: 8.5, effSunH: 0.5, invNight: true, Tmin_n: 2, Cn: 60 });
  assert.ok(['R26', 'R14'].includes(r.ruleId), r.ruleId); assert.equal(r.label, 'heavy'); assert.equal(r.confidence, 'med');
});

test('rule table: 29 rules R01–R29, each with a key, a source and a when/out; first match wins, R29 always matches', () => {
  assert.equal(S.RULES.length, 29);
  assert.deepEqual(S.RULES.map(r => r.id).sort(), Array.from({ length: 29 }, (_, i) => 'R' + String(i + 1).padStart(2, '0')));
  for (const r of S.RULES) { assert.ok(r.key && r.src && typeof r.when === 'function' && typeof r.out === 'function', r.id); }
  is(ev({ date: '2027-01-15', aspect: 0, z: 2300 }), 'R29', 'packed', 'low');
});
test('confidence drops a step for a missing history input, near the freezing level, and more than 24 h ahead', () => {
  const base = { date: '2027-01-15', aspect: 0, z: 2300, hour: 10, hs24: 25, hs48: 25, hs72: 25, T: -9, Wmax24: 10 };
  assert.equal(ev(base).confidence, 'high');
  assert.equal(ev({ ...base, aheadH: 30 }).confidence, 'med');
  const kept = { date: '2027-01-20', aspect: 45, z: 2400, hour: 14, hs72: 30, hs24: 0, T: -8, Tmax48: -6, Wmax72: 15 };   // #3: R10, high
  assert.equal(ev({ ...kept, FL: 2250 }).confidence, 'med');           // 2400 m is inside the ±200 m band of the 0 °C level
  assert.equal(ev({ ...kept, FL: 2250, aheadH: 30 }).confidence, 'low');
  is(ev({ ...base, FL: 2400 }), 'R04', 'heavy');                        // new snow near the snow line is dense, not powder
  const r = ev({ date: '2027-01-20', aspect: 180, z: 1800, hour: 11, T: -2, hs72: 0, hs24: 0 });   // R28 uses meltY: missing here
  is(r, 'R28', 'packed', 'low');
});
test('seasons follow snow-rules.md §2.3', () => {
  assert.deepEqual(['2026-11-20', '2026-12-01', '2027-02-10', '2027-02-11', '2027-03-10', '2027-03-11', '2027-05-01'].map(S.season), ['EARLY', 'MID', 'MID', 'LATE', 'LATE', 'SPRING', 'SPRING']);
  assert.equal(S.refreeze(-3, 50), 'strong'); assert.equal(S.refreeze(-1, 20), 'strong'); assert.equal(S.refreeze(0, 90), 'weak');
  assert.equal(S.refreeze(2, 30), 'weak'); assert.equal(S.refreeze(2, 60), 'failed'); assert.equal(S.refreeze(null, 10), null);
});
test('no reason ever says "safe"', () => {
  const src = S.RULES.map(r => { try { return JSON.stringify(r.out({ hs24: 10, hs72: 10, effSunH: 3, T: 0 }, { lee: true, piste: false, rf: 'strong' })); } catch (e) { return ''; } }).join(' ');
  assert.doesNotMatch(src + S.CAVEAT, /\bsafe/i);
});
