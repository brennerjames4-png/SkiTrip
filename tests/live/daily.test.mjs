// The once-a-day rule for live status (Les 3 Vallées: owner decision 2 Dec 2026), end to end through the trip API's fetch
// handler, with a fake clock and a fake les3vallees.com:
//  - Neon's SQL-over-HTTP endpoint is emulated on a throwaway local Postgres (run via run-daily-test.sh, which applies 014),
//    through a connection pool, so requests made at the same moment really run at the same time in the database,
//  - a "function instance" is a fresh import of db/api/index.mjs (its own memory cache): a restart, or a second instance.
// The rule: at most one read that returns data per Paris day, after 09:45 Paris; one retry 60 minutes after a failed try;
// never more than 2 tries a day.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import pg from 'pg';

const pool = new pg.Pool({ host: process.env.PG_TEST_HOST, port: +process.env.PG_TEST_PORT, user: 'postgres', database: 'postgres', max: 12 });
process.env.DATABASE_URL = 'postgresql://u:p@fake-neon.test/neondb';
const GOOD = fs.readFileSync(new URL('./fixtures/les3vallees_live.html', import.meta.url), 'utf8');
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
let page = 'good', slow = 0, reads = 0, dbDown = false, failSave = false;
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url);
  if (u.hostname === 'fake-neon.test') {
    if (dbDown) return J({ message: 'db unavailable' }, 503);
    const b = JSON.parse(o.body);
    if (failSave && /set ok_at/.test(b.query)) return J({ message: 'db write failed' }, 500);
    try { return J({ rows: (await pool.query(b.query, b.params)).rows }); } catch (e) { return J({ message: e.message }, 400); }
  }
  if (u.hostname === 'www.les3vallees.com') {
    reads++;
    if (slow) await new Promise(r => setTimeout(r, slow));
    return page === 'good' ? new Response(GOOD) : page === 'short' ? new Response('<html>maintenance</html>') : new Response('', { status: 503 });
  }
  throw new Error('Unexpected network call: ' + url);
};
let n = 0;
const instance = async () => (await import('../../db/api/index.mjs?instance=' + (++n))).default;
const ask = async api => {
  const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'capacitor://localhost' }, body: JSON.stringify({ action: 'lift_status', region: 'les-3-vallees' }) }));
  return { s: r.status, j: await r.json() };
};
const realNow = Date.now;
const at = iso => { Date.now = () => Date.parse(iso); };
const row = async day => (await pool.query(`select cardinality(tried_at) as tries, ok_at is not null as ok, items is not null as has_items from live_reads where region = 'les-3-vallees' and day = $1`, [day])).rows[0];
test.after(async () => { Date.now = realNow; await pool.end(); });

test('014 applies twice (re-runnable)', async () => {
  const m = fs.readFileSync(new URL('../../db/migrations/014_live_reads.sql', import.meta.url), 'utf8');
  await pool.query(m); await pool.query(m);
  assert.equal((await pool.query(`select count(*)::int n from live_reads`)).rows[0].n, 0);
});

test('winter day: nothing before 09:45 Paris, one read after, then the stored reading for the rest of the day', async () => {
  const a = await instance();
  at('2026-12-15T08:44:00Z');   // 09:44 CET
  let r = await ask(a); assert.equal(r.s, 503); assert.equal(r.j.error, 'Live status is checked once a day after 09:45'); assert.equal(reads, 0);
  assert.equal(await row('2026-12-15'), undefined, 'no try is recorded before 09:45');
  at('2026-12-15T08:46:00Z');   // 09:46
  r = await ask(a); assert.equal(r.s, 200); assert.equal(reads, 1); assert.equal(r.j.items.length, 541); assert.equal(r.j.every, 'daily');
  assert.equal(r.j.at, Date.parse('2026-12-15T08:46:00Z'));
  at('2026-12-15T12:00:00Z'); r = await ask(a); assert.equal(r.s, 200); assert.equal(reads, 1, 'same instance: from memory');
  at('2026-12-15T15:00:00Z'); r = await ask(await instance()); assert.equal(r.s, 200); assert.equal(reads, 1, 'after a restart: from the database');
  assert.equal(r.j.at, Date.parse('2026-12-15T08:46:00Z'), 'the time of the reading, not of the answer');
  const two = await Promise.all([instance(), instance()]);
  at('2026-12-15T16:00:00Z'); const rr = await Promise.all(two.map(ask)); assert.deepEqual(rr.map(x => x.s), [200, 200]); assert.equal(reads, 1);
  assert.deepEqual(await row('2026-12-15'), { tries: 1, ok: true, has_items: true });
});

test('around midnight Paris: the reading lasts until the end of its day, then nothing until 09:45', async () => {
  at('2026-12-15T22:59:00Z');   // 23:59 CET on the 15th
  let r = await ask(await instance()); assert.equal(r.s, 200);
  const a = await instance(); await ask(a);   // this instance now holds the 15th's reading in memory
  at('2026-12-15T23:01:00Z');   // 00:01 CET on the 16th (still the 15th in UTC)
  r = await ask(a); assert.equal(r.s, 503, 'yesterday\'s reading is not served, even from memory'); assert.equal(reads, 1);
  r = await ask(await instance()); assert.equal(r.s, 503); assert.equal(reads, 1);
});

test('two requests at the same moment: exactly one reads the site', async () => {
  const many = await Promise.all(Array.from({ length: 10 }, instance));
  at('2026-12-16T08:50:00Z'); slow = 150;
  const rr = await Promise.all(many.map(ask)); slow = 0;
  assert.equal(reads, 2, 'one read for the 16th');
  assert.equal(rr.filter(x => x.s === 200).length >= 1, true);
  assert.ok(rr.every(x => x.s === 200 || (x.s === 503 && x.j.error === 'Live status is checked once a day after 09:45')), 'the others get the reading or "checked once a day"');
  const r = await ask(await instance()); assert.equal(r.s, 200); assert.equal(reads, 2);
  assert.deepEqual(await row('2026-12-16'), { tries: 1, ok: true, has_items: true });
  assert.deepEqual(await row('2026-12-15'), { tries: 1, ok: true, has_items: false }, 'the 15th\'s items are dropped; its try stays on record');
});

test('a failed read: one retry, only 60 minutes later, then the good reading', async () => {
  page = 'short';   // a page with no rows (fewer than 140 lifts / 340 runs): rejected, but it was a try
  at('2026-12-17T08:50:00Z'); let r = await ask(await instance()); assert.equal(r.s, 503); assert.equal(reads, 3);
  page = 'good';
  at('2026-12-17T09:20:00Z'); r = await ask(await instance()); assert.equal(r.s, 503); assert.equal(reads, 3, '30 minutes: no retry');
  at('2026-12-17T09:49:59Z'); r = await ask(await instance()); assert.equal(r.s, 503); assert.equal(reads, 3, '59:59: no retry');
  at('2026-12-17T09:50:00Z'); r = await ask(await instance()); assert.equal(r.s, 200); assert.equal(reads, 4, 'the retry at 60 minutes');
  at('2026-12-17T14:00:00Z'); r = await ask(await instance()); assert.equal(r.s, 200); assert.equal(reads, 4);
  assert.deepEqual(await row('2026-12-17'), { tries: 2, ok: true, has_items: true });
});

test('two failed tries: nothing more that day; a new read the next day', async () => {
  page = 'down';
  at('2026-12-18T08:46:00Z'); let r = await ask(await instance()); assert.equal(r.s, 503); assert.equal(reads, 5);
  at('2026-12-18T09:46:00Z'); r = await ask(await instance()); assert.equal(r.s, 503); assert.equal(reads, 6);
  page = 'good';
  for (const t of ['2026-12-18T10:47:00Z', '2026-12-18T13:00:00Z', '2026-12-18T22:58:00Z']) { at(t); r = await ask(await instance()); assert.equal(r.s, 503); }
  assert.equal(reads, 6, 'never a third try');
  assert.deepEqual(await row('2026-12-18'), { tries: 2, ok: false, has_items: false });
  at('2026-12-19T08:45:00Z'); r = await ask(await instance()); assert.equal(r.s, 200); assert.equal(reads, 7, 'the next day, from 09:45');
});

test('summer time: 09:45 Paris is 07:45 UTC', async () => {
  at('2027-07-01T07:44:00Z'); let r = await ask(await instance()); assert.equal(r.s, 503); assert.equal(reads, 7);
  at('2027-07-01T07:45:00Z'); r = await ask(await instance()); assert.equal(r.s, 200); assert.equal(reads, 8);
});

test('a good read that could not be saved: no second read that day (its outcome is unknown)', async () => {
  failSave = true;
  at('2027-07-03T08:00:00Z'); let r = await ask(await instance()); failSave = false;
  assert.equal(r.s, 200, 'this instance still answers with what it read'); assert.equal(reads, 9);
  for (const t of ['2027-07-03T09:01:00Z', '2027-07-03T12:00:00Z', '2027-07-03T20:00:00Z']) { at(t); r = await ask(await instance()); assert.equal(r.s, 503); }
  assert.equal(reads, 9, 'no retry: the site never returns data twice in one day');
  assert.deepEqual(await row('2027-07-03'), { tries: 1, ok: false, has_items: false });
  at('2027-07-04T08:00:00Z'); r = await ask(await instance()); assert.equal(r.s, 200); assert.equal(reads, 10, 'the next day as normal');
});

test('the database is out of reach: the site is not read', async () => {
  dbDown = true;
  at('2027-07-02T08:00:00Z'); const r = await ask(await instance()); dbDown = false;
  assert.equal(r.s, 500); assert.equal(reads, 10);
});

test('the table itself refuses a third try', async () => {
  await assert.rejects(pool.query(`update live_reads set tried_at = tried_at || now() || now() where region = 'les-3-vallees' and day = '2027-07-01'`), /live_reads_tries_ck/);
});
