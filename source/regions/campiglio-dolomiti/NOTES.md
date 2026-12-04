# Campiglio Dolomiti (Skirama): region notes

Madonna di Campiglio, Pinzolo and Folgarida–Marilleva. This folder is the area's data, moved here unchanged from
`source/data/` in Phase 0 (`hm2.txt` was renamed `hm.txt`). The map must look and behave exactly as it did before the move.

## Files

| File | What it is | Used by |
|---|---|---|
| `region.json` | Config: names, time zone, origin and scale, bbox, heightmap base, season dates, areas and sub-areas, weather point, live-status source, camera, skirt, booking towns | app (inlined in the page's region index), `db/gen_seed.mjs`, pipeline |
| `data.json` | Runs, lifts, huts, towns, peaks, grid (local x/z metres around the origin) | app |
| `hm.txt` | Heightmap: base64 Uint16 of (height − 700) × 10 | app |
| `osm_towns.json` | OSM buildings, streets and areas per town box | app |
| `spots.json` | The 8 town spots (bars, après, night spots), from the template's old `SPOTS` | app, `db/gen_seed.mjs` |
| `roads.json` | The 10 hand-traced roads (old `ROADDEF`) and the walk / ski-bus links between named lifts (old hard-coded list in the routing graph) | app |
| `runs_official.json` | Official run lengths (old `RUN_LEN_OFFICIAL` in `mapfx.js`), keyed by area + number | app |
| `lifts_official.json` | The official lift table (the `LE` table in `build.py`) plus per-lift app extras: `rideDown` (the Pinzolo–Campiglio Express, ridden downhill too) and `alsoOpenUntil` (Grostè's lifts run alone on the first two days, 21–22 Nov) | app (extras); pipeline in Phase 1 |
| `patches.json` | Hut corrections applied on load (Super G moved and renamed Arena Super G, Chalet Spinale renamed Chalet Fiat Spinale) and street label renames | app, `db/gen_seed.mjs` |
| `huts.json` | Hut research with lat/lon (pipeline input for `export.py`, and the DB seed) | pipeline, DB seed |
| `meta.json`, `raw/` | Pipeline intermediates and inputs (OSM pistes, SAT trails, nodes, `H2.npy` terrain) | pipeline only |

## Decisions kept from before

- **Scale.** `kx` 77030 and `ky` 111190 are stored explicitly, so nothing moves by a metre. New areas leave them out and get
  `kx = 111320 · cos(lat0)`.
- **Season.** Day 0 is 21 Nov 2026 (`season.start`) and the day picker runs to 11 Apr 2027 (`season.end`), as before. The
  areas open 27 Nov (Campiglio), 3 Dec (Pinzolo, Folgarida–Marilleva).
- **Sub-areas.** `Spinale`, `Grostè`, `Pradalago`, `5 Laghi` → Campiglio; `Pinzolo` and `Link` (the Pinzolo–Campiglio
  Express lifts) → Pinzolo; `Folgarida`, `Marilleva` → Folgarida. Official numbers don't repeat here (Folgarida–Marilleva
  1–44, Campiglio 45–99, Pinzolo 100+), and every numbered run's sub-area matches its number range, so area + number keys
  group runs exactly as the number alone did.
- **Live status.** ski.it, adapter `skiit`; ski.it table 1 = Campiglio, 2 = Pinzolo, 3 = Folgarida.
- **Skirt.** The synthetic mountain outside the grid at x −12500, z 1000 (+1,100 m) is the Presanella massif; only this area has it.
- **Time zone.** `Europe/Rome` through `Intl`. Before Phase 0 the offset was hard-coded (+1, +2 from 28 Mar 2027 01:00 UTC);
  that is the same for the whole season, and now also right outside it.

## Live status terms (checked 2 Dec 2026)

Terms (checked 2 Dec 2026): ski.it, `/en/info-live/lift-status` and `/en/info-live/slopes`. robots.txt
([ski.it/robots.txt](https://www.ski.it/robots.txt)) allows both paths. The website has no terms of use; the only terms page is for
the mobile app ([app terms](https://www.ski.it/en/app/terms-and-conditions-of-use)) and covers the app's design and content.
**Verdict: no restriction found**; stays on the 10-minute rule. Details: `research/terms.md`.

## Rebuilding (Phase 1)

`python3 source/pipeline/build_region.py campiglio-dolomiti` takes the **legacy path**: Campiglio has no `build.json`
and keeps its reconstructed terrain (`raw/H2.npy`, `meta.json`); moving it to the Copernicus DEM is a separate owner
decision. The command re-runs `export.py`, `fix_runs.py` and `profile_fix.py --write` and checks the result: on 2 Dec
2026 `data.json` and `hm.txt` came out byte for byte identical. `osm_towns.json`, `spots.json`, `roads.json`,
`runs_official.json` and `lifts_official.json` are not rebuilt (their raw inputs are not in the bundle) and stay as they are.

## Run facts (Session 2, builder F, 2 Dec 2026)
**What it is.** `run_facts.json` (made by `python3 source/pipeline/run_facts.py campiglio-dolomiti`; the app loads it as an optional
file) holds, for every run in `data.json` (same order, with the name repeated so the app can tell a stale file):
`avg`, `max`, `pitch50`, `asp`, `zTop`, `zBot`, `len`, `sun` (share of the run in sun for each hour 08–17 on 15 Jan and
15 Mar), `fit` (level + reason) and `src`. The run card's "Gradient about X% average, Y% at its steepest" and its drop now
come from here, with "(approximate)" for GLO-30 runs and "(measured on survey terrain data)" otherwise.

**Method.** Each run line is resampled every 5 m. Heights are the median of 5 points across the line (±10 m), read
bilinearly from the source, then smoothed along the line (Gaussian, σ 7.5 m). Runs drawn uphill are read downhill.
- **Hollows** the line crosses (a stream bed, a road cut, the far side of a bank) are bridged to the next higher point
  downhill, the way a groomed piste bridges them; without that a line dipping into a gully reads as an 80–90% pitch. Only
  hollows up to 10 m deep, or up to 40 m deep and no longer than 150 m, are bridged (`FILL_*` in `run_facts.py`). A
  deeper or longer one is a real dip (a snowpark, a fun slope, a run that goes down and climbs back out) and stays as it
  is. Before this rule (Verifier S1), such lines were flattened to about 0%: e.g. a Campiglio snowpark read "0% average,
  1% at its steepest". The rule changed the numbers of 2–7 runs per area; all other runs are unchanged.
- `avg` = total descent ÷ **horizontal** length, i.e. the **tan** of the mean slope (not the sine). On a line that only goes
  down (nearly every run) that is drop ÷ length. On a 30% run the sine-based figure some resorts publish is about 1.5
  points lower.
- `max` = steepest 20 m (horizontal) window; `pitch50` = steepest 50 m. Both count height change either way, so a line
  that climbs back out of a dip still shows its slopes. `max` is never below `pitch50`, `pitch50` never below `avg`.
- `zTop` / `zBot` = highest and lowest point of the line (its start and end unless it climbs on the way).
- `asp` = direction the slope faces: the downhill fall line of the terrain (cross-slope gradient over ±10 m), as a
  length-weighted mean of unit vectors; flat bits (under 3%) don't vote.
- `sun` uses the app's own sun position (`sunPos`) and shade test (`lit`, ported to numpy) on the app's own terrain
  (`hm.txt`), points every 20 m, 3 m above the snow, mean of hh:00, hh:20 and hh:40. So the file agrees with the map. One
  difference: the app stops its shade test at a fixed 3,300 m ceiling; here the ceiling is the area's highest point.
- `fit`: beginner = `max` ≤ 25% and `pitch50` ≤ 22%; intermediate = `max` ≤ 40%; advanced = anything steeper on-piste;
  advanced_plus = marked ski routes (`k: "U"`) only. Colour can only make a run harder (green/blue/path → at least
  beginner, red/park → intermediate, black → advanced). On GLO-30 runs both beginner limits are 5 points tighter (GLO-30
  smooths short pitches). The numbers are constants at the top of `run_facts.py`.

**Terrain source.** Provincia autonoma di Trento **LiDAR DTM, 2006/2009 flights**: the 1 m tiles (1 km sheets,
`siatservices.provincia.tn.it/idt/raster/lidar_2009_pat_dtm_1mX1m/`) and, where those have no data, the 2 m tiles
(`..._2mX2m/`). GeoTIFF, UTM 32N. The folders have no tile index, so `terrain_src.py` reads every tile's header once
(HTTP range reads) and keeps the bounds in `source/.cache/pat-lidar2009/<folder>/index.json`. about 30 tiles used (1 m and 2 m), about 420 MB
cached. All 219 runs are covered (`src: "pat-lidar2009"`).
- **Licence: CC BY 3.0 IT** (the folder's `licenza.pdf`). Attribution (in the app's credits line): "DTM: Provincia autonoma
  di Trento – Ufficio Sistemi Informativi – Servizio autorizzazioni e valutazioni ambientali, rilievo lidar 2009 – PAT
  (CC BY 3.0 IT)", as `licenza.pdf` asks.
- Tried first: the newer **LiDAR 2014 + 2018** DTM (plan §12) from the STEM portal `siat.provincia.tn.it/stem/`, which
  times out from here; the province's geoserver has no WCS for it. The 2009 survey is still a bare-earth LiDAR DTM; pistes
  graded since then can differ by a few metres locally.

**Rendered terrain untouched.** `hm.txt` (fitted by `profile_fix.py`) is not modified; only the numbers come from real
terrain. The sun/shade figures use `hm.txt`, like the app, so they match what the map shows.

**Frame.** Campiglio keeps its own constants (`kx` 77030, `ky` 111190, origin 46.2297 N 10.8262 E): map x = (lon − lon0)·kx,
z = −(lat − lat0)·ky, the same formula as the newer areas with fixed scale factors. Checked against the lift altitudes in
`data.json`: see the lift-end check below (median difference 4 m).

**Check of the frame and terrain: lift ends.** The source height at each lift's first and last point against `zb` / `zt` in `data.json` (104 ends): median difference -2.9 m, median absolute 4.2 m, 95 within 15 m. Largest: [(43.0, 'Sghirlat base'), (41.0, 'Sghirlat top'), (-32.0, 'Marilleva 900 top'), (-27.0, 'Marilleva 900 base')] (a station drawn a little off its real spot, or a lift altitude from an old list).

**Spot-check result: 7 of 8 runs** (all eight published figures are blacks, mostly a "max" only; Plaza is a 2026/27 run
the app has as blue). Amazzonia misses: published 60% max, ours 53% (the line may not pass the steepest pitch). **Gap:
only 8 published runs** (W1), none of them red or blue, and only 2 averages; no derived check is possible (the official
table has length only).

Runs drawn uphill in `data.json` (read downhill for the facts; the map draws them as they are): [6, 24, 64, 69, 99, 124, 130, Mastellissima, Lame, Vagliana, 168, 174, Spinale diretta, Skiweg Campiglio, 5 Laghi] (numbers are unnamed pieces, by `data.json` index).

### Spot-check against `research/gradients.json`, colour disagreements

Made by `run_facts.py` (columns: what was published, the stretch compared, ours as average / steepest 20 m / steepest 100 m). "Steeper than the colour suggests" lists runs worth a later "steep section" warning; `pitch50` is the better figure for that (a 20 m `max` can be one steep step, or a mapped line clipping a bank).

Spot-check (campiglio-dolomiti): **7 of 8** published figures within ±5 points. Judged on the average where one is published (ours as tan or sine, whichever is closer, since sources differ); max-only rows on our 20 m max. Race-course rows are compared over the course's stated altitudes only.

| Run (app sub-area) | Colour | Published avg / max % | Compared over | Ours avg / max 20 m / max 100 m % | Diff avg | Diff max (20 m / 100 m) | Result | Terrain; note |
|---|---|---|---|---|---|---|---|---|
| Miramonti 91 (5 Laghi) | black | 27 / 60 | 1725–1545 m (course) | 29.1 / 55 / 50 | +0.9 | -4.7 / -10.3 | pass | pat-lidar2009; race course |
| Amazzonia 57 (Pradalago) | black | – / 60 | whole app run | 26.6 / 53 / 50 | – | -6.6 / -10.1 | fail | pat-lidar2009 |
| Spinale Direttissima 70 (Spinale) | black | – / 70 | whole app run | 30.6 / 69 / 66 | – | -1.4 / -4.4 | pass | pat-lidar2009 |
| Pancugolo 90 (5 Laghi) | black | – / 69 | whole app run | 47.4 / 69 / 66 | – | +0.3 / -2.9 | pass | pat-lidar2009 |
| Tulot 100 (Pinzolo) | black | – / 70 | whole app run | 35.4 / 70 / 56 | – | +0.0 / -13.8 | pass | pat-lidar2009 |
| Plaza (Pinzolo) | blue | 36 / – | whole app run | 44.5 / 70 / 63 | +4.6 | – / – | pass | pat-lidar2009 |
| Little Grizzly 37 (Marilleva) | black | – / 69.4 | whole app run | 24.3 / 67 / 61 | – | -2.1 / -8.6 | pass | pat-lidar2009 |
| Nera Folgarida 1 (Folgarida) | black | – / 63 | whole app run | 31.6 / 58 / 50 | – | -4.7 / -12.6 | pass | pat-lidar2009 |

Steeper than the colour suggests (blue/green/path with max > 30% or pitch50 > 27%; red with max > 45%): 41 named runs, steepest 30 shown (the full list: run_facts.py --check)

| Run | Colour | Avg % | Max % (20 m) | Pitch 50 m % | Terrain |
|---|---|---|---|---|---|
| Ometto 1 29 (Marilleva) | blue | 19 | 72 | 59 | pat-lidar2009 |
| Plaza (Pinzolo) | blue | 44 | 70 | 66 | pat-lidar2009 |
| Centenario 93 (5 Laghi) | red | 31 | 60 | 53 | pat-lidar2009 |
| Genziana 45 (Pradalago) | red | 22 | 57 | 52 | pat-lidar2009 |
| Malghette 10 (Folgarida) | red | 23 | 56 | 48 | pat-lidar2009 |
| Cioca 2 108 (Pinzolo) | red | 26 | 55 | 53 | pat-lidar2009 |
| Cioca 1 107 (Pinzolo) | red | 24 | 53 | 46 | pat-lidar2009 |
| Spinale diretta 73 (Spinale) | red | 18 | 52 | 47 | pat-lidar2009 |
| Nambino 89 (5 Laghi) | red | 28 | 50 | 46 | pat-lidar2009 |
| Fis 3 TRE 88 (5 Laghi) | red | 23 | 50 | 48 | pat-lidar2009 |
| Patascoss 94 (5 Laghi) | red | 23 | 49 | 47 | pat-lidar2009 |
| Rododendro 101 (Pinzolo) | red | 21 | 48 | 45 | pat-lidar2009 |
| Cima Grostè 63 (Grostè) | red | 19 | 48 | 41 | pat-lidar2009 |
| Brenta 112 (Pinzolo) | red | 20 | 46 | 45 | pat-lidar2009 |
| Busa del Vigo 12 (Folgarida) | red | 16 | 45 | 41 | pat-lidar2009 |
| Variante Boch 72 (Grostè) | red | 19 | 45 | 41 | pat-lidar2009 |
| Skiweg Orti 35 (Marilleva) | ski path | 10 | 44 | 37 | pat-lidar2009 |
| 5 Laghi 85 (5 Laghi) | blue | 14 | 39 | 36 | pat-lidar2009 |
| Belvedere 55 (Pradalago) | blue | 14 | 39 | 28 | pat-lidar2009 |
| Fossadei 109 (Pinzolo) | blue | 18 | 38 | 32 | pat-lidar2009 |
| Doss della Pesa facile 21 (Marilleva) | blue | 20 | 38 | 36 | pat-lidar2009 |
| Graffer 60 (Grostè) | blue | 13 | 38 | 30 | pat-lidar2009 |
| Mastellina 16 (Folgarida) | blue | 16 | 38 | 35 | pat-lidar2009 |
| Grotte 79 (Pradalago) | blue | 11 | 37 | 25 | pat-lidar2009 |
| Malga Zeledria - Fortini 54 (Pradalago) | blue | 11 | 36 | 32 | pat-lidar2009 |
| Ometto 2 30 (Marilleva) | blue | 16 | 36 | 34 | pat-lidar2009 |
| Belvedere 55 (5 Laghi) | blue | 19 | 35 | 30 | pat-lidar2009 |
| Skiweg Campiglio 56 (Pradalago) | ski path | 10 | 34 | 32 | pat-lidar2009 |
| Malghetto 6 (Folgarida) | blue | 16 | 34 | 32 | pat-lidar2009 |
| Skiweg Patascoss 92 (5 Laghi) | ski path | 10 | 34 | 27 | pat-lidar2009 |

Gentler than the colour suggests (black, longer than 200 m, max under 30%): 0

