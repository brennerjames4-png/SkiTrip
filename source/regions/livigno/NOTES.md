# Livigno: region notes

Mottolino side (with Trepalle) and the Carosello 3000 / Sitas–Tagliede side. First build by the Phase 1 pipeline
(`python3 source/pipeline/build_region.py livigno`) from `research/` (copied unchanged from `area/livigno`), `region.json`,
`build.json` and `patches.json`. The Area Builder owns this file from here: add sources, decisions and gaps above the
generated block; the block between the build_region markers is rewritten on every build.

## Files

| File | What it is | Made by |
|---|---|---|
| `region.json` | Config read by the app: names, origin, bbox, hBase 1700, seasons per area, weather point, camera, booking towns | hand (from `research/area_info.json` and the Lead decisions in STATUS.md) |
| `build.json` | Pipeline settings: 30 m grid, lift sub-areas by official number, Mottolino as the only numbered area, village boxes, town labels | hand |
| `patches.json` | Hut fixes and street renames (app); removeRuns and forceFlipLifts (pipeline). Empty so far | hand |
| `data.json`, `hm.txt`, `osm_towns.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json` | App files | build_region.py |
| `huts.json` | Huts with lat/lon for the DB seed (`db/gen_seed.mjs`) | build_region.py |
| `forest.txt` | Tree cover per terrain-grid node from ESA WorldCover: base64 Uint8 (0–255 = 0–100 %), same nx × ny and row order as `hm.txt`. **Not read by the app yet** (see below) | build_region.py |

## Decisions in the build

- **Terrain:** Copernicus GLO-30 at 30 m, its own resolution. The area is small, so 397 × 260 = 103k nodes, about
  Campiglio's 91k at 60 m. No profile fitting. Height 1790–3039 m fits hBase 1700 with no clipping.
- **Sub-areas:** the Area Head's canonical four (Mottolino incl. Trepalle and lift 26; Carosello 3000; Sitas–Tagliede;
  Village nursery), one season area each. Runs take the official sub-area when matched, else the sub-area of the lift
  whose top is nearest the run's top.
- **Run keys:** Mottolino number where there is one, else sub-area + name (Lead decision).
- **Skilink suspended** (Lead decision 1): its links are in `roads.json` `suspendedLinks`, which the app does not read.
  Routing between the sides uses the bus lines that run (Blue, Green, Red, Yellow, Line 5 Trepalle) plus walking. Bus
  time = timetable ride between the two stops + half the interval. When Skilink runs again, move its entries to `links`
  (with `t`) or mark the line `running` in `research/transport.json` and rebuild.
- **Live status:** `region.json` names adapter `skipasslivigno`, which `status.js` does not have yet, so the map shows
  no live status until the Lead adds it (Lead decisions 2 and 3).

## What the app needs (shared code, for the Lead)

1. **Forests from data.** `template.html` `forestD()` uses a fixed treeline (1960 m ± 110 m). In Livigno the valley floor
   is 1816 m and the real treeline is near 2300 m (WorldCover: 56 % tree cover at 1900–2100 m, 17 % at 2200 m, 2 % at
   2300 m), so the map now draws forest in the town and the valley meadows and none on the wooded slopes above about 2000 m.
   Needed: fetch `forest.txt` when the area lists it (add it to `assemble.py` `APP_FILES` and the loader in `<head>`),
   and use it in `forestD()` (bilinear sample, 0–255 → density) instead of the treeline rule when present.
2. **Staged lift opening.** Lifts open on different days (28 Nov to 20 Dec, `season.from` per lift in
   `lifts_official.json`); the app only knows a season per area (plus `alsoOpenUntil`). Needed: honour a per-lift
   `season.from` / `season.to` from `lifts_official.json`.
3. **Live adapter** `skipasslivigno` (keyed by official lift number; `data.json` lifts carry `no`).

## Known gaps

- Lift 26 Olympic Park has no OSM line, so it is not drawn.
- 17 official runs are not in OSM (list in the report). 4 official snow parks have no matching OSM line except the
  Mottolino park pieces.
- Validation runs are outside ±5 %, because the OSM lines do not cover the whole runs (Sponda FIS starts about 280 m
  below the chair top; Centrale stops at 2019 m) or run longer than the official figure (Giorgio Rocca, whose ends match
  the official top and bottom within 6 m). The terrain itself checks out: 60 of 62 lift stations within ±15 m.
- Huts whose research position disagrees with the terrain by more than 30 m: Tea da Borch (+87 m), Tea da Cip e Ciop
  (+57 m), La Tana del Gatto (−38 m). Their coordinates need checking.
- Lift 18 Doss top is 35 m below the official top at the OSM end point; lift 2 Planon top 16 m.
- About 30 OSM buildings at 46.550 N, 10.09–10.11 E (west of the north box, up the Val Federia road) are outside the village boxes, so they are not drawn.

<!-- build_region:start -->
## Build report (build_region.py)

Generated 02 Dec 2026 04:17 UTC by `python3 source/pipeline/build_region.py livigno` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N46_00_E010_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 30 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass.osm.ch/api/interpreter), fetched 2026-12-02 04:17 UTC, OSM data at replication sequence 118885 (this instance reports no date).
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 397 × 260 = 103,220 nodes at 30 m over bbox s 46.495 w 10.05 n 46.565 e 10.205.
- Height range 1790–3039 m. `hm.txt` is Uint16 of (h − 1700) × 10, so it covers 1700–8253 m: no clipping.
- Tree cover by height band (WorldCover): 1700: 0%; 1800: 14%; 1900: 56%; 2000: 56%; 2100: 46%; 2200: 17%; 2300: 2%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%.

### Lifts: official altitudes vs terrain

31 of 32 official lifts drawn from OSM. 60 of 62 stations are within ±15 m of the official altitude; 2 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 30 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
| 1 | Teola Pianoni Bassi | c | 1918 | 1911 (-7) | 2363 | 2357 (-6) |  |
| 2 | Planon | s | 2350 | 2347 (-3) | 2572 | 2556 (-16) | top off > 15 m |
| 3 | Mottolino (HQ Gondola) | g | 1836 | 1829 (-7) | 2402 | 2395 (-7) |  |
| 4 | Valfin Monte della Neve | c | 2228 | 2225 (-3) | 2708 | 2702 (-6) |  |
| 5 | Monte Sponda | c | 2114 | 2112 (-2) | 2574 | 2568 (-6) |  |
| 6 | Easy Lift | s | 2398 | 2392 (-6) | 2447 | 2442 (-5) |  |
| 7 | Yepi Lift | c | 2217 | 2213 (-4) | 2401 | 2392 (-9) |  |
| 8 | Trepalle | c | 2123 | 2119 (-4) | 2453 | 2446 (-7) |  |
| 9 | Palipert | s | 1871 | 1867 (-4) | 1968 | 1978 (+10) |  |
| 10 | Amerikan | s | 1872 | 1869 (-3) | 1976 | 1973 (-3) |  |
| 11 | Carosello 3000 I | g | 1880 | 1878 (-2) | 2234 | 2227 (-7) |  |
| 12 | Carosello 3000 II | g | 2234 | 2227 (-7) | 2750 | 2752 (+2) |  |
| 13 | Baby Lac Salin | c | 2704 | 2699 (-5) | 2754 | 2743 (-11) |  |
| 14 | Federia | c | 2461 | 2456 (-5) | 2755 | 2748 (-7) |  |
| 15 | Blesaccia I | c | 2196 | 2189 (-7) | 2610 | 2606 (-4) |  |
| 16 | Altavista | c | 2325 | 2320 (-5) | 2797 | 2788 (-9) |  |
| 18 | Doss | s | 1882 | 1879 (-3) | 1996 | 1961 (-35) | top off > 15 m |
| 19 | Fontane Vetta | c | 2355 | 2352 (-3) | 2699 | 2693 (-6) |  |
| 20 | Ski School Area | s | 1826 | 1822 (-4) | 1878 | 1876 (-2) |  |
| 21 | Del Sole | s | 1823 | 1820 (-3) | 1877 | 1877 (-0) |  |
| 22 | Pian della Volpe | s | 1823 | 1819 (-4) | 1979 | 1965 (-14) |  |
| 23 | Campo Scuola | c | 1817 | 1815 (-2) | 1921 | 1916 (-5) |  |
| 24 | Mini Lift Scuola | s | 1818 | 1814 (-4) | 1882 | 1878 (-4) |  |
| 25 | Livigno Centro - Tagliede | g | 1817 | 1826 (+9) | 2016 | 2015 (-1) |  |
| 27 | Tagliede - Costaccia | g | 2012 | 2015 (+3) | 2358 | 2355 (-3) |  |
| 28 | Valandrea - Vetta | c | 2358 | 2357 (-1) | 2614 | 2609 (-5) | ride time estimated |
| 30 | Cassana | g | 1817 | 1815 (-2) | 2047 | 2044 (-3) |  |
| 17a | San Rocco (chair) | c | 1884 | 1880 (-4) | 1933 | 1927 (-6) |  |
| 17b | San Rocco (drag) | s | 1884 | 1880 (-4) | 1942 | 1935 (-7) |  |
| 29a | Botarel | c | 1819 | 1816 (-3) | 2042 | 2037 (-5) |  |
| 29b | Valandrea (drag) | s | 1819 | 1816 (-3) | 1894 | 1891 (-3) |  |

Missing from OSM (not drawn): 26 Olympic Park

### Runs

- 179 OSM run ways in the box; 172 kept as run pieces (7 removed as phantoms or duplicates).
- 64 of 81 current official runs matched to OSM; 17 missing from OSM: Verdolin (Mottolino), Amerikan (Village nursery), Delle Streghe (Carosello 3000), Fontana sud (Carosello 3000), Mirko (Carosello 3000), Valle (Carosello 3000), Bob (Village nursery), Puffi (Sitas–Tagliede), Scoiattoli (Sitas–Tagliede), Costaccia (Sitas–Tagliede), Valentina (Sitas–Tagliede), Fontana nord (Sitas–Tagliede), Half Pipe (Sitas–Tagliede), Botarel I (Sitas–Tagliede), Olympic Livigno Snowpark (Mottolino), The Beach – Snowpark (Carosello 3000), The Beach – Kids Cross (Carosello 3000).
- Named OSM runs not on the official list (kept with OSM colour): Bambi, Cervo, Crocifisso, Diagonale Bellavista, Diagonale Rin, Freeride Cross, Genziana, Gipeto, Lepre, Pian Della Vlope 1, Pian Della Volpe 2, Ski Cross, Stambecco, Volpe, Yepi, femminile alta.
- Piste length on the map by kind: B 25.2 km, K 9.9 km, P 3.0 km, R 45.3 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Giorgio Rocca (26) | Mottolino | 1300 | 1424 | +9.5% | 1346 | 445 | 443 | -0.6% | 2360–1915 | 2354–1911 | outside 5% |
| Sponda FIS (16) | Mottolino | 1650 | 1588 | -3.8% | 1529 | 445 | 410 | -7.8% | 2565–2120 | 2528–2118 | outside 5% |
| Centrale | Carosello 3000 | 3380 | 3136 | -7.2% | 3036 | 771 | 718 | -6.8% | — | 2738–2019 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Camanel di Planon | 2360 | 2350 |
| M'Eating Point | 2402 | 2396 |
| Luciano's Alpine Restaurant | 2402 | 2396 |
| Tea al Planel dal Ghet | 1951 | 1924 |
| Ristoro Carosello 3000 | 2750 | 2743 |
| La Stuvetta | 2750 | 2743 |
| Tea da Borch | 1900 | 1987 |
| Tea da Cip e Ciop | 1950 | 2007 |
| Rifugio Costaccia | 2328 | 2355 |
| Berghütte | 2016 | 1999 |
| La Tana del Gatto | 1980 | 1942 |
| Ristoro Scialket | 1860 | 1884 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Livigno – Florin and Forcola | 162 | 60 | 5 | 46.496, 10.112, 46.517, 10.13 |
| Livigno – San Rocco and Saroch | 502 | 259 | 45 | 46.517, 10.113, 46.533, 10.142 |
| Livigno – centre | 557 | 227 | 37 | 46.533, 10.124, 46.547, 10.152 |
| Livigno – north (Pontiglia, Rasia, Li Pont) | 329 | 120 | 16 | 46.547, 10.114, 46.559, 10.152 |
| Trepalle – north | 248 | 74 | 7 | 46.524, 10.162, 46.546, 10.186 |
| Trepalle – south | 101 | 41 | 8 | 46.505, 10.165, 46.524, 10.193 |

### Transport links

59 bus and 28 walk links between lift bottom stations (roads.json). 7 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 68,516 |
| hm.txt | 275,256 |
| osm_towns.json | 251,913 |
| spots.json | 7,113 |
| roads.json | 19,853 |
| patches.json | 366 |
| runs_official.json | 3,818 |
| lifts_official.json | 14,471 |
| forest.txt | 137,628 |

### Mismatch log

- **hut / altitude** (3)
  - Tea da Borch: published 1900 m, terrain 1987 m at its position
  - Tea da Cip e Ciop: published 1950 m, terrain 2007 m at its position
  - La Tana del Gatto: published 1980 m, terrain 1942 m at its position
- **hut / not-placed** (1)
  - Fat Cat: no fixed position (map: false or no lat/lon), left off the map
- **lift / missing-from-osm** (1)
  - official lift 26 Olympic Park has no OSM line: not drawn
- **lift / skipped** (6)
  - OSM 761337672 magic_carpet  (magic carpet: not drawn)
  - OSM 761566112 magic_carpet Tappeto Cassana (magic carpet: not drawn)
  - OSM 1360455738 magic_carpet  (magic carpet: not drawn)
  - OSM 1364682504 magic_carpet  (magic carpet: not drawn)
  - OSM 1365958914 magic_carpet TAPPETO VALANDREA (magic carpet: not drawn)
  - OSM 1502771408 magic_carpet  (magic carpet: not drawn)
- **run / colour** (5)
  - K.L.: OSM B, official R (OSM 49764847)
  - Nera: OSM R, official K (OSM 49774174)
  - Pemonte 2: OSM R, official B (OSM 49774700)
  - Paramountains: OSM B, official K (OSM 761337674)
  - Canalino: OSM R, official K (OSM 761566130)
- **run / missing-from-osm** (17)
  - Mottolino 11 Verdolin (red): on the official list, not in OSM
  - Village nursery  Amerikan (blue): on the official list, not in OSM
  - Carosello 3000  Delle Streghe (black): on the official list, not in OSM
  - Carosello 3000  Fontana sud (red): on the official list, not in OSM
  - Carosello 3000  Mirko (black): on the official list, not in OSM
  - Carosello 3000  Valle (black): on the official list, not in OSM
  - Village nursery  Bob (blue): on the official list, not in OSM
  - Sitas–Tagliede  Puffi (blue): on the official list, not in OSM
  - Sitas–Tagliede  Scoiattoli (blue): on the official list, not in OSM
  - Sitas–Tagliede  Costaccia (red): on the official list, not in OSM
  - Sitas–Tagliede  Valentina (blue): on the official list, not in OSM
  - Sitas–Tagliede  Fontana nord (red): on the official list, not in OSM
  - Sitas–Tagliede  Half Pipe (red): on the official list, not in OSM
  - Sitas–Tagliede  Botarel I (blue): on the official list, not in OSM
  - Mottolino  Olympic Livigno Snowpark (park): on the official list, not in OSM
  - Carosello 3000  The Beach – Snowpark (park): on the official list, not in OSM
  - Carosello 3000  The Beach – Kids Cross (park): on the official list, not in OSM
- **run / name** (3)
  - OSM 761337665 ref 5 'Degli Amant' is official 5 'Degli Amanti': official name used
  - OSM 761337667 ref 5 'Degli Amant' is official 5 'Degli Amanti': official name used
  - OSM 761337680 ref 5 'Degli Amant' is official 5 'Degli Amanti': official name used
- **run / osm-not-official** (18)
  - OSM 49766632 'Diagonale Bellavista' (B, Sitas–Tagliede) is not on the official list: kept with OSM colour
  - OSM 49766658 'Stambecco' (R, Sitas–Tagliede) is not on the official list: kept with OSM colour
  - OSM 49766719 'Lepre' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 49766727 'Crocifisso' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 58413908 'Diagonale Rin' (R, Sitas–Tagliede) is not on the official list: kept with OSM colour
  - OSM 472364198 'Pian Della Volpe 2' (B, Village nursery) is not on the official list: kept with OSM colour
  - OSM 472364201 'Pian Della Vlope 1' (B, Village nursery) is not on the official list: kept with OSM colour
  - OSM 761337655 'Freeride Cross' (R, Mottolino) is not on the official list: kept with OSM colour
  - OSM 761337668 'Yepi' (P, Mottolino) is not on the official list: kept with OSM colour
  - OSM 761566141 'Volpe' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 761566146 'Cervo' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 761566149 'Bambi' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 762432841 'Ski Cross' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 917760040 'Gipeto' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 917760041 'Genziana' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 917760042 'femminile alta' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 1040787480 'Stambecco' (B, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 1207280313 'Pian Della Volpe 2' (B, Village nursery) is not on the official list: kept with OSM colour
- **run / park** (2)
  - OSM 761530478 'Natural Pipe' drawn as part of 'Mottolino Snowpark (Flow Park, Natural Pipe)'
  - OSM 761530509 'Snowpark' drawn as part of 'Mottolino Snowpark (Flow Park, Natural Pipe)'
- **run / removed** (7)
  - OSM 761530490 '' 12 m: duplicate of OSM 49774222 'Degli Amanti'
  - OSM 761337680 'Degli Amant' 10 m: duplicate of OSM 49774222 'Degli Amanti'
  - OSM 761566124 '' 11 m: duplicate of OSM 49766632 'Diagonale Bellavista'
  - OSM 761566137 '' 17 m: duplicate of OSM 761566138 'Femminile'
  - OSM 761566117 '' 15 m: duplicate of OSM 204017641 'Mini Lift'
  - OSM 761566110 '' 26 m: duplicate of OSM 204017638 ''
  - OSM 761337653 '' 17 m: duplicate of OSM 761337656 ''
- **run / variant** (4)
  - Palipert Nord: OSM has one way for Palipert, which stands for it
  - Palipert Sud: OSM has one way for Palipert, which stands for it
  - Polvere destra: OSM has one way for Polvere, which stands for it
  - Polvere sinistra: OSM has one way for Polvere, which stands for it
<!-- build_region:end -->
