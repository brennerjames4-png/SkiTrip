# Livigno: region notes

Mottolino side (with Trepalle) and the Carosello 3000 / Sitas–Tagliede side. Built by the Phase 1 pipeline
(`python3 source/pipeline/build_region.py livigno`) from `research/`, `region.json`, `build.json` and `patches.json`.
Area Builder notes (sources, decisions, checklist, gaps) are above the generated block; the block between the
build_region markers is rewritten on every build. Last Builder pass: 2 Dec 2026, branch `area/livigno` (shared changes
from `phase1/pipeline` merged: forest.txt, per-lift seasons, `skipasslivigno` live adapter).

## Files

| File | What it is | Made by |
|---|---|---|
| `region.json` | Config read by the app: names, origin, bbox, hBase 1700, seasons per area, weather point, camera, live source, booking towns with the trip-finder level split. `"hidden": true` until the owner has seen the area (the Lead removes it at merge) | hand (from `research/area_info.json` and the Lead decisions in STATUS.md) |
| `build.json` | Pipeline settings: 30 m grid, lift sub-areas by official number, Mottolino as the only numbered area, 8 village boxes, town labels | hand |
| `patches.json` | Hut fixes and street renames (app; none needed); removeRuns, forceFlipLifts (pipeline; none needed); `nameRuns` (Centrale's lower way, The Beach snow park), `renameRuns` (OSM spellings: Pian della Volpe 1/2, Femminile alta), `extendLift` (Doss and Planon tops) | hand |
| `data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json` | App files | build_region.py |
| `huts.json` | Huts with lat/lon for the DB seed | build_region.py |
| `db/seed_livigno.sql` | DB seed migration file (region, 4 season areas, 35 places). **Not applied.** The Lead moves it to `db/migrations/` at release | `node db/gen_seed.mjs livigno …`, then made re-runnable (006 style) |
| `checks/skiday_lap.mjs` | Ski days detection check on a synthetic lap over Livigno's own lift and piste lines | hand |

## Decisions

- **Terrain:** Copernicus GLO-30 at 30 m (397 × 260 = 103k nodes, about Campiglio's 91k at 60 m). No profile fitting.
- **Sub-areas:** the Area Head's canonical four (Mottolino incl. Trepalle and lift 26; Carosello 3000; Sitas–Tagliede;
  Village nursery). Runs take the official sub-area when matched, else that of the lift whose top is nearest the run's top.
- **Run keys:** Mottolino number where there is one, else sub-area + name (Lead decision).
- **Run count:** the canonical list is `research/runs_official.json` (77 runs to build + 4 parks, Lead decision 4). The
  marketing totals differ (ski-pass office 74 runs; livigno.eu 78 runs, 115 km).
- **Skilink suspended** (Lead decision 1): its links stay in `roads.json` `suspendedLinks` (not routed). Routing between
  the sides uses the free town buses (Blue, Green, Red, Yellow, Line 5 Trepalle) plus walking. The trip-finder text says so.
- **Live status** (Lead decisions 2 and 3): adapter `skipasslivigno`, lifts by official number (`data.json` lifts keep `no`);
  runs show "lift open" from their serving lifts.
- **Hut altitudes (2 Dec):** Tea da Borch, Tea da Cip e Ciop and La Tana del Gatto keep their OSM positions (re-checked on
  Overpass: node 444384339; node 8349782020 + building way 674466288; node 6337648219 + building way 454256140). Their
  published altitudes (1900, 1950, 1980 m, round figures on skipasslivigno.com) were 38–87 m off the terrain there, so
  `ele_m` is now the GLO-30 height at the position (1987, 2007, 1944 m), with the published figure kept in
  `ele_published_m` and the reason in `ele_source` (`confirm: true`).
- **Village boxes (2 Dec):** added *Livigno – Val Federia* (35 buildings, the Federia hamlet and its chapel up the Val
  Federia road) and *Livigno – Teola* (7 buildings below the Mottolino gondola); widened *Livigno – centre* west to 10.120
  (4 buildings by Tagliede) and *Trepalle – north* east to 10.190 (9 buildings). The remaining OSM buildings outside the
  boxes are single mountain buildings (huts, lift stations, barns).

## Section 2 checklist (evidence)

Screenshots: `source/shots/livigno/` (git-ignored), `desk-*.png` at 1280 × 800 and `phone-*.png` at 390 × 844, taken with
`source/pipeline/shot.py` on the assembled page (`?region=livigno`, clock faked to Thu 10 Dec 2026 11:30). Console: no
errors (only the harness's blocked outside requests and SwiftShader GL performance notes).

### Map and terrain
- [x] **3D terrain, Overview / Walk / Follow:** `*-overview`, `*-walk`, `*-follow`.
- [x] **Runs from OSM, checked against the official lists:** 66 of 81 current official runs matched (name, colour; Mottolino's
  numbers on 20 numbered runs). Official lengths in `runs_official.json` for the 40 runs that publish one. 5 OSM colours
  overridden by the official ones, 3 shortened OSM names corrected, 7 duplicate ways removed (Mismatch log below). The
  17 not matched are in Known gaps, each with the reason.
- [x] **Lifts:** 31 of 32 drawn (lift 26 is not in OSM). Type, official base/top altitude, ride minutes (skiresort.com,
  flagged as an aggregator; lift 28 estimated from length), last ride per lift (16:20–17:00, skipasslivigno.com) and
  per-lift season dates are in `lifts_official.json`. **Direction:** every lift oriented by the official base/top
  altitudes against the DEM; 0 drawn the wrong way in OSM. 62 of 62 stations within ±15 m (Doss and Planon tops carried on
  by `extendLift`, 2 Dec fixes).
- [x] **Run cards:** number (Mottolino), colour, length (official where published, "about" otherwise; `mapfx.js`
  runLenInfo by number or by area + name), drop, average and steepest gradient, sun window. `*-route-*` lists show the run names.
- [x] **Arrows, route focus, poles, trees, skiers, cabins:** arrows and route focus in `desk-route-easiest`, `desk-hut-card`;
  poles and gondola cabin in `desk-lift-ride`; trees from `forest.txt` in every view (on the wooded slopes up to ~2300 m,
  none on the town and valley floor); other skiers in `*-follow`.
- [x] **Real local sun:** Europe/Rome; the chip shows "Sun in the south" at 11:30; an unfaked run at 06:45 Rome showed
  pre-dawn light.

### Towns
- [x] **OSM buildings and streets, every village:** 8 boxes, 1,954 buildings (table below): Livigno (Florin/Forcola,
  San Rocco/Saroch, centre, north, Val Federia, Teola) and Trepalle (north, south). `*-town-streets` (Livigno centre,
  street names, lamps, snow banks), `*-trepalle`.
- [x] **Procedural chalets only where OSM has none:** none are placed (0 procedural houses: every town label's
  surroundings are inside an OSM box).
- [x] **Roads, buses, walk edges:** 59 bus + 28 walk links between lift bottom stations; Skilink in `suspendedLinks`.
  `desk-route-stop` uses the town bus (Livigno → San Rocco, about 21 min) to reach Carosello 3000 I.

### Places
- [x] **Huts and après:** 12 placed (Fat Cat moves daily, not placed). Hours on 13/13, phone on 12/13, après flag on
  Camanel di Planon; elevation on all. `*-hut-card` (Camanel: après tag, hours, phone, Directions / Add as stop / Add to
  plan / Start here / Save place / Google Maps).
- [x] **Town spots:** 19 (Livigno: 5 après, 3 bars, 4 night, 4 restaurants; Trepalle: 2 restaurants, 1 bar), separate layer.
- [x] **Google Maps / Go here / Add as stop / Start here / Save place:** same card code as Campiglio (hut card screenshot).

### Routing and live data
- [x] **Quickest / no blacks / easiest:** Livigno → Camanel (Teola chair, blues only, 23 min) in all three; Camanel →
  Livigno quickest takes 26 Giorgio Rocca (black), easiest goes 19 Autostrada, Planon drag, 20 Delle Cime → 5 Degli
  Amanti → 2 Pemonte 2 → 3 Mottolino, reds and blues (`*-route-easiest`). Carosello 3000 I and II are `rideDown`
  (carosello3000.com's safety tips tell tired skiers to take the gondola down), so Easiest from the Carosello 3000 top to
  Livigno rides both down and takes the town bus (36 min, no reds) instead of the reds.
- [x] **Multi-stop with stay times:** Livigno → stop Tea da Borch (stay 45 min) → Ristoro Carosello 3000: 1 h 30, bus,
  3 lifts (`*-route-stop`).
- [x] **Season dates per sub-area and per lift:** Sitas–Tagliede closed on 29 Nov (day 1), so Livigno → Rifugio Costaccia
  went round by Carosello; open on 10 Dec it takes lifts 25 + 27 (27 min). Per-lift seasons are honoured after the merge:
  Planon and Altavista closed until 5 Dec, Doss until 4 Dec, Monte Sponda open from 28 Nov.
- [x] **Lift times:** each lift step shows its last ride; Camanel → Livigno at 16:30 skis down (lifts closing).
- [x] **Live status:** the saved skipasslivigno page (`tests/live/fixtures/livigno_skipass_lifts.html`) applied in the app:
  21 of 31 drawn lifts open, 66 of 74 named runs "lift open"; only "Olympic Park chair lift" unmatched (not drawn).
  Closed lifts and runs faded (`t-live.png`).
- [x] **Weather chip:** `region.json` weather = Mottolino top 46.528 N 10.163 E, 2402 m (chip shown in every desktop
  shot; the harness blocks Open-Meteo, so it shows "--°").

### Everything else
- [x] **Ski days:** `node source/regions/livigno/checks/skiday_lap.mjs` → PASS: gondola 3, run 3 Mottolino, gondola 3,
  40 min stop at M'Eating Point, run 5 Degli Amanti, town bus to San Rocco, Carosello 3000 I + II, run Centrale =
  4 lifts, 3 runs named "Mottolino (3)", "Degli Amanti (5)", "Centrale"; the bus ride is not a run, and since the shared
  2 Dec fix it is no longer added onto Degli Amanti either. The Verifier's `checks/verify_trepalle_lap.mjs` passes
  (Trepalle 2 listed with 328 m against 295 m on its own line; the rest is the synthetic walk-in). `tests/strava`
  skiday tests still 8/8.
- [x] **GPS area box:** the app's `inside()` uses the area's own grid (bbox s 46.495 w 10.05 n 46.565 e 10.205, minus 30 m).
- [x] **My places, après check, route home:** shared code, unchanged; the "Après" chip lists Camanel and the 5 après town spots.
- [x] **Plans, reservations, pins in the DB:** `db/seed_livigno.sql` applied twice on a throwaway local Postgres after
  migrations 001 and 003–007: 1 region, 4 areas, 35 places (28 with an area; towns and the 3 Trepalle spots have none). Not run on Neon.
- [x] **Trip finder:** `bookingTowns` Livigno (stays Livigno and Trepalle, Booking.com and Airbnb), description, and
  `levels` B 28 / R 56 / K 13 / park 3 % of 73.6 km named runs (official: 28 / 55 / 17 %, 115 km).
- [ ] **Offline (sw.js, iOS bundle):** shared; Livigno is in the region index once published (`publish.py`, the Lead's step).

## Validation runs after the fixes (2 Dec, Fixer)

What the app shows: the run card gives the **official length** for all three (published), and the drop is the model drop
below. "Model length" is the length the card would show without an official figure (pieces joined, slope distance).

| Run | Official | Model length / drop now | Status | Why |
|---|---|---|---|---|
| Giorgio Rocca (26) | 1300 m, 445 m | 1424 m (+9.5 %), 443 m (−0.6 %) | **Known gap (length)** | OSM's ends match the official top and bottom within 6 m; its line is longer than the published figure (plan length 1346 m, +3.5 %; the rest is slope). Nothing joined wrongly, nothing to patch. Card shows 1300 m. |
| Sponda FIS (16) | 1650 m, 445 m | 1588 m (−3.8 %), 410 m (−7.8 %) | **Known gap (drop)** | OSM's line starts 37 m below the official top. The unnamed way 761337656 from the lift 5 top would give 436 m (−1.9 %) but 1885 m (+14 %), so it is not joined. Card shows 1650 m. |
| Centrale | 3380 m, 771 m | 3568 m (+5.6 %), 776 m (+0.7 %) | **Fixed (drop); length just outside** | `nameRuns` now joins the unnamed lower way 761566074 (pipeline supports it since the merge): drop −6.8 % → +0.7 %. The length is slope distance of the full OSM line (plan 3424 m, +1.3 %). Card shows 3380 m. |

Lift stations: all 62 within ±15 m.
- **18 Doss, top:** was −35 m (OSM line 397 m against the official 468 m). `extendLift` carries the top 75 m on to where the
  terrain reaches the official 1996 m: now 1997 m (+1).
- **2 Planon, top:** was −16 m (OSM top node on a narrow ridge the 30 m grid smooths). `extendLift` (at most 60 m) moves it to
  the nearest point closest to the official 2572 m: now 2566 m (−6).

## Live status terms (checked 2 Dec 2026)

Terms (checked 2 Dec 2026): skipasslivigno.com, `/en/lifts-and-slopes/`. robots.txt
([skipasslivigno.com/robots.txt](https://www.skipasslivigno.com/robots.txt)) disallows only `/wp/wp-admin/`. The site publishes no
terms of use (footer and sitemap checked). **Verdict: no restriction found**; stays on the 10-minute rule. Details:
`research/terms.md`.

## Known gaps

- **Lift 26 Olympic Park:** not in OSM (built 2025; nothing tagged, not even `construction`); not drawn. The live feed's row for it is ignored.
- **15 official runs not matched to OSM** (17 before the 2 Dec fixes; re-checked on the cached OSM data and a fresh Overpass query on 2 Dec: name, `piste:name`,
  `name:it`, `loc_name`, `old_name`, `alt_name`, route relations, area polygons; only Mottolino's own Scoiattolo 23 came back):
  - *Bob* (Village, lift 20): OSM has two parallel ways from the lift 20 top, both named "Ski School Area"; one of them may be Bob, which cannot be told from the sources.
  - *Verdolin* (Mottolino 11): not on the 2026/27 Mottolino map either (`confirm` in research); probably not marked this season.
  - *Delle Streghe, Fontana sud, Mirko, Valle* (Carosello) and *Puffi, Scoiattoli, Costaccia, Valentina, Fontana nord,
    Half Pipe, Botarel I* (Sitas): no OSM way carries these names, and the official maps do not name runs, so unnamed OSM
    ways cannot be assigned without guessing. Note: OSM's "Cunabella" way 49766880 (1424 m, 359 m drop, lift 27 top to
    Tagliede) fits the official *Costaccia* (1328 m, 339 m) far better than the official Cunabella (208 m, 60 m): likely an
    OSM naming error, flagged for a check, not applied.
  - Parks: *Olympic Livigno Snowpark* (not in OSM); *The Beach – Kids Cross* has no separate OSM way. (*The Beach –
    Snowpark* is now drawn from the unnamed snow-park ways 1502772983/4 by `nameRuns`, and *Amerikan* matches OSM's
    Amerikan Nord/Sud by the pipeline's group-name rule: 66 of 81 matched.)
- 16 named OSM runs are not on the official lists (kept with OSM colour): see the build report.
- 43 of 83 official runs have no published length: their cards say "about" with the map length.
- Ride minutes come from an aggregator (skiresort.com); lift 28 has none (estimated), lift 26 none. Spring 2027 lift hours
  not published yet.
- Town-spot hours are all `confirm` (no 2026/27 hours published); Mottolino huts list only Mottolino's main phone line.
- Red/Yellow bus timetables end 5 Dec 2026; the next ones need fetching.
- Sitas–Tagliede area opens 2 Dec (Area Head decision), so lift 29a Botarel's own 1 Dec date has no effect.
- **Validation runs (2 Dec):** Giorgio Rocca's model length +9.5 % and Sponda FIS's drop −7.8 % stay outside 5 % (OSM line
  longer than the published figure; OSM line starts 37 m low). Centrale's length is +5.6 % (slope distance). Cards show the
  official lengths. Details in "Validation runs after the fixes".
- **Skilink** is suspended: a note on lifts 1, 3, 11, 29a and 29b says so (lift cards).

<!-- build_region:start -->
## Build report (build_region.py)

Generated 02 Dec 2026 08:24 UTC by `python3 source/pipeline/build_region.py livigno` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N46_00_E010_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 30 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass.osm.ch/api/interpreter), fetched 2026-12-02 04:17 UTC, OSM data at replication sequence 118885 (this instance reports no date).
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 397 × 260 = 103,220 nodes at 30 m over bbox s 46.495 w 10.05 n 46.565 e 10.205.
- Height range 1790–3039 m. `hm.txt` is Uint16 of (h − 1700) × 10, so it covers 1700–8253 m: no clipping.
- Tree cover by height band (WorldCover): 1700: 0%; 1800: 14%; 1900: 56%; 2000: 56%; 2100: 46%; 2200: 17%; 2300: 2%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%.

### Lifts: official altitudes vs terrain

31 of 32 official lifts drawn from OSM. 62 of 62 stations are within ±15 m of the official altitude; 0 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 30 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
| 1 | Teola Pianoni Bassi | c | 1918 | 1911 (-7) | 2363 | 2357 (-6) |  |
| 2 | Planon | s | 2350 | 2347 (-3) | 2572 | 2566 (-6) |  |
| 3 | Mottolino (HQ Gondola) | g | 1836 | 1829 (-7) | 2402 | 2395 (-7) |  |
| 4 | Valfin Monte della Neve | c | 2228 | 2225 (-3) | 2708 | 2702 (-6) |  |
| 5 | Monte Sponda | c | 2114 | 2112 (-2) | 2574 | 2568 (-6) |  |
| 6 | Easy Lift | s | 2398 | 2392 (-6) | 2447 | 2442 (-5) |  |
| 7 | Yepi Lift | c | 2217 | 2213 (-4) | 2401 | 2392 (-9) |  |
| 8 | Trepalle | c | 2123 | 2119 (-4) | 2453 | 2446 (-7) |  |
| 9 | Palipert | s | 1871 | 1867 (-4) | 1968 | 1978 (+10) |  |
| 10 | Amerikan | s | 1872 | 1869 (-3) | 1976 | 1973 (-3) |  |
| 11 | Carosello 3000 I | g | 1880 | 1878 (-2) | 2234 | 2227 (-7) |  |
| 12 | Carosello 3000 II | g | 2234 | 2227 (-7) | 2750 | 2752 (+2) |  |
| 13 | Baby Lac Salin | c | 2704 | 2699 (-5) | 2754 | 2743 (-11) |  |
| 14 | Federia | c | 2461 | 2456 (-5) | 2755 | 2748 (-7) |  |
| 15 | Blesaccia I | c | 2196 | 2189 (-7) | 2610 | 2606 (-4) |  |
| 16 | Altavista | c | 2325 | 2320 (-5) | 2797 | 2788 (-9) |  |
| 18 | Doss | s | 1882 | 1879 (-3) | 1996 | 1997 (+1) |  |
| 19 | Fontane Vetta | c | 2355 | 2352 (-3) | 2699 | 2693 (-6) |  |
| 20 | Ski School Area | s | 1826 | 1822 (-4) | 1878 | 1876 (-2) |  |
| 21 | Del Sole | s | 1823 | 1820 (-3) | 1877 | 1877 (-0) |  |
| 22 | Pian della Volpe | s | 1823 | 1819 (-4) | 1979 | 1965 (-14) |  |
| 23 | Campo Scuola | c | 1817 | 1815 (-2) | 1921 | 1916 (-5) |  |
| 24 | Mini Lift Scuola | s | 1818 | 1814 (-4) | 1882 | 1878 (-4) |  |
| 25 | Livigno Centro - Tagliede | g | 1817 | 1826 (+9) | 2016 | 2015 (-1) |  |
| 27 | Tagliede - Costaccia | g | 2012 | 2015 (+3) | 2358 | 2355 (-3) |  |
| 28 | Valandrea - Vetta | c | 2358 | 2357 (-1) | 2614 | 2609 (-5) | ride time estimated |
| 30 | Cassana | g | 1817 | 1815 (-2) | 2047 | 2044 (-3) |  |
| 17a | San Rocco (chair) | c | 1884 | 1880 (-4) | 1933 | 1927 (-6) |  |
| 17b | San Rocco (drag) | s | 1884 | 1880 (-4) | 1942 | 1935 (-7) |  |
| 29a | Botarel | c | 1819 | 1816 (-3) | 2042 | 2037 (-5) |  |
| 29b | Valandrea (drag) | s | 1819 | 1816 (-3) | 1894 | 1891 (-3) |  |

Missing from OSM (not drawn): 26 Olympic Park

### Runs

- 179 OSM run ways in the box; 172 kept as run pieces (7 removed as phantoms or duplicates).
- 66 of 81 current official runs matched to OSM; 15 missing from OSM: Verdolin (Mottolino), Delle Streghe (Carosello 3000), Fontana sud (Carosello 3000), Mirko (Carosello 3000), Valle (Carosello 3000), Bob (Village nursery), Puffi (Sitas–Tagliede), Scoiattoli (Sitas–Tagliede), Costaccia (Sitas–Tagliede), Valentina (Sitas–Tagliede), Fontana nord (Sitas–Tagliede), Half Pipe (Sitas–Tagliede), Botarel I (Sitas–Tagliede), Olympic Livigno Snowpark (Mottolino), The Beach – Kids Cross (Carosello 3000).
- Named OSM runs not on the official list (kept with OSM colour): Bambi, Cervo, Crocifisso, Diagonale Bellavista, Diagonale Rin, Femminile alta, Freeride Cross, Genziana, Gipeto, Lepre, Pian della Volpe 1, Pian della Volpe 2, Ski Cross, Stambecco, Volpe, Yepi.
- Piste length on the map by kind: B 25.2 km, K 9.9 km, P 3.0 km, R 45.3 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Giorgio Rocca (26) | Mottolino | 1300 | 1424 | +9.5% | 1346 | 445 | 443 | -0.6% | 2360–1915 | 2354–1911 | outside 5% |
| Sponda FIS (16) | Mottolino | 1650 | 1588 | -3.8% | 1529 | 445 | 410 | -7.8% | 2565–2120 | 2528–2118 | outside 5% |
| Centrale | Carosello 3000 | 3380 | 3568 | +5.6% | 3424 | 771 | 776 | +0.7% | — | 2738–1961 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Camanel di Planon | 2360 | 2350 |
| M'Eating Point | 2402 | 2396 |
| Luciano's Alpine Restaurant | 2402 | 2396 |
| Tea al Planel dal Ghet | 1951 | 1924 |
| Ristoro Carosello 3000 | 2750 | 2743 |
| La Stuvetta | 2750 | 2743 |
| Tea da Borch | 1987 | 1987 |
| Tea da Cip e Ciop | 2007 | 2007 |
| Rifugio Costaccia | 2328 | 2355 |
| Berghütte | 2016 | 1999 |
| La Tana del Gatto | 1944 | 1942 |
| Ristoro Scialket | 1860 | 1884 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Livigno – Florin and Forcola | 162 | 60 | 5 | 46.496, 10.112, 46.517, 10.13 |
| Livigno – San Rocco and Saroch | 502 | 259 | 45 | 46.517, 10.113, 46.533, 10.142 |
| Livigno – centre | 561 | 227 | 37 | 46.533, 10.12, 46.547, 10.152 |
| Livigno – north (Pontiglia, Rasia, Li Pont) | 329 | 120 | 16 | 46.547, 10.114, 46.559, 10.152 |
| Livigno – Val Federia | 35 | 1 | 0 | 46.548, 10.092, 46.5565, 10.1139 |
| Livigno – Teola | 7 | 3 | 1 | 46.528, 10.142, 46.533, 10.153 |
| Trepalle – north | 257 | 74 | 7 | 46.524, 10.162, 46.546, 10.19 |
| Trepalle – south | 101 | 41 | 8 | 46.505, 10.165, 46.524, 10.193 |

### Transport links

69 bus and 28 walk links between lift bottom stations (roads.json). 7 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 68,588 |
| hm.txt | 275,256 |
| osm_towns.json | 257,374 |
| spots.json | 7,113 |
| roads.json | 21,026 |
| patches.json | 2,689 |
| runs_official.json | 3,818 |
| lifts_official.json | 9,082 |
| forest.txt | 137,628 |

### Mismatch log

- **hut / not-placed** (1)
  - Fat Cat: no fixed position (map: false or no lat/lon), left off the map
- **lift / extended** (2)
  - Doss: top carried 75 m on (patches.json), terrain 1997 m vs official 1996 m
  - Planon: top carried 60 m on (patches.json), terrain 2566 m vs official 2572 m
- **lift / missing-from-osm** (1)
  - official lift 26 Olympic Park has no OSM line: not drawn
- **lift / skipped** (6)
  - OSM 761337672 magic_carpet  (magic carpet: not drawn)
  - OSM 761566112 magic_carpet Tappeto Cassana (magic carpet: not drawn)
  - OSM 1360455738 magic_carpet  (magic carpet: not drawn)
  - OSM 1364682504 magic_carpet  (magic carpet: not drawn)
  - OSM 1365958914 magic_carpet TAPPETO VALANDREA (magic carpet: not drawn)
  - OSM 1502771408 magic_carpet  (magic carpet: not drawn)
- **run / colour** (5)
  - K.L.: OSM B, official R (OSM 49764847)
  - Nera: OSM R, official K (OSM 49774174)
  - Pemonte 2: OSM R, official B (OSM 49774700)
  - Paramountains: OSM B, official K (OSM 761337674)
  - Canalino: OSM R, official K (OSM 761566130)
- **run / group** (1)
  - Amerikan (Village nursery): drawn as its parts Amerikan Nord, Amerikan Sud
- **run / missing-from-osm** (15)
  - Mottolino 11 Verdolin (red): on the official list, not in OSM
  - Carosello 3000  Delle Streghe (black): on the official list, not in OSM
  - Carosello 3000  Fontana sud (red): on the official list, not in OSM
  - Carosello 3000  Mirko (black): on the official list, not in OSM
  - Carosello 3000  Valle (black): on the official list, not in OSM
  - Village nursery  Bob (blue): on the official list, not in OSM
  - Sitas–Tagliede  Puffi (blue): on the official list, not in OSM
  - Sitas–Tagliede  Scoiattoli (blue): on the official list, not in OSM
  - Sitas–Tagliede  Costaccia (red): on the official list, not in OSM
  - Sitas–Tagliede  Valentina (blue): on the official list, not in OSM
  - Sitas–Tagliede  Fontana nord (red): on the official list, not in OSM
  - Sitas–Tagliede  Half Pipe (red): on the official list, not in OSM
  - Sitas–Tagliede  Botarel I (blue): on the official list, not in OSM
  - Mottolino  Olympic Livigno Snowpark (park): on the official list, not in OSM
  - Carosello 3000  The Beach – Kids Cross (park): on the official list, not in OSM
- **run / name** (3)
  - OSM 761337665 ref 5 'Degli Amant' is official 5 'Degli Amanti': official name used
  - OSM 761337667 ref 5 'Degli Amant' is official 5 'Degli Amanti': official name used
  - OSM 761337680 ref 5 'Degli Amant' is official 5 'Degli Amanti': official name used
- **run / named** (3)
  - OSM 761566074 '' is 'Centrale' (patches.json nameRuns: Unnamed red way that starts 40 m from the bottom of OSM's Centrale (761566142, which stops…)
  - OSM 1502772983 '' is 'The Beach – Snowpark' (patches.json nameRuns: The only snow-park ways on the Carosello side: unnamed piste:type=snow_park lines at the C…)
  - OSM 1502772984 '' is 'The Beach – Snowpark' (patches.json nameRuns: The only snow-park ways on the Carosello side: unnamed piste:type=snow_park lines at the C…)
- **run / osm-not-official** (18)
  - OSM 49766632 'Diagonale Bellavista' (B, Sitas–Tagliede) is not on the official list: kept with OSM colour
  - OSM 49766658 'Stambecco' (R, Sitas–Tagliede) is not on the official list: kept with OSM colour
  - OSM 49766719 'Lepre' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 49766727 'Crocifisso' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 58413908 'Diagonale Rin' (R, Sitas–Tagliede) is not on the official list: kept with OSM colour
  - OSM 472364198 'Pian della Volpe 2' (B, Village nursery) is not on the official list: kept with OSM colour
  - OSM 472364201 'Pian della Volpe 1' (B, Village nursery) is not on the official list: kept with OSM colour
  - OSM 761337655 'Freeride Cross' (R, Mottolino) is not on the official list: kept with OSM colour
  - OSM 761337668 'Yepi' (P, Mottolino) is not on the official list: kept with OSM colour
  - OSM 761566141 'Volpe' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 761566146 'Cervo' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 761566149 'Bambi' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 762432841 'Ski Cross' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 917760040 'Gipeto' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 917760041 'Genziana' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 917760042 'Femminile alta' (R, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 1040787480 'Stambecco' (B, Carosello 3000) is not on the official list: kept with OSM colour
  - OSM 1207280313 'Pian della Volpe 2' (B, Village nursery) is not on the official list: kept with OSM colour
- **run / park** (2)
  - OSM 761530478 'Natural Pipe' drawn as part of 'Mottolino Snowpark (Flow Park, Natural Pipe)'
  - OSM 761530509 'Snowpark' drawn as part of 'Mottolino Snowpark (Flow Park, Natural Pipe)'
- **run / removed** (7)
  - OSM 761530490 '' 12 m: duplicate of OSM 49774222 'Degli Amanti'
  - OSM 761337680 'Degli Amant' 10 m: duplicate of OSM 49774222 'Degli Amanti'
  - OSM 761566124 '' 11 m: duplicate of OSM 49766632 'Diagonale Bellavista'
  - OSM 761566137 '' 17 m: duplicate of OSM 761566138 'Femminile'
  - OSM 761566117 '' 15 m: duplicate of OSM 204017641 'Mini Lift'
  - OSM 761566110 '' 26 m: duplicate of OSM 204017638 ''
  - OSM 761337653 '' 17 m: duplicate of OSM 761337656 ''
- **run / renamed** (4)
  - OSM 472364198 'Pian Della Volpe 2' shown as 'Pian della Volpe 2' (patches.json renameRuns)
  - OSM 472364201 'Pian Della Vlope 1' shown as 'Pian della Volpe 1' (patches.json renameRuns)
  - OSM 917760042 'femminile alta' shown as 'Femminile alta' (patches.json renameRuns)
  - OSM 1207280313 'Pian Della Volpe 2' shown as 'Pian della Volpe 2' (patches.json renameRuns)
- **run / variant** (4)
  - Palipert Nord: OSM has one way for Palipert, which stands for it
  - Palipert Sud: OSM has one way for Palipert, which stands for it
  - Polvere destra: OSM has one way for Polvere, which stands for it
  - Polvere sinistra: OSM has one way for Polvere, which stands for it
- **town / gap** (1)
  - Livigno – Teola: only 7 OSM buildings in its box
<!-- build_region:end -->

## Run facts (Session 2, builder F, 2 Dec 2026)
**What it is.** `run_facts.json` (made by `python3 source/pipeline/run_facts.py livigno`; the app loads it as an optional
file) holds, for every run in `data.json` (same order, with the name repeated so the app can tell a stale file):
`avg`, `max`, `pitch50`, `asp`, `zTop`, `zBot`, `len`, `sun` (share of the run in sun for each hour 08–17 on 15 Jan and
15 Mar), `fit` (level + reason) and `src`. The run card's "Gradient about X% average, Y% at its steepest" and its drop now
come from here, with "(approximate)" for GLO-30 runs and "(measured on survey terrain data)" otherwise.

**Method.** Each run line is resampled every 5 m. Heights are the median of 5 points across the line (±10 m), read
bilinearly from the source, then smoothed along the line (Gaussian, σ 7.5 m). Runs drawn uphill are read downhill.
- **Hollows** the line crosses (a stream bed, a road cut, the far side of a bank) are bridged to the next higher point
  downhill, the way a groomed piste bridges them; without that a line dipping into a gully reads as an 80–90% pitch. Only
  hollows up to 10 m deep, or up to 40 m deep and no longer than 150 m, are bridged (`FILL_*` in `run_facts.py`). A
  deeper or longer one is a real dip (a snowpark, a fun slope, a run that goes down and climbs back out) and stays as it
  is. Before this rule (Verifier S1), such lines were flattened to about 0%: e.g. a Campiglio snowpark read "0% average,
  1% at its steepest". The rule changed the numbers of 2–7 runs per area; all other runs are unchanged.
- `avg` = total descent ÷ **horizontal** length, i.e. the **tan** of the mean slope (not the sine). On a line that only goes
  down (nearly every run) that is drop ÷ length. On a 30% run the sine-based figure some resorts publish is about 1.5
  points lower.
- `max` = steepest 20 m (horizontal) window; `pitch50` = steepest 50 m. Both count height change either way, so a line
  that climbs back out of a dip still shows its slopes. `max` is never below `pitch50`, `pitch50` never below `avg`.
- `zTop` / `zBot` = highest and lowest point of the line (its start and end unless it climbs on the way).
- `asp` = direction the slope faces: the downhill fall line of the terrain (cross-slope gradient over ±10 m), as a
  length-weighted mean of unit vectors; flat bits (under 3%) don't vote.
- `sun` uses the app's own sun position (`sunPos`) and shade test (`lit`, ported to numpy) on the app's own terrain
  (`hm.txt`), points every 20 m, 3 m above the snow, mean of hh:00, hh:20 and hh:40. So the file agrees with the map. One
  difference: the app stops its shade test at a fixed 3,300 m ceiling; here the ceiling is the area's highest point.
- `fit`: beginner = `max` ≤ 25% and `pitch50` ≤ 22%; intermediate = `max` ≤ 40%; advanced = anything steeper on-piste;
  advanced_plus = marked ski routes (`k: "U"`) only. Colour can only make a run harder (green/blue/path → at least
  beginner, red/park → intermediate, black → advanced). On GLO-30 runs both beginner limits are 5 points tighter (GLO-30
  smooths short pitches). The numbers are constants at the top of `run_facts.py`.

**Terrain source.** Regione Lombardia **DTM 5x5 (ed. 2015)**, 5 m, read through the region's ArcGIS ImageServer
(`cartografia.servizirl.it/arcgis2/rest/services/BaseMap/DTM5_RL_img/ImageServer/exportImage`, float GeoTIFF, EPSG:32632,
5 km tiles cached in `source/.cache/lombardia-dtm5/`, 3 tiles, 12 MB). No key, no account; the server has no robots.txt.
All 172 runs are covered (`src: "lombardia-dtm5"`).
- **Licence: CC BY 4.0** (settled by the Verifier, 2 Dec 2026). The dataset's official RNDT record (Regione Lombardia's
  own metadata, harvested by the EU data portal) gives `dct:license` = CC BY 4.0 (legalcode.it) on every distribution,
  access "noLimitations": https://data.europa.eu/data/datasets/r_lombar-dfc98d60-5f02-4a2b-8113-5ad24cc53a9c . The
  Geoportale's legal notes (https://www.geoportale.regione.lombardia.it/note-legali) say each product is CC BY 4.0 or
  CC BY-NC-ND 4.0 as its record says; this one is not NC-ND, so commercial use is fine with attribution, a link to the
  licence and a note of changes. The ImageServer used is not one of the record's listed distributions (WMS, ZIP, viewer)
  but serves the same dataset. Attribution in `run_facts.json` and the app's credits line: "DTM 5x5 (ed. 2015): Regione
  Lombardia – Geoportale della Lombardia, CC BY 4.0 (gradients computed from it)"; the licence link is in
  `src.lombardia-dtm5.licence_url`.
- Tried first: a WCS for the DTM 5x5 (none found; the WCS in INSPIRE search results is Emilia-Romagna's) and the
  Geoportale download service (clip-and-zip, interactive).

**Check of the frame and terrain: lift ends.** The source height at each lift's first and last point against `zb` / `zt` in `data.json` (62 ends): median difference -4.0 m, median absolute 4.0 m, 62 within 15 m. Largest: [(-13.0, 'Trepalle top'), (-11.0, 'Mottolino (HQ Gondola) top'), (-11.0, 'Pian della Volpe top'), (-11.0, 'Yepi Lift top')] (a station drawn a little off its real spot, or a lift altitude from an old list).

**Spot-check result: 32 of 40 runs** within ±5 points on the published average (every Mottolino and Carosello 3000 /
Sitas run W1 found). The 8 misses are mostly app lines that are not the official run: Paramountains (the app line is an
82 m piece), Trepalle 2, Sponda and Nera (app pieces don't match the official length), K.L., Magu, Blesaccia II, Zuelli.
**Max:** the operators' "max slope" is a longer stretch than our 20 m: against Carosello's 20 maxima our steepest 20 m
reads a median 7 points higher, our steepest 100 m about 2 points higher. So the published max is compared but not used
for pass/fail (the table shows both). Derived check (official length and drop from `research/runs_official.json`): see
below.

Runs drawn uphill in `data.json` (read downhill for the facts; the map draws them as they are): none.

### Spot-check against `research/gradients.json`, colour disagreements

Made by `run_facts.py` (columns: what was published, the stretch compared, ours as average / steepest 20 m / steepest 100 m). "Steeper than the colour suggests" lists runs worth a later "steep section" warning; `pitch50` is the better figure for that (a 20 m `max` can be one steep step, or a mapped line clipping a bank).

Spot-check (livigno): **32 of 40** published figures within ±5 points. Judged on the average where one is published (ours as tan or sine, whichever is closer, since sources differ); max-only rows on our 20 m max. Race-course rows are compared over the course's stated altitudes only.

| Run (app sub-area) | Colour | Published avg / max % | Compared over | Ours avg / max 20 m / max 100 m % | Diff avg | Diff max (20 m / 100 m) | Result | Terrain; note |
|---|---|---|---|---|---|---|---|---|
| Pemonte 2 2 (Mottolino) | blue | 30 / – | whole app run | 27.1 / 42 / 41 | -2.9 | – / – | pass | lombardia-dtm5 |
| Mottolino 3 (Mottolino) | red | 29 / – | whole app run | 27.7 / 40 / 38 | -1.3 | – / – | pass | lombardia-dtm5 |
| Degli Amanti 5 (Mottolino) | blue | 18 / – | whole app run | 16.8 / 38 / 27 | -1.2 | – / – | pass | lombardia-dtm5 |
| Passo d'Eira 2 – Yepi 7 (Mottolino) | blue | 12 / – | whole app run | 12.0 / 16 / 15 | -0.0 | – / – | pass | lombardia-dtm5 |
| Ermellini 8 (Mottolino) | blue | 9 / – | whole app run | 13.0 / 29 / 23 | +3.9 | – / – | pass | lombardia-dtm5 |
| Trepalle 2 10 (Mottolino) | red | 36 / – | whole app run | 28.0 / 43 / 42 | -8.0 | – / – | fail | lombardia-dtm5 |
| Paramountains 14 (Mottolino) | black | 39 / – | whole app run | 0.0 / 0 / 0 | -39.0 | – / – | fail | lombardia-dtm5 |
| Sponda 15 (Mottolino) | red | 33 / – | whole app run | 25.3 / 52 / 44 | -7.7 | – / – | fail | lombardia-dtm5 |
| Sponda FIS 16 (Mottolino) | red | 27 / – | whole app run | 26.7 / 44 / 41 | -0.3 | – / – | pass | lombardia-dtm5 |
| Marmotta 17 (Mottolino) | red | 22 / – | whole app run | 23.4 / 44 / 42 | +0.8 | – / – | pass | lombardia-dtm5 |
| Pernice 18 (Mottolino) | red | 21 / – | whole app run | 22.8 / 38 / 36 | +1.2 | – / – | pass | lombardia-dtm5 |
| Autostrada 19 (Mottolino) | red | 23 / – | whole app run | 21.8 / 41 / 38 | -1.2 | – / – | pass | lombardia-dtm5 |
| Delle Cime 20 (Mottolino) | blue | 15 / – | whole app run | 12.5 / 27 / 25 | -2.5 | – / – | pass | lombardia-dtm5 |
| Rondinella 21 (Mottolino) | red | 15 / – | whole app run | 14.9 / 33 / 30 | -0.1 | – / – | pass | lombardia-dtm5 |
| Nera 22 (Mottolino) | black | 35 / – | whole app run | 26.1 / 48 / 45 | -8.9 | – / – | fail | lombardia-dtm5 |
| Scoiattolo 23 (Mottolino) | black | 31 / – | whole app run | 29.6 / 50 / 48 | -1.4 | – / – | pass | lombardia-dtm5 |
| Paradisin 24 (Mottolino) | black | 32 / – | whole app run | 33.9 / 55 / 52 | +0.1 | – / – | pass | lombardia-dtm5 |
| Planon 25 (Mottolino) | red | 25 / – | whole app run | 28.5 / 35 / 33 | +2.4 | – / – | pass | lombardia-dtm5 |
| Giorgio Rocca 26 (Mottolino) | black | 34 / – | whole app run | 32.5 / 52 / 46 | -1.5 | – / – | pass | lombardia-dtm5 |
| Ski Wegg 27 (Mottolino) | blue | 14 / – | whole app run | 11.2 / 22 / 16 | -2.8 | – / – | pass | lombardia-dtm5 |
| Centrale (Carosello 3000) | red | 23.4 / 39.8 | whole app run | 22.5 / 50 / 46 | -1.0 | +10.6 / +5.8 | pass | lombardia-dtm5 |
| Polvere (Carosello 3000) | red | 23.9 / 36.6 | whole app run | 21.9 / 43 / 40 | -2.0 | +6.1 / +3.7 | pass | lombardia-dtm5 |
| Aquila (Carosello 3000) | red | 21.9 / 29.7 | whole app run | 23.0 / 37 / 34 | +0.5 | +7.0 / +4.8 | pass | lombardia-dtm5 |
| Baby (Carosello 3000) | blue | 12.9 / 29.4 | whole app run | 15.3 / 25 / 21 | +2.1 | -4.3 / -8.1 | pass | lombardia-dtm5 |
| K.L. (Carosello 3000) | red | 24 / 30.9 | whole app run | 16.6 / 40 / 32 | -7.4 | +9.0 / +1.0 | fail | lombardia-dtm5 |
| Lac Salin destra (Carosello 3000) | red | 20.6 / 32 | whole app run | 21.0 / 32 / 29 | -0.0 | +0.5 / -2.8 | pass | lombardia-dtm5 |
| Federia destra (Carosello 3000) | red | 27.3 / 37.5 | whole app run | 27.1 / 46 / 42 | -0.2 | +8.7 / +4.4 | pass | lombardia-dtm5 |
| Slalom (Carosello 3000) | red | 27.1 / 36.2 | whole app run | 25.3 / 44 / 37 | -1.8 | +8.1 / +0.6 | pass | lombardia-dtm5 |
| Magu (Carosello 3000) | red | 27.3 / 50 | whole app run | 20.9 / 49 / 46 | -6.4 | -0.8 / -4.0 | fail | lombardia-dtm5 |
| Gessi (Carosello 3000) | red | 16.6 / 45.6 | whole app run | 19.0 / 65 / 57 | +2.1 | +19.9 / +11.3 | pass | lombardia-dtm5 |
| Femminile (Carosello 3000) | red | 26.3 / 43.2 | whole app run | 30.8 / 45 / 42 | +3.1 | +1.4 / -1.4 | pass | lombardia-dtm5 |
| Zuelli (Carosello 3000) | black | 28 / 50.4 | whole app run | 35.5 / 70 / 53 | +5.4 | +19.6 / +2.8 | fail | lombardia-dtm5 |
| Blesaccia II (Carosello 3000) | red | 36.3 / 42.1 | whole app run | 29.8 / 61 / 50 | -6.4 | +19.2 / +7.9 | fail | lombardia-dtm5 |
| Natale (Sitas–Tagliede) | red | 34.5 / 41.4 | whole app run | 35.7 / 44 / 40 | -0.8 | +2.9 / -1.3 | pass | lombardia-dtm5 |
| Bellavista (Sitas–Tagliede) | blue | 14.1 / 41.8 | whole app run | 16.7 / 32 / 28 | +2.3 | -10.2 / -14.2 | pass | lombardia-dtm5 |
| Cunabella (Sitas–Tagliede) | red | 28.9 / 39.2 | whole app run | 24.7 / 48 / 41 | -4.2 | +9.1 / +1.6 | pass | lombardia-dtm5 |
| Croce Valandrea (Sitas–Tagliede) | red | 21 / 41.1 | whole app run | 20.1 / 44 / 40 | -0.8 | +2.9 / -1.0 | pass | lombardia-dtm5 |
| Larice - FIS (Sitas–Tagliede) | black | 36.6 / 50.7 | whole app run | 36.3 / 59 / 53 | -0.4 | +8.5 / +2.3 | pass | lombardia-dtm5 |
| Zeta (Sitas–Tagliede) | red | 29.6 / 33.8 | whole app run | 28.2 / 49 / 42 | -1.4 | +14.9 / +7.8 | pass | lombardia-dtm5 |
| Rin (Sitas–Tagliede) | red | 27.8 / 38.7 | whole app run | 27.0 / 44 / 41 | -0.8 | +5.6 / +1.8 | pass | lombardia-dtm5 |

Derived check (livigno): **31 of 37** runs whose official drop ÷ official length is within ±5 points of ours (official figures from research/runs_official.json; not a published gradient, and the official line can be longer or shorter than the app's).

| Run | Colour | Official length, drop | Official avg % | Our length | Our avg % | Diff | Official top–bottom / ours (m) | Result |
|---|---|---|---|---|---|---|---|---|
| Pemonte 2 (Mottolino) | blue | 735 m, 225 m | 30.6 | 794 m | 27.1 | -3.6 | 2040–1815 / 2034–1819 | pass |
| Mottolino (Mottolino) | red | 1950 m, 565 m | 29.0 | 2004 m | 27.7 | -1.3 | 2380–1815 / 2384–1828 | pass |
| Degli Amanti (Mottolino) | blue | 2315 m, 420 m | 18.1 | 2943 m | 16.8 | -1.3 | 2360–1940 / 2391–1902 | pass |
| Passo d'Eira 2 – Yepi (Mottolino) | blue | 293 m, 40 m | 13.7 | 271 m | 12.0 | -1.7 | 2250–2210 / 2247–2214 | pass |
| Ermellini (Mottolino) | blue | 813 m, 75 m | 9.2 | 989 m | 13.0 | +3.6 | 2250–2175 / 2250–2122 | pass |
| Trepalle 2 (Mottolino) | red | 758 m, 270 m | 35.6 | 1159 m | 28.0 | -7.7 | 2390–2120 / 2412–2122 | fail |
| Paramountains (Mottolino) | black | 550 m, 215 m | 39.1 | 81 m | 0.0 | -39.1 | 2430–2215 / 2440–2440 | fail |
| Sponda (Mottolino) | red | 765 m, 250 m | 32.7 | 1294 m | 25.3 | -7.3 | 2440–2190 / 2440–2110 | fail |
| Sponda FIS (Mottolino) | red | 1650 m, 445 m | 27.0 | 1529 m | 26.7 | -0.3 | 2565–2120 / 2530–2119 | pass |
| Marmotta (Mottolino) | red | 975 m, 215 m | 22.1 | 1209 m | 23.4 | +0.7 | 2560–2345 / 2563–2281 | pass |
| Pernice (Mottolino) | red | 630 m, 130 m | 20.6 | 876 m | 22.8 | +1.6 | 2490–2360 / 2564–2364 | pass |
| Autostrada (Mottolino) | red | 2485 m, 570 m | 22.9 | 2553 m | 21.8 | -1.1 | 2685–2115 / 2705–2209 | pass |
| Delle Cime (Mottolino) | blue | 2270 m, 335 m | 14.8 | 2514 m | 12.5 | -2.3 | 2730–2395 / 2705–2391 | pass |
| Rondinella (Mottolino) | red | 815 m, 115 m | 14.1 | 760 m | 14.9 | +0.6 | 2500–2385 / 2506–2392 | pass |
| Nera (Mottolino) | black | 1025 m, 360 m | 35.1 | 1430 m | 26.1 | -9.0 | 2650–2290 / 2648–2225 | fail |
| Scoiattolo (Mottolino) | black | 1570 m, 485 m | 30.9 | 1574 m | 29.6 | -1.3 | 2700–2215 / 2692–2223 | pass |
| Paradisin (Mottolino) | black | 1450 m, 465 m | 32.1 | 1513 m | 33.9 | +0.0 | 2680–2215 / 2679–2240 | pass |
| Planon (Mottolino) | red | 850 m, 220 m | 25.9 | 349 m | 28.5 | +1.5 | 2530–2310 / 2465–2366 | pass |
| Giorgio Rocca (Mottolino) | black | 1300 m, 445 m | 34.2 | 1346 m | 32.5 | -1.7 | 2360–1915 / 2351–1912 | pass |
| Ski Wegg (Mottolino) | blue | 600 m, 85 m | 14.2 | 595 m | 11.2 | -3.0 | 2215–2130 / 2197–2130 | pass |
| Blesaccia II (Carosello 3000) | red | 617 m, 210 m | 34.0 | 3003 m | 29.8 | -4.2 | – | pass |
| Polvere (Carosello 3000) | red | 2355 m, 531 m | 22.5 | 2248 m | 21.9 | -0.7 | – | pass |
| Centrale (Carosello 3000) | red | 3380 m, 771 m | 22.8 | 3424 m | 22.5 | -0.4 | – | pass |
| K.L. (Carosello 3000) | red | 170 m, 39 m | 22.9 | 291 m | 16.6 | -6.4 | – | fail |
| Zuelli (Carosello 3000) | black | 2641 m, 865 m | 32.8 | 2572 m | 35.5 | +0.7 | – | pass |
| Femminile (Carosello 3000) | red | 1535 m, 447 m | 29.1 | 965 m | 30.8 | +0.3 | – | pass |
| Aquila (Carosello 3000) | red | 488 m, 108 m | 22.1 | 534 m | 23.0 | +0.3 | – | pass |
| Baby (Carosello 3000) | blue | 325 m, 42 m | 12.9 | 328 m | 15.3 | +2.2 | – | pass |
| Slalom (Carosello 3000) | red | 601 m, 157 m | 26.1 | 653 m | 25.3 | -0.8 | – | pass |
| Magu (Carosello 3000) | red | 699 m, 182 m | 26.0 | 795 m | 20.9 | -5.1 | – | fail |
| Bellavista (Sitas–Tagliede) | blue | 2820 m, 398 m | 14.1 | 1845 m | 16.7 | +2.3 | – | pass |
| Rin (Sitas–Tagliede) | red | 1192 m, 332 m | 27.9 | 1274 m | 27.0 | -0.8 | – | pass |
| Zeta (Sitas–Tagliede) | red | 676 m, 200 m | 29.6 | 479 m | 28.2 | -1.4 | – | pass |
| Larice - FIS (Sitas–Tagliede) | black | 531 m, 164 m | 30.9 | 540 m | 36.3 | +3.2 | – | pass |
| Natale (Sitas–Tagliede) | red | 297 m, 108 m | 36.4 | 291 m | 35.7 | -0.6 | – | pass |
| Cunabella (Sitas–Tagliede) | red | 208 m, 60 m | 28.8 | 1783 m | 24.7 | -4.2 | – | pass |
| Croce Valandrea (Sitas–Tagliede) | red | 841 m, 176 m | 20.9 | 978 m | 20.1 | -0.8 | – | pass |

Steeper than the colour suggests (blue/green/path with max > 30% or pitch50 > 27%; red with max > 45%): 26 named runs

| Run | Colour | Avg % | Max % (20 m) | Pitch 50 m % | Terrain |
|---|---|---|---|---|---|
| Gessi (Carosello 3000) | red | 19 | 65 | 62 | lombardia-dtm5 |
| Blesaccia II (Carosello 3000) | red | 30 | 61 | 55 | lombardia-dtm5 |
| Mini Lift (Village nursery) | blue | 21 | 53 | 44 | lombardia-dtm5 |
| Sponda 15 (Mottolino) | red | 25 | 52 | 50 | lombardia-dtm5 |
| Centrale (Carosello 3000) | red | 22 | 50 | 46 | lombardia-dtm5 |
| Amerikan Nord (Village nursery) | blue | 25 | 49 | 42 | lombardia-dtm5 |
| Magu (Carosello 3000) | red | 21 | 49 | 47 | lombardia-dtm5 |
| Gipeto (Carosello 3000) | red | 24 | 49 | 47 | lombardia-dtm5 |
| Zeta (Sitas–Tagliede) | red | 28 | 49 | 43 | lombardia-dtm5 |
| Cunabella (Sitas–Tagliede) | red | 25 | 48 | 46 | lombardia-dtm5 |
| Valandrea (Sitas–Tagliede) | blue | 25 | 48 | 40 | lombardia-dtm5 |
| Federia destra (Carosello 3000) | red | 27 | 46 | 45 | lombardia-dtm5 |
| Pian della Volpe 2 (Village nursery) | blue | 30 | 46 | 41 | lombardia-dtm5 |
| Pian della Volpe 1 (Village nursery) | blue | 28 | 46 | 45 | lombardia-dtm5 |
| Cassana (Sitas–Tagliede) | blue | 22 | 44 | 43 | lombardia-dtm5 |
| Pemonte 2 2 (Mottolino) | blue | 27 | 42 | 42 | lombardia-dtm5 |
| Amerikan Sud (Village nursery) | blue | 27 | 42 | 40 | lombardia-dtm5 |
| Valandrea II (Sitas–Tagliede) | blue | 26 | 42 | 35 | lombardia-dtm5 |
| Doss (Village nursery) | blue | 19 | 38 | 36 | lombardia-dtm5 |
| Degli Amanti 5 (Mottolino) | blue | 17 | 38 | 31 | lombardia-dtm5 |
| Ski School Area (Village nursery) | blue | 19 | 36 | 33 | lombardia-dtm5 |
| Stambecco (Carosello 3000) | blue | 20 | 34 | 33 | lombardia-dtm5 |
| Palipert (Village nursery) | blue | 24 | 33 | 32 | lombardia-dtm5 |
| Bellavista (Sitas–Tagliede) | blue | 17 | 32 | 29 | lombardia-dtm5 |
| Del Sole (Village nursery) | blue | 21 | 30 | 29 | lombardia-dtm5 |
| Campo Scuola (Village nursery) | blue | 21 | 30 | 29 | lombardia-dtm5 |

Gentler than the colour suggests (black, longer than 200 m, max under 30%): 0

