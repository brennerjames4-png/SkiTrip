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
