# E. Live weather: sample points, models and weather stations (W4)

W4, 2 Dec 2026. Research and fixtures only, no app code. Every fact has a link; anything not checked against an official figure is marked `confirm: true`. Fixtures are in `tests/weather/fixtures/` (see its README for exact URLs and dates).

## 1. Open-Meteo: what was tested (all areas)

All calls below were made on 2 Dec 2026 without a key (free tier, non-commercial, CC BY 4.0: [terms](https://open-meteo.com/en/terms)).

| Finding | Evidence | Source |
|---|---|---|
| **Multi-point works.** `latitude=a,b,…&longitude=…&elevation=e1,e2,…` returns a JSON **array**, one object per point, same order. Each object: `latitude`, `longitude` (the grid cell used), `elevation` (echoes the request), `location_id` (absent on the first object, 1…n−1 after), `hourly`, `minutely_15`. | Live call, Livigno 2 points, all 10 hourly variables + `minutely_15=temperature_2m`: all fields filled. All 10 fixtures are 10-point calls. | [docs](https://open-meteo.com/en/docs) ("Multiple coordinates can be comma separated") |
| **All 10 hourly variables + `minutely_15` temperature come back** with the default model (best_match), live and historical: `temperature_2m, apparent_temperature, wind_speed_10m, wind_gusts_10m, wind_direction_10m, weather_code, cloud_cover, snowfall, freezing_level_height, visibility`. No nulls in any fixture. 96 quarter-hours per day. | fixtures | [docs](https://open-meteo.com/en/docs) |
| **`elevation` changes temperature, but only by a fixed lapse rate inside one grid cell.** Same point (Livigno centre), `cell_selection=nearest`, elevations 1817 / 2500 / 3000 m → −8.6 / −13.0 / −16.3 °C at 00:00: exactly ~6.5 °C per km. | Live calls 2 Dec 2026 (see below) | [docs](https://open-meteo.com/en/docs) ("elevation used for statistical downscaling"; `elevation=nan` disables it) |
| **With the default `cell_selection=land`, Open-Meteo picks a nearby grid cell of similar height**, which is what lets real inversions show. Same request as above with default cell selection: 1817 m → −8.6 °C (cell 46.5408, 10.1328) but 2500 m → −5.1 °C (cell 46.5142, 10.1472): warmer higher up, the real inversion of that morning. **So inversions only appear when points sit on different grid cells; never use `cell_selection=nearest` and never derive a top temperature from a valley point plus `elevation`.** | Live calls 2 Dec 2026 | [docs](https://open-meteo.com/en/docs) (`cell_selection`: land = "similar elevation") |
| The cell picked can be 0.4–3.9 km from the requested point, and two points can share one cell (then they differ only by lapse rate). Listed per area below. | fixtures | — |
| **Historical-forecast API works for past dates** with the same parameters: `https://historical-forecast-api.open-meteo.com/v1/forecast?…&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`. Used for all fixtures and for a 1 Dec 2025–15 Mar 2026 scan per area. | fixtures; README | [historical forecast API](https://open-meteo.com/en/docs/historical-forecast-api) |
| `minutely_15` is native only in Central Europe (ICON-D2, AROME); elsewhere interpolated. All 5 areas are inside that region. | — | [docs](https://open-meteo.com/en/docs) |

Test URLs (live):
- `https://api.open-meteo.com/v1/forecast?latitude=46.54343,46.52807&longitude=10.1366,10.16272&elevation=1817,2402&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Rome&forecast_days=1`
- `https://api.open-meteo.com/v1/forecast?latitude=46.54343,46.54343,46.54343,46.54343&longitude=10.1366,10.1366,10.1366,10.1366&elevation=1000,1817,2500,3000&hourly=temperature_2m&timezone=Europe/Rome&forecast_days=2` (default cells: 1000/1817 m on one cell, 2500/3000 m on another)
- same with `&cell_selection=nearest` and elevations 1817,2500,3000 (pure lapse rate)

### 1.1 High-resolution models: exact `models=` names

Tested 2 Dec 2026 with one point per area (Campiglio 46.2297/10.8262, Livigno 46.538/10.136, St. Anton 47.1287/10.264, Méribel 45.392/6.5676, Tignes 45.4682/6.9072), 3-day forecast. "Hours" = non-null hourly temperatures out of 72 from 00 UTC today. Historical start = first non-null hour in the historical-forecast API.

| `models=` value | What it is | Covers all 5 areas? | Live hours (of 72) | Historical data from | Gaps in our variables |
|---|---|---|---|---|---|
| `icon_d2` | DWD ICON-D2, ~2 km | yes | 61 | 2024-01-01 (some empty days, e.g. 2024-01-15) | `visibility` only 16 h |
| `meteoswiss_icon_ch1` | MeteoSwiss ICON-CH1, ~1 km | yes | 46 (~33 h ahead) | 2025-07-02 | `visibility` null |
| `meteoswiss_icon_ch2` | MeteoSwiss ICON-CH2, ~2 km | yes | 72 | 2025-07-03 | `visibility` null |
| `meteofrance_arome_france_hd` | Météo-France AROME HD, 1.5 km | yes (domain reaches Arlberg) | 61 | 2024-01-01 | `freezing_level_height`, `snowfall`, `visibility` null |
| `meteofrance_arome_france` | AROME 2.5 km | yes | 61 | not tested | — |
| `geosphere_claef_austria` | GeoSphere C-LAEF, 1 km | yes | 67 | **2026-11-01** (no past winter) | `freezing_level_height`, `visibility` null |
| `geosphere_arome_austria` | GeoSphere AROME | accepted but **all null** (discontinued 4 Nov 2026 per docs) | 0 | — | do not use |
| `italia_meteo_arpae_icon_2i` | ItaliaMeteo ARPAE ICON-2I, 2 km | yes | 72 | 2025-04-13 (35 null hours since) | `visibility` null |
| `best_match` (default) | Open-Meteo's blend | yes | 72 | yes | none |
| `geosphere_c_laef`, `c_laef`, `geosphere_c_laef_austria` | — | rejected ("invalid String value") | | | |
| `arpae_cosmo_2i` | — | rejected ("not available anymore") | | | |

Model list and discontinuation dates: [Open-Meteo docs, Weather models](https://open-meteo.com/en/docs). The `geosphere_claef_austria` name was found by testing (the docs page shows display names only), so `confirm: true` on the name's stability.

**Consequences for BE:**
- One request can ask for several models (`models=a,b`); keys come back suffixed (`temperature_2m_icon_d2`). Use the high-res model for temperature/wind and `best_match` for `freezing_level_height`, `snowfall` and `visibility`, which most high-res models leave empty.
- ICON-CH1 does not reach 48 h; pair it with ICON-CH2 (or best_match) for the later hours.
- C-LAEF cannot be backtested against winter 2025/26 (archive starts 1 Nov 2026). It can only be scored on this winter's days as they accumulate.
- Backtest window where every candidate except C-LAEF has history: **Jul 2025 onwards, i.e. all of winter 2025/26.**

**Model to try first** (to be decided by the backtest; default stays `best_match`):

| Area | First to try | Then | Why |
|---|---|---|---|
| Campiglio | `meteoswiss_icon_ch1` (+ `meteoswiss_icon_ch2` after ~33 h) | `italia_meteo_arpae_icon_2i`, `icon_d2` | finest grid with past-winter history; Italy's own model as challenger |
| Livigno | `meteoswiss_icon_ch1` (+ ch2) | `italia_meteo_arpae_icon_2i`, `icon_d2` | Livigno borders Switzerland, centre of the CH domain |
| Ski Arlberg | `meteoswiss_icon_ch1` (+ ch2) | `icon_d2`; `geosphere_claef_austria` from this winter only | C-LAEF has no past winter |
| Les 3 Vallées | `meteofrance_arome_france_hd` | `meteoswiss_icon_ch1`, `icon_d2` | national 1.5 km model; needs best_match for snowfall/freezing level |
| Tignes–Val d'Isère | `meteofrance_arome_france_hd` | `meteoswiss_icon_ch1`, `icon_d2` | same |

## 2. Sample points, per area

How points were chosen: 10 per area covering the lowest valley base to the highest top, and each side/valley. Positions are the lift line ends in each area's `data.json` (OpenStreetMap lift ways, converted with the area frame in `source/pipeline/regionkit/geo.py`); altitudes are the official lift bottom/top from the area's lift research, which matches `data.json` `zb`/`zt` for every point. "Grid cell picked" is what best_match used in the fixtures (default `cell_selection=land`).


### 2.1 Campiglio Dolomiti (Skirama) (`campiglio-dolomiti`)

Altitude source: [lifts_official.json](../../../source/regions/campiglio-dolomiti/lifts_official.json) (from the ski.it live lift list; raw source not in the repo).

| # | Point | Role | lat | lon | elev (m) | Lift station | Grid cell picked (best_match) | confirm |
|---|---|---|---|---|---|---|---|---|
| 0 | Pinzolo (Pinzolo–Prà Rodont base) | valley, south (Val Rendena) | 46.16352 | 10.7657 | 787 | Pinzolo - Prà Rodont (bottom) | 46.157875, 10.762543 (0.7 km away) | true |
| 1 | Doss del Sabion (Prà Rodont–Doss del Sabion top) | top, Pinzolo side | 46.16736 | 10.8063 | 2100 | Prà Rodont - Doss del Sabion (top) | 46.160343, 10.826154 (1.7 km away) | true |
| 2 | Madonna di Campiglio (Spinale Express base) | village base, centre | 46.22841 | 10.82942 | 1510 | Spinale Express (bottom) | 46.210426, 10.838635 (2.1 km away) | true |
| 3 | Spinale top (Spinale Express top) | top, east of Campiglio | 46.22324 | 10.84778 | 2098 | Spinale Express (top) | 46.207035, 10.878977 (3.0 km away) | true |
| 4 | Passo Grostè (Grostè 2 express top) | highest top, Brenta side (east) | 46.21511 | 10.90089 | 2444 | Grostè 2 express (top) | 46.197823, 10.895949 (2.0 km away) | true |
| 5 | Pradalago top (Pradalago gondola top) | top, west/north of Campiglio | 46.24724 | 10.81298 | 2110 | Pradalago (top) | 46.263885, 10.810759 (1.9 km away) | true |
| 6 | Monte Vigo (Vigo chair top) | top, Folgarida–Marilleva ridge | 46.27554 | 10.82774 | 2167 | Vigo (top) | 46.263885, 10.810759 (1.8 km away) | true |
| 7 | Folgarida (Folgarida gondola base) | village base, Val di Sole side (north-east) | 46.30331 | 10.8589 | 1302 | Folgarida (bottom) | 46.301342, 10.880705 (1.7 km away) | true |
| 8 | Marilleva 1400 (Panciana gondola base) | village base, Val di Sole side (north-west) | 46.30195 | 10.8121 | 1445 | Panciana (bottom) | 46.331455, 10.826327 (3.5 km away) | true |
| 9 | Daolasa (Daolasa 1 gondola base) | valley floor, Val di Sole | 46.31918 | 10.8362 | 814 | Daolasa 1 (bottom) | 46.328064, 10.866774 (2.5 km away) | true |

Notes: altitudes come from the area's `lifts_official.json` (ski.it live lift list), whose raw copy is not in the repo, so all are `confirm: true`. Cross-check: Spinale Express vertical 589 m on [ski.it](https://ski.it/skimap) fits 1510→2098; Grostè 2444 m was not found in a quick search. Pradalago top and Monte Vigo share one grid cell.

Fixtures: `tests/weather/fixtures/campiglio-dolomiti-normal.json` (2026-02-20), `campiglio-dolomiti-inversion.json` (2026-02-24).

**Weather stations with past data**

**Source: ARPA Lombardia, "Dati meteo orari Giochi Invernali Mi-Co 2026"** (Socrata dataset `y856-h426`), which also carries Meteotrentino stations. Hourly, **1 Feb 2026 00:00 to 16 Mar 2026 00:00 only**, times UTC+1, not validated. Missing = `valore 32767`, `stato -2`; suspect `stato -1`; keep `stato 0`. Licence CC BY 4.0, credit "ARPA Lombardia" ([dataset metadata](https://www.dati.lombardia.it/api/views/y856-h426.json)); station list dataset `9nyr-86xn`. No account.
Request pattern (tested by W4 and re-checked): `https://www.dati.lombardia.it/resource/y856-h426.json?$where=idsensore=18367 AND data between '2026-02-15T00:00:00' and '2026-02-15T23:00:00'&$order=data` → JSON rows `{idsensore, data, valore, stato}`.

| Station | Meteotrentino code | Temp sensor id | lat, lon | Alt (m) | Bad hours (of 1033) | confirm |
|---|---|---|---|---|---|---|
| Grostè / Rifugio Graffer (high) | T0169 | 18367 | 46.2177, 10.8898 | 2258 | 0 | false |
| Pradalago (high) | T0167 | 18341 | 46.2497, 10.8139 | 2084 | 0 | false |
| Malga Zeledria (mid) | T0435 | 18340 | 46.2449, 10.8344 | 1775 | 0 | false |
| Dos del Sabion / Pinzolo–Grual (high) | T0382 | 18343 | 46.1723, 10.8122 | 1894–1899 | 106 | true (altitude differs by source) |
| Folgarida Alta (mid) | T0427 | 18536 | 46.3019, 10.8652 | 1368 | 0 | false |
| Mezzana (valley) | T0071 | 18327 | 46.3133, 10.7959 | 905 | 0 | false |
| Pinzolo (valley) | T0175 | 18342 | 46.1565, 10.7575 | 760 | 459 (mostly 1–26 Feb) | false |
| Giustino (valley, just south) | T0426 | 18534 | 46.1475, 10.7755 | 877 | 0 | false |
| Malè (valley, just north) | T0074 | 18326 | 46.3516, 10.9184 | 720 | 0 | false |

Station altitudes and codes: [MeteoHub](https://meteohub.agenziaitaliameteo.it/) station details, as read by the W4 sub-search; positions from the ARPA station list `9nyr-86xn`.

Spot check (W4, 24 Feb 2026 08:00 UTC+1): Mezzana 1.3 °C, Folgarida Alta 2.0 °C, Pradalago 3.5 °C, Grostè 3.3 °C: a real inversion, matching the inversion fixture day.

**Gaps**

- **Gap: no free machine-readable history for Dec 2025, Jan 2026 or after 16 Mar 2026.** Backtest here is limited to 1 Feb–15 Mar 2026 (44 days, enough for ≥10).
- Meteotrentino's own services (`dati.meteotrentino.it/service.asmx/ultimiDatiStazione?codice=T0xxx`, latest day only; history via the HydstraWeb "Dati storici" tool) and dati.trentino.it **did not answer from this machine** (timeout / firewall page). Licence listed as CC BY on an archived dati.trentino.it page. `confirm: true` — try again from an EU server.
- MeteoHub (ItaliaMeteo) has the same stations at 15 min, no login, but only about the last 7–10 days; older data returns 401 "user has to be logged". Useful to collect this winter going forward, not for the backtest. Terms page not found (`confirm: true`). Tested pattern: `https://meteohub.agenziaitaliameteo.it/api/observations?q=reftime: >=2026-12-02 06:00,<=2026-12-02 07:00;product:B12101;license:CCBY_COMPLIANT&lonmin=10.65&lonmax=11.0&latmin=46.10&latmax=46.40`.
- FEM agrometeo ([meteo.fmach.it](https://meteo.fmach.it/meteo/index.php)) forbids reproducing raw data without permission: **not used**.
- No station in Madonna di Campiglio village itself.

### 2.2 Livigno (`livigno`)

Altitude source: [skipasslivigno.com lifts](https://www.skipasslivigno.com/en/lifts-and-slopes/) via `research/lifts_official.json`.

| # | Point | Role | lat | lon | elev (m) | Lift station | Grid cell picked (best_match) | confirm |
|---|---|---|---|---|---|---|---|---|
| 0 | Livigno centre (Livigno Centro–Tagliede base) | valley floor, town centre | 46.54343 | 10.1366 | 1817 | Livigno Centro - Tagliede (bottom) | 46.540836, 10.132775 (0.4 km away) | false |
| 1 | San Rocco (Carosello 3000 I base) | valley floor, south end of town | 46.5207 | 10.12246 | 1880 | Carosello 3000 I (bottom) | 46.540836, 10.132775 (2.4 km away) | false |
| 2 | Carosello mid (Carosello 3000 I top) | mid station, Carosello (west) side | 46.51946 | 10.11009 | 2234 | Carosello 3000 I (top) | 46.51735, 10.106555 (0.4 km away) | false |
| 3 | Carosello 3000 (Carosello 3000 II top) | top, Carosello side | 46.51691 | 10.08796 | 2750 | Carosello 3000 II (top) | 46.503002, 10.063034 (2.5 km away) | false |
| 4 | Federia (Federia chair base) | back valley (Val Federia), west | 46.51203 | 10.07281 | 2461 | Federia (bottom) | 46.520515, 10.065905 (1.1 km away) | false |
| 5 | Tagliede–Costaccia top | mid, Sitas side (north-west) | 46.54305 | 10.11756 | 2358 | Tagliede - Costaccia (top) | 46.567497, 10.118336 (2.7 km away) | false |
| 6 | Fontane Vetta top | top, Sitas side | 46.52985 | 10.09398 | 2699 | Fontane Vetta (top) | 46.52966, 10.048564 (3.5 km away) | false |
| 7 | Mottolino top (Mottolino gondola top) | top, Mottolino (east) side | 46.52807 | 10.16272 | 2402 | Mottolino (HQ Gondola) (top) | 46.51418, 10.1472 (1.9 km away) | false |
| 8 | Monte della Neve (Valfin chair top) | highest top, Mottolino side | 46.51035 | 10.15182 | 2708 | Valfin Monte della Neve (top) | 46.496666, 10.144306 (1.6 km away) | false |
| 9 | Trepalle (Trepalle chair base) | east valley (Trepalle) | 46.52883 | 10.17316 | 2123 | Trepalle (bottom) | 46.53765, 10.173441 (1.0 km away) | false |

Notes: altitudes from the Livigno consortium list ([skipasslivigno.com](https://www.skipasslivigno.com/en/lifts-and-slopes/), base = top − vertical, cross-checked with mottolino.com and carosello3000.com per `research/lifts_official.json`). Livigno centre and San Rocco share one grid cell (both valley floor).

Fixtures: `tests/weather/fixtures/livigno-normal.json` (2026-01-18), `livigno-inversion.json` (2026-02-28).

**Weather stations with past data**

**Main source: ARPA Lombardia "Temperatura dal 2021"** (Socrata `w9wd-u6jh`): validated 10-minute values (`stato` = "VA"), times UTC+1 at the end of each interval, **up to 1 Mar 2026 00:00** (last update about 6 Mar 2026). Licence CC0, credit "ARPA – Regione Lombardia" ([metadata](https://www.dati.lombardia.it/api/views/w9wd-u6jh.json)); station list `nf78-nj6b`. No account.
Request (tested, re-checked by W4): `https://www.dati.lombardia.it/resource/w9wd-u6jh.json?$where=idsensore='22678' AND data between '2026-01-15T00:00:00' and '2026-01-15T23:59:59'&$order=data&$limit=500` → 144 rows `{idsensore, data, valore, stato}`.
For 1–16 Mar 2026 use the Olympic hourly dataset `y856-h426` (see Campiglio).

| Station | ARPA station id | Temp sensor (w9wd / Olympic) | lat, lon | Alt (m) | Coverage Dec 2025–Feb 2026 | confirm |
|---|---|---|---|---|---|---|
| Livigno Mottolino (valley/base) | 1091 | 22678 / 22678 | 46.5357, 10.1435 | 1869 | near complete (station since 27 Aug 2025) | false |
| Livigno S. Rocco (valley) | 1975 | — / 17607 | 46.5234, 10.1242 | 1885 | Olympic dataset only: 1 Feb–16 Mar 2026 | false |
| Livigno Passo Foscagno (high, SE corner) | 143 | 11144 / 4026 & 11144 | 46.4944, 10.2075 | 2320 | gap 23–25 Feb 2026 | false |
| Livigno La Vallaccia (high, snow station, ~2 km S of bbox) | 848 | 8027 / 8027 | 46.4773, 10.1887 | 2660 | near complete | false |
| Valdidentro Monte Trela (backup, ~5 km E) | 46 | 86 | 46.5028, 10.2674 | 2330 | not counted | true |

Spot check (W4, 28 Feb 2026 08:00 UTC+1): Mottolino −4.7 °C, Foscagno −0.1 °C, Vallaccia −1.6 °C: inversion, matching the inversion fixture day.

**Gaps**

- No station on the Carosello/Sitas (west) side; the high stations are south-east of the ski area.
- The live dataset `647i-nhxk` only goes back to 3 May 2026: not usable for last winter.
- Fallback outside Italy: MeteoSwiss Buffalora (BUF, ~12 km NE, about 1970 m, `confirm: true` on altitude), hourly CSV, CC BY, no account: `https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/buf/ogd-smn_buf_h_recent.csv`, temperature column `tre200h0`, times believed UTC (`confirm: true`); Dec 2025 in `…_h_historical_2020-2029.csv`.
- Nothing after 16 Mar 2026 yet.

### 2.3 Ski Arlberg (`ski-arlberg`)

Altitude source: [de.wikipedia Skigebiet Ski Arlberg, rev. 265410770](https://de.wikipedia.org/w/index.php?title=Skigebiet_Ski_Arlberg&oldid=265410770) via `research/lifts_official.json` (secondary source; the operator's map feed is robots-disallowed).

| # | Point | Role | lat | lon | elev (m) | Lift station | Grid cell picked (best_match) | confirm |
|---|---|---|---|---|---|---|---|---|
| 0 | St. Anton (Galzigbahn base) | valley, St. Anton (east) | 47.12814 | 10.26298 | 1320 | Galzigbahn (bottom) | 47.141808, 10.276421 (1.8 km away) | true |
| 1 | Galzig top | mid/top, St. Anton | 47.13083 | 10.23075 | 2086 | Galzigbahn (top) | 47.145058, 10.235206 (1.6 km away) | true |
| 2 | Valluga (Vallugabahn II top) | highest top | 47.15757 | 10.21301 | 2811 | Vallugabahn II (top) | 47.154293, 10.217679 (0.5 km away) | true |
| 3 | Rendl (Rendlbahn top) | top, Rendl (south side of St. Anton) | 47.10501 | 10.26775 | 2031 | Rendlbahn (top) | 47.091785, 10.264296 (1.5 km away) | true |
| 4 | Stuben (Albonabahn I base) | valley, Stuben (west) | 47.13774 | 10.15998 | 1405 | Albonabahn I (bottom) | 47.1281, 10.126162 (2.8 km away) | true |
| 5 | Zürs (Trittkopfbahn I base) | village, Zürs (Flexen pass) | 47.1681 | 10.16456 | 1724 | Trittkopfbahn I (bottom) | 47.134113, 10.149826 (3.9 km away) | true |
| 6 | Trittkopf (Trittkopfbahn II top) | top, Zürs | 47.16178 | 10.18494 | 2420 | Trittkopfbahn II (top) | 47.154293, 10.217679 (2.6 km away) | true |
| 7 | Lech (Rüfikopfbahn I base) | valley, Lech (north) | 47.20798 | 10.14243 | 1460 | Rüfikopfbahn I (bottom) | 47.21078, 10.147205 (0.5 km away) | true |
| 8 | Rüfikopf top (Rüfikopfbahn I top) | top, Lech | 47.20237 | 10.16633 | 2350 | Rüfikopfbahn I (top) | 47.207558, 10.188491 (1.8 km away) | true |
| 9 | Warth (Steffisalp-Express base) | village, Warth (far north) | 47.26002 | 10.1757 | 1518 | Steffisalp-Express (bottom) | 47.25758, 10.200563 (1.9 km away) | true |

Notes: altitudes from the German Wikipedia lift table (secondary source; the operator's map data feed is disallowed by robots.txt, owner decision F8), so all `confirm: true`. Albonabahn I base 1405 m also agrees with skiresort.info per `research/lifts_official.json`. Zürs's cell is 3.9 km away (towards Stuben); Valluga and Trittkopf share a cell.

Fixtures: `tests/weather/fixtures/ski-arlberg-normal.json` (2025-12-19), `ski-arlberg-inversion.json` (2026-01-20).

**Weather stations with past data**

**Route A: GeoSphere Austria Data Hub, `klima-v2-1h`** (also `klima-v2-10min`). Temperature `tl` (°C), quality `tl_flag` (10 = automatic check, 20–22 = manual). Times UTC. Up to the current hour. Licence CC BY 4.0 ([dataset page](https://data.hub.geosphere.at/dataset/klima-v2-1h)); no account; rate limits not stated (`confirm: true`). Station list: `https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h/metadata`.
Request (tested, re-checked by W4): `https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h?parameters=tl,tl_flag&station_ids=14302,14305,14308,14311,11305,11301&start=2026-01-15T00:00&end=2026-01-15T23:00&output_format=csv` → CSV `time,station,tl,tl_flag`, 24/24 h each.

**Route B: Lawinenwarndienst Tirol season CSVs**: `https://wiski.tirol.gv.at/lawine/produkte/ogd/{ID}/{ID}_LT_{YYYY}_{YYYY+1}.csv` (LT = air temperature, 10 min, season Oct–Sep). Latin-1, decimal commas, `dd.mm.yyyy hh:mm:ss`, header says `+01:00` (`confirm: true`), lat/lon labels in the header are swapped, missing = `---`. CC BY 4.0, unchecked raw data ([archive page](https://lawinen.report/weather/archive); [Land Tirol terms](https://tirol.gv.at/data/nutzungsbedingungen), credit "Datenquelle: Land Tirol"). No account. Tested: `…/SAUL2/SAUL2_LT_2025_2026.csv` (HTTP 200, ~1.3 MB, 30 Sep 2025–23 Sep 2026).

| Station | ID | lat, lon | Alt (m) | Operator / route | Step | History | Licence | confirm |
|---|---|---|---|---|---|---|---|---|
| St. Anton am Arlberg (valley) | 14302 | 47.13139, 10.26667 | 1304 | GeoSphere / A | 1 h, 10 min | from 2007 | CC BY 4.0 | false |
| Galzig (mid/top) | 14305 | 47.12972, 10.23028 | 2079 | GeoSphere / A | 1 h, 10 min | from 1993 | CC BY 4.0 | false |
| Valluga (summit) | 14308 | 47.1575, 10.21278 | 2805 | GeoSphere / A | 1 h, 10 min | from 2011 | CC BY 4.0 | false |
| Warth (village, north) | 11305 | 47.25583, 10.18611 | 1478 | GeoSphere / A | 1 h, 10 min | from 1984 | CC BY 4.0 | false |
| Langen am Arlberg (valley, W of Stuben) | 14311 | 47.13167, 10.12333 | 1221 | GeoSphere / A | 1 h, 10 min | from 2007 | CC BY 4.0 | false |
| Schröcken (valley, NW) | 11301 | 47.26167, 10.08611 | 1244 | GeoSphere / A | 1 h, 10 min | from 2007 | CC BY 4.0 | false |
| Ulmerhütte (ski area) | SAUL2 | 47.147023, 10.211916 | 2205 | LWD Tirol / B | 10 min | season files | CC BY 4.0 | false |
| Osthang Young | SAYO1 | 47.133236, 10.225528 | 2150 | LWD Tirol / B | 10 min | season files | CC BY 4.0 | false |
| Gampberg (snow) | SAGA2 | 47.11174, 10.271353 | 2153 | LWD Tirol / B | 10 min | season files | CC BY 4.0 | false |
| Kapall (snow) | SKAP2 | 47.14749, 10.25878 | 2098 | LWD Tirol / B | 10 min | season files | CC BY 4.0 | false |
| Hochkar | SAAU1 | 47.114241, 10.313718 | 2745 | LWD Tirol / B | 10 min | season files | CC BY 4.0 | false |

Spot check (W4, 20 Jan 2026 07:00 UTC): St. Anton −8.5 °C, Galzig −6.5 °C, Valluga −5.9 °C: inversion, matching the inversion fixture day. GeoSphere's Warth and the Vorarlberg file for Warth agree (7.2 vs 7.15 °C, 15 Jan 12:00 UTC).

**Gaps**

- **Lech and Zürs:** no GeoSphere station. The only source found is the Vorarlberg rolling one-year SMET files `https://lawinen.at/smet/vor/jahr/{ID}.smet.gz` (5 min, `TA` in Kelvin, UTC, missing −999), stations LECA1 Lech 1442 m (47.21, 10.14083), ZURS3 Zürs 1707 m (47.172258, 10.162919), ZURS1 Zürs Hexenboden 1920 m, LECH1 Lech Kriegerhorn 2180 m, ALBO2 Albona 1845 m. **No licence or terms found** (several stations belong to lift companies) → **not usable until the licence is confirmed** (`confirm: true`; asking LWD Vorarlberg means contacting them, which W4 did not do). Note the window is rolling and now starts 11 Dec 2025, so December 2025 data disappears day by day.
- GeoSphere `tawes-v1-10min` only goes back to 1 Sep 2026: use `klima-v2-*`.
- The St. Anton side is well covered (valley, 2079 m, 2805 m + six LWD stations 1900–2750 m); Lech/Zürs/Stuben sides only via Warth/Langen/Schröcken.

### 2.4 Les 3 Vallées (`les-3-vallees`)

Altitude source: [STRMTG CAIRN national lift register, extract 1 Aug 2026](https://www.strmtg.developpement-durable.gouv.fr/IMG/xlsx/site_extract_cairn_appareils-2026-08-01.xlsx) via `research/lifts_official.json`.

| # | Point | Role | lat | lon | elev (m) | Lift station | Grid cell picked (best_match) | confirm |
|---|---|---|---|---|---|---|---|---|
| 0 | Le Praz (Praz gondola base) | low village, Courchevel valley | 45.43164 | 6.61924 | 1261 | Praz (bottom) | 45.438683, 6.620285 (0.8 km away) | false |
| 1 | Courchevel 1850 (Verdons base) | village, Courchevel 1850 | 45.41479 | 6.63308 | 1784 | Verdons (bottom) | 45.412254, 6.6363735 (0.4 km away) | false |
| 2 | La Saulire (Saulire gondola top, Courchevel) | top, ridge Courchevel/Méribel | 45.38343 | 6.6105 | 2698 | Saulire (top) | 45.361435, 6.62874 (2.8 km away) | false |
| 3 | Méribel centre (Saulire 1 base) | village, Méribel valley | 45.39142 | 6.56711 | 1445 | Saulire 1 (bottom) | 45.416325, 6.5567627 (2.9 km away) | false |
| 4 | Méribel-Mottaret (Pas du Lac 1 base) | village, upper Méribel valley | 45.37213 | 6.58009 | 1689 | Pas du Lac 1 (bottom) | 45.3899, 6.57288 (2.1 km away) | false |
| 5 | Saint-Martin-de-Belleville (Saint-Martin 1 base) | village, Belleville valley (west) | 45.3767 | 6.50456 | 1427 | Saint-Martin 1 (bottom) | 45.376095, 6.4914827 (1.0 km away) | false |
| 6 | Les Menuires (Croisette base) | village, Belleville valley | 45.31938 | 6.5349 | 1710 | Croisette (bottom) | 45.341087, 6.5255766 (2.5 km away) | false |
| 7 | Val Thorens (Péclet base) | high village, Belleville valley head | 45.29546 | 6.57589 | 2241 | Péclet (bottom) | 45.288235, 6.557779 (1.6 km away) | false |
| 8 | Cime Caron (Cime Caron top) | highest top, Val Thorens | 45.26387 | 6.56029 | 3186 | Cime Caron (top) | 45.268356, 6.5956316 (2.8 km away) | false |
| 9 | Orelle (Télécabine d'Orelle base) | lowest point, Maurienne side (south) | 45.20768 | 6.54616 | 890 | Télécabine d'Orelle (bottom) | 45.212963, 6.526683 (1.6 km away) | false |

Notes: altitudes from the French national lift register (STRMTG CAIRN, official). Méribel centre's cell is 2.9 km away (towards Méribel Village); no shared cells. Orelle (890 m) is in the Maurienne valley, a different climate from the three Tarentaise valleys; Brides-les-Bains (Olympe 1 base, 612 m) is the alternative lowest point.

Fixtures: `tests/weather/fixtures/les-3-vallees-normal.json` (2026-01-18), `les-3-vallees-inversion.json` (2025-12-27).

**Weather stations with past data**

**Source: Météo-France "Données climatologiques de base - horaires"** ([data.gouv.fr dataset](https://www.data.gouv.fr/datasets/donnees-climatologiques-de-base-horaires), id `6569b4473bedf2e7abad3b72`). Licence Ouverte / Etalab 2.0 ([licence](https://www.etalab.gouv.fr/licence-ouverte-open-licence)): reuse allowed with credit; no account.
File for Dec 2025–Mar 2026: `https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/HOR/H_73_latest-2025-2026.csv.gz` (20,016,131 bytes, checked by W4; runs 1 Jan 2025 to today, updated daily). Semicolon CSV: `NUM_POSTE;NOM_USUEL;LAT;LON;ALTI;AAAAMMJJHH;…;T;QT;…`, `AAAAMMJJHH` in UTC, `T` = air temperature °C, `QT` quality (9 first checks, 1 validated, 0 final, 2 doubtful). [Field list](https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/HOR/H_descriptif_champs.csv). Station fact sheets: `https://donneespubliques.meteofrance.fr/metadonnees_publiques/fiches/fiche_<NUM_POSTE>.pdf`. The "latest" file name contains the years and will probably change on 1 Jan 2027; look it up via `https://www.data.gouv.fr/api/1/datasets/6569b4473bedf2e7abad3b72/` (`confirm: true`).

| Station | No. | lat, lon | Alt (m) | Hours with T, 1 Dec 2025–31 Mar 2026 | Role | confirm |
|---|---|---|---|---|---|---|
| BOZEL | 73055001 | 45.4400, 6.6495 | 865 | 2904/2904 | valley below Courchevel, in bbox | false |
| ST-JEAN DE BELLEVILLE | 73244001 | 45.4277, 6.4828 | 1150 | 2904/2904 | valley, ~0.5 km W of bbox | false |
| ST-MARTIN DE BELLEVILLE | 73257001 | 45.3682, 6.5105 | 1443 | 2898/2904 | village, in bbox | false |
| VAL THORENS_SAPC | 73257005 | 45.2940, 6.5810 | 2277 | 2904/2904 | high resort, in bbox | true (owner may be a partner) |
| LA MASSE | 73257003 | 45.2973, 6.5083 | 2800 | 2904/2904 | summit above Les Menuires, in bbox | false |
| LA PLAGNE_SAPC (optional) | 73150004 | 45.5003, 6.6752 | 2120 | 2904/2904 | just N of bbox | true |

Hourly data confirmed from 1 Jan 2025; earlier start not checked (`confirm: true`).

**Gaps**

- **No hourly station at Courchevel, Méribel, Les Menuires village or Orelle.** The Météo-France snow-observation network ([archive](https://www.data.gouv.fr/datasets/archive-reseau-nivo-meteorologique), `nivo_2026.csv.gz`, Licence Ouverte 2.0) has Courchevel, Méribel-Mottaret, Les Menuires, Val Thorens and Orelle, but only 1–2 manual readings a day (06–08 UTC, sometimes ~12 UTC), `t` in Kelvin: spot checks only.
- Several sites are rated class 3–4 for temperature on their fact sheets: expect some local bias.
- **Infoclimat:** OpenData API needs an account and API key; some data non-commercial: **not used** ([station list on data.gouv.fr](https://www.data.gouv.fr/datasets/liste-des-stations-en-open-data-du-reseau-meteorologique-infoclimat-static-et-meteo-france-synop)).
- The department file is 20 MB: the backtest should download it once and cache it, not per run.

### 2.5 Tignes–Val d'Isère (`tignes-val-disere`)

Altitude source: [Lumiplan static POI data (operators' map data)](https://public.lumiplay.link/interactive-map/v1/map/2c0c9c6c-8f92-47e1-9840-c150288250ff/staticPoiData?lang=fr) via `research/lifts_official.json`.

| # | Point | Role | lat | lon | elev (m) | Lift station | Grid cell picked (best_match) | confirm |
|---|---|---|---|---|---|---|---|---|
| 0 | Les Brévières (Brévières gondola base) | lowest village, Tignes (north) | 45.50624 | 6.92115 | 1560 | Brévières (bottom) | 45.52563, 6.914897 (2.2 km away) | false |
| 1 | Tignes Le Lac (Tovière base) | village, Tignes Le Lac | 45.46823 | 6.90723 | 2088 | Tovière (bottom) | 45.47486, 6.9069357 (0.7 km away) | false |
| 2 | Val Claret (Funiculaire Perce-Neige base) | village, Val Claret | 45.45196 | 6.8989 | 2111 | Funiculaire Perce-Neige (bottom) | 45.47486, 6.9069357 (2.6 km away) | false |
| 3 | Grande Motte (Funiculaire Perce-Neige top) | glacier top, Tignes (south-west) | 45.4239 | 6.89186 | 3032 | Funiculaire Perce-Neige (top) | 45.408382, 6.8572636 (3.2 km away) | false |
| 4 | Aiguille Percée (chair top) | top, Tignes north-west side | 45.48451 | 6.88872 | 2728 | Aiguille Percée (top) | 45.476986, 6.867086 (1.9 km away) | false |
| 5 | Val d'Isère centre (L'Olympique base) | village, Val d'Isère | 45.44672 | 6.97622 | 1835 | L'Olympique (bottom) | 45.47272, 6.9467816 (3.7 km away) | false |
| 6 | Bellevarde (L'Olympique top) | top, between the two resorts | 45.44298 | 6.95149 | 2689 | L'Olympique (top) | 45.430588, 6.9209332 (2.8 km away) | false |
| 7 | Solaise (Solaise gondola top) | top, Val d'Isère south-east | 45.43214 | 6.99383 | 2551 | Solaise (top) | 45.426296, 7.0005555 (0.8 km away) | false |
| 8 | Le Fornet (Le Fornet cable car base) | hamlet, upper Isère valley (east) | 45.45036 | 7.01157 | 1944 | Le Fornet (bottom) | 45.452763, 6.9846663 (2.1 km away) | false |
| 9 | Pissaillas (Cascade chair top) | highest top, Pissaillas glacier (far east) | 45.42204 | 7.06031 | 3121 | Cascade (top) | 45.415474, 7.0581875 (0.7 km away) | false |

Notes: altitudes from the operators' Lumiplan map data (`research/lifts_official.json`). Tignes Le Lac and Val Claret share one grid cell; Val d'Isère centre's cell is 3.7 km away (towards La Daille). The highest skiable point, Grande Motte cable car top (3456 m), was left out because its altitude is flagged in the lift research; Perce-Neige top (3032 m) is used instead.

Fixtures: `tests/weather/fixtures/tignes-val-disere-normal.json` (2026-01-03), `tignes-val-disere-inversion.json` (2025-12-31).

**Weather stations with past data**

**Source: Météo-France hourly file**, same as Les 3 Vallées (`H_73_latest-2025-2026.csv.gz`, Licence Ouverte 2.0, no account).

| Station | No. | lat, lon | Alt (m) | Hours with T, 1 Dec 2025–31 Mar 2026 | Role | confirm |
|---|---|---|---|---|---|---|
| VAL D'ISERE JOS | 73304005 | 45.4448, 6.9782 | 1850 | 2904/2904 | resort base, in bbox | false |
| TIGNES_SAPC | 73296005 | 45.4670, 6.9072 | 2084 | 2904/2904 | Tignes Le Lac, in bbox | true (owner may be a partner) |
| LE CHEVRIL-NIVOSE | 73296406 | 45.4997, 6.9553 | 2559 | 2904/2904 | high, in bbox; sensor 5.4 m above ground | true (owner may be a partner) |
| PEISEY_NANCROIX ROSUEL (nearby) | 73197002 | 45.5190, 6.8063 | 1557 | 2904/2904 | ~4 km outside bbox | false |
| BOURG ST MAURICE (nearby) | 73054001 | 45.6127, 6.7633 | 865 | 2903/2904 | Tarentaise valley floor, outside bbox | false |

**Gaps**

- No hourly station at Les Brévières or Le Fornet; Peisey-Rosuel and Bourg-Saint-Maurice are the nearest valley sites.
- Snow-network manual readings exist for Tignes and Val d'Isère Joseray (spot checks only, see Les 3 Vallées).
- Inversion fixture day (31 Dec 2025) not yet checked against these stations (20 MB file left for the backtest).

## 3. Summary

| Area | Points | First model to try | Stations with past hourly temperature (usable, no account) | Backtest window with station data | Main gaps |
|---|---|---|---|---|---|
| Campiglio | 10 | `meteoswiss_icon_ch1` (+ch2) | 9 Meteotrentino stations via ARPA Lombardia (760–2258 m) | 1 Feb–15 Mar 2026 | no Dec/Jan; Meteotrentino unreachable from here; altitudes `confirm: true` |
| Livigno | 10 | `meteoswiss_icon_ch1` (+ch2) | 4 ARPA Lombardia (1869–2660 m) + 1 backup | 1 Dec 2025–15 Mar 2026 | no station on the west side |
| Ski Arlberg | 10 | `meteoswiss_icon_ch1` (+ch2) | 6 GeoSphere + 5 LWD Tirol (1221–2805 m) | whole winter | Lech/Zürs only via unlicensed Vorarlberg files; altitudes from Wikipedia |
| Les 3 Vallées | 10 | `meteofrance_arome_france_hd` | 5 Météo-France (+1 optional) (865–2800 m) | whole winter | no hourly station at Courchevel/Méribel |
| Tignes–Val d'Isère | 10 | `meteofrance_arome_france_hd` | 3 Météo-France in bbox + 2 nearby (865–2559 m) | whole winter | no Brévières/Fornet station |

Not used: FEM agrometeo (no reuse), Infoclimat (account + key), Vorarlberg SMET (licence unknown), MeteoHub archive (login), GeoSphere AROME (discontinued), C-LAEF for last winter (no archive).
