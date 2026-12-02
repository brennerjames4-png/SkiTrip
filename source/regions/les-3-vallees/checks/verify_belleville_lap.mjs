// Verifier (agent G) Ski days lap on Les 3 Vallées' own map, different from the Builder's Courchevel lap: Val Thorens Péclet up, the
// run nearest its top down, Cime Caron up, Combe de Caron down, walk into Val Thorens, wait, then the skibus down the D 117
// (Route de Val Thorens, Boulevard du Sommet: about 530 m of descent by road at bus speed) to Les Menuires, Bruyères 1 up, 30 min at
// L'Antigel by its top, then the run nearest the top down. Expect 3 lifts, 3 runs, the hut stop, and the bus ride NOT counted as a run.
//   node source/regions/les-3-vallees/checks/verify_belleville_lap.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('..', import.meta.url));
const SkiDay = require('../../../app/skiday.js');
const REG = JSON.parse(fs.readFileSync(here + 'region.json')), D = JSON.parse(fs.readFileSync(here + 'data.json')), RD = JSON.parse(fs.readFileSync(here + 'roads.json'));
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
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, noise = m => (rnd() - .5) * 2 * m;
const pairs = p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
const lift = n => { const L = D.lifts.find(l => l.n === n); if (!L) throw new Error('no lift ' + n); return pairs(L.p); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// the longest named piece starting within 250 m of a point, in the given sub-area
const runFrom = (pt, area, notK) => { const c = D.runs.filter(r => r.n && r.a === area && (!notK || r.k !== 'K') && dist([r.p[0], r.p[1]], pt) < 250).sort((a, b) => b.L - a.L)[0]; if (!c) throw new Error('no run near'); return c; };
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
const pe = lift('Péclet'), cc = lift('Cime Caron'), b1 = lift('Bruyères 1');
const r1 = runFrom(pe.at(-1), 'Val Thorens', true), r2 = D.runs.filter(r => r.n === 'Combe de Caron').sort((a, b) => b.L - a.L)[0], r3 = runFrom(b1.at(-1), 'Les Menuires', true);
// road from Val Thorens down to Les Menuires: the D 117 pieces, ordered from the top (south) to Les Menuires (north)
const road = RD.roads.filter(r => /Route de Val Thorens|Boulevard du Sommet/.test(r.n)).map(r => r.p[0][0] > r.p.at(-1)[0] ? [...r.p].reverse() : r.p)
  .sort((a, b) => a[0][0] - b[0][0]).flat().map(([la, lo]) => xy(la, lo));
const hut = D.huts.filter(h => h.a === 'Les Menuires').map(h => ({ h, d: dist([h.x, h.z], b1.at(-1)) })).sort((a, b) => a.d - b.d)[0].h;   // L'Antigel, ~70 m from the top
const T0 = Date.UTC(2027, 0, 21, 8, 30) / 1000;   // Thu 21 Jan 09:30 Paris
const pts = track(T0, [pe[0][0] + 120, pe[0][1] + 60], [
  { to: pe[0], speed: 1.2, every: 5 }, { stay: 90, every: 20 }, { path: pe, speed: 6, every: 4 }, { stay: 60, every: 20 },
  { to: [r1.p[0], r1.p[1]], speed: 2, every: 4 }, { path: pairs(r1.p), speed: 9, every: 2 }, { stay: 60, every: 20 },
  { to: cc[0], speed: 1.5, every: 4 }, { stay: 90, every: 20 }, { path: cc, speed: 8, every: 4 }, { stay: 60, every: 20 },
  { to: [r2.p[0], r2.p[1]], speed: 2, every: 4 }, { path: pairs(r2.p), speed: 10, every: 2 },
  { to: road[0], speed: 1.2, every: 5 }, { stay: 420, every: 30 },            // walk to the bus stop, wait 7 min
  { path: road, speed: +(process.env.BUS_MS || 11), every: 8 }, { stay: 120, every: 20 },                // the skibus down the D 117
  { to: b1[0], speed: 1.2, every: 5 }, { stay: 60, every: 20 }, { path: b1, speed: 5, every: 4 }, { stay: 60, every: 20 },
  { to: [hut.x, hut.z], speed: 1, every: 10 }, { stay: 1800, every: 60 },
  { to: [r3.p[0], r3.p[1]], speed: 2, every: 4 }, { path: pairs(r3.p), speed: 9, every: 2 }, { stay: 300, every: 30 },
]);
const sum = SkiDay.summarize(pts);
const roadDrop = Math.round(hAt(...road[0]) - hAt(...road.at(-1))), roadLen = Math.round(road.slice(1).reduce((s, p, i) => s + dist(p, road[i]), 0));
console.log('runs used:', r1.n, '|', r2.n, '|', r3.n, '· hut:', hut.n, '· road', roadLen, 'm long,', roadDrop, 'm drop');
console.log('lifts', sum.lifts, '· runs', sum.runs, '· vertical', sum.vertical, '· name', sum.name);
console.log('list:', JSON.stringify(sum.list.map(r => ({ name: r.name, k: r.k, drop: r.drop, dist: r.dist }))));
console.log('stops:', JSON.stringify(sum.stops.map(s => ({ place: s.place, kind: s.kind, min: Math.round((s.t1 - s.t0) / 60) }))));
console.log('segments:', sum.S.map(s => `${s.k}:${s.t0 - T0}+${s.t1 - s.t0}${s.n ? '/' + s.n : ''}`).join(' '));
const names = sum.list.map(r => r.name);
const ok = sum.lifts === 3 && sum.runs === 3 && names[0].startsWith(r1.n) && names.some(n => n.startsWith('Combe de Caron')) && names.some(n => n.includes(r3.n)) && sum.stops.some(s => s.place === hut.n);
console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
