# Gudauri-Kobi (Georgia): build notes

Area builder, card F, round 1 (7 Dec 2026). Branch `area/gudauri`. Nothing live: `region.json` has `hidden: true`, `showUnconfirmed: true`. The block between the build_region markers further down is rewritten by every build; everything above it is kept.

## Files
| File | What |
|---|---|
| `region.json`, `build.json`, `patches.json` | area settings, pipeline settings, run name patches (5 `nameRuns`) |
| `build.py` | area-local wrapper around `build_region.py` (run it instead): English peak names, `checks/run_model.json`. Shared code untouched |
| `prep_research.py` | area-local, idempotent: type letters, Kobi-chain `osm_id`s, altitude conflicts, OSM venue/hut coordinates (provenance in each row) |
| `research/*.json` | E1-E6 research (6 Dec) plus the prep edits |
| `data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `roads.json`, `huts.json`, `spots.json`, `runs_official.json`, `lifts_official.json`, `run_facts.json`, `slope.json` | generated |
| `db/seed_gudauri.sql` | `node db/gen_seed.mjs gudauri source/regions/gudauri/db/seed_gudauri.sql`: region, 1 area, 18 places. **Not applied.** Same form as Mayrhofen's seed |
| `checks/route_check.py`, `checks/skiday_lap.mjs`, `checks/run_lengths.py` | routing / island check through the assembled page; synthetic ski-day lap (PASS: 3 lifts, 2 runs, hut stop at "2300") |

## Size, measured (not picked)
Published figures: 34.8 / 36.8 / 52 / 70 / 76 km, lifts 15 / 17 / 18 / 21 (`research/area_info.json` conflicts).
- **Method:** OSM `piste:type=downhill` ways inside the bbox (Overpass, data of 7 Dec 2026, 07:55 UTC), `area=yes` polygons dropped, each way resampled at 20 m on the 30 m terrain (slope distance), duplicates not summed (the build's own run model).
- **Result: about 34 km** of marked piste on the lifts that run: 40.4 km in all (48 ways) minus 6.5 km of Sadzele runs (the Sadzele chairlift has not run for several seasons). That 34 km includes 2.8 km of unnamed link ways. By colour on the map: blue 25.7 km, red 8.1, green 4.1, black 2.5 (Sadzele runs included in this split). Operator runs missing in OSM (not counted): Kobi 1 and Kobi 3 (6.2 km by the operator catalogue), Tatra 2/3, Soliko 2, Firni 1, Khada 2, Snow Park 2, New Goodaura 2 and the carpets. So the true figure sits a little above 34 km; skiresort.com's 34.8 km agrees. The 52-76 km claims are not supported by the map.
- **Lifts:** 15 on the operator list (gudauri.com, 6 chairs, 4 gondolas, 4 drags, 1 carpet): **12 drawn** (4 gondolas Goodaura, Firni, Kobi, Truso; 6 chairs Pirveli, Soliko, Shino, Kudebi, Kikilo, New Goodaura; drags Snow Park and Zuma) and 3 not in OSM (Alpina, Bombora, Juvenile magic carpet). OSM also has two unnamed magic carpets (skipped, as in other areas), the idle Sadzele chair and the Khada chair (off the operator list); both are left out. MTA's own page says 21 lifts (counts Kobi twice, Sadzele, more carpets): not reconciled. Headline and description say "about 34 km".

## Decisions
- **Sub-areas:** one area "Gudauri-Kobi" (Kobi is lift-linked), sub-areas Gudauri, New Gudauri, Kobi. Research sub-area "Kobi (Kazbegi side)" renamed Kobi. Both booking towns use the same slopes.
- **Lift types:** the research letter `d` is not a pipeline letter; drags are `s`.
- **Kobi chain:** Firni (Gudauri to Kobi Pass 2963 m), Kobi (pass down to the middle station 2519 m), Truso (middle station to the Kobi valley station, about 2000 m). OSM names the pieces "Firni", "Kobi 2", "Kobi 1": paired by `osm_id` (OSM numbers from the valley, the operator from Gudauri). Routing Gudauri village to Truso valley station: 40 min (Shino, Firni, Truso), back 36 min (Truso up, Kobi down); both ways found.
- **Altitude conflicts:** the operator list gives Kikilo base 2500 m and New Goodaura top 2560 m; the OSM lines (1294 m / 1234 m, within 8% of the operator lengths) end at 2342 m / 2383 m on the terrain model, and three piste ends meet those stations. The operator figures are not used for those two ends (terrain height of the OSM station used, card marked unconfirmed, operator value kept in `base_m_operator` / `top_m_operator`). Other lifts agree within about 25 m. Owner question.
- **Snow Park:** OSM still draws the old 3-seat chair (839 m); the operator says a 620 m drag replaced it. Kept as the drag, noted on the card.
- **Runs (22 of 36 official matched):** names match operator names exactly in OSM for 17 (Tatra 1, Kudebi 1-3, Zuma-1/2 ...). Five `nameRuns` by position and length (judgements, marked in `patches.json`): Snow Park 1 (two OSM pieces), Firni 2 ("Frini" in OSM, sic), Kobi 2, Khada 1, New Goodaura 1. 14 official runs have no way in OSM and are not drawn: Tatra 2, Tatra 3, Soliko 2, Bombora, Snow Park 2, Khada 2, Firni 1, Kobi 1, Kobi 3, Baby, three carpets, New Goodaura 2. One OSM-only named run "Kobi" (531 m) is kept with its OSM colour. Colours: operator catalogue (green/blue/red/black, scheme `ge`); the catalogue and the operator map disagree on Sadzele (opposite way round), Kikilo and New Goodaura 1: catalogue used, `confirm`. Sadzele runs are drawn (they are on the operator list) but no lift reaches them.
- **No operator run numbers** (names + a digit per lift); `numberedAreas` empty.
- **Terrain:** Copernicus GLO-30, "approximate" (`run_facts.json` sources: glo30 for all 48 runs; TERRAIN.md). Grid 40 m, 112,312 nodes, `hBase` 1300 (terrain 1370-3372 m). Camera tuned from the first shot (the box is mostly empty: the lifts fill its middle third).
- **Weather:** 10 points at lift stations (OSM way ids as sources, altitudes from the operator list; positions `confirm`). `weather.model` = `best_match`. Test, 7 Dec 2026, one request each for 42.4813 N 44.4932 E: `best_match`, `icon_seamless`, `gfs_seamless` and `ecmwf_ifs025` all answered with grid elevation 2396 m (the point is a 2150 m slope; the lift stations run 1989-2993 m), temperatures -7.5 / -8.2 / -8.8 C at noon against `best_match` -10 C at 00:00 (different hours, not compared). No regional high-resolution model covers Georgia, so `best_match` is the global blend; a named model would add no accuracy and would break the common code path. The app's own band/elevation correction (`wx.js`, band and vz) handles the 400-600 m gap; risk: global models are coarse (about 9-25 km), poor on a steep mountain site. Owner can ask for a profile-based check against a real station after opening.
- **Avalanche:** no `avalanche` key (Avalanche Georgia's CAAML endpoint needs an email to zvavisaqartvelo@gmail.com: owner Q4, nobody contacted). What the app shows (checked in the built page, `docs/five-more-areas/screens/gudauri/phone-advplus.png`): opening Off-piste conditions (Advanced Plus) gives, after the acceptance screen, "Off-piste conditions. There is no avalanche bulletin source for this area yet, so SkiTrip shows no off-piste information here." (`cond.js render`), no brief, no danger chip. The "Flag N/NE/E > 2400 m" slope overlay button is still on the map (generic; `SnowRules.TREELINE` falls back to 2000 m, only used with a bulletin).
- **Live status: none (policy, plan section 7).** mta.ski is in test mode, its status page loads by script only, its terms were never read, and no feed URL is public; gudauri.com has no per-lift status. No adapter was written and no mta.ski API was called. **Re-check trigger:** when mta.ski leaves test mode (the home page stops showing "?" for lifts), find the feed in a normal browser network view, read the terms first, take one sample; if open every 10 min, if restricted once a day or none. Lift identification names are in `research/live_and_transport.md`.
- **Lift hours:** one resort-wide window 10:00-17:00 from 20 Dec 2026 to 18 Apr 2027 (operator pages, no per-lift hours; `confirm`). Night skiing Fri/Sat 20:00-22:00 is not shown (no lift list for it).
- **Season:** 20 Dec 2026 (operator via madloba.info, 28 Oct 2026); closing about 18 Apr 2027 is skiresort.com only: `confirm`.
- **Transport:** none published; `transport.json` has no lines and the map has 0 bus and 0 walk links. No islands: every drawn lift is reachable from Gudauri village and back (30 of 30 routes, `checks/route_check.py --lifts`, clock Fri 15 Jan 2027 11:30 Tbilisi). Alpina and Bombora are not drawn so are not in the graph. The Gudauri-Kobi road is closed in high avalanche danger (news reports, 1tv.ge via research): not modelled.
- **Booking towns:** Gudauri and New Gudauri, level split from the built map (round 2, idle Sadzele runs left out: blue 73 %, red 13 %, green 13 %, black 0 % of named run length, 31.1 km, 12 lifts), Booking.com `Gudauri, Georgia` / `New Gudauri, Georgia`, Airbnb `Gudauri--Georgia` / `New-Gudauri--Georgia`.
- **tripPrice: 130 ± 40 GEL per person a night (estimate, `confirm`).** Priceline Gudauri hotel list: starting rates about 85 to 122 USD a double room (not winter-dated); National Bank of Georgia rate 2.5902 GEL per USD on 5 Dec 2026 (https://nbg.gov.ge/gw/api/ct/monetarypolicy/currencies/en/json?currencies=USD) gives about 220 to 316 GEL a room, 110 to 160 each for two. Checked 7 Dec 2026. Replace with a winter-dated price when the owner has one.
- **Peak labels:** done area-locally in `build.py` (round 2, below).

## Round 2 (7 Dec 2026, after the Verifier)
- **D1 Sadzele (idle):** the three Sadzele runs (7 OSM pieces, 6.5 km) hang from a chairlift that has not run for several seasons. They are moved to the sub-area **"Sadzele (idle)"** (`prep_research.py sadzele()`, `region.json subAreas`, in no `bookingTowns` list). The data model has no "closed run" flag, so this is the way to keep them on the map and out of the trip finder: `trip.js tripMix` counts by sub-area. The run card reads "Black · difficult · Sadzele (idle)" (checked), the research rows carry a `confirm` note. **Card numbers now:** blue 73 %, red 13 %, green 13 %, black 0 %, **31.1 km of named runs, 12 lifts** (the Verifier's no-Sadzele split, reproduced from `data.json`). **Size used everywhere:** *about 34 km* of piste on the running lifts = 33.9 km on the map (31.1 km named runs, which is what the cards count, plus 2.8 km unnamed link ways); `placesText`, `dataNotes` and the card `how` text say so.
- **D2 run lengths:** table below (the model's longest-path length against the operator catalogue, `checks/run_lengths.py`). The Verifier's hand sums differ a little (Sportuli 1 -29 % there, -27 % here; Kikilo 1 -17 / -14; Kudebi 2 -33 / -30) because the model takes the longest path, not the sum of pieces. OSM names only part of many runs, so the cards show the measured length ("about"). The operator publishes no drop, so drop is not compared (model drops agree with the lift altitudes for Soliko, Goodaura, Pirveli: Verifier).
- **D5 caveats in the Help footer:** the footer is `dataNotes` followed by the generated "Seasons:" line, so the caveat sits in `dataNotes`: closing date (about 18 Apr) is skiresort.com only, opening 20 Dec is the operator's announcement via a news site, hours are one resort-wide 10:00-17:00 window, night skiing (Fri/Sat 20:00-22:00) not shown. `seasonNote` (next to the dates in the app) already said the same. The area has no structured `confirm` on its close date (shared code has no such field); text only.
- **D6 town cards:** New Gudauri's card now has its own text from sourced facts (Goodaura gondola 10 seats 2157-2710 m, New Goodaura chair, Zuma drag, beginner carpet are the lifts of the New Gudauri sub-area; Drunk Cherry, Friends, Haveli, Powder Bar are placed spots there) and lists New Gudauri first in its sub-areas. Level split and lift count are the same because both villages use the same lift-linked slopes (stated on the card); the card header reads "4 ski areas" because it counts the sub-area names. **Black Dog Bar** (in the research, New Gudauri) is not in OSM, not placed, and no longer named in the text. **The village marker** "Gudauri" (Wikipedia coordinates 42.4758 N 44.4786 E) is about 1.6 km from the Pirveli bottom station (42.4621 N 44.4851 E), so routes from "Gudauri" to Pirveli go via Shino (29 min); left as is.
- **D7 Truso downhill:** the router rides the Truso gondola down to reach the Kobi valley station because the run down (Kobi 3) is not in OSM, and Kobi gondola up to come back. The operator page does not say the gondolas carry down-riders; the app has no per-lift ride-down flag (grep: only the Day Planner's `dn` step marker), so nothing can be marked on the lift. It is said in `dataNotes` and is **owner question 7** (STATUS.md), with the Kobi last-ride and ticket questions.
- **Peaks in English:** `build.py` replaces a peak's name by OSM `name:en` (else `int_name`) of the same node. Five of six now read Sadzele Main, Didi Bidara, Zeda-Soncho, Chrdili, Jvrisa. **Khirguma (OSM node 9344627752, 3291 m) has only `name`, `name:ka` and `name:ru`, no English: stays in Georgian script (ხირგუმა).** No shared file changed.

## Section 2 checklist (evidence)
- [x] Map and terrain: `data.json` (12 lifts, 48 run pieces, 4 huts, 2 towns, 6 peaks, 220 buildings), GLO-30 "approximate". Screenshots in `docs/five-more-areas/screens/gudauri/`.
- [x] `run_facts.json` (48 runs, all glo30), `slope.json` (54,404 cells).
- [x] Day Planner opens on the area (`source/shots/gudauri/dayplan.png`).
- [x] Weather points (10) and model decided (above). The trip API copy of the weather points (`db/api/index.mjs`) is synced by the Lead (`node db/sync_wx.mjs`): until then `tests/weather` "the trip API carries the current copy of wxpoint.js and the areas' weather points" fails (like Mayrhofen).
- [x] Avalanche: not rated, no off-piste content (checked, above).
- [x] Live status: none, reason and trigger above.
- [x] Buses: none published.
- [x] Picker card, country filter (GE), trip finder: `bookingTowns` with level split and links; catalogue entry comes from `publish.py` (Lead).
- [x] Seed SQL generated, not applied.
- [x] `tripPrice` (estimate, above); [ ] hut/spot coverage thin (below), VERIFY.md (Verifier).
- [x] iPhone screenshots: overview, run card (Soliko 1), hut card, Advanced Plus message, Day Planner (all in `source/shots/gudauri/`; overview, run and Advanced Plus kept in `docs/`).

## Run lengths: official vs measured (round 2)
<!-- run_lengths:start -->
20 matched runs with an official length compared; 9 within 5% (Pirveli -2%, Tatra 1 -3%, Soliko 1 +5%, Zuma 1 -0%, Goodaura 1 -2%, Sadzele 1 -4%, Snow Park 1 -0%, Firni 2 -4%, Kobi 2 +3%); 11 are not.

| Run | Official m | Measured m | Difference | Cause |
|---|---|---|---|---|
| Sadzele 3 | 1500 | 2566 | +71% | the OSM ways named Sadzele 3 chain to 2.6 km against 1500 m in the catalogue (catalogue and operator map also disagree on this run's colour); the Sadzele lift is idle |
| Sportuli 2 | 2749 | 1344 | -51% | OSM names only part of the run (pieces not tied to it by name) |
| Kikilo 2 | 2100 | 1125 | -46% | OSM names only part of the run (pieces not tied to it by name) |
| Kudebi 1 | 1366 | 1947 | +43% | several OSM ways named Kudebi 1 (parallel and chained: pieces sum to 2504 m, longest path 1947 m) against 1366 m in the catalogue: not reconcilable |
| New Goodaura 1 | 1605 | 1046 | -35% | OSM names only part of the run (pieces not tied to it by name) |
| Kudebi 2 | 1667 | 1159 | -30% | OSM ways named Kudebi 2: 643 m + 470 m; the rest of the catalogue line is not tied to the name |
| Sportuli 1 | 2692 | 1959 | -27% | OSM names only one way (1912 m) of the run; Sportuli 2 has the same shortfall |
| Sadzele 2 | 2205 | 1642 | -26% | OSM names only part of the run (pieces not tied to it by name) |
| Zuma 2 | 450 | 344 | -24% | OSM names only part of the run (pieces not tied to it by name) |
| Kikilo 1 | 2113 | 1812 | -14% | two OSM ways named Kikilo 1 (1149 m + 609 m); the catalogue line is longer, the rest is not tied to the name |
| Khada 1 | 688 | 625 | -9% | OSM names only part of the run (pieces not tied to it by name) |
<!-- run_lengths:end -->

## Gaps
- Huts: 4 on the map (Khada Hut, Vitamin Cafe, Kudebi top cafe, "2300"), all `confirm`: positions from OSM, no operator hut list, no hours. Khada Hut moved about 300 m from the aggregator's position to the OSM building.
- Spots: 12 of 22 research and OSM-added spots placed. Not in OSM, so not placed: Black Dog Bar, Chalet Gudauri, Restaurant Platforma, Posticino, Gudauri Loft Restaurant, Al Khaleej, Sherkhota, Pirveli, Club 2100, Pasanauri. "Drunk Cherry" is matched to the OSM node named "მთვრალი ალუბალი" (Georgian for drunk cherry), "Haveli Restaurant" to "Haveli", "Cafe Gondola" to "Gondola": builder readings, marked.
- Kobi valley: no villages, spots or buildings on the Kazbegi side; the Truso valley station has no run down to it in OSM (Kobi 3 is not mapped).
- The two new 2026/27 T-bars and the 200 m carpet announced by MTA have no names or positions anywhere: not built.
- Per-lift hours, 2026/27 closing date, Kobi gondola last-ride time, which lifts serve night skiing: not published.

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 08:14 UTC by `python3 source/pipeline/build_region.py gudauri` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N42_00_E044_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 40 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 07:56 UTC, OSM data as of 2026-12-07T07:55:16Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 278 × 404 = 112,312 nodes at 40 m over bbox s 42.44 w 44.43 n 42.585 e 44.565.
- Height range 1370–3372 m. `hm.txt` is Uint16 of (h − 1300) × 10, so it covers 1300–7853 m: no clipping.
- Tree cover by height band (WorldCover): 1300: 96%; 1400: 88%; 1500: 54%; 1600: 58%; 1700: 40%; 1800: 32%; 1900: 20%; 2000: 17%; 2100: 13%; 2200: 9%; 2300: 8%; 2400: 7%; 2500: 3%; 2600: 1%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%; 3300: 0%.

### Lifts: official altitudes vs terrain

12 of 15 official lifts drawn from OSM. 12 of 20 stations are within ±15 m of the official altitude; 5 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 40 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Snow Park | s | 2720 | 2698 (-22) | 2850 | 2821 (-29) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Pirveli | c | 1989 | 1991 (+2) | 2147 | 2145 (-2) | ride time estimated |
|  | Goodaura | g | 2157 | 2158 (+1) | 2710 | 2701 (-9) | ride time estimated |
|  | Soliko | c | 2146 | 2147 (+1) | 2689 | 2686 (-3) | ride time estimated |
|  | Zuma | s | 2150 | 2131 (-19) | 2210 | 2186 (-24) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Shino | c | 2187 | 2171 (-16) | 2724 | 2702 (-22) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Kudebi | c | 2665 | 2664 (-1) | 2993 | 2986 (-7) | ride time estimated |
|  | Firni (Kobi Pass) | g | 2710 | 2702 (-8) | 2963 | 2950 (-13) | ride time estimated |
|  | Kobi | g | 2519 | 2512 (-7) | 2963 | 2948 (-15) | top off > 15 m, ride time estimated |
|  | Truso | g | 2000 | 1977 (-23) | 2519 | 2511 (-8) | base off > 15 m, ride time estimated |
|  | Kikilo | c | 2342 | 2342 (+0) | 2750 | 2762 (+12) | ride time estimated, no official altitude: terrain used |
|  | New Goodaura | c | 2192 | 2160 (-32) | 2383 | 2383 (-0) | base off > 15 m, ride time estimated, no official altitude: terrain used |

Missing from OSM (not drawn): Alpina, Bombora, Juvenile magic carpet

### Runs

- 48 OSM run ways in the box; 48 kept as run pieces (0 removed as phantoms or duplicates).
- 22 of 36 current official runs matched to OSM; 14 missing from OSM: Tatra 2 (Gudauri), Tatra 3 (Gudauri), Soliko 2 (Gudauri), Bombora (Gudauri), Snow Park 2 (Gudauri), Khada 2 (Gudauri), Firni 1 (Gudauri), Kobi 1 (Kobi), Kobi 3 (Kobi), Baby (Gudauri), Magic carpet 90 m (Gudauri), Magic carpet 60 m (Gudauri), Magic carpet 27 m (Gudauri), New Goodaura 2 (Gudauri).
- Named OSM runs not on the official list (kept with OSM colour): Kobi.
- Piste length on the map by kind: B 25.7 km, G 4.1 km, K 2.5 km, R 8.1 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Khada Hut (Khizhina) | — | 2672 |
| Vitamin Cafe | — | 2689 |
| Kudebi top cafe (Vitamin) | — | 2985 |
| 2300 | — | 2402 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Gudauri | 81 | 39 | 1 | 42.468, 44.468, 42.485, 44.49 |
| New Gudauri | 139 | 92 | 4 | 42.455, 44.478, 42.47, 44.5 |

### Transport links

0 bus and 0 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 26,571 |
| hm.txt | 299,500 |
| osm_towns.json | 38,546 |
| spots.json | 3,084 |
| roads.json | 11,302 |
| patches.json | 1,767 |
| runs_official.json | 3,145 |
| lifts_official.json | 6,545 |
| forest.txt | 149,752 |

### Mismatch log

- **hut / not-placed** (1)
  - Cafe Gondola: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (2)
  - Kikilo: no official base/top altitude, terrain heights used
  - New Goodaura: no official base/top altitude, terrain heights used
- **lift / missing-from-osm** (3)
  - official lift Alpina has no OSM line: not drawn
  - official lift Bombora has no OSM line: not drawn
  - official lift Juvenile magic carpet has no OSM line: not drawn
- **lift / osm-not-official** (2)
  - OSM 158744060 chair_lift 'Sadzele' not in the official list: left out
  - OSM 158744063 chair_lift 'Khada' not in the official list: left out
- **lift / skipped** (2)
  - OSM 205547600 magic_carpet  (magic carpet: not drawn)
  - OSM 473280434 magic_carpet  (magic carpet: not drawn)
- **lift / type** (1)
  - Snow Park: OSM chair_lift, official drag: official kept
- **run / area** (32)
  - OSM 158744057 'Soliko 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 158744062 'Kudebi 3' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 158744065 'Kudebi 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 158744069 'Kikilo 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 158744076 'Pirveli' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 158820418 'Goodaura 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 158820480 'Sportuli 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 170360734 'Sadzele 2' sits by a Gudauri-Kobi lift; official sub-area Sadzele (idle) used
  - OSM 170360737 'Sadzele 2' sits by a Gudauri-Kobi lift; official sub-area Sadzele (idle) used
  - OSM 170360768 'Sadzele 3' sits by a Gudauri-Kobi lift; official sub-area Sadzele (idle) used
  - OSM 391906884 'Kikilo 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 472374255 'Tatra 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 473280437 'Zuma-2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 473280438 'Zuma-1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 668794711 'Tatra 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 668794714 'Goodaura 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 668794716 'Kudebi 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 668794725 'Goodaura 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1235084637 'Kudebi 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1259783831 'Goodaura 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1259783833 'Sportuli 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1259783834 'Sportuli 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1259783840 'Kikilo 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1478541341 'Sadzele 3' sits by a Gudauri-Kobi lift; official sub-area Sadzele (idle) used
  - OSM 1478541342 'Sadzele 3' sits by a Gudauri-Kobi lift; official sub-area Sadzele (idle) used
  - OSM 1478541348 'Sadzele 1' sits by a Gudauri-Kobi lift; official sub-area Sadzele (idle) used
  - OSM 1478541349 'Sadzele 1' sits by a Gudauri-Kobi lift; official sub-area Sadzele (idle) used
  - OSM 1483001620 'Kudebi 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1483001621 'Kudebi 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1483001622 'Kudebi 1' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1483001623 'Goodaura 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
  - OSM 1483001624 'Sportuli 2' sits by a Gudauri-Kobi lift; official sub-area Gudauri used
- **run / colour** (12)
  - Sadzele 2: OSM K, official R (OSM 170360734)
  - Sadzele 2: OSM B, official R (OSM 170360737)
  - Sadzele 3: OSM B, official K (OSM 170360768)
  - Kudebi 1: OSM B, official R (OSM 668794716)
  - New Goodaura 1: OSM B, official G (OSM 1217683224)
  - New Goodaura 1: OSM B, official G (OSM 1217683225)
  - Kudebi 2: OSM B, official R (OSM 1235084637)
  - Sadzele 3: OSM B, official K (OSM 1478541341)
  - Sadzele 3: OSM B, official K (OSM 1478541342)
  - Sadzele 1: OSM B, official R (OSM 1478541348)
  - Sadzele 1: OSM B, official R (OSM 1478541349)
  - Kudebi 1: OSM B, official R (OSM 1483001621)
- **run / missing-from-osm** (14)
  - Gudauri  Tatra 2 (blue): on the official list, not in OSM
  - Gudauri  Tatra 3 (blue): on the official list, not in OSM
  - Gudauri  Soliko 2 (blue): on the official list, not in OSM
  - Gudauri  Bombora (green): on the official list, not in OSM
  - Gudauri  Snow Park 2 (blue): on the official list, not in OSM
  - Gudauri  Khada 2 (blue): on the official list, not in OSM
  - Gudauri  Firni 1 (blue): on the official list, not in OSM
  - Kobi  Kobi 1 (blue): on the official list, not in OSM
  - Kobi  Kobi 3 (blue): on the official list, not in OSM
  - Gudauri  Baby (green): on the official list, not in OSM
  - Gudauri  Magic carpet 90 m (green): on the official list, not in OSM
  - Gudauri  Magic carpet 60 m (green): on the official list, not in OSM
  - Gudauri  Magic carpet 27 m (green): on the official list, not in OSM
  - Gudauri  New Goodaura 2 (blue): on the official list, not in OSM
- **run / named** (7)
  - OSM 158744071 'Snow Park' is 'Snow Park 1' (patches.json nameRuns: OSM draws one 'Snow Park' trail (946 m + 241 m) from the Snow Park lift top (operator 958 …)
  - OSM 158817289 'Khada' is 'Khada 1' (patches.json nameRuns: OSM 'Khada' 617 m (2800-2684 m) beside the Khada hut; the operator lists Khada 1 (688 m) a…)
  - OSM 668794718 'Kobi' is 'Kobi 2' (patches.json nameRuns: OSM 'Kobi' from Kobi Pass 2948 m to the Kobi middle station 2511 m, 2368 m on the map vs 2…)
  - OSM 668794719 'Frini' is 'Firni 2' (patches.json nameRuns: OSM 'Frini' (sic): Kobi Pass 2948 m down to the Firni bottom station 2703 m, 2314 m on the…)
  - OSM 1217683224 'New Goodaura' is 'New Goodaura 1' (patches.json nameRuns: OSM 371 m (unnamed) + 'New Goodaura' 699 m run from the New Goodaura top (2383 m) down to …)
  - OSM 1217683225 '' is 'New Goodaura 1' (patches.json nameRuns: OSM 371 m (unnamed) + 'New Goodaura' 699 m run from the New Goodaura top (2383 m) down to …)
  - OSM 1259783830 'Snow Park' is 'Snow Park 1' (patches.json nameRuns: OSM draws one 'Snow Park' trail (946 m + 241 m) from the Snow Park lift top (operator 958 …)
- **run / osm-not-official** (1)
  - OSM 1259783835 'Kobi' (B, Gudauri-Kobi) is not on the official list: kept with OSM colour
- **spot / not-placed** (10)
  - Black Dog Bar
  - Chalet Gudauri
  - Restaurant Platforma
  - Posticino
  - Gudauri Loft Restaurant
  - Al Khaleej
  - Sherkhota
  - Pirveli
  - Club 2100
  - Pasanauri
<!-- build_region:end -->
