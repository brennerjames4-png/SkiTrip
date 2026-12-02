// Verifier (card G): Ski days detection on Tignes–Val d'Isère's own lift and piste lines, with the tests/strava method
// (tests/strava/realdata.mjs laps(): ride the lift at 5 m/s, wait at the top, ski the longest piste that starts within
// 150 m of the top at 10 m/s, walk back), on lifts of both resorts and every lift type, plus the recorder start.
// Run (worktree root): node source/regions/tignes-val-disere/checks/verify_skiday.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const RD = new URL('../', import.meta.url);
const D = JSON.parse(fs.readFileSync(new URL('data.json', RD))), REG = JSON.parse(fs.readFileSync(new URL('region.json', RD))), O = REG.origin, G = D.grid;
const KX = REG.kx || 111320 * Math.cos(O.lat * Math.PI / 180), KY = REG.ky || 111190;   // as template.html
const ll = (x, z) => [O.lat - z / KY, O.lon + x / KX], xy = (la, lo) => [(lo - O.lon) * KX, -(la - O.lat) * KY];
const resort = Object.fromEntries(REG.subAreas.filter(s => s.resort).map(s => [s.name, s.resort]));
const GEO = { xy, inside: (x, z) => x > G.x0 + 30 && x < G.x1 - 30 && -z > G.y0 + 30 && -z < G.y1 - 30, runs: D.runs, lifts: D.lifts, towns: D.towns, elev: () => null, resort, name: REG.resortName };
const SkiDay = createRequire(import.meta.url)('../../../app/skiday.js'); SkiDay.init(GEO);
const len = p => { let s = 0; for (let k = 2; k < p.length; k += 2) s += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]); return s; };
function laps(t0, n, name) {
  const L = D.lifts.find(l => l.n === name), top = [L.p.at(-2), L.p.at(-1)];
  const run = D.runs.filter(r => r.n && Math.hypot(r.p[0] - top[0], r.p[1] - top[1]) < 150).sort((a, b) => len(b.p) - len(a.p))[0];
  const pts = []; let t = t0;
  const go = (P, speed, e0, e1, every) => { const tot = len(P); let done = 0;
    for (let k = 2; k < P.length; k += 2) { const ax = P[k - 2], az = P[k - 1], bx = P[k], bz = P[k + 1], d = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(d / speed / every));
      for (let i = 1; i <= m; i++) { t += d / speed / m; done += d / m; const x = ax + (bx - ax) * i / m, z = az + (bz - az) * i / m, [la, lo] = ll(x, z);
        pts.push([Math.round(t), +la.toFixed(6), +lo.toFixed(6), Math.round(e0 + (e1 - e0) * done / tot), 5, null]); } } };
  const stay = (x, z, e, s) => { for (let i = 0; i < s; i += 20) { t += 20; const [la, lo] = ll(x + (i % 3), z); pts.push([Math.round(t), +la.toFixed(6), +lo.toFixed(6), e, 5, null]); } };
  const e1 = run ? Math.max(L.zb - 50, L.zt - Math.max(200, L.zt - L.zb) * .95) : L.zb;
  for (let i = 0; i < n; i++) { stay(L.p[0], L.p[1], L.zb, 120); go(L.p, 5, L.zb, L.zt, 4); stay(top[0], top[1], L.zt, 120);
    if (run) { go(run.p, 10, L.zt, e1, 2); go([run.p.at(-2), run.p.at(-1), L.p[0], L.p[1]], 1.2, L.zb + 20, L.zb, 5); } }
  return { pts, run: run && run.n, L };
}
const t0 = Date.UTC(2026, 11, 2, 9) / 1000;
let fail = 0;
for (const name of ["L'Olympique", 'Palafour', 'Tovière', 'Solaise', 'Le Fornet', 'Funiculaire Perce-Neige', 'Funival', 'Aiguille Percée', 'Signal', 'Cascade']) {
  const { pts, run, L } = laps(t0, 2, name); const s = SkiDay.summarize(pts);
  const ok = s.lifts === 2 && s.runs === 2;
  if (!ok) fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} (${L.t}, ${L.a}) + run "${run}": lifts ${s.lifts}, runs ${s.runs}, vertical ${Math.round(s.vertical)} m, title "${s.name}" | ${s.S.map(g => g.k + (g.n ? ':' + g.n : '')).join(' ')}`);
}
const R = SkiDay.recorder(ms => { const d = new Date(ms + 3600e3); return { day: d.toISOString().slice(0, 10), h: d.getUTCHours() + d.getUTCMinutes() / 60 }; });
let started = false; for (const p of laps(t0, 1, 'Tovière').pts) if (R.point(p) === 'start') started = true;
console.log(`${started && R.s.mode === 'recording' ? 'PASS' : 'FAIL'} recorder starts on the first lift ride (Tovière): mode ${R.s.mode}`);
if (!started) fail++;
console.log(fail ? `verify_skiday: ${fail} FAILED` : 'verify_skiday: all passed');
process.exit(fail ? 1 : 0);
