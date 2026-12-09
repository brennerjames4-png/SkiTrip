// Five-more-areas Phase 0 (docs/five-more-areas/FOUNDATION.md): the SLF source, region IDs routed to the source that owns
// them (fail closed when none does), AINEVA per region group (IT-25 Lombardia, IT-23 Valle d'Aosta), no silent Europe/Rome,
// a two-country fixture area (AT + CH, Euregio + SLF) whose brief renders, and the nine live areas resolving exactly as before.
// Fixtures: slf-caamlv6.json (real SLF bulletins of 6 Dec 2026, 5 regions kept), it23-caamlv6.json (real AINEVA IT-23 file),
// test-at-ch-calm.json (real Euregio + SLF bulletins of the same day), test-at-ch.region.json (the fixture area).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js'), SR = req('../../source/app/snowrules.js'), V = req('../../source/app/condview.js');
const FX = new URL('./fixtures/', import.meta.url), REGS = new URL('../../source/regions/', import.meta.url);
const raw = name => JSON.parse(fs.readFileSync(new URL(name + '.json', FX), 'utf8'));
const AP = { skill: 'advanced_plus', accepted: true };
// the routing before Phase 0 (avalanche.js:67 at f5be63d), to prove the live areas resolve the same
const legacySourceFor = (av, id) => { const L = A.srcList(av.source); if (L.length === 1) return L[0]; if (/^AT-08/.test(id) && L.includes('at-08')) return 'at-08'; return L.find(s => s !== 'at-08') || L[0]; };
const legacyCredit = av => [...new Set(A.srcList(av.source).map(s => A.SOURCES[s] && A.SOURCES[s].credit).filter(Boolean))];
// the five areas of the five-more-areas phase use two-source configs on purpose: the legacy routing below only describes the nine that were live before
// (and the three that got their first avalanche config on 9 Dec 2026: SkiWelt, Skicircus Saalbach with LWD Salzburg, Portes du Soleil)
const FIVE_NEW = ['ischgl-samnaun', 'paradiski', 'zermatt-cervinia', 'mayrhofen', 'gudauri', 'skiwelt', 'skicircus-saalbach', 'portes-du-soleil'];
// the Austria–Italy areas (docs/areas-austria-italy) are new too: Salzburg (at-05), Euregio + at-05 (KitzSki) and AINEVA IT-34 configs
const AUST_IT = ['obertauern', 'kitzbuehel', 'soelden', 'zell-am-see-kaprun', 'cortina-dampezzo'];
const live = fs.readdirSync(REGS).filter(s => fs.existsSync(new URL(s + '/region.json', REGS))).map(s => [s, JSON.parse(fs.readFileSync(new URL(s + '/region.json', REGS), 'utf8'))]).filter(([s, r]) => r.avalanche && !FIVE_NEW.includes(s) && !AUST_IT.includes(s));
const fxArea = () => { const r = raw('test-at-ch.region'); return { slug: r.slug, name: r.name, tz: r.tz, lat: r.origin.lat, lon: r.origin.lon, avalanche: r.avalanche, treeline: 2000 }; };
const parseArea = (ar, json) => A.merge(A.srcList(ar.avalanche.source).map(s => A.parse(json, s, A.idsFor(ar.avalanche, s))));

test('live areas: every region ID goes to the same source as before, credits and AINEVA URLs unchanged', () => {
  assert.ok(live.length >= 5, 'areas with an avalanche config');
  for (const [slug, r] of live) {
    for (const id of r.avalanche.regionIds) assert.equal(A.sourceFor(r.avalanche, id), legacySourceFor(r.avalanche, id), `${slug} ${id}`);
    assert.deepEqual(A.credits(r.avalanche), legacyCredit(r.avalanche), slug + ' credit lines');
  }
  const now = Date.parse('2026-02-20T09:00:00Z'), liv = live.find(([s]) => s === 'livigno')[1];
  assert.deepEqual(A.SOURCES.aineva.urls(now, 'Europe/Rome', A.idsFor(liv.avalanche, 'aineva')), ['https://bollettini.aineva.it/albina_files/latest/IT-25_en_CAAMLv6.json', 'https://bollettini.aineva.it/albina_files/2026-02-20/2026-02-20_IT-25_en_CAAMLv6.json'], 'Livigno URLs');
  assert.deepEqual(A.SOURCES.aineva.urls(now, 'Europe/Rome'), A.SOURCES.aineva.urls(now, 'Europe/Rome', ['IT-25-SO-03']), 'no IDs = IT-25 as before');
});

test('sourceFor: owners by ID pattern, fail closed when no listed source owns an ID', () => {
  const ischgl = { source: ['euregio', 'slf'] }, zermatt = { source: ['slf', 'aineva'] };
  assert.equal(A.sourceFor(ischgl, 'AT-07-13'), 'euregio');
  assert.equal(A.sourceFor(ischgl, 'CH-7121'), 'slf');
  assert.equal(A.sourceFor(zermatt, 'CH-4222'), 'slf');
  assert.equal(A.sourceFor(zermatt, 'IT-23-AO-20'), 'aineva');
  assert.equal(A.sourceFor({ source: 'euregio' }, 'CH-7121'), null, 'single source no longer takes every ID');
  assert.equal(A.sourceFor({ source: ['euregio', 'at-08'] }, 'FR-10'), null);
  assert.equal(A.sourceFor({ source: 'aineva' }, 'IT-21-x'), null, 'AINEVA owns only the groups wired (IT-23, IT-25, IT-34)');
  assert.equal(A.sourceFor({ source: 'nope' }, 'CH-7121'), null, 'unknown source owns nothing');
  assert.equal(A.sourceFor({ source: 'euregio' }, 'AT-071'), null, 'prefix must end at a dash');
  // an area whose CH region has no owning source: no bulletin for it -> not current -> no off-piste content
  const ar = Object.assign(fxArea(), { avalanche: { source: ['euregio'], regionIds: ['AT-07-12', 'AT-07-13', 'CH-7121'] } });
  const bs = parseArea(ar, raw('test-at-ch-calm')), now = A.devNow(bs), st = A.riderGate(A.assess(A.brief(ar, bs, null, [], now, SR), now, ar), AP);
  assert.deepEqual(st.missing, ['CH-7121']);
  assert.equal(st.current, false); assert.equal(st.allowOffPiste, false);
});

test('SLF: the real CAAMLv6 file parses (one region per bulletin, no elevation on the rating, prose from problem comments)', () => {
  const ids = ['CH-7121', 'CH-4222', 'CH-4224', 'CH-1312'], bs = A.parse(raw('slf-caamlv6'), 'slf', ids);
  assert.deepEqual(bs.map(b => b.regions[0].id).sort(), ids.slice().sort());
  const z = bs.find(b => b.regions[0].id === 'CH-4222');
  assert.equal(z.regions[0].name, 'Zermatt'); assert.equal(z.iss, 'WSL Institute for Snow and Avalanche Research SLF');
  assert.equal(z.danger.length, 1); assert.equal(z.danger[0].lv, 2); assert.equal(z.danger[0].lo, null);
  assert.equal(z.probs[0].type, 'persistent_weak_layers'); assert.equal(z.probs[0].lo, 2400);
  assert.equal(z.pub, Date.parse('2026-12-06T16:00:00Z')); assert.equal(z.to, Date.parse('2026-12-07T16:00:00Z'));
  assert.ok(z.text && z.text.act && !/[<>]/.test(z.text.act), 'danger description shown (markup removed)');
  assert.ok(z.text.snow, 'snowpack text');
  assert.equal(A.parse(raw('slf-caamlv6'), 'slf', ['AT-07-13']).length, 0, 'only the asked regions');
});

test('two-country fixture area (AT + CH): brief renders with both services, highest danger, both credits', () => {
  const ar = fxArea(), bs = parseArea(ar, raw('test-at-ch-calm')), now = A.devNow(bs);
  assert.equal(new Date(now).toISOString(), '2026-12-07T08:00:00.000Z');
  const brief = A.brief(ar, bs, null, [{ key: 'fixture', ok: true }], now, SR), st = A.riderGate(A.assess(brief, now, ar), AP);
  assert.equal(st.current, true); assert.equal(st.rated, true); assert.equal(st.danger, 2); assert.equal(st.allowOffPiste, true);
  assert.deepEqual(st.missing, []);
  assert.deepEqual(st.issuers.sort(), ['Avalanche Warning Service of the Province of Tyrol', 'WSL Institute for Snow and Avalanche Research SLF']);
  assert.equal(brief.credit.length, 2); assert.ok(brief.credit.some(c => /SLF/.test(c)) && brief.credit.some(c => /Euregio/.test(c)));
  const h = V.view(st, brief, { name: ar.name, tz: ar.tz, now, fT: v => v + '°', fZ: v => v + ' m', fW: v => v + ' km/h', overlay: false, routes: [] });
  for (const s of ['Official avalanche bulletin', 'WSL Institute for Snow and Avalanche Research SLF', 'Avalanche Warning Service of the Province of Tyrol', 'Samnaun', A.GEAR, A.GUIDE]) assert.ok(h.includes(s.replace(/'/g, '&#39;')), 'brief shows: ' + s);
  assert.ok(!/No current avalanche bulletin/.test(h));
  assert.ok(!/\bsafe\b/i.test(h.replace(/<details class="cvtext">[\s\S]*?<\/details>/g, '')), 'never "safe" in our text');
});

test('SLF gates: older than 24 h, outside validity or unrated -> no off-piste content', () => {
  const ar = fxArea(), now0 = A.devNow(parseArea(ar, raw('test-at-ch-calm')));
  const run = (edit, now = now0) => { const j = raw('test-at-ch-calm'); for (const b of j.bulletins) if (b.regions[0].regionID === 'CH-7121') edit(b);
    const bs = parseArea(ar, j); return A.riderGate(A.assess(A.brief(ar, bs, null, [], now, SR), now, ar), AP); };
  let st = run(b => { b.publicationTime = '2026-12-06T07:00:00Z'; });   // valid window unchanged, published 25 h before "now"
  assert.equal(st.current, false); assert.deepEqual(st.missing, ['CH-7121']); assert.equal(st.allowOffPiste, false);
  st = run(() => {}, Date.parse('2026-12-07T16:30:00Z'));   // after the SLF bulletin ends
  assert.equal(st.allowOffPiste, false);
  st = run(b => { b.dangerRatings = [{ mainValue: 'no_rating', validTimePeriod: 'all_day' }]; });
  assert.equal(st.rated, false); assert.deepEqual(st.unrated, ['CH-7121']); assert.equal(st.allowOffPiste, false);
  st = run(b => { b.dangerRatings = [{ mainValue: 'considerable', validTimePeriod: 'all_day' }]; });
  assert.equal(st.danger, 3, 'the highest level across both countries counts'); assert.equal(st.warn, true);
});

test('AINEVA Valle d\'Aosta (IT-23): its own file, issuer and credit; Zermatt-style slf + aineva routing', () => {
  const av = { source: ['slf', 'aineva'], regionIds: ['CH-4222', 'IT-23-AO-20', 'IT-23-AO-24'] };
  const now = Date.parse('2026-12-07T09:00:00Z');
  assert.deepEqual(A.SOURCES.aineva.urls(now, 'Europe/Rome', A.idsFor(av, 'aineva')), ['https://bollettini.aineva.it/albina_files/latest/IT-23_en_CAAMLv6.json', 'https://bollettini.aineva.it/albina_files/2026-12-07/2026-12-07_IT-23_en_CAAMLv6.json']);
  const bs = A.parse(raw('it23-caamlv6'), 'aineva', A.idsFor(av, 'aineva'));
  assert.deepEqual(bs.flatMap(b => b.regions.map(r => r.id)).sort(), ['IT-23-AO-20', 'IT-23-AO-24']);
  assert.ok(bs.every(b => /Valle d'Aosta/.test(b.iss)));
  const cr = A.credits(av);
  assert.equal(cr.length, 2); assert.ok(cr.some(c => /Valle d'Aosta via AINEVA/.test(c)) && !cr.some(c => /Lombardia/.test(c)));
});

test('no time zone: never dated as Rome; the area fails closed', () => {
  assert.throws(() => A.ymd(Date.now()), /no time zone/); assert.throws(() => A.localHour(Date.now(), ''), /no time zone/);
  const ar = Object.assign(fxArea(), { tz: undefined }), bs = parseArea(ar, raw('test-at-ch-calm')), now = A.devNow(bs);
  const brief = { v: 1, bulletins: bs, avalanche: ar.avalanche }, st = A.riderGate(A.assess(brief, now, ar), AP);
  assert.equal(st.reason, 'no-tz'); assert.equal(st.allowOffPiste, false); assert.equal(st.current, false);
  const h = V.view(st, brief, { name: 'x', now, fT: String, fZ: String, fW: String });
  assert.ok(/No current avalanche bulletin/.test(h));
});

test('trip API copy is in sync (slf, per-source IDs)', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../../db/sync_conditions.mjs', import.meta.url)), '--check']);
  const api = fs.readFileSync(new URL('../../db/api/index.mjs', import.meta.url), 'utf8');
  assert.ok(api.includes("slf:{name:'SLF avalanche bulletin'") && api.includes('Avalanche.idsFor(A.avalanche, key)'));
});

test('picker country names: CH and GE resolve (Intl.DisplayNames, as the picker uses)', () => {
  const dn = new Intl.DisplayNames(['en'], { type: 'region' });
  assert.equal(dn.of('CH'), 'Switzerland'); assert.equal(dn.of('GE'), 'Georgia'); assert.equal(dn.of('AT'), 'Austria');
});
