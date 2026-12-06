// Silvretta Arena Ischgl/Samnaun live status: the parser on the real open-facilities pages (6 Dec 2026, 20:05), the ids against the
// built area, and the trip API read (lifts every 10 minutes, runs page kept for 20). node --test tests/live/ischgl.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../../source/app/live_parsers.js');
const fx = n => fs.readFileSync(new URL('./fixtures/' + n, import.meta.url), 'utf8');
const D = JSON.parse(fs.readFileSync(new URL('../../source/regions/ischgl-samnaun/data.json', import.meta.url), 'utf8'));
const lifts = P.ischgl(fx('ischgl_open_facilities_lifts.html'), 'lifts'), runs = P.ischgl(fx('ischgl_open_facilities_runs.html'), 'slopes');

test('lifts page: 46 lifts, 36 open, ids and codes, hours only while open, L1/L2 share one map id', () => {
  assert.equal(lifts.length, 46); assert.equal(lifts.filter(x => x.open).length, 36); assert.ok(lifts.every(x => x.open !== null && /^L_\d+_group/.test(x.id)));
  assert.deepEqual(lifts[0], { kind: 'lifts', id: 'L_32800_group', no: 'A1', name: 'Silvrettabahn', open: true, state: 'open', hrs: '08:30 - 16:00' });
  assert.equal(new Set(lifts.map(x => x.id)).size, 46, 'every id is unique after the #code rule');
  assert.deepEqual(lifts.filter(x => x.id.startsWith('L_34464')).map(x => [x.id, x.no, x.open]), [['L_34464_group', 'L1', true], ['L_34464_group#L2', 'L2', false]]);
  assert.ok(lifts.filter(x => !x.open).every(x => x.hrs === '') && lifts.filter(x => x.open).every(x => /^\d\d:\d\d - \d\d:\d\d$/.test(x.hrs)));
  assert.ok(!lifts.some(x => /^\d/.test(x.no)), 'the runs listed inside a lift panel are not read as lifts');
});

test('runs page: 88 rows, 57 open, run numbers with their letters, duplicate numbers have their own ids', () => {
  assert.equal(runs.length, 88); assert.equal(runs.filter(x => x.open).length, 57); assert.ok(runs.every(x => /^R_\d+_group(#.+)?$/.test(x.id)), 'ids: ' + runs.filter(x => !/^R_\d+_group(#.+)?$/.test(x.id)).map(x => x.id));
  assert.equal(new Set(runs.map(x => x.id)).size, 88);
  assert.deepEqual([runs[0].no, runs[0].name, runs[0].open], ['1', 'Idalp - middle station Silvrettabahn A1', true]);
  assert.equal(runs.filter(x => x.no === '1').length, 2); assert.ok(runs.some(x => x.no === '40a') && runs.some(x => x.no === '62b'));
});

test('the built area: every drawn lift and run has a live id that the pages carry', () => {
  const lid = new Set(lifts.map(x => x.id)), rid = new Set(runs.map(x => x.id));
  assert.equal(D.lifts.length, 41); assert.ok(D.lifts.every(l => l.id && lid.has(l.id)), 'lift ids: ' + D.lifts.filter(l => !l.id || !lid.has(l.id)).map(l => l.n));
  const named = D.runs.filter(r => r.n), withId = named.filter(r => r.id);
  assert.ok(withId.every(r => rid.has(r.id)), 'run ids not on the page: ' + withId.filter(r => !rid.has(r.id)).map(r => r.id));
  assert.ok(withId.length / named.length > .9, 'named run pieces with a live id: ' + withId.length + ' of ' + named.length);
});

// ---- the trip API: lifts page every read, runs page at most every 20 minutes ----
const pages = { 'type=slope': fx('ischgl_open_facilities_runs.html'), 'open-facilities': fx('ischgl_open_facilities_lifts.html') };
let calls = [];
globalThis.fetch = async (u, o = {}) => { u = String(u); calls.push(u); const k = Object.keys(pages).find(k => u.includes(k)); return k ? new Response(pages[k]) : new Response('', { status: 503 }); };
process.env.DATABASE_URL = 'postgresql://u:p@fake.test/db';
const api = (await import('../../db/api/index.mjs')).default;
const call = async () => { const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost' }, body: JSON.stringify({ action: 'lift_status', region: 'ischgl-samnaun' }) })); return [r.status, await r.json()]; };

test('lift_status for ischgl-samnaun: 134 rows from two pages, then cached for 10 minutes', async () => {
  const [s, j] = await call(); assert.equal(s, 200); assert.equal(j.region, 'ischgl-samnaun'); assert.equal(j.items.length, 134);
  assert.equal(calls.length, 2, 'lifts page and runs page'); assert.ok(calls.some(u => u.includes('type=slope')));
  const [s2, j2] = await call(); assert.equal(s2, 200); assert.equal(calls.length, 2, 'cached'); assert.equal(j2.items.length, 134);
});
