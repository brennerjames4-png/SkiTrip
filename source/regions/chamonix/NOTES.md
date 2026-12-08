# Chamonix Mont-Blanc: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 08 Dec 2026 06:49 UTC by `python3 source/pipeline/build_region.py chamonix` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N45_00_E006_00_DEM, Copernicus_DSM_COG_10_N45_00_E007_00_DEM, Copernicus_DSM_COG_10_N46_00_E006_00_DEM, Copernicus_DSM_COG_10_N46_00_E007_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 16:47 UTC, OSM data as of 2026-12-07T16:46:42Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 388 × 435 = 168,780 nodes at 50 m over bbox s 45.865 w 6.74 n 46.06 e 6.99.
- Height range 724–4154 m. `hm.txt` is Uint16 of (h − 500) × 10, so it covers 500–7053 m: no clipping.
- Tree cover by height band (WorldCover): 700: 62%; 800: 76%; 900: 81%; 1000: 61%; 1100: 88%; 1200: 85%; 1300: 88%; 1400: 85%; 1500: 81%; 1600: 70%; 1700: 54%; 1800: 38%; 1900: 22%; 2000: 10%; 2100: 4%; 2200: 1%; 2300: 1%; 2400: 1%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%; 3300: 0%; 3400: 0%; 3500: 0%; 3600: 0%; 3700: 0%; 3800: 0%; 3900: 0%; 4000: 0%.
- Fast load (`build.json` fastLoad): 21,862 of 41,881 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

61 of 62 official lifts drawn from OSM. 1 of 4 stations are within ±15 m of the official altitude; 2 lifts have a station further off. 3 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Aiguille du Midi cable car, section 1 (Chamonix–Plan de l'Aiguille) | g | 1035 | 1032 (-3) | 2317 | 2296 (-21) | top off > 15 m |
|  | TPH Plan Praz-Brévent | g | 1990 | 1990 (-0) | 2408 | 2408 (-0) | ride time estimated, no official altitude: terrain used |
|  | TSD Cornu | c | 1807 | 1807 (-0) | 2320 | 2320 (+0) | ride time estimated, no official altitude: terrain used |
|  | TS de Charlanon | c | 1783 | 1783 (+0) | 1964 | 1964 (+0) | ride time estimated, no official altitude: terrain used |
|  | Balme–Charamillon gondola (Le Tour) | g | 1491 | 1491 (-0) | 1856 | 1856 (+0) | ride time estimated, no official altitude: terrain used |
|  | Les Autannes | c | 1856 | 1856 (-0) | 2192 | 2192 (+0) | ride time estimated, no official altitude: terrain used |
|  | Plan des Reines | s | 1976 | 1976 (-0) | 2249 | 2249 (+0) | ride time estimated, no official altitude: terrain used |
|  | Le Col | s | 1937 | 1937 (+0) | 2126 | 2126 (+0) | ride time estimated, no official altitude: terrain used |
|  | L'Arve | s | 1880 | 1880 (+0) | 2118 | 2118 (-0) | ride time estimated, no official altitude: terrain used |
|  | Tête de Balme | c | 1646 | 1646 (-0) | 2249 | 2249 (+0) | ride time estimated, no official altitude: terrain used |
|  | L'Aiguillette | s | 1971 | 1971 (+0) | 2153 | 2153 (+0) | ride time estimated, no official altitude: terrain used |
|  | Retour Pendant | c | 1801 | 1801 (-0) | 2142 | 2142 (-0) | ride time estimated, no official altitude: terrain used |
|  | Bochard | g | 1964 | 1964 (-0) | 2765 | 2762 (-3) | ride time estimated, no official altitude: terrain used |
|  | La Herse | c | 1971 | 1971 (+0) | 2575 | 2575 (+0) | ride time estimated, no official altitude: terrain used |
|  | TS Coupe du Monde | c | 1016 | 1016 (-0) | 1228 | 1228 (+0) | ride time estimated, no official altitude: terrain used |
|  | TC Les Houches-Prarion | g | 1016 | 1016 (-0) | 1900 | 1845 (-55) | top off > 15 m, ride time estimated, no official altitude: terrain used |
|  | TS de Maison Neuve | c | 1230 | 1230 (-0) | 1572 | 1572 (-0) | ride time estimated, no official altitude: terrain used |
|  | TS du Kandahar | c | 1584 | 1584 (+0) | 1883 | 1883 (+0) | ride time estimated, no official altitude: terrain used |
|  | TPH de Bellevue | g | 998 | 998 (-0) | 1800 | 1795 (-5) | ride time estimated, no official altitude: terrain used |
|  | TK des Grands Bois | s | 1636 | 1636 (+0) | 1793 | 1793 (+0) | ride time estimated, no official altitude: terrain used |
|  | TS Voza Prarion | c | 1631 | 1631 (+0) | 1883 | 1883 (+0) | ride time estimated, no official altitude: terrain used |
|  | Flégère | g | 1064 | 1064 (-0) | 1884 | 1884 (+0) | ride time estimated, no official altitude: terrain used |
|  | TSD de l'Index | c | 1888 | 1888 (-0) | 2396 | 2396 (-0) | ride time estimated, no official altitude: terrain used |
|  | Vallorcine | g | 1259 | 1259 (+0) | 1929 | 1929 (+0) | ride time estimated, no official altitude: terrain used |
|  | Vormaine 2 | s | 1482 | 1482 (+0) | 1600 | 1600 (-0) | ride time estimated, no official altitude: terrain used |
|  | Vormaine 3 | s | 1482 | 1482 (-0) | 1615 | 1615 (+0) | ride time estimated, no official altitude: terrain used |
|  | TS Planards | c | 1069 | 1069 (+0) | 1242 | 1242 (+0) | ride time estimated, no official altitude: terrain used |
|  | TC Chamonix-Plan Praz | g | 1095 | 1095 (-0) | 2012 | 2012 (-0) | ride time estimated, no official altitude: terrain used |
|  | TK du Mont-Blanc | s | 1772 | 1772 (+0) | 1803 | 1803 (-0) | ride time estimated, no official altitude: terrain used |
|  | TS Schuss des Dames | c | 1611 | 1611 (+0) | 1757 | 1757 (+0) | ride time estimated, no official altitude: terrain used |
|  | TS Ecole | c | 1827 | 1827 (+0) | 1860 | 1860 (-0) | ride time estimated, no official altitude: terrain used |
|  | Liaison Brévent-Flégère | g | 1720 | 1720 (+0) | 1812 | 1812 (+0) | ride time estimated, no official altitude: terrain used |
|  | TK Savoy | s | 1048 | 1048 (+0) | 1104 | 1104 (+0) | ride time estimated, no official altitude: terrain used |
|  | TS des Chavanne | c | 1836 | 1836 (+0) | 2063 | 2063 (+0) | ride time estimated, no official altitude: terrain used |
|  | Évettes | c | 1694 | 1694 (-0) | 1981 | 1981 (-0) | ride time estimated, no official altitude: terrain used |
|  | TS la Trappe | c | 1744 | 1744 (+0) | 1911 | 1911 (-0) | ride time estimated, no official altitude: terrain used |
|  | TK Baby | s | 1054 | 1054 (+0) | 1067 | 1067 (+0) | ride time estimated, no official altitude: terrain used |
|  | TK de Samaran | s | 1047 | 1047 (-0) | 1060 | 1060 (-0) | ride time estimated, no official altitude: terrain used |
|  | Aiguille du Midi cable car, section 2 (Plan de l'Aiguille–Aiguille du Midi) | g | 2317 | 2296 (-21) | 3842 | 3679 (-163) | base off > 15 m, top off > 15 m |
|  | TS les Sources | c | 1791 | 1791 (-0) | 1973 | 1973 (+0) | ride time estimated, no official altitude: terrain used |
|  | Minivor | s | 1482 | 1482 (+0) | 1500 | 1500 (+0) | ride time estimated, no official altitude: terrain used |
|  | TK Grépon | s | 1055 | 1055 (+0) | 1109 | 1109 (-0) | ride time estimated, no official altitude: terrain used |
|  | Tourchet | s | 1007 | 1007 (-0) | 1071 | 1071 (-0) | ride time estimated, no official altitude: terrain used |
|  | École du Tourchet | s | 1005 | 1005 (-0) | 1027 | 1027 (-0) | ride time estimated, no official altitude: terrain used |
|  | Chosalets | s | 1227 | 1227 (+0) | 1255 | 1255 (+0) | ride time estimated, no official altitude: terrain used |
|  | Baby Chosalets | s | 1229 | 1229 (+0) | 1241 | 1241 (+0) | ride time estimated, no official altitude: terrain used |
|  | Poya 1 | s | 1359 | 1359 (-0) | 1460 | 1460 (-0) | ride time estimated, no official altitude: terrain used |
|  | Poya 2 | s | 1360 | 1360 (-0) | 1507 | 1507 (+0) | ride time estimated, no official altitude: terrain used |
|  | Vormaine 1 | s | 1483 | 1483 (-0) | 1517 | 1517 (+0) | ride time estimated, no official altitude: terrain used |
|  | TK du Col de Voza | s | 1644 | 1644 (+0) | 1658 | 1658 (-0) | ride time estimated, no official altitude: terrain used |
|  | Plan Joran | g | 1244 | 1244 (-0) | 1923 | 2135 (+212) | top off > 15 m, ride time estimated, no official altitude: terrain used |
|  | La Parsa | c | 1785 | 1785 (+0) | 2073 | 2073 (+0) | ride time estimated, no official altitude: terrain used |
|  | TK 2000 | s | 2037 | 2037 (+0) | 2068 | 2068 (-0) | ride time estimated, no official altitude: terrain used |
|  | Tabé | c | 1884 | 1884 (-0) | 2193 | 2193 (-0) | ride time estimated, no official altitude: terrain used |
|  | Posettes | s | 1933 | 1933 (+0) | 2036 | 2036 (-0) | ride time estimated, no official altitude: terrain used |
|  | TK Floria | s | 2364 | 2364 (+0) | 2479 | 2479 (+0) | reversed in OSM, ride time estimated, no official altitude: terrain used |
|  | Marmottons | s | 1956 | 1956 (+0) | 1987 | 1987 (-0) | ride time estimated, no official altitude: terrain used |
|  | Mer de Glace gondola (Montenvers–ice cave) | g | 1759 | 1759 (-0) | 1897 | 1897 (-0) | reversed in OSM, ride time estimated, no official altitude: terrain used |
|  | Argentière–Lognan gondola (new) | g | 1239 | 1235 (-4) | 1963 | 1963 (+0) | reversed in OSM, ride time estimated, no official altitude: terrain used |
|  | Petits Marmottons | s | 1959 | 1959 (-0) | 1973 | 1973 (-0) | ride time estimated, no official altitude: terrain used |
|  | Montenvers rack railway (Chamonix–Montenvers/Mer de Glace) | t | 1041 | 1041 (+0) | 1913 | 1889 (-24) | top off > 15 m, ride time estimated, no official altitude: terrain used |

Missing from OSM (not drawn): Funi 2000

### Runs

- 262 OSM run ways in the box; 257 kept as run pieces (5 removed as phantoms or duplicates).
- 45 of 66 current official runs matched to OSM; 21 missing from OSM: Cornu (Brévent), Mélèzes (Brévent), Vioz (Brévent), Géant (Brévent), C. Bozon (Brévent), Retour Brévent (Brévent), Variante de l'hôtel (Grands Montets), Bas Bochard (Grands Montets), Lognan (Grands Montets), Le Pré (Grands Montets), Les Écuries (Balme), Combe de la Pendant (Grands Montets), Les Caisets (Balme), Solonges (Balme), Marmottes (Balme), Belle Place (Balme), Forêt Verte (Balme), Les Alpages (Balme), Les Crèches (Balme), Les Esserts (Balme), Plan des Reines (Balme).
- Named OSM runs not on the official list (kept with OSM colour): Abbaye, Accès TK Floria, Aillouds, Alpages, Baby aux Chosalets, Belle Place Bas, Belle Place Haut, Bellevue, Blatière, Boardercross, Bochard Bas, Bochard Haut, Béchat Esserts, Caisets, Charles Bozon, Chosalets, Col, Col Cornu, Col de Voza, Combe Vioz, Esserts Haut, Forêt aux Chosalets, Friaz, Grande Ourse, Grands Bois, Grands Champs, Grépon, Jorland retour Coupe du Monde, Jorland retour Téléphérique, Kandahar Inférieur Schuss Battendier, Kandahar Intermédiaire, Kandahar Supérieur La Cassure, La Louve, La Moraine, La Pierre à Ric, Le Tourchet, Les Aillouds Intermédiaire La Carbotte, Les Aillouds Retour Télécabine, Les Aillouds Supérieur Col de Voza, Les Crys, Liaison, Maison Neuve, Mont Blanc, Mur des Épines Inférieur, Mur des Épines Intermédiaire, Mur des Épines Supérieur, Petit Marmotton, Piste de vitesse, Piste à Léon, Planards, Praz Dru, Pylônes Bas, Pylônes Haut, Retour Brévent Bleue, Retour Planpraz, Retour Planpraz Verte, Retour Stade, Savoy, Schuss des Dames, Snow Park, Snowpark, Solonges Bas, Solonges Haut, Sources, Stade, Stade Balme, Stade ESF, Stade FIS, Stade Grand Bois, Stade Géant, Stade Slalom filmé chronométré, Stade club des Sports, Stade de slalom, Stade filmé, Table d'Orientation, Table d'orientation, Tremplin, Variante, Variante Hotel, Variante Hôtel, Variante Vioz, Verte 2000, Vormaine 3, École.
- Piste length on the map by kind: B 44.6 km, G 8.5 km, K 24.2 km, P 7.1 km, R 47.5 km, U 4.9 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Point de Vue | Grands Montets | 4000 | — | — | — | 1303 | — | — | — | — | not on the map |
| La Verte des Houches | Les Houches | 3300 | — | — | — | 870 | — | — | — | — | not on the map |
| Combe Lachenal | Brévent | — | — | — | — | — | — | — | — | — | not on the map |
| Pierre à Ric | Grands Montets | — | 2935 | — | 2828 | — | 726 | — | — | 1970–1243 | no length_m and no drop_m |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| La Bergerie de Planpraz | 2000 | 2011 |
| Le Panoramic (Brévent) | — | 2419 |
| L'Adret de la Flégère | — | 1892 |
| Foehn (Flégère) | — | 1893 |
| Refuge de la Flégère | — | 1874 |
| Plan Joran Food Court | — | 1915 |
| Chalet Refuge de Lognan | — | 2024 |
| Le Spot de Lognan | — | 1960 |
| L'Argentero | — | 1242 |
| La Crémerie du Glacier | — | 1304 |
| Chalet de Charamillon (Charamillon food court) | — | 1853 |
| Les Ecuries de Charamillon | — | 1911 |
| Alpage de Balme | — | 1984 |
| Refuge du Col de Balme | 2190 | 2202 |
| Le Café Comptoir (Vallorcine) | — | 1264 |
| Le Hors Pistes (Prarion) | — | 1575 |
| Hôtel Restaurant Le Prarion | 1860 | 1857 |
| La Fre Mi (La Frémi) | 1600 | 1559 |
| La Chalette 1800 | 1800 | 1798 |
| Snack Bar APAS, Col de Voza | 1650 | 1658 |
| Montenvers Restaurant (Refuge du Montenvers) | 1913 | 1906 |
| Bar des Glaciers (Montenvers) | — | 1914 |
| Le 3842 (Aiguille du Midi) | 3842 | 3680 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Chamonix | 3101 | 1152 | 105 | 45.913, 6.858, 45.933, 6.884 |
| Les Praz | 1436 | 275 | 19 | 45.935, 6.878, 45.946, 6.896 |
| Argentière | 1020 | 267 | 37 | 45.972, 6.915, 45.992, 6.94 |
| Le Tour | 272 | 55 | 4 | 45.997, 6.936, 46.008, 6.956 |
| Vallorcine | 444 | 108 | 8 | 46.025, 6.918, 46.04, 6.945 |
| Les Houches | 1260 | 299 | 22 | 45.884, 6.785, 45.898, 6.812 |

### Transport links

23 bus and 5 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 119,385 |
| hm.txt | 450,080 |
| osm_towns.json | 1,085,246 |
| spots.json | 5,802 |
| roads.json | 44,311 |
| patches.json | 116 |
| runs_official.json | 317 |
| lifts_official.json | 42,348 |
| forest.txt | 225,040 |

### Mismatch log

- **hut / altitude** (2)
  - La Fre Mi (La Frémi): published 1600 m, terrain 1559 m at its position
  - Le 3842 (Aiguille du Midi): published 3842 m, terrain 3680 m at its position
- **hut / not-placed** (8)
  - Brev'Bar: no fixed position (map: false or no lat/lon), left off the map
  - Le Comptoir de Planpraz: no fixed position (map: false or no lat/lon), left off the map
  - Chara (Charamillon snack): no fixed position (map: false or no lat/lon), left off the map
  - Hôtel-Restaurant du Buet (bar-restaurant de la Poya): no fixed position (map: false or no lat/lon), left off the map
  - Les Vieilles Luges: no fixed position (map: false or no lat/lon), left off the map
  - La Cha: no fixed position (map: false or no lat/lon), left off the map
  - Le Panoramique (Montenvers): no fixed position (map: false or no lat/lon), left off the map
  - 3842 Summit (sandwich shop): no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (59)
  - TPH Plan Praz-Brévent: no official base/top altitude, terrain heights used
  - TSD Cornu: no official base/top altitude, terrain heights used
  - TS de Charlanon: no official base/top altitude, terrain heights used
  - Balme–Charamillon gondola (Le Tour): no official base/top altitude, terrain heights used
  - Les Autannes: no official base/top altitude, terrain heights used
  - Plan des Reines: no official base/top altitude, terrain heights used
  - Le Col: no official base/top altitude, terrain heights used
  - L'Arve: no official base/top altitude, terrain heights used
  - Tête de Balme: no official base/top altitude, terrain heights used
  - L'Aiguillette: no official base/top altitude, terrain heights used
  - Retour Pendant: no official base/top altitude, terrain heights used
  - Bochard: no official base/top altitude, terrain heights used
  - La Herse: no official base/top altitude, terrain heights used
  - TS Coupe du Monde: no official base/top altitude, terrain heights used
  - TC Les Houches-Prarion: no official base/top altitude, terrain heights used
  - TS de Maison Neuve: no official base/top altitude, terrain heights used
  - TS du Kandahar: no official base/top altitude, terrain heights used
  - TPH de Bellevue: no official base/top altitude, terrain heights used
  - TK des Grands Bois: no official base/top altitude, terrain heights used
  - TS Voza Prarion: no official base/top altitude, terrain heights used
  - Flégère: no official base/top altitude, terrain heights used
  - TSD de l'Index: no official base/top altitude, terrain heights used
  - Vallorcine: no official base/top altitude, terrain heights used
  - Vormaine 2: no official base/top altitude, terrain heights used
  - Vormaine 3: no official base/top altitude, terrain heights used
  - TS Planards: no official base/top altitude, terrain heights used
  - TC Chamonix-Plan Praz: no official base/top altitude, terrain heights used
  - TK du Mont-Blanc: no official base/top altitude, terrain heights used
  - TS Schuss des Dames: no official base/top altitude, terrain heights used
  - TS Ecole: no official base/top altitude, terrain heights used
  - Liaison Brévent-Flégère: no official base/top altitude, terrain heights used
  - TK Savoy: no official base/top altitude, terrain heights used
  - TS des Chavanne: no official base/top altitude, terrain heights used
  - Évettes: no official base/top altitude, terrain heights used
  - TS la Trappe: no official base/top altitude, terrain heights used
  - TK Baby: no official base/top altitude, terrain heights used
  - TK de Samaran: no official base/top altitude, terrain heights used
  - TS les Sources: no official base/top altitude, terrain heights used
  - Minivor: no official base/top altitude, terrain heights used
  - TK Grépon: no official base/top altitude, terrain heights used
  - Tourchet: no official base/top altitude, terrain heights used
  - École du Tourchet: no official base/top altitude, terrain heights used
  - Chosalets: no official base/top altitude, terrain heights used
  - Baby Chosalets: no official base/top altitude, terrain heights used
  - Poya 1: no official base/top altitude, terrain heights used
  - Poya 2: no official base/top altitude, terrain heights used
  - Vormaine 1: no official base/top altitude, terrain heights used
  - TK du Col de Voza: no official base/top altitude, terrain heights used
  - Plan Joran: no official base/top altitude, terrain heights used
  - La Parsa: no official base/top altitude, terrain heights used
  - TK 2000: no official base/top altitude, terrain heights used
  - Tabé: no official base/top altitude, terrain heights used
  - Posettes: no official base/top altitude, terrain heights used
  - TK Floria: no official base/top altitude, terrain heights used
  - Marmottons: no official base/top altitude, terrain heights used
  - Mer de Glace gondola (Montenvers–ice cave): no official base/top altitude, terrain heights used
  - Argentière–Lognan gondola (new): no official base/top altitude, terrain heights used
  - Petits Marmottons: no official base/top altitude, terrain heights used
  - Montenvers rack railway (Chamonix–Montenvers/Mer de Glace): no official base/top altitude, terrain heights used
- **lift / missing-from-osm** (1)
  - official lift Funi 2000 has no OSM line: not drawn
- **lift / osm-not-official** (23)
  - OSM 23575295 chair_lift 'Crozat' not in the official list: left out
  - OSM 23575315 platter 'Plancerts' not in the official list: left out
  - OSM 25970098 chair_lift 'Glacier des Bossons' not in the official list: left out
  - OSM 56179773 cable_car 'Panoramic Mont Blanc' not in the official list: left out
  - OSM 66823863 cable_car 'Téléphérique de service Barberine - Col de la Gueulaz' not in the official list: left out
  - OSM 198748756 platter 'Feulatiere' not in the official list: left out
  - OSM 198748757 platter 'Balme' not in the official list: left out
  - OSM 208433533 platter 'Blaireau' not in the official list: left out
  - OSM 208433535 platter 'Arc en ciel' not in the official list: left out
  - OSM 231454630 cable_car 'Ligne de service Aiguille du Midi 1' not in the official list: left out
  - OSM 260726604 platter 'Ardoisière' not in the official list: left out
  - OSM 294934329 rope_tow 'Bambins' not in the official list: left out
  - OSM 299250852 platter 'Fontaines' not in the official list: left out
  - OSM 299250853 platter 'Cascades' not in the official list: left out
  - OSM 319928657 platter 'Jardin d'Enfants' not in the official list: left out
  - OSM 375553933 chair_lift 'Mélèzes' not in the official list: left out
  - OSM 516698137 rope_tow 'Poya - Buet' not in the official list: left out
  - OSM 684473989 chair_lift 'Vagnys' not in the official list: left out
  - OSM 684473990 chair_lift 'Pralet' not in the official list: left out
  - OSM 936227223 drag_lift 'Beudeix' not in the official list: left out
  - OSM 1184249390 chair_lift 'Barmus' not in the official list: left out
  - OSM 1447084429 construction '' not in the official list: left out
  - OSM 1525842703 platter 'Floria' not in the official list: left out
- **lift / skipped** (4)
  - OSM 201278035 magic_carpet Tapis École (magic carpet: not drawn)
  - OSM 249196939 magic_carpet Savoy (magic carpet: not drawn)
  - OSM 319297894 magic_carpet Jardin d'enfants (magic carpet: not drawn)
  - OSM 652399479 magic_carpet Gypaète (magic carpet: not drawn)
- **lift / train** (1)
  - Montenvers rack railway (Chamonix–Montenvers/Mer de Glace): rack railway from 29 OSM ways (25286028, 793507642, 346330729, 793507644, 793507643, 177843450, 482115689, 482115688, 183149764, 482115693, 482115692, 482115696, 482115695, 363363617, 363363614, 363363619, 363363618, 585398022, 585398023, 363363620, 363363622, 363363623, 363363624, 363363626, 363363625, 363363628, 363363627, 242518313, 1416510172), 296 points
- **run / area** (4)
  - OSM 240670200 'Blanchots' sits by a Brévent lift; official sub-area Grands Montets used
  - OSM 244281102 'Pylônes' sits by a Grands Montets lift; official sub-area Flégère used
  - OSM 250805979 'Chamois' sits by a Les Houches lift; official sub-area Grands Montets used
  - OSM 1556405971 'Bouquetins' sits by a Flégère lift; official sub-area Brévent used
- **run / excluded** (3)
  - 27 OSM piste ways with their middle point in the box "Plaine Joux (Passy)" are another ski area: left out (build.py EXCLUDE)
  - 36 OSM piste ways with their middle point in the box "north-west corner (Vallee du Trient / Salvan side)" are another ski area: left out (build.py EXCLUDE)
  - 9 OSM piste ways with their middle point in the box "Saint-Gervais side, west of the Prarion ridge" are another ski area: left out (build.py EXCLUDE)
- **run / missing-from-osm** (21)
  - Brévent  Cornu (None): on the official list, not in OSM
  - Brévent  Mélèzes (None): on the official list, not in OSM
  - Brévent  Vioz (None): on the official list, not in OSM
  - Brévent  Géant (None): on the official list, not in OSM
  - Brévent  C. Bozon (None): on the official list, not in OSM
  - Brévent  Retour Brévent (None): on the official list, not in OSM
  - Grands Montets  Variante de l'hôtel (None): on the official list, not in OSM
  - Grands Montets  Bas Bochard (None): on the official list, not in OSM
  - Grands Montets  Lognan (None): on the official list, not in OSM
  - Grands Montets  Le Pré (None): on the official list, not in OSM
  - Balme  Les Écuries (None): on the official list, not in OSM
  - Grands Montets  Combe de la Pendant (None): on the official list, not in OSM
  - Balme  Les Caisets (None): on the official list, not in OSM
  - Balme  Solonges (None): on the official list, not in OSM
  - Balme  Marmottes (None): on the official list, not in OSM
  - Balme  Belle Place (None): on the official list, not in OSM
  - Balme  Forêt Verte (None): on the official list, not in OSM
  - Balme  Les Alpages (None): on the official list, not in OSM
  - Balme  Les Crèches (None): on the official list, not in OSM
  - Balme  Les Esserts (None): on the official list, not in OSM
  - Balme  Plan des Reines (None): on the official list, not in OSM
- **run / offpiste** (21)
  - OSM 244411393 'Vallée Blanche classique' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 244411406 'La Vraie Vallée Blanche' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 244411409 'Moyen Envers du Plan' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 244411410 'Grand Envers du Plan' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 244411414 'Les pentes du Rognon' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 1365542198 'Arête Équipée de l'Aiguille du Midi' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 244411411 'Petit Envers du Plan' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 1365539612 'James Bond Track' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 244411419 'La Vallée Noire' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 1490942037 'La Vallée Noire' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 1365539613 'Pas du Chevre' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 83811881 'Couloir de Poubelle' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 377312006 'La Face' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 860901464 'Point de vue' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 218454353 'Point de vue' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 1434833522 'Point de vue (sometimes groomed)' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 1434833523 'Point de vue (sometimes groomed)' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 311743620 'Point de vue (sometimes groomed)' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 377312003 'Combe des Amethystes' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 244280952 'Point de vue' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
  - OSM 377312004 'Combe des Amethystes' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)
- **run / osm-not-official** (147)
  - OSM 22876874 'Combe Vioz' (B, Brévent) is not on the official list: kept with OSM colour
  - OSM 23186407 'Solonges Bas' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 23186408 'Belle Place Haut' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 23575929 'Les Aillouds Retour Télécabine' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 23575932 'Aillouds' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 49802960 'Caisets' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 52124029 'Alpages' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 123620945 'Grande Ourse' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 123620949 'La Louve' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 134163363 'Bochard Bas' (R, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 201238939 'Stade Grand Bois' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201238940 'Grands Bois' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201239926 'Bellevue' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201245246 'Mur des Épines Supérieur' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201249686 'Snowpark' (P, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201253545 'Aillouds' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201272173 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201273541 'Kandahar Intermédiaire' (K, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201273542 'Kandahar Supérieur La Cassure' (K, Les Houches) is not on the official list: kept with OSM colour
  - OSM 201273920 'Abbaye' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 217314842 'Col Cornu' (R, Brévent) is not on the official list: kept with OSM colour
  - OSM 217779741 'Grands Champs' (G, Balme) is not on the official list: kept with OSM colour
  - OSM 217779742 'Les Crys' (G, Balme) is not on the official list: kept with OSM colour
  - OSM 217801715 'Col' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 217801719 'Stade Balme' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 217801720 'Stade ESF' (P, Balme) is not on the official list: kept with OSM colour
  - OSM 217804671 'Charles Bozon' (K, Brévent) is not on the official list: kept with OSM colour
  - OSM 217804691 'Combe Vioz' (B, Brévent) is not on the official list: kept with OSM colour
  - OSM 217804702 'Retour Planpraz Verte' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 217812984 'Snowpark' (P, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 217812993 'La Pierre à Ric' (R, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 217813980 'Retour Brévent Bleue' (B, Flégère) is not on the official list: kept with OSM colour
  - OSM 217813985 'Accès TK Floria' (R, Flégère) is not on the official list: kept with OSM colour
  - OSM 240670199 'Retour Stade' (U, Brévent) is not on the official list: kept with OSM colour
  - OSM 243278878 'Mont Blanc' (G, Les Houches) is not on the official list: kept with OSM colour
  - OSM 243803148 'Retour Stade' (U, Brévent) is not on the official list: kept with OSM colour
  - OSM 244280613 'Variante Hotel' (K, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 244280614 'Pylônes Haut' (U, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 249196930 'Savoy' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 249342914 'Le Tourchet' (G, Les Houches) is not on the official list: kept with OSM colour
  - OSM 249342915 'Le Tourchet' (G, Les Houches) is not on the official list: kept with OSM colour
  - OSM 249342916 'Le Tourchet' (G, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250800767 'Kandahar Intermédiaire' (K, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250800768 'Mur des Épines Intermédiaire' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250800770 'Kandahar Inférieur Schuss Battendier' (K, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250800771 'Jorland retour Téléphérique' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805968 'Stade FIS' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805970 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805972 'Stade FIS' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805974 'Col de Voza' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805977 'Friaz' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805980 'École' (G, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805984 'Table d'Orientation' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805985 'Maison Neuve' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805992 'Schuss des Dames' (K, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805994 'Praz Dru' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805997 'Aillouds' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 250805999 'Snowpark' (P, Les Houches) is not on the official list: kept with OSM colour
  - OSM 251808666 'Planards' (B, Montenvers) is not on the official list: kept with OSM colour
  - OSM 251808667 'Stade de slalom' (R, Montenvers) is not on the official list: kept with OSM colour
  - OSM 251808668 'Stade de slalom' (P, Montenvers) is not on the official list: kept with OSM colour
  - OSM 251808669 'Grépon' (G, Montenvers) is not on the official list: kept with OSM colour
  - OSM 251808670 'Blatière' (G, Montenvers) is not on the official list: kept with OSM colour
  - OSM 252657418 'Esserts Haut' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 252860372 'Forêt aux Chosalets' (G, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 252860375 'Chosalets' (G, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 252860376 'Baby aux Chosalets' (G, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 252862482 'Chosalets' (G, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 252865347 'La Moraine' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 252865551 'Jorland retour Coupe du Monde' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 253799126 'Pylônes Bas' (U, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 258170324 'Belle Place Bas' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 275728494 'Mur des Épines Inférieur' (K, Les Houches) is not on the official list: kept with OSM colour
  - OSM 275728495 'Les Aillouds Intermédiaire La Carbotte' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 275728496 'Les Aillouds Intermédiaire La Carbotte' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 275728497 'Kandahar Intermédiaire' (K, Les Houches) is not on the official list: kept with OSM colour
  - OSM 290500953 'Tremplin' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 320042767 'Retour Planpraz' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 320042774 'Sources' (B, Brévent) is not on the official list: kept with OSM colour
  - OSM 320042784 'Savoy' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 322900596 'Vormaine 3' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 325447237 'Grépon' (G, Montenvers) is not on the official list: kept with OSM colour
  - OSM 325447238 'Blatière' (G, Montenvers) is not on the official list: kept with OSM colour
  - OSM 325447239 'Planards' (B, Montenvers) is not on the official list: kept with OSM colour
  - OSM 325447240 'Liaison' (G, Montenvers) is not on the official list: kept with OSM colour
  - OSM 325489432 'Liaison' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 325489440 'Alpages' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 325709725 'La Pierre à Ric' (R, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 364907688 'Grande Ourse' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 368485197 'Table d'orientation' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368488115 'Grands Bois' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368488116 'Stade' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368488117 'Schuss des Dames' (K, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368583560 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368583561 'Les Aillouds Intermédiaire La Carbotte' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368583562 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368583566 'École' (G, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368583567 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368583569 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368583570 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368584677 'Les Aillouds Intermédiaire La Carbotte' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 368611366 'Retour Planpraz Verte' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 368611368 'Verte 2000' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 369383609 'Boardercross' (P, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 369384499 'Stade de slalom' (P, Brévent) is not on the official list: kept with OSM colour
  - OSM 369385509 'Stade filmé' (P, Balme) is not on the official list: kept with OSM colour
  - OSM 369385511 'Stade club des Sports' (P, Balme) is not on the official list: kept with OSM colour
  - OSM 369706745 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 375552383 'Snow Park' (P, Balme) is not on the official list: kept with OSM colour
  - OSM 377286625 'Les Aillouds Supérieur Col de Voza' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 379123898 'La Pierre à Ric' (R, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 383423370 'Piste de vitesse' (P, Flégère) is not on the official list: kept with OSM colour
  - OSM 384677611 'Stade filmé' (P, Balme) is not on the official list: kept with OSM colour
  - OSM 441750428 'Combe Vioz' (B, Brévent) is not on the official list: kept with OSM colour
  - OSM 441750429 'Combe Vioz' (B, Brévent) is not on the official list: kept with OSM colour
  - OSM 441950149 'Stade Géant' (P, Brévent) is not on the official list: kept with OSM colour
  - OSM 441950150 'Stade Slalom filmé chronométré' (P, Brévent) is not on the official list: kept with OSM colour
  - OSM 463223839 'Verte 2000' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 463223840 'Verte 2000' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 463223841 'Verte 2000' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 463223842 'Retour Planpraz' (G, Brévent) is not on the official list: kept with OSM colour
  - OSM 463223843 'Combe Vioz' (B, Brévent) is not on the official list: kept with OSM colour
  - OSM 696377683 'La Louve' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 696377684 'La Louve' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 740929568 'Béchat Esserts' (K, Balme) is not on the official list: kept with OSM colour
  - OSM 741299331 'Boardercross' (P, Flégère) is not on the official list: kept with OSM colour
  - OSM 946362119 'Petit Marmotton' (G, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 1204040704 'Mont Blanc' (G, Les Houches) is not on the official list: kept with OSM colour
  - OSM 1205221065 'Variante' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 1220285511 'Grande Ourse' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 1220285512 'La Louve' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 1220285513 'La Louve' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 1415966444 'Sources' (B, Brévent) is not on the official list: kept with OSM colour
  - OSM 1415966445 'Sources' (B, Brévent) is not on the official list: kept with OSM colour
  - OSM 1441622374 'La Louve' (B, Balme) is not on the official list: kept with OSM colour
  - OSM 1442625769 'Petit Marmotton' (G, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 1481136983 'Variante Vioz' (R, Brévent) is not on the official list: kept with OSM colour
  - OSM 1481150077 'Solonges Haut' (R, Balme) is not on the official list: kept with OSM colour
  - OSM 1483322423 'Bochard Haut' (R, Grands Montets) is not on the official list: kept with OSM colour
  - OSM 1483341122 'Bellevue' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 1483341123 'Praz Dru' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 1483341125 'Mur des Épines Supérieur' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 1483341126 'Variante Hôtel' (R, Les Houches) is not on the official list: kept with OSM colour
  - OSM 1483341127 'Piste à Léon' (B, Les Houches) is not on the official list: kept with OSM colour
  - OSM 1487592750 'Sources' (B, Flégère) is not on the official list: kept with OSM colour
  - OSM 1556405679 'Charles Bozon' (K, Brévent) is not on the official list: kept with OSM colour
  - OSM 1556405680 'Charles Bozon' (K, Brévent) is not on the official list: kept with OSM colour
- **run / removed** (5)
  - OSM 1469449068 '' 6572 m: unnamed and 6.6 km long (phantom)
  - OSM 1188780875 'Nants' 19 m: duplicate of OSM 531493702 'Nants'
  - OSM 51753036 'Lachenal' 7 m: duplicate of OSM 357794099 'Lachenal'
  - OSM 294934325 '' 8 m: duplicate of OSM 252864518 ''
  - OSM 1204040704 'Mont Blanc' 10 m: duplicate of OSM 243278878 'Mont Blanc'
- **spot / not-placed** (14)
  - Monkey Bar
  - Munster Bar
  - La Folie Douce Chamonix (hotel bar and terrace)
  - Café Bluebird
  - Big Mountain Basecamp
  - L'Amnesia
  - Le Vert Bar
  - Quartz Bar
  - Le Cabanon Bar
  - Fubar
  - Slalom Bar
  - La Cabane des Praz
  - Rocky Pop Bar
  - Slalom Hotel Bar
<!-- build_region:end -->

## Builder notes (card F, 8 Dec 2026)

Everything below is kept by hand. The build report above is rewritten on every build.

### Scope and decisions
- **Area:** the Chamonix valley as four ski areas that are not linked by lift (Brévent-Flégère, Grands Montets, Balme-Le Tour-Vallorcine, Les Houches) plus the Aiguille du Midi and Montenvers excursions. 7 `areas` in region.json: Brévent, Flégère, Grands Montets, Balme, Les Houches, Aiguille du Midi, Montenvers (the Montenvers area also holds the Planards beginner lifts; its notes line says "no pistes" and should mention Planards when the owner next edits text).
- **Les Houches** is the lift-linked area only: Prarion gondola, Bellevue, Coupe du Monde, Maison Neuve, Kandahar, Voza-Prarion, Schuss des Dames, Grands Bois, Mont-Blanc and Col de Voza, École, Tourchet. The Saint-Gervais side (Bettex, Mont d'Arbois, Mélèzes, Crozat, Plancerts) and Megève stay OUT (Lead decision). `build.py` EXCLUDE drops OSM piste ways whose middle point is in the Plaine Joux box, the NW corner box or west of the Prarion ridge (6.7495 E); the boxes reach 6.60 E so ways clipped by the terrain edge go too.
- **Grands Montets (answer):** the old Lognan and summit cable cars are closed for all of 2026/27 (chamonix.com ski-area page; chamonix.net news 5 Dec 2026). The new 10-seat Argentière-Lognan gondola (OSM 1447077066) is the live-feed "TC Lognan" (id 8250, shown closed on 7 Dec, "reopening 19 Dec" on the operator's live page https://www.montblancnaturalresort.com/en/info-live, one GET 7 Dec 2026). Sources disagree on its first day (5 Dec on chamonix.com, "Christmas holidays", 19 Dec at the operator): drawn with a `closed` window 5-18 Dec, `confirm`. Bochard (top 2,765 m) was open on 7 Dec. Point de Vue is ski touring only. OSM has the Lognan-summit 3S as `aerialway=construction` (not drawn).
- **Live status: none.** The Compagnie du Mont-Blanc legal notice asks for written consent for any reuse of its data (research/terms.md), so there is no adapter; the map opens without live lift or run status.
- **Aiguille du Midi:** both sections drawn (OSM 4821009 and 231454637) as excursion lifts with `rideDown`; the summit official altitude 3,842 m is used, the 50 m terrain grid gives 3,679 m (the needle is smaller than a cell; Copernicus GLO-30 is a surface model). Panoramic Mont-Blanc (to Pointe Helbronner, Italy) is closed until 29 May 2027 and outside the box: not drawn. Montenvers is the rack railway drawn from 29 OSM `railway=narrow_gauge` ways (5.08 km) as type `t`.
- **Avalanche:** `meteofrance` FR-03 only. `checks/avalanche_polygon.py` (EAWS FR and CH micro-region polygons saved 7 Dec 2026; the SLF warning-region endpoint is a Swagger page) finds all 122 lift ends, 556 run ends and vertices, 23 huts and 6 villages inside FR-03: **no Swiss lift or run end, so no SLF id** (Balme check). The mapped Balme runs stop at the border; the Swiss side of Col de Balme (Les Esserts, Les Marécottes) is not mapped.
- **Terrain:** BEST key `ign-swisstopo` (swissALTI3D inside Switzerland, IGN RGE ALTI elsewhere; 43 tiles for run facts, 64 for the slope grid, 0 cells from GLO-30). Attribution is in region.json `dataNotes`. The build's own height grid and lift-altitude table use Copernicus GLO-30.

### Checklist (section 2) with evidence
| Item | Result | Evidence |
|---|---|---|
| region.json valid, hidden | yes, 14 KB, `hidden: true`, `showUnconfirmed: true` | `tests/areas/validate_check.py`: all 18 areas pass; `assemble.py` run to a scratch file lists chamonix (hidden) |
| Region keys | FR, Europe/Paris, `fr`, EUR, `avalanche {meteofrance, [FR-03]}`, `defaults.walkRun` Charlanon | region.json |
| 10 weather points + model | yes, `best_match`, each snapped to a lift station | region.json `weather.points` (mk_region.py final) |
| Lifts | 61 drawn of 62 official (Funi 2000 not in OSM), 9 beginner lifts added by OSM name, all `confirm` where thin | build report |
| Runs | 257 run pieces, 127 names (the Vallée Blanche, Point de Vue and four Grands Montets itineraries are no longer drawn, see Verifier fixes); the press kit says 169 km, 91 runs; OSM also has stadiums, snowparks and a boardercross | build report, `run_facts.json` (257 runs, 5 drawn uphill) |
| Huts and spots | 23 huts placed (aliases checked against OSM POIs 8 Dec 2026), 22 spots, 51 seed places with the 6 villages | `spots.json`, `db/seed_chamonix.sql` (not applied) |
| Villages | 6 boxes, 7,533 OSM buildings | build report |
| Buses and trains | 23 bus and 5 walk links; SKI1/2/3 DIRECT, SKI14, SKI15, SKI16, Mont-Blanc Express, Montenvers train | `roads.json`, research/transport.json (all times 2025/26, `confirm`) |
| Islands, both ways | 53 of 61 lifts reachable from the Chamonix hub and back; all 6 villages both ways; route proofs Chamonix to and from Les Praz, Argentière, Le Tour, Vallorcine pass (bus and walk); the 8 lifts that fail one way or both are listed under Gaps (Brévent, Flégère, Grands Montets, Aiguille du Midi and Montenvers are otherwise fully reachable) | `checks/islands.txt` (the app's own planner, clock 15 Jan 2027 09:00, level blue) |
| Ski-day lap | PASS: 2 lifts, 2 runs, a stop at the Refuge de la Flégère | `node source/regions/chamonix/checks/skiday_lap.mjs` |
| Booking towns, trip price | 4 towns (Chamonix with Les Praz, Les Houches, Argentière, Le Tour with Vallorcine); 110 EUR per person, plus or minus 45, `confirm` (one blog) | region.json |
| Screenshots | overview, run card, hut card, Plan with your group (Day Planner) taken on port 8702, clock 14 Jan 2027 12:30 UTC | `source/shots/chamonix/` (ignored), 3 small PNGs in `docs/areas-west/screens/chamonix/` |

### Gaps (open)
- **Islands left (8 lifts):** Poya 1 and 2 (Vallorcine beginner lifts, 1.7 km from the station, no bus or train stop in the research within reach, so not linked; ask the owner for the stop); L'Aiguillette, TK du Mont-Blanc, Schuss des Dames, TPH de Bellevue top and TK des Grands Bois (blue-level walls on the slopes); the Mer de Glace gondola both ways (its only link to the network was the James Bond Track, an off-piste route now removed; the Montenvers train top and the gondola top are not joined by the planner). The planner is the real app's, nothing was hand-forced.
- **Planards link:** the stop "Les Planards" (SKI14) has no published coordinates; matched by name, `confirm`.
- **Plan Joran gondola:** the OSM line (2.1 km, matches the 2,136 m official length) ends where the 50 m terrain is 2,135 m; the official top is 1,923 m and the Plan Joran food court stands at 1,915 m about 800 m away. One of the three is wrong; the drawn line follows OSM. Ask the owner or check on site (Q-Cham-3).
- **Prarion gondola top:** official 1,900 m, OSM end 1,845 m (-55 m); TC Les Houches-Prarion and Montenvers top (-24 m) are flagged in the build report.
- **Runs:** 21 official map labels have no OSM piste of that name (Cornu, Vioz, Géant, C. Bozon, Mélèzes, Lognan, Belle Place, Les Alpages, Plan des Reines and others). Their OSM neighbours are drawn under OSM names (Col Cornu, Combe Vioz, Stade Géant, Charles Bozon, Belle Place Bas and Haut); no alias was added without a source. Point de Vue is 28% short in OSM (ski touring route). Les Houches has no official run table: its 62 pieces come from OSM and have OSM names.
- **Huts not placed (no OSM place of that name):** Brev'Bar, Le Comptoir de Planpraz, Chara, Hôtel-Restaurant du Buet, Les Vieilles Luges, La Cha, Le Panoramique (Montenvers), 3842 Summit; about 14 town spots (Monkey Bar, Munster Bar, La Folie Douce, Café Bluebird and others).
- **Poya 1/2 and the Mer de Glace gondola** are known islands (see above). Pierre à Ric stays: it is a label on the official map.
- **Hours:** lift hours are by area from the operator, all `confirm`; bus times are 2025/26.

### Sources (checked 7-8 Dec 2026)
https://www.chamonix.com (ski areas, lifts), https://www.chamonix.net (lift dates and news), https://www.montblancnaturalresort.com (annual openings, info-live, timetables), https://www.skiresort.com (lift lengths, aggregator), GTFS Réseau Chamonix Mobilité autumn 2026 (stops), OSM via Overpass 7 Dec 2026, EAWS micro-region polygons, IGN RGE ALTI and swisstopo swissALTI3D, Copernicus GLO-30, ESA WorldCover 2021, Météo-France BRA. Each fact in `research/*.json` carries its own URL and date.

### Verifier fixes (8 Dec 2026, VERIFY.md)
1. **Vallée Blanche and Point de Vue removed.** `build.py` `OFFPISTE_NAMES` drops the OSM ways named Vallée Blanche classique, La Vraie Vallée Blanche, La Vallée Noire, Moyen, Grand and Petit Envers du Plan, Les pentes du Rognon, James Bond Track, Arête Équipée de l'Aiguille du Midi, Point de vue and Point de vue (sometimes groomed). Checked in `data.json`: none remain; Aiguille du Midi now has no runs (excursion lifts only). 257 run pieces left (was 278); see item 10 for the second removal. `run_facts.json`, `slope.json`, `db/seed_chamonix.sql`, `region.json` (dataNotes now names Point de Vue) and `checks/islands.txt` were regenerated; the polygon check still reads "all inside FR-03".
2. **Plan Joran top (Q-Cham-3):** the line is not clipped. The lift card now carries a note that the drawn line follows OSM and ends higher (about 2,135 m on the survey terrain) than the published 1,923 m; the row stays `confirm`.
3. **rideDown** set on TPH Plan Praz-Brévent (confirm with the operator; the Verifier and the Lead asked for it). The Mer de Glace gondola already had it. Islands: the Brévent lift is no longer an island; the Mer de Glace gondola is one now (see Gaps).
4. **Poya 1 and 2:** no stop to link to, listed in Gaps.
5. **SKI1 DIRECT:** Les Praz Flégère changed from 07:43 to 07:54 (6 min before Place Mont Blanc 08:00, as the research's own note says). The Flégère to Les Houches link is now 2,340 s (was 3,000) and Flégère to Aiguille du Midi 1,380 s (was 2,040); links stay `confirm`.
6. **Les Houches hours:** every Les Houches lift except the Prarion gondola, the Ecole chair and the two Tourchet drags now has `season.to` 4 Apr 2027 (the printed hours end there; the research says only part of the area runs 5-11 Apr). Brévent: the four 12-18 Apr lifts keep their season to 18 Apr, the others end 11 Apr; the 12-18 Apr hours are not printed, so those days use the default hours (`confirm`). `alsoOpenUntil` means extra early days in the app, so it was not used.
7. **Montenvers area note** now says there are no pistes above Montenvers and names the beginner lifts and runs at Planards and Grépon (region.json and the seed).
8. **Screenshots:** all 5 re-taken after fix 1 (overview, run card, hut card, Plan with your group, Advanced Plus brief) in `docs/areas-west/screens/chamonix/`. The brief is real: Advanced Plus level and rules accepted in the page's storage, and the page's own `?dev=1&cond=` fixture loader fed with the Météo-France Mont-Blanc (FR-03) bulletin of 7 Dec 2026 already in `tests/conditions/fixtures/fr-west-2026-12-07.json` (copied into a scratch site folder outside the repo; nothing added to `tests/`). Page on port 8702, fake clock 14 Jan 2027 12:30 UTC.
9. **CMB live sample removed:** `git rm research/live_sample_cmb_infolive_page_parsed.json` (the operator's notice requires written consent for reuse; the policy is no live use). Facts kept from it, source https://www.montblancnaturalresort.com/en/info-live (one GET, 7 Dec 2026): TC Lognan (id 8250) shown closed, "Reopening on December 19th"; the Aiguille du Midi cable cars shown closed, reopening 19 Dec; Bochard open; La Herse closed, scheduled 12 Dec. They are used only for the `closed` windows and notes in `research/lifts_official.json`, not for any live feed.
10. **Four Grands Montets itineraries removed (Lead, 8 Dec 2026):** Pas du Chèvre, Combe des Améthystes, La Face and Couloir de Poubelle (off-piste itineraries, none on the research's official run list) were added to `OFFPISTE_NAMES`. Pierre à Ric stays (a label on the official map). Final counts: 257 run pieces, 127 names, 61 lifts, 53 of 61 lifts reachable from the hub and back; Grands Montets has 46 pieces. All regenerated (`run_facts` 257 runs, slope grid, seed, region.json, islands); polygon check all inside FR-03; ski-day lap PASS; the 5 screenshots re-shot.
