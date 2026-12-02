# Tignes–Val d'Isère: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 02 Dec 2026 10:28 UTC by `python3 source/pipeline/build_region.py tignes-val-disere` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N45_00_E006_00_DEM, Copernicus_DSM_COG_10_N45_00_E007_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 35 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-02 10:14 UTC, OSM data as of 2026-12-02T10:13:37Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 485 × 360 = 174,600 nodes at 35 m over bbox s 45.403 w 6.855 n 45.516 e 7.072.
- Height range 1549–3689 m. `hm.txt` is Uint16 of (h − 1000) × 10, so it covers 1000–7553 m: no clipping.
- Tree cover by height band (WorldCover): 1500: 36%; 1600: 74%; 1700: 18%; 1800: 38%; 1900: 38%; 2000: 27%; 2100: 11%; 2200: 2%; 2300: 0%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%; 3300: 0%; 3400: 0%; 3500: 0%; 3600: 0%.

### Lifts: official altitudes vs terrain

64 of 72 official lifts drawn from OSM. 125 of 128 stations are within ±15 m of the official altitude; 3 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 35 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Les Boisses | g | 1770 | 1770 (-0) | 2181 | 2180 (-1) |  |
|  | Aiguille Percée | c | 2426 | 2426 (+0) | 2728 | 2727 (-1) |  |
|  | La Daille | g | 1800 | 1798 (-2) | 2290 | 2284 (-6) |  |
|  | Tommeuses | c | 2238 | 2238 (-0) | 2698 | 2691 (-7) |  |
|  | Mont Blanc | c | 2250 | 2263 (+13) | 2507 | 2514 (+7) |  |
|  | Tovière | g | 2088 | 2088 (+0) | 2687 | 2686 (-1) |  |
|  | Bollin | c | 2107 | 2107 (+0) | 2214 | 2212 (-2) |  |
|  | Tufs | c | 2131 | 2134 (+3) | 2693 | 2686 (-7) |  |
|  | Tichot | c | 2105 | 2107 (+2) | 2468 | 2467 (-1) |  |
|  | Grattalu | c | 2430 | 2428 (-2) | 2751 | 2743 (-8) |  |
|  | Merles | c | 2381 | 2378 (-3) | 2668 | 2659 (-9) |  |
|  | Lavachet | s | 2060 | 2064 (+4) | 2104 | 2103 (-1) |  |
|  | Palafour | c | 2093 | 2095 (+2) | 2564 | 2560 (-4) |  |
|  | Chaudannes | c | 2050 | 2049 (-1) | 2438 | 2436 (-2) |  |
|  | Grand Huit | c | 2380 | 2383 (+3) | 2596 | 2598 (+2) |  |
|  | Lanches | c | 2110 | 2109 (-1) | 2858 | 2850 (-8) |  |
|  | Téléphérique de la Grande Motte | g | 3034 | 3025 (-9) | 3456 | 3445 (-11) |  |
|  | Fontaine Froide | c | 2385 | 2386 (+1) | 2690 | 2684 (-6) |  |
|  | Le Fornet | g | 1944 | 1942 (-2) | 2327 | 2316 (-11) |  |
|  | Vallon de l'Iseran | g | 2340 | 2321 (-19) | 2793 | 2791 (-2) | base off > 15 m |
|  | Céma | c | 2724 | 2720 (-4) | 2795 | 2790 (-5) |  |
|  | Cascade | c | 2724 | 2723 (-1) | 3121 | 3117 (-4) |  |
|  | Montets | s | 3041 | 3043 (+2) | 3185 | 3203 (+18) | top off > 15 m |
|  | Leissières | c | 2696 | 2688 (-8) | 2718 | 2719 (+1) |  |
|  | Signal | s | 2730 | 2729 (-1) | 2927 | 2924 (-3) |  |
|  | Glacier | c | 2484 | 2485 (+1) | 2806 | 2802 (-4) |  |
|  | Datcha | c | 2420 | 2418 (-2) | 2618 | 2616 (-2) |  |
|  | Laisinant | c | 1864 | 1863 (-1) | 2590 | 2586 (-4) |  |
|  | Cugnaï | c | 2678 | 2680 (+2) | 2900 | 2894 (-6) |  |
|  | Vanoise | c | 2724 | 2722 (-2) | 3032 | 3026 (-6) |  |
|  | Funiculaire Perce-Neige | g | 2111 | 2112 (+1) | 3032 | 3027 (-5) |  |
|  | Funival | g | 1798 | 1803 (+5) | 2690 | 2688 (-2) |  |
|  | Bellevarde | c | 1830 | 1831 (+1) | 2208 | 2209 (+1) |  |
|  | Loyes | c | 2152 | 2152 (-0) | 2681 | 2679 (-2) |  |
|  | Madeleine | c | 2510 | 2517 (+7) | 2676 | 2678 (+2) |  |
|  | Manchet | c | 1940 | 1942 (+2) | 2631 | 2628 (-3) |  |
|  | Grand Pré | c | 2491 | 2493 (+2) | 2715 | 2714 (-1) |  |
|  | L'Olympique | g | 1835 | 1835 (+0) | 2689 | 2690 (+1) |  |
|  | 3000 | s | 2792 | 2791 (-1) | 2959 | 2957 (-2) |  |
|  | Rosset | c | 2087 | 2090 (+3) | 2143 | 2141 (-2) |  |
|  | Col des Vés | c | 2420 | 2423 (+3) | 2773 | 2772 (-1) |  |
|  | Slalom | s | 2399 | 2400 (+1) | 2500 | 2497 (-3) |  |
|  | Savonnette | s | 1839 | 1841 (+2) | 1879 | 1890 (+11) |  |
|  | Village | c | 1833 | 1834 (+1) | 1879 | 1882 (+3) |  |
|  | Rogoney | c | 1833 | 1835 (+2) | 1991 | 1989 (-2) |  |
|  | Pays Désert | s | 2647 | 2646 (-1) | 2726 | 2726 (-0) |  |
|  | Chardonnet | s | 2105 | 2108 (+3) | 2402 | 2391 (-11) |  |
|  | Combe Folle | s | 2350 | 2348 (-2) | 2585 | 2590 (+5) |  |
|  | Aiguille Rouge | c | 2160 | 2167 (+7) | 2475 | 2454 (-21) | top off > 15 m |
|  | Almes | c | 2100 | 2095 (-5) | 2287 | 2275 (-12) |  |
|  | Col du Palet | s | 2430 | 2428 (-2) | 2690 | 2684 (-6) |  |
|  | Pyramides | c | 2324 | 2322 (-2) | 2734 | 2733 (-1) |  |
|  | Paquis | c | 2050 | 2051 (+1) | 2492 | 2493 (+1) |  |
|  | Marmottes | c | 2385 | 2385 (-0) | 2690 | 2689 (-1) |  |
|  | Légettaz | s | 1888 | 1882 (-6) | 1982 | 1982 (-0) |  |
|  | Borsat | c | 2395 | 2406 (+11) | 2771 | 2784 (+13) |  |
|  | Solaise | g | 1833 | 1834 (+1) | 2551 | 2550 (-1) |  |
|  | Brévières | g | 1560 | 1560 (+0) | 1770 | 1766 (-4) |  |
|  | Parei | s | 1560 | 1560 (+0) | 1578 | 1575 (-3) |  |
|  | Fresse | c | 2214 | 2212 (-2) | 2587 | 2582 (-5) |  |
|  | Snowpark | s | 2399 | 2400 (+1) | 2500 | 2497 (-3) |  |
|  | Lanches (La Daille) | s | 1798 | 1799 (+1) | 1840 | 1841 (+1) |  |
|  | Replat | s | 2380 | 2378 (-2) | 2387 | 2385 (-2) |  |
|  | Marais | c | 2168 | 2168 (+0) | 2725 | 2723 (-2) |  |

Missing from OSM (not drawn): Tapis du Centre, Tapis du Claret, Tapis Balme 1 & 2, Tapis 1 Tignes 1800, Tapis 2 Tignes 1800, Carpe Diem, Pim Pam, Poum

### Runs

- 458 OSM run ways in the box; 421 kept as run pieces (37 removed as phantoms or duplicates).
- 150 of 175 current official runs matched to OSM; 25 missing from OSM: 3500 (Grande Motte), Stade Bosses (Grande Motte), Stade 3500 (Grande Motte), Dépôt (Tovière), Chartreux (Tovière), Balmes (Palet), Stade de Lognan (Palet), Buis (Aiguille Percée), Airelles (Aiguille Percée), Bergerie (Aiguille Percée), Kästle Gliss'park (Aiguille Percée), Les Gamelles (Bellevarde), Orange bas (Bellevarde), Stade Olympique (Bellevarde), Snow Park (Bellevarde), Stade G. Bonnevie (Bellevarde), Sur la trace du gypaète (Bellevarde), Le Village Perdu (Bellevarde), Col (Le Fornet), Lac de l'Ouillette (Solaise), Zone tranquille de Madeleine (Solaise), Arcelle (Solaise), Boarder X des Juniors (Solaise), Valkids (Solaise), Stade Legettaz (Solaise).
- Named OSM runs not on the official list (kept with OSM colour): Accès Merles, BMW xDrive Cup Ski Movie, Chemin des Côves, Chemin vers le Lavachet (piste non répertoriée), Cognon, Easy Border, Grand Stade, Half-Pipe Tignes Val Claret, Liaison Myrtilles Pitots, Mont Blanc, P'tit Cross, Route de l'Eau Rousse, Saxifrage, Stade de Ballet, Stade de Bosses, Stade de Lognan-Compétitions, Stade de Saut, Stade de Slalom, Triffollet, Trolles.
- Piste length on the map by kind: B 90.1 km, G 25.5 km, K 37.1 km, P 12.0 km, R 69.2 km, U 0.6 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Face | Bellevarde | 2988 | 3038 | +1.7% | 3431 | 959 | 960 | +0.1% | 2807–1848 | 2797–1837 | within 5% |
| Sache | Aiguille Percée | 2777 | 2947 | +6.1% | 2813 | 804 | 781 | -2.9% | 2616–1812 | 2617–1836 | outside 5% |
| Double M | Grande Motte | 2950 | 2875 | -2.6% | 3189 | 753 | 713 | -5.3% | 2859–2106 | 2819–2106 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| La Folie Douce | 2290 | 2291 |
| La Fruitière | 2290 | 2292 |
| La Cucùcina | 2290 | 2289 |
| La Petite Cuisine – Gare Centrale | 2290 | 2291 |
| Les Marmottes | 2395 | 2410 |
| L'Empreinte Avaline | 2491 | 2491 |
| Maison Louly | 2690 | 2666 |
| Brasserie Le Bellevarde | 2690 | 2666 |
| La Peau de Vache | 2208 | 2215 |
| Trifollet | 2009 | 2011 |
| Restaurant du Refuge de Solaise | 2551 | 2534 |
| Le Petit Refuge / La Cabane | 2551 | 2536 |
| La Plage de l'Ouillette | 2508 | 2518 |
| La Datcha | 2505 | 2509 |
| Le Signal | 2327 | 2322 |
| Edelweiss | 2070 | 2072 |
| René | 2059 | 2065 |
| La Cascade | 2724 | 2729 |
| L'Art des Mets | 1903 | 1910 |
| Le Panoramic | 3032 | 3029 |
| La Tovière | 2687 | 2693 |
| Le Bollin | 2214 | 2208 |
| Le Palet | 2431 | 2444 |
| Lo Soli | 2438 | 2430 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Val Claret | 191 | 181 | 27 | 45.449, 6.8955, 45.46, 6.906 |
| Tignes Le Lac | 303 | 277 | 36 | 45.46, 6.899, 45.4745, 6.911 |
| Le Lavachet | 96 | 37 | 9 | 45.4665, 6.911, 45.477, 6.92 |
| Tignes 1800 and Les Boisses | 112 | 59 | 9 | 45.493, 6.9195, 45.501, 6.935 |
| Les Brévières | 219 | 40 | 11 | 45.503, 6.916, 45.514, 6.926 |
| La Daille | 161 | 125 | 11 | 45.454, 6.96, 45.4645, 6.973 |
| Val d'Isère Centre | 846 | 226 | 19 | 45.4395, 6.973, 45.454, 6.996 |
| Le Fornet | 133 | 36 | 3 | 45.447, 6.999, 45.4535, 7.019 |

### Transport links

135 bus and 47 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 186,893 |
| hm.txt | 465,600 |
| osm_towns.json | 476,331 |
| spots.json | 21,941 |
| roads.json | 39,737 |
| patches.json | 3,991 |
| runs_official.json | 14,617 |
| lifts_official.json | 37,591 |
| forest.txt | 232,800 |

### Mismatch log

- **lift / duplicate** (2)
  - OSM 1106804076 is a second way for official lift Savonnette: left out
  - OSM 1109647422 is a second way for official lift Signal: left out
- **lift / missing-from-osm** (8)
  - official lift Tapis du Centre has no OSM line: not drawn
  - official lift Tapis du Claret has no OSM line: not drawn
  - official lift Tapis Balme 1 & 2 has no OSM line: not drawn
  - official lift Tapis 1 Tignes 1800 has no OSM line: not drawn
  - official lift Tapis 2 Tignes 1800 has no OSM line: not drawn
  - official lift Carpe Diem has no OSM line: not drawn
  - official lift Pim Pam has no OSM line: not drawn
  - official lift Poum has no OSM line: not drawn
- **lift / osm-not-official** (6)
  - OSM 23140078 t-bar 'Termignon 1' not in the official list: left out
  - OSM 47420189 chair_lift 'Panoramic' not in the official list: left out
  - OSM 216555795 t-bar 'Termignon 2' not in the official list: left out
  - OSM 1390571591 t-bar 'Rosolin II' not in the official list: left out
  - OSM 1390571592 t-bar 'Rosolin I' not in the official list: left out
  - OSM 1390573923 t-bar 'Champagny' not in the official list: left out
- **lift / skipped** (12)
  - OSM 30769977 magic_carpet Centre (magic carpet: not drawn)
  - OSM 262850177 magic_carpet Tapis 1 Tignes 1800 (magic carpet: not drawn)
  - OSM 393798603 magic_carpet Poum (magic carpet: not drawn)
  - OSM 393892537 magic_carpet Pim (magic carpet: not drawn)
  - OSM 1097016895 magic_carpet Club Méditerrannée (magic carpet: not drawn)
  - OSM 1097016897 magic_carpet Club PiouPiou (magic carpet: not drawn)
  - OSM 1101507799 magic_carpet Val Claret (magic carpet: not drawn)
  - OSM 1103904251 magic_carpet Tapis 2 Tignes 1800 (magic carpet: not drawn)
  - OSM 1104054309 magic_carpet Snowtubing (magic carpet: not drawn)
  - OSM 1106804053 magic_carpet Carpe Diem (magic carpet: not drawn)
  - OSM 1109611836 magic_carpet Pam (magic carpet: not drawn)
  - OSM 1216895900 magic_carpet  (magic carpet: not drawn)
- **run / area** (10)
  - OSM 30676447 'Pont Abatte' sits by a Solaise lift; official sub-area Le Fornet used
  - OSM 209245175 'Santons' sits by a Solaise lift; official sub-area Bellevarde used
  - OSM 209245176 'Santons' sits by a Solaise lift; official sub-area Bellevarde used
  - OSM 209372386 'Santons' sits by a Solaise lift; official sub-area Bellevarde used
  - OSM 209372387 'Santons' sits by a Solaise lift; official sub-area Bellevarde used
  - OSM 252917307 'Centre' sits by a Aiguille Percée lift; official sub-area Tovière used
  - OSM 330283967 'Fresse' sits by a Tovière lift; official sub-area Bellevarde used
  - OSM 906642345 'Centre' sits by a Aiguille Percée lift; official sub-area Tovière used
  - OSM 1421556957 'Arollay' sits by a Solaise lift; official sub-area Le Fornet used
  - OSM 1421556960 'Arollay' sits by a Solaise lift; official sub-area Le Fornet used
- **run / colour** (31)
  - Mangard: OSM B, official R (OSM 30686939)
  - Face: OSM R, official K (OSM 30721504)
  - Marmottons: OSM R, official K (OSM 30736403)
  - 3000: OSM U, official K (OSM 32362840)
  - Marmottons: OSM U, official K (OSM 32362872)
  - Combe Folle: OSM R, official K (OSM 46658406)
  - Épilobe: OSM U, official K (OSM 47377057)
  - Rimaye: OSM B, official R (OSM 47378129)
  - Golf: OSM U, official K (OSM 47419359)
  - Cugnaï: OSM U, official R (OSM 52876760)
  - Envers Campanules: OSM U, official K (OSM 52876767)
  - Tunnel: OSM U, official K (OSM 56681516)
  - Tunnel: OSM U, official K (OSM 56681530)
  - Pâquerettes: OSM U, official K (OSM 56681531)
  - Piste Aiguille Percée: OSM U, official K (OSM 56681536)
  - Marmottons: OSM U, official K (OSM 94376881)
  - Œillet: OSM U, official K (OSM 150203852)
  - Traversée du Rogoney: OSM R, official B (OSM 209387939)
  - Diebold bas: OSM G, official B (OSM 212028506)
  - Pays Désert: OSM U, official B (OSM 224967187)
  - S: OSM U, official K (OSM 224967768)
  - Rabotch: OSM B, official R (OSM 236562460)
  - Pitots: OSM B, official G (OSM 236569509)
  - Guerlain Chicherit: OSM U, official K (OSM 247846542)
  - Mélèzes: OSM B, official R (OSM 248017546)
  - Myrtilles: OSM B, official G (OSM 330586538)
  - Traversée du Rogoney: OSM R, official B (OSM 450069769)
  - Pays Désert: OSM G, official B (OSM 751028408)
  - Mangard: OSM B, official R (OSM 1097457697)
  - Crocus: OSM R, official K (OSM 1154843733)
  - Pays Désert: OSM U, official B (OSM 1484652450)
- **run / fuzzy** (1)
  - OSM 23139706 'Retour Lavachet' matched to 'Lavachet' by name prefix
- **run / missing-from-osm** (25)
  - Grande Motte  3500 (red): on the official list, not in OSM
  - Grande Motte  Stade Bosses (park): on the official list, not in OSM
  - Grande Motte  Stade 3500 (park): on the official list, not in OSM
  - Tovière  Dépôt (green): on the official list, not in OSM
  - Tovière  Chartreux (blue): on the official list, not in OSM
  - Palet  Balmes (blue): on the official list, not in OSM
  - Palet  Stade de Lognan (park): on the official list, not in OSM
  - Aiguille Percée  Buis (green): on the official list, not in OSM
  - Aiguille Percée  Airelles (blue): on the official list, not in OSM
  - Aiguille Percée  Bergerie (blue): on the official list, not in OSM
  - Aiguille Percée  Kästle Gliss'park (park): on the official list, not in OSM
  - Bellevarde  Les Gamelles (red): on the official list, not in OSM
  - Bellevarde  Orange bas (red): on the official list, not in OSM
  - Bellevarde  Stade Olympique (black): on the official list, not in OSM
  - Bellevarde  Snow Park (park): on the official list, not in OSM
  - Bellevarde  Stade G. Bonnevie (park): on the official list, not in OSM
  - Bellevarde  Sur la trace du gypaète (park): on the official list, not in OSM
  - Bellevarde  Le Village Perdu (park): on the official list, not in OSM
  - Le Fornet  Col (blue): on the official list, not in OSM
  - Solaise  Lac de l'Ouillette (green): on the official list, not in OSM
  - Solaise  Zone tranquille de Madeleine (green): on the official list, not in OSM
  - Solaise  Arcelle (red): on the official list, not in OSM
  - Solaise  Boarder X des Juniors (park): on the official list, not in OSM
  - Solaise  Valkids (park): on the official list, not in OSM
  - Solaise  Stade Legettaz (park): on the official list, not in OSM
- **run / named** (6)
  - OSM 30721487 'Diebold' is 'Diebold haut' (patches.json nameRuns: OSM names both sections 'Diebold'; the top section is Bellevarde summit (2688 m) to the La…)
  - OSM 56681528 'Diebold' is 'Diebold bas' (patches.json nameRuns: OSM names both sections 'Diebold'; the lower section runs from the La Daille gondola top (…)
  - OSM 90421628 'Diebold' is 'Diebold bas' (patches.json nameRuns: OSM names both sections 'Diebold'; the lower section runs from the La Daille gondola top (…)
  - OSM 212028494 'Diebold' is 'Diebold bas' (patches.json nameRuns: OSM names both sections 'Diebold'; the lower section runs from the La Daille gondola top (…)
  - OSM 212028506 'Diebold' is 'Diebold bas' (patches.json nameRuns: OSM names both sections 'Diebold'; the lower section runs from the La Daille gondola top (…)
  - OSM 1057189565 'Diebold' is 'Diebold haut' (patches.json nameRuns: OSM names both sections 'Diebold'; the top section is Bellevarde summit (2688 m) to the La…)
- **run / osm-not-official** (41)
  - OSM 23139702 'Accès Merles' (B, Palet) is not on the official list: kept with OSM colour
  - OSM 23139770 'Saxifrage' (R, Aiguille Percée) is not on the official list: kept with OSM colour
  - OSM 23140079 'Termignon' (R, Grande Motte) is not on the official list: kept with OSM colour
  - OSM 30686940 'Cognon' (R, Le Fornet) is not on the official list: kept with OSM colour
  - OSM 47378130 'Leisse' (U, Grande Motte) is not on the official list: kept with OSM colour
  - OSM 52876754 'Les Grands Vallons' (U, Le Fornet) is not on the official list: kept with OSM colour
  - OSM 56681460 'Vallée Perdue' (U, Tovière) is not on the official list: kept with OSM colour
  - OSM 56681483 'Stade de Slalom' (R, Palet) is not on the official list: kept with OSM colour
  - OSM 89758076 'Chemin vers le Lavachet (piste non répertoriée)' (B, Tovière) is not on the official list: kept with OSM colour
  - OSM 90421606 'Grand Stade' (R, Bellevarde) is not on the official list: kept with OSM colour
  - OSM 111556037 'Route de l'Eau Rousse' (U, Solaise) is not on the official list: kept with OSM colour
  - OSM 148902875 'Col Pers' (U, Pissaillas) is not on the official list: kept with OSM colour
  - OSM 211984755 'Trolles' (K, Tovière) is not on the official list: kept with OSM colour
  - OSM 228825819 'Couloir de la Table d'orientation' (U, Bellevarde) is not on the official list: kept with OSM colour
  - OSM 236562466 'Leisse' (U, Grande Motte) is not on the official list: kept with OSM colour
  - OSM 236569049 'Liaison Myrtilles Pitots' (B, Aiguille Percée) is not on the official list: kept with OSM colour
  - OSM 238067705 'Pylônes' (U, Tovière) is not on the official list: kept with OSM colour
  - OSM 245614125 'Trolles' (K, Tovière) is not on the official list: kept with OSM colour
  - OSM 245659062 'Stade de Lognan-Compétitions' (K, Aiguille Percée) is not on the official list: kept with OSM colour
  - OSM 245660040 'Anciens téléskis de Grande Balme' (U, Palet) is not on the official list: kept with OSM colour
  - OSM 247653900 'Half-Pipe Tignes Val Claret' (P, Grande Motte) is not on the official list: kept with OSM colour
  - OSM 256863936 'Vallons de la Sache' (U, Aiguille Percée) is not on the official list: kept with OSM colour
  - OSM 263350059 'Easy Border' (P, Palet) is not on the official list: kept with OSM colour
  - OSM 330481987 'Chemin des Côves' (G, Bellevarde) is not on the official list: kept with OSM colour
  - OSM 330481993 'Chemin des Côves' (G, Bellevarde) is not on the official list: kept with OSM colour
  - OSM 330481996 'Chemin des Côves' (G, Bellevarde) is not on the official list: kept with OSM colour
  - OSM 330486962 'Mont Blanc' (G, Bellevarde) is not on the official list: kept with OSM colour
  - OSM 450069766 'BMW xDrive Cup Ski Movie' (P, Solaise) is not on the official list: kept with OSM colour
  - OSM 461730312 'Chemin vers le Lavachet (piste non répertoriée)' (B, Tovière) is not on the official list: kept with OSM colour
  - OSM 574212950 'Stade de Ballet' (P, Palet) is not on the official list: kept with OSM colour
  - OSM 574213541 'Stade de Saut' (P, Palet) is not on the official list: kept with OSM colour
  - OSM 574213542 'Stade de Bosses' (P, Palet) is not on the official list: kept with OSM colour
  - OSM 714725090 'Termignon' (R, Grande Motte) is not on the official list: kept with OSM colour
  - OSM 765127824 'Triffollet' (R, Bellevarde) is not on the official list: kept with OSM colour
  - OSM 787347581 'Parking Ski d'été' (B, Pissaillas) is not on the official list: kept with OSM colour
  - OSM 1013289307 'Col Pers' (U, Pissaillas) is not on the official list: kept with OSM colour
  - OSM 1081413175 'P'tit Cross' (P, Bellevarde) is not on the official list: kept with OSM colour
  - OSM 1382225842 'Couloir de petite balme' (U, Grande Motte) is not on the official list: kept with OSM colour
  - OSM 1382225843 'couloir de grande balme' (U, Grande Motte) is not on the official list: kept with OSM colour
  - OSM 1390576817 'Leisse' (R, Grande Motte) is not on the official list: kept with OSM colour
  - OSM 1484652449 'P'tit Cross' (P, Pissaillas) is not on the official list: kept with OSM colour
- **run / removed** (37)
  - OSM 23140079 'Termignon' 275 m: 'Termignon': the summer glacier runs on the Termignon drags, which are left out (summer only, Lead decision: 72 winter lifts)
  - OSM 47378130 'Leisse' 78 m: 'Leisse': the Grande Motte glacier's summer / off-piste descent towards the Leisse valley, not on the official winter list (Lumiplan)
  - OSM 52876754 'Les Grands Vallons' 2509 m: 'Les Grands Vallons': off-piste (OSM freeride / backcountry), not on the official list
  - OSM 52876757 '' 1394 m: unnamed off-piste lines on the Grande Motte glacier's Leisse side (OSM freeride / backcountry)
  - OSM 52876758 '' 512 m: unnamed off-piste lines on the Grande Motte glacier's Leisse side (OSM freeride / backcountry)
  - OSM 56681460 'Vallée Perdue' 2582 m: 'Vallée Perdue': off-piste (OSM freeride), not on the official list
  - OSM 148902875 'Col Pers' 6009 m: 'Col Pers': off-piste descent from Pissaillas (OSM freeride / backcountry), not on the official list
  - OSM 148902881 '' 4158 m: unnamed 4.2 km off-piste descent to Le Manchet (OSM freeride), not on the official list
  - OSM 228825819 'Couloir de la Table d'orientation' 1450 m: 'Couloir de la Table d'orientation': off-piste couloir on Bellevarde (OSM freeride), not on the official list
  - OSM 236562466 'Leisse' 856 m: 'Leisse': the Grande Motte glacier's summer / off-piste descent towards the Leisse valley, not on the official winter list (Lumiplan)
  - OSM 238067705 'Pylônes' 1254 m: 'Pylônes': off-piste under the Tovière gondola (OSM freeride), not on the official list
  - OSM 245660040 'Anciens téléskis de Grande Balme' 780 m: 'Anciens téléskis de Grande Balme': the line of removed drags (OSM freeride), not on the official list
  - OSM 256863936 'Vallons de la Sache' 3878 m: 'Vallons de la Sache': off-piste (OSM freeride / backcountry); the official Sache black run is drawn separately
  - OSM 714725090 'Termignon' 783 m: 'Termignon': the summer glacier runs on the Termignon drags, which are left out (summer only, Lead decision: 72 winter lifts)
  - OSM 787347581 'Parking Ski d'été' 556 m: 'Parking Ski d'été': the summer ski area's car-park link, not a winter run
  - OSM 1013289307 'Col Pers' 3014 m: 'Col Pers': off-piste descent from Pissaillas (OSM freeride / backcountry), not on the official list
  - OSM 1382225842 'Couloir de petite balme' 189 m: Grande Balme couloirs: off-piste (OSM freeride), not on the official list
  - OSM 1382225843 'couloir de grande balme' 71 m: Grande Balme couloirs: off-piste (OSM freeride), not on the official list
  - OSM 1390576817 'Leisse' 331 m: 'Leisse': the Grande Motte glacier's summer / off-piste descent towards the Leisse valley, not on the official winter list (Lumiplan)
  - OSM 209584249 '' 8 m: duplicate of OSM 30736403 'Marmottons'
  - OSM 1390573927 '' 15 m: duplicate of OSM 23140081 'Glacier'
  - OSM 1504432844 '' 10 m: duplicate of OSM 236562460 'Rabotch'
  - OSM 47378129 'Rimaye' 12 m: duplicate of OSM 236562459 'Rimaye'
  - OSM 1390576815 '' 9 m: duplicate of OSM 23140080 ''
  - OSM 1109647423 '' 8 m: duplicate of OSM 47493504 'Signal'
  - OSM 1154342605 'Joubarbe' 10 m: duplicate of OSM 894504236 'Joubarbe'
  - OSM 209372388 '' 9 m: duplicate of OSM 32362867 ''
  - OSM 1109611838 '' 8 m: duplicate of OSM 450069773 ''
  - OSM 209613098 'Santons' 7 m: duplicate of OSM 1081328887 'Santons'
  - OSM 209372386 'Santons' 11 m: duplicate of OSM 209372387 'Santons'
  - OSM 1155456079 '' 9 m: duplicate of OSM 1103904243 ''
  - OSM 1312931128 '' 13 m: duplicate of OSM 90410021 ''
  - OSM 1154843717 'Petit Col' 4 m: duplicate of OSM 450066147 'Petit Col'
  - OSM 1106804052 '' 24 m: duplicate of OSM 1106804051 ''
  - OSM 1106804054 '' 11 m: duplicate of OSM 1106804051 ''
  - OSM 32359617 'Verte' 40 m: duplicate of OSM 1057189870 'Verte'
  - OSM 1312931129 '' 17 m: duplicate of OSM 149701279 ''
<!-- build_region:end -->
