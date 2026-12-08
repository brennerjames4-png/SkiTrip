// Verbier 4 Vallées live status: the parser on a real capture of Téléverbier SA's live page (7 Dec 2026, pre-opening) and the matching (lifts by name, slopes by name AND colour)
// on the built area. node --test tests/live/verbier-4-vallees.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../../source/app/live_parsers.js');
const html = fs.readFileSync(new URL('./fixtures/verbier4vallees_live_information.html', import.meta.url), 'utf8');
const D = JSON.parse(fs.readFileSync(new URL('../../source/regions/verbier-4-vallees/data.json', import.meta.url), 'utf8'));
const it = P.v4v(html), by = (k, v) => it.filter(x => x.kind === k && x.valley === v);

test('page: 19 lifts and 107 slopes in the four sectors, none from "All activities"', () => {
  assert.equal(it.length, 126);
  assert.deepEqual([by('lifts', 'Verbier').length, by('lifts', 'La Tzoumaz').length, by('lifts', '4 Vallées').length], [12, 4, 3]);
  assert.deepEqual([by('slopes', 'Verbier').length, by('slopes', 'La Tzoumaz').length, by('slopes', 'Bruson').length, by('slopes', '4 Vallées').length], [28, 13, 9, 57]);
  assert.ok(it.every(x => x.src === 'v4v' && ['open', 'closed', 'in preparation'].includes(x.state)));
  assert.deepEqual(it.find(x => x.name === 'Le Châble-Verbier'), { src: 'v4v', kind: 'lifts', valley: 'Verbier', name: 'Le Châble-Verbier', sub: 'Cable car', diff: '', open: true, state: 'open', hrs: '05:10 - 23:55' });
});
test('slopes carry a colour, duplicate names are told apart by it; in preparation is not open', () => {
  const lacs = it.filter(x => x.name === 'Lacs').map(x => x.diff).sort(); assert.deepEqual(lacs, ['B', 'K', 'R']);
  assert.deepEqual(it.filter(x => x.name === 'Chaux').map(x => x.diff).sort(), ['B', 'R']);
  assert.equal(it.find(x => x.name === 'Mont-Gelé-Chaux').diff, 'U');
  assert.ok(it.filter(x => x.kind === 'slopes').every(x => 'BRKUC'.includes(x.diff[0] || 'x') || x.diff === 'BR'));
  const b = it.find(x => x.name === 'Barnes Line'); assert.equal(b.state, 'in preparation'); assert.equal(b.open, false);
});
test('a state it does not know is no information (null), never open; a changed page gives no rows', () => {
  const odd = P.v4v(html.replace('>open<', '>maybe<').replace(/>\s*open\s*</, '>maybe<'));
  assert.ok(odd.some(x => x.open === null && x.state === 'maybe'));
  assert.deepEqual(P.v4v(''), []); assert.deepEqual(P.v4v('<html>maintenance</html>'), []); assert.deepEqual(P.v4v(null), []);
});
test('matching on the built map: Barnes Line is Médran 4, Lacs and Chaux by colour, connection rows by name, nothing invented', () => {
  const lifts = D.lifts.map((l, i) => ({ i, name: l.n })), runs = D.runs.map((r, i) => ({ i, name: r.n, diff: r.k })).filter(r => r.name);
  const m = P.matchV4V(it, lifts, runs);
  const lift = n => { const i = D.lifts.findIndex(l => l.n === n); return m.lifts.get(i); };
  assert.equal(lift('Médran 4').name, 'Barnes Line'); assert.equal(lift('Le Châble–Verbier').hrs, '05:10 - 23:55');
  assert.ok(m.lifts.size >= 15, 'lifts matched: ' + m.lifts.size);
  const pick = (n, k) => runs.filter(r => r.name === n && r.diff === k).map(r => m.runs.get(r.i));
  for (const [n, k] of [['Lacs', 'B'], ['Lacs', 'R'], ['Chaux', 'B']]) { const g = pick(n, k); assert.ok(g.length, `${n} ${k} is drawn`); assert.ok(g.every(x => x && x.name === n && x.diff === k), `${n} ${k} matched by colour`); }
  assert.ok(pick('Chaux', 'K').every(x => !x) && pick('Lacs', 'U').every(x => !x), 'no row of that colour: no match');
  assert.ok(m.runs.size > 150, 'run pieces matched: ' + m.runs.size);
  assert.ok([...m.lifts.values(), ...m.runs.values()].every(x => x.open != null));
});
