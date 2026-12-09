// Live status for the Skicircus Saalbach, SkiWelt and Portes du Soleil (added 9 Dec 2026): parsers on markup copied from the live pages,
// and the matchers on real readings of 9 Dec 2026 against the built maps (data.json).
// Fixtures: saalbach_codes_2026-12-09.json (every code and state read from saalbach.com that morning: L lifts, P pistes, R ski routes, "+" open),
// skiwelt_feed_compact_2026-12-09.json (the skiwelt.at feed's number, title, location, state, type per lift and run).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), LP = req('../../source/app/live_parsers.js');
const FX = new URL('./fixtures/', import.meta.url), REGS = new URL('../../source/regions/', import.meta.url);
const json = u => JSON.parse(fs.readFileSync(u, 'utf8'));

// saalbach.com row markup as served on 9 Dec 2026 (lift, piste, ski route after an empty span, a "no status" item)
const SAAL = `<div id="lifte"><div class="mb70"><div class="info-row--head info-row--head-lift"><h4>gondolas</h4>28/30</div>
<div class="col col-sm-4"><div class="info-row fz20"><div class="row"><div class="col-xs-2"><span class="icon icon-checkmark state state-open text-white" aria-label="operating"></span></div>
<div class="col-xs-10"><span class="fz16 mr10">E1</span>Reckmoos Nord I </div></div></div></div>
<div class="col col-sm-4"><div class="info-row fz20"><div class="row"><div class="col-xs-2"><span class="icon icon-close state state-close" aria-label="closed"></span></div>
<div class="col-xs-10"><span class="fz16 mr10">L13</span>Übungslift </div></div></div></div></div></div>
<div id="pisten"><div class="mb70"><div class="info-row--head row"><span class="state state-easy d-ib"></span></div>
<div class="col col-sm-2"><div class="info-row fz20"><div class="row"><div class="col-xs-4"><span class="icon state state-open"></span></div><div class="col-xs-8"><span class="fz16 mr10 text-state-easy">40a</span></div></div></div></div>
<div class="col col-sm-2"><div class="info-row fz20"><div class="row"><div class="col-xs-4"><span class="icon state state-inactive"></span></div><div class="col-xs-8"><span class="fz16 mr10 text-state-medium">161a</span></div></div></div></div></div>
<div class="mb70"><div class="info-row--head"><span class="state state-tour d-ib"></span><h4>ski routes</h4>1/19</div>
<div class="col col-sm-4" data-oid="326257"><div class="info-row fz20"><div class="row"><div class="col-xs-2"><span class="icon state state-close"></span></div><div class="col-xs-10"> <span></span>40a </div></div></div></div></div></div>
<div id="alpincard"><div class="info-row fz20"><div class="col-xs-10"><span>X9</span>not ours</div></div></div>`;

test('saalbach.com: codes, states, pistes and ski routes kept apart, the Alpin Card tab ignored', () => {
  const r = LP.saalbach(SAAL);
  assert.deepEqual(r.map(x => [x.kind, x.route, x.no, x.open]), [['lifts', false, 'E1', true], ['lifts', false, 'L13', false], ['slopes', false, '40a', true], ['slopes', false, '161a', null], ['slopes', true, '40a', false]]);
  assert.equal(r[0].name, 'Reckmoos Nord I');
});

test('Saalbach: every map lift and the coded runs match the 9 Dec reading', () => {
  const f = json(new URL('saalbach_codes_2026-12-09.json', FX)), it = [];
  for (const [k, kind, route] of [['L', 'lifts', false], ['P', 'slopes', false], ['R', 'slopes', true]]) f[k].split(' ').forEach(t => it.push({ kind, route, no: t.slice(0, -1), open: t.endsWith('+') }));
  const d = json(new URL('skicircus-saalbach/data.json', REGS));
  const m = LP.matchSaalbach(it, d.lifts.map((L, i) => ({ i, no: L.no })), d.runs.map((r, i) => ({ i, name: r.n })));
  assert.equal(m.lifts.size, d.lifts.length, 'all lifts by code');
  const names = new Set(d.runs.filter(r => r.n).map(r => r.n)), hit = new Set([...m.runs.keys()].map(i => d.runs[i].n));
  assert.ok(hit.size >= 150, `run names matched ${hit.size} of ${names.size}`);
  const i = d.lifts.findIndex(L => L.no === 'L3'); assert.equal(m.lifts.get(i).open, false, 'L3 closed that morning');
  // a code listed twice with different states is left out
  const two = LP.matchSaalbach([{ kind: 'lifts', no: 'A1', open: true }, { kind: 'lifts', no: 'A1', open: false }], [{ i: 0, no: 'A1' }], []);
  assert.equal(two.lifts.size, 0);
});

test('SkiWelt feed: parse, lifts by number, runs by number + name', () => {
  const f = json(new URL('skiwelt_feed_compact_2026-12-09.json', FX));
  const feed = a => JSON.stringify({ items: a.map(x => ({ number: x[0], title: x[1], location: x[2], state: x[3], facilityTypeIdentifier: x[4] })) });
  const it = [...LP.skiwelt(feed(f.l), 'lifts'), ...LP.skiwelt(feed(f.r), 'slopes')];
  assert.equal(it.length, 310);
  assert.equal(it.find(x => x.name === "Ellmi's magic carpet downhill I").open, true, 'HTML entities decoded');
  const d = json(new URL('skiwelt/data.json', REGS));
  const m = LP.matchSkiwelt(it, d.lifts.map((L, i) => ({ i, no: L.no })), d.runs.map((r, i) => ({ i, no: r.no, name: r.n })));
  assert.equal(m.lifts.size, d.lifts.length, 'all lifts by number');
  assert.ok(m.runs.size >= 250, `run segments matched ${m.runs.size}`);
  assert.equal(LP.skiwelt('not json', 'lifts').length, 0);
});

// en.portesdusoleil.com row markup as served on 9 Dec 2026
const PDS = `<div class="snowflake-sector-single snowflake-card"><span class="sector-name">Super chatel</span>
<div class="info-content piste-wrapper isRel"><div class="sector-sub-header"><span class="title">Slopes</span><span class="val">23/23</span></div><ul class="sector-content list-unstyled">
<li class="item" data-color="green" ><span class="wicon wicon-009-station-ski-alpin green"></span><span class="show-for-sr">Piste verte</span><span class="title">Coquelet</span><div class="horaires"></div><span class="status prepare">Coming soon</span></li></ul></div>
<div class="info-content"><div class="sector-sub-header"><span class="title">Ski lifts</span></div><ul>
<li class="item"><span class="wicon wicon-000-station-teleski "></span><span class="title">Tc super-chÂtel</span><div class="horaires">08:30 - 17:00</div><span class="status open">Opened</span></li>
<li class="item"><span class="wicon"></span><span class="title">Ts des raverettes</span><div class="horaires"></div><span class="status closed">Closed</span></li></ul></div></div>
<div class="snowflake-sector-single"><span class="sector-name">Liaisons champery</span><div class="info-content"><div class="sector-sub-header"><span class="title">Liaisons</span></div>
<ul><li class="item"><span class="title">Crosets-avoriaz</span><span class="status open">Opened</span></li></ul></div></div>
<div class="snowflake-sector-single"><span class="sector-name">Remontees champery</span><div class="info-content"><div class="sector-sub-header"><span class="title">Ski lifts</span></div>
<ul><li class="item" ><span class="title">7 champery-croix de culet</span><span class="length marg-right-sm">2.144 km</span><div class="horaires"></div><span class="status open">Opened</span></li></ul></div></div>`;

test('Portes du Soleil pages: type words and Swiss numbers off the names, prepare = no information, links skipped', () => {
  const r = LP.pds(PDS);
  assert.deepEqual(r.map(x => [x.kind, x.valley, x.no, x.name, x.open, x.diff]), [
    ['slopes', 'Super chatel', '', 'Coquelet', null, 'G'], ['lifts', 'Super chatel', '', 'super-chÂtel', true, ''], ['lifts', 'Super chatel', '', 'des raverettes', false, ''], ['lifts', 'champery', '7', 'champery-croix de culet', true, '']]);
  assert.equal(r[1].hrs, '08:30 - 17:00');
  const reg = json(new URL('portes-du-soleil/region.json', REGS)), d = json(new URL('portes-du-soleil/data.json', REGS));
  const things = d.lifts.map((L, i) => ({ kind: 'lifts', i, name: L.n, area: L.a, type: L.t }));
  const m = LP.match3v(r, things, reg.live);
  const got = [...m.lifts].map(([i, x]) => d.lifts[i].n + '=' + x.open).sort();
  assert.deepEqual(got, ['Champery-Croix de Culet=true', 'Des Raverettes=false', 'Super-Châtel=true'], 'a name found once on the whole map matches outside its sector too');
});

test('Gudauri (mta.ski feed): statuses, Tbilisi hours, every map lift matched by name', () => {
  const f = json(new URL('gudauri_mta_compact_2026-12-09.json', FX));
  const assets = [...f.lifts.map(([n, t], k) => ({ assetId: 'l' + k, name: n, type: 'lift', liftType: t, effectiveStatus: k === 0 ? 'OPEN' : k === 1 ? 'WIND_HOLD' : 'CLOSED', operatingFrom: '2026-12-09T06:00:00+00:00', operatingTo: '2026-12-09T13:00:00+00:00' })),
    ...f.trails.split(', ').map((n, k) => ({ assetId: 't' + k, name: n, type: 'trail', effectiveStatus: 'CLOSED' }))];
  const it = LP.mta(JSON.stringify({ assets }), 'Asia/Tbilisi');
  assert.deepEqual([it[0].open, it[0].hrs, it[0].type, it[1].open, it[2].open], [true, '10:00 - 17:00', 'g', null, false]);
  const reg = json(new URL('gudauri/region.json', REGS)), d = json(new URL('gudauri/data.json', REGS));
  const m = LP.match3v(it, [...d.lifts.map((L, i) => ({ kind: 'lifts', i, name: L.n, area: L.a, type: L.t })), ...d.runs.map((r, i) => ({ kind: 'slopes', i, name: r.n, area: r.a, diff: r.k })).filter(t => t.name)], reg.live);
  assert.equal(m.lifts.size, d.lifts.length);
  assert.equal(m.lifts.get(d.lifts.findIndex(L => L.n === 'Truso')).open, true);
});

test('region.json live config of the three areas: daily, trip API adapters that exist', () => {
  const st = fs.readFileSync(new URL('../../source/app/status.js', import.meta.url), 'utf8');
  for (const [slug, ad] of [['skicircus-saalbach', 'saalbach'], ['skiwelt', 'skiwelt'], ['portes-du-soleil', 'pds'], ['gudauri', 'mta']]) {
    const live = json(new URL(slug + '/region.json', REGS)).live;
    assert.equal(live.adapter, ad); assert.equal(live.every, 'daily'); assert.match(live.after, /^\d\d:\d\d$/);
    assert.ok(new RegExp('[{,]' + ad + '[:,}]').test(st.match(/LIVE_ADAPTERS=\{[^}]*\}/)[0]), ad + ' in LIVE_ADAPTERS');
  }
});

// SkiWelt hours (added 9 Dec 2026): today's scheduled time from the feed's operatingTimes, as published for "6er Gondelbahn Hochbrixen"
// plus a 12 Feb early-bird period (07:30) and a weekdays-only period that must be ignored.
test('SkiWelt lifts carry today\'s scheduled hours from operatingTimes', () => {
  const ot = [{ dateFrom: '2026-12-05T08:30:00', dateTo: '2027-01-29T16:00:00', timeFrom: '08:30', timeTo: '16:00', weekdays: 127 },
    { dateFrom: '2027-01-30T08:30:00', dateTo: '2027-03-29T16:15:00', timeFrom: '08:30', timeTo: '16:15', weekdays: 127 },
    { dateFrom: '2027-02-12T07:30:00', dateTo: '2027-03-29T16:15:00', timeFrom: '07:30', timeTo: '16:15', weekdays: 127 },
    { dateFrom: '2027-02-12T07:00:00', dateTo: '2027-03-29T16:15:00', timeFrom: '07:00', timeTo: '16:15', weekdays: 8 }];
  const body = st => JSON.stringify({ items: [{ number: 1, title: '6er Gondelbahn Hochbrixen', state: st, operatingTimes: ot }] });
  const at = d => LP.skiwelt(body('opened'), 'lifts', new Date(d + 'T10:00:00Z'))[0].hrs;
  assert.equal(at('2026-12-09'), '08:30 - 16:00');
  assert.equal(at('2027-02-01'), '08:30 - 16:15');
  assert.equal(at('2027-02-20'), '07:30 - 16:15');
  assert.equal(at('2027-05-01'), '');
  assert.equal(LP.skiwelt(body('closed'), 'lifts', new Date('2026-12-09T10:00:00Z'))[0].hrs, '');
  assert.equal(LP.skiwelt(body('opened'), 'slopes', new Date('2026-12-09T10:00:00Z'))[0].hrs, '');
});

// Bansko (added 9 Dec 2026, owner's choice: once a day): banskoski.com's lifts-and-slopes block, fixture
// bansko_lifts_menu_2026-12-09.html (rows and states as read that morning), matched against the built map.
test('Bansko: parses the lifts menu and matches every map lift and numbered run', () => {
  const it = LP.bansko(fs.readFileSync(new URL('bansko_lifts_menu_2026-12-09.html', FX), 'utf8'));
  const lifts = it.filter(x => x.kind === 'lifts'), runs = it.filter(x => x.kind === 'slopes');
  assert.equal(lifts.length, 14); assert.equal(runs.length, 17);
  assert.deepEqual(lifts.filter(x => x.open).map(x => x.name), ['Cabin', 'Kolarski', 'Stara kotva', 'Detska kotva', 'Panitsa B']);
  assert.deepEqual(runs.map(x => x.no), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '14', '15', '16', '17', '18']);
  const d = json(new URL('bansko/data.json', REGS));
  const m = LP.matchBansko(it, d.lifts.map((L, i) => ({ i, name: L.n, type: L.t })), d.runs.map((r, i) => ({ i, no: r.no })).filter((o, i) => d.runs[i].n));
  const missed = d.lifts.filter((L, i) => !m.lifts.has(i)).map(L => L.n);
  assert.deepEqual(missed.sort(), ['Baby Drag (Bansko gondola base)', 'Panitsa A', 'Panitsa C', 'Panitsa D']);   // not on the operator's list
  assert.equal(m.lifts.get(d.lifts.findIndex(L => L.n === 'Gondola Chalin Valog - Banderishka Poliana')).name, 'Cabin');
  assert.deepEqual(it.filter(x => !m.used.has(x)).map(x => x.no + ' ' + x.name), ['14 Tsarna Mogila']);   // run 14 is not drawn (closed all season)
  assert.equal(LP.bansko('<html>no block</html>').length, 0);
});
