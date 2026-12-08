// Ski days detection on the Verbier map: a synthetic lap on real lift and piste lines (Builder check, not an app file).
//   node source/regions/verbier-4-vallees/checks/skiday_lap.mjs
// Same method as source/regions/ski-arlberg/checks/skiday_lap.mjs (tests/strava synth pattern, skiday.js) with this area's data.json, hm.txt and
// region.json: walk to the Médran 2 gondola in Verbier, ride it, ski Route de Médran back to the village, walk to Funispace, ride it, ski Attelas, stop
// 30 min at the nearest hut (if the map has one near), then ride Médran 2 again and ski Combe. Expect 3 lifts, 3 runs (Route de Médran, Attelas,
// Combe) and, when a hut is near, a stop there.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('..', import.meta.url));
const SkiDay = require('../../../app/skiday.js');
const REG = JSON.parse(fs.readFileSync(here + 'region.json')), D = JSON.parse(fs.readFileSync(here + 'data.json'));
const G = D.grid, O = REG.origin, KX = 111320 * Math.cos(O.lat * Math.PI / 180), KY = 111190;
const hb = Buffer.from(fs.readFileSync(here + 'hm.txt', 'utf8').trim(), 'base64'), HM = new Uint16Array(hb.buffer, hb.byteOffset, hb.length / 2);
const DX = (G.x1 - G.x0) / (G.nx - 1), DZ = (G.y1 - G.y0) / (G.ny - 1);
const hAt = (x, z) => { let gx = (x - G.x0) / DX, gy = (G.y1 + z) / DZ; gx = Math.max(0, Math.min(G.nx - 1.0001, gx)); gy = Math.max(0, Math.min(G.ny - 1.0001, gy));
  const i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, k = j * G.nx + i, h = v => v / 10 + REG.hBase;
  return h(HM[k]) * (1 - fx) * (1 - fy) + h(HM[k + 1]) * fx * (1 - fy) + h(HM[k + G.nx]) * (1 - fx) * fy + h(HM[k + G.nx + 1]) * fx * fy; };
const xy = (la, lo) => [(lo - O.lon) * KX, -(la - O.lat) * KY], ll = (x, z) => [O.lat - z / KY, O.lon + x / KX];
const inside = (x, z) => x > G.x0 + 30 && x < G.x1 - 30 && -z > G.y0 + 30 && -z < G.y1 - 30;
SkiDay.init({ xy, inside, runs: D.runs, lifts: D.lifts, towns: D.towns, name: REG.resortName, elev: (x, z) => inside(x, z) ? hAt(x, z) : null,
  resort: Object.fromEntries(REG.subAreas.map(s => [s.name, s.resort])), venues: D.huts.map(h => ({ n: h.n, x: h.x, z: h.z, ap: !!h.ap })),
  clock: ms => { const d = new Date(ms + 3600e3); return { day: d.toISOString().slice(0, 10), h: d.getUTCHours() + d.getUTCMinutes() / 60 }; } });

let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, noise = m => (rnd() - .5) * 2 * m;
const pairs = p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
const lift = n => { const L = D.lifts.find(l => l.n === n); if (!L) throw new Error('no lift ' + n); return pairs(L.p); };
const run = (n, no) => { const ps = D.runs.filter(r => r.n === n && (no == null || r.no === no)).map(r => pairs(r.p));
  // chain the pieces top to bottom: start with the highest top, then the piece whose top is nearest the last bottom
  ps.sort((a, b) => hAt(...b[0]) - hAt(...a[0])); const out = [...ps.shift()];
  while (ps.length) { const e = out.at(-1); ps.sort((a, b) => Math.hypot(a[0][0] - e[0], a[0][1] - e[1]) - Math.hypot(b[0][0] - e[0], b[0][1] - e[1]));
    const n2 = ps[0]; if (Math.hypot(n2[0][0] - e[0], n2[0][1] - e[1]) > 60 || hAt(...n2[0]) > hAt(...e) + 10) break; out.push(...ps.shift()); }
  return out; };
function track(t0, start, legs) {
  const pts = []; let t = t0, [x, z] = start;
  const emit = () => { const [la, lo] = ll(x + noise(3), z + noise(3)); pts.push([Math.round(t), +la.toFixed(6), +lo.toFixed(6), Math.round(hAt(x, z) + noise(4)), 6, null]); };
  emit();
  for (const L of legs) {
    if (L.stay) { const e = L.every || 30; for (let s = e; s <= L.stay; s += e) { t += e; emit(); } continue; }
    for (const [tx, tz] of L.path || [L.to]) { const d = Math.hypot(tx - x, tz - z), e = L.every || 3, n = Math.max(1, Math.round(d / L.speed / e)), sx = x, sz = z;
      for (let i = 1; i <= n; i++) { t += d / L.speed / n; x = sx + (tx - sx) * i / n; z = sz + (tz - sz) * i / n; emit(); } }
  }
  return pts;
}
const sg = lift('Médran 2'), jx = lift('Funispace');
const rS = run('Route de Médran'), rJ = run('Attelas'), rB = run('Combe');
const T0 = Date.UTC(2027, 0, 14, 8, 0) / 1000;   // 09:00 Zurich
const lapLen = r => Math.round(r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0));
const jtop = jx.at(-1), hut = D.huts.map(h => ({ h, d: Math.hypot(h.x - jtop[0], h.z - jtop[1]) })).sort((a, b) => a.d - b.d)[0];
const useHut = hut && hut.d < 1500 ? hut.h : null;
const pts = track(T0, [sg[0][0] + 200, sg[0][1] - 120], [
  { to: sg[0], speed: 1.2, every: 5 }, { stay: 120, every: 20 },
  { path: sg, speed: 6, every: 4 }, { stay: 60, every: 20 },
  { to: rS[0], speed: 2, every: 4 }, { path: rS, speed: 9, every: 2 },
  { to: jx[0], speed: 1.5, every: 4 }, { stay: 60, every: 20 }, { path: jx, speed: 5, every: 4 },
  { to: rJ[0], speed: 2, every: 4 }, { path: rJ, speed: 9, every: 2 },
  ...(useHut ? [{ to: [useHut.x, useHut.z], speed: 1, every: 10 }, { stay: 1800, every: 60 }] : []),
  { to: sg[0], speed: 1.5, every: 5 }, { stay: 60, every: 20 }, { path: sg, speed: 6, every: 4 },
  { to: rB[0], speed: 2, every: 4 }, { path: rB, speed: 9, every: 2 },
  { stay: 120, every: 20 },
]);
const sum = SkiDay.summarize(pts);
console.log('run paths (m):', { 'Route de Médran': lapLen(rS), Attelas: lapLen(rJ), Combe: lapLen(rB) }, '· hut', useHut && useHut.n);
console.log('segments:', sum.S.map(s => `${s.k}:${s.t0 - T0}+${s.t1 - s.t0}${s.lift != null ? '/' + s.lift : ''}${s.n ? '/' + s.n : ''}`).join(' '));
console.log('lifts', sum.lifts, '· runs', sum.runs, '· vertical', sum.vertical, '· name', sum.name);
console.log('list:', JSON.stringify(sum.list.slice(0, 10)));
console.log('stops:', JSON.stringify(sum.stops.map(s => ({ place: s.place, kind: s.kind, min: Math.round((s.t1 - s.t0) / 60) }))));
const ok = sum.runs === 3 && sum.list.length === 3 && sum.list[0].name === 'Route de Médran' && sum.list[1].name === 'Attelas' && /Combe$/.test(sum.list[2].name) && sum.lifts >= 3 && (!useHut || sum.stops.some(s => s.place === useHut.n));
console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
