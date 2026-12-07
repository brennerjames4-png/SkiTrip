// Live status per row: in an area that mixes a 10-minute source with a once-a-day one (Zermatt–Cervinia: Cervinia every 10 min,
// the Zermatt lifts once a day by the trip API), an adapter marks the once-a-day rows `daily: true`; liveV keeps the mark, and the
// lift card, lift list and route warning say "checked once a day" / "Open today" for those rows. Rows without the mark, and the
// all-daily areas (region.json live.every "daily"), keep their exact text. Run: node --test tests/foundation/live_daily.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const APP = f => fs.readFileSync(path.join(ROOT, 'source/app', f), 'utf8');

test('liveV keeps daily only when the row has it (other rows: the same keys as before)', () => {
  const src = APP('status.js');
  const liveTo = src.match(/const liveTo=.*\n/), liveV = src.match(/const liveV=x=>\{[^\n]*?\}\};/);
  assert.ok(liveV, 'liveV found');
  const f = new Function((liveTo ? liveTo[0] : 'const liveTo=()=>null;') + liveV[0] + 'return liveV')();
  const a = f({ open: true, hrs: '08:30 - 16:30' });
  assert.deepEqual(Object.keys(a), ['open', 'hrs', 'from', 'to', 'later']);
  const b = f({ open: false, hrs: '', daily: true });
  assert.equal(b.daily, true); assert.equal(b.open, false);
});

test('card, list and warning text: once a day for a daily row, unchanged otherwise', () => {
  const T = APP('template.html'), U = APP('ui.js');
  const card = "LIVE_DAILY?'live status checked today at '+liveHm(LIVE.at):lv.daily?'live status checked once a day':'live from the lift company'";
  assert.ok(T.includes(card));
  const say = new Function('LIVE_DAILY', 'lv', 'liveHm', 'LIVE', 'return ' + card);
  const hm = () => '09:46', L = { at: 0 };
  assert.equal(say(false, {}, hm, L), 'live from the lift company', '10-minute area: as before');
  assert.equal(say(true, {}, hm, L), 'live status checked today at 09:46', 'all-daily area (Paradiski, Les 3 Vallées): as before');
  assert.equal(say(false, { daily: true }, hm, L), 'live status checked once a day', 'daily row in a mixed area');
  const open = "lv.open?(LIVE_DAILY||lv.daily?'Open today':'Open now')";
  assert.ok(T.includes(open) && U.includes(open), 'card and lift list');
  const o = new Function('LIVE_DAILY', 'lv', 'return ' + open + ":'x'");
  assert.equal(o(false, { open: true }), 'Open now'); assert.equal(o(true, { open: true }), 'Open today'); assert.equal(o(false, { open: true, daily: true }), 'Open today');
  const warn = "lv?(lv.daily?'live status, checked once a day':'live from the lift company'):liftSeasonTxt(L,day)";
  assert.ok(T.includes(warn), 'route warning');
  assert.equal(T.includes("lv?'live from the lift company'"), false, 'no unconditional live text left');
});
