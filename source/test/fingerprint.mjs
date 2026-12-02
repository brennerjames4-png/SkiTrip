// Behaviour fingerprint for before/after comparisons: node source/test/fingerprint.mjs <siteDir> <out.json> [?query]
// Serves a built site (a folder with index.html and regions/), injects a hook exposing map internals, fakes the clock
// (15 Jan 2027 12:30 in Campiglio), seeds Math.random, blocks other hosts and dumps Campiglio routing (5 pairs x 6 days x
// 3 modes), seasons, lift open days, run keys and lengths, places, roads, selects and help text to JSON. Diff two outputs.
// Needs `npm install` in tests/strava (Playwright) and mobile (three.js); CHROME=<path> for another Chromium.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import(process.env.PW || new URL('../../tests/strava/node_modules/playwright/index.mjs', import.meta.url).href);
const [site, out, query = ''] = process.argv.slice(2);
const THREE = fs.readFileSync(process.env.THREE_JS || new URL('../../mobile/node_modules/three/build/three.min.js', import.meta.url), 'utf8');
const HOOK = 'window.__fp={runLenInfo,runKey,runStats,liftOpen,liftArea,SEAS,italyNow,tzOff,fmtD,PL,V,adj,sunWindow,runs,liftObjs,huts,SPOTS,ROADS,route,findRoute,renderSelects,LL,inside,hAt,G,DN,COL,SPD,W_RUN};';
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(site, p);
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } let b = fs.readFileSync(f);
  if (p.endsWith('index.html')) { let s = b.toString(); s = s.replace('window.__crowd=crowd;', HOOK + 'window.__crowd=crowd;').replace('<head>', '<head><script>Date.now=()=>1800012600000;(()=>{let s=1;Math.random=()=>(s=(s*16807)%2147483647)/2147483647})()</script>'); b = s; }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.json') ? 'application/json' : 'text/plain' }); r.end(b); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: process.env.CHROME || process.env.HOME + '/Library/Caches/ms-playwright/chromium-1217/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-GB' });
await ctx.route('**/*', r => { const u = r.request().url(); if (u.includes('three.min.js')) return r.fulfill({ body: THREE, contentType: 'application/javascript' }); return u.startsWith(BASE) ? r.continue() : r.abort(); });
const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
await pg.goto(BASE + 'index.html' + query); await pg.waitForFunction(() => window.__fp && document.getElementById('load').classList.contains('hide'), null, { timeout: 120000 });
await pg.waitForTimeout(1000);
const fp = await pg.evaluate(() => { const F = window.__fp, $ = id => document.getElementById(id), o = {};
  o.now = F.italyNow(); o.tz = [Date.UTC(2026, 9, 24, 12), Date.UTC(2026, 10, 1), Date.UTC(2027, 2, 28, 0, 30), Date.UTC(2027, 2, 28, 1, 30), Date.UTC(2027, 3, 10)].map(F.tzOff);
  o.SEAS = F.SEAS; o.days = Array.from({ length: 142 }, (_, d) => F.fmtD(d));
  o.lifts = F.liftObjs.map((l, i) => ({ n: l.L.n, area: F.liftArea(l.L), open: Array.from({ length: 150 }, (_, d) => F.liftOpen(l.L, d - 4) ? 1 : 0).join('') }));
  o.runs = F.runs.map(r => ({ key: F.runKey(r.r), len: F.runLenInfo(r), st: F.runStats(r), sun: Math.round(r.sun * 1000), sw: F.sunWindow(r) }));
  o.PL = F.PL.map(p => [p.n, p.g, p.v, Math.round(p.walk)]);
  o.graph = { V: F.V.length, E: F.adj.reduce((a, e) => a + e.length, 0), sig: F.adj.map(es => es.map(e => e.to + e.kind[0] + Math.round(e.t)).join(',')).join(';').length };
  o.roads = F.ROADS.map(r => r.map(p => p.map(Math.round))); o.spots = F.SPOTS.map(s => [s.n, Math.round(s.x), Math.round(s.z)]); o.huts = F.huts.map(h => [h.n, h.x, h.z, h.e, h.hrs]);
  o.LL = F.LL(46.2, 10.8); o.selects = { rDay: $('rDay').innerHTML, rTime: $('rTime').innerHTML, rideS: $('rideS').innerHTML, go: $('go').innerHTML.length };
  o.help = $('help').innerText; o.where = $('where').innerHTML;
  const P = F.PL, i = n => P.findIndex(p => p.n === n), R = [];
  const pairs = [['Madonna di Campiglio', 'Top of Grostè 1 express'], ['Pinzolo', 'Top of Grostè 1 express'], ['Folgarida', 'Pinzolo'], ['Top of Spinale Express', 'Marilleva'], ['Madonna di Campiglio', 'Daolasa']];
  for (const day of [0, 1, 6, 12, 55, 135]) for (const m of ['fast', 'noblack', 'easy']) for (const [a, c] of pairs) { if (i(a) < 0 || i(c) < 0) { R.push('missing ' + a + c); continue; }
    $('rFrom').value = String(i(a)); $('rTo').value = String(i(c)); $('rDay').value = String(day); $('rTime').value = '9';
    document.querySelector(`#rMode [data-m="${m}"]`).click(); F.findRoute(); R.push($('rOut').innerText); }
  o.routes = R; return o; });
fp.errs = errs; fs.writeFileSync(out, JSON.stringify(fp, null, 1)); console.log('wrote', out, 'errors:', errs.length);
await b.close(); srv.close();
