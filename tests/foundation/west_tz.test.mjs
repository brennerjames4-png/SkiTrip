// West areas Phase 0: the map's clock for Europe/Andorra (Grandvalira) and Europe/Sofia (Bansko), as Gudauri proved Asia/Tbilisi.
// The page code itself (source/app/template.html: tzOff, sunPos, italyNow) is cut out and run in a vm with REG and a fixed clock:
// tzOff gives the area's offset with summer time; italyNow's hour and day (what lift hours and closures compare with) are the
// area's local ones; the sun is highest near local solar noon (so shading matches the real time there). Currency: EUR for both.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const T = fs.readFileSync(new URL('../../source/app/template.html', import.meta.url), 'utf8');
const cut = (re, what) => { const m = T.match(re); assert.ok(m, 'template.html: ' + what); return m[0]; };
const CODE = [cut(/const _tzF=[^\n]*\n/, '_tzF'), cut(/function tzOff\(ms\)\{[^\n]*\n[^\n]*\n/, 'tzOff'), cut(/function sunPos\(ms\)\{[^\n]*\n[^\n]*\n[^\n]*\n/, 'sunPos'), cut(/const italyNow=[^\n]*\n/, 'italyNow')].join('')
  + '\nglobalThis.__c={tzOff,sunPos,italyNow};';
function clock(reg, seasonStart) {
  const ctx = { REG: reg, LAT: reg.origin.lat, LON: reg.origin.lon, rad: Math.PI / 180, SEASON0: Date.parse(seasonStart + 'T00:00:00Z'), Intl, Map, Math,
    Date: class extends Date { static now() { return ctx.NOW; } }, NOW: 0 };
  ctx.Date.UTC = Date.UTC; ctx.Date.parse = Date.parse; ctx.globalThis = ctx;
  vm.runInNewContext(CODE, ctx); return { ...ctx.__c, at: ms => { ctx.NOW = ms; return ctx.__c.italyNow(); } };
}
const fx = n => JSON.parse(fs.readFileSync(new URL(`../conditions/fixtures/${n}.region.json`, import.meta.url), 'utf8'));
const AD = fx('test-ad'), BG = fx('test-bg');

test('tzOff: Andorra UTC+1 / +2 and Sofia UTC+2 / +3, switching on the EU dates', () => {
  const a = clock(AD, '2026-12-05'), b = clock(BG, '2026-12-12');
  assert.equal(a.tzOff(Date.parse('2027-01-15T12:00:00Z')), 1); assert.equal(b.tzOff(Date.parse('2027-01-15T12:00:00Z')), 2);
  assert.equal(a.tzOff(Date.parse('2027-03-28T00:30:00Z')), 1, 'before 01:00 UTC on 28 Mar 2027'); assert.equal(a.tzOff(Date.parse('2027-03-28T01:30:00Z')), 2, 'after');
  assert.equal(b.tzOff(Date.parse('2027-03-28T00:30:00Z')), 2); assert.equal(b.tzOff(Date.parse('2027-03-28T01:30:00Z')), 3);
});

test('italyNow (lift hours, closures, season day) is the area\'s local hour and day', () => {
  const b = clock(BG, '2026-12-12'), a = clock(AD, '2026-12-05');
  let n = b.at(Date.parse('2027-01-15T06:45:00Z'));              // 08:45 in Bansko: lifts at 08:30 are open
  assert.equal(n.h, 8.75); assert.equal(n.day, 34, '15 Jan is day 34 from 12 Dec');
  n = b.at(Date.parse('2027-01-15T22:30:00Z'));                  // 00:30 on 16 Jan in Sofia, still 15 Jan in UTC
  assert.equal(n.h, 0.5); assert.equal(n.day, 35);
  n = a.at(Date.parse('2027-01-15T07:45:00Z'));                  // 08:45 in Andorra
  assert.equal(n.h, 8.75); assert.equal(n.day, 41, '15 Jan is day 41 from 5 Dec');
  n = a.at(Date.parse('2027-04-01T07:00:00Z'));                  // summer time: 09:00
  assert.equal(n.h, 9);
});

test('the sun is highest near local solar noon (Bansko about 12:35, Soldeu about 13:00 on 15 Jan)', () => {
  for (const [reg, lo, hi] of [[BG, 12.3, 12.9], [AD, 12.75, 13.3]]) {
    const c = clock(reg, '2026-12-05'), off = c.tzOff(Date.parse('2027-01-15T12:00:00Z'));
    let best = null;
    for (let m = 9 * 60; m <= 16 * 60; m += 5) { const ms = Date.parse('2027-01-15T00:00:00Z') + (m / 60 - off) * 36e5, s = c.sunPos(ms); if (!best || s.alt > best.alt) best = { alt: s.alt, h: m / 60, az: s.az }; }
    assert.ok(best.h >= lo && best.h <= hi, `${reg.slug}: noon at ${best.h}`);
    assert.ok(Math.abs(best.az - Math.PI) < 0.1, `${reg.slug}: due south at noon`);
    const elev = 90 - reg.origin.lat - 21.2;                     // declination about -21.2° on 15 Jan
    assert.ok(Math.abs(best.alt * 180 / Math.PI - elev) < 1, `${reg.slug}: noon altitude ${best.alt * 180 / Math.PI}`);
  }
});

test('currency: both fixture areas use EUR (Bulgaria has used the euro since 1 Jan 2026)', () => {
  assert.equal(AD.currency, 'EUR'); assert.equal(BG.currency, 'EUR');
  assert.equal(new Intl.NumberFormat('en', { style: 'currency', currency: BG.currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(45), '€45');
});
