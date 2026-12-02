// Verifier (2 Dec 2026): do the four 10-minute areas refresh exactly as before? status.js liveRefresh now stores
// `items.at||Date.now()` as the reading time. For an adapter that doesn't set `at` on its rows array, `items.at` is
// Array.prototype.at (a function), not undefined. This drives each area's own adapter (its fetch replaced by the saved
// fixture, so nothing leaves the machine) through window.__live.refresh, and compares this branch with origin/main.
// Run: BASES="http://localhost:8783 http://127.0.0.1:8784" node source/regions/les-3-vallees/checks/other_areas_refresh.mjs
//   (8783: this worktree; 8784: `git archive origin/main index.html regions tests/live/fixtures` served the same way)
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../../../tests/areas/package.json', import.meta.url))('playwright');
const BASES = (process.env.BASES || 'http://localhost:8783').split(/\s+/);
const AREAS = { livigno: ['skipasslivigno', ['livigno_skipass_lifts.html']], 'ski-arlberg': ['skiarlberg', ['arlberg_lifts_table.html', 'arlberg_slopes_table.html']],
  'tignes-val-disere': ['lumiplan', ['tignes_lumiplay_dynamic.json']] };
const browser = await chromium.launch(), out = {};
for (const base of BASES) for (const [slug, [ad, fx]] of Object.entries(AREAS)) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } }), page = await ctx.newPage(), errs = [];
  await page.route('**/*', r => /^https?:\/\/(localhost|127\.0\.0\.1)[:/]|cdnjs\.cloudflare\.com/.test(r.request().url()) ? r.continue() : r.abort());
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(`${base}/?region=${slug}`);
  await page.waitForFunction(() => window.__live && window.skimap && document.getElementById('load').classList.contains('hide'), null, { timeout: 60000 });
  await page.waitForTimeout(2500);   // the app's own first refresh (1.5 s) fails here: no live source on a local server
  const r = await page.evaluate(async ({ ad, fx }) => {
    const pages = await Promise.all(fx.map(f => fetch('/tests/live/fixtures/' + f).then(r => r.text())));
    const A = window.__live.adapters[ad]; let calls = 0;
    A.fetch = async () => { calls++; return pages.flatMap(p => A.parse(p)) };
    await window.__live.refresh(true);
    const at1 = window.__live.LIVE.at, ok = window.__live.LIVE.ok;
    await window.__live.refresh(false);                    // 1 s later: within 10 minutes, must not fetch again
    await window.__live.refresh(false);
    let stored = null; try { stored = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^urc_live:/.test(k)))) } catch (e) {}
    document.querySelector('[data-c="lifts"]').click();
    return { ok, typeofAt: typeof at1, calls, storedAt: stored ? stored.at : 'none', header: (document.querySelector('.lvsum small') || {}).innerText };
  }, { ad, fx });
  out[`${base} ${slug}`] = { ...r, errs };
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
