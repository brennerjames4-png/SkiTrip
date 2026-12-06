# Silvretta Arena Ischgl–Samnaun: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 06 Dec 2026 19:23 UTC by `python3 source/pipeline/build_region.py ischgl-samnaun` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N46_00_E010_00_DEM, Copernicus_DSM_COG_10_N47_00_E010_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 40 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-06 19:01 UTC, OSM data as of 2026-12-06T18:59:35Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 352 × 348 = 122,496 nodes at 40 m over bbox s 46.915 w 10.235 n 47.04 e 10.42.
- Height range 1255–3081 m. `hm.txt` is Uint16 of (h − 1100) × 10, so it covers 1100–7653 m: no clipping.
- Tree cover by height band (WorldCover): 1200: 51%; 1300: 34%; 1400: 63%; 1500: 90%; 1600: 85%; 1700: 76%; 1800: 68%; 1900: 63%; 2000: 44%; 2100: 20%; 2200: 4%; 2300: 1%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%.

### Lifts: official altitudes vs terrain

41 of 46 official lifts drawn from OSM. 76 of 82 stations are within ±15 m of the official altitude; 6 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 40 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
| A1 | Silvrettabahn | g | 1360 | 1356 (-4) | 2321 | 2314 (-7) |  |
| A2 | Pardatschgratbahn | g | 1365 | 1359 (-6) | 2616 | 2612 (-4) |  |
| A3 | Fimbabahn | g | 1371 | 1381 (+10) | 2321 | 2316 (-5) |  |
| B1 | Velillbahn | c | 2321 | 2321 (-0) | 2602 | 2596 (-6) |  |
| B2 | Flimjochbahn | c | 2298 | 2298 (+0) | 2752 | 2748 (-4) |  |
| B3 | Idjochbahn | c | 2302 | 2297 (-5) | 2763 | 2753 (-10) |  |
| B4 | Greitspitzlift | s | 2753 | 2747 (-6) | 2874 | 2858 (-16) | top off > 15 m |
| B5 | Sonnenbahn | c | 2306 | 2305 (-1) | 2434 | 2432 (-2) |  |
| B6 | Übungslift Velill | s | 2320 | 2320 (+0) | 2371 | 2380 (+9) |  |
| B7 | Übungslift Viderböden | s | 2316 | 2314 (-2) | 2348 | 2341 (-7) |  |
| B8 | Gratbahn | c | 2307 | 2304 (-3) | 2625 | 2614 (-11) |  |
| C1 | Höllbodenbahn | c | 2141 | 2133 (-8) | 2379 | 2374 (-5) |  |
| C2 | Höllkarbahn | c | 2141 | 2144 (+3) | 2468 | 2465 (-3) |  |
| C3 | Sassgalunbahn | c | 2141 | 2133 (-8) | 2280 | 2274 (-6) |  |
| C4 | Nachtweidebahn | c | 2089 | 2084 (-5) | 2446 | 2444 (-2) |  |
| C5 | Lange Wandbahn | c | 2221 | 2218 (-3) | 2853 | 2838 (-15) |  |
| D1 | Palinkopfbahn | c | 2413 | 2410 (-3) | 2853 | 2846 (-7) |  |
| D2 | Zeblasbahn | c | 2416 | 2414 (-2) | 2791 | 2788 (-3) |  |
| E1 | Paznauner Thayabahn | c | 1973 | 1965 (-8) | 2272 | 2264 (-8) |  |
| E2 | Höllspitzbahn | c | 1994 | 1991 (-3) | 2639 | 2631 (-8) |  |
| E3 | Bodenalpbahn | c | 1834 | 1831 (-3) | 2150 | 2144 (-6) |  |
| E4 | Gampenbahn | c | 1924 | 1920 (-4) | 2848 | 2843 (-5) |  |
| E5 | Piz Val Grondabahn | g | 2295 | 2296 (+1) | 2811.5 | 2805 (-7) |  |
| F1 | Velilleckbahn | c | 2048 | 2048 (+0) | 2620 | 2612 (-8) |  |
| F2 | Pardoramabahn | g | 1889 | 1882 (-7) | 2624 | 2618 (-6) |  |
| G1 | Übungslift Mathon | s | 1463 | 1460 (-3) | 1558 | 1554 (-4) |  |
| G2 | Schwarzwasserlift | s | 1697 | 1704 (+7) | 1687 | 1679 (-8) |  |
| L1 | Twinliner (Pendelbahn Samnaun-Ravaisch) | g | 1789 | 1776 (-13) | 2511 | 2490 (-21) | top off > 15 m |
| L2 | Luftseilbahn Samnaun-Ravaisch | g | 1790 | 1786 (-4) | 2510 | 2491 (-19) | top off > 15 m |
| M1 | Grivaleabahn | c | 2314 | 2314 (-0) | 2657 | 2649 (-8) |  |
| M2 | Mullerbahn | c | 2306 | 2306 (+0) | 2509 | 2503 (-6) |  |
| N1 | Flimsattelbahn | c | 2265 | 2263 (-2) | 2754 | 2748 (-6) |  |
| N2 | Visnitzbahn | c | 2261 | 2260 (-1) | 2633 | 2627 (-6) |  |
| N3 | Milolift | s | 2264 | 2263 (-1) | 2289 | 2288 (-1) |  |
| N4 | Viderjochbahn I | c | 2266 | 2265 (-1) | 2609 | 2599 (-10) |  |
| N5 | Alp Trider Ecklift | s | 2377 | 2367 (-10) | 2510 | 2494 (-16) | top off > 15 m |
| N6 | Alp Trider Sattelbahn | c | 2276 | 2273 (-3) | 2505 | 2495 (-10) |  |
| O1 | Greitspitzbahn | c | 2458 | 2456 (-2) | 2872 | 2859 (-13) |  |
| O2 | Blais Grondalift | s | 2456 | 2451 (-5) | 2598 | 2582 (-16) | top off > 15 m |
| O4 | Viderjochbahn II | c | 2462 | 2457 (-5) | 2756 | 2748 (-8) |  |
| P1 | Musellalift | s | 1840 | 1833 (-7) | 1920 | 1951 (+31) | top off > 15 m |

Missing from OSM (not drawn): B9 Förderband Übungsareal, B10 Förderband Viderböden, P2 Förderband Musella I, P3 Förderband Musella II, Q1 Alp Trida Förderband

### Runs

- 318 OSM run ways in the box; 310 kept as run pieces (8 removed as phantoms or duplicates).
- 85 of 88 current official runs matched to OSM; 3 missing from OSM: 62b (Samnaun / Alp Trida (CH side)), Palinkopf - Piz Val Gronda Tal (Ischgl (AT side)), Val Gronda mountain- Val Gronda valley (Ischgl (AT side)).
- Named OSM runs not on the official list (kept with OSM colour): 20, 23, 41, 64, 66, 80, 80-41, Dorfstrasse, Funpark, Rennstrecke, Skiweg Compatsch, Skiweg Laret-West, Südstrasse, Verbindung.
- Piste length on the map by kind: B 43.1 km, K 26.7 km, P 0.7 km, R 82.9 km, U 11.6 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Eleven (Greitspitze - Ischgl village) | Ischgl (AT side) | 11000 | — | — | — | 1472 | — | — | — | — | not on the map |
| Lange Wand | Ischgl (AT side) | 1800 | — | — | — | 633 | — | — | — | — | not on the map |
| Piste 5 (Pardatschgrat west - A2 middle station) (5) | Ischgl (AT side) | 3812 | 2639 | -30.8% | 2551 |  | 662 | +nan% | — | 2558–1897 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Pardorama | 2624 | 2616 |
| Paznauner Taja | 2000 | 1985 |
| Alpenhaus | 2300 | 2305 |
| Idalp Panorama | 2320 | 2318 |
| Vider Alp | 2250 | 2269 |
| Höllboden | 2141 | 2146 |
| Schwarzwand | 2468 | 2427 |
| Ischgl Slope Food | 1924 | 1923 |
| Gampenalpe | 1990 | 1992 |
| Bodenalpe | 1840 | 1838 |
| Alp Bella | 2380 | 2381 |
| Alp Trida (self-service, La Marmotte upstairs) | 2270 | 2280 |
| Skihaus Alp Trida | 2250 | 2266 |
| Panorama Restaurant Sattel | 2500 | 2495 |
| Salaas | 2456 | 2457 |
| Schmuggler-Alm | — | 1867 |
| Heidelberger Hütte | 2264 | 2271 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Ischgl | 584 | 349 | 20 | 47.0, 10.274, 47.022, 10.31 |
| Samnaun Dorf and Ravaisch | 220 | 163 | 14 | 46.936, 10.345, 46.956, 10.385 |

### Transport links

1 bus and 2 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 138,178 |
| hm.txt | 326,656 |
| osm_towns.json | 142,654 |
| spots.json | 6,741 |
| roads.json | 6,345 |
| patches.json | 4,912 |
| runs_official.json | 336 |
| lifts_official.json | 23,004 |
| forest.txt | 163,328 |

### Mismatch log

- **hut / altitude** (1)
  - Schwarzwand: published 2468 m, terrain 2427 m at its position
- **lift / joined** (2)
  - OSM 22995030 + 1547810965: one lift line (build.py CHAIN)
  - OSM 1547810647 + 22995063: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (5)
  - official lift B9 Förderband Übungsareal has no OSM line: not drawn
  - official lift B10 Förderband Viderböden has no OSM line: not drawn
  - official lift P2 Förderband Musella I has no OSM line: not drawn
  - official lift P3 Förderband Musella II has no OSM line: not drawn
  - official lift Q1 Alp Trida Förderband has no OSM line: not drawn
- **lift / osm-not-official** (2)
  - OSM 821504770 explosive 'Maas' not in the official list: left out
  - OSM 821504778 explosive 'Höllspitz' not in the official list: left out
- **lift / skipped** (4)
  - OSM 142587941 magic_carpet Förderband Musella (magic carpet: not drawn)
  - OSM 142602713 magic_carpet Förderband Viderböden (magic carpet: not drawn)
  - OSM 337696666 magic_carpet Förderband Übungsareal (magic carpet: not drawn)
  - OSM 1582514768 magic_carpet P3 (magic carpet: not drawn)
- **run / colour** (15)
  - Greitspitze - Salaas: OSM B, official R (OSM 30984505)
  - Palinkopf - Piz Val Gronda Tal: OSM K, official U (OSM 31905225)
  - Greitspitze - Höllkar: OSM R, official K (OSM 31906576)
  - Samnaun valley – valley station Ravaisch: OSM R, official B (OSM 32320169)
  - F1 mountain - middle station A2: OSM R, official K (OSM 32346047)
  - valley run - Pardatschgrat: OSM K, official R (OSM 32346257)
  - Idalp - middle station Silvrettabahn A1: OSM K, official R (OSM 32346258)
  - Idalp - middle station Silvrettabahn A1: OSM K, official R (OSM 32346259)
  - Bodenalpbahn Bergstation - Paznauner Thaya: OSM K, official R (OSM 32346675)
  - F1 mountain - middle station A2: OSM R, official K (OSM 56001414)
  - Greitspitze - Höllkar: OSM R, official K (OSM 136937639)
  - Greitspitze - Idjoch: OSM K, official R (OSM 475481897)
  - Musella: OSM R, official B (OSM 480236698)
  - middle station Silvrettabahn A1 - Ischgl: OSM B, official R (OSM 680766685)
  - Greitspitze - Idjoch: OSM K, official R (OSM 1251683468)
- **run / missing-from-osm** (3)
  - Samnaun / Alp Trida (CH side) 62b 62b (blue): on the official list, not in OSM
  - Ischgl (AT side) 41 Palinkopf - Piz Val Gronda Tal (black): on the official list, not in OSM
  - Ischgl (AT side) 42 Val Gronda mountain- Val Gronda valley (ski route): on the official list, not in OSM
- **run / name** (146)
  - OSM 30900852 ref 69 '69' is official 69 'Alp Trida Eck - Alp Trida': official name used
  - OSM 30901358 ref 76 '76' is official 76 'Grivaleabahn mountain - Gravaleabahn valley': official name used
  - OSM 30962130 ref 69b '69b' is official 69b 'Alp Trida Eck - Alp Trida': official name used
  - OSM 30962210 ref 70 '70' is official 70 'Greitspitze - Salaas': official name used
  - OSM 30962295 ref 71 '71' is official 71 'Viderjochbahn mountain - Alp Trida Eck': official name used
  - OSM 30962338 ref 66 '66' is official 66 'Visnitzbahn mountain - Mullerbahn mountain': official name used
  - OSM 30962381 ref 67 '67' is official 67 'Mullerbahn mountain - Alp Trida': official name used
  - OSM 30984207 ref 63 '63' is official 63 'Idjoch - Alp Trida': official name used
  - OSM 30984338 ref 67 '67' is official 67 'Mullerbahn mountain - Alp Trida': official name used
  - OSM 30984348 ref 68 '68' is official 68 'Muller mountain - Muller valley': official name used
  - OSM 30984505 ref 70 '70' is official 70 'Greitspitze - Salaas': official name used
  - OSM 31904871 ref 40 '40' is official 40 'Palinkopf - Gampenalp': official name used
  - OSM 31905225 ref 41 '41' is official 41 'Palinkopf - Piz Val Gronda Tal': official name used
  - OSM 31906558 ref 38 '38' is official 38 'Höllspitzbahn mountain - Gampen': official name used
  - OSM 31906563 ref 30 '30' is official 30 'Sassgalun - Paznauner Thaya': official name used
  - OSM 31906569 ref 23 '23' is official 23 'Palinkopf valley - Höllboden': official name used
  - OSM 31906573 ref 70 '70' is official 70 'Greitspitze - Salaas': official name used
  - OSM 31906576 ref 15 '15' is official 15 'Greitspitze - Höllkar': official name used
  - OSM 31906577 ref 14b '14b' is official 14b 'Greitspitze - Höllkar': official name used
  - OSM 31906581 ref 24 '24' is official 24 'Höllkarbahn mountain - Höllkarbahn valley': official name used
  - OSM 31906583 ref 70 '70' is official 70 'Greitspitze - Salaas': official name used
  - OSM 31909731 ref 6 '6' is official 6 'Pardatschgrat - Idalp': official name used
  - OSM 31909735 ref 64 '64' is official 64 'Idjoch - Alp Trida Eck': official name used
  - OSM 31909737 ref 11 '11' is official 11 'Idjoch - Idalp': official name used
  - OSM 31909741 ref 8 '8' is official 8 'Velillbahn mountain - Idalp': official name used
  - OSM 31909745 ref 62 '62' is official 62 'Viderjoch - Alp Trida': official name used
  - OSM 31909746 ref 62a '62a' is official 62a 'Viderjoch - Alp Trida': official name used
  - OSM 31909752 ref 65a '65a' is official 65a 'Visnitzbahn mountain - Alp Trida': official name used
  - OSM 31909755 ref 12 '12' is official 12 'Idjoch - Höllboden': official name used
  - OSM 32320125 ref 80 '80' is official 80 'piste to samnaun village': official name used
  - OSM 32320181 ref 80 '80' is official 80 'piste to samnaun village': official name used
  - OSM 32320182 ref 81 '81' is official 81 'Zeblasbahn mountain - Samnaun': official name used
  - OSM 32320184 ref 33 '33' is official 33 'Palinkopf - Paznauner Thaya': official name used
  - OSM 32320186 ref 40b '40b' is official 40b 'Gampenbahn valley - Bodenalpe': official name used
  - OSM 32320189 ref 20 '20' is official 20 'Palinkopf - Palinkopfbahn valley': official name used
  - OSM 32320193 ref 37 '37' is official 37 'Bodenalpbahn mountain - A3 middle station': official name used
  - OSM 32320201 ref 3 '3' is official 3 'Idalp - middle station Fimba': official name used
  - OSM 32320204 ref 62 '62' is official 62 'Viderjoch - Alp Trida': official name used
  - OSM 32320207 ref 62 '62' is official 62 'Viderjoch - Alp Trida': official name used
  - OSM 32320208 ref 65 '65' is official 65 'Visnitzbahn mountain - Alp Trida': official name used
  - OSM 32320212 ref 69b '69b' is official 69b 'Alp Trida Eck - Alp Trida': official name used
  - OSM 32320214 ref 69 '69' is official 69 'Alp Trida Eck - Alp Trida': official name used
  - OSM 32320216 ref 69 '69' is official 69 'Alp Trida Eck - Alp Trida': official name used
  - OSM 32320578 ref 10 '10' is official 10 'Flimjoch - Idalp': official name used
  - OSM 32344995 ref 14a '14a' is official 14a 'Greitspitz - Höllkar': official name used
  - OSM 32344996 ref 14a '14a' is official 14a 'Greitspitz - Höllkar': official name used
  - OSM 32345210 ref 72 '72' is official 72 'Greitspitze - 72a': official name used
  - OSM 32345747 ref 4 '4' is official 4 'F1 mountain - middle station A2': official name used
  - OSM 32346257 ref 1a '1a' is official 1a 'valley run - Pardatschgrat': official name used
  - OSM 32346385 ref 7 '7' is official 7 'Velilltal - Velilleckbahn valley': official name used
  - OSM 32346432 ref 10 '10' is official 10 'Flimjoch - Idalp': official name used
  - OSM 32346433 ref 3 '3' is official 3 'Idalp - middle station Fimba': official name used
  - OSM 32346505 ref 25 '25' is official 25 'Sassgalun - Höllboden': official name used
  - OSM 32346526 ref 31 '31' is official 31 'Sassgalun - Paznauner Thaya': official name used
  - OSM 32346610 ref 36 '36' is official 36 'Paznauner Thaya - Bodenalp': official name used
  - OSM 32346673 ref 35 '35' is official 35 'Höllspitz - Paznauner Thaya': official name used
  - OSM 32346720 ref 32 '32' is official 32 'Höllspitz - Restaurant Schwarzwand': official name used
  - OSM 32346849 ref 20 '20' is official 20 'Palinkopf - Palinkopfbahn valley': official name used
  - OSM 32346850 ref 33 '33' is official 33 'Palinkopf - Paznauner Thaya': official name used
  - OSM 32346888 ref 21 '21' is official 21 'Zeblasbahn mountain- Zeblasbahn valley': official name used
  - OSM 32347016 ref 69a '69a' is official 69a 'Alp Trida Eck - Alp Trida': official name used
  - OSM 32347018 ref 69a '69a' is official 69a 'Alp Trida Eck - Alp Trida': official name used
  - OSM 32347436 ref 12 '12' is official 12 'Idjoch - Höllboden': official name used
  - OSM 32347557 ref 62 '62' is official 62 'Viderjoch - Alp Trida': official name used
  - OSM 32347789 ref 21 '21' is official 21 'Zeblasbahn mountain- Zeblasbahn valley': official name used
  - OSM 48049743 ref 39 '39' is official 39 'Palinkopf - Gampenalp': official name used
  - OSM 48049744 ref 14b '14b' is official 14b 'Greitspitze - Höllkar': official name used
  - OSM 48049745 ref 70a '70a' is official 70a 'Greitspitze - Alp Trida Eck': official name used
  - OSM 51033731 ref 12 '12' is official 12 'Idjoch - Höllboden': official name used
  - OSM 51034222 ref 37 '37' is official 37 'Bodenalpbahn mountain - A3 middle station': official name used
  - OSM 56001400 ref 40c '40c' is official 40c 'Gampenalp': official name used
  - OSM 136937638 ref 22 '22' is official 22 'Palinkopf - Palinkopfbahn valley': official name used
  - OSM 136937639 ref 15 '15' is official 15 'Greitspitze - Höllkar': official name used
  - OSM 142608373 ref 4a '4a' is official 4a 'Velilleckbahn mountain - Velilleckbahn valley': official name used
  - OSM 142608375 ref 9 '9' is official 9 'Flimjoch Mountain - Idalp': official name used
  - OSM 151876922 ref 37 '37' is official 37 'Bodenalpbahn mountain - A3 middle station': official name used
  - OSM 151876924 ref 6 '6' is official 6 'Pardatschgrat - Idalp': official name used
  - OSM 151876925 ref 6 '6' is official 6 'Pardatschgrat - Idalp': official name used
  - OSM 151882520 ref 14 '14' is official 14 'Greitspitze - Idjoch': official name used
  - OSM 203304977 ref 2b '2b' is official 2b 'ideal for beginners': official name used
  - OSM 215083392 ref 14c '14c' is official 14c 'Greitspitze - Höllkar': official name used
  - OSM 268024822 ref 15 '15' is official 15 'Greitspitze - Höllkar': official name used
  - OSM 268024823 ref 32 '32' is official 32 'Höllspitz - Restaurant Schwarzwand': official name used
  - OSM 268040338 ref 30 '30' is official 30 'Sassgalun - Paznauner Thaya': official name used
  - OSM 268045848 ref 8 '8' is official 8 'Velillbahn mountain - Idalp': official name used
  - OSM 304252864 ref 3 '3' is official 3 'Idalp - middle station Fimba': official name used
  - OSM 304252867 ref 3 '3' is official 3 'Idalp - middle station Fimba': official name used
  - OSM 318738949 ref 68a '68a' is official 68a 'Muller mountain - Muller valley': official name used
  - OSM 318738954 ref 14 '14' is official 14 'Greitspitze - Idjoch': official name used
  - OSM 318738955 ref 14 '14' is official 14 'Greitspitze - Idjoch': official name used
  - OSM 391945018 ref 61 '61' is official 61 'Grivaleabahn valley - Samnaun Compatsch': official name used
  - OSM 424999285 ref 5 '5' is official 5 'Pardatschgrat Westabf. - middlestation A2': official name used
  - OSM 425005838 ref 33 '33' is official 33 'Palinkopf - Paznauner Thaya': official name used
  - OSM 425005841 ref 33 '33' is official 33 'Palinkopf - Paznauner Thaya': official name used
  - OSM 441113957 ref 2 '2' is official 2 'Idalp - Höllboden': official name used
  - OSM 441114767 ref 41 '41 Palinkopf - Piz Val Gronda Tal' is official 41 'Palinkopf - Piz Val Gronda Tal': official name used
  - OSM 475481897 ref 14 '14' is official 14 'Greitspitze - Idjoch': official name used
  - OSM 482241722 ref 69 '69' is official 69 'Alp Trida Eck - Alp Trida': official name used
  - OSM 680758783 ref 2 '2' is official 2 'Idalp - Höllboden': official name used
  - OSM 680975997 ref 1a '1a' is official 1a 'valley run - Pardatschgrat': official name used
  - OSM 681236933 ref 1a '1a' is official 1a 'valley run - Pardatschgrat': official name used
  - OSM 681240971 ref 60 '60 Alp Trida-Samnaun Laret' is official 60 'Alp Trida - Samnaun Compatsch': official name used
  - OSM 681253044 ref 26 '26' is official 26 'Höllkar': official name used
  - OSM 681555117 ref 3 '3' is official 3 'Idalp - middle station Fimba': official name used
  - OSM 681555865 ref 2a '2a Idalp - Nachtweide Tal' is official 2a 'Idalp - Nachtweide valley': official name used
  - OSM 681566619 ref 6 '6' is official 6 'Pardatschgrat - Idalp': official name used
  - OSM 681566626 ref 11 '11' is official 11 'Idjoch - Idalp': official name used
  - OSM 681566627 ref 2 '2' is official 2 'Idalp - Höllboden': official name used
  - OSM 681566630 ref 11 '11' is official 11 'Idjoch - Idalp': official name used
  - OSM 681572990 ref 5a '5a' is official 5a 'Pardatschgrat': official name used
  - OSM 681572991 ref 7 '7' is official 7 'Velilltal - Velilleckbahn valley': official name used
  - OSM 681572992 ref 6 '6' is official 6 'Pardatschgrat - Idalp': official name used
  - OSM 681576250 ref 68b '68b' is official 68b 'Muller mountain station - Alp Trida': official name used
  - OSM 681651566 ref 3 '3' is official 3 'Idalp - middle station Fimba': official name used
  - OSM 681651567 ref 3 '3' is official 3 'Idalp - middle station Fimba': official name used
  - OSM 681895968 ref 14c '14c' is official 14c 'Greitspitze - Höllkar': official name used
  - OSM 681895969 ref 14a '14a' is official 14a 'Greitspitz - Höllkar': official name used
  - OSM 682146484 ref 62 '62' is official 62 'Viderjoch - Alp Trida': official name used
  - OSM 682148031 ref 62a '62a' is official 62a 'Viderjoch - Alp Trida': official name used
  - OSM 682533609 ref 63 '63' is official 63 'Idjoch - Alp Trida': official name used
  - OSM 682533611 ref 62a '62a' is official 62a 'Viderjoch - Alp Trida': official name used
  - OSM 682536421 ref 14 '14' is official 14 'Greitspitze - Idjoch': official name used
  - OSM 958602954 ref 62 '62' is official 62 'Viderjoch - Alp Trida': official name used
  - OSM 980515526 ref 6a '6a' is official 6a 'Pardatschgrat - Velill': official name used
  - OSM 1008875424 ref 3a '3a' is official 3a 'Idalp - middle station A3': official name used
  - OSM 1008875425 ref 3a '3a' is official 3a 'Idalp - middle station A3': official name used
  - OSM 1161385521 ref 26 '26' is official 26 'Höllkar': official name used
  - OSM 1162500294 ref 3 '3' is official 3 'Idalp - middle station Fimba': official name used
  - OSM 1250559979 ref 4 '4' is official 4 'F1 mountain - middle station A2': official name used
  - OSM 1251683468 ref 14 '14' is official 14 'Greitspitze - Idjoch': official name used
  - OSM 1251770754 ref 69a '69a' is official 69a 'Alp Trida Eck - Alp Trida': official name used
  - OSM 1251780344 ref 12a '12a' is official 12a 'Idjoch - Höllkar': official name used
  - OSM 1251780356 ref 26a '26a' is official 26a 'Höllkar': official name used
  - OSM 1251787068 ref 20 '20' is official 20 'Palinkopf - Palinkopfbahn valley': official name used
  - OSM 1251998477 ref 39 '39' is official 39 'Palinkopf - Gampenalp': official name used
  - OSM 1263508980 ref 6 '6' is official 6 'Pardatschgrat - Idalp': official name used
  - OSM 1263508981 ref 7 '7' is official 7 'Velilltal - Velilleckbahn valley': official name used
  - OSM 1263516513 ref 37 '37' is official 37 'Bodenalpbahn mountain - A3 middle station': official name used
  - OSM 1263516523 ref 63 '63' is official 63 'Idjoch - Alp Trida': official name used
  - OSM 1453169987 ref 25 '25' is official 25 'Sassgalun - Höllboden': official name used
  - OSM 1453169990 ref 8 '8' is official 8 'Velillbahn mountain - Idalp': official name used
  - OSM 1552005977 ref 9 '9' is official 9 'Flimjoch Mountain - Idalp': official name used
  - OSM 1584865260 ref 63 '63' is official 63 'Idjoch - Alp Trida': official name used
  - OSM 1584865261 ref 62 '62' is official 62 'Viderjoch - Alp Trida': official name used
  - OSM 1584865262 ref 62 '62' is official 62 'Viderjoch - Alp Trida': official name used
  - OSM 1584865263 ref 72 '72' is official 72 'Greitspitze - 72a': official name used
- **run / named** (39)
  - OSM 30962244 '72a' is 'Idjoch - Alp Trida Eck' (patches.json nameRuns: OSM ref 72, name '72a': its name is the official 72a (official 72 is 'Greitspitze - 72a', …)
  - OSM 31905228 '40a' is 'Palinkopf - Gampenalp' (patches.json nameRuns: duplicate official number 40a: the groomed (intermediate) OSM way is the red row)
  - OSM 31909736 '13' is 'Greitspitze - Idalp' (patches.json nameRuns: duplicate official number 13 (two rows): OSM difficulty tells them apart (intermediate = r…)
  - OSM 32345064 '13' is 'Greitspitze - Idalp' (patches.json nameRuns: duplicate official number 13 (two rows): OSM difficulty tells them apart (intermediate = r…)
  - OSM 32346256 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 32346258 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 32346259 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 32346674 '34' is 'Höllspitz - Bodenalpbahn Bergstation' (patches.json nameRuns: duplicate official number 34 (two rows): the OSM way's top and bottom heights on the terra…)
  - OSM 32346675 '34' is 'Bodenalpbahn Bergstation - Paznauner Thaya' (patches.json nameRuns: duplicate official number 34 (two rows): the OSM way's top and bottom heights on the terra…)
  - OSM 53186179 '7a' is 'Velilleckbahn valley - Pardatschgrat valley' (patches.json nameRuns: duplicate official number 7a: the groomed OSM ways (advanced) are the black row; the backc…)
  - OSM 56001410 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 142608374 '7a' is 'Velill valley' (patches.json nameRuns: duplicate official number 7a: backcountry OSM way = the ski route row)
  - OSM 259193846 '42' is 'Piz Val Gronda Bergstation - Piz Val Gronda Talstation' (patches.json nameRuns: duplicate official number 42: both OSM ways are marked intermediate and run top to valley …)
  - OSM 275729068 '13' is 'start piste eleven' (patches.json nameRuns: duplicate official number 13 (two rows): OSM difficulty tells them apart (intermediate = r…)
  - OSM 275729069 '13' is 'start piste eleven' (patches.json nameRuns: duplicate official number 13 (two rows): OSM difficulty tells them apart (intermediate = r…)
  - OSM 480236698 'Übungspisten Samnaun - Dorf' is 'Musella' (patches.json nameRuns: unnumbered official run 'Musella' = the practice slope of the Musella lift (P1); OSM 'Übun…)
  - OSM 680766685 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 680973779 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 680973780 '' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 680975996 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 681236934 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 681251367 '42' is 'Piz Val Gronda Bergstation - Piz Val Gronda Talstation' (patches.json nameRuns: duplicate official number 42: both OSM ways are marked intermediate and run top to valley …)
  - OSM 681566624 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 748645545 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 777171491 'Edelweiss' is 'Mathon' (patches.json nameRuns: unnumbered official run 'Mathon' = the practice slope of the Mathon lift (G1, 46.9863 10.2…)
  - OSM 1157589879 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1162500298 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1162500300 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1250058558 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1250058559 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1251985239 '' is 'Gampenalp' (patches.json nameRuns: duplicate official number 40a: the backcountry OSM way is the ski route row)
  - OSM 1252993328 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1263508967 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1263508971 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1263508977 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1382969327 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1461331136 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1584727874 '1 Idalp - Mittelstation Silvrettabahn A1' is 'Idalp - middle station Silvrettabahn A1' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
  - OSM 1584727875 '1 Mittelstation Silvrettabahn A1 - Ischgl' is 'middle station Silvrettabahn A1 - Ischgl' (patches.json nameRuns: duplicate official number 1 (two rows with different map ids): the OSM way's own name says…)
- **run / osm-not-official** (15)
  - OSM 9496344 'Dorfstrasse' (R, Samnaun / Alp Trida (CH side)) is not on the official list: kept with OSM colour
  - OSM 32320126 'Südstrasse' (B, Samnaun / Alp Trida (CH side)) is not on the official list: kept with OSM colour
  - OSM 32346889 '20' (K, Ischgl (AT side)) is not on the official list: kept with OSM colour
  - OSM 32347351 '23' (B, Ischgl (AT side)) is not on the official list: kept with OSM colour
  - OSM 482241358 'Verbindung' (B, Samnaun / Alp Trida (CH side)) is not on the official list: kept with OSM colour
  - OSM 482241360 'Verbindung' (B, Samnaun / Alp Trida (CH side)) is not on the official list: kept with OSM colour
  - OSM 645467070 'Skiweg Laret-West' (B, Samnaun / Alp Trida (CH side)) is not on the official list: kept with OSM colour
  - OSM 645467073 'Skiweg Compatsch' (B, Samnaun / Alp Trida (CH side)) is not on the official list: kept with OSM colour
  - OSM 681574390 'Funpark' (P, Ischgl (AT side)) is not on the official list: kept with OSM colour
  - OSM 1382956340 '80' (R, Ischgl (AT side)) is not on the official list: kept with OSM colour
  - OSM 1382956341 '80-41' (R, Ischgl (AT side)) is not on the official list: kept with OSM colour
  - OSM 1382956342 '41' (K, Ischgl (AT side)) is not on the official list: kept with OSM colour
  - OSM 1385893592 '64' (K, Samnaun / Alp Trida (CH side)) is not on the official list: kept with OSM colour
  - OSM 1443051267 '66' (K, Samnaun / Alp Trida (CH side)) is not on the official list: kept with OSM colour
  - OSM 1460267739 'Rennstrecke' (R, Ischgl (AT side)) is not on the official list: kept with OSM colour
- **run / removed** (8)
  - OSM 388125695 '' 6 m: duplicate of OSM 32320125 'piste to samnaun village'
  - OSM 681654566 '' 20 m: duplicate of OSM 681651567 'Idalp - middle station Fimba'
  - OSM 682146484 '62' 10 m: duplicate of OSM 31909745 'Viderjoch - Alp Trida'
  - OSM 424999282 '' 10 m: duplicate of OSM 56001404 'Pardatschgrat Westabf. - middlestation A2'
  - OSM 680973780 '' 10 m: duplicate of OSM 1157589879 'middle station Silvrettabahn A1 - Ischgl'
  - OSM 1584727875 '1 Mittelstation Silvrettabahn A1 - Ischgl' 44 m: duplicate of OSM 1263508971 'middle station Silvrettabahn A1 - Ischgl'
  - OSM 388125694 '' 9 m: duplicate of OSM 388125697 'piste to samnaun village'
  - OSM 318738955 '14' 6 m: duplicate of OSM 151882520 'Greitspitze - Idjoch'
- **spot / not-placed** (12)
  - Champagnerhütte
  - Pacha Ischgl
  - Trofana Arena / T6 Club
  - Livingroom (Hotel Grillalm)
  - Schloss Lounge
  - Allegra (YSCLA)
  - Guxa Bar
  - Hexenkueche
  - Albona
  - Restaurant & Pizzeria Samnaunerhof
  - Gourmet Stübli La Miranda
  - Restaurant Alpenflair
<!-- build_region:end -->
### Verifier round (8 Dec 2026): D1-D4
- **D1:** lifts M1 Grivaleabahn (2314-2657 m, 5.3 min), M2 Mullerbahn (2306-2509 m, 3.0 min), N5 Alp Trider Ecklift (2377-2510 m, 3.9 min) and P1 Musellalift (1840-1920 m, 2.6 min) now carry the official lift-tab figures (research/lifts_official.json, source and checked 6 Dec 2026); they no longer use terrain heights or estimated ride times.
- **D2:** Musellalift P1 and conveyor P2 close for lunch 12:00-13:00 (operating-times page). `lift_hours()` and the app take one range per date span (the app picks the shortest range covering the day, then the first): two ranges on the same dates cannot say "open, closed, open". So the app shows 09:30-16:00 and the lift card carries the note "Closed for lunch 12:00-13:00". Shared-code request in STATUS.md.
- **D3 (validation block above):** "Piste 5" -30.8% compares the model against 3,812 m, which came from a search-result snippet of the old slope-length page (now 404) and is wrong. The same snippet set gives 2,523 m; the model's 2,551 m plan length agrees within 1.1%, so the run is fine. "Eleven" (11,000 m, 1,472 m drop) and "Lange Wand" (1,800 m, 633 m) are from skiresort.com only (an aggregator, `confirm`), not official, and are "not on the map" because the official list names them differently; they prove nothing about the model. No official per-run length exists.
- **D4:** the bus link in roads.json is labelled with both Ischgl Weiler timetables (Piel - Mathon - Ischgl and Ischgl - Mathon - Piel, stand 1 Oct 2026), set in `build.py`.


## Builder notes (Area Builder, card F, 6-7 Dec 2026)

Build: `python source/regions/ischgl-samnaun/build.py` (area-local wrapper of `build_region.py`, see its docstring), `run_facts.py`, `slope_grid.py`. Gap filling: `prep_research.py` (OSM venues for spot coordinates; sub-area of the two unnumbered runs). Python with rasterio: `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python`.

### Decisions and sources
- **Scope:** Ischgl (AT) + Samnaun and Alp Trida (CH). Galtür (Silvapark), Kappl out. Two areas in region.json: `Ischgl (AT side)` and `Samnaun / Alp Trida (CH side)` (the research's run sub-areas). Lifts keep their research sub-areas (Idalp, Höllboden, Alp Trida ...), each mapped to one of the two areas in `subAreas`. Samnaun side has `"difficulty": "ch"`, the rest `at` (FOUNDATION.md); the two schemes only differ for the Swiss yellow word, so the colours do not change here.
- **Official run names are the operator's start-finish descriptions** ("Idalp - Höllboden"), not run names. Kept as published. Numbers 1, 7a, 13, 34, 40a, 41, 42 occur twice on the list: `patches.json` `nameRuns` sends each OSM way to its row (rule per entry in `why`). Run 41 has two rows with the same name (one black, one ski route): the shared code cannot tell them apart, so both OSM ways draw as the ski-route row and the black row is "missing from OSM" (see STATUS.md, shared-code request).
- **Run lengths and drops:** the operator publishes none, and `runs_official.json` has no lengths. Cards show the measured OSM length (≈). Drops, gradients, sun: `run_facts.json` (310 runs): 143 read from swissALTI3D (Samnaun side), 167 from GLO-30 ("approximate", Tirol DGM unreachable, TERRAIN.md). 2 runs are drawn uphill by OSM (run_facts "uphill: 79, 127"): not yet looked at.
- **Colours:** official list wins over OSM (15 runs differ, listed in the Mismatch log).
- **Lifts:** 41 of 46 drawn. The 5 conveyors (B9, B10, P2, P3, Q1) are OSM magic carpets, not drawn (as in the other areas). A1 Silvrettabahn and A3 Fimbabahn are two OSM sections each (valley - middle station - Idalp): joined in `build.py` CHAIN (the shared code would have drawn only one section). 70 of 74 station altitudes within 15 m; 4 lifts 16-21 m off (B4, L1, L2, O2: OSM top node vs official altitude, left as is). 7 lifts have no official altitude (M1, M2, N5, P1; P2, P3, Q1 not drawn): terrain heights used and flagged. Lift hours: per lift from the research (winter / from 28 Mar).
- **Live status: ALLOWED, every 10 minutes** (lifts page; runs page kept 20 minutes in the trip API). Source: the "Open facilities" pages on ischgl.com, server-rendered HTML, robots allow them, no data clause (`research/terms.md`). Credit "Silvretta Arena Ischgl/Samnaun (ischgl.com)" in region.json `live`. Parser `LiveParsers.ischgl`, adapter `ischgl` in status.js, trip API source `ischgl-samnaun` (db/api/index.mjs, hand-edited outside the sync markers), test `tests/live/ischgl.test.mjs` on fixtures saved from the real pages (6 Dec 2026, 20:05: 46 lifts / 36 open, 88 runs / 57 open). Matching by the map id (`L_32800_group` / `R_32713_group`): all 41 drawn lifts and the named runs have a live id on the pages (tested). Quirks: id `L_34464` is both L1 (double-decker, open) and L2 (Luftseilbahn, closed): the second row becomes `L_34464_group#L2` (lifts_official L2 carries that id); run 21's map id `R_32721_group` appears twice, the second row becomes `...#21` and has no run to match. Not used: winter.intermaps.com (robots).
- **Terrain credit:** swissALTI3D line ("Altitudes: Federal Office of Topography swisstopo, swissALTI3D (©swisstopo)") is in region.json `dataNotes` (help text) next to the GLO-30 text.
- **Buses (roads.json):** 3 links: Silvrettabahn - Pardatschgratbahn by Ischgl Weiler bus (570 s from the 2026/27 PDF times + half the interval) and two walk links (Silvrettabahn - Pardatschgratbahn, - Fimbabahn). Samnaun: SamnaunBus 951 stop order is from the 2023/24 federal timetable and the Musella stop has no time in the research, so **no bus link is made and no Samnaun time is invented**; Samnaun is routed by lifts and runs (Ravaisch gondola, runs 80/80a/80b/81 to the village). Free-bus wording and hamlet lines are `confirm` in `research/transport.json`. Ischgl - Samnaun are linked by lifts (Idalp - Alp Trida - Ravaisch), not by a bus. Fix to the research by the Builder: `lift_access` entry "Double-decker ... (L1/L2)" renamed "L1 / L2" so the pipeline can find the lifts.
- **Avalanche:** `euregio` ids AT-07-13 (Samnaun Mountains), AT-07-12 (Silvretta East) + `slf` CH-7121 (Samnaun). I could not check which Austrian polygon holds which Ischgl lift (no polygon file read): both are listed, as the research advised. Brief not tested in a browser (see STATUS).
- **Weather:** 10 points from the research, positions are OSM lift-station nodes with OSM `ele` tags, all `confirm: true`; model `best_match`.
- **Places:** 17 huts, all with coordinates. 23 of 35 spots have a position: 15 from the research, 8 added from OSM by exact name (`prep_research.py`, `confirm: true`, `coord_source` names the OSM id). 12 spots (Champagnerhütte, Pacha, Trofana Arena, Schloss Lounge, Allegra, Guxa Bar, Hexenkueche, Albona, Livingroom/Hotel Grillalm, Restaurant & Pizzeria Samnaunerhof, La Miranda, Alpenflair) are not in OSM by that name: no position, not drawn, not in the seed. Compatsch and Laret have no town label (no coordinate found).
- **Buildings:** 804 OSM buildings in two village boxes (Ischgl, Samnaun Dorf + Ravaisch). Compatsch, Laret and Mathon have no box yet (gap).
- **Seed SQL:** `db/seed_ischgl_samnaun.sql` (region, 2 areas, 42 places), re-runnable, **not applied**. `region.json hidden: true`.

### Round 2 checks (7 Dec 2026)
Screenshots at iPhone size (390 x 844) through `source/pipeline/shot.py` on the assembled page (`?region=ischgl-samnaun`, clock faked to Fri 15 Jan 2027 11:30 Vienna, seeded): `source/shots/ischgl-samnaun/` (git-ignored: overview, run, hut, route, walk, follow, hub, dayplanner, advplus); three kept in `docs/five-more-areas/screens/ischgl-samnaun/` (overview, route, run). Console: no page errors; the only message besides the GL performance notes is one 404 for a harness resource that Ski Arlberg's page also reports. Weather shows "unavailable" because the harness blocks outside requests. Distances show in feet/miles in the headless browser (its locale).
- **Camera:** the first overview showed the area small and off centre; `camera` set to tx -250, r 16000, rPhone 25500 (needs `assemble.py` to reach the page: the region index carries it). Looked at again: both villages and the whole lift network are in view.
- **Run card** (2 Idalp - Höllboden): Blue, easy, 0.8 mi, 745 ft drop, gradient 15% average / 39% steepest "(approximate)" (GLO-30 read, as TERRAIN.md says), sun window "sunny today about 10:30-16:30". **Hut card** (Pardorama): hours, note, phone, actions. **Walk** and **Follow** (on run 12 Idjoch - Höllboden): render, labels and skier fine. **Day Planner**: question 1 of 10, then "Plan now with these answers" gives a plan (11 mi, 9,662 ft down, 15 lift rides, 15 Jan, start at Vider Alp area).
- **Advanced Plus brief** (`?dev=1&cond=ischgl-samnaun-calm&condopen=1`, fixture `tests/conditions/fixtures/ischgl-samnaun-calm.json` = the real 6 Dec 2026 bulletins): after "I understand and accept" the brief reads danger 2 from **both services**: Tyrol (Euregio) "Silvretta East, Samnaun Mountains" and SLF "Samnaun", both credits (CC BY 4.0). So AT-07-12, AT-07-13 and CH-7121 exist and are the regions the Euregio and SLF bulletins publish under those names. **Polygons not checked:** the bulletins carry names, not geometry, so which micro-region holds which Ischgl lift is still unverified (both are listed, as the research advised).
- **Routing (the page's router, quickest, 11:30 Fri 15 Jan, lifts by their schedule):** Ischgl -> Samnaun, 50 min: Fimbabahn, run 2, Höllkarbahn, connecting run, Zeblasbahn, run 22 -> 81 -> 80 -> 80a to the Ravaisch valley station, walk to Samnaun. Samnaun -> Ischgl, 48 min: Musellalift, runs 80a -> 80b to Ravaisch, Twinliner, 69b -> 62, Flimsattelbahn (crosses the border), 10 -> 8 -> 2 -> 1 -> 1a down to Ischgl, walk to Ischgl. Both directions work (`phone-route.png` shows the first). Island test: from Ischgl and from Samnaun to every town, hut, lift bottom and lift top, **the only places with no way found are the Mathon practice lift (top and bottom)**.
- **Musella P1 is not an island:** it is joined to the Ravaisch gondola by runs 80a/80b (the route above starts with it). **Mathon practice lift (G1, hamlet Mathon, 3 km west of Ischgl) is an island:** nothing but the Ischgl Weiler bus (stops "Mathon Ost" / "Mathon West") reaches it, and which stop serves the lift is not in the research. I did not guess: no link, left as an island for the router (a beginner lift in another hamlet; the lift and its slope are still drawn and open on the map). Needs the stop confirmed.
- **Ski-day check:** `checks/skiday_lap.mjs` (pattern of Ski Arlberg's): ride Flimjochbahn, ski 10, 39 min at Alpenhaus, ride Idjochbahn, ski 11. Result PASS: 2 lifts, 2 runs ("Flimjoch - Idalp (10)", "Idjoch - Idalp (11)"), the stop at Alpenhaus.
- **Uphill runs (run_facts indexes 79, 127):** two unnamed blue connector pieces of 79 m and 25 m on flat ground (2617 -> 2613 m and 2457 -> 2454 m, i.e. 3 to 4 m of terrain noise against OSM's direction). `run_facts.py` reads them downhill; harmless, left as is.
- **Compatsch, Laret, Mathon:** no village boxes or town labels. I have no coordinate for them in the research or from OSM (the place query returned names without positions) and will not guess one. Gap for a later pass (one more Overpass query for place nodes, then boxes in build.json).

### Section 2 checklist (evidence)
- [x] 3D terrain, Overview / Walk / Follow working (screenshots above).
- [x] Runs from OSM against the official list: 85 of 88 official rows drawn (missing: 62b, black row of 41, ski-route row of 42); official colour, number, name.
- [x] Lifts: type, altitudes, ride minutes, closing time per lift, direction checked (0 reversed).
- [x] Run cards: number, colour, length (measured, the operator publishes none), drop, gradient, sun window (viewed). Gradients are GLO-30 on the Austrian side ("approximate").
- [x] Direction arrows, route focus, poles, trees, skiers, cabins: seen in the overview, run card and route shots (not individually tested).
- [x] Villages: OSM buildings and streets for Ischgl and Samnaun (804 buildings). [ ] Compatsch, Laret, Mathon not covered.
- [x] Huts and après (17), town spots (23), separate layers; hut card viewed.
- [x] Routing graph: quickest route both ways across the border; island test; lift hours. [ ] "No blacks" and "Easiest" not run.
- [x] Live status: adapter, parser, trip API source, tests (not run against the live site from the page: the harness blocks outside requests; the parser ran on the real pages).
- [x] Weather points and model set; the chip shows "unavailable" in the offline harness (not seen with data).
- [x] Advanced Plus brief with both services (fixture); Day Planner plan.
- [x] Ski day check PASS. GPS "inside the mapped area" uses `bbox`.
- [ ] My places / après check / route home, Plans and pins in the trip DB, offline (`sw.js`) and the iOS bundle: not exercised.
- [x] Catalogue entry via `assemble.py` (area listed, hidden) and seed SQL (not applied).
