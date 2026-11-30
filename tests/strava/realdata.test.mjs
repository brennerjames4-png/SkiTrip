// Detection on the real Skirama Dolomiti lifts and pistes (no terrain model here: GPS altitude only).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { GEO, laps } from './realdata.mjs';
const SkiDay = createRequire(import.meta.url)('../../source/app/skiday.js');
SkiDay.init(GEO);
const t0 = Date.UTC(2026, 11, 14, 8) / 1000;

for (const [lift, place] of [['5 Laghi', 'Madonna di Campiglio'], ['Patascoss', 'Madonna di Campiglio'], ['Marilleva 900', 'Folgarida–Marilleva']]) {
  test(`two laps on ${lift}: 2 lifts, 2 runs, titled ${place}`, () => {
    const s = SkiDay.summarize(laps(t0, 2, lift));
    assert.equal(s.lifts, 2, s.S.map(g => g.k).join(' '));
    assert.equal(s.runs, 2, s.S.map(g => g.k).join(' '));
    assert.equal(s.name, `SkiTrip: ${place}, 2 runs`);
    assert.ok(s.vertical > 300);
  });
}
test('the recorder starts on the first real lift ride', () => {
  const R = SkiDay.recorder(ms => { const d = new Date(ms + 3600e3); return { day: d.toISOString().slice(0, 10), h: d.getUTCHours() + d.getUTCMinutes() / 60 }; });
  let started = false; for (const p of laps(t0, 1)) if (R.point(p) === 'start') started = true;
  assert.ok(started); assert.equal(R.s.mode, 'recording');
});
