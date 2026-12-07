// Zermatt-Cervinia live status: the two parsers on real captures (7 Dec 2026, pre-season), the matching on the built area, and the trip API's two rates
// (cervinia.it every 10 minutes, matterhornparadise.ch once a day, appended only when today's reading exists). node --test tests/live/zermatt-cervinia.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../../source/app/live_parsers.js');
const fx = n => fs.readFileSync(new URL('./fixtures/' + n, import.meta.url), 'utf8');
const R = n => JSON.parse(fs.readFileSync(new URL('../../source/regions/zermatt-cervinia/' + n, import.meta.url), 'utf8'));
const D = R('data.json'), cfg = R('region.json').live;
const it = P.cervinoImpianti(fx('zermatt_cervinia_cervinia_impianti.html'));
const tabs = [['3000412', 'Gornergrat'], ['3000415', 'Sunnegga-Rothorn'], ['3000416', 'Glacier Paradise']];
const zb = tabs.flatMap(([t, s]) => P.matterhornTab(fx(`zermatt_cervinia_facility_tab_${t}.json`), s));

test('cervinia.it page: 25 lifts and 53 runs of the three Italian sectors, all closed (etat F), no Zermatt, Liaison, Chamois or Torgnon rows', () => {
  assert.equal(it.length, 78); assert.equal(it.filter(x => x.kind === 'lifts').length, 25); assert.equal(it.filter(x => x.kind === 'slopes').length, 53);
  assert.deepEqual([...new Set(it.map(x => x.sector))].sort(), ['CERVINIA IMPIANTI', 'CERVINIA PISTE', 'VALTOURNENCHE']);
  assert.ok(it.every(x => x.src === 'cervino' && x.state === 'F' && x.open === false));
  assert.deepEqual(it[1], { src: 'cervino', kind: 'lifts', sector: 'VALTOURNENCHE', no: '', name: 'Salette', open: false, state: 'F', hrs: '', type: 'TC' });
  const r = it.find(x => x.kind === 'slopes' && x.name === 'Du Col'); assert.deepEqual([r.sector, r.no, r.diff], ['VALTOURNENCHE', '10', 'B']);
  assert.ok(it.some(x => x.kind === 'slopes' && x.no === '8Bis') && it.some(x => x.kind === 'slopes' && x.no === '5A'));
  assert.ok(!it.some(x => /Matterhorn|Furi|Gornergrat|Collet/.test(x.name)));
});
test('cervinia.it: an unknown etat code is no information, never open; a changed page gives no rows', () => {
  const h = fx('zermatt_cervinia_cervinia_impianti.html'), j = h.indexOf('impianti:{SECTEUR:'), k = h.indexOf('etat:', j);
  const odd = P.cervinoImpianti(h.slice(0, k) + 'etat:"Z"' + h.slice(h.indexOf(',type:', k)));
  assert.equal(odd.filter(x => x.state === 'Z').length, 1); assert.equal(odd.find(x => x.state === 'Z').open, null);
  assert.deepEqual(P.cervinoImpianti(''), []); assert.deepEqual(P.cervinoImpianti('<html>maintenance</html>'), []); assert.deepEqual(P.cervinoImpianti('window.__NUXT__=(function(a){return{}}(1));'), []);
});
test('matterhornparadise.ch tabs: 21 lifts with numeric ids, all closed; the dot class is_open is the only open; garbage gives no rows', () => {
  assert.equal(zb.length, 21); assert.ok(zb.every(x => x.src === 'zbag' && x.kind === 'lifts' && /^30\d{5}$/.test(x.id) && x.open === false));
  assert.equal(new Set(zb.map(x => x.id)).size, 21);
  const frag = JSON.parse(fx('zermatt_cervinia_facility_tab_3000412.json')).html;
  assert.equal(P.matterhornTab(frag.replace('is-closed', 'is-open'), 'x')[0].open, null, 'the open class with the text still Closed is not open');
  assert.equal(P.matterhornTab(frag.replace('is-closed', 'is-open').replace('>Closed<', '>Open<'), 'x')[0].open, true);
  assert.equal(P.matterhornTab(frag.replace('is-closed', 'is-weird'), 'x')[0].open, null);
  assert.deepEqual(P.matterhornTab(''), []); assert.deepEqual(P.matterhornTab('{"html":""}'), []); assert.deepEqual(P.matterhornTab('nope'), []);
});
test('matching on the built area: Italian lifts by alias, Zermatt lifts by alias, the rail legs, Italian runs by sector and number', () => {
  const lifts = D.lifts.map((l, i) => ({ i, name: l.n })), runs = D.runs.filter(r => r.n).map((r, i) => ({ i: D.runs.indexOf(r), name: r.n, no: r.no, area: r.a }));
  const m = P.matchZC([...it, ...zb], lifts, runs, cfg), name = i => D.lifts[i].n;
  const italian = [...m.lifts].filter(([, x]) => x.src === 'cervino').map(([i]) => name(i)), zermatt = [...m.lifts].filter(([, x]) => x.src === 'zbag').map(([i]) => name(i));
  assert.ok(italian.length >= 18, 'Italian lifts matched: ' + italian.length); assert.ok(zermatt.length >= 15, 'Zermatt lifts matched: ' + zermatt.length);
  assert.ok(italian.includes('Valtournenche-Salette') && italian.includes('Breuil-Plan Maison (gondola)') && italian.includes('Plan Maison (chair)'));
  assert.ok(zermatt.includes('Gornergrat Bahn (rack railway Zermatt-Gornergrat)') && zermatt.includes('Matterhorn Glacier Ride II (Testa Grigia-Matterhorn Glacier Paradise)'));
  assert.ok(m.runs.size >= 20, 'Italian runs matched: ' + m.runs.size);
  for (const [i, x] of m.runs) { const r = D.runs[i]; assert.equal(String(x.no).toLowerCase(), String(r.no).toLowerCase().replace(/\.0+$/, '')); assert.ok(['Breuil-Cervinia', 'Valtournenche'].includes(r.a)); }
  assert.ok([...m.lifts.values()].every(x => x.open === false));
  assert.ok(![...m.used].some(x => /ZERMATT/i.test(x.sector || '')), 'no row of the cervinia.it Zermatt sector is ever used');
});
test('rail: open only when every leg is open, closed when one is; nothing when a leg has no answer', () => {
  const g = cfg.rail[0], legs = n => g.legs.map((l, i) => ({ src: 'zbag', kind: 'lifts', name: l, open: n[i], state: '', hrs: '08:24 - 16:24' })), L = [{ i: 7, name: g.lift }];
  assert.equal(P.matchZC(legs([true, true, true, true]), L, [], cfg).lifts.get(7).open, true);
  assert.equal(P.matchZC(legs([true, false, true, true]), L, [], cfg).lifts.get(7).open, false);
  assert.equal(P.matchZC(legs([true, null, true, true]), L, [], cfg).lifts.has(7), false);
});
test('trip API: cervinia.it every 10 minutes, Zermatt appended from the daily source; before the daily read there are no Zermatt rows', () => {
  const api = fs.readFileSync(new URL('../../db/api/index.mjs', import.meta.url), 'utf8');
  assert.match(api, /'zermatt-cervinia-zbag': \{ every: 'daily', after: '09:45', tz: 'Europe\/Zurich'/);
  assert.match(api, /'zermatt-cervinia': \{ minItems: 40/);
  assert.match(api, /liveDaily\('zermatt-cervinia-zbag', LIVE_SOURCES\['zermatt-cervinia-zbag'\]\)/);
  assert.ok(!/ZERMATT/.test(api.slice(api.indexOf("'zermatt-cervinia': {"), api.indexOf("'zermatt-cervinia': {") + 700).replace(/cervinia\.it ZERMATT sector/g, '')), 'the 10-minute read never names the Zermatt sector');
  assert.ok(api.indexOf("'zermatt-cervinia-zbag': {") < api.indexOf("'zermatt-cervinia': {"));
  assert.equal(cfg.zermattEvery, 'daily'); assert.notEqual(cfg.every, 'daily', 'the engine runs at 10 minutes; only the Zermatt rows are daily');
});

// The app source is inlined into <script type="text/x-skitrip">: a literal closing script tag in any shared app file ends that block early and the page never loads.
test('app files carry no literal closing script tag (live_parsers.js, status.js)', () => {
  for (const f of ['live_parsers.js', 'status.js'])
    assert.ok(!/<\/script/i.test(fs.readFileSync(new URL('../../source/app/' + f, import.meta.url), 'utf8')), f);
});

// Per-row daily mark (shared live_daily support): only the matterhornparadise.ch (zbag) rows say "checked once a day"; the cervinia.it rows keep the 10-minute text.
test('Zermatt (zbag) rows carry daily: true, Italian (cervino) rows do not', () => {
  const src = fs.readFileSync(new URL('../../source/app/status.js', import.meta.url), 'utf8'), a = src.slice(src.indexOf('const zermattCervinia='), src.indexOf('const LIVE_ADAPTERS'));
  assert.ok(a.includes("liveV(x.src==='zbag'?Object.assign({},x,{daily:true}):x)"));
  assert.equal((a.match(/daily:true/g) || []).length, 1, 'one place sets it');
  const liveTo = src.match(/const liveTo=.*\n/), liveV = src.match(/const liveV=x=>\{[^\n]*?\}\};/);
  const f = new Function((liveTo ? liveTo[0] : 'const liveTo=()=>null;') + liveV[0] + 'return liveV')();
  assert.equal(f(Object.assign({}, { src: 'zbag', open: true, hrs: '' }, { daily: true })).daily, true);
  assert.equal('daily' in f({ src: 'cervino', open: true, hrs: '08:30 - 16:50' }), false);
});
