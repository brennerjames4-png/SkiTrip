# SkiWelt Wilder Kaiser – Brixental: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 03 Dec 2026 17:06 UTC by `python3 source/pipeline/build_region.py skiwelt` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N47_00_E012_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-03 16:28 UTC, OSM data as of 2026-12-03T16:27:25Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 400 × 446 = 178,400 nodes at 50 m over bbox s 47.345 w 12.095 n 47.545 e 12.36.
- Height range 485–2090 m. `hm.txt` is Uint16 of (h − 400) × 10, so it covers 400–6953 m: no clipping.
- Tree cover by height band (WorldCover): 400: 9%; 500: 35%; 600: 48%; 700: 43%; 800: 53%; 900: 69%; 1000: 73%; 1100: 72%; 1200: 70%; 1300: 67%; 1400: 57%; 1500: 50%; 1600: 42%; 1700: 28%; 1800: 9%; 1900: 6%; 2000: 3%.
- Fast load (`build.json` fastLoad): 21,369 of 44,178 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

70 of 80 official lifts drawn from OSM. 2 of 2 stations are within ±15 m of the official altitude; 0 lifts have a station further off. 1 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
| 1 | 6er Gondelbahn Hochbrixen | g | 795 | 795 (+0) | 1289 | 1289 (-0) | ride time estimated, no official altitude: terrain used |
| 2 | Kälbersalvenbahn | c | 1269 | 1269 (+0) | 1636 | 1636 (-0) | ride time estimated, no official altitude: terrain used |
| 3 | Zinsbergbahn | g | 1283 | 1283 (-0) | 1662 | 1662 (-0) | ride time estimated, no official altitude: terrain used |
| 4 | Poldangerlift | s | 1293 | 1293 (-0) | 1363 | 1363 (-0) | ride time estimated, no official altitude: terrain used |
| 6 | Jochbahn | c | 1130 | 1130 (+0) | 1667 | 1667 (+0) | ride time estimated, no official altitude: terrain used |
| 7 | Filzbodenbahn | c | 1257 | 1257 (-0) | 1661 | 1661 (-0) | ride time estimated, no official altitude: terrain used |
| 8 | Würstlexpress | s | 1268 | 1268 (+0) | 1287 | 1287 (+0) | ride time estimated, no official altitude: terrain used |
| 9 | Übungslift Hochbrixen | s | 1288 | 1288 (+0) | 1302 | 1302 (+0) | ride time estimated, no official altitude: terrain used |
| 10 | Skischullift Hochbrixen | s | 1287 | 1287 (+0) | 1290 | 1290 (+0) | reversed in OSM, ride time estimated, no official altitude: terrain used |
| 11 | 8er- SkiWeltbahn | g | 792 | 792 (-0) | 1795 | 1795 (+0) | ride time estimated, no official altitude: terrain used |
| 12 | Sonnenlift | s | 787 | 787 (-0) | 793 | 793 (+0) | ride time estimated, no official altitude: terrain used |
| 17 | Schusterbühellift | s | 806 | 806 (+0) | 854 | 854 (+0) | ride time estimated, no official altitude: terrain used |
| 20 | 8er Gondelbahn Salvenbahn I | g | 631 | 631 (+0) | 1171 | 1171 (+0) | ride time estimated, no official altitude: terrain used |
| 21 | Hohe Salve I | c | 1150 | 1150 (+0) | 1527 | 1527 (-0) | ride time estimated, no official altitude: terrain used |
| 22 | 8er Gondelbahn Salvenbahn II | g | 1166 | 1166 (-0) | 1815 | 1815 (-0) | ride time estimated, no official altitude: terrain used |
| 23 | Rigibahn | c | 1440 | 1440 (-0) | 1750 | 1750 (-0) | ride time estimated, no official altitude: terrain used |
| 24 | Schernthannbahn | c | 1140 | 1140 (-0) | 1542 | 1542 (+0) | ride time estimated, no official altitude: terrain used |
| 25 | Foischingbahn | c | 1249 | 1249 (-0) | 1623 | 1623 (-0) | ride time estimated, no official altitude: terrain used |
| 26 | 10er Gondelbahn Hexenwasser | g | 737 | 737 (-0) | 1148 | 1148 (+0) | ride time estimated, no official altitude: terrain used |
| 30 | 10er Gondelbahn Salvistabahn | g | 665 | 668 (+3) | 1558 | 1548 (-10) | ride time estimated |
| 31 | Kasbichlbahn | c | 1180 | 1180 (+0) | 1523 | 1523 (+0) | ride time estimated, no official altitude: terrain used |
| 33 | Tellerschlepplift Salvista | s | 670 | 670 (+0) | 775 | 775 (+0) | ride time estimated, no official altitude: terrain used |
| 42 | 8er Gondelbahn Hohe Salve | g | 1150 | 1150 (+0) | 1818 | 1818 (+0) | ride time estimated, no official altitude: terrain used |
| 43 | 4er Sesselbahn Keat | c | 1141 | 1141 (+0) | 1536 | 1536 (-0) | ride time estimated, no official altitude: terrain used |
| 44 | Stöckl | c | 1102 | 1102 (-0) | 1222 | 1222 (-0) | ride time estimated, no official altitude: terrain used |
| 45 | Hexen6er | c | 1097 | 1097 (+0) | 1464 | 1464 (+0) | ride time estimated, no official altitude: terrain used |
| 46 | Rinner | c | 1100 | 1100 (+0) | 1248 | 1248 (-0) | ride time estimated, no official altitude: terrain used |
| 47 | Hans im Glück | g | 1100 | 1100 (+0) | 1209 | 1209 (+0) | ride time estimated, no official altitude: terrain used |
| 51 | Siller-Keat | c | 1188 | 1188 (-0) | 1492 | 1492 (+0) | ride time estimated, no official altitude: terrain used |
| 57 | Knolln | s | 708 | 708 (-0) | 757 | 757 (+0) | ride time estimated, no official altitude: terrain used |
| 60 | 4EUB Brandstadl | g | 682 | 682 (+0) | 1641 | 1641 (+0) | ride time estimated, no official altitude: terrain used |
| 61 | 8er Gondelbahn Brandstadl I | g | 683 | 683 (+0) | 1236 | 1236 (+0) | ride time estimated, no official altitude: terrain used |
| 62 | 8er Gondelbahn Brandstadl II | g | 1236 | 1236 (+0) | 1637 | 1637 (+0) | ride time estimated, no official altitude: terrain used |
| 64 | Osthang | c | 1528 | 1528 (-0) | 1640 | 1640 (-0) | ride time estimated, no official altitude: terrain used |
| 65 | Ostlift | s | 1556 | 1556 (-0) | 1585 | 1585 (+0) | ride time estimated, no official altitude: terrain used |
| 66 | Südhang | c | 1393 | 1393 (-0) | 1639 | 1639 (-0) | ride time estimated, no official altitude: terrain used |
| 67 | Eiberg | c | 1521 | 1521 (-0) | 1666 | 1666 (-0) | ride time estimated, no official altitude: terrain used |
| 69 | Kummereralm-Lift | c | 1382 | 1382 (-0) | 1670 | 1670 (-0) | ride time estimated, no official altitude: terrain used |
| 70 | Muldenbahn | c | 1530 | 1530 (+0) | 1669 | 1669 (-0) | ride time estimated, no official altitude: terrain used |
| 71 | Aualm | c | 1383 | 1383 (+0) | 1665 | 1665 (-0) | ride time estimated, no official altitude: terrain used |
| 77 | Babylift | s | 1629 | 1629 (+0) | 1640 | 1640 (-0) | ride time estimated, no official altitude: terrain used |
| 78 | Übungslift - Berg | s | 1571 | 1571 (-0) | 1583 | 1583 (-0) | ride time estimated, no official altitude: terrain used |
| 79 | Übungslift - Dorf | s | 721 | 721 (-0) | 738 | 738 (-0) | ride time estimated, no official altitude: terrain used |
| 80 | 10er Gondelbahn Hartkaiserbahn | g | 818 | 818 (+0) | 1518 | 1518 (-0) | ride time estimated, no official altitude: terrain used |
| 81 | Marcher | s | 802 | 802 (-0) | 943 | 943 (+0) | ride time estimated, no official altitude: terrain used |
| 82 | Vetterstätt Zauberteppich | s | 801 | 801 (-0) | 811 | 811 (-0) | ride time estimated, no official altitude: terrain used |
| 84 | Vetterstätt | s | 798 | 798 (+0) | 932 | 932 (-0) | ride time estimated, no official altitude: terrain used |
| 86 | Kirchbichl | s | 799 | 799 (-0) | 865 | 865 (+0) | ride time estimated, no official altitude: terrain used |
| 88 | Schmiedalm | s | 954 | 954 (-0) | 1324 | 1324 (-0) | ride time estimated, no official altitude: terrain used |
| 90 | Hausberg | c | 820 | 820 (-0) | 1088 | 1088 (-0) | ride time estimated, no official altitude: terrain used |
| 91 | Ellmi's 6er | c | 1225 | 1225 (-0) | 1520 | 1520 (-0) | ride time estimated, no official altitude: terrain used |
| 96 | Kaiserexpress | c | 1365 | 1365 (+0) | 1520 | 1520 (+0) | ride time estimated, no official altitude: terrain used |
| 97 | Köglbahn | c | 1252 | 1252 (+0) | 1563 | 1563 (-0) | ride time estimated, no official altitude: terrain used |
| 98 | Almbahn | c | 1216 | 1216 (-0) | 1519 | 1519 (+0) | ride time estimated, no official altitude: terrain used |
| 99 | Tanzbodenbahn | c | 1424 | 1424 (+0) | 1583 | 1583 (-0) | ride time estimated, no official altitude: terrain used |
| 100 | Astbergbahn | c | 805 | 805 (-0) | 1248 | 1248 (+0) | ride time estimated, no official altitude: terrain used |
| 102 | Sonnenlift | c | 1061 | 1061 (-0) | 1293 | 1293 (+0) | ride time estimated, no official altitude: terrain used |
| 107 | Maxilift | s | 790 | 790 (-0) | 871 | 871 (+0) | ride time estimated, no official altitude: terrain used |
| 108 | Zauberteppich Astberg | s | 790 | 790 (+0) | 800 | 800 (+0) | ride time estimated, no official altitude: terrain used |
| 110 | 6er Gondelbahn Alpenrosenbahn I | g | 791 | 791 (+0) | 1311 | 1311 (-0) | ride time estimated, no official altitude: terrain used |
| 111 | 6er Gondelbahn Alpenrosenbahn II | g | 1312 | 1312 (+0) | 1762 | 1762 (-0) | ride time estimated, no official altitude: terrain used |
| 112 | 8er Gondelbahn Choralmbahn | g | 914 | 914 (+0) | 1801 | 1801 (+0) | ride time estimated, no official altitude: terrain used |
| 114 | Talkaser | c | 1601 | 1601 (-0) | 1754 | 1754 (+0) | ride time estimated, no official altitude: terrain used |
| 115 | Laubkogel | s | 1725 | 1725 (+0) | 1761 | 1761 (-0) | ride time estimated, no official altitude: terrain used |
| 117 | Fleiding | c | 1267 | 1267 (-0) | 1865 | 1865 (-0) | ride time estimated, no official altitude: terrain used |
| 118 | Windauberg | c | 1574 | 1574 (-0) | 1787 | 1787 (+0) | ride time estimated, no official altitude: terrain used |
| 119 | Gampenkogel | c | 1575 | 1575 (-0) | 1803 | 1803 (-0) | ride time estimated, no official altitude: terrain used |
| 120 | 8er Gondelbahn KiWest | g | 945 | 945 (-0) | 1746 | 1746 (-0) | ride time estimated, no official altitude: terrain used |
| 125 | Sammer | s | 794 | 794 (+0) | 823 | 823 (-0) | ride time estimated, no official altitude: terrain used |
| 126 | Schneeberg | c | 789 | 789 (+0) | 875 | 875 (-0) | ride time estimated, no official altitude: terrain used |

Missing from OSM (not drawn): 18 Sonnenband, 27b Zauberteppich Bodenschmied, 27a Zauberteppich Högerfeld, 36 Förderband Kelchsau, 58 Hexenteppich 1, 59 Hexenteppich 2, Mühlbichl (Übungsbereich im Dorf), 89a Ellmi's Zauberteppich I, 89b Ellmi's Zauberteppich II, 89c Ellmi´s Zauberteppich III

### Runs

- 611 OSM run ways in the box; 460 kept as run pieces (151 removed as phantoms or duplicates).
- 146 of 224 current official runs matched to OSM; 78 missing from OSM: Umfahrung (Brixen im Thale), Rennstrecke Brixen (Brixen im Thale), Umfahrung Marast (Brixen im Thale), Umfahrung Otten (Brixen im Thale), Rigi-Mittelstation Hopfgarten (Hopfgarten / Itter / Kelchsau), Schernthann downhill (Hopfgarten / Itter / Kelchsau), Skiweg Schernthann Wildbichl - Foisching (Hopfgarten / Itter / Kelchsau), Foisching downhill (Hopfgarten / Itter / Kelchsau), Zauberteppich Högerfeld (Hopfgarten / Itter / Kelchsau), Kraftalm - Kasbichl (Hopfgarten / Itter / Kelchsau), Disc drag lift-Salvista downhill (Hopfgarten / Itter / Kelchsau), Skiroute Hexen6er-Kasbichl (Hopfgarten / Itter / Kelchsau), Kraftalm - Kasbichl (Hopfgarten / Itter / Kelchsau), Trainingsstrecke Keat (Söll), Hexenwelle (Söll), Boardercross - Red Viper (Söll), Hans im Glück Skiparcours (Söll), downhill practice lift (Söll), Trainingsstrecke Stöckl (Söll), Downhill to the middle station (Ellmau / Going), 80 Downhill to the middle station (Ellmau - Going mountain railway) (Ellmau / Going), nach Scheffau (Ellmau / Going), Ellmi´s Zauberteppich Abfahrt III (Ellmau / Going), Harmstätt (Ellmau / Going), Fraunwalden downhill (Ellmau / Going), Umfahrung Seppenbauer (Ellmau / Going), Umfahrung Seppenbauer (Ellmau / Going), Ellmis 6er (Ellmau / Going), Kaiserexpress (Ellmau / Going), Tanzbodenbahn (Ellmau / Going), Tanzbodenbahn (Ellmau / Going), Freeride Strecke (Ellmau / Going), Trainingsstrecke Ellmau (Ellmau / Going), Vetterstättlift (Ellmau / Going), Ellmi's magic carpet downhill I (Ellmau / Going), Ellmi's magic carpet downhill II (Ellmau / Going), Umfahrung Steilhang (Ellmau / Going), Wellenbahn Hartkaiser (Ellmau / Going), Slope funpark Kaiserpark (Ellmau / Going), Steilhang (Ellmau / Going), Speicherteich Hartkaiser rot (Ellmau / Going), Verbindung Dorf (Scheffau), Verbindung Ostlift - Übungslift Berg (Scheffau), Verbindung Südhang Osthang (Scheffau), Mulden - downhill (Scheffau), Mulden - downhill (Scheffau), Skiroute Hochalm (Scheffau), Practice lift downhill (Scheffau), Kinderkaiserland (Scheffau), Skiweg Kummereralm (Scheffau), Überfahrt Südhang (Scheffau), Verbindung Parkplatz 4 - 4 EUB (Scheffau), Verbindung Brandstadl Tanzboden (Scheffau), Verbindung Tanzboden - Osthang/ Eiberg (Scheffau), Umfahrung Alpe Seite (Westendorf (incl. Ki-West)), Talkaser downhill I (Westendorf (incl. Ki-West)), Fun Park - Big Playground © (Westendorf (incl. Ki-West)), Trainingsstrecke Talkaser (Westendorf (incl. Ki-West)), Schneeberg (Westendorf (incl. Ki-West)), Alte Mittelstation bis Kälberpoint (Westendorf (incl. Ki-West)), Bichling downhill (Westendorf (incl. Ki-West)), Gampenkogel downhill II bypass (Westendorf (incl. Ki-West)), Verbindung Neuhögen - Fleiding (Westendorf (incl. Ki-West)), Skiweg Mayerhof (Westendorf (incl. Ki-West)), Skiweg Chor - Talkaser (Westendorf (incl. Ki-West)), Connection Fleiding downhill to the 111er downhill (Westendorf (incl. Ki-West)), Verbindung 110 zur Skiwiese (Westendorf (incl. Ki-West)), Verbindung Samerfeld (Westendorf (incl. Ki-West)), Verbindung Übungswiese Schneeberg zur Alpenrosenbahn (Westendorf (incl. Ki-West)), Zufahrt Funpark (Westendorf (incl. Ki-West)), Mini Playground © Schneeberg (Westendorf (incl. Ki-West)), Fun Park - Jump-Line (Westendorf (incl. Ki-West)), Fun Park - Jib-Line (Westendorf (incl. Ki-West)), Neuhögen Steilhang (Westendorf (incl. Ki-West)), connection 110c family downhill - 110a Hollern downhill (Westendorf (incl. Ki-West)), Talkaser downhill II (Westendorf (incl. Ki-West)), Umfahrung Dorferwald (Westendorf (incl. Ki-West)), Skiweg Schneeberg Berg (Westendorf (incl. Ki-West)).
- Named OSM runs not on the official list (kept with OSM colour): 31, 31, 31a, 31b, 80a, 87a, 87a Umfahrung Seppenbauer, Brandstadl Talabfahrt Schwarzach, Foischingabfahrt, Foischingabfahrt a, Funpark - boarders playground, Geschwindigkeits-Messstrecke Filzboden, Hartkaiserbahn Talabfahrt, Högerfeld, Kaiser-Übungslift, Keat-Antlasseeabfahrt, Langmoos, Mulden Abfahrten, Neuhögen Abfahrt, Osthang - Abfahrten, Red Viper, Rigiabfahrt, Rinnerabfahrt, Schernthannabfahrt, Silleralmabfahrt, Skiroute 31, Skiweg Tanzboden - Kaiserexpress, Talkaserabfahrt, Tanzboden Abfahrt, Verbindung Schmiedalm - Scheffau, Wagnerfeld Abfahrt, Zinsbergabfahrt, Zustieg Filzbodenbahn, Übungslift Abfahrt, Übungslift Berg Abfahrt.
- Piste length on the map by kind: B 107.3 km, K 8.0 km, P 2.0 km, R 95.0 km, U 26.8 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Kandleralm downhill | Brixen im Thale | 5237 | 5111 | -2.4% | 5487 | 1211 | 1016 | -16.1% | — | 1804–788 | outside 5% |
| Windau downhill | Westendorf (incl. Ki-West) | 5034 | 5340 | +6.1% | 5318 | 885 | 894 | +1.0% | — | 1805–911 | outside 5% |
| Ki-West downhill | Westendorf (incl. Ki-West) | 4693 | 4741 | +1.0% | 4807 | 729 | 858 | +17.7% | — | 1802–945 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| SkiWelt Hütte | — | 1290 |
| Brantlalm | — | 1371 |
| Filzalm | — | 1315 |
| Holzalm | — | 1541 |
| Biwak | — | 1393 |
| Glühbirnstadl | — | 1157 |
| Berggasthof Nieding | — | 1153 |
| Jausenstation Oberkaslach | — | 984 |
| Brixner Stadl | — | 797 |
| Berggasthaus Kandleralm | — | 1123 |
| Jausenstation Frankalm | — | 1321 |
| Gipfelalm Hohe Salve | — | 1819 |
| Sunnseithütte | — | 885 |
| Salvenalm | — | 1281 |
| Stoagrub'n Hütte | — | 1525 |
| Alpengasthof Rigi | — | 1527 |
| KRAFTalm | — | 1349 |
| Tenner Stadl | — | 1181 |
| Gipfelrestaurant Hohe Salve | — | 1820 |
| Hochsöll | — | 1143 |
| Gründlalm | — | 1156 |
| Stöcklalm | — | 1108 |
| Salvenmoos | — | 1177 |
| Bar & Restaurant Hexenalm | — | 724 |
| Moonlight Bar | — | 741 |
| Der Bäck | — | 734 |
| Rabennest Söll | — | 1145 |
| Panorama restaurant Kaiserlounge | — | 1522 |
| Treichlhof | — | 1153 |
| Inn Hollenauer Kreuz | — | 1020 |
| Panorama restaurant Bergkaiser | — | 1522 |
| Jägerhütte (Hut) | — | 1407 |
| Rübezahl-Alm (Hut) | — | 1172 |
| Tirol Bar & Grill by da Vinci Family | — | 818 |
| Tirol Lodge Lieblingsplatzl | — | 823 |
| jezz Alm Ellmau | — | 1231 |
| Blattlalm at the Astberg | — | 1245 |
| Ellmauer Alm | — | 796 |
| Hausleit'n Stub'n | — | 907 |
| Mountain inn Hochschwendt | — | 987 |
| Après Ski Bar Fabels | — | 816 |
| Koasa Hütt`n | — | 806 |
| Mountain-Restaurant Brandstadl | — | 1639 |
| Tanzbodenalm | — | 1588 |
| Kummereralm (Hut) | — | 1492 |
| Skihütte Au Alm | — | 1391 |
| Neualm | — | 1323 |
| Hochlechen | — | 1057 |
| Berggasthof Bavaria | — | 929 |
| Waldhof Alm | — | 697 |
| Bergrestaurant Jochstubn | — | 1642 |
| Stallbar | — | 800 |
| Schirmhütte am Südhang 66 | — | 1603 |
| Sonnalm | — | 1316 |
| Panorama Restaurant Choralpe | — | 1799 |
| Alpenrosenhütte DAV | — | 1549 |
| Bergrestaurant Talkaser | — | 1753 |
| Berggasthaus Stimmlach | — | 1175 |
| Jausenstation Fleidingalm | — | 1609 |
| Alpengasthof Brechhornhaus | — | 1659 |
| Jausenstation Schrandlhof | — | 1076 |
| Berggasthaus Gassnerwirt | — | 926 |
| Restaurant-Bar Bergtraum | — | 793 |
| Alte Mittel | — | 1133 |
| Bruchstall Café Après Ski | — | 836 |
| 11er Alm | — | 1116 |
| Berggasthaus Osl-Panorama | — | 1492 |
| Almbar & Lounge Skiwiege | — | 1516 |
| Skihütte Ki-West | — | 1008 |
| Sunset Bar | — | 792 |
| WinnaBerg-Alm | — | 1628 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Westendorf | 640 | 259 | 15 | 47.4247, 12.21, 47.4354, 12.2266 |
| Ellmau | 653 | 352 | 55 | 47.5035, 12.286, 47.5179, 12.3147 |
| Söll | 719 | 334 | 27 | 47.4967, 12.1825, 47.5098, 12.204 |
| Scheffau am Wilden Kaiser | 220 | 119 | 21 | 47.5237, 12.246, 47.5324, 12.2566 |
| Hopfgarten im Brixental | 576 | 269 | 19 | 47.4474, 12.15, 47.4558, 12.1641 |
| Kirchberg in Tirol | 2002 | 555 | 56 | 47.438, 12.3049, 47.4563, 12.3266 |
| Brixen im Thale | 635 | 149 | 22 | 47.4444, 12.2424, 47.457, 12.2566 |
| Going am Wilden Kaiser | 963 | 306 | 19 | 47.5115, 12.3151, 47.5217, 12.3396 |
| Kelchsau | 338 | 72 | 9 | 47.385, 12.1264, 47.3945, 12.1391 |
| Itter | 235 | 128 | 11 | 47.4639, 12.1369, 47.4759, 12.15 |

### Transport links

0 bus and 0 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 205,191 |
| hm.txt | 475,736 |
| osm_towns.json | 1,067,173 |
| spots.json | 9,985 |
| roads.json | 47,203 |
| patches.json | 12,569 |
| runs_official.json | 23,324 |
| lifts_official.json | 34,940 |
| forest.txt | 237,868 |

### Mismatch log

- **hut / not-placed** (3)
  - Das Brixx - Restaurant & Bar: no fixed position (map: false or no lat/lon), left off the map
  - Salvenmoos: no fixed position (map: false or no lat/lon), left off the map
  - Westalp: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (69)
  - 6er Gondelbahn Alpenrosenbahn I: no official base/top altitude, terrain heights used
  - Laubkogel: no official base/top altitude, terrain heights used
  - Fleiding: no official base/top altitude, terrain heights used
  - Windauberg: no official base/top altitude, terrain heights used
  - Talkaser: no official base/top altitude, terrain heights used
  - Gampenkogel: no official base/top altitude, terrain heights used
  - 10er Gondelbahn Hexenwasser: no official base/top altitude, terrain heights used
  - 8er Gondelbahn Hohe Salve: no official base/top altitude, terrain heights used
  - 4er Sesselbahn Keat: no official base/top altitude, terrain heights used
  - Siller-Keat: no official base/top altitude, terrain heights used
  - Zinsbergbahn: no official base/top altitude, terrain heights used
  - Kälbersalvenbahn: no official base/top altitude, terrain heights used
  - Aualm: no official base/top altitude, terrain heights used
  - Muldenbahn: no official base/top altitude, terrain heights used
  - Kummereralm-Lift: no official base/top altitude, terrain heights used
  - Eiberg: no official base/top altitude, terrain heights used
  - Schneeberg: no official base/top altitude, terrain heights used
  - 6er Gondelbahn Hochbrixen: no official base/top altitude, terrain heights used
  - Stöckl: no official base/top altitude, terrain heights used
  - 8er Gondelbahn Brandstadl I: no official base/top altitude, terrain heights used
  - Osthang: no official base/top altitude, terrain heights used
  - Tanzbodenbahn: no official base/top altitude, terrain heights used
  - Köglbahn: no official base/top altitude, terrain heights used
  - Almbahn: no official base/top altitude, terrain heights used
  - Hausberg: no official base/top altitude, terrain heights used
  - Astbergbahn: no official base/top altitude, terrain heights used
  - Sonnenlift: no official base/top altitude, terrain heights used
  - Jochbahn: no official base/top altitude, terrain heights used
  - Foischingbahn: no official base/top altitude, terrain heights used
  - 8er Gondelbahn Salvenbahn II: no official base/top altitude, terrain heights used
  - Hexen6er: no official base/top altitude, terrain heights used
  - 8er- SkiWeltbahn: no official base/top altitude, terrain heights used
  - 8er Gondelbahn Choralmbahn: no official base/top altitude, terrain heights used
  - Südhang: no official base/top altitude, terrain heights used
  - Sonnenlift: no official base/top altitude, terrain heights used
  - Kaiserexpress: no official base/top altitude, terrain heights used
  - Maxilift: no official base/top altitude, terrain heights used
  - Knolln: no official base/top altitude, terrain heights used
  - Schernthannbahn: no official base/top altitude, terrain heights used
  - Hans im Glück: no official base/top altitude, terrain heights used
  - Rinner: no official base/top altitude, terrain heights used
  - 4EUB Brandstadl: no official base/top altitude, terrain heights used
  - Schmiedalm: no official base/top altitude, terrain heights used
  - Ellmi's 6er: no official base/top altitude, terrain heights used
  - Hohe Salve I: no official base/top altitude, terrain heights used
  - 8er Gondelbahn Brandstadl II: no official base/top altitude, terrain heights used
  - Ostlift: no official base/top altitude, terrain heights used
  - Kasbichlbahn: no official base/top altitude, terrain heights used
  - Rigibahn: no official base/top altitude, terrain heights used
  - Kirchbichl: no official base/top altitude, terrain heights used
  - 6er Gondelbahn Alpenrosenbahn II: no official base/top altitude, terrain heights used
  - Filzbodenbahn: no official base/top altitude, terrain heights used
  - 8er Gondelbahn KiWest: no official base/top altitude, terrain heights used
  - Vetterstätt: no official base/top altitude, terrain heights used
  - Marcher: no official base/top altitude, terrain heights used
  - Schusterbühellift: no official base/top altitude, terrain heights used
  - Poldangerlift: no official base/top altitude, terrain heights used
  - 8er Gondelbahn Salvenbahn I: no official base/top altitude, terrain heights used
  - Babylift: no official base/top altitude, terrain heights used
  - 10er Gondelbahn Hartkaiserbahn: no official base/top altitude, terrain heights used
  - Sammer: no official base/top altitude, terrain heights used
  - Skischullift Hochbrixen: no official base/top altitude, terrain heights used
  - Übungslift Hochbrixen: no official base/top altitude, terrain heights used
  - Übungslift - Berg: no official base/top altitude, terrain heights used
  - Übungslift - Dorf: no official base/top altitude, terrain heights used
  - Vetterstätt Zauberteppich: no official base/top altitude, terrain heights used
  - Zauberteppich Astberg: no official base/top altitude, terrain heights used
  - Würstlexpress: no official base/top altitude, terrain heights used
  - Tellerschlepplift Salvista: no official base/top altitude, terrain heights used
- **lift / missing-from-osm** (10)
  - official lift 18 Sonnenband has no OSM line: not drawn
  - official lift 27b Zauberteppich Bodenschmied has no OSM line: not drawn
  - official lift 27a Zauberteppich Högerfeld has no OSM line: not drawn
  - official lift 36 Förderband Kelchsau has no OSM line: not drawn
  - official lift 58 Hexenteppich 1 has no OSM line: not drawn
  - official lift 59 Hexenteppich 2 has no OSM line: not drawn
  - official lift Mühlbichl (Übungsbereich im Dorf) has no OSM line: not drawn
  - official lift 89a Ellmi's Zauberteppich I has no OSM line: not drawn
  - official lift 89b Ellmi's Zauberteppich II has no OSM line: not drawn
  - official lift 89c Ellmi´s Zauberteppich III has no OSM line: not drawn
- **lift / osm-not-official** (28)
  - OSM 30853760 gondola 'Pengelstein I' not in the official list: left out
  - OSM 30853847 chair_lift 'Pengelstein II' not in the official list: left out
  - OSM 30853972 chair_lift 'Hochsaukaser' not in the official list: left out
  - OSM 30854221 cable_car '3S Bahn' not in the official list: left out
  - OSM 30854288 gondola 'Fleckalmbahn' not in the official list: left out
  - OSM 30857859 chair_lift 'Ehrenbachhöhe' not in the official list: left out
  - OSM 30857860 chair_lift 'Sonnenrast' not in the official list: left out
  - OSM 91115555 drag_lift 'Bärenlift' not in the official list: left out
  - OSM 127393736 platter 'Schatzerlift' not in the official list: left out
  - OSM 139921083 chair_lift 'Hieslegg' not in the official list: left out
  - OSM 149949035 gondola 'Maierlbahn' not in the official list: left out
  - OSM 154667634 drag_lift 'Schlepplift Heimberg' not in the official list: left out
  - OSM 156335491 chair_lift 'Gaisberg' not in the official list: left out
  - OSM 156517354 t-bar 'Mittermoosjochlift' not in the official list: left out
  - OSM 156517377 t-bar 'Kropfraderjochlift' not in the official list: left out
  - OSM 156517384 gondola 'Markbachjochbahn' not in the official list: left out
  - OSM 156517424 t-bar 'Arenalift' not in the official list: left out
  - OSM 157595350 t-bar 'Usterkar' not in the official list: left out
  - OSM 157595351 chair_lift 'Kasereck' not in the official list: left out
  - OSM 157595352 chair_lift 'Silberstube' not in the official list: left out
  - OSM 198903418 chair_lift 'Ochsalm' not in the official list: left out
  - OSM 331711776 t-bar 'Übungslift Aschau' not in the official list: left out
  - OSM 338710543 platter 'Übungslift Tennladen' not in the official list: left out
  - OSM 339838577 t-bar 'Hochfeldlift' not in the official list: left out
  - OSM 364622315 chair_lift 'Brunn' not in the official list: left out
  - OSM 369895187 t-bar 'Übungslift Reith' not in the official list: left out
  - OSM 440360337 rope_tow 'Wagnerfeld' not in the official list: left out
  - OSM 440601379 platter 'Übungslift Hochfeld' not in the official list: left out
- **lift / skipped** (12)
  - OSM 30030178 magic_carpet Sonnenband (magic carpet: not drawn)
  - OSM 330194831 magic_carpet Hexenteppich II (magic carpet: not drawn)
  - OSM 331714214 magic_carpet Sun Kid Aschau (magic carpet: not drawn)
  - OSM 339638923 magic_carpet Förderband Hochbrixen (magic carpet: not drawn)
  - OSM 391480781 magic_carpet Zauberteppich Högerfeld (magic carpet: not drawn)
  - OSM 391480791 magic_carpet Zauberteppich Bodnerschmied (magic carpet: not drawn)
  - OSM 404312412 magic_carpet Ellmi's Zauberteppich I (magic carpet: not drawn)
  - OSM 440602695 magic_carpet Hexenteppich I (magic carpet: not drawn)
  - OSM 522944937 magic_carpet Sun Cord Reith (magic carpet: not drawn)
  - OSM 1246397179 magic_carpet Ellmi's Zauberteppich II (magic carpet: not drawn)
  - OSM 1323450711 magic_carpet B6 Förderband / magic carpet (summer / winter) (magic carpet: not drawn)
  - OSM 1462500225 magic_carpet  (magic carpet: not drawn)
- **run / area** (1)
  - OSM 1354429715 'Skimovie Strecke' sits by a Westendorf (incl. Ki-West) lift; official sub-area Scheffau used
- **run / clipped** (17)
  - OSM 30900313 'Streiteck' runs past the terrain box: clipped
  - OSM 30900319 'Streiteck' runs past the terrain box: clipped
  - OSM 30900770 'Hahnenkamm' runs past the terrain box: clipped
  - OSM 30902539 'Jufen-Steilhang' runs past the terrain box: clipped
  - OSM 30902541 'Silberstube' runs past the terrain box: clipped
  - OSM 150132241 'Brunn' runs past the terrain box: clipped
  - OSM 332347449 '' runs past the terrain box: clipped
  - OSM 371927267 'Sonnenrast' runs past the terrain box: clipped
  - OSM 419790686 '19' runs past the terrain box: clipped
  - OSM 419790696 '17' runs past the terrain box: clipped
  - OSM 791526907 '' runs past the terrain box: clipped
  - OSM 1315883220 'Fleck' runs past the terrain box: clipped
  - OSM 1344553556 'Streiteck' runs past the terrain box: clipped
  - OSM 1354429714 '' runs past the terrain box: clipped
  - OSM 1354429715 'Skimovie Strecke' runs past the terrain box: clipped
  - OSM 1462500227 '' runs past the terrain box: clipped
  - OSM 1467521798 '' runs past the terrain box: clipped
- **run / colour** (47)
  - Verbindung Osthang Berg - Südhang: OSM R, official B (OSM 30680870)
  - Skiroute Klaus: OSM B, official U (OSM 30681367)
  - Verbindung Eiberg - Aualm: OSM R, official B (OSM 30743158)
  - Götschen downhill: OSM B, official R (OSM 30900313)
  - Skiroute Klaus: OSM B, official U (OSM 47039743)
  - Itter downhill: OSM B, official R (OSM 91087227)
  - Itter downhill: OSM B, official R (OSM 145012982)
  - Hausberg: OSM B, official R (OSM 154535327)
  - Astbergbahn Viehap downhill: OSM B, official R (OSM 155211000)
  - Brandstadl downhill: OSM U, official B (OSM 260943597)
  - Schernthann downhill: OSM B, official R (OSM 263215024)
  - Rinner downhill: OSM R, official B (OSM 263231135)
  - Kaslach Downhill: OSM R, official K (OSM 267567477)
  - Skiroute Klaus: OSM B, official U (OSM 320040031)
  - Foisching downhill: OSM R, official B (OSM 325191555)
  - Hohe Salve - Rigi: OSM B, official R (OSM 329582779)
  - Zauberteppich Bodenschmied: OSM R, official B (OSM 330987254)
  - Zauberteppich Bodenschmied: OSM R, official B (OSM 364307382)
  - Itter downhill: OSM B, official R (OSM 371560800)
  - Itter downhill: OSM B, official R (OSM 371560802)
  - Direttissima - Jochbahn: OSM B, official U (OSM 371927267)
  - Hopfgarten downhill: OSM B, official R (OSM 391480825)
  - Schmiedalm zur Rübezahlalm: OSM B, official U (OSM 400070727)
  - Verbindung Tanzboden - Scheffau: OSM B, official U (OSM 400505504)
  - Höhninger downhill: OSM R, official B (OSM 400786559)
  - Schernthann downhill: OSM K, official R (OSM 419790682)
  - Schusterbühel downhill: OSM R, official B (OSM 419790696)
  - Skiweg (Silleralmschiweg): OSM R, official U (OSM 465528451)
  - Kandleralm downhill: OSM K, official R (OSM 479846369)
  - Zauberteppich Bodenschmied: OSM R, official B (OSM 510433890)
  - Itter downhill: OSM B, official R (OSM 541396249)
  - Itter downhill: OSM B, official R (OSM 541396251)
  - Streif: OSM B, official U (OSM 548282797)
  - Foisching downhill: OSM R, official B (OSM 548403609)
  - Skiroute Klaus: OSM B, official U (OSM 1229187155)
  - Rigi-Kraftalm: OSM R, official B (OSM 1246142746)
  - Itter downhill: OSM B, official R (OSM 1246142748)
  - Kaslach Downhill: OSM R, official K (OSM 1246330836)
  - Rigi-Mittelstation Hopfgarten: OSM B, official R (OSM 1249072499)
  - Foisching downhill: OSM R, official B (OSM 1315883220)
  - Zauberteppich Bodenschmied: OSM R, official B (OSM 1323450712)
  - Skimovie Strecke: OSM B, official R (OSM 1354429715)
  - Skiroute Klaus: OSM R, official U (OSM 1354443781)
  - Geschwindigkeitsmessstrecke Brixen: OSM R, official B (OSM 1354690647)
  - Asten: OSM B, official R (OSM 1354724994)
  - Kandleralm downhill: OSM K, official R (OSM 1468564028)
  - Foisching downhill: OSM R, official B (OSM 1551211794)
- **run / fuzzy** (1)
  - OSM 1354690647 'Geschwindigkeitsmessstrecke' matched to 'Geschwindigkeitsmessstrecke Brixen' by name prefix
- **run / group** (1)
  - Skiweg Fleiding (Westendorf (incl. Ki-West)): drawn as its parts Skiweg Fleiding Nord
- **run / missing-from-osm** (78)
  - Brixen im Thale 7 Umfahrung (red): on the official list, not in OSM
  - Brixen im Thale 2 Rennstrecke Brixen (red): on the official list, not in OSM
  - Brixen im Thale 11 Umfahrung Marast (red): on the official list, not in OSM
  - Brixen im Thale 6a Umfahrung Otten (blue): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 21b Rigi-Mittelstation Hopfgarten (red): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 24b Schernthann downhill (red): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 24,25 Skiweg Schernthann Wildbichl - Foisching (blue): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 25b Foisching downhill (blue): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 27a Zauberteppich Högerfeld (blue): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 31a Kraftalm - Kasbichl (blue): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 33 Disc drag lift-Salvista downhill (blue): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 31c Skiroute Hexen6er-Kasbichl (ski route): on the official list, not in OSM
  - Hopfgarten / Itter / Kelchsau 31a Kraftalm - Kasbichl (red): on the official list, not in OSM
  - Söll 43 Trainingsstrecke Keat (red): on the official list, not in OSM
  - Söll  Hexenwelle (red): on the official list, not in OSM
  - Söll  Boardercross - Red Viper (red): on the official list, not in OSM
  - Söll  Hans im Glück Skiparcours (red): on the official list, not in OSM
  - Söll 58 downhill practice lift (blue): on the official list, not in OSM
  - Söll  Trainingsstrecke Stöckl (blue): on the official list, not in OSM
  - Ellmau / Going 80 Downhill to the middle station (red): on the official list, not in OSM
  - Ellmau / Going  80 Downhill to the middle station (Ellmau - Going mountain railway) (red): on the official list, not in OSM
  - Ellmau / Going 62 nach Scheffau (red): on the official list, not in OSM
  - Ellmau / Going 89c Ellmi´s Zauberteppich Abfahrt III (blue): on the official list, not in OSM
  - Ellmau / Going 80a Harmstätt (red): on the official list, not in OSM
  - Ellmau / Going 80c Fraunwalden downhill (ski route): on the official list, not in OSM
  - Ellmau / Going 87a Umfahrung Seppenbauer (blue): on the official list, not in OSM
  - Ellmau / Going 87a Umfahrung Seppenbauer (blue): on the official list, not in OSM
  - Ellmau / Going 91a Ellmis 6er (red): on the official list, not in OSM
  - Ellmau / Going 96 Kaiserexpress (blue): on the official list, not in OSM
  - Ellmau / Going 99a Tanzbodenbahn (blue): on the official list, not in OSM
  - Ellmau / Going 99b Tanzbodenbahn (red): on the official list, not in OSM
  - Ellmau / Going 97e Freeride Strecke (ski route): on the official list, not in OSM
  - Ellmau / Going  Trainingsstrecke Ellmau (red): on the official list, not in OSM
  - Ellmau / Going 84 Vetterstättlift (blue): on the official list, not in OSM
  - Ellmau / Going 89a Ellmi's magic carpet downhill I (blue): on the official list, not in OSM
  - Ellmau / Going 89b Ellmi's magic carpet downhill II (blue): on the official list, not in OSM
  - Ellmau / Going 100c Umfahrung Steilhang (blue): on the official list, not in OSM
  - Ellmau / Going  Wellenbahn Hartkaiser (blue): on the official list, not in OSM
  - Ellmau / Going 99 Slope funpark Kaiserpark (red): on the official list, not in OSM
  - Ellmau / Going 80a Steilhang (red): on the official list, not in OSM
  - Ellmau / Going 80a Speicherteich Hartkaiser rot (red): on the official list, not in OSM
  - Scheffau  Verbindung Dorf (blue): on the official list, not in OSM
  - Scheffau 78 Verbindung Ostlift - Übungslift Berg (blue): on the official list, not in OSM
  - Scheffau 67a Verbindung Südhang Osthang (blue): on the official list, not in OSM
  - Scheffau 70 Mulden - downhill (red): on the official list, not in OSM
  - Scheffau 70 Mulden - downhill (red): on the official list, not in OSM
  - Scheffau 72 Skiroute Hochalm (ski route): on the official list, not in OSM
  - Scheffau 78 Practice lift downhill (blue): on the official list, not in OSM
  - Scheffau  Kinderkaiserland (blue): on the official list, not in OSM
  - Scheffau  Skiweg Kummereralm (blue): on the official list, not in OSM
  - Scheffau  Überfahrt Südhang (blue): on the official list, not in OSM
  - Scheffau  Verbindung Parkplatz 4 - 4 EUB (blue): on the official list, not in OSM
  - Scheffau 99 Verbindung Brandstadl Tanzboden (blue): on the official list, not in OSM
  - Scheffau 64a Verbindung Tanzboden - Osthang/ Eiberg (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 110 Umfahrung Alpe Seite (red): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 114 Talkaser downhill I (red): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 119d Fun Park - Big Playground © (red): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 114 Trainingsstrecke Talkaser (red): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 126 Schneeberg (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Alte Mittelstation bis Kälberpoint (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Bichling downhill (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 119a Gampenkogel downhill II bypass (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Verbindung Neuhögen - Fleiding (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Skiweg Mayerhof (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Skiweg Chor - Talkaser (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Connection Fleiding downhill to the 111er downhill (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Verbindung 110 zur Skiwiese (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Verbindung Samerfeld (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Verbindung Übungswiese Schneeberg zur Alpenrosenbahn (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Zufahrt Funpark (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  Mini Playground © Schneeberg (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 119b Fun Park - Jump-Line (red): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 119c Fun Park - Jib-Line (red): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 117a Neuhögen Steilhang (red): on the official list, not in OSM
  - Westendorf (incl. Ki-West)  connection 110c family downhill - 110a Hollern downhill (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 114 Talkaser downhill II (red): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 110 Umfahrung Dorferwald (blue): on the official list, not in OSM
  - Westendorf (incl. Ki-West) 126 Skiweg Schneeberg Berg (blue): on the official list, not in OSM
- **run / name** (153)
  - OSM 20463716 ref 51a 'Silleralmabfahrt' is official 51a 'Siller-Keat': official name used
  - OSM 28927424 ref 64 'Osthang - Abfahrten' is official 64 'Osthang downhill': official name used
  - OSM 28949171 ref 71 'Aualm - Abfahrten' is official 71 'Aualm - downhill': official name used
  - OSM 28949176 ref 2c '2c Südabfahrt-Hohe Salve' is official 2c 'South downhill - Hohe Salve': official name used
  - OSM 28949240 ref 24a '24a Schernthannabfahrt' is official 24a 'Schernthann downhill': official name used
  - OSM 29979896 ref 20a '20 - Talabfahrt Hopfgarten a' is official 20a 'Hopfgarten downhill': official name used
  - OSM 29979980 ref 40a 'Hochsöll' is official 40a 'Söll downhill': official name used
  - OSM 30066149 ref 51a 'Silleralmabfahrt' is official 51a 'Siller-Keat': official name used
  - OSM 30681165 ref 25c '25b - Foischingabfahrt b' is official 25c 'Foisching downhill': official name used
  - OSM 30681367 ref 26 '26 - Skiweg Klaus' is official 26 'Skiroute Klaus': official name used
  - OSM 30681368 ref 22 'Rigiabfahrt' is official 22 'Hohe Salve - Rigi': official name used
  - OSM 30833951 ref 6 'Joch Abfahrt' is official 6 'Joch downhill': official name used
  - OSM 30834729 ref 111 'Skiabfahrt Windau' is official 111 'Windau downhill': official name used
  - OSM 30835142 ref 119 'Gampenkogelabfahrt I' is official 119 'Gampenkogel downhill I': official name used
  - OSM 30900313 ref 16a 'Streiteck' is official 16a 'Götschen downhill': official name used
  - OSM 47039743 ref 26 'Kaser' is official 26 'Skiroute Klaus': official name used
  - OSM 47679133 ref 47 'Salvenmoos' is official 47 'Hans in Luck downhill': official name used
  - OSM 47679139 ref 46 'Rinnerabfahrt' is official 46 'Rinner downhill': official name used
  - OSM 48389737 ref 69a 'Kummeralmbahn Abfahrt II' is official 69a 'Kummereralmbahn downhill II': official name used
  - OSM 50592417 ref 30 'Talabfahrt Itter' is official 30 'Itter downhill': official name used
  - OSM 50592419 ref 43a 'Keat - Antlasseeabfahrt' is official 43a 'Skiweg Keat Siller - Hochsöll': official name used
  - OSM 53553845 ref 65 'Ostlift - Abfahrt' is official 65 'Ostlift - downhill': official name used
  - OSM 53569494 ref 61 'Brandstadl Familienabfahrt Heralm' is official 61 'Brandstadl downhill': official name used
  - OSM 91087227 ref 30 'Pengelstein II' is official 30 'Itter downhill': official name used
  - OSM 91115533 ref 85 'Bärenlift Abfahrt' is official 85 'Bärenlift / Metzger downhill': official name used
  - OSM 91115541 ref 86 'Kirchbichl Abfahrt' is official 86 'Kirchbichllift': official name used
  - OSM 91115542 ref 84a 'Ellmau Zentrum' is official 84a 'nach Ellmau Zentrum': official name used
  - OSM 142924726 ref 61 'Brandstadl Talabfahrt Knollern' is official 61 'Brandstadl downhill': official name used
  - OSM 145012982 ref 30 'Pengelstein II' is official 30 'Itter downhill': official name used
  - OSM 150132241 ref 27a 'Brunn' is official 27a 'Zauberteppich Högerfeld': official name used
  - OSM 154529935 ref 80b 'Hartkaiserbahn Talabfahrt' is official 80b 'Hartkaiserbahn downhill': official name used
  - OSM 154530694 ref 1 'Kaslach Abfahrt' is official 1 'Kaslach Downhill': official name used
  - OSM 154531739 ref 100 'Astbergbahn Talabfahrt "Viehalp"' is official 100 'Astbergbahn Viehap downhill': official name used
  - OSM 154531741 ref 100 'Astbergbahn Talabfahrt "Viehalp"' is official 100 'Astbergbahn Viehap downhill': official name used
  - OSM 154532328 ref 100b 'Astbergbahn Talabfahrt' is official 100b 'Astbergbahn Hollenau downhill': official name used
  - OSM 154535323 ref 100a 'Astbergbahn Talabfahrt' is official 100a 'Astbergbahn downhill': official name used
  - OSM 155182824 ref 1c 'Tanzer Abfahrt' is official 1c 'Tanzer downhill': official name used
  - OSM 155182825 ref 6b 'Joch Abfahrt' is official 6b 'Joch downhill': official name used
  - OSM 155210997 ref 81 'Marcher Abfahrt' is official 81 'Marcherlift': official name used
  - OSM 155344072 ref 51a 'Silleralmabfahrt' is official 51a 'Siller-Keat': official name used
  - OSM 155344098 ref 2a 'Hochbrixen Abfahrt' is official 2a 'Hochbrixen downhill': official name used
  - OSM 155771803 ref 17 'Schusterbühel Abfahrt' is official 17 'Schusterbühel downhill': official name used
  - OSM 155775244 ref 115 'Laubkogel Abfahrt' is official 115 'Laubkogel downhill': official name used
  - OSM 155775246 ref 115 'Laubkogel Abfahrt' is official 115 'Laubkogel downhill': official name used
  - OSM 155851712 ref 17 'Schusterbühel Abfahrt' is official 17 'Schusterbühel downhill': official name used
  - OSM 155865307 ref 2a 'Zinsbergabfahrt' is official 2a 'Hochbrixen downhill': official name used
  - OSM 156164517 ref 16a 'Götschen Abfahrt' is official 16a 'Götschen downhill': official name used
  - OSM 156164527 ref 115 'Laubkogel Abfahrt' is official 115 'Laubkogel downhill': official name used
  - OSM 157986655 ref 63 'Moderer Route' is official 63 'Moderer Skiroute': official name used
  - OSM 260943597 ref 61 'Brandstadl Talabfahrt Bärbichel' is official 61 'Brandstadl downhill': official name used
  - OSM 263215023 ref 25a '25a Foischingabfahrt' is official 25a 'Foisching downhill': official name used
  - OSM 263215024 ref 24a '24a Schernthann' is official 24a 'Schernthann downhill': official name used
  - OSM 263215025 ref 24a '24a Schernthannabfahrt' is official 24a 'Schernthann downhill': official name used
  - OSM 263222926 ref 46 'Crazy Kangaroo Park' is official 46 'Rinner downhill': official name used
  - OSM 263228359 ref 47 'Salvenmoos' is official 47 'Hans in Luck downhill': official name used
  - OSM 263230293 ref 47 'Funny Bird Slope' is official 47 'Hans in Luck downhill': official name used
  - OSM 263231135 ref 46 'Rinnerabfahrt' is official 46 'Rinner downhill': official name used
  - OSM 263288778 ref 21a 'Hohe Salve - Rigi - Mittelstation' is official 21a 'Rigi-Mittelstation Hopfgarten': official name used
  - OSM 263313008 ref 45 'Hexen6er-Abfahrt' is official 45 'Hexen6er-downhill': official name used
  - OSM 267567477 ref 1 'Kaslach Abfahrt' is official 1 'Kaslach Downhill': official name used
  - OSM 267568347 ref 45 'Hexen6er' is official 45 'Hexen6er-downhill': official name used
  - OSM 305605177 ref 44 'Stöcklabfahrt' is official 44 'Stöckl downhill': official name used
  - OSM 320040031 ref 26 'Kaser' is official 26 'Skiroute Klaus': official name used
  - OSM 325191555 ref 25a 'Fleck' is official 25a 'Foisching downhill': official name used
  - OSM 327269964 ref 2b 'Kälberalm Südabfahrt' is official 2b 'Kälberalm south downhill': official name used
  - OSM 329576755 ref 31b 'Kraftalm - Kasbichl b' is official 31b 'Kraftalm - Kasbichl': official name used
  - OSM 329582785 ref 42a 'Lärchenhang' is official 42a 'Gipfel - Hangbrücke': official name used
  - OSM 329629013 ref 44 'Stöcklabfahrt' is official 44 'Stöckl downhill': official name used
  - OSM 329700736 ref 69a 'Kummeralmbahn Abfahrt II' is official 69a 'Kummereralmbahn downhill II': official name used
  - OSM 329842531 ref 57 'Knollnabfahrt' is official 57 'Knolln downhill': official name used
  - OSM 330983878 ref 51 'Silleralmabfahrt' is official 51 'Siller-Keat': official name used
  - OSM 330987254 ref 27b 'Brunn-Kälberwald' is official 27b 'Zauberteppich Bodenschmied': official name used
  - OSM 331304252 ref 77 'Babylift - Abfahrt' is official 77 'Babylift downhill': official name used
  - OSM 331502429 ref 65 'Ostlift - Abfahrt' is official 65 'Ostlift - downhill': official name used
  - OSM 364307382 ref 27b 'Brunn-Kälberwald' is official 27b 'Zauberteppich Bodenschmied': official name used
  - OSM 371560800 ref 30 'Pengelstein II' is official 30 'Itter downhill': official name used
  - OSM 371560802 ref 30 'Pengelstein II' is official 30 'Itter downhill': official name used
  - OSM 371927267 ref 18 'Sonnenrast' is official 18 'Direttissima - Jochbahn': official name used
  - OSM 371927277 ref 25b 'Kaser-Fleck' is official 25b 'Foisching downhill': official name used
  - OSM 391480801 ref 9 'Übungslift Hochbrixen Abfahrt' is official 9 'Hochbrixen practice lift downhill': official name used
  - OSM 391480803 ref 10 'Skischullift Abfahrt' is official 10 'Ski school lift downhill': official name used
  - OSM 391480820 ref 100b 'Astbergbahn Talabfahrt' is official 100b 'Astbergbahn Hollenau downhill': official name used
  - OSM 391480825 ref 20a 'Talabfahrt Hopfgarten' is official 20a 'Hopfgarten downhill': official name used
  - OSM 391480844 ref 125 'Übungswiese Sammerfeld' is official 125 'Übungswiese Samerfeld': official name used
  - OSM 391480846 ref 20b '20b - Talabfahrt Hopfgarten b' is official 20b 'Hopfgarten downhill bypass ski route': official name used
  - OSM 397807808 ref 118a 'Windaubergabfahrt I' is official 118a 'Windauberg downhill I': official name used
  - OSM 397908877 ref 118a 'Windaubergabfahrt I' is official 118a 'Windauberg downhill I': official name used
  - OSM 399121281 ref 24a '24a Schernthannabfahrt' is official 24a 'Schernthann downhill': official name used
  - OSM 399121283 ref 21a 'Hohe Salve - Rigi - Mittelstation' is official 21a 'Rigi-Mittelstation Hopfgarten': official name used
  - OSM 399124210 ref 42a 'Lärchenhang' is official 42a 'Gipfel - Hangbrücke': official name used
  - OSM 399127098 ref 45 'Hexen6er' is official 45 'Hexen6er-downhill': official name used
  - OSM 399236847 ref 51b 'Silleralmschiweg' is official 51b 'Skiweg (Silleralmschiweg)': official name used
  - OSM 399238867 ref 51b 'Silleralmschiweg' is official 51b 'Skiweg (Silleralmschiweg)': official name used
  - OSM 399257453 ref 24a '24a Schernthannabfahrt' is official 24a 'Schernthann downhill': official name used
  - OSM 399314262 ref 1b 'Brixen Abfahrt' is official 1b 'Brixen downhill': official name used
  - OSM 399487407 ref 97a 'Köglbahn' is official 97a 'Asten': official name used
  - OSM 400070716 ref 80d 'Skiroute 80d Jägerhütte bis Einmüdnung 80c' is official 80d '80c Skitoure Jägerhütte to 80c': official name used
  - OSM 400070727 ref 80e 'nach Ellmau' is official 80e 'Schmiedalm zur Rübezahlalm': official name used
  - OSM 400675622 ref 117 'Neuhögen Abfahrt' is official 117 'Neuhögen downhill': official name used
  - OSM 400794339 ref 119 'Gampenkogelabfahrt I' is official 119 'Gampenkogel downhill I': official name used
  - OSM 400862070 ref 113 'Steindlabfahrt' is official 113 'Steindl downhill': official name used
  - OSM 400862071 ref 110b 'Ellmererabfahrt' is official 110b 'Ellmerer downhill': official name used
  - OSM 400864430 ref 61 'Brandstadl Abfahrt Heralm' is official 61 'Brandstadl downhill': official name used
  - OSM 404226063 ref 21a 'Hohe Salve - Rigi - Mittelstation' is official 21a 'Rigi-Mittelstation Hopfgarten': official name used
  - OSM 404309637 ref 4 'Poldangerabfahrt' is official 4 'Poldanger downhill': official name used
  - OSM 404313101 ref 110a 'Hollernabfahrt' is official 110a 'Hollern downhill': official name used
  - OSM 419790682 ref 24b '24b' is official 24b 'Schernthann downhill': official name used
  - OSM 419790687 ref 26 '26' is official 26 'Skiroute Klaus': official name used
  - OSM 419790696 ref 17 '17' is official 17 'Schusterbühel downhill': official name used
  - OSM 440355924 ref 79 'Übungslift Dorf - Abfahrt' is official 79 'village practice lift - downhill': official name used
  - OSM 440357125 ref 82 'Sternfeld Abfahrten' is official 82 'Zauberteppich Vetterstätt': official name used
  - OSM 440603408 ref 27b 'Bodenschmiedfeld' is official 27b 'Zauberteppich Bodenschmied': official name used
  - OSM 443355651 ref 80f 'Skiweg Hartkaiser Talabfahrt' is official 80f 'Jägerhütte Umfahrung': official name used
  - OSM 465528451 ref 51b '51b Silleralmschiweg' is official 51b 'Skiweg (Silleralmschiweg)': official name used
  - OSM 476069755 ref 6 'Joch Abfahrt' is official 6 'Joch downhill': official name used
  - OSM 479846378 ref 111 'Skiabfahrt Windau' is official 111 'Windau downhill': official name used
  - OSM 510433890 ref 27b 'Brunn-Kälberwald' is official 27b 'Zauberteppich Bodenschmied': official name used
  - OSM 541396249 ref 30 'Pengelstein II' is official 30 'Itter downhill': official name used
  - OSM 541396251 ref 30 'Pengelstein II' is official 30 'Itter downhill': official name used
  - OSM 548403609 ref 25b 'Kaser-Fleck' is official 25b 'Foisching downhill': official name used
  - OSM 570482390 ref 2a 'Hochbrixen Abfahrt' is official 2a 'Hochbrixen downhill': official name used
  - OSM 666276556 ref 1 'Kaslach Abfahrt' is official 1 'Kaslach Downhill': official name used
  - OSM 737322093 ref 3 'Zinsbergabfahrt' is official 3 'Zinsberg downhill': official name used
  - OSM 765993192 ref 117 'Neuhögen Abfahrt' is official 117 'Neuhögen downhill': official name used
  - OSM 765993194 ref 117 'Höhninger Abfahrt' is official 117 'Neuhögen downhill': official name used
  - OSM 766281082 ref 51 'Silleralmabfahrt' is official 51 'Siller-Keat': official name used
  - OSM 766730389 ref 115 'Laubkogel Abfahrt' is official 115 'Laubkogel downhill': official name used
  - OSM 1150757752 ref 111 'Skiabfahrt Windau' is official 111 'Windau downhill': official name used
  - OSM 1150757753 ref 111 'Skiabfahrt Windau' is official 111 'Windau downhill': official name used
  - OSM 1211104406 ref 115 'Laubkogel Abfahrt' is official 115 'Laubkogel downhill': official name used
  - OSM 1229187155 ref 26 '26 - Skiweg Klaus' is official 26 'Skiroute Klaus': official name used
  - OSM 1246330836 ref 1 'Kaslach Abfahrt' is official 1 'Kaslach Downhill': official name used
  - OSM 1246397172 ref 71 'Aualm - Abfahrten' is official 71 'Aualm - downhill': official name used
  - OSM 1246397178 ref 87 '87 Ranhart' is official 87 'Ranhart': official name used
  - OSM 1249072499 ref 21a 'Hohe Salve - Rigi - Mittelstation' is official 21a 'Rigi-Mittelstation Hopfgarten': official name used
  - OSM 1315883220 ref 25a 'Fleck' is official 25a 'Foisching downhill': official name used
  - OSM 1323450712 ref 27b 'Brunn-Kälberwald' is official 27b 'Zauberteppich Bodenschmied': official name used
  - OSM 1354429705 ref 30 'Pengelstein II' is official 30 'Itter downhill': official name used
  - OSM 1354501236 ref 6 'Holzalm Abfahrt' is official 6 'Joch downhill': official name used
  - OSM 1354724994 ref 97a 'Köglbahn' is official 97a 'Asten': official name used
  - OSM 1390220271 ref 87 '87 Ranhart' is official 87 'Ranhart': official name used
  - OSM 1390224977 ref 107 '107 Lanzenberg Abfahrt' is official 107 'Maxilift': official name used
  - OSM 1390224978 ref 100b '100b Astbergbahn Talabfahrt' is official 100b 'Astbergbahn Hollenau downhill': official name used
  - OSM 1446219282 ref 25c 'Foischingabfahrt c' is official 25c 'Foisching downhill': official name used
  - OSM 1468560720 ref 2a '2a' is official 2a 'Hochbrixen downhill': official name used
  - OSM 1468567329 ref 117 'Neuhögen Abfahrt' is official 117 'Neuhögen downhill': official name used
  - OSM 1468572310 ref 43a 'Keat - Antlasseeabfahrt' is official 43a 'Skiweg Keat Siller - Hochsöll': official name used
  - OSM 1471102178 ref 3 'Zinsbergabfahrt' is official 3 'Zinsberg downhill': official name used
  - OSM 1471104093 ref 22 'Rigiabfahrt' is official 22 'Hohe Salve - Rigi': official name used
  - OSM 1541024347 ref 87 '87' is official 87 'Ranhart': official name used
  - OSM 1551211794 ref 25b 'Kaser-Fleck' is official 25b 'Foisching downhill': official name used
  - OSM 1576925406 ref 18 'Skiroute 18' is official 18 'Direttissima - Jochbahn': official name used
  - OSM 1576929400 ref 118 '118' is official 118 'Windauberg downhill II': official name used
- **run / osm-not-official** (128)
  - OSM 28948921 'Tanzboden Abfahrt' (R, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 28949234 'Foischingabfahrt a' (B, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 30834652 'Talkaserabfahrt' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 30853973 'Skiroute 56 Schwarzkogel' (K, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 30858188 'Hochsaukaser' (K, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 30860532 'Hochsaukaser' (K, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 30900319 'Streiteck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 30900770 'Hahnenkamm' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 30902539 'Jufen-Steilhang' (K, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 30902541 'Silberstube' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 30903071 'Schroll-Skirast' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 77244852 'Fleck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 90647712 'Skiroute 32a Hieslegg' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 90647721 'Kasereck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 94961889 'Hieslegg' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 127000123 'Langmoos' (U, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 143209256 'Verbindung Trockenbach-Hagermoos' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 143209258 'Hagerjoch Abfahrten' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 143209259 'Hagermoos Abfahrten' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 143209260 'Hagermoos Abfahrten' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 143209261 'Verbindung Moos-Hofstatt' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 143209262 'Talabfahrt Kelchsau' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 143209263 'Verbindung Hagermoos-Haagalm' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 143209264 'Hagerjoch Abfahrten' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 143209267 '2 Trockenbachabfahrt' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 145012973 'Kasereck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 145637004 'Funpark - boarders playground' (P, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 149949038 'Ochsalm' (K, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 150132246 'Obwiesen' (U, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 155065337 'Wagnerfeld Abfahrt' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 155065343 'Wagnerfeld Abfahrt' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 155182818 'Hartkaiserbahn Talabfahrt' (R, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 156164529 'Talkaserabfahrt' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 196812687 'Langmoos' (U, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 196812688 'Langmoos' (U, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 198903416 'Kaser-Nord' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 198903417 'Kaser' (K, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 207174484 'Brandstadl Talabfahrt Schwarzach' (B, Scheffau) is not on the official list: kept with OSM colour
  - OSM 264599140 'Zinsbergabfahrt' (B, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 264599148 'Skiweg Tanzboden - Kaiserexpress' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 320431350 'Kasereck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 325184322 'Gaisberg' (R, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 325184323 'Gaisberg' (K, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 325191973 'Kaser' (U, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 325441752 'Fleck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 325804402 'Hagerjoch Abfahrten' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 325805701 '7 Rennstrecke' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 325805702 'Verbindung Trockenbach-Hagermoos' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 325806777 'Verbindung Hofstatt-Hagermoos' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 329572590 '31' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 329578560 'Skiroute 31' (R, Söll) is not on the official list: kept with OSM colour
  - OSM 329697660 'Red Viper' (P, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 330027374 '31, 31a, 31b' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 330194414 'Keat-Antlasseeabfahrt' (B, Söll) is not on the official list: kept with OSM colour
  - OSM 330754231 'Silberstube' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 330754235 'Silberstube' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 330962421 'Foischingabfahrt' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 331714211 'Sun Kid Aschau' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 331714212 'Sun Kid Aschau' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 331714213 'Sun Kid Aschau' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 332347449 'Pengelstein Süd' (U, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 364619007 'Kaser' (U, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 364619008 'Brunn' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 364619009 'Hieslegg' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 364619010 'Hieslegg' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 364619012 'Pengelstein II' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 364621391 'Schatzer' (B, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 364622316 'Streiteck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 364622317 'Brunn-Steilhang' (K, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 368642982 'Silberstube' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 369895189 'Übungswiese' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 371560801 'Kasereck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 372062822 'Kaser' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 391480861 'Silleralmabfahrt' (R, Söll) is not on the official list: kept with OSM colour
  - OSM 391480870 'Zustieg Filzbodenbahn' (B, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 399121282 'Schernthannabfahrt' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 399327992 'Tanzboden Abfahrt' (R, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 400795180 'Funpark - boarders playground' (P, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 404300394 'Rinnerabfahrt' (B, Söll) is not on the official list: kept with OSM colour
  - OSM 419790680 '24' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 419790683 '21' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 419790685 '19' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 419790686 '19' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 424238432 'Verbindung Schmiedalm - Scheffau' (U, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 440601377 'Hochfeld I' (B, Söll) is not on the official list: kept with OSM colour
  - OSM 440601378 'Hochfeld II' (B, Söll) is not on the official list: kept with OSM colour
  - OSM 440601380 'Übungslift Hochfeld-Schwoich' (B, Söll) is not on the official list: kept with OSM colour
  - OSM 440602696 'Übungslift Abfahrt' (B, Söll) is not on the official list: kept with OSM colour
  - OSM 440607200 'Mulden Abfahrten' (R, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 441572866 'Högerfeld' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 441573022 'Kaiser-Übungslift' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 441579924 'Übungslift Berg Abfahrt' (B, Scheffau) is not on the official list: kept with OSM colour
  - OSM 474426157 'Hieslegg' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 510780097 'Kaser' (U, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 522944936 'Übungswiese' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 522944939 'Übungswiese' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 568734952 'Kaser-Nord' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 570374039 'Rigiabfahrt' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 839468606 'Foischingabfahrt' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 1244011415 '31' (B, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 1246330841 'Geschwindigkeits-Messstrecke Filzboden' (R, Brixen im Thale) is not on the official list: kept with OSM colour
  - OSM 1246397180 'Hartkaiserbahn Talabfahrt' (R, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 1246397183 '80a' (R, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 1257917686 'Neuhögen Abfahrt' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1315883218 'Hahnenkamm' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1315883219 'Fleck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1320392701 'Fleck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1323450715 'Silberstube' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1324043460 'Skiroute 56 Schwarzkogel' (K, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1344553556 'Streiteck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1344553557 'Streiteck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1346483587 'Pengelstein II' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1354429707 'Brunn' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1354429708 'Brunn' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1354429709 'Brunn' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1354429711 'Kasereck' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1354443786 'Kaser' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1354443791 'Silberstube' (B, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1354501237 'Osthang - Abfahrten' (B, Scheffau) is not on the official list: kept with OSM colour
  - OSM 1390220272 '87a Umfahrung Seppenbauer' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 1390220273 '87a Umfahrung Seppenbauer' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 1458953662 'Wagnerfeld Abfahrt' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 1471122715 'Hieslegg' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1541024348 '87a' (B, Ellmau / Going) is not on the official list: kept with OSM colour
  - OSM 1551211793 'Kaser' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1576924868 '31' (R, Hopfgarten / Itter / Kelchsau) is not on the official list: kept with OSM colour
  - OSM 1577194171 '32' (R, Westendorf (incl. Ki-West)) is not on the official list: kept with OSM colour
  - OSM 1577194172 'Skiroute' (U, Brixen im Thale) is not on the official list: kept with OSM colour
- **run / removed** (151)
  - OSM 30853973 'Skiroute 56 Schwarzkogel' 3210 m: scope: KitzSki
  - OSM 30858188 'Hochsaukaser' 716 m: scope: KitzSki
  - OSM 30860532 'Hochsaukaser' 400 m: scope: KitzSki
  - OSM 30900313 'Streiteck' 168 m: scope: KitzSki
  - OSM 30900319 'Streiteck' 2723 m: scope: KitzSki
  - OSM 30900770 'Hahnenkamm' 318 m: scope: KitzSki
  - OSM 30902539 'Jufen-Steilhang' 251 m: scope: KitzSki
  - OSM 30902541 'Silberstube' 715 m: scope: KitzSki
  - OSM 30903071 'Schroll-Skirast' 2714 m: scope: KitzSki
  - OSM 47039743 'Kaser' 1424 m: scope: KitzSki
  - OSM 77244852 'Fleck' 2975 m: scope: KitzSki
  - OSM 90647712 'Skiroute 32a Hieslegg' 1748 m: scope: KitzSki
  - OSM 90647721 'Kasereck' 1015 m: scope: KitzSki
  - OSM 91087227 'Pengelstein II' 870 m: scope: KitzSki
  - OSM 94961889 'Hieslegg' 1108 m: scope: KitzSki
  - OSM 143209256 'Verbindung Trockenbach-Hagermoos' 174 m: scope: Ski Juwel
  - OSM 143209258 'Hagerjoch Abfahrten' 574 m: scope: Ski Juwel
  - OSM 143209259 'Hagermoos Abfahrten' 489 m: scope: Ski Juwel
  - OSM 143209260 'Hagermoos Abfahrten' 512 m: scope: Ski Juwel
  - OSM 143209261 'Verbindung Moos-Hofstatt' 337 m: scope: Ski Juwel
  - OSM 143209262 'Talabfahrt Kelchsau' 1464 m: scope: Ski Juwel
  - OSM 143209263 'Verbindung Hagermoos-Haagalm' 496 m: scope: Ski Juwel
  - OSM 143209264 'Hagerjoch Abfahrten' 1857 m: scope: Ski Juwel
  - OSM 143209267 '2 Trockenbachabfahrt' 1271 m: scope: Ski Juwel
  - OSM 145012973 'Kasereck' 1166 m: scope: KitzSki
  - OSM 145012982 'Pengelstein II' 433 m: scope: KitzSki
  - OSM 149949038 'Ochsalm' 2653 m: scope: KitzSki
  - OSM 150132241 'Brunn' 1949 m: scope: KitzSki
  - OSM 150132246 'Obwiesen' 1816 m: scope: KitzSki
  - OSM 198903416 'Kaser-Nord' 1783 m: scope: KitzSki
  - OSM 198903417 'Kaser' 146 m: scope: KitzSki
  - OSM 320040031 'Kaser' 423 m: scope: KitzSki
  - OSM 320431348 '' 51 m: scope: KitzSki
  - OSM 320431350 'Kasereck' 57 m: scope: KitzSki
  - OSM 325184322 'Gaisberg' 1552 m: scope: KitzSki
  - OSM 325184323 'Gaisberg' 1532 m: scope: KitzSki
  - OSM 325191555 'Fleck' 1044 m: scope: KitzSki
  - OSM 325191973 'Kaser' 439 m: scope: KitzSki
  - OSM 325441752 'Fleck' 2078 m: scope: KitzSki
  - OSM 325687050 '' 90 m: scope: KitzSki
  - OSM 325804402 'Hagerjoch Abfahrten' 548 m: scope: Ski Juwel
  - OSM 325805701 '7 Rennstrecke' 657 m: scope: Ski Juwel
  - OSM 325805702 'Verbindung Trockenbach-Hagermoos' 164 m: scope: Ski Juwel
  - OSM 325806777 'Verbindung Hofstatt-Hagermoos' 375 m: scope: Ski Juwel
  - OSM 330754231 'Silberstube' 185 m: scope: KitzSki
  - OSM 330754235 'Silberstube' 420 m: scope: KitzSki
  - OSM 330987254 'Brunn-Kälberwald' 220 m: scope: KitzSki
  - OSM 330990223 '' 64 m: scope: KitzSki
  - OSM 331714211 'Sun Kid Aschau' 71 m: scope: KitzSki
  - OSM 331714212 'Sun Kid Aschau' 176 m: scope: KitzSki
  - OSM 331714213 'Sun Kid Aschau' 240 m: scope: KitzSki
  - OSM 332347449 'Pengelstein Süd' 678 m: scope: KitzSki
  - OSM 364307382 'Brunn-Kälberwald' 351 m: scope: KitzSki
  - OSM 364619007 'Kaser' 358 m: scope: KitzSki
  - OSM 364619008 'Brunn' 1069 m: scope: KitzSki
  - OSM 364619009 'Hieslegg' 374 m: scope: KitzSki
  - OSM 364619010 'Hieslegg' 39 m: scope: KitzSki
  - OSM 364619012 'Pengelstein II' 217 m: scope: KitzSki
  - OSM 364621391 'Schatzer' 324 m: scope: KitzSki
  - OSM 364622316 'Streiteck' 148 m: scope: KitzSki
  - OSM 364622317 'Brunn-Steilhang' 506 m: scope: KitzSki
  - OSM 368642982 'Silberstube' 287 m: scope: KitzSki
  - OSM 369895189 'Übungswiese' 664 m: scope: KitzSki
  - OSM 371560800 'Pengelstein II' 322 m: scope: KitzSki
  - OSM 371560801 'Kasereck' 250 m: scope: KitzSki
  - OSM 371560802 'Pengelstein II' 2498 m: scope: KitzSki
  - OSM 371927267 'Sonnenrast' 1223 m: scope: KitzSki
  - OSM 371927277 'Kaser-Fleck' 1641 m: scope: KitzSki
  - OSM 372062822 'Kaser' 3266 m: scope: KitzSki
  - OSM 419790678 '' 729 m: scope: Ski Juwel
  - OSM 419790679 '' 861 m: scope: Ski Juwel
  - OSM 419790680 '24' 1643 m: scope: Ski Juwel
  - OSM 419790681 '' 455 m: scope: Ski Juwel
  - OSM 419790682 '24b' 328 m: scope: Ski Juwel
  - OSM 419790683 '21' 397 m: scope: Ski Juwel
  - OSM 419790684 '' 883 m: scope: Ski Juwel
  - OSM 419790685 '19' 1525 m: scope: Ski Juwel
  - OSM 419790686 '19' 479 m: scope: Ski Juwel
  - OSM 419790687 '26' 854 m: scope: Ski Juwel
  - OSM 419790688 '' 263 m: scope: Ski Juwel
  - OSM 419790696 '17' 78 m: scope: Ski Juwel
  - OSM 440601377 'Hochfeld I' 528 m: scope: Schwoich
  - OSM 440601378 'Hochfeld II' 606 m: scope: Schwoich
  - OSM 440601380 'Übungslift Hochfeld-Schwoich' 145 m: scope: Schwoich
  - OSM 474426157 'Hieslegg' 88 m: scope: KitzSki
  - OSM 477758262 '' 100 m: scope: Ski Juwel
  - OSM 510433890 'Brunn-Kälberwald' 1658 m: scope: KitzSki
  - OSM 510433891 '' 613 m: scope: KitzSki
  - OSM 510780097 'Kaser' 206 m: scope: KitzSki
  - OSM 522944936 'Übungswiese' 598 m: scope: KitzSki
  - OSM 522944939 'Übungswiese' 665 m: scope: KitzSki
  - OSM 541396249 'Pengelstein II' 558 m: scope: KitzSki
  - OSM 541396251 'Pengelstein II' 40 m: scope: KitzSki
  - OSM 548403609 'Kaser-Fleck' 386 m: scope: KitzSki
  - OSM 568734952 'Kaser-Nord' 49 m: scope: KitzSki
  - OSM 702275131 '' 34 m: scope: KitzSki
  - OSM 704921357 '' 34 m: scope: KitzSki
  - OSM 791526907 '' 52 m: scope: Ski Juwel
  - OSM 850463475 '' 9 m: scope: KitzSki
  - OSM 1037424942 '' 333 m: scope: KitzSki
  - OSM 1104049994 '' 20 m: scope: KitzSki
  - OSM 1141814092 '' 135 m: scope: Ski Juwel
  - OSM 1315883218 'Hahnenkamm' 240 m: scope: KitzSki
  - OSM 1315883219 'Fleck' 608 m: scope: KitzSki
  - OSM 1315883220 'Fleck' 268 m: scope: KitzSki
  - OSM 1320392701 'Fleck' 309 m: scope: KitzSki
  - OSM 1323450712 'Brunn-Kälberwald' 160 m: scope: KitzSki
  - OSM 1323450715 'Silberstube' 40 m: scope: KitzSki
  - OSM 1324043460 'Skiroute 56 Schwarzkogel' 311 m: scope: KitzSki
  - OSM 1344553556 'Streiteck' 128 m: scope: KitzSki
  - OSM 1344553557 'Streiteck' 74 m: scope: KitzSki
  - OSM 1346483587 'Pengelstein II' 243 m: scope: KitzSki
  - OSM 1354429705 'Pengelstein II' 40 m: scope: KitzSki
  - OSM 1354429706 '' 126 m: scope: KitzSki
  - OSM 1354429707 'Brunn' 134 m: scope: KitzSki
  - OSM 1354429708 'Brunn' 759 m: scope: KitzSki
  - OSM 1354429709 'Brunn' 325 m: scope: KitzSki
  - OSM 1354429710 '' 49 m: scope: KitzSki
  - OSM 1354429711 'Kasereck' 75 m: scope: KitzSki
  - OSM 1354429714 '' 132 m: scope: KitzSki
  - OSM 1354429715 'Skimovie Strecke' 236 m: scope: KitzSki
  - OSM 1354443781 '' 97 m: scope: KitzSki
  - OSM 1354443786 'Kaser' 51 m: scope: KitzSki
  - OSM 1354443791 'Silberstube' 344 m: scope: KitzSki
  - OSM 1460336167 '' 88 m: scope: Ski Juwel
  - OSM 1462500227 '' 24 m: scope: Ski Juwel
  - OSM 1462500229 '' 421 m: scope: Ski Juwel
  - OSM 1462500230 '' 52 m: scope: Ski Juwel
  - OSM 1462500235 '' 113 m: scope: Ski Juwel
  - OSM 1462500238 '' 93 m: scope: Ski Juwel
  - OSM 1462500239 '' 84 m: scope: Ski Juwel
  - OSM 1462500240 '' 17 m: scope: Ski Juwel
  - OSM 1462500241 '' 32 m: scope: Ski Juwel
  - OSM 1462524369 '' 45 m: scope: Ski Juwel
  - OSM 1467521798 '' 2327 m: scope: Ski Juwel
  - OSM 1471122715 'Hieslegg' 474 m: scope: KitzSki
  - OSM 1551211793 'Kaser' 215 m: scope: KitzSki
  - OSM 1551211794 'Kaser-Fleck' 346 m: scope: KitzSki
  - OSM 1552539409 '' 92 m: scope: Ski Juwel
  - OSM 1577194171 '32' 623 m: scope: KitzSki
  - OSM 1577194172 'Skiroute' 634 m: scope: KitzSki
  - OSM 1577207998 '' 17 m: scope: Ski Juwel
  - OSM 404300396 '' 57 m: duplicate of OSM 404300395 'Family downhill'
  - OSM 1354722607 '' 31 m: duplicate of OSM 737322093 'Zinsberg downhill'
  - OSM 1469591617 '' 17 m: duplicate of OSM 155065347 'Sonnenlift'
  - OSM 1246174322 '' 27 m: duplicate of OSM 1390230017 ''
  - OSM 391480795 '' 8 m: duplicate of OSM 155865307 'Hochbrixen downhill'
  - OSM 1354501243 'Funslope' 12 m: duplicate of OSM 1354501242 'Funslope'
  - OSM 264599132 '' 16 m: duplicate of OSM 47679130 ''
  - OSM 474580285 '' 13 m: duplicate of OSM 331304252 'Babylift downhill'
  - OSM 391480767 '' 8 m: duplicate of OSM 404304335 ''
- **spot / not-placed** (3)
  - Ski Rast, Apres Ski and Snacks
  - Irish Pub - TheMill
  - 20'erl PUB
<!-- build_region:end -->
