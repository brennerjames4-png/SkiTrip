// First avalanche configs for SkiWelt, Skicircus Saalbach and Portes du Soleil (9 Dec 2026). Region IDs were found by testing every lift
// end of each map against the EAWS micro-region shapes (regions.avalanches.org, 9 Dec 2026). Fixture: at05-trimmed-2026-12-09.json
// (LWD Salzburg's real bulletins of that day for AT-05-14 and AT-05-18, prose shortened).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const A = createRequire(import.meta.url)('../../source/app/avalanche.js');
const reg = s => JSON.parse(fs.readFileSync(new URL(`../../source/regions/${s}/region.json`, import.meta.url), 'utf8'));
const fx = JSON.parse(fs.readFileSync(new URL('./fixtures/at05-trimmed-2026-12-09.json', import.meta.url), 'utf8'));

test('each region ID goes to the service that issues it', () => {
  assert.deepEqual(reg('skiwelt').avalanche.regionIds.map(id => A.sourceFor(reg('skiwelt').avalanche, id)), ['euregio', 'euregio']);
  const s = reg('skicircus-saalbach').avalanche;
  assert.deepEqual(s.regionIds.map(id => A.sourceFor(s, id)), ['at-05', 'at-05', 'euregio']);
  const p = reg('portes-du-soleil').avalanche;
  assert.deepEqual(p.regionIds.map(id => A.sourceFor(p, id)), ['meteofrance', 'slf', 'slf']);
});

test('LWD Salzburg: parsed with prose and its CC BY credit; Saalbach is partial without the Tyrol bulletin (fail closed)', () => {
  const av = reg('skicircus-saalbach').avalanche, b = A.parse(fx, 'at-05', A.idsFor(av, 'at-05'));
  assert.deepEqual(b.map(x => x.regions[0].id).sort(), ['AT-05-14', 'AT-05-18']);
  assert.ok(b.every(x => x.src === 'at-05' && x.text && x.text.actHl), 'prose kept');
  assert.match(A.credits(av)[0], /State of Salzburg, Salzburg Avalanche Warning Service, CC BY 4\.0/);
  const st = A.assess({ avalanche: av, bulletins: b }, Date.parse('2026-12-09T09:00:00Z'), { slug: 'skicircus-saalbach', tz: 'Europe/Vienna', avalanche: av });
  assert.equal(st.allowOffPiste, false); assert.equal(st.partial, true);
  assert.equal(A.SOURCES['at-05'].urls()[0], 'https://static.at-05.lawinen-warnung.eu/bulletins/latest/AT-05_en_CAAMLv6.json');
});
