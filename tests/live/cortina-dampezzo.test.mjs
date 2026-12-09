// Cortina d'Ampezzo live status (Open Data Hub DSS import, CC0): the parser on the real feed (one GET each for lifts and slopes, 8 Dec 2026, region 1), the ids against the built area,
// the status.js adapter block. node --test tests/live/cortina-dampezzo.test.mjs   (CORTINA_DATA=<path to data.json> to check a built area outside the usual place)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../../source/app/live_parsers.js');
const lifts = fs.readFileSync(new URL('./fixtures/odhdss_cortina_lifts.json', import.meta.url), 'utf8');
const slopes = fs.readFileSync(new URL('./fixtures/odhdss_cortina_slopes.json', import.meta.url), 'utf8');
const CFG = { skipPids: ['101', '56', '57'], skipIds: ['1_219'] };      // region.json live of cortina-dampezzo
const L = P.odhdss(lifts, CFG), S = P.odhdss(slopes, CFG);

test('the feed has 36 lift records and 89 slope records; without a config only the ski-bus record and the four link pieces are dropped', () => {
  assert.equal(JSON.parse(lifts).Items.length, 36);
  assert.equal(JSON.parse(slopes).Items.length, 89);
  assert.equal(P.odhdss(lifts).length, 35);        // 1_219 Armentarola-Passo Falzarego (lifttype 14, the ski bus) is not a lift
  assert.equal(P.odhdss(slopes).length, 85);       // onlyForExport "true": 5 Torri - Averau, raccordo tondi slittone, Scoiattoli bassa, son forca - padeon
});

test('with the area config the sectors outside Cortina are dropped: 27 lift rows and 65 slope rows in the four in-scope sectors (skiresort pid 82, 83, 99, 100)', () => {
  assert.equal(L.length, 27);
  assert.equal(S.length, 65);
  assert.deepEqual([...new Set(L.map(x => x.group))].sort(), ['100', '82', '83', '99']);
  assert.deepEqual([...new Set(S.map(x => x.group))].sort(), ['100', '82', '83', '99']);
  assert.ok(!L.some(x => ['1_219', '1_250', '1_251', '1_252', '1_254', '1_255', '1_257', '1_258', '1_1669905897'].includes(x.id)));
  assert.equal(new Set(L.map(x => x.id)).size, 27);
  assert.equal(new Set(S.map(x => x.id)).size, 65);
});

test('rows read as on 8 Dec 2026: ids are "<region>_<pid>", number and title kept, open true / false, 15 of 27 lifts and 18 of 65 slopes open', () => {
  assert.deepEqual(L.find(x => x.id === '1_217'), { kind: 'lifts', id: '1_217', no: '4', name: '5 Torri', group: '82', open: true, state: 'open', hrs: '', changed: '2026-12-05T06:00' });
  assert.deepEqual(S.find(x => x.id === '1_215834'), { kind: 'slopes', id: '1_215834', no: '11', name: '5 Torri', group: '82', open: false, state: 'closed', hrs: '', changed: '2026-11-27T12:20' });
  assert.equal(L.filter(x => x.open === true).length, 15);
  assert.equal(L.filter(x => x.open === false).length, 12);
  assert.equal(S.filter(x => x.open === true).length, 18);
  assert.ok(L.every(x => x.open !== null) && S.every(x => x.open !== null));
  assert.equal(L.find(x => x.id === '1_214').open, false);       // Falzarego - Lagazuoi cable car opens 23 Dec
  assert.equal(L.find(x => x.id === '1_243').open, true);        // Funivia Faloria
});

test('the Skyline is one record (1_793997110, two sections on the map); Col Drusciè - Ra valles has a second record (1_1796635792, number 28, the Bus Tofana chair\'s coordinates) kept as it is', () => {
  assert.equal(L.filter(x => x.name === 'Cortina Skyline').length, 1);
  assert.equal(L.find(x => x.id === '1_793997110').no, '85');
  assert.equal(L.find(x => x.id === '1_1796635792').no, '28');
  assert.equal(L.find(x => x.id === '1_230').no, '28');
});

test('a feed change fails safe: no Items, bad JSON, other kinds of record or no Id give no rows', () => {
  assert.equal(P.odhdss('').length, 0);
  assert.equal(P.odhdss('not json').length, 0);
  assert.equal(P.odhdss('{"Items":[]}').length, 0);
  assert.equal(P.odhdss('{"Items":[{"Id":"urn:odhactivitypoi:dss:other:1_5","IsOpen":true}]}').length, 0);
  assert.equal(P.odhdss('{"Items":[{"IsOpen":true}]}').length, 0);
  assert.deepEqual(P.odhdss({ Items: [{ Id: 'urn:odhactivitypoi:dss:lift:2_9', Number: 3, IsOpen: null, 'Detail.it.Title': ' A  B ', 'Mapping.dss': { skiresort_pid: 5, lifttype_rid: '1' } }] }),
    [{ kind: 'lifts', id: '2_9', no: '3', name: 'A B', group: '5', open: null, state: '', hrs: '', changed: '' }]);
});

test('the status.js adapter block is registered under the name "odhdss" and reads both endpoints for the region ids of the config', () => {
  const s = fs.readFileSync(new URL('../../source/app/status.js', import.meta.url), 'utf8');
  assert.ok(s.includes('// area: cortina-dampezzo'));
  assert.ok(/LIVE_ADAPTERS=\{[^}]*\bodhdss\b[^}]*\}/.test(s));
  assert.ok(s.includes("odhtagfilter='+tag") && s.includes('Mapping.dss.regionId'));
});

test('odhdss is used only by an area that names its own regionIds (an area naming it without them, like Sella Ronda, stays without live status and never reads region 1)', () => {
  const s = fs.readFileSync(new URL('../../source/app/status.js', import.meta.url), 'utf8');
  assert.ok(s.includes("LIVE_CFG.adapter!=='odhdss'||(LIVE_CFG.regionIds&&LIVE_CFG.regionIds.length)"));
});

test('the built area (source/regions/cortina-dampezzo): every drawn lift id and every run id exists in the feed (the Skyline sections share one id)', () => {
  const p = process.env.CORTINA_DATA ? process.env.CORTINA_DATA : new URL('../../source/regions/cortina-dampezzo/data.json', import.meta.url);
  if (!fs.existsSync(p)) return;   // area files arrive with the area branch
  const d = JSON.parse(fs.readFileSync(p, 'utf8')), lid = new Set(L.map(x => x.id)), sid = new Set(S.map(x => x.id));
  const named = d.lifts.filter(l => l.id);
  assert.equal(named.length, d.lifts.length);
  for (const l of named) assert.ok(lid.has(String(l.id)), 'no feed row for ' + l.n);
  assert.equal(named.filter(l => l.id === '1_793997110').length, 2);
  const runs = d.runs.filter(r => r.id);
  assert.ok(runs.length > 60);
  for (const r of runs) assert.ok(sid.has(String(r.id)), 'no feed row for run ' + r.n);
});
