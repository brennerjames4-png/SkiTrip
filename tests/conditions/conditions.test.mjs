// Off-piste conditions (plan §2B, §7): bulletin parsing (avalanche.js), the safety logic (Avalanche.assess) and the brief's
// markup (condview.js), on the real past bulletins in fixtures/ (calm + high per area) and their weather (fixtures/wx/).
// Rules checked: current = inside validTime AND published <= 24 h ago; every region needs one; area danger = highest;
// danger 4-5: no table, no overlay, no suggestions; danger 3: warning first + guide + flagged slopes first; always issuer,
// time, link, licence, gear and guide lines; never "safe"; Vorarlberg facts only; Météo-France danger + aspects only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js'), SR = req('../../source/app/snowrules.js'), V = req('../../source/app/condview.js');
const FX = new URL('./fixtures/', import.meta.url);
const SLUGS = ['campiglio-dolomiti', 'livigno', 'ski-arlberg', 'les-3-vallees', 'tignes-val-disere'];
const reg = slug => JSON.parse(fs.readFileSync(new URL(`../../source/regions/${slug}/region.json`, import.meta.url), 'utf8'));
const area = slug => { const r = reg(slug); return { slug, tz: r.tz, lat: r.origin.lat, lon: r.origin.lon, avalanche: r.avalanche, treeline: SR.TREELINE[slug] }; };
const raw = name => JSON.parse(fs.readFileSync(new URL(name + '.json', FX), 'utf8'));
const wx = name => JSON.parse(fs.readFileSync(new URL('wx/' + name + '.json', FX), 'utf8'));
// the bulletins of a fixture, parsed per source as the trip API does
function bulletins(slug, json) { const ar = area(slug), lists = [];
  for (const s of A.srcList(ar.avalanche.source)) lists.push(A.parse(json, s, ar.avalanche.regionIds.filter(id => A.sourceFor(ar.avalanche, id) === s)));
  return A.merge(lists); }
function fixture(name, nowShift = 0) { const slug = name.replace(/-(calm|high)$/, ''), ar = area(slug), bs = bulletins(slug, raw(name)), now = A.devNow(bs) + nowShift;
  const brief = A.brief(ar, bs, wx(name), [{ key: 'fixture', ok: true }], now, SR);
  return { slug, ar, bs, now, brief, st: A.assess(brief, now, ar) }; }
const html = (f, o = {}) => V.view(f.st, f.brief, { name: f.slug, tz: f.ar.tz, now: f.now, overlay: true, routes: ['Test route'], ...o });
const ours = h => h.replace(/<details class="cvtext">[\s\S]*?<\/details>/g, '');   // official prose is shown unchanged: check only our words

const EXPECT = { 'campiglio-dolomiti-calm': 2, 'campiglio-dolomiti-high': 3, 'livigno-calm': 2, 'livigno-high': 4, 'ski-arlberg-calm': 2, 'ski-arlberg-high': 4,
  'les-3-vallees-calm': 2, 'les-3-vallees-high': 3, 'tignes-val-disere-calm': 2, 'tignes-val-disere-high': 4 };

test('every fixture parses: only the area\'s regions, times, danger ratings; region.json has avalanche {source, regionIds}', () => {
  for (const name of Object.keys(EXPECT)) {
    const slug = name.replace(/-(calm|high)$/, ''), ar = area(slug), bs = bulletins(slug, raw(name));
    assert.ok(bs.length >= 1, name);
    for (const b of bs) {
      assert.ok(b.regions.length && b.regions.every(r => ar.avalanche.regionIds.includes(r.id)), name + ' regions ' + b.regions.map(r => r.id));
      assert.ok(b.pub && b.from && b.to && b.to > b.from, name + ' times'); assert.ok(b.danger.length, name + ' danger');
      assert.ok(b.iss && b.link, name + ' issuer/link');
    }
    assert.deepEqual(new Set(bs.flatMap(b => b.regions.map(r => r.id))), new Set(ar.avalanche.regionIds), name + ': every region covered');
  }
  assert.deepEqual(reg('ski-arlberg').avalanche.source, ['euregio', 'at-08']);
  assert.equal(reg('livigno').avalanche.source, 'aineva');
});

test('area danger = highest level across regions and elevation bands; split shown when regions differ', () => {
  for (const [name, lv] of Object.entries(EXPECT)) { const f = fixture(name); assert.equal(f.st.current, true, name); assert.equal(f.st.danger, lv, name); }
  const t = fixture('tignes-val-disere-high');
  assert.deepEqual(t.st.split.map(s => [s.id, s.lv]).sort(), [['FR-06', 4], ['FR-10', 3], ['FR-11', 4]]);
  assert.match(html(t), /Danger differs across the area: .*Haute-Tarentaise 4/);
  assert.equal(fixture('campiglio-dolomiti-high').st.split.length, 0);
});

test('danger 4-5: bulletin facts, gear and guide lines, "no off-piste suggestions"; no table, no overlay, no routes', () => {
  for (const name of ['livigno-high', 'ski-arlberg-high', 'tignes-val-disere-high']) {
    const f = fixture(name); assert.equal(f.st.allowOffPiste, false, name); assert.equal(f.st.snowTable, null, name); assert.equal(f.st.noSuggest, true, name);
    assert.equal(Object.keys(f.brief.tables).length, 0, name + ': the server builds no table for a level-4 day either');
    const h = html(f);
    assert.match(h, /SkiTrip makes no off-piste suggestions today/); assert.match(h, /Official avalanche bulletin/);
    assert.doesNotMatch(h, /Snow by slope direction|id="cvOv"|Marked ski routes/, name);
    assert.ok(h.includes(A.GEAR) && h.includes(A.GUIDE), name);
  }
});

test('danger 3: the warning comes first, recommends a mountain guide, flagged slopes next, then the bulletin, weather and table', () => {
  for (const name of ['campiglio-dolomiti-high', 'les-3-vallees-high']) {
    const f = fixture(name); assert.equal(f.st.warn, true); assert.equal(f.st.allowOffPiste, true, name); assert.ok(f.st.snowTable, name + ' table');
    const h = html(f), iW = h.indexOf('class="cvwarn"'), iF = h.indexOf('Slopes the bulletin names'), iB = h.indexOf('Official avalanche bulletin'), iT = h.indexOf('Snow by slope direction');
    assert.ok(iW > 0 && iW < iF && iF < iB && iB < iT, `${name} order ${iW} ${iF} ${iB} ${iT}`);
    assert.match(h.slice(iW, iF), /qualified mountain guide/);
    assert.match(h.slice(iW, iF), /Conditions look unfavourable according to .*(?:'s bulletin|the bulletins of)/);
    assert.ok(f.st.flagged.length, name + ' flagged');
  }
  // the overlay gets the flagged aspects/elevations, "treeline" turned into the area's tree line in metres
  const c = fixture('campiglio-dolomiti-high');
  assert.ok(c.st.flagged.some(x => x.lower === 2000 && x.aspects.includes('N')), JSON.stringify(c.st.flagged));
  assert.match(html(c), /id="cvOv"/);
});

test('calm days: favourable wording with the issuer, full brief, table rows for 8 aspects in every band', () => {
  for (const name of ['campiglio-dolomiti-calm', 'livigno-calm', 'ski-arlberg-calm', 'les-3-vallees-calm', 'tignes-val-disere-calm']) {
    const f = fixture(name), h = html(f);
    assert.equal(f.st.allowOffPiste, true, name); assert.ok(f.st.snowTable, name);
    assert.match(h, /Conditions look mostly favourable according to .*(?:'s bulletin|the bulletins of)/);
    for (const b of f.st.snowTable.bands) assert.equal(b.rows.reduce((n, r) => n + r.aspects.length, 0), 8, name + ' ' + b.name);
    assert.match(h, /Snow feel is estimated from the weather forecast/);
    assert.match(h, /Marked ski routes[\s\S]*marked ski route/);
  }
});

test('always: issuer, issue time, link, licence attribution, gear line, guide line; never "safe"', () => {
  for (const name of Object.keys(EXPECT)) for (const shift of [0, 3 * 864e5]) {
    const f = fixture(name, shift), h = html(f);
    assert.ok(h.includes(A.GEAR), name); assert.ok(h.includes(A.GUIDE), name);
    assert.doesNotMatch(ours(h), /\bsafe/i, name);
    if (f.st.current) { assert.match(h, /Issued /); assert.match(h, /href="https:\/\//); assert.match(h, /CC BY 4\.0|Licence Ouverte|facts only/); }
    assert.ok(f.brief.credit.length, name + ' credit');
  }
});

test('stale or missing bulletin: "No current avalanche bulletin", weather only, no off-piste content', () => {
  for (const name of ['campiglio-dolomiti-calm', 'livigno-calm', 'les-3-vallees-calm']) {
    const f = fixture(name, 2 * 864e5);   // two days later: the copy on the phone is out of date
    assert.equal(f.st.current, false); assert.equal(f.st.allowOffPiste, false); assert.equal(f.st.snowTable, null); assert.equal(f.st.reason, 'stale');
    const h = html(f); assert.match(h, /No current avalanche bulletin/); assert.doesNotMatch(h, /Snow by slope direction|id="cvOv"|Marked ski routes|Slopes the bulletin names/);
  }
  const ar = area('campiglio-dolomiti'), now = Date.parse('2026-03-10T08:00:00Z');
  const none = A.assess(A.brief(ar, [], null, [{ key: 'euregio', ok: false, error: 'down' }], now, SR), now, ar);
  assert.equal(none.current, false); assert.equal(none.reason, 'none'); assert.equal(none.allowOffPiste, false);
  assert.match(V.view(none, { avalanche: ar.avalanche, bulletins: [] }, { name: 'x', tz: ar.tz, now }), /No current avalanche bulletin[\s\S]*Euregio/);
  assert.equal(A.assess(null, now, ar).allowOffPiste, false);
});

test('validTime and 24 h edges', () => {
  const ar = area('campiglio-dolomiti'), [b] = bulletins('campiglio-dolomiti', raw('campiglio-dolomiti-calm'));
  const st = now => A.assess({ bulletins: [b], tables: {} }, now, ar);
  assert.equal(st(b.from).current, true, 'valid from its start');
  assert.equal(st(b.to - 1).current, true, 'until just before its end');
  assert.equal(st(b.to).current, false, 'not at its end');
  assert.equal(st(b.from - 1).current, false, 'not before its start');
  const long = { ...b, from: b.pub, to: b.pub + 30 * 3600e3 };   // valid 30 h (as AINEVA / Météo-France can be by the end)
  assert.equal(A.isCurrent(long, b.pub + 24 * 3600e3), true, 'published exactly 24 h ago');
  assert.equal(A.isCurrent(long, b.pub + 24 * 3600e3 + 1), false, 'published more than 24 h ago');
  assert.equal(A.isCurrent({ ...b, pub: null }, b.from + 1), false, 'no publication time: never current');
});

test('elevation bounds: "treeline" kept as text and shown as "the treeline"; {} means all elevations', () => {
  const ar = area('ski-arlberg'), bs = bulletins('ski-arlberg', raw('ski-arlberg-high'));
  const tirol = bs.find(b => b.src === 'euregio');
  assert.equal(tirol.probs.find(p => p.type === 'wind_slab').lo, 'treeline');
  const ns = tirol.probs.find(p => p.type === 'new_snow'); assert.equal(ns.lo, null); assert.equal(ns.hi, null);
  const f = fixture('ski-arlberg-high'), h = html(f);
  assert.match(h, /above the treeline/); assert.match(h, /all elevations/);
  assert.ok(f.st.flagged.some(x => x.lower === 2000 && x.type === 'wind_slab'), 'treeline -> 2000 m for the overlay');
  assert.equal(A.bound('2200'), 2200); assert.equal(A.bound(undefined), null);
});

test('several regions: Arlberg needs both Tirol and Vorarlberg; with one missing it is "partial" and shows no off-piste content', () => {
  const ar = area('ski-arlberg'), bs = bulletins('ski-arlberg', raw('ski-arlberg-calm')), now = A.devNow(bs);
  const onlyTirol = A.brief(ar, bs.filter(b => b.src === 'euregio'), wx('ski-arlberg-calm'), [{ key: 'at-08', ok: false }], now, SR);
  const st = A.assess(onlyTirol, now, ar);
  assert.equal(st.current, false); assert.equal(st.partial, true); assert.equal(st.allowOffPiste, false); assert.equal(st.snowTable, null);
  assert.deepEqual(st.missing.sort(), ['AT-08-02', 'AT-08-03-01', 'AT-08-03-02', 'AT-08-04']);
  assert.equal(Object.keys(onlyTirol.tables).length, 0, 'no table built without every region covered');
  const h = V.view(st, onlyTirol, { name: 'Arlberg', tz: ar.tz, now }); assert.match(h, /No current avalanche bulletin[\s\S]*part of this area/); assert.doesNotMatch(h, /Snow by slope direction/);
});

test('Vorarlberg: no prose at all, even when the live file has it; Euregio and AINEVA keep theirs unchanged', () => {
  const live = raw('ski-arlberg-calm'); const v = JSON.parse(JSON.stringify(live.bulletins.find(b => b.regions.some(r => r.regionID === 'AT-08-03-02'))));
  const PROSE = 'PROSE-MARKER the snowpack is weak';
  Object.assign(v, { highlights: PROSE, avalancheActivity: { highlights: PROSE, comment: PROSE }, snowpackStructure: { comment: PROSE }, weatherForecast: { comment: PROSE }, travelAdvisory: { comment: PROSE } });
  v.tendency = [{ tendencyType: 'steady', highlights: PROSE, comment: PROSE }]; v.avalancheProblems.forEach(p => { p.comment = PROSE; });
  const [b] = A.parse({ bulletins: [v] }, 'at-08', ['AT-08-03-02']);
  assert.equal(b.text, undefined); assert.doesNotMatch(JSON.stringify(b), /PROSE-MARKER/);
  const f = fixture('ski-arlberg-calm'); assert.doesNotMatch(html(f), /PROSE-MARKER/);
  assert.match(html(f), /Only the danger facts are shown here/);
  const e = bulletins('campiglio-dolomiti', raw('campiglio-dolomiti-high'))[0];
  const src = raw('campiglio-dolomiti-high').bulletins[0];
  assert.equal(e.text.act, src.avalancheActivity.comment.replace(/<br\s*\/?>/gi, '\n').replace(/[ \t]+\n/g, '\n').trim(), 'Euregio text unchanged apart from line breaks');
  for (const b2 of bulletins('les-3-vallees', raw('les-3-vallees-high'))) { assert.equal(b2.text, undefined); assert.equal(b2.probs.length, 0); assert.ok(b2.danger.some(d => d.asp && d.asp.length)); }
});

test('the brief\'s compact JSON: small, tables per ski day, weather now', () => {
  const f = fixture('campiglio-dolomiti-calm');
  assert.ok(JSON.stringify(f.brief).length < 40000, 'size ' + JSON.stringify(f.brief).length);
  assert.ok(f.brief.tables['2026-03-10']); assert.equal(f.st.skiDay, '2026-03-10');
  assert.ok(f.brief.wx && f.brief.wx.facts.top.t != null && f.brief.wx.hourly.top.t.length === 48);
  assert.match(html(f), /Base \(787 m\)[\s\S]*Top \(2,444 m\)/);
  assert.equal(A.skiDay(Date.parse('2026-03-10T16:30:00Z'), 'Europe/Rome'), '2026-03-11', 'after 17:00 local the brief is for tomorrow');
});
