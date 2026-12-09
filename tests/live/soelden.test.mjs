// Soelden live status: the parser on the real soelden.com status page (one GET, 7 Dec 2026, trimmed to the Lifts and Slopes cards), the ids against the built area, the status.js adapter block.
// node --test tests/live/soelden.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../../source/app/live_parsers.js');
const html = fs.readFileSync(new URL('./fixtures/soelden_status.html', import.meta.url), 'utf8');
const rows = P.soelden(html), lifts = rows.filter(x => x.kind === 'lifts'), slopes = rows.filter(x => x.kind === 'slopes');

test('the page has 31 lifts and 59 slope rows; the parser keeps all of them, in the operator\'s three groups', () => {
  assert.equal(lifts.length, 31);
  assert.equal(slopes.length, 59);
  assert.equal(new Set(lifts.map(x => x.id)).size, 31);
  assert.equal(new Set(slopes.map(x => x.id)).size, 59);
  assert.deepEqual([...new Set(lifts.map(x => x.group))], ['Gaislachkogl', 'Giggijoch', 'Glacier']);
  assert.deepEqual(['Gaislachkogl', 'Giggijoch', 'Glacier'].map(g => lifts.filter(x => x.group === g).length), [10, 12, 9]);
  assert.deepEqual(lifts[0], { kind: 'lifts', id: '8EUB Gaislachkogl I', name: 'Gaislachkogl I', group: 'Gaislachkogl', open: true, state: 'open', hrs: '08:00 - 16:00', last: '16:30' });
});

test('open and closed as read on 7 Dec 2026: 26 of 31 lifts open; hours per lift, last descent where the page gives one', () => {
  assert.equal(lifts.filter(x => x.open === true).length, 26);
  assert.equal(lifts.filter(x => x.open === false).length, 5);
  assert.ok(lifts.every(x => x.open !== null));
  assert.equal(lifts.find(x => x.id === '3SK Gaislachkogl II').hrs, '08:15 - 15:30');
  assert.equal(lifts.find(x => x.id === '3SK Gaislachkogl II').last, '16:00');
  assert.equal(lifts.find(x => x.id === 'Zentrum Shuttle').hrs, '08:30 - 18:00');
  assert.equal(lifts.find(x => x.id === '8EUB Schwarze Schneid I').hrs.slice(0, 5), '09:00');
});

test('slopes: "Piste Nr. 1" -> "Piste 1", ski routes, the park row; Piste 19 is listed twice (one closed, one open): the first takes the OR, the second keeps its own name', () => {
  assert.deepEqual(slopes.find(x => x.id === 'Gaislachkogl|Piste Nr. 1|1'), { kind: 'slopes', id: 'Gaislachkogl|Piste Nr. 1|1', name: 'Piste 1', no: '1', group: 'Gaislachkogl', open: true, state: 'open', hrs: '', diff: 'R' });
  assert.ok(slopes.some(x => x.name === 'Skiroute 60' && x.diff === 'U'));
  const p19 = slopes.filter(x => /^Piste 19/.test(x.name));
  assert.equal(p19.length, 2);
  assert.equal(p19[0].name, 'Piste 19'); assert.equal(p19[0].open, true);
  assert.equal(p19[1].name, 'Piste 19 (row 2)'); assert.equal(p19[1].open, true);
  assert.equal(slopes.filter(x => x.open === true).length, 35);          // the page counts 34 of 59 open; the closed first Piste 19 row takes the OR with its open twin: 35
  assert.ok(slopes.some(x => x.name === 'Snowpark Giggijoch'));
});

test('a page change fails safe: no section, bad JSON or no lifts group give no rows', () => {
  assert.equal(P.soelden('<html>nothing</html>').length, 0);
  assert.equal(P.soelden('<section class="live-infos" data-data="not json"></section>').length, 0);
  assert.equal(P.soelden('<section class="live-infos" data-data="{&quot;items&quot;:[]}"></section>').length, 0);
  assert.equal(P.soelden('').length, 0);
});

test('the built area (source/regions/soelden): every drawn lift has its page title in the feed; the run names exist on the page', () => {
  const p = new URL('../../source/regions/soelden/data.json', import.meta.url);
  if (!fs.existsSync(p)) return;   // area files arrive with the area branch
  const d = JSON.parse(fs.readFileSync(p, 'utf8')), ids = new Set(lifts.map(x => x.id));
  const named = d.lifts.filter(l => l.id);
  assert.ok(named.length >= 29);
  for (const l of named) assert.ok(ids.has(String(l.id)), 'no feed row for ' + l.n);
  const names = new Set(slopes.map(x => x.name)), official = d.runs.filter(r => /^(Piste|Skiroute) \w+$/.test(r.n || ''));
  assert.ok(official.length > 100);
  for (const r of official) assert.ok(names.has(r.n), 'no page row for ' + r.n);
});

test('status.js has the soelden adapter block, listed in LIVE_ADAPTERS, with the page URL', () => {
  const s = fs.readFileSync(new URL('../../source/app/status.js', import.meta.url), 'utf8');
  assert.match(s, /\/\/ area: soelden/);
  assert.match(s, /const soelden=\{urls:\['https:\/\/www\.soelden\.com\/en\/live-information\/status'\]/);
  assert.match(s, /LIVE_ADAPTERS=\{[^}]*\bsoelden\b[^}]*\}/);
});
