// A synthetic ski area and ski day for the detection tests. No network, no browser.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const SkiDay = require('../../source/app/skiday.js');
// The synthetic area sits on Campiglio's origin and uses its sub-area names and resort titles (region.json).
const REG = require('../../source/regions/campiglio-dolomiti/region.json'), O = REG.origin;
export const RESORT = Object.fromEntries(REG.subAreas.filter(s => s.resort).map(s => [s.name, s.resort]));

// Same projection as the map (template.html LL()), and its inverse for generating points.
export const xy = (la, lo) => [(lo - O.lon) * REG.kx, -(la - O.lat) * REG.ky];
export const ll = (x, z) => [O.lat - z / REG.ky, O.lon + x / REG.kx];
// Hillside rising to the north (negative z): 1000 m at z=0, +0.35 m per metre north.
export const elev = (x, z) => 1000 + Math.max(0, -z) * 0.35;
const zig = []; for (let k = 0; k <= 20; k++) zig.push(k % 2 ? 260 : 140, -2000 + k * 100);
export const GEO = {
  xy, elev, inside: (x, z) => Math.abs(x) < 5000 && z > -6000 && z < 3000,
  lifts: [{ n: 'Test Express', a: 'Spinale', p: [0, 0, 0, -1000, 0, -2000] }],
  runs: [{ n: 'Test Run', a: 'Spinale', p: zig }, { n: 'Pinzolo Run', a: 'Pinzolo', p: [-3000, -2000, -3000, 0] }],
  towns: [{ n: 'Testville', k: 'town', x: 0, z: 400 }], resort: RESORT, name: REG.resortName,
};
SkiDay.init(GEO);

// Seeded noise so the test is repeatable.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const noise = m => (rnd() - .5) * 2 * m;
export function reseed(s) { seed = s; }

// Build a track from legs: {to:[x,z], speed, every} moves, {stay: seconds, every} waits, {path:[[x,z],...], speed} follows a path.
export function track(t0, start, legs, { gpsAlt = true, acc = 6 } = {}) {
  const pts = []; let t = t0, [x, z] = start;
  const emit = () => { const [la, lo] = ll(x + noise(3), z + noise(3)); pts.push([Math.round(t), +la.toFixed(6), +lo.toFixed(6), gpsAlt ? Math.round(elev(x, z) + noise(4)) : null, acc, null]); };
  emit();
  for (const L of legs) {
    if (L.stay) { const e = L.every || 30; for (let s = e; s <= L.stay; s += e) { t += e; emit(); } continue; }
    const way = L.path || [L.to];
    for (const [tx, tz] of way) {
      const d = Math.hypot(tx - x, tz - z), e = L.every || 3, n = Math.max(1, Math.round(d / L.speed / e));
      const sx = x, sz = z; for (let i = 1; i <= n; i++) { t += d / L.speed / n; x = sx + (tx - sx) * i / n; z = sz + (tz - sz) * i / n; emit(); }
    }
  }
  return pts;
}
export const runPath = (() => { const p = []; for (let k = 0; k <= 20; k++) p.push([k % 2 ? 255 : 145, -2000 + k * 100]); return p; })();

// 14 Dec 2026, Italy is UTC+1 in winter.
export const T0 = Date.UTC(2026, 11, 14, 7, 50) / 1000;   // 08:50 local
export const clock = ms => { const d = new Date(ms + 3600e3); return { day: d.toISOString().slice(0, 10), h: d.getUTCHours() + d.getUTCMinutes() / 60 }; };

// Walk through town to the lift, ride up, ski down, ride up, long hut stop, ski down with a short stop, walk into town, sit.
export function skiDay() {
  return track(T0, [0, 900], [
    { to: [0, 10], speed: 1.2, every: 5 },          // walk through town to the lift (~12 min)
    { stay: 180, every: 20 },                        // queue
    { to: [0, -2000], speed: 5, every: 4 },          // lift 1 (400 s, +700 m)
    { stay: 120, every: 20 },                        // at the top
    { to: [145, -2000], speed: 2, every: 4 },
    { path: runPath, speed: 9, every: 2 },   // run 1 (−700 m)
    { to: [0, 0], speed: 2, every: 4 },
    { to: [0, -2000], speed: 5, every: 4 },          // lift 2
    { to: [300, -2010], speed: 1, every: 10 },       // walk to the hut
    { stay: 1800, every: 60 },                       // lunch at the hut (30 min)
    { to: [145, -2000], speed: 2, every: 4 },
    { path: runPath.slice(0, 11), speed: 9, every: 2 },  // run 2, first half
    { stay: 60, every: 10 },                         // short stop on the piste
    { path: runPath.slice(11), speed: 9, every: 2 },     // run 2, second half
    { to: [0, 500], speed: 1.2, every: 5 },          // walk into town
    { stay: 7200, every: 60 },                       // après in town, 2 h
  ]);
}
