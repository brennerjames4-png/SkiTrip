// Verifier (2 Dec 2026): tries to break the once-a-day rule for Les 3 Vallées live status (db/api/index.mjs liveDaily).
// Same harness as tests/live/daily.test.mjs: Neon's SQL-over-HTTP emulated on a throwaway local Postgres, a fake clock
// (Date.now), a fake les3vallees.com that serves the saved sample, and each "instance" a fresh import of the trip API.
// Never touches the network. Run: sh source/regions/les-3-vallees/checks/run_daily_break.sh
// Each test is for its own Paris day, and counts requests to the fake site (reads) and good readings (goods) that day.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';

const pg = createRequire(new URL('../../../../tests/live/package.json', import.meta.url))('pg');
const pool = new pg.Pool({ host: process.env.PG_TEST_HOST, port: +process.env.PG_TEST_PORT, user: 'postgres', database: 'postgres', max: 20 });
process.env.DATABASE_URL = 'postgresql://u:p@fake-neon.test/neondb';
const GOOD = fs.readFileSync(new URL('../../../../tests/live/fixtures/les3vallees_live.html', import.meta.url), 'utf8');
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
// failOn: a regexp; a SQL statement matching it fails (db error) BEFORE it runs. failAfter: runs, then the answer is lost.
const REAL_FETCH = globalThis.fetch;
let page = 'good', slowMs = 0, gate = null, reads = 0, goods = 0, failOn = null, failAfter = null;
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url);
  if (u.hostname === 'fake-neon.test') {
    const b = JSON.parse(o.body);
    if (failOn && failOn.test(b.query)) return J({ message: 'db error (injected)' }, 500);
    try {
      const rows = (await pool.query(b.query, b.params)).rows;
      if (failAfter && failAfter.test(b.query)) return J({ message: 'answer lost (injected)' }, 500);
      return J({ rows });
    } catch (e) { return J({ message: e.message }, 400); }
  }
  if (u.hostname === 'www.les3vallees.com') {
    reads++;
    const p = page;
    if (slowMs) await new Promise(r => setTimeout(r, slowMs));
    if (gate) await gate;
    if (p === 'good') { goods++; return new Response(GOOD); }
    return p === 'short' ? new Response('<html>maintenance</html>') : new Response('', { status: 503 });
  }
  throw new Error('Unexpected network call: ' + url);
};
let n = 0;
const instance = async () => (await import('../../../../db/api/index.mjs?verifier=' + (++n))).default;
const ask = async api => {
  const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost' }, body: JSON.stringify({ action: 'lift_status', region: 'les-3-vallees' }) }));
  return { s: r.status, j: await r.json() };
};
const realNow = Date.now;
const at = iso => { Date.now = () => Date.parse(iso); };
const row = async day => (await pool.query(`select cardinality(tried_at) as tries, ok_at is not null as ok, items is not null as has_items from live_reads where region = 'les-3-vallees' and day = $1`, [day])).rows[0];
const reset = () => { page = 'good'; slowMs = 0; gate = null; reads = 0; goods = 0; failOn = null; failAfter = null; };
const origErr = console.error;
test.before(async () => {
  console.error = () => {};
  const m = fs.readFileSync(new URL('../../../../db/migrations/014_live_reads.sql', import.meta.url), 'utf8');
  await pool.query(m);
});
test.after(async () => { Date.now = realNow; console.error = origErr; await pool.end(); });
test.beforeEach(reset);

test('Intl clock helpers: no "24:xx" at midnight, DST days give the right Paris hour', () => {
  const hm = ms => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms);
  assert.equal(hm(Date.parse('2026-12-15T23:00:30Z')), '00:00');
  assert.equal(hm(Date.parse('2027-07-01T22:00:30Z')), '00:00');
  assert.equal(hm(Date.parse('2027-03-28T07:45:00Z')), '09:45', 'spring-forward Sunday');
  assert.equal(hm(Date.parse('2026-10-25T08:45:00Z')), '09:45', 'fall-back Sunday');
});

test('09:45 boundary to the millisecond, winter, and on the two DST change days', async () => {
  for (const [before, after, day] of [['2027-01-11T08:44:59.999Z', '2027-01-11T08:45:00.000Z', '2027-01-11'],
    ['2027-03-28T07:44:59.999Z', '2027-03-28T07:45:00.000Z', '2027-03-28'],
    ['2026-10-25T08:44:59.999Z', '2026-10-25T08:45:00.000Z', '2026-10-25']]) {
    reads = 0;
    at(before); let r = await ask(await instance()); assert.equal(r.s, 503); assert.equal(reads, 0, before);
    assert.equal(await row(day), undefined);
    at(after); r = await ask(await instance()); assert.equal(r.s, 200, after); assert.equal(reads, 1);
    assert.deepEqual(await row(day), { tries: 1, ok: true, has_items: true });
  }
});

test('midnight Paris (summer): the 21:59:59Z reading is not served at 22:00Z; nothing until 07:45Z', async () => {
  at('2027-07-05T08:00:00Z'); const a = await instance(); assert.equal((await ask(a)).s, 200);
  at('2027-07-05T21:59:59.999Z'); assert.equal((await ask(a)).s, 200);
  at('2027-07-05T22:00:00.000Z'); assert.equal((await ask(a)).s, 503);
  at('2027-07-06T07:44:59Z'); assert.equal((await ask(await instance())).s, 503);
  assert.equal(reads, 1);
});

test('retry window: 10 requests at once, 60 min after a failed try -> exactly one retry', async () => {
  page = 'down'; at('2027-01-12T09:00:00Z'); assert.equal((await ask(await instance())).s, 503); assert.equal(reads, 1);
  page = 'good'; slowMs = 100;
  const many = await Promise.all(Array.from({ length: 10 }, instance));
  at('2027-01-12T10:00:00Z'); const rr = await Promise.all(many.map(ask));
  assert.equal(reads, 2); assert.ok(rr.some(x => x.s === 200));
  at('2027-01-12T22:00:00Z'); await Promise.all((await Promise.all(Array.from({ length: 5 }, instance))).map(ask));
  assert.equal(reads, 2); assert.deepEqual(await row('2027-01-12'), { tries: 2, ok: true, has_items: true });
});

test('a failed read then a good one, then 20 restarts spread over the day: still 2 requests, 1 good', async () => {
  page = 'short'; at('2027-01-13T08:50:00Z'); await ask(await instance());
  page = 'good';
  for (let m = 0; m < 20; m++) { at(new Date(Date.parse('2027-01-13T09:00:00Z') + m * 40 * 60e3).toISOString()); await ask(await instance()); }
  assert.equal(reads, 2); assert.equal(goods, 1);
});

test('claim statement fails (db error): the site is not read', async () => {
  failOn = /insert into live_reads/;
  at('2027-01-14T09:00:00Z'); const r = await ask(await instance());
  assert.equal(r.s, 500); assert.equal(reads, 0); assert.equal(await row('2027-01-14'), undefined);
});

test('claim committed but its answer is lost: the site is not read, the try counts, and (outcome unknown) no retry that day', async () => {
  failAfter = /insert into live_reads/;
  at('2027-01-15T09:00:00Z'); const r = await ask(await instance());
  assert.equal(r.s, 500); assert.equal(reads, 0); assert.deepEqual(await row('2027-01-15'), { tries: 1, ok: false, has_items: false });
  failAfter = null;
  at('2027-01-15T09:30:00Z'); assert.equal((await ask(await instance())).s, 503); assert.equal(reads, 0, 'no retry before 60 min');
  at('2027-01-15T10:00:00Z'); assert.equal((await ask(await instance())).s, 503); assert.equal(reads, 0, 'Lead fix 2 Dec: a try not recorded as failed allows no retry');
  assert.equal(goods, 0);
});

test('fallback select fails after a lost claim: 500, no read', async () => {
  at('2027-01-16T09:00:00Z'); await ask(await instance()); reads = 0;   // today's good reading exists
  failOn = /select day::text as day, ok_at, items from live_reads/;
  const r = await ask(await instance()); assert.equal(r.s, 500); assert.equal(reads, 0);
});

// FINDING: a good read whose write to live_reads fails (or the function dies between the read and the write) leaves the
// row looking like a failed try. 60 minutes later another instance (or the same one after a restart) claims the retry and
// reads the site again: two requests that both return data in one Paris day. Still never more than 2 requests.
test('FIXED (was BREAK): write of the good reading fails -> no second read that day (1 request, 1 with data)', async () => {
  failOn = /update live_reads set ok_at/;
  at('2027-01-18T09:00:00Z'); const a = await instance(); let r = await ask(a);
  assert.equal(r.s, 200, 'the instance that read still answers from its memory'); assert.equal(reads, 1); assert.equal(goods, 1);
  failOn = null;
  assert.deepEqual(await row('2027-01-18'), { tries: 1, ok: false, has_items: false }, 'row looks like a failed try');
  at('2027-01-18T09:30:00Z'); r = await ask(await instance()); assert.equal(r.s, 503, 'another instance has nothing to serve');
  at('2027-01-18T10:00:00Z'); r = await ask(await instance()); assert.equal(r.s, 503);
  assert.equal(reads, 1); assert.equal(goods, 1, 'one request to les3vallees.com that returned data on 18 Jan');
  at('2027-01-18T12:00:00Z'); await ask(await instance()); assert.equal(reads, 1, 'no second request');
});

// A read still in flight when the retry window opens. In the fake the read hangs until released; in the real API the
// fetch has AbortSignal.timeout(20000), so a read can't last 60 minutes (see the next test). Shown for completeness.
test('in-flight read held open past 60 min (impossible with the 20 s timeout): no retry is claimed meanwhile', async () => {
  let release; gate = new Promise(r => { release = r; });
  at('2027-01-19T09:00:00Z'); const first = ask(await instance());
  await new Promise(r => setTimeout(r, 50));
  gate = null; at('2027-01-19T10:01:00Z'); const r2 = await ask(await instance());
  release(); const r1 = await first;
  assert.equal(reads, 1); assert.equal(goods, 1); assert.deepEqual([r1.s, r2.s], [200, 503]);
});

test('the fetch timeout really ends a read whose body never finishes (local slow server, 300 ms stand-in for 20 s)', async () => {
  const srv = http.createServer((q, s) => { s.writeHead(200, { 'Content-Type': 'text/html' }); s.write('<html>'); /* never ends */ });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const t0 = realNow();
  const p = REAL_FETCH(`http://127.0.0.1:${srv.address().port}/`, { signal: AbortSignal.timeout(300) }).then(r => r.text());
  await assert.rejects(p, e => /abort|timeout/i.test(e.name + e.message));
  assert.ok(realNow() - t0 < 2000);
  srv.closeAllConnections(); srv.close();
});

// Clock edge: the rule uses the function's own clock (Date.now) for "now", the day and the 60 minutes, not the
// database's now(). An instance whose clock is more than 60 minutes fast can claim the retry right after another
// instance's failed try. Only a badly wrong server clock does this; shown for the record.
test('clock edge: an instance 61 min fast claims the retry right after a failed try (2 requests, rule still <= 2)', async () => {
  page = 'down'; at('2027-01-20T09:00:00Z'); await ask(await instance());
  page = 'good'; at('2027-01-20T10:01:00Z'); const r = await ask(await instance());   // real time 09:00:05, clock 61 min fast
  assert.equal(r.s, 200); assert.equal(reads, 2);
  at('2027-01-20T09:05:00Z'); await ask(await instance()); assert.equal(reads, 2);
});

test('clock edge: a try stamped later than "now" (another instance fast) does not open a retry for a correct clock', async () => {
  page = 'down'; at('2027-01-21T10:30:00Z'); await ask(await instance());   // fast instance
  page = 'good'; at('2027-01-21T09:00:00Z'); await ask(await instance()); assert.equal(reads, 1);
  at('2027-01-21T11:29:59Z'); await ask(await instance()); assert.equal(reads, 1);
  at('2027-01-21T11:30:00Z'); await ask(await instance()); assert.equal(reads, 2);
});
