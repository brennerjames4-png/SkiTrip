# Sella Ronda: Area Head status

Slug: `sella-ronda` · Scope: the Sella Ronda loop and the sectors lift-linked to it in four valleys: Val Gardena (Selva, Santa Cristina, Ortisei incl. Seceda, Ciampinoi, Dantercepies), Alta Badia (Corvara, Colfosco, La Villa, San Cassiano, Badia), Arabba–Marmolada (Porta Vescovo, Padon, Marmolada), Val di Fassa core (Canazei–Belvedere, Campitello–Col Rodella, Passo Pordoi) · Italy, Europe/Rome. Out for v1: Alpe di Siusi, Cortina, Lagazuoi "Hidden Valley".
Area Head log, kept per `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (card AH). Phase: **research complete, ready for Builder** (2 Dec 2026). All nine researchers passed Area Head review; nothing is still running. Known gaps and open questions below.

## Step log

- **1 Dec 2026, step 1:** created `research/`, `research/parts/` and `source/reference/sella-ronda/` (git-ignored). Wrote the shared brief (`research/parts/BRIEF.md`: scope, valley names, run keys `VG-/AB-/AM-/FA-<no>`, aliases, date-range `closes`, format = the reviewed Tignes files, 9.2 rules). Because four valleys is a lot, E1, E2 and E3 are split in two (A = Val Gardena + Alta Badia, B = Arabba–Marmolada + Val di Fassa core); the parts go to `research/parts/` and the Area Head merges them. Started 8 researchers in parallel (E1a, E1b, E2a, E2b, E3a, E3b, E5, E6; E6 also writes `research/sella_ronda_loop.json`); E4 to start when a slot frees (max 8 at once).
- **1 Dec 2026, step 1b:** all 8 were cut off by a usage limit within ~5 minutes. No output file was written.
- **2 Dec 2026, step 2:** resumed. Restarted all 8 researchers with the same brief; started E4 when they finished. All 9 reported back.
- **2 Dec 2026, step 3 (review):** read every file. All parse; every item has a `source`. Cross-checks run: run/lift part overlaps, hut duplicates across parts and hut↔spot proximity (40–60 m), spot spread per village, loop lift legs vs lift files (16/16 and 18/18 matched by name), season dates vs the ODH/DSS live data. Findings and fix lists:
  - **Live ids differ by file:** E1a used the bare DSS pid, E2a `<region>_<pid>`, E1b/E2b none (DS list numbers). Bare pids are not unique (lift pid 491 repeats). Decision D1 below. E1a, E1b, E2b sent back.
  - **Station altitudes** are mostly EU-DEM (91/95 and 40/44). The saved official maps carry text spot heights (e.g. Ciampinoi 2254, Seceda 2518, Belvedere 2388). E2a/E2b sent back to use them.
  - **Run lengths:** E1a has 29 runs without length and ~30 placeholder copies; sent back to use the DSS map detail endpoint E1b used.
  - **Passo Sella** was split inconsistently (E2a and E2b both had Sasso Levante; E1a handed runs to E1b, E1b added only 2). Decision D2. E1b sent back to add the handed-off rows.
  - **Sella Ronda flags** on runs/lifts disagree with E6's official legs (e.g. Campolongo, Carpazza, Gran Paradiso null). E1a, E1b, E2a, E2b sent back to align; E6 to add lift/run keys to each leg.
  - **Huts:** 4 venues in both parts (Ütia Cherz, Incisa Lodge, La Viza, La Ciasota); E3a's `near` uses OSM names, not our keys; only 7 après huts in total. E3a and E3b sent back (keys, après lists; Bar Giusy coords).
  - **E4:** small fix (Hexen Klub pin copied, Bar 181 pin). **E6:** small fix (Marmolada operator wording, weather-point altitude, keys on legs). **E5:** passed; one wording fix to follow (live_id form).

- **2 Dec 2026, step 4:** every fix came back and was re-checked: E1a and E1b took 2 rounds, E4 2, E6 3 (small key updates), E3a 2, the others 1. Two late follow-ups: Città dei Sassi stays Val Gardena; Incisa references in huts moved to AM-L27.
- **2 Dec 2026, step 5 (merge and final checks):** merged the parts into `research/runs_official.json` (310), `research/lifts_official.json` (136) and `research/huts.json` (130). The script is the Area Head's own; its `merge_note` lists what was dropped. Items are otherwise unchanged; per-part blocks are kept under `gardena_altabadia` / `arabba_fassa`. The parts stay in `research/parts/` as the trail; the Builder reads the merged files.
  - **Final checks:** all files parse; every item has a source. No duplicate keys. No duplicate live ids except `6_530`, where one DSS record covers Marmolada sections 41 and 42 (intended). Every live_id is `<region>_<pid>`; only FunPark Arabba has none.
  - **Loop:** every loop leg's key resolves in the merged files.
  - **Huts and spots:** every hut `near` lift key resolves. No hut and spot share a name or sit within 40 m of each other.
  - **Altitudes:** no run's top is above the highest lift in its valley, and no lift's top is below its base. 5 runs have an official drop that is implausible for their length (VG-catores-fermeda 480/500 m, VG-larciunei, VG-dantercepies-collegamento-red, AB-41, AB-25 variante). These are DSS data slips; 3 already carry `confirm`. The Builder should measure their drops from the DEM.
  - git is untouched: the research files are untracked, ready for the Lead.
  - **Research complete, ready for Builder.**

## Researchers

| Agent | Output | Status |
|---|---|---|
| E1a Runs (VG + AB) | `research/parts/runs_gardena_altabadia.json` → `research/runs_official.json` | **passed** after 2 fix rounds: 237 rows (VG 111, AB 126); live_id `<region>_<pid>` on all; D4 applied (AB-41 has `live_id_alt` 4_216131); Val Setus – Plans added; Città dei Sassi kept as VG (Gardena side); loop flags follow E6 (19 runs). Lengths: the DSS detail pages repeat the feed's placeholders, so 30 rows keep placeholder/unconfirmed lengths (16 with `length_osm_m`) and 3 have none; further scripted reads of dolomitisuperski.com were refused by the permission check and not retried. |
| E1b Runs (AM + FA) | `research/parts/runs_arabba_fassa.json` → `research/runs_official.json` | **passed** after 2 fix rounds: 73 rows (AM 39, FA 33, VG 1 = Piz Seteur–Plan de Gralba); live_id on 72 (FunPark Arabba has no DSS record); all E1a Passo Sella handoffs added (Traino Cavalli out: Hidden Valley exit); loop flags follow E6's legs (Passo Pordoi–Lezuo = AM-42 Maria; Gherdecia→Sass Becè link added). |
| E2a Lifts (VG + AB) | `research/parts/lifts_gardena_altabadia.json` → `research/lifts_official.json` | **passed** after fix: 92 lifts (VG 47, AB 45), all with closing times; 91 official station altitudes + lengths from the DSS lift detail pages (read in the browser view), only Piz Setëur 2 still DEM; ride_min = DSS duration (hours), runs ~15–50% longer than operator times, so labelled a planning time; loop flags match E6; Sasso Levante, Incisa, Forcella Sassolungo moved out. 87 `confirm`, mostly unpublished spring closing times. |
| E2b Lifts (AM + FA) | `research/parts/lifts_arabba_fassa.json` → `research/lifts_official.json` | **passed** after fix: 44 lifts, ODH live_id on all (Marmolada sections 41+42 share `6_530`: DSS has one record "Malga – Serauta" for both, kept on purpose); ODH confirms all Fassa hours except Sasso Levante (fassa.com 17:00 vs DSS 16:30 → 16:30); ODH ride minutes on 41 (5 look too long, `confirm`); altitudes: 18 lifts both ends official, 15 one end, 11 DEM (Belvedere/Col dei Rossi map labels disagree, tops stay DEM); loop flags match E6. One direct DSS detail fetch was refused by permissions; not retried (E6's values used). |
| E3a Huts (VG + AB) | `research/parts/huts_gardena_altabadia.json` → `research/huts.json` | **passed** after fix: 81 huts (VG 44, AB 37), 6 après (each sourced; the official après lists name only village bars), 60 confirm; `near` uses our keys (all resolve); 3 huts flagged with no lift/run nearby (Juac, Utia de Resciesa, Ranch da André); the 4 Arabba-side duplicates moved to E3b. |
| E3b Huts (AM + FA) | `research/parts/huts_arabba_fassa.json` → `research/huts.json` | **passed** after fix: 49 huts (AM 22, FA 27), 4 après (each sourced), 38 confirm; all `near` keys resolve; only Albergo Maria Flora is far from lifts/runs (flagged); Lezuo/Fodom map icons corrected; Bar Giusy placed at the Fodom gondola top. Two new Canazei handoffs (Après Ski Paradìs, La Baita Canazei) sent to E4. |
| E4 Town Spots | `research/spots.json` | **passed**: 114 spots (22 après, 39 confirm); E3b's 2 new Canazei handoffs handled (Après Ski Paradìs was already in; La Baita Canazei added, `confirm`). Earlier small fix: Hexen Klub pin still provisional (`confirm`), Bar 181 pin checked and correct. |
| E5 Live & Transport | `research/live_and_transport.md`, `research/transport.json`, `research/live_sample_*` | **passed** after wording fix: live_id `<region>_<pid>` everywhere (60 lift_access ids too), Lead decisions noted, Passo Sella → Val di Fassa label. |
| E6 Seasons & Trip-Finder | `research/area_info.json`, `research/sella_ronda_loop.json` | **passed** after small fix: keys on 34 lift + 39 run legs; Marmolada "December 2026, snow permitting" – 4 Apr 2027 (`confirm`); weather point 2239 m. then keyed the 5 legs E1b added: 44 run + 34 lift legs keyed; then updated keys after E1a's fix: every leg keyed and every key resolves in the parts files. |

## Decisions by the Area Head (small conflicts settled)

- **D1 live ids:** `live_id` = the Open Data Hub DSS id suffix `<regionId>_<pid>` (as in `urn:odhactivitypoi:dss:lift:3_302` → `3_302`). Regions: 3 Alta Badia, 4 Val Gardena, 5 Val di Fassa, 6 Arabba–Marmolada. Bare pids repeat across regions.
- **D2 Passo Sella** lifts, runs and huts are filed under **Val di Fassa** (sub_area "Passo Sella") as the scope says, even though DSS lists some of them under Val Gardena; matching is by `live_id`, so the DSS region doesn't matter.
- **D3 Campolongo Arabba side** (Incisa, Cherz, La Viza, La Ciasota) is Arabba–Marmolada, even where DSS puts Incisa in the Alta Badia list.
- **D4 Frara–Val Setus:** DSS lists it in both valleys; keep AB-41, drop the VG copy, keep its id as `live_id_alt`.
- **D5 Val Gardena has no run numbers** (DSS data and the official map number lifts only), so VG run keys are `VG-<name-slug>`.
- **D6 Arabba–Marmolada opening:** 4 Dec 2026 (arabba.it: 28 Nov is only the first day passes are valid). Closing is staged 4 / 11 / 18 Apr 2027.

## Lead decisions (2 Dec 2026)

1. **Live source:** the Open Data Hub DSS JSON (CC0) is the primary source. valgardena.it is the fallback, used only where its robots.txt allows. The feed updates every 3–4 h and "open" means open today, so cards say "Open today" / "Closed today", never "open now". Don't try to get around the 403 on dolomitisuperski.com.
2. **Trip-finder dates:** show the main season, 4 Dec 2026 – 4 Apr 2027, with the note "Arabba–Marmolada to 18 Apr". The per-sub-area dates stay in the seasons data for routing.

## Final counts

| File | Counts |
|---|---|
| `runs_official.json` | 310 rows: Val Gardena 112, Alta Badia 126, Arabba–Marmolada 39, Val di Fassa 33 (256 runs, 24 connections, 30 parks); by colour VG 40 blue / 51 red / 12 black, AB 80/24/4, AM 17/16/5, FA 6/24/2; 279 with official length; Sella Ronda flags 19 clockwise, 20 anticlockwise, 2 both; 90 `confirm`. Validation runs: Saslong (race 3446 m / 839 m), La Longia (10.5 km / 1273 m), Gran Risa, La Bellunese (12 km / 1819 m), Fodoma, Sourasass. |
| `lifts_official.json` | 136 lifts: VG 47, AB 45, AM 24, FA 20; 66 chairs, 32 drags, 27 gondolas, 9 cable cars, 2 funiculars; all have closing times; Sella Ronda flags 14 clockwise, 16 anticlockwise, 2 both; 120 `confirm` (mostly the unpublished spring switch date). |
| `huts.json` | 130 huts: VG 44, AB 37, AM 22, FA 27; 10 après; 98 `confirm` (mostly "opens with the lifts, call ahead"). |
| `spots.json` | 114 spots in 12 villages; 22 après, 31 bar, 12 night, 49 restaurant; 39 `confirm`. |
| `transport.json` / `live_and_transport.md` | 19 lines, 301 stop entries (295 with coordinates, official STA and Trentino GTFS), 6 walking links, 60 lift-access rows; live source + 5 samples. |
| `area_info.json` / `sella_ronda_loop.json` | seasons for 4 valleys + Marmolada glacier + the loop; loop 44 km (23 skiing / 21 lifts), about 6 h, start by 10:00, last pass by 15:30; clockwise 37 legs, anticlockwise 41, all keyed. |

## Open questions for the Lead / owner

1. **Live freshness:** the ODH feed was read only out of season. One daytime read after 4 Dec should confirm how fresh `IsOpen` is during lift hours (the Lead's "Open today" wording already covers the risk).
2. **Permission refusals:** scripted reads of dolomitisuperski.com (the per-run detail pages) were refused by the permission check for E1a and E2b. Neither retried. E2a read the lift detail pages in the in-app browser view. The remaining placeholder run lengths can only come from there or from the valley sites. The owner decides whether to allow it; otherwise the Builder measures them from OSM/DEM.
3. **Live-source terms:** ODH is CC0 with Dolomiti Superski as licence holder; no OK is needed for the data. valgardena.it is the fallback only; check its terms before any public launch.

## Known gaps

- **Runs:**
  - 30 Val Gardena / Alta Badia rows carry DSS placeholder or unconfirmed lengths (16 with `length_osm_m`).
  - 3 rows have no length: Colz – la Rüa, Pradüc – Sponata, Val Setus – Plans. 51 VG/AB runs have no drop.
  - La Longia (DSS 2 × 5750 m vs tourism 10.5 km) and Saslong (3 figures) keep both values.
  - Fodoma and Sourasass: DSS length vs operator length (DSS kept, `confirm`).
  - 5 runs have implausible drops (see step 5).
  - About 32 official runs are missing from OSM and about 30 named OSM pistes are not on the official lists (in each run part's `flags`).
- **Lifts:**
  - Spring closing times and the switch date for 2026/27 are not published, except Ciampinoi (17:00 from 31 Jan 2027). Second ranges follow the 2024/25 pattern with `confirm`.
  - Ride minutes are the DSS duration, which runs about 15–50% longer than operator times; treat it as a planning time. Dantercepies I/II have none.
  - Altitudes: 11 Arabba/Fassa lifts and Piz Setëur 2 are still DEM.
  - Tramans (VG 21) is gone this season with no official notice. Piz Setëur 2's status conflicts between sources. Cherz 1/2 numbers are swapped between the live list and the map.
- **Huts:**
  - 98 `confirm`, mostly with no published daily hours.
  - No hut is named on any official après list, so après flags rest on each hut's own page.
  - 4 huts are far from lifts/runs (flagged).
  - No bar found at the Punta Rocca top.
- **Spots:**
  - The Hexen Klub pin is provisional.
  - Malga Ciapela has spots from OSM only.
  - San Cassiano has no après or night spot.
  - Canazei/Arabba winter hours are not yet published.
- **Transport:**
  - The STA 2026/27 timetable (from 13 Dec) is not yet in the GTFS.
  - The valgardena.it timetable PDFs were not read, because robots.txt disallows `/dl/`.
  - 2 Fassa stops have no coordinates.
  - No bus crosses the passes in winter; after a missed last lift the only option found is a taxi.
  - No bus is free with the ski pass (VG/AB buses are free with the guest passes; the Fassa ski bus costs €4/day). Arabba has no ski bus.
- **Seasons:**
  - The Marmolada glacier has no fixed 2026/27 opening date ("December 2026, snow permitting", to 4 Apr 2027).
  - Padon opens 12 Dec and Sass Pordoi 22 Dec.
  - Val Gardena stats come from a 2025/26 press file; Arabba's come only from dolomiti.it.
- **Reference maps:** 6 official 2026/27 maps are in `source/reference/sella-ronda/` (git-ignored, facts only); the Sella Ronda map was saved 3 times under different names (identical files).
- **Later adds (out of v1):** Alpe di Siusi, Cortina, the Lagazuoi Hidden Valley (incl. Armentarola and Traino Cavalli), Ciampac–Buffaure and the rest of Fassa, Alba di Canazei.

## Lead decisions, continued (2 Dec 2026)

3. **Blocked dolomitisuperski.com pages:** don't get around the 403 or the refused reads. The Builder takes the 30 placeholder and 3 missing run lengths from the OSM line on the DEM, marked "measured on the map" (as Campiglio does for runs with no official length).
4. **Daytime freshness check** of the Open Data Hub feed: the Verifier does it during lift hours after 4 Dec.
5. **valgardena.it fallback terms:** check before any public or paid launch. Fine for the group's own use.

## Builder (Area Builder, card F), 3 Dec 2026

Branch `area/sella-ronda-build`, worktree `.worktrees/build-sella` (from origin/main 6034614). Local only: nothing pushed, no
PR, Neon untouched, no SQL run. Details, decisions, the pack-s6 cross-check and gaps in `NOTES.md`.

- **Built** `region.json` (hidden; 4 season areas with their 2026/27 dates, 37 sub-areas, weather at Passo Pordoi 2239 m,
  `live` = Open Data Hub DSS with no adapter yet, 4 trip-finder cards), `build.json` (50 m grid, 215,748 nodes, fastLoad,
  14 village boxes from the OSM building clusters, 14 town labels), `patches.json` (115 out-of-scope ways removed, 11 OSM
  spellings named) and `build.py` (area-local wrapper: funiculars, lift numbers repeating across valleys). Research edits by
  `prep_research.py`, recorded in each file's `builder_edits` with the old values kept.
- **Result:** 135 of 136 lifts drawn (Codes, a new J-bar, is not in OSM), including the 9 cable cars and 2 funiculars;
  231 of 270 stations within ±15 m; 1 OSM line reversed (Gherdëina Ronda), turned by its official altitudes. 243 of 310
  official runs and parks drawn (607 run pieces). Validation: Gran Risa within 5 %; Saslong −10 %, Diego +14.7 %, Sourasass
  −19.7 % with drops within 1 %; Fodoma, La Longia and Bellunese short because OSM does not tag their whole line. 129 huts
  (hours on all, phone on 107, 10 après), 114 town spots, 465 links (342 bus, 123 walk), 5,167 OSM buildings.
- **Data sizes (published):** 2,432,572 bytes in 10 files, largest `osm_towns.json` 952 KB (limits 25 MB / 12 MB).
- **Checks:** `checks/shots.py` desktop 1280 × 800 and iPhone 375 × 812: all three views, a route with a stop (Selva →
  Rifugio Emilio Comici 45 min → Corvara, quickest 2 h 29 / easiest 2 h 36), a route over the loop (Canazei → Rifugio Plan Boè
  → Arabba over Passo Pordoi, quickest 1 h 51, 5 lifts), a ride (Boè gondola), two hut cards, a lift card, 9 villages; no page errors (the only console lines are GPU
  notices and the harness's blocked weather call). `checks/skiday_lap.mjs` PASS. The `navigator.webdriver` guard is untouched;
  the ride ran only in Playwright.
- **Published locally** with `publish.py`: `regions/sella-ronda/` (10 files), `regions/catalogue.json` (`hidden: true`),
  root `index.html` and `source/app/index.html`, `db/migrations/009_region_catalogue_seed.sql` regenerated (006 unchanged).
  publish.py warns that the "odhdss" live adapter does not exist yet, as intended.

### Section 2 checklist

Map and terrain
- [x] 3D terrain, Overview / Walk / Follow (`*-overview`, `*-walk`, `*-follow`, `*-over2`).
- [x] Runs from OSM checked against the official list: 243 of 310 with official name, number (Alta Badia, Arabba, Fassa) and
  colour; lengths official where published, else measured on the map (≈, Lead decision 3).
- [x] Lifts: type, base / top altitude, ride minutes and closing time on all 135; direction by official altitude, checked
  against the Alta Badia map's vertical table (46 of 48 within 15 m).
- [x] Run cards, arrows, route focus, poles, trees, cabins: shared code; seen in `*-route`, `*-hut`, `*-ride`.
- [x] Real local sun: Europe/Rome ("Sun in the south" at 11:30).

Towns
- [x] OSM buildings and streets for every village in scope: 14 boxes (build report table); shots of 9.
- [x] Procedural chalets only where OSM has none: none needed inside the boxes.
- [x] Roads, bus links, walk edges: 82 roads, 342 bus + 123 walk links from the STA / Trentino lines. Bus times between stops are
  estimates (`first_estimated`).

Places
- [x] Huts and après: 129 on the map (hours, phone, notes, après flag, elevation).
- [x] Town spots: 114 in their own layer.
- [x] Google Maps / Go here / Add as stop / Start here / Save place: shared card code (`*-hut`, `*-lift`).

Routing and live data
- [x] Quickest / easiest, multi-stop with stay times, lift hours (`*-route`, `*-route-easy`, `*-route-loop`; every lift step
  shows its last ride). Season dates are set per valley (4 areas, every sub-area in one) and per lift where the research has
  one (Padon 12 Dec, Sass Pordoi 22 Dec …); the shared router applies them. A pre-season route was not run here.
- [ ] **Live lift and slope status: not ticked.** No adapter for the Open Data Hub DSS feed in `status.js` (shared change,
  request 1). Lifts and runs carry the feed ids for when it exists.
- [x] Weather chip: Passo Pordoi (shows "--°" in shots because the harness blocks Open-Meteo).

Everything else
- [x] Ski days: `node source/regions/sella-ronda/checks/skiday_lap.mjs` PASS (Col Alto, 40 min at Rifugio Col Alt, Col Alt 4,
  Abrusé drag, Abrusé: 2 lifts, 2 runs, 1 stop).
- [x] GPS area box: the area's own grid; nothing out of scope drawn inside it (Alpe di Siusi, Catinaccio, Buffaure and Ciampac
  pistes removed; their lifts are not official so not drawn).
- [x] My places, après check, route home: shared code.
- [ ] **Plans, reservations and pins in the trip DB: not ticked.** The brief keeps me out of `db/` and SQL; no places seed was
  written or applied.
- [x] Trip finder: 4 `bookingTowns` cards (Val Gardena, Alta Badia, Arabba–Marmolada, Val di Fassa) with the level split,
  description and Booking.com / Airbnb links per main town (search links not tested).
- [x] Offline / remote areas: published to `regions/sella-ronda/`, listed hidden in the catalogue. The phone bundle path
  (`mobile/`) was not run.

### Requests for the Lead (shared code; not done here)

1. **Open Data Hub DSS adapter in `status.js`** ("odhdss"): `region.json` `live` is set so publish.py warns. Feed ids are on the
   lifts and runs in data.json.
2. **Funiculars in the pipeline** (`build_region.py` Overpass query, `regionkit/pistes.py`): fetch `railway=funicular`; the
   workaround is part 1 of `build.py` (same as Tignes).
3. **Lift numbers keyed by valley** in `regionkit/pistes.py` `build_lifts` (or a build.json switch to ignore OSM refs): the
   workaround is part 2 of `build.py`.
4. **Shared OSM ways for run variants:** `build_runs` gives each OSM way to one official row (`by_osm`), so a run and its
   variante listing the same way lose one of them. Split by tags here (`prep_research.py` `split_ways`).
5. **shot.py viewport option** (`VIEW=375x812`): `checks/shot_at.py` patches the size in memory today.
6. **The shared "unconfirmed" marker** (the Lead's own work): confirm counts are in NOTES.md, Known gaps.

### Fixer round (Lead decisions after VERIFY.md, 3 Dec 2026)

- **Validation runs: accepted by the Lead, 3 Dec,** as a known gap: OSM covers only part of La Longia, Bellunese and Fodoma (Saslong,
  Diego and Sourasass differ on length while drops match); the run cards show the official lengths.
- **Archive copies of dolomitisuperski.com removed as a source** (`prep_research.py` `odh_sources()`, Open Data Hub snapshot
  `research/odh_lifts_20261203.json`, log `checks/odh_fix_log.json`): 35 times now cite the Open Data Hub (same value); 1 changed
  (Porta Vescovo last ride 16:15 → 16:00); 86 later-season spring times removed because ODH gives one time for the whole season;
  27 times kept with `confirm` and "source was an archive copy of a blocked site" (Masarei, Cherz 2, Incisa, the Marmolada cable
  cars, Avisio, and 9 spring closes); 22 lift record sources switched to ODH. No archive copy was fetched.
- **Plan da Tieja:** no allowed source has a time; `closes` stays empty with `confirm`, so the card shows the app default "last
  ride 16:30". Left for the shared "unconfirmed" marker.
- **Piz Setëur 1:** 17:00 from 25 Jan 2027 (operator page), applied to the operator's 8 lifts on that page.
- **Col de Lin:** lunch-break note (13:00–14:00) with sources.
- **ODH altitudes** added on 6 lifts; Campo Scuola base now 1678 m (ODH, nearer the terrain), the rest keep their EU-DEM values.
- Rebuilt and republished locally; live areas unchanged.
