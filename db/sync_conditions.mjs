// Copies source/app/snowrules.js + source/app/avalanche.js, and every area's region.json `avalanche` (bulletin source and
// region IDs) with its weather sample points, into db/api/index.mjs between its "conditions" markers (the trip API is one
// dependency-free file, so it carries its own copy; the same idea as db/sync_wx.mjs).
// Usage: node db/sync_conditions.mjs [--check]  (--check: exit 1 if out of date)
import fs from 'node:fs';
const api = new URL('./api/index.mjs', import.meta.url), app = new URL('../source/app/', import.meta.url), regs = new URL('../source/regions/', import.meta.url);
const A = '// ---- conditions (copy of source/app/snowrules.js + avalanche.js + region.json avalanche: edit those, then run `node db/sync_conditions.mjs`) ----\n', B = '// ---- end conditions ----';
const s = fs.readFileSync(api, 'utf8'), i = s.indexOf(A), j = s.indexOf(B);
if (i < 0 || j < i) { console.error('conditions markers not found in db/api/index.mjs'); process.exit(2); }
const strip = f => fs.readFileSync(new URL(f, app), 'utf8').replace(/\nif\(typeof module!=='undefined'\)module\.exports=\w+;\n?$/, '\n');
const areas = {};
for (const slug of fs.readdirSync(regs).sort()) {
  const f = new URL(slug + '/region.json', regs);
  if (!fs.existsSync(f)) continue;
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (!r.avalanche || !Array.isArray(r.avalanche.regionIds) || !r.avalanche.regionIds.length || !r.weather || !Array.isArray(r.weather.points)) continue;
  // checks (fail the sync, never a silently broken area): a time zone, known source keys, every region ID owned by a listed source
  const Av = (await import('../source/app/avalanche.js')).default, src = Av.srcList(r.avalanche.source);
  if (!r.tz) throw new Error(`${slug}: region.json has no tz`);
  for (const k of src) if (!Object.hasOwn(Av.SOURCES, k)) throw new Error(`${slug}: unknown avalanche source ${k}`);
  for (const id of r.avalanche.regionIds) if (!Av.sourceFor(r.avalanche, id)) throw new Error(`${slug}: region ${id} is owned by none of ${src.join(', ')}`);
  areas[slug] = { slug, tz: r.tz, lat: r.origin.lat, lon: r.origin.lon, avalanche: { source: r.avalanche.source, regionIds: r.avalanche.regionIds },
    model: r.weather.model || 'best_match', points: r.weather.points.map(p => ({ lat: p.lat, lon: p.lon, elev: p.elev })) };
}
const body = strip('snowrules.js') + strip('avalanche.js')
  + '// conditions per area (region.json avalanche + weather points; tree line from SnowRules.TREELINE)\nconst COND_AREAS = ' + JSON.stringify(areas) + ';\n'
  + 'for (const a of Object.values(COND_AREAS)) a.treeline = SnowRules.TREELINE[a.slug] || 2000;\n';
const out = s.slice(0, i + A.length) + body + s.slice(j);
if (process.argv.includes('--check')) { if (out !== s) { console.error('db/api/index.mjs: conditions copy is out of date (run node db/sync_conditions.mjs)'); process.exit(1); } console.log('conditions copy is up to date'); }
else { fs.writeFileSync(api, out); console.log(out === s ? 'already up to date' : 'updated db/api/index.mjs'); }
