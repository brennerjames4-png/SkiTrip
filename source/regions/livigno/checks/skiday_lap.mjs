// Ski days detection on Livigno's own map: a synthetic lap on real lift and piste lines (Builder check, not an app file).
//   node source/regions/livigno/checks/skiday_lap.mjs
// Uses the tests/strava tools (synth.mjs track builder pattern, skiday.js) with Livigno's data.json, hm.txt and region.json:
// walk to the Mottolino gondola, ride it, ski run 3 Mottolino to the bottom, ride again, lunch at M'Eating Point, ski run 5
// Degli Amanti, then the town bus to San Rocco, Carosello 3000 I + II gondolas and run Centrale. Expect 4 lifts, 3 runs (Mottolino 3, Degli Amanti 5,
// Centrale) and the stop at M'Eating Point.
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
const gond = lift('Mottolino (HQ Gondola)'), r3 = run('Mottolino', 3), r5 = run('Degli Amanti', 5), c1 = lift('Carosello 3000 I'), c2 = lift('Carosello 3000 II'), ce = run('Centrale');
const hut = D.huts.find(h => h.n === "M'Eating Point");
const T0 = Date.UTC(2026, 11, 14, 8, 0) / 1000;   // 09:00 Rome
const lapLen = r => Math.round(r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0));
const pts = track(T0, [gond[0][0] + 250, gond[0][1] + 150], [
  { to: gond[0], speed: 1.2, every: 5 }, { stay: 120, every: 20 },
  { path: gond, speed: 5, every: 4 }, { stay: 90, every: 20 },
  { to: r3[0], speed: 2, every: 4 }, { path: r3, speed: 9, every: 2 },
  { to: gond[0], speed: 1.5, every: 5 }, { path: gond, speed: 5, every: 4 },
  { to: [hut.x, hut.z], speed: 1, every: 10 }, { stay: 2400, every: 60 },
  { to: r5[0], speed: 2, every: 4 }, { path: r5, speed: 8, every: 2 },
  { path: [xy(46.5382, 10.1360), xy(46.5300, 10.1290), xy(46.5245, 10.1268), c1[0]], speed: 9, every: 10 },   // bus along the valley floor to San Rocco
  { stay: 120, every: 20 }, { path: c1, speed: 5, every: 4 }, { stay: 150, every: 10 }, { path: c2, speed: 5, every: 4 }, { stay: 60, every: 20 },
  { to: ce[0], speed: 2, every: 4 }, { path: ce, speed: 9, every: 2 },   // Centrale from the Carosello 3000 top
]);
const sum = SkiDay.summarize(pts);
console.log('run paths (m):', { Mottolino: lapLen(r3), 'Degli Amanti': lapLen(r5), Centrale: lapLen(ce) });
console.log('segments:', sum.S.map(s => `${s.k}:${s.t0 - T0}+${s.t1 - s.t0}${s.lift != null ? '/' + s.lift : ''}${s.n ? '/' + s.n : ''}`).join(' '));
console.log('lifts', sum.lifts, '· runs', sum.runs, '· vertical', sum.vertical, '· name', sum.name);
console.log('list:', JSON.stringify(sum.list.slice(0, 10)));
console.log('stops:', JSON.stringify(sum.stops.map(s => ({ place: s.place, kind: s.kind, min: Math.round((s.t1 - s.t0) / 60) }))));
const ok = sum.lifts === 4 && sum.runs === 3 && sum.list.map(r => r.name).join() === 'Mottolino (3),Degli Amanti (5),Centrale' && sum.stops.some(s => s.place === "M'Eating Point");
console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
