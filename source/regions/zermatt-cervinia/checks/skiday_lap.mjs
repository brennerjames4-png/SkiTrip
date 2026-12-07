// Ski days detection on Zermatt-Cervinia's own map: a synthetic lap on real lift and piste lines (Builder check, not an app file).
//   node source/regions/zermatt-cervinia/checks/skiday_lap.mjs
// Same method as source/regions/ski-arlberg/checks/skiday_lap.mjs (tests/strava synth pattern, skiday.js) with this area's data.json, hm.txt
// and region.json. The script rides LIFT1 (Zermatt side), skis the longest named run from its top, then rides the lift whose bottom is nearest that run's end
// and skis the longest named run from that lift's top (all picked from the data). Walk to lift 1, ride it, ski its run, 40 min at the nearest hut, ride
// lift 2, ski its run. Expect 2 lifts, 2 runs (the two picked names) and a stop at that hut. Times are Zurich winter time (UTC+1).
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
  let altAt = null;   // on a cable the GPS altitude follows the line between the stations, not the ground a long span flies over
  const emit = () => { const [la, lo] = ll(x + noise(3), z + noise(3)); pts.push([Math.round(t), +la.toFixed(6), +lo.toFixed(6), Math.round((altAt ? altAt() : hAt(x, z)) + noise(4)), 6, null]); };
  emit();
  for (const L of legs) {
    if (L.stay) { const e = L.every || 30; for (let s = e; s <= L.stay; s += e) { t += e; emit(); } continue; }
    if (L.cable) { const P = L.path, h0 = hAt(...P[0]), h1 = hAt(...P.at(-1)), tot = P.slice(1).reduce((q, p, i) => q + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0); let done = 0, px = x, pz = z;
      altAt = () => { done += Math.hypot(x - px, z - pz); px = x; pz = z; return h0 + (h1 - h0) * Math.min(1, done / tot); }; }
    for (const [tx, tz] of L.path || [L.to]) { const d = Math.hypot(tx - x, tz - z), e = L.every || 3, n = Math.max(1, Math.round(d / L.speed / e)), sx = x, sz = z;
      for (let i = 1; i <= n; i++) { t += d / L.speed / n; x = sx + (tx - sx) * i / n; z = sz + (tz - sz) * i / n; emit(); } }
    altAt = null;
  }
  return pts;
}
const best = (top, minDrop, not) => { let b = null;   // the longest named run whose chain starts within 200 m of `top` and drops at least minDrop metres
  for (const n of [...new Set(D.runs.filter(r => r.n).map(r => r.n))]) { if (n === not) continue; let r; try { r = run(n); } catch (e) { continue; }
    if (r.length < 4 || Math.hypot(r[0][0] - top[0], r[0][1] - top[1]) > 200 || hAt(...r[0]) - hAt(...r.at(-1)) < minDrop) continue;
    const len = r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0); if (!b || len > b.len) b = { n, r, len }; }
  return b; };
const LIFT1 = process.env.LIFT1 || 'Sunnegga-Blauherd', l1 = lift(LIFT1), a = best(l1.at(-1), 150);
if (!a) { console.log('FAIL: no run found from the top of LIFT1'); process.exit(1); }
// the second lift: the one whose bottom is nearest the end of the first run (within 500 m), not LIFT1; its run from its top
const end = a.r.at(-1), cand = D.lifts.filter(L => L.n !== LIFT1 && (!process.env.LIFT2 || L.n === process.env.LIFT2) && Math.hypot(L.p[0] - end[0], L.p[1] - end[1]) < (+process.env.NEAR || 1500) && L.zt - L.zb > 150)
  .map(L => ({ L, b: best(pairs(L.p).at(-1), 100, a.n) })).filter(c => c.b).sort((p, q) => q.b.len - p.b.len)[0];
if (!cand) { console.log('FAIL: no second lift with a run near the end of', a.n); process.exit(1); }
const l2 = pairs(cand.L.p), b = cand.b;
// the hut nearest the end of the first run
const hut = [...D.huts].sort((p, q) => Math.hypot(p.x - a.r.at(-1)[0], p.z - a.r.at(-1)[1]) - Math.hypot(q.x - a.r.at(-1)[0], q.z - a.r.at(-1)[1]))[0];
const T0 = Date.UTC(2027, 0, 14, 8, 0) / 1000;   // 09:00 Zurich
const pts = track(T0, [l1[0][0] + 150, l1[0][1] - 100], [
  { to: l1[0], speed: 1.2, every: 5 }, { stay: 120, every: 20 },
  { path: l1, speed: 5, every: 4, cable: true }, { stay: 60, every: 20 },
  { to: a.r[0], speed: 2, every: 4 }, { path: a.r, speed: 9, every: 2 },
  { to: [hut.x, hut.z], speed: 1, every: 10 }, { stay: 2400, every: 60 },
  { to: l2[0], speed: 0.9, every: 5 }, { stay: 60, every: 20 }, { path: l2, speed: 5, every: 4, cable: true },
  { to: b.r[0], speed: 2, every: 4 }, { path: b.r, speed: 9, every: 2 },
  { stay: 300, every: 30 },
]);
const sum = SkiDay.summarize(pts);
if (process.env.DEBUG_T) { const [a0, a1] = process.env.DEBUG_T.split(',').map(Number); for (const q of pts) if (q[0] - T0 >= a0 && q[0] - T0 <= a1) console.log('pt', q[0] - T0, q[1], q[2], q[3]); }
console.log('picked: lift', LIFT1, '+ run', a.n, Math.round(a.len) + ' m; lift', cand.L.n, '+ run', b.n, Math.round(b.len) + ' m; hut', hut.n);
console.log('segments:', sum.S.map(s => `${s.k}:${s.t0 - T0}+${s.t1 - s.t0}${s.lift != null ? '/' + s.lift : ''}${s.n ? '/' + s.n : ''}`).join(' '));
console.log('lifts', sum.lifts, '· runs', sum.runs, '· vertical', sum.vertical, '· name', sum.name);
console.log('list:', JSON.stringify(sum.list.slice(0, 10)));
console.log('stops:', JSON.stringify(sum.stops.map(s => ({ place: s.place, kind: s.kind, min: Math.round((s.t1 - s.t0) / 60) }))));
const names = sum.list.map(r => r.name).join(), ok = sum.lifts === 2 && sum.runs === 2 && names.includes(a.n) && names.includes(b.n) && sum.stops.some(s => s.place === hut.n);
console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
