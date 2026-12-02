// Laps on the real map data (Campiglio's region folder): a real lift up, a real piste down that starts near its top.
import fs from 'node:fs';
const RD = new URL('../../source/regions/campiglio-dolomiti/', import.meta.url);
const D = JSON.parse(fs.readFileSync(new URL('data.json', RD))), REG = JSON.parse(fs.readFileSync(new URL('region.json', RD))), O = REG.origin;
export const G = D.grid;
export const ll = (x, z) => [O.lat - z / REG.ky, O.lon + x / REG.kx];
export const xy = (la, lo) => [(lo - O.lon) * REG.kx, -(la - O.lat) * REG.ky];
const resort = Object.fromEntries(REG.subAreas.filter(s => s.resort).map(s => [s.name, s.resort]));
export const GEO = { xy, inside: (x, z) => x > G.x0 + 30 && x < G.x1 - 30 && -z > G.y0 + 30 && -z < G.y1 - 30, runs: D.runs, lifts: D.lifts, towns: D.towns, elev: () => null, resort, name: REG.resortName };

const len = p => { let s = 0; for (let k = 2; k < p.length; k += 2) s += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]); return s; };
// A chairlift/gondola climbing 300 m+ and the longest piste that starts within 150 m of its top station.
export function lap(name = '5 Laghi') {
  const L = D.lifts.find(l => l.n === name); const top = [L.p.at(-2), L.p.at(-1)];
  const run = D.runs.filter(r => Math.hypot(r.p[0] - top[0], r.p[1] - top[1]) < 150).sort((a, b) => len(b.p) - len(a.p))[0];
  return { L, run };
}
// Points [t, lat, lon, alt, acc, speed]: ride the lift at 5 m/s, wait at the top, ski the piste at 10 m/s, walk back to the lift.
export function laps(t0, n = 2, name = '5 Laghi') {
  const { L, run } = lap(name), pts = []; let t = t0;
  const go = (P, speed, e0, e1, every) => {
    const tot = len(P); let done = 0;
    for (let k = 2; k < P.length; k += 2) {
      const ax = P[k - 2], az = P[k - 1], bx = P[k], bz = P[k + 1], d = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(d / speed / every));
      for (let i = 1; i <= m; i++) { t += d / speed / m; done += d / m; const x = ax + (bx - ax) * i / m, z = az + (bz - az) * i / m, [la, lo] = ll(x, z);
        pts.push([Math.round(t), +la.toFixed(6), +lo.toFixed(6), Math.round(e0 + (e1 - e0) * done / tot), 5, null]); }
    }
  };
  const stay = (x, z, e, s) => { for (let i = 0; i < s; i += 20) { t += 20; const [la, lo] = ll(x + (i % 3), z); pts.push([Math.round(t), +la.toFixed(6), +lo.toFixed(6), e, 5, null]); } };
  for (let i = 0; i < n; i++) {
    stay(L.p[0], L.p[1], L.zb, 120);
    go(L.p, 5, L.zb, L.zt, 4);
    stay(L.p.at(-2), L.p.at(-1), L.zt, 120);
    go(run.p, 10, L.zt, L.zt - Math.max(200, L.zt - L.zb) * .95, 2);
    go([run.p.at(-2), run.p.at(-1), L.p[0], L.p[1]], 1.2, L.zb + 20, L.zb, 5);
  }
  return pts;
}
