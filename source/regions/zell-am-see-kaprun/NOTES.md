# Zell am See-Kaprun (Schmittenhöhe, Kitzsteinhorn glacier, Maiskogel, Lechnerberg): region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 21:44 UTC by `python3 source/pipeline/build_region.py zell-am-see-kaprun` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N47_00_E012_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 20:54 UTC, OSM data as of 2026-12-07T20:53:09Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 288 × 479 = 137,952 nodes at 50 m over bbox s 47.17 w 12.65 n 47.385 e 12.84.
- Height range 746–3310 m. `hm.txt` is Uint16 of (h − 600) × 10, so it covers 600–7153 m: no clipping.
- Tree cover by height band (WorldCover): 700: 10%; 800: 50%; 900: 70%; 1000: 78%; 1100: 83%; 1200: 87%; 1300: 86%; 1400: 84%; 1500: 81%; 1600: 71%; 1700: 60%; 1800: 36%; 1900: 18%; 2000: 9%; 2100: 3%; 2200: 2%; 2300: 3%; 2400: 2%; 2500: 1%; 2600: 1%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%.
- Fast load (`build.json` fastLoad): 18,328 of 34,177 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

48 of 51 official lifts drawn from OSM. 54 of 54 stations are within ±15 m of the official altitude; 0 lifts have a station further off. 1 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Panoramabahn | g | 929 | 924 (-5) | 1978 | 1975 (-3) |  |
|  | Kristallbahn | c | 2265 | 2257 (-8) | 2678 | 2670 (-8) |  |
|  | Sonnenkarbahn 1 | c | 2414 | 2413 (-1) | 2673 | 2664 (-9) |  |
|  | Schmiedingerbahn | c | 2530 | 2527 (-3) | 2775 | 2773 (-2) |  |
|  | Gletscherjet 2 | g | 1979 | 1977 (-2) | 2453 | 2444 (-9) |  |
|  | Almbahn | c | 1125 | 1124 (-1) | 1733 | 1726 (-7) |  |
|  | Langwiedbahn | c | 1976 | 1973 (-3) | 2453 | 2448 (-5) |  |
|  | Gletscherjet 1 | g | 911 | 915 (+4) | 1978 | 1977 (-1) |  |
|  | Gipfelbahn | g | 2452 | 2445 (-7) | 3029 | 3021 (-8) |  |
|  | Gletschershuttle | g | 2928 | 2913 (-15) | 3029 | 3016 (-13) |  |
|  | Magnetköpflift | s | 2850 | 2845 (-5) | 2913 | 2922 (+9) |  |
|  | Sonnenkarbahn 2 | c | 2414 | 2411 (-3) | 2611 | 2600 (-11) |  |
|  | Lechnerberglift 2 | s | 802 | 802 (+0) | 997 | 997 (+0) | ride time estimated, no official altitude: terrain used |
|  | Gletscherjet 3 | c | 2448 | 2453 (+5) | 2628 | 2625 (-3) |  |
|  | Gletscherjet 4 | g | 2628 | 2625 (-3) | 2926 | 2931 (+5) |  |
|  | Schneehasenlift | s | 2599 | 2599 (-0) | 2648 | 2648 (-0) | ride time estimated, no official altitude: terrain used |
|  | Maisilift I | s | 1094 | 1094 (-0) | 1175 | 1175 (+0) | ride time estimated, no official altitude: terrain used |
|  | Lechnerberglift 1 | s | 774 | 774 (-0) | 845 | 845 (+0) | ride time estimated, no official altitude: terrain used |
|  | Kitzlift 2 | s | 2615 | 2615 (+0) | 2905 | 2905 (-0) | ride time estimated, no official altitude: terrain used |
|  | Kitzlift 1 | s | 2615 | 2615 (-0) | 2904 | 2904 (-0) | ride time estimated, no official altitude: terrain used |
|  | Maurerlift | s | 2627 | 2627 (-0) | 2875 | 2879 (+4) |  |
|  | MK Maiskogelbahn | g | 768 | 768 (+0) | 1570 | 1565 (-5) |  |
|  | 3K K-onnection | g | 1570 | 1560 (-10) | 1975 | 1972 (-3) |  |
|  | Maisilift II | s | 1094 | 1094 (-0) | 1175 | 1175 (+0) | ride time estimated, no official altitude: terrain used |
| 1 | areitXpress | g | 766 | 763 (-3) | 1400 | 1392 (-8) |  |
| 2 | Areitbahn II | g | 1404 | 1402 (-2) | 1713 | 1706 (-7) |  |
| 3 | Areitbahn III | g | 1713 | 1706 (-7) | 1901 | 1892 (-9) |  |
| 4 | cityXpress | g | 782 | 779 (-3) | 1328 | 1323 (-5) | reversed in OSM |
| 5 | Hirschkogel-Express | c | 1325 | 1325 (+0) | 1706 | 1706 (-0) | ride time estimated, no official altitude: terrain used |
| 6 | Breiteckbahn | c | 1676 | 1676 (+0) | 1893 | 1893 (-0) | ride time estimated, no official altitude: terrain used |
| 7 | Schmittenhöhebahn | g | 945 | 937 (-8) | 1955 | 1941 (-14) |  |
| 8 | Sonnenalmbahn | g | 947 | 943 (-4) | 1375 | 1375 (+0) |  |
| 9 | Sonnkogelbahn | c | 1377 | 1377 (+0) | 1828 | 1828 (-0) | ride time estimated, no official altitude: terrain used |
| 10 | Sonnengratbahn | c | 1692 | 1692 (+0) | 1908 | 1908 (+0) | ride time estimated, no official altitude: terrain used |
| 11 | Hochzellerbahn | c | 1884 | 1884 (+0) | 1920 | 1920 (-0) | ride time estimated, no official altitude: terrain used |
| 12 | Kettingbahn | c | 1647 | 1647 (+0) | 1958 | 1958 (-0) | ride time estimated, no official altitude: terrain used |
| 13 | Glocknerbahn | c | 1384 | 1384 (+0) | 1568 | 1568 (+0) | ride time estimated, no official altitude: terrain used |
| 15 | trassXpress | g | 943 | 937 (-6) | 1901 | 1894 (-7) |  |
| 16 | Hahnkopflift | s | 1771 | 1771 (-0) | 1843 | 1843 (+0) | ride time estimated, no official altitude: terrain used |
| 17 | Kapellenbahn | c | 1728 | 1728 (+0) | 1964 | 1961 (-3) |  |
| 19 | Fallegglift | s | 942 | 942 (+0) | 1016 | 1016 (-0) | ride time estimated, no official altitude: terrain used |
| 20 | Osthanglift | s | 1673 | 1673 (-0) | 1837 | 1837 (-0) | ride time estimated, no official altitude: terrain used |
| 21 | Schmiedhoflift | s | 1676 | 1676 (+0) | 1751 | 1751 (-0) | ride time estimated, no official altitude: terrain used |
| 22 | Hochmaisbahn | c | 1373 | 1373 (+0) | 1751 | 1751 (-0) | ride time estimated, no official altitude: terrain used |
| 25 | Enzianlift | s | 1307 | 1307 (-0) | 1324 | 1324 (-0) | ride time estimated, no official altitude: terrain used |
| 26 | Ebenbergbahn | c | 776 | 776 (+0) | 1021 | 1021 (-0) | ride time estimated, no official altitude: terrain used |
| 28 | zellamseeXpress II (Winkelstation - Salersbachköpfl) | g | 1120 | 1118 (-2) | 1920 | 1913 (-7) |  |
| 29 | zellamseeXpress I (Viehhofen - Winkelstation) | g | 865 | 856 (-9) | 1120 | 1118 (-2) |  |

Missing from OSM (not drawn): 23 Bambilift, 24 Schmidolins Zauberteppich, 27 Schmidolins Drachentunnel

### Runs

- 250 OSM run ways in the box; 233 kept as run pieces (17 removed as phantoms or duplicates).
- 70 of 78 current official runs matched to OSM; 8 missing from OSM: Hahnkopf-Piste (Schmittenhöhe), Skiweg Kapellen (Schmittenhöhe), Breiteck Route (Schmittenhöhe), Piste Zauberteppich (Schmittenhöhe), Piste Fallegglift (Schmittenhöhe), Piste Enzianlift (Schmittenhöhe), Piste Bambilift (Schmittenhöhe), Lechnerbergpiste (Kitzsteinhorn-Kaprun).
- Named OSM runs not on the official list (kept with OSM colour): Abfahrt Gipfel, Abfahrt Viehhofen, Funslope XXL, Hecherbergweg, Skimovie Strecke, Snowpark-Areal.
- Piste length on the map by kind: B 45.3 km, K 15.4 km, P 3.0 km, R 36.3 km, U 16.8 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Trass Abfahrt (14) | Schmittenhöhe | 4000 | 3665 | -8.4% | 3492 | 1000 | 1011 | +1.1% | — | 1953–942 | outside 5% |
| Black Mamba (14) | Kitzsteinhorn-Kaprun | 1000 | 867 | -13.3% | 945 | 290 | 303 | +4.5% | — | 2276–1973 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Gipfel Restaurant (Gipfelwelt 3000) | 3029 | 3027 |
| Gletschermühle Restaurant | 2450 | 2447 |
| Alpincenter Restaurant | 2450 | 2450 |
| Krefelder Hütte | 2300 | 2288 |
| Häuslalm | 1976 | 1976 |
| kitz900m | 911 | 911 |
| Glocknerblick | 1675 | 1651 |
| Sauloch Alm | 1560 | 1557 |
| Berggasthof Stangerbauer | 1100 | 1090 |
| Eisbär Bar | 1040 | 999 |
| Jausenstation Unteraigen | 860 | 853 |
| Maisi Alm | 768 | 764 |
| Das Panorama | 1900 | 1892 |
| AreitAlm | 1400 | 1395 |
| Cabrio (Après-Ski-Bar) | — | 759 |
| Sonnkogel Restaurant | — | 1826 |
| Blaickner's Sonnalm | — | 1380 |
| Jaga Alm | — | 1097 |
| Schmiedhof Alm | 1720 | 1708 |
| Breiteckalm | — | 1765 |
| Pinzgauer Hütte | — | 1703 |
| Bergrestaurant Glockneralm | — | 880 |
| Ebenbergalm | — | 993 |
| Kettingalm | — | 1778 |
| Hochzeller Alm | — | 1935 |
| Schober Alm | — | 1027 |
| Restaurant Mittelstation by Rudi Eder | — | 1323 |
| Enzianhütte | — | 1273 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Zell am See | 792 | 482 | 54 | 47.312, 12.782, 47.335, 12.815 |
| Schüttdorf | 1163 | 601 | 70 | 47.294, 12.778, 47.312, 12.8 |
| Kaprun | 1054 | 460 | 70 | 47.262, 12.745, 47.284, 12.78 |

### Transport links

12 bus and 3 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 105,299 |
| hm.txt | 367,872 |
| osm_towns.json | 485,013 |
| spots.json | 4,992 |
| roads.json | 28,428 |
| patches.json | 36,684 |
| runs_official.json | 356 |
| lifts_official.json | 22,202 |
| forest.txt | 183,936 |

### Mismatch log

- **hut / altitude** (1)
  - Eisbär Bar: published 1040 m, terrain 999 m at its position
- **hut / not-placed** (11)
  - ICE CAMP Snack Bar & Sun Deck: no fixed position (map: false or no lat/lon), left off the map
  - Skyline Bar: no fixed position (map: false or no lat/lon), left off the map
  - Parasol Umbrella Bar (Schirmbar): no fixed position (map: false or no lat/lon), left off the map
  - Maiskogel Alm Ranch: no fixed position (map: false or no lat/lon), left off the map
  - Zaglgut: no fixed position (map: false or no lat/lon), left off the map
  - Christl's Alm: no fixed position (map: false or no lat/lon), left off the map
  - Berghotel Schmittenhöhe & Genussalm: no fixed position (map: false or no lat/lon), left off the map
  - Franzl: no fixed position (map: false or no lat/lon), left off the map
  - AreitLounge: no fixed position (map: false or no lat/lon), left off the map
  - Häferl (Häferl & The Base 939): no fixed position (map: false or no lat/lon), left off the map
  - Eder Hütte: no fixed position (map: false or no lat/lon), left off the map
- **lift / added** (1)
  - OSM way 49438343 Gletschershuttle (railway=funicular) drawn as a funicular lift (build.py FUNI)
- **lift / altitude-from-terrain** (21)
  - Hirschkogel-Express: no official base/top altitude, terrain heights used
  - Hahnkopflift: no official base/top altitude, terrain heights used
  - Hochmaisbahn: no official base/top altitude, terrain heights used
  - Sonnkogelbahn: no official base/top altitude, terrain heights used
  - Sonnengratbahn: no official base/top altitude, terrain heights used
  - Hochzellerbahn: no official base/top altitude, terrain heights used
  - Kettingbahn: no official base/top altitude, terrain heights used
  - Schmiedhoflift: no official base/top altitude, terrain heights used
  - Osthanglift: no official base/top altitude, terrain heights used
  - Breiteckbahn: no official base/top altitude, terrain heights used
  - Ebenbergbahn: no official base/top altitude, terrain heights used
  - Fallegglift: no official base/top altitude, terrain heights used
  - Enzianlift: no official base/top altitude, terrain heights used
  - Lechnerberglift 2: no official base/top altitude, terrain heights used
  - Glocknerbahn: no official base/top altitude, terrain heights used
  - Schneehasenlift: no official base/top altitude, terrain heights used
  - Maisilift I: no official base/top altitude, terrain heights used
  - Lechnerberglift 1: no official base/top altitude, terrain heights used
  - Kitzlift 2: no official base/top altitude, terrain heights used
  - Kitzlift 1: no official base/top altitude, terrain heights used
  - Maisilift II: no official base/top altitude, terrain heights used
- **lift / extended** (1)
  - Kapellenbahn: bottom carried 115 m on (patches.json), terrain 1728 m vs official 1728 m
- **lift / missing-from-osm** (3)
  - official lift 23 Bambilift has no OSM line: not drawn
  - official lift 24 Schmidolins Zauberteppich has no OSM line: not drawn
  - official lift 27 Schmidolins Drachentunnel has no OSM line: not drawn
- **lift / osm-not-official** (14)
  - OSM 26561944 gondola 'Schönleitenbahn I' not in the official list: left out
  - OSM 113292915 cable_car 'Betriebsseilbahn Heidnische Kirche' not in the official list: left out
  - OSM 115245721 platter 'Schmidolinlift' not in the official list: left out
  - OSM 115328459 rope_tow '' not in the official list: left out
  - OSM 440930069 rope_tow 'Babylift Viehhofen' not in the official list: left out
  - OSM 440930214 rope_tow 'Babylift Vorderglemm' not in the official list: left out
  - OSM 462967568 t-bar 'Kerschbaumlift' not in the official list: left out
  - OSM 462967570 rope_tow 'Bärnbachlift' not in the official list: left out
  - OSM 462969520 t-bar 'Nagelköpfl' not in the official list: left out
  - OSM 462969521 rope_tow '' not in the official list: left out
  - OSM 462969522 rope_tow '' not in the official list: left out
  - OSM 462979777 platter 'Lechnerberg 1b' not in the official list: left out
  - OSM 463561188 rope_tow 'Übungslift Fusch' not in the official list: left out
  - OSM 842492075 chair_lift 'Limberg 8er' not in the official list: left out
- **lift / skipped** (6)
  - OSM 29874067 magic_carpet Schmidolins Zauberteppich (magic carpet: not drawn)
  - OSM 319924703 magic_carpet Schidolins Drachentunnel (magic carpet: not drawn)
  - OSM 766070585 magic_carpet  (magic carpet: not drawn)
  - OSM 1355737879 magic_carpet  (magic carpet: not drawn)
  - OSM 1355737880 magic_carpet  (magic carpet: not drawn)
  - OSM 1558318229 magic_carpet  (magic carpet: not drawn)
- **lift / type** (1)
  - Gletscherjet 3: OSM mixed_lift, official chair: official kept
- **run / clipped** (3)
  - OSM 26562571 '' runs past the terrain box: clipped
  - OSM 909085456 '' runs past the terrain box: clipped
  - OSM 1359530026 '' runs past the terrain box: clipped
- **run / colour** (19)
  - Schmiedhofpiste: OSM B, official R (OSM 102414340)
  - Schmiedhofpiste: OSM B, official R (OSM 102414341)
  - Schmiedhofpiste: OSM B, official R (OSM 102414342)
  - Skiweg Schüttabfahrt: OSM B, official R (OSM 103450234)
  - Rodeo - Buckelpiste: OSM K, official U (OSM 104516943)
  - Schüttabfahrt: OSM B, official R (OSM 115245710)
  - Schmiedhofpiste: OSM B, official R (OSM 115328461)
  - Schmiedhofpiste: OSM B, official R (OSM 115328462)
  - Ketting Route: OSM K, official U (OSM 319889215)
  - Ketting Route: OSM K, official U (OSM 319889216)
  - Viehhofen-Abfahrt: OSM B, official U (OSM 513219368)
  - Skiweg Schüttabfahrt: OSM B, official R (OSM 712730702)
  - Skiweg Schüttabfahrt: OSM B, official R (OSM 712730703)
  - Skiweg Schüttabfahrt: OSM B, official R (OSM 712730704)
  - Schüttabfahrt: OSM B, official R (OSM 739671050)
  - Trass Abfahrt: OSM B, official K (OSM 750898785)
  - Tannwaldabfahrt: OSM K, official R (OSM 1359529209)
  - Viehhofen-Abfahrt: OSM R, official U (OSM 1456228266)
  - Rodeo - Buckelpiste: OSM K, official U (OSM 1551921487)
- **run / missing-from-osm** (8)
  - Schmittenhöhe  Hahnkopf-Piste (None): on the official list, not in OSM
  - Schmittenhöhe 9a Skiweg Kapellen (blue): on the official list, not in OSM
  - Schmittenhöhe X1 Breiteck Route (ski route): on the official list, not in OSM
  - Schmittenhöhe  Piste Zauberteppich (None): on the official list, not in OSM
  - Schmittenhöhe  Piste Fallegglift (None): on the official list, not in OSM
  - Schmittenhöhe  Piste Enzianlift (None): on the official list, not in OSM
  - Schmittenhöhe  Piste Bambilift (None): on the official list, not in OSM
  - Kitzsteinhorn-Kaprun 40 Lechnerbergpiste (None): on the official list, not in OSM
- **run / name** (30)
  - OSM 30472868 ref 14 'Trassabfahrt' is official 14 'Trass Abfahrt': official name used
  - OSM 30473155 ref 7 'Hahnkopf' is official 7 'Zeller Skiweg': official name used
  - OSM 30473238 ref 20 'Sonnengalerie' is official 20 'Südabfahrt': official name used
  - OSM 102414340 ref 18 'Käferpark' is official 18 'Schmiedhofpiste': official name used
  - OSM 102414341 ref 18 'Käferpark' is official 18 'Schmiedhofpiste': official name used
  - OSM 102414342 ref 18 'Käferpark' is official 18 'Schmiedhofpiste': official name used
  - OSM 103443594 ref 5b 'Skiweg Nord a' is official 5b 'Skiweg Nord': official name used
  - OSM 104403119 ref 9 'Wilder Kaiser' is official 9 'Kettingpiste': official name used
  - OSM 104515850 ref 5 'Skiweg Nord b' is official 5 'Nordabfahrt': official name used
  - OSM 104868819 ref 13 'Standardabfahrt' is official 13 'Standard Abfahrt': official name used
  - OSM 104876238 ref 8 'Sisi Hang' is official 8 'Kapellenpiste': official name used
  - OSM 104907168 ref 8b '8b' is official 8b 'Sonnenkarpiste 2': official name used
  - OSM 104914015 ref 32 '32' is official 32 'Sauloch - Trainingspiste': official name used
  - OSM 104920220 ref 30 '30' is official 30 'Schermer Steilhang': official name used
  - OSM 115328462 ref 18 'Käferpark' is official 18 'Schmiedhofpiste': official name used
  - OSM 319889215 ref X2 'Wilder Kaiser' is official X2 'Ketting Route': official name used
  - OSM 319889216 ref X2 'Wilder Kaiser' is official X2 'Ketting Route': official name used
  - OSM 320267388 ref X3 'West Wing' is official X3 'Left Wing': official name used
  - OSM 447345641 ref 4a 'Gletscherpiste' is official 4a 'Gletscherpiste 1': official name used
  - OSM 483770250 ref 15 'Schneehasenpiste' is official 15 'Schneehasen-Piste': official name used
  - OSM 712730694 ref X5 'Sonnenkogel Route' is official X5 'Sonnkogel Route': official name used
  - OSM 739671049 ref 6 'Wilder Kaiser' is official 6 'Slalomhang': official name used
  - OSM 739749492 ref 32 '32' is official 32 'Sauloch - Trainingspiste': official name used
  - OSM 1207858314 ref 31 '31' is official 31 'Familienabfahrt': official name used
  - OSM 1236478589 ref 2 'The Challenge' is official 2 'Hirschkogelpiste': official name used
  - OSM 1280177239 ref 5b 'Skiweg Nord a' is official 5b 'Skiweg Nord': official name used
  - OSM 1354862208 ref 31 '32' is official 31 'Familienabfahrt': official name used
  - OSM 1354862219 ref 30 '30' is official 30 'Schermer Steilhang': official name used
  - OSM 1354862220 ref 30 '30' is official 30 'Schermer Steilhang': official name used
  - OSM 1354862226 ref 32 '32' is official 32 'Sauloch - Trainingspiste': official name used
- **run / named** (13)
  - OSM 52253329 'Jausernabfahrt' is 'Hirschkogelpiste' (patches.json nameRuns: OSM "Jausernabfahrt" without ref, same name as the pieces of ref 2: official piste 2)
  - OSM 53621625 '10a Rettenwandpiste 2' is 'Rettenwandpiste' (patches.json nameRuns: OSM "10a Rettenwandpiste 2" carries ref X4 (Jump Run): it is the Rettenwandpiste 10a)
  - OSM 104878017 'Sonnenkogel Route' is 'Sonnkogel Route' (patches.json nameRuns: OSM spells it "Sonnenkogel Route" with no ref: official X5)
  - OSM 104920223 '31' is 'Familienabfahrt' (patches.json nameRuns: OSM names this way "31" with no ref: official piste 31 (Maiskogel Familienabfahrt))
  - OSM 285709462 'Standardabfahrt' is 'Standard Abfahrt' (patches.json nameRuns: OSM spells it "Standardabfahrt" with no ref: official piste 13)
  - OSM 319880256 'Rennstrecke' is 'Rennstrecke' (patches.json nameRuns: OSM "Rennstrecke" ref 6: two official rows share number 6 (Rennstrecke red, Slalomhang bla…)
  - OSM 447345386 '1a Magnetköpflpiste' is 'Magnetköpflpiste' (patches.json nameRuns: OSM "1a Magnetköpflpiste" has no ref: official 1a)
  - OSM 750898785 'Trassabfahrt' is 'Trass Abfahrt' (patches.json nameRuns: OSM names this top part of the Trass "Trassabfahrt" but gives it ref 1 (Breiteckpiste): it…)
  - OSM 963661741 'Drachenpiste' is 'Piste Drachentunnel' (patches.json nameRuns: OSM "Drachenpiste": the short piste of the Drachentunnel carpet (by name, confirm))
  - OSM 1354862218 '31' is 'Familienabfahrt' (patches.json nameRuns: OSM names this way "31" with no ref: official piste 31)
  - OSM 1354862225 '31' is 'Familienabfahrt' (patches.json nameRuns: OSM names this way "31" with no ref: official piste 31)
  - OSM 1433334703 '7' is 'Zeller Skiweg' (patches.json nameRuns: OSM names this way "7" with no ref: official piste 7)
  - OSM 1456228266 'X4 Skiroute Viehhofen neu' is 'Viehhofen-Abfahrt' (patches.json nameRuns: OSM "X4 Skiroute Viehhofen neu": the Viehhofen ski route X4 (OSM draws it as a red piste))
- **run / osm-not-official** (17)
  - OSM 26562571 'Schönleiten Talstation' (R, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 319926538 'Funslope XXL' (P, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 319926539 'Snowpark-Areal' (P, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 540021435 'Funslope XXL' (P, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 540021437 'Funslope XXL' (P, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 712730688 'Skimovie Strecke' (R, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 712730689 'Funslope XXL' (P, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 712730690 'Funslope XXL' (P, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 712730691 'Funslope XXL' (P, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 712730692 'Funslope XXL' (P, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 909085447 'Abfahrt Viehhofen' (B, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 909085453 'Hecherbergweg' (B, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 909085454 'Abfahrt Viehhofen' (B, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 909085455 'Abfahrt Viehhofen' (B, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 909085456 'Abfahrt Viehhofen' (B, Schmittenhöhe) is not on the official list: kept with OSM colour
  - OSM 953542405 'Abfahrt Gipfel' (U, Kitzsteinhorn-Kaprun) is not on the official list: kept with OSM colour
  - OSM 1305803367 'Abfahrt Viehhofen' (B, Schmittenhöhe) is not on the official list: kept with OSM colour
- **run / removed** (17)
  - OSM 26562571 'Schönleiten Talstation' 713 m: Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them
  - OSM 52253329 'Jausernabfahrt' 3121 m: Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them
  - OSM 766070586 '' 13 m: Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them
  - OSM 1073421224 '' 1129 m: Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them
  - OSM 1073421225 '' 279 m: Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them
  - OSM 1073421226 '' 279 m: Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them
  - OSM 1236478589 'The Challenge' 428 m: Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them
  - OSM 1359530026 '' 437 m: Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them
  - OSM 102419327 '' 10 m: duplicate of OSM 135537677 'Schüttabfahrt'
  - OSM 759922193 '' 526 m: duplicate of OSM 542465919 'Verbindung Pinzgauer Hütte'
  - OSM 230169128 '' 656 m: duplicate of OSM 103450234 'Skiweg Schüttabfahrt'
  - OSM 712730692 'Funslope XXL' 11 m: duplicate of OSM 319926538 'Funslope XXL'
  - OSM 1354969545 '' 11 m: duplicate of OSM 739749491 'Übungspiste Maisi'
  - OSM 115328460 '' 18 m: duplicate of OSM 712730684 'Tannwaldabfahrt'
  - OSM 1358008574 '' 254 m: duplicate of OSM 115245712 ''
  - OSM 712730689 'Funslope XXL' 12 m: duplicate of OSM 712730690 'Funslope XXL'
  - OSM 540021435 'Funslope XXL' 12 m: duplicate of OSM 540021437 'Funslope XXL'
- **spot / not-placed** (7)
  - Toms Bar & Lounge
  - TORRE Vineria
  - Bierpub Zell am See
  - Pinzga Bräu am See
  - Sporthotel Alpin Après-Ski
  - Baumbar
  - 24 Kitchen & Bar
<!-- build_region:end -->

## Builder notes (Area Builder F, round 1, 7 Dec 2026)

### Scope and decisions
- Four ski areas joined by the K-ONNECTION axis: Schmittenhöhe, Kitzsteinhorn glacier, Maiskogel (Kaprun) and Lechnerberg. Zell am See and Kaprun are the two booking towns. Skicircus Saalbach is OUT: only the Ski ALPIN CARD is mentioned in the help text, and the 408 km figure is not used anywhere.
- Season: region 2026-10-10 to 2027-05-02; Schmittenhöhe 2026-12-04 to 2027-04-04; Kitzsteinhorn-Kaprun 2026-10-10 to 2027-05-02 (glacier). Maiskogel and Lechnerberg end dates are not published (`confirm`).
- Run `sub_area` in research is mapped to the two season-area names ("Schmittenhöhe", "Kitzsteinhorn-Kaprun") because `runSubAreaLevel` is `area`; numbers are matched per area (`numberedAreas`), because Trass and Black Mamba both carry no. 14.
- Colour decision: AT scheme, OSM `novice` draws blue (checked: green OSM runs come out as `B`). Official colours override OSM per piece. Six Schmitten runs are officially two-colour (nos. 1, 2, 5, 8, 9, 15): the whole-run colour is set to `null` and the OSM per-piece colours are drawn (example Hirschkogelpiste: red 939 m, blue 2504 m). Schmitten colours and lengths come from a hotel blog, Kitzsteinhorn colours come from OSM: both are `confirm`.
- `rideDown` is set on Gletscherjet 1, Panoramabahn, 3K K-onnection and MK Maiskogelbahn so the router can use the valley gondolas downhill. This is an ASSUMPTION (`confirm`); without it the glacier tops are unreachable by the router.
- Foreign pistes (Skicircus, Piesendorf, Fusch) inside the box: 154 `removeRuns` in `patches.json`. 13 `nameRuns` force mis-coded OSM ways onto official runs (Trass top part had matched Breiteckpiste by ref). 1 `extendLift` (Kapellenbahn bottom, 28 m off).
- Bbox widened to 47.17,12.65 to 47.385,12.84 so that Viehhofen and the north are not clipped.

### Build numbers
- Lifts (round 1): 47 drawn of 51 official; 52/52 stations within 15 m. Round 2: 48 drawn, 54/54 (the Gletschershuttle funicular added, see Round 2). Not drawn: Bambilift (not in OSM).
- Runs: 70 of 78 official runs matched; 226 pieces; 105.4 km named. Run facts on BEV ALS-DGM 1 m (`bev-als-dtm`), 226 runs; slope grid made on BEV.
- Huts: 28 of 39 placed from OSM by name; spots: 16 of 23. The rest have `lat: null` in `research/huts.json` and `research/spots.json` and are not drawn.
- `data.json` 104,092 bytes. `roads.json` 15 links.
- Validation: only Trass and Black Mamba have official length and drop that fit the report. Trass model 3665 m is 8.4% under the operator's "over 4 km" (OSM line shorter); Black Mamba is 13% short. Not forced.

### Avalanche
- `at-05` (CC BY 4.0, Salzburg), ids `AT-05-10` and `AT-05-14`. Proof in `checks/avalanche_proof.py` and `checks/avalanche_proof.txt`: every real lift station and run point of the area falls in `AT-05-10` or `AT-05-14`; the nearest other micro-region is 811 m away. Polygons are the EAWS micro-regions from regions.avalanches.org (AT-05 and AT-07 geojson, fetched into the scratchpad; the script takes them as arguments).

### Buses and where times are unpublished
- Lines: 660 (Zell Postplatz - Schüttdorf - Kaprun - Kitzsteinhorn), K, D, 71 and the Schüttdorf shuttle to the areitXpress. `lift_access` rows in `research/transport.json` tie each lift to its stops and lines (originals kept as `lift_access_research`).
- Line 660 stops use the 07:20 run (Postplatz 07:20, Schüttdorf Areitbahn 07:29, Kaprun Maiskogelbahn 07:41, Kitzsteinhorn Bergbahn 07:54); the original sheet times are in `first_sheet`. The 660 sheet was read by eye from an image PDF: `confirm`.
- Line 71 and the Schüttdorf shuttle are on old sheets (2024/25 and 2025/26); 2026/27 not published at the time: `confirm`. Lines K and D: no per-stop times found for every stop; links use the stops that have a `first` time. A link without a published time is not made (no invented times).
- Routing result: 17 of 17 key journeys found. Zell am See to Kaprun by bus takes 26 min. Zell to the Gipfelbahn top 1 h 08. Kaprun to the 3K K-onnection top 25 min; Kaprun to the Gipfelbahn top 46 min. Zell to Kitzsteinhorn works as a K-ONNECTION trip by bus 660 plus lifts.
- Router limit: bus links carry no time of day (see requests).

### Section-2 checklist with evidence
| Item | Result | Evidence |
|---|---|---|
| region.json valid | yes | `assemble.py validate_multi` ran clean; test 1 |
| `hidden: true` | yes | test 1 |
| BEV terrain | yes | `run_facts.json` source `bev-als-dtm`; test 6 |
| Attribution OSM/ODbL + BEV | yes, BEV wording `confirm` | `region.json` `dataNotes`; test 1 |
| Avalanche at-05 with proof | yes | `checks/avalanche_proof.txt`; test 2 |
| 10 weather points + model | yes | test 1 |
| Lifts from OSM, stations within 15 m | 47 of 51, 52/52 | build report above |
| Runs matched, colours official | 70 of 78 | build report above; test 4 |
| One OSM `novice` run maps to blue | yes | checked in `data.json` |
| Huts and spots by name from Overpass | 28 of 39, 16 of 23 | tests 8 |
| Bus links and `lift_access` | 15 links | `roads.json`; test 7 |
| Routing Zell to Kitzsteinhorn | 17 of 17 | `checks/route_check.py` |
| Ski-day lap | PASS | `checks/skiday_lap.mjs` (trassXpress, Trass Abfahrt 14, Hirschkogel-Express, Hirschkogelpiste 2, 40 min at base) |
| Seed SQL re-runnable, not applied | yes | `db/seed_zell-am-see-kaprun.sql`, 47 places, 4 conflict clauses |
| bookingTowns, tripPrice | Zell am See, Kaprun; 155 +-40 EUR `confirm` | test 1 |
| Area test | 8 of 8 pass | `tests/areas/zell-am-see-kaprun.test.mjs` |
| No live key | yes | test 1 |

### Why no live status
No live adapter and no `live` key. Both operators' imprints bar storing or reusing their data, and the Kitzsteinhorn status is an iframe on winter.intermaps.com that robots.txt blocks. Hand-entered hours stay `confirm`.

### Gaps
- OSM data is stale: overpass-api.de refused the large query and the fallback `overpass.private.coffee` served a mirror with data of 24 to 28 Jul 2026. To refresh: re-run `build.py --refresh-osm` when overpass-api.de answers (wait 10 minutes after a 406/429/502; do not switch servers), then `prep_research.py --apply --patches --places`, then rebuild.
- 8 official runs unmatched, 11 huts and 7 spots unplaced (see research JSON).
- Lift hours and season dates `confirm`; trip price rests on one sample (its.de VAYA); GTFS licence name unconfirmed.
- Camera values in `region.json` are a guess; skirt and hBase are untuned until round 2 screenshots.

## Round 2 (Area Builder F, 7 Dec 2026): fresh OSM, screenshots, route checks, funicular
- **Merge:** `release/areas-austria-italy` (bd65e6e) was already contained in the branch: nothing to merge.
- **OSM freshness: refreshed.** overpass-api.de refused the big query in round 1 (and the fallback served a July mirror); on the second try (one caller at a time, under the shared Overpass lock, `OVERPASS_ONLY=1` so the stale mirror could not overwrite it) it answered: OSM base 2026-12-07T20:53Z, 17,766 elements (July mirror: 17,673). Order run: `build.py --refresh-osm` (OVERPASS_ONLY=1), `prep_research.py --apply --patches --places` (no change in research or patches: 70/78 runs, 28 huts, 16 spots, same 154 removeRuns and 13 nameRuns), `build.py`, `run_facts.py`, `slope_grid.py`, `assemble.py`, seed regenerated (byte-identical, 47 places). Effect: 233 run pieces (was 226): OSM editors named four formerly unnamed pieces (Alpincenterpiste, Easy Run, Black Mamba, Schneehasen-Piste, Sonnenkarpiste 2, Gletscherpiste 1, Rodeo ski route): more runs matched by name.
- **Gletschershuttle: drawn** (area-local `FUNI` in `build.py`, as Sölden's Zentrum Shuttle). OSM has it as `railway=funicular` way 49438343 "Gletscher Shuttle" (bridge, 1990, 30 places), 2 nodes (47.19109, 12.68328) to (47.18913, 12.68478), 245 m against the operator's 257 m; read from Overpass 7 Dec 2026. It joins the Gletscherjet 3/4 top area (Alpincenter side) to the Gipfelwelt 3000 station (2928 m to 3029 m). 48 lifts, 54/54 stations within 15 m. The Lärchwandschrägaufzug (Verbund, tourism) is a funicular in the box but not a ski lift: not drawn.
- **Camera:** overview was a small island at rPhone 48000. Now `tz 2500`, `rPhone 34000` (desktop `r 26000`, `th -0.45`, `ph 0.92` unchanged): Zell am See, Kaprun and the glacier all fill the phone screen; Schmittenhöhe lifts at the top, glacier lifts at the bottom.
- **Screenshots** (iPhone 390x844, `shot.py` pinned to port 8701 by a scratchpad `sitecustomize.py`, fixed clock 15 Jan 2027 12:30, `?region=zell-am-see-kaprun&dev=1&cond=zell-am-see-kaprun-calm`; fixture `tests/conditions/fixtures/zell-am-see-kaprun-calm.json` is a copy of the real Salzburg bulletin `at05-caamlv6.json` of 6 Dec 2026: AT-05-10 in one bulletin, AT-05-14 in another). Looked at each: **overview** (both sectors, labels Zell am See / Kaprun, purple lifts, black/blue/red runs, orange ski routes); **run card** "14 Black Mamba": black, difficult, Kitzsteinhorn-Kaprun, about 0.5 mi, 994 ft drop, gradient 34% average and 53% steepest on BEV, sun hours; run card "14 Trass Abfahrt": black, Schmittenhöhe, 2.3 mi, 3,320 ft drop, 29% average; **hut card** Gipfel Restaurant (Gipfelwelt 3000): 9,938 ft, hours "Daily 9:15-15:00 (kitzsteinhorn.at hours page); zellamsee-kaprun.com lists 9:00-15:00", `unconfirmed` tag, Directions / Add to plan; **lift card** Gletscherjet 1: gondola, 2,989 ft to 6,490 ft, 8 min, "Runs 08:15-16:45, open today (season 10 Oct-2 May)", each marked `unconfirmed`; **Day Planner** "Your day" Classic / Intermediate: from the MK Maiskogelbahn 21 mi, 15,381 ft down, 14 lift rides (Familienabfahrt, Schermer Steilhang, Sauloch, Schaufelberg, Maisi, Lechnerberglift laps); from the Areitbahn II 13 mi, 12 rides (Hirschkogelpiste, Glocknerwiese); the dev-fixture banner shows; **Advanced Plus brief** "Off-piste conditions": "Conditions look mostly favourable according to Avalanche Warning Service of Salzburg (Lawinenwarndienst Salzburg)'s bulletin: avalanche danger 2 (moderate)", "Danger differs across the area: Glockner Group North 2, Kitzbühel Alps Glemmtal 1. The highest counts.", both bulletins listed with elevation bands, "CC BY 4.0", the 14 marked ski routes. Console: no page errors in any run (one `404` for a file the harness does not serve: not an app error). Kept: `docs/areas-austria-italy/screens/zell-am-see-kaprun/{overview,dayplan,advplus}.png`.
- **Day Planner defect found and fixed (data, not code):** the first plan said "No gradient data for this area" because `data.json` (233 pieces) and `run_facts.json` (226) were out of step after the refresh build; after `run_facts.py` they match and the warning is gone. Remember to run `run_facts.py` after every build. Remaining Day Planner remarks (not defects): the default start is the lift nearest the map centre, so a start in Kaprun plans the Maiskogel and Lechnerberg pockets; 'Walk or skate' links between pockets; Lechnerberg practice lift laps are generic "Connecting run" steps.
- **Route checks** (`checks/route_check.py`, the page's own router; `checks/route_check_result.txt`): **key journeys 21 of 21 at 08:00, 11:30 and 17:30**; full area at 11:30 (`--all --lifts --towns`): **639 of 649 routes found, 10 failed**. Key numbers at 11:30: Zell am See to Schmittenhöhebahn top 20 min; Zell am See to Kaprun by bus 660 26 min; Zell to Gipfelbahn top 1 h 08 (bus 660 to the Gletscherjet 1 valley station, then Gletscherjet 1, 2, Gipfelbahn); Kaprun to Gipfelbahn top 46 min (MK Maiskogelbahn, 3K K-onnection, Gletscherjet 2, Gipfelbahn); Kaprun to 3K K-onnection top 25 min; Kaprun to Maiskogel top 14 min; Gipfelbahn top back to Kaprun 34 min (3K K-onnection) and to Zell 1 h 00; Zell to Lechnerberglift 2 top 43 min; Kaprun to Lechnerberglift 1 top 14 min. At 08:00 the 3K K-onnection (opens 09:00) is not used: Gipfelbahn top to Kaprun 45 min by Gletscherjet 1. At 17:30 the same routes are found with the router's note "no open way at this date and time" on the glacier and Schmitten lifts (all closed by then), the Kaprun-Zell bus carries no such note (known limitation: buses have no time of day). A glacier top to Zell trip by evening is therefore not possible: the Gipfelbahn's last ascent is 15:30 (15:15 is the Gletschershuttle's) and the Kitzsteinhorn lifts close 15:40 to 16:45 (corrected in Round 3).
- **The 10 failures (not fixed, explained):** (1) Viehhofen valley end: Zell am See to the bottom and the top of the zellamseeXpress I, to "Top of Abfahrt Viehhofen" and "Top of Hecherbergweg" (the way down to Viehhofen is the marked ski route X4 Viehhofen-Abfahrt, which the router does not use as a piste, and no bus serves Viehhofen in the research); the reverse (Viehhofen to Zell) works. (2) Zell am See to Bergrestaurant Glockneralm. (3) Pinzgauer Hütte to Zell am See. (4) Top of Lechnerberglift 2 to Zell am See (practice lift: connecting run with no way back on piste). `checks/graph_gaps.py`: undirected the drawn network is one component, so these are direction limits (ski routes, one-way links), not islands.
- **rideDown re-examined.** Experiment (7 Dec 2026): `rideDown` removed from the four valley gondolas and the key journeys re-run at 11:30: **15 of 21 found, 6 fail** (Gipfelbahn top to Zell, to Kaprun, to Maiskogel and to Schmittenhöhebahn; 3K K-onnection top to Kaprun; Gletscherjet 2 top to Zell: the glacier tops cannot get back). The router would also ride a gondola down by itself when its bottom is not on a run (`type g/t` and not in the ski network), which does not help here because the valley stations are joined to runs. Evidence about the real operation: research has no operator sentence saying skiers ride the gondolas down. Search results (7 Dec 2026): the operator-linked destination pages say the K-ONNECTION "enables a valley run from the glacier directly to the centre of Kaprun" (secondary: zellamsee-kaprun.com, arrivalguides), which supports 3K K-onnection and MK Maiskogelbahn used in this direction; nothing found for Gletscherjet 1 and the Panoramabahn (own base 6 km from the village, bus 660 and K serve it). Also in research: a Maiskogel valley run to Kaprun, 7000 m, 962 m drop (skiresort.com, `confirm`), which OSM draws only in pieces. **Unresolved: `rideDown` stays on all four, each `confirm`**; the owner question is kept. Experiment file restored.
- **Trass and Black Mamba, again.** OSM geometry: Trass = way 750898785 (1309 m, mis-coded ref 1, forced onto the Trass by `nameRuns`) + way 30472868 (2196 m) + a short piece = 3665 m; way 1015714929 (4558 m, `area=yes`, a polygon around the run, ref 14) is an area, not a centreline: not used. Operator "over 4 km": the drawn line is 8.4% short, **cannot be made faithful from OSM**, kept. Drop 1011 m against 1000 m (+1.1%) is within 5%. Black Mamba: OSM way 53621947 (811 m) plus a 139 m steeper start variant (way 1159051697, ref 14, expert): drawn 945 m in two pieces; the validation chain counts 867 m against the operator's 1000 m (-13.3%), the sum of both pieces is -5.5%; drop 303 m against 290 m (+4.5%). Kept, documented, not forced.
- **Ski routes / uphill:** `run_facts` lists `Skiweg Nord` (229) as drawn uphill (OSM direction): left, it is a blue connector.
- **Operator links on the page:** scheduled hours show on lift and hut cards (each marked `unconfirmed`, with season), but the app has no field for operator links (corrected in Round 3: `dataNotes` IS shown, in the Help small print `hSmall`, `template.html:246`; `seasonNote` only in the Day Planner's "Not running on ..." warning; the operators' websites are named only in that text). Shared-code request below.
- **Tests:** `tests/areas/zell-am-see-kaprun.test.mjs` 8 of 8 (now 48 lifts, Gletschershuttle drawn as a funicular), `checks/skiday_lap.mjs` PASS, full per-file suite: only the 8 known files fail (catalogue, groups, daily, strava server = DB-only `pg`; conditions api, conditions foundation, live, weather api = generated `db/api` copies pending): nothing new.

## Round 3 (7 Dec 2026): fixes after Verifier G (VERIFY.md D1 to D9)
- **D1 last ascent.** The app has no last-ascent field (the router and the card use the closing time, `lastRide`), so the operator's last ascent is now in each lift's `note` (printed on the lift card; research `lifts_official.json` via `prep_research.py`, idempotent): Gletscherjet 1 15:30 (closes 16:45), Panoramabahn 15:30 (16:30), Gletscherjet 2 16:00 (16:30), Gipfelbahn 15:30 (16:00), Gletschershuttle 15:15 (15:30); Gletscherjet 3 and 4 equal their closing 15:40: no note. Each says "not confirmed" (kitzsteinhorn.at, 7 Dec 2026). `dataNotes` says the closing time is used and the last ascent is up to 75 minutes earlier. The round 2 sentence "last Gipfelbahn ascent 15:15" is corrected above (15:15 is the Gletschershuttle). Shared request: a last-ascent field for the router.
- **D2 source differences, list against map** (research `length_m` against the sum of the drawn pieces per run, BEV, Verifier G's figures; all `confirm`). The Kitzsteinhorn list values are aggregator values rounded to 100 m (the operator publishes none); Schmitten values are a hotel blog quoting the operator. Likely cause everywhere: the lists count whole routes with link pistes and valley run-outs, OSM draws fewer or shorter pieces (OSM coverage), and aggregator rounding. The run cards show the measured length.

| Run | Official | Map | Gap | Likely cause |
|---|---|---|---|---|
| Sauloch - Trainingspiste (32) | 4,000 | 2,172 | -46% | whole route with links (aggregator, rounded) |
| Nordabfahrt (5) | 4,985 | 2,821 | -43% | OSM coverage / pieces drawn separately |
| Schneehasen-Piste (15) | 1,000 | 571 | -43% | aggregator rounding, short practice run |
| Gletscherpiste 1 (4a) | 2,000 | 1,219 | -39% | aggregator, route with links |
| Kristallpiste (12) | 3,000 | 1,837 | -39% | aggregator, route with links |
| Schermer Steilhang (30) | 3,000 | 1,957 | -35% | aggregator, route with links |
| Hirschkogelpiste (2) | 4,978 | 3,444 | -31% | OSM pieces / blog counts the whole route |
| Familienabfahrt (31) | 5,000 | 3,592 | -28% | valley run drawn in pieces (OSM coverage) |
| Easy Run (6) | 2,000 | 1,489 | -26% | aggregator rounding |
| Rennstrecke (6) | 957 | 722 | -25% | piece summing |
| Standard Abfahrt (13) | 2,346 | 1,845 | -21% | piece summing |
| Langwiedpiste (11) | 2,800 | 2,288 | -18% | aggregator rounding |
| Alpincenterpiste (1) | 4,000 | 3,519 | -12% | aggregator rounding |
| Schüttabfahrt (4) | 2,535 | 2,736 | +8% | piece summing |

Within 5%: Tannwaldabfahrt (-3%), Slalomhang (+6% at the edge). One line is in `dataNotes`.
- **D3 Trass and Black Mamba wording.** Trass: the operator says "over 4 km", which gives no upper bound; the map line is 3665 m (build chain) or 3492 m (plan length), the drop fits (1011 m against 1000 m): a real but unmeasurable shortfall of at least 8%. Black Mamba: 1000 m is an aggregator value rounded to 100 m (true range 950 to 1049 m); the drawn 945 m (two ways, 809 m + 139 m) is inside that rounding and the 867 m chain figure is one way only: not evidence of a wrong line. The Zell town text no longer says "about 4 km": it says 3.7 km on this map, operator over 4 km, as the help text does.
- **D4 `rideDown`.** Kept on the four valley gondolas. The lift note on each (Gletscherjet 1, Panoramabahn, 3K K-onnection, MK Maiskogelbahn) now says "Riding down is assumed: the operator does not say skiers may ride this lift downhill (unconfirmed)" (no new field; the card shows no direction tag), and `dataNotes` says it is said on each lift card. **The evidence is inference only**: no operator sentence says skiers may ride them down; kitzsteinhorn.at says "Skiing down to Langwied" (no valley run to Kaprun offered at present, so the way home has to be a lift), and the K-ONNECTION and MK Maiskogelbahn "open as a shuttle to the Kitzsteinhorn" (uphill on that sentence); secondary pages (zellamsee-kaprun.com, arrivalguides) support K-ONNECTION and MK downhill, nothing supports Gletscherjet 1 or the Panoramabahn. Without the flag 6 of 21 key journeys fail. Owner question: ask Gletscherbahnen Kaprun (nobody was contacted).
- **D5 no live status and `dataNotes`.** `dataNotes` now says there is no live open or closed status (both operators bar reuse of their data), that hours shown are scheduled hours, and to look at schmitten.at and kitzsteinhorn.at. `dataNotes` is displayed (Help small print, `template.html:246`); the claim in Round 2 that it was not is corrected above. The operator-link field is a shared-code request (the app has none: same at Kitzbühel, Sölden, Obertauern).
- **D6** Day Planner plans stay in one sector (Kaprun/Maiskogel/Lechnerberg, or Schmittenhöhe) and never reach the glacier from a valley start: shared planner behaviour (the plan returns to its start), as at Sölden, Kitzbühel and Mayrhofen: owner note, no data change. Beginner and Advanced plans were not run: to do at the joint Check (also from a Gletscherjet 2 start and from Zell). Eisbär Bar: published 1040 m (kitzsteinhorn.at) against 999 m terrain at its OSM position: the card shows 1040 m; `ele_note` and the `altitude` mark added in `research/huts.json`.
- **D7** unchanged (10 unreachable routes, direction limits, documented above).
- **D8** `checks/avalanche_proof.py` re-run on the current build (48 lifts, 233 pieces): `checks/avalanche_proof.txt` is current (all in AT-05-10 or AT-05-14, nearest other region 811 m). The polygons are the builder's EAWS micro-region copies (regions.avalanches.org, fetched 7 Dec 2026): the joint Check should re-run it with the real AT-05 polygons.
- **D9** The Schmittenhöhebahn (945 to 1,955 m) and the Gipfelbahn are cable cars (OSM `cable_car`), drawn as type `g` (gondola): the app has no cable-car type (Sölden's Gaislachkogl II is the same). No change; `dataNotes` says so.
- **Rebuilt:** only notes and region text changed: `prep_research.py --apply --places`, `build.py` (data.json, run_facts and slope.json unchanged; no Overpass call), `assemble.py` accepts region.json (`source/app/index.html` restored), seed regenerated (identical, 47 places, 4 conflict clauses), avalanche proof re-run.
