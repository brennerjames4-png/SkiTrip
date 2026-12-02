// Turn-by-turn cue harness. Replays fake GPS tracks along a real route in the built web app and logs every cue with the
// distance to its manoeuvre when it fired. Checks: each cue fires once, the advance cue fires at the lead distance
// (max(30 m, 6 s at current speed), ≤160 m), arrival fires once, and an off-route excursion says "off route" once and
// re-routes. Also checks the browser-geolocation path with Playwright's mocked geolocation.
//
// Needs Playwright (any recent version; it falls back to a headless shell in the Playwright cache) and the page served:
//   python3 source/pipeline/publish.py
//   python3 -m http.server 8773 --bind 127.0.0.1 &
//   NODE_PATH=<dir with node_modules/playwright> node source/test/nav_harness.cjs [--quiet]
const { openPage } = require('./nav_page.cjs');
const ROUTE = ['Top of Spinale Express', 'Top of Grostè 1 express'];   // runs, forks, a joined run and a lift
const MORE = [['Top of Grostè 1 express', 'Top of Spinale Express'], ['Top of 5 Laghi', 'Top of Pradalago'], ['Madonna di Campiglio', 'Top of Grostè 1 express']];
const QUIET = process.argv.includes('--quiet');

// Runs inside the page: one track along the current route.
function simulate({ name, speed, dt = 1, jitter = 4, seed = 7, off = null, trace = null }) {
  const N = window.__nav, nav = N.nav;
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  nav.log.length = 0; N.navStart();
  const T0 = 1.7e12; let t = T0, s = 0, offT = null, offDone = false, rerouted = false, fixes = 0;
  const man0 = nav.man.slice(); const rows = [], tr = [];
  nav.log.forEach(c => rows.push(Object.assign({ s_true: 0, true_dist: c.at != null ? Math.round(c.at) : null, lateral: 0, leg: 'orig' }, c)));
  const spd = k => speed === 'walk' ? 1.4 : k === 'lift' ? 5 : k === 'walk' || k === 'bus' ? 1.5 : speed;
  let L = N.length(), guard = 0, vCur = 0, base = null;
  while (guard++ < 20000) {
    if (!nav.on) break;
    let p = N.pointAt(Math.min(s, L)), x = p.x, z = p.z;
    if (off && !offDone && !rerouted && s >= off.at && offT == null) offT = t;
    let lateral = 0;
    if (offT != null && !rerouted) { const e = (t - offT) / 1000; lateral = Math.min(off.dist, off.dist * e / 6);
      if (!base) { const q = N.pointAt(Math.min(s + 5, L)), dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1; base = { x: p.x, z: p.z, nx: -dz / l, nz: dx / l } }
      x = base.x + base.nx * lateral; z = base.z + base.nz * lateral;   // walk sideways off the piste and stop there
      if (e >= off.secs) { // rerouted? follow the new route from its start; otherwise come back to the old one
        if (nav.log.some(c => c.kind === 'reroute')) { rerouted = true; s = 0; L = N.length() } else { offT = null; base = null; offDone = true } } }
    const before = nav.log.length;
    N.navFix(x + gauss() * jitter, z + gauss() * jitter, 8, null, t); fixes++;
    if (trace && s >= trace[0] && s <= trace[1]) tr.push(`s=${Math.round(s)} prog=${Math.round(nav.prog)} vs=${nav.vs.toFixed(1)} kind=${N.kindAt(Math.min(s, L))} ` + nav.man.filter(m => Math.abs(m.at - s) < 250).map(m => `[${Math.round(m.at)} ${m.ann ? 'A' : ''}${m.now ? 'N' : ''}${m.done ? 'D' : ''}]`).join('') + ' ' + nav.log.slice(before).map(c => c.kind).join(','));
    for (const c of nav.log.slice(before)) rows.push(Object.assign({ s_true: Math.round(s), true_dist: c.at != null ? Math.round(c.at - s) : null, lateral: Math.round(lateral), leg: rerouted ? 'new' : 'orig' }, c));
    const v = spd(N.kindAt(Math.min(s, L)));   // target speed; accelerate ≤2.5 m/s², brake ≤4 m/s²
    vCur = v > vCur ? Math.min(v, vCur + 2.5 * dt) : Math.max(v, vCur - 4 * dt);
    if (offT == null || rerouted) s += vCur * dt;
    t += dt * 1000;
    if (s > L + 40) break;
  }
  return { name, speed, fixes, minutes: +((t - T0) / 60000).toFixed(1), length: Math.round(L), manoeuvres: man0.map(m => ({ at: Math.round(m.at), icon: m.icon, say: m.say, quiet: !!m.quiet })), rows, tr, stillOn: nav.on };
}

function check(res) {
  const fails = [], cues = res.rows;
  const byM = new Map();
  cues.filter(c => c.at != null).forEach(c => { const k = c.leg + '@' + c.at + ':' + c.icon; const o = byM.get(k) || { ahead: 0, now: 0, arrive: 0, stop: 0 }; o[c.kind] = (o[c.kind] || 0) + 1; byM.set(k, o) });
  byM.forEach((o, k) => { if (o.ahead > 1 || o.now > 1 || o.arrive > 1) fails.push(`repeated cue ${k} ${JSON.stringify(o)}`) });
  cues.filter(c => c.kind === 'ahead').forEach(c => {
    const lead = Math.min(160, Math.max(30, c.spd * 6)) + c.spd * 0.5 * (res.dt || 1);
    if (c.true_dist > lead + 20) fails.push(`early: ${c.text} at ${c.true_dist} m (lead ${Math.round(lead)} m)`);
    if (c.true_dist < Math.max(10, c.spd * 2) - 15) fails.push(`late: ${c.text} at ${c.true_dist} m`) });
  if (!res.off) res.manoeuvres.forEach(m => { if (!m.quiet && !cues.some(c => c.at === m.at)) fails.push(`never cued: ${m.say} (${m.at} m)`) });
  cues.filter(c => c.kind === 'ahead').forEach(c => { if (c.true_dist < 15) fails.push(`advance cue too late: ${c.text} at ${c.true_dist} m`) });
  const arr = cues.filter(c => c.kind === 'arrive').length; if (arr !== 1) fails.push(`arrival cues: ${arr}`);
  if (res.off) { const n = cues.filter(c => c.kind === 'off').length; if (n !== 1) fails.push(`off-route cues: ${n}`);
    if (!cues.some(c => c.kind === 'reroute' || c.kind === 'back')) fails.push('no re-route / back on route') }
  else if (cues.some(c => c.kind === 'off')) fails.push('false off-route');
  return fails;
}

(async () => {
  const { b, ctx, pg, errs } = await openPage();
  await pg.evaluate(r => { const C = window.campiglio, PL = C.PL, i = n => PL.findIndex(p => p.n === n);
    document.getElementById('rFrom').value = String(i(r[0])); document.getElementById('rTo').value = String(i(r[1])); C.findRoute() }, ROUTE);
  const scen = [
    { name: 'walking 1.4 m/s', speed: 'walk' },
    { name: 'skiing 12 m/s', speed: 12 },
    { name: 'fast skiing 20 m/s', speed: 20 },
    { name: 'fast skiing 20 m/s, GPS every 2 s, 8 m jitter', speed: 20, dt: 2, jitter: 8, seed: 99, trace: process.env.TRACE ? process.env.TRACE.split(',').map(Number) : null },
    { name: 'skiing 12 m/s with off-route excursion (150 m aside for 20 s)', speed: 12, off: { at: 900, dist: 150, secs: 20 } },
    { name: 'skiing 12 m/s with a brief wobble (70 m aside for 5 s): no off-route', speed: 12, off: { at: 600, dist: 70, secs: 5 }, wobble: true },
    ...MORE.map(r => ({ name: `skiing 12 m/s, ${r[0]} → ${r[1]}`, speed: 12, route: r })),
  ];
  let allOk = true;
  for (const sc of scen) {
    await pg.evaluate(r => { const C = window.campiglio, PL = C.PL, i = n => PL.findIndex(p => p.n === n);
      document.getElementById('rFrom').value = String(i(r[0])); document.getElementById('rTo').value = String(i(r[1])); C.findRoute() }, sc.route || ROUTE);
    const res = await pg.evaluate(simulate, sc); res.off = !!sc.off && !sc.wobble; res.dt = sc.dt || 1;
    const fails = check(res); allOk = allOk && !fails.length;
    console.log(`\n=== ${res.name}: ${res.rows.length} cues, ${res.fixes} fixes, ${res.minutes} min, route ${res.length} m — ${fails.length ? 'FAIL' : 'OK'}`);
    if ((sc === scen[0] || sc.route) && !QUIET) { console.log('manoeuvres:'); res.manoeuvres.forEach(m => console.log(`  ${String(m.at).padStart(5)} m  ${m.icon.padEnd(10)} ${m.say}`)) }
    if (!QUIET) res.rows.forEach(c => console.log(`  t+${String(c.kind === 'start' ? 0 : Math.round((c.t - 1.7e12) / 1000)).padStart(4)}s ${c.kind.padEnd(7)} ${c.true_dist == null ? '     ' : String(c.true_dist).padStart(4) + 'm'} @${String(c.spd).padStart(4)} m/s${c.lateral ? ' lateral ' + c.lateral + 'm' : ''}${c.leg === 'new' ? ' [new route]' : ''}  "${c.text}"`));
    fails.forEach(f => console.log('  FAIL ' + f));
    if (res.tr.length) console.log(res.tr.join('\n'));
  }
  // Browser geolocation path: Playwright's mocked geolocation feeding navigator.geolocation.watchPosition, in a fresh
  // page that already has location permission (as on a phone where the site was allowed before).
  const G = await openPage(undefined, { ctx: { permissions: ['geolocation'], geolocation: { latitude: 46.2297, longitude: 10.8262, accuracy: 6 } } });
  const gpg = G.pg, gctx = G.ctx;
  const ll = await gpg.evaluate(r => { const C = window.campiglio, PL = C.PL, i = n => PL.findIndex(p => p.n === n);
    document.getElementById('rFrom').value = String(i(r[0])); document.getElementById('rTo').value = String(i(r[1])); C.findRoute();
    const N = window.__nav, m = N.nav.man[0], pts = [], un = C.unLL || ((x, z) => [46.2297 - z / 111190, x / 77030 + 10.8262]); for (let d = 60; d >= -20; d -= 8) { const p = N.pointAt(Math.max(1, m.at - d)), [la, lo] = un(p.x, p.z); pts.push({ latitude: la, longitude: lo }) }
    N.nav.log.length = 0; N.navStart(); return pts }, ROUTE);
  for (const q of ll) { await gctx.setGeolocation({ ...q, accuracy: 6 }); await gpg.waitForTimeout(1000) }
  const geo = await gpg.evaluate(() => ({ cues: window.__nav.log().map(c => `${c.kind} ${c.dist}m "${c.text}"`), watching: window.__nav.nav.watchId != null, prog: Math.round(window.__nav.nav.prog) }));
  // Chromium's emulation delivers only some of the updates (with POSITION_UNAVAILABLE errors between), so this checks
  // the plumbing: the page's own watch received mocked fixes and guidance moved along the route.
  const geoOk = geo.watching && geo.prog >= 20;
  console.log(`\n=== browser geolocation (mocked): progress ${geo.prog} m along the route from mocked fixes — ${geoOk ? 'OK' : 'FAIL'}\n  ` + geo.cues.join('\n  '));
  await G.b.close();
  // Directions off: stop guidance, watch gets {active:false}
  const offMsg = await pg.evaluate(r => { const C = window.campiglio, PL = C.PL, i = n => PL.findIndex(p => p.n === n);
    document.getElementById('rFrom').value = String(i(r[0])); document.getElementById('rTo').value = String(i(r[1])); C.findRoute(); window.__nav.navStart(); window.__navWatchLog = []; document.getElementById('rClear').click(); return { on: window.__nav.nav.on, last: window.__navWatchLog.slice(-1)[0] } }, ROUTE);
  const offOk = !offMsg.on && offMsg.last && offMsg.last.active === false;
  console.log(`\n=== clear directions → guidance off, watch cleared — ${offOk ? 'OK' : 'FAIL'} ${JSON.stringify(offMsg.last)}`);
  const pageErrs = errs.filter(e => !/Failed to load resource/.test(e));
  if (pageErrs.length) console.log('\npage errors:\n' + pageErrs.join('\n'));
  console.log(`\n${allOk && geoOk && offOk && !pageErrs.length ? 'ALL OK' : 'SOME CHECKS FAILED'}`);
  await b.close(); process.exit(allOk && geoOk && offOk && !pageErrs.length ? 0 : 1);
})();
