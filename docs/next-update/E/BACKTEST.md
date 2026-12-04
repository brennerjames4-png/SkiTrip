# E. Weather backtest

BE, 2 Dec 2026. Script: `source/pipeline/wx_backtest.py` (uses `source/pipeline/wx_eval.mjs`, which runs the app's own `source/app/wxpoint.js` in node, so the backtest and the phone do the same maths). Downloads are cached in `source/.cache/wx/` (gitignored); no station data is committed.

**What this measures: accuracy for "now", not for 12–48 hours ahead.** Open-Meteo's historical-forecast archive is stitched together from the first hours of each model run, so every score below is for analysis-time forecasts (the temperature the model gives for the hour it has just started from). The app also shows hours later in the run (the chip after a few hours without signal, the lift card tomorrow morning from a kept profile), and those will be somewhat less accurate than these numbers. Measuring that would need Open-Meteo's previous-runs API (not done).

## Method

- **Forecasts:** Open-Meteo historical-forecast API (archived past forecasts), one request per area for all sample points in `region.json` `weather.points`, each with its own `elevation`, default cell selection (never `nearest`), `hourly=temperature_2m`, all candidate models in one request (`models=a,b,…`), times UTC. Empty hours of a model are filled from best_match, as the live API does. The server's one-hour spike filter (`despike` in `wxpoint.js` `build()`) is not applied: the archive goes straight to the profile maths.
- **Prediction:** for every hour and every station, `WxPoint.at(profile, {lat, lon, alt: station altitude, t})`: altitude nodes (points within 150 m merged), straight lines between them, extrapolation capped at 10 °C/km, inverse-distance weighting of residuals over the nearest 3 points (10 m horizontal per 1 m vertical).
- **Scores:**
  - **MAE**: mean absolute error over all station-hours with data (target ≤ 1.5 °C). Bias = mean (model − station).
  - **Inversion sign (main):** inversions are usually local (one valley), so they are scored on **station pairs**: two stations at least 300 m apart in height and at most 15 km apart. A pair-hour is an **inversion** when the higher station measured at least 1 °C more than the lower one. The model gets it **right** when its temperature at the higher station is also above the lower one. Target ≥ 80 %. Also shown: hours with at least one inversion pair (right when most of that hour's pairs are right), strong inversions only (≥ 3 °C), ski hours only (08–17 local).
  - **Area-wide inversion hours:** at least 3 stations spanning ≥ 500 m, least-squares slope of temperature against height ≥ +1 °C/km; right when the model's slope is > 0. False area-wide inversions = model slope > 0 when the stations' slope is < 0.
  - **Reference row:** the same model asked directly at each station's own position and altitude. The app can't do this (it has no stations), but it shows how much of the error is the model itself.
- **Profile settings tried:** band 0 / 150 / 300 / 400 m, vz 0 / 10 / 50. Differences were small (mostly ≤ 0.05 °C) except Arlberg, where 150 m was clearly best. Defaults kept: band 150 m, vz 10.
- **Days:** a 6–7 week window per area, every hour (43–48 days per area, far more than the 10 required); the windows include W4's fixture inversion days (Campiglio 24 Feb, Livigno 28 Feb, Arlberg 20 Jan, Tignes 31 Dec, 3 Vallées 27 Dec) and normal days.

## Headline

| Area | Chosen model | MAE °C (target ≤ 1.5) | Inversion pair-hours right (target ≥ 80 %) | Model asked at the stations directly: MAE / inversions right |
|---|---|---|---|---|
| Campiglio | `meteoswiss_icon_ch1` | **1.18** ✔ | 28 % (45 % of strong ones) ✘ | 1.15 / 42 % |
| Livigno | `best_match` | **1.38** ✔ | 37 % (44 % strong) ✘ | 1.44 / 43 % |
| Ski Arlberg | `best_match` | **1.37** ✔ | 30 % (38 % strong) ✘ | 1.44 / 24 % |
| Les 3 Vallées | `best_match` | **1.99** ✘ | 8 % (12 % strong) ✘ | 2.19 / 3 % |
| Tignes–Val d'Isère | `best_match` | **2.26** ✘ | 7 % (10 % strong) ✘ | 2.12 / 13 % |

**Temperature:** the target is met in Campiglio, Livigno and Arlberg. In the two French areas it is not (about 2.0 and 2.3 °C).
**Inversions:** the 80 % target is not met anywhere.

## Why the targets aren't met, and what would close the gap

1. **The models themselves miss most valley inversions.** Asked directly at each station's own position and height, the same models get only 3–43 % of inversion pair-hours right. Our profile (28–37 % in IT/AT) is about as good as the model allows; no choice of sample points or interpolation can create an inversion the model doesn't have. Cold air pooling in narrow valleys (Mezzana, Pinzolo, St. Anton, Bozel, Peisey) is finer than a 1–2 km model grid, and these pools happen at night and in the morning.
2. **When the model does have an inversion, the app shows it.** False area-wide inversions are 0–2 %. The fixture days show "warmer up high" correctly (`tests/weather`, screenshots). So the "warmer up high" note is trustworthy when it appears, but it will often be missing on real inversion mornings.
3. **French areas:** the error is mostly in deep valleys and on exposed sites: Bozel 3.3 °C (865 m, cold pool), St-Martin 2.2, Peisey 2.8, Le Chevril (sensor 5.4 m up on a dam crest). The ski-area stations Val Thorens (1.7), La Masse (1.5), St-Jean (1.2) and Val d'Isère (2.1) are better. Météo-France rates several of these sites class 3–4 for temperature. Asking the model directly at the stations is no better (2.2 / 2.1), so it's the model, not the profile.
4. **What would close the gap (not done; would need the owner's go-ahead):** correct the profile with live station readings ("nowcast"). For example, shift each altitude band by the difference between the forecast and the last hour's measured temperature at nearby stations, fading out over 3–6 hours. Free live sources exist for every area: GeoSphere TAWES (AT), MeteoHub / ARPA (IT), Météo-France 6-minute/hourly observations (FR, needs the Météo-France API account the owner is creating for avalanche bulletins). This is the standard fix for valley inversions and would likely bring the inversion score up a lot on the mornings that matter. It's a trip-API change, plus a new backtest using the same stations.

## Gaps and notes

- **Campiglio:** station data only exists for 1 Feb–15 Mar 2026 (Olympic dataset). Meteotrentino's own service did not answer from here (as W4 found).
- **Livigno:** no station on the Carosello/Sitas side.
- **Arlberg:** no licensed station in Lech or Zürs (Vorarlberg files: no licence found, not used). LWD Tirol 10-min stations (Ulmerhütte, Osthang) not added yet.
- **French areas:** no hourly station at Courchevel, Méribel or Les Menuires village. Infoclimat not used (account and key).
- **Same numbers:** `best_match` and `icon_d2` give identical numbers in every area. In this archive, Open-Meteo's best match in the Alps *is* ICON-D2.
- **C-LAEF** (GeoSphere, 1 km) has no archive before 1 Nov 2026, so it couldn't be scored. Re-run the backtest on this winter's days once enough have passed (`--areas ski-arlberg`, with the model added to `AT_MODELS` and new dates).
- Station times: ARPA's hourly values are UTC+1 (shifted); GeoSphere and Météo-France are UTC. ARPA's hourly figure may be an hourly mean rather than the value on the hour. That adds some error at sunrise and sunset, but not a bias.
- Re-run: `source/.venv/bin/python source/pipeline/wx_backtest.py [--areas slug,…] [--json out.json]` (the first run downloads about 25 MB; later runs use the cache: every file is keyed by area, dates, points and models, so a run only downloads again when one of those changes).

## Per area (full output)

### Campiglio Dolomiti (`campiglio-dolomiti`)

Stations: 9 Meteotrentino stations (720–2258 m) from ARPA Lombardia's Olympic hourly dataset `y856-h426` (CC BY 4.0, credit ARPA Lombardia). Only 1 Feb–15 Mar 2026 exists. Pinzolo has 574 of 1032 hours (gaps early Feb), Dos del Sabion 926.

**Chosen:** `meteoswiss_icon_ch1` (then ICON-CH2, then best_match). Lowest MAE (1.18 vs 1.20 for best_match; the gap is small) and the best score on strong inversions (45% vs 27%). Note ICON-CH1 only reaches ~33 h ahead live; ICON-CH2 (weaker here) fills hours 33–48, then best_match.

Window 2026-02-01 to 2026-03-15 (UTC), 43 days with station data, 1032 hours. Profile settings: band 150 m, vz 10 (default).

| Model | MAE °C | Bias °C | Station-hours | Inversion pair-hours: sign right | Inversion hours (pairs): right | Area-wide inversion hours: right | False area-wide inversions |
|---|---|---|---|---|---|---|---|
| `best_match` | 1.20 | +0.34 | 8724 | 31% of 781 | 20% of 286 | 17% of 6 | 0% |
| `meteoswiss_icon_ch1` | 1.18 | +0.52 | 8724 | 28% of 781 | 12% of 286 | 33% of 6 | 1% |
| `meteoswiss_icon_ch2` | 1.38 | +0.65 | 8724 | 7% of 781 | 1% of 286 | 0% of 6 | 0% |
| `italia_meteo_arpae_icon_2i` | 1.48 | +0.96 | 8724 | 14% of 781 | 4% of 286 | 0% of 6 | 0% |
| `icon_d2` | 1.20 | +0.34 | 8724 | 31% of 781 | 20% of 286 | 17% of 6 | 0% |

Station pairs used for inversions: 22. Inversion sign right, strong inversions only (higher station >= 3 °C warmer) / ski hours only (08-17 local): `best_match` 27% of 145 / 23% of 380; `meteoswiss_icon_ch1` 45% of 145 / 26% of 380; `meteoswiss_icon_ch2` 10% of 145 / 4% of 380; `italia_meteo_arpae_icon_2i` 17% of 145 / 7% of 380; `icon_d2` 27% of 145 / 23% of 380.

Reference (not available to the app): the same model asked directly at each station's own position and altitude: `best_match` MAE 1.25, inversion pair-hours right 40%; `meteoswiss_icon_ch1` MAE 1.15, inversion pair-hours right 42%; `meteoswiss_icon_ch2` MAE 1.39, inversion pair-hours right 18%; `italia_meteo_arpae_icon_2i` MAE 1.58, inversion pair-hours right 3%; `icon_d2` MAE 1.25, inversion pair-hours right 40%.

Per station, MAE °C (default settings): Grostè / Rifugio Graffer 2258 m: 1.00 / 0.96 / 1.03 / 0.95 / 1.00, Pradalago 2084 m: 0.93 / 0.92 / 1.05 / 0.83 / 0.93, Malga Zeledria 1775 m: 1.02 / 1.31 / 1.37 / 1.23 / 1.02, Dos del Sabion 1897 m: 0.79 / 0.78 / 0.97 / 0.90 / 0.79, Folgarida Alta 1368 m: 1.07 / 0.96 / 1.18 / 1.47 / 1.07, Mezzana 905 m: 1.67 / 1.64 / 2.01 / 2.56 / 1.67, Pinzolo 760 m: 1.64 / 1.98 / 1.96 / 1.98 / 1.64, Giustino 877 m: 1.47 / 1.12 / 1.25 / 1.48 / 1.47, Malè 720 m: 1.39 / 1.30 / 1.81 / 2.12 / 1.39 (models in table order).

Profile settings (MAE / inversion sign right), per model: `best_match` b150/vz10: 1.20 / 31%, b0/vz10: 1.19 / 32%, b300/vz10: 1.21 / 28%, b150/vz0: 1.19 / 31%, b150/vz50: 1.20 / 32%, b400/vz10: 1.22 / 27%; `meteoswiss_icon_ch1` b150/vz10: 1.18 / 28%, b0/vz10: 1.28 / 22%, b300/vz10: 1.18 / 27%, b150/vz0: 1.21 / 27%, b150/vz50: 1.17 / 25%, b400/vz10: 1.19 / 27%; `meteoswiss_icon_ch2` b150/vz10: 1.38 / 7%, b0/vz10: 1.40 / 7%, b300/vz10: 1.37 / 7%, b150/vz0: 1.40 / 7%, b150/vz50: 1.37 / 7%, b400/vz10: 1.37 / 7%; `italia_meteo_arpae_icon_2i` b150/vz10: 1.48 / 14%, b0/vz10: 1.48 / 8%, b300/vz10: 1.49 / 12%, b150/vz0: 1.49 / 13%, b150/vz50: 1.46 / 14%, b400/vz10: 1.49 / 12%; `icon_d2` b150/vz10: 1.20 / 31%, b0/vz10: 1.19 / 32%, b300/vz10: 1.21 / 28%, b150/vz0: 1.19 / 31%, b150/vz50: 1.20 / 32%, b400/vz10: 1.22 / 27%

### Livigno (`livigno`)

Stations: ARPA Lombardia Olympic hourly dataset `y856-h426` (same as Campiglio, so one hourly source for both): Livigno Mottolino 1869 m, Livigno S. Rocco 1885 m, Passo Foscagno 2320 m, La Vallaccia 2660 m. No station on the west (Carosello/Sitas) side. The 10-minute dataset `w9wd-u6jh` (Dec–Feb) was not needed.

**Chosen:** `best_match`. Lowest MAE and best inversion sign. ICON-CH1 is clearly worse here (inversions 7%).

Window 2026-02-01 to 2026-03-15 (UTC), 43 days with station data, 1032 hours. Profile settings: band 150 m, vz 10 (default).

| Model | MAE °C | Bias °C | Station-hours | Inversion pair-hours: sign right | Inversion hours (pairs): right | Area-wide inversion hours: right | False area-wide inversions |
|---|---|---|---|---|---|---|---|
| `best_match` | 1.38 | -0.38 | 4087 | 37% of 705 | 23% of 341 | 48% of 130 | 2% |
| `meteoswiss_icon_ch1` | 1.53 | -0.17 | 4087 | 7% of 705 | 4% of 341 | 11% of 130 | 0% |
| `meteoswiss_icon_ch2` | 1.57 | -0.60 | 4087 | 17% of 705 | 9% of 341 | 19% of 130 | 2% |
| `italia_meteo_arpae_icon_2i` | 1.63 | -0.74 | 4087 | 2% of 705 | 0% of 341 | 0% of 130 | 0% |
| `icon_d2` | 1.38 | -0.38 | 4087 | 37% of 705 | 23% of 341 | 48% of 130 | 2% |

Station pairs used for inversions: 5. Inversion sign right, strong inversions only (higher station >= 3 °C warmer) / ski hours only (08-17 local): `best_match` 44% of 256 / 23% of 408; `meteoswiss_icon_ch1` 15% of 256 / 4% of 408; `meteoswiss_icon_ch2` 23% of 256 / 12% of 408; `italia_meteo_arpae_icon_2i` 2% of 256 / 0% of 408; `icon_d2` 44% of 256 / 23% of 408.

Reference (not available to the app): the same model asked directly at each station's own position and altitude: `best_match` MAE 1.44, inversion pair-hours right 43%; `meteoswiss_icon_ch1` MAE 1.53, inversion pair-hours right 12%; `meteoswiss_icon_ch2` MAE 1.60, inversion pair-hours right 24%; `italia_meteo_arpae_icon_2i` MAE 1.58, inversion pair-hours right 17%; `icon_d2` MAE 1.44, inversion pair-hours right 43%.

Per station, MAE °C (default settings): Livigno Mottolino 1869 m: 1.30 / 1.58 / 1.71 / 1.78 / 1.30, Livigno S. Rocco 1885 m: 1.40 / 1.76 / 1.63 / 1.58 / 1.40, Passo Foscagno 2320 m: 1.07 / 0.87 / 0.91 / 1.12 / 1.07, La Vallaccia 2660 m: 1.72 / 1.89 / 2.00 / 2.01 / 1.72 (models in table order).

Profile settings (MAE / inversion sign right), per model: `best_match` b150/vz10: 1.38 / 37%, b0/vz10: 1.36 / 44%, b300/vz10: 1.37 / 38%, b150/vz0: 1.38 / 37%, b150/vz50: 1.37 / 39%, b400/vz10: 1.38 / 37%; `meteoswiss_icon_ch1` b150/vz10: 1.53 / 7%, b0/vz10: 1.63 / 13%, b300/vz10: 1.54 / 8%, b150/vz0: 1.55 / 6%, b150/vz50: 1.56 / 13%, b400/vz10: 1.53 / 8%; `meteoswiss_icon_ch2` b150/vz10: 1.57 / 17%, b0/vz10: 1.59 / 25%, b300/vz10: 1.56 / 18%, b150/vz0: 1.57 / 17%, b150/vz50: 1.57 / 19%, b400/vz10: 1.57 / 18%; `italia_meteo_arpae_icon_2i` b150/vz10: 1.63 / 2%, b0/vz10: 1.64 / 1%, b300/vz10: 1.64 / 2%, b150/vz0: 1.62 / 3%, b150/vz50: 1.64 / 0%, b400/vz10: 1.63 / 2%; `icon_d2` b150/vz10: 1.38 / 37%, b0/vz10: 1.36 / 44%, b300/vz10: 1.37 / 38%, b150/vz0: 1.38 / 37%, b150/vz50: 1.37 / 39%, b400/vz10: 1.38 / 37%

### Ski Arlberg (`ski-arlberg`)

Stations: GeoSphere Austria `klima-v2-1h` (CC BY 4.0): St. Anton 1304 m, Galzig 2079 m, Valluga 2805 m, Warth 1478 m, Langen 1221 m, Schröcken 1244 m. Lech and Zürs have no licensed station (Vorarlberg SMET files have no licence, not used). LWD Tirol season files were not added (time zone in the header needs confirming).

**Chosen:** `best_match`. Lowest MAE and best inversion sign. Most of the error is St. Anton village (2.4 °C, valley cold pool); the tops are under 1 °C.

Window 2026-01-01 to 2026-02-15 (UTC), 46 days with station data, 1104 hours. Profile settings: band 150 m, vz 10 (default).

| Model | MAE °C | Bias °C | Station-hours | Inversion pair-hours: sign right | Inversion hours (pairs): right | Area-wide inversion hours: right | False area-wide inversions |
|---|---|---|---|---|---|---|---|
| `best_match` | 1.37 | +0.20 | 6576 | 30% of 497 | 16% of 312 | 40% of 5 | 0% |
| `meteoswiss_icon_ch1` | 1.55 | -0.20 | 6576 | 17% of 497 | 12% of 312 | 0% of 5 | 0% |
| `meteoswiss_icon_ch2` | 1.53 | +0.29 | 6576 | 5% of 497 | 0% of 312 | 0% of 5 | 0% |
| `icon_d2` | 1.37 | +0.20 | 6576 | 30% of 497 | 16% of 312 | 40% of 5 | 0% |

Station pairs used for inversions: 7. Inversion sign right, strong inversions only (higher station >= 3 °C warmer) / ski hours only (08-17 local): `best_match` 38% of 131 / 20% of 169; `meteoswiss_icon_ch1` 34% of 131 / 17% of 169; `meteoswiss_icon_ch2` 7% of 131 / 5% of 169; `icon_d2` 38% of 131 / 20% of 169.

Reference (not available to the app): the same model asked directly at each station's own position and altitude: `best_match` MAE 1.44, inversion pair-hours right 24%; `meteoswiss_icon_ch1` MAE 1.35, inversion pair-hours right 20%; `meteoswiss_icon_ch2` MAE 1.51, inversion pair-hours right 8%; `icon_d2` MAE 1.44, inversion pair-hours right 24%.

Per station, MAE °C (default settings): St. Anton am Arlberg 1304 m: 2.38 / 2.12 / 2.95 / 2.38, Galzig 2079 m: 0.86 / 1.01 / 1.04 / 0.86, Valluga 2805 m: 0.92 / 1.08 / 1.01 / 0.92, Warth 1478 m: 1.02 / 1.35 / 1.30 / 1.02, Langen am Arlberg 1221 m: 1.41 / 1.64 / 1.26 / 1.41, Schröcken 1244 m: 1.64 / 2.08 / 1.60 / 1.64 (models in table order).

Profile settings (MAE / inversion sign right), per model: `best_match` b150/vz10: 1.37 / 30%, b0/vz10: 1.69 / 29%, b300/vz10: 1.63 / 35%, b150/vz0: 1.38 / 30%, b150/vz50: 1.38 / 30%, b400/vz10: 1.56 / 35%; `meteoswiss_icon_ch1` b150/vz10: 1.55 / 17%, b0/vz10: 1.83 / 22%, b300/vz10: 1.50 / 16%, b150/vz0: 1.55 / 16%, b150/vz50: 1.56 / 16%, b400/vz10: 1.46 / 16%; `meteoswiss_icon_ch2` b150/vz10: 1.53 / 5%, b0/vz10: 1.77 / 8%, b300/vz10: 1.54 / 7%, b150/vz0: 1.53 / 5%, b150/vz50: 1.53 / 5%, b400/vz10: 1.55 / 9%; `icon_d2` b150/vz10: 1.37 / 30%, b0/vz10: 1.69 / 29%, b300/vz10: 1.63 / 35%, b150/vz0: 1.38 / 30%, b150/vz50: 1.38 / 30%, b400/vz10: 1.56 / 35%

### Les 3 Vallées (`les-3-vallees`)

Stations: Météo-France hourly file for Savoie `H_73_latest-2025-2026.csv.gz` (Licence Ouverte 2.0; downloaded once, 20 MB, cached, not committed): Bozel 865 m, St-Jean-de-Belleville 1150 m, St-Martin-de-Belleville 1443 m, Val Thorens 2277 m, La Masse 2800 m. No hourly station at Courchevel, Méribel or Les Menuires village.

**Chosen:** `best_match`. Lowest MAE. AROME HD gets more inversions right (14% vs 8%) but its MAE is worse (2.19 vs 1.99). Point change: Brides-les-Bains (612 m, Olympe 1 base) replaced Orelle (890 m, Maurienne side). Orelle sat in another valley and, as the lowest point, set the bottom of the whole profile: Bozel's error fell from 5.75 to 3.28 °C and the area MAE from 2.47 to 1.99 °C.

Window 2025-12-15 to 2026-01-31 (UTC), 48 days with station data, 1152 hours. Profile settings: band 150 m, vz 10 (default).

| Model | MAE °C | Bias °C | Station-hours | Inversion pair-hours: sign right | Inversion hours (pairs): right | Area-wide inversion hours: right | False area-wide inversions |
|---|---|---|---|---|---|---|---|
| `best_match` | 1.99 | +0.65 | 5760 | 8% of 629 | 5% of 429 | 4% of 23 | 0% |
| `meteofrance_arome_france_hd` | 2.19 | -0.30 | 5760 | 14% of 629 | 8% of 429 | 0% of 23 | 0% |
| `meteoswiss_icon_ch1` | 2.24 | +1.19 | 5760 | 9% of 629 | 3% of 429 | 13% of 23 | 0% |
| `icon_d2` | 1.99 | +0.65 | 5760 | 8% of 629 | 5% of 429 | 4% of 23 | 0% |

Station pairs used for inversions: 5. Inversion sign right, strong inversions only (higher station >= 3 °C warmer) / ski hours only (08-17 local): `best_match` 12% of 199 / 9% of 295; `meteofrance_arome_france_hd` 24% of 199 / 16% of 295; `meteoswiss_icon_ch1` 7% of 199 / 9% of 295; `icon_d2` 12% of 199 / 9% of 295.

Reference (not available to the app): the same model asked directly at each station's own position and altitude: `best_match` MAE 2.19, inversion pair-hours right 3%; `meteofrance_arome_france_hd` MAE 2.39, inversion pair-hours right 8%; `meteoswiss_icon_ch1` MAE 2.36, inversion pair-hours right 13%; `icon_d2` MAE 2.19, inversion pair-hours right 3%.

Per station, MAE °C (default settings): Bozel 865 m: 3.28 / 2.85 / 4.11 / 3.28, St-Jean-de-Belleville 1150 m: 1.23 / 1.51 / 1.33 / 1.23, St-Martin-de-Belleville 1443 m: 2.23 / 1.75 / 2.57 / 2.23, Val Thorens 2277 m: 1.70 / 1.71 / 1.90 / 1.70, La Masse 2800 m: 1.48 / 3.16 / 1.27 / 1.48 (models in table order).

Profile settings (MAE / inversion sign right), per model: `best_match` b150/vz10: 1.99 / 8%, b0/vz10: 1.92 / 9%, b300/vz10: 2.04 / 9%, b150/vz0: 2.03 / 8%, b150/vz50: 1.96 / 10%, b400/vz10: 2.04 / 9%; `meteofrance_arome_france_hd` b150/vz10: 2.19 / 14%, b0/vz10: 2.34 / 23%, b300/vz10: 2.20 / 14%, b150/vz0: 2.26 / 12%, b150/vz50: 2.18 / 14%, b400/vz10: 2.20 / 14%; `meteoswiss_icon_ch1` b150/vz10: 2.24 / 9%, b0/vz10: 2.34 / 14%, b300/vz10: 2.23 / 9%, b150/vz0: 2.21 / 11%, b150/vz50: 2.27 / 8%, b400/vz10: 2.23 / 9%; `icon_d2` b150/vz10: 1.99 / 8%, b0/vz10: 1.92 / 9%, b300/vz10: 2.04 / 9%, b150/vz0: 2.03 / 8%, b150/vz50: 1.96 / 10%, b400/vz10: 2.04 / 9%

### Tignes–Val d'Isère (`tignes-val-disere`)

Stations: same Météo-France file: Val d'Isère (Joseray) 1850 m, Tignes 2084 m, Le Chevril 2559 m (sensor 5.4 m above ground), Peisey-Nancroix Rosuel 1557 m (about 4 km outside the area). Bourg-Saint-Maurice (865 m, far outside, below every sample point) was left out.

**Chosen:** `best_match`. Lowest MAE. AROME HD is better when asked directly at the stations (1.71) but worse through the profile (2.63), so the sample points are the limit for AROME here; left for later.

Window 2025-12-15 to 2026-01-31 (UTC), 48 days with station data, 1152 hours. Profile settings: band 150 m, vz 10 (default).

| Model | MAE °C | Bias °C | Station-hours | Inversion pair-hours: sign right | Inversion hours (pairs): right | Area-wide inversion hours: right | False area-wide inversions |
|---|---|---|---|---|---|---|---|
| `best_match` | 2.26 | +0.27 | 4608 | 7% of 1076 | 1% of 540 | 5% of 232 | 0% |
| `meteofrance_arome_france_hd` | 2.63 | -0.42 | 4608 | 0% of 1076 | 0% of 540 | 0% of 232 | 0% |
| `meteoswiss_icon_ch1` | 2.39 | +0.57 | 4608 | 2% of 1076 | 0% of 540 | 0% of 232 | 0% |
| `icon_d2` | 2.26 | +0.27 | 4608 | 7% of 1076 | 1% of 540 | 5% of 232 | 0% |

Station pairs used for inversions: 4. Inversion sign right, strong inversions only (higher station >= 3 °C warmer) / ski hours only (08-17 local): `best_match` 10% of 473 / 8% of 451; `meteofrance_arome_france_hd` 0% of 473 / 0% of 451; `meteoswiss_icon_ch1` 4% of 473 / 2% of 451; `icon_d2` 10% of 473 / 8% of 451.

Reference (not available to the app): the same model asked directly at each station's own position and altitude: `best_match` MAE 2.12, inversion pair-hours right 13%; `meteofrance_arome_france_hd` MAE 1.71, inversion pair-hours right 23%; `meteoswiss_icon_ch1` MAE 2.10, inversion pair-hours right 21%; `icon_d2` MAE 2.12, inversion pair-hours right 13%.

Per station, MAE °C (default settings): Val d'Isère (Joseray) 1850 m: 2.07 / 1.93 / 2.26 / 2.07, Tignes 2084 m: 2.35 / 1.93 / 2.15 / 2.35, Le Chevril 2559 m: 1.85 / 3.61 / 1.87 / 1.85, Peisey-Nancroix Rosuel 1557 m: 2.78 / 3.07 / 3.30 / 2.78 (models in table order).

Profile settings (MAE / inversion sign right), per model: `best_match` b150/vz10: 2.26 / 7%, b0/vz10: 2.25 / 7%, b300/vz10: 2.25 / 8%, b150/vz0: 2.26 / 7%, b150/vz50: 2.25 / 7%, b400/vz10: 2.20 / 10%; `meteofrance_arome_france_hd` b150/vz10: 2.63 / 0%, b0/vz10: 2.77 / 0%, b300/vz10: 2.56 / 0%, b150/vz0: 2.69 / 0%, b150/vz50: 2.69 / 0%, b400/vz10: 2.65 / 0%; `meteoswiss_icon_ch1` b150/vz10: 2.39 / 2%, b0/vz10: 2.41 / 4%, b300/vz10: 2.36 / 2%, b150/vz0: 2.39 / 2%, b150/vz50: 2.38 / 3%, b400/vz10: 2.41 / 2%; `icon_d2` b150/vz10: 2.26 / 7%, b0/vz10: 2.25 / 7%, b300/vz10: 2.25 / 8%, b150/vz0: 2.26 / 7%, b150/vz50: 2.25 / 7%, b400/vz10: 2.20 / 10%
