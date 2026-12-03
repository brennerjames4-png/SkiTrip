# Skicircus Saalbach Hinterglemm Leogang Fieberbrunn: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 03 Dec 2026 17:50 UTC by `python3 source/pipeline/build_region.py skicircus-saalbach` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N47_00_E012_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-03 17:24 UTC, OSM data as of 2026-12-03T17:22:38Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 438 × 346 = 151,548 nodes at 50 m over bbox s 47.34 w 12.485 n 47.495 e 12.775.
- Height range 717–2564 m. `hm.txt` is Uint16 of (h − 500) × 10, so it covers 500–7053 m: no clipping.
- Tree cover by height band (WorldCover): 700: 29%; 800: 42%; 900: 51%; 1000: 66%; 1100: 68%; 1200: 71%; 1300: 68%; 1400: 67%; 1500: 63%; 1600: 56%; 1700: 37%; 1800: 16%; 1900: 4%; 2000: 1%; 2100: 0%; 2200: 0%; 2300: 0%; 2400: 0%.
- Fast load (`build.json` fastLoad): 16,041 of 37,496 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

69 of 70 official lifts drawn from OSM. 121 of 128 stations are within ±15 m of the official altitude; 6 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
| A1 | Schattberg X-press I | g | 997 | 993 (-4) | 1491 | 1483 (-8) |  |
| A2 | Schattberg X-press II | g | 1491 | 1483 (-8) | 2018 | 2010 (-8) |  |
| A3 | Westgipfelbahn I | g | 1085 | 1084 (-1) | 1491 | 1488 (-3) |  |
| A4 | Westgipfelbahn II | g | 1491 | 1488 (-3) | 2091 | 2085 (-6) |  |
| A5 | Limberg 8er | c | 1569 | 1560 (-9) | 2019 | 2007 (-12) |  |
| A6 | Schattberg Sprinter | g | 1833 | 1829 (-4) | 2096 | 2080 (-16) | top off > 15 m |
| A7 | Oberschwarzachlifte | s | 1070 | 1071 (+1) | 1100 | 1115 (+15) |  |
| A8 | Funparklift | s | 1064 | 1064 (+0) | 1102 | 1115 (+13) |  |
| A9 | Unterschwarzachbahn | g | 1059 | 1055 (-4) | 1373 | 1368 (-5) |  |
| B1 | 12er KOGEL I | g | 1060 | 1062 (+2) | 1530 | 1527 (-3) |  |
| B2 | 12er KOGEL II | g | 1530 | 1527 (-3) | 1984 | 1973 (-11) |  |
| B3 | 12er Express | g | 1073 | 1068 (-5) | 1100 | 1091 (-9) |  |
| B4 | 12er NORD | g | 1110 | 1105 (-5) | 1985 | 1975 (-10) |  |
| B5 | Zehner 6er | c | 1509 | 1507 (-2) | 1938 | 1931 (-7) |  |
| B6 | Seekarlift | s | 1695 | 1695 (+0) | 1998 | 1987 (-11) |  |
| C1 | Hochalmbahn | g | 1098 | 1103 (+5) | 1367 | 1364 (-3) |  |
| C2 | Spieleck 6er | c | 1348 | 1357 (+9) | 1919 | 1934 (+15) | top off > 15 m |
| C3 | Hochalm 6er | c | 1348 | 1348 (+0) | 1920 | 1913 (-7) |  |
| D1 | Reiterkogel I | g | 1053 | 1049 (-4) | 1478 | 1478 (-0) | no official altitude: terrain used |
| D2 | Hasenauer 8er | c | 1467 | 1462 (-5) | 1769 | 1762 (-7) |  |
| D3 | Rosswald 6er | c | 1530 | 1526 (-4) | 1734 | 1721 (-13) |  |
| D4 | Filzenlift | s | 1465 | 1462 (-3) | 1499 | 1506 (+7) |  |
| D5 | Sunliner 4er | c | 1340 | 1336 (-4) | 1820 | 1809 (-11) |  |
| D6 | Reiter-Ost 6er | c | 1622 | 1614 (-8) | 1817 | 1806 (-11) |  |
| E1 | Reckmoos Nord I | g | 1371 | 1359 (-12) | 1424 | 1415 (-9) |  |
| E2 | Reckmoos Nord II | g | 1371 | 1359 (-12) | 1871 | 1861 (-10) |  |
| E3 | Hochhörndl 4er | c | 1679 | 1678 (-1) | 2020 | 2011 (-9) |  |
| E4 | Reckmoos Süd | g | 1284 | 1276 (-8) | 1874 | 1861 (-13) |  |
| E5 | TirolS I | g | 1081 | 1073 (-8) | 1284 | 1277 (-7) |  |
| E6 | TirolS II | g | 1081 | 1073 (-8) | 1808 | 1799 (-9) |  |
| F1 | Streuböden I | g | 839 | 834 (-5) | 1214 | 1205 (-9) |  |
| F2 | Streuböden II | g | 1214 | 1205 (-9) | 1642 | 1637 (-5) |  |
| F3 | Doischberg | g | 838 | 837 (-1) | 1187 | 1181 (-6) |  |
| F4 | Lärchfilzen 4er | c | 1118 | 1109 (-9) | 1455 | 1470 (+15) |  |
| F5 | Obingleitnlift | s | 839 | 837 (-2) | 907 | 896 (-11) |  |
| F6 | Zillstattlift | s | 1204 | 1190 (-14) | 1316 | 1312 (-4) |  |
| F7 | Gatterllift | s | 1107 | 1098 (-9) | 1315 | 1322 (+7) |  |
| F8 | Maiskopf 6er | c | 1121 | 1117 (-4) | 1189 | 1181 (-8) |  |
| G1 | Bernkogelbahn I | g | 1022 | 1017 (-5) | 1585 | 1576 (-9) |  |
| G2 | Bernkogel 6er | c | 1554 | 1551 (-3) | 1732 | 1720 (-12) |  |
| G3 | Wetterkreuz 6er | c | 1623 | 1624 (+1) | 1731 | 1722 (-9) |  |
| H1 | Kohlmaisbahn I | g | 1026 | 1022 (-4) | 1390 | 1378 (-12) |  |
| H2 | Kohlmaisbahn II | g | 1390 | 1378 (-12) | 1794 | 1779 (-15) |  |
| H3 | Turm 6er | c | 1019 | 1013 (-6) | 1096 | 1093 (-3) |  |
| H4 | Panorama 6er | c | 1349 | 1348 (-1) | 1747 | 1740 (-7) |  |
| H5 | Magic 6er | c | 1384 | 1377 (-7) | 1850 | 1841 (-9) |  |
| H6 | Übungslift Kreuzkapelle | s | 987 | 987 (+0) | 1006 | 1006 (+0) | no official altitude: terrain used |
| I1 | Schönleitenbahn I | g | 943 | 939 (-4) | 1492 | 1483 (-9) |  |
| I2 | Schönleitenbahn II | g | 1492 | 1483 (-9) | 1911 | 1903 (-8) |  |
| I3 | Schönleiten 6er | c | 1450 | 1442 (-8) | 1911 | 1900 (-11) |  |
| I4 | Polten 8er | c | 1633 | 1658 (+25) | 1895 | 1881 (-14) | base off > 15 m |
| I5 | Übungslift Vorderglemm | s | 935 | 935 (-0) | 945 | 945 (+0) | no official altitude: terrain used |
| I6 | Übungslift Viehhofen | s | 855 | 855 (-0) | 879 | 879 (+0) | no official altitude: terrain used |
| L1 | Asitzbahn I | g | 841 | 835 (-6) | 1315 | 1313 (-2) |  |
| L2 | Asitzbahn II | g | 1315 | 1313 (-2) | 1763 | 1754 (-9) |  |
| L3 | Steinbergbahn I | g | 822 | 817 (-5) | 1388 | 1382 (-6) |  |
| L4 | Steinbergbahn II | g | 1388 | 1382 (-6) | 1763 | 1748 (-15) |  |
| L5 | Asitzgipfelbahn 8er | c | 1646 | 1641 (-5) | 1874 | 1861 (-13) |  |
| L6 | Muldenbahn 8er | c | 1672 | 1669 (-3) | 1871 | 1860 (-11) |  |
| L7 | Asitzkogelbahn 8er | c | 1674 | 1667 (-7) | 1911 | 1901 (-10) |  |
| L8 | Almbahn 4er | c | 1050 | 1039 (-11) | 1330 | 1310 (-20) | top off > 15 m |
| L9 | Übungslift Asitz | s | 1718 | 1711 (-7) | 1763 | 1755 (-8) |  |
| A10 | Bergfriedlift | s | 1035 | 1038 (+3) | 1169 | 1191 (+22) | top off > 15 m |
| A11 | Wieshoflift | s | 1060 | 1031 (-29) | 1088 | 1056 (-32) | base off > 15 m, top off > 15 m |
| A12 | Mitteregglift | s | 1025 | 1029 (+4) | 1166 | 1168 (+2) |  |
| D1b | Reiterkogel II | g | 1478 | 1478 (-0) | 1722 | 1697 (-25) | top off > 15 m, ride time estimated, no official altitude: terrain used |
| L10 | Riederfeldlift | s | 838 | 840 (+2) | 909 | 918 (+9) |  |
| L11 | Übungslift Kraller | s | 851 | 848 (-3) | 877 | 882 (+5) |  |
| L12 | Schanteilift | s | 795 | 795 (+0) | 871 | 870 (-1) |  |

Missing from OSM (not drawn): L13 Übungslift Kinderland (Leo's Kidsworld)

### Runs

- 560 OSM run ways in the box; 490 kept as run pieces (70 removed as phantoms or duplicates).
- 151 of 156 current official runs matched to OSM; 5 missing from OSM: Run 103 (Fieberbrunn), Run 104 (Fieberbrunn), Run 11a (Zone A), Run 214 (Leogang), Run 40b (Hinterglemm).
- Named OSM runs not on the official list (kept with OSM colour): Almbahntrail, Ausfahrt Anakonda-Hochalm, Bergeralmabfahrt, Family Park, NITRO Snow Park Leogang, Rennstrecke, Skiroute, Skiroute Eibing, Skiroute zum Wallegghof, Skiweg Wallegghof, Snowtrail Hintermais, Snowtrail Montelino Trail, Snowtrail NITRO Trail, Snowtrail Reiterkogel, Snowtrail Rosswaldhütte, Snowtrail Spieleck 6er, Umfahrung Steilhang, Verbindung Reiterkogelbahn Hasenaurbahn, Westabfahrt, Women DH Start, Zum Kendlhof, Zum Stererhof, Übungslift Kreuzkapelle.
- Piste length on the map by kind: B 124.4 km, K 6.8 km, P 5.0 km, R 64.6 km, U 26.1 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Schneekristall-Strecke (Zwölferkogel World Cup / WM course) | Hinterglemm | 3600 | — | — | — | 920 | — | — | — | — | not on the map |
| Ulli Maier-Strecke (women's WM downhill, Saalbach) | Saalbach |  | — | — | — |  | — | — | — | — | not on the map |
| Hackelberg / Kohlmais WM-Strecke 'Ursprung', Leogang downhill, Fieberbrunn runs |  |  | — | — | — |  | — | — | — | — | not on the map |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Asteralm | — | 1395 |
| Ederalm | — | 1404 |
| Panorama Alm | 1650 | 1618 |
| Montana Royal Alpin Club | — | 1780 |
| Hinterhag Alm | — | 1089 |
| Turmfalke | — | 1107 |
| Maisalm | — | 1178 |
| Bauer's Schi-Alm | — | 1021 |
| Soul House | — | 1028 |
| Spielberghaus | — | 1324 |
| Bergeralm | — | 1550 |
| Bärnalm | 1580 | 1576 |
| Luis Alm | 1580 | 1578 |
| Westernstadl | 1400 | 1447 |
| SonnAlm | — | 1336 |
| Westgipfelhütte | — | 2075 |
| SkyRest | — | 2007 |
| Simalalm | — | 1704 |
| Rammern Alm | — | 1158 |
| Hochwart Tenne | — | 936 |
| Jauseralm | — | 951 |
| Rachkuchl | — | 1489 |
| Wildenkarhütte | — | 1899 |
| Mountainlovers Berghotel Seidl Alm | — | 1807 |
| AlpenOase Sonnhof | — | 1354 |
| Bergstadl | — | 1489 |
| Breitfussalm | 1740 | 1679 |
| Winkler Alm | 1520 | 1520 |
| Ellmaualm | 1506 | 1047 |
| Gerstreitalm | — | 1260 |
| Hintermaisalm | — | 1323 |
| Lindlingalm | — | 1297 |
| Ossmannalm | — | 1552 |
| Pfefferalm | — | 1357 |
| Wieseralm | 1500 | 1060 |
| Rosswaldhütte | 1600 | 1550 |
| Die Alm 1350 | 1350 | 1374 |
| Xandl Stadl | — | 1102 |
| Der Schwarzacher | — | 1055 |
| Walleggalm | 1500 | 1483 |
| Goaßstall | — | 1077 |
| Reiteralm | 1544 | 1547 |
| 12er Treff | — | 1968 |
| Genuss Hoch 12 | — | 1531 |
| Burgeralm | — | 1258 |
| Limbergalm | — | 1714 |
| Thurneralm | 1574 | 1581 |
| Hochwartalm | — | 1477 |
| Hecherhütte | 1250 | 1237 |
| S4 Alm | — | 837 |
| Enzianhütte | — | 843 |
| Biwak by D&D | — | 835 |
| UpsideDown Bar & Restaurant | — | 847 |
| Streuböden Alm | — | 1201 |
| Ferchlstadl | — | 1057 |
| Wildalpgatterl | — | 1290 |
| Lärchfilzhochalm | — | 1359 |
| Pulvermacher Almhütte | 1080 | 1071 |
| Hochhörndler Hütte | — | 1810 |
| Stöcklalm | 1320 | 1315 |
| Steinadler | — | 1283 |
| Alte Schmiede | 1760 | 1753 |
| AsitzBräu | 1760 | 1754 |
| hendl fischerei | — | 1750 |
| B3 café.bar.après-ski | — | 835 |
| Hotel Bacher Asitzstub'n | — | 836 |
| KrallerAlm | — | 847 |
| Forsthofalm (Leogang) | — | 1043 |
| Castello | — | 1009 |
| Spitzbub Après Ski Bar | — | 1007 |
| Hexenhäusl | — | 1056 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Saalbach | 467 | 209 | 35 | 47.3881, 12.6246, 47.3973, 12.6482 |
| Hinterglemm | 550 | 299 | 30 | 47.3678, 12.5816, 47.3847, 12.6074 |
| Vorderglemm | 130 | 74 | 8 | 47.3752, 12.672, 47.3833, 12.6845 |
| Viehhofen | 207 | 96 | 7 | 47.3648, 12.7259, 47.37, 12.7434 |
| Leogang | 1682 | 542 | 54 | 47.4302, 12.7073, 47.448, 12.7742 |
| Fieberbrunn | 1084 | 323 | 41 | 47.4669, 12.5355, 47.4796, 12.5608 |

### Transport links

0 bus and 1 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 195,316 |
| hm.txt | 404,128 |
| osm_towns.json | 668,788 |
| spots.json | 15,381 |
| roads.json | 13,708 |
| patches.json | 6,165 |
| runs_official.json | 313 |
| lifts_official.json | 17,675 |
| forest.txt | 202,064 |

### Mismatch log

- **hut / altitude** (6)
  - Panorama Alm: published 1650 m, terrain 1618 m at its position
  - Westernstadl: published 1400 m, terrain 1447 m at its position
  - Breitfussalm: published 1740 m, terrain 1679 m at its position
  - Ellmaualm: published 1506 m, terrain 1047 m at its position
  - Wieseralm: published 1500 m, terrain 1060 m at its position
  - Rosswaldhütte: published 1600 m, terrain 1550 m at its position
- **hut / not-placed** (2)
  - Hütten-Gaudi: no fixed position (map: false or no lat/lon), left off the map
  - Schanteihütte: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (5)
  - Reiterkogel I: no official base/top altitude, terrain heights used
  - Übungslift Kreuzkapelle: no official base/top altitude, terrain heights used
  - Übungslift Viehhofen: no official base/top altitude, terrain heights used
  - Übungslift Vorderglemm: no official base/top altitude, terrain heights used
  - Reiterkogel II: no official base/top altitude, terrain heights used
- **lift / missing-from-osm** (1)
  - official lift L13 Übungslift Kinderland (Leo's Kidsworld) has no OSM line: not drawn
- **lift / osm-not-official** (19)
  - OSM 30473152 chair_lift 'Hochmaisbahn' not in the official list: left out
  - OSM 30473153 chair_lift 'Sonnkogelbahn' not in the official list: left out
  - OSM 51816665 drag_lift 'Schmiedhoflift' not in the official list: left out
  - OSM 51816667 drag_lift 'Osthanglift' not in the official list: left out
  - OSM 53453514 t-bar 'Hochfilzen I' not in the official list: left out
  - OSM 104975076 chair_lift 'Buchensteinwand' not in the official list: left out
  - OSM 307618278 chair_lift 'Panoramabahn' not in the official list: left out
  - OSM 348061611 t-bar 'Hochleiten I' not in the official list: left out
  - OSM 447200480 gondola 'zellamseeXpress II' not in the official list: left out
  - OSM 495128429 drag_lift '' not in the official list: left out
  - OSM 495128431 drag_lift '' not in the official list: left out
  - OSM 495128434 drag_lift '' not in the official list: left out
  - OSM 495128437 drag_lift '' not in the official list: left out
  - OSM 642161979 platter 'Oberschwarzachlift II' not in the official list: left out
  - OSM 767700105 t-bar 'Hochfilzen II' not in the official list: left out
  - OSM 796312895 drag_lift '' not in the official list: left out
  - OSM 1232214914 drag_lift '' not in the official list: left out
  - OSM 1246465282 rope_tow 'Übungslift Hochfilzen' not in the official list: left out
  - OSM 1255225714 gondola 'zellamseeXpress I' not in the official list: left out
- **lift / skipped** (7)
  - OSM 348060116 magic_carpet  (magic carpet: not drawn)
  - OSM 348060118 magic_carpet  (magic carpet: not drawn)
  - OSM 595642792 magic_carpet Förderband 1 (magic carpet: not drawn)
  - OSM 766070585 magic_carpet  (magic carpet: not drawn)
  - OSM 1246465281 magic_carpet Zauberteppich (magic carpet: not drawn)
  - OSM 1547459469 magic_carpet Förderband 2 (magic carpet: not drawn)
  - OSM 1565499027 magic_carpet Zauberteppich (magic carpet: not drawn)
- **run / clipped** (15)
  - OSM 51816205 'Sonnkogelpiste' runs past the terrain box: clipped
  - OSM 51817392 'Skiweg Sonnengrat' runs past the terrain box: clipped
  - OSM 104403129 'Sonnengratpiste' runs past the terrain box: clipped
  - OSM 104515858 'Sonnkogelpiste' runs past the terrain box: clipped
  - OSM 115245713 'Sonnkogelpiste' runs past the terrain box: clipped
  - OSM 115245717 'Eiskanal Route' runs past the terrain box: clipped
  - OSM 419953981 'Abfahrt Buchensteinwand' runs past the terrain box: clipped
  - OSM 419953995 'Familienabfahrt' runs past the terrain box: clipped
  - OSM 419954001 'Abfahrt Kammbergalpe' runs past the terrain box: clipped
  - OSM 478512401 'Tannwaldabfahrt' runs past the terrain box: clipped
  - OSM 712730687 'Neue Hochmaispiste' runs past the terrain box: clipped
  - OSM 712730690 'Funslope XXL' runs past the terrain box: clipped
  - OSM 712730693 'Alte Hochmaispiste' runs past the terrain box: clipped
  - OSM 712730694 'Sonnenkogel Route' runs past the terrain box: clipped
  - OSM 1232440610 'Sonnengratpiste' runs past the terrain box: clipped
- **run / colour** (38)
  - Run 31a: OSM R, official B (OSM 30043621)
  - Run 15: OSM R, official B (OSM 51816205)
  - Run 11: OSM R, official B (OSM 51817392)
  - Ski route 207: OSM B, official U (OSM 77450008)
  - Run 212a: OSM K, official B (OSM 104394863)
  - Run 12: OSM R, official B (OSM 104403129)
  - Run 15: OSM R, official B (OSM 104515858)
  - Run 33: OSM U, official R (OSM 104878017)
  - Ski route 213: OSM R, official U (OSM 105066246)
  - Run 15: OSM K, official B (OSM 115245713)
  - Ski route 207: OSM B, official U (OSM 178062034)
  - Ski route 207: OSM B, official U (OSM 348427189)
  - Run 3: OSM K, official R (OSM 419953981)
  - Run 1: OSM B, official R (OSM 419953995)
  - Run 1b: OSM R, official K (OSM 419954000)
  - Run 2: OSM R, official B (OSM 419954001)
  - Ski route 9: OSM R, official U (OSM 419954009)
  - Run 40: OSM K, official R (OSM 478045087)
  - Run 160: OSM B, official R (OSM 478045092)
  - Run 30: OSM R, official B (OSM 712730688)
  - Run 37: OSM R, official B (OSM 1017583631)
  - Ski route 207: OSM B, official U (OSM 1152344700)
  - Ski route 208: OSM R, official U (OSM 1152344703)
  - Run 12: OSM R, official B (OSM 1232440610)
  - Run 3: OSM K, official R (OSM 1244013938)
  - Run 2a: OSM R, official B (OSM 1244018068)
  - Run 2a: OSM R, official B (OSM 1244018069)
  - Run 1c: OSM K, official B (OSM 1246026072)
  - Run 4: OSM R, official B (OSM 1246465279)
  - Run 122: OSM K, official R (OSM 1422714334)
  - Run 160: OSM B, official R (OSM 1445823330)
  - Ski route 207: OSM R, official U (OSM 1551695826)
  - Ski route 207: OSM B, official U (OSM 1551695827)
  - Ski route 209: OSM B, official U (OSM 1551695829)
  - Ski route 208a: OSM R, official U (OSM 1551695831)
  - Ski route 208: OSM R, official U (OSM 1551695832)
  - Ski route 210: OSM B, official U (OSM 1551695834)
  - Ski route 203a: OSM R, official U (OSM 1551698790)
- **run / missing-from-osm** (5)
  - Fieberbrunn 103 Run 103 (blue): on the official list, not in OSM
  - Fieberbrunn 104 Run 104 (blue): on the official list, not in OSM
  - Zone A 11a Run 11a (blue): on the official list, not in OSM
  - Leogang 214 Run 214 (blue): on the official list, not in OSM
  - Hinterglemm 40b Run 40b (black): on the official list, not in OSM
- **run / name** (253)
  - OSM 26562565 ref 157 'Bergeralmabfahrt' is official 157 'Run 157': official name used
  - OSM 26562566 ref 166 'Schönleiten Mittelstation' is official 166 'Run 166': official name used
  - OSM 26562568 ref 164 'von Leogang nach Saalbach' is official 164 'Run 164': official name used
  - OSM 26562571 ref 161a 'Schönleiten Talstation' is official 161a 'Run 161a': official name used
  - OSM 26562578 ref 222 'Sonnkogelabfahrt' is official 222 'Run 222': official name used
  - OSM 29199054 ref 161 'Schönleiten Talstation' is official 161 'Run 161': official name used
  - OSM 29337313 ref 3 'Limbergabfahrt' is official 3 'Run 3': official name used
  - OSM 29337474 ref 160 'Bergeralmabfahrt' is official 160 'Run 160': official name used
  - OSM 29877387 ref 148 'Zur Talstation Reiterkogel Ost' is official 148 'Run 148': official name used
  - OSM 30004623 ref 8a 'Westabfahrt' is official 8a 'Run 8a': official name used
  - OSM 30004624 ref 159 'Hartlabfahrt' is official 159 'Run 159': official name used
  - OSM 30004631 ref 155 'Panoramaabfahrt' is official 155 'Run 155': official name used
  - OSM 30042820 ref 151 'Ederabfahrt' is official 151 'Run 151': official name used
  - OSM 30042905 ref 81 'Reiterkogel Mittelstation' is official 81 'Run 81': official name used
  - OSM 30042907 ref 58 'Verbindung Roßwald - Hochalm-Mitte' is official 58 'Run 58': official name used
  - OSM 30042950 ref 50a 'Standard' is official 50a 'Run 50a': official name used
  - OSM 30043316 ref 30 'Familienabfahrt' is official 30 'Run 30': official name used
  - OSM 30043566 ref 35 'WM-Strecke' is official 35 'Run 35': official name used
  - OSM 30043569 ref 34 'Seekar Abfahrt' is official 34 'Run 34': official name used
  - OSM 30043621 ref 31a 'Zehner-Standardabfahrt' is official 31a 'Run 31a': official name used
  - OSM 30043814 ref 1 'Schattberg Nord Abfahrt' is official 1 'Run 1': official name used
  - OSM 30043833 ref 4 'Muldenabfahrt' is official 4 'Run 4': official name used
  - OSM 30044949 ref 55 'Reichkendlabfahrt' is official 55 'Run 55': official name used
  - OSM 30473348 ref 146 'Bärnkogelabfahrt - Saalbach' is official 146 'Run 146': official name used
  - OSM 30729601 ref 215 'Talstation 8er Sessel Asitzbahn' is official 215 'Run 215': official name used
  - OSM 30729604 ref 164 'von Leogang nach Saalbach' is official 164 'Run 164': official name used
  - OSM 31435262 ref 56 'Sonnhofabfahrt' is official 56 'Run 56': official name used
  - OSM 31435263 ref 57 'Roßwald' is official 57 'Run 57': official name used
  - OSM 31865036 ref 80 'Reiteralmabfahrt' is official 80 'Run 80': official name used
  - OSM 31865037 ref 70a 'Familienabfahrt' is official 70a 'Run 70a': official name used
  - OSM 31865039 ref 87 'Reiterkogel Ostabfahrt' is official 87 'Run 87': official name used
  - OSM 31991124 ref 106 'Maiskopf' is official 106 'Run 106': official name used
  - OSM 31991126 ref 121a 'Reckmoos Nord' is official 121a 'Run 121a': official name used
  - OSM 31991127 ref 102 '102' is official 102 'Run 102': official name used
  - OSM 31991128 ref 105 'Doischberg' is official 105 'Run 105': official name used
  - OSM 31991129 ref 110a 'Krotten' is official 110a 'Run 110a': official name used
  - OSM 31991130 ref 110 'Lärchfilzkogel' is official 110 'Run 110': official name used
  - OSM 31991131 ref 107 '107' is official 107 'Run 107': official name used
  - OSM 31991132 ref 107 'Siebener' is official 107 'Run 107': official name used
  - OSM 31991134 ref 109 'Neuner' is official 109 'Run 109': official name used
  - OSM 31991137 ref 107 'Siebener' is official 107 'Run 107': official name used
  - OSM 31991138 ref 122a 'Sonnenmulde' is official 122a 'Run 122a': official name used
  - OSM 31991140 ref 123 'Reckmoos Süd' is official 123 'Run 123': official name used
  - OSM 31991145 ref 121b 'Reckmoos Nord' is official 121b 'Run 121b': official name used
  - OSM 48507856 ref 56 'Sonnhofabfahrt' is official 56 'Run 56': official name used
  - OSM 48507859 ref 70 'Familienabfahrt' is official 70 'Run 70': official name used
  - OSM 48507862 ref 75 'Roßwald' is official 75 'Ski route 75': official name used
  - OSM 48507863 ref 76 'Zum Sunliner - Saalbach' is official 76 'Run 76': official name used
  - OSM 48507864 ref 77 'Hasenauabfahrt' is official 77 'Run 77': official name used
  - OSM 48507867 ref 70 'Reiterkogel Mitte' is official 70 'Run 70': official name used
  - OSM 48507872 ref 146 'Bärnkogelabfahrt - Saalbach' is official 146 'Run 146': official name used
  - OSM 49435918 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 51816205 ref 15 'Sonnkogelpiste' is official 15 'Run 15': official name used
  - OSM 51817392 ref 11 'Skiweg Sonnengrat' is official 11 'Run 11': official name used
  - OSM 52253329 ref 2a 'Jausernabfahrt' is official 2a 'Run 2a': official name used
  - OSM 52253334 ref 54 'Trasse Hochalm' is official 54 'Run 54': official name used
  - OSM 77450008 ref 207 'Skiroute 207' is official 207 'Ski route 207': official name used
  - OSM 93248055 ref 1 'Schattberg Nord Abfahrt' is official 1 'Run 1': official name used
  - OSM 93248056 ref 168 'Abfahrt Viehhofen' is official 168 'Run 168': official name used
  - OSM 98907831 ref 86 'Eibingabfahrt' is official 86 'Run 86': official name used
  - OSM 104394863 ref 212a 'Talstation 8er Sessel Asitzbahn' is official 212a 'Run 212a': official name used
  - OSM 104394864 ref 50 'Spieleck' is official 50 'Run 50': official name used
  - OSM 104394868 ref 84 'Skiweg Hochalmexpress' is official 84 'Run 84': official name used
  - OSM 104394871 ref 72 'Bachabfahrt' is official 72 'Run 72': official name used
  - OSM 104394875 ref 50a 'Standard' is official 50a 'Run 50a': official name used
  - OSM 104394884 ref 153 'Asterabfahrt (WM-Abfahrt)' is official 153 'Run 153': official name used
  - OSM 104394886 ref 51 'Spieleck' is official 51 'Run 51': official name used
  - OSM 104394891 ref 165 'Schönleiten Mittelstation' is official 165 'Run 165': official name used
  - OSM 104401152 ref 8 'Westabfahrt' is official 8 'Run 8': official name used
  - OSM 104401157 ref 2 'Jausernabfahrt' is official 2 'Run 2': official name used
  - OSM 104403129 ref 12 'Sonnengratpiste' is official 12 'Run 12': official name used
  - OSM 104515858 ref 15 'Sonnkogelpiste' is official 15 'Run 15': official name used
  - OSM 104878017 ref 33 'Sonnenkogel Route' is official 33 'Run 33': official name used
  - OSM 105066246 ref 213 'Skiroute Leogang' is official 213 'Ski route 213': official name used
  - OSM 115245713 ref 15 'Sonnkogelpiste' is official 15 'Run 15': official name used
  - OSM 171065669 ref 121 'Reckmoos Nord' is official 121 'Run 121': official name used
  - OSM 178062034 ref 207 'Skiroute 207' is official 207 'Ski route 207': official name used
  - OSM 179476482 ref 152a 'Bergeralmabfahrt' is official 152a 'Run 152a': official name used
  - OSM 179476490 ref 152 'Maisabfahrt' is official 152 'Run 152': official name used
  - OSM 179476496 ref 165 'Schönleiten Mittelstation' is official 165 'Run 165': official name used
  - OSM 179476497 ref 165 'Schönleiten Mittelstation' is official 165 'Run 165': official name used
  - OSM 201222910 ref 78 'Wieshof' is official 78 'Run 78': official name used
  - OSM 306558013 ref 31a 'Zehner-Standardabfahrt' is official 31a 'Run 31a': official name used
  - OSM 306558014 ref 33 'Seekar Abfahrt bis Zehnerlift' is official 33 'Run 33': official name used
  - OSM 325933160 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 325947947 ref 166 'Kohlmais Mittelstation' is official 166 'Run 166': official name used
  - OSM 325953892 ref 163 'von Leogang nach Saalbach' is official 163 'Run 163': official name used
  - OSM 325974633 ref 34 'Seekar Abfahrt' is official 34 'Run 34': official name used
  - OSM 325974641 ref 10 'Flutlicht' is official 10 'Run 10': official name used
  - OSM 325974647 ref 32 'Zehner-Familienabfahrt' is official 32 'Run 32': official name used
  - OSM 336983951 ref 152 'Maisabfahrt' is official 152 'Run 152': official name used
  - OSM 336983954 ref 152 'Maisabfahrt' is official 152 'Run 152': official name used
  - OSM 347919883 ref 70a 'Familienabfahrt' is official 70a 'Run 70a': official name used
  - OSM 347919884 ref 70a 'Familienabfahrt' is official 70a 'Run 70a': official name used
  - OSM 348427189 ref 207 'Skiroute 207' is official 207 'Ski route 207': official name used
  - OSM 367304922 ref 110b '110b' is official 110b 'Run 110b': official name used
  - OSM 374799987 ref 152a 'Bergeralmabfahrt' is official 152a 'Run 152a': official name used
  - OSM 377059923 ref 125 'Vierstadlalm' is official 125 'Run 125': official name used
  - OSM 377212241 ref 108 'Jägersteig' is official 108 'Run 108': official name used
  - OSM 377212242 ref 101 '101' is official 101 'Run 101': official name used
  - OSM 377212243 ref 109 '9' is official 109 'Run 109': official name used
  - OSM 419953981 ref 3 'Abfahrt Buchensteinwand' is official 3 'Run 3': official name used
  - OSM 419953992 ref 5 'Abfahrt Panoramabahn' is official 5 'Run 5': official name used
  - OSM 419953995 ref 1 'Familienabfahrt' is official 1 'Run 1': official name used
  - OSM 419954000 ref 1b '1b' is official 1b 'Run 1b': official name used
  - OSM 419954001 ref 2 'Abfahrt Kammbergalpe' is official 2 'Run 2': official name used
  - OSM 419954009 ref 9 'Abfahrt Hochfilzen II' is official 9 'Ski route 9': official name used
  - OSM 429088526 ref 165 'Schönleiten Mittelstation' is official 165 'Run 165': official name used
  - OSM 440953089 ref 83 'Zur Talstation Sunliner' is official 83 'Run 83': official name used
  - OSM 440953247 ref 85 'Gratabfahrt' is official 85 'Run 85': official name used
  - OSM 443154889 ref 212 '212' is official 212 'Run 212': official name used
  - OSM 443155337 ref 211 '211' is official 211 'Run 211': official name used
  - OSM 478045087 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 478045088 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 478045092 ref 160 'Bergeralmabfahrt' is official 160 'Run 160': official name used
  - OSM 550702162 ref 50a 'Standard' is official 50a 'Run 50a': official name used
  - OSM 550906695 ref 40a '40a Zwölferkogel - Nordabfahrt' is official 40a 'Run 40a': official name used
  - OSM 628075945 ref 71 'Bachabfahrt' is official 71 'Run 71': official name used
  - OSM 628083723 ref 82 'Zur Reiterkogel Mittelstation' is official 82 'Run 82': official name used
  - OSM 628083727 ref 74 'Anakonda' is official 74 'Run 74': official name used
  - OSM 628083733 ref 31a 'Zehner-Standardabfahrt' is official 31a 'Run 31a': official name used
  - OSM 664986363 ref 86 'Eibingabfahrt' is official 86 'Run 86': official name used
  - OSM 665006060 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 712730688 ref 30 'Skimovie Strecke' is official 30 'Run 30': official name used
  - OSM 760016561 ref 106 'Maiskopf' is official 106 'Run 106': official name used
  - OSM 775370225 ref 205 '205' is official 205 'Run 205': official name used
  - OSM 777527750 ref 109 '9' is official 109 'Run 109': official name used
  - OSM 777653524 ref 110b '110b' is official 110b 'Run 110b': official name used
  - OSM 816279953 ref 145 'Skiweg Bernkogel-Schattberg' is official 145 'Run 145': official name used
  - OSM 845518414 ref 108a 'F6' is official 108a 'Run 108a': official name used
  - OSM 909085447 ref 168 'Abfahrt Viehhofen' is official 168 'Run 168': official name used
  - OSM 909085453 ref 168 'Hecherbergweg' is official 168 'Run 168': official name used
  - OSM 909085454 ref 168 'Abfahrt Viehhofen' is official 168 'Run 168': official name used
  - OSM 909085455 ref 168 'Abfahrt Viehhofen' is official 168 'Run 168': official name used
  - OSM 909085456 ref 168 'Abfahrt Viehhofen' is official 168 'Run 168': official name used
  - OSM 909085457 ref 168 'Abfahrt Viehhofen' is official 168 'Run 168': official name used
  - OSM 982774511 ref 57 'Roßwald' is official 57 'Run 57': official name used
  - OSM 1017576852 ref 79 'Reiteralmabfahrt' is official 79 'Run 79': official name used
  - OSM 1017576853 ref 80 'Reiterkogel Mittelstation' is official 80 'Run 80': official name used
  - OSM 1017576855 ref 80 'Reiterkogel Mittelstation' is official 80 'Run 80': official name used
  - OSM 1017638571 ref 8a 'Westabfahrt' is official 8a 'Run 8a': official name used
  - OSM 1017638573 ref 8a 'Westabfahrt' is official 8a 'Run 8a': official name used
  - OSM 1017638578 ref 166 'Schönleiten Mittelstation' is official 166 'Run 166': official name used
  - OSM 1017649127 ref 164 'von Leogang nach Saalbach' is official 164 'Run 164': official name used
  - OSM 1017649129 ref 164 'von Leogang nach Saalbach' is official 164 'Run 164': official name used
  - OSM 1017649134 ref 215 'Talstation 8er Sessel Asitzbahn' is official 215 'Run 215': official name used
  - OSM 1017649135 ref 215 'Talstation 8er Sessel Asitzbahn' is official 215 'Run 215': official name used
  - OSM 1017649136 ref 216 'Talstation 8er Sessel Asitzbahn' is official 216 'Run 216': official name used
  - OSM 1017649137 ref 212 'Talstation 8er Sessel Asitzbahn' is official 212 'Run 212': official name used
  - OSM 1017765469 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 1017765472 ref 86 'Eibingabfahrt' is official 86 'Run 86': official name used
  - OSM 1017771696 ref 168 'Abfahrt Viehhofen' is official 168 'Run 168': official name used
  - OSM 1017771699 ref 204 '204' is official 204 'Run 204': official name used
  - OSM 1017771700 ref 205 '205' is official 205 'Run 205': official name used
  - OSM 1019748233 ref 158 'Bergeralmabfahrt' is official 158 'Run 158': official name used
  - OSM 1019748234 ref 158 'Bergeralmabfahrt' is official 158 'Run 158': official name used
  - OSM 1019748235 ref 158 'Bergeralmabfahrt' is official 158 'Run 158': official name used
  - OSM 1019764343 ref 152a 'Maisabfahrt' is official 152a 'Run 152a': official name used
  - OSM 1019764344 ref 153a 'Asterabfahrt (WM-Abfahrt)' is official 153a 'Run 153a': official name used
  - OSM 1026418951 ref 36a 'Worldcup Zwolferkogel' is official 36a 'Run 36a': official name used
  - OSM 1031005201 ref 36 'Worldcup Zwolferkogel' is official 36 'Run 36': official name used
  - OSM 1137756676 ref 108a '108a' is official 108a 'Run 108a': official name used
  - OSM 1152344700 ref 207 'Skiroute 207' is official 207 'Ski route 207': official name used
  - OSM 1152344703 ref 208 'Skiroute 208' is official 208 'Ski route 208': official name used
  - OSM 1232440610 ref 12 'Sonnengratpiste' is official 12 'Run 12': official name used
  - OSM 1239834880 ref 146 'Bärnkogelabfahrt - Saalbach' is official 146 'Run 146': official name used
  - OSM 1244013937 ref 5 'Abfahrt Panoramabahn' is official 5 'Run 5': official name used
  - OSM 1244013938 ref 3 'Abfahrt Buchensteinwand' is official 3 'Run 3': official name used
  - OSM 1244018068 ref 2a 'Skiweg Abfahrt 2' is official 2a 'Run 2a': official name used
  - OSM 1244018069 ref 2a 'Skiweg Abfahrt 2' is official 2a 'Run 2a': official name used
  - OSM 1246026072 ref 1c '1c' is official 1c 'Run 1c': official name used
  - OSM 1246465279 ref 4 'Romed Baumann Abfahrt' is official 4 'Run 4': official name used
  - OSM 1305803367 ref 168 'Abfahrt Viehhofen' is official 168 'Run 168': official name used
  - OSM 1317303815 ref 211 '211' is official 211 'Run 211': official name used
  - OSM 1317315714 ref 205a '205a' is official 205a 'Run 205a': official name used
  - OSM 1370265776 ref 31a 'Zehner-Standardabfahrt' is official 31a 'Run 31a': official name used
  - OSM 1390214143 ref 107b '107b' is official 107b 'Run 107b': official name used
  - OSM 1390214144 ref 107b '107b' is official 107b 'Run 107b': official name used
  - OSM 1390214145 ref 110 'Lärchfilzkogel' is official 110 'Run 110': official name used
  - OSM 1390214146 ref 108 'Jägersteig' is official 108 'Run 108': official name used
  - OSM 1390215113 ref 107 '107' is official 107 'Run 107': official name used
  - OSM 1390215114 ref 107 '107' is official 107 'Run 107': official name used
  - OSM 1390215116 ref 110b '110b' is official 110b 'Run 110b': official name used
  - OSM 1408245935 ref 211a '211a' is official 211a 'Run 211a': official name used
  - OSM 1408245936 ref 211 '211' is official 211 'Run 211': official name used
  - OSM 1408245937 ref 211 '211' is official 211 'Run 211': official name used
  - OSM 1422714334 ref 122 'Sonnenmulde' is official 122 'Run 122': official name used
  - OSM 1422714335 ref 122 'Sonnenmulde' is official 122 'Run 122': official name used
  - OSM 1445794293 ref 1 'Schattberg Nord Abfahrt' is official 1 'Run 1': official name used
  - OSM 1445794301 ref 122 'Reckmoos Süd' is official 122 'Run 122': official name used
  - OSM 1445794302 ref 122 'Reckmoos Süd' is official 122 'Run 122': official name used
  - OSM 1445794303 ref 122a 'Sonnenmulde' is official 122a 'Run 122a': official name used
  - OSM 1445794304 ref 122 'Sonnenmulde' is official 122 'Run 122': official name used
  - OSM 1445794305 ref 160 'Bergeralmabfahrt' is official 160 'Run 160': official name used
  - OSM 1445794306 ref 155 'Panoramaabfahrt' is official 155 'Run 155': official name used
  - OSM 1445794307 ref 158 'Bergeralmabfahrt' is official 158 'Run 158': official name used
  - OSM 1445794308 ref 2 'Jausernabfahrt' is official 2 'Run 2': official name used
  - OSM 1445794313 ref 2 'Jausernabfahrt' is official 2 'Run 2': official name used
  - OSM 1445794316 ref 40 '40 Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 1445794318 ref 30 'Familienabfahrt' is official 30 'Run 30': official name used
  - OSM 1445794319 ref 30 'Familienabfahrt' is official 30 'Run 30': official name used
  - OSM 1445794320 ref 30 'Familienabfahrt' is official 30 'Run 30': official name used
  - OSM 1445794321 ref 50 'Spieleck' is official 50 'Run 50': official name used
  - OSM 1445794324 ref 80 'Reiterkogel Mittelstation' is official 80 'Run 80': official name used
  - OSM 1445794327 ref 123 'Reckmoos Süd' is official 123 'Run 123': official name used
  - OSM 1445794328 ref 122 'Reckmoos Süd' is official 122 'Run 122': official name used
  - OSM 1445794329 ref 109 '9' is official 109 'Run 109': official name used
  - OSM 1445794330 ref 109 'Neuner' is official 109 'Run 109': official name used
  - OSM 1445794331 ref 110 'Lärchfilzkogel' is official 110 'Run 110': official name used
  - OSM 1445794332 ref 110 'Lärchfilzkogel' is official 110 'Run 110': official name used
  - OSM 1445794335 ref 87 'Reiterkogel Ostabfahrt' is official 87 'Run 87': official name used
  - OSM 1445794340 ref 153a 'Asterabfahrt (WM-Abfahrt)' is official 153a 'Run 153a': official name used
  - OSM 1445794342 ref 153 'Asterabfahrt (WM-Abfahrt)' is official 153 'Run 153': official name used
  - OSM 1445794343 ref 152a 'Bergeralmabfahrt' is official 152a 'Run 152a': official name used
  - OSM 1445794344 ref 155 'Panoramaabfahrt' is official 155 'Run 155': official name used
  - OSM 1445794345 ref 155 'Panoramaabfahrt' is official 155 'Run 155': official name used
  - OSM 1445794346 ref 159 'Hartlabfahrt' is official 159 'Run 159': official name used
  - OSM 1445794347 ref 159 'Hartlabfahrt' is official 159 'Run 159': official name used
  - OSM 1445794348 ref 161 'Schönleiten Talstation' is official 161 'Run 161': official name used
  - OSM 1445794349 ref 161 'Schönleiten Talstation' is official 161 'Run 161': official name used
  - OSM 1445794352 ref 211 '211' is official 211 'Run 211': official name used
  - OSM 1445794353 ref 212 '212' is official 212 'Run 212': official name used
  - OSM 1445794355 ref 212 'Talstation 8er Sessel Asitzbahn' is official 212 'Run 212': official name used
  - OSM 1445794359 ref 164 'von Leogang nach Saalbach' is official 164 'Run 164': official name used
  - OSM 1445823328 ref 152 'Maisabfahrt' is official 152 'Run 152': official name used
  - OSM 1445823330 ref 160 'Bergeralmabfahrt' is official 160 'Run 160': official name used
  - OSM 1445823331 ref 166 'Schönleiten Mittelstation' is official 166 'Run 166': official name used
  - OSM 1445836556 ref 10 'Flutlicht' is official 10 'Run 10': official name used
  - OSM 1445836557 ref 10 'Flutlicht' is official 10 'Run 10': official name used
  - OSM 1445836561 ref 146 'Bärnkogelabfahrt - Saalbach' is official 146 'Run 146': official name used
  - OSM 1445836564 ref 70 'Familienabfahrt' is official 70 'Run 70': official name used
  - OSM 1445836565 ref 56 'Sonnhofabfahrt' is official 56 'Run 56': official name used
  - OSM 1445836566 ref 56 'Sonnhofabfahrt' is official 56 'Run 56': official name used
  - OSM 1445836568 ref 50 'Spieleck' is official 50 'Run 50': official name used
  - OSM 1445836569 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 1445836570 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 1445836571 ref 40 'Zwölferkogel - Nordabfahrt' is official 40 'Run 40': official name used
  - OSM 1445836573 ref 30 'Familienabfahrt' is official 30 'Run 30': official name used
  - OSM 1445836575 ref 36a 'Worldcup Zwolferkogel' is official 36a 'Run 36a': official name used
  - OSM 1445836577 ref 8a 'Westabfahrt' is official 8a 'Run 8a': official name used
  - OSM 1445836578 ref 8a 'Westabfahrt' is official 8a 'Run 8a': official name used
  - OSM 1445836580 ref 10 'Flutlicht' is official 10 'Run 10': official name used
  - OSM 1445843246 ref 205 '205' is official 205 'Run 205': official name used
  - OSM 1445843247 ref 204 '204' is official 204 'Run 204': official name used
  - OSM 1445847993 ref 87 'Reiterkogel Ostabfahrt' is official 87 'Run 87': official name used
  - OSM 1451046011 ref 14 'Piste 14' is official 14 'Run 14': official name used
  - OSM 1551695826 ref 207 'Skiroute 207' is official 207 'Ski route 207': official name used
  - OSM 1551695827 ref 207 'Skiroute 207' is official 207 'Ski route 207': official name used
  - OSM 1551695829 ref 209 'Skiroute 209' is official 209 'Ski route 209': official name used
  - OSM 1551695831 ref 208a 'Skiroute 208a' is official 208a 'Ski route 208a': official name used
  - OSM 1551695832 ref 208 'Skiroute 208' is official 208 'Ski route 208': official name used
  - OSM 1551695834 ref 210 'Skiroute 210' is official 210 'Ski route 210': official name used
  - OSM 1551698790 ref 203a 'Skiroute 203a' is official 203a 'Ski route 203a': official name used
- **run / named** (2)
  - OSM 1017568621 'Zwölferkogel - Nordabfahrt' is 'Run 40' (patches.json nameRuns: two 9 m and 15 m pieces tagged ref 14 but named 'Zwölferkogel - Nordabfahrt', the OSM name…)
  - OSM 1127331745 'Zwölferkogel - Nordabfahrt' is 'Run 40' (patches.json nameRuns: two 9 m and 15 m pieces tagged ref 14 but named 'Zwölferkogel - Nordabfahrt', the OSM name…)
- **run / osm-not-official** (55)
  - OSM 30473238 'Sonnengalerie' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 31865569 'Bergeralmabfahrt' (B, Saalbach) is not on the official list: kept with OSM colour
  - OSM 48507861 'Verbindung Reiterkogelbahn Hasenaurbahn' (B, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 51816670 'Osthangpiste' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 104516943 'Rodeo Buckelpiste' (K, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 115245717 'Eiskanal Route' (U, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 319891890 'Schmiedhofpiste' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 319926538 'Funslope XXL' (P, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 319926539 'Snowpark-Areal' (P, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 334660177 'Snowtrail Spieleck 6er' (P, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 334660426 'Skiroute zum Wallegghof' (R, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 334663620 'Skiweg Wallegghof' (U, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 339627432 'Skiweg Wallegghof' (U, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 339627433 'Skiweg Wallegghof' (U, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 419954007 'Steilhang' (K, Fieberbrunn) is not on the official list: kept with OSM colour
  - OSM 419954011 'Abfahrt Hochfilzen' (B, Fieberbrunn) is not on the official list: kept with OSM colour
  - OSM 478512401 'Tannwaldabfahrt' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 513219368 'Viehhofen-Abfahrt (Skiroute)' (B, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 540021435 'Funslope XXL' (P, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 540021437 'Funslope XXL' (P, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 628083722 'Snowtrail Reiterkogel' (P, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 628083728 'Ausfahrt Anakonda-Hochalm' (B, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 628083730 'Snowtrail Rosswaldhütte' (P, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 628083731 'Zum Kendlhof' (U, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 628083732 'Zum Stererhof' (U, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 642160094 'Übungslift Kreuzkapelle' (B, Saalbach) is not on the official list: kept with OSM colour
  - OSM 664986364 'Skiroute Eibing' (U, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 712730687 'Neue Hochmaispiste' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 712730689 'Funslope XXL' (P, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 712730690 'Funslope XXL' (P, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 712730691 'Funslope XXL' (P, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 712730692 'Funslope XXL' (P, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 712730693 'Alte Hochmaispiste' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 712730694 'Sonnenkogel Route' (U, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 760003936 'Rennstrecke' (R, Fieberbrunn) is not on the official list: kept with OSM colour
  - OSM 775370224 'NITRO Snow Park Leogang' (P, Leogang) is not on the official list: kept with OSM colour
  - OSM 777556611 'Snowtrail NITRO Trail' (P, Leogang) is not on the official list: kept with OSM colour
  - OSM 777556613 'Snowtrail Montelino Trail' (P, Saalbach) is not on the official list: kept with OSM colour
  - OSM 791544198 'Umfahrung Steilhang' (B, Fieberbrunn) is not on the official list: kept with OSM colour
  - OSM 995510591 'Snowtrail Rosswaldhütte' (P, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 1017583632 'Snowtrail Hintermais' (P, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 1017638570 'Westabfahrt' (R, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 1032658985 'Women DH Start' (R, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 1110875436 'Almbahntrail' (P, Leogang) is not on the official list: kept with OSM colour
  - OSM 1246465280 'Trainingsstrecke' (R, Fieberbrunn) is not on the official list: kept with OSM colour
  - OSM 1246465283 'Übungslift Hochfilzen' (B, Fieberbrunn) is not on the official list: kept with OSM colour
  - OSM 1246465284 'Zauberteppich' (B, Fieberbrunn) is not on the official list: kept with OSM colour
  - OSM 1357221171 'Tannwaldabfahrt' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 1359529208 'Tannwaldabfahrt' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 1359529209 'Tannwaldabfahrt' (K, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 1365627362 'Family Park' (P, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 1445836563 'Verbindung Reiterkogelbahn Hasenaurbahn' (B, Hinterglemm) is not on the official list: kept with OSM colour
  - OSM 1456228266 'X4 Skiroute Viehhofen neu' (R, Viehhofen) is not on the official list: kept with OSM colour
  - OSM 1551695833 'Skiroute' (R, Leogang) is not on the official list: kept with OSM colour
  - OSM 1551921487 'Rodeo Buckelpiste' (K, Viehhofen) is not on the official list: kept with OSM colour
- **run / removed** (70)
  - OSM 30473154 '' 17 m: scope: Schmittenhöhe
  - OSM 30473238 'Sonnengalerie' 458 m: scope: Schmittenhöhe
  - OSM 51816205 'Sonnkogelpiste' 37 m: scope: Schmittenhöhe
  - OSM 51816669 '' 162 m: scope: Schmittenhöhe
  - OSM 51816670 'Osthangpiste' 540 m: scope: Schmittenhöhe
  - OSM 51817392 'Skiweg Sonnengrat' 128 m: scope: Schmittenhöhe
  - OSM 104403129 'Sonnengratpiste' 180 m: scope: Schmittenhöhe
  - OSM 104515858 'Sonnkogelpiste' 19 m: scope: Schmittenhöhe
  - OSM 104516943 'Rodeo Buckelpiste' 386 m: scope: Schmittenhöhe
  - OSM 104878017 'Sonnenkogel Route' 120 m: scope: Schmittenhöhe
  - OSM 115245713 'Sonnkogelpiste' 511 m: scope: Schmittenhöhe
  - OSM 115245717 'Eiskanal Route' 340 m: scope: Schmittenhöhe
  - OSM 319891890 'Schmiedhofpiste' 412 m: scope: Schmittenhöhe
  - OSM 319926538 'Funslope XXL' 666 m: scope: Schmittenhöhe
  - OSM 319926539 'Snowpark-Areal' 512 m: scope: Schmittenhöhe
  - OSM 419953981 'Abfahrt Buchensteinwand' 1135 m: scope: Pillersee-Hochfilzen
  - OSM 419953992 'Abfahrt Panoramabahn' 720 m: scope: Pillersee-Hochfilzen
  - OSM 419953995 'Familienabfahrt' 3225 m: scope: Pillersee-Hochfilzen
  - OSM 419954000 '1b' 200 m: scope: Pillersee-Hochfilzen
  - OSM 419954001 'Abfahrt Kammbergalpe' 1668 m: scope: Pillersee-Hochfilzen
  - OSM 419954007 'Steilhang' 152 m: scope: Pillersee-Hochfilzen
  - OSM 419954009 'Abfahrt Hochfilzen II' 1060 m: scope: Pillersee-Hochfilzen
  - OSM 419954011 'Abfahrt Hochfilzen' 739 m: scope: Pillersee-Hochfilzen
  - OSM 478512401 'Tannwaldabfahrt' 1758 m: scope: Schmittenhöhe
  - OSM 513219368 'Viehhofen-Abfahrt (Skiroute)' 1745 m: scope: Schmittenhöhe
  - OSM 540021435 'Funslope XXL' 12 m: scope: Schmittenhöhe
  - OSM 540021437 'Funslope XXL' 185 m: scope: Schmittenhöhe
  - OSM 712730686 '' 29 m: scope: Schmittenhöhe
  - OSM 712730687 'Neue Hochmaispiste' 624 m: scope: Schmittenhöhe
  - OSM 712730688 'Skimovie Strecke' 328 m: scope: Schmittenhöhe
  - OSM 712730689 'Funslope XXL' 12 m: scope: Schmittenhöhe
  - OSM 712730690 'Funslope XXL' 184 m: scope: Schmittenhöhe
  - OSM 712730691 'Funslope XXL' 45 m: scope: Schmittenhöhe
  - OSM 712730692 'Funslope XXL' 11 m: scope: Schmittenhöhe
  - OSM 712730693 'Alte Hochmaispiste' 431 m: scope: Schmittenhöhe
  - OSM 712730694 'Sonnenkogel Route' 456 m: scope: Schmittenhöhe
  - OSM 766285969 '' 39 m: scope: Schmittenhöhe
  - OSM 1127868006 '' 316 m: scope: Schmittenhöhe
  - OSM 1232440610 'Sonnengratpiste' 134 m: scope: Schmittenhöhe
  - OSM 1244013937 'Abfahrt Panoramabahn' 39 m: scope: Pillersee-Hochfilzen
  - OSM 1244013938 'Abfahrt Buchensteinwand' 116 m: scope: Pillersee-Hochfilzen
  - OSM 1244018068 'Skiweg Abfahrt 2' 396 m: scope: Pillersee-Hochfilzen
  - OSM 1244018069 'Skiweg Abfahrt 2' 1033 m: scope: Pillersee-Hochfilzen
  - OSM 1246026072 '1c' 173 m: scope: Pillersee-Hochfilzen
  - OSM 1246465276 '' 258 m: scope: Pillersee-Hochfilzen
  - OSM 1246465277 '' 46 m: scope: Pillersee-Hochfilzen
  - OSM 1246465278 '' 50 m: scope: Pillersee-Hochfilzen
  - OSM 1246465279 'Romed Baumann Abfahrt' 1059 m: scope: Pillersee-Hochfilzen
  - OSM 1246465280 'Trainingsstrecke' 577 m: scope: Pillersee-Hochfilzen
  - OSM 1246465283 'Übungslift Hochfilzen' 146 m: scope: Pillersee-Hochfilzen
  - OSM 1246465284 'Zauberteppich' 27 m: scope: Pillersee-Hochfilzen
  - OSM 1357221171 'Tannwaldabfahrt' 383 m: scope: Schmittenhöhe
  - OSM 1359529208 'Tannwaldabfahrt' 772 m: scope: Schmittenhöhe
  - OSM 1359529209 'Tannwaldabfahrt' 175 m: scope: Schmittenhöhe
  - OSM 1456228266 'X4 Skiroute Viehhofen neu' 1303 m: scope: Schmittenhöhe
  - OSM 1475219186 '' 7375 m: unnamed and 7.4 km long (phantom)
  - OSM 1551691453 '' 312 m: scope: Schmittenhöhe
  - OSM 1551921487 'Rodeo Buckelpiste' 198 m: scope: Schmittenhöhe
  - OSM 1422714336 '' 148 m: duplicate of OSM 29831452 'Run 123a'
  - OSM 1358330894 '' 29 m: duplicate of OSM 31991128 'Run 105'
  - OSM 1358330895 '' 11 m: duplicate of OSM 31991128 'Run 105'
  - OSM 1389430110 '' 15 m: duplicate of OSM 443155337 'Run 211'
  - OSM 777653524 '110b' 8 m: duplicate of OSM 367304922 'Run 110b'
  - OSM 1358330887 '' 28 m: duplicate of OSM 377212242 'Run 101'
  - OSM 1445794300 '' 9 m: duplicate of OSM 1363977528 'Run 124'
  - OSM 665006060 'Zwölferkogel - Nordabfahrt' 93 m: duplicate of OSM 1367623308 ''
  - OSM 1127331745 'Zwölferkogel - Nordabfahrt' 15 m: duplicate of OSM 1367623308 ''
  - OSM 1017568621 'Zwölferkogel - Nordabfahrt' 9 m: duplicate of OSM 1367623308 ''
  - OSM 1445836579 '' 14 m: duplicate of OSM 1389428688 ''
  - OSM 1445794323 '' 10 m: duplicate of OSM 1017576859 ''
- **run / renamed** (1)
  - OSM 377212240 '4' shown as '' (patches.json renameRuns)
<!-- build_region:end -->
