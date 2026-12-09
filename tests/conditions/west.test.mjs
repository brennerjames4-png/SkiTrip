// West areas Phase 0 (docs/areas-west/FOUNDATION.md, AVALANCHE.md): Andorra and Bulgaria ship "not rated" (no `avalanche` key),
// no listed source owns Andorra's EAWS ids (fail closed), the real SMA (Andorra) times never pass the 24 h gate during ski
// hours (why it is not wired), and the French massifs of the new areas (FR-12 Alpe d'Huez, FR-03 Chamonix) parse with names.
// Fixtures: ad-sma-eaws-2026-02-17.json / ad-sma-eaws-2026-12-07.json (EAWS AD files, unchanged), fr-west-2026-12-07.json (EAWS
// FR aggregate of 7 Dec 2026 cut to FR-03 and FR-12), test-ad / test-bg / test-alpe-fr12 .region.json (fixture areas).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js'), SR = req('../../source/app/snowrules.js'), V = req('../../source/app/condview.js');
const FX = new URL('./fixtures/', import.meta.url);
const raw = name => JSON.parse(fs.readFileSync(new URL(name + '.json', FX), 'utf8'));
const AP = { skill: 'advanced_plus', accepted: true };
const fxArea = name => { const r = raw(name + '.region'); return { slug: r.slug, name: r.name, tz: r.tz, lat: r.origin.lat, lon: r.origin.lon, avalanche: r.avalanche || null, treeline: 2000 }; };
const ours = h => h.replace(/<details class="cvtext">[\s\S]*?<\/details>/g, '');
const noOffPiste = (h, msg) => { assert.doesNotMatch(h, /Snow by slope direction/, msg + ': table'); assert.doesNotMatch(h, /id="cvOv"/, msg + ': overlay toggle');
  assert.doesNotMatch(h, /Marked ski routes/, msg + ': routes'); assert.doesNotMatch(ours(h), /favourable according/, msg + ': verdict'); assert.doesNotMatch(ours(h), /\bsafe\b/i, msg); };
const view = (st, brief, ar, now) => V.view(st, brief, { name: ar.name, tz: ar.tz, now, fT: v => v + '°', fZ: v => v + ' m', fW: v => v + ' km/h', overlay: true, routes: ['Test route'] });

test('Andorra and Bulgaria fixture areas: not rated (no avalanche key), no off-piste content, the page says why', () => {
  const now = Date.parse('2027-01-15T09:00:00Z');
  for (const name of ['test-ad', 'test-bg']) {
    const ar = fxArea(name);
    assert.equal(ar.avalanche, null, name + ': no avalanche key');
    const st = A.riderGate(A.assess(null, now, ar), AP);
    assert.equal(st.current, false, name); assert.equal(st.allowOffPiste, false, name); assert.equal(st.danger, null, name);
    assert.deepEqual(A.credits(ar.avalanche), [], name + ': no credit line');
    noOffPiste(view(st, null, ar, now), name);
  }
  // cond.js shows this fixed text for an area with no avalanche key (as Gudauri) instead of the brief
  const cond = fs.readFileSync(new URL('../../source/app/cond.js', import.meta.url), 'utf8');
  assert.match(cond, /if\(!REG\.avalanche&&!FIX\)\{listp\.innerHTML=[^}]*There is no avalanche bulletin source for this area yet, so SkiTrip shows no off-piste information here\./);
});

test('no listed source owns an Andorra id: AD-01 under meteofrance gets no bulletin (fail closed)', () => {
  for (const src of ['meteofrance', ['meteofrance', 'slf'], ['euregio', 'aineva', 'at-08', 'meteofrance', 'slf']]) assert.equal(A.sourceFor({ source: src }, 'AD-01'), null, JSON.stringify(src));
  assert.ok(!Object.values(A.SOURCES).some(S => S.ids.test('AD-01') || S.ids.test('BG-01')), 'no source pattern matches AD- or BG-');
  // routing asks the Météo-France parser for none of them, so even the real SMA file yields nothing
  assert.deepEqual(A.idsFor({ source: 'meteofrance', regionIds: ['AD-01', 'AD-02'] }, 'meteofrance'), []);
  const ar = Object.assign(fxArea('test-ad'), { avalanche: { source: 'meteofrance', regionIds: ['AD-01', 'AD-02'] } }), now = Date.parse('2026-02-17T09:00:00Z');
  const bs = A.merge([A.parse(raw('ad-sma-eaws-2026-02-17'), 'meteofrance', A.idsFor(ar.avalanche, 'meteofrance'))]);
  const st = A.riderGate(A.assess(A.brief(ar, bs, null, [], now, SR), now, ar), AP);
  assert.deepEqual(st.missing, ['AD-01', 'AD-02']); assert.equal(st.allowOffPiste, false);
});

test('SMA (Andorra) via EAWS: publication time is the issue date at 00:00, so no bulletin is current during ski hours', () => {
  // the same compact shape parse() makes, built by hand (there is no `sma` source on purpose: AVALANCHE.md)
  const compact = json => json.bulletins.map(b => ({ id: b.bulletinID, src: 'x', pub: Date.parse(b.publicationTime), from: Date.parse(b.validTime.startTime), to: Date.parse(b.validTime.endTime),
    regions: b.regions.map(r => ({ id: r.regionID, name: r.regionID })), danger: b.dangerRatings.map(r => ({ lv: A.levelOf(r.mainValue), v: r.mainValue, lo: null, hi: null, per: r.validTimePeriod })), probs: [], tend: [] }));
  const feb = compact(raw('ad-sma-eaws-2026-02-17'));
  assert.deepEqual(feb.map(b => b.regions[0].id), ['AD-01', 'AD-02', 'AD-03']);
  assert.deepEqual(feb.map(b => A.maxLv(b)), [4, 3, 3], 'high in the North Zone, considerable elsewhere');
  for (const b of feb) {
    assert.equal(new Date(b.pub).toISOString(), '2026-02-15T23:00:00.000Z', 'publicationTime = 16 Feb 00:00 local, a date only');
    assert.equal(A.isCurrent(b, Date.parse('2026-02-17T08:00:00Z')), false, '09:00 on the ski day: 33 h after "publication"');
    assert.equal(A.isCurrent(b, Date.parse('2026-02-17T13:00:00Z')), false, '14:00 on the ski day');
    assert.equal(A.isCurrent(b, Date.parse('2026-02-16T16:00:00Z')), true, '17:00 the evening before: the only current window (16:00-24:00)');
    assert.equal(A.isCurrent(b, Date.parse('2026-02-16T23:30:00Z')), false, 'after midnight it is over 24 h old');
  }
  // pre-season file: the source gives idstate 0 for every zone and the aggregate writes it as no_snow, which our scale reads as low
  const dec = compact(raw('ad-sma-eaws-2026-12-07'));
  assert.ok(dec.every(b => b.danger.length === 1 && b.danger[0].v === 'no_snow' && b.danger[0].lv === 1), 'no_snow -> level 1 (why idstate 0 would need its own handling)');
});

test('French massifs of the new areas: FR-12 Grandes-Rousses (Alpe d\'Huez), FR-03 Mont-Blanc (Chamonix) parse with names, facts only', () => {
  const json = raw('fr-west-2026-12-07');
  const bs = A.parse(json, 'meteofrance', ['FR-03', 'FR-12']);
  assert.deepEqual(bs.map(b => b.regions[0].name).sort(), ['Grandes-Rousses', 'Mont-Blanc']);
  assert.ok(bs.every(b => b.iss === 'Météo-France' && !b.text), 'Météo-France: no prose (prose:false)');
  const ar = fxArea('test-alpe-fr12'), mine = A.merge([A.parse(json, 'meteofrance', A.idsFor(ar.avalanche, 'meteofrance'))]), now = Date.parse('2026-12-07T08:00:00Z');
  assert.equal(mine.length, 1);
  const brief = A.brief(ar, mine, null, [{ key: 'fixture', ok: true }], now, SR), st = A.riderGate(A.assess(brief, now, ar), AP);
  assert.equal(st.current, true); assert.equal(st.rated, true); assert.equal(st.danger, 1); assert.deepEqual(st.missing, []);
  assert.deepEqual(brief.credit, [A.SOURCES.meteofrance.credit]);
  const h = view(st, brief, ar, now);
  for (const s of ['Météo-France', 'Grandes-Rousses', A.GEAR, A.GUIDE]) assert.ok(h.includes(s.replace(/'/g, '&#39;')), 'brief shows: ' + s);
  assert.ok(!/No current avalanche bulletin/.test(h));
  // Chamonix (FR-03): moderate above, low below on 7 Dec
  const ch = bs.find(b => b.regions[0].id === 'FR-03');
  assert.equal(A.maxLv(ch), 2);
});

test('Europe/Andorra and Europe/Sofia: bulletin dates and the ski day follow the area clock (winter and summer time)', () => {
  const t = Date.parse('2027-01-15T15:30:00Z');   // 16:30 in Andorra, 17:30 in Sofia
  assert.equal(A.localHour(t, 'Europe/Andorra'), 16.5); assert.equal(A.localHour(t, 'Europe/Sofia'), 17.5);
  assert.equal(A.skiDay(t, 'Europe/Andorra'), '2027-01-15', 'before 17:00: today');
  assert.equal(A.skiDay(t, 'Europe/Sofia'), '2027-01-16', 'after 17:00: tomorrow');
  const s = Date.parse('2027-04-01T21:30:00Z');    // after the last Sunday of March: Andorra 23:30 (UTC+2), Sofia 00:30 next day (UTC+3)
  assert.equal(A.ymd(s, 'Europe/Andorra'), '2027-04-01'); assert.equal(A.ymd(s, 'Europe/Sofia'), '2027-04-02');
});
