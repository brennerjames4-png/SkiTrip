# E. Live weather at position: status

BE, branch `next/live-weather` (from `release/next-update` @ 9613767). Local only: nothing pushed, the API is not deployed, Neon is untouched, and no migration is needed.

## §2E checklist, per area

Areas: CA = Campiglio, LI = Livigno, AR = Ski Arlberg, 3V = Les 3 Vallées, TV = Tignes–Val d'Isère.

| §2E item | CA | LI | AR | 3V | TV | How it's done / proof |
|---|---|---|---|---|---|---|
| Chip: temperature, feels-like, wind and icon for your point and height, "−7° at 2,340 m" | ✔ | ✔ | ✔ | ✔ | ✔ | `source/app/wx.js`. Line 1 "at 2,340 m · 10:42", line 2 "feels −13° · 22 km/h". Screens `screens/normal-*.jpg`; `tests/weather/chip.check.mjs` covers all 5 areas |
| Updates: on a ride (every 50 m of height or 20 s, gliding), on GPS moves in the area, toast when a card opens | ✔ | ✔ | ✔ | ✔ | ✔ | Frame hook in Walk/Follow; 3 s watcher on the map (GPS move > 100 m, or each minute); toast "At the top: −6°, wind 22 km/h." |
| Lift and run cards: "Base −2°, top −8°, feels −15° in the wind" | ✔ | ✔ | ✔ | ✔ | ✔ | `wxCard(k,i)`; one line added in `showCard` (template.html). Huts / places / pins get "Now x°" |
| Inversions: warmer up high shown, plus a "warmer up high today" note | ✔ | ✔ | ✔ | ✔ | ✔ | `WxPoint.inversion` (altitude nodes ≥ 200 m apart, ≥ 1 °C warmer higher up) for the tap details; the notes use `WxPoint.warmerUp(P,t,lo,hi)` (warmer by ≥ 1 °C going up anywhere between two heights). The chip says "warmer up high" only when it is warmer somewhere above you within the area's heights; a lift or run card says "warmer up high today" only when its own base-to-top range is inverted (Pradalago above the warm layer: no note; Daolasa 1 through it: note; Verifier S2). |
| No signal: last profile (48 h) used, age shown when over 1 h | ✔ | ✔ | ✔ | ✔ | ✔ | Kept per area in `urc_wxp:<slug>`. "at 1,550 m · 3 h old". Once the kept profile has run out the chip says "Forecast ended · updates with signal" (no made-up numbers); a 40 h old profile says "40 h old", over 48 h whole days. Screen `screens/offline-3h-old.jpg` |
| Dev view `?dev=1`: temperature-by-height chart now to +12 h, sample points, height slider | ✔ | ✔ | ✔ | ✔ | ✔ | "Weather profile" button (bottom left), with a legend for the hour lines. Screen `screens/dev-view-inversion.jpg` |
| Backtest ≥ 10 days, MAE ≤ 1.5 °C | ✔ 1.18 | ✔ 1.38 | ✔ 1.37 | ✘ 1.99 | ✘ 2.26 | `BACKTEST.md`, 43–48 days per area |
| Backtest inversion sign ≥ 80 % | ✘ 28 % | ✘ 37 % | ✘ 30 % | ✘ 8 % | ✘ 7 % | Gap explained in `BACKTEST.md`: the models themselves get 3–43 % right even when asked at the stations directly. The fix would be a correction from live stations (needs a go-ahead) |
| The same profile feeds Advanced Plus and the Day Planner | ready | ready | ready | ready | ready | `WxPoint.at` gives temperature, feels-like, wind, gusts, code, cloud, snowfall, freezing level and visibility at any point and hour (48 h). `WxPoint.inversion` and `WxPoint.column` also exist. B and C aren't built yet |
| Attribution "Weather data by Open-Meteo.com" | ✔ | ✔ | ✔ | ✔ | ✔ | In the Map panel credits line and the About line (`hSmall`), the same for every area (`chip.check.mjs` checks each) |

## Decisions

- **The API reads the sample points from its own copy, not from the database.** `db/sync_wx.mjs` copies `wxpoint.js` and every `region.json` `weather` block into `db/api/index.mjs`, the same way as `live_parsers.js`. The weather action needs no database (it works even without `DATABASE_URL`), and no migration is needed.
- **One shared profile code** (`wxpoint.js`) runs on the server (`build`), on the phone (`at`) and in the backtest (via node), so all three agree.
- **Profile:** altitude nodes are points within 150 m of each other, merged. A finer node per point (band 0) made almost no difference, except Arlberg, where it was worse.
- **Models chosen by the backtest:** Campiglio `meteoswiss_icon_ch1` (chain ch1 → ch2 → best_match). The rest use `best_match`. The French high-resolution AROME HD scored worse on temperature.
- **Point change:** in Les 3 Vallées, Brides-les-Bains (612 m) replaces Orelle (890 m, Maurienne valley). The area MAE fell from 2.47 to 1.99 °C.
- **Model spikes:** one-hour temperature jumps over 6 °C that the hours either side don't share are smoothed. These are real glitches in archived output, e.g. Pinzolo 24 Feb 10:00.
- **On the phone:** only the trip API is called, with `GET ?action=weather&region=<slug>`. Open-Meteo is never called and the position is never sent. The website calls it only from github.io or :8765 (same rule as live status). The iOS app always calls it.
- **Chip in Walk/Follow:** the chip row was hidden in Walk/Follow. Now only the weather chip shows there, under "Back to map" on phones, and the ride banner moves down a row.
- **Clock:** the chip's first line still shows the time ("at 2,340 m · 10:42"). Tapping the chip gives the sun's direction, freezing level, gusts and the inversion note.

## Shared files touched (for the merge)

- `source/app/template.html`: **one line** in `showCard` before `card.innerHTML=`: `h+=window.wxCard?wxCard(k,i):'';`. `runStats` and the gradient line are untouched.
- `source/app/ui.js`: the old weather block (lines 52–74) is replaced by the `/*__WX__*/` placeholder.
- `source/pipeline/assemble.py`: **one change** in the `/*__UI__*/` replace chain, adding `.replace('/*__WX__*/', wxpoint.js + wx.js)`. `APP_FILES` is not touched.
- `db/api/index.mjs`: header comment; `wxpoint.js` copy + `WX_AREAS` between markers; `wxProfile()` + cache; public `weather`; GET `?action=weather`; POST `weather` works without `DATABASE_URL`.
- `source/regions/*/region.json`: `weather.points` (10 per area), `weather.model`. The old `lat/lon/elev/name` stay as the fallback point.
- Publish output (index.html, source/app/index.html, regions/*, catalogue.json, seeds 006/009): regenerated by `publish.py`, because region.json changed.

## Owner / release notes

- **Release order:** deploy the trip API (it has the `weather` action) **before** publishing the site or shipping the app. Until then the chip says "Weather unavailable right now". There is no Open-Meteo fallback on the phone, by design.
- Because region.json changed, every area's content version changes. Kept areas in the iOS app will re-download once. The Neon catalogue (009 seed) needs re-applying with the publish (that's a data update, not a migration).
- Open-Meteo free tier is non-commercial only (plan §12): a paid plan is needed once the app charges money. The server makes at most one call per area per 15 minutes.
- Inversion accuracy: see `BACKTEST.md`. Correcting the profile from live stations is the way to meet the 80 % target. That needs a go-ahead, and for France the Météo-France API account.

## Tests

- `node --test tests/weather/*.test.mjs`: profile fit, extrapolation cap, IDW, hours/15-min, lift wind chill, inversions on fixtures, multi-model build, offline/age, API with mocked Open-Meteo (cache, GET, 404/503, stale copy), API copy in sync.
- `node tests/weather/chip.check.mjs` (after `python3 source/pipeline/publish.py`; `SHOTS=docs/next-update/E/screens` saves screens): Campiglio ride bottom/middle/top on a normal day and an inversion day, lift card and toast, offline 3 h old, dev view, then all 4 other areas. It checks that the page never calls Open-Meteo.
