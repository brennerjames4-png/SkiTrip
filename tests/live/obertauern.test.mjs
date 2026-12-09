// Obertauern live status: the parser on the real lift-systems page (7 Dec 2026), the ids against the built area, the status.js adapter block.
// node --test tests/live/obertauern.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../../source/app/live_parsers.js');
const html = fs.readFileSync(new URL('./fixtures/obertauern_lift_systems.html', import.meta.url), 'utf8');
const rows = P.obertauern(html);

test('the Lifte section: 26 lifts, 22 open, ids 01-26, closed ones are 20, 23, 24, 26 (page read 7 Dec 2026 afternoon)', () => {
  assert.equal(rows.length, 26);
  assert.deepEqual(rows[0], { kind: 'lifts', id: '01', no: '1', name: 'Zehnerkar', open: true, state: 'open', hrs: '' });
  assert.deepEqual(rows.map(x => x.id), Array.from({ length: 26 }, (_, i) => String(i + 1).padStart(2, '0')));
  assert.equal(rows.filter(x => x.open).length, 22);
  assert.deepEqual(rows.filter(x => !x.open).map(x => x.id), ['20', '23', '24', '26']);
  assert.ok(rows.every(x => x.open !== null && x.name));
});

test('the other sections (ski links, valley rides, night skiing, Bibo, Guten Morgen) are not read as lifts', () => {
  assert.ok(!rows.some(x => /Verbindung|Talfahrt|Fussg|Bibo/i.test(x.name)));
  assert.equal(P.obertauern('<html>no table</html>').length, 0);
});

test('a page change fails safe: no Lifte heading gives no rows', () => {
  assert.equal(P.obertauern(html.replace('Lifte<', 'Anlagen<')).length, 0);
});

test('the built area (source/regions/obertauern): every drawn lift has its live_id in the page', () => {
  const p = new URL('../../source/regions/obertauern/lifts_official.json', import.meta.url);
  if (!fs.existsSync(p)) return;   // area files arrive with the area branch
  const lo = JSON.parse(fs.readFileSync(p, 'utf8')), ids = new Set(rows.map(x => x.id));
  const list = lo.lifts || lo;
  const named = Object.values(list).filter(x => x && (x.liveId || x.live_id));
  for (const l of named) assert.ok(ids.has(String(l.liveId || l.live_id)), 'no page row for ' + (l.name || l.n));
});

test('status.js carries one obertauern adapter block and lists it', () => {
  const s = fs.readFileSync(new URL('../../source/app/status.js', import.meta.url), 'utf8');
  assert.equal((s.match(/\/\/ area: obertauern/g) || []).length, 1);
  assert.match(s, /const LIVE_ADAPTERS=\{obertauern,/);
  assert.match(s, /LiveParsers\.obertauern/);
});
