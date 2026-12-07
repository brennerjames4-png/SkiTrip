# Alpe d'Huez Grand Domaine: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 12:15 UTC by `python3 source/pipeline/build_region.py alpe-dhuez` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N45_00_E005_00_DEM, Copernicus_DSM_COG_10_N45_00_E006_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 12:06 UTC, OSM data as of 2026-12-07T12:04:38Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 284 × 379 = 107,636 nodes at 50 m over bbox s 45.03 w 6.0 n 45.2 e 6.18.
- Height range 706–3428 m. `hm.txt` is Uint16 of (h − 500) × 10, so it covers 500–7053 m: no clipping.
- Tree cover by height band (WorldCover): 700: 59%; 800: 84%; 900: 76%; 1000: 80%; 1100: 81%; 1200: 80%; 1300: 75%; 1400: 70%; 1500: 61%; 1600: 46%; 1700: 32%; 1800: 16%; 1900: 7%; 2000: 3%; 2100: 1%; 2200: 1%; 2300: 1%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%; 3300: 0%.
- Fast load (`build.json` fastLoad): 13,555 of 26,649 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

56 of 69 official lifts drawn from OSM. 91 of 98 stations are within ±15 m of the official altitude; 7 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Le Villarais | c | 1555 | 1559 (+4) | 2101 | 2099 (-2) | ride time estimated |
|  | Romains | c | 1812 | 1813 (+1) | 2142 | 2148 (+6) | ride time estimated |
|  | Marmottes 1 | g | 1810 | 1812 (+2) | 2332 | 2334 (+2) | ride time estimated |
|  | Pic Blanc 2 | g | 2102 | 2103 (+1) | 2609 | 2603 (-6) | ride time estimated |
|  | Pic Blanc | g | 2613 | 2615 (+2) | 3307 | 3280 (-27) | top off > 15 m, ride time estimated |
|  | L'Alpette | g | 1373 | 1372 (-1) | 2049 | 2041 (-8) | ride time estimated |
|  | Poutran 1 | g | 1351 | 1351 (+0) | 1883 | 1883 (+0) | ride time estimated, no official altitude: terrain used |
|  | Marmottes 2 | g | 2333 | 2336 (+3) | 2759 | 2762 (+3) | ride time estimated |
|  | Marmottes 3 | g | 2766 | 2761 (-5) | 3067 | 3046 (-21) | top off > 15 m, ride time estimated |
|  | Lièvre Blanc | c | 2089 | 2092 (+3) | 2540 | 2528 (-12) | ride time estimated |
|  | Alpette-Rousses | g | 2045 | 2045 (+0) | 2801 | 2775 (-26) | top off > 15 m, ride time estimated |
|  | L'Alpette (drag) | s | 1930 | 1922 (-8) | 2048 | 2039 (-9) | ride time estimated |
|  | Olmet | s | 1365 | 1363 (-2) | 1395 | 1399 (+4) | ride time estimated |
|  | Champ Clotury | s | 1839 | 1843 (+4) | 1875 | 1880 (+5) | ride time estimated |
|  | Herpie | c | 2737 | 2733 (-4) | 3064 | 3053 (-11) | ride time estimated |
|  | Télécentre | g | 1779 | 1788 (+9) | 1861 | 1862 (+1) | ride time estimated |
|  | Lac Blanc | c | 2531 | 2535 (+4) | 2635 | 2630 (-5) | ride time estimated |
|  | Lama | s | 2028 | 2026 (-2) | 2045 | 2043 (-2) | ride time estimated |
|  | Petit Prince 2 | s | 1879 | 1875 (-4) | 2103 | 2102 (-1) | ride time estimated |
|  | Alpauris | c | 1704 | 1704 (-0) | 1808 | 1808 (+0) | ride time estimated, no official altitude: terrain used |
|  | Louvets | c | 1700 | 1705 (+5) | 1864 | 1865 (+1) | ride time estimated |
|  | Auris Express | c | 1601 | 1600 (-1) | 1861 | 1864 (+3) | ride time estimated |
|  | Fontfroide | c | 1700 | 1700 (-0) | 2145 | 2149 (+4) | ride time estimated |
|  | Vaujany-Enversin | g | 1125 | 1126 (+1) | 1234 | 1237 (+3) | ride time estimated |
|  | Vaujany-Villette | g | 1230 | 1233 (+3) | 1290 | 1294 (+4) | ride time estimated |
|  | Villette-Montfrais | g | 1290 | 1294 (+4) | 1656 | 1657 (+1) | ride time estimated |
|  | Montfrais | c | 1658 | 1659 (+1) | 1957 | 1952 (-5) | ride time estimated |
|  | Vallonnet | c | 1651 | 1654 (+3) | 2025 | 2025 (-0) | ride time estimated |
|  | Clos du Pré | s | 1327 | 1324 (-3) | 1377 | 1386 (+9) | ride time estimated |
|  | Maronne | c | 1434 | 1434 (+0) | 1772 | 1765 (-7) | ride time estimated |
|  | Babars | s | 1878 | 1874 (-4) | 1979 | 2009 (+30) | top off > 15 m, ride time estimated |
|  | La Grande Sûre | c | 1768 | 1777 (+9) | 2113 | 2106 (-7) | ride time estimated |
|  | Lombards | c | 1563 | 1582 (+19) | 1820 | 1827 (+7) | base off > 15 m, ride time estimated |
|  | Vaujany-Alpette | g | 1231 | 1234 (+3) | 2045 | 2045 (+0) | ride time estimated |
|  | Pic Blanc 1 | g | 1862 | 1866 (+4) | 2102 | 2102 (-0) | ride time estimated |
|  | Cloudit | s | 1483 | 1491 (+8) | 1560 | 1565 (+5) | ride time estimated |
|  | Langaret | s | 1561 | 1567 (+6) | 1719 | 1712 (-7) | ride time estimated |
|  | Rif Nel | g | 1813 | 1813 (-0) | 2094 | 2094 (+0) | ride time estimated, no official altitude: terrain used |
|  | Tortue | s | 1560 | 1567 (+7) | 1597 | 1602 (+5) | ride time estimated |
|  | Stade | s | 1858 | 1859 (+1) | 2057 | 2053 (-4) | ride time estimated |
|  | Ecole 1 | s | 1870 | 1872 (+2) | 1914 | 1916 (+2) | ride time estimated |
|  | Ecole 2 | s | 1870 | 1872 (+2) | 1889 | 1891 (+2) | ride time estimated |
|  | Clos Giraud | g | 1684 | 1681 (-3) | 2051 | 2042 (-9) | ride time estimated |
|  | Les Jeux | g | 1864 | 1865 (+1) | 2093 | 2092 (-1) | ride time estimated |
|  | Sagnes | s | 1880 | 1875 (-5) | 1892 | 1889 (-3) | ride time estimated |
|  | Poutran (drag) | s | 1889 | 1888 (-1) | 2006 | 2004 (-2) | ride time estimated |
|  | Piégut | s | 1601 | 1600 (-1) | 1648 | 1651 (+3) | ride time estimated |
|  | Forêt | s | 1694 | 1692 (-2) | 1768 | 1760 (-8) | ride time estimated |
|  | Le Signal | g | 1866 | 1864 (-2) | 2111 | 2109 (-2) | ride time estimated |
|  | Eau d'Olle Express | g | 725 | 725 (+0) | 1375 | 1375 (+0) | ride time estimated, no official altitude: terrain used |
|  | Poutran 2 | g | 1883 | 1883 (+0) | 2098 | 2098 (+0) | ride time estimated, no official altitude: terrain used |
|  | Montfrais 1 | s | 1687 | 1687 (+0) | 1724 | 1724 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chalvet Express | c | 1590 | 1644 (+54) | 2217 | 2214 (-3) | base off > 15 m, ride time estimated |
|  | Les Sures | g | 1601 | 1601 (-0) | 1862 | 1862 (+0) | ride time estimated, no official altitude: terrain used |
|  | Huez Express | g | 1468 | 1487 (+19) | 1775 | 1787 (+12) | base off > 15 m, ride time estimated |
|  | Alpe Express | g | 1779 | 1790 (+11) | 1808 | 1808 (+0) | ride time estimated |

Missing from OSM (not drawn): Ascenseur Incliné Villard Reculas, Liaison Pôle Loisirs, Ascenseur de l'Eau d'Olle Express, Tapis Rif Nel 1, Tapis Rif Nel 2, Tapis Grenouilles, Tapis Bergers, Tapis Moutons, Tapis Bambin, Tapis Bauchets, Tapis Escargots, Tapis Montfrais, Tapis Olmet

### Runs

- 410 OSM run ways in the box; 382 kept as run pieces (28 removed as phantoms or duplicates).
- 92 of 92 current official runs matched to OSM; 0 missing from OSM: .
- Named OSM runs not on the official list (kept with OSM colour): Anémones, Boarder Cross, Boardercross Family, Boulevard des Lutins, Cannetons, Chemin de l'Orgière, Chez Roger, Château Noir, Club Med, Combe du Loup, Corniche Variante, Demoiselles, Escargot, Eteaux, Grenouilles, Halfpipe de Marcel, L'Estacade, Lama, Les Bûcherons, Les Demoiselles, Les Sagnes, Les Vallons, Léopold, Marcel’s Farm, Marmottes, Mont-de-Lans, Piste de Bob, Piste injectée, Poutat, Retour 1800, Retour Club Med, Retour TC Alpette, Retour residence Ecrins d'Auris, Signal Bis, Skicross, Snowpark Montfrais, Snowpark de Marcel, Snowpark des Sagnes, Stade, Stade Désiré Lacroix, Stade du Taburle, Tunnel de Marcel, Tunnel des Grandes Rousses, Variante Poutran, ancienne piste intermédiare "Bons", stade, Éclose.
- Piste length on the map by kind: B 52.2 km, G 37.6 km, K 35.0 km, P 2.7 km, R 44.1 km, U 7.9 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sarenne | Pic Blanc | 16000 | 8176 | -48.9% | 8099 | 1820 | 1630 | -10.5% | 3330–1510 | 3281–1651 | outside 5% |
| La Fare | Vaujany | 4700 | 2658 | -43.4% | 2918 | 720 | 729 | +1.3% | — | 1855–1126 | outside 5% |
| Le Tunnel | Pic Blanc | — | 3166 | — | 2835 | — | 708 | — | 3000–None | 3243–2535 | no length_m and no drop_m |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Sol & Monta | — | 1865 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|

### Transport links

10 bus and 5 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 131,927 |
| hm.txt | 287,032 |
| osm_towns.json | 44 |
| spots.json | 2,269 |
| roads.json | 67,233 |
| patches.json | 116 |
| runs_official.json | 390 |
| lifts_official.json | 23,319 |
| forest.txt | 143,516 |

### Mismatch log

- **hut / not-placed** (22)
  - La Folie Douce La Fruitière: no fixed position (map: false or no lat/lon), left off the map
  - La Folie Douce La Petite Cuisine: no fixed position (map: false or no lat/lon), left off the map
  - Chalet du Lac Besson: no fixed position (map: false or no lat/lon), left off the map
  - Plage des Neiges (La): no fixed position (map: false or no lat/lon), left off the map
  - Signal 2108 (Le Comptoir): no fixed position (map: false or no lat/lon), left off the map
  - Chantebise 2100: no fixed position (map: false or no lat/lon), left off the map
  - La Cabane: no fixed position (map: false or no lat/lon), left off the map
  - Le Spot: no fixed position (map: false or no lat/lon), left off the map
  - Auberge de la Combe Haute: no fixed position (map: false or no lat/lon), left off the map
  - Slocan Comptoir Polaire: no fixed position (map: false or no lat/lon), left off the map
  - Igloo Village: no fixed position (map: false or no lat/lon), left off the map
  - L'Alpette Chez Passoud: no fixed position (map: false or no lat/lon), left off the map
  - L'Île d'Oz: no fixed position (map: false or no lat/lon), left off the map
  - L'Aventure: no fixed position (map: false or no lat/lon), left off the map
  - Les Airelles: no fixed position (map: false or no lat/lon), left off the map
  - Le Vaujaniat: no fixed position (map: false or no lat/lon), left off the map
  - Au P'tit Truc: no fixed position (map: false or no lat/lon), left off the map
  - La Grange: no fixed position (map: false or no lat/lon), left off the map
  - Fufu: no fixed position (map: false or no lat/lon), left off the map
  - ZIG ZAG: no fixed position (map: false or no lat/lon), left off the map
  - L'Hermine: no fixed position (map: false or no lat/lon), left off the map
  - La Bergerie: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (7)
  - Poutran 1: no official base/top altitude, terrain heights used
  - Alpauris: no official base/top altitude, terrain heights used
  - Rif Nel: no official base/top altitude, terrain heights used
  - Eau d'Olle Express: no official base/top altitude, terrain heights used
  - Poutran 2: no official base/top altitude, terrain heights used
  - Montfrais 1: no official base/top altitude, terrain heights used
  - Les Sures: no official base/top altitude, terrain heights used
- **lift / joined** (4)
  - OSM 1453146523 + 1453146524, 184653582: one lift line (build.py CHAIN)
  - OSM 1454958566 + 1454958567, 618246433: one lift line (build.py CHAIN)
  - OSM 184653571 + 1453146507, 1453146508: one lift line (build.py CHAIN)
  - OSM 23256311 + 1453146518: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (13)
  - official lift Ascenseur Incliné Villard Reculas has no OSM line: not drawn
  - official lift Liaison Pôle Loisirs has no OSM line: not drawn
  - official lift Ascenseur de l'Eau d'Olle Express has no OSM line: not drawn
  - official lift Tapis Rif Nel 1 has no OSM line: not drawn
  - official lift Tapis Rif Nel 2 has no OSM line: not drawn
  - official lift Tapis Grenouilles has no OSM line: not drawn
  - official lift Tapis Bergers has no OSM line: not drawn
  - official lift Tapis Moutons has no OSM line: not drawn
  - official lift Tapis Bambin has no OSM line: not drawn
  - official lift Tapis Bauchets has no OSM line: not drawn
  - official lift Tapis Escargots has no OSM line: not drawn
  - official lift Tapis Montfrais has no OSM line: not drawn
  - official lift Tapis Olmet has no OSM line: not drawn
- **lift / name-only** (4)
  - OSM 226755385 station 'Alpauris': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 1453146513 gondola 'Pic Blanc': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 119453634 station 'L'Alpette': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 171257746 station 'Montfrais': same name as an official lift that has its own OSM way: not that lift, left out
- **lift / osm-not-official** (4)
  - OSM 30483387 chair_lift 'Mont-de-Lans' not in the official list: left out
  - OSM 251559658 platter 'Col du Solude' not in the official list: left out
  - OSM 1018275275 rope_tow 'Fil Neige' not in the official list: left out
  - OSM 1498870265 platter 'TKF des Auberts (✝)' not in the official list: left out
- **lift / skipped** (15)
  - OSM 23427499 magic_carpet Tapis Olmet (magic carpet: not drawn)
  - OSM 222119323 magic_carpet Tapis Montfrais (magic carpet: not drawn)
  - OSM 226755404 magic_carpet Bauchets (magic carpet: not drawn)
  - OSM 235607574 magic_carpet Grenouilles (magic carpet: not drawn)
  - OSM 379391655 magic_carpet Tapis Bambin (magic carpet: not drawn)
  - OSM 679201454 magic_carpet Tapis Escargot (magic carpet: not drawn)
  - OSM 906746391 magic_carpet Rousses (magic carpet: not drawn)
  - OSM 1015946060 magic_carpet Tapis Bergers (magic carpet: not drawn)
  - OSM 1015946061 magic_carpet Tapis Moutons (magic carpet: not drawn)
  - OSM 1018275276 magic_carpet Écureuils (magic carpet: not drawn)
  - OSM 1096903715 magic_carpet  (magic carpet: not drawn)
  - OSM 1115809783 magic_carpet Tapis Rif Nel 1 (magic carpet: not drawn)
  - OSM 1115809784 magic_carpet Tapis Rif Nel 2 (magic carpet: not drawn)
  - OSM 1380345719 magic_carpet  (magic carpet: not drawn)
  - OSM 1380345720 magic_carpet  (magic carpet: not drawn)
- **run / area** (24)
  - OSM 23257138 'Le Belvédère' sits by a Alpe d'Huez lift; official sub-area Vaujany used
  - OSM 23257192 'Bartavelles' sits by a Vaujany lift; official sub-area Alpe d'Huez used
  - OSM 23257916 'Campanules' sits by a Auris-en-Oisans lift; official sub-area Pic Blanc used
  - OSM 150810517 'Combe Charbonnière' sits by a Alpe d'Huez lift; official sub-area Pic Blanc used
  - OSM 184567299 'Combe Charbonnière' sits by a Auris-en-Oisans lift; official sub-area Pic Blanc used
  - OSM 214778287 'Les Clarines' sits by a Alpe d'Huez lift; official sub-area Pic Blanc used
  - OSM 255384426 'Chevreaux' sits by a Villard-Reculas lift; official sub-area Alpe d'Huez used
  - OSM 256295596 'Poutran' sits by a Oz-en-Oisans lift; official sub-area Alpe d'Huez used
  - OSM 318129602 'Les Clarines' sits by a Alpe d'Huez lift; official sub-area Pic Blanc used
  - OSM 334904877 'Sarenne' sits by a Auris-en-Oisans lift; official sub-area Pic Blanc used
  - OSM 334904878 'Sarenne' sits by a Auris-en-Oisans lift; official sub-area Pic Blanc used
  - OSM 335328405 'Sarenne' sits by a Auris-en-Oisans lift; official sub-area Pic Blanc used
  - OSM 335328406 'Sarenne' sits by a Auris-en-Oisans lift; official sub-area Pic Blanc used
  - OSM 674140048 'Herpie' sits by a Alpe d'Huez lift; official sub-area Pic Blanc used
  - OSM 675668579 'L'Olmet' sits by a Alpe d'Huez lift; official sub-area Oz-en-Oisans used
  - OSM 675668584 'L'Olmet' sits by a Alpe d'Huez lift; official sub-area Oz-en-Oisans used
  - OSM 675977127 'L'Alpette' sits by a Oz-en-Oisans lift; official sub-area Vaujany used
  - OSM 675977128 'L'Alpette' sits by a Oz-en-Oisans lift; official sub-area Vaujany used
  - OSM 1174250313 'La Brèche' sits by a Alpe d'Huez lift; official sub-area Pic Blanc used
  - OSM 1219500846 'Bartavelles' sits by a Vaujany lift; official sub-area Alpe d'Huez used
  - OSM 1219500852 'Ecureuils' sits by a Vaujany lift; official sub-area Alpe d'Huez used
  - OSM 1266924881 'Le Rosai' sits by a Auris-en-Oisans lift; official sub-area Alpe d'Huez used
  - OSM 1430193657 'Le Dôme' sits by a Pic Blanc lift; official sub-area Vaujany used
  - OSM 1544567418 'Col de Cluy' sits by a Alpe d'Huez lift; official sub-area Auris-en-Oisans used
- **run / clipped** (2)
  - OSM 30483380 'Mont-de-Lans' runs past the terrain box: clipped
  - OSM 824931625 'ancienne piste intermédiare "Bons"' runs past the terrain box: clipped
- **run / colour** (14)
  - Villard: OSM G, official B (OSM 23258958)
  - Le Tunnel: OSM U, official K (OSM 23422431)
  - La Fuma: OSM U, official K (OSM 49152989)
  - Bergerie: OSM U, official K (OSM 49153610)
  - Hermine: OSM U, official R (OSM 49157502)
  - Combe Charbonnière: OSM U, official K (OSM 150810517)
  - Brèche: OSM U, official K (OSM 184501646)
  - Le Tunnel: OSM U, official K (OSM 184501658)
  - Bergers: OSM G, official B (OSM 318129601)
  - Bergers: OSM G, official B (OSM 1056869106)
  - Brèche: OSM U, official K (OSM 1174250313)
  - Agneaux: OSM B, official G (OSM 1219562169)
  - Altiport: OSM R, official G (OSM 1219562173)
  - Balcons: OSM U, official K (OSM 1544568979)
- **run / osm-not-official** (94)
  - OSM 23256979 'Boardercross Family' (P, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 23257983 'Stade du Taburle' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 23258011 'Signal Bis' (R, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 23258054 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 23258945 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 23258946 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 23258959 'Les Vallons' (B, Villard-Reculas) is not on the official list: kept with OSM colour
  - OSM 23422683 'Lama' (G, Vaujany) is not on the official list: kept with OSM colour
  - OSM 23422995 'Boulevard des Lutins' (B, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 30483380 'Mont-de-Lans' (R, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 30483382 'Mont-de-Lans' (R, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 30483385 'Mont-de-Lans' (R, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 32268301 'Les Bûcherons' (G, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 32271309 'Marmottes' (G, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 49152997 'Demoiselles' (B, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 49157505 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 93995460 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 93995461 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 150896394 'Club Med' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 184653558 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 184653561 'Club Med' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 184653563 'Club Med' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 184653570 'Piste de Bob' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 184653613 'Skicross' (P, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 214778286 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 226755403 'Corniche Variante' (B, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 247917458 'Poutat' (R, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 258517320 'Snowpark des Sagnes' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 258517321 'Grenouilles' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 268228865 'Stade' (R, Vaujany) is not on the official list: kept with OSM colour
  - OSM 268228867 'L'Estacade' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 268228868 'L'Estacade' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 318129591 'Retour 1800' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 334569817 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 334897722 'Tunnel des Grandes Rousses' (K, Pic Blanc) is not on the official list: kept with OSM colour
  - OSM 395869948 'Cannetons' (G, Oz-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 439717105 'Marcel’s Farm' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 673854840 'Éclose' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 674223802 'Éclose' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 679135858 'Les Demoiselles' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 679135864 'Les Demoiselles' (G, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 824931625 'ancienne piste intermédiare "Bons"' (U, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 1015946058 'Club Med' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1015946059 'Club Med' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1096903739 'Chemin de l'Orgière' (B, Oz-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 1109991085 'Retour residence Ecrins d'Auris' (B, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 1174244100 'Stade Désiré Lacroix' (R, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1174244206 'Stade Désiré Lacroix' (R, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1174244471 'Stade Désiré Lacroix' (R, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1218722772 'Escargot' (G, Villard-Reculas) is not on the official list: kept with OSM colour
  - OSM 1218808772 'Marmottes' (G, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 1219500847 'Boarder Cross' (B, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500848 'Boarder Cross' (B, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500849 'Eteaux' (B, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500853 'Stade' (R, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500854 'Stade' (R, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500857 'Stade' (R, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500858 'stade' (R, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500859 'Snowpark Montfrais' (P, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500860 'Snowpark Montfrais' (P, Vaujany) is not on the official list: kept with OSM colour
  - OSM 1219500861 'Retour TC Alpette' (B, Oz-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 1219500862 'Variante Poutran' (B, Oz-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 1219562175 'Retour Club Med' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1219562176 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1219562177 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1219562178 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1219735269 'Piste injectée' (B, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1219735271 'Les Sagnes' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1247808149 'Halfpipe de Marcel' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1247808151 'Tunnel de Marcel' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1247808153 'Tunnel de Marcel' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1247808155 'Tunnel de Marcel' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1247808156 'Tunnel de Marcel' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1247808157 'Tunnel de Marcel' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1247808158 'Tunnel de Marcel' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1247808159 'Snowpark de Marcel' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1255999706 'Les Bûcherons' (G, Auris-en-Oisans) is not on the official list: kept with OSM colour
  - OSM 1266924882 'Anémones' (R, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1266924883 'Anémones' (R, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1305726582 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1305726583 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1305726584 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1305726585 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1305726586 'Chez Roger' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1356056183 'Château Noir' (U, Pic Blanc) is not on the official list: kept with OSM colour
  - OSM 1356056184 'Combe du Loup' (U, Pic Blanc) is not on the official list: kept with OSM colour
  - OSM 1421331097 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1421331099 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1421331102 'L'Estacade' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1421331103 'L'Estacade' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1445294752 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1445294754 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1445294755 'Léopold' (G, Alpe d'Huez) is not on the official list: kept with OSM colour
  - OSM 1499660857 'Stade' (B, Alpe d'Huez) is not on the official list: kept with OSM colour
- **run / removed** (28)
  - OSM 256295585 'Sarenne' 15 m: duplicate of OSM 222115162 'Sarenne'
  - OSM 334904877 'Sarenne' 10 m: duplicate of OSM 222115162 'Sarenne'
  - OSM 1218565064 '' 19 m: duplicate of OSM 247870812 'Violettes'
  - OSM 1218565063 '' 11 m: duplicate of OSM 247870812 'Violettes'
  - OSM 1096903722 '' 25 m: duplicate of OSM 258517315 'Babars'
  - OSM 1096903761 '' 20 m: duplicate of OSM 49152993 'Gentianes'
  - OSM 1218565035 '' 14 m: duplicate of OSM 32271309 'Marmottes'
  - OSM 1096903745 '' 18 m: duplicate of OSM 23424670 'Myrtilles'
  - OSM 1445294760 'Huez' 7 m: duplicate of OSM 184653596 'Huez'
  - OSM 1445294761 'Huez' 7 m: duplicate of OSM 184653596 'Huez'
  - OSM 1096903720 '' 8 m: duplicate of OSM 258517321 'Grenouilles'
  - OSM 119744556 'Le Gua' 8 m: duplicate of OSM 1083211646 ''
  - OSM 1096903706 '' 8 m: duplicate of OSM 184653564 'Mélèzes'
  - OSM 1305726585 'Chez Roger' 16 m: duplicate of OSM 1305726586 'Chez Roger'
  - OSM 1247808155 'Tunnel de Marcel' 18 m: duplicate of OSM 1247808156 'Tunnel de Marcel'
  - OSM 1247808151 'Tunnel de Marcel' 16 m: duplicate of OSM 1247808156 'Tunnel de Marcel'
  - OSM 1247808158 'Tunnel de Marcel' 16 m: duplicate of OSM 1247808156 'Tunnel de Marcel'
  - OSM 1015946059 'Club Med' 6 m: duplicate of OSM 184653563 'Club Med'
  - OSM 1247808157 'Tunnel de Marcel' 27 m: duplicate of OSM 1247808153 'Tunnel de Marcel'
  - OSM 1430193657 'Le Dôme' 28 m: duplicate of OSM 1218565044 ''
  - OSM 1219562171 '' 8 m: duplicate of OSM 1096903707 ''
  - OSM 1421331102 'L'Estacade' 5 m: duplicate of OSM 1421331103 'L'Estacade'
  - OSM 1429987532 '' 30 m: duplicate of OSM 1096903708 ''
  - OSM 405749047 'Huez' 20 m: duplicate of OSM 184653588 'Huez'
  - OSM 247870793 '' 15 m: duplicate of OSM 258195697 ''
  - OSM 258195436 '' 9 m: duplicate of OSM 258195697 ''
  - OSM 1267556629 'Le Gua' 7 m: duplicate of OSM 335328404 'Gua'
  - OSM 702163325 'Le Gua' 7 m: duplicate of OSM 702163326 'Gua'
- **spot / not-placed** (38)
  - Smithy's Tavern
  - Zoo Bar
  - L'Igloo
  - Eight Bar x Les Caves de l'Alpe
  - Underground Bar
  - Free Ride
  - New Sphere Bar
  - Le Sound
  - Moose Bar
  - Blueberry Bar
  - L'Atelier
  - Mama
  - Aux Grands Rouges (Grandes Rousses Hotel & Spa)
  - Bar du Pic Blanc
  - Bar du Daria-I Nor
  - Maison d'Huez
  - Sporting Alpe d'Huez
  - Taverne des Bergers
  - Chez John
  - Le Refuge des Fondues
  - Le Génépi
  - Le Taburle
  - La Taverne de l'Ours (Hôtel Royal Ours Blanc)
  - Le Strato
  - Le Denver (Hôtel le Dôme)
  - La Table du Daria
  - IDA's Bar
  - Le QG Vaujany
  - Shred Burger
  - La Table de la Fare
  - Restaurant Gourmand IDA
  - Le Bistrot d'IDA
  - Le Vyonnais
  - La crêpe' rit
  - Le Stou
  - Les Cîmes
  - Bar Bichette
  - Pump and Drink
<!-- build_region:end -->
