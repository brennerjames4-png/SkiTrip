// Ski days, run by run: per-run details, off-piste runs for Advanced Plus skiers, stops named after the hut or bar they were at,
// and the lift lookup that lets the recorder ease GPS off during a ride. Pure skiday.js on the real map data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { laps, lap, ll, GEO, G } from './realdata.mjs';
const SkiDay = createRequire(import.meta.url)('../../source/app/skiday.js');
const T0 = Date.parse('2026-12-14T08:00:00Z') / 1000;
const clock = ms => { const d = new Date(ms + 3600e3); return { day: d.toISOString().slice(0, 10), h: d.getUTCHours() + d.getUTCMinutes() / 60 }; };

test('each run has its piste, metres down, distance and top speed', () => {
  SkiDay.init(GEO); SkiDay.setLevel('advanced');
  const s = SkiDay.summarize(laps(T0, 3));
  assert.equal(s.list.length, s.runs); assert.equal(s.runs, 3);
  for (const r of s.list) {
    assert.match(r.name, /5 Laghi/); assert.ok(r.dist > 1500 && r.dist < 3000, 'distance ' + r.dist);
    assert.ok(r.top > 9 && r.top < 13, 'top ' + r.top); assert.ok(r.drop > 100); assert.equal(r.off, false); assert.ok(r.t1 > r.t0);
  }
});

// A straight line inside the ski area with no piste, lift or town within 150 m along 1.2 km of it.
function offPisteLine() {
  const clear = (x, z) => { const nb = SkiDay.near(x, z); return (!nb.run || nb.run.d > 150) && (!nb.lift || nb.lift.d > 150) && GEO.inside(x, z) && !GEO.towns.some(t => Math.hypot(t.x - x, t.z - z) < 800); };
  for (let x = G.x0 + 1500; x < G.x1 - 1500; x += 250) for (let z = -G.y1 + 1500; z < -G.y0 - 1500; z += 250)
    for (let a = 0; a < 8; a++) { const dx = Math.cos(a * Math.PI / 4), dz = Math.sin(a * Math.PI / 4); let okAll = true;
      for (let k = 0; k <= 1200 && okAll; k += 50) okAll = clear(x + dx * k, z + dz * k);
      if (okAll) return { x, z, dx, dz }; }
  return null;
}
test('an off-piste descent counts as a run for Advanced Plus only', () => {
  SkiDay.init(GEO); const L = offPisteLine(); assert.ok(L, 'found an off-piste line on the map');
  const pts = []; for (let i = 0; i <= 120; i++) { const k = i * 10, [la, lo] = ll(L.x + L.dx * k, L.z + L.dz * k); pts.push([T0 + i, +la.toFixed(6), +lo.toFixed(6), 2200 - i * 4, 5, 10]); }
  SkiDay.setLevel('advanced'); assert.equal(SkiDay.summarize(pts).runs, 0, 'not counted for an advanced skier (could be GPS drift)');
  SkiDay.setLevel('advanced_plus'); const s = SkiDay.summarize(pts);
  assert.equal(s.runs, 1); assert.equal(s.list[0].off, true); assert.equal(s.list[0].name, 'Off-piste'); assert.ok(s.list[0].drop >= 400);
  SkiDay.setLevel('expert'); assert.equal(SkiDay.summarize(pts).runs, 1, "a phone still holding the old name 'expert' counts it too");
  SkiDay.setLevel('');
});

test('a long stop at a hut around midday is lunch there; late afternoon at a bar is après', () => {
  const { L } = lap(); const venue = { n: 'Test Hut', x: L.p[0], z: L.p[1], ap: true };
  SkiDay.init({ ...GEO, venues: [venue], clock }); SkiDay.setLevel('advanced');
  const one = (t, stayMin) => { const a = laps(t, 1); const end = a.at(-1)[0], [la, lo] = ll(L.p[0], L.p[1]);
    for (let i = 20; i <= stayMin * 60; i += 20) a.push([end + i, +la.toFixed(6), +lo.toFixed(6), L.zb, 5, 0]); return a; };
  const noon = Date.parse('2026-12-14T11:00:00Z') / 1000;   // 12:00 in Campiglio
  const day = [...one(noon, 40), ...laps(noon + 40 * 60 + 2000, 1)];
  const s = SkiDay.summarize(day); const st = s.stops.find(x => x.place === 'Test Hut');
  assert.ok(st, 'stop at the hut found: ' + JSON.stringify(s.stops)); assert.equal(st.kind, 'Lunch');
  const late = Date.parse('2026-12-14T14:30:00Z') / 1000;    // 15:30
  const s2 = SkiDay.summarize([...one(late, 30), ...laps(late + 30 * 60 + 2000, 1)]);
  assert.equal(s2.stops.find(x => x.place === 'Test Hut').kind, 'Après');
});

test('lift lookup: where on the lift you are and the time left to the top', () => {
  SkiDay.init(GEO); const { L } = lap(); const mid = Math.floor(L.p.length / 4) * 2;
  const at = SkiDay.liftAt(L.p[mid], L.p[mid + 1], 40); assert.ok(at, 'on the lift'); assert.equal(at.n, L.n);
  assert.ok(at.s > 0 && at.s < at.len); assert.ok(Math.abs(at.v - at.len / (L.m * 60)) < 1e-6);
  assert.ok(Math.abs(at.eta - (at.len - at.s) / at.v) < 1e-6 && at.eta > 0);
  assert.ok(SkiDay.nearBottom(L.p[0], L.p[1])); assert.equal(SkiDay.liftAt(L.p[0] + 2000, L.p[1] + 2000, 40), null);
});
