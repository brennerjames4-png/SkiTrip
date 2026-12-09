// Austria–Italy Phase 0 (docs/areas-austria-italy/AT05.md): the Salzburg source `at-05` (LWD Salzburg, CC BY 4.0) and AINEVA's
// Veneto group IT-34 (Cortina). Region IDs routed to the source that owns them (fail closed), a mixed Euregio + Salzburg area
// (KitzSki: Tyrol plus the Hollersbach side), the brief renders for each, and the same gates as every other source: current and
// published 24 h ago or less, highest danger across the area's regions, unrated -> no off-piste content.
// Fixtures: at05-caamlv6.json (real LWD Salzburg latest file of 7 Dec 2026, unchanged), it34-caamlv6.json (real AINEVA IT-34
// latest file of 7 Dec 2026, unchanged), test-at-salzburg-calm.json (real Euregio + Salzburg bulletins of the same day),
// test-at-salzburg.region.json (the fixture area, not a real area).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js'), SR = req('../../source/app/snowrules.js'), V = req('../../source/app/condview.js');
const FX = new URL('./fixtures/', import.meta.url);
const raw = name => JSON.parse(fs.readFileSync(new URL(name + '.json', FX), 'utf8'));
const AP = { skill: 'advanced_plus', accepted: true };
const SALZBURG_CREDIT = 'Avalanche bulletin: State of Salzburg, Salzburg Avalanche Warning Service, CC BY 4.0, shown unchanged; not endorsed by them.';
const area = (avalanche, tz = 'Europe/Vienna', name = 'Fixture area') => ({ slug: 'fixture', name, tz, avalanche, treeline: 2000 });
const kitz = () => { const r = raw('test-at-salzburg.region'); return { slug: r.slug, name: r.name, tz: r.tz, lat: r.origin.lat, lon: r.origin.lon, avalanche: r.avalanche, treeline: 2000 }; };
const parseArea = (ar, json) => A.merge(A.srcList(ar.avalanche.source).map(s => A.parse(json, s, A.idsFor(ar.avalanche, s))));
const gate = (ar, json, now) => { const bs = parseArea(ar, json), t = now == null ? A.devNow(bs) : now, brief = A.brief(ar, bs, null, [], t, SR);
  return { st: A.riderGate(A.assess(brief, t, ar), AP), brief, now: t }; };
const html = (st, brief, ar, now) => V.view(st, brief, { name: ar.name, tz: ar.tz, now, fT: v => v + '°', fZ: v => v + ' m', fW: v => v + ' km/h', overlay: false, routes: [] });
const esc = s => s.replace(/&/g, '&amp;').replace(/'/g, '&#39;');
const outsideText = h => h.replace(/<details class="cvtext">[\s\S]*?<\/details>/g, '');

test('at-05: the latest file on its own host, CC BY 4.0, prose shown, issuer and credit', () => {
  const S = A.SOURCES['at-05'];
  assert.ok(S, 'at-05 source exists');
  assert.deepEqual(S.urls(Date.parse('2026-12-07T09:00:00Z'), 'Europe/Vienna', ['AT-05-04']), ['https://static.at-05.lawinen-warnung.eu/bulletins/latest/AT-05_en_CAAMLv6.json']);
  assert.equal(S.prose, true); assert.equal(S.lic.name, 'CC BY 4.0');
  assert.equal(S.credit, SALZBURG_CREDIT);
  assert.deepEqual(A.credits({ source: 'at-05', regionIds: ['AT-05-04'] }), [SALZBURG_CREDIT]);
});

test('at-05: the real CAAMLv6 file parses (all 21 Salzburg regions, elevation bands, problems, prose)', () => {
  const all = Array.from({ length: 21 }, (_, i) => 'AT-05-' + String(i + 1).padStart(2, '0'));
  const bs = A.parse(raw('at05-caamlv6'), 'at-05', all);
  assert.deepEqual(bs.flatMap(b => b.regions.map(r => r.id)).sort(), all, 'AT-05-01 … AT-05-21, each in exactly one bulletin');
  assert.ok(bs.every(b => b.iss === 'Avalanche Warning Service of Salzburg (Lawinenwarndienst Salzburg)' && b.src === 'at-05'));
  assert.ok(bs.every(b => b.pub === Date.parse('2026-12-06T16:00:00Z') && b.from === Date.parse('2026-12-06T16:00:00Z') && b.to === Date.parse('2026-12-07T16:00:00Z')));
  const g = bs.find(b => b.regions.some(r => r.id === 'AT-05-10'));
  assert.equal(g.regions.find(r => r.id === 'AT-05-10').name, 'Glockner Group North');
  assert.deepEqual(g.danger.map(d => [d.lv, d.lo, d.hi]), [[1, null, 2500], [2, 2500, null]]);
  assert.ok(g.probs.length >= 1 && g.probs[0].type);
  assert.ok(g.text && g.text.act && g.text.snow && !/[<>]/.test(g.text.act), 'prose shown (CC BY 4.0), markup removed');
  assert.equal(A.maxLv(g), 2);
  const ob = A.parse(raw('at05-caamlv6'), 'at-05', ['AT-05-04']);
  assert.equal(ob.length, 1); assert.deepEqual(ob[0].regions, [{ id: 'AT-05-04', name: 'Lower Tauern Central ' }], 'only the asked regions, name as given');
  assert.equal(A.parse(raw('at05-caamlv6'), 'at-05', ['AT-07-18', 'AT-08-01']).length, 0);
});

test('at-05 ownership: owns AT-05 only; fails closed for an AT-05 ID when at-05 is not listed', () => {
  const kz = { source: ['euregio', 'at-05'] };
  assert.equal(A.sourceFor(kz, 'AT-05-15'), 'at-05');
  assert.equal(A.sourceFor(kz, 'AT-07-18'), 'euregio');
  assert.equal(A.sourceFor(kz, 'AT-08-01'), null);
  assert.equal(A.sourceFor({ source: 'at-05' }, 'AT-07-18'), null, 'at-05 does not take Tyrol');
  assert.equal(A.sourceFor({ source: 'euregio' }, 'AT-05-15'), null, 'Euregio does not take Salzburg');
  assert.equal(A.sourceFor({ source: ['euregio', 'at-08'] }, 'AT-05-04'), null);
  assert.equal(A.sourceFor({ source: 'at-05' }, 'AT-051'), null, 'prefix must end at a dash');
  assert.equal(A.sourceFor({ source: 'at-05' }, 'AT-05'), 'at-05', 'the whole-region ID, as for the others');
  // the owning patterns never overlap: each test ID has exactly one owner among all sources
  for (const id of ['AT-05-04', 'AT-07-18', 'AT-08-01', 'IT-34-BL-02', 'IT-32-TN-04', 'IT-23-AO-20', 'IT-25-SO-03', 'CH-4222', 'FR-10'])
    assert.equal(Object.values(A.SOURCES).filter(S => S.ids.test(id)).length, 1, id);
  assert.deepEqual(A.idsFor({ source: ['euregio', 'at-05'], regionIds: ['AT-07-17-02', 'AT-05-15', 'AT-07-18'] }, 'at-05'), ['AT-05-15']);
});

test('Salzburg-only areas (Obertauern-like, Zell am See–Kaprun-like): brief renders with the Salzburg bulletin', () => {
  let ar = area({ source: 'at-05', regionIds: ['AT-05-04'] }, 'Europe/Vienna', 'Obertauern-like');
  let { st, brief, now } = gate(ar, raw('at05-caamlv6'));
  assert.equal(new Date(now).toISOString(), '2026-12-07T08:00:00.000Z');
  assert.equal(st.current, true); assert.equal(st.rated, true); assert.equal(st.danger, 1); assert.equal(st.allowOffPiste, true);
  assert.deepEqual(brief.credit, [SALZBURG_CREDIT]);
  const h = html(st, brief, ar, now);
  for (const s of ['Official avalanche bulletin', 'Avalanche Warning Service of Salzburg', 'Lower Tauern Central', SALZBURG_CREDIT, A.GEAR, A.GUIDE]) assert.ok(h.includes(esc(s)), 'brief shows: ' + s);
  assert.ok(/class="cvtext"/.test(h), 'official prose block shown'); assert.ok(!/Only the danger/.test(h), 'not a facts-only source');
  assert.ok(!/No current avalanche bulletin/.test(h)); assert.ok(!/\bsafe\b/i.test(outsideText(h)), 'never "safe" in our text');
  // Kitzsteinhorn (Glockner Group North, moderate above 2500 m) + Schmittenhöhe (Glemmtal, low): the highest counts
  ar = area({ source: 'at-05', regionIds: ['AT-05-10', 'AT-05-14'] }, 'Europe/Vienna', 'Zell-like');
  ({ st } = gate(ar, raw('at05-caamlv6')));
  assert.equal(st.current, true); assert.equal(st.danger, 2); assert.equal(st.allowOffPiste, true); assert.equal(st.issuers.length, 1);
});

test('mixed Euregio + at-05 area (KitzSki with the Hollersbach side): both services, both credits, highest danger', () => {
  const ar = kitz(), j = raw('test-at-salzburg-calm');
  let { st, brief, now } = gate(ar, j);
  assert.equal(new Date(now).toISOString(), '2026-12-07T08:00:00.000Z');
  assert.equal(st.current, true); assert.deepEqual(st.missing, []); assert.equal(st.danger, 1); assert.equal(st.allowOffPiste, true);
  assert.deepEqual(st.issuers.slice().sort(), ['Avalanche Warning Service of Salzburg (Lawinenwarndienst Salzburg)', 'Avalanche Warning Service of the Province of Tyrol']);
  assert.equal(brief.credit.length, 2); assert.ok(brief.credit.includes(SALZBURG_CREDIT) && brief.credit.some(c => /Euregio/.test(c)));
  assert.deepEqual(new Set(brief.bulletins.map(b => b.src)), new Set(['euregio', 'at-05']));
  const h = html(st, brief, ar, now);
  for (const s of ['Avalanche Warning Service of Salzburg', 'Avalanche Warning Service of the Province of Tyrol', 'Kitzbühel Alps Upper Pinzgau', 'Kitzbühel Alps Brixental']) assert.ok(h.includes(esc(s)), 'brief shows: ' + s);
  // each source parses only its own IDs: the Salzburg bulletin never lends its rating to a Tyrol region and vice versa
  assert.ok(brief.bulletins.every(b => b.regions.every(r => A.sourceFor(ar.avalanche, r.id) === b.src)));
  // Salzburg considerable while Tyrol stays low: the area is 3 (warning first)
  const j3 = raw('test-at-salzburg-calm'); for (const b of j3.bulletins) if (b.regions.some(r => r.regionID === 'AT-05-15')) b.dangerRatings = [{ mainValue: 'considerable', validTimePeriod: 'all_day' }];
  ({ st } = gate(ar, j3));
  assert.equal(st.danger, 3); assert.equal(st.warn, true);
  // Salzburg high: no off-piste suggestions for the whole area
  for (const b of j3.bulletins) if (b.regions.some(r => r.regionID === 'AT-05-15')) b.dangerRatings = [{ mainValue: 'high', validTimePeriod: 'all_day' }];
  ({ st } = gate(ar, j3));
  assert.equal(st.danger, 4); assert.equal(st.snowTable, null);
  // the Salzburg feed down (only Euregio bulletins): its region has no bulletin -> partial -> no off-piste content
  const onlyTirol = { bulletins: j.bulletins.filter(b => b.regions.some(r => /^AT-07/.test(r.regionID))) };
  ({ st } = gate(ar, onlyTirol, now));
  assert.equal(st.current, false); assert.equal(st.partial, true); assert.deepEqual(st.missing, ['AT-05-15']); assert.equal(st.allowOffPiste, false);
  // the same area configured without at-05: the Salzburg ID has no owner -> missing, fail closed
  const noAt05 = Object.assign(kitz(), { avalanche: { source: ['euregio'], regionIds: ar.avalanche.regionIds } });
  ({ st } = gate(noAt05, j, now));
  assert.deepEqual(st.missing, ['AT-05-15']); assert.equal(st.allowOffPiste, false);
});

test('at-05 gates: older than 24 h, outside validity, unrated -> no off-piste content', () => {
  const ar = kitz(), now0 = gate(ar, raw('test-at-salzburg-calm')).now;
  const run = (edit, now = now0) => { const j = raw('test-at-salzburg-calm'); for (const b of j.bulletins) if (b.regions.some(r => r.regionID === 'AT-05-15')) edit(b); return gate(ar, j, now).st; };
  let st = run(b => { b.publicationTime = '2026-12-06T07:00:00Z'; });   // valid window unchanged, published 25 h before "now"
  assert.equal(st.current, false); assert.deepEqual(st.missing, ['AT-05-15']); assert.equal(st.allowOffPiste, false);
  st = run(() => {}, Date.parse('2026-12-07T16:30:00Z'));   // after the 17:00 local end of both bulletins
  assert.equal(st.current, false); assert.equal(st.allowOffPiste, false);
  st = run(b => { b.dangerRatings = [{ mainValue: 'no_rating', validTimePeriod: 'all_day' }]; });
  assert.equal(st.rated, false); assert.deepEqual(st.unrated, ['AT-05-15']); assert.equal(st.allowOffPiste, false);
  st = run(b => { b.dangerRatings = []; });
  assert.equal(st.rated, false); assert.equal(st.allowOffPiste, false);
  st = run(b => { b.dangerRatings = [{ mainValue: 'low', elevation: { upperBound: '2000' } }, { mainValue: 'unknown', elevation: { lowerBound: '2000' } }]; });
  assert.equal(st.rated, false, 'one unrated band = unrated'); assert.equal(st.allowOffPiste, false);
});

test('AINEVA Veneto (IT-34, Cortina): its own file pair, issuer, credit; brief renders', () => {
  const av = { source: 'aineva', regionIds: ['IT-34-BL-02', 'IT-34-BL-03'] }, now = Date.parse('2026-12-07T09:00:00Z');
  assert.deepEqual(A.SOURCES.aineva.urls(now, 'Europe/Rome', A.idsFor(av, 'aineva')), ['https://bollettini.aineva.it/albina_files/latest/IT-34_en_CAAMLv6.json', 'https://bollettini.aineva.it/albina_files/2026-12-07/2026-12-07_IT-34_en_CAAMLv6.json']);
  assert.equal(A.SOURCES.aineva.urls(now, 'Europe/Rome', ['IT-25-SO-03', 'IT-34-BL-02']).length, 4, 'one pair per group');
  assert.equal(A.sourceFor(av, 'IT-34-BL-02'), 'aineva'); assert.equal(A.sourceFor({ source: 'euregio' }, 'IT-34-BL-02'), null);
  const bs = A.parse(raw('it34-caamlv6'), 'aineva', av.regionIds);
  assert.deepEqual(bs.flatMap(b => b.regions.map(r => r.id)).sort(), ['IT-34-BL-02', 'IT-34-BL-03']);
  assert.equal(bs[0].regions.find(r => r.id === 'IT-34-BL-02').name, 'Ampezzo - Cadore');
  assert.ok(bs.every(b => /Veneto \(via AINEVA\)$/.test(b.iss)));
  assert.equal(bs[0].from, Date.parse('2026-12-06T23:00:00Z')); assert.equal(bs[0].to, Date.parse('2026-12-07T23:00:00Z'));
  const cr = A.credits(av);
  assert.equal(cr.length, 1); assert.match(cr[0], /^Avalanche bulletin: ARPAV .*Veneto\) via AINEVA, CC BY 4\.0, shown unchanged; not endorsed by them\.$/);
  const ar = area(av, 'Europe/Rome', 'Cortina-like'), { st, brief, now: t } = gate(ar, raw('it34-caamlv6'));
  assert.equal(new Date(t).toISOString(), '2026-12-07T08:00:00.000Z');
  assert.equal(st.current, true); assert.equal(st.danger, 2); assert.equal(st.allowOffPiste, true);
  const h = html(st, brief, ar, t);
  for (const s of ['Official avalanche bulletin', 'ARPAV', 'Ampezzo - Cadore', cr[0], A.GEAR, A.GUIDE]) assert.ok(h.includes(esc(s)), 'brief shows: ' + s);
});

test('IT-34 gates: stale, after validity, unrated -> no off-piste content', () => {
  const ar = area({ source: 'aineva', regionIds: ['IT-34-BL-02'] }, 'Europe/Rome'), now0 = Date.parse('2026-12-07T08:00:00Z');
  const run = (edit, now = now0) => { const j = raw('it34-caamlv6'); for (const b of j.bulletins) if (b.regions.some(r => r.regionID === 'IT-34-BL-02')) edit(b); return gate(ar, j, now).st; };
  assert.equal(run(() => {}).allowOffPiste, true, 'control');
  let st = run(b => { b.publicationTime = '2026-12-06T07:00:00Z'; });
  assert.equal(st.current, false); assert.equal(st.allowOffPiste, false);
  st = run(() => {}, Date.parse('2026-12-07T23:30:00Z'));
  assert.equal(st.allowOffPiste, false);
  st = run(b => { b.dangerRatings = [{ mainValue: 'no_rating', validTimePeriod: 'all_day' }]; });
  assert.equal(st.rated, false); assert.equal(st.allowOffPiste, false);
});

test('trip API copy carries at-05 and the IT-34 group', () => {
  const api = fs.readFileSync(new URL('../../db/api/index.mjs', import.meta.url), 'utf8');
  assert.ok(api.includes("'at-05':{name:'Salzburg avalanche report'") && api.includes('https://static.at-05.lawinen-warnung.eu/bulletins/latest/AT-05_en_CAAMLv6.json'));
  assert.ok(api.includes('ids:/^IT-(23|25|34)(-|$)/'));
});
