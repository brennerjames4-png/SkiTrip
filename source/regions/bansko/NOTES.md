# Bansko: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 08 Dec 2026 14:38 UTC by `python3 source/pipeline/build_region.py bansko` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N41_00_E023_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-08 14:29 UTC, OSM data as of 2026-12-08T14:28:13Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 242 × 268 = 64,856 nodes at 50 m over bbox s 41.735 w 23.375 n 41.855 e 23.52.
- Height range 840–2903 m. `hm.txt` is Uint16 of (h − 500) × 10, so it covers 500–7053 m: no clipping.
- Tree cover by height band (WorldCover): 800: 4%; 900: 15%; 1000: 66%; 1100: 88%; 1200: 99%; 1300: 100%; 1400: 100%; 1500: 99%; 1600: 97%; 1700: 97%; 1800: 96%; 1900: 97%; 2000: 91%; 2100: 82%; 2200: 60%; 2300: 38%; 2400: 20%; 2500: 9%; 2600: 1%; 2700: 0%; 2800: 0%.
- Fast load (`build.json` fastLoad): 7,652 of 15,960 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

19 of 19 official lifts drawn from OSM. 25 of 28 stations are within ±15 m of the official altitude; 3 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Todorka | c | 1725 | 1720 (-5) | 2428 | 2421 (-7) | ride time estimated |
|  | Banderitsa 1 | c | 1604 | 1599 (-5) | 2230 | 2227 (-3) |  |
|  | Shiligarnika | c | 1721 | 1717 (-4) | 2204 | 2199 (-5) |  |
|  | Mosta | c | 1657 | 1633 (-24) | 2207 | 2208 (+1) | base off > 15 m |
|  | Banderitsa 2 | c | 2228 | 2221 (-7) | 2529 | 2521 (-8) |  |
|  | Kolarski | c | 1538 | 1599 (+61) | 1914 | 1908 (-6) | base off > 15 m |
|  | Chalin Valog | c | 1150 | 1156 (+6) | 1475 | 1466 (-9) |  |
|  | Tsarna Mogila | c | 1590 | 1590 (+0) | 2461 | 2461 (-0) | ride time estimated, no official altitude: terrain used |
|  | Plato | c | 2143 | 2140 (-3) | 2518 | 2514 (-4) |  |
|  | Stara kotva | s | 1691 | 1698 (+7) | 1879 | 1894 (+15) |  |
|  | Detska kotva | s | 1731 | 1734 (+3) | 1876 | 1892 (+16) | top off > 15 m |
|  | Vlek Chalin | s | 1135 | 1141 (+6) | 1220 | 1224 (+4) |  |
|  | Baby Drag (Bansko gondola base) | s | 993 | 993 (+0) | 1000 | 1000 (+0) | ride time estimated, no official altitude: terrain used |
|  | Gondola Bansko - Chalin Valog | g | 994 | 993 (-1) | 1467 | 1465 (-2) | ride time estimated |
|  | Panitsa B | s | 1603 | 1601 (-2) | 1653 | 1657 (+4) |  |
|  | Panitsa D | s | 1588 | 1588 (-0) | 1591 | 1591 (+0) | ride time estimated, no official altitude: terrain used |
|  | Panitsa A | s | 1591 | 1591 (-0) | 1598 | 1598 (-0) | ride time estimated, no official altitude: terrain used |
|  | Panitsa C | s | 1598 | 1598 (-0) | 1604 | 1604 (-0) | ride time estimated, no official altitude: terrain used |
|  | Gondola Chalin Valog - Banderishka Poliana | g | 1467 | 1465 (-2) | 1594 | 1595 (+1) | ride time estimated |

### Runs

- 51 OSM run ways in the box; 47 kept as run pieces (4 removed as phantoms or duplicates).
- 19 of 21 current official runs matched to OSM; 2 missing from OSM: Connection with Shiligarnik 1 (Bansko), Tsarna Mogila (Bansko).
- Named OSM runs not on the official list (kept with OSM colour): none.
- Piste length on the map by kind: B 20.3 km, K 2.5 km, R 11.2 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Ski road No. 1 / top-to-town run (17) | Bansko | 16000 | 7910 | -50.6% | 9110 | 1600 | 712 | -55.5% | — | 1705–993 | outside 5% |
| Tomba (9) | Bansko | 2567 | 1790 | -30.3% | 1670 | 925 | 602 | -34.9% | — | 2201–1599 | outside 5% |
| Todorka (6) | Bansko | 1690 | 1226 | -27.5% | 1076 | 470 | 424 | -9.8% | — | 2306–1882 | outside 5% |
| Shiligarnik 1 (5) | Bansko | 2047 | 1922 | -6.1% | 1871 | 487 | 420 | -13.9% | — | 2199–1780 | outside 5% |
| Chalin Valog 2 (15) | Bansko | 1429 | 1407 | -1.5% | 1364 | 310 | 306 | -1.4% | — | 1462–1156 | within 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| VIP Room Club | — | 1599 |
| Bachvite (The Barrels) / Restaurant Buchvite | — | 1597 |
| Shtekite (fast food, The Poles) | — | 1599 |
| Cafe Chajnika | — | 1599 |
| Bla-Bla Restaurant | — | 1717 |
| Kolibata | — | 1113 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Bansko | 3598 | 848 | 87 | 41.822, 23.468, 41.846, 23.505 |

### Transport links

0 bus and 0 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 26,776 |
| hm.txt | 172,952 |
| osm_towns.json | 429,482 |
| spots.json | 5,223 |
| roads.json | 5,997 |
| patches.json | 1,706 |
| runs_official.json | 296 |
| lifts_official.json | 9,571 |
| forest.txt | 86,476 |

### Mismatch log

- **hut / not-placed** (6)
  - 180 degrees Ristorante (180° restaurant & bar): no fixed position (map: false or no lat/lon), left off the map
  - Kozela (fast food): no fixed position (map: false or no lat/lon), left off the map
  - The Goat: no fixed position (map: false or no lat/lon), left off the map
  - Umbrella bars: no fixed position (map: false or no lat/lon), left off the map
  - Peshterite (The Caves): no fixed position (map: false or no lat/lon), left off the map
  - Snow Road bar: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (5)
  - Tsarna Mogila: no official base/top altitude, terrain heights used
  - Baby Drag (Bansko gondola base): no official base/top altitude, terrain heights used
  - Panitsa D: no official base/top altitude, terrain heights used
  - Panitsa A: no official base/top altitude, terrain heights used
  - Panitsa C: no official base/top altitude, terrain heights used
- **lift / skipped** (1)
  - OSM 255966686 magic_carpet Banderischka Polyana (magic carpet: not drawn)
- **run / colour** (5)
  - Chalin Valog 2: OSM K, official R (OSM 28007937)
  - Strazhite: OSM B, official R (OSM 28014230)
  - Chalin Valog 1: OSM B, official R (OSM 28015243)
  - Plato 2: OSM B, official R (OSM 28023326)
  - Chalin Valog 1: OSM K, official R (OSM 911566852)
- **run / missing-from-osm** (2)
  - Bansko 10a Connection with Shiligarnik 1 (blue): on the official list, not in OSM
  - Bansko 14 Tsarna Mogila (red): on the official list, not in OSM
- **run / name** (25)
  - OSM 28007937 ref 15 'Чалин валог 2' is official 15 'Chalin Valog 2': official name used
  - OSM 28013485 ref 1 'Шилигарник 1' is official 1 'Kolarski': official name used
  - OSM 28013751 ref 10 'Шилигарник 2' is official 10 'Shiligarnik 2': official name used
  - OSM 28013754 ref 5a 'Шилигарник 1' is official 5a 'Connection with Shiligarnik 2': official name used
  - OSM 28013756 ref 7 'Старата писта' is official 7 'Stara pista': official name used
  - OSM 28013757 ref 8 'Юлен' is official 8 'Ulen': official name used
  - OSM 28013758 ref 5 'Шилигарник 1' is official 5 'Shiligarnik 1': official name used
  - OSM 28013759 ref 9 'Алберто Томба' is official 9 'Tomba': official name used
  - OSM 28013760 ref 4 'Шилигарник 1' is official 4 'Balkaniada': official name used
  - OSM 28013762 ref 12 'Стражите' is official 12 'Strazhite': official name used
  - OSM 28013764 ref 4a 'Балканиада' is official 4a 'Connection with Todorka': official name used
  - OSM 28013766 ref 5a 'Шилигарник 1' is official 5a 'Connection with Shiligarnik 2': official name used
  - OSM 28013767 ref 4 'Балканиада' is official 4 'Balkaniada': official name used
  - OSM 28013768 ref 4 'Шилигарник 1' is official 4 'Balkaniada': official name used
  - OSM 28014230 ref 12 'Стражите' is official 12 'Strazhite': official name used
  - OSM 28014350 ref 1 'Балканиада' is official 1 'Kolarski': official name used
  - OSM 28014761 ref 6 'Шилигарник 1' is official 6 'Todorka': official name used
  - OSM 28014775 ref 6 'Шилигарник 1' is official 6 'Todorka': official name used
  - OSM 28015025 ref 16 'Чалин валог 1' is official 16 'Chalin Valog 1': official name used
  - OSM 28015243 ref 16 'Чалин валог 1' is official 16 'Chalin Valog 1': official name used
  - OSM 28023313 ref 3 'Плато 1' is official 3 'Plato 1': official name used
  - OSM 28023326 ref 11 'Плато 2' is official 11 'Plato 2': official name used
  - OSM 911566851 ref 15 'Чалин валог 2' is official 15 'Chalin Valog 2': official name used
  - OSM 911566852 ref 16 'Чалин валог 1' is official 16 'Chalin Valog 1': official name used
  - OSM 1357212485 ref 2 'Banderitza' is official 2 'Banderitsa': official name used
- **run / named** (21)
  - OSM 28007931 'Ски път' is 'Ski road No. 2' (patches.json nameRuns: OSM "Ски път" ref 2 (novice, 2.3 km, Mosta bottom to the Chalin Valog mid-station); OSM re…)
  - OSM 28013487 'Алберто Томба' is 'Tomba's sleeve' (patches.json nameRuns: OSM "Алберто Томба" ref 9а: the 9a is typed with a Cyrillic a, so the ref does not match t…)
  - OSM 28015241 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 28022048 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 28022050 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 28022475 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 72664157 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 472694162 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 605934726 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 605934727 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384550 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384553 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384554 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384558 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384559 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 945029794 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 945029795 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 945029796 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 1149307771 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 1357208430 '' is 'Kolarski' (patches.json nameRuns: unnamed OSM piece from the Kolarski chair top down to where OSM ref 1 (Kolarski) continues…)
  - OSM 1590029476 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
- **run / removed** (4)
  - OSM 28016351 '' 20 m: unnamed 22 m stub at the Kolarski chair top: not a run
  - OSM 1357208429 '' 20 m: unnamed 22 m stub at the Kolarski chair top: not a run
  - OSM 28022475 '' 9 m: duplicate of OSM 718384558 'Ski road No. 1'
  - OSM 718384553 '' 11 m: duplicate of OSM 718384554 'Ski road No. 1'
- **run / skiroad-added** (1)
  - 7 member ways of OSM relation 12734496 (route ref 1 = Ski road No. 1) have no piste:type in OSM: drawn as pieces of the ski road (build.py)
- **spot / not-placed** (20)
  - Happy End
  - Tipsy 360 Après Ski Bar
  - Hub 360 (Bar 360)
  - Queen's Pub
  - Morris Bar
  - Contrabar
  - Night Bar Base Camp
  - Piano Bar Sing Sing
  - Jack's House
  - Flash Club
  - Oxygen Club
  - Platinum Casino
  - Mehana Byrdareva
  - Mehana Hadji Georgi
  - Mehana Dedo Tase
  - Dumanova Tavern
  - Tavern Banski Aiduti
  - Tavern Staria Komita
  - Ginger Bar & Diner
  - Smokey Mountain Bar & Grill
<!-- build_region:end -->
