// Copies source/app/live_parsers.js into db/api/index.mjs between its "live_parsers.js" markers (the trip API is one
// dependency-free file, so it carries its own copy). Usage: node db/sync_live_parsers.mjs [--check]  (--check: exit 1 if out of date)
import fs from 'node:fs';
const api = new URL('./api/index.mjs', import.meta.url), src = new URL('../source/app/live_parsers.js', import.meta.url);
const A = '// ---- live_parsers.js (copy of source/app/live_parsers.js: edit that file, then run `node db/sync_live_parsers.mjs`) ----\n', B = '// ---- end live_parsers.js ----';
const s = fs.readFileSync(api, 'utf8'), i = s.indexOf(A), j = s.indexOf(B);
if (i < 0 || j < i) { console.error('markers not found in db/api/index.mjs'); process.exit(2); }
const body = fs.readFileSync(src, 'utf8').replace("if(typeof module!=='undefined')module.exports=LiveParsers;\n", '');
const out = s.slice(0, i + A.length) + body + s.slice(j);
if (process.argv.includes('--check')) { if (out !== s) { console.error('db/api/index.mjs: live_parsers.js copy is out of date'); process.exit(1); } console.log('live_parsers.js copy is up to date'); }
else { fs.writeFileSync(api, out); console.log(out === s ? 'already up to date' : 'updated db/api/index.mjs'); }
