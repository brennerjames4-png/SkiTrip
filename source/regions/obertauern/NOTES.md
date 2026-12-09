# Obertauern (Tauernrunde circuit): region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 12:30 UTC by `python3 source/pipeline/build_region.py obertauern` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N47_00_E013_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 40 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 12:04 UTC, OSM data as of 2026-12-07T12:03:34Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 177 × 162 = 28,674 nodes at 40 m over bbox s 47.226 w 13.512 n 47.284 e 13.605.
- Height range 1440–2415 m. `hm.txt` is Uint16 of (h − 1400) × 10, so it covers 1400–7953 m: no clipping.
- Tree cover by height band (WorldCover): 1400: 77%; 1500: 81%; 1600: 65%; 1700: 54%; 1800: 40%; 1900: 15%; 2000: 3%; 2100: 1%; 2200: 2%; 2300: 3%.

### Lifts: official altitudes vs terrain

25 of 26 official lifts drawn from OSM. 44 of 50 stations are within ±15 m of the official altitude; 5 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 40 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
| 1 | Zehnerkar | g | 1670 | 1664 (-6) | 2192 | 2195 (+3) |  |
| 2 | Schaidberg | c | 1631 | 1629 (-2) | 1970 | 1966 (-4) |  |
| 3 | Plattenkar | c | 1667 | 1664 (-3) | 2051 | 2046 (-5) |  |
| 4 | Hundskogel | c | 1789 | 1789 (+0) | 2136 | 2135 (-1) |  |
| 5 | Seekarspitz | c | 1807 | 1814 (+7) | 2203 | 2192 (-11) |  |
| 6 | Monte Flu | c | 1730 | 1730 (-0) | 1839 | 1811 (-28) | top off > 15 m |
| 7 | Kehrkopf | c | 1630 | 1636 (+6) | 1839 | 1823 (-16) | top off > 15 m |
| 8 | Grünwaldkopf | c | 1665 | 1663 (-2) | 1970 | 1967 (-3) |  |
| 9 | Seekareck | c | 1946 | 1945 (-1) | 2160 | 2149 (-11) |  |
| 10 | Panorama | c | 1944 | 1942 (-2) | 2208 | 2198 (-10) |  |
| 11 | Schönalm | c | 1791 | 1791 (-0) | 1992 | 1995 (+3) |  |
| 12 | Anger | c | 1789 | 1788 (-1) | 1907 | 1912 (+5) |  |
| 13 | Achenrain | c | 1638 | 1637 (-1) | 1848 | 1840 (-8) |  |
| 14 | Gamsleiten 1 | c | 1740 | 1737 (-3) | 1984 | 1979 (-5) |  |
| 15 | Sonnenlift 1 | c | 1669 | 1667 (-2) | 1907 | 1899 (-8) |  |
| 16 | Zentral | c | 1736 | 1734 (-2) | 1997 | 1991 (-6) |  |
| 17 | Pernerlift | s | 1740 | 1746 (+6) | 1771 | 1772 (+1) |  |
| 18 | Edelweiß | c | 1670 | 1672 (+2) | 1874 | 1869 (-5) |  |
| 20 | Gamskarlift | s | 1935 | 1925 (-10) | 2030 | 1991 (-39) | top off > 15 m |
| 21 | Kringsalm | c | 1808 | 1809 (+1) | 2025 | 2023 (-2) |  |
| 22 | Hochalm | c | 1944 | 1941 (-3) | 2033 | 2027 (-6) |  |
| 23 | Sonnenlift 3 | s | 1738 | 1750 (+12) | 1810 | 1834 (+24) | top off > 15 m |
| 24 | Schrotteralmlift | s | 1630 | 1634 (+4) | 1680 | 1685 (+5) |  |
| 25 | Kirchbühellift | s | 1672 | 1671 (-1) | 1747 | 1746 (-1) |  |
| 26 | Gamsleiten 2 | c | 1951 | 1934 (-17) | 2313 | 2295 (-18) | base off > 15 m, top off > 15 m |

Missing from OSM (not drawn): 19 Übungslift

### Runs

- 282 OSM run ways in the box; 268 kept as run pieces (14 removed as phantoms or duplicates).
- 76 of 78 current official runs matched to OSM; 2 missing from OSM: Plattenkar piste (Obertauern), Übungslift piste (Obertauern).
- Named OSM runs not on the official list (kept with OSM colour): Achenrain, Edelweissbahn, Gamskar, Geisterwald, Grünwaldkopf Osthang, Kehrkopf, Plattenkar, Sonnenlift 1, Tauernrunde Grün, Tauernrunde Rot, Zentralbahn, Übungsland.
- Piste length on the map by kind: B 37.9 km, K 4.6 km, R 26.8 km, U 3.1 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Hochalm | 2000 | 1946 |
| Treff 2000 (Mountain High Life) | 2000 | 1961 |
| Kringsalm | 1812 | 1808 |
| Dikt'n Alm | 1816 | 1813 |
| Edelweissalm | 1850 | 1854 |
| Gruber Stadl | 1750 | 1736 |
| Lürzer Alm | — | 1740 |
| Latsch'n Alm | — | 1736 |
| Gamsmilchbar (Zehnerkar mountain station) | — | 2176 |
| Hundskogelalm | — | 2126 |
| Bar am Plattenkar (Austria Alpinhotel) | — | 2044 |
| Flubachalm (Fluhbachalm) | — | 1724 |
| Achenrainhütte | — | 1816 |
| Alte Alm | — | 1630 |
| Wismeyerhaus (with Pavillon bar) | 1670 | 1669 |
| Der Turm | — | 1736 |
| Seekarhaus / Pulverturm | 1791 | 1802 |
| Mankei Alm | — | 1878 |
| Heustadl | — | 1632 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Obertauern | 298 | 120 | 33 | 47.24, 13.538, 47.256, 13.578 |

### Transport links

24 bus and 7 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 69,350 |
| hm.txt | 76,464 |
| osm_towns.json | 59,596 |
| spots.json | 6,673 |
| roads.json | 6,761 |
| patches.json | 968 |
| runs_official.json | 345 |
| lifts_official.json | 6,216 |
| forest.txt | 38,232 |

### Mismatch log

- **hut / altitude** (2)
  - Hochalm: published 2000 m, terrain 1946 m at its position
  - Treff 2000 (Mountain High Life): published 2000 m, terrain 1961 m at its position
- **hut / not-placed** (2)
  - Gnadenalm: no fixed position (map: false or no lat/lon), left off the map
  - Schaidberg Stubn: no fixed position (map: false or no lat/lon), left off the map
- **lift / joined** (1)
  - OSM 23040142 + 1528325487: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (1)
  - official lift 19 Übungslift has no OSM line: not drawn
- **lift / osm-not-official** (1)
  - OSM 31130427 drag_lift 'Skischule Koch' not in the official list: left out
- **lift / skipped** (1)
  - OSM 1019706618 magic_carpet Übungslift (magic carpet: not drawn)
- **lift / type** (2)
  - Grünwaldkopf: OSM mixed_lift, official chair: official kept
  - Plattenkar: OSM mixed_lift, official chair: official kept
- **run / colour** (35)
  - Plattenkar piste: OSM R, official K (OSM 23112691)
  - Sonnenlift 1 piste: OSM R, official B (OSM 31422807)
  - Gamsleiten 1 piste: OSM B, official R (OSM 31422817)
  - Edelweiß piste: OSM R, official B (OSM 31422826)
  - Panorama piste: OSM B, official R (OSM 47513649)
  - Panorama piste: OSM B, official R (OSM 47513650)
  - Panorama piste: OSM B, official R (OSM 47514976)
  - Plattenkar piste: OSM B, official R (OSM 47664917)
  - Zehnerkar piste: OSM B, official R (OSM 47667400)
  - Seekareck piste: OSM U, official R (OSM 47693394)
  - Schaidberg piste: OSM U, official B (OSM 57739057)
  - Hundskogel piste: OSM B, official R (OSM 761082806)
  - Schaidberg piste: OSM B, official K (OSM 761534972)
  - Panorama piste: OSM B, official R (OSM 997999295)
  - Panorama piste: OSM B, official R (OSM 997999296)
  - Plattenkar piste: OSM B, official R (OSM 997999307)
  - Plattenkar piste: OSM B, official R (OSM 997999310)
  - Gamsleiten 1 piste: OSM B, official R (OSM 997999317)
  - Panorama piste: OSM B, official R (OSM 998025593)
  - Schaidberg piste: OSM B, official K (OSM 1355471825)
  - Schaidberg piste: OSM K, official B (OSM 1355471831)
  - Plattenkar piste: OSM R, official K (OSM 1355471839)
  - Zentral piste: OSM B, official R (OSM 1355787354)
  - Zentral piste: OSM B, official R (OSM 1355787355)
  - Zentral piste: OSM B, official R (OSM 1355787361)
  - Gamsleiten 1 piste: OSM R, official B (OSM 1355943054)
  - Zehnerkar piste: OSM B, official R (OSM 1356042165)
  - Schaidberg piste: OSM B, official K (OSM 1377889209)
  - Edelweiß piste: OSM R, official B (OSM 1377889214)
  - Gamsleiten 1 piste: OSM R, official B (OSM 1378099020)
  - Gamsleiten 1 piste: OSM R, official B (OSM 1378099021)
  - Schönalm piste: OSM B, official R (OSM 1378109277)
  - Panorama piste: OSM B, official R (OSM 1484651861)
  - Gamsleiten 1 piste: OSM B, official R (OSM 1584484294)
  - Panorama piste: OSM B, official R (OSM 1584484295)
- **run / fuzzy** (1)
  - OSM 31015475 'Übungslift' matched to 'Übungslift piste' by name prefix
- **run / missing-from-osm** (2)
  - Obertauern 3g Plattenkar piste (blue): on the official list, not in OSM
  - Obertauern 19a Übungslift piste (blue): on the official list, not in OSM
- **run / name** (221)
  - OSM 23040143 ref 1a 'Zehnerkar' is official 1a 'Zehnerkar piste': official name used
  - OSM 23040145 ref 1a 'Tauernrunde Rot' is official 1a 'Zehnerkar piste': official name used
  - OSM 23040326 ref 9a 'Seekareck' is official 9a 'Seekareck piste': official name used
  - OSM 23055173 ref 2b 'Schaidberg' is official 2b 'Schaidberg piste': official name used
  - OSM 23112690 ref 3a 'Plattenkar' is official 3a 'Plattenkar piste': official name used
  - OSM 23112691 ref 3e 'Plattenkar' is official 3e 'Plattenkar piste': official name used
  - OSM 23112693 ref 3c 'Plattenkar' is official 3c 'Plattenkar piste': official name used
  - OSM 23112695 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 30978614 ref 26a 'Gamsleiten 2' is official 26a 'Gamsleiten 2 piste': official name used
  - OSM 30978735 ref 7a 'Kehrkopf' is official 7a 'Kehrkopf piste': official name used
  - OSM 31092862 ref 1a 'Zehnerkar' is official 1a 'Zehnerkar piste': official name used
  - OSM 31092891 ref 1d 'Zehnerkar' is official 1d 'Zehnerkar piste': official name used
  - OSM 31092892 ref 1c 'Zehnerkar' is official 1c 'Zehnerkar piste': official name used
  - OSM 31243120 ref 21a 'Kringsalm' is official 21a 'Kringsalm piste': official name used
  - OSM 31243122 ref 4d 'Hundskogel' is official 4d 'Hundskogel ski route': official name used
  - OSM 31243125 ref 5a 'Seekarspitz' is official 5a 'Seekarspitz piste': official name used
  - OSM 31243557 ref 16a 'Zentralbahn' is official 16a 'Zentral piste': official name used
  - OSM 31243560 ref 16f 'Zentralbahn' is official 16f 'Zentral piste': official name used
  - OSM 31243562 ref 3e 'Plattenkar' is official 3e 'Plattenkar piste': official name used
  - OSM 31243563 ref 3b 'Plattenkar' is official 3b 'Plattenkar piste': official name used
  - OSM 31243564 ref 10b 'Panorama' is official 10b 'Panorama piste': official name used
  - OSM 31243565 ref 9d 'Seekareck' is official 9d 'Seekareck piste': official name used
  - OSM 31243566 ref 9b 'Seekareck' is official 9b 'Seekareck piste': official name used
  - OSM 31279303 ref 21a 'Kringsalm' is official 21a 'Kringsalm piste': official name used
  - OSM 31279329 ref 4a 'Hundskogel' is official 4a 'Hundskogel piste': official name used
  - OSM 31279463 ref 5c 'Schönalmbahn' is official 5c 'Seekarspitz piste': official name used
  - OSM 31279465 ref 21b 'Kringsalm' is official 21b 'Kringsalm piste': official name used
  - OSM 31279466 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 31279784 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 31279786 ref 8a 'Tauernrunde Grün' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 31279787 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 31279882 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 31422792 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 31422794 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 31422795 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 31422796 ref 8a 'Tauernrunde Grün' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 31422799 ref 8a 'Tauernrunde Grün' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 31422800 ref 7c 'Kehrkopf' is official 7c 'Kehrkopf piste': official name used
  - OSM 31422803 ref 6a 'Monte Flu' is official 6a 'Monte Flu piste': official name used
  - OSM 31422804 ref 1b 'Zehnerkar' is official 1b 'Zehnerkar piste': official name used
  - OSM 31422805 ref 1e 'Zehnerkar' is official 1e 'Zehnerkar piste': official name used
  - OSM 31422806 ref 1c 'Zehnerkar' is official 1c 'Zehnerkar piste': official name used
  - OSM 31422807 ref 15b 'Sonnenlift 1' is official 15b 'Sonnenlift 1 piste': official name used
  - OSM 31422809 ref 16c 'Zentralbahn' is official 16c 'Zentral piste': official name used
  - OSM 31422811 ref 11a 'Schönalmbahn' is official 11a 'Schönalm piste': official name used
  - OSM 31422812 ref 14a 'Gamsleiten 1' is official 14a 'Gamsleiten 1 piste': official name used
  - OSM 31422813 ref 14a 'Gamsleiten 1' is official 14a 'Gamsleiten 1 piste': official name used
  - OSM 31422816 ref 14d 'Gamsleiten 1' is official 14d 'Gamsleiten 1 piste': official name used
  - OSM 31422817 ref 14b 'Gamsleiten 1' is official 14b 'Gamsleiten 1 piste': official name used
  - OSM 31422818 ref 18d 'Edelweissbahn' is official 18d 'Edelweiß piste': official name used
  - OSM 31422819 ref 18d 'Tauernrunde Grün' is official 18d 'Edelweiß piste': official name used
  - OSM 31422820 ref 18d 'Edelweissbahn' is official 18d 'Edelweiß piste': official name used
  - OSM 31422821 ref 3d 'Plattenkar' is official 3d 'Plattenkar piste': official name used
  - OSM 31422823 ref 18a 'Edelweissbahn' is official 18a 'Edelweiß piste': official name used
  - OSM 31422825 ref 2c 'Schaidberg' is official 2c 'Schaidberg piste': official name used
  - OSM 31422826 ref 18a 'Edelweissbahn' is official 18a 'Edelweiß piste': official name used
  - OSM 31812014 ref 3a 'Plattenkar' is official 3a 'Plattenkar piste': official name used
  - OSM 31812015 ref 4e 'Hundskogel' is official 4e 'Hundskogel piste': official name used
  - OSM 31812038 ref 7b 'Kehrkopf' is official 7b 'Kehrkopf piste': official name used
  - OSM 32039993 ref 14a 'Tauernrunde Rot' is official 14a 'Gamsleiten 1 piste': official name used
  - OSM 32207327 ref 24a 'Schrotteralmlift' is official 24a 'Schrotteralmlift piste': official name used
  - OSM 35082994 ref 16d 'Zentralbahn' is official 16d 'Zentral piste': official name used
  - OSM 47513649 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 47513650 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 47513651 ref 10d 'Panorama' is official 10d 'Panorama piste': official name used
  - OSM 47513652 ref 9c 'Seekareck' is official 9c 'Seekareck piste': official name used
  - OSM 47513653 ref 10d 'Tauernrunde Rot' is official 10d 'Panorama piste': official name used
  - OSM 47514976 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 47514978 ref 22a 'Hochalmbahn' is official 22a 'Hochalm piste': official name used
  - OSM 47514979 ref 5b 'Seekarspitz' is official 5b 'Seekarspitz piste': official name used
  - OSM 47514980 ref 21b 'Kringsalm' is official 21b 'Kringsalm piste': official name used
  - OSM 47514982 ref 10b 'Panorama' is official 10b 'Panorama piste': official name used
  - OSM 47515497 ref 4a 'Schönalmbahn' is official 4a 'Hundskogel piste': official name used
  - OSM 47515498 ref 4b 'Hundskogel' is official 4b 'Hundskogel piste': official name used
  - OSM 47515499 ref 11b 'Schönalmbahn' is official 11b 'Schönalm piste': official name used
  - OSM 47661490 ref 16b 'Zentralbahn' is official 16b 'Zentral piste': official name used
  - OSM 47661492 ref 23a 'Sonnenlift 3' is official 23a 'Sonnenlift 3 piste': official name used
  - OSM 47661493 ref 23b 'Sonnenlift 3' is official 23b 'Sonnenlift 3 piste': official name used
  - OSM 47661494 ref 15b 'Sonnenlift 1' is official 15b 'Sonnenlift 1 piste': official name used
  - OSM 47664910 ref 2a 'Schaidberg' is official 2a 'Schaidberg piste': official name used
  - OSM 47664912 ref 13a 'Achenrain' is official 13a 'Achenrain piste': official name used
  - OSM 47664915 ref 3b 'Plattenkar' is official 3b 'Plattenkar piste': official name used
  - OSM 47664917 ref 3a 'Tauernrunde Grün' is official 3a 'Plattenkar piste': official name used
  - OSM 47664925 ref 12a 'Angerabfahrt' is official 12a 'Anger piste': official name used
  - OSM 47667399 ref 1c 'Zehnerkar' is official 1c 'Zehnerkar piste': official name used
  - OSM 47667400 ref 1c 'Zehnerkar' is official 1c 'Zehnerkar piste': official name used
  - OSM 47667401 ref 14a 'Tauernrunde Rot' is official 14a 'Gamsleiten 1 piste': official name used
  - OSM 47682164 ref 2e 'Schaidberg' is official 2e 'Schaidberg piste': official name used
  - OSM 47693394 ref 9b 'Seekareck' is official 9b 'Seekareck piste': official name used
  - OSM 47693396 ref 16c 'Zentralbahn' is official 16c 'Zentral piste': official name used
  - OSM 47693397 ref 16e 'Zentralbahn' is official 16e 'Zentral piste': official name used
  - OSM 47693401 ref 15c 'Sonnenlift 1' is official 15c 'Sonnenlift 1 piste': official name used
  - OSM 47693402 ref 8e 'Grünwaldkopf' is official 8e 'Grünwaldkopf piste': official name used
  - OSM 47701060 ref 8e 'Grünwaldkopf' is official 8e 'Grünwaldkopf piste': official name used
  - OSM 47701850 ref 18b 'Edelweissbahn' is official 18b 'Edelweiß piste': official name used
  - OSM 47710027 ref 10c 'Panorama' is official 10c 'Panorama piste': official name used
  - OSM 57739057 ref 2d 'Schaidberg' is official 2d 'Schaidberg piste': official name used
  - OSM 201578751 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 201578754 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 252523885 ref 17a 'Pernerlift' is official 17a 'Pernerlift piste': official name used
  - OSM 256324864 ref 21a 'Kringsalm' is official 21a 'Kringsalm piste': official name used
  - OSM 256349210 ref 7b 'Kehrkopf' is official 7b 'Kehrkopf piste': official name used
  - OSM 256351607 ref 6b 'Monte Flu' is official 6b 'Monte Flu piste': official name used
  - OSM 257351707 ref 21a 'Kringsalm' is official 21a 'Kringsalm piste': official name used
  - OSM 257351708 ref 21b 'Kringsalm' is official 21b 'Kringsalm piste': official name used
  - OSM 427775159 ref 5a 'Seekarspitz' is official 5a 'Seekarspitz piste': official name used
  - OSM 427775653 ref 8b 'Grünwaldkopf' is official 8b 'Grünwaldkopf piste': official name used
  - OSM 431162559 ref 4a 'Hundskogel' is official 4a 'Hundskogel piste': official name used
  - OSM 443372687 ref 11c 'Schönalmbahn' is official 11c 'Schönalm piste': official name used
  - OSM 443525499 ref 15f 'Sonnenlift 1' is official 15f 'Sonnenlift 1 piste': official name used
  - OSM 473001228 ref 3a 'Plattenkar' is official 3a 'Plattenkar piste': official name used
  - OSM 473001230 ref 15e 'Sonnenlift 1' is official 15e 'Sonnenlift 1 piste': official name used
  - OSM 473001236 ref 16e 'Zentralbahn' is official 16e 'Zentral piste': official name used
  - OSM 473001238 ref 11a 'Schönalmbahn' is official 11a 'Schönalm piste': official name used
  - OSM 477759251 ref 26b 'Gamsleiten 2' is official 26b 'Gamsleiten 2 piste': official name used
  - OSM 724271285 ref 26a 'Gamsleiten 2' is official 26a 'Gamsleiten 2 piste': official name used
  - OSM 724271286 ref 26a 'Gamsleiten 2' is official 26a 'Gamsleiten 2 piste': official name used
  - OSM 724271287 ref 26a 'Gamsleiten 2' is official 26a 'Gamsleiten 2 piste': official name used
  - OSM 761082805 ref 24a 'Schrotteralmlift' is official 24a 'Schrotteralmlift piste': official name used
  - OSM 761082806 ref 4a 'Hundskogel' is official 4a 'Hundskogel piste': official name used
  - OSM 761082809 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 761082811 ref 16b 'Zentralbahn' is official 16b 'Zentral piste': official name used
  - OSM 761082813 ref 1a 'Tauernrunde Rot' is official 1a 'Zehnerkar piste': official name used
  - OSM 997999289 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 997999290 ref 24a 'Schrotteralmlift' is official 24a 'Schrotteralmlift piste': official name used
  - OSM 997999291 ref 24a 'Schrotteralmlift' is official 24a 'Schrotteralmlift piste': official name used
  - OSM 997999292 ref 8a 'Tauernrunde Grün' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 997999293 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 997999294 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 997999295 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 997999296 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 997999297 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 997999302 ref 5a 'Seekarspitz' is official 5a 'Seekarspitz piste': official name used
  - OSM 997999303 ref 4a 'Hundskogel' is official 4a 'Hundskogel piste': official name used
  - OSM 997999304 ref 12a 'Angerabfahrt' is official 12a 'Anger piste': official name used
  - OSM 997999305 ref 3a 'Plattenkar' is official 3a 'Plattenkar piste': official name used
  - OSM 997999306 ref 3a 'Plattenkar' is official 3a 'Plattenkar piste': official name used
  - OSM 997999307 ref 3a 'Plattenkar' is official 3a 'Plattenkar piste': official name used
  - OSM 997999309 ref 3c 'Plattenkar' is official 3c 'Plattenkar piste': official name used
  - OSM 997999310 ref 3a 'Tauernrunde Grün' is official 3a 'Plattenkar piste': official name used
  - OSM 997999311 ref 3b 'Plattenkar' is official 3b 'Plattenkar piste': official name used
  - OSM 997999312 ref 2b 'Schaidberg' is official 2b 'Schaidberg piste': official name used
  - OSM 997999313 ref 13a 'Achenrain' is official 13a 'Achenrain piste': official name used
  - OSM 997999314 ref 13a 'Edelweissbahn' is official 13a 'Achenrain piste': official name used
  - OSM 997999317 ref 14b 'Tauernrunde Rot' is official 14b 'Gamsleiten 1 piste': official name used
  - OSM 997999318 ref 1a 'Zehnerkar' is official 1a 'Zehnerkar piste': official name used
  - OSM 997999319 ref 1a 'Zehnerkar' is official 1a 'Zehnerkar piste': official name used
  - OSM 998025581 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 998025583 ref 14a 'Gamsleiten 1' is official 14a 'Gamsleiten 1 piste': official name used
  - OSM 998025584 ref 18a 'Edelweissbahn' is official 18a 'Edelweiß piste': official name used
  - OSM 998025585 ref 3c 'Plattenkar' is official 3c 'Plattenkar piste': official name used
  - OSM 998025586 ref 4a 'Hundskogel' is official 4a 'Hundskogel piste': official name used
  - OSM 998025587 ref 11a 'Schönalmbahn' is official 11a 'Schönalm piste': official name used
  - OSM 998025588 ref 11a 'Schönalmbahn' is official 11a 'Schönalm piste': official name used
  - OSM 998025589 ref 11a 'Schönalmbahn' is official 11a 'Schönalm piste': official name used
  - OSM 998025590 ref 11a 'Tauernrunde Rot' is official 11a 'Schönalm piste': official name used
  - OSM 998025591 ref 5a 'Seekarspitz' is official 5a 'Seekarspitz piste': official name used
  - OSM 998025593 ref 10a 'Tauernrunde Rot' is official 10a 'Panorama piste': official name used
  - OSM 998025594 ref 9d 'Seekareck' is official 9d 'Seekareck piste': official name used
  - OSM 998025595 ref 9d 'Seekareck' is official 9d 'Seekareck piste': official name used
  - OSM 998025596 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 998025597 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 998025598 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 998025599 ref 16b 'Zentralbahn' is official 16b 'Zentral piste': official name used
  - OSM 998025600 ref 16a 'Zentralbahn' is official 16a 'Zentral piste': official name used
  - OSM 998025601 ref 21c 'Kringsalm' is official 21c 'Kringsalm piste': official name used
  - OSM 998025602 ref 16d 'Zentralbahn' is official 16d 'Zentral piste': official name used
  - OSM 998025603 ref 16a 'Zentralbahn' is official 16a 'Zentral piste': official name used
  - OSM 998025604 ref 16b 'Zentralbahn' is official 16b 'Zentral piste': official name used
  - OSM 1000284132 ref 1a 'Zehnerkar' is official 1a 'Zehnerkar piste': official name used
  - OSM 1000284133 ref 6a 'Monte Flu' is official 6a 'Monte Flu piste': official name used
  - OSM 1000284134 ref 6a 'Monte Flu' is official 6a 'Monte Flu piste': official name used
  - OSM 1000284135 ref 7b 'Monte Flu' is official 7b 'Kehrkopf piste': official name used
  - OSM 1000284136 ref 6a 'Kehrkopf' is official 6a 'Monte Flu piste': official name used
  - OSM 1000284137 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 1000284138 ref 9a 'Seekareck' is official 9a 'Seekareck piste': official name used
  - OSM 1000284139 ref 9c 'Seekareck' is official 9c 'Seekareck piste': official name used
  - OSM 1000284140 ref 21a 'Kringsalm' is official 21a 'Kringsalm piste': official name used
  - OSM 1018734171 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 1018734177 ref 15a 'Sonnenlift 1' is official 15a 'Sonnenlift 1 piste': official name used
  - OSM 1018734178 ref 15b 'Sonnenlift 1' is official 15b 'Sonnenlift 1 piste': official name used
  - OSM 1018734180 ref 18d 'Edelweissbahn' is official 18d 'Edelweiß piste': official name used
  - OSM 1019706619 ref 19a 'Übungsland' is official 19a 'Übungslift piste': official name used
  - OSM 1158007773 ref 21c 'Kringsalm' is official 21c 'Kringsalm piste': official name used
  - OSM 1168920793 ref 1a 'Tauernrunde Rot' is official 1a 'Zehnerkar piste': official name used
  - OSM 1168920794 ref 1a 'Tauernrunde Rot' is official 1a 'Zehnerkar piste': official name used
  - OSM 1348045314 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 1355471825 ref 2a 'Schaidberg' is official 2a 'Schaidberg piste': official name used
  - OSM 1355471831 ref 2d 'Schaidberg' is official 2d 'Schaidberg piste': official name used
  - OSM 1355471839 ref 3e 'Plattenkar' is official 3e 'Plattenkar piste': official name used
  - OSM 1355492032 ref 2b 'Schaidberg' is official 2b 'Schaidberg piste': official name used
  - OSM 1355492034 ref 13a 'Achenrain' is official 13a 'Achenrain piste': official name used
  - OSM 1355787354 ref 16a 'Zentralbahn' is official 16a 'Zentral piste': official name used
  - OSM 1355787355 ref 16b 'Tauernrunde Rot' is official 16b 'Zentral piste': official name used
  - OSM 1355787361 ref 16a 'Zentralbahn' is official 16a 'Zentral piste': official name used
  - OSM 1355787362 ref 21c 'Kringsalm' is official 21c 'Kringsalm piste': official name used
  - OSM 1355802470 ref 6a 'Monte Flu' is official 6a 'Monte Flu piste': official name used
  - OSM 1355802471 ref 6a 'Tauernrunde Grün' is official 6a 'Monte Flu piste': official name used
  - OSM 1355802478 ref 6b 'Monte Flu' is official 6b 'Monte Flu piste': official name used
  - OSM 1355809065 ref 7b 'Kehrkopf' is official 7b 'Kehrkopf piste': official name used
  - OSM 1355809066 ref 7d 'Kehrkopf' is official 7d 'Kehrkopf piste': official name used
  - OSM 1355943064 ref 14b 'Gamsleiten 1' is official 14b 'Gamsleiten 1 piste': official name used
  - OSM 1356042165 ref 1c 'Zehnerkar' is official 1c 'Zehnerkar piste': official name used
  - OSM 1356173709 ref 3c 'Plattenkar' is official 3c 'Plattenkar piste': official name used
  - OSM 1356182029 ref 10c 'Panorma' is official 10c 'Panorama piste': official name used
  - OSM 1377889210 ref 13a 'Achenrain' is official 13a 'Achenrain piste': official name used
  - OSM 1377889214 ref 18a 'Edelweissbahn' is official 18a 'Edelweiß piste': official name used
  - OSM 1377889215 ref 12a 'Angerabfahrt' is official 12a 'Anger piste': official name used
  - OSM 1378099019 ref 13a 'Edelweissbahn' is official 13a 'Achenrain piste': official name used
  - OSM 1378099020 ref 14a 'Gamsleiten 1' is official 14a 'Gamsleiten 1 piste': official name used
  - OSM 1378099021 ref 14a 'Gamsleiten 1' is official 14a 'Gamsleiten 1 piste': official name used
  - OSM 1378099023 ref 1b 'Zehnerkar' is official 1b 'Zehnerkar piste': official name used
  - OSM 1378099024 ref 1e 'Zehnerkar' is official 1e 'Zehnerkar piste': official name used
  - OSM 1378109273 ref 8a 'Grünwaldkopf' is official 8a 'Grünwaldkopf piste': official name used
  - OSM 1378109275 ref 15c 'Sonnenlift 1' is official 15c 'Sonnenlift 1 piste': official name used
  - OSM 1378109277 ref 11a 'Schönalmbahn' is official 11a 'Schönalm piste': official name used
  - OSM 1378133843 ref 6a 'Monte Flu' is official 6a 'Monte Flu piste': official name used
  - OSM 1484651861 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 1584484294 ref 14d 'Tauernrunde Rot' is official 14d 'Gamsleiten 1 piste': official name used
  - OSM 1584484295 ref 10a 'Panorama' is official 10a 'Panorama piste': official name used
  - OSM 1584487425 ref 7d 'Kehrkopf' is official 7d 'Kehrkopf piste': official name used
- **run / osm-not-official** (14)
  - OSM 23112688 'Achenrain' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 31279393 'Tauernrunde Rot' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 31812013 'Gamskar' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 47514984 'Tauernrunde Grün' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 57739049 'Geisterwald' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 256351608 'Kehrkopf' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 427775654 'Grünwaldkopf Osthang' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 473001237 'Zentralbahn' (U, Obertauern) is not on the official list: kept with OSM colour
  - OSM 750429553 'Sonnenlift 1' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 997999315 'Edelweissbahn' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 997999316 'Edelweissbahn' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 998025605 'Tauernrunde Rot' (B, Obertauern) is not on the official list: kept with OSM colour
  - OSM 1378099017 'Plattenkar' (R, Obertauern) is not on the official list: kept with OSM colour
  - OSM 1453291488 'Übungsland' (B, Obertauern) is not on the official list: kept with OSM colour
- **run / removed** (14)
  - OSM 31015475 'Übungslift' 275 m: run 19a (Uebungslift practice slope): its lift, the Uebungslift 19, is a magic carpet that OSM draws as magic_carpet and the pipeline does not draw, so the run top is unreachable (graph island); the official row stays in research/runs_official.json
  - OSM 1019706619 'Übungsland' 224 m: OSM way ref 19a 'Uebungsland' = official run 19a, see the previous entry: the practice slope of the Uebungslift 19 (magic carpet, not drawn), top unreachable
  - OSM 1356042188 '' 399 m: unnamed village ski route (piste:difficulty easy, grooming backcountry) that ends 137 m short of the Pernerlift base: a dead end in the routing graph, not on the official map (route_check: spots beside it could not start a route)
  - OSM 1000284138 'Seekareck' 10 m: duplicate of OSM 23040326 'Seekareck piste'
  - OSM 761082810 '' 23 m: duplicate of OSM 31279466 'Panorama piste'
  - OSM 47661491 '' 20 m: duplicate of OSM 47693397 'Zentral piste'
  - OSM 1584487425 'Kehrkopf' 517 m: duplicate of OSM 677855104 'Kehrkopf piste'
  - OSM 1355802472 '' 12 m: duplicate of OSM 256351607 'Monte Flu piste'
  - OSM 997999313 'Achenrain' 20 m: duplicate of OSM 1377889210 'Achenrain piste'
  - OSM 201578751 'Sonnenlift 1' 9 m: duplicate of OSM 1018734171 'Sonnenlift 1 piste'
  - OSM 31422794 'Sonnenlift 1' 5 m: duplicate of OSM 1018734171 'Sonnenlift 1 piste'
  - OSM 257351707 'Kringsalm' 17 m: duplicate of OSM 257351708 'Kringsalm piste'
  - OSM 1018734177 'Sonnenlift 1' 13 m: duplicate of OSM 1018734178 'Sonnenlift 1 piste'
  - OSM 1355787362 'Kringsalm' 8 m: duplicate of OSM 998025601 'Kringsalm piste'
- **spot / not-placed** (11)
  - GeorgE
  - Monkey's Heaven
  - People Bar
  - Snow Fever
  - Steinbock
  - Eatery (Carpe Solem Jules)
  - Fritz & Friedrich
  - Herzenslust
  - Tiroler Keller
  - Tauern Stüberl
  - Rauch und Rebe
<!-- build_region:end -->


## Builder notes (Area Builder F, 7 Dec 2026; hand-written, kept across builds)

### Sources and decisions
- **Research:** `research/*.json|md` (E1-E6, 7 Dec 2026), unchanged in meaning; builder edits are in `prep_research.py` (idempotent): run labels, `live_id`, sectors, coordinates for huts/spots/stops, `lift_access` rows.
- **Scope:** the 26-lift Tauernrunde circuit. The plan's "Gnadenalm/Untertauern side lifts" do not exist on the official list (Gnadenalm = hut, toboggan area and a bus stop); Untertauern, Tweng and Speiereck (Mauterndorf) are out (owner question A8, recommendation: drop).
- **Run names:** the operator publishes numbers only (lift number + letter, `1a` ... `26b`), no names, no lengths. Each run is labelled "<lift> piste" (ski route 4d: "Hundskogel ski route") so the lists and cards work (the app shows "1a . Zehnerkar piste"); the label is ours (`name_note` on every research row). Matching OSM to the map is by the OSM `ref` (it equals the operator's number: 77 of 78 matched). Owner question: keep these labels?
- **Colours:** official map colours (read by eye from the panorama PDF by E1, all `confirm`) override OSM. 35 of 235 numbered OSM pieces disagree with OSM (mostly Panorama 10a, Gamsleiten 1, Zentral, Plattenkar: OSM blue vs map red). Not resolved: needs the map re-read or the operator. The map has no green run (the Tauernrunde "green" is the counter-clockwise direction colour), so the AT/IT novice-to-blue mapping in `pistes.py` is harmless here.
- **Sectors (own split by map position, labels ours):** Zehnerkar-Kehrkopf (7 lifts), Hochalm-Seekareck (3), Hundskogel-Kringsalm (5), Gamsleiten-Zentral (6, incl. the Uebungslift 19), Plattenkar-Schaidberg (5). Numbered runs carry the area "Obertauern"; the 36 unmatched pieces take the nearest lift's sector. The lift-to-sector table is `SECTORS` in `prep_research.py`.
- **Zehnerkar gondola:** OSM draws two ways with a corner station (no boarding): valley to Kurvenstation, Kurvenstation to Bergstation. `build.py` CHAIN joins them (top 2192 m official vs 2051 m before the join; terrain after the join is within tolerance). Without the join the gondola ended 140 m too low.
- **Lift 19 Uebungslift:** a magic carpet (OSM `magic_carpet`), not drawn, no altitudes: stays on the official list only. Lift 24 Schrotteralmlift etc. are drawn.
- **Hours:** one rule 09:00-16:00; Kirchbuehellift (25) and Achenrain (13) to 16:30 (research `closes`, all unconfirmed). Season 20 Nov 2026 - 2 May 2027 (operator, subject to snow; Tauernrunde clockwise 27 Nov - 18 Apr; 19 Apr - 2 May only some lifts, not named). Edelweiss night skiing Mon and Thu 19:00-22:00 is in the season note only.
- **Size measured:** drawn pistes 73.3 km in all (blue 38.4, red 26.8, black 4.6, ski route 3.5; 69.1 km as the trip finder counts named runs) against the ~100 km claim (tourist office, skiresort.com; operator pages give no km). The OSM map holds 268 run pieces (after Round 2) for 78 numbered runs; 25 of 26 lifts. `region.json` help text states both figures.
- **Terrain:** the map mesh is GLO-30 (build_region); `run_facts.json` and `slope.json` use BEV ALS-DGM 1 m (`bev-als-dtm` for all 271 runs, 0 cells from GLO-30; one run drawn uphill: "Gruenwaldkopf piste", an OSM way direction to check). BEV attribution line is in `dataNotes` (wording `confirm`, owner question A6).
- **Avalanche (proved with real coordinates):** `avalanche {source "at-05", regionIds ["AT-05-04", "AT-05-02"]}`. `checks/avalanche_proof.py` (+ `avalanche_proof.txt`), EAWS AT-05 micro-regions (regions.avalanches.org), every named OSM lift end station and every node of the circuit's downhill pistes: 26 lift end stations lie in AT-05-04; the Schaidbergbahn (one end) and the Gamskarlift (one end) lie in **AT-05-02** (Lower Tauern South); 5,888 run nodes lie in AT-05-04 and 410 (7%) in AT-05-02; none in AT-05-08. The Schaidberg/Achenrain/Gamskar corner runs along the boundary (closest approach 1-3 m). Decision: both regions are listed (the highest danger across both counts, per the plan's rule), so the research's single `AT-05-04` is widened. Gamsleiten 2's top is in AT-05-04 (0.23 km from the boundary).
- **Live status:** allowed per `research/terms.md` (robots allow all, no clause against automated reading, copyright line about copying content/images; `open_with_caution`). Built: parser `LiveParsers.obertauern`, adapter `obertauern` in `status.js`, real fixture `tests/live/fixtures/obertauern_lift_systems.html` (page fetched once, 7 Dec 2026, 113 KB), test `tests/live/obertauern.test.mjs` (5 pass) on `aust/shared`, commit `cb96193`. `region.json` `live` points at it. Not switched on: needs the owner's yes (A1), the trip API read entry (below) and the joint Check re-sync. The page's status icon (1.gif open / 0.gif closed) has no legend (unconfirmed). The page is German even from `/en/`. Rows: 26 lifts, no hours, no runs: runs are open when a lift they are reached from is open.
- **Buses:** Postbus 280 (36 stops) and Village Shuttle VS (10 stops), per-stop first/last times in `research/transport.json`; 17 of 46 stop names got an OSM position (the rest lie outside the map box, e.g. Radstadt, Tweng), 8 lifts have `lift_access` rows (3 from research, 5 by nearest OSM stop within 250 m, `confirm`); `roads.json` has 24 bus and 7 walk links. The other 18 lifts have no stop within 250 m or share the walk graph. Village Shuttle ends 15:16 at Felseralm, before the lifts close: unconfirmed.

### Section 2 checklist (evidence)
- [x] map and terrain: `build_region.py` run, 25/26 lifts, 77/78 runs; 40 m grid 177 x 162; build.py CHAIN fix.
- [x] `run_facts.json` (BEV, 271 runs) and `slope.json` (55,404 cells).
- [x] Day Planner: a plan was made in the browser (Thu 14 Jan, Classic, Intermediate: 18 mi skiing, 14,744 ft down, 21 lift rides, lunch at Gruber Stadl). Weather: 10 points with OSM stations and aggregator altitudes (`confirm`), model best_match (the harness blocks the weather call, so the chip reads unavailable).
- [x] Avalanche: proved by polygon, `at-05` (Phase 0 source on `aust/shared`).
- [x] Live: adapter + fixture + test (not switched on).
- [x] Bus links with per-stop times: roads.json (see above).
- [x] Booking town "Obertauern" with level split (B 53 / R 38 / K 7 / U 2, 69.1 km, 25 lifts) and Booking.com / Airbnb queries.
- [x] Seed SQL `db/seed_obertauern.sql` (41 places, re-runnable, not applied). Catalogue entry: the Lead's `publish.py` step.
- [x] `checks/skiday_lap.mjs` PASS (2 lifts, 2 runs, village stop).
- [x] iPhone screenshots: overview, run card, hut card, Day Planner (made plan), Advanced Plus brief (Round 2; `docs/areas-austria-italy/screens/obertauern/`: overview, dayplan, advplus).

### Gaps
- Run lengths, drops and names: none official (measured from OSM). 1 official run (3g, blue) not in OSM. Colours by eye (35 disagreements with OSM).
- 11 of 32 spots and the hut "Schaidberg Stubn" have no coordinates (not in OSM by name; no Nominatim): left off the map. Huts 19 of 21 (Schaidberg Stubn: no position; Gnadenalm: not drawn, see Round 2) and spots 21 of 32 are on the map.
- Hut altitudes: Gnadenalm published 1250 m vs terrain 1626 m (the hut lies on the Gnadenalm toboggan area before the pass; position from OSM).
- Per-lift hours and per-lift season dates are not published.
- Lift altitudes are aggregator values (skiresort.com); Gamsleiten 2 base and several tops differ 10-40 m from the terrain.

### Round 2 (7 Dec 2026): screenshots, colour check, tests, route checks
- **Screenshots** (iPhone 390x844, `source/pipeline/shot.py` on `source/app/index.html` assembled locally with `assemble.py`, then restored with `git checkout`; `QUERY='?region=obertauern&dev=1&cond=obertauern-calm'`, fixture copied into `source/shots/obertauern/_site/tests/conditions/fixtures/`): overview (whole circuit in frame after the camera fix r 7500 / rPhone 15000; first try r 13000/26000 showed a tiny island), run card "1a . Zehnerkar piste" (Blue, 1.7 mi, 1,739 ft drop, gradient 18% avg / 45% steepest on survey terrain data), hut card Hochalm (Hochalm-Seekareck, 6,562 ft, hours marked unconfirmed), Day Planner (a made plan), Advanced Plus brief ("Off-piste conditions", danger 1 low, Salzburg Avalanche Warning Service credit, dev-fixture banner). Kept: `docs/areas-austria-italy/screens/obertauern/{overview,dayplan,advplus}.png`. Fixture `tests/conditions/fixtures/obertauern-calm.json` = the two real LWD Salzburg bulletins of 6/7 Dec 2026 that cover AT-05-02 and AT-05-04 (unchanged; from `at05-caamlv6.json`), both danger low.
- **Colours / novice:** official green runs: 0 (the map's only "green" is the counter-clockwise Tauernrunde direction colour), so no official green can be drawn blue. OSM downhill ways by `piste:difficulty`: easy 183, intermediate 78, advanced 11, expert 1, novice 1 (the practice-area line "Uebungsland"), none 8. Of the 77 official runs that have OSM ways, 17 have at least one OSM piece of another colour than the map and 6 have a majority of pieces that disagree (2a black vs OSM easy, 2d blue vs advanced, 3e black vs intermediate, 4d ski route vs intermediate, 10a red vs 8 easy + 3 intermediate, 14b red vs easy); 35 pieces in all in the build log. The built map follows the official colour for every numbered piece (test: all numbered runs match their research colour). Unresolved: whether the by-eye reading of the PDF or OSM is right for those 6.
- **Route checks** (`checks/route_check.py`, the assembled page's own router, clock Fri 15 Jan 2027 11:30): home ("Obertauern" place) to and from every one of the 180 other places (25 lift bottoms, 25 lift tops, run tops, huts, spots): 476 of 476 routes found, 0 failed, 0 page errors, which also shows no island in the graph (lift bottoms, tops, run tops, huts, spots all reachable both ways). Full Tauernrunde as chained legs Obertauern > Gamsleiten 2 > Plattenkar > Hundskogel > Seekarspitz > Panorama > Zehnerkar > Obertauern: clockwise 21+12+11+10+1+14+11 = 80 min, counter-clockwise 22+20+1+19+20+27+10 = 119 min (all legs found). Bus: with lifts shut (17:00) Schaidberg to Kehrkopf, Kehrkopf to Schaidberg, Schaidberg to Schrotteralmlift and Gamsleiten 1 to Kehrkopf take 38-40 min by "Ski bus / transfer" (Postbus 280 / Village Shuttle link); at 11:30 no bus route wins (lifts and walking are quicker than a 31-40 min bus link that includes half the hourly gap).
- **Fixed after the checks:** (1) Gnadenalm hut: not drawn (`map: false`, island on the Untertauern side); (2) an unnamed village ski route (OSM 1356042188, easy, grooming backcountry) ended 137 m short of the Pernerlift base: two spots beside it (Lazy Flamingo Diner, Istan Bull) could not start any route; removed in `patches.json`; (3) run 19a (Uebungslift practice slope, OSM 1019706619 and 31015475): its lift is a magic carpet that is not drawn, so the run top was an island; removed in `patches.json` (official row kept in research; 76 of 78 official runs matched now). Run facts and slope grid re-made (268 runs, BEV).
- **Tests:** `tests/areas/obertauern.test.mjs` (8 tests, pass). Full suite `node --test $(find tests -name '*.test.mjs')`: 212 tests, 204 pass, 7 fail, 1 skipped. The 4 known DB-only failures (catalogue, groups, daily, strava server) plus 3 that are only the pending generated copies in `db/api/index.mjs` (sync_conditions, sync_wx for this area's avalanche and weather points): verified by running `node db/sync_conditions.mjs` and `node db/sync_wx.mjs` (conditions + weather tests then 66 pass, 0 fail) and reverting `db/api/index.mjs` with `git checkout db`. The joint Check runs both syncs. `checks/skiday_lap.mjs`: PASS (2 lifts, 2 runs, village stop). `assemble.py` accepts the area (validation passes; its only Obertauern warning is the live adapter, which sits on `aust/shared`).
- **Known limitation (shared code):** bus links carry no time of day: at 17:00 the router offers the Village Shuttle (last run 15:16) as well as Postbus 280.

### Round 3 (7 Dec 2026): fixes after Verifier G (VERIFY.md, D1 to D8)
- **D1 Pernerlift (lift 17) closes 12:00.** It is a valley feeder; obertauern.com (lift-systems page) gives 12:00. Set in `research/lifts_official.json` (every `closes[].time` of lift 17), rebuilt with `build.py`: `data.json` `cl` 16:00 to 12:00, `lifts_official.json` `lastRide` follows. Runs, huts and geometry identical to the Round 2 build, so `run_facts`/`slope_grid` were not re-run. Router/Day Planner check (`checks/route_check_result.txt`): at 11:30 Vienna 476 of 476 routes, no warnings, circuit 80 / 119 min unchanged; at 12:30 and 14:00 476 of 476 still found, the 6 routes that need Pernerlift carry the "no open way at this date and time" note, and Obertauern to Bottom of Grünwaldkopf is routed by Gamsleiten 1 instead (17 min, was 15). That is the intended effect.
- **Check-clock correction.** The Round 2 default clock (epoch 1800012600000) was really 12:30 Vienna, not 11:30 (and 1800032400000 was 18:00, not 17:00). No lift hours differed in Round 2, so its numbers stand; `route_check.py` now defaults to 1800009000000 (11:30 Vienna).
- **D2 Unconfirmed marks.** All 26 lifts now carry `confirm: true` and `confirm_fields: ['base_m','top_m','closes']` (plus a `confirm_note`) in `research/lifts_official.json`, the same shape the pipeline reads for the other areas (`regionkit/unconfirmed.py`). Built `lifts_official.json` rows have `u: ['alt','hrs']`, so the lift card shows both as unconfirmed. Reason: altitudes are aggregator values (skiresort.com, not the operator) and hours are the operator's one general rule (no per-lift table; from 19 Apr only some lifts run, not named).
- **D3 Typo.** `research/transport.json` summary said "27 Nov - 11 Dec 2027"; now says the 2026 pre-season sheet 28 Nov - 12 Dec 2026 is in `extra_periods`.
- **D5 Bus first/last times.** The `first`/`last` times in `research/transport.json` (06:03 at Radstadt, 08:33 at Schaidberg Talstation, last 18:48 etc.) include runs that do not go every day: `S` runs are school days only, `01` runs only 19 Dec - 14 Mar, `03` only 19 Dec - 29 Mar (see `every_note`). The sheet rows carry no per-time flags in the research file, so nothing could be filtered. Treat first/last as a hint only; routing uses the interval, and the router has no time of day for bus links.
- **D8 Tauernrunde counter-clockwise 119 min vs clockwise 80: real, not a defect.** Re-run of the legs (11:30 and 12:30): clockwise every leg is one lift ride to the next summit (Plattenkar 12, Hundskogel 11, Seekarspitz 10, Zehnerkar 14). Counter-clockwise the same pairs are against the one-way lifts, so the router skis down and takes other lifts: Zehnerkar top to Panorama top 20 min = Grünwaldkopf + Panorama (the 14 min Zehnerkar gondola only goes up); Hundskogel to Plattenkar 20 = Anger + Plattenkar; Plattenkar to Gamsleiten 2 27 = Achenrain + Gamsleiten 1 + Gamsleiten 2; Seekarspitz to Hundskogel 19 = Schönalm + Hundskogel. Lift directions and ride order are as drawn; no wrong direction or missing walk found.
- **Colours 2a, 2d, 3e, 4d (D4).** The verifier could not re-read these four: the panorama PDF is not in the repo (`source/reference/obertauern/` is missing). They stay as the official colour with `confirm`; the OSM majority disagreement remains open.

