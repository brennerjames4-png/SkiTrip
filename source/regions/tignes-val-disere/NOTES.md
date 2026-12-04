# Tignes–Val d'Isère: region notes

Tignes (Val Claret, Le Lac, Le Lavachet, Tignes 1800 with Les Boisses, Les Brévières, the Grande Motte glacier) and Val d'Isère
(La Daille, the centre, Le Fornet, the Pissaillas glacier), one lift-linked area over Tovière and the Col de Fresse. Built by the
Phase 1 pipeline from `research/`, `region.json`, `build.json` and `patches.json`, run through the area's `build.py` wrapper
(below). The Area Builder's notes (files, decisions, checklist, gaps, performance) are above the generated block; the block
between the build_region markers is rewritten on every build. Builder pass: 2 Dec 2026, branch `area/tignes-val-disere`
(live main 0a8be2c, maps kept on the server). Verifier fixes: 2 Dec 2026 (VERIFY.md "Fixes, 2 Dec"). **Hidden**
(`"hidden": true`) until the Lead releases it.

## Files

| File | What it is | Made by |
|---|---|---|
| `region.json` | Config the app reads: names, origin, bbox, hBase 1000, French difficulty, 2 season areas (Tignes 21 Nov–2 May, Val d'Isère 28 Nov–2 May), 8 sub-areas (the Lumiplan sectors), weather point (Tovière gondola top, 2687 m), camera, `live` (Lumiplan adapter), 2 booking towns with the run mix. `"hidden": true` | hand (from `research/area_info.json` and the Lead decisions in STATUS.md) |
| `build.json` | Pipeline settings: 35 m grid, no run or lift numbers, 8 village boxes, 8 town labels at the main lift bases (Val d'Isère listed before La Daille: see Decisions), `liftCloseDefault` 16:30, `walkLinkM` 1000 | hand |
| `patches.json` | `removeRuns` (22 OSM ways: off-piste lines, the summer Termignon / Leisse runs, a summer car-park link, the Pitots snow-park area), `nameRuns` (Diebold haut / bas split) | hand |
| `build.py` | **Area-local wrapper around `build_region.py`** (unchanged): adds the two funiculars (OSM `railway=funicular`) to the pipeline's ski query, joined into one way each and tagged as a lift. Only funiculars whose OSM id the official lift list names are added. Delete when the pipeline fetches funiculars itself (Request for the Lead) | hand |
| `data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json` | App files | build_region.py (via build.py) |
| `huts.json` | Huts with lat/lon for the DB seed | build_region.py |
| `db/seed_tignes_val_disere.sql` and `db/migrations/013_tignes_val_disere_places.sql` | **Places-only** DB seed (92 places: 24 huts, 60 town spots, 8 towns), re-runnable; the migration is the same SQL with a header, so the release only has to un-hide the area (as 3V's 010–012). **Not applied.** The regions row and its season areas come from `009_region_catalogue_seed.sql` (publish.py → gen_regions.mjs) | `python3 source/regions/tignes-val-disere/db/make_seed.py` (runs `node db/gen_seed.mjs`, keeps the places insert, adds `on conflict … do update`, gives each town spot its resort's area; writes both files) |
| `checks/skiday_lap.mjs` | Ski days check on the area's own lift and piste lines | hand |
| `checks/shots.py` | Screenshot set (desktop 1280 × 800 and iPhone 390 × 844) through `source/pipeline/shot.py` | hand |
| `checks/verify_*.py`, `checks/verify_skiday.mjs`, `checks/live_*` | The Verifier's check scripts and live reads (VERIFY.md); re-run after the fixes | Verifier |

Command lines (from the worktree root; the venv is the phase1 one, which has rasterio, scipy and playwright):
`<venv python> source/regions/tignes-val-disere/build.py` · `python3 source/pipeline/publish.py` ·
`node source/regions/tignes-val-disere/checks/skiday_lap.mjs` · `python3 source/regions/tignes-val-disere/db/make_seed.py` ·
`<venv python> source/regions/tignes-val-disere/checks/shots.py [desktop|mobile] [main|route|cards|towns]`.

## Sources

- **Terrain:** Copernicus GLO-30 (attribution in `region.json` `dataNotes` and the build block). **Forests:** ESA WorldCover 2021.
- **Pistes, lifts, peaks, roads, buildings, streets:** © OpenStreetMap contributors, ODbL 1.0 (Overpass, 2 Dec 2026).
- **Runs and lifts:** the Lumiplan static data (`research/live_sample_lumiplay_static.json`), fed by ALTTA (Tignes) and STVI
  (Val d'Isère) and used by both official piste maps: run names, colours, lengths (155 of 161 runs) and Tignes top/bottom
  altitudes; lift altitudes, ride minutes and hours. Neither resort numbers its runs. The DEM check by the Area Head moved 7 lift
  stations to DEM-consistent values (Lumiplan kept as `lumiplan_alt`); the Grande Motte cable car top is 3456 m (Lead decision).
- **Huts:** tourism-office and venue sites (`research/huts.json`). **Town spots:** tourism-office listings and venue sites.
- **Buses:** ALTTA and Valbus timetables and the Communauté de Communes Haute-Tarentaise GTFS (Licence Ouverte), 12 lines.
- **Seasons:** tignes.net, valdisere.com, seetignes.com (`research/area_info.json`).
- **Live:** Lumiplan Lumiplay `dynamicPoiData` (no robots.txt; Lead decision 1). No Google imagery and no copied map art; the
  official piste maps in `source/reference/tignes-val-disere/` (git-ignored) were used for facts only.

## Decisions

- **Terrain grid 35 m (485 × 360 = 174,600 nodes, no smoothing).** The box (s 45.403 w 6.855 n 45.516 e 7.072, about 17 × 12.6 km)
  takes in Les Brévières in the north and the Pissaillas glacier in the south-east; Bonneval-sur-Arc stays outside. 35 m keeps the
  node count below Ski Arlberg's and the published area at 1.49 MB. 125 of 128 lift stations read within 15 m.
- **Sub-areas = the 8 Lumiplan sectors** (Grande Motte, Tovière, Palet, Aiguille Percée; Bellevarde, Solaise, Le Fornet,
  Pissaillas), short enough for the run filter chips. The researchers' longer place names are kept in research as
  `sub_area_research` / `sub_area_detail`. Two season areas (one per resort).
- **Seasons** (Lead decision): Tignes 21 Nov 2026–2 May 2027; Val d'Isère and the link 28 Nov 2026–2 May 2027. The link chairs and
  gondola Tovière, Tommeuses and Fresse carry `season.from` 28 Nov; Bollin and Tufs keep the Tignes dates (they also serve Val
  Claret's own runs).
- **Lifts:** the 72 Lumiplan winter lifts (Panoramique and Termignon, summer only, moved to `summer_only_left_out`). 8 magic
  carpets are not drawn, so 64 lifts are on the map: 7 are in OSM as `magic_carpet` and skipped on purpose by the pipeline rule;
  Tapis Balme 1 & 2 is not in OSM at all. (The build block lists all 8 under "Missing from OSM"; that is the pipeline's wording.) Val d'Isère's TK Lanches is "Lanches (La Daille)" (the app
  keys lift cards by name; Tignes has the TSD Lanches); `name_official` keeps "Lanches".
- **Funiculars:** Perce-Neige (Val Claret → Grande Motte glacier, the only way up to the glacier) and Funival (La Daille →
  Bellevarde) are OSM `railway=funicular`, which the pipeline doesn't fetch. `build.py` adds them (Perce-Neige: 3 OSM pieces
  joined; Funival: tunnel + bridge joined) tagged as gondola-type lifts. A third `railway=funicular` way called "Brévières"
  (224880916, not the Brévières gondola) is left out: by name it would have replaced the gondola.
- **Run key = resort + name** (Lead decision): Génépy, Face and Signal exist in both resorts and sit in different sectors, so the
  sub-area keeps them apart. **Live status matches by `lumiplan_id`:** 64 of 64 drawn lifts and 150 of 150 drawn official runs
  match an id in the saved dynamic feed (`research/live_sample_lumiplay_dynamic.json`, parsed by `LiveParsers.lumiplay`).
  Per-run live status: cards say "run open / closed" (Lead decision 2).
- **Split runs:** Diebold haut / bas share all their OSM ways (all named "Diebold"); `nameRuns` gives the top section (Bellevarde
  2688 m → 2262 m) and the bottom section (La Daille gondola top → La Daille) their own names. OK haut / bas and Orange haut /
  bas each have one OSM line: OK is split by OSM's own pieces ("Coupe du Monde" top piece, "OK" lower pieces); Orange is drawn as
  "Orange haut" only (one 1.6 km line; Orange bas not drawn). The Diebold and OK sections carried the same Lumiplan length for
  both halves (copied, `length_confirm`), so `length_m` is null for those four and the cards show the map's length.
- **Pitots park piece removed** (`removeRuns`): OSM 236569507 is a `snow_park` area also named Pitots; the pipeline drew its long
  axis as a 320 m park-coloured line. The official Pitots run is green (Lumiplan GREEN) and is drawn from OSM 236569509.
- **Off-piste and summer lines removed** (`removeRuns`, 21 ways): Vallons de la Sache, Vallée Perdue, Les Grands Vallons, Col
  Pers, Pylônes, the Grande Balme couloirs and old drag line, the Table d'orientation couloir, three unnamed glacier lines, a
  6.4 km unnamed loop and a 4.2 km unnamed descent to Le Manchet (OSM freeride / backcountry, not on the official list, not
  secured: the router would send people down them), plus the summer runs Termignon and Leisse and the "Parking Ski d'été"
  link. Official runs that OSM tags as freeride (Cugnaï, Marmottons, Tunnel, Pâquerettes, Épilobe, Golf…) are kept with the
  official colour.
- **Unofficial OSM runs kept** (21 names, OSM colour): race and training stadiums, park features, short links (Accès Merles,
  Liaison Myrtilles Pitots, Chemin des Côves, Chemin vers le Lavachet), Saxifrage, Cognon, Trolles, Triffollet, Mont Blanc.
  They are mapped as pistes and some are the only link the router has (Triffollet down to La Daille).
- **Validation run "La Face de Bellevarde"** is "Face" on the official list (sub-area Bellevarde). It is checked against the
  race course (2988 m, 959 m, 2807 → 1848 m), because the OSM line is the race line; Lumiplan's 2561 m is kept as
  `length_lumiplan_m`.
- **Buses:** `lift_access` rewritten in the shape the pipeline reads (lift, `lumiplan_id`, stops joined by ";", lines by ",");
  TC Brévières top and TSD Manchet are not routed (why in `lift_access_not_routed`). Per-stop `first` times are **estimates**
  (`first_estimated: true`): the line's first departure plus its share of the published end-to-end time (Tignes 2100: 15 min
  Lavachet → Val Claret, 10 min back; Tignes – Val d'Isère shuttle 10 min), else 18 km/h on the straight-line distance. Only
  ride times between stops depend on them.
- **Weather point:** Tovière gondola top, 2687 m (Lead decision). **Sun Bar** left out; **L'Étincelle** is a town spot (Lead).
- **Town label order:** the app keeps the first of two overlapping town labels (equal priority, list order). Val d'Isère is listed
  before La Daille so the main village keeps its label in the whole-area view (La Daille's shows when zoomed in).
- **Town labels** sit at each village's main lift base (Val Claret funicular / Tufs, Le Lac Tovière, Le Lavachet drag, Tignes 1800
  Les Boisses gondola, Les Brévières gondola, La Daille gondola / Funival, Val d'Isère Solaise / Olympique, Le Fornet cable car).
- **Default walk run:** Double M; default route Tignes Le Lac → La Folie Douce.
- **Camera:** whole area: centre 1.75 km west and 1.75 km south of the origin, r 18,500 m desktop, **26,000 m phone** (was
  39,000 with the centre 1.5 km south: the area filled under half the phone screen and Les Brévières / Tignes 1800 were cut off).
  All 8 villages now sit inside a 375 × 812 / 390 × 844 screen (x 53–337 of 390); the outermost lift ends (Aiguille Percée side,
  Pissaillas) run off the edges, which keeps the villages readable. Desktop is unchanged in fit.
- **Hut opening dates:** the app has no hut season field (cards show `hrs`), so each venue's own opening period leads its hours
  text: 14 Val d'Isère huts from their valdisere.com pages (fetched 2 Dec): Les Marmottes 28 Dec, Trifollet and René 11 Dec,
  Refuge de Solaise and Le Petit Refuge 4 Dec, Le Signal and Edelweiss 5 Dec, La Fruitière 2 Dec, the others 28 Nov. The 5 Tignes
  huts and La Folie Douce already had dates; La Cucùcina and La Petite Cuisine open with La Folie Douce (no own dates); La Peau de
  Vache and La Datcha "open with the lifts, call ahead". `hours_research` keeps the old text, `season_source` / `season_text` the
  page and its words.
- **La Folie Douce phone** +33 4 79 06 07 17: confirmed on the official contacts page
  (lafoliedouce.com/fr/val-isere-contacts-reservation.html, "Nous appeler"), recorded as `phone_source`.
- **Booking towns:** Tignes (stays Tignes, Le Lac, Val Claret) and Val d'Isère, each with a description and `levels` from the map
  (share of named run length, as `trip.js tripMix` works it out): Tignes G 6 / B 42 / R 25 / K 22 / O 5 % (99.8 km, 30 lifts),
  Val d'Isère 16 / 36 / 33 / 13 / 3 % (114.6 km, 34 lifts). Official counts in each `levels.how`.
- **Research edits by the Builder** (marked `Builder 2 Dec 2026`, listed in each file's `builder_edits`): sector names, the 72
  winter lifts, Lanches (La Daille), Grande Motte top 3456, link-lift dates, hut sectors, `lift_access` shape and estimated
  per-stop times, the Face validation entry, the four copied section lengths nulled.

## Section 2 checklist (evidence)

Screenshots: `source/shots/tignes-val-disere/` (git-ignored), `desktop-*.png` 1280 × 800 and `mobile-*.png` 390 × 844, made by
`checks/shots.py` through `source/pipeline/shot.py` on the assembled page (`?region=tignes-val-disere&dev=1`, clock faked to
Fri 15 Jan 2027 11:30 Paris, Math.random seeded). Console: no page errors and no warnings; the only failed request is the
harness's own blocked weather call.

### Map and terrain
- [x] **3D terrain, Overview / Walk / Follow:** `*-overview` (whole area), `*-walk`, `*-follow`, `*-over2`.
- [x] **Runs from OSM, checked against the official list:** 150 of 175 official runs and parks drawn with the official name and
  colour (no numbers). The 25 not in OSM are 11 parks / stadiums and 14 runs (list in the build block). 31 OSM colours overridden
  by the official ones; 19 off-piste / summer ways removed by `removeRuns` (2 more listed there are closed loops the pipeline
  never drew), 18 duplicates. Map length by kind: blue 90.1, red 69.2, black 37.1,
  green 25.5 km, parks 12.0 km, ski paths 0.6 km (234 km; the resorts say 300 km).
- [x] **Lifts:** 64 of 72 drawn: 38 chairs, 15 drags, 11 gondolas / cable cars / funiculars; the 8 not drawn are magic carpets.
  Base/top altitude, ride minutes and hours from Lumiplan on all 64; per-lift season on the 3 link lifts. **Direction:** every
  lift oriented by its official altitudes; 0 drawn the wrong way in OSM. 125 of 128 stations within ±15 m (outliers below).
- [x] **Run cards:** colour, length (official where published), drop, gradients, sun window (shared card code).
- [x] **Arrows, route focus, poles, trees, cabins:** `*-route` / `*-route-easy` (route focus), `*-hut` (arrows, trees from
  `forest.txt`: 74 % at 1600 m, 11 % at 2100 m, none above 2300 m), `*-ride` (Tovière gondola cabins and pylons).
- [x] **Real local sun:** Europe/Paris; the chip shows "Sun in the south" at 11:30.

### Towns
- [x] **OSM buildings and streets, every village:** 8 boxes, 2,061 buildings (table in the build block). Shots: `*-val-claret`,
  `*-le-lac`, `*-lavachet`, `*-tignes-1800`, `*-brevieres`, `*-la-daille`, `*-vdi-centre`, `*-le-fornet` (buildings, street
  names such as Avenue de la Grande Motte, Place de la Vanoise, Route des Ruines, and the town spots).
- [x] **Procedural chalets only where OSM has none:** shared code (only around a town label, outside its OSM box).
- [x] **Roads, buses, walk edges:** 135 bus + 47 walk links between lift bottom stations (`roads.json`) from the 12 lines.
  Routing checks on Fri 15 Jan: Les Brévières 09:00 → Val Claret by the Brévières and Les Boisses gondolas, Aiguille Rouge and
  Paquis (49 min); Val Claret → Le Panoramic by the Perce-Neige funicular (10 min); Val d'Isère 14:00 → Tignes Le Lac by the
  Olympique and Tommeuses (27 min); Le Fornet 15:00 → Tignes 1800 by bus (Valbus + the Tignes – Val d'Isère shuttle, 51 min).

### Places
- [x] **Huts and après:** 24 huts (5 après), hours on 24, phone on 22, elevation on all. `*-hut` (La Folie Douce: après tag,
  hours, description, phone, Directions / Add as stop / Add to plan), `*-hut2` (Le Panoramic, Grande Motte).
- [x] **Town spots:** 60 in their own layer (bars 23, restaurants 19, après 12, night 6; Val d'Isère centre 20, Val Claret 17,
  Le Lac 9, Le Lavachet 7, La Daille 4, Les Brévières 2, Le Fornet 1; Tignes 1800 has none confirmed for 2026/27).
- [x] **Google Maps / Go here / Add as stop / Start here / Save place:** shared card code (hut card shots).

### Routing and live data
- [x] **Quickest / no blacks / easiest:** Tignes Le Lac → stop La Folie Douce (45 min) → Le Fornet, 15 Jan 09:00: quickest
  Tovière, Crêtes (black) → Rocs → Violettes → Creux → Verte → Triffollet, La Daille gondola, bus (1 h 38); no blacks starts on Rocs
  (red) instead; easiest takes Creux → Verte → Diebold bas, blue only (1 h 40, `*-route-easy`).
- [x] **Multi-stop with stay times:** the same route (`*-route`).
- [x] **Season dates per sub-area and per lift:** every official run and lift has a sub-area in its own resort (226 run pieces
  Tignes, 194 Val d'Isère, 0 unnamed pieces out of place), and the shared router now closes runs outside their season area
  (Lead, 7774f0b). Wed 25 Nov 10:00, Tignes Le Lac → Val d'Isère: "L'Olympique isn't running on Wed 25 Nov (season 28 Nov–2
  May)" warning, then Chaudannes → Petit Col → Rhododendron → Mélèzes → Chardons and the bus (1 h 05), no Val d'Isère runs.
  Wed 2 Dec 10:00: normal, Tovière, Creux → Edelweiss → Les Tines, Marmottes, Fontaine Froide → Face (26 min).
- [x] **Lift times:** every lift step shows its last ride (Tovière 16:30, Perce-Neige 16:00, Brévières 16:40, Marmottes 16:45).
- [x] **Live status:** `live.adapter` "lumiplan" (shared adapter in status.js, Lumiplay `dynamicPoiData`); all 64 lift ids and
  150 run ids match the saved feed. Seen live in the Verifier's daytime read (2 Dec 11:48, VERIFY.md check 5: PASS); FORECAST by
  day is "not open yet" since the Lead's 1146be9.
- [x] **Weather chip:** Tovière gondola top, 45.4558 N 6.9196 E, 2687 m (chip in every shot; "--°" because the harness blocks
  Open-Meteo).

### Everything else
- [x] **Ski days:** `node source/regions/tignes-val-disere/checks/skiday_lap.mjs` → PASS: Palafour, Anémone, Tovière gondola,
  40 min at La Tovière, Piste Henri (all its pieces) to Val Claret, Tignes 2100 bus back to Le Lac = 2 lifts, 2 runs
  ("Anémone", "Piste Henri"), the La Tovière stop; the bus ride is neither a lift nor a run.
- [x] **GPS area box:** the area's own grid (bbox above). No `gpsExclude`: nothing out of scope is drawn inside the box (the
  Termignon and Champagny / Rosolin drags are left out as not official; Bonneval is outside).
- [x] **My places, après check, route home:** shared code; the Après chip lists 5 après huts and 12 après spots.
- [x] **Plans, reservations, pins in the DB:** `db/seed_tignes_val_disere.sql` applied twice on a throwaway local Postgres
  (TCP on 127.0.0.1, deleted after) after migrations 001–009: 92 places both times; after the Verifier fixes,
  `013_tignes_val_disere_places.sql` applied after 001–012 and again: clean, 92 places both times, all 84 huts and spots with an area
  (Tignes 40, Val d'Isère 44), the 8 towns with none; `regions` shows tignes-val-disere hidden. Not run on Neon.
- [x] **Trip finder:** `bookingTowns` Tignes and Val d'Isère (above).
- [x] **Offline / remote areas:** `publish.py` run: validate passed, `regions/tignes-val-disere/` published (10 files), the
  catalogue lists it with `hidden: true`, `009_region_catalogue_seed.sql` regenerated (006 unchanged: it holds visible areas
  only). The website path was tested (shot.py); the phone path (`tests/areas/app.check.mjs`) was not run (optional).

## Validation runs

Official length and drop from research `validation_runs`; model figures from the build block. The pipeline's model length is the
slope distance; the plan length is the OSM pieces' map length.

| Run | Official | Model (slope) | Plan | Result | Why |
|---|---|---|---|---|---|
| Face (Bellevarde) | 2988 m, 959 m (race course) | 3038 m (+1.7 %), 960 m (+0.1 %) | 3431 m (pieces incl. variants) | **Within 5 %** | Against Lumiplan's 2561 m the line is 18.6 % longer: Lumiplan's figure is not the race line. |
| Sache (Aiguille Percée) | 2777 m, 804 m | 2947 m (+6.1 %), 781 m (−2.9 %) | 2813 m (+1.3 %) | **Outside on slope length: accepted known gap** | Lumiplan's lengths are not map (plan) lengths: across the 70 runs drawn as one piece the median model / official ratio is 0.990 on plan length and 1.008 on slope length (Verifier), so slope length is the fair test and Sache's OSM line is 6 % long. The line is 1.3 % longer in plan and stops 24 m above the official bottom (1836 m vs 1812 m). Cards show the official 2777 m, so users don't see it. |
| Double M (Grande Motte) | 2950 m, 753 m | 2875 m (−2.6 %), 713 m (−5.3 %) | 3189 m | **Length within, drop just outside: accepted known gap** | The official top (2859 m) is the Lanches chair top; OSM's Double M starts at the Rabotch / Epena junction 200 m away at 2819 m on the grid, so 40 m of drop is on other pieces. Not fixable in `patches.json`: `nameRuns` can only rename whole OSM ways, and the only ways at that junction are Rabotch, Face, Cairn and Epena (official runs of their own); there is no unnamed top piece to give Double M, and the pipeline can't extend or split a way. Cards show the official length and drop. |

## Lift stations off by more than 15 m

- **Aiguille Rouge top −21, Vallon de l'Iseran base −19:** OSM end points sit a little down-slope of the stations.
- **Montets top +18:** a drag on the Pissaillas glacier; the 35 m grid at the top end is on the ridge.
- **Brévières top** now −4 (it was −171 before the stray "Brévières" funicular way was excluded).
- **Accepted as a known gap** (Verifier, 2 Dec): Lumiplan gives the same official figures; each end point is on a steep slope or a
  ridge where one 35 m cell spans the difference. Cards show the official altitudes.

## Performance

Published area (`regions/tignes-val-disere/` after `publish.py`): **1,486,748 bytes** in 10 files (limits: 25 MB per area,
12 MB per file; largest file 476 KB):

| File | Bytes |
|---|---|
| osm_towns.json | 476,331 |
| hm.txt | 465,600 |
| forest.txt | 232,800 |
| data.json | 186,965 |
| roads.json | 39,737 |
| lifts_official.json | 37,591 |
| spots.json | 21,941 |
| runs_official.json | 14,617 |
| region.json | 6,930 |
| patches.json | 4,236 |

First load to "map ready" (the loading cover hidden), iPhone viewport 390 × 844 at 3×, 4× CPU throttle, Metal, local server
(no network latency), two runs each, same measure as `perf_bench.mjs` (run with Python Playwright, as playwright-core isn't
installed for node here): **Tignes–Val d'Isère 2246 / 2055 ms**, Campiglio 2590 / 2593 ms, Ski Arlberg 2869 / 2755 ms. Gesture
and Follow frame rates were not measured (`perf_bench.mjs` needs playwright-core).

## Live status terms (checked 2 Dec 2026)

Terms (checked 2 Dec 2026): **`confirm`, owner to decide.** Nothing changed yet; stays on the 10-minute rule until the owner says.
- Lumiplay feed (`public.lumiplay.link/…/dynamicPoiData`): no robots.txt (404) and no public terms for the feed (the Lumiplay app's
  terms need an account). Lumiplan's own site terms ([lumiplan.com/mentions-legales](https://www.lumiplan.com/mentions-legales))
  limit its information to personal, non-commercial use, but define "the Site" as www.lumiplan.com only.
- tignes.net fallback (`/wp-admin/admin-ajax.php`): robots.txt ([tignes.net/robots.txt](https://www.tignes.net/robots.txt))
  disallows `/wp-admin/` but allows `/wp-admin/admin-ajax.php`, so the path is allowed. The legal notice
  ([tignes.net/mentions-legales](https://www.tignes.net/mentions-legales), section 5) allows only individual, private use of the
  site's content without written permission; it is a copyright clause with no database or scraping wording.
- Unclear whether either clause covers bare open/closed facts. Details: `research/terms.md`.

## Known gaps

- **Run count:** the official map headline says 160 runs (23 green / 67 blue / 41 red / 29 black). Our Lumiplan list has 161 run
  entries, or **158 distinct runs** because Diebold, OK and Orange are split haut / bas, at 21 / 65 / 45 / 29. Black matches;
  green, blue and red differ by 2 / 2 / 4 (colour splits on the map). Our list stands (Lead decision 4).
- **25 official runs / parks not in OSM** (build block), among them Orange bas, Stade Olympique, Les Gamelles, Arcelle, Col,
  Airelles, Bergerie, Buis, Balmes, Chartreux, Dépôt, 3500, and 11 parks / stadiums. Semanmille has no official colour (shown
  with OSM's).
- **Funiculars drawn above ground:** Perce-Neige and Funival run in tunnels but are drawn as gondola-type cable lines with
  cabins (shared lift drawing; card says "Gondola").
- **Bus ride times between stops are estimates** (only first departure times are published per line in research); GTFS
  stop_times would replace them.
- **Validation:** Sache slope length +6.1 % and Double M drop −5.3 % (above), and the 3 stations outside ±15 m: accepted known
  gaps after the Verifier's check.
- **Leissières direction** can't be settled from the map art (both ends near 2700 m); OSM order and Lumiplan's drawn path agree
  with the app (Iseran side → Solaise side). Owner to confirm on the ground.
- **Lumiplan terms:** owner flag in STATUS.md.
- **Tignes 1800** has no confirmed town spot; Le Fornet 1, Les Brévières 2.
- **Gesture / Follow fps not measured** (above).

<!-- build_region:start -->
## Build report (build_region.py)

Generated 02 Dec 2026 11:32 UTC by `python3 source/pipeline/build_region.py tignes-val-disere` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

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

- 458 OSM run ways in the box; 420 kept as run pieces (38 removed as phantoms or duplicates).
- 150 of 175 current official runs matched to OSM; 25 missing from OSM: 3500 (Grande Motte), Stade Bosses (Grande Motte), Stade 3500 (Grande Motte), Dépôt (Tovière), Chartreux (Tovière), Balmes (Palet), Stade de Lognan (Palet), Buis (Aiguille Percée), Airelles (Aiguille Percée), Bergerie (Aiguille Percée), Kästle Gliss'park (Aiguille Percée), Les Gamelles (Bellevarde), Orange bas (Bellevarde), Stade Olympique (Bellevarde), Snow Park (Bellevarde), Stade G. Bonnevie (Bellevarde), Sur la trace du gypaète (Bellevarde), Le Village Perdu (Bellevarde), Col (Le Fornet), Lac de l'Ouillette (Solaise), Zone tranquille de Madeleine (Solaise), Arcelle (Solaise), Boarder X des Juniors (Solaise), Valkids (Solaise), Stade Legettaz (Solaise).
- Named OSM runs not on the official list (kept with OSM colour): Accès Merles, BMW xDrive Cup Ski Movie, Chemin des Côves, Chemin vers le Lavachet (piste non répertoriée), Cognon, Easy Border, Grand Stade, Half-Pipe Tignes Val Claret, Liaison Myrtilles Pitots, Mont Blanc, P'tit Cross, Route de l'Eau Rousse, Saxifrage, Stade de Ballet, Stade de Bosses, Stade de Lognan-Compétitions, Stade de Saut, Stade de Slalom, Triffollet, Trolles.
- Piste length on the map by kind: B 90.1 km, G 25.5 km, K 37.1 km, P 11.6 km, R 69.2 km, U 0.6 km.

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
| data.json | 186,965 |
| hm.txt | 465,600 |
| osm_towns.json | 476,331 |
| spots.json | 21,941 |
| roads.json | 39,737 |
| patches.json | 4,236 |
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
- **run / removed** (38)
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
  - OSM 236569507 'Pitots' 320 m: 'Pitots' snow_park area at Les Brévières (OSM area=yes): the pipeline draws its long axis as a park-coloured line, but the official Pitots run is green (Lumiplan GREEN) and is drawn from OSM 236569509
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

## Run facts (Session 2, builder F, 2 Dec 2026)
**What it is.** `run_facts.json` (made by `python3 source/pipeline/run_facts.py tignes-val-disere`; the app loads it as an optional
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

**Terrain source.** IGN **RGE ALTI** through the Géoplateforme WMS-R, as for Les 3 Vallées (2 m reads, 2 km tiles,
`source/.cache/ign-rgealti/`, 32 tiles for this area). Licence Ouverte 2.0; attribution "Altitudes: IGN – RGE ALTI®
(Géoplateforme, read Dec 2026), Licence Ouverte 2.0". All 420 runs are covered (`src: "ign-rgealti"`).

**Check of the frame and terrain: lift ends.** The source height at each lift's first and last point against `zb` / `zt` in `data.json` (128 ends): median difference -0.4 m, median absolute 1.3 m, 124 within 15 m. Largest: [(19.0, 'Borsat top'), (18.0, 'Montets top'), (-18.0, 'Aiguille Rouge top'), (-15.0, "Vallon de l'Iseran base")] (a station drawn a little off its real spot, or a lift altitude from an old list).

**Spot-check result: 6 of 11 runs** (7 of 14 published figures; a run counts when one of its published figures
is within ±5). Almost all published figures here are race lines
(FFS homologation sheets, World Cup site), which are steeper and straighter than the marked pistes the app draws (e.g.
Double M race line max 88% on a red; Stade de Lognan slalom 43% average over 195 m). So the published-gradient target of
10 runs is **not met** here. The **derived check is strong instead: 57 of 76 runs** have official drop ÷ official length
(Lumiplan) within ±5 of ours, and the official top and bottom altitudes match ours to a few metres (table below); most
misses are runs whose app line is much longer or shorter than the official one.

Runs drawn uphill in `data.json` (read downhill for the facts; the map draws them as they are): [Traversée du Rogoney, 297, Piste du Centre] (numbers are unnamed pieces, by `data.json` index).

### Spot-check against `research/gradients.json`, colour disagreements

Made by `run_facts.py` (columns: what was published, the stretch compared, ours as average / steepest 20 m / steepest 100 m). "Steeper than the colour suggests" lists runs worth a later "steep section" warning; `pitch50` is the better figure for that (a 20 m `max` can be one steep step, or a mapped line clipping a bank).

Spot-check (tignes-val-disere): **7 of 14** published figures within ±5 points. Judged on the average where one is published (ours as tan or sine, whichever is closer, since sources differ); max-only rows on our 20 m max. Race-course rows are compared over the course's stated altitudes only.

| Run (app sub-area) | Colour | Published avg / max % | Compared over | Ours avg / max 20 m / max 100 m % | Diff avg | Diff max (20 m / 100 m) | Result | Terrain; note |
|---|---|---|---|---|---|---|---|---|
| Face (Bellevarde) | black | 32.1 / 71 | 2807–1848 m (course) | 32.3 / 66 / 60 | +0.2 | -5.4 / -11.0 | pass | ign-rgealti; race course |
| Face (Bellevarde) | black | 46 / 64 | 2300–1850 m (course) | 39.1 / 64 / 56 | -6.9 | +0.4 / -8.1 | fail | ign-rgealti; race course |
| Grand Stade (Bellevarde) | red | 36 / 70 | whole app run | 23.1 / 48 / 45 | -12.9 | -22.2 / -24.7 | fail | ign-rgealti; race course |
| Joseray (Bellevarde) | red | 38.1 / 70 | 2300–1850 m (course) | 29.1 / 55 / 47 | -9.0 | -14.5 / -23.2 | fail | ign-rgealti; race course |
| OK haut (Bellevarde) | red | – / 52 | 2560–1810 m (course) | 26.2 / 47 / 42 | – | -4.6 / -10.0 | pass | ign-rgealti; race course |
| OK haut (Bellevarde) | red | 25 / 42 | 2685–1808 m (course) | 26.1 / 55 / 48 | +0.3 | +13.5 / +6.1 | pass | ign-rgealti; race course |
| Orange haut (Bellevarde) | red | 27 / 52 | whole app run | 33.3 / 64 / 53 | +4.6 | +12.1 / +0.8 | pass | ign-rgealti; race course |
| G (Bellevarde) | red | 29 / 46 | 2263–1813 m (course) | 37.3 / 55 / 52 | +6.0 | +8.7 / +6.3 | fail | ign-rgealti; race course |
| Diebold bas (Bellevarde) | blue | 29 / 53 | 2018–1798 m (course) | 23.4 / 42 / 35 | -5.6 | -10.9 / -18.3 | fail | ign-rgealti; race course |
| Stade de Lognan-Compétitions (Aiguille Percée) | black | 31 / 59 | 2662–2105 m (course) | 26.1 / 53 / 47 | -4.9 | -5.8 / -12.5 | pass | ign-rgealti; race course |
| Stade de Lognan-Compétitions (Aiguille Percée) | black | 43 / 75 | 2300–2105 m (course) | 36.1 / 53 / 47 | -6.9 | -21.8 / -28.5 | fail | ign-rgealti; race course |
| Crocus (Tovière) | black | 32 / 62 | 2525–2340 m (course) | 25.7 / 47 / 39 | -6.3 | -15.3 / -23.5 | fail | ign-rgealti; race course |
| Double M (Grande Motte) | red | 31 / 88 | 2870–2420 m (course) | 31.6 / 45 / 43 | +0.6 | -43.0 / -44.9 | pass | ign-rgealti; race course |
| Anémone (Aiguille Percée) | blue | 22 / 31 | 2561–2311 m (course) | 20.8 / 36 / 33 | -1.2 | +5.0 / +1.6 | pass | ign-rgealti; race course |

Derived check (tignes-val-disere): **57 of 76** runs whose official drop ÷ official length is within ±5 points of ours (official figures from research/runs_official.json; not a published gradient, and the official line can be longer or shorter than the app's).

| Run | Colour | Official length, drop | Official avg % | Our length | Our avg % | Diff | Official top–bottom / ours (m) | Result |
|---|---|---|---|---|---|---|---|---|
| Cairn (Grande Motte) | blue | 1360 m, 207 m | 15.2 | 1457 m | 16.2 | +0.7 | 2823–2616 / 2853–2617 | pass |
| Génépy (Grande Motte) | blue | 3958 m, 569 m | 14.4 | 4448 m | 16.0 | +1.4 | 3010–2441 / 3016–2306 | pass |
| Isolée (Grande Motte) | blue | 818 m, 130 m | 15.9 | 1044 m | 12.8 | -3.1 | 2583–2453 / 2574–2441 | pass |
| Prariond (Grande Motte) | blue | 1835 m, 348 m | 19.0 | 1810 m | 18.7 | -0.3 | 2588–2240 / 2583–2245 | pass |
| Cirse (Grande Motte) | red | 392 m, 96 m | 24.5 | 544 m | 10.9 | -13.6 | 2242–2146 / 2166–2108 | fail |
| Dahu (Grande Motte) | red | 392 m, 178 m | 45.4 | 1065 m | 18.8 | -26.6 | 3030–2852 / 3031–2867 | fail |
| Double M (Grande Motte) | red | 2950 m, 753 m | 25.5 | 3189 m | 23.1 | -2.4 | 2859–2106 / 2818–2107 | pass |
| Epena (Grande Motte) | red | 409 m, 38 m | 9.3 | 665 m | 15.3 | +5.8 | 2848–2810 / 2825–2724 | fail |
| Face (Grande Motte) | red | 1008 m, 209 m | 20.7 | 1497 m | 20.6 | -0.1 | 2845–2636 / 2867–2642 | pass |
| Glacier (Grande Motte) | red | 1612 m, 458 m | 28.4 | 1777 m | 25.4 | -3.0 | 3457–2999 / 3456–3005 | pass |
| Rabotch (Grande Motte) | red | 827 m, 182 m | 22.0 | 1115 m | 18.2 | -3.8 | 3009–2827 / 3030–2827 | pass |
| Rimaye (Grande Motte) | red | 1311 m, 196 m | 15.0 | 1078 m | 17.7 | +2.5 | 3036–2840 / 3005–2814 | pass |
| Descente (Grande Motte) | black | 1097 m, 413 m | 37.6 | 2489 m | 24.1 | -13.5 | 3440–3027 / 3450–2848 | fail |
| Boïu / Animaux super-héros (Tovière) | green | 683 m, 82 m | 12.0 | 709 m | 11.0 | -1.0 | 2207–2125 / 2211–2133 | pass |
| Cafo (Tovière) | green | 350 m, 16 m | 4.6 | 157 m | 17.0 | +12.1 | 2147–2131 / 2158–2132 | fail |
| Digues (Tovière) | green | 299 m, 33 m | 11.0 | 558 m | 11.4 | +0.3 | 2101–2068 / 2142–2078 | pass |
| Lavachet (Tovière) | green | 504 m, 87 m | 17.3 | 753 m | 9.6 | -7.6 | 2144–2057 / 2111–2050 | fail |
| Piste du Centre (Tovière) | green | 589 m, 41 m | 7.0 | 423 m | 6.6 | -0.4 | 2091–2050 / 2092–2070 | pass |
| Bollin (Tovière) | blue | 630 m, 108 m | 17.1 | 609 m | 17.2 | +0.0 | 2213–2105 / 2211–2106 | pass |
| Creux (Tovière) | blue | 1875 m, 422 m | 22.5 | 2089 m | 21.8 | -0.7 | 2657–2235 / 2694–2238 | pass |
| Edelweiss (Tovière) | blue | 913 m, 165 m | 18.1 | 1979 m | 19.6 | +1.2 | 2597–2432 / 2604–2261 | pass |
| Piste Henri (Tovière) | blue | 3000 m, 494 m | 16.5 | 2841 m | 19.4 | +2.6 | 2704–2210 / 2689–2131 | pass |
| Rosset (Tovière) | blue | 387 m, 58 m | 15.0 | 325 m | 16.8 | +1.6 | 2143–2085 / 2141–2087 | pass |
| Violettes (Tovière) | blue | 436 m, 66 m | 15.1 | 469 m | 12.9 | -2.3 | 2591–2525 / 2590–2529 | pass |
| Rocs (Tovière) | red | 186 m, 148 m | 79.6 | 355 m | 38.2 | -41.4 | 2692–2544 / 2685–2550 | fail |
| Aster (Tovière) | black | 352 m, 158 m | 44.9 | 660 m | 37.8 | -7.1 | 2354–2196 / 2422–2172 | fail |
| Campanules (Tovière) | black | 808 m, 332 m | 41.1 | 885 m | 38.7 | -2.4 | 2606–2274 / 2612–2270 | pass |
| Combe Folle (Tovière) | black | 957 m, 242 m | 25.3 | 668 m | 24.6 | -0.7 | 2593–2351 / 2589–2425 | pass |
| Crêtes (Tovière) | black | 325 m, 107 m | 32.9 | 335 m | 31.2 | -1.7 | 2695–2588 / 2694–2589 | pass |
| Crocus (Tovière) | black | 871 m, 258 m | 29.6 | 894 m | 28.0 | -1.6 | 2607–2349 / 2603–2353 | pass |
| Envers Campanules (Tovière) | black | 1131 m, 382 m | 33.8 | 1140 m | 23.3 | -10.4 | 2657–2275 / 2650–2384 | fail |
| Johan Clarey (Tovière) | black | 1542 m, 476 m | 30.9 | 1560 m | 30.1 | -0.8 | 2560–2084 / 2558–2086 | pass |
| Pâquerettes (Tovière) | black | 352 m, 160 m | 45.5 | 352 m | 37.7 | -7.8 | 2692–2532 / 2692–2559 | fail |
| Carline (Palet) | blue | 1662 m, 346 m | 20.8 | 1905 m | 21.4 | +0.1 | 2467–2121 / 2466–2106 | pass |
| Grattalu (Palet) | blue | 1509 m, 325 m | 21.5 | 1582 m | 20.6 | -0.9 | 2747–2422 / 2747–2428 | pass |
| Lac (Palet) | blue | 1435 m, 275 m | 19.2 | 1688 m | 16.8 | -2.3 | 2651–2376 / 2656–2378 | pass |
| Prémou (Palet) | blue | 356 m, 97 m | 27.2 | 399 m | 26.5 | -0.8 | 2659–2562 / 2657–2551 | pass |
| Signal (Palet) | blue | 1492 m, 255 m | 17.1 | 1557 m | 16.7 | -0.4 | 2683–2428 / 2688–2427 | pass |
| Le Mur (Palet) | red | 389 m, 91 m | 23.4 | 416 m | 21.4 | -2.0 | 2745–2654 / 2746–2656 | pass |
| Merles (Palet) | red | 1136 m, 200 m | 17.6 | 1075 m | 18.4 | +0.5 | 2663–2463 / 2663–2465 | pass |
| Guerlain Chicherit (Palet) | black | 1550 m, 265 m | 17.1 | 785 m | 26.4 | +8.4 | 2765–2500 / 2709–2502 | fail |
| Golf (Palet) | black | 1180 m, 397 m | 33.6 | 1288 m | 30.6 | -3.0 | 2493–2096 / 2492–2097 | pass |
| Pramecou (Palet) | black | 2600 m, 290 m | 11.2 | 2907 m | 12.0 | +0.8 | 2711–2421 / 2777–2427 | pass |
| Snowpark (Palet) | park | 735 m, 215 m | 29.3 | 2024 m | 22.8 | -6.4 | 2665–2450 / 2675–2437 | fail |
| Boarder Cross (Palet) | park | 906 m, 150 m | 16.6 | 1301 m | 14.8 | -1.7 | 2632–2482 / 2629–2436 | pass |
| Myrtilles (Aiguille Percée) | green | 2651 m, 208 m | 7.8 | 2688 m | 7.8 | -0.0 | 1769–1561 / 1770–1560 | pass |
| Pitots (Aiguille Percée) | green | 110 m, 11 m | 10.0 | 333 m | 19.5 | +9.2 | 1570–1559 / 1624–1559 | fail |
| Anémone (Aiguille Percée) | blue | 2288 m, 473 m | 20.7 | 2732 m | 20.3 | -0.4 | 2564–2091 / 2551–2092 | pass |
| Beauplan (Aiguille Percée) | blue | 366 m, 61 m | 16.7 | 403 m | 14.9 | -1.7 | 2484–2423 / 2486–2426 | pass |
| Bec Rouge (Aiguille Percée) | blue | 610 m, 67 m | 11.0 | 606 m | 11.3 | +0.3 | 2162–2095 / 2163–2094 | pass |
| Bruyères (Aiguille Percée) | blue | 664 m, 117 m | 17.6 | 670 m | 17.2 | -0.4 | 2541–2424 / 2540–2425 | pass |
| Colchique (Aiguille Percée) | blue | 750 m, 100 m | 13.3 | 508 m | 20.8 | +7.1 | 1880–1780 / 1877–1771 | fail |
| Combe (Aiguille Percée) | blue | 820 m, 235 m | 28.7 | 773 m | 25.1 | -3.6 | 2435–2200 / 2400–2107 | pass |
| Corniche (Aiguille Percée) | blue | 1406 m, 243 m | 17.3 | 606 m | 18.5 | +0.9 | 2726–2483 / 2727–2615 | pass |
| Gentiane (Aiguille Percée) | blue | 1000 m, 290 m | 29.0 | 214 m | 31.8 | +1.3 | 2390–2100 / 2183–2115 | pass |
| Joubarbe (Aiguille Percée) | blue | 485 m, 43 m | 8.9 | 998 m | 17.0 | +7.9 | 2276–2233 / 2404–2235 | fail |
| Les Almes (Aiguille Percée) | blue | 907 m, 183 m | 20.2 | 524 m | 25.2 | +4.3 | 2275–2092 / 2275–2143 | pass |
| Lys (Aiguille Percée) | blue | 1444 m, 170 m | 11.8 | 1523 m | 12.0 | +0.2 | 2546–2376 / 2562–2378 | pass |
| Perce-Neige (Aiguille Percée) | blue | 846 m, 177 m | 20.9 | 988 m | 18.6 | -2.3 | 2598–2421 / 2598–2411 | pass |
| Petit Col (Aiguille Percée) | blue | 2070 m, 289 m | 14.0 | 3527 m | 14.7 | +0.5 | 2339–2050 / 2483–2050 | pass |
| Poney (Aiguille Percée) | blue | 127 m, 12 m | 9.4 | 1195 m | 16.0 | +6.4 | 2550–2538 / 2613–2483 | fail |
| Rhododendron (Aiguille Percée) | blue | 1417 m, 321 m | 22.7 | 1495 m | 19.3 | -3.3 | 2483–2162 / 2346–2164 | pass |
| Ancolie (Aiguille Percée) | red | 578 m, 145 m | 25.1 | 608 m | 23.0 | -2.1 | 2568–2423 / 2565–2425 | pass |
| Arcosses (Aiguille Percée) | red | 1118 m, 40 m | 3.6 | 918 m | 13.1 | +9.4 | 2158–2118 / 2157–2044 | fail |
| Bleuets (Aiguille Percée) | red | 817 m, 245 m | 30.0 | 854 m | 28.6 | -1.4 | 2439–2194 / 2436–2191 | pass |
| Chardons (Aiguille Percée) | red | 1121 m, 281 m | 25.1 | 1095 m | 24.4 | -0.7 | 2093–1812 / 2083–1813 | pass |
| Cyclamen (Aiguille Percée) | red | 1082 m, 304 m | 28.1 | 1188 m | 25.1 | -3.0 | 2728–2424 / 2724–2426 | pass |
| Mélèzes (Aiguille Percée) | red | 2566 m, 448 m | 17.5 | 2876 m | 15.8 | -1.7 | 2217–1769 / 2206–1769 | pass |
| Myosotis (Aiguille Percée) | red | 821 m, 276 m | 33.6 | 883 m | 31.3 | -2.3 | 2488–2212 / 2484–2207 | pass |
| Pavots (Aiguille Percée) | red | 1355 m, 385 m | 28.4 | 1653 m | 30.3 | +0.6 | 1943–1558 / 1943–1559 | pass |
| Épilobe (Aiguille Percée) | black | 352 m, 179 m | 50.9 | 465 m | 40.8 | -10.1 | 2421–2242 / 2424–2234 | fail |
| Œillet (Aiguille Percée) | black | 730 m, 292 m | 40.0 | 733 m | 41.7 | -1.5 | 2562–2270 / 2472–2166 | pass |
| Piste Aiguille Percée (Aiguille Percée) | black | 636 m, 210 m | 33.0 | 891 m | 22.1 | -10.9 | 2742–2532 / 2721–2524 | fail |
| Primevères (Aiguille Percée) | black | 316 m, 138 m | 43.7 | 291 m | 43.2 | -0.5 | 2272–2134 / 2271–2145 | pass |
| Sache (Aiguille Percée) | black | 2777 m, 804 m | 29.0 | 2813 m | 27.9 | -1.1 | 2616–1812 / 2614–1830 | pass |
| Silène (Aiguille Percée) | black | 1318 m, 413 m | 31.3 | 1206 m | 31.1 | -0.3 | 2596–2183 / 2558–2184 | pass |

Steeper than the colour suggests (blue/green/path with max > 30% or pitch50 > 27%; red with max > 45%): 96 named runs, steepest 30 shown (the full list: run_facts.py --check)

| Run | Colour | Avg % | Max % (20 m) | Pitch 50 m % | Terrain |
|---|---|---|---|---|---|
| Saxifrage (Aiguille Percée) | red | 33 | 82 | 66 | ign-rgealti |
| Cugnaï (Solaise) | red | 23 | 75 | 70 | ign-rgealti |
| Table d'Orientation (Le Fornet) | red | 31 | 71 | 62 | ign-rgealti |
| Orange haut (Bellevarde) | red | 33 | 64 | 58 | ign-rgealti |
| Semanmille (Bellevarde) | red | 32 | 58 | 51 | ign-rgealti |
| Pays Désert (Pissaillas) | blue | 20 | 56 | 53 | ign-rgealti |
| Cognon (Le Fornet) | red | 18 | 56 | 51 | ign-rgealti |
| OK haut (Bellevarde) | red | 26 | 56 | 54 | ign-rgealti |
| Joseray (Bellevarde) | red | 27 | 56 | 53 | ign-rgealti |
| G (Bellevarde) | red | 37 | 55 | 54 | ign-rgealti |
| Aigle (Aiguille Percée) | red | 19 | 55 | 50 | ign-rgealti |
| Signal (Palet) | blue | 17 | 54 | 44 | ign-rgealti |
| L (Solaise) | red | 26 | 54 | 51 | ign-rgealti |
| Petit Bois (Le Fornet) | red | 31 | 54 | 49 | ign-rgealti |
| Pavots (Aiguille Percée) | red | 30 | 54 | 52 | ign-rgealti |
| Santons (Bellevarde) | red | 20 | 54 | 49 | ign-rgealti |
| Piste Henri (Tovière) | blue | 19 | 53 | 43 | ign-rgealti |
| Myosotis (Aiguille Percée) | red | 31 | 52 | 46 | ign-rgealti |
| Triffollet (Bellevarde) | red | 23 | 51 | 51 | ign-rgealti |
| Germain Mattis (Solaise) | red | 22 | 51 | 48 | ign-rgealti |
| Cyclamen (Aiguille Percée) | red | 25 | 51 | 50 | ign-rgealti |
| OK bas (Bellevarde) | red | 25 | 50 | 47 | ign-rgealti |
| Critérium (Bellevarde) | blue | 24 | 50 | 38 | ign-rgealti |
| Glacier (Grande Motte) | red | 25 | 50 | 49 | ign-rgealti |
| Ancolie (Aiguille Percée) | red | 23 | 50 | 49 | ign-rgealti |
| Plan Millet (Solaise) | blue | 18 | 50 | 40 | ign-rgealti |
| Rocs (Tovière) | red | 38 | 50 | 49 | ign-rgealti |
| Stade de Slalom (Palet) | red | 21 | 50 | 48 | ign-rgealti |
| Plan (Solaise) | red | 26 | 50 | 48 | ign-rgealti |
| Face (Grande Motte) | red | 21 | 49 | 47 | ign-rgealti |

Gentler than the colour suggests (black, longer than 200 m, max under 30%): 0

