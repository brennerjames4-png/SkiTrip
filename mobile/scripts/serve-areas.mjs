// Serves the repo's published regions/ (and catalogue.json) to a phone on the same Wi-Fi, for a test build made with
// AREA_BASE=http://<this Mac>:<port>/ npm run sync. Sends Access-Control-Allow-Origin: * like GitHub Pages. Read-only,
// serves nothing outside regions/. Stop it with Ctrl-C.
// Usage: node mobile/scripts/serve-areas.mjs [--host <LAN IPv4, default: this Mac's Wi-Fi address>] [--port 8790]
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), DIR = path.join(ROOT, 'regions');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const lan = Object.values(os.networkInterfaces()).flat().find(a => a && a.family === 'IPv4' && !a.internal);
const HOST = arg('--host', lan ? lan.address : '127.0.0.1'), PORT = +arg('--port', 8790);
if (!fs.existsSync(path.join(DIR, 'catalogue.json'))) { console.error('No regions/catalogue.json: run python3 source/pipeline/publish.py first.'); process.exit(1); }
const TYPES = { '.json': 'application/json', '.txt': 'text/plain' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), rel = decodeURIComponent(u.pathname).replace(/^\/regions\//, '');
  const p = path.join(DIR, rel), h = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-cache' };
  if (!u.pathname.startsWith('/regions/') || !p.startsWith(DIR + path.sep) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404, h); return res.end('not found'); }
  res.writeHead(200, { ...h, 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
  console.log(new Date().toLocaleTimeString(), req.socket.remoteAddress, u.pathname);
}).listen(PORT, HOST, () => {
  // the Mac's Bonjour name (<name>.local) is what NSAllowsLocalNetworking certainly covers, and it survives a new IP address
  let local = ''; try { local = execFileSync('scutil', ['--get', 'LocalHostName']).toString().trim() + '.local'; } catch (e) { local = os.hostname().replace(/\.local$/, '') + '.local'; }
  console.log(`Serving ${DIR}\n  on http://${HOST}:${PORT}/regions/  (Ctrl-C to stop)\nBuild the phone test app (iPhone on the same Wi-Fi) with:\n  cd mobile && AREA_BASE=http://${local}:${PORT}/ npm run sync\n  (or AREA_BASE=http://${HOST}:${PORT}/ if the phone can't resolve ${local})`);
});
