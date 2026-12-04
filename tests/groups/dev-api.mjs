// Serves the built page (repo root) and the trip API (db/api/index.mjs) on one local port, for trying group features in a
// browser without the live API. Started by dev-api.sh (throwaway Postgres with the seed group of six + migrations 016 and 015).
//  - Open http://127.0.0.1:8781/?as=user-a to be signed in as "user-a" (any id works; sign-in is faked). The page's calls
//    to the live trip API are sent to /__api here instead (a small script is added to index.html as it is served).
//  - Seeded: user-a owns the seed group (claimed Jimbo), user-b claimed Rider 2, user-c joined as new; plan items on
//    20 Jan 2027: a lunch booked for 4 (warning: group of 7) and a dinner booked for 8 (no warning).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, ''), PORT = +(process.env.DEV_PORT || 8781);
const LIVE = 'https://br-nameless-darkness-bg308duf-tripapi.compute.c-9.eu-central-1.aws.neon.tech/';
const db = new pg.Client({ host: process.env.PG_TEST_HOST, port: +process.env.PG_TEST_PORT, user: 'postgres', database: 'postgres' });
await db.connect();
process.env.DATABASE_URL = 'postgresql://u:p@fake-neon.test/neondb';
process.env.NEON_AUTH_BASE_URL = 'https://auth.test/neondb/auth';
const realFetch = globalThis.fetch;
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
let chain = Promise.resolve();   // one statement or batch at a time on the single client
const serial = f => (chain = chain.then(f, f));
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url);
  if (u.hostname === 'auth.test') { const tok = ((o.headers || {}).Cookie || '').split('=')[1]; return tok ? J({ user: { id: tok, email: tok + '@example.com', name: tok } }) : J({}, 401); }
  if (u.hostname !== 'fake-neon.test') return realFetch(url, o);   // e.g. live lift status sources
  const b = JSON.parse(o.body);
  return serial(async () => {
    try {
      if (b.queries) { await db.query('begin'); try { const results = []; for (const q of b.queries) results.push({ rows: (await db.query(q.query, q.params)).rows }); await db.query('commit'); return J({ results }); } catch (e) { await db.query('rollback'); throw e; } }
      return J({ rows: (await db.query(b.query, b.params)).rows });
    } catch (e) { return J({ message: e.message }, 400); }
  });
};
const api = (await import('../../db/api/index.mjs')).default;
const call = async (who, action, body = {}) => (await api.fetch(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + who }, body: JSON.stringify({ action, ...body }) }))).json();

// seed
const trip = (await db.query(`select id, invite_code from trips`)).rows[0];
for (const w of ['user-a', 'user-b', 'user-c']) await call(w, 'join_trip', { code: trip.invite_code });
const ph = Object.fromEntries((await db.query(`select display_name, id from profiles where auth_user_id is null`)).rows.map(r => [r.display_name, r.id]));
await call('user-a', 'claim_member', { trip_id: trip.id, profile_id: ph.Jimbo });
await call('user-b', 'claim_member', { trip_id: trip.id, profile_id: ph['Rider 2'] });
await call('user-a', 'save_item', { trip_id: trip.id, item: { day: '2027-01-20', start_time: '12:30', kind: 'lunch', title: 'Lunch at Rifugio Graffer', party_size: 4 } });
await call('user-a', 'save_item', { trip_id: trip.id, item: { day: '2027-01-20', start_time: '20:00', kind: 'dinner', title: 'Dinner in Madonna', party_size: 8 } });

const INJECT = `<script>(()=>{const q=new URLSearchParams(location.search).get('as');if(q){localStorage.setItem('urc_auth',q)}
const L=${JSON.stringify(LIVE)},of=window.fetch.bind(window);window.fetch=(u,o)=>of(String(u&&u.url||u).startsWith(L)?'/__api':u,o)})()</script>`;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.txt': 'text/plain', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.css': 'text/css' };
http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/__api') {
      let raw = ''; for await (const c of req) raw += c;
      const r = await api.fetch(new Request('https://fn.test/', { method: req.method, headers: { 'Content-Type': 'application/json', Authorization: req.headers.authorization || '' }, body: req.method === 'POST' ? raw : undefined }));
      res.writeHead(r.status, { 'Content-Type': 'application/json' }); res.end(await r.text()); return;
    }
    if (u.pathname === '/sw.js') { res.writeHead(404); res.end(); return; }   // no offline worker in the harness
    let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) f = path.join(f, 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    let body = fs.readFileSync(f);
    if (f.endsWith('index.html')) body = body.toString().replace('<head>', '<head>' + INJECT);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(body);
  } catch (e) { console.error(e); res.writeHead(500); res.end('error'); }
}).listen(PORT, '127.0.0.1', () => console.log(`SkiTrip dev harness: http://127.0.0.1:${PORT}/?as=user-a (API on a throwaway local Postgres)`));
