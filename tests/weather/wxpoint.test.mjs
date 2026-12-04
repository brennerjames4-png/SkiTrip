// wxpoint.js: the weather profile maths, on synthetic profiles and on W4's saved Open-Meteo days (tests/weather/fixtures).
// Run: node --test tests/weather/*.test.mjs   (Node 24: a bare folder no longer works)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const W = createRequire(import.meta.url)('../../source/app/wxpoint.js');
const fx = f => JSON.parse(fs.readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8'));
const region = slug => JSON.parse(fs.readFileSync(new URL(`../../source/regions/${slug}/region.json`, import.meta.url), 'utf8'));
const AREAS = ['campiglio-dolomiti', 'livigno', 'ski-arlberg', 'les-3-vallees', 'tignes-val-disere'];
const day = (slug, kind) => { const w = region(slug).weather; return W.build(fx(`${slug}-${kind}.json`), { slug, ...w }, { now: 0 }); };
const near = (a, b, eps = 0.05, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg || ''} ${a} vs ${b}`);
const H = 3600e3, T0 = Date.parse('2027-01-20T00:00:00Z');

// a synthetic profile: points on a line west-east, temperatures per hour given per point
function synth(pts, temps, o = {}) {
  const n = temps[0].length;
  return { v: 1, at: T0, opt: { band: o.band ?? 150, vz: o.vz ?? 10 },
    pts: pts.map(([lat, lon, e]) => ({ n: '', lat, lon, e })),
    h: { t0: T0, n, t: temps, f: o.f || temps.map(a => a.map(x => x - 5)), w: o.w || temps.map(a => a.map(() => 10)), g: temps.map(a => a.map(() => 20)),
      d: temps.map(a => a.map(() => 270)), c: temps.map(a => a.map(() => 3)), cc: temps.map(a => a.map(() => 50)), s: temps.map(a => a.map(() => 0)),
      z: temps.map(a => a.map(() => 1800)), v: temps.map(a => a.map(() => 20000)) },
    ...(o.m ? { m: o.m } : {}) };
}

test('the region.json points: 6-10 per live area, valley to top, with the model the backtest chose', () => {
  for (const slug of AREAS) {
    const w = region(slug).weather;
    assert.ok(w.points.length >= 6 && w.points.length <= 10, slug);
    assert.ok(w.points.every(p => p.name && p.role && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Number.isInteger(p.elev)), slug);
    const es = w.points.map(p => p.elev);
    assert.ok(Math.max(...es) - Math.min(...es) > 800, slug + ': covers the height range');
    assert.ok(W.CHAIN[w.model], slug + ': a known model ' + w.model);
    assert.ok(Number.isFinite(w.lat) && Number.isFinite(w.elev), slug + ': the old single point stays as a fallback');
  }
});

test('profile fit: straight lines between altitude nodes, not a fixed lapse rate', () => {
  // three points at 1000 / 2000 / 3000 m, same place: 0°, +4° (inversion), -6°
  const P = synth([[46, 10, 1000], [46, 10.001, 2000], [46, 10.002, 3000]], [[0, 0], [4, 4], [-6, -6]]);
  const at = alt => W.at(P, { lat: 46, lon: 10.001, alt, t: T0 }).t;
  near(at(1500), 2); near(at(2000), 4); near(at(2500), -1);
  // nodes: points within 150 m merged (mean altitude and value)
  assert.deepEqual(W.nodes([1000, 1100, 2000], [2, 4, 0], 150), [{ e: 1050, v: 3 }, { e: 2000, v: 0 }]);
  assert.deepEqual(W.nodes([1000, 1100, 2000], [2, 4, null], 150), [{ e: 1050, v: 3 }]);
});

test('extrapolation beyond the highest / lowest point: nearest segment slope, capped at 10 °C/km', () => {
  // 20 °C/km between the two points: capped at 10 above and below
  const P = synth([[46, 10, 1000], [46, 10.001, 1500]], [[10, 10], [0, 0]]);
  near(W.at(P, { lat: 46, lon: 10.0005, alt: 2500, t: T0 }).t, -10, 0.3, 'above');
  near(W.at(P, { lat: 46, lon: 10.0005, alt: 500, t: T0 }).t, 15, 0.3, 'below');
  // a gentle 4 °C/km keeps its own slope
  const Q = synth([[46, 10, 1000], [46, 10.001, 2000]], [[0, 0], [-4, -4]]);
  near(W.at(Q, { lat: 46, lon: 10.0005, alt: 3000, t: T0 }).t, -8, 0.3);
  // an inversion slope continues up the same way (capped): warmer above the top point
  const I = synth([[46, 10, 1000], [46, 10.001, 2000]], [[-8, -8], [-2, -2]]);
  near(W.at(I, { lat: 46, lon: 10.0005, alt: 2300, t: T0 }).t, -0.2, 0.3);
});

test('horizontal correction: residuals spread by inverse distance over the nearest 3 points', () => {
  // two valleys at the same height 10 km apart: -10° west (cold pool) and 0° east. Profile node = mean (-5°).
  const pts = [[46, 10.0, 1000], [46, 10.13, 1000], [46, 10.065, 2500]];
  const P = synth(pts, [[-10, -10], [0, 0], [-8, -8]]);
  const v = lon => W.at(P, { lat: 46, lon, alt: 1000, t: T0 }).t;
  near(v(10.0), -10, 0.01, 'at the west point: its own value');
  near(v(10.13), 0, 0.01, 'at the east point');
  assert.ok(v(10.02) < -7.5, 'near the cold valley: cold ' + v(10.02));
  assert.ok(v(10.11) > -2.5, 'the cold valley does not chill the other side ' + v(10.11));
  near(v(10.065), -5, 0.6, 'half way: about the mean');
  // only the nearest 3 count: a 4th point far away (same altitude as two of them) shifts the profile node, but its own
  // residual is not spread to the query
  const P4 = synth([...pts, [46.5, 10.065, 1000]], [[-10, -10], [0, 0], [-8, -8], [20, 20]]), q = { lat: 46, lon: 10.02, alt: 1000 };
  const mean = (-10 + 0 + 20) / 3, prof = W.profileFn(W.nodes([1000, 1000, 2500, 1000], [-10, 0, -8, 20], 150), 0.01);
  near(prof(1000), mean, 1e-9);
  const ns = [0, 1, 2].map(i => { const p = P4.pts[i], d = Math.hypot(W.dist(p, q), 10 * (p.e - q.alt)); return { w: 1 / d / d, r: [-10, 0, -8][i] - prof(p.e) }; });
  const want = mean + ns.reduce((a, x) => a + x.w * x.r, 0) / ns.reduce((a, x) => a + x.w, 0);
  near(W.at(P4, { ...q, t: T0 }).t, want, 1e-9, 'profile + IDW of the 3 nearest residuals');
});

test('hours: linear between hours, 15-minute temperatures inside their window, feels-like shifted with them', () => {
  const P = synth([[46, 10, 1000], [46, 10.001, 2000]], [[0, 2, 4], [-6, -4, -2]]);
  near(W.at(P, { lat: 46, lon: 10, alt: 1000, t: T0 + 0.5 * H }).t, 1);
  near(W.at(P, { lat: 46, lon: 10, alt: 1000, t: T0 + 1.25 * H }).t, 2.5);
  near(W.at(P, { lat: 46, lon: 10, alt: 1000, t: T0 + 9 * H }).t, 4, 0.05, 'after the last hour: the last hour');
  // 15-min data for 01:00-01:45 says 3 / 3.5 / 4 / 4.5 at 1000 m
  const m = { t0: T0 + H, n: 4, t: [[3, 3.5, 4, 4.5], [-3, -2.5, -2, -1.5]] };
  const Q = synth([[46, 10, 1000], [46, 10.001, 2000]], [[0, 2, 4], [-6, -4, -2]], { m });
  const r = W.at(Q, { lat: 46, lon: 10, alt: 1000, t: T0 + 1.5 * H });
  near(r.t, 4); assert.equal(r.m15, true);
  near(r.f, 3 - 5 + (4 - 3), 0.05, 'hourly feels-like (-2) plus the 15-min difference (+1)');
  assert.equal(W.at(Q, { lat: 46, lon: 10, alt: 1000, t: T0 + 2 * H }).m15, false, 'outside the 15-min window');
});

test('feels-like on a lift: wind chill with the top station wind', () => {
  const w = [[5, 5], [40, 40]];
  const P = synth([[46, 10, 1000], [46.02, 10, 2400]], [[-2, -2], [-10, -10]], { w, f: [[-4, -4], [-18, -18]] });
  const base = W.at(P, { lat: 46, lon: 10, alt: 1000, t: T0 });
  const onLift = W.at(P, { lat: 46, lon: 10, alt: 1000, t: T0, lift: { lat: 46.02, lon: 10, alt: 2400 } });
  near(base.f, -4); near(base.w, 5);
  near(onLift.f, W.windChill(-2, 40), 0.05);
  assert.ok(onLift.f < base.f - 4, 'the top wind makes the ride feel colder');
  near(W.windChill(-10, 40), -20.8, 0.1, 'Environment Canada wind chill (table: -21)');
  assert.equal(W.windChill(15, 40), 15); assert.equal(W.windChill(-5, 2), -5);
});

test('inversion days (W4 fixtures): warmer higher up at 08:00 in IT / AT / Tignes; normal days are not', () => {
  for (const slug of ['campiglio-dolomiti', 'livigno', 'ski-arlberg', 'tignes-val-disere']) {
    const P = day(slug, 'inversion'), inv = W.inversion(P, P.h.t0 + 8 * H);
    assert.ok(inv && inv.dT >= 1 && inv.hi > inv.lo, slug + ' ' + JSON.stringify(inv));
  }
  for (const slug of AREAS) { const P = day(slug, 'normal'); assert.equal(W.inversion(P, P.h.t0 + 14 * H), null, slug); }
  // Livigno 28 Feb 2026 08:00: the village is colder than the tops (stations: Mottolino 1869 m -4.7, Foscagno 2320 m -0.1)
  const L = day('livigno', 'inversion'), t = L.h.t0 + 8 * H, at = alt => W.at(L, { lat: 46.5357, lon: 10.1435, alt, t }).t;
  assert.ok(at(2320) > at(1869) + 2, `${at(1869)} -> ${at(2320)}`);
  // Arlberg 20 Jan 2026 08:00: St. Anton colder than Galzig (stations: -8.5 / -6.5)
  const A = day('ski-arlberg', 'inversion'), ta = A.h.t0 + 8 * H;
  assert.ok(W.at(A, { lat: 47.12972, lon: 10.23028, alt: 2079, t: ta }).t > W.at(A, { lat: 47.13139, lon: 10.26667, alt: 1304, t: ta }).t);
});

test('fixtures through the whole chain: every area, every hour, sane numbers; a sample point gives its own value', () => {
  for (const slug of AREAS) for (const kind of ['normal', 'inversion']) {
    const P = day(slug, kind);
    assert.equal(P.pts.length, 10); assert.equal(P.h.n, 24); assert.equal(P.m.n, 96);
    for (let h = 0; h < 24; h++) {
      const p = P.pts[3], r = W.at(P, { lat: p.lat, lon: p.lon, alt: p.e, t: P.h.t0 + h * H + 1 });
      assert.ok(r.t > -40 && r.t < 25 && r.f <= r.t + 6 && r.w >= 0 && r.g >= r.w && r.c != null && r.z != null, `${slug} ${kind} ${h} ${JSON.stringify(r)}`);
    }
    const t = P.h.t0 + 10 * H;
    P.pts.forEach((p, i) => { near(W.field(P.pts, P.h.t.map(a => a[10]), { lat: p.lat, lon: p.lon, alt: p.e }, { ...P.opt, cap: 0.01 }), P.h.t[i][10], 1e-6, `${slug} point ${i}`); });
    assert.equal(W.column(P, t, [1000, 2000]).length, 2);
  }
});

test('build: several models in one reply, empty hours and fields filled from the next model; ISO or unix times', () => {
  const area = { slug: 'x', model: 'meteoswiss_icon_ch1', points: [{ name: 'a', lat: 46, lon: 10, elev: 1000 }, { name: 'b', lat: 46.1, lon: 10, elev: 2000 }] };
  const sec = (vals) => ({ time: [1800000000, 1800003600, 1800007200], ...vals });
  const one = (t1, t2, fz) => ({ latitude: 46, longitude: 10, utc_offset_seconds: 0,
    hourly: sec({ temperature_2m_meteoswiss_icon_ch1: t1, temperature_2m_meteoswiss_icon_ch2: t2, temperature_2m_best_match: [9, 9, 9],
      freezing_level_height_meteoswiss_icon_ch1: [null, null, null], freezing_level_height_best_match: fz }),
    minutely_15: { time: [1800000000, 1800000900], temperature_2m_meteoswiss_icon_ch1: [1, 2] } });
  const P = W.build([one([1, 2, null], [5, 5, 3], [1500, 1600, 1700]), one([0, null, null], [7, 7, 7], [1400, 1500, 1600])], area, { now: 5 });
  assert.deepEqual(P.models, ['meteoswiss_icon_ch1', 'meteoswiss_icon_ch2', 'best_match']);
  assert.deepEqual(P.h.t, [[1, 2, 3], [0, 7, 7]], 'ch1 first, then ch2 where ch1 is empty');
  assert.deepEqual(P.h.z, [[1500, 1600, 1700], [1400, 1500, 1600]], 'freezing level from best_match');
  assert.deepEqual(P.h.v, [null, null], 'a field nobody has');
  assert.equal(P.h.t0, 1800000000 * 1000); assert.equal(P.at, 5); assert.equal(P.m.n, 2);
  assert.throws(() => W.build([one([1, 2, 3], [1, 2, 3], [1, 1, 1])], area), /2/);
  // a one-hour spike the neighbours don't share is smoothed (temperature and feels-like only)
  const sp = W.build([one([3.2, -6.2, -0.9], [0, 0, 0], [1, 1, 1]), one([1, 2, 3], [0, 0, 0], [1, 1, 1])], area);
  assert.deepEqual(sp.h.t, [[3.2, 1.2, -0.9], [1, 2, 3]]);
  // the request asks for the chain, every point with its elevation, and no cell_selection
  const u = new URL(W.url(area));
  assert.equal(u.searchParams.get('models'), 'meteoswiss_icon_ch1,meteoswiss_icon_ch2,best_match');
  assert.equal(u.searchParams.get('elevation'), '1000,2000'); assert.equal(u.searchParams.get('cell_selection'), null);
  assert.equal(new URL(W.url({ ...area, model: 'best_match' })).searchParams.get('models'), null);
});

test('offline: the newest profile that still covers now; its age shown once over an hour', () => {
  const P = synth([[46, 10, 1000]], [[0, 1, 2]]);   // covers 00:00-02:00 (+1 h grace before)
  const fresh = { ...P, at: T0 + 30 * 60e3 }, old = { ...P, at: T0 - 20 * H };
  assert.equal(W.choose(old, fresh, T0 + H), fresh);
  assert.equal(W.choose(null, old, T0 + H), old, 'no signal: the kept one');
  assert.equal(W.choose(null, old, T0 + 5 * H), null, 'past its last hour: nothing (no made-up numbers)');
  assert.equal(W.ageText(fresh, T0 + H), '');
  assert.equal(W.ageText(fresh, T0 + 3 * H), '3 h old');
  assert.equal(W.ageText(old, T0 + 20 * H), '40 h old', 'under two days: hours, not "2 days"');
  assert.equal(W.ageText(old, T0 + 30 * H), '2 days old', '50 h: whole days, rounded down');
  assert.equal(W.ageText(old, T0 + 51 * H), '2 days old', '71 h is not "3 days"');
  // a kept 48-hour profile still answers tomorrow morning
  const L = { ...synth([[46, 10, 1000], [46, 10.01, 2000]], [Array.from({ length: 54 }, (_, i) => i / 10), Array.from({ length: 54 }, () => -5)]), at: T0 };
  const r = W.at(L, { lat: 46, lon: 10, alt: 1000, t: T0 + 30 * H });
  near(r.t, 3); assert.ok(W.covers(L, T0 + 30 * H));
  // one height only: no profile, so no number (never one point plus a lapse rate)
  const S = synth([[46, 10, 1500]], [[0]]);
  assert.equal(W.at(S, { lat: 46, lon: 10, alt: 2500, t: T0 }), null);
  assert.equal(W.profileFn([{ e: 1500, v: 0 }], 0.01), null);
});

test('"warmer up high": only where the profile really gets warmer between the two heights (Verifier S2)', () => {
  // Campiglio inversion day at 08:00: 3.3° at 800 m rising to 5° near 1,400 m, then normal (about 2° from 1,600 to 2,100 m)
  const P = day('campiglio-dolomiti', 'inversion'), t = P.h.t0 + 8 * H;
  assert.ok(W.inversion(P, t), 'the area has an inversion');
  assert.equal(W.warmerUp(P, t, 1548, 2110), false, 'Pradalago (1,548-2,110 m) sits above it: no note');
  assert.equal(W.warmerUp(P, t, 814, 1376), true, 'Daolasa 1 (814-1,376 m) climbs through it');
  assert.equal(W.warmerUp(P, t, 1376, 814), false, 'heights the wrong way round: no note');
  assert.equal(W.warmerUp(P, t, 2200, 2500), false, 'above everything');
  // the chip: warmer somewhere above you within the area's heights
  const top = Math.max(...P.pts.map(p => p.e));
  assert.equal(W.warmerUp(P, t, 850, top), true, 'in the valley: warmer above');
  assert.equal(W.warmerUp(P, t, 1600, top), false, 'above the inversion: not');
  // normal days nowhere
  for (const slug of AREAS) {
    const N = day(slug, 'normal'), es = N.pts.map(p => p.e);
    assert.equal(W.warmerUp(N, N.h.t0 + 14 * H, Math.min(...es), Math.max(...es)), false, slug);
  }
  // synthetic: a 0.6° wobble is not enough, 1° is
  const S = synth([[46, 10, 1000], [46, 10, 1500], [46, 10, 2000]], [[0], [0.6], [-3]]);
  assert.equal(W.warmerUp(S, T0, 1000, 2000), false);
  const S2 = synth([[46, 10, 1000], [46, 10, 1500], [46, 10, 2000]], [[0], [1.2], [-3]]);
  assert.equal(W.warmerUp(S2, T0, 1000, 2000), true);
  assert.equal(W.warmerUp(null, T0, 1000, 2000), false);
});
