// node --test tests/strava/
import test from 'node:test';
import assert from 'node:assert/strict';
import { SkiDay, skiDay, track, T0, clock, reseed, runPath } from './synth.mjs';

test('segments a synthetic ski day: 2 lifts, 2 runs, hut and town left out', () => {
  reseed(7);
  const pts = skiDay(), sum = SkiDay.summarize(pts);
  const kinds = sum.S.map(s => `${s.k}:${s.t1 - s.t0}s`).join(' ');
  assert.equal(sum.lifts, 2, kinds);
  assert.equal(sum.runs, 2, kinds);
  assert.ok(sum.vertical > 1250 && sum.vertical < 1500, 'vertical ' + sum.vertical);
  assert.ok(sum.distance > 3500 && sum.distance < 6500, 'distance ' + sum.distance);
  assert.ok(sum.topSpeed > 7 && sum.topSpeed < 14, 'top speed ' + sum.topSpeed);
  assert.equal(sum.name, 'SkiTrip: Madonna di Campiglio, 2 runs');
  // Upload starts at the first lift (not the walk through town) and ends with the last run (not the 2 h in town).
  const P = sum.P, first = P[sum.keep[0][0]], last = P[sum.keep.at(-1)[1]];
  assert.ok(first.t - T0 > 12 * 60, 'starts after the walk: ' + (first.t - T0));
  assert.ok(last.z > -300 && last.t - T0 < 2.3 * 3600, 'ends at the bottom of run 2');
  // The 30 min hut stop is cut out: the track is in more than one piece and the kept time excludes it.
  assert.ok(sum.keep.length >= 2, 'hut stop split the track');
  const keptSecs = sum.keep.reduce((s, [a, b]) => s + P[b].t - P[a].t, 0);
  assert.ok(keptSecs < (last.t - first.t) - 1500, 'hut time removed');
});

test('no runs counted for a bus ride or a walk around town', () => {
  reseed(3);
  // a bus down the valley road, far from any piste, then a walk in town
  const bus = track(T0, [-1500, -3000], [{ to: [-1500, 300], speed: 14, every: 3 }, { to: [0, 400], speed: 1.3, every: 5 }]);
  assert.equal(SkiDay.isSkiing(bus), false);
  assert.equal(SkiDay.summarize(bus).runs, 0);
});

test('a gondola ride down is a lift, not a run', () => {
  reseed(5);
  const pts = track(T0, [0, -2000], [{ stay: 60, every: 20 }, { to: [0, 0], speed: 5, every: 4 }, { stay: 60, every: 20 }]);
  const sum = SkiDay.summarize(pts);
  assert.equal(sum.runs, 0, sum.S.map(s => s.k).join(' '));
});

test('recorder: arms, starts on the first lift, finishes after 90 min sitting in town', () => {
  reseed(11);
  const pts = skiDay(), R = SkiDay.recorder(clock);
  let started = null, finished = null;
  for (const p of pts) {
    const r = R.point(p) || R.check(p[0] * 1000);
    if (r === 'start' && !started) started = p[0];
    if (r && r.startsWith('finish') && !finished) { finished = { t: p[0], r }; break; }
  }
  assert.ok(started, 'started');
  assert.ok(started - T0 > 15 * 60 && started - T0 < 30 * 60, 'starts during the first lift ride: ' + (started - T0));
  assert.ok(R.s.pts[0][0] - T0 < 15 * 60, 'pre-buffer keeps the start of the lift');
  assert.equal(finished && finished.r, 'finish:stopped for 90 minutes');
});

test('recorder: evening cut-off and next day', () => {
  reseed(13);
  const pts = skiDay(), R = SkiDay.recorder(clock);
  for (const p of pts.slice(0, 400)) R.point(p);
  assert.equal(R.s.mode, 'recording');
  assert.equal(R.check(Date.UTC(2026, 11, 14, 17, 5)), 'finish:evening');           // 18:05 local
  assert.equal(R.check(Date.UTC(2026, 11, 15, 8, 0)), 'finish:next day');
});

test('recorder: does not arm at night', () => {
  reseed(17);
  const night = Date.UTC(2026, 11, 14, 20, 0) / 1000;
  const pts = track(night, [0, 10], [{ to: [0, -2000], speed: 5, every: 4 }, { path: runPath, speed: 9, every: 2 }]);
  const R = SkiDay.recorder(clock); let r = null;
  for (const p of pts) r = R.point(p) || r;
  assert.equal(R.s.mode, 'armed'); assert.equal(r, null);
});

test('GPX: valid structure, times in order, elevation present', () => {
  reseed(7);
  const sum = SkiDay.summarize(skiDay()), x = SkiDay.gpx(sum, { name: 'SkiTrip: A & <B>' });
  assert.match(x, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<gpx version="1.1" creator="SkiTrip" xmlns="http:\/\/www.topografix.com\/GPX\/1\/1"/);
  assert.ok(x.includes('<name>SkiTrip: A &amp; &lt;B&gt;</name>'));
  // well-formed: tags balance
  const open = (x.match(/<trkpt /g) || []).length, close = (x.match(/<\/trkpt>/g) || []).length;
  assert.equal(open, close); assert.equal(open, sum.points);
  assert.equal((x.match(/<trkseg>/g) || []).length, sum.keep.length);
  assert.equal((x.match(/<\/trkseg>/g) || []).length, sum.keep.length);
  assert.ok(x.trim().endsWith('</gpx>'));
  const times = [...x.matchAll(/<time>([^<]+)<\/time>/g)].map(m => m[1]).slice(1);   // skip metadata time
  assert.ok(times.every(t => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(t)));
  for (let i = 1; i < times.length; i++) assert.ok(times[i] > times[i - 1], 'times increase');
  const eles = [...x.matchAll(/<ele>([-\d.]+)<\/ele>/g)].map(m => +m[1]);
  assert.equal(eles.length, open);
  assert.ok(Math.min(...eles) > 950 && Math.max(...eles) < 1760, 'elevations in range');
  const lats = [...x.matchAll(/lat="([-\d.]+)" lon="([-\d.]+)"/g)];
  assert.ok(lats.every(m => Math.abs(+m[1] - 46.22) < .1 && Math.abs(+m[2] - 10.83) < .1));
});

test('GPX parses as XML (via a strict parser when available)', async () => {
  reseed(7);
  const x = SkiDay.gpx(SkiDay.summarize(skiDay()));
  // Node has no DOMParser; check with a tiny strict tag-stack parser instead.
  const stack = []; for (const m of x.replace(/<\?xml[^>]*\?>/, '').matchAll(/<(\/?)([a-zA-Z][\w:]*)([^>]*?)(\/?)>/g)) {
    if (m[1]) assert.equal(stack.pop(), m[2]); else if (!m[4]) stack.push(m[2]);
  }
  assert.equal(stack.length, 0);
});
