const { chromium } = await import(process.env.PW);
import fs from 'fs';
const OUT = process.env.OUT, BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: process.env.CHROME, headless: true });
const AREAS = ['ischgl-samnaun', 'paradiski', 'zermatt-cervinia', 'mayrhofen', 'gudauri'];
const res = {};
async function open(url) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console.error: ' + m.text().slice(0, 160)); });
  page.on('response', r => { if (r.status() >= 400) errs.push('http' + r.status() + ' ' + r.url()); });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(5000);
  return { ctx, page, errs };
}
{ const { ctx, page, errs } = await open(BASE + 'index.html');
  await page.evaluate(() => { try { openPlan('areas'); } catch (e) {} }); await page.waitForTimeout(800);
  const t = await page.evaluate(() => document.body.innerText);
  res.default = { all: (t.match(/All \(\d+\)/) || [null])[0], newAreaHits: (t.match(/Paradiski|Ischgl|Zermatt|Mayrhofen|Gudauri|Switzerland|Georgia/g) || []).length, appBuild: await page.evaluate(() => window.SkiAreas && window.SkiAreas.APP_BUILD), errs };
  await ctx.close(); }
for (const a of AREAS) {
  const { ctx, page, errs } = await open(BASE + 'index.html?region=' + a);
  const r = { errs };
  r.title = await page.title();
  r.nums = await page.evaluate(() => { const o = {}; try { o.runs = RUNS.length; } catch (e) {} try { o.lifts = LIFTS.length; } catch (e) {} return o; });
  r.cards = await page.evaluate(() => {
    const out = {};
    const grab = (k, pick) => { for (let i = 0; i < 700; i++) { try { showCard(k, i); } catch (e) { return 'ERR ' + e.message; } const t = (card.innerText || '').trim(); if (t && pick(t)) return t.slice(0, 380); } return 'none'; };
    out.run = grab('run', t => /ft long|mi long|km long|m long/i.test(t));
    out.lift = grab('lift', t => /ride/i.test(t));
    out.rack = grab('lift', t => /rack/i.test(t));
    out.hut = grab('hut', t => t.length > 20);
    return out; });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/${a}-card.png` });
  await page.evaluate(() => { try { hideCard && hideCard(); } catch (e) {} });
  r.trip = await page.evaluate(async () => { try { openTrip(); } catch (e) { return 'ERR ' + e.message; } await new Promise(s => setTimeout(s, 900)); return document.body.innerText.slice(0, 0) + ((document.querySelector('#tripp,#trip,.trip')||{}).innerText || '').slice(0, 300); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/${a}-trip.png` });
  res[a] = r; await ctx.close();
}
fs.writeFileSync(OUT + '/areacheck.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1).slice(0, 12000));
await browser.close();
