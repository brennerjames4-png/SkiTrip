// Verifier (2 Dec 2026): parse the saved les3vallees.com sample, match it to the drawn map (data.json) with the app's own
// LiveParsers.match3v and region.json live config, and print counts plus a table for hand spot-checks. No network.
// Run: node source/regions/les-3-vallees/checks/live_match_dump.mjs [name ...]
import fs from 'node:fs'; import vm from 'node:vm';
const B = new URL('../../../../', import.meta.url), rd = p => fs.readFileSync(new URL(p, B), 'utf8');
const ctx = {}; vm.runInNewContext(rd('source/app/live_parsers.js') + ';this.LiveParsers=LiveParsers', ctx); const P = ctx.LiveParsers;
const full = P.les3vallees(rd('source/regions/les-3-vallees/research/live_sample_les3vallees_live.html'));
const rows = P.les3vallees(rd('tests/live/fixtures/les3vallees_live.html'));
const cfg = JSON.parse(rd('source/regions/les-3-vallees/region.json')).live, D = JSON.parse(rd('source/regions/les-3-vallees/data.json'));
console.log('full sample = fixture rows:', JSON.stringify(full) === JSON.stringify(rows), full.length);
const things = [...D.lifts.map((L, i) => ({ kind: 'lifts', i, name: L.n, area: L.a, type: L.t })),
  ...D.runs.map((x, i) => ({ kind: 'slopes', i, name: x.n, area: x.a, diff: x.k })).filter(t => t.name)];
const m = P.match3v(rows, things, cfg);
const L = rows.filter(x => x.kind === 'lifts'), S = rows.filter(x => x.kind === 'slopes');
const usedL = L.filter(x => m.used.has(x)), usedS = S.filter(x => m.used.has(x));
const runNames = new Set(D.runs.filter(r => r.n).map(r => r.a + '|' + r.n));
console.log(`drawn map: ${D.lifts.length} lifts, ${m.lifts.size} matched; ${D.runs.length} run segments (${D.runs.filter(r => r.n).length} named, ${runNames.size} distinct area+name), ${m.runs.size} segments matched`);
console.log(`page rows used by the map: lifts ${usedL.length}/${L.length}, runs ${usedS.length}/${S.length}`);
const unL = D.lifts.map((x, i) => [x, i]).filter(([, i]) => !m.lifts.has(i)).map(([x]) => x.a + ': ' + x.n);
console.log('map lifts with no live row:', unL.length, unL.join('; '));
const unR = [...new Set(D.runs.map((x, i) => [x, i]).filter(([x, i]) => x.n && !m.runs.has(i)).map(([x]) => x.a + ': ' + x.n + ' (' + x.k + ')'))];
console.log('named map runs with no live row:', unR.length, unR.join('; '));
console.log('page lift rows not on the map:', L.length - usedL.length, L.filter(x => !m.used.has(x)).map(x => x.valley.split(' ')[0] + ': ' + x.name).join('; '));
console.log('page run rows not on the map:', S.length - usedS.length);
fs.writeFileSync(process.env.OUT || '/dev/null', JSON.stringify({ unmatchedLiftRows: L.filter(x => !m.used.has(x)).map(x => [x.valley, x.name]), unmatchedRunRows: S.filter(x => !m.used.has(x)).map(x => [x.valley, x.name, x.diff]) }, null, 1));
const want = process.argv.slice(2);
if (want.length) for (const w of want) {
  D.lifts.forEach((x, i) => { if (x.n.toLowerCase().includes(w.toLowerCase())) { const r = m.lifts.get(i); console.log(`LIFT ${x.n} [${x.a}, t=${x.t}] -> ${r ? `${r.valley} | ${r.name} | ${r.state} | ${r.hrs} | type ${r.type}` : '(none)'}`) } });
  const seen = new Set();
  D.runs.forEach((x, i) => { if (x.n && x.n.toLowerCase().includes(w.toLowerCase())) { const k = x.a + x.n + x.k; if (seen.has(k)) return; seen.add(k); const r = m.runs.get(i); console.log(`RUN  ${x.n} [${x.a}, k=${x.k}] -> ${r ? `${r.valley} | ${r.name} | ${r.state} | ${r.hrs} | ${r.diff}` : '(none)'}`) } });
}
