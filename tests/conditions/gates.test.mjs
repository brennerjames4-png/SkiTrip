// Fail-closed gates (Verifier B, M1–M3, S1–S3): edited copies of the real fixtures, run through the same code the page and the
// trip API use. M1 no usable danger rating is never favourable; M2 one unrated region makes the whole area "not rated";
// M3 the slope overlay is switched off (and its flags cleared) as soon as the rules stop allowing it, with an injectable clock;
// S1 Conditions.state() needs level advanced_plus AND the rules accepted; S2 EAWS words parsed case-insensitively;
// S3 the snow table only when the bulletins shown are for the ski day.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const A = req('../../source/app/avalanche.js'), SR = req('../../source/app/snowrules.js'), V = req('../../source/app/condview.js');
const FX = new URL('./fixtures/', import.meta.url);
const reg = slug => JSON.parse(fs.readFileSync(new URL(`../../source/regions/${slug}/region.json`, import.meta.url), 'utf8'));
const area = slug => { const r = reg(slug); return { slug, tz: r.tz, lat: r.origin.lat, lon: r.origin.lon, avalanche: r.avalanche, treeline: SR.TREELINE[slug] }; };
const raw = name => JSON.parse(fs.readFileSync(new URL(name + '.json', FX), 'utf8'));
const wx = name => JSON.parse(fs.readFileSync(new URL('wx/' + name + '.json', FX), 'utf8'));
const slugOf = name => name.replace(/-(calm|high)$/, '');
function bulletins(slug, json) { const ar = area(slug), lists = [];
  for (const s of A.srcList(ar.avalanche.source)) lists.push(A.parse(json, s, ar.avalanche.regionIds.filter(id => A.sourceFor(ar.avalanche, id) === s)));
  return A.merge(lists); }
// a fixture, optionally edited (edit(json) changes the raw CAAML before parsing)
function fixture(name, edit) { const slug = slugOf(name), ar = area(slug), json = raw(name); if (edit) edit(json, ar);
  const real = bulletins(slug, raw(name)), bs = bulletins(slug, json), now = A.devNow(real);
  const brief = A.brief(ar, bs, wx(name), [{ key: 'fixture', ok: true }], now, SR);
  return { slug, ar, bs, now, brief, st: A.assess(brief, now, ar) }; }
const AP = { skill: 'advanced_plus', accepted: true };
const html = (f, st = f.st) => V.view(st, f.brief, { name: f.slug, tz: f.ar.tz, now: f.now, overlay: true, routes: ['Test route'] });
const ours = h => h.replace(/<details class="cvtext">[\s\S]*?<\/details>/g, '');
// every bulletin of the area: set its dangerRatings
const allRatings = r => json => { for (const b of json.bulletins) if (r === undefined) delete b.dangerRatings; else b.dangerRatings = r; };
// give one region its own bulletin with these dangerRatings (the rest keep theirs)
const oneRegion = (id, ratings) => json => { const b = json.bulletins.find(x => x.regions.some(r => r.regionID === id)); assert.ok(b, 'region ' + id);
  const c = JSON.parse(JSON.stringify(b)); c.bulletinID = (b.bulletinID || 'x') + '-only-' + id; c.regions = b.regions.filter(r => r.regionID === id); c.dangerRatings = ratings;
  b.regions = b.regions.filter(r => r.regionID !== id); json.bulletins.push(c); };
const noOffPiste = (h, msg) => { assert.doesNotMatch(h, /Snow by slope direction/, msg + ': table'); assert.doesNotMatch(h, /id="cvOv"/, msg + ': overlay toggle');
  assert.doesNotMatch(h, /Marked ski routes/, msg + ': routes'); assert.doesNotMatch(ours(h), /favourable according/, msg + ': verdict'); assert.doesNotMatch(ours(h), /\bsafe\b/i, msg); };

test('S2: EAWS danger words parsed case-insensitively; no_snow is low; no_rating and unknown words are not rated', () => {
  assert.deepEqual(['low', 'MODERATE', ' Considerable ', 'High', 'very_high', 'Very high', 'very-high', 'no_snow'].map(A.levelOf), [1, 2, 3, 4, 5, 5, 5, 1]);
  for (const v of ['no_rating', '', 'HIGHISH', 'level 3', null, undefined, 3]) assert.equal(A.levelOf(v), null, String(v));
  // a copy parsed by an older API (lv null, the word kept in v) is read again on the phone
  assert.equal(A.maxLv({ danger: [{ lv: null, v: 'HIGH' }, { lv: 2, v: 'moderate' }] }), 4);
  assert.equal(A.maxLv({ danger: [{ lv: null, v: 'no_rating' }, { lv: 2, v: 'moderate' }] }), null);
  assert.equal(A.maxLv({ danger: [] }), null);
  const f = fixture('livigno-high', allRatings([{ mainValue: 'HIGH' }]));
  assert.equal(f.st.danger, 4); assert.equal(f.st.allowOffPiste, false); assert.match(html(f), /no off-piste suggestions today/);
});

test('M1: no usable danger rating anywhere (missing, [], no_rating, unknown) is "Danger not rated": no verdict, no off-piste content', () => {
  const cases = { missing: undefined, empty: [], no_rating: [{ mainValue: 'no_rating' }], unknown: [{ mainValue: 'SEVERE' }], one_band_unrated: null };
  for (const name of ['livigno-calm', 'campiglio-dolomiti-calm', 'les-3-vallees-calm', 'ski-arlberg-calm']) for (const [k, r] of Object.entries(cases)) {
    const edit = r === null ? json => { for (const b of json.bulletins) b.dangerRatings = [{ mainValue: 'moderate', elevation: { lowerBound: '2000' } }, { mainValue: 'no_rating', elevation: { upperBound: '2000' } }]; } : allRatings(r);
    const f = fixture(name, edit), st = A.riderGate(f.st, AP), h = html(f, st), m = `${name} ${k}`;
    assert.equal(st.current, true, m); assert.equal(st.rated, false, m); assert.equal(st.allowOffPiste, false, m); assert.equal(st.snowTable, null, m); assert.equal(st.warn, false, m);
    assert.match(h, /Danger not rated/, m); assert.match(h, /gives no danger rating for this area, so SkiTrip shows no off-piste information/, m);
    noOffPiste(h, m);
    assert.match(h, /carry an avalanche transceiver/, m); assert.match(h, /not a substitute for a qualified mountain guide/, m);
    assert.deepEqual(Object.keys(f.brief.tables), [], m + ': the server builds no table either');
  }
});

test('M2: one region unrated, the others rated: the whole area is not rated (no table, no overlay, allowOffPiste false)', () => {
  for (const [name, id] of [['campiglio-dolomiti-calm', 'IT-32-TN-19'], ['ski-arlberg-calm', 'AT-08-04'], ['tignes-val-disere-calm', 'FR-10'], ['campiglio-dolomiti-high', 'IT-32-TN-05']]) {
    for (const r of [[{ mainValue: 'no_rating' }], [], [{ mainValue: 'bogus' }]]) {
      const f = fixture(name, oneRegion(id, r)), st = A.riderGate(f.st, AP), h = html(f, st), m = `${name} ${id} ${JSON.stringify(r)}`;
      assert.equal(st.current, true, m); assert.deepEqual(st.unrated, [id], m); assert.equal(st.allowOffPiste, false, m); assert.equal(st.snowTable, null, m);
      assert.ok(st.danger >= 2, m + ': the rated regions still give a level');
      assert.match(h, /no danger rating for part of this area \(/, m); assert.match(h, /not rated/, m);
      if (st.danger === 3) { assert.match(h, /cvwarn"/, m + ': §7 level-3 warning first'); noOffPiste(h.replace(/Conditions look unfavourable[^<]*/g, ''), m); }
      else { assert.match(h, /Danger not rated/, m); noOffPiste(h, m); assert.doesNotMatch(h, /cvwarn"/, m + ': no level-3 advice'); }
      assert.equal(f.brief.tables[st.skiDay], undefined, m + ': no server table for that day');
    }
  }
  // an unrated region next to a level-4 region: still the level-4 message (no suggestions), plus the note
  const f = fixture('livigno-high'), g = fixture('ski-arlberg-high', oneRegion('AT-08-04', [{ mainValue: 'no_rating' }]));
  assert.equal(g.st.danger, 4); assert.equal(g.st.allowOffPiste, false); assert.match(html(g), /no off-piste suggestions today/); assert.match(html(g), /no danger rating for part of this area/);
  assert.equal(f.st.unrated.length, 0);
});

test('S1: state needs level advanced_plus AND the rules accepted (true), on top of the bulletin rules', () => {
  const f = fixture('campiglio-dolomiti-calm'); assert.equal(f.st.allowOffPiste, true); assert.ok(f.st.snowTable);
  for (const r of [null, {}, { skill: 'intermediate', accepted: true }, { skill: 'advanced', accepted: true }, { skill: 'expert', accepted: true },
    { skill: 'advanced_plus', accepted: false }, { skill: 'advanced_plus' }, { skill: 'advanced_plus', accepted: '1' }]) {
    const st = A.riderGate(f.st, r); assert.equal(st.allowOffPiste, false, JSON.stringify(r)); assert.equal(st.snowTable, null); assert.equal(st.rider, false);
    const h = html(f, st); noOffPiste(h.replace(/Conditions look mostly favourable[^<]*/, ''), JSON.stringify(r)); assert.match(h, /only for Advanced Plus riders who accepted the rules/);
  }
  const ok = A.riderGate(f.st, AP); assert.equal(ok.allowOffPiste, true); assert.equal(ok.rider, true); assert.ok(ok.snowTable);
  assert.equal(f.st.allowOffPiste, true, 'riderGate does not change its input');
  // the rider gate never opens what the bulletin closed
  assert.equal(A.riderGate(fixture('livigno-high').st, AP).allowOffPiste, false);
});

test('S3: the header names the bulletin\'s day; a bulletin for another day than the ski day gives no snow table and says so', () => {
  const f = fixture('campiglio-dolomiti-calm'); assert.equal(f.st.bulletinDay, f.st.skiDay); assert.match(html(f), /Tuesday 10 March/);
  // 17:30 local on the day, with the day's (morning-update) bulletin edited to run to midnight, AINEVA-style:
  // ski day = tomorrow, bulletin shown = today's
  const g = fixture('campiglio-dolomiti-high', json => { for (const b of json.bulletins) b.validTime.endTime = b.validTime.endTime.slice(0, 10) + 'T22:59:00Z'; });
  const g0 = fixture('campiglio-dolomiti-high'), t = Date.parse(g0.st.skiDay + 'T16:30:00Z'), st = A.assess(g.brief, t, g.ar);
  assert.equal(st.current, true); assert.equal(st.bulletinDay, g0.st.skiDay); assert.notEqual(st.skiDay, st.bulletinDay); assert.equal(st.snowTable, null);
  const h = V.view(st, g.brief, { name: 'x', tz: g.ar.tz, now: t });
  assert.match(h, /This is the bulletin for Thursday 5 February\. SkiTrip doesn't have the one for Friday 6 February yet/);
});

// a fake SlopeOverlay recording what it was told
function fakeOverlay() { const o = { on: false, flags: [], calls: [], avail: true,
  available: () => o.avail, set: v => { o.calls.push(['set', v]); o.on = !!v; return o.on; }, flag: l => { o.calls.push(['flag', l.length]); o.flags = l; return l.length; } }; return o; }

test('M3: the overlay goes off and its flags are cleared when the rules stop allowing it (injectable clock)', () => {
  const calm = fixture('campiglio-dolomiti-high'), ov = fakeOverlay();
  const env = { now: calm.now, brief: calm.brief, rider: { ...AP }, sameArea: true };
  const state = () => { const s = A.riderGate(A.assess(env.brief, env.now, calm.ar), env.rider); return env.sameArea ? s : { ...s, allowOffPiste: false }; };
  const g = A.overlayGuard({ state, overlay: () => ov });
  // on: allowed at danger 3, the bulletin's flags passed on
  assert.equal(g.turnOn(), true); assert.equal(ov.on, true); assert.ok(ov.flags.length > 0); assert.equal(g.isOn(), true);
  // still inside validity: a check keeps it
  env.now += 3600e3; assert.equal(g.check(), true); assert.equal(ov.on, true);
  // the bulletin runs out (panel closed: only the timer calls check)
  const end = A.assess(env.brief, calm.now, calm.ar).validUntil; env.now = end + 60e3;
  assert.equal(g.check(), false); assert.equal(ov.on, false); assert.deepEqual(ov.flags, []); assert.equal(g.isOn(), false);
  assert.deepEqual(ov.calls.slice(-2), [['set', false], ['flag', 0]]);
  // refused while not allowed
  assert.equal(g.turnOn(), false); assert.equal(ov.on, false);
  // level change away from Advanced Plus
  env.now = calm.now; assert.equal(g.turnOn(), true); env.rider = { skill: 'intermediate', accepted: true }; g.check(); assert.equal(ov.on, false); assert.deepEqual(ov.flags, []);
  // rules not accepted (a phone moved from expert that declined)
  env.rider = { skill: 'advanced_plus', accepted: false }; assert.equal(g.turnOn(), false);
  env.rider = { ...AP };
  // danger rises to 4 (a refreshed brief)
  assert.equal(g.turnOn(), true); const high = fixture('campiglio-dolomiti-high', allRatings([{ mainValue: 'high' }])); env.brief = high.brief; g.check(); assert.equal(ov.on, false); assert.deepEqual(ov.flags, []);
  // not rated
  env.brief = calm.brief; assert.equal(g.turnOn(), true); env.brief = fixture('campiglio-dolomiti-high', oneRegion('IT-32-TN-19', [{ mainValue: 'no_rating' }])).brief; g.check(); assert.equal(ov.on, false);
  // area switch (or a fixture for another area): not this area's overlay
  env.brief = calm.brief; assert.equal(g.turnOn(), true); env.sameArea = false; g.check(); assert.equal(ov.on, false);
  env.sameArea = true;
  // offline kept brief over 24 h old
  assert.equal(g.turnOn(), true); env.now = A.assess(calm.brief, calm.now, calm.ar).issuedAt + 24 * 3600e3 + 60e3; g.check(); assert.equal(ov.on, false);
  // no overlay module / not available: never on
  env.now = calm.now; ov.avail = false; assert.equal(g.turnOn(), false); ov.avail = true;
  const g2 = A.overlayGuard({ state, overlay: () => null }); assert.equal(g2.turnOn(), false); assert.equal(g2.check(), false);
  // a newer bulletin with other flags while allowed: the flags follow it
  assert.equal(g.turnOn(), true); const before = JSON.stringify(ov.flags), c2 = fixture('campiglio-dolomiti-calm'); env.brief = c2.brief; env.now = c2.now;
  const want = c2.st.flagged.map(f => ({ aspects: f.aspects, lower: f.lower, upper: f.upper }));
  assert.equal(g.check(), true); assert.equal(ov.on, true); assert.deepEqual(ov.flags, want); assert.notEqual(JSON.stringify(want), before);
  g.off(); assert.equal(ov.on, false); assert.deepEqual(ov.flags, []);
});

test('M3/S1/S4 wiring in the page code: guard on the timer, visibilitychange, level change and refresh; dev button gated', () => {
  const c = fs.readFileSync(new URL('../../source/app/cond.js', import.meta.url), 'utf8'), s = fs.readFileSync(new URL('../../source/app/slope.js', import.meta.url), 'utf8');
  assert.match(c, /Avalanche\.riderGate\(/); assert.match(c, /Avalanche\.overlayGuard\(/);
  assert.match(c, /setInterval\(\(\)=>\{guard\.check\(\);/, 'timer runs the guard whether the panel is open or not');
  assert.match(c, /addEventListener\('visibilitychange',\(\)=>\{guard\.check\(\)/);
  assert.match(c, /addEventListener\('skill',\(\)=>\{syncChip\(\);guard\.check\(\)/);
  assert.equal((c.match(/guard\.check\(\);if\(open\(\)\)render\(\)\}/g) || []).length, 2, 'after every refresh (API and fixture)');
  assert.doesNotMatch(c, /SlopeOverlay\.set\(/, 'only the guard switches the overlay');
  assert.match(s, /btn\('Slope overlay',b=>\{const C=window\.Conditions;if\(!C\|\|typeof C\.toggleOverlay!=='function'\)return;C\.toggleOverlay\(\)/);
  assert.match(s, /if\(\/\^\(localhost\|127/);
});

// Lead fixes after the re-check: §7 "danger 3: warning first" also when part of the area is unrated; prototype keys are not
// danger levels; a level / rules change in another tab closes the gate at once (storage event).
test('danger 3 with one unrated region: the level-3 warning and guide line still come first, no off-piste content', () => {
  const f = fixture('campiglio-dolomiti-high', oneRegion('IT-32-TN-05', [])), st = A.riderGate(f.st, AP), h = html(f, st);
  assert.equal(st.allowOffPiste, false);
  const w = h.indexOf('Avalanche danger 3 (considerable)'), n = h.indexOf('no danger rating for part of this area');
  assert.ok(w >= 0, 'level-3 warning shown'); assert.ok(n > w, 'not-rated note after the warning');
  assert.match(h, /go with a qualified mountain guide/); assert.doesNotMatch(h, /<b>Danger not rated<\/b>/);
  noOffPiste(h.replace(/Conditions look unfavourable[^<]*/g, ''), 'level 3 + unrated');
});
test('prototype keys are not danger levels and do not break the view', () => {
  for (const v of ['__proto__', 'constructor', 'toString', 'hasOwnProperty']) assert.equal(A.levelOf(v), null, v);
  const f = fixture('livigno-calm', allRatings([{ mainValue: '__proto__' }])), st = A.riderGate(f.st, AP);
  assert.equal(st.allowOffPiste, false); noOffPiste(html(f, st), '__proto__ rating');
});
test('a level or rules change in another tab closes the gate at once (storage listener wired)', () => {
  const c = fs.readFileSync(new URL('../../source/app/cond.js', import.meta.url), 'utf8');
  assert.match(c, /addEventListener\('storage',\(\)=>\{syncChip\(\);guard\.check\(\)/);
});
