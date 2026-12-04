// Live-status parsers on saved samples, and the trip API's lift_status per area with the sources mocked.
// Run: node --test tests/live/   (no network, no database, no dependencies)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const P = createRequire(import.meta.url)('../../source/app/live_parsers.js');
const fx = f => fs.readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8');

test('Livigno (skipasslivigno.com): 32 lifts by number, open flag and hours', () => {
  const r = P.skipasslivigno(fx('livigno_skipass_lifts.html'));
  assert.equal(r.length, 32); assert.equal(r.filter(x => x.open).length, 21);
  assert.deepEqual(r[0], { kind: 'lifts', id: null, no: '1', name: 'Teola Pianoni bassi chair lift', open: true, state: 'opened', hrs: '08:30 - 16:30' });
  assert.ok(r.some(x => x.no === '17a') && r.some(x => x.no === '29b'), 'lettered lift numbers');
  assert.equal(r.find(x => x.no === '2').open, false);
  assert.ok(r.every(x => /^\d\d:\d\d - \d\d:\d\d$/.test(x.hrs)), 'hours from every lift card');
});

test('Ski Arlberg (skiarlberg.at tables): 85 lifts and 205 runs with their map ids', () => {
  const l = P.skiarlberg(fx('arlberg_lifts_table.html'), 'lifts'), s = P.skiarlberg(fx('arlberg_slopes_table.html'), 'slopes');
  assert.equal(l.length, 85); assert.ok(l.every(x => /^L_\d+$/.test(x.id)));
  assert.deepEqual(l.filter(x => x.open).map(x => [x.id, x.name, x.hrs]), [['L_41361', 'Bergbahn Lech-Oberlech', '08:00 - 18:00']]);
  assert.ok(l.filter(x => !x.open).every(x => x.hrs === ''), 'hours only while open');
  assert.equal(s.length, 205); assert.ok(s.every(x => /^R_\d+$/.test(x.id)), 'run ids without the _group suffix');
  assert.equal(new Set(s.map(x => x.id)).size, 205);
  assert.deepEqual(s.filter(x => x.open === null).map(x => x.id), ['R_60614']);   // "Unknown": no information
  assert.equal(s.filter(x => x.type === 'ski route').length, 55);
  assert.deepEqual([s[0].no, s[0].name, s[0].open], ['1', 'Rendl - Talabfahrt', false]);
  assert.deepEqual(P.skiarlberg(JSON.stringify({ success: true, html: fx('arlberg_lifts_table.html') }), 'lifts'), l, 'the JSON reply parses the same');
});

test('Tignes–Val d\'Isère (Lumiplay JSON): ids, statuses, hours', () => {
  const r = P.lumiplay(fx('tignes_lumiplay_dynamic.json'));
  assert.equal(r.length, 341);
  const by = s => r.filter(x => x.state === s);
  assert.ok(by('OPEN').every(x => x.open === true) && by('FORECAST').every(x => x.open === true) && by('DELAYED').every(x => x.open === true));
  assert.ok(by('CLOSED').every(x => x.open === false) && by('OUT_OF_PERIOD').every(x => x.open === false));
  assert.equal(r.filter(x => x.open).length, 69);
  assert.deepEqual(r.find(x => x.id === '72550'), { kind: null, id: '72550', no: '', name: '', open: true, state: 'FORECAST', hrs: '09:10 - 16:20' });
});

test('Tignes fallback (tignes.net ajax): names, lift or run, French statuses', () => {
  const r = P.tignesnet(fx('tignes_tignesnet_ajax.html'));
  assert.equal(r.length, 16); assert.equal(r.filter(x => x.kind === 'lifts').length, 4);
  assert.deepEqual(r[1], { kind: 'lifts', id: null, no: '', name: 'TP DE GRANDE MOTTE', open: true, state: 'prevision', hrs: '09:30 - 15:30' });
  assert.ok(r.filter(x => x.state === 'ferme' || x.state === 'hors-periode').every(x => x.open === false));
  assert.ok(r.every(x => x.name), 'every row named'); assert.equal(r[4].name, 'CAIRN');
});

test('Les 3 Vallées (les3vallees.com live page): lifts and alpine runs, four states, hours, type and colour', () => {
  const r = P.les3vallees(fx('les3vallees_live.html')), L = r.filter(x => x.kind === 'lifts'), S = r.filter(x => x.kind === 'slopes');
  assert.equal(L.length, 158); assert.equal(S.length, 383); assert.equal(r.length, 541, 'sledding, pedestrian trails and fun zones are left out');
  const n = (k, s) => r.filter(x => x.kind === k && x.state === s).length;
  assert.deepEqual([n('lifts', 'open'), n('lifts', 'forecast'), n('lifts', 'closed'), n('lifts', 'off')], [0, 24, 13, 121]);
  assert.deepEqual([n('slopes', 'open'), n('slopes', 'forecast'), n('slopes', 'closed'), n('slopes', 'off')], [1, 51, 1, 330]);
  assert.ok(r.every(x => x.open === (x.state === 'open' || x.state === 'forecast' ? true : x.state === 'closed' ? false : null)), 'Forecast counts as open today; off season = no information');
  assert.deepEqual(r.find(x => x.state === 'open'), { kind: 'slopes', valley: 'Val Thorens - Orelle', name: 'Adrien Théaux', open: true, state: 'open', hrs: '09:00 - 16:40', diff: 'R' });
  assert.deepEqual(r[1], { kind: 'lifts', valley: 'Courchevel Valley', name: 'Altiport.', open: null, state: 'off', hrs: '09:00 - 16:40', type: 's' });
  assert.ok(r.every(x => x.hrs === '' || /^\d\d:\d\d - \d\d:\d\d$/.test(x.hrs))); assert.equal(r.filter(x => x.hrs).length, 443);
  assert.deepEqual([...new Set(r.map(x => x.valley))], ['Courchevel Valley', 'Meribel Valley', 'Les Menuires - Saint-Martin', 'Val Thorens - Orelle']);
  assert.ok(L.every(x => 'gcsm'.includes(x.type) && x.type), 'every lift icon known'); assert.equal(L.filter(x => x.type === 'm').length, 26, 'magic carpets');
  assert.ok(S.every(x => 'GBRK'.includes(x.diff) && x.diff), 'every run colour known');
  assert.deepEqual(P.les3vallees(''), []); assert.deepEqual(P.les3vallees('<html>maintenance</html>'), []);
});

test('Les 3 Vallées matching: valley + kind + name, repeats split by type or colour (saved sample)', () => {
  const R = f => JSON.parse(fs.readFileSync(new URL('../../source/regions/les-3-vallees/' + f, import.meta.url), 'utf8'));
  const rows = P.les3vallees(fx('les3vallees_live.html')), cfg = R('region.json').live, D = R('data.json');
  // the official tables (research): every live lift, and every official run, finds its row
  const LO = R('research/lifts_official.json').lifts, RO = R('research/runs_official.json').runs, col = { green: 'G', blue: 'B', red: 'R', black: 'K' };
  const o = P.match3v(rows, [...LO.map((l, i) => ({ kind: 'lifts', i, name: l.name, area: l.sub_area, type: l.type_letter })),
    ...RO.map((x, i) => ({ kind: 'slopes', i, name: x.name, area: x.sub_area, diff: col[x.colour] }))], cfg);
  const used = k => rows.filter(x => x.kind === k && o.used.has(x)).length;
  assert.ok(used('lifts') >= 150, 'lift rows matched: ' + used('lifts')); assert.equal(used('lifts'), 158);
  assert.ok(used('slopes') >= 350, 'run rows matched: ' + used('slopes')); assert.equal(used('slopes'), 364);
  assert.equal(o.lifts.size, LO.length); assert.equal(o.runs.size, RO.length);
  // the drawn map: every lift, and every run whose name is on the official list
  const m = P.match3v(rows, [...D.lifts.map((L, i) => ({ kind: 'lifts', i, name: L.n, area: L.a, type: L.t })),
    ...D.runs.map((x, i) => ({ kind: 'slopes', i, name: x.n, area: x.a, diff: x.k })).filter(t => t.name)], cfg);
  assert.equal(m.lifts.size, D.lifts.length);
  const official = new Set(RO.map(x => x.sub_area + '|' + x.name));
  const drawn = D.runs.map((x, i) => [x, i]).filter(([x]) => official.has(x.a + '|' + x.n));
  assert.ok(drawn.length > 600 && drawn.every(([, i]) => m.runs.has(i)), 'every drawn segment of an official run has a status');
  // repeated names: the right one by valley, lift type or colour
  const lift = n => m.lifts.get(D.lifts.findIndex(L => L.n === n));
  assert.equal(lift('Altiport (Courchevel)').valley, 'Courchevel Valley'); assert.equal(lift('Altiport (Méribel)').valley, 'Meribel Valley');
  assert.equal(lift('3 Vallées (funitel)').type, 'g'); assert.equal(lift('3 Vallées (chairlift)').type, 'c');
  assert.equal(lift('Olympe 3'), lift('Olympe 2'), 'Olympe 3 takes the live "Olympe 2" row');
  // two rows that disagree and can't be told apart: no status (season calendar)
  const two = [{ kind: 'lifts', valley: 'V', name: 'X', state: 'open', open: true, type: '' }, { kind: 'lifts', valley: 'V', name: 'X.', state: 'closed', open: false, type: '' }];
  assert.equal(P.match3v(two, [{ kind: 'lifts', i: 0, name: 'X', area: 'A' }], { valleys: { V: ['A'] } }).lifts.size, 0);
});

test('the trip API carries the current copy of live_parsers.js', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../../db/sync_live_parsers.mjs', import.meta.url)), '--check']);
});

// ---- the trip API's lift_status with every source mocked ----
const pages = { 'skipasslivigno.com': fx('livigno_skipass_lifts.html'), 'table/lifts': fx('arlberg_lifts_table.html'), 'table/slopes': fx('arlberg_slopes_table.html'),
  'dynamicPoiData': fx('tignes_lumiplay_dynamic.json'), 'tignes.net': JSON.stringify({ success: true, data: { details: fx('tignes_tignesnet_ajax.html') } }) };
let calls = [], down = new Set();
globalThis.fetch = async (u, o = {}) => { u = String(u); calls.push([u, o.method || 'GET']); const k = Object.keys(pages).find(k => u.includes(k));
  if (!k || [...down].some(d => u.includes(d))) return new Response('', { status: 503 }); return new Response(pages[k]); };
process.env.DATABASE_URL = 'postgresql://u:p@fake.test/db';
const api = (await import('../../db/api/index.mjs')).default;
const call = async body => { const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost' }, body: JSON.stringify({ action: 'lift_status', ...body }) })); return [r.status, await r.json()]; };

test('lift_status: Livigno, Ski Arlberg and Tignes rows, one read per area per 10 minutes', async () => {
  let [s, j] = await call({ region: 'livigno' }); assert.equal(s, 200); assert.equal(j.region, 'livigno'); assert.equal(j.items.length, 32);
  const n = calls.length; [s, j] = await call({ region: 'livigno' }); assert.equal(calls.length, n, 'cached'); assert.equal(j.items.length, 32);
  [s, j] = await call({ region: 'ski-arlberg' }); assert.equal(s, 200); assert.equal(j.items.length, 290);
  assert.ok(calls.slice(-2).every(c => c[1] === 'POST'), 'the skiarlberg.at tables are POSTs');
  [s, j] = await call({ region: 'tignes-val-disere' }); assert.equal(s, 200); assert.equal(j.items.length, 341);
});

test('lift_status: Tignes falls back to tignes.net; a failed read is not retried within 10 minutes; unknown areas 404', async () => {
  down.add('lumiplay');
  const api2 = (await import('../../db/api/index.mjs?fresh=1')).default;
  const call2 = async body => { const r = await api2.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost' }, body: JSON.stringify({ action: 'lift_status', ...body }) })); return [r.status, await r.json()]; };
  let [s, j] = await call2({ region: 'tignes-val-disere' }); assert.equal(s, 200); assert.equal(j.items.length, 32, 'two stations x 16 rows'); assert.ok(j.items.every(x => x.name));
  down.add('skipasslivigno');
  [s] = await call2({ region: 'livigno' }); assert.equal(s, 503);
  const n = calls.length; [s] = await call2({ region: 'livigno' }); assert.equal(s, 503); assert.equal(calls.length, n, 'no second read within 10 minutes');
  [s, j] = await call2({ region: 'nowhere' }); assert.equal(s, 404);
  down.clear();
});

// The once-a-day rule itself is tested against a real Postgres in daily.test.mjs (sh tests/live/run-daily-test.sh).
test('lift_status: Les 3 Vallées never reads its source when the database is out of reach', async () => {
  const real = Date.now; Date.now = () => Date.parse('2026-12-15T10:30:00Z');   // 11:30 in Paris
  try {
    const n = calls.length, [s] = await call({ region: 'les-3-vallees' });
    assert.equal(s, 500); assert.ok(calls.slice(n).every(c => !c[0].includes('les3vallees')), 'no request to les3vallees.com');
    Date.now = () => Date.parse('2026-12-15T08:00:00Z');   // 09:00 in Paris: before 09:45, not even the database
    const m = calls.length, [s2, j2] = await call({ region: 'les-3-vallees' });
    assert.equal(s2, 503); assert.equal(j2.error, 'Live status is checked once a day after 09:45'); assert.equal(calls.length, m);
  } finally { Date.now = real; }
});
