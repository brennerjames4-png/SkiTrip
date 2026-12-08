# Cortina d'Ampezzo (Tofana, Faloria–Cristallo, Cinque Torri–Lagazuoi, Col Gallina): region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 08 Dec 2026 04:56 UTC by `python3 source/pipeline/build_region.py cortina-dampezzo` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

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
| lifts_official.json | 9,846 |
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

## Builder notes (Area Builder F, round 1, 8 Dec 2026)

### Scope and decisions
- **In:** Tofana–Socrepes–Pocol (Freccia nel Cielo, Pocol, Socrepes, Col Druscie, the Cima Tofana cable car), Cristallo–Faloria–Mietres (Faloria, Vitelli, Rio Gere–Son Forca, Padeon), Cinque Torri–Passo Falzarego–Lagazuoi (incl. Averau, Fedare, Croda Negra), Col Gallina, the Cortina Skyline and the valley practice and baby lifts. Four `areas` and four `subAreas` (one per sector; the Dolomiti Superski number of each sector is in `research/lifts_official.json`).
- **A9 decision, Passo Giau:** included, because the Averau, Fedare and Croda Negra lifts are in OSM, are linked to the 5 Torri chair and carry the Open Data Hub sector 82 tag. There is no Giau village or bus line in scope.
- **Out:** Misurina–Col de Varda (ODH sector 101), San Vito di Cadore (56) and Auronzo (57): 8 official lifts kept aside as `lifts_out_of_scope` in `research/lifts_official.json` with the reason. Their live records are skipped in the adapter (`skipPids`).
- **Armentarola:** the run from Lagazuoi to Alta Badia (7500 m, 1130 m drop) leaves the area. It is drawn clipped at the box edge (OSM pieces, 189 vertices inside IT-32-BZ-19) and noted as a run that leaves the area; the Sella Ronda link is a note only. Taxi price and bus back are not published in the research: `confirm`.
- **Colours:** Italian scheme (`difficulty: "it"`), OSM `novice` maps to blue. Official colours (Cortina Marketing ski map, PDF, Dec 2024, read by eye) override OSM per piece; where the map and dolomiti.it disagree the map is used and the run is `confirm`.
- **Names:** the Cortina OSM spellings differ from the official list (Olympia, Cinque Torri, "Bus Tofana", Canalini 1/2): `osm_names` in `research/runs_official.json`. 4 OSM runs of the Col Tondo chair and platter at Cortina town (OSM 909088241, 909120044, 924137987, 909087148) are removed in `patches.json` (not on any official list; owner question). Two OSM ways called "Taiarezze" (an Auronzo run name, ref 96) are renamed "Colfiere – Cortina (ski way)" because they join Colfiere to the Freccia nel Cielo base. "Faloriai Normale" typo renamed.
- **Freccia nel Cielo** is one official lift (ODH 1_228, no. 25) drawn as two OSM ways: `CHAIN = {26780550: [1547744398]}` in `build.py` (top was 322 m off with one way).
- **Cortina Skyline:** OSM draws two gondola sections (Son dei Prade–Cianzopè, Cianzopè–Bai de Dones, ways 1004286463 and 1004286464); ODH has one record (1_793997110) whose two coordinates both lie at Bai de Dones. Split into two official rows (85 and 86, same `live_id`); middle-station altitude comes from the terrain.
- **rideDown (ASSUMPTION, `confirm`):** set on both Skyline sections (the link between the Tofana and Cinque Torri sectors must carry skiers both ways) and on the Ra Valles – Cima Tofana cable car (no marked piste leaves the 3192 m top station, so the cable car must carry skiers down; found because 2 of the first 33 route checks failed from that top). Neither is read on an operator page. Without them the routes from the Cima Tofana top and from the Tofana to the Cinque Torri sector cannot be found.
- **Season:** region 27 Nov 2026 to 2 May 2027; Tofana 4 Dec to 5 Apr; Faloria 5 Dec to 2 May (the end is the ODH schedule only); Cinque Torri–Falzarego–Lagazuoi 27 Nov to 2 May (staged); Col Gallina 27 Nov to 2 May. 13 lifts have no published winter schedule (`confirm`).
- **tripPrice** 249 +-60 EUR per person a night, 4-star double, one source (Voyage Prive, Christmas week 24 to 27 Dec 2026): peak week, so it overstates an ordinary week. `confirm`, owner may replace.

### Build numbers
- Box: s 46.482, w 11.990, n 46.595, e 12.225; grid 451 x 315 at 40 m; terrain 1016 to 3195 m; `hBase` 900.
- Lifts: 27 drawn of 27 in scope (8 out of scope); 43 of 50 stations within 15 m, 1 reversed (build report above).
- Runs: 62 official in scope (63 rows, 1 `likely_obsolete`), 61 matched to OSM, 1 not in OSM (Stries); 137 run pieces; named map length 83.3 km (B 39, R 44, K 11, G 1, U 5 by the area summary), drawn 91.8 km by colour (B 35.0, G 0.5, K 9.0, R 38.2, U 9.1).
- **Size vs about 120 km:** the 120 km is the marketing figure for the whole Cortina Skiworld (5 areas, over 70 runs, 35 lifts) which includes the Misurina, San Vito and Auronzo sectors left out here. One source sums its colours to 91.8 km for 84 runs and 35 lifts; this map draws exactly 91.8 km (shorter because of the 8 out-of-scope lifts, the unmatched Stries and the clipped Armentarola). Official lengths exist only for 12 of the 62 runs (22.6 km), so the numbers are the OSM line lengths.
- Huts: 23 of 32 placed from OSM by name (9 unplaced in `research/huts.json`); spots: 17 of 34 (17 unplaced). Places in the seed: 43 (23 huts, 17 spots, 3 towns).
- Terrain: GLO-30 (Copernicus DEM, 30 m) for `hm.txt`, `run_facts.json` (`method` GLO-30) and `slope.json`; run facts are marked approximate in the app; attribution is in the help small print (`dataNotes`).
- Network: `checks/graph_gaps.py` finds ONE component (4857 vertices, 137 runs, 27 lifts): nothing is cut off on the map.
- Roads: 7 bus lines (S31, S32, S33, S34, S37, S38, Cortina Express), 12 bus links and 3 walk links in `roads.json`, 8 `lift_access` groups.

### Avalanche
- Sources `aineva` (IT-34-BL-02 main, IT-34-BL-01 for Fedare, Croda Negra, Col Gallina, Averau) and `euregio` (IT-32-BZ-19). `validate_multi` clean: each region id belongs to exactly one listed source; the app credits both.
- Proof: `checks/avalanche_proof.py` and `.txt`, point in polygon on the EAWS micro-region polygons (IT-34 and IT-32-BZ geojson from regions.avalanches.org, passed as arguments). All 27 lift end stations fall in IT-34-BL-02 (48) or IT-34-BL-01 (6); **no lift station is in IT-32-BZ-19; only the Armentarola run (189 vertices) is.** Closest approach of any lift vertex to another region is 38 m (Averau, in BL-01), so BL-01 is needed for the Nuvolau side.
- Consequence for the owner: if Euregio has no current bulletin for BZ-19 the app shows "No current avalanche bulletin" for that part and withholds the rest of the Advanced Plus brief (checked in the dev brief: only the March Euregio bulletin exists in the repo fixtures). Option: drop IT-32-BZ-19 and the Armentarola vertices, then only AINEVA applies. Owner question below.
- Fixture `tests/conditions/fixtures/cortina-dampezzo-calm.json`: the unchanged AINEVA bulletin of 6 Dec 2026 (IT-34-BL-01..04 in one bulletin) plus the unchanged Euregio bulletin of 9 Mar 2026 (the only real one covering IT-32-BZ-19 in the repo). A current-season Euregio file for BZ-19 is needed for a clean Advanced Plus screenshot.

### Live status (Open Data Hub, CC0)
- Adapter `odhdss` on `aust/shared` (`/Users/jamesbrenner/building/skitrip planner/.worktrees/aust-shared`, **SHA 826f9c4**): `live_parsers.js` parser, `status.js` adapter, `tests/live/cortina-dampezzo.test.mjs` with two real fixtures. Reusable by region id: `live.regionIds` (here `["1"]`), `skipPids` (101, 56, 57), `skipIds` (1_219, a duplicate record). Matching is by id (`1_<odh id>` = `live_id` in data.json); two sections with the same id (the Skyline) both receive the status.
- The ODH importer updates every few hours and "open" means open today. **Polling decision:** the trip API read entry fetches the feed and caches it for 10 minutes; a shorter period gains nothing. The owner confirms at the joint Check.
- Sella Ronda's `region.json` already names `odhdss` with no `regionIds`: when the adapter is merged it would read region 1 (Cortina's records) for Sella too. Sella needs its own `regionIds` and skip lists before that merge (see STATUS).

### Routing (checks/route_check.py, Fri 15 Jan 2027 11:30 Rome clock, result in `checks/route_check_result.txt`)
- 33 of 33 routes found, no page errors. Key journeys: Cortina d'Ampezzo to Top of 5 Torri 1 h 09 (bus S33 to Pocol, Olimpia, Skyline 1 and 2, 5 Torri chair); back from the 5 Torri top 53 min; Cortina to Top of Faloria 11 min, back 55 min; Cortina to Top of Ra Valles – Cima Tofana 44 min, back 41 min; Cortina to Pocol 31 min; Cortina to Passo Falzarego 1 h 46, back 1 h 06; every sector top (Rio Gere, Padeon, Vitelli, Averau, Fedare, Croda Negra, Falzarego, Col Gallina) is reached from Cortina and returns.
- The S37 ski bus (Cortina, Socrepes, Pocol, Cinque Torri, Col Gallina, Passo Falzarego) runs once a day; the ride time of the link is the difference of the stop times plus half the headway (1440 min), about 12 h, so the router never chooses it; trips use the Skyline instead. Router limit: bus links carry no time of day.
- First run of the check failed 2 of 33 (Cima Tofana top to Cortina and to 5 Torri): fixed by `rideDown` on the summit cable car (above).
- **Olimpia delle Tofane** (2560 m, 760 m drop, `confirm`, validation row "not on the map"): the model has the Stratofana Olimpica Schuss (487 m) and the Stratofana Olimpica (1637 m) in sequence: 2124 m long (17% under), top 2229 m, bottom 1565 m, 664 m drop (13% under). The bottom matches the official finish at Pocol (1565 m); the OSM line starts about 96 m below the official start (around the Pomedes top, 2305 m). Not forced.

### Ski-day lap (checks/skiday_lap.mjs)
Faloria cable car, Faloria Normale (60), walk to the Cortina – Col Druscie gondola, ride it, Col Druscie B (40), 40 min at the Faloria valley station. PASS: 2 lifts, 2 runs ("Faloria Normale (60)", "Col Druscié B (40)"), vertical 673 m, a town segment of 58 min.

### Screenshots (iPhone 390x844, fixed clock 15 Jan 2027 12:30 Rome, `?region=cortina-dampezzo&dev=1`, harness pinned to port 8701 by a scratch copy of `shot.py`)
Looked at each: **overview** (all four sectors, labels Cortina d'Ampezzo and Passo Falzarego, purple lifts, black/blue/red runs, orange ski routes; camera set to tx -300, tz 700, rPhone 41000); **run card** "51 Forcella Rossa": black, difficult, Tofana–Socrepes–Pocol, 1.3 mi (official), about 1,988 ft drop, gradient 31% average and 85% steepest "(approximate)", in sun; **hut card** Rifugio Averau: 7,917 ft, hours "Winter season 'early December to Easter' (own site, approximate); no daily hours.", `unconfirmed` tags, phone; **Day Planner** "Your day", Classic / Intermediate, Fri 15 Jan: 7.5 mi, 5,906 ft down, 9 lift rides, "Every lift boarded at least 56 min before its last ride"; **Advanced Plus brief** (rider level and rules set in local storage): "Off-piste conditions", the dev-fixture banner, "No current avalanche bulletin ... (IT-32-BZ-19)" with the AINEVA and Euregio links, the AINEVA bulletin block below (see Avalanche). Console: no page errors (one 404 for a file the harness does not serve). Kept: `docs/areas-austria-italy/screens/cortina-dampezzo/{overview,runcard,dayplan}.png`.

### Section-2 checklist with evidence
| Item | Result | Evidence |
|---|---|---|
| region.json valid | yes | `assemble.py validate_multi` clean; area test 1 |
| `hidden: true`, `showUnconfirmed` | yes | area test 1 |
| 10 weather points + model | yes (main point Col Druscie) | area test 1 |
| Terrain GLO-30, run facts approximate, DEM attribution | yes | `run_facts.json` method; `dataNotes`; test 1 and 7; run card "(approximate)" |
| Attribution OSM/ODbL | yes | `dataNotes`; test 1 |
| Avalanche proof (BL-02, -01, BZ-19) | yes | `checks/avalanche_proof.txt`; test 3 |
| Lifts from OSM, stations within 15 m | 27 of 27, 43/50 within 15 m | build report; test 4 |
| Runs matched, colours official | 61 of 62 (Stries not in OSM) | build report; test 5 |
| OSM `novice` to blue (IT) | yes | `difficulty: it`; test 1 |
| `run_facts`, `slope_grid` | yes, 137 runs | test 7 |
| Huts and spots from Overpass by name | 23 huts, 17 spots | test 9 |
| Bus links and `lift_access` | 12 bus + 3 walk; 8 groups | `roads.json`; test 8 |
| stop:null and drop_m guards | worked around area-locally | requests in STATUS |
| Routing across every sector | 33 of 33 | `checks/route_check_result.txt` |
| Key journey Cortina to Cinque Torri | 1 h 09 | route check |
| Olimpia delle Tofane vs model | model 2124 m / 664 m vs 2560 m / 760 m | above; test 6 |
| Ski-day lap | PASS | `checks/skiday_lap.mjs` |
| Seed SQL re-runnable, not applied | yes | `db/seed_cortina-dampezzo.sql`, 43 places, 4 conflict clauses; test 9 |
| bookingTowns, tripPrice | one town (Cortina, Pocol); 249 +-60 EUR `confirm` | test 1 |
| Live adapter | yes, on `aust/shared` 826f9c4 | `tests/live/cortina-dampezzo.test.mjs` on that branch |
| Area test | 9 of 9 pass | `tests/areas/cortina-dampezzo.test.mjs` |
| Size vs about 120 km | 91.8 km drawn; reason above | Build numbers |
| Screenshots | 3 kept | `docs/areas-austria-italy/screens/cortina-dampezzo/` |

### Gaps
- Lagazuoi: model 2295 m (OSM) vs official 3500 m (ODH 2388 m): the OSM piece stops short; top 2669 m, bottom 2107 m. Forcella Rossa drop is 6% under (607 vs 646 m). Not forced.
- Olimpia delle Tofane, the full Tofana descent (Bus de Tofana to the Freccia nel Cielo base, 1650 m drop) and Stries are not drawn as such (validation rows "not on the map").
- 9 huts and 17 spots unplaced (no OSM match by name); their rows stay in `research/*.json` with `lat: null`.
- Lift hours and end dates: 13 lifts have none (`confirm`); the Open Data Hub record of the Cima Tofana lift has a summer schedule only.
- DEM top offsets: GLO-30 (30 m) and the OSM station positions differ by up to a few tens of metres on steep tops (see "Lifts: official altitudes vs terrain").
- S37 is one run a day, the router has no time of day for buses, the Skyline and the summit cable car both-ways are assumed.
- ODH has a second record named like Col Drusciè – Ra Valles (1_1796635792, number 28, carrying the Bus Tofana chair's coordinates). It is kept as it is (it matches no drawn lift by id, so it changes nothing on the map): owner or Dolomiti Superski to say which is current. `skipIds` holds 1_219 (the Armentarola–Passo Falzarego ski-bus record, closed, placeholder coordinates).
- Fixture for the Advanced Plus brief has no current Euregio bulletin for BZ-19.
