# Sölden (Gaislachkogl, Giggijoch with Hochsölden, Rettenbach and Tiefenbach glaciers): region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 21:15 UTC by `python3 source/pipeline/build_region.py soelden` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N46_00_E010_00_DEM, Copernicus_DSM_COG_10_N46_00_E011_00_DEM, Copernicus_DSM_COG_10_N47_00_E010_00_DEM, Copernicus_DSM_COG_10_N47_00_E011_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 16:42 UTC, OSM data as of 2026-12-07T16:40:36Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 206 × 201 = 41,406 nodes at 50 m over bbox s 46.905 w 10.9 n 46.995 e 11.035.
- Height range 1321–3320 m. `hm.txt` is Uint16 of (h − 1000) × 10, so it covers 1000–7553 m: no clipping.
- Tree cover by height band (WorldCover): 1300: 21%; 1400: 53%; 1500: 82%; 1600: 92%; 1700: 93%; 1800: 89%; 1900: 78%; 2000: 56%; 2100: 18%; 2200: 4%; 2300: 1%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%.
- Fast load (`build.json` fastLoad): 2,506 of 10,200 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

30 of 31 official lifts drawn from OSM. 54 of 60 stations are within ±15 m of the official altitude; 5 lifts have a station further off. 1 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Hainbachkar | c | 2279 | 2278 (-1) | 2573 | 2560 (-13) |  |
|  | Silberbrünnl | c | 2278 | 2279 (+1) | 2668 | 2659 (-9) |  |
|  | Giggijoch | c | 2282 | 2281 (-1) | 2597 | 2583 (-14) |  |
|  | Roßkirplbahn | c | 2287 | 2284 (-3) | 2744 | 2733 (-11) |  |
|  | Langegg | c | 1911 | 1903 (-8) | 2663 | 2650 (-13) |  |
|  | Tiefenbachbahn | g | 2795 | 2794 (-1) | 3249 | 3237 (-12) |  |
|  | Seiterkarbahn | c | 2795 | 2794 (-1) | 3051 | 3042 (-9) |  |
|  | Schwarze Schneid Bahn I | g | 2673 | 2673 (+0) | 2990 | 2976 (-14) |  |
|  | Karleskogl | s | 2991 | 2984 (-7) | 3248 | 3257 (+9) |  |
|  | Giggijochbahn | g | 1362 | 1351 (-11) | 2283 | 2273 (-10) |  |
|  | Seiterjöchl | s | 2645 | 2639 (-6) | 3047 | 3047 (-0) |  |
|  | Gletscherexpress | g | 2672 | 2666 (-6) | 2756 | 2742 (-14) | reversed in OSM |
|  | Schwarzkogl | c | 2573 | 2572 (-1) | 2964 | 2959 (-5) |  |
|  | Einzeiger | c | 2505 | 2492 (-13) | 2766 | 2756 (-10) |  |
|  | Seekogl | c | 2504 | 2496 (-8) | 2666 | 2653 (-13) |  |
|  | Stabele | c | 1960 | 1963 (+3) | 2398 | 2393 (-5) |  |
|  | Gratl | c | 2130 | 2126 (-4) | 2534 | 2521 (-13) |  |
|  | Gaislachkoglbahn I | g | 1363 | 1362 (-1) | 2175 | 2171 (-4) |  |
|  | Wasserkar | c | 1854 | 1852 (-2) | 2429 | 2423 (-6) |  |
|  | Heidebahn | c | 1952 | 1951 (-1) | 2427 | 2417 (-10) |  |
|  | Gaislachalm | s | 2100 | 1955 (-145) | 2269 | 2121 (-148) | base off > 15 m, top off > 15 m |
|  | Gaislachkoglbahn II | g | 2174 | 2166 (-8) | 3040 | 3027 (-13) |  |
|  | Mutkogl | s | 2992 | 3020 (+28) | 3184 | 3198 (+14) | base off > 15 m |
|  | Minilift Tiefenbach | s | 2783 | 2786 (+3) | 2848 | 2841 (-7) |  |
|  | Schwarze Schneid Bahn II | g | 2990 | 2976 (-14) | 3250 | 3243 (-7) |  |
|  | Mini Giggijoch | m | 2284 | 2272 (-12) | 2306 | 2310 (+4) |  |
|  | Zentrum Shuttle | g | 1350 | 1369 (+19) | 1457 | 1454 (-3) | base off > 15 m |
|  | Innerwald I | s | 1470 | 1463 (-7) | 1540 | 1580 (+40) | top off > 15 m |
|  | Innerwald II | s | 1470 | 1464 (-6) | 1590 | 1544 (-46) | top off > 15 m |
|  | Rotkoglbahn | g | 1938 | 1930 (-8) | 2291 | 2285 (-6) |  |

Missing from OSM (not drawn): Gletscherband

### Runs

- 193 OSM run ways in the box; 183 kept as run pieces (10 removed as phantoms or duplicates).
- 52 of 57 current official runs matched to OSM; 5 missing from OSM: Piste 5a (Gaislachkogl), Skiroute 60 (Gaislachkogl), Skiroute 63 (Gaislachkogl), Piste 21a (Giggijoch), Piste 22a (Giggijoch).
- Named OSM runs not on the official list (kept with OSM colour): 35, 6 / 3b, 7b, 8 / 10, AREA 47 Snowpark Sölden, Abfahrt zur Pension Waldesruh, Carvin, Funslope, Mini.
- Piste length on the map by kind: B 58.0 km, K 11.4 km, P 1.9 km, R 27.6 km, U 10.5 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Piste 31 (Rettenbach World Cup slope) (31) | Glacier | 1198 | 1083 | -9.6% | 1252 | 370 | 314 | -15.2% | 3040–2670 | 2986–2673 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| ice Q | 3048 | 3030 |
| Falcon (à la carte) and Falcon Market restaurant | 2174 | 2171 |
| Wirtshaus am Giggijoch | 2282 | 2283 |
| Gampe Thaya | 2000 | 2001 |
| Gampe Alm | 2000 | 1997 |
| Eugen's Obstlerhütte | 1950 | 1959 |
| Hühnersteign (Annemarie's Hühnersteign) | 2012 | 2018 |
| Gaislach Alm (Alpengasthof Gaislach Alm) | 2040 | 1971 |
| Löple Alm | 1970 | 1974 |
| Heidealm | 2130 | 2124 |
| Alpengasthof Sonneck | — | 1949 |
| Rotkogelhütte | 2666 | 2656 |
| s'Stabele Schirmbar | — | 1953 |
| Panorama Alm | — | 1529 |
| Sonnblick (Hochsölden) | — | 2087 |
| Rettenbach Market Restaurant (Gletscher Arena) | — | 2667 |
| Tiefenbach Glacier Restaurant | — | 2796 |
| s'Finale | — | 1461 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Sölden | 877 | 422 | 53 | 46.955, 10.995, 46.98, 11.03 |
| Hochsölden | 57 | 8 | 1 | 46.973, 10.975, 46.981, 10.995 |

### Transport links

1 bus and 8 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 86,747 |
| hm.txt | 110,416 |
| osm_towns.json | 164,009 |
| spots.json | 9,805 |
| roads.json | 9,553 |
| patches.json | 681 |
| runs_official.json | 3,224 |
| lifts_official.json | 14,075 |
| forest.txt | 55,208 |

### Mismatch log

- **hut / altitude** (1)
  - Gaislach Alm (Alpengasthof Gaislach Alm): published 2040 m, terrain 1971 m at its position
- **hut / not-placed** (3)
  - Panorama self-service restaurant (Giggijoch): no fixed position (map: false or no lat/lon), left off the map
  - Restaurant Schwarzkogl: no fixed position (map: false or no lat/lon), left off the map
  - Restaurant Gletschertisch: no fixed position (map: false or no lat/lon), left off the map
- **lift / added** (1)
  - OSM way 197790814 Zentrum Shuttle (railway=funicular) drawn as a funicular lift (build.py FUNI)
- **lift / joined** (1)
  - OSM 1547800361 + 30247801: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (1)
  - official lift Gletscherband has no OSM line: not drawn
- **lift / osm-not-official** (7)
  - OSM 645353729 proposed '(Projekt) Fernerkogelbahn I' not in the official list: left out
  - OSM 645353730 proposed '(Projekt) Grabkogelbahn' not in the official list: left out
  - OSM 777486420 proposed '(Projekt) Fernerkogelbahn II' not in the official list: left out
  - OSM 777486421 proposed '(Projekt) Fernerkogelbahn III' not in the official list: left out
  - OSM 777561186 rope_tow '' not in the official list: left out
  - OSM 819729188 explosive 'Hundskopf' not in the official list: left out
  - OSM 819729191 explosive 'Karleskogel' not in the official list: left out
- **lift / skipped** (6)
  - OSM 448535312 magic_carpet  (magic carpet: not drawn)
  - OSM 448535313 magic_carpet  (magic carpet: not drawn)
  - OSM 448535315 magic_carpet  (magic carpet: not drawn)
  - OSM 705220570 magic_carpet  (magic carpet: not drawn)
  - OSM 705220571 magic_carpet  (magic carpet: not drawn)
  - OSM 978725447 magic_carpet Gletscherband (magic carpet: not drawn)
- **lift / type** (1)
  - Mini Giggijoch: OSM platter, official carpet: official kept
- **run / area** (24)
  - OSM 49730416 'Gaislachalm' sits by a Sölden lift; official sub-area Gaislachkogl used
  - OSM 49730417 '2' sits by a Sölden lift; official sub-area Gaislachkogl used
  - OSM 92968071 '30' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 317837036 'Gaislachalm' sits by a Sölden lift; official sub-area Gaislachkogl used
  - OSM 317891880 'Gaislachalm' sits by a Sölden lift; official sub-area Gaislachkogl used
  - OSM 317891881 'Gaislachalm' sits by a Sölden lift; official sub-area Gaislachkogl used
  - OSM 372224888 '13' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 432852844 '2' sits by a Sölden lift; official sub-area Gaislachkogl used
  - OSM 432852849 'Gaislachalm' sits by a Sölden lift; official sub-area Gaislachkogl used
  - OSM 441211399 '24' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 441747777 '18' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 441747778 '23' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 441747780 '13' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 441747782 '15' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 441747783 '13' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 441777512 '19' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 451876071 '15' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 518367951 '30' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 520824061 '13' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 1421304464 '22' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 1576731369 'Skiroute 81' sits by a Sölden glaciers lift; official sub-area Glacier used
  - OSM 1576732232 'Skiroute 73' sits by a Sölden lift; official sub-area Giggijoch used
  - OSM 1576733792 'Skiroute 65' sits by a Sölden lift; official sub-area Gaislachkogl used
  - OSM 1576735065 'Skiroute 64' sits by a Sölden lift; official sub-area Gaislachkogl used
- **run / clipped** (2)
  - OSM 23510278 'Notwegabfahrt' runs past the terrain box: clipped
  - OSM 411503401 'Ötztal' runs past the terrain box: clipped
- **run / colour** (7)
  - Skirouten Gaislachalm: OSM R, official U (OSM 317891880)
  - Skirouten Gaislachalm: OSM R, official U (OSM 317891881)
  - Piste 1: OSM B, official R (OSM 432852850)
  - Piste 22: OSM K, official R (OSM 441777518)
  - Piste 9: OSM K, official B (OSM 1042031110)
  - Piste 22: OSM K, official R (OSM 1241398891)
  - Skiroute 61: OSM K, official U (OSM 1315020998)
- **run / connector** (1)
  - the end of Piste 21 in the village (Dorfstrasse) to the Zentrum Shuttle base: 352 m straight line added so the spots beside it can start a route (build.py CONNECT, stopgap)
- **run / missing-from-osm** (5)
  - Gaislachkogl 5a Piste 5a (red): on the official list, not in OSM
  - Gaislachkogl 60 Skiroute 60 (ski route): on the official list, not in OSM
  - Gaislachkogl 63 Skiroute 63 (ski route): on the official list, not in OSM
  - Giggijoch 21a Piste 21a (red): on the official list, not in OSM
  - Giggijoch 22a Piste 22a (black): on the official list, not in OSM
- **run / name** (10)
  - OSM 41749537 ref 38 'Gletscher Skitunnel' is official 38 'Piste 38': official name used
  - OSM 103342578 ref 21 '21a' is official 21 'Piste 21': official name used
  - OSM 148203310 ref 11 '12' is official 11 'Piste 11': official name used
  - OSM 432852850 ref 1 '2' is official 1 'Piste 1': official name used
  - OSM 441777518 ref 22 '22a' is official 22 'Piste 22': official name used
  - OSM 520824056 ref 11 '12' is official 11 'Piste 11': official name used
  - OSM 879277527 ref 3a '3b' is official 3a 'Piste 3a': official name used
  - OSM 1179785877 ref 1a 'Rotes Kar' is official 1a 'Piste 1a': official name used
  - OSM 1241398890 ref 21 '22' is official 21 'Piste 21': official name used
  - OSM 1576733791 ref 21 '22' is official 21 'Piste 21': official name used
- **run / osm-not-official** (17)
  - OSM 23510278 'Notwegabfahrt' (R, Sölden glaciers) is not on the official list: kept with OSM colour
  - OSM 197171969 'Mini' (B, Sölden) is not on the official list: kept with OSM colour
  - OSM 316788724 '8 / 10' (B, Sölden) is not on the official list: kept with OSM colour
  - OSM 317521026 'AREA 47 Snowpark Sölden' (P, Sölden) is not on the official list: kept with OSM colour
  - OSM 317835911 '6 / 3b' (B, Sölden) is not on the official list: kept with OSM colour
  - OSM 411503401 'Ötztal' (U, Sölden) is not on the official list: kept with OSM colour
  - OSM 440323831 '35' (B, Sölden glaciers) is not on the official list: kept with OSM colour
  - OSM 448535310 'AREA 47 Snowpark Sölden' (P, Sölden) is not on the official list: kept with OSM colour
  - OSM 777524525 'Carvin' (P, Sölden) is not on the official list: kept with OSM colour
  - OSM 777524526 'Flug' (P, Sölden) is not on the official list: kept with OSM colour
  - OSM 1090332420 'Abfahrt zur Pension Waldesruh' (B, Sölden) is not on the official list: kept with OSM colour
  - OSM 1179539285 '7b' (R, Sölden) is not on the official list: kept with OSM colour
  - OSM 1179785872 'Funslope' (B, Sölden) is not on the official list: kept with OSM colour
  - OSM 1179785873 'Funslope' (B, Sölden) is not on the official list: kept with OSM colour
  - OSM 1179785874 'Funslope' (B, Sölden) is not on the official list: kept with OSM colour
  - OSM 1179785875 'Funslope' (B, Sölden) is not on the official list: kept with OSM colour
  - OSM 1179785876 'Funslope' (B, Sölden) is not on the official list: kept with OSM colour
- **run / removed** (10)
  - OSM 23510278 'Notwegabfahrt' 588 m: OSM 'Notwegabfahrt' (emergency descent route, 6.2 km): not on the operator's run list and not a public run
  - OSM 411503401 'Ötztal' 1552 m: OSM 'Ötztal' (piste:difficulty freeride, 10.4 km): a freeride itinerary, not on the operator's run list; kept out of the map and the route graph
  - OSM 777524526 'Flug' 94 m: OSM 'Flug' (203 m snow-park line, no difficulty): not on the list, joined to no run (graph island)
  - OSM 1179785876 'Funslope' 7 m: duplicate of OSM 1179785875 'Funslope'
  - OSM 698592889 '30' 12 m: duplicate of OSM 698592888 'Piste 30'
  - OSM 698592887 '30' 10 m: duplicate of OSM 698592888 'Piste 30'
  - OSM 1241398895 '21' 47 m: duplicate of OSM 1241398890 'Piste 21'
  - OSM 1179785873 'Funslope' 10 m: duplicate of OSM 1179785872 'Funslope'
  - OSM 1241398894 '21' 14 m: duplicate of OSM 1241398892 'Piste 21'
  - OSM 1582515026 '19' 14 m: duplicate of OSM 1584455498 ''
- **spot / not-placed** (2)
  - Rodelhütte
  - Feinspitz (Das Central)
<!-- build_region:end -->


## Builder notes (Area Builder F, round 1, 7 Dec 2026)

### Sources
- Runs, lifts, huts, spots, buses, live page: the research files in `research/` (E1-E6, 7 Dec 2026; every row has its URL there). Lift altitudes, lengths, seats and ride times are skiresort.com (aggregator) and stay `confirm`.
- **Operator's live page** (one GET, 7 Dec 2026, `research/live_sample.json`): the lift titles are the lift `live_id` / data.json `id`; the three operator groups (Gaislachkogl 10, Giggijoch 12, Glacier 9) are the sub-areas; per-lift hours and last descents come from it (today's hours, `confirm`, stated in every lift's note).
- Seasons (operator news page): whole area 6 Nov 2026 - 18 Apr 2027, glacier lifts 9 Oct 2026 - 2 May 2027, Gaislachkoglbahn I and II from 12 Nov. Two `areas` carry the two windows (`Sölden`, `Sölden glaciers`); every lift also has its own `season`.
- Map: OSM via Overpass (overpass-api.de, data of 7 Dec 2026 16:40 UTC), terrain GLO-30 (map) and BEV ALS-DGM 1 m (`run_facts.json`, `slope.json`, all 183 runs `bev-als-dtm`), WorldCover. BEV attribution line (from `TERRAIN.md`, wording `confirm`) is in `region.json` `dataNotes` (help text) together with the OSM/ODbL and GLO-30 lines.
- Avalanche polygons: EAWS micro-regions AT-07 (CC0), `https://gitlab.com/eaws/eaws-regions/-/raw/master/public/micro-regions/AT-07_micro-regions.geojson.json` (the E5 copy was used).

### Decisions
1. **Names:** the operator publishes numbers only. Runs are `Piste <no>` / `Skiroute <no>` (our labels, `name_note` on each row); OSM names the pistes by the bare number, so `osm_names` carries the number and the shared alias match works.
2. **Piste 19 appears twice** on the operator's list (two sections): the second row is `status: same_as:19` (folded; both lengths 2600 + 1100 m are on the rows); the live parser keeps both rows (group + order key, first takes the OR of the two states).
3. **Lift fixes (area-local, shared code untouched):** `prep_research.py` sets `osm_id` where OSM's name differs (Schwarze Schneid I/II, Seiterkar, Langegg, Mini Tiefenbach, Minilift Giggijoch), maps research type letters (`d` drag -> `s`, `f` funicular -> `g`, as Paradiski/Zermatt); `build.py` CHAIN joins the two OSM gondola sections of the Rotkoglbahn (C38) and FUNI adds the **Zentrum Shuttle** funicular (OSM `railway=funicular` way 197790814, ref B20, Dorfstrasse 1350 m to Unterwaldstrasse 1457 m), which `build_lifts` would not read (no aerialway tag). Result: 30 of 31 lifts drawn; the Gletscherband magic carpet is not drawn (as every magic carpet).
4. **Gletscherexpress is ridden both ways** (`rideDown`, `confirm`): the research calls it the connection between the winter area and the glacier, it rises only 84 m by the aggregator's altitudes (the research itself says the top "may be wrong") and its top sits at the Einzeiger top; without it the router found no way from Sölden to any glacier lift (20 of 136 lift routes failed, now 1).
5. **Green/novice:** Austria has no green; the operator's list is blue/red/black/ski route only. The one OSM `novice` piece ("Mini", 205 m by the Mini Giggijoch) is drawn blue (AT scheme), as intended (`tests/areas/soelden.test.mjs`).
6. **Removed from the map** (`patches.json`, reasons there): Notwegabfahrt (emergency route, 6.2 km), the OSM freeride line "Ötztal" (10.4 km), the snow-park line "Flug" (island). Kept unofficial OSM pieces keep their OSM colour.
7. **Glacier link:** the 200 m ski tunnel between the glaciers is in OSM (piste way 41749537, ref 38, "Gletscher Skitunnel"), drawn as part of Piste 38: no connector was needed. The toll glacier road is not a lift and is not drawn.
8. **Hut/spot positions:** 18 of 21 huts and 37 of 39 spots were placed on OSM venues matched by name (one Overpass query, `coord_source` says which OSM object, `confirm`, not official pins). Not placed (no OSM venue of that name): Panorama self-service restaurant (Giggijoch), Restaurant Schwarzkogl, Restaurant Gletschertisch (huts), Rodelhütte, Feinspitz (spots). Hut sub-area = group of the nearest lift. Gaislach Alm's published 2040 m is 69 m above the terrain at its OSM position (the same aggregator offset as the Gaislachalm lift, below).
9. **Bus:** `transport.json` `lift_access` was rewritten to one row per lift with line refs the router can find (`60`, `60b`, `52/57`, `53`..`56`), bay letters merged, `stop: ""` instead of `null` (the shared guard at `places.py:132` would crash). Link: **Gaislachkoglbahn I - Giggijochbahn by line 60, 600 s** (ride from the sheet + half the 10-minute headway; the valley stations are 1.4 km apart); 8 walk links join the Zentrum Shuttle, Innerwald I and II (and the two valley gondolas) to each other. 149 of 180 stop rows got an OSM position by name (`coord_source`). Hochsölden has OSM bus stops ("Hochsölden (Hotel Schöne Aussicht)", "Kapelle Hochsölden") on no sheet we read: the Rotkoglbahn is in `lift_access` for walk links only. **Unpublished, not invented:** glacier skibus stops and times (no winter sheet; summer line 70 only), valley line 320 winter sheet, Innerwald shuttle after 12 Dec, the Dorfbus end date (4 or 10 Apr).
10. **Live adapter:** on `aust/shared`, commit `2ca1317` (parser `LiveParsers.soelden`, adapter `soelden` listed last in `LIVE_ADAPTERS`, real fixture `tests/live/fixtures/soelden_status.html`, `tests/live/soelden.test.mjs` 6 pass). Lifts by title, slopes by name + number; hours per lift. Policy A3: every 10 min between 08:00 and 17:00 is all that is useful (page updates daily from 08:00). `db/sync_live_parsers.mjs` not run, `db/api` untouched.

### Avalanche proof (`checks/avalanche_proof.py`, `checks/avalanche_proof.txt`)
`{source: "euregio", regionIds: ["AT-07-20"]}`. Point in polygon with the real OSM lift end nodes of the 30 drawn lifts (+ the second Rotkogl section and the funicular, 62 end points) and every node of the 235 OSM piste ways kept in the box (5190 nodes): **all in `AT-07-20` (Weißkugel Group)**, none in another region. Closest approach to another region: Gaislachkoglbahn I base 91 m, Giggijochbahn base 121 m (the village edge touches `AT-07-22` Stubai Alps Central), Innerwald 435 m; nothing else is nearer than 785 m. One id is enough; `AT-07-22` could be added for the village edge only (not done).

### Size, checks
- **Drawn: 109.1 km of piste** (105.2 km named, as the trip finder counts it; B 57.6, R 27.6, K 11.4, U 10.5, P 1.9) against the operator's **144-147 km** (141.5-146 on aggregators): the map holds about 75% of the claimed km. The list's own lengths sum to 137.4 km with overlapping valley-run rows. The gap is OSM coverage and counting: Piste 13 is 6.6 km in OSM against a listed 10.8 km, 5 official runs have no OSM line (5a, 21a, 22a, ski routes 60 and 63), and the operator counts ski routes. Not forced.
- **World Cup slope (1198 m, 370 m drop, 3040 to 2670 m):** no piste number is published; the only OSM run that ends at 2670 m on the Rettenbach glacier under the Schwarze Schneid lifts is **Piste 31** (black), so the check row uses it (`confirm`). Model length 1083 m (-9.6%), pieces summed 1252 m (+4.5%), drop 314 m (-15.2%), top 2986 m. Outside 5%, for a known reason: the OSM line starts at the Schwarze Schneid I top (2990 m), the race start is about 50 m higher. The other five research validation rows are dropped with reasons (`validation_runs_dropped`): list lengths are rounded to 100 m and the valley-run rows combine several pistes.
- **Lift stations vs terrain:** 54 of 60 stations within 15 m. Off: Gaislachalm both ends -145 m (aggregator altitudes 2100-2269 m against 1955-2121 m at the OSM line; Gaislach Alm hut shows the same offset), Mutkogl base +28 m, Innerwald I top +40 m and Innerwald II top -46 m (the two T-bars look swapped between OSM and the aggregator). All `confirm_fields`.
- **Routing** (`checks/route_check.py`, results in `checks/route_check_result.txt`, Fri 15 Jan 2027 11:30, after the last build): 352 of 370 routes found (town to every place and back, every town to every town, key journeys). Key journeys all found: Sölden to the top of Gaislachkoglbahn II 23 min, to the Tiefenbachbahn top 1 h 11 (Giggijochbahn, Silberbrünnl, Einzeiger, Gletscherexpress, Schwarze Schneid I and II, Tiefenbachbahn), Hochsölden both ways. 18 fail: Sölden to the bottom of the Seiterjöchl T-bar (reached only from above), and **17 town bars (and Sonnblick in Hochsölden) that cannot start a route to the town** (the same defect as Kitzbühel's bars: a spot binds to a dead-end valley run end; shared-code request below; the reverse direction town to bar works). `graph_gaps.py`: one connected network.
- **Ski day lap** (`checks/skiday_lap.mjs`): PASS (2 lifts, 2 runs "Piste 19 (19)", "Piste 15 (15)", village stop).
- `node --test tests/areas/soelden.test.mjs`: 8 pass. `tests/live/soelden.test.mjs` (on `aust/shared`): 6 pass. Known failures unchanged (`pg` not installed: catalogue, daily).

### Section 2 checklist (evidence)
| Box | State |
|---|---|
| Map, terrain, runs, lifts | built: 183 run pieces (52 of 57 current official runs matched, 58 on the list incl. the folded Piste 19), 30 of 31 lifts; `data.json`, `hm.txt`, `forest.txt` |
| `run_facts.json`, `slope.json` | done, BEV 1 m for all 183 runs (Piste 32 has one piece drawn uphill by OSM) |
| Towns, places | Sölden and Hochsölden; 18 huts, 37 spots; seed 57 places (`db/seed_soelden.sql`, 4 `on conflict`, not applied) |
| Weather | `weather.points` 10 (OSM lift nodes, altitudes aggregator, `confirm`), `model` best_match |
| Avalanche | `euregio` `AT-07-20`, proved |
| Live | adapter `2ca1317` on `aust/shared`; `region.json` `live` points at it; owner A3 |
| Bus links | line 60 + feeder lines in `transport.json`, 1 bus + 8 walk links in `roads.json` |
| Trip finder card | two booking towns with desc, level split, Booking.com/Airbnb queries; tripPrice 170 +/- 60 EUR `confirm` |
| Day Planner, Advanced Plus | opened in the assembled page in round 2 (see Round 2) |
| Screenshots | round 2: `docs/areas-austria-italy/screens/soelden/{overview,runcard,advplus}.png` |
| Tests | `tests/areas/soelden.test.mjs` (9 pass after round 2) |

### Gaps
1. Size 109 km vs 144-147 km (above). 2. Names are our `Piste n` labels. 3. Hours are today's, not a season table. 4. Glacier skibus, valley bus 320 winter, Hochsölden bus: unpublished. 5. 3 huts and 2 spots not drawn (no OSM venue). 6. WC slope identification by position (confirm). 7. 17 town bars and Sonnblick cannot start a route home (shared-code request). 8. Camera, `skirt` and `hBase` set from box size, not tuned in a browser. 9. Gletscherexpress altitudes (the research says the top may be wrong).

## Round 2 (Area Builder F, 7 Dec 2026): screenshots, routes, World Cup slope, altitudes, stopgap, tests

- **Merge:** `release/areas-austria-italy` (bd65e6e) was already in the branch ("Already up to date").
- **Screenshots** (iPhone 390x844; `assemble.py` for a local catalogue, then `git checkout source/app/index.html`; `shot.py` copied to a scratch file for port 8701; `QUERY='?region=soelden&dev=1&cond=soelden-calm'`, fixture `tests/conditions/fixtures/soelden-calm.json` = a copy of `mayrhofen-calm.json`, the real Euregio bulletins of 6/7 Dec 2026 with AT-07-20 in exactly one bulletin). Looked at each image:
  - **Overview.** First shot (tx/tz 0, r 16000, rPhone 30000, th -0.45): the box looked small, off centre, and the ski area (a 7 km x 5.6 km strip from Sölden village, north-east, to the Rettenbach and Tiefenbach glaciers, south-west) sat diagonally with empty corners. Fixed in `region.json` `camera`: tx -400, tz 300, r 11500, rPhone 20000, th -0.8 (turns the strip to run up the screen; skirt and hBase left as they were, they looked right). Now the village (Sölden label, orange ski routes, wooded east flank), Gigijoch, Gratl, Schwarzkogel, Äußere and Innere Schwarze Schneide, purple lifts, black / blue / red runs all fill the screen; desktop (1280x800) checked too. Kept: `docs/areas-austria-italy/screens/soelden/overview.png`.
  - **Run card** "31 · Piste 31": Black · difficult · Glacier, "about 0.7 mi long" (the official 1198 m from the list), "about 1,050 ft drop" (320 m, measured on BEV), 29% average and 64% steepest on survey terrain data, "Part sun right now". Kept: `runcard.png`.
  - **Hut card** ice Q: "Gaislachkogl · 10,000 ft" (3048 m), the two opening windows and the dinner dates, phone, Directions / Add as stop / Add to plan / Start here / Save place. Not kept as a PNG.
  - **Day Planner** ("Your day", Classic, Intermediate, Fri 15 Jan, start 09:00): 33 mi skiing, 24,341 ft down, 18 lift rides, skiing 2 h 46, lunch 60 min at s'Finale 12:23, coffee break 15 min at s'Stabele Schirmbar 15:05, finish at the bottom of Gratl 15:31 (29 min before the finish time), every lift boarded at least 40 min before its last ride; steps and times read sensibly (lift ride, ski, walk or skate where a lift base is a short walk away). Observation for the Verifier: the Intermediate plan stays on the village side (Gratl, Gaislachkoglbahn I, Stabele, Innerwald, Zentrum Shuttle) and repeats the same laps; it does not go to Giggijoch, Hochsölden or the glaciers. Dev banner "TEST BULLETIN (dev fixture soelden-calm)". Not kept as a PNG (the cap is 3).
  - **Advanced Plus brief** ("Off-piste conditions", rider set to Advanced Plus with the rules accepted): "Conditions look mostly favourable according to Avalanche Warning Service of the Province of Tyrol's bulletin: avalanche danger 2 (moderate)", the Euregio bulletin for **Weißkugel Group** (AT-07-20), issued Sun 6 Dec 17:00, danger 2 above 8,530 ft and 1 below, problem "persistent weak layers" N, NE, E, W, NW above 8,530 ft, tendency steady, credit line with the service's name and "CC BY 4.0", the "Slope angle and aspect on the map" switch, the resort's marked ski routes (Skiroute 61, 62, 64, 65, 70, 71, 72, 73, 80, 81 and the Gaislachalm routes), the transceiver / shovel / probe line. Kept: `advplus.png`.
  - **Console:** no page errors. The only message is a 404 for the dev weather fixture `tests/conditions/fixtures/wx/soelden-calm.json` (none exists for this area, so the map says "Weather unavailable"; not an app error). With the `aust/shared` page (scratch copy, see Tests) the `live` entry is read: adapter `soelden`, the status page URL, credit and `minItems 25` are present, nothing is logged.
- **Route checks** (`checks/route_check.py`, now on port 8701; results `checks/route_check_result.txt` and `checks/route_check_key_times.txt`). Full area (`--all --lifts --towns`, 11:30): **492 of 496 found** (round 1: 352 of 370). The 4 failures are 3 places: Sölden to the **Bottom of Seiterjöchl** (listed twice by the two flags; the T-bar bottom can only be reached from above, no run or lift ends at it) and **Sonnblick** in Hochsölden (hut and town spot; see below). Key journeys (22) at **08:00, 11:30 and 17:30: 22 of 22 each**, none failing. Times at 11:30 / 08:00: village to the top of Schwarze Schneid II (Rettenbach glacier) 56 min / 1 h 10 (Giggijochbahn, Silberbrünnl, Einzeiger, Gletscherexpress downhill, Schwarze Schneid I, II); village to the top of Tiefenbachbahn 1 h 11 / 1 h 25 (the same, then Pistes 32, 41, 36 and the Tiefenbachbahn); the way back from Tiefenbach 36 min / 1 h 31 (Seiterkarbahn); Hochsölden to the village 18 min / 1 h 03 (Rotkoglbahn: it opens at 08:45, the Giggijochbahn at 08:00; the router waits for the opening); village to Hochsölden 26 min both times (Giggijochbahn and a walk); Gaislachkogl top to Giggijoch top 27 min and back 28 min. At 17:30 every lift is shut and the router finds the way but shows "There is no open way". **Ski tunnel:** it is in the graph (Piste 38, OSM way 41749537 is `piste:oneway=yes`, Rettenbach to Tiefenbach, 192 m); the router's village-to-Tiefenbach route does not need it (Pistes 32, 41, 36 are faster) and the way back from Tiefenbach takes lifts because the tunnel is one-way in OSM (the operator's page does not say; confirm).
- **Bars (stopgap, `build.py` CONNECT):** the 17 places that could not start a route were 15 bars and restaurants beside the village end of **Piste 21** plus Sonnblick (hut and spot). The cause is the one found for Kitzbühel: a spot binds to the nearest graph vertex, for these 15 a point on Piste 21's last 300 m (a dead-end valley run ending in Dorfstraße at (2889, -2638)), 352 m from the Zentrum Shuttle base (the router joins a run end to a lift within 110 m only). Added one straight unnamed blue connector piece (352 m, flagged `stopgap` in `data.json`) from that run end to the Zentrum Shuttle base (Dorfstraße; the "Sölden" town place binds to the same base; ground 1352 m to 1355 m, so a flat skate). A measured straight line, **not a mapped path**: remove it when the shared fix (bind a spot to the nearest lift bottom) lands. All 15 now route to the village (Katapult to Sölden: 2 min). **Sonnblick (Hochsölden) stays unconnected:** its run pocket (Piste 19 end at (964, -3479)) is 520 m from the nearest station (Giggijochbahn top) and 560 m from the Rotkoglbahn base, so a connector would invent a path; you can route to it but not from it. Rebuilt with the cached OSM (no Overpass call): run pieces 183 to 184, nothing else changed; `run_facts.json` (184 runs, BEV, 2 drawn uphill: Piste 32 and the connector, +3 m), `slope.json`, `db/seed_soelden.sql` (57 places, unchanged) re-made.
- **World Cup slope (Piste 31):** the card shows the official 1198 m ("about 0.7 mi") and a measured drop of 320 m (official 370 m); the model stitched length is 1083 m (-9.6%), the pieces sum to 1252 m, the model drop 314 m (-15.2%), the top 2986 m against 3040 m. **Why short:** the highest piste way in OSM starts at the top of Schwarze Schneid Bahn I (OSM way 440323830, ref 31, from (-3452, 1174), the lift top at 2990 m, 175 m east) and the race start is about 50 m higher. A search of the cached OSM within 450 m of that point finds no piste way above it (the nearby ways are ref 32 easy, ref 35, the Karleskogl T-bar, the gondola II and one closed ref-31 ring), and the two ref-31 lines have a 138 m gap between them (the end of 440323830 and the start of 317701005). So a faithful extension is **not supported by OSM**; none was drawn. It stays a `confirm` check row; the data note in `region.json` already says in the app that this slope is taken to be piste 31 and measures 1.1 to 1.25 km. Owner question 3 stays open.
- **Gletscherexpress altitudes:** BEV ALS-DGM at the drawn line: **2669 m at the base and 2751 m at the top** against the listed 2672 and 2756 m (within 5 m); the line is a long, nearly flat valley link (82 m in 1.6 km, the profile wobbles 2629 to 2751 m), so the low altitudes are real and the research's "top may be wrong" is resolved (note updated in `prep_research.py`, `ALT_BEV`). Length and ride time stay aggregator values and every lift keeps `base_m, top_m, ride_min` in `confirm_fields`. The same BEV check on all 30 lifts: 24 are within 10 m at both ends; **six differ and carry a "BEV CHECK" note and `confirm_note`:** Gaislachalm (-146 m at both ends, the listed 2100-2269 m against ground 1954-2123 m: the list or the line is wrong, unresolved), Mutkogl (+24 / +30 m; the lift was rebuilt for 2026/27), Innerwald II (top -53 m), Innerwald I (top +27 m), Karleskogl (base -20 m), Giggijochbahn (base -16 m).
- **Tests:** `tests/areas/soelden.test.mjs` 9 pass (a stopgap-connector test added). `tests/live/soelden.test.mjs` runs on `aust/shared` (2ca1317): in a scratch copy of that tree with this area linked in, 6 pass (all 30 drawn lifts' titles in the feed). `checks/skiday_lap.mjs` PASS. Full per-file suite (every `tests/**/*.test.mjs` run on its own): 233 pass, 8 files fail, exactly the expected ones: the 4 DB-only (`catalogue`, `groups`, `daily`, `strava/server`: `pg` not installed) and the 4 pending `db/api` copies (`conditions/api`, `conditions/foundation`, `live/live`, `weather/api`).
- **Marks and notes:** `region.json` `camera` changed; `research/lifts_official.json` notes (BEV CHECK) and `confirm_note`; `prep_research.py` re-run (idempotent).

## Round 3 (Area Builder F, 7 Dec 2026): fixes after Verifier G (`VERIFY.md`, PASS with defects, no blockers)

- **D1 stopgap visible to users.** `region.json` `dataNotes` now says that one straight, unnamed link of about 352 m in the village joins the end of Piste 21 to the Zentrum Shuttle base, that it is our estimate and not a mapped path, drawn only so village bars can start a route, counted in the blue kilometres, and to be removed when the app binds bars to the nearest lift. Still flagged `stopgap` in `data.json`; geometry unchanged. Remove it (and the `build.py` CONNECT entry) when the shared spot-binding fix lands.
- **D2 source difference: official list length against the map** (all `confirm`; the list is rounded to 100 m; the cards show the measured map length, as the data note says). "Pieces" = sum of every drawn piece carrying that number (`data.json`, plan length); "OSM ref ways" = the Verifier's sum of OSM ways whose ref is that number only.

| Run | List (official) | Model, pieces | Verifier, OSM ref ways | Likely cause |
|---|---|---|---|---|
| Piste 13 (blue) | 10,800 m | 3,055 m (6 pieces) | 2,055 m (-81%) | the list row is a multi-piste valley route (research note: rows 2, 11, 13, 15, 38 "may be multi-piste routes"); OSM maps only part of it under ref 13 |
| Piste 38 (blue) | 8,400 m | 3,823 m (8 pieces) | about 3,840 m (-54%) | same: a multi-piste route on the list (the glacier link, tunnel included); OSM draws part |
| Piste 31 (black) | 2,400 m | 1,251 m (2 pieces) | 1,262 m (-47%) | the list counts the whole slope; OSM has a ref-31 line from the lift top only (see D3) |
| Piste 22 (red) | 3,000 m | 3,107 m (6 pieces, includes 22a and shared stretches) | 1,725 m (-43%) | depends on what is counted: the pieces overshoot because they include the 22a variant and joined stretches; ref-22 ways alone fall short; the true gap lies between -43% and +4% |
| Piste 25 (black) | 1,600 m | 1,188 m (1 piece) | 1,192 m (-25%) | OSM way 30247789 (2961 to 2563 m) probably misses the upper or lower end |
| Piste 10 (blue) | 1,600 m | 1,226 m (1 piece) | 1,226 m (-23%) | OSM coverage (run-out or variant not mapped) |
| Piste 7 (black) | 800 m | 952 m (1 piece) | 952 m (+19%) | list rounding to 100 m and the OSM line drawn longer than the operator's count |
| Piste 41 (black) | 800 m | 903 m (1 piece) | 905 m (+13%) | same |

  Causes are likely, not proved: the list gives no start or end points. The same one-line explanation is in the app's data note. Colours: 0 differences against the operator's feed.
- **D3 World Cup slope, both figures.** The official list gives **Piste 31 as 2,400 m** (black, the whole slope); the **1,198 m / 370 m drop / 3040 to 2670 m** figures are the World Cup course (research validation row). The model draws 1,251 m of pieces (1,083 m stitched, 314 m drop): the ref-31 line from the lift top at 2990 m. OSM **way 317701002** (a closed `area=yes` ring of about 2,025 m, ref 31, wikipedia "Rettenbach (ski slope)", wikidata Q21001128) is the area source for the whole slope; it is **deliberately not drawn as a run** (a polygon, not a line to ride) and nothing new was drawn. It is the confirmation that the slope is ref 31. Stays `confirm`; the card note needs the shared run `note` field.
- **D5 huts.** Rettenbach Market Restaurant (OSM way 867342307, ground about 2669 m, at the glacier base by the Schwarze Schneid I base) now has sub-area **Glacier** instead of Giggijoch (the nearest lift, the Gletscherexpress, belongs to the Giggijoch group; done by hand in `prep_research.py` `hut_fix`, with a note; the rule runs in both stages so a refresh keeps it). Gaislach Alm: listed 2,040 m (soelden.com) against about 1,970 m ground (BEV 1,971 m): the listed figure stays, `ele_m` is now in `confirm_fields` with a note (the card shows it as unconfirmed). s'Finale: no phone published; left empty, `phone` stays in `confirm_fields` with a note that it is not invented. Hut hours were not confirmed on any operator page (the status page showed nearly every hut closed): all stay `confirm`.
- **D4, D9:** no change (documented unreachable places Seiterjöchl bottom and Sonnblick; live read entry for the trip API is the Lead's at the joint Check).
- **Rebuilt (cache only, no Overpass):** `prep_research.py --apply`, `build.py` (huts 18, runs 184: only hut labels changed in `data.json`), seed SQL regenerated and made re-runnable (57 places, 4 `on conflict`, one line changed, not applied). `run_facts.json` and `slope.json` not re-made (runs unchanged).
