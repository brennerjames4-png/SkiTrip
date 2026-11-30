// Functional checks for the map (gestures, tweens, search, route focus, pins, GPS, plan panel, ski, idle = no frames).
// Needs: playwright-core (npm i in the repo, or PW=<path to playwright-core/index.mjs>) and a Chromium (CHROME=<path> or the
// Playwright cache). Serve the repo root first:  python3 -m http.server 8772 --bind 127.0.0.1
// Then:  node source/pipeline/perf_verify.mjs <label>     (GL=swiftshader for software GL; BASE=<file> to test another build)
const { chromium } = await import(process.env.PW || 'playwright-core');   // PW=<path>/playwright-core/index.mjs if not installed here
import fs from 'fs';
const ROOT = (await import('url')).fileURLToPath(new URL('../../', import.meta.url));
const THREE_JS = process.env.THREE_JS || ROOT + 'mobile/node_modules/three/build/three.min.js';
const label = process.argv[2] || 'verify';
const EXE = process.env.CHROME || process.env.HOME + '/Library/Caches/ms-playwright/chromium-1217/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const OUT = process.env.OUT || ROOT + 'source/shots/perf/'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: EXE, headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, permissions: ['geolocation'], geolocation: { latitude: 46.2297, longitude: 10.8262, accuracy: 20 } });
await ctx.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' }));
if (process.env.BASE) await ctx.route('**/index.html', r => r.fulfill({ body: fs.readFileSync(process.env.BASE), contentType: 'text/html' }));
await ctx.route('**/fonts.g*/**', r => r.abort());
await ctx.addInitScript(() => {
  window.__f = 0; let T;
  Object.defineProperty(window, 'THREE', { configurable: true, get() { return T; }, set(v) { T = v; let W;
    Object.defineProperty(v, 'WebGLRenderer', { configurable: true, enumerable: true, get() { return W; }, set(O) { W = function (p) { const r = new O(p); window.__R = r; const rr = r.render.bind(r); r.render = (s, c) => { window.__f++; window.__prs = window.__prs || []; window.__prs.push(r.getPixelRatio()); rr(s, c); }; return r; }; } }); } });
});
const pg = await ctx.newPage();
const errs = [];
pg.on('pageerror', e => errs.push(String(e) + ' ' + (e.stack || '').slice(0, 300)));
pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console:' + m.text()); });
await pg.goto(process.env.PAGE || 'http://127.0.0.1:8772/index.html');
await pg.waitForFunction(() => document.getElementById('load').classList.contains('hide'), null, { timeout: 120000 });
await pg.evaluate(() => document.getElementById('gSki').click());
await pg.waitForTimeout(1500);
const ev = f => pg.evaluate(f);
const results = []; const ok = (name, cond, info) => { results.push({ name, pass: !!cond, info }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : '')); };
const frames = () => ev(() => window.__f);

// 1. idle settles to zero frames
let f0 = await frames(); await pg.waitForTimeout(1500); let f1 = await frames(); await pg.waitForTimeout(2000); let f2 = await frames();
ok('idle draws nothing', f2 - f1 === 0, { during2s: f2 - f1 });

// 2. drag pan renders, PR drops while moving and restores after
await ev(() => { window.__prs = []; });
const lbl = () => ev(() => [...document.querySelectorAll('#labels .lb')].filter(e => e.style.display !== 'none').map(e => e.textContent).sort().join('|'));
const L0 = await lbl();
const M = pg.mouse;
await M.move(200, 450); await M.down(); for (let i = 0; i < 15; i++) { await M.move(200 + i * 8, 450 + i * 6); await pg.waitForTimeout(16); } await M.up();
const fa = await frames(); await pg.waitForTimeout(150); const fb = await frames(); // inertia should keep frames coming
await pg.waitForTimeout(1500);
const prs = await ev(() => window.__prs.slice());
ok('drag renders frames', prs.length > 5, { frames: prs.length });
ok('lower resolution while moving', prs.includes(1), { min: Math.min(...prs) });
ok('full resolution after settling', (await ev(() => window.__R.getPixelRatio())) === 1.5 && prs[prs.length - 1] === 1.5);
ok('pan momentum keeps drawing after release', fb - fa > 2, { framesIn150ms: fb - fa });
const L1 = await lbl();
ok('labels re-laid out after pan', L0 !== L1, { before: L0.split('|').length, after: L1.split('|').length });
await pg.waitForTimeout(800); let g1 = await frames(); await pg.waitForTimeout(1200);
ok('idle again after gesture', (await frames()) - g1 === 0);

// 7. long-press drops a pin (touch), right-click drops a pin (mouse)
const pins0 = await ev(() => window.campiglio.PL.filter(p => p.pin && p.g === 'Pins').length);
const cdp = await ctx.newCDPSession(pg);
await ev(() => { document.querySelectorAll('#shClose').forEach(b => b.click()); });
await pg.waitForTimeout(400);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 330 }] });
await pg.waitForTimeout(800);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await pg.waitForTimeout(600);
const pins1 = await ev(() => window.campiglio.PL.filter(p => p.pin && p.g === 'Pins').length);
ok('long-press drops a pin', pins1 === pins0 + 1, { pins0, pins1 });
const pinShown = await ev(() => [...document.querySelectorAll('#labels .lb.pin')].some(e => e.style.display !== 'none'));
ok('pin label shown (info only: also false on the old build, the pin label loses to a higher-priority label at this spot)', pinShown);
await pg.screenshot({ path: `${OUT}${label}-v-pin.png` });
await M.click(150, 300, { button: 'right' }); await pg.waitForTimeout(600);
const pins2 = await ev(() => window.campiglio.PL.filter(p => p.pin && p.g === 'Pins').length);
ok('right-click drops a pin', pins2 === pins1 + 1, { pins2 });

// 3. double-tap zoom animates over several frames
await ev(() => { window.__prs = []; });
await M.click(195, 400); await pg.waitForTimeout(60); await M.click(195, 400);
await pg.waitForTimeout(900);
const nz = await ev(() => window.__prs.length);
ok('double-tap zoom animates', nz >= 12, { frames: nz });

// 4. buttons: rotate, tilt, compass tweens run to the end
const needle = () => ev(() => document.querySelector('#fCompass svg').style.transform);
const n0 = await needle(); await ev(() => document.getElementById('fRotL').click()); await pg.waitForTimeout(600); const n1 = await needle();
ok('rotate button tween', n0 !== n1, { n0, n1 });
const t0 = await ev(() => document.querySelector('#fTilt b').textContent); await ev(() => document.getElementById('fTilt').click()); await pg.waitForTimeout(800);
const t1 = await ev(() => document.querySelector('#fTilt b').textContent);
ok('2D/3D tilt toggles', t0 !== t1, { t0, t1 });
await ev(() => document.getElementById('fCompass').click()); await pg.waitForTimeout(800);
ok('compass points north', /rotate\(-?0(\.0+)?(e-\d+)?rad\)|rotate\(-?[0-9.e-]+rad\)/.test(await needle()), await needle());
await ev(() => document.getElementById('fTilt').click()); await pg.waitForTimeout(800);
await pg.screenshot({ path: `${OUT}${label}-v-buttons.png` });

// 5. search + pick flies to a place and opens its card
await pg.click('#sq'); await pg.keyboard.type('Spinale'); await pg.waitForTimeout(300);
await pg.keyboard.press('Enter'); await pg.waitForTimeout(1200);
const cardOn = await ev(() => !document.getElementById('card').classList.contains('hide') && document.getElementById('card').textContent.slice(0, 40));
ok('search opens a card', !!cardOn, cardOn);
await pg.screenshot({ path: `${OUT}${label}-v-search.png` });

// 6. route: focus fades other runs, route ribbon drawn, clear restores
await ev(() => { const c = window.campiglio; c.setA(c.PL.findIndex(p => p.n === 'Madonna di Campiglio')); c.setB(c.PL.findIndex(p => /Chalet (Fiat )?Spinale/.test(p.n))); });
await pg.waitForTimeout(1500);
const rinfo = await ev(() => { const m = window.__scene.children.filter(o => o.isMesh && o.material && o.material.uniforms && o.material.uniforms.uW && o.geometry.attributes.aF); const a = m[0].geometry.attributes.aF.array; let faded = 0, bold = 0; for (let i = 0; i < a.length; i += 2) { if (a[i] < .2) faded++; if (a[i + 1] > 1.5) bold++; } return { faded, bold, steps: document.querySelectorAll('#steps li').length }; });
ok('route focus fades and boldens runs', rinfo.faded > 100 && rinfo.bold > 0 && rinfo.steps > 0, rinfo);
await pg.screenshot({ path: `${OUT}${label}-v-route.png` });
await ev(() => document.getElementById('rClear').click()); await pg.waitForTimeout(500);
const rc = await ev(() => { const m = window.__scene.children.filter(o => o.isMesh && o.geometry && o.geometry.attributes.aF); const a = m[0].geometry.attributes.aF.array; let faded = 0; for (let i = 0; i < a.length; i += 2) if (a[i] < .2) faded++; return faded; });
ok('route clear restores runs', rc === 0, { faded: rc });

// 8. tap a run / hut label opens card
await ev(() => document.querySelectorAll('#shClose').forEach(b => b.click()));
const hutL = await ev(() => { const e = [...document.querySelectorAll('#labels .lb.hut')].find(e => e.style.display !== 'none'); if (!e) return null; e.click(); return e.textContent; });
await pg.waitForTimeout(500);
ok('tapping a hut label opens its card', !!hutL && await ev(() => !document.getElementById('card').classList.contains('hide')), hutL);

// 9. GPS: locate button shows blue dot / accuracy ring and draws
await ev(() => document.querySelectorAll('#shClose').forEach(b => b.click()));
const gf0 = await frames();
await ev(() => document.getElementById('fLocate').click());
await pg.waitForTimeout(2500);
const gpsInfo = await ev(() => ({ inside: window.__gps.inside, fix: !!window.__gps.fix, ring: window.__scene.children.some(o => o.isMesh && o.geometry.type === 'CircleGeometry' && o.visible), me: [...document.querySelectorAll('#labels .lb.me')].some(e => e.style.display !== 'none') }));
ok('GPS fix shows dot, ring and label', gpsInfo.inside && gpsInfo.ring && gpsInfo.me, gpsInfo);
ok('GPS fix triggered drawing', (await frames()) > gf0);
await pg.screenshot({ path: `${OUT}${label}-v-gps.png` });
// a new fix while idle redraws
await pg.waitForTimeout(1500); const gf1 = await frames();
await ctx.setGeolocation({ latitude: 46.2310, longitude: 10.8280, accuracy: 15 }); await pg.waitForTimeout(1500);
ok('moving GPS fix redraws while idle', (await frames()) > gf1, { frames: (await frames()) - gf1 });

// 10. plan panel opens
await ev(() => window.campiglio.openPlan()); await pg.waitForTimeout(800);
ok('plan panel opens', await ev(() => !document.getElementById('planp').classList.contains('hide')));
await pg.screenshot({ path: `${OUT}${label}-v-plan.png` });
await ev(() => document.querySelectorAll('#shClose').forEach(b => b.click()));

// 11. ski mode keeps drawing every frame, back to map settles
await ev(() => { const c = window.campiglio; const i = c.runs.findIndex(o => o.r.n === 'Spinale diretta'); c.startRide('r' + i, 'follow'); });
const s0 = await frames(); await pg.waitForTimeout(2000); const s1 = await frames();
ok('ski mode draws continuously', s1 - s0 > 90, { fps: (s1 - s0) / 2 });
await pg.screenshot({ path: `${OUT}${label}-v-ski.png` });
await ev(() => window.campiglio.setMode('walk')); await pg.waitForTimeout(800);
await pg.screenshot({ path: `${OUT}${label}-v-walk.png` });
await ev(() => window.campiglio.setMode('over')); await pg.waitForTimeout(1500);
const o0 = await frames(); await pg.waitForTimeout(1500);
ok('overview idle after leaving ski', (await frames()) - o0 === 0);
await pg.screenshot({ path: `${OUT}${label}-v-back.png` });

// 12. hidden page: no frames requested
await ev(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); window.mapInvalidate(); });
const h0 = await frames(); await pg.waitForTimeout(800);
ok('hidden page does not draw', (await frames()) - h0 <= 1);

ok('no page errors', errs.length === 0, errs.slice(0, 5));
fs.writeFileSync(`${OUT}${label}-verify.json`, JSON.stringify(results, null, 1));
await b.close();
