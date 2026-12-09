# Verbier 4 Vallées: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 08 Dec 2026 05:14 UTC by `python3 source/pipeline/build_region.py verbier-4-vallees` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N46_00_E007_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 16:41 UTC, OSM data as of 2026-12-07T16:40:36Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 402 × 379 = 152,358 nodes at 50 m over bbox s 46.045 w 7.17 n 46.215 e 7.43.
- Height range 463–3465 m. `hm.txt` is Uint16 of (h − 400) × 10, so it covers 400–6953 m: no clipping.
- Tree cover by height band (WorldCover): 400: 23%; 500: 56%; 600: 73%; 700: 75%; 800: 63%; 900: 69%; 1000: 73%; 1100: 74%; 1200: 69%; 1300: 70%; 1400: 69%; 1500: 68%; 1600: 71%; 1700: 77%; 1800: 78%; 1900: 71%; 2000: 59%; 2100: 37%; 2200: 11%; 2300: 3%; 2400: 1%; 2500: 1%; 2600: 1%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%; 3300: 0%; 3400: 0%.
- Fast load (`build.json` fastLoad): 16,928 of 37,800 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

60 of 68 official lifts drawn from OSM. 0 of 0 stations are within ±15 m of the official altitude; 0 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Trabanta | c | 1797 | 1797 (+0) | 2184 | 2184 (+0) | ride time estimated, no official altitude: terrain used |
|  | Veysonnaz | g | 1360 | 1360 (-0) | 2115 | 2115 (+0) | ride time estimated, no official altitude: terrain used |
|  | Tortin (Siviez–Tortin) | c | 1737 | 1737 (+0) | 2044 | 2044 (-0) | no official altitude: terrain used |
|  | Combatseline | c | 1733 | 1733 (+0) | 2232 | 2232 (+0) | ride time estimated, no official altitude: terrain used |
|  | Greppon Blanc 1 & 2 | s | 2184 | 2184 (-0) | 2637 | 2637 (-0) | ride time estimated, no official altitude: terrain used |
|  | Les Masses | c | 1506 | 1506 (+0) | 1941 | 1941 (-0) | ride time estimated, no official altitude: terrain used |
|  | Etherolla | c | 1881 | 1881 (-0) | 2407 | 2407 (+0) | ride time estimated, no official altitude: terrain used |
|  | Tsa | s | 2161 | 2161 (-0) | 2305 | 2305 (-0) | ride time estimated, no official altitude: terrain used |
|  | La Meina | s | 2126 | 2126 (+0) | 2383 | 2383 (+0) | ride time estimated, no official altitude: terrain used |
|  | Prarion (télémixte) | g | 1837 | 1837 (+0) | 2186 | 2186 (+0) | ride time estimated, no official altitude: terrain used |
|  | Tracouet | g | 1391 | 1391 (+0) | 2194 | 2194 (-0) | ride time estimated, no official altitude: terrain used |
|  | Muraz | s | 1940 | 1940 (-0) | 2230 | 2230 (-0) | ride time estimated, no official altitude: terrain used |
|  | Mayens de l'Ours (L'Ours) | g | 1476 | 1476 (+0) | 2122 | 2122 (+0) | ride time estimated, no official altitude: terrain used |
|  | Cheminée | s | 2116 | 2116 (+0) | 2375 | 2375 (-0) | ride time estimated, no official altitude: terrain used |
|  | Piccolo | s | 2073 | 2073 (+0) | 2127 | 2127 (-0) | ride time estimated, no official altitude: terrain used |
|  | La Combyre | s | 1600 | 1600 (-0) | 2121 | 2121 (-0) | ride time estimated, no official altitude: terrain used |
|  | Drus | s | 1973 | 1973 (-0) | 2115 | 2115 (+0) | ride time estimated, no official altitude: terrain used |
|  | Inalpe | s | 2027 | 2027 (-0) | 2122 | 2122 (+0) | ride time estimated, no official altitude: terrain used |
|  | Theytaz 2 | s | 1937 | 1937 (-0) | 2212 | 2212 (+0) | ride time estimated, no official altitude: terrain used |
|  | Bambino 1 & 2 | s | 2104 | 2104 (+0) | 2139 | 2139 (-0) | ride time estimated, no official altitude: terrain used |
|  | Joc | s | 1851 | 1851 (+0) | 2139 | 2139 (+0) | ride time estimated, no official altitude: terrain used |
|  | Alpage | s | 1899 | 1899 (-0) | 2186 | 2186 (+0) | ride time estimated, no official altitude: terrain used |
|  | Dent | s | 2175 | 2175 (+0) | 2257 | 2257 (-0) | ride time estimated, no official altitude: terrain used |
|  | Jean-Pierre | s | 2108 | 2108 (-0) | 2193 | 2193 (+0) | ride time estimated, no official altitude: terrain used |
|  | Vallon ski tow (Petit Vallon) | s | 1852 | 1852 (-0) | 1916 | 1916 (+0) | ride time estimated, no official altitude: terrain used |
|  | Siviez–Plan du Fou | g | 1735 | 1735 (-0) | 2432 | 2432 (+0) | no official altitude: terrain used |
|  | Prarion–Plan du Fou | g | 1843 | 1843 (-0) | 2431 | 2431 (+0) | ride time estimated, no official altitude: terrain used |
|  | Aviation | s | 2142 | 2142 (+0) | 2173 | 2173 (-0) | ride time estimated, no official altitude: terrain used |
|  | La Matze | g | 1864 | 1864 (-0) | 2091 | 2091 (+0) | ride time estimated, no official altitude: terrain used |
|  | Les Chottes (new) | c | 2141 | 2141 (+0) | 2606 | 2606 (+0) | ride time estimated, no official altitude: terrain used |
| 1 | Tortin–Gentianes | g | 2045 | 2045 (+0) | 2885 | 2885 (-0) | ride time estimated, no official altitude: terrain used |
| 2 | Mont-Fort | g | 2886 | 2886 (+0) | 3290 | 3290 (+0) | ride time estimated, no official altitude: terrain used |
| 3 | Jumbo | g | 2262 | 2262 (-0) | 2892 | 2892 (-0) | ride time estimated, no official altitude: terrain used |
| 6 | Gentianes | s | 2818 | 2818 (+0) | 2891 | 2891 (-0) | ride time estimated, no official altitude: terrain used |
| 100 | Le Châble–Verbier | g | 824 | 824 (-0) | 1527 | 1527 (-0) | ride time estimated, no official altitude: terrain used |
| 101 | Médran 4 | g | 1531 | 1531 (-0) | 2190 | 2190 (-0) | ride time estimated, no official altitude: terrain used |
| 102 | Médran 2 | g | 1529 | 1529 (-0) | 2193 | 2193 (-0) | ride time estimated, no official altitude: terrain used |
| 104 | Funispace | g | 2198 | 2198 (-0) | 2720 | 2720 (-0) | ride time estimated, no official altitude: terrain used |
| 106 | Mont-Gelé | g | 2715 | 2715 (-0) | 2975 | 2975 (-0) | ride time estimated, no official altitude: terrain used |
| 107 | Mayentzet | c | 1727 | 1727 (+0) | 2236 | 2236 (+0) | ride time estimated, no official altitude: terrain used |
| 112 | Les Attelas | c | 2225 | 2225 (-0) | 2709 | 2709 (-0) | ride time estimated, no official altitude: terrain used |
| 113 | Chaux-Express | g | 2204 | 2204 (-0) | 2268 | 2268 (+0) | ride time estimated, no official altitude: terrain used |
| 114 | La Chaux 2 | c | 2267 | 2267 (-0) | 2475 | 2475 (+0) | ride time estimated, no official altitude: terrain used |
| 116 | Lac des Vaux 1 | c | 2550 | 2550 (+0) | 2720 | 2720 (+0) | ride time estimated, no official altitude: terrain used |
| 118 | Lac des Vaux 2 | c | 2549 | 2549 (+0) | 2739 | 2739 (+0) | ride time estimated, no official altitude: terrain used |
| 119 | Tortin–Chassoure | g | 2045 | 2045 (+0) | 2740 | 2740 (-0) | ride time estimated, no official altitude: terrain used |
| 201 | La Tzoumaz–Savoleyres (La Tzoumaz) | g | 1528 | 1528 (-0) | 2333 | 2333 (+0) | ride time estimated, no official altitude: terrain used |
| 203 | Les Etablons | c | 1642 | 1642 (-0) | 2127 | 2127 (+0) | ride time estimated, no official altitude: terrain used |
| 204 | Taillay | c | 1911 | 1911 (-0) | 2244 | 2244 (+0) | ride time estimated, no official altitude: terrain used |
| 205 | Le Nord | c | 2026 | 2026 (-0) | 2335 | 2335 (-0) | ride time estimated, no official altitude: terrain used |
| 207 | La Tournelle | c | 2144 | 2144 (-0) | 2359 | 2359 (-0) | ride time estimated, no official altitude: terrain used |
| 208 | Esserts–Planards–Savoleyres | g | 1720 | 1720 (+0) | 2334 | 2334 (-0) | ride time estimated, no official altitude: terrain used |
| 300 | Les Moulins | s | 1493 | 1493 (+0) | 1543 | 1543 (+0) | ride time estimated, no official altitude: terrain used |
| 301 | Télécorde Mayentzet | s | 1728 | 1728 (-0) | 1737 | 1737 (-0) | ride time estimated, no official altitude: terrain used |
| 302 | Le Rouge | s | 1575 | 1575 (+0) | 1749 | 1749 (-0) | ride time estimated, no official altitude: terrain used |
| 303 | Les Esserts | s | 1613 | 1613 (+0) | 1683 | 1683 (-0) | ride time estimated, no official altitude: terrain used |
| 500 | Châble–Bruson | g | 824 | 824 (-0) | 1648 | 1648 (-0) | ride time estimated, no official altitude: terrain used |
| 501 | Moay | s | 1544 | 1544 (+0) | 1702 | 1702 (-0) | ride time estimated, no official altitude: terrain used |
| 502 | La Pasay | c | 1617 | 1617 (+0) | 2152 | 2152 (+0) | ride time estimated, no official altitude: terrain used |
| 503 | Grand-Tsai | s | 2031 | 2031 (-0) | 2240 | 2240 (-0) | ride time estimated, no official altitude: terrain used |

Missing from OSM (not drawn): 202 Tapis Tzoumaz, 304 Tapis Les Esserts, 305 Tapis du Rouge, Baby-Lift Siviez, Tapis du Lac, Tapis Thyon 2000, Vallon 1 conveyor, Vallon 2 conveyor

### Runs

- 497 OSM run ways in the box; 461 kept as run pieces (36 removed as phantoms or duplicates).
- 78 of 107 current official runs matched to OSM; 29 missing from OSM: Chaux (Verbier), FIS - inférieure (Verbier), FIS - intermédiaire (Verbier), Tsarbonné (Verbier), Etablons (La Tzoumaz), Planards (La Tzoumaz), Planards-Carrefour (La Tzoumaz), Route du Marteau (La Tzoumaz), Sud (La Tzoumaz), Taillay (La Tzoumaz), Tournelle (La Tzoumaz), Baby-lift Siviez (Nendaz), Cabane (Nendaz), Gentianes téléski (Nendaz), Greppon Blanc piste de liaison (Nendaz), Inalpe (Nendaz), Matze (Nendaz), Nendaz-Siviez (par bus navette) (Nendaz), Nendaz-Siviez par plan du fou (Nendaz), Patiefray (Nendaz), Siviez (Nendaz), Siviez - Verbier (Via Chassoure) (Nendaz), Siviez - Verbier (via Mont-Fort) (Nendaz), Siviez-Veysonnaz/Thyon (via Greppon blanc) (Nendaz), Tapis roulant Tracouet (Nendaz), Theytaz 1 ( Slow zone) (Nendaz), Thyon 2000 - Siviez (Nendaz), Tracouet - bas de piste (Nendaz), Tracouet - Hte Nendaz par Alpage (Nendaz).
- Named OSM runs not on the official list (kept with OSM colour): Alpage, Altiport, Chassoure - Tortin (sometimes, rarely groomed, only this upper part), Chemin de Chassoure, Chemin de Clambin, Chemin de Daboné, Chemin de Moay, Col, Col Brunet, Creblet, Crêtes, Fun Slope, Greppon Blanc 1&2 sup., Jean Blanc (itineraire), La Pasay, Leytegeon, Medran, Mix, Nord, Plan du Fou - Fontaines - Prarion, Route de Balavaux, Route de Pracondu, Sentier des Lacs, Ski Cross, Slow Vallon, Snowpark, Vallon d'Arbi/Col des Mines.
- Piste length on the map by kind: B 60.1 km, K 15.1 km, P 2.0 km, R 80.0 km, U 41.8 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Piste de l'Ours (Thyon 2000 to Mayens de l'Ours, Veysonnaz) | Veysonnaz | 2300 | — | — | — | 662 | — | — | — | — | not on the map |
| Chassoure-Tortin (Tortin wall) | Verbier | 4300 | — | — | — | 950 | — | — | — | — | not on the map |
| La Jean-Pierre (long) | Nendaz | 3200 | 334 | -89.6% | 328 | 718 | 61 | -91.5% | — | 2169–2107 | outside 5% |
| Tracouet (Nendaz) | Nendaz | 2900 | — | — | — | 799 | — | — | — | — | not on the map |
| Les Gentianes-Tortin | Verbier | 3000 | — | — | — | 900 | — | — | — | — | not on the map |
| Mont-Fort to Siviez (longest run per skiresort) | Verbier/Siviez | 8000 | — | — | — | 1600 | — | — | — | — | not on the map |
| Les Attelas to Verbier (10 km run) | Verbier | 10000 | — | — | — | — | — | — | — | — | not on the map |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Le Dahu | 2265 | 2263 |
| Chez Dany | 1715 | 1714 |
| La Marlénaz | 1890 | 1897 |
| Le Mouton Noir (restaurant) | 2200 | 2199 |
| Le Mouton Noir Self (self-service and crêperie) | 2200 | 2199 |
| Ice Cube | 2200 | 2187 |
| Le Mayentzet | — | 1881 |
| La Marmotte | 1930 | 1938 |
| Le Balcon | 2734 | 2710 |
| Le Flocon | 2734 | 2718 |
| L'Inkontro | 2440 | 2436 |
| Black Tap Craft Burgers & Beer (Col des Gentianes, formerly Les Gentianes) | 2895 | 2893 |
| Igloo du Mont-Fort | 3300 | 3291 |
| Cabane Mont-Fort | 2457 | 2437 |
| La Croix-de-Cœur | 2173 | 2169 |
| Restaurant et Pizzeria de Savoleyres | 2238 | 2340 |
| Chez Simon | 2076 | 2078 |
| Restaurant de la Pasay | 2170 | 2156 |
| La Grange à Tienne Oeudan | 1852 | 1845 |
| Restaurant de la Côt | 1555 | 1567 |
| Restaurant du Plan du Fou | 2400 | 2432 |
| Restaurant de Tracouet | 2200 | 2190 |
| Le Hameau de Tortin | — | 2044 |
| Restaurant Les Chottes | — | 2210 |
| Restaurant Le Mont-Rouge | 2200 | 2123 |
| Restaurant La Combyre | — | 2134 |
| Restaurant Ô Caboulis (Les Caboulis) | — | 1473 |
| Le Carrefour | — | 1758 |
| Chalet Novelly | — | 1859 |
| Restaurant Combatseline | — | 2232 |
| Restaurant La Remointze | — | 1693 |
| La Tétine | — | 1866 |
| Restaurant Le Mayen | — | 1618 |
| Restaurant Magrappé | — | 1356 |
| Tipi (Siviez) | — | 1869 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Verbier | 1797 | 426 | 31 | 46.088, 7.215, 46.103, 7.245 |
| Le Châble | 944 | 427 | 34 | 46.074, 7.205, 46.086, 7.228 |
| La Tzoumaz | 725 | 133 | 10 | 46.138, 7.222, 46.152, 7.242 |
| Bruson | 540 | 122 | 8 | 46.062, 7.212, 46.072, 7.228 |
| Haute-Nendaz | 1714 | 673 | 96 | 46.172, 7.275, 46.187, 7.3 |
| Siviez | 46 | 53 | 13 | 46.13, 7.304, 46.14, 7.326 |
| Veysonnaz | 622 | 258 | 21 | 46.19, 7.33, 46.2, 7.352 |
| Les Collons | 519 | 117 | 11 | 46.175, 7.378, 46.188, 7.395 |
| Thyon 2000 | 42 | 14 | 5 | 46.173, 7.362, 46.182, 7.38 |

### Transport links

2 bus and 0 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 169,721 |
| hm.txt | 406,288 |
| osm_towns.json | 1,064,477 |
| spots.json | 6,898 |
| roads.json | 106,206 |
| patches.json | 116 |
| runs_official.json | 503 |
| lifts_official.json | 33,069 |
| forest.txt | 203,144 |

### Mismatch log

- **hut / altitude** (3)
  - Restaurant et Pizzeria de Savoleyres: published 2238 m, terrain 2340 m at its position
  - Restaurant du Plan du Fou: published 2400 m, terrain 2432 m at its position
  - Restaurant Le Mont-Rouge: published 2200 m, terrain 2123 m at its position
- **hut / not-placed** (3)
  - Cabane des Crêtes: no fixed position (map: false or no lat/lon), left off the map
  - Chalet Carlsberg: no fixed position (map: false or no lat/lon), left off the map
  - Buvette de la Chaux: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (60)
  - Trabanta: no official base/top altitude, terrain heights used
  - Veysonnaz: no official base/top altitude, terrain heights used
  - Le Rouge: no official base/top altitude, terrain heights used
  - Les Attelas: no official base/top altitude, terrain heights used
  - Lac des Vaux 2: no official base/top altitude, terrain heights used
  - Tortin–Chassoure: no official base/top altitude, terrain heights used
  - Tortin (Siviez–Tortin): no official base/top altitude, terrain heights used
  - La Chaux 2: no official base/top altitude, terrain heights used
  - Jumbo: no official base/top altitude, terrain heights used
  - Mont-Fort: no official base/top altitude, terrain heights used
  - Tortin–Gentianes: no official base/top altitude, terrain heights used
  - Le Nord: no official base/top altitude, terrain heights used
  - Taillay: no official base/top altitude, terrain heights used
  - Le Châble–Verbier: no official base/top altitude, terrain heights used
  - Médran 4: no official base/top altitude, terrain heights used
  - Funispace: no official base/top altitude, terrain heights used
  - Chaux-Express: no official base/top altitude, terrain heights used
  - Lac des Vaux 1: no official base/top altitude, terrain heights used
  - Combatseline: no official base/top altitude, terrain heights used
  - Médran 2: no official base/top altitude, terrain heights used
  - La Pasay: no official base/top altitude, terrain heights used
  - Moay: no official base/top altitude, terrain heights used
  - Grand-Tsai: no official base/top altitude, terrain heights used
  - Mont-Gelé: no official base/top altitude, terrain heights used
  - Les Moulins: no official base/top altitude, terrain heights used
  - Les Esserts: no official base/top altitude, terrain heights used
  - La Tournelle: no official base/top altitude, terrain heights used
  - La Tzoumaz–Savoleyres (La Tzoumaz): no official base/top altitude, terrain heights used
  - Greppon Blanc 1 & 2: no official base/top altitude, terrain heights used
  - Les Masses: no official base/top altitude, terrain heights used
  - Etherolla: no official base/top altitude, terrain heights used
  - Tsa: no official base/top altitude, terrain heights used
  - La Meina: no official base/top altitude, terrain heights used
  - Prarion (télémixte): no official base/top altitude, terrain heights used
  - Tracouet: no official base/top altitude, terrain heights used
  - Muraz: no official base/top altitude, terrain heights used
  - Mayens de l'Ours (L'Ours): no official base/top altitude, terrain heights used
  - Cheminée: no official base/top altitude, terrain heights used
  - Piccolo: no official base/top altitude, terrain heights used
  - Les Etablons: no official base/top altitude, terrain heights used
  - La Combyre: no official base/top altitude, terrain heights used
  - Drus: no official base/top altitude, terrain heights used
  - Inalpe: no official base/top altitude, terrain heights used
  - Theytaz 2: no official base/top altitude, terrain heights used
  - Bambino 1 & 2: no official base/top altitude, terrain heights used
  - Joc: no official base/top altitude, terrain heights used
  - Gentianes: no official base/top altitude, terrain heights used
  - Mayentzet: no official base/top altitude, terrain heights used
  - Alpage: no official base/top altitude, terrain heights used
  - Dent: no official base/top altitude, terrain heights used
  - Jean-Pierre: no official base/top altitude, terrain heights used
  - Vallon ski tow (Petit Vallon): no official base/top altitude, terrain heights used
  - Télécorde Mayentzet: no official base/top altitude, terrain heights used
  - Châble–Bruson: no official base/top altitude, terrain heights used
  - Siviez–Plan du Fou: no official base/top altitude, terrain heights used
  - Prarion–Plan du Fou: no official base/top altitude, terrain heights used
  - Aviation: no official base/top altitude, terrain heights used
  - La Matze: no official base/top altitude, terrain heights used
  - Esserts–Planards–Savoleyres: no official base/top altitude, terrain heights used
  - Les Chottes (new): no official base/top altitude, terrain heights used
- **lift / joined** (2)
  - OSM 23154718 + 23153703: one lift line (build.py CHAIN)
  - OSM 1284777345 + 1284777346: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (8)
  - official lift 202 Tapis Tzoumaz has no OSM line: not drawn
  - official lift 304 Tapis Les Esserts has no OSM line: not drawn
  - official lift 305 Tapis du Rouge has no OSM line: not drawn
  - official lift Baby-Lift Siviez has no OSM line: not drawn
  - official lift Tapis du Lac has no OSM line: not drawn
  - official lift Tapis Thyon 2000 has no OSM line: not drawn
  - official lift Vallon 1 conveyor has no OSM line: not drawn
  - official lift Vallon 2 conveyor has no OSM line: not drawn
- **lift / osm-not-official** (9)
  - OSM 23154704 gondola 'Savoleyres' not in the official list: left out
  - OSM 26304232 cable_car 'Dixence-Lac des Dix' not in the official list: left out
  - OSM 29269444 platter 'Greppon Blanc 2' not in the official list: left out
  - OSM 29434201 rope_tow '' not in the official list: left out
  - OSM 49839310 platter 'Bambino 1' not in the official list: left out
  - OSM 117860919 platter 'Téléski de Lourtier' not in the official list: left out
  - OSM 135754700 cable_car 'Téléphérique Riddes - Isérables' not in the official list: left out
  - OSM 239173783 platter 'Tournelle' not in the official list: left out
  - OSM 1357862813 cable_car '' not in the official list: left out
- **lift / skipped** (10)
  - OSM 29118675 magic_carpet  (magic carpet: not drawn)
  - OSM 47001795 magic_carpet  (magic carpet: not drawn)
  - OSM 164816296 magic_carpet Slow Vallon (magic carpet: not drawn)
  - OSM 240523281 magic_carpet Tapis Magique (magic carpet: not drawn)
  - OSM 334436333 magic_carpet  (magic carpet: not drawn)
  - OSM 912543961 magic_carpet  (magic carpet: not drawn)
  - OSM 1029551866 magic_carpet  (magic carpet: not drawn)
  - OSM 1032005525 magic_carpet Slow Vallon (magic carpet: not drawn)
  - OSM 1455910887 magic_carpet The Siviez Magic Carpet (magic carpet: not drawn)
  - OSM 1580239244 magic_carpet  (magic carpet: not drawn)
- **run / area** (5)
  - OSM 31153993 'Les Chottes' sits by a Nendaz lift; official sub-area Veysonnaz used
  - OSM 49837487 'Les Chottes' sits by a Nendaz lift; official sub-area Veysonnaz used
  - OSM 49837796 'Les Chottes' sits by a Nendaz lift; official sub-area Veysonnaz used
  - OSM 683589293 'Vallon d'Arbi' sits by a Verbier lift; official sub-area La Tzoumaz used
  - OSM 911298247 'Vallon d'Arbi' sits by a Verbier lift; official sub-area La Tzoumaz used
- **run / clipped** (4)
  - OSM 28234451 'Grand Tsaï' runs past the terrain box: clipped
  - OSM 28234455 'Sur le Six' runs past the terrain box: clipped
  - OSM 42981923 'Pissevache' runs past the terrain box: clipped
  - OSM 51783733 'Grand Tsaï' runs past the terrain box: clipped
- **run / colour** (9)
  - Moay: OSM B, official R (OSM 28880869)
  - Tsa: OSM B, official R (OSM 49837235)
  - Cœur supérieur: OSM B, official R (OSM 213213219)
  - Gentianes-Tortin: OSM R, official U (OSM 316835946)
  - Gentianes-Tortin: OSM R, official U (OSM 446319375)
  - Trabanta: OSM R, official B (OSM 544535243)
  - Mont-Fort: OSM U, official K (OSM 913302980)
  - Les Masses: OSM K, official R (OSM 1029551865)
  - Les Drus: OSM R, official B (OSM 1155973768)
- **run / fuzzy** (1)
  - OSM 911838598 'Tortin' matched to 'Tortin-Siviez' by name prefix
- **run / group** (1)
  - Lacs (Verbier): drawn as its parts Chassoure - Lacs
- **run / missing-from-osm** (29)
  - Verbier  Chaux (red): on the official list, not in OSM
  - Verbier  FIS - inférieure (black): on the official list, not in OSM
  - Verbier  FIS - intermédiaire (black): on the official list, not in OSM
  - Verbier  Tsarbonné (red): on the official list, not in OSM
  - La Tzoumaz  Etablons (red): on the official list, not in OSM
  - La Tzoumaz  Planards (red): on the official list, not in OSM
  - La Tzoumaz  Planards-Carrefour (blue): on the official list, not in OSM
  - La Tzoumaz  Route du Marteau (blue): on the official list, not in OSM
  - La Tzoumaz  Sud (red): on the official list, not in OSM
  - La Tzoumaz  Taillay (blue): on the official list, not in OSM
  - La Tzoumaz  Tournelle (red): on the official list, not in OSM
  - Nendaz  Baby-lift Siviez (blue): on the official list, not in OSM
  - Nendaz  Cabane (red): on the official list, not in OSM
  - Nendaz  Gentianes téléski (red): on the official list, not in OSM
  - Nendaz  Greppon Blanc piste de liaison (red): on the official list, not in OSM
  - Nendaz  Inalpe (blue): on the official list, not in OSM
  - Nendaz  Matze (red): on the official list, not in OSM
  - Nendaz  Nendaz-Siviez (par bus navette) (None): on the official list, not in OSM
  - Nendaz  Nendaz-Siviez par plan du fou (connection): on the official list, not in OSM
  - Nendaz  Patiefray (red): on the official list, not in OSM
  - Nendaz  Siviez (red): on the official list, not in OSM
  - Nendaz  Siviez - Verbier (Via Chassoure) (connection): on the official list, not in OSM
  - Nendaz  Siviez - Verbier (via Mont-Fort) (connection): on the official list, not in OSM
  - Nendaz  Siviez-Veysonnaz/Thyon (via Greppon blanc) (connection): on the official list, not in OSM
  - Nendaz  Tapis roulant Tracouet (blue): on the official list, not in OSM
  - Nendaz  Theytaz 1 ( Slow zone) (blue): on the official list, not in OSM
  - Nendaz  Thyon 2000 - Siviez (connection): on the official list, not in OSM
  - Nendaz  Tracouet - bas de piste (red): on the official list, not in OSM
  - Nendaz  Tracouet - Hte Nendaz par Alpage (red): on the official list, not in OSM
- **run / osm-not-official** (56)
  - OSM 23153683 'Col' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 23153688 'Col Brunet' (B, Verbier) is not on the official list: kept with OSM colour
  - OSM 23153695 'Col Brunet' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 23154711 'Nord' (B, La Tzoumaz) is not on the official list: kept with OSM colour
  - OSM 23214321 'Medran' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 24448831 'Mix' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 28769744 'Sentier des Lacs' (U, Verbier) is not on the official list: kept with OSM colour
  - OSM 28769745 'Vallon d'Arbi/Col des Mines' (U, Verbier) is not on the official list: kept with OSM colour
  - OSM 28880868 'Chemin de Moay' (B, Bruson) is not on the official list: kept with OSM colour
  - OSM 29272083 'Greppon Blanc 1&2 sup.' (R, Nendaz) is not on the official list: kept with OSM colour
  - OSM 29288692 'Crêtes' (R, Thyon) is not on the official list: kept with OSM colour
  - OSM 40891595 'Altiport' (B, La Tzoumaz) is not on the official list: kept with OSM colour
  - OSM 40892546 'Col' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 49840091 'Greppon Blanc 1&2 sup.' (R, Nendaz) is not on the official list: kept with OSM colour
  - OSM 70451907 'Route de Balavaux' (R, Nendaz) is not on the official list: kept with OSM colour
  - OSM 114439028 'Chemin de Clambin' (U, Verbier) is not on the official list: kept with OSM colour
  - OSM 130309764 'Chemin de Moay' (B, Bruson) is not on the official list: kept with OSM colour
  - OSM 135754697 'Creblet' (U, Verbier) is not on the official list: kept with OSM colour
  - OSM 144003893 'Greppon Blanc 1&2 sup.' (R, Nendaz) is not on the official list: kept with OSM colour
  - OSM 147632057 'Alpage' (R, Nendaz) is not on the official list: kept with OSM colour
  - OSM 225824356 'Chemin de Daboné' (B, Verbier) is not on the official list: kept with OSM colour
  - OSM 255543780 'La Pasay' (R, Bruson) is not on the official list: kept with OSM colour
  - OSM 270064634 'Route de Pracondu' (B, Nendaz) is not on the official list: kept with OSM colour
  - OSM 314117020 'Col Brunet' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 397808978 'Chemin de Daboné' (B, Verbier) is not on the official list: kept with OSM colour
  - OSM 397808979 'Chemin de Daboné' (B, Verbier) is not on the official list: kept with OSM colour
  - OSM 683587711 'Plan du Fou - Fontaines - Prarion' (K, Nendaz) is not on the official list: kept with OSM colour
  - OSM 683589292 'Sentier des Lacs' (U, Verbier) is not on the official list: kept with OSM colour
  - OSM 835512512 'Col Brunet' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 835512513 'Col Brunet' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 910556932 'Fun Slope' (P, La Tzoumaz) is not on the official list: kept with OSM colour
  - OSM 910556933 'Fun Slope' (P, La Tzoumaz) is not on the official list: kept with OSM colour
  - OSM 910556934 'Fun Slope' (P, La Tzoumaz) is not on the official list: kept with OSM colour
  - OSM 911735422 'Ski Cross' (P, Verbier) is not on the official list: kept with OSM colour
  - OSM 912543977 'Route de Balavaux' (R, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1029551869 'Slow Vallon' (B, Thyon) is not on the official list: kept with OSM colour
  - OSM 1055020860 'Chemin de Moay' (B, Bruson) is not on the official list: kept with OSM colour
  - OSM 1055020861 'Chemin de Moay' (B, Bruson) is not on the official list: kept with OSM colour
  - OSM 1155973770 'Slow Vallon' (B, Thyon) is not on the official list: kept with OSM colour
  - OSM 1155973771 'Snowpark' (B, Thyon) is not on the official list: kept with OSM colour
  - OSM 1155973772 'Snowpark' (B, Thyon) is not on the official list: kept with OSM colour
  - OSM 1359636852 'Col Brunet' (R, Verbier) is not on the official list: kept with OSM colour
  - OSM 1361882108 'Chemin de Chassoure' (U, Verbier) is not on the official list: kept with OSM colour
  - OSM 1366026471 'Altiport' (B, La Tzoumaz) is not on the official list: kept with OSM colour
  - OSM 1366032702 'Altiport' (B, La Tzoumaz) is not on the official list: kept with OSM colour
  - OSM 1375779129 'Jean Blanc (itineraire)' (U, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1391597322 'Vallon d'Arbi/Col des Mines' (U, Verbier) is not on the official list: kept with OSM colour
  - OSM 1391597414 'Chassoure - Tortin (sometimes, rarely groomed, only this upper part)' (U, Verbier) is not on the official list: kept with OSM colour
  - OSM 1392884224 'Leytegeon' (U, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1392884241 'Leytegeon' (U, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1396775981 'Leytegeon' (U, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1519056896 'Jean Blanc (itineraire)' (U, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1519056897 'Jean Blanc (itineraire)' (U, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1519056898 'Jean Blanc (itineraire)' (U, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1571169682 'Greppon Blanc 1&2 sup.' (R, Nendaz) is not on the official list: kept with OSM colour
  - OSM 1578280900 'Jean Blanc (itineraire)' (U, Nendaz) is not on the official list: kept with OSM colour
- **run / removed** (36)
  - OSM 55151514 '' 7285 m: unnamed and 7.3 km long (phantom)
  - OSM 267831677 '' 10 m: duplicate of OSM 74118405 'Les Mayens'
  - OSM 1055020861 'Chemin de Moay' 5 m: duplicate of OSM 130309764 'Chemin de Moay'
  - OSM 910556960 '' 7 m: duplicate of OSM 28770272 'Saxon'
  - OSM 1551944417 '' 20 m: duplicate of OSM 544535247 'Trabanta'
  - OSM 910556953 '' 7 m: duplicate of OSM 472051880 ''
  - OSM 910556940 'Vallon d'Arbi' 14 m: duplicate of OSM 149880845 ''
  - OSM 444857199 '' 10 m: duplicate of OSM 40892549 ''
  - OSM 1519056896 'Jean Blanc (itineraire)' 5 m: duplicate of OSM 1578280900 'Jean Blanc (itineraire)'
  - OSM 1396775988 'L'Eteygeon' 46 m: duplicate of OSM 1489155845 'L'Eteygeon'
  - OSM 912693094 'Variante Pracondu' 16 m: duplicate of OSM 912543995 ''
  - OSM 912543998 '' 5 m: duplicate of OSM 314117011 ''
  - OSM 910556933 'Fun Slope' 4 m: duplicate of OSM 910556932 'Fun Slope'
  - OSM 1551944416 '' 14 m: duplicate of OSM 49914652 'Trabanta'
  - OSM 114791272 '' 8 m: duplicate of OSM 239184143 'Fontanet'
  - OSM 1359636852 'Col Brunet' 8 m: duplicate of OSM 911735416 ''
  - OSM 23153657 '' 5 m: duplicate of OSM 23192111 ''
  - OSM 912543956 '' 7 m: duplicate of OSM 263316707 'La Dent'
  - OSM 973258500 '' 12 m: duplicate of OSM 973258502 'Gentianes'
  - OSM 973258503 'Gentianes - La Chaux' 9 m: duplicate of OSM 973258502 'Gentianes'
  - OSM 1410957111 '' 30 m: duplicate of OSM 28234729 'Moay'
  - OSM 1443419403 'Vallon d'Arbi' 7 m: duplicate of OSM 365353889 'Vallon d'Arbi'
  - OSM 1015906058 '' 15 m: duplicate of OSM 209094879 ''
  - OSM 835512513 'Col Brunet' 21 m: duplicate of OSM 314117020 'Col Brunet'
  - OSM 835512512 'Col Brunet' 20 m: duplicate of OSM 314117020 'Col Brunet'
  - OSM 910556956 '' 98 m: duplicate of OSM 910556950 ''
  - OSM 1359845984 'Route des Ruinettes' 7 m: duplicate of OSM 28427815 'Route de Médran'
  - OSM 32887633 'Vallon d'Arbi' 8 m: duplicate of OSM 32887631 'Vallon d'Arbi'
  - OSM 1366032700 '' 20 m: duplicate of OSM 40891598 ''
  - OSM 910556943 '' 31 m: duplicate of OSM 910556959 ''
  - OSM 1488757571 '' 23 m: duplicate of OSM 1488757570 ''
  - OSM 911838591 '' 13 m: duplicate of OSM 1018325503 ''
  - OSM 316835943 '' 18 m: duplicate of OSM 316835946 'Gentianes-Tortin'
  - OSM 316835942 '' 14 m: duplicate of OSM 316835946 'Gentianes-Tortin'
  - OSM 446319341 '' 14 m: duplicate of OSM 316835946 'Gentianes-Tortin'
  - OSM 446319362 '' 14 m: duplicate of OSM 23214319 ''
- **spot / not-placed** (9)
  - Edelweiss Bar
  - Cheersbar
  - The Gallery
  - Cactus Saloon / Le Carnotz'
  - Le NYX Club
  - Yétibar
  - Bar Vague à l'Âme
  - Bar l'Igloo
  - L'Alpin Snack Bar (formerly Le Pub)
<!-- build_region:end -->

## Builder notes (hand-written, Sonnet 5.5, 7-8 Dec 2026)

Everything above the build_region markers is the automatic build report (full 9-village build, 8 Dec 2026).

### Avalanche regions (checked 8 Dec 2026, full data)
Point-in-polygon on the SLF CAAML geojson (`checks/slf_polygon.py <slf.geojson>`) over every lift end, run end, hut and town of data.json:
- CH-4115 Martigny - Verbier: 972 points (Verbier, La Tzoumaz, Mont-Fort, Siviez, Nendaz, Veysonnaz, Thyon).
- CH-4122 Val d'Hérens: 95 points (the Les Collons end).
- CH-4113 Val d'Entremont - Val Ferret: 19 points (La Pasay and Grand-Tsai lifts and runs, the west end of Bruson). Not in the brief; needed.
- CH-4116 Haut Val de Bagnes: no point inside (Mont-Fort summit, Col des Gentianes and Tortin are CH-4115). Not listed.
`region.json` avalanche.regionIds = CH-4115, CH-4122, CH-4113; the script prints nothing unlisted.

### Corrections made after the first look at the full build
- **Siviez was misplaced**: the first estimate (46.1137 N) was 2.4 km south of the drawn Siviez-Plan du Fou gondola base (46.1353 N 7.3158 E, 1735 m). The town label and the village box moved (46 buildings now, was 15).
- **Verbier label** moved halfway to the Médran 4 base (46.0950 N 7.2311 E): the planner joins a town to the nearest lift bottom and the old spot was nearest to Les Moulins (a beginner drag lift on an island), so Verbier could not be routed to or from. Other labels sit 7-430 m from a drawn lift station; Bruson is the village in the middle of the Châble-Bruson gondola line.
- Hut and spot coordinates: one Overpass POI query (`poi_query.py`, cached) matched by name: 35 of 38 huts and 24 of 33 spots now have a position (3 huts picked by hand among same-name places, see MANUAL in prep_research.py). Left off the map: Cabane des Crêtes, Chalet Carlsberg, Buvette de la Chaux (huts) and 9 Nendaz/Veysonnaz spots OSM does not name the same way (Edelweiss Bar, Cheersbar, The Gallery, Cactus Saloon, Le NYX Club, Yétibar, Bar Vague à l'Âme, Bar l'Igloo, L'Alpin Snack Bar): owner can give coordinates.

### Transport decisions
- Source: opentransportdata.swiss GTFS feed 20261205, a typical Tuesday (9 Feb 2027). Season dates for the winter ski buses are not in the feed (confirm).
- `lift_access` has 9 rows on drawn lifts and published stops (Le Châble-Verbier, Châble-Bruson, Médran 4, Esserts-Planards-Savoleyres, La Tzoumaz-Savoleyres, Tracouet, Veysonnaz, Mayens de l'Ours, Trabanta), all `confirm`: matched by position, walking distance not timed.
- roads.json links: Médran 4 - Esserts (shuttle line 2, 540 s) and Veysonnaz - Mayens de l'Ours (PostBus 364, **3900 s = 5 min ride + 60 min average wait**: the feed gives 6-7 trips a day, a gap of about 2 h, so `every_min` is 120 in my transport data; confirm the posted timetable). Verbier - La Tzoumaz is routed with a "ski bus / transfer about 9 min" leg plus the Esserts gondola; Bruson and Le Châble are reached by the gondolas and a walk.
- Fixed in my data: the feed's "first" time falls along lines listed outward from the town, and `places.ride()` wrapped it over 24 h (PostBus 364 read 87300 s). `prep_research.py` lists those lines the other way round (builder_edits note). A shared fix (absolute difference) is in STATUS.md.
- No row for Siviez (the live page names a "Nendaz-Siviez shuttle" that is not in the feed) or Thyon 2000 ("Les Collons, Télémixte aval" is a GTFS station, not a stop on line 373): both confirm.

### Reading the route proofs (verifier notes)
- **Bruson**: the town label (46.0666 N 7.219 E) is 1.4 km from the Châble-Bruson gondola station. The 11-minute Verbier - Bruson proof is the Le Châble gondola plus a walk of about 0.9 mi that is **not timed on a real path** (straight line at walking speed, flagged "off the piste"); bus 252 (Le Châble gare - Bruson, about hourly) would be the other way and is not used by the router.
- **Verbier to Nendaz / Thyon / Siviez / Veysonnaz / Les Collons** goes over the **Chassoure-Tortin itinerary** (an OSM ski route, "yellow" itinerary, rarely groomed, drawn in the map) and so shows "includes black runs" (Col, Chassoure-Tortin, the Siviez side). Whether the marked connection is open on the day is not known from the live page: confirm with Téléverbier.

### Hut hours wording
10 huts have no published hours (Ice Cube, Black Tap, Le Carrefour, Chalet Novelly, Restaurant Combatseline, Restaurant La Remointze, La Tétine, Restaurant Le Mayen, Restaurant Magrappé, Tipi (Siviez)). They now read "Times not published: call ahead." (research `hours` is set by `prep_research.py`, confirm kept); before, the app's own fallback "Opens with the lifts; call ahead." showed, which no source gives.

### Savoleyres / La Tzoumaz close date (conflict, confirm)
Three dates, none settled (`research/area_info.json` conflicts): **18 Apr 2027** operator lift PDF (Savoleyres lifts; slopes closed from 12 Apr, runs only for the connection), **25 Apr 2027** Verbier-Tzoumaz pass validity (area), **11 Apr 2027** agency page quoting Televerbier. The map uses the PDF for the lifts (18 Apr); all three are on the record and marked confirm. Ask Téléverbier.

### Island check (`checks/islands.py`, `checks/islands.txt`, port 8702, clock Fri 15 Jan 2027 09:00 Zurich)
60 drawn lifts; 58 reachable from the hub (bottom of Médran 4) and back. Two are not: **Les Moulins** (beginner drag lift in Verbier village, no connecting run in OSM) and **Grand-Tsai** (Bruson: reachable, but no run leads back from its top to the hub). **All 16 route proofs pass**: Verbier to and from Thyon 2000, Haute-Nendaz, Siviez, La Tzoumaz, Bruson, Le Châble, Veysonnaz and Les Collons (about 1 h 20 to Thyon, 1 h 10 to Haute-Nendaz, 40 min to Siviez, 30 min to La Tzoumaz, 11 min to Le Châble and Bruson). Page errors: none.

### Run drawing notes
- `run_facts.json`: 461 runs, all from swissALTI3D; 7 pieces drawn uphill or flat (Piccolo and 6 unnamed connector pieces, indices 196, 289, 290, 416, 441, 451): short OSM connectors, left as drawn.
- 29 official rows have no OSM run: almost all are not skiable runs (bus shuttle rows, carpets, lift connection routes such as "Siviez - Verbier (via Mont-Fort)", the Tracouet bottom/connection rows); the real runs among them (Chaux, FIS inférieure/intermédiaire, Tsarbonné, Etablons, Planards, Planards-Carrefour, Route du Marteau, Sud, Taillay, Tournelle, Inalpe, Patiefray, Theytaz 1) share a name with a lift or an OSM piste spelled differently; none was guessed. Validation: "La Jean-Pierre (long)" is 334 m on the map against 3200 m official (the OSM line is two short pieces): confirm.

### Sources and attribution
- Lifts, slopes, hours: Téléverbier SA 2026/27 PDF and verbier4vallees.ch; Nendaz and Veysonnaz-Thyon from the operators' own pages (see research/*.json per row).
- Map: OpenStreetMap contributors (ODbL). Terrain: swissALTI3D (swisstopo; run_facts and slope grid), GLO-30 for the map surface. Avalanche: SLF (CC BY 4.0). Transport: opentransportdata.swiss.
- Live: verbier4vallees.ch/en/useful-information/live-information-winter (Téléverbier SA), parsed by `LiveParsers.v4v`; 126 rows on the capture (19 lifts, 107 slopes); fixture and 4 tests in tests/live (commit c1b2954).

### Section 2 checklist (docs/NEXT_PHASE_FIVE_AREAS.md), evidence
Map and terrain
- [x] 3D terrain, Overview/Walk/Follow: page loads with no errors on 8702 (`source/shots/verbier-4-vallees/overview.png`; 3 PNGs in docs/areas-west/screens/verbier-4-vallees/). Terrain 463-3465 m.
- [x] Runs from OSM against the official list: 78 of 107 official rows matched; 461 run pieces; 29 official rows unmatched and listed above, 29 OSM-only names kept with OSM colour (build report). Swiss areas have no run numbers.
- [x] Lifts: 60 drawn of 68 official rows (+3 OSM-only, builder_added/confirm); the 8 not drawn are carpets/baby lifts. Closing time on all 60 (3 builder_added rows use the area default 16:30, confirm). Directions: 0 reversed per the build; no official altitudes for most lifts (terrain used, flagged in the card).
- [x] Run cards: colour, length, drop, gradient (run_facts, swissALTI3D), sun window: `run_card_attelas.png`. No official length for most runs.
- [x] Arrows, route focus, poles, trees, skiers, cabins: shared app code, unchanged.
- [x] Sun and shade at local time (Europe/Zurich in region.json).
Towns
- [x] OSM buildings and streets for all 9 villages: 7,000 buildings (6,949 in the build report), Siviez and Thyon 2000 are small. Procedural chalets: none added by me.
- [~] Roads, bus links: 2 links plus the gondolas and walk edges; Siviez shuttle and Thyon 2000 bus not in the feed (confirm).
Places
- [x] Huts and après: 35 on the map (of 38), hours, phone, après flag, elevation; 3 off the map with no position. [x] Town spots: 24 on the map (of 33), own layer. [x] Search links / card actions: shared code (`hut_card.png`).
Routing and live
- [x] Routing quickest / no blacks / easiest, season dates per sub-area, opening hours: island check and 16 proofs above.
- [x] Live status: adapter `verbier4vallees` (commit c1b2954, parser and name+colour matcher, 4 tests). The trip API's `LIVE_SOURCES` entry is a shared-code request.
- [~] Weather chip: 10 points snapped to stations, model meteoswiss_icon_ch1, all `confirm`; not testable offline (page shows "unavailable").
Everything else
- [x] Ski days: `checks/skiday_lap.mjs` PASS (3 runs: Route de Médran, Attelas, then Combe; stop at Le Flocon).
- [x] GPS box: from region.json box. [x] My places, après check, route home: shared code. [x] Plans/pins: seed `db/seed_verbier_4_vallees.sql` (68 places; 3 upserts; not applied).
- [x] Trip finder: bookingTowns (6 towns, level split from data.json), tripPrice CHF 125 ± 25 (confirm), Booking.com/Airbnb queries. [x] Advanced Plus: slope.json from swissALTI3D, brief `advanced_plus_brief.png`, SLF regions CH-4115/4122/4113. [ ] Offline `sw.js`/iOS bundle: Lead at publish (I do not run publish.py).

### Gaps (owner or later)
- Hours for Muraz, La Meina, La Combyre (OSM-only lifts) not published. Lift altitudes: mostly terrain, no official ones.
- 3 huts and 9 spots without coordinates (names above). 29 official run rows unmatched (above).
- Siviez shuttle and Thyon 2000 bus; PostBus fares; ski-bus season dates.
