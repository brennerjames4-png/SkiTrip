// The trip API's Strava actions, end to end through its fetch handler:
//  - Neon's SQL-over-HTTP endpoint is emulated on top of a throwaway local Postgres (run via run-server-test.sh),
//  - Neon Auth and Strava are faked in-process. Any other network call fails the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import pg from 'pg';
import { SkiDay, skiDay, reseed } from './synth.mjs';

const db = new pg.Client({ host: process.env.PG_TEST_HOST, port: +process.env.PG_TEST_PORT, user: 'postgres', database: 'postgres' });
await db.connect();
process.env.DATABASE_URL = 'postgresql://u:p@fake-neon.test/neondb';
process.env.NEON_AUTH_BASE_URL = 'https://auth.test/neondb/auth';
process.env.STRAVA_CLIENT_ID = '12345';
process.env.STRAVA_CLIENT_SECRET = 'shh-client-secret';

const J = (o, status = 200) => new Response(typeof o === 'string' ? o : JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const USERS = { 'tok-a': { id: 'user-a', email: 'a@skitrip.test', name: 'Alice' }, 'tok-b': { id: 'user-b', email: 'b@skitrip.test', name: 'Bob' } };
const S = { calls: [], live: new Set(), refresh: new Map(), uploads: new Map(), next: 9000, dupe: false, rate: false, athlete: 9876543210123 };
const now = () => Math.floor(Date.now() / 1000);
function strava(u, o) {
  const form = o.body instanceof URLSearchParams ? o.body : typeof o.body === 'string' ? new URLSearchParams(o.body) : null;
  S.calls.push({ path: u.pathname, method: o.method || 'GET', form: form && Object.fromEntries(form), fd: o.body instanceof FormData ? o.body : null, auth: (o.headers || {}).Authorization });
  const bearer = ((o.headers || {}).Authorization || '').replace('Bearer ', '');
  if (u.pathname === '/oauth/token') {
    if (form.get('client_id') !== '12345' || form.get('client_secret') !== 'shh-client-secret') return J({ message: 'Bad Request', errors: [{ resource: 'Application', code: 'invalid' }] }, 400);
    const issue = (scope, n) => { const a = 'acc-' + n, r = 'ref-' + n; S.live.add(a); S.refresh.set(r, n); return { token_type: 'Bearer', access_token: a, refresh_token: r, expires_at: now() + 21600, expires_in: 21600, scope }; };
    if (form.get('grant_type') === 'authorization_code') {
      if (form.get('code') === 'good-code') return J({ ...issue('read activity:write', ++S.next), athlete: { id: S.athlete, firstname: 'Alice', lastname: 'Alpine' } });
      if (form.get('code') === 'read-only') return J({ ...issue('read', ++S.next), athlete: { id: 111, firstname: 'R', lastname: 'O' } });
      return J({ message: 'Bad Request', errors: [{ resource: 'AuthorizationCode', field: 'code', code: 'invalid' }] }, 400);
    }
    if (form.get('grant_type') === 'refresh_token') {
      if (!S.refresh.has(form.get('refresh_token'))) return J({ message: 'Bad Request', errors: [{ resource: 'RefreshToken', field: 'refresh_token', code: 'invalid' }] }, 400);
      S.refresh.delete(form.get('refresh_token'));          // rotates
      return J(issue(undefined, ++S.next));
    }
  }
  if (u.pathname === '/oauth/revoke') return (o.headers || {}).Authorization === 'Basic ' + btoa('12345:shh-client-secret') ? new Response('', { status: 200 }) : J({ message: 'Unauthorized' }, 401);
  if (u.pathname === '/api/v3/uploads' && o.method === 'POST') {
    if (S.rate) return J({ message: 'Rate Limit Exceeded' }, 429);
    if (!S.live.has(bearer)) return J({ message: 'Authorization Error' }, 401);
    const id = ++S.next; S.uploads.set(String(id), { dupe: S.dupe });
    return J({ id, id_str: String(id), external_id: o.body.get('external_id'), error: null, status: 'Your activity is still being processed.', activity_id: null }, 201);
  }
  const m = u.pathname.match(/^\/api\/v3\/uploads\/(\d+)$/);
  if (m) {
    if (!S.live.has(bearer)) return J({ message: 'Authorization Error' }, 401);
    const up = S.uploads.get(m[1]); if (!up) return J({ message: 'Record Not Found' }, 404);
    if (up.dupe) return J({ id: +m[1], id_str: m[1], error: 'skitrip-2026-12-14.gpx.gz duplicate of activity 5550001', status: 'There was an error processing your activity.', activity_id: null });
    return J({ id: +m[1], id_str: m[1], error: null, status: 'Your activity is ready.', activity_id: 7770000 + +m[1] });
  }
  return J({ message: 'Not Found' }, 404);
}
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url);
  if (u.hostname === 'fake-neon.test') {
    const b = JSON.parse(o.body);
    try {
      if (b.queries) {
        await db.query('begin');
        try { const results = []; for (const q of b.queries) results.push({ rows: (await db.query(q.query, q.params)).rows }); await db.query('commit'); return J({ results }); }
        catch (e) { await db.query('rollback'); throw e; }
      }
      return J({ rows: (await db.query(b.query, b.params)).rows });
    } catch (e) { return J({ message: e.message }, 400); }
  }
  if (u.hostname === 'auth.test') {
    const tok = ((o.headers || {}).Cookie || '').split('=')[1];
    return USERS[tok] ? J({ user: USERS[tok], session: {} }) : J(null, 401);
  }
  if (u.hostname === 'www.strava.com') return strava(u, o);
  throw new Error('Unexpected network call: ' + url);
};
const api = (await import('../../db/api/index.mjs')).default;
async function call(action, body = {}, token = 'tok-a') {
  const r = await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, Origin: 'capacitor://localhost' }, body: JSON.stringify({ action, ...body }) }));
  return { status: r.status, j: await r.json() };
}
const last = p => [...S.calls].reverse().find(c => c.path === p);
const count = p => S.calls.filter(c => c.path === p).length;
const stateFrom = url => new URL(url).searchParams.get('state');
reseed(7);
const SUM = SkiDay.summarize(skiDay()), GPX = SkiDay.gpx(SUM);
const gz = b64 => zlib.gzipSync(Buffer.from(GPX)).toString('base64');
const upload = (track_id, extra = {}) => call('strava_upload', { track_id, file: gz(), data_type: 'gpx.gz', name: SUM.name, description: 'test', stats: { runs: SUM.runs, vertical: SUM.vertical, distance: SUM.distance }, ...extra });

test('status before connecting', async () => {
  const { status, j } = await call('strava_status');
  assert.equal(status, 200); assert.equal(j.configured, true); assert.equal(j.connected, false); assert.deepEqual(j.uploads, []);
});

test('start: authorize URL with scope, redirect allow-list and a signed state', async () => {
  let { j } = await call('strava_start', { platform: 'web' });
  let u = new URL(j.url);
  assert.equal(u.origin + u.pathname, 'https://www.strava.com/oauth/authorize');
  assert.equal(u.searchParams.get('client_id'), '12345');
  assert.equal(u.searchParams.get('scope'), 'read,activity:write');
  assert.equal(u.searchParams.get('response_type'), 'code');
  assert.equal(u.searchParams.get('redirect_uri'), 'https://brennerjames4-png.github.io/SkiTrip/strava-callback.html');
  assert.match(u.searchParams.get('state'), /^[\w-]+\.[\w-]+$/);
  ({ j } = await call('strava_start', { platform: 'ios' }));
  assert.ok(j.url.startsWith('https://www.strava.com/oauth/mobile/authorize?'));
  assert.equal(JSON.parse(Buffer.from(stateFrom(j.url).split('.')[0], 'base64url')).pf, 'ios');
  ({ j } = await call('strava_start', { platform: 'web', redirect: 'http://localhost:8765/strava-callback.html' }));
  assert.equal(new URL(j.url).searchParams.get('redirect_uri'), 'http://localhost:8765/strava-callback.html');
  ({ j } = await call('strava_start', { platform: 'web', redirect: 'https://evil.example/cb' }));
  assert.equal(new URL(j.url).searchParams.get('redirect_uri'), 'https://brennerjames4-png.github.io/SkiTrip/strava-callback.html');
});

test('connect: rejects forged, foreign and read-only grants', async () => {
  const st = stateFrom((await call('strava_start', { platform: 'web' })).j.url);
  let r = await call('strava_connect', { code: 'good-code', state: st.slice(0, -2) + 'xx' });
  assert.equal(r.status, 400);
  r = await call('strava_connect', { code: 'good-code', state: st }, 'tok-b');   // Bob replays Alice's state
  assert.equal(r.status, 403);
  const revokes = count('/oauth/revoke');
  r = await call('strava_connect', { code: 'read-only', state: st });
  assert.equal(r.status, 400); assert.match(r.j.error, /permission to upload/);
  assert.equal(count('/oauth/revoke'), revokes + 1, 'revoked the read-only grant');
  assert.equal((await call('strava_status')).j.connected, false);
});

test('connect: stores tokens server-side only', async () => {
  const st = stateFrom((await call('strava_start', { platform: 'ios' })).j.url);
  const { status, j } = await call('strava_connect', { code: 'good-code', state: st, scope: 'read,activity:write' });
  assert.equal(status, 200, JSON.stringify(j));
  assert.equal(j.connected, true); assert.equal(j.can_upload, true);
  assert.deepEqual(j.athlete, { id: String(S.athlete), name: 'Alice Alpine', url: 'https://www.strava.com/athletes/' + S.athlete });
  assert.ok(!/acc-|ref-/.test(JSON.stringify(j)), 'no tokens in the response');
  const row = (await db.query('select * from strava_connections')).rows[0];
  assert.match(row.access_token, /^acc-/); assert.match(row.refresh_token, /^ref-/); assert.equal(row.scope, 'read,activity:write');
  assert.equal(row.athlete_id, String(S.athlete));
});

test('upload: gzipped GPX goes up as AlpineSki and comes back with an activity link', async () => {
  const { status, j } = await upload('2026-12-14');
  assert.equal(status, 200, JSON.stringify(j));
  assert.equal(j.upload.status, 'ready');
  assert.match(j.upload.url, /^https:\/\/www\.strava\.com\/activities\/777\d+$/);
  assert.equal(j.upload.runs, 2);
  const fd = last('/api/v3/uploads').fd;
  assert.equal(fd.get('data_type'), 'gpx.gz'); assert.equal(fd.get('sport_type'), 'AlpineSki');
  assert.equal(fd.get('name'), 'SkiTrip: Madonna di Campiglio, 2 runs');
  assert.match(fd.get('external_id'), /^skitrip-[0-9a-f]{8}-2026-12-14$/);
  const file = Buffer.from(await fd.get('file').arrayBuffer());
  assert.equal(zlib.gunzipSync(file).toString(), GPX, 'the GPX arrives intact');
});

test('upload: the same day is never sent twice', async () => {
  const before = S.calls.filter(c => c.path === '/api/v3/uploads').length;
  const { j } = await upload('2026-12-14');
  assert.equal(j.already, true); assert.equal(j.upload.status, 'ready');
  assert.equal(S.calls.filter(c => c.path === '/api/v3/uploads').length, before);
});

test('upload: snowboard from the profile, Strava duplicate counts as done', async () => {
  assert.equal((await call('update_me', { gear: 'board' })).status, 200);
  S.dupe = true;
  const { j } = await upload('2026-12-14-2');
  S.dupe = false;
  assert.equal(last('/api/v3/uploads').fd.get('sport_type'), 'Snowboard');
  assert.equal(j.upload.status, 'duplicate'); assert.equal(j.upload.url, 'https://www.strava.com/activities/5550001');
  assert.equal((await call('strava_status')).j.sport_type, 'Snowboard');
});

test('upload: expired access token is refreshed and the rotated refresh token kept', async () => {
  const old = (await db.query('select refresh_token from strava_connections')).rows[0].refresh_token;
  await db.query(`update strava_connections set expires_at = now() - interval '1 minute'`);
  const { status, j } = await upload('2026-12-15');
  assert.equal(status, 200, JSON.stringify(j)); assert.equal(j.upload.status, 'ready');
  const row = (await db.query('select refresh_token, expires_at from strava_connections')).rows[0];
  assert.notEqual(row.refresh_token, old); assert.ok(row.expires_at > new Date());
});

test('upload: Strava rate limit asks the app to retry later; bad files are refused', async () => {
  S.rate = true; let r = await upload('2026-12-16'); S.rate = false;
  assert.equal(r.status, 503); assert.match(r.j.error, /try again/);
  r = await call('strava_upload', { track_id: '2026-12-16', file: Buffer.from('<html>no</html>'.repeat(20)).toString('base64'), data_type: 'gpx' });
  assert.equal(r.status, 400);
  r = await call('strava_upload', { track_id: '../etc', file: gz(), data_type: 'gpx.gz' });
  assert.equal(r.status, 400);
  r = await upload('2026-12-16');
  assert.equal(r.j.upload.status, 'ready', 'retry works');
});

test('only uploads may be large', async () => {
  const r = await call('update_me', { name: 'x'.repeat(30000) });
  assert.equal(r.status, 413);
});

test('upload_status lists recent uploads; status shows them', async () => {
  const { j } = await call('strava_status');
  assert.equal(j.uploads.length, 4);
  assert.ok(j.uploads.every(u => u.url && /^https:\/\/www\.strava\.com\/activities\/\d+$/.test(u.url)));
  const s = await call('strava_upload_status', { track_id: '2026-12-14' });
  assert.equal(s.j.uploads[0].status, 'ready');
});

test('a revoked refresh token disconnects cleanly', async () => {
  await db.query(`update strava_connections set expires_at = now() - interval '1 minute', refresh_token = 'dead'`);
  const r = await upload('2026-12-17');
  assert.equal(r.status, 409); assert.match(r.j.error, /Connect Strava again/);
  assert.equal((await call('strava_status')).j.connected, false);
});

test('disconnect revokes at Strava and deletes tokens and upload records', async () => {
  const st = stateFrom((await call('strava_start', { platform: 'web' })).j.url);
  assert.equal((await call('strava_connect', { code: 'good-code', state: st })).status, 200);
  const n = count('/oauth/revoke');
  const { j } = await call('strava_disconnect');
  assert.equal(j.ok, true); assert.equal(j.revoked, true);
  assert.equal(count('/oauth/revoke'), n + 1);
  assert.match(last('/oauth/revoke').form.token, /^ref-/);
  assert.equal((await db.query('select count(*)::int as n from strava_connections')).rows[0].n, 0);
  assert.equal((await db.query('select count(*)::int as n from strava_uploads')).rows[0].n, 0);
});

test('delete_account removes the Strava link too', async () => {
  const st = stateFrom((await call('strava_start', { platform: 'web' })).j.url);
  await call('strava_connect', { code: 'good-code', state: st });
  await upload('2026-12-18');
  const n = count('/oauth/revoke');
  assert.equal((await call('delete_account', { confirm: 'DELETE' })).status, 200);
  assert.equal(count('/oauth/revoke'), n + 1);
  assert.equal((await db.query('select count(*)::int as n from strava_connections')).rows[0].n, 0);
  assert.equal((await db.query('select count(*)::int as n from strava_uploads')).rows[0].n, 0);
});

test('not configured: status says so, start refuses', async () => {
  const id = process.env.STRAVA_CLIENT_ID; process.env.STRAVA_CLIENT_ID = '';
  try {
    assert.deepEqual((await call('strava_status', {}, 'tok-b')).j, { configured: false, connected: false, uploads: [] });
    assert.equal((await call('strava_start', {}, 'tok-b')).status, 503);
  } finally { process.env.STRAVA_CLIENT_ID = id; }
});

test.after(() => db.end());
