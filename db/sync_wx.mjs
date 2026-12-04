// Copies source/app/wxpoint.js and every area's region.json `weather` (sample points, model) into db/api/index.mjs
// between its "wxpoint.js" markers (the trip API is one dependency-free file, so it carries its own copy).
// Usage: node db/sync_wx.mjs [--check]  (--check: exit 1 if out of date)
import fs from 'node:fs';
const api = new URL('./api/index.mjs', import.meta.url), src = new URL('../source/app/wxpoint.js', import.meta.url), regs = new URL('../source/regions/', import.meta.url);
const A = '// ---- wxpoint.js (copy of source/app/wxpoint.js + region.json weather: edit those, then run `node db/sync_wx.mjs`) ----\n', B = '// ---- end wxpoint.js ----';
const s = fs.readFileSync(api, 'utf8'), i = s.indexOf(A), j = s.indexOf(B);
if (i < 0 || j < i) { console.error('markers not found in db/api/index.mjs'); process.exit(2); }
const areas = {};
for (const slug of fs.readdirSync(regs).sort()) {
  const f = new URL(slug + '/region.json', regs);
  if (!fs.existsSync(f)) continue;
  const w = JSON.parse(fs.readFileSync(f, 'utf8')).weather;
  if (!w || !Array.isArray(w.points) || !w.points.length) continue;
  areas[slug] = { slug, model: w.model || 'best_match', ...(w.band != null ? { band: w.band } : {}), ...(w.vz != null ? { vz: w.vz } : {}),
    points: w.points.map(p => ({ name: p.name, role: p.role, lat: p.lat, lon: p.lon, elev: p.elev })) };
}
const body = fs.readFileSync(src, 'utf8').replace("if(typeof module!=='undefined')module.exports=WxPoint;\n", '')
  + '// weather sample points per area (region.json weather.points)\nconst WX_AREAS = ' + JSON.stringify(areas) + ';\n';
const out = s.slice(0, i + A.length) + body + s.slice(j);
if (process.argv.includes('--check')) { if (out !== s) { console.error('db/api/index.mjs: wxpoint.js / weather areas copy is out of date'); process.exit(1); } console.log('wxpoint.js copy is up to date'); }
else { fs.writeFileSync(api, out); console.log(out === s ? 'already up to date' : 'updated db/api/index.mjs'); }
