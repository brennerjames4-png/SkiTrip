// iPhone-size screenshots of the slope overlay (Advanced Plus), for docs/next-update/screens/.
// Serve the repo root first:  python3 -m http.server 8793 --bind 127.0.0.1   (after python3 source/pipeline/publish.py)
// Then:  node tests/slope/shots.mjs [area ...]      (PORT=<port>, THREE_JS=<path to three r128 three.min.js>)
// The overlay is turned on through window.SlopeOverlay (as the Advanced Plus brief's toggle would); nothing in the app
// turns it on by itself.
import { chromium } from '../areas/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'docs/next-update/screens');
const PORT = process.env.PORT || 8793;
const THREE = [process.env.THREE_JS, path.join(ROOT, 'mobile/node_modules/three/build/three.min.js'),
  path.resolve(ROOT, '../../mobile/node_modules/three/build/three.min.js')].find(p => p && fs.existsSync(p));
const areas = process.argv.slice(2).length ? process.argv.slice(2) : ['campiglio-dolomiti', 'tignes-val-disere'];
// where to look from, per area: [tx, tz, r, th, ph] for the overview camera (st.orb)
const VIEW = {};
// the sample flag list: N, NE and E above 2,400 m (Campiglio tops out at 2,504 m, so 2,000 m there)
const FLAG = slug => [{ aspects: ['N', 'NE', 'E'], lower: slug === 'campiglio-dolomiti' ? 2000 : 2400, upper: null }];

const b = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
if (THREE) await ctx.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE), contentType: 'application/javascript' }));
await ctx.route('**/fonts.g*/**', r => r.abort());
// daylight: the map's sun follows the clock, so fix it at 11:00 on 15 January (timers keep running)
await ctx.clock.setFixedTime(new Date(process.env.AT || '2027-01-15T10:00:00Z'));
const errs = [];
for (const slug of areas) {
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errs.push(slug + ': ' + e));
  await pg.goto(`http://127.0.0.1:${PORT}/index.html?region=${slug}`);
  await pg.waitForFunction(() => document.getElementById('load').classList.contains('hide'), null, { timeout: 120000 });
  await pg.evaluate(() => { const g = document.getElementById('gSki'); if (g) g.click(); const h = document.getElementById('hClose'); if (h) h.click(); });
  await pg.waitForTimeout(800);
  const v = process.env.VIEW ? JSON.parse(process.env.VIEW) : VIEW[slug];
  if (v) await pg.evaluate(v => { const o = window.skimap.st.orb; [o.tx, o.tz, o.r, o.th, o.ph] = v; window.skimap.invalidate(300); }, v);
  console.log(slug, 'camera', JSON.stringify(await pg.evaluate(() => { const o = window.skimap.st.orb; return [o.tx, o.tz, o.r, o.th, o.ph].map(x => Math.round(x * 100) / 100); })));
  await pg.waitForTimeout(800);
  const avail = await pg.evaluate(() => window.SlopeOverlay.available());
  if (!avail) { console.log(slug, 'no slope file'); await pg.close(); continue; }
  await pg.evaluate(() => window.SlopeOverlay.set(true));
  await pg.waitForTimeout(1200);
  await pg.screenshot({ path: path.join(OUT, `b-overlay-${slug}.jpg`), quality: 80 });
  const n = await pg.evaluate(f => window.SlopeOverlay.flag(f), FLAG(slug));
  await pg.waitForTimeout(1200);
  await pg.screenshot({ path: path.join(OUT, `b-overlay-${slug}-flagged.jpg`), quality: 80 });
  console.log(slug, 'overlay on; flagged cells', JSON.stringify(FLAG(slug)), n);
  await pg.close();
}
await b.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
