# Grandvalira (Pas de la Casa, Grau Roig, Soldeu, El Tarter, Canillo, Encamp): region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 12:18 UTC by `python3 source/pipeline/build_region.py grandvalira` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N42_00_E001_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 40 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 12:09 UTC, OSM data as of 2026-12-07T12:07:48Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 493 × 279 = 137,547 nodes at 40 m over bbox s 42.5 w 1.54 n 42.6 e 1.78.
- Height range 1044–2862 m. `hm.txt` is Uint16 of (h − 1000) × 10, so it covers 1000–7553 m: no clipping.
- Tree cover by height band (WorldCover): 1000: 33%; 1100: 59%; 1200: 63%; 1300: 81%; 1400: 87%; 1500: 79%; 1600: 80%; 1700: 71%; 1800: 70%; 1900: 71%; 2000: 64%; 2100: 50%; 2200: 30%; 2300: 11%; 2400: 2%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%.

### Lifts: official altitudes vs terrain

63 of 74 official lifts drawn from OSM. 13 of 14 stations are within ±15 m of the official altitude; 1 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 40 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Soldeu gondola | g | 1818 | 1825 (+7) | 2258 | 2262 (+4) | ride time estimated |
|  | Canillo | g | 1548 | 1543 (-5) | 2065 | 2048 (-17) | top off > 15 m, ride time estimated |
|  | Solana TSD6 | c | 2120 | 2120 (+0) | 2465 | 2465 (+0) | ride time estimated, no official altitude: terrain used |
|  | Tosa Espiolets | c | 2076 | 2076 (-0) | 2462 | 2462 (+0) | ride time estimated, no official altitude: terrain used |
|  | Llosada TSD6 | c | 2071 | 2071 (+0) | 2553 | 2553 (-0) | ride time estimated, no official altitude: terrain used |
|  | Assaladors | c | 2274 | 2274 (-0) | 2550 | 2550 (-0) | ride time estimated, no official altitude: terrain used |
|  | Solanelles | c | 2274 | 2274 (-0) | 2499 | 2499 (-0) | ride time estimated, no official altitude: terrain used |
|  | Soldeu TSD6 | c | 1818 | 1818 (-0) | 2261 | 2261 (-0) | ride time estimated, no official altitude: terrain used |
|  | Bassots | s | 2254 | 2254 (-0) | 2268 | 2268 (-0) | ride time estimated, no official altitude: terrain used |
|  | Llac del Cubil TSF4 | c | 2265 | 2265 (+0) | 2464 | 2464 (+0) | ride time estimated, no official altitude: terrain used |
|  | Cubil | c | 2108 | 2108 (+0) | 2455 | 2455 (-0) | ride time estimated, no official altitude: terrain used |
|  | Coma Blanca | c | 2110 | 2110 (-0) | 2381 | 2381 (-0) | ride time estimated, no official altitude: terrain used |
|  | Pic Blanc | c | 2107 | 2107 (-0) | 2623 | 2623 (-0) | ride time estimated, no official altitude: terrain used |
|  | Pla de les Pedres Soldeu | c | 2121 | 2121 (-0) | 2494 | 2494 (+0) | ride time estimated, no official altitude: terrain used |
|  | Pla de les Pedres Encamp | c | 1960 | 1967 (+7) | 2500 | 2508 (+8) | ride time estimated |
|  | Escola | s | 2246 | 2246 (-0) | 2274 | 2274 (-0) | ride time estimated, no official altitude: terrain used |
|  | Tarter TC10 | g | 1675 | 1676 (+1) | 2080 | 2085 (+5) | ride time estimated |
|  | Tarter TSD4 | c | 1698 | 1698 (-0) | 2129 | 2129 (-0) | ride time estimated, no official altitude: terrain used |
|  | Enradort | c | 2265 | 2265 (-0) | 2446 | 2446 (+0) | ride time estimated, no official altitude: terrain used |
|  | Portella | c | 1977 | 1977 (-0) | 2453 | 2453 (+0) | ride time estimated, no official altitude: terrain used |
|  | Júnior Canillo | c | 1975 | 1975 (-0) | 2041 | 2041 (+0) | ride time estimated, no official altitude: terrain used |
|  | Llosada TK | s | 2381 | 2381 (-0) | 2552 | 2552 (-0) | ride time estimated, no official altitude: terrain used |
|  | Clots | c | 2383 | 2383 (-0) | 2453 | 2453 (-0) | ride time estimated, no official altitude: terrain used |
|  | Colibrí | c | 2385 | 2385 (+0) | 2503 | 2503 (-0) | ride time estimated, no official altitude: terrain used |
|  | Espiolets TK | s | 2208 | 2208 (-0) | 2272 | 2272 (+0) | ride time estimated, no official altitude: terrain used |
|  | Font Roges | s | 2077 | 2077 (+0) | 2332 | 2332 (-0) | ride time estimated, no official altitude: terrain used |
|  | Pi de Migdia | c | 2036 | 2036 (-0) | 2146 | 2146 (+0) | ride time estimated, no official altitude: terrain used |
|  | Riba TSF2 | c | 2037 | 2037 (+0) | 2080 | 2080 (+0) | ride time estimated, no official altitude: terrain used |
|  | Funicamp 1 | g | 1330 | 1327 (-3) | 2090 | 2091 (+1) | ride time estimated |
|  | Solana TSF4 | c | 2117 | 2117 (+0) | 2275 | 2275 (-0) | ride time estimated, no official altitude: terrain used |
|  | Pas de la Casa | c | 2114 | 2114 (+0) | 2529 | 2529 (+0) | ride time estimated, no official altitude: terrain used |
|  | Font Negre | c | 2122 | 2122 (+0) | 2599 | 2599 (+0) | ride time estimated, no official altitude: terrain used |
|  | Coma III | s | 2382 | 2382 (+0) | 2465 | 2465 (-0) | ride time estimated, no official altitude: terrain used |
|  | Les Antenes | c | 2121 | 2121 (+0) | 2520 | 2520 (+0) | ride time estimated, no official altitude: terrain used |
|  | Montmalús | s | 2153 | 2153 (-0) | 2386 | 2386 (+0) | ride time estimated, no official altitude: terrain used |
|  | Clot | s | 2150 | 2150 (-0) | 2180 | 2180 (-0) | ride time estimated, no official altitude: terrain used |
|  | Xavi | c | 2109 | 2109 (-0) | 2187 | 2187 (+0) | ride time estimated, no official altitude: terrain used |
|  | Costa Rodona | c | 2221 | 2221 (+0) | 2530 | 2530 (-0) | ride time estimated, no official altitude: terrain used |
|  | Coll dels Isards | c | 2148 | 2148 (-0) | 2293 | 2293 (-0) | ride time estimated, no official altitude: terrain used |
|  | Encampadana | s | 2421 | 2421 (-0) | 2484 | 2484 (-0) | ride time estimated, no official altitude: terrain used |
|  | Llac del Cubil TK | s | 2264 | 2264 (-0) | 2462 | 2462 (+0) | ride time estimated, no official altitude: terrain used |
|  | Solana TLC | s | 2125 | 2125 (-0) | 2126 | 2126 (-0) | ride time estimated, no official altitude: terrain used |
|  | Pessons | s | 2106 | 2106 (-0) | 2130 | 2130 (-0) | ride time estimated, no official altitude: terrain used |
|  | Forn | s | 2027 | 2027 (+0) | 2043 | 2043 (-0) | ride time estimated, no official altitude: terrain used |
|  | Riba TK | s | 2046 | 2046 (-0) | 2072 | 2072 (-0) | ride time estimated, no official altitude: terrain used |
|  | Peretol | s | 1934 | 1934 (+0) | 1961 | 1961 (+0) | ride time estimated, no official altitude: terrain used |
|  | Pessons II | s | 2103 | 2103 (+0) | 2127 | 2127 (+0) | ride time estimated, no official altitude: terrain used |
|  | Cortals | s | 2488 | 2488 (+0) | 2498 | 2498 (-0) | ride time estimated, no official altitude: terrain used |
|  | Cortals II | s | 2457 | 2457 (-0) | 2488 | 2488 (-0) | ride time estimated, no official altitude: terrain used |
|  | Planell de la Font | c | 2068 | 2068 (-0) | 2329 | 2329 (-0) | ride time estimated, no official altitude: terrain used |
|  | Els Pioners | g | 2114 | 2114 (-0) | 2144 | 2147 (+3) | ride time estimated |
|  | Pic Negre | s | 2272 | 2272 (-0) | 2464 | 2464 (-0) | ride time estimated, no official altitude: terrain used |
|  | Cortals III | s | 2385 | 2385 (-0) | 2459 | 2459 (+0) | ride time estimated, no official altitude: terrain used |
|  | Moretó | s | 2109 | 2109 (+0) | 2132 | 2132 (-0) | ride time estimated, no official altitude: terrain used |
|  | Valira | s | 2038 | 2038 (-0) | 2078 | 2078 (+0) | ride time estimated, no official altitude: terrain used |
|  | Gall de Bosc TK | s | 2246 | 2246 (+0) | 2266 | 2266 (-0) | ride time estimated, no official altitude: terrain used |
|  | Riberal I | s | 2528 | 2528 (+0) | 2533 | 2533 (+0) | ride time estimated, no official altitude: terrain used |
|  | Gall de Bosc TLC | s | 2236 | 2236 (+0) | 2240 | 2240 (+0) | ride time estimated, no official altitude: terrain used |
|  | Les Abelletes TK | s | 2156 | 2156 (+0) | 2173 | 2173 (+0) | ride time estimated, no official altitude: terrain used |
|  | Bordes | s | 1950 | 1950 (+0) | 1976 | 1976 (-0) | ride time estimated, no official altitude: terrain used |
|  | Seig | c | 2212 | 2212 (+0) | 2481 | 2481 (-0) | ride time estimated, no official altitude: terrain used |
|  | Refugi | s | 2064 | 2064 (+0) | 2072 | 2072 (+0) | ride time estimated, no official altitude: terrain used |
|  | Funicamp 2 | g | 2090 | 2091 (+1) | 2502 | 2505 (+3) | ride time estimated |

Missing from OSM (not drawn): Jardí Forn, Tubbing, Escola Riba, Jardí Riba, Estany, Jardí Espiolets, Eslàlom, Espiolets TLC, Jardí, Les Abelletes Tapís, Riberal II

### Runs

- 283 OSM run ways in the box; 274 kept as run pieces (9 removed as phantoms or duplicates).
- 123 of 142 current official runs matched to OSM; 19 missing from OSM: Cortals I (Encamp), Cortals II (Encamp), Escola (Canillo), Jardí Forn (Canillo), Jardí Riba (El Tarter), Riba I (El Tarter), Riba II (El Tarter), Bassots (Soldeu), Escola I (Soldeu), Escola Soldeu (Soldeu), Espiolets (Soldeu), Estany (Soldeu), Jardí Espiolets (Soldeu), Variant Duc (Soldeu), Pinet (Soldeu), La Cova (Soldeu), Pessons (Grau Roig), Abelletes (Pas de la Casa), Jardí de neu (Pas de la Casa).
- Named OSM runs not on the official list (kept with OSM colour): Acces PDP, Access Avet, Access Eslalom, Accés Gall de Bosc, Amateur, Boardercross Tubs, Canaro, Canaro 2, Circuit Infantil Bababoom Circus, Fagina, Forest Cross, Forest Pas, Kid's Forest, Mon(t) Magic, Snowpark El Tarter, Snowpark Xavi, Sunset Park Peretol, Union, Variant Ós, Yokai.
- Piste length on the map by kind: B 77.4 km, G 10.9 km, K 18.9 km, P 4.6 km, R 52.2 km, U 3.9 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Gall de Bosc | Soldeu | — | 7598 | — | 7989 | — | 875 | — | — | 2551–1676 | no length_m and no drop_m |
| Gaig | Canillo | 1300 | 1148 | -11.7% | 1064 | 465 | 424 | -8.8% | — | 2447–2022 | outside 5% |
| Avet | Soldeu | — | 1526 | — | 1445 | — | 448 | — | — | 2263–1815 | no length_m and no drop_m |
| Aliga | El Tarter | — | 2978 | — | 2864 | — | 767 | — | — | 2463–1696 | no length_m and no drop_m |
| Camí dels Pessons | Grau Roig | — | 1440 | — | 1426 | — | 181 | — | — | 2453–2272 | no length_m and no drop_m |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Racó de Solanelles | — | 2504 |
| Colibri | — | 2500 |
| Llac de Cubil | — | 2264 |
| Borda 1957 / Snack Bar 1960 | — | 1967 |
| Roc de les Bruixes | — | 2042 |
| La Cuina del Forn (Xiri El Forn and self-service) | — | 2048 |
| Snowclub El Tarter | — | 2085 |
| L'Abarset | — | 1676 |
| Wine & Meat Bar by Jean Leon | 2250 | 2258 |
| La Cabana d'Espiolets Self-Service | — | 2260 |
| Frankfurt Gourmet Soldeu (Xiri Frankfurt Espiolets) | — | 2263 |
| Refugi del Llac de Pessons | 2350 | 2303 |
| Braseria Piolet | — | 2149 |
| Vodka Bar | — | 2153 |
| Self-Service Cubil | — | 2112 |
| Abelletes La Plage Blanche | — | 2147 |
| CBbC Costa Rodona (restaurant and Brugal terrace) | — | 2221 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Encamp | 658 | 457 | 49 | 42.527, 1.568, 42.546, 1.6 |
| Canillo | 390 | 246 | 43 | 42.557, 1.588, 42.575, 1.617 |
| El Tarter | 254 | 209 | 31 | 42.57, 1.633, 42.592, 1.662 |
| Soldeu | 106 | 109 | 16 | 42.566, 1.654, 42.586, 1.686 |
| Grau Roig | 12 | 26 | 8 | 42.524, 1.69, 42.54, 1.712 |
| Pas de la Casa | 204 | 233 | 20 | 42.534, 1.716, 42.551, 1.746 |

### Transport links

6 bus and 0 walk links between lift bottom stations (roads.json). 13 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 125,424 |
| hm.txt | 366,792 |
| osm_towns.json | 397,210 |
| spots.json | 7,988 |
| roads.json | 58,603 |
| patches.json | 4,587 |
| runs_official.json | 312 |
| lifts_official.json | 29,628 |
| forest.txt | 183,396 |

### Mismatch log

- **hut / altitude** (1)
  - Refugi del Llac de Pessons: published 2350 m, terrain 2303 m at its position
- **hut / not-placed** (20)
  - Solanelles Self-Service: no fixed position (map: false or no lat/lon), left off the map
  - My Corner (Funicamp): no fixed position (map: false or no lat/lon), left off the map
  - Pla de les Pedres Bar & Terrace: no fixed position (map: false or no lat/lon), left off the map
  - L'Arrosseria Pi de Migdia: no fixed position (map: false or no lat/lon), left off the map
  - Self-Service Pi de Migdia: no fixed position (map: false or no lat/lon), left off the map
  - La Trattoria: no fixed position (map: false or no lat/lon), left off the map
  - Burgers & Drinks (Snowclub terrace): no fixed position (map: false or no lat/lon), left off the map
  - Cafe de l'Obac: no fixed position (map: false or no lat/lon), left off the map
  - Vermuteria Petroni: no fixed position (map: false or no lat/lon), left off the map
  - Nomad Food Ratrac: no fixed position (map: false or no lat/lon), left off the map
  - 3 Estanys Pizzeria-Trattoria: no fixed position (map: false or no lat/lon), left off the map
  - My Corner (Grau Roig): no fixed position (map: false or no lat/lon), left off the map
  - Vacanal by Nandu Jubany (Coma III): no fixed position (map: false or no lat/lon), left off the map
  - Bulthaup Grau Roig (dinners): no fixed position (map: false or no lat/lon), left off the map
  - Terrace La Suculenta: no fixed position (map: false or no lat/lon), left off the map
  - Pulka: no fixed position (map: false or no lat/lon), left off the map
  - Hotel Iglu restaurant: no fixed position (map: false or no lat/lon), left off the map
  - Coll Blanc (KSB restaurant): no fixed position (map: false or no lat/lon), left off the map
  - Self-Service Costa Rodona: no fixed position (map: false or no lat/lon), left off the map
  - Terraza San Miguel de Pas de la Casa: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (56)
  - Solana TSD6: no official base/top altitude, terrain heights used
  - Tosa Espiolets: no official base/top altitude, terrain heights used
  - Llosada TSD6: no official base/top altitude, terrain heights used
  - Assaladors: no official base/top altitude, terrain heights used
  - Solanelles: no official base/top altitude, terrain heights used
  - Soldeu TSD6: no official base/top altitude, terrain heights used
  - Bassots: no official base/top altitude, terrain heights used
  - Llac del Cubil TSF4: no official base/top altitude, terrain heights used
  - Cubil: no official base/top altitude, terrain heights used
  - Coma Blanca: no official base/top altitude, terrain heights used
  - Pic Blanc: no official base/top altitude, terrain heights used
  - Pla de les Pedres Soldeu: no official base/top altitude, terrain heights used
  - Escola: no official base/top altitude, terrain heights used
  - Tarter TSD4: no official base/top altitude, terrain heights used
  - Enradort: no official base/top altitude, terrain heights used
  - Portella: no official base/top altitude, terrain heights used
  - Júnior Canillo: no official base/top altitude, terrain heights used
  - Llosada TK: no official base/top altitude, terrain heights used
  - Clots: no official base/top altitude, terrain heights used
  - Colibrí: no official base/top altitude, terrain heights used
  - Espiolets TK: no official base/top altitude, terrain heights used
  - Font Roges: no official base/top altitude, terrain heights used
  - Pi de Migdia: no official base/top altitude, terrain heights used
  - Riba TSF2: no official base/top altitude, terrain heights used
  - Solana TSF4: no official base/top altitude, terrain heights used
  - Pas de la Casa: no official base/top altitude, terrain heights used
  - Font Negre: no official base/top altitude, terrain heights used
  - Coma III: no official base/top altitude, terrain heights used
  - Les Antenes: no official base/top altitude, terrain heights used
  - Montmalús: no official base/top altitude, terrain heights used
  - Clot: no official base/top altitude, terrain heights used
  - Xavi: no official base/top altitude, terrain heights used
  - Costa Rodona: no official base/top altitude, terrain heights used
  - Coll dels Isards: no official base/top altitude, terrain heights used
  - Encampadana: no official base/top altitude, terrain heights used
  - Llac del Cubil TK: no official base/top altitude, terrain heights used
  - Solana TLC: no official base/top altitude, terrain heights used
  - Pessons: no official base/top altitude, terrain heights used
  - Forn: no official base/top altitude, terrain heights used
  - Riba TK: no official base/top altitude, terrain heights used
  - Peretol: no official base/top altitude, terrain heights used
  - Pessons II: no official base/top altitude, terrain heights used
  - Cortals: no official base/top altitude, terrain heights used
  - Cortals II: no official base/top altitude, terrain heights used
  - Planell de la Font: no official base/top altitude, terrain heights used
  - Pic Negre: no official base/top altitude, terrain heights used
  - Cortals III: no official base/top altitude, terrain heights used
  - Moretó: no official base/top altitude, terrain heights used
  - Valira: no official base/top altitude, terrain heights used
  - Gall de Bosc TK: no official base/top altitude, terrain heights used
  - Riberal I: no official base/top altitude, terrain heights used
  - Gall de Bosc TLC: no official base/top altitude, terrain heights used
  - Les Abelletes TK: no official base/top altitude, terrain heights used
  - Bordes: no official base/top altitude, terrain heights used
  - Seig: no official base/top altitude, terrain heights used
  - Refugi: no official base/top altitude, terrain heights used
- **lift / missing-from-osm** (11)
  - official lift Jardí Forn has no OSM line: not drawn
  - official lift Tubbing has no OSM line: not drawn
  - official lift Escola Riba has no OSM line: not drawn
  - official lift Jardí Riba has no OSM line: not drawn
  - official lift Estany has no OSM line: not drawn
  - official lift Jardí Espiolets has no OSM line: not drawn
  - official lift Eslàlom has no OSM line: not drawn
  - official lift Espiolets TLC has no OSM line: not drawn
  - official lift Jardí has no OSM line: not drawn
  - official lift Les Abelletes Tapís has no OSM line: not drawn
  - official lift Riberal II has no OSM line: not drawn
- **lift / osm-not-official** (7)
  - OSM 48928234 platter 'TK Bosc' not in the official list: left out
  - OSM 88216631 chair_lift 'Dôme de la Mine' not in the official list: left out
  - OSM 361307158 rope_tow 'Canaro' not in the official list: left out
  - OSM 361512690 rope_tow 'Canaro 2' not in the official list: left out
  - OSM 627107062 rope_tow '' not in the official list: left out
  - OSM 749009669 drag_lift 'TK Pic Negre' not in the official list: left out
  - OSM 758157002 rope_tow '' not in the official list: left out
- **lift / skipped** (9)
  - OSM 261570609 magic_carpet Tapís Tubbing (magic carpet: not drawn)
  - OSM 261570612 magic_carpet Tapís Jardí Forn (magic carpet: not drawn)
  - OSM 261573057 magic_carpet Tapís Escola Riba (magic carpet: not drawn)
  - OSM 261573292 magic_carpet Tapís Jardí Riba (magic carpet: not drawn)
  - OSM 261576607 magic_carpet Tapis Espiolets (magic carpet: not drawn)
  - OSM 261581917 magic_carpet Tapís Jardí (magic carpet: not drawn)
  - OSM 261583307 magic_carpet Tapis Les Abelletes (magic carpet: not drawn)
  - OSM 261583308 magic_carpet Tapis Les Abelletes (magic carpet: not drawn)
  - OSM 816758671 magic_carpet  (magic carpet: not drawn)
- **run / area** (18)
  - OSM 48957254 'Pala Nova' sits by a Pas de la Casa lift; official sub-area Grau Roig used
  - OSM 48969498 'Guineu' sits by a Soldeu lift; official sub-area El Tarter used
  - OSM 52163716 'Oreneta' sits by a Soldeu lift; official sub-area El Tarter used
  - OSM 52163719 'Teixo' sits by a Soldeu lift; official sub-area El Tarter used
  - OSM 52163743 'Acces Miquel' sits by a Soldeu lift; official sub-area El Tarter used
  - OSM 52171937 'Llebre' sits by a El Tarter lift; official sub-area Soldeu used
  - OSM 52172914 'Cabirol' sits by a El Tarter lift; official sub-area Soldeu used
  - OSM 52172918 'Cortalets' sits by a Soldeu lift; official sub-area Encamp used
  - OSM 143299086 'Gall de Bosc' sits by a El Tarter lift; official sub-area Soldeu used
  - OSM 143428584 'Riberal' sits by a Pas de la Casa lift; official sub-area Grau Roig used
  - OSM 143428586 'Tamarro' sits by a Pas de la Casa lift; official sub-area El Tarter used
  - OSM 143736262 'Gavatxa' sits by a Grau Roig lift; official sub-area Pas de la Casa used
  - OSM 261574998 'Falco' sits by a El Tarter lift; official sub-area Soldeu used
  - OSM 386911083 'Isard' sits by a Canillo lift; official sub-area El Tarter used
  - OSM 759011161 'Fugida II' sits by a Encamp lift; official sub-area Grau Roig used
  - OSM 759889259 'Taupes' sits by a Grau Roig lift; official sub-area Pas de la Casa used
  - OSM 1266823267 'Pardal' sits by a El Tarter lift; official sub-area Soldeu used
  - OSM 1450957137 'Fugida III' sits by a Encamp lift; official sub-area Grau Roig used
- **run / clipped** (4)
  - OSM 88535172 'La Mine' runs past the terrain box: clipped
  - OSM 1122964911 'Le Fliper' runs past the terrain box: clipped
  - OSM 1122964912 'La Corniche' runs past the terrain box: clipped
  - OSM 1122964914 'La Combe' runs past the terrain box: clipped
- **run / colour** (8)
  - Tamarro: OSM K, official R (OSM 143428586)
  - FIS: OSM R, official K (OSM 758397024)
  - Jardí de neu: OSM B, official G (OSM 759097654)
  - Jardí de neu: OSM B, official G (OSM 759097655)
  - Pala Nova: OSM B, official R (OSM 759097658)
  - Isard: OSM B, official R (OSM 760473309)
  - Tamarro: OSM B, official R (OSM 777540256)
  - Pardal: OSM B, official R (OSM 1266823267)
- **run / missing-from-osm** (19)
  - Encamp  Cortals I (green): on the official list, not in OSM
  - Encamp  Cortals II (green): on the official list, not in OSM
  - Canillo  Escola (green): on the official list, not in OSM
  - Canillo  Jardí Forn (green): on the official list, not in OSM
  - El Tarter  Jardí Riba (green): on the official list, not in OSM
  - El Tarter  Riba I (green): on the official list, not in OSM
  - El Tarter  Riba II (green): on the official list, not in OSM
  - Soldeu  Bassots (green): on the official list, not in OSM
  - Soldeu  Escola I (green): on the official list, not in OSM
  - Soldeu  Escola Soldeu (green): on the official list, not in OSM
  - Soldeu  Espiolets (green): on the official list, not in OSM
  - Soldeu  Estany (green): on the official list, not in OSM
  - Soldeu  Jardí Espiolets (green): on the official list, not in OSM
  - Soldeu  Variant Duc (blue): on the official list, not in OSM
  - Soldeu  Pinet (red): on the official list, not in OSM
  - Soldeu  La Cova (black): on the official list, not in OSM
  - Grau Roig  Pessons (green): on the official list, not in OSM
  - Pas de la Casa  Abelletes (green): on the official list, not in OSM
  - Pas de la Casa  Jardí de neu (green): on the official list, not in OSM
- **run / named** (31)
  - OSM 48957250 'Cami de Pessons' is 'Camí dels Pessons' (patches.json nameRuns: OSM "Cami de Pessons" / "Camí de Pessons", three ways)
  - OSM 48969499 'Miquel' is 'Miquel Baró' (patches.json nameRuns: OSM "Miquel")
  - OSM 48979057 'La Concordia' is 'Concòrdia' (patches.json nameRuns: OSM "La Concordia")
  - OSM 52163691 'Pla de les Pedres - Andorre' is 'Pla de les Pedres' (patches.json nameRuns: OSM "Pla de les Pedres - Andorre")
  - OSM 52163705 'Tamarro (El Tarter)' is 'Tamarro' (patches.json nameRuns: OSM "Tamarro (El Tarter)")
  - OSM 52171946 'Pi di Migdia' is 'Pi de Migdia' (patches.json nameRuns: OSM "Pi di Migdia" (typo), five ways)
  - OSM 261570614 'Forn' is 'Forn I' (patches.json nameRuns: OSM has two ways named "Forn" (this one and 758157007); which is Forn I and which Forn II …)
  - OSM 758157007 'Forn' is 'Forn II' (patches.json nameRuns: second OSM "Forn" way, judgement (see Forn I))
  - OSM 758397020 'Pista Port' is 'Port' (patches.json nameRuns: OSM "Pista Port", two ways)
  - OSM 758397021 'Estadi Francesc Vialdomat' is 'Estadi Francesc Viladomat' (patches.json nameRuns: OSM "Estadi Francesc Vialdomat" (typo))
  - OSM 758768523 'Pista Escola' is 'Escola' (patches.json nameRuns: OSM "Pista Escola", five ways, Pas de la Casa)
  - OSM 758768525 'Pista Escola' is 'Escola' (patches.json nameRuns: OSM "Pista Escola", five ways, Pas de la Casa)
  - OSM 758768528 'Pista Escola' is 'Escola' (patches.json nameRuns: OSM "Pista Escola", five ways, Pas de la Casa)
  - OSM 758768531 'Pista Escola' is 'Escola' (patches.json nameRuns: OSM "Pista Escola", five ways, Pas de la Casa)
  - OSM 758795068 'Bordes I' is 'Bordes 1' (patches.json nameRuns: OSM "Bordes I")
  - OSM 758795069 'Bordes II' is 'Bordes 2' (patches.json nameRuns: OSM "Bordes II")
  - OSM 758799371 'Pista Escola' is 'Escola' (patches.json nameRuns: OSM "Pista Escola", five ways, Pas de la Casa)
  - OSM 759011156 'Cami de Pessons' is 'Camí dels Pessons' (patches.json nameRuns: OSM "Cami de Pessons" / "Camí de Pessons", three ways)
  - OSM 759097654 'Jardi Grau Roig' is 'Jardí de neu' (patches.json nameRuns: OSM "Jardi Grau Roig" (the snow garden at Grau Roig), six short ways)
  - OSM 759097655 'Jardi Grau Roig' is 'Jardí de neu' (patches.json nameRuns: OSM "Jardi Grau Roig" (the snow garden at Grau Roig), six short ways)
  - OSM 759551030 'Jardi Grau Roig' is 'Jardí de neu' (patches.json nameRuns: OSM "Jardi Grau Roig" (the snow garden at Grau Roig), six short ways)
  - OSM 759551031 'Jardi Grau Roig' is 'Jardí de neu' (patches.json nameRuns: OSM "Jardi Grau Roig" (the snow garden at Grau Roig), six short ways)
  - OSM 759551032 'Jardi Grau Roig' is 'Jardí de neu' (patches.json nameRuns: OSM "Jardi Grau Roig" (the snow garden at Grau Roig), six short ways)
  - OSM 759551033 'Jardi Grau Roig' is 'Jardí de neu' (patches.json nameRuns: OSM "Jardi Grau Roig" (the snow garden at Grau Roig), six short ways)
  - OSM 760570888 'Pi di Migdia' is 'Pi de Migdia' (patches.json nameRuns: OSM "Pi di Migdia" (typo), five ways)
  - OSM 760899858 'Obac Solana' is 'Obac de la Solana' (patches.json nameRuns: OSM "Obac Solana")
  - OSM 777540255 'Pi di Migdia' is 'Pi de Migdia' (patches.json nameRuns: OSM "Pi di Migdia" (typo), five ways)
  - OSM 777540256 'Tamarro (El Tarter)' is 'Tamarro' (patches.json nameRuns: OSM "Tamarro (El Tarter)")
  - OSM 779303231 'Pista Port' is 'Port' (patches.json nameRuns: OSM "Pista Port", two ways)
  - OSM 1266823268 'Pi di Migdia' is 'Pi de Migdia' (patches.json nameRuns: OSM "Pi di Migdia" (typo), five ways)
  - OSM 1291516915 'Pi di Migdia' is 'Pi de Migdia' (patches.json nameRuns: OSM "Pi di Migdia" (typo), five ways)
- **run / osm-not-official** (33)
  - OSM 52172907 'Fagina' (U, Soldeu) is not on the official list: kept with OSM colour
  - OSM 88535172 'La Mine' (B, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 88535182 'Les Baillettes' (R, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 152802162 'Accés Gall de Bosc' (B, El Tarter) is not on the official list: kept with OSM colour
  - OSM 361307157 'Canaro' (G, Soldeu) is not on the official list: kept with OSM colour
  - OSM 361512739 'Canaro 2' (G, Soldeu) is not on the official list: kept with OSM colour
  - OSM 476972624 'Sunset Park Peretol' (P, Peretol) is not on the official list: kept with OSM colour
  - OSM 627105211 'Variant Ós' (B, Soldeu) is not on the official list: kept with OSM colour
  - OSM 721756951 'Amateur' (U, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 721756952 'Union' (U, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 749599550 'Forest Pas' (G, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 753695729 'Snowpark El Tarter' (P, El Tarter) is not on the official list: kept with OSM colour
  - OSM 758302039 'Kid's Forest' (G, Grau Roig) is not on the official list: kept with OSM colour
  - OSM 758577826 'Forest Cross' (P, Grau Roig) is not on the official list: kept with OSM colour
  - OSM 758795070 'Acces PDP' (B, Peretol) is not on the official list: kept with OSM colour
  - OSM 759011153 'Boardercross Tubs' (B, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 759018817 'Yokai' (R, Soldeu) is not on the official list: kept with OSM colour
  - OSM 759019917 'Snowpark El Tarter' (P, El Tarter) is not on the official list: kept with OSM colour
  - OSM 759019918 'Snowpark El Tarter' (P, El Tarter) is not on the official list: kept with OSM colour
  - OSM 759038520 'Snowpark El Tarter' (P, El Tarter) is not on the official list: kept with OSM colour
  - OSM 759551590 'Snowpark Xavi' (P, Grau Roig) is not on the official list: kept with OSM colour
  - OSM 759891152 'Snowpark Xavi' (P, Grau Roig) is not on the official list: kept with OSM colour
  - OSM 760134123 'Access Avet' (K, Soldeu) is not on the official list: kept with OSM colour
  - OSM 760134125 'Access Eslalom' (K, Soldeu) is not on the official list: kept with OSM colour
  - OSM 760531660 'Mon(t) Magic' (B, Canillo) is not on the official list: kept with OSM colour
  - OSM 1122964910 'La Panoramique' (G, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 1122964911 'Le Fliper' (G, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 1122964912 'La Corniche' (R, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 1122964914 'La Combe' (R, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 1122964915 'Le CIrque' (K, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 1122964916 'Martin Bonis' (K, Pas de la Casa) is not on the official list: kept with OSM colour
  - OSM 1266823271 'Circuit Infantil Bababoom Circus' (G, El Tarter) is not on the official list: kept with OSM colour
  - OSM 1266823272 'Circuit Infantil Bababoom Circus' (G, El Tarter) is not on the official list: kept with OSM colour
- **run / removed** (9)
  - OSM 88535172 'La Mine' 1307 m: French side (L'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list
  - OSM 88535182 'Les Baillettes' 1027 m: French side (L'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list
  - OSM 1122964910 'La Panoramique' 1465 m: French side (L'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list
  - OSM 1122964911 'Le Fliper' 326 m: French side (L'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list
  - OSM 1122964912 'La Corniche' 174 m: French side (L'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list
  - OSM 1122964914 'La Combe' 1035 m: French side (L'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list
  - OSM 1122964915 'Le CIrque' 419 m: French side (L'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list
  - OSM 1122964916 'Martin Bonis' 501 m: French side (L'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list
  - OSM 271426250 '' 107 m: duplicate of OSM 1059267193 'Obaga'
- **spot / not-placed** (41)
  - Fat Albert's
  - Bar Sport (Sport Hotel)
  - Bar Village (Sport Hotel Village)
  - Sol i Neu Lounge
  - Lounge Bar Moët & Chandon Terrace (Park Piolets)
  - Hotel Piolets Soldeu Centre bar
  - Snow Club Soldeu by The Ungly Glüh Wein
  - Pussy Cat
  - Don Giovanni Soldeu
  - Kao Soldeu
  - La Cort de Popaire
  - Les Tables de l'Ours
  - Bar Hotel del Tarter
  - Cafeteria Hotel Nordic
  - Hotel Restaurant Llop Gris
  - Foc i Lloc
  - Restaurant Àliga
  - Trattoria Sant Pietro
  - Burger Brothers El Tarter
  - Bar Cafeteria Hotel Font d'Argent Canillo
  - Cafeteria Hotel Ski Plaza
  - Creperia l'Iguana
  - Borda Major
  - La Cuineta
  - Bar Vali-Pas
  - El Parc
  - Duffy's Lounge
  - Hotel Iglu bar
  - Burger Brothers Grau Roig
  - Restaurant La Marmita (Hotel Grau Roig)
  - Dubliner
  - The Red Lion
  - La Perla Negra
  - Bilbord Nightclub
  - Club Mojito
  - Cheers
  - Bar Restaurant L'Oregon
  - Off Piste Bar Snack Restaurant
  - Bar Record
  - Restaurant l'Husky
  - Ginos Pizzeria
- **town / gap** (1)
  - Grau Roig: only 12 OSM buildings in its box
<!-- build_region:end -->
