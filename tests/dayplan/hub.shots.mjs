// Screenshots of the profile hub, the search-only chip row and the gear question, for the owner (not a check).
// iPhone size (390x844) and desktop (1440x900), signed in on the local group harness (tests/groups/dev-api.sh, ?as=user-a)
// and signed out. Needs what tests/dayplan/ui.check.mjs needs.   Run: OUT=docs/profile-hub node tests/dayplan/hub.shots.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('../areas/node_modules/playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const OUT = path.resolve(ROOT, process.env.OUT || 'docs/profile-hub');
const PORT = +(process.env.DEV_PORT || 8798), BASE = `http://127.0.0.1:${PORT}/`;
const THREE = fs.readFileSync(path.join(ROOT, 'mobile/node_modules/three/build/three.min.js'), 'utf8');
const FIXED = Date.parse('2027-01-20T07:50:00Z');
if (await fetch(BASE + 'regions/catalogue.json').then(r => r.ok, () => false)) throw new Error(`port ${PORT} is in use: set DEV_PORT`);
const dev = spawn('sh', [path.join(ROOT, 'tests/groups/dev-api.sh')], { env: { ...process.env, DEV_PORT: String(PORT), PG_TEST_PORT: String(PORT + 45600) }, stdio: 'ignore', detached: true });
const stopDev = () => { try { process.kill(-dev.pid, 'SIGTERM') } catch (e) {} };
process.on('exit', stopDev);
for (let i = 0; ; i++) { try { if ((await fetch(BASE + 'regions/catalogue.json')).ok) break } catch (e) {} if (i > 120) throw new Error('dev-api did not start'); await new Promise(r => setTimeout(r, 500)); }
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open({ phone = true, as = null, ls = {} } = {}) {
  const ctx = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' } : { viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  await ctx.addInitScript(kv => { try { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); } catch (e) {} }, { urc_units: JSON.stringify({ t: 'c', d: 'm' }), ...ls });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => /three(\.min)?\.js/.test(r.request().url()) ? r.fulfill({ contentType: 'application/javascript', body: THREE }) : r.abort());
  const page = await ctx.newPage(); await page.clock.setFixedTime(FIXED);
  page.on('pageerror', e => console.log('page error', String(e)));
  await page.goto(BASE + '?region=campiglio-dolomiti' + (as ? '&as=' + as : ''));
  await page.waitForFunction(() => window.__dpui && window.skimap, null, { timeout: 180000 });
  await page.waitForTimeout(2500);
  return { ctx, page };
}
const shot = async (page, name) => { await page.waitForTimeout(700); await page.screenshot({ path: path.join(OUT, name), type: 'jpeg', quality: 78 }); console.log('saved', name); };
const hub = async page => { await page.click('#sMe'); await page.waitForSelector('#meDay', { state: 'visible' }); await page.waitForFunction(() => !document.getElementById('meEdit').disabled, null, { timeout: 20000 }); };
try {
  { // phone, signed in
    const { ctx, page } = await open({ as: 'user-a', ls: { urc_skill: 'intermediate', urc_gear: 'board' } });
    await shot(page, '01-phone-map-chips.jpg');
    await hub(page); await shot(page, '02-phone-profile-hub.jpg');
    await page.click('#meEdit'); await page.waitForSelector('#aName'); await shot(page, '03-phone-edit-profile.jpg');
    await page.click('#pBackG'); await page.waitForSelector('#meDay', { state: 'visible' });
    await page.click('#meDay'); await page.waitForSelector('#dpScr');
    for (let i = 0; i < 6 && await page.evaluate(() => document.getElementById('dpScr').dataset.k) !== 'gear'; i++) await page.click('#dpNext');
    await shot(page, '04-phone-dayplan-gear-preselected.jpg');
    await ctx.close();
  }
  { // phone, signed out
    const { ctx, page } = await open({ ls: { urc_skill: 'advanced' } });
    await hub(page); await shot(page, '05-phone-profile-hub-signed-out.jpg');
    await page.click('#meEdit'); await page.waitForSelector('#planp [data-g]'); await shot(page, '06-phone-preferences-signed-out.jpg');
    await ctx.close();
  }
  { // desktop, signed in
    const { ctx, page } = await open({ phone: false, as: 'user-a', ls: { urc_skill: 'intermediate' } });
    await shot(page, '07-desktop-map-chips.jpg');
    await hub(page); await shot(page, '08-desktop-profile-hub.jpg');
    await ctx.close();
  }
} finally { await browser.close(); stopDev(); }
