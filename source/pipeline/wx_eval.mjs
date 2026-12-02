// Backtest helper for wx_backtest.py: runs source/app/wxpoint.js (the exact code the phone uses) on hourly temperature
// profiles and returns the predicted temperature at each station for each hour.
// stdin JSON: {pts:[{lat,lon,e}], t0 (ms), n, temps:[[per point, per hour]], opts:[{band, vz}], stations:[{lat,lon,alt}]}
// stdout JSON: {pred: [per opt: [per hour: [per station]]]}
import { createRequire } from 'node:module';
const W = createRequire(import.meta.url)('../app/wxpoint.js');
let raw = ''; for await (const c of process.stdin) raw += c;
const J = JSON.parse(raw), H = 3600e3;
const pred = J.opts.map(o => {
  const P = { v: 1, at: J.t0, opt: o, pts: J.pts, h: { t0: J.t0, n: J.n, t: J.temps } };
  return Array.from({ length: J.n }, (_, k) => J.stations.map(s => { const r = W.at(P, { lat: s.lat, lon: s.lon, alt: s.alt, t: J.t0 + k * H }); return r ? Math.round(r.t * 100) / 100 : null; }));
});
process.stdout.write(JSON.stringify({ pred }));
