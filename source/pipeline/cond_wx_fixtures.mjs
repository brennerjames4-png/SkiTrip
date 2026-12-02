// Weather history fixtures for the conditions fixtures (tests/conditions/fixtures/wx/<fixture>.json), so the off-piste brief can
// be shown, tested and screenshotted for a past bulletin day (?dev=1&cond=<fixture>) with the weather of that day.
// One request per fixture to Open-Meteo's free historical-forecast API (no key; non-commercial; CC BY 4.0, "Weather data by
// Open-Meteo.com"): the area's weather sample points and model (region.json weather), 4 days before the ski day to the day
// after, built with SnowRules.wxBuild (the same compact history the trip API's `conditions` action builds).
// Usage: node source/pipeline/cond_wx_fixtures.mjs [fixture ...]   (default: every fixture in tests/conditions/fixtures)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('../app/snowrules.js');
const FX = new URL('../../tests/conditions/fixtures/', import.meta.url), REG = new URL('../regions/', import.meta.url);
const names = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(FX).filter(f => /^[a-z0-9-]+-(calm|high)\.json$/.test(f)).map(f => f.replace(/\.json$/, ''));
for (const name of names) {
  const slug = name.replace(/-(calm|high)$/, ''), reg = JSON.parse(fs.readFileSync(new URL(slug + '/region.json', REG), 'utf8'));
  const bs = JSON.parse(fs.readFileSync(new URL(name + '.json', FX), 'utf8')).bulletins;
  const day = new Date(Math.max(...bs.map(b => Date.parse(b.validTime.endTime)))).toISOString().slice(0, 10);   // the ski day the bulletin covers
  const area = { points: reg.weather.points, model: reg.weather.model, tz: reg.tz };
  const url = S.wxUrl(area, { base: 'https://historical-forecast-api.open-meteo.com/v1/forecast', start: S.addDays(day, -4), end: S.addDays(day, 1) });
  const r = await fetch(url, { headers: { 'User-Agent': 'SkiTrip conditions fixtures (github.com/brennerjames4-png/SkiTrip)' } });
  if (!r.ok) { console.error(name, r.status, (await r.text()).slice(0, 200)); continue; }
  const H = S.wxBuild(await r.json(), area, { now: Date.parse(day + 'T08:00:00Z') });
  H.src = 'Weather data by Open-Meteo.com (historical forecast API)'; H.day = day;
  fs.writeFileSync(new URL('wx/' + name + '.json', FX), JSON.stringify(H) + '\n');
  console.log(name, day, H.n, 'hours,', JSON.stringify(H).length, 'bytes');
  await new Promise(res => setTimeout(res, 1000));
}
