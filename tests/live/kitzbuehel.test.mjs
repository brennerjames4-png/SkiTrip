// Kitzbuehel live status: the parser on the real KitzSki lift feed (fetched once, 7 Dec 2026 13:12 local), the ids against the built area, the status.js adapter block.
// node --test tests/live/kitzbuehel.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../../source/app/live_parsers.js');
const raw = fs.readFileSync(new URL('./fixtures/kitzbuehel_lifts.json', import.meta.url), 'utf8');
const rows = P.kitzbuehel(raw);

test('the feed has 59 facility rows; the parser keeps the 57 lifts of the area (A1..H10), Bichlalm H11/H12 left out', () => {
  assert.equal(JSON.parse(raw).facilities.length, 59);
  assert.equal(rows.length, 57);
  assert.ok(!rows.some(x => x.id === 'H11' || x.id === 'H12'));
  assert.deepEqual(rows[0], { kind: 'lifts', id: 'A1', no: 'A1', name: 'Hahnenkammbahn', open: true, state: 'open', hrs: '08:30 - 16:00' });
  assert.equal(new Set(rows.map(x => x.id)).size, 57);
});

test('status 1 is open, status 2 closed (read 7 Dec 2026: 31 open, 26 closed in the area)', () => {
  assert.equal(rows.filter(x => x.open === true).length, 31);
  assert.equal(rows.filter(x => x.open === false).length, 26);
  assert.ok(rows.every(x => x.open !== null && x.name));
  // F2 Hausleiten is status 1 with operatingState 2 and B6 Streiteckmulde status 2 with operatingState 1: the reading follows `status`
  assert.equal(rows.find(x => x.id === 'F2').open, true);
  assert.equal(rows.find(x => x.id === 'B6').open, false);
});

test('hours: shown for an open lift and for a closed one inside its window; a lift before its first day has none', () => {
  assert.equal(rows.find(x => x.id === 'G4').hrs, '08:45 - 16:10');
  assert.equal(rows.find(x => x.id === 'B6').hrs, '08:45 - 16:15');          // closed, window 4 Dec - 31 Jan: in its window
  assert.equal(rows.find(x => x.id === 'A2').hrs, '');                       // closed, season starts 12 Dec
  assert.equal(rows.find(x => x.id === 'D9').hrs, '');                       // 3S-Bahn, season starts 11 Dec
});

test('a feed change fails safe: no facilities, bad JSON, or an unknown code give no rows', () => {
  assert.equal(P.kitzbuehel('<html>no json</html>').length, 0);
  assert.equal(P.kitzbuehel('{"count":{},"facilities":[]}').length, 0);
  assert.equal(P.kitzbuehel(JSON.stringify({ facilities: [{ identifier: 'Z9', status: 1, title: 'Z9 X' }] })).length, 0);
  assert.equal(P.kitzbuehel(JSON.stringify({ facilities: [{ identifier: 'A1', status: 7, title: 'A1 Hahnenkammbahn' }] }))[0].open, null);
});

test('the built area (source/regions/kitzbuehel): every drawn lift has its code in the feed', () => {
  const p = new URL('../../source/regions/kitzbuehel/data.json', import.meta.url);
  if (!fs.existsSync(p)) return;   // area files arrive with the area branch
  const d = JSON.parse(fs.readFileSync(p, 'utf8')), ids = new Set(rows.map(x => x.id));
  const named = d.lifts.filter(l => l.id);
  assert.ok(named.length > 40);
  for (const l of named) assert.ok(ids.has(String(l.id)), 'no feed row for ' + l.n);
});

test('status.js carries one kitzbuehel adapter block and lists it', () => {
  const s = fs.readFileSync(new URL('../../source/app/status.js', import.meta.url), 'utf8');
  assert.equal((s.match(/\/\/ area: kitzbuehel/g) || []).length, 1);
  assert.match(s, /const LIVE_ADAPTERS=\{[^}]*\bkitzbuehel\b/);
  assert.match(s, /LiveParsers\.kitzbuehel/);
  const q = fs.readFileSync(new URL('../../source/app/live_parsers.js', import.meta.url), 'utf8');
  assert.equal((q.match(/\/\/ area: kitzbuehel/g) || []).length, 1);
});
