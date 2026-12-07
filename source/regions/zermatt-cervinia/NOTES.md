# Matterhorn Ski Paradise (Zermatt–Cervinia): region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 06:40 UTC by `python3 source/pipeline/build_region.py zermatt-cervinia` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N45_00_E007_00_DEM, Copernicus_DSM_COG_10_N46_00_E007_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://maps.mail.ru/osm/tools/overpass/api/interpreter), fetched 2026-12-07 04:42 UTC, OSM data as of 2026-12-07T04:40:26Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 357 × 424 = 151,368 nodes at 50 m over bbox s 45.85 w 7.59 n 46.04 e 7.82.
- Height range 1222–4374 m. `hm.txt` is Uint16 of (h − 1100) × 10, so it covers 1100–7653 m: no clipping.
- Tree cover by height band (WorldCover): 1200: 80%; 1300: 58%; 1400: 77%; 1500: 58%; 1600: 49%; 1700: 66%; 1800: 67%; 1900: 65%; 2000: 55%; 2100: 43%; 2200: 21%; 2300: 3%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%; 3300: 0%; 3400: 0%; 3500: 0%; 3600: 0%; 3700: 0%; 3800: 0%; 3900: 0%; 4000: 0%; 4100: 0%; 4200: 0%.

### Lifts: official altitudes vs terrain

49 of 59 official lifts drawn from OSM. 5 of 6 stations are within ±15 m of the official altitude; 1 lifts have a station further off. 3 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Zermatt-Sunnegga (SunneggaExpress) | g | 1639 | 1639 (+0) | 2286 | 2286 (+0) | ride time estimated, no official altitude: terrain used |
|  | Patrullarve | c | 1993 | 1993 (+0) | 2615 | 2615 (-0) | ride time estimated, no official altitude: terrain used |
|  | Hublot-Express (Gant-Blauherd) | c | 2223 | 2226 (+3) | 2595 | 2595 (-0) | ride time estimated, no official altitude: terrain used |
|  | Blauherd-Rothorn | g | 2567 | 2567 (-0) | 3103 | 3088 (-15) | ride time estimated, no official altitude: terrain used |
|  | Gant-Hohtälli | g | 2223 | 2213 (-10) | 3286 | 3261 (-25) | top off > 15 m, ride time estimated |
|  | Furi-Riffelberg (Riffelberg Express) | g | 1856 | 1856 (-0) | 2582 | 2573 (-9) | ride time estimated, no official altitude: terrain used |
|  | Furi-Trockener Steg (Pendelbahn) | g | 1859 | 1859 (+0) | 2939 | 2920 (-19) | top off > 15 m, ride time estimated, no official altitude: terrain used |
|  | Zermatt-Furi (Pendelbahn) | g | 1639 | 1639 (+0) | 1863 | 1863 (-0) | ride time estimated, no official altitude: terrain used |
|  | Gifthittli | c | 2555 | 2555 (+0) | 2935 | 2924 (-11) | ride time estimated, no official altitude: terrain used |
|  | Furgg-Sandiger Boden | c | 2429 | 2429 (+0) | 2787 | 2787 (+0) | ride time estimated, no official altitude: terrain used |
|  | Furggsattel | c | 2908 | 2908 (-0) | 3330 | 3330 (+0) | ride time estimated, no official altitude: terrain used |
|  | Trockener Steg-Matterhorn Glacier Paradise (Pendelbahn) | g | 2925 | 2925 (+0) | 3722 | 3722 (+0) | ride time estimated, no official altitude: terrain used |
|  | Laghi Cime Bianche-Plateau Rosa | g | 2820 | 2820 (+0) | 3480 | 3445 (-35) | top off > 15 m, ride time estimated, no official altitude: terrain used |
|  | Plan Maison (chair) | c | 2544 | 2544 (+0) | 2873 | 2873 (+0) | ride time estimated, no official altitude: terrain used |
|  | Fornet | c | 2868 | 2868 (-0) | 3042 | 3042 (-0) | ride time estimated, no official altitude: terrain used |
|  | Bontadini | c | 3039 | 3039 (+0) | 3321 | 3321 (-0) | ride time estimated, no official altitude: terrain used |
|  | Breuil-Plan Maison II (cable car) | g | 2029 | 2029 (-0) | 2511 | 2511 (+0) | ride time estimated, no official altitude: terrain used |
|  | Cretaz (Campetto-Plan Torrette) | c | 2011 | 2011 (-0) | 2464 | 2464 (+0) | ride time estimated, no official altitude: terrain used |
|  | Eisfluh | c | 2193 | 2193 (-0) | 2255 | 2255 (+0) | ride time estimated, no official altitude: terrain used |
|  | Findelbahn (Eja-Breitenboden) | c | 2039 | 2039 (-0) | 2428 | 2428 (-0) | ride time estimated, no official altitude: terrain used |
|  | Campetto | c | 2013 | 2013 (-0) | 2111 | 2111 (-0) | ride time estimated, no official altitude: terrain used |
|  | Baby La Vieille | s | 2541 | 2541 (+0) | 2594 | 2594 (-0) | ride time estimated, no official altitude: terrain used |
|  | Plateau Rosa 2 | s | 3408 | 3408 (+0) | 3722 | 3722 (+0) | ride time estimated, no official altitude: terrain used |
|  | Valtournenche-Salette | g | 1559 | 1559 (-0) | 2275 | 2275 (-0) | ride time estimated, no official altitude: terrain used |
|  | Motta (Salette-Alpe Motta) | c | 2265 | 2265 (+0) | 2437 | 2437 (+0) | ride time estimated, no official altitude: terrain used |
|  | Bec Carré | c | 2421 | 2421 (-0) | 2894 | 2894 (+0) | ride time estimated, no official altitude: terrain used |
|  | Du Col | c | 2858 | 2858 (-0) | 2895 | 2895 (-0) | ride time estimated, no official altitude: terrain used |
|  | Gran Sometta | c | 2858 | 2858 (+0) | 3089 | 3089 (-0) | ride time estimated, no official altitude: terrain used |
|  | Plateau Rosa 3 | s | 3408 | 3408 (-0) | 3505 | 3505 (+0) | ride time estimated, no official altitude: terrain used |
|  | Plateau Rosa 1 | s | 3406 | 3406 (+0) | 3733 | 3733 (+0) | ride time estimated, no official altitude: terrain used |
|  | Matterhorn Express 2 (Furi-Schwarzsee) | g | 1861 | 1861 (+0) | 2582 | 2582 (-0) | ride time estimated, no official altitude: terrain used |
|  | Pancheron | c | 2435 | 2435 (-0) | 2937 | 2937 (-0) | ride time estimated, no official altitude: terrain used |
|  | Cieloalto | c | 2118 | 2118 (+0) | 2478 | 2478 (+0) | ride time estimated, no official altitude: terrain used |
|  | Hohtälli-Rote Nase | g | 3230 | 3230 (+0) | 3258 | 3258 (+0) | reversed in OSM, ride time estimated, no official altitude: terrain used |
|  | Becca d'Aran | c | 2227 | 2227 (+0) | 2428 | 2428 (+0) | ride time estimated, no official altitude: terrain used |
|  | Lago Goillet (Goillet) | c | 2693 | 2693 (+0) | 3080 | 3080 (+0) | ride time estimated, no official altitude: terrain used |
|  | Breuil-Plan Maison (gondola) | g | 2026 | 2026 (-0) | 2529 | 2529 (+0) | ride time estimated, no official altitude: terrain used |
|  | Testa | s | 3222 | 3222 (-0) | 3444 | 3444 (-0) | ride time estimated, no official altitude: terrain used |
|  | Findelbahn (Eja-Sunnegga) | c | 2039 | 2039 (-0) | 2287 | 2287 (+0) | ride time estimated, no official altitude: terrain used |
|  | Sunnegga-Blauherd | g | 2283 | 2283 (-0) | 2558 | 2558 (+0) | ride time estimated, no official altitude: terrain used |
|  | Plan Maison-Laghi Cime Bianche (Cime Bianche Laghi) | g | 2538 | 2538 (-0) | 2812 | 2820 (+8) | ride time estimated, no official altitude: terrain used |
|  | Matterhorn Express 3.2 (Furgg-Trockener Steg) | g | 2439 | 2439 (-0) | 2939 | 2924 (-15) | top off > 15 m, ride time estimated, no official altitude: terrain used |
|  | Matterhorn Express 3.1 (Schwarzsee-Furgg) | g | 2583 | 2582 (-1) | 2432 | 2439 (+7) | reversed in OSM, ride time estimated |
|  | Hirli (Joscht-Hirli) | c | 2064 | 2064 (-0) | 2764 | 2764 (+0) | ride time estimated, no official altitude: terrain used |
|  | Matterhorn Glacier Ride I (Trockener Steg-Matterhorn Glacier Paradise) | g | 2939 | 2919 (-20) | 3770 | 3770 (-0) | base off > 15 m, reversed in OSM, ride time estimated, no official altitude: terrain used |
|  | Matterhorn Glacier Ride II (Testa Grigia-Matterhorn Glacier Paradise) | g | 3451 | 3451 (-0) | 3780 | 3780 (-0) | ride time estimated, no official altitude: terrain used |
|  | Kumme | g | 2127 | 2127 (-0) | 3094 | 3094 (+0) | ride time estimated, no official altitude: terrain used |
|  | Matterhorn Express 1 (Zermatt-Furi) | g | 1637 | 1637 (-0) | 1861 | 1861 (+0) | ride time estimated, no official altitude: terrain used |
|  | Gornergrat Bahn (rack railway Zermatt-Gornergrat) | t | 1605 | 1608 (+3) | 3089 | 3085 (-4) |  |

Missing from OSM (not drawn): Leisee-Shuttle, Wollipark carpet, Theodul Express, Skilift Plateau Rosa (Matterhorn Glacier Paradise), Snowpark lift (Matterhorn Glacier Paradise), Tappeto Cretaz, Tappeto Plan Maison, Gobba di Rollin, Désert, Snowpark (Valtournenche)

### Runs

- 461 OSM run ways in the box; 445 kept as run pieces (16 removed as phantoms or duplicates).
- 74 of 83 current official runs matched to OSM; 9 missing from OSM: Testa Grigia (Matterhorn Glacier Paradise), Rotweng oben (Sunnegga–Rothorn), Testa-Bontadini (Breuil-Cervinia), Plan Maison - Cervinia (Breuil-Cervinia), Run 5A (unnamed on the list) (Breuil-Cervinia), bassa (Breuil-Cervinia), Snowpark (Breuil-Cervinia), Percorso battuto Cime Bianche Laghi (Breuil-Cervinia), Percorso battuto Fornet (Breuil-Cervinia).
- Named OSM runs not on the official list (kept with OSM colour): 15a Sigari, Arbzug, Aroleid, Baby Ciarcerio, Balmbrunnen, Bardoney, Becca d'Aran, Berter, Betta 1, Bielti, Blatten, Brunnjeschbord, Canestrini bis, Chamois, Chateau, Cieloalto 2, Contenéry, Crot, Dei Larici, Del Lago, Del Monte, Del colle, Delle Marmotte, Diretta Staffal, Downhill, Easy Run via Paradies, Eisfluh, Fontanafredda, Fun Slope, Furgg - Furi, Garten Buckelpiste, Gifthittli, Gobba di Rollin, Gran Collet, Gran Sometta 3 / Gran Sometta 3, Gran Sometta 3/Gran Sometta 2, Grenzpiste, Grenzpiste (stillgelegt), Grieschumme, Grünsee, Hermetje, Hirli, Hörnli, Kilometro Lanciato, Kuhbodmen, Kumme, Landtunnel, Liason, Libera, Marmotte, Matterhorn, Momatt, Moos, Moosstrasse, Morene del Furggen, Muro Europa, Nera, Obere National, Oberer Tiefbach, Pian de la Sal, Pista Nera del Cervino, Pistone Betta, Ried, Riedweg, Riffelalp, Riffelboden, Riffelhorn, Roisette, Rotenboden, S. Canestrini, Sant Anna, Schneehuhn, Schweigmatten, Skiroute Moos, Stafelalp, Stockhorn, Tiefbach, Trecar, Triftji, Tuftern, Tufternkumme, Tumigu, Untere National, Vallone 5bis, Variante Fontanafredda, Variante Pancheron, Ventina - Colle Cime Bianche, White Hare, Zen Steckenstrasse.
- Piste length on the map by kind: B 47.3 km, K 16.0 km, P 2.0 km, R 165.9 km, U 27.2 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Matterhorn Glacier Paradise down to Zermatt | Zermatt | 25000 | — | — | — |  | — | — | — | — | not on the map |
| Plateau Rosa / Testa Grigia down to Breuil-Cervinia (Ventina route) (7) | Breuil-Cervinia |  | 3171 | +nan% | 3091 |  | 628 | +nan% | 3480–2050 | 3439–2811 | outside 5% |
| Gornergrat run 36 | Zermatt – Gornergrat |  | — | — | — |  | — | — | — | — | not on the map |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Findlerhof | 2052 | 2049 |
| Enzian | 2070 | 2070 |
| Chez Vrony | 2094 | 2094 |
| Adler Hitta | 2139 | 2133 |
| @Paradise (Paradies) | 2181 | 2179 |
| Buffet Bar Sunnegga | 2270 | 2283 |
| Blue Lounge (Blauherd) | 2571 | 2576 |
| Fluhalp | 2616 | 2615 |
| Tuftern (Tufternhütte) | 2192 | 2198 |
| Othmar's Skihütte | 1872 | 1875 |
| Rothorn Ristorante Pizzeria | 3077 | 3094 |
| Buffet Bar Riffelberg | 2566 | 2579 |
| Alphitta (Riffelalp) | 2213 | 2211 |
| Ristorante Al Bosco (Riffelalp Resort) | 2220 | 2219 |
| Chämi-Hitta | 2108 | 2117 |
| 3100 Kulmhotel Gornergrat: Say Cheese Mountain | 3090 | 3104 |
| Glacier Alpine Kitchen (Gornergrat) | 3090 | 3103 |
| Tiger Bowl (Gornergrat) | 3090 | 3082 |
| Sky Lounge (Gornergrat) | 3090 | 3102 |
| Iglu-Dorf Zermatt | 2737 | 2737 |
| Zum See | 1760 | 1765 |
| Restaurant Furi (Furi area) | 1865 | 1865 |
| Restaurant Schwarzsee | 2570 | 2579 |
| Stafelalp (Hotel Matthiol) | 2190 | 2199 |
| Käsestube Furgg | 2423 | 2431 |
| ICE Buffet Bar & Pizzeria (Trockener Steg) | 2909 | 2930 |
| ICE Bar (Trockener Steg) | 2910 | 2919 |
| Gandegghütte | 3011 | 3016 |
| Restaurant Matterhorn Glacier Paradise | 3802 | 3803 |
| Chalet Etoile | 2634 | 2637 |
| Rocce Nere | 2539 | 2543 |
| Tuk Tu | 2541 | 2540 |
| The Sky Club Valtur Cervinia | 2537 | 2544 |
| Love Cervinia | 2464 | 2470 |
| Super G – Italian Mountain Club | 2445 | 2443 |
| Bontadini | 3020 | 3026 |
| Bar Ristorante Cime Bianche Laghi (Tavola calda) | 2810 | 2817 |
| Rifugio Guide del Cervino | 3415 | 3436 |
| Rifugio Teodulo | 3294 | 3304 |
| Baita Cretaz | 2060 | 2063 |
| Bar Ventina | 3063 | 3068 |
| Bar Restaurant Pousset | 2701 | 2699 |
| Lo Baracon Dou Téne | 2404 | 2405 |
| La Motta | 2441 | 2444 |
| La Roisette | 2286 | 2287 |
| Willy Bar | 2270 | 2276 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Zermatt | 1482 | 367 | 23 | 46.0125, 7.735, 46.03, 7.76 |
| Breuil-Cervinia | 285 | 209 | 45 | 45.9265, 7.62, 45.941, 7.648 |
| Valtournenche | 969 | 255 | 54 | 45.868, 7.608, 45.894, 7.634 |

### Transport links

3 bus and 3 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 210,237 |
| hm.txt | 403,648 |
| osm_towns.json | 368,201 |
| spots.json | 15,059 |
| roads.json | 13,337 |
| patches.json | 803 |
| runs_official.json | 357 |
| lifts_official.json | 26,831 |
| forest.txt | 201,824 |

### Mismatch log

- **lift / altitude-from-terrain** (46)
  - Zermatt-Sunnegga (SunneggaExpress): no official base/top altitude, terrain heights used
  - Patrullarve: no official base/top altitude, terrain heights used
  - Hublot-Express (Gant-Blauherd): no official base/top altitude, terrain heights used
  - Blauherd-Rothorn: no official base/top altitude, terrain heights used
  - Furi-Riffelberg (Riffelberg Express): no official base/top altitude, terrain heights used
  - Furi-Trockener Steg (Pendelbahn): no official base/top altitude, terrain heights used
  - Zermatt-Furi (Pendelbahn): no official base/top altitude, terrain heights used
  - Gifthittli: no official base/top altitude, terrain heights used
  - Furgg-Sandiger Boden: no official base/top altitude, terrain heights used
  - Furggsattel: no official base/top altitude, terrain heights used
  - Trockener Steg-Matterhorn Glacier Paradise (Pendelbahn): no official base/top altitude, terrain heights used
  - Laghi Cime Bianche-Plateau Rosa: no official base/top altitude, terrain heights used
  - Plan Maison (chair): no official base/top altitude, terrain heights used
  - Fornet: no official base/top altitude, terrain heights used
  - Bontadini: no official base/top altitude, terrain heights used
  - Breuil-Plan Maison II (cable car): no official base/top altitude, terrain heights used
  - Cretaz (Campetto-Plan Torrette): no official base/top altitude, terrain heights used
  - Eisfluh: no official base/top altitude, terrain heights used
  - Findelbahn (Eja-Breitenboden): no official base/top altitude, terrain heights used
  - Campetto: no official base/top altitude, terrain heights used
  - Baby La Vieille: no official base/top altitude, terrain heights used
  - Plateau Rosa 2: no official base/top altitude, terrain heights used
  - Valtournenche-Salette: no official base/top altitude, terrain heights used
  - Motta (Salette-Alpe Motta): no official base/top altitude, terrain heights used
  - Bec Carré: no official base/top altitude, terrain heights used
  - Du Col: no official base/top altitude, terrain heights used
  - Gran Sometta: no official base/top altitude, terrain heights used
  - Plateau Rosa 3: no official base/top altitude, terrain heights used
  - Plateau Rosa 1: no official base/top altitude, terrain heights used
  - Matterhorn Express 2 (Furi-Schwarzsee): no official base/top altitude, terrain heights used
  - Pancheron: no official base/top altitude, terrain heights used
  - Cieloalto: no official base/top altitude, terrain heights used
  - Hohtälli-Rote Nase: no official base/top altitude, terrain heights used
  - Becca d'Aran: no official base/top altitude, terrain heights used
  - Lago Goillet (Goillet): no official base/top altitude, terrain heights used
  - Breuil-Plan Maison (gondola): no official base/top altitude, terrain heights used
  - Testa: no official base/top altitude, terrain heights used
  - Findelbahn (Eja-Sunnegga): no official base/top altitude, terrain heights used
  - Sunnegga-Blauherd: no official base/top altitude, terrain heights used
  - Plan Maison-Laghi Cime Bianche (Cime Bianche Laghi): no official base/top altitude, terrain heights used
  - Matterhorn Express 3.2 (Furgg-Trockener Steg): no official base/top altitude, terrain heights used
  - Hirli (Joscht-Hirli): no official base/top altitude, terrain heights used
  - Matterhorn Glacier Ride I (Trockener Steg-Matterhorn Glacier Paradise): no official base/top altitude, terrain heights used
  - Matterhorn Glacier Ride II (Testa Grigia-Matterhorn Glacier Paradise): no official base/top altitude, terrain heights used
  - Kumme: no official base/top altitude, terrain heights used
  - Matterhorn Express 1 (Zermatt-Furi): no official base/top altitude, terrain heights used
- **lift / joined** (1)
  - OSM 660153038 + 903540908: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (10)
  - official lift Leisee-Shuttle has no OSM line: not drawn
  - official lift Wollipark carpet has no OSM line: not drawn
  - official lift Theodul Express has no OSM line: not drawn
  - official lift Skilift Plateau Rosa (Matterhorn Glacier Paradise) has no OSM line: not drawn
  - official lift Snowpark lift (Matterhorn Glacier Paradise) has no OSM line: not drawn
  - official lift Tappeto Cretaz has no OSM line: not drawn
  - official lift Tappeto Plan Maison has no OSM line: not drawn
  - official lift Gobba di Rollin has no OSM line: not drawn
  - official lift Désert has no OSM line: not drawn
  - official lift Snowpark (Valtournenche) has no OSM line: not drawn
- **lift / osm-not-official** (13)
  - OSM 33053530 chair_lift 'Lago Ciarcerio - Belvedere' not in the official list: left out
  - OSM 33119968 chair_lift 'Alpe Mandria' not in the official list: left out
  - OSM 33120843 cable_car 'Stafal - Sant'Anna' not in the official list: left out
  - OSM 33120858 chair_lift 'Sant'Anna - Colle Betta' not in the official list: left out
  - OSM 34131067 gondola 'Stafal - Gabiet' not in the official list: left out
  - OSM 51988856 chair_lift 'Bettaforca' not in the official list: left out
  - OSM 54470849 rope_tow 'Baby Salette' not in the official list: left out
  - OSM 57372030 platter 'Plateau Breithorn' not in the official list: left out
  - OSM 113803184 chair_lift 'Falinére' not in the official list: left out
  - OSM 148112999 t-bar 'Triftji (stillgelegt)' not in the official list: left out
  - OSM 1314725376 chair_lift 'Moos' not in the official list: left out
  - OSM 1396690336 t-bar 'Grenzlift (stillgelegt)' not in the official list: left out
  - OSM 1418030825 chair_lift 'Breitboden - Rosenritz' not in the official list: left out
- **lift / skipped** (14)
  - OSM 49884628 magic_carpet Cretaz (magic carpet: not drawn)
  - OSM 53658787 magic_carpet  (magic carpet: not drawn)
  - OSM 95750716 magic_carpet Snowpark (magic carpet: not drawn)
  - OSM 95750742 magic_carpet Tappeto (magic carpet: not drawn)
  - OSM 262427221 magic_carpet  (magic carpet: not drawn)
  - OSM 296185311 magic_carpet  (magic carpet: not drawn)
  - OSM 322721709 magic_carpet Baby Ciarcerio (magic carpet: not drawn)
  - OSM 322784409 magic_carpet Plan Maison (magic carpet: not drawn)
  - OSM 332911053 magic_carpet Zauberteppich Trockener Steg (magic carpet: not drawn)
  - OSM 964367292 magic_carpet  (magic carpet: not drawn)
  - OSM 1094470238 magic_carpet Tapis Roulant Sant'Anna 1 (magic carpet: not drawn)
  - OSM 1094470361 magic_carpet Tapis Roulant Sant'Anna 2 (magic carpet: not drawn)
  - OSM 1266342298 magic_carpet  (magic carpet: not drawn)
  - OSM 1305881378 magic_carpet Testa Grigia (magic carpet: not drawn)
- **lift / train** (1)
  - Gornergrat Bahn (rack railway Zermatt-Gornergrat): rack railway from 39 OSM ways (964918333, 1457149063, 141532428, 54781990, 1457149062, 1457149064, 54781995, 207792174, 207792176, 207792172, 903146839, 207792173, 1111139925, 264766347, 264766348, 207858199, 207858198, 33279510, 33279514, 207858205, 306214992, 903144518, 155880338, 155880340, 28541041, 207858197, 903144515, 964368236, 964368237, 903146841, 964362424, 964362425, 841046969, 905024749, 905024748, 964357997, 964357996, 903146842, 903146843), 658 points
- **run / clipped** (7)
  - OSM 33199788 'Contenéry' runs past the terrain box: clipped
  - OSM 33201608 'Moos' runs past the terrain box: clipped
  - OSM 54880045 'Stockhorn' runs past the terrain box: clipped
  - OSM 769095201 'Fontanafredda' runs past the terrain box: clipped
  - OSM 769095205 'Libera' runs past the terrain box: clipped
  - OSM 769095208 'Variante Fontanafredda' runs past the terrain box: clipped
  - OSM 769095209 '' runs past the terrain box: clipped
- **run / colour** (3)
  - Kelle: OSM K, official R (OSM 53764523)
  - E. Noussan: OSM B, official R (OSM 95751551)
  - Gran Roc - Pre de Veau: OSM K, official R (OSM 263293781)
- **run / fuzzy** (3)
  - OSM 263293781 'Gran Roc' matched to 'Gran Roc - Pre de Veau' by name prefix
  - OSM 440764605 'Bontadini' matched to 'Bontadini 2' by name prefix
  - OSM 440764608 'Bontadini' matched to 'Bontadini 2' by name prefix
- **run / missing-from-osm** (9)
  - Matterhorn Glacier Paradise 80.1 Testa Grigia (red): on the official list, not in OSM
  - Sunnegga–Rothorn 11 Rotweng oben (red): on the official list, not in OSM
  - Breuil-Cervinia 6a Testa-Bontadini (red): on the official list, not in OSM
  - Breuil-Cervinia 5 Plan Maison - Cervinia (blue): on the official list, not in OSM
  - Breuil-Cervinia 5a Run 5A (unnamed on the list) (blue): on the official list, not in OSM
  - Breuil-Cervinia  bassa (blue): on the official list, not in OSM
  - Breuil-Cervinia 70 Snowpark (park): on the official list, not in OSM
  - Breuil-Cervinia  Percorso battuto Cime Bianche Laghi (ski route): on the official list, not in OSM
  - Breuil-Cervinia  Percorso battuto Fornet (ski route): on the official list, not in OSM
- **run / name** (18)
  - OSM 22462841 ref 11 'Rotweng' is official 11 'Rotweng unten': official name used
  - OSM 23400216 ref 65 'Rennstrecke' is official 65 'Rennstrecke/Skimovie': official name used
  - OSM 30833746 ref 1 'Reine Bianche' is official 1 'Reine Blanche': official name used
  - OSM 32151638 ref 1 'Gran Pista di Valtournenche' is official 1 'Reine Blanche': official name used
  - OSM 32151643 ref 1 'Gran Pista di Valtournenche' is official 1 'Reine Blanche': official name used
  - OSM 32151652 ref 1 'Gran Pista di Valtournenche' is official 1 'Reine Blanche': official name used
  - OSM 32151659 ref 1 'Gran Pista di Valtournenche' is official 1 'Reine Blanche': official name used
  - OSM 44333268 ref 46 'Bontadini' is official 46 'Bontadini 2': official name used
  - OSM 93486891 ref 1 'Gran Pista di Valtournenche' is official 1 'Reine Blanche': official name used
  - OSM 95750691 ref 1 'Gran Pista di Valtournenche' is official 1 'Reine Blanche': official name used
  - OSM 263293800 ref 1 'Reine Bianche' is official 1 'Reine Blanche': official name used
  - OSM 440720752 ref 3.0 'Plan Torrette-Pre de Veau' is official 3.0 'Pre de Veau - Pirovano': official name used
  - OSM 440764607 ref 46 'Bontadini' is official 46 'Bontadini 2': official name used
  - OSM 1100651988 ref 34 'Raccordo Cieloalto-Bardoney' is official 34 'Raccordo Cielalto-Bardoney': official name used
  - OSM 1194648013 ref 51 'Weisse Perle Traverse' is official 51 'Weisse Perle': official name used
  - OSM 1386965072 ref 6 'Plateau Rosa - Bontadini (currently both ways)' is official 6 'Plateau Rosa - Bontadini': official name used
  - OSM 1590425068 ref 1 'Gran Pista di Valtournenche' is official 1 'Reine Blanche': official name used
  - OSM 1590425069 ref 1 'Gran Pista di Valtournenche' is official 1 'Reine Blanche': official name used
- **run / named** (2)
  - OSM 30833441 'Ventina Glacier' is 'Ventina Gletscher' (patches.json nameRuns: OSM 'Ventina Glacier' is official 84 'Ventina Gletscher' (cervinia.it lists 84 under Zerma…)
  - OSM 32137057 'Gran Sometta' is 'Gran Sometta' (patches.json nameRuns: OSM way 32137057 is named 'Gran Sometta' and carries ref 11; official Valtournenche 11 app…)
- **run / osm-not-official** (184)
  - OSM 22467261 'Kumme' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 22467263 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 22467267 'Untere National' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 22467270 'Brunnjeschbord' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 22941639 'Balmbrunnen' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 22941641 'Gifthittli' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 22941642 'Riffelhorn' (B, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 22941836 'Riffelalp' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 23398084 'Zen Steckenstrasse' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 23398085 'Zen Steckenstrasse' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 23398342 'Furgg - Furi' (K, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 28541223 'Eisfluh' (B, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 28542019 'Landtunnel' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 28542022 'Rotenboden' (B, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 28561183 'Stafelalp' (B, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 28561487 'Hörnli' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 28561488 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 30833002 'Obere National' (K, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 30833424 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 30833425 'Downhill' (K, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 30833426 'Schneehuhn' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 30833432 'Gifthittli' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 30833743 'Gran Sometta 3 / Gran Sometta 3' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 32120120 'Ventina - Colle Cime Bianche' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 32205512 'Muro Europa' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 32206496 'Gran Sometta 3/Gran Sometta 2' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33053702 'Dei Larici' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33053727 'Del Lago' (B, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33119997 'Del Monte' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33199788 'Contenéry' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33200331 'Del Lago' (B, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33200378 'Pian de la Sal' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33201139 'Pistone Betta' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33201175 'Betta 1' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33201205 'Delle Marmotte' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33201287 'Pistone Betta' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33201608 'Moos' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 33227169 'Diretta Staffal' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 40091613 'Ried' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 42756944 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 44334079 'Gobba di Rollin' (B, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 49884627 'Bardoney' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 50243336 'S. Canestrini' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 50249655 'Cieloalto 2' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 53576840 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 53762668 'Easy Run via Paradies' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 54070470 'Kuhbodmen' (B, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 54070484 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 54880045 'Stockhorn' (U, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 55083670 'Marmotte' (U, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 55083672 'Arbzug' (U, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 55083674 'Chamois' (U, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 56674721 'Moosstrasse' (U, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 57372031 'Matterhorn' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 57372038 'Bardoney' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 59147348 'Grünsee' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 86429067 'Variante Pancheron' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 87656313 'Pian de la Sal' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 87656317 'Pian de la Sal' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 87656321 'Liason' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 87656329 'Sant Anna' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 87656333 'Pistone Betta' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 93487757 'Gran Collet' (B, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 95750699 'Chateau' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 95750739 'Gran Collet' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 95750743 'Crot' (B, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 95750745 'Roisette' (B, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 95750746 'Becca d'Aran' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 101518899 'Bardoney' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 101518906 'Pista Nera del Cervino' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 101836840 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 101836846 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 109770282 'Zen Steckenstrasse' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 109770283 'Blatten' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 132624421 'Blatten' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 132624492 'Blatten' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 148113001 'Berter' (K, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 148114155 'Hirli' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 148114158 'Tumigu' (U, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 155880352 'Riffelboden' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 155880358 'Aroleid' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 174141123 'Grünsee' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 180243320 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 180243321 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 180243322 'Riedweg' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 207858210 'Balmbrunnen' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 207858212 'Balmbrunnen' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 207858213 'Balmbrunnen' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 217319360 'Brunnjeschbord' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 229166834 'Grünsee' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 229166837 'Grünsee' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 237290006 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 237290009 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 245285065 'Triftji' (U, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 245285066 'Momatt' (U, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 245285067 'Stockhorn' (U, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 245285068 'Tiefbach' (U, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 245285069 'Hermetje' (U, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 263293786 'Vallone 5bis' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 263293794 'Chateau' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 263293821 'Riffelalp' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 263293822 'Moos' (U, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 296199299 'White Hare' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 296199301 'Balmbrunnen' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 296326625 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 311774719 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 311774720 'Furgg - Furi' (K, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 366676022 'Morene del Furggen' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 399074832 'Pista Nera del Cervino' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 399076186 'Oberer Tiefbach' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 399076190 'Hörnli' (K, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 399077978 'Ried' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 769095201 'Fontanafredda' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 769095202 'Libera' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 769095205 'Libera' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 769095208 'Variante Fontanafredda' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 803858804 'Gobba di Rollin' (B, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 835160072 'Trecar' (K, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 868337632 'Ried' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905018121 'Kumme' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905018123 'Tufternkumme' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905018124 'Tufternkumme' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905018125 'Tufternkumme' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905024744 'Riffelalp' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 905048248 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905048250 'Tuftern' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905056539 'Grünsee' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905056541 'Balmbrunnen' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905056543 'Balmbrunnen' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 905056545 'Grünsee' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 905070723 'Rotenboden' (B, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 905730814 'Brunnjeschbord' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 914671424 'Nera' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671425 'Delle Marmotte' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671429 'Sant Anna' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671430 'Sant Anna' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671431 'Sant Anna' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671432 'Pistone Betta' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671433 'Nera' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671435 'Pistone Betta' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671436 'Fun Slope' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671437 'Betta 1' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671443 'Del colle' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 914671445 'Baby Ciarcerio' (B, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 915000961 'Del Lago' (B, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 972314302 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 972314303 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 991906979 'Untere National' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1037782178 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 1044431724 'Untere National' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1044431726 'Untere National' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1044431731 'Riedweg' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1044431732 'Riedweg' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1044431735 'Ried' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1044568266 'Untere National' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1047690111 'Blatten' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 1047690112 'Blatten' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 1047690132 'Eisfluh' (B, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1053277857 'Pistone Betta' (R, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 1100651987 'Cieloalto 2' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 1132496344 'Landtunnel' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 1132496345 'Skiroute Moos' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 1132496346 'Bielti' (U, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 1163384663 'Canestrini bis' (R, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 1194638820 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 1305881375 'Grenzpiste (stillgelegt)' (U, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 1390349115 'Moosstrasse' (B, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 1390418642 'Landtunnel' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 1390418643 'Schweigmatten' (R, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 1390418644 'Grieschumme' (U, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 1396688412 'Grenzpiste' (B, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 1421556618 'Eisfluh' (B, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1428926032 'Moosstrasse' (U, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 1428926033 'Moosstrasse' (U, Gornergrat) is not on the official list: kept with OSM colour
  - OSM 1428939561 'Brunnjeschbord' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1459564618 'Riedweg' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1459564619 'Brunnjeschbord' (R, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1461645522 '15a Sigari' (K, Valtournenche) is not on the official list: kept with OSM colour
  - OSM 1461646633 'Kilometro Lanciato' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
  - OSM 1461647517 'Tufternkumme' (K, Sunnegga–Rothorn) is not on the official list: kept with OSM colour
  - OSM 1468744873 'Zen Steckenstrasse' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 1487302525 'Garten Buckelpiste' (U, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 1537164779 'Stafelalp' (R, Matterhorn Glacier Paradise) is not on the official list: kept with OSM colour
  - OSM 1551199293 'Pista Nera del Cervino' (K, Breuil-Cervinia) is not on the official list: kept with OSM colour
- **run / park** (3)
  - OSM 95750733 '' drawn as part of 'Parco giochi'
  - OSM 95750741 '' drawn as part of 'Parco giochi'
  - OSM 690681463 'Snow Park IndianPark' drawn as part of 'Snowpark'
- **run / removed** (16)
  - OSM 905067861 '' 8 m: duplicate of OSM 28541393 'Easy run'
  - OSM 109770283 'Blatten' 11 m: duplicate of OSM 132624421 'Blatten'
  - OSM 54880045 'Stockhorn' 70 m: duplicate of OSM 245285067 'Stockhorn'
  - OSM 1590425069 'Gran Pista di Valtournenche' 9 m: duplicate of OSM 32151643 'Reine Blanche'
  - OSM 399058542 '' 48 m: duplicate of OSM 237290006 'Stafelalp'
  - OSM 440758768 '' 11 m: duplicate of OSM 44333268 'Bontadini 2'
  - OSM 1145634184 '' 7 m: duplicate of OSM 54372355 'Pirovano - Cervinia'
  - OSM 1590425068 'Gran Pista di Valtournenche' 11 m: duplicate of OSM 32151659 'Reine Blanche'
  - OSM 914671434 '' 178 m: duplicate of OSM 1053277857 'Pistone Betta'
  - OSM 132624492 'Blatten' 47 m: duplicate of OSM 1047690111 'Blatten'
  - OSM 1047690112 'Blatten' 13 m: duplicate of OSM 1047690111 'Blatten'
  - OSM 905067862 '' 13 m: duplicate of OSM 905067858 ''
  - OSM 914671421 '' 19 m: duplicate of OSM 914671420 ''
  - OSM 1468744873 'Zen Steckenstrasse' 8 m: duplicate of OSM 23398085 'Zen Steckenstrasse'
  - OSM 1459564619 'Brunnjeschbord' 6 m: duplicate of OSM 217319360 'Brunnjeschbord'
  - OSM 23400007 '' 11 m: duplicate of OSM 664790632 ''
- **transport / lift** (1)
  - lift_access Cervinia lifts (Breuil-Plan Maison cable car etc.): no such lift on the map
<!-- build_region:end -->

## Builder notes (Area Builder, card F, 7 Dec 2026, round 1)

### Decisions and sources
- **Sub-area names:** the research spelled the five sectors three ways (runs, lifts, huts). `prep_research.py` (re-runnable) maps all to the five region.json areas: Matterhorn Glacier Paradise, Sunnegga–Rothorn, Gornergrat, Breuil-Cervinia, Valtournenche (old value kept in `sub_area_research`). Zermatt town spots use a `liftsOnly` sub-area "Zermatt".
- **Season:** `season` 24 Oct 2026 to 2 May 2027 and `areas` staged per sector from `research/area_info.json` (Glacier Paradise 1 Nov, Sunnegga–Rothorn 28 Nov to 11 Apr, Gornergrat 28 Nov to 18 Apr, Cervinia 24 Oct to 2 May (confirm), Valtournenche 28 Nov to 25 Apr). Conflicts settled as in the research: close 2 May (pass page's 3 May ignored), Sunnegga 11 Apr / Gornergrat 18 Apr.
- **Countries, scheme, currency, tz:** CH + IT, `difficulty: ch`, `subAreas[].difficulty: it` on Breuil-Cervinia and Valtournenche, CHF, Europe/Zurich (Rome has the same offset all season). Italian-only pass prices are EUR (research): not stated in the app, no `tripPrice` (no sourced Zermatt nightly price).
- **Run names/colours:** research rows 5, 5a, 83, 84, 87 had empty name or colour; filled from the saved cervinia.it list sample (confirm). 74 of 83 official runs matched; 445 map pieces (the Zermatt official list has only 25 runs, so most Zermatt runs are OSM-named, kept with OSM colour). Two `nameRuns` in patches.json (Gran Sometta 11, Ventina Gletscher 84). Not in OSM: Testa Grigia 80.1, Rotweng oben, 6a Testa-Bontadini, 5 Plan Maison-Cervinia, 5a, "bassa", Snowpark (Cervinia), two Cervinia "percorso battuto" ski routes, run lengths unpublished by both operators.
- **Lifts:** 49 drawn of 59 official rows (58 research rows; the Findelbahn row is split into its two OSM chairs, same hours). OSM way id per lift decided by hand (`OSM_ID` in prep_research.py). Kumme is two OSM sections joined by `build.py` CHAIN. Gornergrat Bahn drawn as a rack railway (lift type t) from 39 OSM ways of ONE track (`find_train.py`, `build.json trainWays`; 9,292 m drawn against 9,339 m official). Not drawn (no OSM line): Theodul Express, Leisee-Shuttle, Wollipark carpet, Tappeto Cretaz, Tappeto Plan Maison, Gobba di Rollin, Skilift Plateau Rosa (Glacier Paradise), Snowpark lift (Glacier Paradise), Désert, Snowpark (Valtournenche).
- **Two-way glacier lifts:** Matterhorn Glacier Ride I and II and Hohtälli–Rote Nase get `rideDown: true` (operator timetable lists a last descent for Ride I; pass pages sell the Glacier Paradise to Testa Grigia descent). Without it the router found no way from Zermatt to Cervinia.
- **Glacier Ride II closure 7 Jan to 26 Feb 2027:** stored as `closed: [{from,to,why:'maintenance',source}]` on the lift row (prep_research.py `CLOSURE`; source: ZBAG winter timetable PDF). `build_region.py` copies it to `lifts_official.json`, `liftOpen` honours it (shared closure support, merge ec8cd00); card and route warning read "closed 7 Jan-26 Feb: maintenance". A live feed status still wins over the calendar. Proof in the Routing section.
- **Weather:** 10 points snapped to OSM stations (`weather_snap.json`; Zermatt, Sunnegga, Rothorn, Gornergrat, Furi, Schwarzsee, Trockener Steg, Plateau Rosa, Breuil-Cervinia, Valtournenche), elevations from OSM station tags or the terrain, model `best_match` (as Ischgl and Paradiski; not checked against Open-Meteo for the Alps).
- **Avalanche:** `["slf","aineva"]`, `CH-4222`, `CH-4224` (SLF.md: Gornergrat, Trockener Steg and Glacier Paradise are in CH-4224), `IT-23-AO-20` (Cervinia, Plan Maison, Plateau Rosa), `IT-23-AO-24` (Valtournenche). `assemble.py` validates ownership (passes). Polygons not checked beyond SLF.md and the research's name checks.
- **Terrain:** swissALTI3D for the Swiss side, GLO-30 elsewhere and for runs crossing the border (approximate), per TERRAIN.md (`BEST['zermatt-cervinia']`).
- **Buses:** Elektrobus 571/572 from `transport.json` (GTFS, per-stop first/last times) joined to the lifts by `lift_access`: 3 bus + 3 walk links between the Matterhorn Express, Sunnegga and Gornergrat Bahn bottoms (bus fare unconfirmed: Zermatt e-bus site blocks bots). Täsch shuttle (R40) not drawn: no lift at Täsch, and Täsch is outside the box. Cervinia / Valtournenche buses: only last season's Arriva "Cielo Alto" timetable exists and one unconfirmed `lift_access` row, so no Italian bus link is built (needs 2026/27 timetable; research flags `confirm`).
- **Villages:** boxes for Zermatt, Breuil-Cervinia, Valtournenche (the last moved to the Salette gondola base, 45.888 N: the lower village there; the first box at the church was 1.7 km off the lift and the router had no way to it).

### Routing (checks/islands.py, the page's own router, Fri 5 Mar 2027 09:00 Zurich, outside the closure)
All 49 drawn lifts reachable from the Zermatt hub and back; all three towns both ways. Zermatt to Breuil-Cervinia 1 h 19; Breuil-Cervinia to Zermatt 1 h 06; Valtournenche to Breuil-Cervinia 51 min; Breuil-Cervinia to Valtournenche 55 min; Zermatt to Valtournenche 1 h 30; Valtournenche to Zermatt 1 h 28. Output in `checks/islands.txt`.
**Closure test (round 2, after the merge and a rebuild; `checks/islands_inside_closure.txt` = Fri 15 Jan 2027 09:00, inside; `checks/islands.txt` = Fri 5 Mar 2027, outside):** 49 of 49 lifts reachable both ways on both days; the three towns both ways on both days. The two cross-border trips do not use Glacier Ride II on either day (Zermatt to Cervinia rides Matterhorn Express 1, 2, 3.2 and Glacier Ride I, then skis Gobba di Rollin / Ventina to Cervinia, 1 h 19 both days; Cervinia to Zermatt rides the Plan Maison gondolas to Plateau Rosa and skis run 6 / 71 / 66 to Furi, 1 h 06 both days), so the closure does not change them. The closure test itself: from Zermatt to the Testa Grigia end of Glacier Ride II. Outside the window: 55 min, the route rides Glacier Ride II down from Glacier Paradise. Inside: 1 h 09, the router skis Gobba di Rollin / Kilometro Lanciato to Plateau Rosa, takes the Testa drag lift and walks, and says "Matterhorn Glacier Ride II ... isn't running on Fri 15 Jan (closed 7 Jan-26 Feb: maintenance)". Last-ride times also differ by season date (Matterhorn Express 1 last ride 16:50 inside, 17:30 outside).

## Builder notes, round 2 (8 Dec 2026 session of 7 Dec)

### Live status (own commit f9ef1d3, fix 10d90c7)
- Italian side: cervinia.it `impianti` page every 10 minutes, parsed by `cervinoImpianti` (reads the `window.__NUXT__` payload by mapping function parameters to call arguments, never by evaluating it); only the CERVINIA IMPIANTI, CERVINIA PISTE and VALTOURNENCHE sectors are used (Liaison, Champoluc-type and Torgnon sectors are other companies). Closed code F; unknown codes are no information, never open. Hours are shown as published.
- Zermatt side: matterhornparadise.ch `facility-tab` pages (3000412 Gornergrat, 3000415 Sunnegga-Rothorn, 3000416 Glacier Paradise) read **once a day by the trip API only** (after 09:45 Zurich, 2 tries, 60 min retry; needs at least 15 lifts), stored under its own `live_reads` key and appended to the 10-minute reading by the API. The page never contacts matterhornparadise.ch. The Zermatt copy on cervinia.it is deliberately not used (the terms restrict reuse). Rack railway: four leg rows (Zermatt-Riffelalp ... Rotenboden-Gornergrat) become one reading for the Gornergrat Bahn.
- Credits are in `region.json live.credit` (both operators named, "checked once a day" for Zermatt); the app shows them in the help text/status line.
- Tests: `tests/live/zermatt-cervinia.test.mjs`, 7 tests (parsers on real 7 Dec 2026 captures, matching on the built area, the two rates, no literal closing script tag), fixtures in `tests/live/fixtures/`. `node db/sync_live_parsers.mjs --check`: up to date. `node db/sync_wx.mjs` and `node db/sync_conditions.mjs` run (the trip API copy of the weather points and avalanche settings now includes this area).
- **A bug found and fixed:** `live_parsers.js` is inlined into `<script type="text/x-skitrip">` by `assemble.py`; a literal closing script tag in a string (my first version) ended the block early and the whole page failed to load. Now written as `'</scr'+'ipt>'`, with a test.
- Not tested: the live engine against the real sites from the page (the harness blocks outside requests); the cards were not seen with live data.

### Weather
Open-Meteo `best_match`, one request per point on 7 Dec 2026 (48 hourly values of temperature, snowfall, precipitation, wind, cloud cover, freezing level): all 10 points returned full data (no nulls) and the returned elevation equals the one sent (the app sends `elevation`, so the model is corrected to the station height). Model left at `best_match` (no area-specific model checked). Result is "complete data", not an accuracy test.

### Camera, defaults, price
- Camera set by looking at overview shots: `tx 1500, tz 800, r 27000, rPhone 45000` (all three villages and the Gornergrat/Rothorn cluster in view on a phone). `defaults.walkRun = "Theodulgletscher"` (walk mode starts on that glacier run, seen in a shot); `from` Zermatt, `to` Breuil-Cervinia.
- Price: the research (`area_info.json`, trip-finder docs) has no nightly accommodation price in CHF (only lift-pass prices), so `tripPrice` is **not** set: the app default 100 +/- 30 CHF per person stays and is an owner question.

### Unmatched lifts and runs (retry from the cached OSM, no new Overpass query)
The cached query already returns every `way[aerialway]` and `way[piste:type]` in the box, so a missing line is not tagged in OSM. Names, refs and tags searched again: nothing new matched unambiguously. Theodul Express, Gobba di Rollin (lift), Désert and the Leisee shuttle have no OSM aerialway line. "Skilift Plateau Rosa (Matterhorn Glacier Paradise)" is most likely one of OSM's Plateau Rosa 1/2/3 t-bars (X4, X5, X3) that the Cervinia list already matches; not guessed which. The unmatched official run "Plan Maison - Cervinia" (5) is a duplicate row of "Plan Maison-Cervinia" (also run 5, matched to OSM ways 57871629 etc.). Carpets (Tappeto Cretaz, Tappeto Plan Maison, Wollipark, snowparks) exist in OSM as magic_carpet ways but the pipeline does not draw carpets. Runs 5a, bassa, Rotweng oben (OSM has one Rotweng way, ref 11), Testa-Bontadini 6a, Testa Grigia 80.1, the two Percorso battuto rows and Snowpark have no matching OSM line. Nothing was drawn by guess.

### Tasch shuttle
Out of scope: Tasch (the rail/car park below Zermatt, 5 km north) is outside the box and has no lift; no `Tasch` town or link was built.

### Seed SQL, ski-day check
- `db/seed_zermatt_cervinia.sql` (108 places: 46 huts, 59 spots, 3 towns; 5 areas; re-runnable; NOT applied; the regions row holds CH, the first of CH+IT).
- `checks/skiday_lap.mjs`: **PASS** on the Zermatt side (Sunnegga-Blauherd then Patrullarve; 2 lifts, 2 runs, stop at Buffet Bar Sunnegga; `checks/skiday_lap.txt`). On the Cervinia side (Plan Maison chair then the Cime Bianche gondola) the second ride is split in three by a 59 s stretch classified as "other" and counted as 3 lifts instead of 2 (informational line in the same file). Not investigated: `skiday.js` is shared; the track is synthetic (altitude follows the cable, positions on the lift line, 5 m/s).

### Tests
`node --test "tests/**/*.test.mjs"`: 187 pass, 4 fail = the known pg failures (catalogue, groups, live/daily, strava/server), same as BASELINE.md.

### Screenshots (iPhone size 390 x 844, assembled page, Fri 5 Mar 2027 09:00 Zurich; `checks/shots.py`)
In `source/shots/zermatt-cervinia/` (git-ignored; phone-overview, -run, -runit, -hut, -hutit, -rail, -plan, -trip, -brief); three small ones in `docs/five-more-areas/screens/zermatt-cervinia/`. Looked at all nine:
- Run card, Swiss side (61 Skiweg): Red, intermediate, gradient "measured on survey terrain data". Italian side (7.0 Ventina Goillet): Red, intermediate, gradient "(approximate)": both schemes read correctly; Swiss yellow descents draw as orange dashed ski routes.
- Hut cards: Chez Vrony (Swiss) and Rocce Nere (Italian) show hours (unconfirmed), description, phone.
- Gornergrat card: "Rack railway", 5,266 ft to 10,135 ft, 33 min ride, "Runs 08:24-20:03 (unconfirmed) open today (season 15 Nov-29 Mar)".
- Day Planner: a plan (11 mi, 7,989 ft down, 15 lift rides, lunch at Rifugio Guide del Cervino). Advanced Plus brief (fixture `tests/conditions/fixtures/zermatt-cervinia-calm.json` = the real 6 Dec 2026 SLF bulletins for CH-4222 and CH-4224 and AINEVA IT-23-AO-20 and -24, cut from the existing `slf-caamlv6.json` and `it23-caamlv6.json`): after accepting the rules, danger 2 and "Danger differs across the area: Zermatt 2, Monte Rosa ..." with both SLF and AINEVA credited.
- Trip finder: the prices read CHF ("CHF 140-CHF 260 a night for the group"). **One visual bug (shared code):** the currency prefix in the two price boxes is wider than the input's left padding, so "CHF" overlaps the first digit ("CH 100" / "+- CHF80"). `trip.js`/CSS pads for a one-character symbol.

## Section 2 checklist (evidence)
- [x] 3D terrain, Overview / Walk / Follow: overview and walk shots (walk on Theodulgletscher); Follow not shot separately. Swiss side swissALTI3D, rest GLO-30 (approximate).
- [x] Runs from OSM against the official list: 74 of 83 official rows drawn, 9 not in OSM (listed above); 445 pieces; colours by scheme.
- [x] Lifts: 49 of 59 official rows drawn (type, altitudes, ride minutes, last ride, direction): 3 reversed in OSM fixed, 5 of 6 stations within 15 m. 10 not drawn (see above). Rack railway type t with 39 track ways.
- [x] Run cards (number, colour, length, drop, gradient, sun window): Swiss and Italian shots.
- [x] Direction arrows, route focus, poles, trees, cabins: seen in overview, run, route shots (not tested one by one).
- [x] Villages: OSM buildings and streets for Zermatt, Breuil-Cervinia, Valtournenche (2,736 buildings).
- [x] Huts and apres (46), town spots (59), layers separate; hut cards viewed (Swiss and Italian).
- [x] Routing graph: quickest route both ways between all three villages; island test 49 of 49; lift hours; closure test inside and outside 7 Jan-26 Feb. [ ] "No blacks" and "Easiest" modes not run.
- [x] Live status: adapter, parsers on real captures, trip API sources, daily rule, tests. [ ] Not seen with live data on the page; Zermatt cards still say "live from the lift company" with the once-a-day note only in the hours text (shared-code request in STATUS.md).
- [x] Weather points (10) and model checked with Open-Meteo (full data); the chip reads "unavailable" in the offline harness.
- [x] Advanced Plus brief with both services (fixture); Day Planner plan.
- [x] Ski day check PASS (Zermatt side); Cervinia-side gondola split noted.
- [x] GPS "inside the mapped area" uses `bbox` (45.85-46.04 N, 7.59-7.82 E). [ ] `gpsExclude` not set: the box takes in no unwanted terrain that was noticed (Italian Valle d'Aosta side below Valtournenche is inside the box and mapped).
- [ ] My places, apres check, route home, plans and pins in the trip DB, offline (`sw.js`) and the iOS bundle: not exercised.
- [x] Catalogue entry via `assemble.py` (area listed, hidden) and seed SQL (not applied).

## Builder notes, round 3 (Verifier D1-D7, 7 Dec 2026)

- **D1 Theodul Express (not drawn, reason):** the cached OSM query (every aerialway way in the box) was searched again by name (Theodul, Plateau Rosa, Trockener Steg, Testa Grigia) and by position (all aerialways starting or ending in 45.92-46.00 N, 7.66-7.76 E). No chair lift is mapped on the Theodul glacier except `Furggsattel Gletscherbahn` (way 22341538, already used for Furggsattel). The only unused lines there are t-bars Plateau Rosa 1/2/3 and Testa (name-matched to their Cervinia rows), the platter Plateau Breithorn (X7), carpets, and `Grenzlift (stillgelegt)` (disused). Nothing matches by name or ends, so it stays undrawn: a real 6-chair (timetable 08:50-15:30, from 19 Dec) is missing from the map and the router until OSM draws it (owner/OSM question).
- **D2 altitudes:** every lift whose station altitudes are read from the terrain model or OSM now carries `confirm` with the note "station altitudes (base_m/top_m) are read from the terrain model or OSM, the operator publishes none" (prep_research.py `ALT_NOTE`), so the card shows `estimate` on the altitudes: 46 of 49 lifts (all 46 with `altitudesFromTerrain`; `u` has `alt`). Swiss rows included. Figures such as Glacier Ride I top 3770 and Ride II 3451/3780 stay estimates; the operators publish none (OSM way 618950310 has node `ele` 3458 to 3883 for Ride II, not used because the research is the source of record: confirm on a map or the operator).
- **D3 closure exercised** (`checks/closure.py`; output `checks/closure_inside.txt` Fri 15 Jan 2027 and `checks/closure_outside.txt` Fri 5 Mar 2027). Outside the closure the router rides Glacier Ride II in 5 of 5 trips that need it: Zermatt to Testa Grigia 1 h 04, Schwarzsee to Testa Grigia 37 min, Cervinia to Matterhorn Glacier Paradise 40 min, Valtournenche to Glacier Paradise 1 h 02, Testa Grigia to Glacier Paradise 18 min (and back down 18 min). Inside it never rides it and takes the detour: 1 h 18, 51 min, 58 min, 1 h 20, 27 min (Glacier Ride I from Trockener Steg, the Testa drag lift, skiing), with the warning "Matterhorn Glacier Ride II ... isn't running on Fri 15 Jan (closed 7 Jan-26 Feb: maintenance)" on the routes that end at the lift's own stations. The town-to-town trips (Zermatt to Cervinia and back) never use Ride II on either day, so for those the closure changes nothing (1 h 20 / 1 h 08 both days). Island check re-run both days: 49 of 49 reachable, all towns both ways.
- **D4 Matterhorn Express 3.1:** OSM way 333301451 is drawn Schwarzsee (2583 m) to Furgg (2432 m): downhill in the forward direction, so Furgg to Schwarzsee is the climb and was not rideable. Now `rideDown: true` (both ways). The timetable has one row "Schwarzsee - Trockener Steg" for 3.1 and 3.2, so 3.1 takes 3.2's hours (08:50, last ride 16:15 on 5 Mar; copied by prep_research.py, noted).
- **D5 huts (own pages, one fetch each, 7 Dec 2026):** Findlerhof (findlerhof.ch): daily 11:45-16:00, kitchen 11:45-15:00, winter 5 Dec 2026 to 10 Apr 2027: fixed, no longer unconfirmed. Chez Vrony (chezvrony.ch): daily 11:30-16:00, two table services, winter 5 Dec 2026 to 11 Apr 2027: fixed. Fluhalp not fetched (redirect not followed): still unconfirmed.
- **D6 bus 571 return legs:** `fix_links.py` (run after build.py, before mk_region.py) computes both directions from `research/transport.json`: Express 1 to Sunnegga 420 s / back 510 s; Express 1 to Gornergrat 540 s / back 1,110 s (Bahnhof is not on direction 1: Bahnhof to Spiss on direction 0 then Spiss to Talstation on direction 1); Sunnegga to Gornergrat 300 s / back 750 s. The app's bus link has one time for both ways, so `t` is the LONGER of the two (never a quicker bus than the timetable) and `tAB` / `tBA` keep both; links carry `confirm`. Effect: Zermatt to Cervinia 1 h 20 (was 1 h 19), Cervinia to Zermatt 1 h 08 (was 1 h 06). Shared request: per-direction `t` (tBA) in the app.
- **D7 Breuil-Plan Maison:** hours read on cervinia.it/en/impianti (fetched 7 Dec 2026, the rendered list; the Nuxt payload carries none while the lifts are closed): the page prints two rows both named "Breuil-Plan Maison": 08:30-4:50 (= 16:50) and 08:45-4:00 (= 16:00). Assigned by page order: cable car (FU) 08:30-16:50, gondola (TC) 08:45-16:00 (marked `confirm`, the pairing is by order). Plateau Rosa 1/2/3, Testa, Gobba di Rollin: not on the page's list, no hours (card shows the default, unconfirmed). The page's "Plateau Rosa" 09:00-16:10 and "Cime Bianche Laghi" 09:00-16:20 equal the research rows already built.
- **Shared fixes merged (release/five-more-areas, 97893ac):** CHF prefix width and the per-row `daily` mark. `status.js` now sets `daily: true` on the matterhornparadise.ch (zbag) rows only (the hours text no longer carries "checked once a day"). Seen on the phone: Zermatt lift card "Open today · 08:30 - 17:30 · live status checked once a day"; Cervinia lift card "Open now · 09:00 - 16:20 · live from the lift company"; trip finder price boxes "CHF 100" / "± CHF 30" without overlap (`checks/shots.py liftz liftit trip`, rows injected through `__live.apply`; the real feeds were not read). Test: `tests/live/zermatt-cervinia.test.mjs` (8 tests).

