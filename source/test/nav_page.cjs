// Shared Playwright setup for the nav harness: opens the built page from the local server with three.js served from
// mobile/node_modules (no CDN) and returns the page once the map has loaded. The page fetches the ski area's files from
// regions/<slug>/ next to index.html (python3 source/pipeline/publish.py writes them), so serve the repo root over http.
// NAV_URL=<url> opens another page (e.g. ...index.html?region=<slug>); the routes below are Campiglio's.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');
const THREE = path.join(ROOT, 'mobile/node_modules/three/build/three.min.js');
// Use CHROME=<path>, else Playwright's own browser, else any headless shell already in the Playwright cache.
function exe() {
  if (process.env.CHROME) return process.env.CHROME;
  try { if (fs.existsSync(chromium.executablePath())) return undefined } catch (e) {}
  const c = path.join(require('os').homedir(), 'Library/Caches/ms-playwright');
  const d = fs.existsSync(c) ? fs.readdirSync(c).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse() : [];
  for (const n of d) { const f = path.join(c, n, 'chrome-headless-shell-mac-arm64/chrome-headless-shell'); if (fs.existsSync(f)) return f }
  return undefined;
}
async function openPage(url = process.env.NAV_URL || 'http://127.0.0.1:8773/index.html', opts = {}) {
  const b = await chromium.launch({ executablePath: exe(), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, ...(opts.ctx || {}) });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', e => errs.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await pg.route(/cdnjs\.cloudflare\.com\/.*three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(THREE, 'utf8') }));
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await pg.goto(url);
  try { await pg.waitForFunction(() => (window.skimap || window.campiglio) && window.__nav, null, { timeout: 90000 }) }
  catch (e) { console.error('page did not load:\n' + errs.join('\n')); await b.close(); throw e }
  return { b, ctx, pg, errs };
}
module.exports = { openPage, ROOT };
