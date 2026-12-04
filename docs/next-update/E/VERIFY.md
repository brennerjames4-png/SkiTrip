# E. Live weather at your position: Verifier report

V (fresh, independent), 2 Dec 2026. Branch `next/live-weather` @ b0ec788 (4 commits on `release/next-update` @ 9613767). Checked by running things: tests, a fresh-download backtest, direct requests to the station and Open-Meteo services, the real trip-API module against live Open-Meteo, and headless Chromium at iPhone size (390×844) with the API mocked from W4's fixtures. No app code changed, nothing pushed or deployed, Neon untouched. My own scripts are not committed (scratchpad); screenshots are in `verify-screens/`.

## Verdict: FAIL (on the accuracy targets only)

The build itself works, and I found no blocking code defect. Every §2E item passes **except the accuracy check**. Its targets are not met: MAE is over 1.5 °C in both French areas, and the inversion sign is right in only 7–37 % of inversion pair-hours (target 80 %) in every area. The builder reports this honestly and the numbers reproduce exactly. Closing the gap is not a builder fix. It needs an **owner decision**: either accept the documented gap for this release, which turns this into a PASS, or approve the live-station correction ("nowcast") that BACKTEST.md proposes. That correction needs the Météo-France API account for France. There are also 2 "should" fixes and some "nice" ones below.

## §2E checklist

| §2E item | Result | Evidence |
|---|---|---|
| Chip shows temperature, feels-like, wind, icon **for your point and altitude**, labelled "−7° at 2,340 m" | **yes** | The chip shows e.g. "−12° · at 2,708 m · feels −17° · 8 km/h" (Tignes, L'Olympique top). It follows the rider (`src: ride`) and the GPS point at terrain height (`src: gps`, 1,512 m in Madonna, then 2,110 m at Pradalago top). With neither, it falls back to the area's weather point, still labelled with its altitude. Chip temperatures match my own `WxPoint.at` call at the rider's point to within rounding (e.g. Tignes −12° vs −12.3°, Livigno −2° vs −2.5°). Screens `r1…r5-*.jpg`, `gps-pradalago.jpg`. |
| Updates on a ride (each 50 m of height or 20 s, smoothly), on GPS moves, toast on card tap | **yes** | **Real-time rides** (5 lifts, 4 areas, 300 s each, no forced updates): an update every 20.5–21.3 s, and the height never drifted more than 22 m between updates. Headless rendering is slow, so the rider only covered about 10 % of each lift. **Jumps of 290–430 m** up the lift: the chip updated by itself within 1.6–3.0 s (frame hook, 50 m rule) and the number glides (the shown value lags about 1 s, then settles). **GPS**: moving the fake fix from the village to Pradalago top updated the chip in 3.3 s. **Toasts**: lift "At the top: −2°, wind 19 km/h.", run "At the top: 1°, wind 15 km/h.", hut "At Chalet Fiat Spinale: −2°, wind 19 km/h." |
| Lift and run cards: "Base −2°, top −8°, feels −15° in the wind" | **yes** | Spinale Express "Base 2°, top −2°, feels −8° in the wind"; run 100 Tulot (1,683→861 m) "Base 7°, top 1°, feels −4° in the wind"; Galzig "Base 2°, top 0°, feels −3°"; L'Olympique "Base −8°, top −12°, feels −17°". Huts and places show "Now −2°, feels −8° in the wind". Screens `card-run-normal.jpg`, `r2-lift-card-inversion.jpg`. |
| Inversions: warmer up high shown, plus a "warmer up high today" note | **yes**, with fix 2 | Livigno inversion day, Mottolino gondola: chip −6° (1,828 m) → −3° (2,119 m) → −2° (2,401 m), "warmer up high" in orange below the warm layer; card "Base −6°, top −2° · warmer up high today". Screens `r3-*.jpg`, `realtime-livigno-mottolino-inversion.jpg`. The note is also added to lifts that lie wholly above the inversion (fix 2). |
| No signal: last profile (48 h), age shown when older than 1 h | **yes** (2 nice fixes) | Saved profile, API unreachable: 30 min old shows no age; 3 h old shows "at 1,550 m · 3 h old"; 40 h old shows "2 days old" (fix 6). Past the end of the saved hours it shows "Weather / unavailable right now", not the "Forecast ended: no signal" text the code intends (fix 7). Screens `offline-3h.jpg`, `offline-ran-out.jpg`. |
| Dev view `?dev=1`: temperature vs height chart now to +12 h, sample points, height slider | **yes** (nice fix 8) | The "Weather profile" button opens the chart (5 lines: now and +3/6/9/12 h, red dots for the points), the model and grid cells, and the table of points. The slider works (at 2,700 m: −3.7°). The inversion is stated ("−6.7° at 1849 m → −2.0° at 2407 m"). No legend for the coloured hour lines is visible, in my screenshot or the builder's. Screen `dev-view-livigno-inversion.jpg`. |
| **Backtest**: ≥ 10 winter days per area; MAE ≤ 1.5 °C; inversion sign ≥ 80 % | **no** | Reproduced exactly from a **fresh download** (empty cache, own run; table below). MAE is met in CA, LI and AR but not in 3V (1.99) or TV (2.26). The inversion sign is not met anywhere (7–37 %). The days are 43–48 per area (well over 10). The gap is explained honestly; see "Method" below. |
| The same profile feeds Advanced Plus and the Day Planner | **yes (ready)** | `WxPoint.at` returns t, f, w, g, d, c, cc, s, z, v at any point and hour. `inversion` and `column` are exported. B and C are not built yet, so the hand-off itself can't be tested. |
| (rules) Open-Meteo attribution | **yes** | The Map panel credits line has a link "Weather data by Open-Meteo.com"; the About line has "Weather data by Open-Meteo.com (CC BY 4.0)". Both are present in every area (STATUS only ticks CA, but the code is global). |

## Hard rules (§5.1, §7)

- **Never `cell_selection=nearest`.** **Yes.** `cell_selection` appears nowhere in `source/`, `db/api/` or `index.html` except in the tests that assert it is absent. The live upstream URL the API sent carried only `latitude, longitude, elevation, hourly, minutely_15, timeformat, past_hours, forecast_hours, past_minutely_15, forecast_minutely_15, models`. As a reminder of why the rule matters: Daolasa 24 Feb 2026 07 UTC asked with `nearest` at 814 m and 2,444 m gives 12.2° vs 1.6°, a pure lapse rate.
- **Never a top temperature from one valley point plus a lapse rate.** **Yes, in practice.** The profile uses straight lines between 6–10 altitude nodes. I re-implemented §5.1 independently in Python (nodes, piecewise lines, 10 °C/km capped ends, 3-point IDW) and it matches `WxPoint.at` to 0.01 °C on 10 queries over 4 fixture days. One degenerate fallback remains: with a single valid node, `profileFn` uses −6.5 °C/km (`TOPT.lapse1`). It is unreachable with today's data (the API always returns 10 points with no nulls), but see fix 5.
- **The phone never calls Open-Meteo.** **Yes.** Across every browser session I ran (5 real-time rides, 6 jump rides, GPS, 4 offline ages, no signal, dev view) the page made 0 Open-Meteo requests. The only weather request is `GET …tripapi…/?action=weather&region=<slug>`. `WxPoint.url()` is in the page bundle but never called there.
- **The phone never sends its location.** **Yes.** With a fake GPS fix (46.2297/10.8262, then 46.2472/10.8129), no request URL or body contained either coordinate. The only API calls were `GET ?action=weather&region=campiglio-dolomiti` and `POST {"action":"lift_status","region":"campiglio-dolomiti"}`.

## Backtest: re-run and method

**Re-run** (`wx_backtest.py`'s own `area_run`, with `CACHE` pointed at an empty folder, so station files and Open-Meteo archives were downloaded again):

| Area | Model (chosen) | MAE °C | Inversion pair-hours right | Strong ≥3 °C | Matches BACKTEST.md |
|---|---|---|---|---|---|
| Campiglio | `meteoswiss_icon_ch1` | 1.18 | 28 % of 781 | 45 % of 145 | yes, every model row |
| Livigno | `best_match` | 1.38 | 37 % of 705 | 44 % of 256 | yes |
| Ski Arlberg | `best_match` | 1.37 | 30 % of 497 | 38 % of 131 | yes |
| Les 3 Vallées | `best_match` | 1.99 | 8 % of 629 | 12 % of 199 | yes |
| Tignes–Val d'Isère | `best_match` | 2.26 | 7 % of 1,076 | 10 % of 473 | yes |

The direct-at-station reference rows also reproduce, e.g. AROME HD at the Tignes stations gives 1.71 / 23 %. So does the point-change claim: with Orelle instead of Brides-les-Bains, 3V MAE is 2.47 and Bozel 5.75, exactly as stated.

**Same maths as the phone?** **Yes.** `wx_eval.mjs` requires `source/app/wxpoint.js` and calls the same `WxPoint.at` with the default band 150 / vz 10. Two small differences, both documented here: the backtest feeds raw hourly temperatures, so it skips `build()`'s `despike` (fix 4); and it is hourly only (the phone also uses 15-min data for the current hour).

**Station and model spot checks by direct request** (all match the backtest's inputs):
- ARPA Lombardia `y856-h426`, 24 Feb 2026 08:00 UTC+1: Mezzana 1.3, Folgarida Alta 2.0, Pradalago 3.5, Grostè 3.3 °C. These equal W4's spot check and the backtest obs at 07 UTC.
- GeoSphere `klima-v2-1h`, 20 Jan 2026 07:00 UTC: St. Anton −8.5, Galzig −6.5, Valluga −5.9 °C, as stored.
- Météo-France `H_73` (my download has the same MD5 as the builder's cached copy), 27 Dec 2025 07 UTC: Bozel −2.9, La Masse −4.2, Val Thorens −5.9 °C, as stored.
- Open-Meteo historical forecast, ICON-CH1, 24 Feb 2026 07 UTC: Passo Grostè point (2,444 m) −0.5 °C and Daolasa (814 m) 9.6 °C, identical to the backtest's archive. Note the model's 9.6 °C in a valley where the stations read about 1.3 °C: this is the kind of model error behind the inversion miss.

**Time alignment.** I compared the model at each station with the observations shifted by −2…+2 h (my check). The best shift is 0 h for Campiglio and 0 or +1 h elsewhere, and the 0 vs +1 h difference is ≤ 0.10 °C. So the UTC+1 handling for ARPA is right and there is no systematic time error.

**Is the inversion definition fair?** **Yes.** Station pairs ≥ 300 m apart in height and ≤ 15 km apart; an inversion is the higher station ≥ 1 °C warmer; the model is right when it also has the higher station warmer. That is a lenient test, since only the sign must be right. Hour-level, strong-only and ski-hour variants are also reported. The low scores come from the model, not the scoring: asked directly at each station, the same models get only 3–43 % right.

**My extra check: is the app's "warmer up high" note trustworthy when it shows?** I ran `WxPoint.inversion` (the app's rule) every ski hour (08–17) over the backtest windows against the stations:

| Area | Note shown | Station inversion that hour, when shown | Station-inversion hours with the note |
|---|---|---|---|
| Campiglio | 5 % of ski hours | 100 % (20/20) | 17 % |
| Livigno | 16 % | 93 % | 28 % |
| Arlberg | 23 % | 75 % | 75 % |
| 3 Vallées | 12 % | 86 % | 23 % |
| Tignes–VdI | 18 % | 93 % | 37 % |

So the builder's claim holds: the note is rarely wrong when it appears, but it is missing on most real inversion mornings.

**Honesty of the gap.** The explanation in BACKTEST.md is accurate and supported. One thing is missing: the historical-forecast archive is stitched from each model run's first hours, so the backtest measures roughly "now" accuracy. Cards are fine, since they show "now". It does not measure the +12–48 h values the Day Planner will use. See fix 3.

## Trip API `weather` action

I drove the real `db/api/index.mjs` with no `DATABASE_URL` against **live Open-Meteo** (5 calls).
- **All 5 areas answer.** Status 200, 23.5–24.2 KB of JSON (uncompressed), 54 hourly steps (6 past + 48 ahead), 32 quarter-hours, no nulls in any of the 10 variables. In Campiglio the CH1 → CH2 → best_match chain filled the hours CH1 lacks (CH1 alone has 30 of the next 48 hours live).
- **Caching:** a second GET or POST inside 15 min makes no upstream call. GET carries `Cache-Control: public, max-age=900`, counting down. CORS answers the github.io origin.
- **Errors:** an unknown region, a missing region, a 100-character region, `__proto__` and `constructor` each give 404 "No weather for this area". With upstream down, a 16-min-old copy is served (max-age 30) and no retry is made within 1 min. After 3.1 h with upstream down: 503 "Weather is unavailable right now".
- **Sync:** `db/sync_wx.mjs --check` passes (inside `api.test.mjs`).
- A POST of any other action without `DATABASE_URL` still gives 500 (by design; unchanged).

## Tests run

| Command | Result |
|---|---|
| `node --test tests/weather/*.test.mjs` | 16/16 pass. The literal `node --test tests/weather/` fails on Node 24 ("Cannot find module"), because the folder form isn't supported; STATUS gives the glob form. |
| `node tests/weather/chip.check.mjs` | passed (all 5 areas, 0 Open-Meteo calls, no page errors) |
| `node --test tests/live/live.test.mjs` | 7/7 pass |
| `sh tests/groups/run-groups-test.sh` | 9/9 pass |
| `tests/areas`: `python3 -I validate_check.py && sh run-db-test.sh && node app.check.mjs` | all pass (6 areas valid; 5/5 db; "all remote-area checks passed") |
| `python3 source/pipeline/publish.py`, then `git status` | **no diff**: the committed `index.html`, `source/app/index.html`, `regions/` and seeds 006/009 match a fresh publish |

## 10 facts spot-checked

1. All 50 sample points in `region.json` (lat, lon, elev) equal `sources.md` §2, except 3V #9, which is deliberately Brides-les-Bains 612 m instead of Orelle 890 m (documented). ✔
2. Point altitudes equal the lift `zb`/`zt` in `regions/*/data.json` for all 31 points whose lift name resolves, including Olympe 1 base 612 m. ✔
3. Chosen models in `region.json` (CA `meteoswiss_icon_ch1`, the rest `best_match`) equal BACKTEST.md and the `choose()` output of my re-run. ✔
4. `best_match` and `icon_d2` give identical scores in every area. ✔ (re-run)
5. C-LAEF (`geosphere_claef_austria`) has no archive for Jan 2026 (0/24 h) but has data for Nov 2026 (24/24). ✔
6. ICON-CH1 does not reach 48 h live (30/48 h today). ✔ (the chain covers it)
7. ARPA `y856-h426` licence is CC BY 4.0, attribution "ARPA Lombardia" (dataset metadata). ✔
8. Hand computation (independent Python) equals `WxPoint.at` on 10 queries, e.g. Campiglio normal 10:00 at 46.224/10.840/1,800 m gives −0.10 °C both ways; Livigno inversion 08:00 at 2,384 m gives −1.99 °C both ways. ✔
9. Station readings and Open-Meteo archive values (above) equal the backtest's inputs. ✔
10. Altitude cover: lift tops exceed the highest sample point by at most 69 m (CA), 47 m (LI), 56 m (3V) and 335 m (TV, Grande Motte 3,456 m vs Perce-Neige top 3,032 m, as documented); Arlberg has 8 lift bases below St. Anton's 1,320 m point (down to 1,290 m). The 10 °C/km cap covers these. ✔

## Fixes needed

1. **Accuracy targets not met** (must, **owner decision**). In §2E the 3V/TV MAE and the inversion sign are short in every area. To reproduce: `source/.venv/bin/python source/pipeline/wx_backtest.py`. The owner chooses: (a) accept the documented gap for this release (BACKTEST.md already explains it; the note is trustworthy when shown); or (b) approve the station nowcast correction in the trip API (needs the Météo-France API account for FR), then re-backtest. Until one of these is chosen, E can't be signed off as written.
2. **"Warmer up high today" on cards for lifts or runs wholly above the inversion** (should). `source/app/wx.js`, `wxCard`: `const inv=W.inv&&(k==='lift'||k==='run')?…`. To reproduce: Campiglio inversion fixture at 08:00 (inversion 801→1,374 m); open the Pradalago lift card (1,548→2,110 m). It reads "Base 2°, top 2° … · **warmer up high today**", which contradicts its own numbers (`r2-lift-card-inversion.jpg`). The chip already limits its note (`h.alt < inv.hi − 50`). Show the card note only when the lift or run base is below `inv.hi` (or top > base).
3. **BACKTEST.md should say what lead time it measures** (should). The historical-forecast archive is short-range (first hours of each run), so the MAE is "now" accuracy. The +12–48 h values (dev view "in 12 h", the future Day Planner) are untested. Add a sentence, and ideally a +24 h check later using Open-Meteo's previous-runs API.
4. **Backtest cache never hits for Open-Meteo** (should, small). In `source/pipeline/wx_backtest.py`, `model_temps` keys the file with `abs(hash(...))`, and Python's string hash is randomised per run. Every run re-downloads, and `source/.cache/wx/` already holds 6 copies of the Campiglio archive. BACKTEST.md's "later runs use the cache" is false for these files. Use `hashlib.sha1`. Also: the docstring advertises `--write`, which doesn't exist; the backtest skips `build()`'s `despike` (negligible; say so or apply it).
5. **Single-node lapse-rate fallback** (nice). In `source/app/wxpoint.js`, `TOPT={…lapse1:-0.0065}` and the `N.length===1` branch of `profileFn` would derive any altitude from one point plus 6.5 °C/km, which is exactly what the hard rule forbids. It is unreachable with today's 10-point data. Return null (show "unavailable") instead, so the rule holds by construction.
6. **Age wording** (nice). A 40 h old profile says "2 days old" (it rounds 1.67 days). Say "40 h old" under 48 h, or round down.
7. **"Forecast ended: no signal" never shows** (nice). In `wx.js`, `WxPoint.choose` drops a saved profile that no longer covers now, so `W.P` is null and the chip says "Weather / unavailable right now" (`offline-ran-out.jpg`). Keep the expired profile to pick the right message, or drop the dead branch.
8. **Dev view: no legend for the hour lines** (nice). `.lg` is filled in `devDraw`, but no legend text appears under the chart in either my screenshot or the builder's `screens/dev-view-inversion.jpg`.
9. **Two time zones in one toast** (nice). The chip-tap toast shows the area's clock ("18:32", `italyNow`) next to "Forecast from 19:29" (device time zone, `toLocaleTimeString`). It only matters when the phone isn't on the area's time; use `REG.tz` for both.

## Could not check, and why

- **Real phone / iOS app.** Everything was checked in headless Chromium at iPhone size, not on the device or the Capacitor build (no device install in a V run). The iOS path always calls the API (`NAT`), and that isn't exercised here.
- **The deployed trip API.** It isn't deployed (by design); I drove the module directly instead. Cold starts on the real host and its gzip size are not measured.
- **Full-length real-time rides.** Headless WebGL ran the 3× lift speed at only about 0.3 m/s of height, so the 300 s real-time rides covered about 10 % of each lift. Bottom → middle → top was checked by jumping along the lift and letting the chip update by itself.
- **Station data outside the archives.** As the builder states: Campiglio and Livigno only have 1 Feb–15 Mar 2026; there are no licensed Lech/Zürs stations; and no Courchevel/Méribel hourly station. C-LAEF can't be scored until this winter accumulates.
- **Feeding B and C.** Those workstreams aren't built; only the exported functions were checked.
- **`tests/groups/dev-api.sh` harness for weather.** The page only asks for weather on github.io, port 8765 or native (`SERVER` in `wx.js`), so the 8781 harness never shows it. I used a static server on 8765 with the API mocked, as `chip.check.mjs` does.

## Re-check, 2 Dec 2026 (after 190290e and 50cc25f)

I re-checked the fixes by trying them again, the same way as the first pass (headless Chromium at 390×844, API mocked from W4's fixtures; my own scripts, not committed).

| Fix | Result | Evidence |
|---|---|---|
| 2. Inversion note only where it applies | **fixed** | Campiglio inversion fixture (inversion 801→1,374 m), at 08:00 and 08:30. **Pradalago** (1,548→2,110 m) card: "Base 2°, top 2°, feels −3° in the wind", with no note (`recheck-card-pradalago.jpg`). On the ride the chip shows no note at 1,577 / 1,838 / 2,112 m. **Daolasa 1** (814→1,376 m) card: "Base 3°, top 7°, feels 3° in the wind · warmer up high today" (`recheck-card-daolasa1.jpg`). Ride chip: 4° "warmer up high" at 841 m, 6° "warmer up high" at 1,103 m, 7° with no note at 1,378 m, the top of the warm layer (`recheck-ride-daolasa1-*.jpg`). The map-view chip at 1,550 m (above the layer) shows no note. The Tignes normal-day card in `chip.check.mjs` no longer says "warmer up high today". |
| 3. BACKTEST "now" caveat | **fixed** | BACKTEST.md now opens with "What this measures: accuracy for 'now', not for 12–48 hours ahead", names the archive's first-hours stitching and the previous-runs API as the way to measure later hours. The script docstring says the same and notes that despike is skipped. |
| 4. Stable backtest cache | **fixed** | Two separate Python runs for Campiglio against an empty cache folder: run 1 made 11 downloads in 11 s; run 2 made 0 downloads in 2 s. Both gave MAE 1.18 and 28 %, and there is one archive file per key (sha1). |
| 5. Single-node lapse fallback | **fixed** | `profileFn` returns null with fewer than 2 nodes; `lapse1` is gone from `wxpoint.js` and the API copy. |
| 6. Age wording | **fixed** | A 40 h old saved profile shows "40 h old". |
| 7. "Forecast ended" | **fixed** | A 60 h old saved profile with no signal shows "--° · Forecast ended · updates with signal". |
| 8. Dev-view legend | **fixed** | The legend "━ now ━ +3 h ━ +6 h ━ +9 h ━ +12 h ● sample points (now)" is under the chart. |
| 9. Time zones in the toast | **fixed** | The chip-tap toast reads "19:17 · Sun has set. Forecast from 19:17." and the dev view says "fetched … 19:17:39". Both are in the area's time zone (Europe/Rome) on a device set to Asia/Jerusalem. |

Tests after the fixes: `node --test tests/weather/*.test.mjs` 17/17; `node tests/weather/chip.check.mjs` passed; `tests/live` 7/7; `tests/groups` 9/9; `validate_check.py` all 6 areas; `run-db-test.sh` 5/5. A fresh `python3 source/pipeline/publish.py` gives **no diff** against the committed output. The page made 0 Open-Meteo calls and threw no errors. I did not re-run `app.check.mjs`: the fixes don't touch area loading, and it passed in the first pass.

### Accuracy, judged as the plan defines done

§8 says "Weather backtest meets section 2E targets per area, **or the gap is explained**", and the BE card in §10.5 says "backtest targets met **or gap explained**". **The gap is explained honestly and adequately**:
- The numbers reproduce exactly from a fresh download.
- The "model asked directly at the stations" reference rows show the shortfall comes from the forecast models, not the app's profile. The models get 3–43 % of inversion pair-hours right even at the stations' own positions.
- The per-station errors pin it on valley cold pools and exposed or low-class sites.
- The point-choice and setting experiments are shown.
- The data gaps are listed per area.
- The "now"-only scope is now stated.
- A concrete fix (station nowcast) is proposed and correctly marked as needing the owner.

My own extra check supports their claim that the note is trustworthy when it appears: when "warmer up high" shows, the stations confirm an inversion 75–100 % of the time.

**Final verdict: PASS.** Every §2E item is demonstrable, and the accuracy item is met in the plan's "or the gap is explained" sense. **For the owner**, not this session: the 80 % inversion target and the French MAE target are still not met. Meeting them means adding the live-station correction in the trip API (it needs a go-ahead and, for France, the Météo-France API account).
