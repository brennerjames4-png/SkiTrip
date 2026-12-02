// Map performance benchmark (iPhone-sized viewport 390x844 @3x, touch, 4x CPU throttle): idle 10 s, scripted
// pan/zoom/rotate/pinch, a Follow ride, then back to the idle overview. Prints one JSON line per scenario.
// Needs: playwright-core (npm i in the repo, or PW=<path to playwright-core/index.mjs>) and a Chromium (CHROME=<path> or the
// Playwright cache). Serve the repo root first:  python3 -m http.server 8772 --bind 127.0.0.1
// Then:  node source/pipeline/perf_bench.mjs <label>     (GL=swiftshader for software GL; BASE=<file> to test another build)
const { chromium } = await import(process.env.PW || 'playwright-core');   // PW=<path>/playwright-core/index.mjs if not installed here
import fs from 'fs';
const ROOT = (await import('url')).fileURLToPath(new URL('../../', import.meta.url));
const THREE_JS = process.env.THREE_JS || ROOT + 'mobile/node_modules/three/build/three.min.js';
const label = process.argv[2] || 'run';
const PAGE = process.argv[3] || 'http://127.0.0.1:8772/index.html';
const EXE = process.env.CHROME || process.env.HOME + '/Library/Caches/ms-playwright/chromium-1217/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const OUT = process.env.OUT || ROOT + 'source/shots/perf/'; fs.mkdirSync(OUT, { recursive: true }); 
const THROTTLE = +(process.env.THROTTLE || 4);
const GL = process.env.GL || 'metal';   // swiftshader is far too slow at 3x for gesture timing

const init = () => {
  // load time: from navigation start until the "Building the mountains…" cover is hidden (map ready), plus first paint
  new MutationObserver((_, o) => { const l = document.getElementById('load'); if (l && l.classList.contains('hide')) { window.__loadMs = performance.now(); o.disconnect(); } }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
  window.__st = { frames: 0, renderMs: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0, long: 0, longMs: 0, rafs: 0 };
  const oRAF = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => { window.__st.rafs++; return oRAF(cb); };
  try { new PerformanceObserver(l => l.getEntries().forEach(e => { __st.long++; __st.longMs += e.duration; })).observe({ entryTypes: ['longtask'] }); } catch (e) {}
  let T;
  Object.defineProperty(window, 'THREE', { configurable: true, get() { return T; }, set(v) {
    T = v; let W;
    Object.defineProperty(v, 'WebGLRenderer', { configurable: true, enumerable: true, get() { return W; }, set(Orig) {
    W = function (p) { const r = new Orig(p); window.__R = r; const rr = r.render.bind(r);
      r.render = (s, c) => { const t = performance.now(); rr(s, c); const S = window.__st; S.renderMs += performance.now() - t; S.frames++;
        S.calls += r.info.render.calls; S.tris += r.info.render.triangles; S.maxCalls = Math.max(S.maxCalls, r.info.render.calls); S.maxTris = Math.max(S.maxTris, r.info.render.triangles); };
      return r; }; } });
  } });
};

const b = await chromium.launch({ executablePath: EXE, headless: true, args: GL === 'swiftshader' ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await ctx.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREE_JS), contentType: 'application/javascript' }));
if (process.env.BASE) await ctx.route('**/index.html', r => r.fulfill({ body: fs.readFileSync(process.env.BASE), contentType: 'text/html' }));
await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
await ctx.route('**/fonts.gstatic.com/**', r => r.abort());
await ctx.addInitScript(init);
const pg = await ctx.newPage();
const errs = [];
// the CPU throttle is on from the start, so the load time is measured on a phone-like CPU too
const cdp0 = await ctx.newCDPSession(pg); await cdp0.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
pg.on('pageerror', e => errs.push(String(e)));
pg.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
await pg.goto(PAGE);
await pg.waitForFunction(() => document.getElementById('load').classList.contains('hide'), null, { timeout: 120000 });
const loadRes = await pg.evaluate(() => { const p = performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint'), n = performance.getEntriesByType('navigation')[0];
  return { name: 'load', mapReadyMs: Math.round(window.__loadMs || 0), fcpMs: p ? Math.round(p.startTime) : null, domContentLoadedMs: n ? Math.round(n.domContentLoadedEventEnd) : null,
    bytes: performance.getEntriesByType('resource').reduce((a, e) => a + (e.transferSize || 0), n ? n.transferSize || 0 : 0) }; });
console.log(JSON.stringify(loadRes));
await pg.evaluate(() => { const g = document.getElementById('gSki'); g && g.click(); });
await pg.waitForTimeout(3000);
const cdp = await ctx.newCDPSession(pg);
await cdp.send('Performance.enable');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
const bcdp = await b.newBrowserCDPSession();
const procCpu = async () => { const r = await bcdp.send('SystemInfo.getProcessInfo'); const o = {}; r.processInfo.forEach(p => { o[p.type] = (o[p.type] || 0) + p.cpuTime; }); return o; };
const metrics = async () => { const r = await cdp.send('Performance.getMetrics'); const o = {}; r.metrics.forEach(m => o[m.name] = m.value); return o; };

async function measure(name, fn, secs) {
  await pg.evaluate(() => Object.assign(window.__st, { frames: 0, renderMs: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0, long: 0, longMs: 0, rafs: 0 }));
  const m0 = await metrics(), c0 = await procCpu(), t0 = Date.now();
  await fn();
  const wall = (Date.now() - t0) / 1000;
  const m1 = await metrics(), c1 = await procCpu();
  const s = await pg.evaluate(() => ({ ...window.__st, pr: window.__R.getPixelRatio(), dw: window.__R.domElement.width, dh: window.__R.domElement.height }));
  const d = k => (m1[k] - m0[k]);
  const res = { name, wall: +wall.toFixed(1), frames: s.frames, fps: +(s.frames / wall).toFixed(1), rafs: s.rafs,
    jsMsPerS: +(d('ScriptDuration') * 1000 / wall).toFixed(0), taskMsPerS: +(d('TaskDuration') * 1000 / wall).toFixed(0),
    layoutMsPerS: +(d('LayoutDuration') * 1000 / wall).toFixed(1), styleMsPerS: +(d('RecalcStyleDuration') * 1000 / wall).toFixed(1),
    renderCallMs: s.frames ? +(s.renderMs / s.frames).toFixed(1) : 0, drawCalls: s.frames ? Math.round(s.calls / s.frames) : 0, maxCalls: s.maxCalls,
    trisK: s.frames ? Math.round(s.tris / s.frames / 1000) : 0, longTasks: s.long, longMs: Math.round(s.longMs),
    rendererCpuMsPerS: +(((c1.renderer || 0) - (c0.renderer || 0)) * 1000 / wall).toFixed(0), gpuCpuMsPerS: +(((c1.gpu || 0) - (c0.gpu || 0)) * 1000 / wall).toFixed(0),
    canvas: `${s.dw}x${s.dh}@${s.pr}` };
  await pg.screenshot({ path: `${OUT}${label}-${name}.png` });
  console.log(JSON.stringify(res));
  return res;
}
const results = [loadRes];
results.push(await measure('idle', () => pg.waitForTimeout(10000)));
// Gestures: pan drags, wheel zoom in/out, right-drag rotate/tilt, a pause in the middle (lets inertia run out).
results.push(await measure('gesture', async () => {
  const M = pg.mouse;
  for (let k = 0; k < 3; k++) { await M.move(200, 450); await M.down(); for (let i = 0; i < 20; i++) await M.move(200 + i * 6 * (k % 2 ? -1 : 1), 450 + i * 4); await M.up(); await pg.waitForTimeout(400); }
  for (let i = 0; i < 12; i++) { await M.move(195, 420); await M.wheel(0, -120); await pg.waitForTimeout(60); }
  await pg.waitForTimeout(500);
  await M.move(200, 450); await M.down({ button: 'right' }); for (let i = 0; i < 25; i++) await M.move(200 + i * 5, 450 + i * 2); await M.up({ button: 'right' });
  await pg.waitForTimeout(500);
  for (let i = 0; i < 12; i++) { await M.move(195, 420); await M.wheel(0, 120); await pg.waitForTimeout(60); }
  if (!process.env.NOPINCH) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 150, y: 420, id: 1 }, { x: 240, y: 440, id: 2 }] });
  for (let i = 1; i <= 25; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 150 - i * 3, y: 420 - i, id: 1 }, { x: 240 + i * 3, y: 440 + i * 2, id: 2 }] }); await pg.waitForTimeout(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  await pg.waitForTimeout(1500);
}));
results.push(await measure('ski', async () => {
  await pg.evaluate(() => { const c = window.skimap || window.campiglio; const i = c.runs.findIndex(o => o.r.n === 'Spinale diretta'); c.startRide('r' + (i < 0 ? 0 : i), 'follow'); });
  await pg.waitForTimeout(10000);
}));
results.push(await measure('back-idle', async () => { await pg.evaluate(() => (window.skimap || window.campiglio).setMode('over')); await pg.waitForTimeout(8000); }));
fs.writeFileSync(`${OUT}${label}.json`, JSON.stringify({ label, throttle: THROTTLE, gl: GL, results, errs }, null, 1));
console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no page errors');
await b.close();
