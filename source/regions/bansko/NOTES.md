# Bansko: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 08 Dec 2026 14:47 UTC by `python3 source/pipeline/build_region.py bansko` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N41_00_E023_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-08 14:29 UTC, OSM data as of 2026-12-08T14:28:13Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 242 × 268 = 64,856 nodes at 50 m over bbox s 41.735 w 23.375 n 41.855 e 23.52.
- Height range 840–2903 m. `hm.txt` is Uint16 of (h − 500) × 10, so it covers 500–7053 m: no clipping.
- Tree cover by height band (WorldCover): 800: 4%; 900: 15%; 1000: 66%; 1100: 88%; 1200: 99%; 1300: 100%; 1400: 100%; 1500: 99%; 1600: 97%; 1700: 97%; 1800: 96%; 1900: 97%; 2000: 91%; 2100: 82%; 2200: 60%; 2300: 38%; 2400: 20%; 2500: 9%; 2600: 1%; 2700: 0%; 2800: 0%.
- Fast load (`build.json` fastLoad): 7,652 of 15,960 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

19 of 19 official lifts drawn from OSM. 27 of 28 stations are within ±15 m of the official altitude; 1 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Todorka | c | 1725 | 1720 (-5) | 2428 | 2421 (-7) | ride time estimated |
|  | Banderitsa 1 | c | 1604 | 1599 (-5) | 2230 | 2227 (-3) |  |
|  | Shiligarnika | c | 1721 | 1717 (-4) | 2204 | 2199 (-5) |  |
|  | Mosta | c | 1626 | 1633 (+7) | 2207 | 2208 (+1) |  |
|  | Banderitsa 2 | c | 2228 | 2221 (-7) | 2529 | 2521 (-8) |  |
|  | Kolarski | c | 1598 | 1599 (+1) | 1914 | 1908 (-6) |  |
|  | Chalin Valog | c | 1150 | 1156 (+6) | 1475 | 1466 (-9) |  |
|  | Tsarna Mogila | c | 1590 | 1590 (+0) | 2461 | 2461 (-0) | ride time estimated, no official altitude: terrain used |
|  | Plato | c | 2143 | 2140 (-3) | 2518 | 2514 (-4) |  |
|  | Stara kotva | s | 1691 | 1698 (+7) | 1879 | 1894 (+15) |  |
|  | Detska kotva | s | 1731 | 1734 (+3) | 1876 | 1892 (+16) | top off > 15 m |
|  | Vlek Chalin | s | 1135 | 1141 (+6) | 1220 | 1224 (+4) |  |
|  | Baby Drag (Bansko gondola base) | s | 993 | 993 (+0) | 1000 | 1000 (+0) | ride time estimated, no official altitude: terrain used |
|  | Gondola Bansko - Chalin Valog | g | 994 | 993 (-1) | 1467 | 1465 (-2) | ride time estimated |
|  | Panitsa B | s | 1603 | 1601 (-2) | 1653 | 1657 (+4) |  |
|  | Panitsa D | s | 1588 | 1588 (-0) | 1591 | 1591 (+0) | ride time estimated, no official altitude: terrain used |
|  | Panitsa A | s | 1591 | 1591 (-0) | 1598 | 1598 (-0) | ride time estimated, no official altitude: terrain used |
|  | Panitsa C | s | 1598 | 1598 (-0) | 1604 | 1604 (-0) | ride time estimated, no official altitude: terrain used |
|  | Gondola Chalin Valog - Banderishka Poliana | g | 1467 | 1465 (-2) | 1594 | 1595 (+1) | ride time estimated |

### Runs

- 51 OSM run ways in the box; 47 kept as run pieces (4 removed as phantoms or duplicates).
- 19 of 21 current official runs matched to OSM; 2 missing from OSM: Connection with Shiligarnik 1 (Bansko), Tsarna Mogila (Bansko).
- Named OSM runs not on the official list (kept with OSM colour): none.
- Piste length on the map by kind: B 20.3 km, K 2.5 km, R 11.2 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Ski road No. 1 / top-to-town run (17) | Bansko | 16000 | 7910 | -50.6% | 9110 | 1600 | 712 | -55.5% | — | 1705–993 | outside 5% |
| Tomba (9) | Bansko | 2567 | 1790 | -30.3% | 1670 | 925 | 602 | -34.9% | — | 2201–1599 | outside 5% |
| Todorka (6) | Bansko | 1690 | 1226 | -27.5% | 1076 | 470 | 424 | -9.8% | — | 2306–1882 | outside 5% |
| Shiligarnik 1 (5) | Bansko | 2047 | 1922 | -6.1% | 1871 | 487 | 420 | -13.9% | — | 2199–1780 | outside 5% |
| Chalin Valog 2 (15) | Bansko | 1429 | 1407 | -1.5% | 1364 | 310 | 306 | -1.4% | — | 1462–1156 | within 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| VIP Room Club | — | 1599 |
| Bachvite (The Barrels) / Restaurant Buchvite | — | 1597 |
| Shtekite (fast food, The Poles) | — | 1599 |
| Cafe Chajnika | — | 1600 |
| Bla-Bla Restaurant | — | 1717 |
| Kolibata | — | 1113 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Bansko | 3598 | 848 | 87 | 41.822, 23.468, 41.846, 23.505 |

### Transport links

0 bus and 0 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 26,680 |
| hm.txt | 172,952 |
| osm_towns.json | 429,482 |
| spots.json | 5,223 |
| roads.json | 5,997 |
| patches.json | 1,706 |
| runs_official.json | 296 |
| lifts_official.json | 9,571 |
| forest.txt | 86,476 |

### Mismatch log

- **hut / not-placed** (6)
  - 180 degrees Ristorante (180° restaurant & bar): no fixed position (map: false or no lat/lon), left off the map
  - Kozela (fast food): no fixed position (map: false or no lat/lon), left off the map
  - The Goat: no fixed position (map: false or no lat/lon), left off the map
  - Umbrella bars: no fixed position (map: false or no lat/lon), left off the map
  - Peshterite (The Caves): no fixed position (map: false or no lat/lon), left off the map
  - Snow Road bar: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (5)
  - Tsarna Mogila: no official base/top altitude, terrain heights used
  - Baby Drag (Bansko gondola base): no official base/top altitude, terrain heights used
  - Panitsa D: no official base/top altitude, terrain heights used
  - Panitsa A: no official base/top altitude, terrain heights used
  - Panitsa C: no official base/top altitude, terrain heights used
- **lift / skipped** (1)
  - OSM 255966686 magic_carpet Banderischka Polyana (magic carpet: not drawn)
- **run / colour** (5)
  - Chalin Valog 2: OSM K, official R (OSM 28007937)
  - Strazhite: OSM B, official R (OSM 28014230)
  - Chalin Valog 1: OSM B, official R (OSM 28015243)
  - Plato 2: OSM B, official R (OSM 28023326)
  - Chalin Valog 1: OSM K, official R (OSM 911566852)
- **run / missing-from-osm** (2)
  - Bansko 10a Connection with Shiligarnik 1 (blue): on the official list, not in OSM
  - Bansko 14 Tsarna Mogila (red): on the official list, not in OSM
- **run / name** (25)
  - OSM 28007937 ref 15 'Чалин валог 2' is official 15 'Chalin Valog 2': official name used
  - OSM 28013485 ref 1 'Шилигарник 1' is official 1 'Kolarski': official name used
  - OSM 28013751 ref 10 'Шилигарник 2' is official 10 'Shiligarnik 2': official name used
  - OSM 28013754 ref 5a 'Шилигарник 1' is official 5a 'Connection with Shiligarnik 2': official name used
  - OSM 28013756 ref 7 'Старата писта' is official 7 'Stara pista': official name used
  - OSM 28013757 ref 8 'Юлен' is official 8 'Ulen': official name used
  - OSM 28013758 ref 5 'Шилигарник 1' is official 5 'Shiligarnik 1': official name used
  - OSM 28013759 ref 9 'Алберто Томба' is official 9 'Tomba': official name used
  - OSM 28013760 ref 4 'Шилигарник 1' is official 4 'Balkaniada': official name used
  - OSM 28013762 ref 12 'Стражите' is official 12 'Strazhite': official name used
  - OSM 28013764 ref 4a 'Балканиада' is official 4a 'Connection with Todorka': official name used
  - OSM 28013766 ref 5a 'Шилигарник 1' is official 5a 'Connection with Shiligarnik 2': official name used
  - OSM 28013767 ref 4 'Балканиада' is official 4 'Balkaniada': official name used
  - OSM 28013768 ref 4 'Шилигарник 1' is official 4 'Balkaniada': official name used
  - OSM 28014230 ref 12 'Стражите' is official 12 'Strazhite': official name used
  - OSM 28014350 ref 1 'Балканиада' is official 1 'Kolarski': official name used
  - OSM 28014761 ref 6 'Шилигарник 1' is official 6 'Todorka': official name used
  - OSM 28014775 ref 6 'Шилигарник 1' is official 6 'Todorka': official name used
  - OSM 28015025 ref 16 'Чалин валог 1' is official 16 'Chalin Valog 1': official name used
  - OSM 28015243 ref 16 'Чалин валог 1' is official 16 'Chalin Valog 1': official name used
  - OSM 28023313 ref 3 'Плато 1' is official 3 'Plato 1': official name used
  - OSM 28023326 ref 11 'Плато 2' is official 11 'Plato 2': official name used
  - OSM 911566851 ref 15 'Чалин валог 2' is official 15 'Chalin Valog 2': official name used
  - OSM 911566852 ref 16 'Чалин валог 1' is official 16 'Chalin Valog 1': official name used
  - OSM 1357212485 ref 2 'Banderitza' is official 2 'Banderitsa': official name used
- **run / named** (21)
  - OSM 28007931 'Ски път' is 'Ski road No. 2' (patches.json nameRuns: OSM "Ски път" ref 2 (novice, 2.3 km, Mosta bottom to the Chalin Valog mid-station); OSM re…)
  - OSM 28013487 'Алберто Томба' is 'Tomba's sleeve' (patches.json nameRuns: OSM "Алберто Томба" ref 9а: the 9a is typed with a Cyrillic a, so the ref does not match t…)
  - OSM 28015241 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 28022048 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 28022050 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 28022475 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 72664157 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 472694162 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 605934726 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 605934727 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384550 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384553 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384554 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384558 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 718384559 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 945029794 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 945029795 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 945029796 '' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 1149307771 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
  - OSM 1357208430 '' is 'Kolarski' (patches.json nameRuns: unnamed OSM piece from the Kolarski chair top down to where OSM ref 1 (Kolarski) continues…)
  - OSM 1590029476 'Банско' is 'Ski road No. 1' (patches.json nameRuns: the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola …)
- **run / removed** (4)
  - OSM 28016351 '' 20 m: unnamed 22 m stub at the Kolarski chair top: not a run
  - OSM 1357208429 '' 20 m: unnamed 22 m stub at the Kolarski chair top: not a run
  - OSM 28022475 '' 9 m: duplicate of OSM 718384558 'Ski road No. 1'
  - OSM 718384553 '' 11 m: duplicate of OSM 718384554 'Ski road No. 1'
- **run / skiroad-added** (1)
  - 7 member ways of OSM relation 12734496 (route ref 1 = Ski road No. 1) have no piste:type in OSM: drawn as pieces of the ski road (build.py)
- **spot / not-placed** (20)
  - Happy End
  - Tipsy 360 Après Ski Bar
  - Hub 360 (Bar 360)
  - Queen's Pub
  - Morris Bar
  - Contrabar
  - Night Bar Base Camp
  - Piano Bar Sing Sing
  - Jack's House
  - Flash Club
  - Oxygen Club
  - Platinum Casino
  - Mehana Byrdareva
  - Mehana Hadji Georgi
  - Mehana Dedo Tase
  - Dumanova Tavern
  - Tavern Banski Aiduti
  - Tavern Staria Komita
  - Ginger Bar & Diner
  - Smokey Mountain Bar & Grill
<!-- build_region:end -->

# Builder notes (Sonnet high, round 1, 8 Dec 2026; outside the build_region markers, kept on rebuild)

## Sources
- Operator Yulen AD, banskoski.com (lift table, run list, hours, price page, news), read 7 Dec 2026 by the researcher; third-party altitudes and ride times from remontees-mecaniques.net (the operator gives only the rise), all `confirm`.
- OpenStreetMap (ODbL) via Overpass: lifts, pistes, huts and places, village buildings (3,598), streets. OSM answer of 8 Dec 2026 14:28 UTC. Terrain: Copernicus GLO-30 (the only open DEM; marked approximate in `run_facts.json`), forest ESA WorldCover.
- Weather: `best_match` resolves to ICON-EU for Bulgaria (a test request of 8 Dec 2026 gave the same hourly temperatures as `icon_seamless` and `icon_eu`; ECMWF, GFS and Meteo-France differ). Kept as `best_match`; `weather.modelNote` says so.

## Builder decisions
- One area and one sub-area, "Bansko" (the research has one sub-area; the zones Chalin Valog and Shiligarnika are places on the map, not sub-areas).
- **Gondola** is two lifts joined at the Chalin Valog mid-station (OSM has two ways, 3,297 m and 2,913 m; research 6,233 m total): "Gondola Bansko - Chalin Valog" and "Gondola Chalin Valog - Banderishka Poliana". The mid-station name is OSM's and the research's; the operator page does not name it (`confirm`). Both share the operator's one gondola hours (08:30 to 17:00).
- **Ski roads** (official runs 17 and 18) are orange on the official map. OSM tags their pieces `novice`/`easy`, so they are drawn **blue** (the groomed way home), `research/runs_official.json` `colour_note` says so. Ski road No. 1 is 18 OSM pieces: OSM relation 12734496 (route ref 1) and the `Банско` ref 1 / 1а ways; seven relation members have no `piste:type` in OSM (highway=track) and `build.py` draws them as downhill pieces. Ski road No. 2 is OSM way 28007931. OSM refs 1 and 2 would otherwise match Kolarski (run 1) and Banderitsa (run 2): `patches.json` `nameRuns` fixes this by way id. Run `9a` (Cyrillic "а" in the OSM ref) is named the same way.
- OSM piste names are Cyrillic; runs match by the official run number (`numberedAreas: ["Bansko"]`, OSM `piste:ref`), and the official English names are shown. Lift pairing is by OSM way id (`prep_research.py` `OSM_ID`).
- **Run lengths** are measured from OSM lines (the operator publishes none); `dataNotes` says so. Run kinds are the operator's colours (official over OSM; 5 differences logged in the mismatch log, e.g. Chalin Valog 1 and 2 are black or blue in OSM, red officially).
- **Hours by date range** (`closes`): gondola 08:30-17:00; Banderitsa 2 from 09:00, last ride 16:15; Plato from 09:00, last 16:00; all other lifts 08:45-16:15. Source: operator lifts page, read 7 Dec 2026 (undated page, no 2026/27 timetable). The research ranges began on 19 Dec (launch); they now begin 1 Dec (price page season start) with the 19 Dec launch and staged opening in the note and `seasonNote`. Season 1 Dec 2026 to 11 Apr 2027.
- **Tsarna Mogila** (chair, run 14): drawn, `closed` for the whole season, `confirm`. The operator page showing "Closed" on 7 and 8 Dec does **not** prove it: most lifts show Closed on those days because the season has not started. The evidence is the 2016 catalogue, which counts 15 lifts including a closed Tsarna Mogila, and the absence of the lift from skiresort.com and remontees-mecaniques.net. It is not reachable from the network (no OSM run to its bottom); run 14 is not in OSM.
- **Panitsa B length (412 m)** is matched to an unnamed operator row (drag 412 m, rise 52 m) by the builder's guess; the operator names "Panica B" as a 100 m baby drag. The length is `confirm` (`length_guess` in `research/lifts_official.json`); OSM measures the platter at 389 m.
- **Three huts at one station:** VIP Room Club, Shtekite and Cafe Chajnika are all "Banderishka Poliana" on the operator page and OSM has none of them, so their pins are fanned 18-20 m around the Banderitsa 1 bottom station (not real positions, `confirm`).
- **Peak labels** were Cyrillic only; `build.py` now wraps `places.peaks` (area-local) and uses OSM `name:en` / `int_name` / `name:latin`, else the Bulgarian streamlined transliteration (Vihren, Todorka, Golyama Strazha, Kalyata...).
- **Town label stays** at 41.8297 N 23.4795 E: it is 351 m from the gondola base and 380 m from the ski-road end, which is the router's "walk 0.2 mi"; where the bars, mehanas and hotels are. Moving it onto the gondola base would change every town route and make the walk look like zero.
- **Four OSM-only beginner lifts** are drawn, `confirm`: Baby Drag at the gondola base and Panitsa A, C, D (rope tows); Panitsa B (platter) is on the operator list. The OSM magic carpet at Banderishka Poliana (way 255966686) is not drawn (the pipeline does not draw carpets). `lifts_official.json` `lifts_not_drawn` keeps it.
- **Huts: 6 of 12 placed.** OSM: The Barrels (Bachvite) and Kolibata. At the lift station of the area the operator names (not the building, `confirm`): VIP Room Club, Shtekite, Cafe Chajnika (bottom of Banderitsa 1, Banderishka Poliana), Bla-Bla Restaurant (bottom of Shiligarnika). Not placed (no OSM place and no position in the research): 180 degrees, Kozela, The Goat, Umbrella bars, Peshterite, Snow Road bar.
- **Town spots: 20 of 40 placed** (19 by OSM name, hand-matched; Dedo Pene had a position already). Not placed: the 14 bars and clubs not in OSM (Happy End, Hub 360, Tipsy 360, Queen's Pub, Morris, Contrabar, Base Camp, Sing Sing, Jack's House, Flash Club, Oxygen Club, Platinum Casino) and taverns Hadji Georgi, Dedo Tase, Byrdareva, Dumanova, Banski Aiduti, Staria Komita, Ginger Bar, Smokey Mountain.
- **Town label (history)** "Bansko" is at 41.8297 N 23.4795 E (Pirin Street, about 400 m from the gondola base), not the town centre 1 km away, so the planner walks from the ski-road end and the gondola to the label. Walk 0.2 mi "off the piste" at the ski road end is the router's wording.
- **Transport:** no public bus or GTFS found; `roads.json` has no bus links; the gondola is the link. `transport.json` used as is (all `confirm`); hotel shuttles are not published, no bus invented. Razlog (9 km) has no lift access and is not a booking town.
- **Live status: no adapter, nothing added to `source/app/*`.** The operator site is HTML only (no feed, no ids or timestamps), its website terms are silent and its mobile-app terms say personal, non-commercial use; owner policy: not at all until asked. The parsed live sample stays in `research/` as data.
- **Avalanche: not rated** (no `avalanche` key). No EAWS bulletin for Bulgaria; avalanche.bg (volunteer) returned 403 and has no known feed. The app shows "no avalanche bulletin source for this area yet" (screenshot `advanced_brief.png`).
- **`tripPrice` EUR 45 ± 20 per person, `confirm`:** no dated price found; derived from Booking.com's all-year GBP averages with an approximate unsourced exchange rate (basis text in region.json). Owner question Q5.

## Every U-kind, off-piste or touring piece (listed before the Verifier)
- **No piece has kind U**, no freeride / backcountry piste was left out or drawn, and no off-piste or touring route is on the map. All 47 pieces are blue (B 60% by length), red (R 33%) or black (K 8%); black = Tomba (9) and Tomba's sleeve (9a) only.
- Every piece is a named official run except three unnamed OSM pieces kept with OSM colour: OSM 28013752 (easy, 282 m, beside the Kolarski chair top) and OSM 584217815 (intermediate, 321 m, near Chalin Valog), both short connectors; none is an itinerary. Cross-country and biathlon tracks (nordic relation 380223 and ways) are not downhill and are not read by the pipeline.
- Official runs with no OSM piste: 10a (Connection with Shiligarnik 1), 14 (Tsarna Mogila, closed). 19 of 21 matched.
- `run_facts.py` reports "drawn uphill: Ski road No. 1": the run is a chain of 18 pieces that includes the parallel 1а variants, so its length, drop and gradient are the whole chain, not one line. The planner skis it downhill in the route proofs (Todorka to Bansko 25 min).

## Section 2 checklist (evidence)
| Box | Evidence |
|---|---|
| Map, terrain, lifts, runs, huts, spots, buildings, roads, routing both ways | 19 lifts (14 research rows, the gondola as two sections, 4 OSM-only beginner lifts), 47 run pieces under 19 names, 6 huts, 20 spots, 3,598 buildings; `checks/islands.txt`: 18 of 19 lifts reachable from the town gondola and back (Tsarna Mogila not); Bansko to Todorka, Chalin Valog, Shiligarnika, Plato, Banderitsa 2 and back by ski road all route |
| `run_facts.json`, `slope.json` | 47 runs, all `glo30` ("approximate"), 14 KB / 46 KB |
| Day Planner | screenshot `day_planner.png` |
| Weather | 10 points on drawn stations, `model: best_match` (= ICON-EU); `node db/sync_wx.mjs` left to the joint Check |
| Avalanche | not rated (see above), brief screenshot shows the no-source text |
| Live status | none, reason above |
| Bus/train links | none exist (no public bus found) |
| Lift hours, closed | hours by range with source and checked date; Tsarna Mogila closed; no train |
| `bookingTowns`, `tripPrice` | one town, Bansko (B 60 / R 33 / K 8, 33.5 km, 19 lifts), Booking.com and Airbnb queries; EUR 45, `confirm` |
| Seed | `db/seed_bansko.sql`, 3 upserts, not applied |
| Screenshots | 5 PNGs in `docs/areas-west/screens/bansko/` (port 8702, clock 14 Jan 2027 12:30 UTC) |
| `VERIFY.md` | not written (the Verifier does it) |

## Gaps
- Run lengths and drops are OSM-measured (the operator publishes none; the "official" figures in the validation table are aggregator or 2016-catalogue numbers). **Tomba:** Tomba (1,670 m) plus Tomba's sleeve 9a (877 m) = 2,547 m against the aggregators' 2,567 m (-0.8%): the aggregator figure is Tomba with its connector, so the validation row (1,790 m model, -30%) compares one run with two, and OSM does not measure short. Their 925 m drop looks unreliable (Tomba starts at about 2,198 m on the map; 925 m would start near 2,520 m). **Shiligarnik 1** is 6.1% short on length and 13.9% short on drop against the aggregator figures (1,922 m / 420 m against 2,047 m / 487 m); the OSM line is not checked further. **Todorka's** run starts about 120 m below the lift top (OSM run top 2,306 m, lift top 2,428 m), so the drawn run misses its upper part (1,226 m / 424 m against 1,690 m / 470 m). The 16 km "top to town" run (2016 catalogue) is not one run on the map; **Ski road No. 1** is drawn from the bottom of Shiligarnika (1,735 m) to the gondola base (about 7.9 km, 712 m drop), so its card shows half the catalogue figure: `dataNotes` says why.
- **Altitude fixes (Verifier, round 2):** Kolarski base set to 1,598 m (top 1,914 m minus the operator rise of 316 m; the database's 1,538 m gave a 376 m rise; terrain 1,599 m) and Mosta base to 1,626 m (top 2,207 m minus the rise of 581 m; the database's 1,657 m gave 550 m; terrain 1,633 m). Both are derived values, `confirm`, with the database figure kept as `base_m_research`. 27 of 28 stations are now within 15 m of the terrain.
- Gondola last ride up and down, ski-road closing time, per-lift opening dates: not published (Q4).
- 6 huts and 20 spots have no position; the 3 beginner-lift stubs and carpets are not itemised by the operator.
