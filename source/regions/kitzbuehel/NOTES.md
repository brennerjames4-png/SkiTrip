# KitzSki Kitzbühel (Hahnenkamm, Fleckalm, Pengelstein, Jochberg, Pass Thurn) and Kitzbüheler Horn: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 13:03 UTC by `python3 source/pipeline/build_region.py kitzbuehel` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N47_00_E012_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://maps.mail.ru/osm/tools/overpass/api/interpreter), fetched 2026-12-07 12:20 UTC, OSM data as of 2026-12-07T12:18:50Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 348 × 524 = 182,352 nodes at 50 m over bbox s 47.25 w 12.27 n 47.485 e 12.5.
- Height range 699–2337 m. `hm.txt` is Uint16 of (h − 600) × 10, so it covers 600–7153 m: no clipping.
- Tree cover by height band (WorldCover): 700: 23%; 800: 33%; 900: 55%; 1000: 64%; 1100: 67%; 1200: 72%; 1300: 68%; 1400: 62%; 1500: 53%; 1600: 46%; 1700: 31%; 1800: 11%; 1900: 2%; 2000: 1%; 2100: 1%; 2200: 0%.
- Fast load (`build.json` fastLoad): 20,450 of 45,153 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

47 of 57 official lifts drawn from OSM. 85 of 88 stations are within ±15 m of the official altitude; 3 lifts have a station further off. 1 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
| A1 | Hahnenkammbahn | g | 782 | 776 (-6) | 1660 | 1649 (-11) |  |
| A3 | Rasmusleiten | s | 788 | 791 (+3) | 869 | 872 (+3) |  |
| A5 | Ganslern | c | 778 | 778 (-0) | 1002 | 1003 (+1) |  |
| A8 | Walde | c | 1512 | 1502 (-10) | 1706 | 1697 (-9) |  |
| B1 | Fleckalmbahn | g | 814 | 809 (-5) | 1801 | 1776 (-25) | top off > 15 m |
| B2 | Maierlbahn | g | 885 | 881 (-4) | 1565 | 1552 (-13) |  |
| B3 | Ochsalmbahn | c | 1472 | 1471 (-1) | 1784 | 1777 (-7) |  |
| B4 | Sonnenrast | c | 1667 | 1660 (-7) | 1799 | 1789 (-10) |  |
| B5 | Ehrenbachhöhe | c | 1436 | 1436 (+0) | 1800 | 1788 (-12) |  |
| C1 | Steinbergkogel | c | 1446 | 1447 (+1) | 1969 | 1959 (-10) |  |
| C2 | Jufen | c | 1664 | 1660 (-4) | 1964 | 1953 (-11) |  |
| D1 | Pengelstein I | g | 934 | 932 (-2) | 1546 | 1541 (-5) |  |
| D2 | Pengelstein II | c | 1369 | 1368 (-1) | 1934 | 1925 (-9) |  |
| D3 | Brunn | c | 1464 | 1457 (-7) | 1896 | 1890 (-6) |  |
| D4 | Silberstube | c | 1717 | 1710 (-7) | 1899 | 1888 (-11) |  |
| D5 | Kasereck | c | 1713 | 1708 (-5) | 1934 | 1926 (-8) |  |
| D6 | Hieslegg | c | 1458 | 1452 (-6) | 1935 | 1926 (-9) |  |
| D7 | Usterkar | s | 1879 | 1875 (-4) | 1925 | 1917 (-8) |  |
| D8 | Hochsaukaser | c | 1630 | 1623 (-7) | 1939 | 1925 (-14) |  |
| D9 | 3-S-Bahn | g | 1785 | 1777 (-8) | 1922 | 1913 (-9) | reversed in OSM |
| E1 | Gaisberg | c | 834 | 831 (-3) | 1269 | 1267 (-2) |  |
| E2 | Übungslift Seewiesen Kirchberg (Schatzerlift) | s | 821 | 821 (-0) | 872 | 872 (+0) | ride time estimated, no official altitude: terrain used |
| E3 | Übungslift Reith | s | 778 | 778 (-0) | 874 | 874 (-0) | ride time estimated, no official altitude: terrain used |
| F1 | Wagstättbahn | g | 933 | 931 (-2) | 1742 | 1721 (-21) | top off > 15 m |
| F2 | Hausleiten | s | 912 | 909 (-3) | 1013 | 1018 (+5) |  |
| F3 | Talsen | c | 1267 | 1265 (-2) | 1800 | 1789 (-11) |  |
| F4 | Bärenbadkogel 1 | c | 1269 | 1270 (+1) | 1611 | 1609 (-2) |  |
| F5 | Bärenbadkogel 2 | c | 1497 | 1488 (-9) | 1872 | 1860 (-12) |  |
| F6 | Gauxjoch | c | 1740 | 1736 (-4) | 1867 | 1862 (-5) |  |
| F7 | Trattenbach | c | 1508 | 1507 (-1) | 1816 | 1811 (-5) |  |
| G1 | Resterhöhe | c | 1270 | 1272 (+2) | 1786 | 1772 (-14) |  |
| G2 | Pass Thurn | s | 1275 | 1272 (-3) | 1309 | 1310 (+1) |  |
| G4 | Resterkogel | c | 1704 | 1695 (-9) | 1897 | 1886 (-11) |  |
| G5 | Hanglalm | c | 1596 | 1584 (-12) | 1944 | 1934 (-10) |  |
| G6 | Hartkaser | c | 1714 | 1704 (-10) | 1977 | 1966 (-11) |  |
| G7 | Zweitausender | c | 1516 | 1518 (+2) | 1999 | 1988 (-11) |  |
| G8 | Panoramabahn Kitzbüheler Alpen I | g | 807 | 802 (-5) | 1235 | 1230 (-5) |  |
| G9 | Panoramabahn Kitzbüheler Alpen II | g | 1236 | 1230 (-6) | 1896 | 1887 (-9) |  |
| H1 | Hornbahn I | g | 770 | 765 (-5) | 1276 | 1269 (-7) |  |
| H2 | Hornbahn II | g | 1276 | 1269 (-7) | 1664 | 1655 (-9) |  |
| H3 | Horngipfelbahn | g | 1278 | 1267 (-11) | 1966 | 1954 (-12) |  |
| H4 | Raintal | g | 1461 | 1452 (-9) | 1965 | 1955 (-10) |  |
| H5 | Brunelle | c | 1581 | 1581 (-0) | 1968 | 1963 (-5) |  |
| H6 | Alpenhaus | c | 1561 | 1557 (-4) | 1670 | 1661 (-9) |  |
| H7 | Hornköpfl | c | 1557 | 1557 (-0) | 1774 | 1757 (-17) | top off > 15 m |
| H8 | Eggl | s | 1557 | 1557 (-0) | 1649 | 1645 (-4) |  |
| D10 | Übungslift Aschau | s | 1007 | 1007 (+0) | 1060 | 1060 (-0) | ride time estimated, no official altitude: terrain used |

Missing from OSM (not drawn): G3 Sun Kid Resterhöhe, B6 Streiteckmulde, E4 Sun Cord Reith, A7 Märchenwald, A6 Starthaus, A4 Ministreif, A2 Mocking, D11 Sun Kid Aschau, H9 Sun Kid Horn, H10 Trattalmmulde

### Runs

- 460 OSM run ways in the box; 292 kept as run pieces (168 removed as phantoms or duplicates).
- 94 of 108 current official runs matched to OSM; 14 missing from OSM: Gaisberg-Rennstrecke (Gaisberg and valley slopes), Übungswiese Reith I (Gaisberg and valley slopes), Übungswiese Reith II (Gaisberg and valley slopes), Kaser-Krin (Hahnenkamm-Pengelstein), Kälberwald (Hahnenkamm-Pengelstein), Übungswiese Aschau (Hahnenkamm-Pengelstein), Übungswiese Kirchberg (Hahnenkamm-Pengelstein), Verbindung Bärenbadkogel I + II (Jochberg-Resterhöhe), Wurzhöhe-Süd (67a) (Jochberg-Resterhöhe), Verbindung - Hartkaser (Jochberg-Resterhöhe), Verbindung - Resterhöhe (Jochberg-Resterhöhe), Verbindung - Resterkogel (Jochberg-Resterhöhe), Verbindung - Trattenbach (Jochberg-Resterhöhe), Verbindung - Trattalmmulde (Kitzbüheler Horn).
- Named OSM runs not on the official list (kept with OSM colour): Alpenhaus, Bärenland, Ganslernhang, Marchenwald, Mini Streif, Rasmusleiten, Schatzer, Skimovie Strecke, Skiroute, Snowpark, Starthaus, Sun Kid Aschau, Sun Kid Resterhöhe, SunKid, Talsenhöhe, Trattalm, Übungswiese.
- Piste length on the map by kind: B 91.4 km, K 18.5 km, P 1.3 km, R 61.9 km, U 28.4 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Streif-Rennstrecke | Hahnenkamm-Pengelstein | 3312 | 2797 | -15.5% | 2374 | 860 | 879 | +2.2% | 1665–805 | 1657–778 | outside 5% |
| Ganslern (slalom course) | Hahnenkamm-Pengelstein | 590 | — | — | — | 193 | — | — | — | — | not on the map |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Berggasthof Sonnbühel | 1650 | 1650 |
| Hochkitzbühel (bei Tomschy) | 1662 | 1649 |
| Hahnenkammstüberl (Hahnenkamm Stüberl) | 1710 | 1705 |
| Berghaus Tirol | — | 1707 |
| Hocheckhütte | — | 1629 |
| Seidlalm (Schilala) | 1206 | 1203 |
| Melkalm | 1620 | 1552 |
| Steinbergkogel Hütte | — | 1957 |
| Hochbrunn | — | 1717 |
| Gasthof Ehrenbachgraben (Restaurant Ehrenbachgraben) | — | 1451 |
| Ehrenbachhöhe (Bergrestaurant) | 1800 | 1765 |
| Sonnenrast (Berggasthof) | — | 1773 |
| Gasthof Ochsalm | 1470 | 1468 |
| s'Ochsal (s'Ochserl) | — | 1474 |
| Fleckalm (Gasthof) with Schirmbar | — | 1318 |
| Schi-Alm | 1045 | 1053 |
| Oberkaseralm | 1280 | 1293 |
| Sonnleitstadl | — | 1012 |
| Staudachstub'n | — | 929 |
| Maierl Alm | 1225 | 1217 |
| Gasthaus z'Röhrmoos | — | 879 |
| Pisten-Bistro Rohrerstadl (Roherstadl) | — | 1018 |
| Restaurant Pengelstein | 1938 | 1922 |
| P3 Lounge | 1938 | 1924 |
| Kitz Ski Bar & Lounge | — | 1917 |
| Skihitt'n Usterwies | 1400 | 1393 |
| Kitzalm | — | 936 |
| Gauxerstadl | — | 1142 |
| Gauxjochhütte | 1800 | 1739 |
| Trattenbachalm | 1636 | 1625 |
| Panorama Alm | 1990 | 1952 |
| Alpinlodge Sonnalm | 1750 | 1713 |
| Hanglalm | — | 1663 |
| Berggasthaus Resterhöhe | 1740 | 1729 |
| Moseralm | — | 1740 |
| Toni Alm | 1530 | 1527 |
| Bärenbadalm | 1883 | 1865 |
| Bruggeralm | 1365 | 1354 |
| Jagawurzhütte (Jägerwurzhütte) | 1530 | 1546 |
| Wagstätt-Alm | — | 1315 |
| Kitzbüheler Horn Gipfelhaus | — | 1965 |
| Alpenhaus Kitzbüheler Horn | — | 1659 |
| Hornköpflhütte | — | 1743 |
| Gaisbergalm / Gaisbergstüberl | — | 1266 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Kitzbühel | 3474 | 1235 | 103 | 47.436, 12.372, 47.462, 12.412 |
| Kirchberg in Tirol | 2748 | 740 | 65 | 47.438, 12.295, 47.458, 12.335 |
| Jochberg | 1407 | 373 | 25 | 47.368, 12.405, 47.392, 12.435 |
| Hollersbach and Mittersill | 2808 | 793 | 117 | 47.262, 12.405, 47.285, 12.5 |

### Transport links

0 bus and 12 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 166,191 |
| hm.txt | 486,272 |
| osm_towns.json | 1,572,768 |
| spots.json | 9,048 |
| roads.json | 28,181 |
| patches.json | 40,287 |
| runs_official.json | 8,030 |
| lifts_official.json | 14,632 |
| forest.txt | 243,136 |

### Mismatch log

- **hut / altitude** (5)
  - Melkalm: published 1620 m, terrain 1552 m at its position
  - Ehrenbachhöhe (Bergrestaurant): published 1800 m, terrain 1765 m at its position
  - Gauxjochhütte: published 1800 m, terrain 1739 m at its position
  - Panorama Alm: published 1990 m, terrain 1952 m at its position
  - Alpinlodge Sonnalm: published 1750 m, terrain 1713 m at its position
- **hut / not-placed** (1)
  - Bassgeiger Alm: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (3)
  - Übungslift Seewiesen Kirchberg (Schatzerlift): no official base/top altitude, terrain heights used
  - Übungslift Aschau: no official base/top altitude, terrain heights used
  - Übungslift Reith: no official base/top altitude, terrain heights used
- **lift / dropped** (1)
  - OSM 237374495 Harschbichl II (St. Johann in Tirol, a different ski area): its OSM ref H2 collides with Hornbahn II's official code (build.py DROP)
- **lift / joined** (1)
  - OSM 30854793 + 759139666: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (10)
  - official lift G3 Sun Kid Resterhöhe has no OSM line: not drawn
  - official lift B6 Streiteckmulde has no OSM line: not drawn
  - official lift E4 Sun Cord Reith has no OSM line: not drawn
  - official lift A7 Märchenwald has no OSM line: not drawn
  - official lift A6 Starthaus has no OSM line: not drawn
  - official lift A4 Ministreif has no OSM line: not drawn
  - official lift A2 Mocking has no OSM line: not drawn
  - official lift D11 Sun Kid Aschau has no OSM line: not drawn
  - official lift H9 Sun Kid Horn has no OSM line: not drawn
  - official lift H10 Trattalmmulde has no OSM line: not drawn
- **lift / osm-not-official** (24)
  - OSM 23443726 chair_lift 'Köglbahn' not in the official list: left out
  - OSM 23443727 chair_lift 'Almbahn' not in the official list: left out
  - OSM 39207599 gondola 'Wildkogelbahn II' not in the official list: left out
  - OSM 39207822 chair_lift 'Ganzeralm' not in the official list: left out
  - OSM 39209093 t-bar 'Braunkogel' not in the official list: left out
  - OSM 39209327 chair_lift 'Frühmesser X-Press' not in the official list: left out
  - OSM 39209432 gondola 'Wildkogelbahn I' not in the official list: left out
  - OSM 39250773 platter 'Ganzeralm' not in the official list: left out
  - OSM 39250774 platter 'Wolkenstein' not in the official list: left out
  - OSM 91607134 gondola 'Smaragdbahn I' not in the official list: left out
  - OSM 91607135 gondola 'Smaragdbahn II' not in the official list: left out
  - OSM 145634136 gondola 'KiWest' not in the official list: left out
  - OSM 209821824 j-bar 'Eggerfeld' not in the official list: left out
  - OSM 331744508 chair_lift 'Bichlalmlift' not in the official list: left out
  - OSM 444903368 platter 'Kaserboden' not in the official list: left out
  - OSM 444905580 j-bar 'Wildkogelscharte I' not in the official list: left out
  - OSM 444905581 j-bar 'Wildkogelscharte II' not in the official list: left out
  - OSM 444905747 rope_tow 'Wennsergletscher II' not in the official list: left out
  - OSM 462852026 t-bar 'Wennsergletscher I' not in the official list: left out
  - OSM 478378623 chair_lift 'Pfeifferköpfl' not in the official list: left out
  - OSM 549394654 gondola 'Ganzer X-press' not in the official list: left out
  - OSM 821504767 explosive 'Melkalm' not in the official list: left out
  - OSM 821504773 explosive 'Hoferschneid' not in the official list: left out
  - OSM 1527349207 gondola 'Jodlalmbahn' not in the official list: left out
- **lift / skipped** (15)
  - OSM 150132245 magic_carpet Starthaus (magic carpet: not drawn)
  - OSM 306018804 magic_carpet Mocking (magic carpet: not drawn)
  - OSM 325289727 magic_carpet Trattalmulde (magic carpet: not drawn)
  - OSM 325289729 magic_carpet Sun Kid Horn (magic carpet: not drawn)
  - OSM 330691226 magic_carpet Märchenwald (magic carpet: not drawn)
  - OSM 331714214 magic_carpet Sun Kid Aschau (magic carpet: not drawn)
  - OSM 347387840 magic_carpet Sun Kid (magic carpet: not drawn)
  - OSM 440394935 magic_carpet  (magic carpet: not drawn)
  - OSM 441146120 magic_carpet Mini Streif (magic carpet: not drawn)
  - OSM 462852027 magic_carpet  (magic carpet: not drawn)
  - OSM 522944937 magic_carpet Sun Cord Reith (magic carpet: not drawn)
  - OSM 759139665 magic_carpet  (magic carpet: not drawn)
  - OSM 1323450711 magic_carpet B6 Förderband / magic carpet (summer / winter) (magic carpet: not drawn)
  - OSM 1354487328 magic_carpet  (magic carpet: not drawn)
  - OSM 1354487329 magic_carpet  (magic carpet: not drawn)
- **run / area** (20)
  - OSM 198903417 'Kaser' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 319925856 'Verbindung - Hausleiten' sits by a KitzSki lift; official sub-area Jochberg-Resterhöhe used
  - OSM 319925860 'Verbindung - Hausleiten' sits by a KitzSki lift; official sub-area Jochberg-Resterhöhe used
  - OSM 325184322 'Gaisberg' sits by a KitzSki lift; official sub-area Gaisberg and valley slopes used
  - OSM 325184323 'Gaisberg' sits by a KitzSki lift; official sub-area Gaisberg and valley slopes used
  - OSM 330754231 'Silberstube' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 364619009 'Hieslegg' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 369375237 'Hahnenkamm' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 371927279 'Bärenbadkogel Nord' sits by a KitzSki lift; official sub-area Jochberg-Resterhöhe used
  - OSM 371929097 'Bärenbadkogel I' sits by a KitzSki lift; official sub-area Jochberg-Resterhöhe used
  - OSM 399046602 'Kapellenabfahrt' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 432920493 'Melkalm' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 474426156 'Verbindung - Rasmusleiten' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 474426157 'Hieslegg' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 568734952 'Kaser-Nord' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 1354443786 'Kaser' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 1361000524 'Streiteck' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 1361000525 'Streiteck' sits by a KitzSki lift; official sub-area Hahnenkamm-Pengelstein used
  - OSM 1361000526 'Jägerwurz' sits by a KitzSki lift; official sub-area Jochberg-Resterhöhe used
  - OSM 1361000527 'Pass Thurn Direktabfahrt' sits by a KitzSki lift; official sub-area Jochberg-Resterhöhe used
- **run / clipped** (20)
  - OSM 30743187 '' runs past the terrain box: clipped
  - OSM 46578570 'Braunkogel' runs past the terrain box: clipped
  - OSM 48051109 'Braunkogel' runs past the terrain box: clipped
  - OSM 48348684 'Frühmesser' runs past the terrain box: clipped
  - OSM 48348686 'Braunkogel / Frühmesser Süd - Ganzeralm' runs past the terrain box: clipped
  - OSM 48348688 'Gensbichlalm - Braunkogel' runs past the terrain box: clipped
  - OSM 48646419 'Neukichen Talabfahrt - Umfahrung Steilhang' runs past the terrain box: clipped
  - OSM 48646425 'Wildkogelbahn Mitte - Neukichen Talabfahrt' runs past the terrain box: clipped
  - OSM 48646515 'Gensbichlalm' runs past the terrain box: clipped
  - OSM 49607527 'Wilkogelbahn Berg - Gensbichlalm' runs past the terrain box: clipped
  - OSM 155182824 'Tanzer Abfahrt' runs past the terrain box: clipped
  - OSM 397908879 'Ki-West Abfahrt' runs past the terrain box: clipped
  - OSM 1133493823 '10 Stanglalm Umfahrung' runs past the terrain box: clipped
  - OSM 1133493824 '5 Stanglalm' runs past the terrain box: clipped
  - OSM 1354724994 'Köglbahn' runs past the terrain box: clipped
  - OSM 1390220272 '87a Umfahrung Seppenbauer' runs past the terrain box: clipped
  - OSM 1469875668 '1 Harschbichlabfahrt' runs past the terrain box: clipped
  - OSM 1469875669 '1 Harschbichlabfahrt' runs past the terrain box: clipped
  - OSM 1472052956 'Funslope / Familypark' runs past the terrain box: clipped
  - OSM 1564814934 '1 Harschbichlabfahrt' runs past the terrain box: clipped
- **run / colour** (60)
  - Schwarzkogel: OSM K, official U (OSM 30853973)
  - Streiteck: OSM K, official B (OSM 46578570)
  - Raintal: OSM B, official K (OSM 48348680)
  - Hagstein: OSM R, official B (OSM 48348682)
  - Hornköpfl-Süd: OSM B, official R (OSM 48348684)
  - Hornköpfl direkt: OSM R, official K (OSM 48348686)
  - Lärchenhang: OSM B, official K (OSM 48356209)
  - Lärchenhang: OSM R, official K (OSM 48598430)
  - Talsen: OSM B, official R (OSM 145012974)
  - Obwiesen: OSM U, official R (OSM 150132246)
  - Hartkaser-Zweitausender: OSM B, official R (OSM 154471866)
  - Streif-Rennstrecke: OSM K, official U (OSM 183009202)
  - Kaser: OSM K, official B (OSM 198903417)
  - Wurzhöhe-Süd: OSM R, official B (OSM 207469202)
  - Streif-Rennstrecke: OSM K, official U (OSM 229219551)
  - Streif-Rennstrecke: OSM K, official U (OSM 229220044)
  - Streif-Rennstrecke: OSM K, official U (OSM 229220048)
  - Verbindung - Hausleiten: OSM R, official B (OSM 319925856)
  - Gaisberg: OSM K, official R (OSM 325184323)
  - Ochsalm Tal bis Maierl Tal: OSM U, official B (OSM 325191973)
  - Giggling: OSM K, official U (OSM 325687902)
  - Hieslegg: OSM B, official R (OSM 364619009)
  - Hieslegg: OSM B, official R (OSM 364619010)
  - Alte Wacht: OSM R, official U (OSM 371592730)
  - Alte Wacht: OSM R, official U (OSM 371592731)
  - Lärchenhang: OSM B, official K (OSM 474012916)
  - Asten: OSM R, official B (OSM 510433884)
  - Ochsalm Tal bis Maierl Tal: OSM U, official B (OSM 510780097)
  - Streif-Rennstrecke: OSM R, official U (OSM 547439924)
  - Kaser-Fleck: OSM R, official B (OSM 548403609)
  - Resterkogel (70c): OSM K, official U (OSM 1000099469)
  - Lärchenhang: OSM B, official K (OSM 1023634263)
  - Lärchenhang: OSM B, official K (OSM 1023634264)
  - Lärchenhang: OSM B, official K (OSM 1023634269)
  - Kapellenabfahrt: OSM K, official R (OSM 1023634270)
  - Hornköpfl direkt: OSM R, official K (OSM 1023638419)
  - Powder Heaven: OSM B, official K (OSM 1023643066)
  - Hagstein: OSM R, official B (OSM 1023645128)
  - Streif-Rennstrecke: OSM K, official U (OSM 1037424943)
  - Lärchenhang: OSM B, official K (OSM 1102899057)
  - Lärchenhang: OSM B, official K (OSM 1102899058)
  - Unterberg: OSM R, official U (OSM 1133493824)
  - Schwarzkogel: OSM K, official U (OSM 1324043460)
  - Pengelstein II: OSM R, official B (OSM 1354429705)
  - Kaser: OSM R, official B (OSM 1354443781)
  - Brunellenfeld: OSM B, official R (OSM 1446735715)
  - Lärchenhang: OSM R, official K (OSM 1446772802)
  - Lärchenhang: OSM R, official K (OSM 1446772803)
  - Lärchenhang: OSM R, official K (OSM 1446772804)
  - Lärchenhang: OSM B, official K (OSM 1446772805)
  - Lärchenhang: OSM B, official K (OSM 1446772806)
  - Lärchenhang: OSM R, official K (OSM 1472464057)
  - Raintal: OSM B, official K (OSM 1479807777)
  - Raintal: OSM B, official K (OSM 1479807779)
  - Raintal: OSM B, official K (OSM 1479807781)
  - Ochsalm Tal bis Maierl Tal: OSM R, official B (OSM 1551211793)
  - Kaser-Fleck: OSM R, official B (OSM 1551211794)
  - Giggling: OSM K, official U (OSM 1551211795)
  - Alte Wacht: OSM R, official U (OSM 1551211796)
  - Resterkogel (70c): OSM K, official U (OSM 1551211797)
- **run / connector** (2)
  - the Streif finish (Zielhang) to the Hahnenkammbahn base: 170 m straight line added so the spots beside it can start a route (build.py CONNECT, stopgap)
  - the unnamed valley run west of Kirchberg to the Fleckalmbahn base: 225 m straight line added so the spots beside it can start a route (build.py CONNECT, stopgap)
- **run / fuzzy** (1)
  - OSM 364619024 'Pass Thurn' matched to 'Pass Thurn Direktabfahrt' by name prefix
- **run / missing-from-osm** (14)
  - Gaisberg and valley slopes 42 Gaisberg-Rennstrecke (black): on the official list, not in OSM
  - Gaisberg and valley slopes  Übungswiese Reith I (blue): on the official list, not in OSM
  - Gaisberg and valley slopes  Übungswiese Reith II (blue): on the official list, not in OSM
  - Hahnenkamm-Pengelstein 26b Kaser-Krin (ski route): on the official list, not in OSM
  - Hahnenkamm-Pengelstein 30a Kälberwald (blue): on the official list, not in OSM
  - Hahnenkamm-Pengelstein  Übungswiese Aschau (blue): on the official list, not in OSM
  - Hahnenkamm-Pengelstein  Übungswiese Kirchberg (blue): on the official list, not in OSM
  - Jochberg-Resterhöhe 64a Verbindung Bärenbadkogel I + II (blue): on the official list, not in OSM
  - Jochberg-Resterhöhe 67a Wurzhöhe-Süd (67a) (red): on the official list, not in OSM
  - Jochberg-Resterhöhe  Verbindung - Hartkaser (blue): on the official list, not in OSM
  - Jochberg-Resterhöhe  Verbindung - Resterhöhe (blue): on the official list, not in OSM
  - Jochberg-Resterhöhe  Verbindung - Resterkogel (blue): on the official list, not in OSM
  - Jochberg-Resterhöhe  Verbindung - Trattenbach (red): on the official list, not in OSM
  - Kitzbüheler Horn  Verbindung - Trattalmmulde (blue): on the official list, not in OSM
- **run / name** (70)
  - OSM 30853973 ref 56 'Skiroute 56 Schwarzkogel' is official 56 'Schwarzkogel': official name used
  - OSM 30900317 ref 38a 'Direttissima' is official 38a 'Direttissima-Griesalm': official name used
  - OSM 39217935 ref 15 'Skiweg und Rodelbahn "Neuhaus"' is official 15 'Eggl': official name used
  - OSM 39218191 ref 15 'Skiweg und Rodelbahn "Neuhaus"' is official 15 'Eggl': official name used
  - OSM 46578570 ref 16 'Braunkogel' is official 16 'Streiteck': official name used
  - OSM 48135117 ref 1 'Wilkogelbahn Berg - Mitte' is official 1 'Brunellenfeld': official name used
  - OSM 48348680 ref 4a 'Wildkogelbahn Berg - Ganzeralm' is official 4a 'Raintal': official name used
  - OSM 48348681 ref 3 'Ganzeralm' is official 3 'Hagstein': official name used
  - OSM 48348682 ref 3 'Ganzeralm' is official 3 'Hagstein': official name used
  - OSM 48348684 ref 13 'Frühmesser' is official 13 'Hornköpfl-Süd': official name used
  - OSM 48348685 ref 12 'Frühmesser - Ganzeralm' is official 12 'Rote Teufel Trainingsstrecke': official name used
  - OSM 48348686 ref 11 'Braunkogel / Frühmesser Süd - Ganzeralm' is official 11 'Hornköpfl direkt': official name used
  - OSM 48356189 ref 2 'Peifferköpfl' is official 2 'Lärchenhang': official name used
  - OSM 48356209 ref 2 'Wildkogelbahn Berg - Pfeifferköpfl' is official 2 'Lärchenhang': official name used
  - OSM 48646420 ref 1 'Wilkogelbahn Berg - Mitte' is official 1 'Brunellenfeld': official name used
  - OSM 90647712 ref 32a 'Skiroute 32a Hieslegg' is official 32a 'Hieslegg': official name used
  - OSM 91081512 ref 68a 'Verbindung - Trattenbach' is official 68a 'Trattenbach (68a)': official name used
  - OSM 94596121 ref 1 'Wilkogelbahn Berg - Mitte' is official 1 'Brunellenfeld': official name used
  - OSM 115117575 ref 74a 'Zweitausender' is official 74a 'Hartkaser-Zweitausender': official name used
  - OSM 145012974 ref 61 'Jägerwurz' is official 61 'Talsen': official name used
  - OSM 149949046 ref 60 'Wagstätt/Wurzhöhe' is official 60 'Wagstätt': official name used
  - OSM 154471865 ref 74 'Hartkaser mittel' is official 74 'Hartkaser': official name used
  - OSM 154471866 ref 74a 'Pass Thurn Direktabfahrt' is official 74a 'Hartkaser-Zweitausender': official name used
  - OSM 154523859 ref 72c 'Hartkaser' is official 72c 'Hanglalm - Hartkaser': official name used
  - OSM 320001443 ref 60 'Wagstätt/Wurzhöhe' is official 60 'Wagstätt': official name used
  - OSM 325191973 ref 26a 'Kaser' is official 26a 'Ochsalm Tal bis Maierl Tal': official name used
  - OSM 325687051 ref 90 'Selboden' is official 90 'Sedlboden': official name used
  - OSM 325687902 ref 33 'Skiroute Giggling' is official 33 'Giggling': official name used
  - OSM 330826918 ref 60 'Wagstätt/Wurzhöhe' is official 60 'Wagstätt': official name used
  - OSM 364619007 ref 35 'Kaser' is official 35 'Kaser-Krin': official name used
  - OSM 364619012 ref 32 'Pengelstein II' is official 32 'Hieslegg': official name used
  - OSM 364619025 ref 70a 'Resterhöhe' is official 70a 'Resterhöhe/ Resterkogel': official name used
  - OSM 371592726 ref 60 'Wagstätt/Wurzhöhe' is official 60 'Wagstätt': official name used
  - OSM 371592730 ref 62a 'Skiroute Alte Wacht' is official 62a 'Alte Wacht': official name used
  - OSM 371592731 ref 62a 'Skiroute Alte Wacht' is official 62a 'Alte Wacht': official name used
  - OSM 371927278 ref 60 'Wagstätt/Wurzhöhe' is official 60 'Wagstätt': official name used
  - OSM 372062822 ref 26a 'Kaser' is official 26a 'Ochsalm Tal bis Maierl Tal': official name used
  - OSM 474012916 ref 2 'Pfeifferköpfl Berg - Smaragdbahn Berg' is official 2 'Lärchenhang': official name used
  - OSM 510780097 ref 26a 'Kaser' is official 26a 'Ochsalm Tal bis Maierl Tal': official name used
  - OSM 568686175 ref 60 'Wagstätt/Wurzhöhe' is official 60 'Wagstätt': official name used
  - OSM 1000099469 ref 70c 'Skiroute Resterkogel' is official 70c 'Resterkogel (70c)': official name used
  - OSM 1023634267 ref 3 'Ganzeralm' is official 3 'Hagstein': official name used
  - OSM 1023634269 ref 2 'Peifferköpfl' is official 2 'Lärchenhang': official name used
  - OSM 1023634270 ref 19 'Ganzer X-Press' is official 19 'Kapellenabfahrt': official name used
  - OSM 1023643066 ref 17 '"Skimovie" Rennstrecke' is official 17 'Powder Heaven': official name used
  - OSM 1027313869 ref 70a 'Resterhöhe' is official 70a 'Resterhöhe/ Resterkogel': official name used
  - OSM 1133493824 ref 5 '5 Stanglalm' is official 5 'Unterberg': official name used
  - OSM 1324043460 ref 56 'Skiroute 56 Schwarzkogel' is official 56 'Schwarzkogel': official name used
  - OSM 1346483587 ref 31 'Pengelstein II' is official 31 'Schroll-Skirast': official name used
  - OSM 1361000530 ref 73a 'Hanglalm' is official 73a 'Verbindung - Hanglalm': official name used
  - OSM 1446725540 ref 15 'Skiweg und Rodelbahn "Neuhaus"' is official 15 'Eggl': official name used
  - OSM 1446725546 ref 15 'Skiweg und Rodelbahn "Neuhaus"' is official 15 'Eggl': official name used
  - OSM 1446725548 ref 15 'Skiweg und Rodelbahn "Neuhaus"' is official 15 'Eggl': official name used
  - OSM 1446735715 ref 1 'Wilkogelbahn Berg - Mitte' is official 1 'Brunellenfeld': official name used
  - OSM 1446772802 ref 2 'Peifferköpfl' is official 2 'Lärchenhang': official name used
  - OSM 1446772803 ref 2 'Peifferköpfl' is official 2 'Lärchenhang': official name used
  - OSM 1446772804 ref 2 'Wildkogelbahn Berg - Pfeifferköpfl' is official 2 'Lärchenhang': official name used
  - OSM 1446772805 ref 2 'Wildkogelbahn Berg - Pfeifferköpfl' is official 2 'Lärchenhang': official name used
  - OSM 1446772806 ref 2 'Wildkogelbahn Berg - Pfeifferköpfl' is official 2 'Lärchenhang': official name used
  - OSM 1469875668 ref 1 '1 Harschbichlabfahrt' is official 1 'Brunellenfeld': official name used
  - OSM 1469875669 ref 1 '1 Harschbichlabfahrt' is official 1 'Brunellenfeld': official name used
  - OSM 1471773155 ref 3 'Ganzeralm' is official 3 'Hagstein': official name used
  - OSM 1472052956 ref 18 'Funslope / Familypark' is official 18 'Sonnenrast': official name used
  - OSM 1479807779 ref 4a 'Gensbichlalm - Braunkogel' is official 4a 'Raintal': official name used
  - OSM 1479807781 ref 4a 'Smaragdbahn Berg - Ganzer X-Press' is official 4a 'Raintal': official name used
  - OSM 1551211793 ref 26a 'Kaser' is official 26a 'Ochsalm Tal bis Maierl Tal': official name used
  - OSM 1551211795 ref 33 'Skiroute Giggling' is official 33 'Giggling': official name used
  - OSM 1551211796 ref 62a 'Skiroute Alte Wacht' is official 62a 'Alte Wacht': official name used
  - OSM 1551211797 ref 70c 'Skiroute Resterkogel' is official 70c 'Resterkogel (70c)': official name used
  - OSM 1564814934 ref 1 '1 Harschbichlabfahrt' is official 1 'Brunellenfeld': official name used
- **run / named** (1)
  - OSM 1577194171 '32' is 'Hieslegg' (patches.json nameRuns: OSM names this red piste way just "32", in the Hieslegg corridor between the Hieslegg lift…)
- **run / osm-not-official** (79)
  - OSM 30860855 'Ganslernhang' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 46267551 'Anfänger Tellerlift' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48051109 'Braunkogel' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48214568 'Pfeifferköpfl ("Autobahn")' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48215511 'Smaragdbahn Berg - Mitte' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48215512 'Wildkogelscharte' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48348688 'Gensbichlalm - Braunkogel' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48356190 'Smaragdbahn Berg - Ganzer X-Press' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48356197 'Pfeifferköpfl (Route)' (K, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48646419 'Neukichen Talabfahrt - Umfahrung Steilhang' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48646421 'Wildkogelscharte' (U, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48646422 'Wildkogelscharte' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48646423 'Wildkogelscharte' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48646425 'Wildkogelbahn Mitte - Neukichen Talabfahrt' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 48646515 'Gensbichlalm' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 49607527 'Wilkogelbahn Berg - Gensbichlalm' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 49801627 '14b-Talabfahrt Bramberg' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 115330787 'Sun Kid Resterhöhe' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 155182824 'Tanzer Abfahrt' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 206873916 '14b-Talabfahrt Bramberg' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 206873924 '14b-Talabfahrt Bramberg' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 209825228 'Skiweg und Rodelbahn "Stockenbaum"' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 299803496 '14b-Talabfahrt Bramberg' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 319923961 'Rasmusleiten' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 325289730 'Trattalm' (B, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 325289732 'Trattalm' (B, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 330751393 'Marchenwald' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 330751394 'Starthaus' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 330857552 'Ki-West Abfahrt' (K, KitzSki) is not on the official list: kept with OSM colour
  - OSM 331714211 'Sun Kid Aschau' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 331714212 'Sun Kid Aschau' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 331714213 'Sun Kid Aschau' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 332971324 'Stuckkogel' (U, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 349891840 'Bichlalm-Standard' (B, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 364619016 'Snowpark' (P, KitzSki) is not on the official list: kept with OSM colour
  - OSM 364620630 'Bichlalm-Standard' (B, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 364620631 'Bichlalm-Süd' (U, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 364620632 'Golf' (U, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 364621391 'Schatzer' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 369895189 'Übungswiese' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 372064747 'SunKid' (B, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 383085484 'Snowpark' (P, KitzSki) is not on the official list: kept with OSM colour
  - OSM 397908879 'Ki-West Abfahrt' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 474012914 'Ganzeralm - Pfeifferköpfle' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 474426155 'Mini Streif' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 507963317 '14b-Talabfahrt Bramberg' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 522944936 'Übungswiese' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 522944939 'Übungswiese' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 547439926 'Rasmusleiten' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 547439927 'Rasmusleiten' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 579029875 'Alpenhaus' (B, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 1023623642 'Geisl Hochalm - Ganzer X-Press' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1023657460 'Smaragdbahn Berg - Mitte' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1037424944 'Rasmusleiten' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1133493823 '10 Stanglalm Umfahrung' (B, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 1346657607 'Bärenland' (P, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1348957610 '14b-Talabfahrt Bramberg' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1348957611 '14b-Talabfahrt Bramberg' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1348957612 '14b-Talabfahrt Bramberg' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1348957613 '14b-Talabfahrt Bramberg' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1354429715 'Skimovie Strecke' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1354724994 'Köglbahn' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1379131565 'Talsenhöhe' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1390220272 '87a Umfahrung Seppenbauer' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1446725550 'Smaragdbahn Berg - Mitte' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1446725553 'Smaragdbahn Berg - Mitte' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1446725554 'Smaragdbahn Berg - Mitte' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1446772817 'Pfeifferköpfl ("Autobahn")' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1447546276 'Wildkogelbahn Mitte - Neukichen Talabfahrt' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1447546279 '14b-Talabfahrt Bramberg' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1447546280 '14b-Talabfahrt Bramberg' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1471773158 'Ganzeralm' (R, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1472058493 'Smaragdbahn Berg - Mitte' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1472058496 '14b-Talabfahrt Bramberg' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1473393038 'Wildkogelbahn Berg - Ganzeralm' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1479807780 'Smaragdbahn Berg - Ganzer X-Press' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1479807782 'Pfeifferköpfl ("Autobahn")' (B, KitzSki) is not on the official list: kept with OSM colour
  - OSM 1564905177 '1 Harschbichlabfahrt' (R, Kitzbüheler Horn) is not on the official list: kept with OSM colour
  - OSM 1577194172 'Skiroute' (U, KitzSki) is not on the official list: kept with OSM colour
- **run / removed** (168)
  - OSM 30743187 '' 87 m: SkiWelt Wilder Kaiser-Brixental (Brixen), a different ski area that the box clips
  - OSM 39208295 '' 37 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 39217935 'Skiweg und Rodelbahn "Neuhaus"' 2681 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 39218191 'Skiweg und Rodelbahn "Neuhaus"' 417 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 46267551 'Anfänger Tellerlift' 293 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 46578570 'Braunkogel' 326 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48051109 'Braunkogel' 326 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48135117 'Wilkogelbahn Berg - Mitte' 1596 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48214568 'Pfeifferköpfl ("Autobahn")' 2403 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48215511 'Smaragdbahn Berg - Mitte' 612 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48215512 'Wildkogelscharte' 312 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48348677 '' 389 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48348680 'Wildkogelbahn Berg - Ganzeralm' 1063 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48348681 'Ganzeralm' 721 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48348682 'Ganzeralm' 848 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48348684 'Frühmesser' 1137 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48348685 'Frühmesser - Ganzeralm' 762 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48348686 'Braunkogel / Frühmesser Süd - Ganzeralm' 734 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48348688 'Gensbichlalm - Braunkogel' 299 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48356189 'Peifferköpfl' 604 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48356190 'Smaragdbahn Berg - Ganzer X-Press' 1580 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48356197 'Pfeifferköpfl (Route)' 689 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48356209 'Wildkogelbahn Berg - Pfeifferköpfl' 409 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48598430 '' 476 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48646419 'Neukichen Talabfahrt - Umfahrung Steilhang' 14 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48646420 'Wilkogelbahn Berg - Mitte' 244 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48646421 'Wildkogelscharte' 273 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48646422 'Wildkogelscharte' 525 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48646423 'Wildkogelscharte' 233 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48646425 'Wildkogelbahn Mitte - Neukichen Talabfahrt' 3615 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 48646515 'Gensbichlalm' 116 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 49607527 'Wilkogelbahn Berg - Gensbichlalm' 325 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 49801627 '14b-Talabfahrt Bramberg' 287 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 94596118 '' 88 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 94596121 'Wilkogelbahn Berg - Mitte' 233 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 127683519 '' 39 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 127683523 '' 74 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 127683528 '' 175 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 127683532 '' 33 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 127683535 '' 60 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 146790084 '' 54 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 155182824 'Tanzer Abfahrt' 105 m: SkiWelt Wilder Kaiser-Brixental (Brixen), a different ski area that the box clips
  - OSM 206864229 '' 363 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 206864231 '' 36 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 206873915 '' 251 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 206873916 '14b-Talabfahrt Bramberg' 206 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 206873924 '14b-Talabfahrt Bramberg' 629 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 209825227 '' 466 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 209825228 'Skiweg und Rodelbahn "Stockenbaum"' 3572 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 299803494 '' 400 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 299803496 '14b-Talabfahrt Bramberg' 122 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 330857552 'Ki-West Abfahrt' 315 m: Ki-West (Kirchberg west) / Harschbichl (St. Johann): not on the KitzSki list, and the lift that reaches it is not drawn (Verifier D3)
  - OSM 332971324 'Stuckkogel' 1391 m: Bichlalm (runs 50-52), out of scope: the plan leaves the Bichlalm sector out
  - OSM 349891840 'Bichlalm-Standard' 3204 m: Bichlalm (runs 50-52), out of scope: the plan leaves the Bichlalm sector out
  - OSM 364620630 'Bichlalm-Standard' 100 m: Bichlalm (runs 50-52), out of scope: the plan leaves the Bichlalm sector out
  - OSM 364620631 'Bichlalm-Süd' 1024 m: Bichlalm (runs 50-52), out of scope: the plan leaves the Bichlalm sector out
  - OSM 364620632 'Golf' 2476 m: Bichlalm (runs 50-52), out of scope: the plan leaves the Bichlalm sector out
  - OSM 397908879 'Ki-West Abfahrt' 4133 m: Ki-West (Kirchberg west) / Harschbichl (St. Johann): not on the KitzSki list, and the lift that reaches it is not drawn (Verifier D3)
  - OSM 474012914 'Ganzeralm - Pfeifferköpfle' 535 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 474012915 '' 95 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 474012916 'Pfeifferköpfl Berg - Smaragdbahn Berg' 478 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 507963317 '14b-Talabfahrt Bramberg' 339 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 801292833 '' 126 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 809977769 '' 332 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023587340 '' 38 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023587341 '' 17 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023623642 'Geisl Hochalm - Ganzer X-Press' 1073 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023623645 '' 152 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023634262 '' 146 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023634263 '' 140 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023634264 '' 40 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023634265 '' 80 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023634267 'Ganzeralm' 202 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023634269 'Peifferköpfl' 117 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023634270 'Ganzer X-Press' 292 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023638419 '' 52 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023643064 '' 13 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023643066 '"Skimovie" Rennstrecke' 346 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023643069 '' 58 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023645128 '' 139 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023657460 'Smaragdbahn Berg - Mitte' 1381 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1023663382 '' 35 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1073992765 '' 399 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1073992766 '' 99 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1073992767 '' 406 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899056 '' 17 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899057 '' 48 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899058 '' 87 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899059 '' 65 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899062 '' 19 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899063 '' 54 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899064 '' 37 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899065 '' 114 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899066 '' 19 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899067 '' 125 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899068 '' 28 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899069 '' 38 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899070 '' 40 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1102899071 '' 163 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1133493823 '10 Stanglalm Umfahrung' 483 m: Ki-West (Kirchberg west) / Harschbichl (St. Johann): not on the KitzSki list, and the lift that reaches it is not drawn (Verifier D3)
  - OSM 1137060111 '' 17 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1348957610 '14b-Talabfahrt Bramberg' 378 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1348957611 '14b-Talabfahrt Bramberg' 247 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1348957612 '14b-Talabfahrt Bramberg' 3698 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1348957613 '14b-Talabfahrt Bramberg' 1552 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1354724994 'Köglbahn' 27 m: SkiWelt Wilder Kaiser-Brixental (Brixen), a different ski area that the box clips
  - OSM 1390220272 '87a Umfahrung Seppenbauer' 113 m: SkiWelt Wilder Kaiser-Brixental (Brixen), a different ski area that the box clips
  - OSM 1446725538 '' 227 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446725540 'Skiweg und Rodelbahn "Neuhaus"' 72 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446725546 'Skiweg und Rodelbahn "Neuhaus"' 102 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446725548 'Skiweg und Rodelbahn "Neuhaus"' 24 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446725549 '' 28 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446725550 'Smaragdbahn Berg - Mitte' 26 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446725552 '' 16 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446725553 'Smaragdbahn Berg - Mitte' 498 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446725554 'Smaragdbahn Berg - Mitte' 376 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446735704 '' 186 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446735706 '' 77 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446735707 '' 76 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446735715 'Wilkogelbahn Berg - Mitte' 60 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446743382 '' 52 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446743383 '' 452 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446748427 '' 456 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446772802 'Peifferköpfl' 206 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446772803 'Peifferköpfl' 319 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446772804 'Wildkogelbahn Berg - Pfeifferköpfl' 231 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446772805 'Wildkogelbahn Berg - Pfeifferköpfl' 31 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446772806 'Wildkogelbahn Berg - Pfeifferköpfl' 40 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446772817 'Pfeifferköpfl ("Autobahn")' 60 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1446772818 '' 113 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1447546275 '' 19 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1447546276 'Wildkogelbahn Mitte - Neukichen Talabfahrt' 60 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1447546279 '14b-Talabfahrt Bramberg' 99 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1447546280 '14b-Talabfahrt Bramberg' 353 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1469873290 '' 34 m: unnamed 34 m piece joined to the Stanglalm Umfahrung (Harschbichl), removed with it (Verifier D3)
  - OSM 1469875668 '1 Harschbichlabfahrt' 314 m: Harschbichl (St. Johann in Tirol), a different ski area that the box clips
  - OSM 1469875669 '1 Harschbichlabfahrt' 28 m: Harschbichl (St. Johann in Tirol), a different ski area that the box clips
  - OSM 1471736869 '' 280 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1471773154 '' 455 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1471773155 'Ganzeralm' 312 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1471773156 '' 47 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1471773158 'Ganzeralm' 296 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472052956 'Funslope / Familypark' 271 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472052958 '' 80 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472052959 '' 386 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472052963 '' 18 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472052967 '' 57 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472058492 '' 49 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472058493 'Smaragdbahn Berg - Mitte' 51 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472058496 '14b-Talabfahrt Bramberg' 81 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472464057 '' 28 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472464058 '' 27 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1472464059 '' 20 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1473393035 '' 13 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1473393038 'Wildkogelbahn Berg - Ganzeralm' 411 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1479807777 '' 40 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1479807778 '' 40 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1479807779 'Gensbichlalm - Braunkogel' 32 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1479807780 'Smaragdbahn Berg - Ganzer X-Press' 1011 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1479807781 'Smaragdbahn Berg - Ganzer X-Press' 97 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1479807782 'Pfeifferköpfl ("Autobahn")' 285 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1479807783 '' 28 m: Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips
  - OSM 1564814934 '1 Harschbichlabfahrt' 311 m: Harschbichl (St. Johann in Tirol), a different ski area that the box clips
  - OSM 1564905177 '1 Harschbichlabfahrt' 34 m: Harschbichl (St. Johann in Tirol), a different ski area that the box clips
  - OSM 768998531 'Pengelstein Süd' 8 m: duplicate of OSM 368650480 'Pengelstein-Süd'
  - OSM 364341004 '' 9 m: duplicate of OSM 325289734 'Rote Teufel Trainingsstrecke'
  - OSM 850463475 '' 9 m: duplicate of OSM 364619012 'Hieslegg'
  - OSM 330751395 '' 12 m: duplicate of OSM 330751393 'Marchenwald'
- **spot / not-placed** (2)
  - Gamsstadl
  - Affenstadl
<!-- build_region:end -->

## Builder notes (Area Builder F, round 1, 7 Dec 2026; hand-written, kept across builds)

### Sources and decisions
- **Research:** `research/*.json|md` (E1-E6, 7 Dec 2026). Builder edits are in `prep_research.py` (idempotent, stage 1 + 1b + `--places`): operator lift codes, sub-areas, hours and opening dates from the live feed, OSM ids, run `osm_ids` for shared numbers, `removeRuns`, hut and spot coordinates, hut sub-areas, weather points. `research/live_lifts_2026-12-07.json` = the one real GET of the operator's lift feed (also the adapter fixture on `aust/shared`).
- **Scope:** KitzSki (Hahnenkamm, Fleckalm, Pengelstein, Ehrenbachhöhe, Kirchberg, Jochberg, Pass Thurn / Resterhöhe) + Kitzbüheler Horn (own lifts from town) + the Panoramabahn (Hollersbach / Mittersill, lifts G8 and G9) as a lift-linked sector. **Bichlalm is out:** the feed rows H11/H12 are dropped (parser), its OSM runs 50, 50a, 51, 52, Golf and Stuckkogel are in `patches.json` `removeRuns`. Other ski areas that the area box clips (Wildkogel Arena / Neukirchen-Bramberg, SkiWelt Brixen, Harschbichl at St. Johann) are removed the same way (`removeRuns`: 253 OSM piste ways, each with its reason; rule in `prep_research.py foreign()`), and `build.py` DROP removes the OSM lift Harschbichl II (its ref H2 collides with Hornbahn II).
- **Areas and sub-areas:** two areas, `KitzSki` (season 27 Nov 2026 - 4 Apr 2027, unconfirmed end) and `Kitzbüheler Horn` (28 Nov - 21 Mar). Sub-areas follow the operator's slope-status groups (Hahnenkamm-Pengelstein, Jochberg-Resterhöhe, Kitzbüheler Horn, Gaisberg and valley slopes); Panoramabahn is our own label; village spellings are `liftsOnly` sub-areas for the town spots. The operator publishes no Fleckalm / Ehrenbachhöhe / Kirchberg split, so none is made.
- **Lifts (57 official, 47 drawn):** names, codes A1-H10 (the operator's, stored as `num` and `live_id`), hours and per-lift opening dates are KitzSki's own feed (read 7 Dec 2026 13:12: `operatingTimePeriod`, `operatingDateFrom`); this replaces the lifts file's hours for 4 lifts. 10 lifts are conveyor belts / magic carpets (A2, A4, A6, A7, B6, D11, E4, G3, H9, H10): OSM has them as `magic_carpet` and the shared build does not draw those: listed on the official list only. Most windows end 31 Jan 2027: that is a published window, not the season end, so `season.to` is null (the area season applies) and the lift cards mark the closing time unconfirmed. Horn I, Horn II and Brunelle show 28 Feb (treated as a window too). Odd feed rows: F2 Hausleiten is status 1 with operatingState 2, B6 Streiteckmulde status 2 with operatingState 1: the adapter reads `status`. Operator length and drop (feed) agree with the lift list except Brunelle (387 vs 504 m drop) and Hochsaukaser (309 vs 467 m): aggregator altitudes or the operator's rounding, unresolved. Wagstättbahn is two OSM ways (valley to mid, mid to top): `build.py` CHAIN joins them (top 1721 m against 1742 official). Hornbahn I / II: `osm_id` forced (the shared matcher took the wrong way).
- **Hahnenkamm race week 18-24 Jan 2027:** the operator has published no closure, so none is applied (noted in `seasonNote`).
- **Runs (108 official rows, 94 matched to OSM):** names, numbers, colours from kitzbuehel.com's run list (KitzSki data). 14 official rows are not in OSM: Gaisberg-Rennstrecke, two Übungswiesen at Reith, Übungswiese Aschau and Kirchberg, Kaser-Krin (26b, 35), Kälberwald 30a, five "Verbindung" links, Wurzhöhe-Süd 67a. Piste length on the map 206 km (blue 91.5, red 66.0, black 18.9, ski route 28.4, snowpark 1.3); named runs 201.6 km as the trip finder counts them, against the operator's 233 km (includes Bichlalm and ski routes) and skiresort.com's 188 km + 45 km routes. Shared numbers: OSM carries ref 21 on the Streif race course, the Streif family run and Walde, and ref 75 on the red and the ski-route Zweitausender; the shared build gives all of them the last official name, so `research/runs_official.json` has `osm_ids` for those five rows (assigned by OSM name / difficulty tag, builder judgement, `osm_ids_note`).
- **Colours:** official words override OSM. Two rows disagree between the list and the 2026/27 map (39 Obwiesen, 32a Hieslegg: red on the list, ski-route diamond on the map): list colour kept, flagged in `dataNotes`. **Green check (BUILDER_BRIEF):** Austria has no green slopes (blue is the easiest); the only OSM `novice` run is "Mini Streif" (a children's belt run), shown blue by the AT scheme in `pistes.py`: correct here, no area-local fix needed.
- **Streif (race course 3312 m, 860 m drop, 1665 m to 805 m, hahnenkamm.com) against the model:** the OSM line "Streif-Rennstrecke" (8 pieces, ref 21) is the whole course from the Starthaus down past the finish to the valley station: drop **879 m vs 860 m (+2.2%, within 5%)**, top 1657 vs 1665 m, bottom 778 vs 805 m (the line runs 27 m below the finish, to the Hahnenkammbahn base). Length **2797 m vs 3312 m (-15.5%, outside 5%)**: plan (horizontal) length 2374 m; the OSM line is a straighter path than the official course, which has ~3200 m of horizontal length. Max pitch on BEV 72.7% (official max 85%: a 5 m resample smooths the Hausbergkante). Not fixable from OSM; the card shows the measured length. For the Verifier: the same check should read FAIL on length, PASS on drop. The tourist list's "Streif-Rennstrecke 1450 m" (ski-route part) is not the race course and is not used as a length (`length_m_list`). The other research validation rows (Familienabfahrt 7800 m, Pengelstein-Süd 11400 m, Fleck 8450 m, Pass Thurn Direktabfahrt 5900 m) sum several OSM pieces or whole valley runs and are not comparable: dropped from `validation_runs`.
- **Terrain:** the map mesh is GLO-30 (build_region); `run_facts.json` (296 runs) and `slope.json` (527,901 cells of 25 m) use BEV ALS-DGM 1 m (`bev-als-dtm`, 296 of 296 runs, no GLO-30 fallback; the whole box is inside Austria). Two run pieces (Asten, Hahnenkamm) read 2 m uphill on BEV (run_facts reads them downhill): a flat run-out, not checked further. BEV attribution line is in `dataNotes` (wording `confirm`, owner question A6).
- **Avalanche (proved with real coordinates):** `avalanche {source ["euregio","at-05"], regionIds ["AT-07-17-02","AT-07-18","AT-05-15"]}`. `checks/avalanche_proof.py` (output `checks/avalanche_proof.txt`; polygons EAWS micro-regions AT-05 and AT-07 from regions.avalanches.org, CC0): both end stations of every OSM lift way drawn (48 ways, 96 ends) and 506 OSM downhill piste ways kept in the box (11,427 nodes). **AT-07-17-02 (Brixental): 70 lift ends and 9,582 run nodes (Hahnenkamm, Fleckalm, Pengelstein, Jochberg, Zweitausender, Hartkaser, Hanglalm, 3S, Wagstättbahn). AT-05-15 (Kitzbühel Alps Upper Pinzgau): 10 lift ends, 1,136 run nodes: Panoramabahn I and II (bottom 47.2809, 12.4055; top 47.3069, 12.3828), Resterhöhe, Resterkogel, Pass Thurn.** The research's guess of AT-05-11 for Pass Thurn is wrong; Panoramabahn I's valley station is in AT-05-15, not AT-05-14 or -11. **AT-07-18 (Wildseeloder): 16 lift ends and 709 run nodes: all Horn lifts** (bottom of Hornbahn I at 47.4502, 12.3948). Nearest to another region: Resterkogel valley lift end 2 m from AT-07-17-02, Hanglalm 80 m, Hornbahn I 163 m from AT-07-17-02. The highest-danger-across-regions rule applies (three regions, two sources, both credits).
- **Live status:** allowed (terms.md: `open_with_caution`, robots allow all, no clause against it; re-read 7 Dec 2026, no restriction found). Built on `aust/shared`, commit `9791542`: `LiveParsers.kitzbuehel` (JSON, 57 rows after dropping H11/H12), adapter `kitzbuehel` in `status.js` (`// area: kitzbuehel`), real fixture `tests/live/fixtures/kitzbuehel_lifts.json` (40.7 KB, fetched once, plain User-Agent), `tests/live/kitzbuehel.test.mjs` (6 pass; with the area files present, the drawn lifts' codes all exist in the feed: checked here, 47 of 47). Every 10 minutes, one GET per poll. The feed has `meta.lastUpdate`; the adapter does not check its age (parsers are pure). Runs: no per-run status in the lift feed (open when a lift they are reached from is open); the same API with `type=piste` would give per-run status: not sampled (one-sample rule), owner question. Not switched on: needs the owner's yes (A2), the trip API read entry and the joint Check re-sync. `region.json` `live` points at the adapter (build warns "no adapter in status.js" because the adapter is on `aust/shared`, not in this branch).
- **Buses:** `research/transport.json` has lines 4010 (34 stops) and 4004 (36 stops) with stop order and names from the 2024/25 / March 2025 sheets, and 860 / 861 / 850 (numbers only). **No 2026/27 per-stop times were found, so `places.links` builds no bus links** (it needs a ride time; I did not invent any). `roads.json` has 10 walk links (Hahnenkammbahn - Hornbahn I - Ganslern in town, Resterhöhe - Pass Thurn - Panoramabahn II). The Kitzbühel town box joins the Hahnenkammbahn and Hornbahn I bases on foot. Bus stop positions are not on the map (70 stops, no coordinates). 13 `lift_access` rows carry `live_id`. Next step if wanted: read the VVT GTFS (dataset "Verkehrsverbund Tirol", Mobilitätsverbünde Österreich, licence text not yet read) for lines 4010 / 4004 and fill `first` / `last` / `every_min`, then rebuild.
- **Sizes:** drawn 206 km of piste; 47 lifts; data files 2.96 MB (osm_towns 1.57 MB for four village boxes, hm 0.49, slope 0.31, forest 0.24, data 0.17, run_facts 0.09). Grid 348 x 524 at 50 m (182,352 nodes), fastLoad 1000 m. Overpass: one cached query for the ski data, one for the venues, both full-planet instances, no 406/429/502 seen.
- **Weather:** 10 points on OSM lift stations (4 valley, 3 mid, 3 top; altitudes from skiresort.com, `confirm`), model `best_match`.
- **Seed:** `db/seed_kitzbuehel.sql` (85 places: 44 huts, 37 spots, 4 towns, 2 areas; re-runnable via `db/make_rerunnable.py`; not applied).
- **Trip price:** 150 +/- 50 EUR a night half board (`confirm`, two dated public samples).

### Section 2 checklist (evidence)
- [x] Map, terrain, lifts, runs, huts, spots, buildings, roads: `build.py` run, 47 of 57 lifts (10 conveyors not drawn), 94 of 108 official runs, 44 of 45 huts and 37 of 39 spots on the map; routing in town: `checks/skiday_lap.mjs` PASS (2 lifts, 2 runs, town stop).
- [x] `run_facts.json` (BEV, 296 runs) and `slope.json` (527,901 cells).
- [x] Day Planner / weather: 10 weather points set; Day Planner run in the assembled page (Round 2, `docs/areas-austria-italy/screens/kitzbuehel/dayplan.png`).
- [x] Avalanche: proved by polygon (above), `euregio` + `at-05`.
- [x] Live: adapter, real fixture, test on `aust/shared` `9791542`; not switched on.
- [~] Bus links with per-stop times: stop order only, no 2026/27 times, no bus links built (explained above); walk links built.
- [x] Lift hours by date range (the feed's per-lift hours and first days; no mid-season closures published; Hahnenkamm race week not applied).
- [x] `bookingTowns`: Kitzbühel (B45 R32 K9 U14, 201.6 km, 47 lifts), Kirchberg, Jochberg, Mittersill (B45 R34 K8 U13, 177.6 km, 39 lifts), with Booking.com / Airbnb queries; `tripPrice` EUR with `confirm`.
- [x] Seed SQL re-runnable, not applied. Catalogue row: the Lead's `publish.py` step.
- [x] iPhone screenshots (Round 2): overview, run card (Streif), hut card, Day Planner, Advanced Plus brief; 3 kept in `docs/areas-austria-italy/screens/kitzbuehel/`.

### Gaps
- 14 official runs not in OSM; the ten conveyor lifts not drawn (no map objects, so their live status has nowhere to show).
- Streif length -15.5% against the official course (the OSM line is shorter); drop is within 5%.
- No 2026/27 bus times, no stop coordinates, lines 860/861/850 unknown; no Horn - Hahnenkamm bus link (walk link only).
- Hut hours are 7-day snapshots from tirol.at (all `confirm`); hut altitudes: Melkalm published 1620 vs terrain 1552 m; Bassgeiger Alm, Gamsstadl and Affenstadl have no coordinates (not in OSM by name): left off the map.
- Season end 4 Apr 2027 and spring hours are not published by the operator (windows end 31 Jan); Horn 21 Mar and link 29 Mar are operator dates.
- Altitudes and ride times are aggregator values (skiresort.com): Brunelle and Hochsaukaser drops differ from the operator's feed by 100-160 m; Hornbahn II top 1664 official vs 1655 terrain, Fleckalmbahn top -25 m.
- Panoramabahn assumed to be on the KitzSki pass (confirm).

### Round 2 (7 Dec 2026): screenshots, route checks, Streif, tests, fixes
- **Merge:** `release/areas-austria-italy` (0c0679a, Obertauern) merged into the area branch, no conflicts.
- **Screenshots** (iPhone 390x844; `assemble.py` for a local catalogue, then `git checkout source/app/index.html`; `shot.py` with `QUERY='?region=kitzbuehel&dev=1&cond=kitzbuehel-calm'`, fixture copied into `source/shots/kitzbuehel/_site/tests/conditions/fixtures/`). Looked at each image: **overview** (after the camera fix, tx/tz -900, rPhone 42000: the whole box fills the screen, Kitzbühel, Jochberg and Panorama Alm labels, purple lifts, black/blue/red runs, orange ski routes, wooded valley sides; the first shot at rPhone 62000 showed a small island); **run card** "21 · Streif-Rennstrecke": ski route, marked, not groomed, Hahnenkamm-Pengelstein, about 1.7 mi (2.8 km) long, about 2,897 ft (883 m) drop, 29% average and 73% steepest on survey terrain data, "in cold shade right now"; **hut card** Kitzbüheler Horn Gipfelhaus (6,447 ft, hours "OSM only: daily 08:30-17:00 (not confirmed)", phone, three "unconfirmed" tags, Add to plan, Directions); **Day Planner** "Your day": Classic / Intermediate, Thu 14 Jan, 28 mi skiing, 20,696 ft down, 20 lift rides, start 10:00, lunch 12:27 at Melkalm, banner "TEST BULLETIN (dev fixture kitzbuehel-calm)"; **Advanced Plus brief** "Off-piste conditions", "Conditions look favourable according to the bulletins of Avalanche Warning Service of the Province of Tyrol and Avalanche Warning Service of Salzburg", danger 1 (low), the Tyrol bulletin ("Kitzbüheler Alps Brixental") and the dev-fixture banner. Fixture `tests/conditions/fixtures/kitzbuehel-calm.json` = the real mixed Euregio + LWD Salzburg bulletins of 6/7 Dec 2026 (copy of `test-at-salzburg-calm.json`, the C agent's fixture: AT-07-17-02 and AT-07-18 from Euregio, AT-05-15 from Salzburg, each in exactly one bulletin). Kept: `docs/areas-austria-italy/screens/kitzbuehel/{overview,dayplan,advplus}.png`.
- **Route checks** (`checks/route_check.py`, the assembled page's own router; results in `checks/route_check_result.txt`): **first run found a real defect: 159 of 597 town-to-place routes failed**, among them everything on the Jochberg-Resterhöhe side, Mittersill and Hollersbach, and Kirchberg. Causes and fixes: (1) **3-S-Bahn** is the only link from Pengelstein to the Jochberg side (no marked run joins them), but the router rode it uphill only: `rideDown: true` set in `research/lifts_official.json` (row D9, marked `confirm`: both directions assumed, to be confirmed with KitzSki): 159 to 71 failures; (2) the **Kirchberg town place binds to its nearest lift bottom, the Seewiesen practice lift (an island)**, so Kirchberg could not route at all: `lift_access` rows added for the Gaisbergbahn (stop "Gaisberg" on line 4004) and the Seewiesen practice lift (no bus stop, note says so), which builds the walk links Maierlbahn - Gaisberg (710 m) and Gaisberg - Seewiesen (580 m): 71 to 32 failures. Result: **565 of 597 routes found.** Key routes at 11:30: town to Resterhöhe top 1 h 40 (Hahnenkammbahn, Steinbergkogel, Kasereck, 3-S-Bahn, Bärenbadkogel 1 and 2 ...), back 1 h 43; town to Hornbahn II top 31 min by walk link + Hornbahn I + II, back 26 min; town to Mittersill 1 h 57 and back 2 h 01 (Panoramabahn); Kirchberg to Hornbahn II 1 h 25, Kirchberg to Resterhöhe 2 h 06; Jochberg to Hornbahn II 1 h 39: **15 of 15 at 11:30, 08:00 and 17:30**. At 08:00 the first lift waits for the 08:30 opening (Hahnenkammbahn 20 min instead of 10); at 17:30 the Horn and Hahnenkamm routes carry the "no open way at this date and time" note, the Pengelstein-side routes do not (the router warns on the first lift only).
- **Still failing (32 routes, explained, not fixed):** (a) the practice lifts Übungslift Reith and Aschau (and their run tops "Sun Kid Aschau", "Übungswiese", "Ki-West Abfahrt"): islands far from any lift (3 km+), reached by bus only, and the bus has no times; (b) ski-route tops 56 Schwarzkogel, 33 Giggling, 62a Alte Wacht, 10 Stanglalm Umfahrung, "Skiroute", Trattalm, SunKid: they end in the valley (Giggling 1.8 km from the nearest lift) with no way back; (c) **13 bar and café spots in Kitzbühel and Kirchberg cannot start a route** (they route to them fine): `places` bind a spot to the nearest graph vertex of any kind, and for these spots it is a valley run end (Streif, Asten, Schatzer ...) 139-450 m short of a lift station (the router joins a run end to a lift within 110 m only). Fix belongs in shared code (bind spots like town places, to the nearest lift bottom: `nearestV(x, z, 'lift')`); an area-local fix would mean inventing 140-450 m of run-out. `checks/graph_gaps.py` shows the drawn network is one component (undirected) apart from Gaisberg-side pieces, Reith, Seewiesen and Aschau.
- **Streif** (OSM geometry checked against `cache`): the OSM race course is **not** missing an upper part: it is split in 11 ways named Streif-Rennstrecke (ref 21, several "nur während Rennen präpariert") and **three stretches are mapped once as Streif-Familienabfahrt / Walde** (the Walde link 66 m, 346 m and 669 m), where the family run and the race course share the ground. Stitched (79 + 219 + 66 + 510 + 346 + 360 + 158 + 668 + 448 + 507 m on BEV) the course is **3361 m, +1.5% against 3312 m**; cut at the finish (805 m) about 3190 m (-3.7%); drop 1661 - 805 = 856 m against 860 m (-0.5%; to the valley end 883 m, +2.7%): **all within 5%**. Tested in `tests/areas/kitzbuehel.test.mjs`. Not changed on the map: the shared pieces keep their family-run name and red colour (moving them would paint 1 km of the red family run as an expert ski route; a duplicate would draw two ribbons on the same ground). The **run card for "Streif-Rennstrecke" therefore shows the black pieces alone, about 2.8 km**: a known limitation, kept; the official 3312 m cannot be shown because OSM ref 21 also stands for the family run and Walde (the page keys official lengths by number).
- **Five other biggest official lengths against the model** (research `length_m` against the sum of the drawn pieces of that numbered run; OSM has no more ways under these refs: totals by ref match the drawn sums): 34 Pengelstein-Süd 11,400 m vs 5,635 m (-51%), 25 Fleck 8,450 vs 6,105 (-28%), 21 Streif-Familienabfahrt 7,800 vs 5,646 (-28%), 20 Asten 6,350 vs 5,349 (-16%), 33 Giggling 6,000 vs 4,207 (-30%); 76 Pass Thurn Direktabfahrt 5,900 vs 9,794 (+66%: five OSM ways under one ref). **None is within 5%**; of 75 comparable rows 17 are within 5% and 25 within 10%. The cards show the list's figure for numbered runs ("official"), so a rider sees the operator's number while the map draws the OSM line; the differences are source differences (the list probably counts valley run-outs and variants), not a geometry error we can fix. Left as is and listed as an owner/Lead question; the 6 rows over 25% should be treated as `confirm`.
- **Bus links (checked against the router and Obertauern):** the app adds a bus edge only for links in `roads.json` that carry a time `t`; `places.links` writes a bus link only with per-stop first times (Obertauern had them from printed sheets, 24 bus links). With none there is no edge, so the router never offers a bus: nothing wrong is shown, nothing is invented. Does any sector depend on a bus? No: the Horn is reached from town on foot to Hornbahn I (walk links, 22 min to the top of Hornbahn I, 31 to Hornbahn II), the Panoramabahn from the Pass Thurn side by lift and walk link, Jochberg by Wagstättbahn from the village and by the 3-S-Bahn. Only the practice lifts at Reith and Aschau and the valley ends of ski routes would need a bus. Walk links kept, bus stop order stays in research.
- **Tests:** `tests/areas/kitzbuehel.test.mjs` (9 pass); the area's conditions test (the mixed fixture, inside that test file) and `tests/live/kitzbuehel.test.mjs` run from a scratch copy of the `aust/shared` tree with the area linked in (6 pass, all 47 drawn lifts' codes in the feed). Full suite: 8 fail = the 4 known DB-only (catalogue, groups, daily, strava server) + 4 pending generated copies in `db/api/index.mjs` (two conditions, weather, live parsers): after `node db/sync_conditions.mjs` and `node db/sync_wx.mjs` the conditions and weather tests pass (reverted with `git checkout db`); the live-parsers copy needs `db/sync_live_parsers.mjs` from the Lead. `checks/skiday_lap.mjs` PASS.
- **Marks (D2 shape):** every lift row now has `confirm_fields` with `base_m`, `top_m`, `ride_min` (altitudes and ride minutes are aggregator values) plus season dates / closing time where the window ends 31 Jan or 28 Feb. Fixed a bug in `prep_research.py` that appended the same `confirm_note` sentence on every run (8 copies): now de-duplicated.
- **Still open (Round 2):** run facts / slope grid were not re-made (runs unchanged); graph_gaps and route_check need the assembled page.

### Round 3 (7 Dec 2026): fixes after Verifier G (VERIFY.md, D1 to D10)
- **D1 bars that could not start a route: stopgap built, 11 of 13 fixed.** Cause (unchanged): a spot binds to the nearest graph vertex of any kind; for ten Kitzbühel bars that is the end of the Streif (194, -8246), 139 m from the Rasmusleiten base and 170 m from the Hahnenkammbahn base, beyond the router's 110 m walk join. `roads.json` links only join two lifts, so a run end cannot be linked there; the only area-local way is a **short straight connector piece** (`build.py` CONNECT, unnamed, blue, flagged `stopgap` in `data.json`): Streif end to the Hahnenkammbahn base (170 m) and the unnamed valley run west of Kirchberg to the Fleckalmbahn base (225 m, for Klausenfalle; it reads 15 m uphill in `run_facts`: a skate). They are measured straight-line distances, **not mapped paths: a stopgap**, to be removed when the shared fix lands (bind a spot to the nearest lift bottom, as a town place is). Not fixed: **Eisbar and Kupferstub'n (Kirchberg)**, whose nearest vertex (the OSM "Skiroute" end) is 612 m from the Gaisbergbahn base, over the 450 m limit. `route_check.py --all` after the fix: **574 of 591 routes found, 17 failed** (before: 565 of 597; the totals differ because runs and places were removed).
- **Still failing (17):** Reith and Aschau practice lifts and their meadows (islands, bus only), the ski-route tops 56 Schwarzkogel, 33 Giggling, 62a Alte Wacht, "Skiroute", the Horn practice pieces Trattalm and SunKid, and the two Kirchberg bars above.
- **D2 Streif card:** there is no card-note field for runs in the page, and a duplicate card would paint two ribbons on the shared ground (or red as black), so none was built. The honest area-local change: the area's data note (`region.json` `dataNotes`) now says that the Streif-Rennstrecke card measures only the pieces drawn as race course (about 2.8 km) and that the full course is 3.3 km (3312 m, 860 m drop), 1.1 km of it shared with the family run. Verifier's figure for the stitched course to the 805 m finish line: 3264 m (-1.5%) and 850 m drop (-1.1%); builder's 3361 m runs on to the OSM end at 778 m (about 100 m past the finish). Shared-code request: a run `note` on the card.
- **D3 foreign runs removed:** Ki-West Abfahrt (two pieces, 4133 m red + 315 m black) and 10 Stanglalm Umfahrung (483 m) plus its 34 m joined piece (OSM 1469873290) are in `patches.json` `removeRuns` with reasons (`prep_research.py` `foreign()`). Rebuilt: lifts 47 (unchanged), runs 296 to 294 pieces (-4 removed, +2 connectors), official matched 94 of 108 (unchanged), huts 44, spots 37, links 12. `run_facts.json` (294 runs, BEV, 3 drawn uphill: Asten, Hahnenkamm, the Fleckalmbahn connector) and `slope.json` (474,264 cells) re-made; seed SQL regenerated (85 places, re-runnable, not applied).
- **D4 runs without an official number:** OSM way 1577194171, named just "32" (624 m, red, in the Hieslegg corridor), is official run 32 Hieslegg: named by `patches.json` `nameRuns` (run 32 now 2925 m of the official 3200). "Skiroute" (634 m, ski route, OSM 1577194172, backcountry, intermediate, Kirchberg Ochsalm valley, no name or ref in OSM): kept as an unnamed marked ski route inside the KitzSki Kirchberg sector, not assignable to an official row (the list has 26b Kaser-Krin and others missing from OSM). The unnamed pieces are untagged OSM connector pistes (no name, ref or note) in the Pengelstein, Ehrenbach, Hahnenkamm and Jochberg interiors, and unnamed black pieces beside the Streif (OSM Streif ways whose name my build did not carry): kept as connecting runs.
- **D5:** the Panoramabahn text no longer says "on the KitzSki pass": it says it is in KitzSki's own lift list and that whether the pass covers it is not confirmed (ask KitzSki).
- **D6:** the 19 huts with no published hours (research `hours` null) now say "Opening hours not published; assumed to follow the lifts" (with "; call ahead." only where a phone number exists: 2 of the 19) and carry `confirm_fields: hours`; the hut card shows "unconfirmed".
- **D7:** the Kitzbühel booking-town text now says getting between the Horn and the Hahnenkamm "is a walk through town (about 20 minutes on the map)" (no bus is modelled).
- **D8:** the eight lifts 7 to 16 m off the operator drop stay `confirm` (altitudes are aggregator values); Brunelle and Hochsaukaser operator drops are wrong in the feed (terrain supports 387 m and 309 m): as in Round 1.
- **D9 wording:** `run_facts` `len` and the map's run lengths are **plan (horizontal) length**; slope length on steep runs is about 2 to 5% longer (Griesalm: plan 2198 m, slope about 2299 m). Earlier wording in this file that calls it slope distance is superseded.
- **D10 source differences (official list against the map, same cause as the five biggest):** 36 Hahnenkamm 2100 m official against 1714 m drawn (-18%), 19 or 23 Griesalm 3450 against 2198 (-36%), besides 34 Pengelstein-Süd -51%, 25 Fleck -28%, 21 Familienabfahrt -28%, 33 Giggling -30%, 20 Asten -16%, 76 Pass Thurn Direktabfahrt +66%. The cards show the list figure; treat these as `confirm`.
- **Tests:** `tests/areas/kitzbuehel.test.mjs` 10 pass (a Round 3 test added); `skiday_lap.mjs` PASS; full suite 8 failures = 4 DB-only + 4 pending `db/api` copies, as before.
