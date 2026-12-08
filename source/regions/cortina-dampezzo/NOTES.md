# Cortina d'Ampezzo (Tofana, Faloria–Cristallo, Cinque Torri–Lagazuoi, Col Gallina): region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 08 Dec 2026 04:53 UTC by `python3 source/pipeline/build_region.py cortina-dampezzo` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N46_00_E011_00_DEM, Copernicus_DSM_COG_10_N46_00_E012_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 40 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-08 04:43 UTC, OSM data as of 2026-12-08T04:42:26Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 451 × 315 = 142,065 nodes at 40 m over bbox s 46.482 w 11.99 n 46.595 e 12.225.
- Height range 1016–3195 m. `hm.txt` is Uint16 of (h − 900) × 10, so it covers 900–7453 m: no clipping.
- Tree cover by height band (WorldCover): 1000: 80%; 1100: 67%; 1200: 60%; 1300: 77%; 1400: 86%; 1500: 82%; 1600: 85%; 1700: 86%; 1800: 80%; 1900: 74%; 2000: 54%; 2100: 25%; 2200: 4%; 2300: 0%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%.
- Fast load (`build.json` fastLoad): 15,325 of 35,325 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 80 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 40 m heights.

### Lifts: official altitudes vs terrain

27 of 27 official lifts drawn from OSM. 43 of 50 stations are within ±15 m of the official altitude; 6 lifts have a station further off. 1 drawn the wrong way in OSM (flipped). Terrain = the 40 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
| 1 | Falzarego – Lagazuoi | g | 2105 | 2106 (+1) | 2740 | 2688 (-52) | top off > 15 m, ride time estimated |
| 2 | Falzarego | c | 2054 | 2053 (-1) | 2172 | 2163 (-9) | ride time estimated |
| 3 | Col Gallina | s | 2159 | 2156 (-3) | 2311 | 2302 (-9) | ride time estimated |
| 4 | 5 Torri | c | 1876 | 1881 (+5) | 2254 | 2248 (-6) | ride time estimated |
| 5 | Averau | c | 2183 | 2179 (-4) | 2424 | 2420 (-4) | ride time estimated |
| 7 | Fedare | c | 2003 | 2001 (-2) | 2423 | 2418 (-5) | ride time estimated |
| 8 | Croda Negra | c | 2244 | 2244 (+0) | 2423 | 2418 (-5) | ride time estimated |
| 14 | Olimpia | c | 1467 | 1457 (-10) | 1676 | 1660 (-16) | top off > 15 m, ride time estimated |
| 15 | Lacedel – Socrepes | g | 1334 | 1337 (+3) | 1558 | 1561 (+3) | ride time estimated |
| 16 | Baby Socrepes | c | 1334 | 1346 (+12) | 1368 | 1377 (+9) | ride time estimated |
| 19 | Tofana Express | c | 1475 | 1494 (+19) | 1753 | 1770 (+17) | base off > 15 m, top off > 15 m, ride time estimated |
| 21 | Piè Tofana – Duca d'Aosta | c | 1665 | 1668 (+3) | 2092 | 2086 (-6) | ride time estimated |
| 22 | Duca d'Aosta – Pomedes | c | 2093 | 2088 (-5) | 2305 | 2295 (-10) | ride time estimated |
| 25 | Cortina – Col Drusciè | g | 1215 | 1213 (-2) | 1769 | 1768 (-1) | ride time estimated |
| 26 | Col Drusciè – Ra Valles | g | 1770 | 1768 (-2) | 2463 | 2465 (+2) | ride time estimated |
| 27 | Ra Valles – Cima Tofana | g | 2470 | 2460 (-10) | 3192 | 3105 (-87) | top off > 15 m, ride time estimated |
| 28 | Pian Ra Valles – Bus Tofana | c | 2211 | 2202 (-9) | 2750 | 2733 (-17) | top off > 15 m, ride time estimated |
| 29 | Cacciatori | c | 2456 | 2450 (-6) | 2612 | 2602 (-10) | ride time estimated |
| 51 | Faloria | g | 1226 | 1223 (-3) | 2120 | 2114 (-6) | ride time estimated |
| 52 | Tondi di Faloria | s | 2121 | 2122 (+1) | 2255 | 2248 (-7) | ride time estimated |
| 54 | Vitelli | c | 2019 | 2018 (-1) | 2359 | 2344 (-15) | top off > 15 m, ride time estimated |
| 55 | Rio Gere – Pian de Ra Bigontina | c | 1690 | 1695 (+5) | 1756 | 1751 (-5) | reversed in OSM, ride time estimated |
| 56 | Pian de Ra Bigontina | c | 1746 | 1754 (+8) | 2059 | 2060 (+1) | ride time estimated |
| 57 | Rio Gere – Son Forca | c | 1691 | 1689 (-2) | 2224 | 2226 (+2) | ride time estimated |
| 59 | Padeon | c | 2009 | 2008 (-1) | 2217 | 2209 (-8) | ride time estimated |
| 85 | Cortina Skyline 1 (Son dei Prade – Cianzopè) | g | 1637 | 1643 (+6) | 1732 | 1732 (-0) | ride time estimated, no official altitude: terrain used |
| 86 | Cortina Skyline 2 (Cianzopè – Bai de Dones) | g | 1732 | 1732 (-0) | 1879 | 1884 (+5) | ride time estimated, no official altitude: terrain used |

### Runs

- 147 OSM run ways in the box; 137 kept as run pieces (10 removed as phantoms or duplicates).
- 61 of 62 current official runs matched to OSM; 1 missing from OSM: Stries (Tofana–Socrepes–Pocol).
- Named OSM runs not on the official list (kept with OSM colour): Colfiere – Cortina (ski way), Duca d'Aosta - Vertigine - Canalone, Faloria - Cortina, Gebirgsjäger - Grande Guerra CCW, Gebirgsjäger - Grande Guerra CW, Pista di Collegamento, Raccordo Col Taron, Valon - Duca d'Aosta.
- Piste length on the map by kind: B 35.0 km, G 0.5 km, K 9.0 km, R 38.2 km, U 9.1 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Olimpia delle Tofane (women's downhill, Olympic 2026 / World Cup) | Tofana–Socrepes–Pocol | 2560 | — | — | — | 760 | — | — | — | — | not on the map |
| Armentarola (Lagazuoi to Alta Badia) | Cinque Torri–Falzarego–Lagazuoi | 7500 | — | — | — | 1130 | — | — | — | — | not on the map |
| Lagazuoi | Cinque Torri–Falzarego–Lagazuoi | 3500 | 2295 | -34.4% | 2208 | 600 | 561 | -6.4% | — | 2669–2107 | outside 5% |
| Forcella Rossa | Tofana–Socrepes–Pocol | 2102 | 2062 | -1.9% | 1936 | 646 | 607 | -6.0% | — | 2311–1704 | outside 5% |
| Vitelli Alta | Cristallo–Faloria–Mietres | 1169 | 1141 | -2.4% | 1232 | 316 | 322 | +1.8% | — | 2344–2022 | within 5% |
| Bus de Tofana to Freccia nel Cielo base (full Tofana descent) | Tofana–Socrepes–Pocol |  | — | — | — | 1650 | — | — | — | — | not on the map |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Rifugio Averau | 2413 | 2412 |
| Rifugio Scoiattoli | — | 2250 |
| Rifugio Lagazuoi | 2752 | 2687 |
| Rifugio Col Gallina | 2055 | 2057 |
| Ristorante Col Drusciè (Col Drusciè 1778) | 1778 | 1770 |
| Rifugio Duca d'Aosta | — | 2094 |
| Rifugio Pomedes | 2200 | 2265 |
| Capanna Ra Valles | — | 2474 |
| Cima Tofana (summit restaurant) | — | 3111 |
| Baita Piè Tofana | 1700 | 1663 |
| Ristorante El Camineto | — | 1571 |
| Rifugio Socrepes | — | 1491 |
| Rifugio El Sorei | — | 1455 |
| Baita Resch | — | 1633 |
| Rifugio Faloria | 2123 | 2117 |
| Rifugio Capanna Tondi | 2300 | 2325 |
| Ristorante Rio Gere | — | 1689 |
| Rifugio Son Forca | 2235 | 2212 |
| Rifugio Mietres | 1710 | 1690 |
| Baita Bai de Dones | — | 1881 |
| Ristorante da Strobel (Grill da Strobel) | — | 2058 |
| Rifugio Fedare | — | 1990 |
| Rifugio Cinque Torri | — | 2136 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Cortina d'Ampezzo | 2882 | 669 | 56 | 46.525, 12.115, 46.552, 12.16 |
| Pocol | 50 | 15 | 3 | 46.519, 12.098, 46.529, 12.12 |
| Passo Falzarego | 18 | 53 | 5 | 46.515, 12.0, 46.523, 12.02 |

### Transport links

12 bus and 3 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 77,957 |
| hm.txt | 378,840 |
| osm_towns.json | 429,991 |
| spots.json | 5,425 |
| roads.json | 35,108 |
| patches.json | 1,435 |
| runs_official.json | 1,502 |
| lifts_official.json | 9,814 |
| forest.txt | 189,420 |

### Mismatch log

- **hut / altitude** (3)
  - Rifugio Lagazuoi: published 2752 m, terrain 2687 m at its position
  - Rifugio Pomedes: published 2200 m, terrain 2265 m at its position
  - Baita Piè Tofana: published 1700 m, terrain 1663 m at its position
- **hut / not-placed** (9)
  - Ristorante Col Taron: no fixed position (map: false or no lat/lon), left off the map
  - Chalet Ria de Saco: no fixed position (map: false or no lat/lon), left off the map
  - Chalet Tofane: no fixed position (map: false or no lat/lon), left off the map
  - Baita Il Cervo: no fixed position (map: false or no lat/lon), left off the map
  - Ciasa Vervei: no fixed position (map: false or no lat/lon), left off the map
  - Masi Wine Bar: no fixed position (map: false or no lat/lon), left off the map
  - Ski Bar Vitelli: no fixed position (map: false or no lat/lon), left off the map
  - Pista Bar Pian de Ra Bigontina: no fixed position (map: false or no lat/lon), left off the map
  - Bar Bazar: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (2)
  - Cortina Skyline 1 (Son dei Prade – Cianzopè): no official base/top altitude, terrain heights used
  - Cortina Skyline 2 (Cianzopè – Bai de Dones): no official base/top altitude, terrain heights used
- **lift / joined** (1)
  - OSM 26780550 + 1547744398: one lift line (build.py CHAIN)
- **lift / osm-not-official** (2)
  - OSM 909087147 platter '' not in the official list: left out
  - OSM 909087150 chair_lift 'Col Tondo' not in the official list: left out
- **lift / skipped** (1)
  - OSM 852327797 magic_carpet  (magic carpet: not drawn)
- **run / area** (6)
  - OSM 32126938 'Collegamento Falzarego - Col Gallina' sits by a Cinque Torri–Falzarego–Lagazuoi lift; official sub-area Col Gallina used
  - OSM 32127095 'Limedes' sits by a Col Gallina lift; official sub-area Cinque Torri–Falzarego–Lagazuoi used
  - OSM 32127216 'Falzarego' sits by a Col Gallina lift; official sub-area Cinque Torri–Falzarego–Lagazuoi used
  - OSM 49436055 'Collegamento Col Gallina - Bai de Dones' sits by a Cinque Torri–Falzarego–Lagazuoi lift; official sub-area Col Gallina used
  - OSM 850618476 'Collegamento Lagazuoi - Col Gallina' sits by a Cinque Torri–Falzarego–Lagazuoi lift; official sub-area Col Gallina used
  - OSM 923006233 'Falzarego' sits by a Col Gallina lift; official sub-area Cinque Torri–Falzarego–Lagazuoi used
- **run / clipped** (1)
  - OSM 42690956 'Armentarola' runs past the terrain box: clipped
- **run / colour** (14)
  - Limedes: OSM B, official R (OSM 32127095)
  - Cacciatori (lower): OSM B, official R (OSM 49358896)
  - Limedes: OSM B, official R (OSM 49436048)
  - Limedes: OSM B, official R (OSM 49436052)
  - Tondi Normale: OSM B, official R (OSM 150557318)
  - Campo Scuola Socrepes (baby slope): OSM B, official G (OSM 242948010)
  - Campo Scuola Socrepes (baby slope): OSM B, official G (OSM 243086800)
  - Raccordo Piè Tofana: OSM R, official B (OSM 243675196)
  - Faloria Normale: OSM B, official R (OSM 295883802)
  - Limedes: OSM B, official R (OSM 850618475)
  - Collegamento Col Gallina–Lagazuoi (ski route): OSM B, official R (OSM 850618476)
  - 5 Torri: OSM B, official R (OSM 909088241)
  - Potor: OSM R, official B (OSM 1249130660)
  - Tondi Normale: OSM B, official R (OSM 1498999098)
- **run / fuzzy** (1)
  - OSM 909088241 'Cinque' matched to '5 Torri' by name prefix
- **run / missing-from-osm** (1)
  - Tofana–Socrepes–Pocol 44 Stries (blue): on the official list, not in OSM
- **run / osm-not-official** (16)
  - OSM 32127061 'Gebirgsjäger - Grande Guerra CCW' (B, Cinque Torri–Falzarego–Lagazuoi) is not on the official list: kept with OSM colour
  - OSM 32212850 'Gebirgsjäger - Grande Guerra CW' (B, Cinque Torri–Falzarego–Lagazuoi) is not on the official list: kept with OSM colour
  - OSM 32212853 'Gebirgsjäger - Grande Guerra CCW' (B, Cinque Torri–Falzarego–Lagazuoi) is not on the official list: kept with OSM colour
  - OSM 49358888 'Pista di Collegamento' (B, Cinque Torri–Falzarego–Lagazuoi) is not on the official list: kept with OSM colour
  - OSM 99343073 'Colfiere – Cortina (ski way)' (B, Tofana–Socrepes–Pocol) is not on the official list: kept with OSM colour
  - OSM 242955384 'Pista di Collegamento' (R, Tofana–Socrepes–Pocol) is not on the official list: kept with OSM colour
  - OSM 729943734 'Faloria - Cortina' (U, Cristallo–Faloria–Mietres) is not on the official list: kept with OSM colour
  - OSM 767865776 'Colfiere – Cortina (ski way)' (B, Tofana–Socrepes–Pocol) is not on the official list: kept with OSM colour
  - OSM 773159886 'Valon - Duca d'Aosta' (R, Tofana–Socrepes–Pocol) is not on the official list: kept with OSM colour
  - OSM 850619614 'Gebirgsjäger - Grande Guerra CW' (B, Cinque Torri–Falzarego–Lagazuoi) is not on the official list: kept with OSM colour
  - OSM 852283151 'Raccordo Col Taron' (B, Tofana–Socrepes–Pocol) is not on the official list: kept with OSM colour
  - OSM 900787868 'Gebirgsjäger - Grande Guerra CW' (B, Cinque Torri–Falzarego–Lagazuoi) is not on the official list: kept with OSM colour
  - OSM 909120044 'Quattro' (B, Cristallo–Faloria–Mietres) is not on the official list: kept with OSM colour
  - OSM 923006234 'Gebirgsjäger - Grande Guerra CCW' (B, Col Gallina) is not on the official list: kept with OSM colour
  - OSM 924137987 'Uno' (R, Cristallo–Faloria–Mietres) is not on the official list: kept with OSM colour
  - OSM 1498981923 'Duca d'Aosta - Vertigine - Canalone' (R, Tofana–Socrepes–Pocol) is not on the official list: kept with OSM colour
- **run / removed** (10)
  - OSM 909087148 '' 238 m: piste of the OSM Col Tondo platter, not on any official list
  - OSM 909088241 'Cinque' 813 m: a short chain of OSM pistes (Uno, Quattro, Cinque) with the Col Tondo chair and platter at Cortina town: none is on the official lists or in the Open Data Hub: not part of the network
  - OSM 909120044 'Quattro' 1489 m: same chain as Cinque (Col Tondo): not on any official list
  - OSM 924137987 'Uno' 1089 m: same chain as Cinque (Col Tondo): not on any official list
  - OSM 1054635831 '' 17 m: duplicate of OSM 1239282295 ''
  - OSM 1321604403 'Bus Tofana' 37 m: duplicate of OSM 851571520 'Bus de Tofana'
  - OSM 243086800 'Campo scuola' 12 m: duplicate of OSM 242948010 'Campo Scuola Socrepes (baby slope)'
  - OSM 1017119155 '' 40 m: duplicate of OSM 211504807 'Labirinti'
  - OSM 1498999099 '' 74 m: duplicate of OSM 295883802 'Faloria Normale'
  - OSM 243675201 '' 29 m: duplicate of OSM 1574969657 ''
- **run / renamed** (3)
  - OSM 99343073 'Taiarezze' shown as 'Colfiere – Cortina (ski way)' (patches.json renameRuns)
  - OSM 295883802 'Faloriai Normale' shown as 'Faloria Normale' (patches.json renameRuns)
  - OSM 767865776 'Taiarezze' shown as 'Colfiere – Cortina (ski way)' (patches.json renameRuns)
- **spot / not-placed** (17)
  - Enoteca Villa Sandi
  - Enoteca Cortina
  - Bar Pasticceria Lovat
  - Ristorante Vip Club
  - Hierbas Cortina
  - Bar de la Poste (Hotel de la Poste)
  - Faro Cocktail Bar
  - Enoteca Baita Fraina
  - LP 26 Prosciutteria
  - Birreria Hacker Pschorr
  - Ristorante Cortina
  - Ristorante Il Posticino (Hotel de la Poste)
  - Ristorante Savoy (Grand Hotel Savoia)
  - Ristorante Ancora
  - Hosteria Largo Poste
  - Chalet Tofane
  - Pista Bar Pian de ra Bigontina
- **town / gap** (1)
  - Passo Falzarego: only 18 OSM buildings in its box
<!-- build_region:end -->
