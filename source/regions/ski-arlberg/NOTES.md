# Ski Arlberg: region notes

St Anton, St Christoph, Stuben (with Alpe Rauz and Rendl), Zürs, Lech, Oberlech, Zug and Warth–Schröcken, linked by the
Flexenbahn and the Auenfeldjet. **Klösterle Sonnenkopf is out of scope** (no lift link; a later add). Built by the Phase 1
pipeline (`python3 source/pipeline/build_region.py ski-arlberg`) from `research/`, `region.json`, `build.json` and
`patches.json`. Area Builder notes (sources, decisions, checklist, gaps) are above the generated block; the block between the
build_region markers is rewritten on every build. Last Builder pass: 2 Dec 2026, branch `area/ski-arlberg` (shared changes from
`phase1/pipeline` merged up to e2d846a).

## Files

| File | What it is | Made by |
|---|---|---|
| `region.json` | Config read by the app: names, origin, bbox, hBase 900, three season areas, sub-areas (3 run sectors + the lift and hut village names), weather point (Galzig top), camera, live source (`skiarlberg`), booking towns with the trip-finder level split. `"hidden": true` until the owner has seen the area | hand (from `research/area_info.json` and the Lead decisions in STATUS.md) |
| `build.json` | Pipeline settings: 45 m grid, area-wide run numbers (`numbersUnique`), unmatched runs by sector (`runSubAreaLevel: area`), 15 village boxes, 16 town labels | hand |
| `patches.json` | `nameRuns` (2), `removeRuns` (89: 60 unofficial OSM freeride lines and 29 Sonnenkopf pistes the bbox clips), no lift flips or hut fixes needed | hand |
| `data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json` | App files | build_region.py |
| `huts.json` | Huts with lat/lon for the DB seed | build_region.py |
| `db/seed_ski_arlberg.sql` | DB seed migration file (region, 3 season areas, 129 places). **Not applied.** The Lead moves it to `db/migrations/` at release | `node db/gen_seed.mjs ski-arlberg …`, then made re-runnable (006 style) |
| `checks/skiday_lap.mjs` | Ski days detection check on a synthetic lap over Ski Arlberg's own lift and piste lines | hand |

## Decisions

- **Terrain:** Copernicus GLO-30 on a **45 m** grid (421 × 466 = 196k nodes; Campiglio 91k at 60 m, Livigno 103k at 30 m). 30 m
  would be about 440k nodes for this 19 × 21 km box, too heavy for an iPhone. The 45 m grid is lightly smoothed (pipeline), so
  sharp summit stations read 10–25 m low on it (raw GLO-30 is closer: see Lifts below). No profile fitting.
- **Sub-areas:** runs use the three sectors (St. Anton – St. Christoph – Stuben, Lech – Oberlech – Zürs, Warth-Schröcken), also
  the season areas; lifts keep their research village (St. Anton, Rendl, St. Christoph, Stuben / Alpe Rauz, Zürs, Lech,
  Oberlech, Zug / Auenfeld, Warth, Schröcken) and huts their village spelling; all are `liftsOnly` sub-areas mapped to their
  sector in `region.json` (Area Head decision). Unmatched runs go under their sector (`runSubAreaLevel`).
- **Run numbers:** unique area-wide (1–108, 120–243, 251–310), so `numbersUnique`. 274b and 307b skipped (research
  builder_note). 103 and 226 are two official halves each (blue/red, red/ski route): their OSM ways are split between the
  halves by OSM difficulty (research `osm_ids`), so both colours show.
- **Ski routes (kind U, dashed):** the 54 official ski routes, from the official list. **OSM's unofficial freeride lines are
  removed** (60 ways, 123 km: Albona Nord, Stierloch, Valluga West, Valluga–Pazieltal, Kuhtäli, Hasenfluhscharte, Fürmesle…;
  also the old "Skiroute 225 Stockmahd" and "230 Gipsloch", not on the 2026/27 list). They are not marked or avalanche-secured,
  and with them the router sent people down open freeride terrain (e.g. St Anton → Lech over the Valluga summit). Builder
  decision; the list with OSM ids is in `patches.json`.
- **Klösterle Sonnenkopf:** the bbox's west edge (10.062, needed for Gasthaus Älpele in the Zug valley) clips the Sonnenkopf
  pistes. They are removed (29 ways): their refs (2–14) were otherwise matched to St Anton's run numbers.
- **Valluga II (guide only):** its summit can only be skied with a guide, so all OSM lines from the summit are removed (above):
  the lift is a dead end in routing (reachable only as a destination, "Top of Vallugabahn II"). `lifts_official.json` carries
  the guide-only `note`; the lift card doesn't show it yet (shared request 9).
- **Links ridden downhill:** `rideDown` on Flexenbahn (Trittkopf → Alpe Rauz), Trittkopfbahn I (→ Zürs) and Auenfeldjet (Lech
  side → Auenfeld). Without them there is no Zürs/Lech → St Anton and no Lech → Warth route on lifts and runs.
- **Flexenbahn and Auenfeldjet opening day** (Area Head: treat as closed until the live feed says open): neither has a published
  first day, so the calendar treats them as open from their area's start (Auenfeldjet 4 Dec, with Warth–Schröcken). The live
  feed fades and avoids them while closed, and the season note tells people to check Open now. 42 lifts "open as snow allows"
  are handled the same way.
- **Lech town label** moved 130 m to 47.2097 N 10.1416 E (still the village centre) so it joins the network at the Schlegelkopf
  base, where the home runs end, rather than at the Rüfikopf valley station.
- **Live status:** adapter `skiarlberg` (Lead decision 1: the skiarlberg.at tables, not Intermaps). Lifts and runs carry the
  table ids (`L_…`, `R_…`) in `data.json` `id`; cards say Run open / Run closed (Lead decision 3).
- **Hut altitudes:** Flexenhäusl's published 1717 m is the village height; the OSM building is 57 m higher, so the terrain height
  is used (published kept as `ele_published_m`, confirm). Others are within 30 m of the terrain.
- **F8 provenance (owner decision, 2 Dec 2026): nothing from the Intermaps data feed.** `skiarlberg.intermaps.com/robots.txt`
  disallows `/*/` except `detail-info-*`, `tipp-*` and `gallery-*`, so the feed (`/skiarlberg/data`) the research had used for
  lift altitudes, lengths, capacities, types and run lengths is replaced (Sources below). Lift altitudes moved by up to 18 m
  (27 lifts; listed in research `lifts_official.json` `f8_replacement`); run cards now show the measured OSM length.
- **Research edits by the Builder** (marked `Builder 2 Dec 2026` in the files): Kitzeliftle altitudes from the DEM (confirm),
  the 3 parks copied into `runs[]` so the pipeline draws them, the two splits above, `rideDown`, the Valluga II note, two more
  White Ring legs in `validation_runs`, Flexenhäusl.

## Section 2 checklist (evidence)

Screenshots: `source/shots/ski-arlberg/` (git-ignored), `desk-*.png` at 1280 × 800 and `phone-*.png` at 390 × 844, taken with
`source/pipeline/shot.py` on the assembled page (`?region=ski-arlberg`, clock faked to Fri 15 Jan 2027 11:30 Vienna). Console:
no errors (only the harness's blocked outside request for the weather, and SwiftShader GL performance notes).

### Map and terrain
- [x] **3D terrain, Overview / Walk / Follow:** `*-overview`, `*-walk`, `*-follow` (Follow on 52 Kandahar Galzig).
- [x] **Runs from OSM, checked against the official list:** 202 of 206 current official entries drawn (name, colour, official
  number on all 189 numbered runs on the map: only 150 Muggengrat and 307 Sichelmahd have no OSM line). No official run
  lengths since F8 (2 Dec): `runs_official.json` has no runs, so cards show the measured OSM length. 48 OSM colours overridden by the official ones, 18 OSM names replaced by
  the official names, 19 duplicate ways removed, 86 unofficial or out-of-scope ways removed (3 more patch entries lie outside the box) (Mismatch log).
- [x] **Lifts:** 84 of 85 drawn (Superbabylift is not in OSM). Type (skiarlberg.at live table), base/top (German Wikipedia lift table since F8; the terrain
  model for Übungslift Oberlech, the Rauzlift top and Kitzeliftle), ride minutes (skiresort.info, an
  aggregator, flagged in research), last ride per lift (77 published; the other 8 Warth–Schröcken lifts use the 16:30 default,
  confirm), opening time per lift (76), hours by date range for 31 lifts (27 Lech–Zürs lifts from 6 Feb, the Albona lifts from
  1 Feb, the Bergbahn Lech–Oberlech to midnight / 01:00 / 02:00 on New Year's Eve; the app picks the range for the day since
  the 2 Dec shared fix), per-lift season dates. **Direction:** every lift oriented by the official altitudes
  against the DEM; 0 drawn the wrong way in OSM. 152 of 168 stations within ±15 m on the grid (14 lifts with a station further
  off, each explained below).
- [x] **Run cards:** number, colour, length (measured on the OSM line, shown with ≈; F8 removed the official
  lengths), drop, average and steepest
  gradient, sun window (shared card code; `*-route-*` lists show numbers and names).
- [x] **Arrows, route focus, poles, trees, skiers, cabins:** arrows and route focus in `*-route-*`; trees from `forest.txt`
  (WorldCover: 40–60 % cover at 1,300–1,800 m, none above about 2,300 m) in every view; gondola cabin and poles in
  `*-lift-ride`; other skiers in `*-follow`.
- [x] **Real local sun:** Europe/Vienna; the chip shows "Sun in the south" at 11:30.

### Towns
- [x] **OSM buildings and streets, every village:** 15 boxes, 3,062 buildings (table below): St Anton (Moos/Mooserkreuz, centre,
  Nasserein), St Jakob, St Christoph, Stuben, Alpe Rauz, Zürs, Lech (centre, Stubenbach/Anger), Oberlech, Zug, Warth,
  Hochkrumbach, Schröcken. `*-town-streets-st-anton`, `*-town-streets-lech` (buildings, street names, spots). All 65 town spots
  and every in-scope bus stop are inside a box.
- [x] **Procedural chalets only where OSM has none:** none placed (every village label is inside an OSM box).
- [x] **Roads, buses, walk edges:** 88 bus + 30 walk links between lift bottom stations (`roads.json`), from St Anton lines 1–5,
  760, 750, Lech Ortsbus 701–711 and the Warth–Schröcken Dorfbus; 36 main roads. Lech → St Anton at 15:45 (lifts closing) goes
  by the 760 bus (1 h 13).

### Places
- [x] **Huts and après:** 48 placed (14 après), hours on 48 (9 "opens with the lifts, call ahead"), phone on 42, elevation on all.
  `*-hut-card` (MooserWirt: après tag, hours, phone, Directions / Add as stop / Add to plan / Start here / Save place / Google Maps).
- [x] **Town spots:** 65 in a separate layer (St Anton 21, Lech 18, Warth 7, Zürs 6, Stuben 5, Schröcken 4, Oberlech 3, Zug 1).
- [x] **Google Maps / Go here / Add as stop / Start here / Save place:** same card code as Campiglio (hut card screenshot).

### Routing and live data
- [x] **Quickest / no blacks / easiest:** Top of Vallugabahn I → St Anton: quickest takes the 90 Mattunjoch / 40 Mattun ski
  routes (21 min); no blacks and easiest go 85 Valfagehrjoch → 100 → 78 → 55 → 50, reds and blues (24 min; `*-route-easiest`).
- [x] **Key links route:** Zürs → Stuben: Trittkopfbahn I, Flexenbahn down, 102 Rauztobel (21 min, `*-route-flexen`); Lech →
  St Anton via the Flexen (1 h); Lech → Warth: Bergbahn Oberlech, Petersboden, 243 Weibermahd, Auenfeldjet down, Dorfbus
  (46 min, `*-route-auenfeldjet`); Warth → Lech: Auenfeldjet, Weibermahdbahn, 201 (38 min); St Anton → Top of Rendlbahn (walk
  to the Rendl valley station, 13 min); Lech → Zug over Kriegerhorn and 178/177; Lech → Oberlech by the cable car.
- [x] **Multi-stop with stay times:** St Anton → stop MooserWirt (stay 45 min) → Lech, leave 09:00: 2 h 02 (`*-route-stop`).
- [x] **Season dates per sub-area and per lift:** on Thu 3 Dec, Lech → Warth warns "Not running on Thu 3 Dec: Auenfeldjet"
  (Warth–Schröcken opens 4 Dec) and the Steffisalp-Express is not running; per-lift `season` from research.
- [x] **Lift times:** every lift step shows its last ride for that day (e.g. Zürserseebahn 16:00 until 5 Feb, 16:15 from 6 Feb;
  Bergbahn Lech–Oberlech card "Runs 07:00–01:00" on 15 Jan); after the lifts close the route falls back to the buses.
- [x] **Live status:** the saved skiarlberg.at tables (`tests/live/fixtures/arlberg_*_table.html`, pre-season: only the Bergbahn
  Lech–Oberlech open) applied in the app: 84 of 84 drawn lifts and 196 named runs matched by id; only "Superbabylift" unmatched
  (not drawn). Closed lifts and runs faded (`*-live-fade`). `node --test tests/live/live.test.mjs` passes.
- [x] **Weather chip:** `region.json` weather = Galzig top, 47.1308 N 10.2308 E, 2086 m (chip in every shot; the harness blocks
  Open-Meteo, so it shows "--°").

### Everything else
- [x] **Ski days:** `node source/regions/ski-arlberg/checks/skiday_lap.mjs` → PASS: Rüfikopfbahn II, 181 Steinmännle,
  Schüttbodenlift, 185 Schüttboden-Zürs, 40 min at Tritt-Alpe, Trittalpbahn, 123 Familienabfahrt, 703 bus Zürs → Lech =
  3 lifts, 3 runs named "Steinmännle (181)", "Schüttboden-Zürs (185)", "Familienabfahrt (123)", the Tritt-Alpe stop; the bus
  ride is not a run. `tests/strava` skiday tests still 8/8.
- [x] **GPS area box:** the app's `inArea()` uses the area's own grid (bbox s 47.088 w 10.062 n 47.276 e 10.312) minus
  `region.json` `gpsExclude` [47.088, 10.062, 47.160, 10.125] (Klösterle Sonnenkopf, out of scope; 2 Dec fix). Checked in the
  app: Eisbar Glattingrat is outside, St Anton and Gasthaus Älpele inside; the nearest drawn run is about 790 m from that box.
- [x] **My places, après check, route home:** shared code, unchanged; the Après chip lists the 14 après huts and the 14 après
  town spots.
- [x] **Plans, reservations, pins in the DB:** `db/seed_ski_arlberg.sql` applied twice on a throwaway local Postgres after
  migrations 001 and 003–007: 1 region, 3 areas, 129 places (all 113 huts and spots have an area; the 16 towns have none). Not run on Neon.
- [x] **Trip finder:** `bookingTowns` St Anton (stays St Anton, St Christoph, Stuben), Lech–Zürs (Lech, Zürs), Warth–Schröcken
  (Warth, Schröcken), each with Booking.com and Airbnb, a description and `levels` from the map's runs (share of named run length):
  St Anton B 42 / R 29 / K 7 / ski routes 21 %, Lech–Zürs 40 / 29 / 4 / 27 %, Warth–Schröcken 52 / 13 / 14 / 20 %
  (whole area 43 / 26 / 7 / 23 % of 291 km). The 2025/26 marketing split in km (128 / 121 / 51) is not used.
- [x] **Offline (sw.js, iOS bundle):** shared code; Ski Arlberg is in the region index (`publish.py` run, `regions/ski-arlberg/`
  published at the repo root; hidden until the Lead removes `hidden`).

## Validation runs (White Ring legs) after the fixes

All five White Ring run legs have official length and drop (the only official drops in the area; research
`validation_runs`). The model is the whole OSM run with that number; the official figure is the White Ring leg, lift to lift.

**What the app shows (since F8, 2 Dec):** no run has an official length any more (`runs_official.json` is empty: the only
per-run lengths were in the robots-disallowed Intermaps data feed), so the run card shows the **model length** with "≈"
(the pieces joined, slope distance: `runLen`), and "about … drop" is the model drop below. "Pieces summed" is the sum of every
OSM piece with that number (`runStats` L, used only for the average gradient); it counts parallel and overlapping pieces, which
is why the Verifier's figures for 200 (4676 m) and 181 (1654 m) differ from the model length. The White Ring figures stay in
research `validation_runs` (skiarlberg.at, allowed); they are legs, not whole runs, so the card does not use them.

| Run | Official (White Ring leg) | Card length (model, ≈) | Pieces summed | Drop (card) | Status | Why |
|---|---|---|---|---|---|---|
| 185 Schüttboden-Zürs | 1607 m, 248 m | 1531 m (−4.7 %) | 1507 m | 239 m (−3.4 %) | **Within 5 %** | |
| 181 Steinmännle | 1634 m, 366 m | 1699 m (+4.0 %) | 1654 m | 339 m (−7.3 %) | **Known gap (drop)** | The leg runs Rüfikopf top (2344 m) to the Schüttbodenlift (1971 m). OSM's 181 ends 133 m before the lift, 14 m higher, and the 45 m grid puts the Rüfikopf top 16 m low (raw GLO-30: 2331 m). Raw-DEM drop top to lift: 357 m (−2.5 %). Terrain grid, not refined. |
| 170 Madloch - Zug (ski route) | 4187 m, 954 m | 3810 m (−9.0 %) | 3942 m | 946 m (−0.8 %) | **Known gap (length)** | Drop within 1 %, top and bottom match the Madloch and Zugerberg stations. The marked route is drawn straighter in OSM than the official measured line; no other OSM way to join. |
| 125 Hexenboden Direkte | 1798 m, 466 m | 1635 m (−9.1 %) | 1799 m | 434 m (−6.8 %) | **Known gap (different stretch)** | The White Ring leg starts at the **Trittalp** top (2166 m) and ends in Zürs, taking the lower part of 125 and the last of 123. OSM's 125 is the whole run from the Hexenboden top (2243 m) to where 123 takes over (1805 m). The routed leg Trittalp top → Seekopf base is about 1.9 km and 463 m (−0.6 %). |
| 200 Kriegeralpe-Petersboden-Oberlech-Lech | 4236 m, 644 m | 3556 m (−16 %) | 4677 m | 600 m (−6.8 %) | **Known gap (different stretch)** | The leg starts at the Balmengrat top (2082 m); OSM's 200 starts lower at Kriegeralpe, reached from Balmengrat on 220/239 (about 0.7 km). With that piece, about 4.25 km and 651 m (+1 %). Joining 220/239 into 200 would mislabel two other numbered runs, so it is not done. |

Drops read 3–7 % low on ridge-top runs: the 45 m grid smooths ridge tops (Rüfikopf top 2328 m on the grid against 2344 m).
Per the Lead, the grid is not refined for the whole area for this.

Lift stations off by more than 15 m on the grid (raw GLO-30 at the OSM station in brackets):
- **Schindlergratbahn top:** fixed 2 Dec. The top is the **end station, 2579 m** (OSM `ele:local=2579`; the Wikipedia
  lift table's Bergstation); 2642 m was the expert-only mid station on the Schindlergrat (2643 m), which the card now
  mentions in a note. On the 45 m grid the end of the line reads 2561 m (−18): grid smoothing near the crest.
- **Vallugabahn II −25 / −25 (−16 / −15), Rüfikopfbahn I/II top −28 / −16 (−16 / −13), Muggengratbahn top −17 (−9),
  Schafalplift top −16, Angerlift top −15:** stations on crags or ridges; the DEM and the 45 m grid read low there.
- **Flexenbahn base −19 (−19), Zammermoosbahn base −19 (−12):** OSM's Flexenbahn bottom is tagged "estimated" in position.
- **Zugerbergbahn top −20 (−10)** (new with F8): Wikipedia gives 1490 → 2105 m, a rise of 615 m, the same as the official
  White Ring table on skiarlberg.at (Zugerberg +615 m); raw GLO-30 at the OSM top is 2095 m. Grid smoothing at the top station.
- **Schöngrabenlift +24 / +22 (+25 / +24), Maienseelift I + II and II base +18, Kindlisfeldlift top +17:** both ends of
  Schöngraben are 24 m above the published figures (Wikipedia, the same as the earlier source), so the published altitudes, not
  the line, look off; confirm.

## Performance

`perf_bench.mjs` (iPhone viewport 390 × 844 @3, touch, 4× CPU throttle, Metal), two runs each, on this branch's published root:

| | Ski Arlberg | Campiglio |
|---|---|---|
| Map ready (ms) | 2711, 2650 | 2421, 2429 |
| Transferred (bytes) | 2,151,903 | 1,020,852 |
| Gesture fps / triangles | 14.9 / 2.1 M | 16.9, 15.1 / 1.2 M |
| Follow ride fps | 60 | 60 |

Data: `hm.txt` 523 KB, `osm_towns.json` 527 KB, `data.json` 256 KB, `forest.txt` 262 KB (Livigno: 275, 257, 69, 138 KB).
About 0.25 s (10 %) slower to the map and twice the download; frame rates are the same. Not clearly slower, so nothing changed.
If the larger areas (Les 3 Vallées) need it: a coarser grid far from the pistes (keep 45 m within ~1 km of a lift or run,
90 m elsewhere) would cut the terrain mesh and `hm.txt`/`forest.txt` by about half here; that is an app + pipeline change.

## Sources (after F8, 2 Dec 2026)

Robots.txt was checked before each site: skiarlberg.at (only `/?focus=`, `/?season=`, `/?id=` disallowed),
arlbergerbergbahnen.com (`/admin/`), warth-schroecken.com (all allowed), de.wikipedia.org (normal pages allowed),
skiarlberg.intermaps.com (only `detail-info-*`, `tipp-*`, `gallery-*` allowed).

| Data | Source now | Was |
|---|---|---|
| Lift list, names, type, chair seats, `L_` ids; run list, numbers, names, colours, `R_` ids | skiarlberg.at live tables (POST `/en/live-info/table/lifts` and `/table/slopes`) | the same; names, types and seats had also come from the Intermaps feed |
| Lift base/top altitude (158 values on 79 lifts) | German Wikipedia "Skigebiet Ski Arlberg", lift table, revision 265410770: 150 values. Official detail-info pages (operator text): 3 tops (Hochalpbahn 2044, Jägeralp-Express 2038, Wartherhorn-Express 2046 m). DEM (GLO-30 at the OSM line ends, marked DEM): Übungslift Oberlech both ends (Wikipedia's 1740 → 1828 m is 110 m above the terrain) and the Rauzlift top. None: Superbabylift (not drawn) | Intermaps feed |
| Lift length (25), capacity (82) | Wikipedia lift table; Rauzlift, Balmengratlift and Superbabylift have no capacity now | Intermaps feed |
| Run 138, 154, 310 names (blank on the live table) | Ski Guide 2026/27 legend (skiarlberg.at download) | Intermaps feed |
| Run lengths (192) | none: dropped, cards show the OSM length | Intermaps feed |
| Park / fun-slope ids 41210, 41221, 41437, 41579, 41580 (no live-table row) | none: removed | Intermaps feed |
| Lech–Zürs and Warth hours, Muggengrat ride time | official detail-info-best-of pages (robots-allowed) | unchanged |
| Ride minutes, 60 lift lengths, 5 practice-lift altitudes | skiresort.info (aggregator) | unchanged |

`research/live_sample_intermaps_data.json` (a trimmed copy of the feed) was deleted.

## Live status terms (checked 2 Dec 2026)

Terms (checked 2 Dec 2026): skiarlberg.at live tables (`/en/live-info/table/lifts`, `/table/slopes`). robots.txt
([skiarlberg.at/robots.txt](https://www.skiarlberg.at/robots.txt)) disallows only `/?focus=`, `/?season=`, `/?id=` and `?_dc`, none
of which the app uses. The legal notice ([legal notice](https://www.skiarlberg.at/en/legal-notice)), general terms and shop terms
have no clause on data, databases or scraping. **Verdict: no restriction found**; stays on the 10-minute rule. (The Intermaps feed
stays banned by owner decision.) Details: `research/terms.md`.

## Known gaps

- **Run lengths (F8):** no allowed source publishes per-run lengths, so every run card shows the measured OSM length ("≈"),
  which can differ from the signposted length by tens of percent where OSM draws a run in pieces or straighter.
- **Lift altitudes (F8)** are from Wikipedia, not the operators; Übungslift Oberlech and the Rauzlift top come from the terrain
  model, Superbabylift has none (not drawn anyway).
- **White Ring as a suggested loop:** the app has no suggested-loop feature (shared request 8; Lead: later, with Sella Ronda).
- **Not in OSM:** Superbabylift (Zürs practice lift); runs 150 Muggengrat and 307a Sichelmahd (ski route); Piste Rauzlift (the
  slope beside the 100 m Rauzlift is drawn as run 100 Valfagehr); Lech Familypark. 5 official parks/fun slopes have no live-table
  row. "Karhorn Funcross" and 5 short named OSM connectors are kept with their OSM colour.
- **Paulis Abenteuerland** is OSM's "Paulis Schneewelt" (`nameRuns`, confirm).
- **Lift data:** ride minutes from an aggregator; St Anton hours are one table with no spring date range; Warth–Schröcken hours
  undated and 8 lifts with no published closing time (16:30 default); Kitzeliftle, Übungslift Oberlech and the Rauzlift top
  altitudes from the DEM; 19 lifts `confirm` in research.
- **Opening days:** 42 lifts (incl. Flexenbahn) have no first day; the calendar treats them as open, live status corrects it.
- **Valluga II** is `rideDown` (2 Dec): routes from its top go back down by the cable car; the card shows the guide-only note.
- **Validation runs (2 Dec):** 4 of 5 White Ring legs stay outside 5 % on length or drop (table above): two measure a
  different stretch from OSM's run, 170's OSM line is straighter, and ridge-top drops read 3–7 % low on the 45 m grid.
- **Albona I/II and Albonagratbahn** close at 16:00 until 31 Jan (official live table, 2 Dec) and 16:15 from 1 Feb (the
  operator's undated table, 2024/25 pattern; confirm in February).
- **Huts and spots:** 22 hut altitudes from the DEM (research), 33 huts and 43 spots `confirm` in research; Kriegeralpe and
  ARL ONE phones disagree between sources.
- **Buses:** Warth main-season Dorfbus timetable not published (pre-season times used); the 750 has no interval (40 min default).
- **"Open now" vs "open today"** in the skiarlberg.at tables is still unknown (Lead decision 2: re-check on 4–5 Dec).
- **Phone overview** fits Warth to St Christoph; St Anton and Rendl are a pan away (the area is about 19 × 21 km).
- **Klösterle Sonnenkopf** (later add): its lifts, 5 huts, pistes and bus. Its east side is inside the terrain box but
  outside the GPS area (`gpsExclude`).

<!-- build_region:start -->
## Build report (build_region.py)

Generated 02 Dec 2026 09:33 UTC by `python3 source/pipeline/build_region.py ski-arlberg` in 1 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N47_00_E010_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 45 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-02 06:13 UTC, OSM data as of 2026-12-02T06:11:28Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 421 × 466 = 196,186 nodes at 45 m over bbox s 47.088 w 10.062 n 47.276 e 10.312.
- Height range 1018–2858 m. `hm.txt` is Uint16 of (h − 900) × 10, so it covers 900–7453 m: no clipping.
- Tree cover by height band (WorldCover): 1000: 34%; 1100: 60%; 1200: 71%; 1300: 73%; 1400: 65%; 1500: 61%; 1600: 52%; 1700: 41%; 1800: 30%; 1900: 18%; 2000: 6%; 2100: 1%; 2200: 0%; 2300: 0%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%.

### Lifts: official altitudes vs terrain

84 of 85 official lifts drawn from OSM. 152 of 168 stations are within ±15 m of the official altitude; 14 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 45 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Übungshangbahn | c | 1713 | 1716 (+3) | 1825 | 1823 (-2) |  |
|  | Albonabahn I | g | 1405 | 1411 (+6) | 1845 | 1837 (-8) |  |
|  | Valfagehrbahn | c | 1664 | 1661 (-3) | 2281 | 2271 (-10) |  |
|  | Arlenmähderbahn | c | 1834 | 1825 (-9) | 2331 | 2320 (-11) |  |
|  | Schindlergratbahn | g | 2035 | 2025 (-10) | 2579 | 2561 (-18) | top off > 15 m |
|  | Mattunbahn | c | 1675 | 1668 (-7) | 1885 | 1875 (-10) |  |
|  | Kapallbahn | c | 1846 | 1839 (-7) | 2328 | 2322 (-6) |  |
|  | Steffisalp-Express | c | 1518 | 1515 (-3) | 1887 | 1884 (-3) |  |
|  | Wannenkopfbahn (Übungslift) | c | 1517 | 1514 (-3) | 1599 | 1596 (-3) |  |
|  | Wartherhorn-Express | c | 1762 | 1756 (-6) | 2046 | 2037 (-9) |  |
|  | Jägeralp-Express | c | 1580 | 1585 (+5) | 2038 | 2027 (-11) |  |
|  | Hochalpbahn | c | 1914 | 1909 (-5) | 2044 | 2034 (-10) |  |
|  | Salober-Jet | c | 1659 | 1656 (-3) | 2044 | 2033 (-11) |  |
|  | Sonnen-Jet | c | 1651 | 1648 (-3) | 2041 | 2033 (-8) |  |
|  | Ski-Schaukel-Falken (Spielboden) | c | 1696 | 1694 (-2) | 1811 | 1802 (-9) |  |
|  | Ski-Schaukel-Falken (Körbersee) | c | 1678 | 1675 (-3) | 1811 | 1802 (-9) |  |
|  | Hexenbodenbahn | c | 1712 | 1713 (+1) | 2243 | 2238 (-5) |  |
|  | Trittalpbahn | c | 1879 | 1876 (-3) | 2166 | 2156 (-10) |  |
|  | Muggengratbahn | c | 2150 | 2148 (-2) | 2440 | 2423 (-17) | top off > 15 m |
|  | Schafalplift | s | 1989 | 1985 (-4) | 2065 | 2049 (-16) | top off > 15 m |
|  | Schlosskopfbahn | c | 1435 | 1432 (-3) | 1773 | 1766 (-7) |  |
|  | Schlegelkopfbahn I | c | 1441 | 1439 (-2) | 1808 | 1804 (-4) |  |
|  | Nassereinbahn | g | 1291 | 1285 (-6) | 1863 | 1852 (-11) |  |
|  | Muldenlift | s | 1305 | 1308 (+3) | 1355 | 1354 (-1) |  |
|  | Kindlisfeldlift | s | 1300 | 1314 (+14) | 1348 | 1365 (+17) | top off > 15 m |
|  | Galzigbahn | g | 1320 | 1310 (-10) | 2086 | 2081 (-5) |  |
|  | Osthangbahn | c | 1854 | 1844 (-10) | 2180 | 2168 (-12) |  |
|  | Zammermoosbahn | c | 1695 | 1676 (-19) | 2183 | 2174 (-9) | base off > 15 m |
|  | Tanzbödenbahn | c | 1973 | 1964 (-9) | 2177 | 2170 (-7) |  |
|  | Vallugabahn I | g | 2091 | 2085 (-6) | 2645 | 2631 (-14) |  |
|  | Vallugabahn II | g | 2643 | 2618 (-25) | 2811 | 2786 (-25) | base off > 15 m, top off > 15 m |
|  | Albonagratbahn | c | 2085 | 2080 (-5) | 2394 | 2382 (-12) |  |
|  | St. Christophbahn | c | 1781 | 1775 (-6) | 2182 | 2172 (-10) |  |
|  | Rendlbahn | g | 1310 | 1304 (-6) | 2031 | 2024 (-7) |  |
|  | Gampbergbahn | c | 2009 | 1998 (-11) | 2400 | 2394 (-6) |  |
|  | Riffelbahn I | c | 1888 | 1881 (-7) | 2432 | 2421 (-11) |  |
|  | Riffelbahn II | c | 2293 | 2288 (-5) | 2645 | 2633 (-12) |  |
|  | Gampenbahn | c | 1310 | 1308 (-2) | 1850 | 1840 (-10) |  |
|  | Karhornbahn | c | 1929 | 1923 (-6) | 2055 | 2046 (-9) |  |
|  | Sonnencruiser | c | 1718 | 1714 (-4) | 1992 | 1981 (-11) |  |
|  | Kuchlbahn | c | 1649 | 1648 (-1) | 1720 | 1713 (-7) |  |
|  | Übungslift Oberlech | s | 1630 | 1630 (+0) | 1714 | 1714 (-0) |  |
|  | Kriegerhornbahn | c | 1800 | 1799 (-1) | 2171 | 2158 (-13) |  |
|  | Weibermahdbahn | c | 1786 | 1778 (-8) | 1923 | 1911 (-12) |  |
|  | Maassbahn | c | 1710 | 1697 (-13) | 2054 | 2045 (-9) |  |
|  | Übungslift Gampen I | s | 1840 | 1828 (-12) | 1911 | 1901 (-10) |  |
|  | Schüttbodenlift | s | 1971 | 1976 (+5) | 2126 | 2124 (-2) |  |
|  | Maienseelift I + II | s | 1750 | 1768 (+18) | 1857 | 1864 (+7) | base off > 15 m |
|  | Maienseelift II | s | 1750 | 1768 (+18) | 1857 | 1864 (+7) | base off > 15 m |
|  | Salzbödenlift | s | 1950 | 1941 (-9) | 2044 | 2042 (-2) |  |
|  | Übungslift Gampen II | s | 1840 | 1828 (-12) | 1878 | 1866 (-12) |  |
|  | Nassereinlift | s | 1290 | 1294 (+4) | 1350 | 1341 (-9) |  |
|  | Fangbahn | c | 1317 | 1315 (-2) | 1581 | 1580 (-1) |  |
|  | Walchlift | s | 1408 | 1414 (+6) | 1532 | 1539 (+7) |  |
|  | Rüfikopfbahn I | g | 1460 | 1448 (-12) | 2350 | 2322 (-28) | top off > 15 m |
|  | Rüfikopfbahn II | g | 1456 | 1450 (-6) | 2344 | 2328 (-16) | top off > 15 m |
|  | Schlegelkopfbahn II | c | 1441 | 1439 (-2) | 1829 | 1821 (-8) |  |
|  | Übungslift St. Christoph | s | 1766 | 1768 (+2) | 1782 | 1778 (-4) |  |
|  | Nasserein-Kinderpark (Übungslift) | s | 1297 | 1302 (+5) | 1305 | 1312 (+7) |  |
|  | Angerlift | s | 1408 | 1407 (-1) | 1453 | 1438 (-15) | top off > 15 m |
|  | Bergbahn Lech-Oberlech | g | 1434 | 1437 (+3) | 1649 | 1648 (-1) |  |
|  | Petersbodenbahn | c | 1645 | 1645 (+0) | 1929 | 1923 (-6) |  |
|  | Rotschrofenbahn | c | 1866 | 1857 (-9) | 2132 | 2122 (-10) |  |
|  | Körbliftle | s | 1658 | 1659 (+1) | 1680 | 1686 (+6) |  |
|  | Balmengratlift | s | 2077 | 2086 (+9) | 2082 | 2087 (+5) |  |
|  | Seekopfbahn | c | 1698 | 1697 (-1) | 2212 | 2201 (-11) |  |
|  | Zürserseebahn | c | 1720 | 1719 (-1) | 2211 | 2201 (-10) |  |
|  | Schöngrabenlift | s | 2067 | 2091 (+24) | 2302 | 2324 (+22) | base off > 15 m, top off > 15 m |
|  | Vallugalift | s | 2464 | 2457 (-7) | 2578 | 2570 (-8) |  |
|  | Rauzlift | s | 1636 | 1637 (+1) | 1662 | 1661 (-1) |  |
|  | Hasensprungbahn | c | 1869 | 1864 (-5) | 2050 | 2038 (-12) |  |
|  | Steinmähderbahn | c | 1822 | 1816 (-6) | 2309 | 2305 (-4) |  |
|  | Zugerbergbahn | g | 1490 | 1489 (-1) | 2105 | 2085 (-20) | top off > 15 m |
|  | Auenfeldjet | g | 1719 | 1714 (-5) | 1786 | 1778 (-8) |  |
|  | Kitzeliftle (Übungslift) | s | 1483 | 1483 (-0) | 1493 | 1494 (+1) |  |
|  | Hinterwieslift | s | 1475 | 1479 (+4) | 1662 | 1663 (+1) |  |
|  | Übungslift Flühen | s | 1446 | 1450 (+4) | 1528 | 1533 (+5) |  |
|  | Babylift Zürs | s | 1724 | 1719 (-5) | 1799 | 1791 (-8) |  |
|  | Flexenbahn | g | 1665 | 1646 (-19) | 2227 | 2214 (-13) | base off > 15 m |
|  | Trittkopfbahn II | g | 2227 | 2213 (-14) | 2420 | 2414 (-6) |  |
|  | Trittkopfbahn I | g | 1724 | 1717 (-7) | 2227 | 2213 (-14) |  |
|  | Albonabahn II | g | 1642 | 1636 (-6) | 2320 | 2312 (-8) |  |
|  | Dorfbahn Warth | g | 1499 | 1498 (-1) | 1575 | 1568 (-7) |  |
|  | Madlochbahn | c | 2161 | 2159 (-2) | 2446 | 2434 (-12) |  |

Missing from OSM (not drawn): Superbabylift

### Runs

- 634 OSM run ways in the box; 529 kept as run pieces (105 removed as phantoms or duplicates).
- 202 of 206 current official runs matched to OSM; 4 missing from OSM: Piste Rauzlift (St. Anton – St. Christoph – Stuben), Muggengrat (Lech – Oberlech – Zürs), Sichelmahd (Warth-Schröcken), Lech Familypark (Lech – Oberlech – Zürs).
- Named OSM runs not on the official list (kept with OSM colour): Aufschließungsweg Hexenboden - Ochsenboden, Karhorn Funcross, Multifunktionsweg Ochsenboden, Speed Check, Speed slalom.
- Piste length on the map by kind: B 127.4 km, K 19.5 km, P 1.6 km, R 68.8 km, U 64.0 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Kriegeralpe-Petersboden-Oberlech-Lech (200) | Lech – Oberlech – Zürs | 4236 | 3556 | -16.0% | 4677 | 644 | 600 | -6.8% | — | 2038–1438 | outside 5% |
| Hexenboden Direkte (125) | Lech – Oberlech – Zürs | 1798 | 1635 | -9.1% | 1799 | 466 | 434 | -6.8% | — | 2239–1805 | outside 5% |
| Steinmännle (181) | Lech – Oberlech – Zürs | 1634 | 1699 | +4.0% | 1654 | 366 | 339 | -7.3% | — | 2328–1989 | outside 5% |
| Schüttboden-Zürs (185) | Lech – Oberlech – Zürs | 1607 | 1531 | -4.7% | 1507 | 248 | 239 | -3.4% | — | 2116–1876 | within 5% |
| Madloch - Zug (170) | Lech – Oberlech – Zürs | 4187 | 3810 | -9.0% | 3942 | 954 | 946 | -0.8% | — | 2434–1488 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| MooserWirt | 1414 | 1409 |
| Krazy Kanguruh | 1457 | 1451 |
| Taps | 1458 | 1451 |
| Griabli | 1424 | 1415 |
| Sennhütte | 1495 | 1484 |
| ARL ONE | 1502 | 1486 |
| Thony's | 1483 | 1487 |
| Gampen Restaurant | 1850 | 1843 |
| Himmeleck | 1846 | 1841 |
| Gampen Bar | 1846 | 1840 |
| Kapall Restaurant | 2330 | 2310 |
| Galzig Restaurant | 2085 | 2081 |
| Verwallstube | 2085 | 2080 |
| Bella Vita | 2085 | 2080 |
| Patteriol Bar | 2085 | 2083 |
| Valluga View | 2650 | 2626 |
| Rendl Restaurant | 2031 | 2029 |
| Rendl Beach Bar | 2031 | 2017 |
| Hospiz Alm | 1800 | 1785 |
| Arlberg Thaja | 1798 | 1798 |
| Ulmer Hütte | 2288 | 2275 |
| Albona Mittelstation | 1816 | 1828 |
| Albonagratstube | 2341 | 2353 |
| Das Bistro (Alpe Rauz) | 1652 | 1649 |
| Bergrestaurant Seekopf | 2191 | 2201 |
| Tritt-Alpe | 1942 | 1949 |
| Trittkopf BBQ-Station | 2420 | 2418 |
| Flexenhäusl | — | 1774 |
| Rüfikopf Panoramarestaurant | 2350 | 2329 |
| Schlegelkopf Restaurant-Bar | 1800 | 1801 |
| Rud-Alpe | 1560 | 1559 |
| Kriegeralpe | 2000 | 1989 |
| Skihütte Der Wolf | 1916 | 1916 |
| Burg Treff | 1659 | 1648 |
| Alter Goldener Berg | 1679 | 1673 |
| Balmalp | 2100 | 2087 |
| Gasthaus Älpele | 1572 | 1562 |
| Steffis Restaurant (Steffisalp) | 1513 | 1514 |
| Burgermeisterei | 1508 | 1511 |
| Punschhütte | 1850 | 1822 |
| Hochalphütte | 1951 | 1949 |
| Sennkuchi | 1588 | 1587 |
| SB-Restaurant Salober | 1661 | 1662 |
| S1 Ski Lounge | 1661 | 1664 |
| S1 Schirmbar | 1661 | 1664 |
| Salober Schirmbar | 1661 | 1662 |
| Berghotel Körbersee | 1675 | 1669 |
| Berggasthof Auenfelder Hütte | 1762 | 1736 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| St. Anton – Moos and Mooserkreuz | 308 | 131 | 14 | 47.119, 10.243, 47.13, 10.258 |
| St. Anton – centre | 378 | 262 | 35 | 47.122, 10.258, 47.133, 10.272 |
| St. Anton – Nasserein | 348 | 156 | 12 | 47.13, 10.268, 47.142, 10.282 |
| St. Jakob | 496 | 174 | 2 | 47.136, 10.28, 47.149, 10.312 |
| St. Christoph | 54 | 29 | 9 | 47.123, 10.205, 47.134, 10.223 |
| Stuben | 93 | 70 | 13 | 47.133, 10.15, 47.143, 10.168 |
| Alpe Rauz | 23 | 34 | 4 | 47.132, 10.168, 47.142, 10.192 |
| Zürs | 79 | 59 | 13 | 47.16, 10.152, 47.18, 10.172 |
| Lech – centre | 322 | 309 | 42 | 47.195, 10.128, 47.212, 10.152 |
| Lech – Stubenbach and Anger | 263 | 156 | 28 | 47.212, 10.142, 47.227, 10.165 |
| Oberlech | 145 | 54 | 9 | 47.212, 10.122, 47.226, 10.142 |
| Zug | 94 | 48 | 17 | 47.194, 10.095, 47.206, 10.12 |
| Warth | 200 | 128 | 18 | 47.25, 10.165, 47.266, 10.195 |
| Hochkrumbach | 68 | 52 | 13 | 47.262, 10.12, 47.275, 10.156 |
| Schröcken | 191 | 118 | 11 | 47.25, 10.075, 47.268, 10.11 |

### Transport links

88 bus and 30 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 254,919 |
| hm.txt | 523,164 |
| osm_towns.json | 527,177 |
| spots.json | 22,066 |
| roads.json | 44,937 |
| patches.json | 24,067 |
| runs_official.json | 336 |
| lifts_official.json | 33,217 |
| forest.txt | 261,584 |

### Mismatch log

- **lift / missing-from-osm** (1)
  - official lift Superbabylift has no OSM line: not drawn
- **lift / osm-not-official** (10)
  - OSM 49852972 chair_lift 'Obermoosbahn' not in the official list: left out
  - OSM 49852981 chair_lift 'Obermuribahn' not in the official list: left out
  - OSM 49852992 chair_lift 'Glattingratbahn' not in the official list: left out
  - OSM 329457391 avalanche 'Lawinensprengseilbahn Valfagehr' not in the official list: left out
  - OSM 368336422 chair_lift '' not in the official list: left out
  - OSM 549661080 rope_tow 'Märchenlandlift' not in the official list: left out
  - OSM 549661081 rope_tow 'Fuchslochlift' not in the official list: left out
  - OSM 660999299 proposed '(Projekt) 8-MGD Dorfbahn Schröcken' not in the official list: left out
  - OSM 687210377 avalanche 'Lawinensprengungsbahn' not in the official list: left out
  - OSM 821504777 explosive 'Rendl' not in the official list: left out
- **lift / skipped** (7)
  - OSM 110063211 magic_carpet  (magic carpet: not drawn)
  - OSM 122886697 magic_carpet  (magic carpet: not drawn)
  - OSM 122886698 magic_carpet  (magic carpet: not drawn)
  - OSM 148855663 magic_carpet  (magic carpet: not drawn)
  - OSM 334848515 magic_carpet  (magic carpet: not drawn)
  - OSM 1383788366 magic_carpet  (magic carpet: not drawn)
  - OSM 1476637265 magic_carpet  (magic carpet: not drawn)
- **lift / type** (1)
  - Weibermahdbahn: OSM mixed_lift, official chair: official kept
- **run / clipped** (8)
  - OSM 49852979 'Muri Standardabfahrt' runs past the terrain box: clipped
  - OSM 49852980 'Muri Standardabfahrt' runs past the terrain box: clipped
  - OSM 49852988 'Abfahrt Glattingrat' runs past the terrain box: clipped
  - OSM 148715729 'Klostertaler Abfahrt (Bärenloch)' runs past the terrain box: clipped
  - OSM 582461528 'Rossfall' runs past the terrain box: clipped
  - OSM 1425626470 'Talabfahrt Vermalen' runs past the terrain box: clipped
  - OSM 1425626471 'Talabfahrt Vermalen' runs past the terrain box: clipped
  - OSM 1466689789 'Rossfall' runs past the terrain box: clipped
- **run / colour** (48)
  - Schindlerkar: OSM R, official U (OSM 31776783)
  - Rennstrecke Wartherhorn: OSM B, official R (OSM 32567824)
  - Tobelroute: OSM R, official U (OSM 49852975)
  - Gampberg Direkte: OSM B, official K (OSM 49852979)
  - Gampberg Direkte: OSM B, official K (OSM 49852980)
  - Wannele: OSM R, official U (OSM 49852982)
  - Übungswiese: OSM R, official B (OSM 49852988)
  - Übungswiese: OSM R, official B (OSM 49852993)
  - Maass: OSM K, official U (OSM 148715729)
  - Tobelroute: OSM R, official U (OSM 148715730)
  - Skiweg Trittkopf: OSM R, official U (OSM 149174683)
  - Madloch - Zug: OSM R, official U (OSM 167168337)
  - Madloch - Zug: OSM R, official U (OSM 167168339)
  - Schindlerkar: OSM R, official U (OSM 197101481)
  - Zugertobel: OSM R, official U (OSM 197645453)
  - Waldabfahrt-Oberlech: OSM R, official B (OSM 197647385)
  - Zugertobel: OSM R, official U (OSM 203370167)
  - Madloch - Zug: OSM R, official U (OSM 203370169)
  - Madloch - Zug: OSM R, official U (OSM 203763851)
  - Madloch - Zug: OSM R, official U (OSM 208439205)
  - Madloch - Lech: OSM R, official U (OSM 251699531)
  - Sonnenberg: OSM K, official U (OSM 251699532)
  - Nasserein: OSM K, official R (OSM 441154331)
  - Nesslegg - Schröcken: OSM R, official U (OSM 527160812)
  - Ochsenboden: OSM K, official U (OSM 549661077)
  - Wannele: OSM R, official U (OSM 580671988)
  - Salzböden: OSM R, official B (OSM 580672002)
  - Riffel 1: OSM U, official B (OSM 580672007)
  - Gampberg: OSM U, official R (OSM 582201540)
  - Nesslegg - Schröcken: OSM R, official U (OSM 663301169)
  - Nesslegg - Schröcken: OSM R, official U (OSM 663301170)
  - Älpele (Dorf Schröcken): OSM R, official U (OSM 697827548)
  - Schlosskopf: OSM R, official U (OSM 1230958849)
  - Nesslegg - Schröcken: OSM R, official U (OSM 1249870423)
  - Nesslegg - Schröcken: OSM R, official U (OSM 1249870424)
  - Kandahar - Kapall: OSM U, official K (OSM 1324045963)
  - Riffel 1: OSM R, official B (OSM 1350978429)
  - Übungswiese: OSM R, official B (OSM 1350978430)
  - Tobelroute: OSM R, official U (OSM 1350978431)
  - Adler: OSM R, official U (OSM 1357051325)
  - Waldabfahrt-Oberlech: OSM R, official B (OSM 1382287752)
  - Bildegg: OSM R, official U (OSM 1383333136)
  - Nesslegg - Schröcken: OSM R, official U (OSM 1383600032)
  - Zugertobel: OSM R, official U (OSM 1384291369)
  - Madloch - Zug: OSM R, official U (OSM 1384291371)
  - Tobelroute: OSM R, official U (OSM 1425241722)
  - Gampberg Direkte: OSM B, official K (OSM 1425241724)
  - Seekopf Run: OSM K, official U (OSM 1551999949)
- **run / missing-from-osm** (4)
  - St. Anton – St. Christoph – Stuben  Piste Rauzlift (blue): on the official list, not in OSM
  - Lech – Oberlech – Zürs 150 Muggengrat (blue): on the official list, not in OSM
  - Warth-Schröcken 307 Sichelmahd (ski route): on the official list, not in OSM
  - Lech – Oberlech – Zürs  Lech Familypark (park): on the official list, not in OSM
- **run / name** (18)
  - OSM 49852975 ref 4 'Abfahrt Vermalen Obermoos' is official 4 'Tobelroute': official name used
  - OSM 49852979 ref 5 'Muri Standardabfahrt' is official 5 'Gampberg Direkte': official name used
  - OSM 49852980 ref 5 'Muri Standardabfahrt' is official 5 'Gampberg Direkte': official name used
  - OSM 49852982 ref 3 'Hintere Muriabfahrt' is official 3 'Wannele': official name used
  - OSM 49852988 ref 9 'Abfahrt Glattingrat' is official 9 'Übungswiese': official name used
  - OSM 49852993 ref 9 'Abfahrt Glattingrat' is official 9 'Übungswiese': official name used
  - OSM 49853005 ref 12 'Skiroute Klösterle Dorfmitte' is official 12 'Stanton Speed': official name used
  - OSM 148715729 ref 10 'Klostertaler Abfahrt (Bärenloch)' is official 10 'Maass': official name used
  - OSM 148715730 ref 4 'Abfahrt Vermalen Obermoos' is official 4 'Tobelroute': official name used
  - OSM 162890267 ref 2 'Mittlere Muriabfahrt' is official 2 'Tobel': official name used
  - OSM 580671988 ref 3 'Hintere Muriabfahrt' is official 3 'Wannele': official name used
  - OSM 580672002 ref 11 'Abfahrt Schlossboden' is official 11 'Salzböden': official name used
  - OSM 580672007 ref 14 'Skiroute Glattingrat' is official 14 'Riffel 1': official name used
  - OSM 1350978429 ref 14 'Skiroute Glattingrat' is official 14 'Riffel 1': official name used
  - OSM 1350978430 ref 9 'Abfahrt Glattingrat' is official 9 'Übungswiese': official name used
  - OSM 1350978431 ref 4 'Abfahrt Vermalen Obermoos' is official 4 'Tobelroute': official name used
  - OSM 1425241722 ref 4 'Abfahrt Vermalen Obermoos' is official 4 'Tobelroute': official name used
  - OSM 1425241724 ref 5 'Muri Standardabfahrt' is official 5 'Gampberg Direkte': official name used
- **run / named** (2)
  - OSM 568535092 'Funslope Galzig' is 'Piste Fun Slope' (patches.json nameRuns: OSM's only fun slope at Galzig ('Funslope Galzig', piste:type=snow_park, 47.1335 N 10.2293…)
  - OSM 1383661654 'Paulis Schneewelt' is 'Paulis Abenteuerland' (patches.json nameRuns: OSM 'Paulis Schneewelt' (snow_park area by the Wannenkopfbahn practice lift in Warth, 47.2…)
- **run / osm-not-official** (70)
  - OSM 49852987 'Verbindung Glattingrat' (R, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 49852990 'Verbindung zu Abfahrt 3' (R, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 251701334 'Skiroute 225 - Stockmahd' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 251701335 'Skiroute - Gipsloch' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 255960744 'Albona Nord' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 255960778 'Schafgliger' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 255960780 'Albona Nord' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 581000067 'Star Wars' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582024390 'Nasserein Schöngraben' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582024391 'Waldschneise' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582024392 'Maienplatt' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582024393 'Maienwasen' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582024394 'Jungbrunntobel' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582024395 'Der Lange Tobel' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582173902 'Schindlerrinnen' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582173905 'Schindlerrinnen' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582173908 'Pfanne' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582173913 'Rauzmähder' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582201485 'Hinterrendl' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582201547 'Vorderrendl' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582201554 'Schimmelegg' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582201561 'The North Face' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582201572 'Leitenalm' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582232441 'Knödel' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582232445 'Knödel - Alpe Rauz' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582232447 'Vorderes Maroital' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582232456 'Milchböden' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582349379 'Hinteres Rendl' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582349423 'Geißleger' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582350943 'Kuhtäli' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582461528 'Rossfall' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582583980 'Valluga - Pazieltal' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582583982 'Valluga West' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582583983 'Valluga West Variante' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582583985 'Hexenboden Ost' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582583986 'Hexenboden Nord' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619194 'Guggis Sattel' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619195 'Flexenmähder' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619196 'Guggis' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619197 'Erzberg Standard' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619199 'Erzberg' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 582619200 'Hasenfluhscharte' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619202 'Großes Stierloch' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619203 'Heuwetrinne' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619204 'Kleines Stierloch' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619205 'Stierfall' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619206 'Heuwet' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582619207 'Gamshang' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582632354 'Götzneralpe' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582632357 'Abendweide' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582632358 'Fürmesle' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582632361 'Juppenspitze' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 582879531 'Auenfelder Horn' (U, Warth-Schröcken) is not on the official list: kept with OSM colour
  - OSM 582924597 'Wöster Bockbachtal' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 583815975 'Waldschneise' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 662969895 'Trittkopf Antenne Pazieltal' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 695506824 'Hochkar' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 853516761 'Umfahrung Schüttboden' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 1035408535 'Klemm' (U, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 1249870422 'Speed slalom' (B, Warth-Schröcken) is not on the official list: kept with OSM colour
  - OSM 1383225764 'Karhorn Funcross' (P, Warth-Schröcken) is not on the official list: kept with OSM colour
  - OSM 1383514968 'Speed Check' (B, Warth-Schröcken) is not on the official list: kept with OSM colour
  - OSM 1425626470 'Talabfahrt Vermalen' (R, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 1425626471 'Talabfahrt Vermalen' (R, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 1453135100 'Schweinströge' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 1460165162 'Verbindung Glattingrat' (R, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 1466689789 'Rossfall' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 1471895853 'Hinteres Maroital' (U, St. Anton – St. Christoph – Stuben) is not on the official list: kept with OSM colour
  - OSM 1551998079 'Aufschließungsweg Hexenboden - Ochsenboden' (R, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
  - OSM 1551998082 'Multifunktionsweg Ochsenboden' (R, Lech – Oberlech – Zürs) is not on the official list: kept with OSM colour
- **run / removed** (105)
  - OSM 49852975 'Abfahrt Vermalen Obermoos' 1624 m: Klösterle Sonnenkopf piste (ref 4): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49852979 'Muri Standardabfahrt' 128 m: Klösterle Sonnenkopf piste (ref 5): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49852980 'Muri Standardabfahrt' 935 m: Klösterle Sonnenkopf piste (ref 5): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49852982 'Hintere Muriabfahrt' 471 m: Klösterle Sonnenkopf piste (ref 3): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49852987 'Verbindung Glattingrat' 411 m: Klösterle Sonnenkopf piste (ref 3a): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49852988 'Abfahrt Glattingrat' 1097 m: Klösterle Sonnenkopf piste (ref 9): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49852989 '' 67 m: Klösterle Sonnenkopf piste (ref none): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49852990 'Verbindung zu Abfahrt 3' 357 m: Klösterle Sonnenkopf piste (ref 9a): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49852993 'Abfahrt Glattingrat' 726 m: Klösterle Sonnenkopf piste (ref 9): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 49853005 'Skiroute Klösterle Dorfmitte' 1275 m: Klösterle Sonnenkopf piste (ref 12): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 148715729 'Klostertaler Abfahrt (Bärenloch)' 351 m: Klösterle Sonnenkopf piste (ref 10): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 148715730 'Abfahrt Vermalen Obermoos' 53 m: Klösterle Sonnenkopf piste (ref 4): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 162890267 'Mittlere Muriabfahrt' 822 m: Klösterle Sonnenkopf piste (ref 2): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 251701334 'Skiroute 225 - Stockmahd' 792 m: off-piste line in OSM (piste:difficulty=intermediate, grooming=backcountry, ref 225), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 251701335 'Skiroute - Gipsloch' 317 m: off-piste line in OSM (piste:difficulty=intermediate, grooming=backcountry, ref 230), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 255960744 'Albona Nord' 2276 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 255960778 'Schafgliger' 1528 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 255960780 'Albona Nord' 695 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 580671988 'Hintere Muriabfahrt' 704 m: Klösterle Sonnenkopf piste (ref 3): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 580672002 'Abfahrt Schlossboden' 698 m: Klösterle Sonnenkopf piste (ref 11): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 580672007 'Skiroute Glattingrat' 545 m: Klösterle Sonnenkopf piste (ref 14): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 581000067 'Star Wars' 1950 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582024390 'Nasserein Schöngraben' 3143 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582024391 'Waldschneise' 2902 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582024392 'Maienplatt' 779 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582024393 'Maienwasen' 959 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582024394 'Jungbrunntobel' 1056 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582024395 'Der Lange Tobel' 433 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582173902 'Schindlerrinnen' 605 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582173905 'Schindlerrinnen' 363 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582173908 'Pfanne' 2717 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582173913 'Rauzmähder' 1549 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582201485 'Hinterrendl' 3784 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582201547 'Vorderrendl' 3639 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582201554 'Schimmelegg' 947 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582201561 'The North Face' 1706 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582201572 'Leitenalm' 948 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582232441 'Knödel' 2014 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582232445 'Knödel - Alpe Rauz' 427 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582232447 'Vorderes Maroital' 6206 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582232456 'Milchböden' 1236 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582349379 'Hinteres Rendl' 619 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582349423 'Geißleger' 2012 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582350943 'Kuhtäli' 6461 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582461528 'Rossfall' 2959 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582583980 'Valluga - Pazieltal' 4433 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582583982 'Valluga West' 2047 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582583983 'Valluga West Variante' 1007 m: off-piste line in OSM (piste:difficulty=extreme, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582583985 'Hexenboden Ost' 1371 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582583986 'Hexenboden Nord' 1006 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619194 'Guggis Sattel' 1954 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619195 'Flexenmähder' 1623 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619196 'Guggis' 866 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619197 'Erzberg Standard' 3386 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619199 'Erzberg' 1076 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619200 'Hasenfluhscharte' 2332 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619202 'Großes Stierloch' 5401 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619203 'Heuwetrinne' 796 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619204 'Kleines Stierloch' 1493 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619205 'Stierfall' 1119 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619206 'Heuwet' 1038 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582619207 'Gamshang' 1847 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582632354 'Götzneralpe' 1857 m: off-piste line in OSM (piste:difficulty=expert, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582632357 'Abendweide' 1717 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582632358 'Fürmesle' 3186 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582632361 'Juppenspitze' 2566 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582879531 'Auenfelder Horn' 1845 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 582924597 'Wöster Bockbachtal' 8384 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 583815975 'Waldschneise' 412 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 662969895 'Trittkopf Antenne Pazieltal' 1579 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 695506824 'Hochkar' 5463 m: off-piste line in OSM (piste:difficulty=extreme, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 853516761 'Umfahrung Schüttboden' 478 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 1035408535 'Klemm' 5191 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 1102901478 '' 10 m: Klösterle Sonnenkopf piste (ref none): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1350978428 '' 258 m: Klösterle Sonnenkopf piste (ref none): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1350978429 'Skiroute Glattingrat' 278 m: Klösterle Sonnenkopf piste (ref 14): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1350978430 'Abfahrt Glattingrat' 942 m: Klösterle Sonnenkopf piste (ref 9): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1350978431 'Abfahrt Vermalen Obermoos' 378 m: Klösterle Sonnenkopf piste (ref 4): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1425241722 'Abfahrt Vermalen Obermoos' 65 m: Klösterle Sonnenkopf piste (ref 4): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1425241724 'Muri Standardabfahrt' 108 m: Klösterle Sonnenkopf piste (ref 5): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1425626470 'Talabfahrt Vermalen' 1895 m: Klösterle Sonnenkopf piste (ref 4a): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1425626471 'Talabfahrt Vermalen' 2340 m: Klösterle Sonnenkopf piste (ref 4a): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1453135100 'Schweinströge' 785 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 1460165162 'Verbindung Glattingrat' 388 m: Klösterle Sonnenkopf piste (ref 3a): Sonnenkopf is out of scope for v1 (no lift link); without this its refs would match Ski Arlberg's area-wide numbers
  - OSM 1466689789 'Rossfall' 1335 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed (second Rossfall way, inside the box since it was extended south)
  - OSM 1471895853 'Hinteres Maroital' 95 m: off-piste line in OSM (piste:difficulty=freeride, grooming=backcountry), not on Ski Arlberg's 2026/27 run and ski-route list: not marked or secured, so not drawn as a ski route or routed
  - OSM 1382629533 'Grubenalpe-Oberlech-Lech' 29 m: duplicate of OSM 130882824 'Grubenalpe-Oberlech-Lech'
  - OSM 203268982 'Grubenalpe-Oberlech-Lech' 12 m: duplicate of OSM 130882824 'Grubenalpe-Oberlech-Lech'
  - OSM 1249887802 '' 7 m: duplicate of OSM 56222602 'Muggengrat - Zürsersee'
  - OSM 89863304 'Zammermoos - St. Anton' 180 m: duplicate of OSM 29712886 'Zammermoos - St. Anton'
  - OSM 138319919 'Hoppelweg' 350 m: duplicate of OSM 29713150 'Hopplweg'
  - OSM 462628688 '' 131 m: duplicate of OSM 1051578267 'Stallmähder - Fang'
  - OSM 169234246 'Sunnamahd' 20 m: duplicate of OSM 568804104 'Sunnamahd'
  - OSM 710735699 '' 9 m: duplicate of OSM 92519645 'Salzböden'
  - OSM 110063196 '' 26 m: duplicate of OSM 110063207 'Maiensee'
  - OSM 89863324 '' 11 m: duplicate of OSM 89863319 'Osthang'
  - OSM 1383854900 'Flühen' 9 m: duplicate of OSM 567909870 'Flühen'
  - OSM 1383848535 'Kriegeralpe-Oberlech-Lech' 14 m: duplicate of OSM 1383848536 'Kriegeralpe-Oberlech-Lech'
  - OSM 208439203 'Furka-Steinmähder' 6 m: duplicate of OSM 149174679 'Furka-Steinmähder'
  - OSM 54255152 'Rendl Talabfahrt' 5 m: duplicate of OSM 54255150 'Rendl - Talabfahrt'
  - OSM 148855667 '' 87 m: duplicate of OSM 46732255 ''
  - OSM 1249887799 '' 45 m: duplicate of OSM 120712105 'Familienabfahrt'
  - OSM 46732256 '' 40 m: duplicate of OSM 148855665 ''
  - OSM 549652226 '' 34 m: duplicate of OSM 1471910849 'Familienabfahrt'
  - OSM 156122803 'Vallugagrat' 18 m: duplicate of OSM 216147027 'Vallugagrat'
<!-- build_region:end -->

## Run facts (Session 2, builder F, 2 Dec 2026)
**What it is.** `run_facts.json` (made by `python3 source/pipeline/run_facts.py ski-arlberg`; the app loads it as an optional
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
- `asp` = direction the slope faces: the downhill fall line of the terrain (cross-slope gradient over ±30 m), as a
  length-weighted mean of unit vectors; flat bits (under 3%) don't vote.
- `sun` uses the app's own sun position (`sunPos`) and shade test (`lit`, ported to numpy) on the app's own terrain
  (`hm.txt`), points every 20 m, 3 m above the snow, mean of hh:00, hh:20 and hh:40. So the file agrees with the map. One
  difference: the app stops its shade test at a fixed 3,300 m ceiling; here the ceiling is the area's highest point.
- `fit`: beginner = `max` ≤ 25% and `pitch50` ≤ 22%; intermediate = `max` ≤ 40%; advanced = anything steeper on-piste;
  advanced_plus = marked ski routes (`k: "U"`) only. Colour can only make a run harder (green/blue/path → at least
  beginner, red/park → intermediate, black → advanced). On GLO-30 runs both beginner limits are 5 points tighter (GLO-30
  smooths short pitches). The numbers are constants at the top of `run_facts.py`.

**Terrain source: Copernicus GLO-30 for every run** (`src: "glo30"`, shown as "approximate"). Attribution is
already in `region.json` `dataNotes`. GLO-30 is a 30 m **surface** model (trees and buildings included) and smooths short
pitches, so `max` tends to read low on steep blacks (Langer Zug: ours 66%, published steepest section 80%) and can read
high where a line runs past a building or a forest edge.

What I tried for Tirol (St. Anton, St. Christoph) and Vorarlberg (Lech, Zürs, Warth, Schröcken, Stuben), none usable:
- **Land Tirol "Gelände Tirol" WMS/WCS** (0.5–1 m DGM): the host `gis.tirol.gv.at` resolves but every request times out
  from here (also the ArcGIS REST root). The ALS download app is per sheet and interactive.
- **BEV ALS DTM 1 m** (Austria-wide, CC BY 4.0, COG tiles on `data.bev.gv.at`): its robots.txt disallows `/download`, so
  I did not fetch it.
- **geoland.at Austria DGM 10 m** (`gis.ktn.gv.at/OGD/...`): host unreachable from here.
- **Vorarlberg VoGIS** (`vogis.cnv.at`): serves rendered WMS images, not heights, and was unreachable too.
If the owner can download the BEV 1 m tiles for the two 50 km cells covering the area (EPSG:3035 N2650000/N2700000 ×
E4300000) by hand, `terrain_src.py` can read local GeoTIFFs with a small addition.

**Check of the frame and terrain: lift ends.** The source height at each lift's first and last point against `zb` / `zt` in `data.json` (168 ends): median difference -4.5 m, median absolute 5.2 m, 157 within 15 m. Largest: [(25.0, 'Schöngrabenlift base'), (24.0, 'Schöngrabenlift top'), (-19.0, 'Flexenbahn base'), (17.0, 'Maienseelift II base')] (a station drawn a little off its real spot, or a lift altitude from an old list).

**Spot-check result: 0 of 1 published run** (the only published gradient is Langer Zug's 80% steepest section; ours
on GLO-30 is 66%, which is what a 30 m model does to a short steep pitch). **Gap, said honestly: Arlberg has no other
published gradients** (W1). The 7 averages W1 derived from official length and drop all match ours within ±5 (marked
"derived"); they check the drop and length, not the steepness. Ski routes (yellow, `k: "U"`, 74 runs) are all
`advanced_plus`.

Runs drawn uphill in `data.json` (read downhill for the facts; the map draws them as they are): [Stallmähder - Fang, Auenfeld (Anschluss Lech Zürs), 379, Zugertobel, Übungshang, Mittelstation–Rauz-Stuben, Sonnleiten, Sonnleiten, Familienabfahrt] (numbers are unnamed pieces, by `data.json` index).

### Spot-check against `research/gradients.json`, colour disagreements

Made by `run_facts.py` (columns: what was published, the stretch compared, ours as average / steepest 20 m / steepest 100 m). "Steeper than the colour suggests" lists runs worth a later "steep section" warning; `pitch50` is the better figure for that (a 20 m `max` can be one steep step, or a mapped line clipping a bank).

Spot-check (ski-arlberg): **0 of 1** published figures within ±5 points. Judged on the average where one is published (ours as tan or sine, whichever is closer, since sources differ); max-only rows on our 20 m max. Race-course rows are compared over the course's stated altitudes only.

| Run (app sub-area) | Colour | Published avg / max % | Compared over | Ours avg / max 20 m / max 100 m % | Diff avg | Diff max (20 m / 100 m) | Result | Terrain; note |
|---|---|---|---|---|---|---|---|---|
| Langerzug 215 (Lech – Oberlech – Zürs) | black | – / 80 | whole app run | 19.3 / 66 / 63 | – | -14.3 / -17.5 | fail | glo30 |
| Langerzug 215 (Lech – Oberlech – Zürs) | black | 18.9 / – | whole app run | 19.3 / 66 / 63 | +0.1 | – / – | derived, pass | glo30; avg derived from official length / drop |
| Muggengrat - Täli 144 (Lech – Oberlech – Zürs) | red | 17.1 / – | whole app run | 17.5 / 90 / 63 | +0.2 | – / – | derived, pass | glo30; avg derived from official length / drop |
| Steinmännle 181 (Lech – Oberlech – Zürs) | red | 22.4 / – | whole app run | 21.0 / 43 / 42 | -1.4 | – / – | derived, pass | glo30; avg derived from official length / drop |
| Schüttboden-Zürs 185 (Lech – Oberlech – Zürs) | blue | 15.4 / – | whole app run | 16.2 / 35 / 29 | +0.6 | – / – | derived, pass | glo30; avg derived from official length / drop |
| Hexenboden Direkte 125 (Lech – Oberlech – Zürs) | red | 25.9 / – | whole app run | 27.5 / 55 / 50 | +0.6 | – / – | derived, pass | glo30; avg derived from official length / drop |
| Madloch - Zug 170 (Lech – Oberlech – Zürs) | ski route | 22.8 / – | whole app run | 25.7 / 68 / 61 | +2.1 | – / – | derived, pass | glo30; avg derived from official length / drop |
| Kriegeralpe-Oberlech-Lech 200 (Lech – Oberlech – Zürs) | blue | 15.2 / – | whole app run | 16.6 / 47 / 39 | +1.2 | – / – | derived, pass | glo30; avg derived from official length / drop |

Steeper than the colour suggests (blue/green/path with max > 30% or pitch50 > 27%; red with max > 45%): 95 named runs, steepest 30 shown (the full list: run_facts.py --check)

| Run | Colour | Avg % | Max % (20 m) | Pitch 50 m % | Terrain |
|---|---|---|---|---|---|
| Muggengrat - Täli 144 (Lech – Oberlech – Zürs) | red | 18 | 90 | 76 | glo30 |
| Gampberg 6 (St. Anton – St. Christoph – Stuben) | red | 28 | 71 | 67 | glo30 |
| Jazzi 151 (Lech – Oberlech – Zürs) | red | 25 | 65 | 63 | glo30 |
| Direktzufahrt Albona 108 (St. Anton – St. Christoph – Stuben) | red | 28 | 58 | 57 | glo30 |
| Geißrück 226 (Lech – Oberlech – Zürs) | red | 29 | 58 | 56 | glo30 |
| Tonisböden 121 (Lech – Oberlech – Zürs) | red | 33 | 58 | 58 | glo30 |
| Hexenboden Standard 120 (Lech – Oberlech – Zürs) | red | 38 | 58 | 56 | glo30 |
| Mähder 153 (Lech – Oberlech – Zürs) | red | 33 | 56 | 55 | glo30 |
| Hexenboden Direkte 125 (Lech – Oberlech – Zürs) | red | 27 | 55 | 53 | glo30 |
| Sonnleiten 107 (St. Anton – St. Christoph – Stuben) | red | 23 | 55 | 52 | glo30 |
| Pfannenbach 77 (St. Anton – St. Christoph – Stuben) | red | 26 | 54 | 52 | glo30 |
| Südhang 124 (Lech – Oberlech – Zürs) | red | 30 | 52 | 51 | glo30 |
| Seelehang 105 (St. Anton – St. Christoph – Stuben) | red | 24 | 52 | 51 | glo30 |
| Michischuss 236 (Lech – Oberlech – Zürs) | red | 24 | 52 | 49 | glo30 |
| Speed Sulzen 227 (Lech – Oberlech – Zürs) | red | 24 | 52 | 50 | glo30 |
| Gstans 44 (St. Anton – St. Christoph – Stuben) | red | 23 | 52 | 51 | glo30 |
| Valfagehrjoch 85 (St. Anton – St. Christoph – Stuben) | red | 22 | 51 | 50 | glo30 |
| Pazieltal 122 (Lech – Oberlech – Zürs) | red | 22 | 51 | 50 | glo30 |
| Madloch - Zürsersee 165 (Lech – Oberlech – Zürs) | red | 16 | 51 | 47 | glo30 |
| Muggengrat - Zürsersee 145 (Lech – Oberlech – Zürs) | blue | 16 | 51 | 48 | glo30 |
| Albona 106 (St. Anton – St. Christoph – Stuben) | red | 23 | 50 | 49 | glo30 |
| Hohe Standard 158 (Lech – Oberlech – Zürs) | red | 25 | 49 | 49 | glo30 |
| Rendl - Talabfahrt 1 (St. Anton – St. Christoph – Stuben) | red | 21 | 49 | 48 | glo30 |
| Nasserein 33 (St. Anton – St. Christoph – Stuben) | red | 35 | 49 | 48 | glo30 |
| Gampbergloch 8 (St. Anton – St. Christoph – Stuben) | red | 27 | 49 | 47 | glo30 |
| Steinmähder 223 (Lech – Oberlech – Zürs) | red | 31 | 49 | 48 | glo30 |
| Stanton Speed 12 (St. Anton – St. Christoph – Stuben) | red | 23 | 48 | 44 | glo30 |
| Tanzböden Direkte 62 (St. Anton – St. Christoph – Stuben) | red | 27 | 48 | 46 | glo30 |
| Furkamähder 228 (Lech – Oberlech – Zürs) | red | 22 | 48 | 46 | glo30 |
| Kriegeralpe-Oberlech-Lech 200 (Lech – Oberlech – Zürs) | blue | 17 | 47 | 45 | glo30 |

Gentler than the colour suggests (black, longer than 200 m, max under 30%): 0

