# Campiglio hard-coding in the code

Code Scout (agent B) inventory for Phase 0 of `docs/NEXT_PHASE_FIVE_AREAS.md`. Read on branch `main` at commit `ff79c91`, 1 Dec 2026. Section 3.1 of the plan was the starting list. Everything below was found by reading the files and by the greps at the end.

**What's covered:** `source/app/` (template, all modules, `static/`), `source/pipeline/`, `source/test/`, `db/`, `mobile/` (scripts, config, Swift) and `tests/strava/`.

**What's left out, and why:**
- The published copies at the repo root (`index.html`, `sw.js`, `manifest.webmanifest`, `privacy.html`, `strava-callback.html`) and `mobile/ios/App/App/public/`. These are build outputs, so fix the sources.
- `node_modules`.
- The Campiglio data files. `source/data/{data.json, hm2.txt, osm_towns.json, huts.json, meta.json}` and `source/data/raw/*` move as they are into `source/regions/campiglio-dolomiti/`.
  - `data.json` holds only local x/z metres, with no lat/lon. That makes the origin in `region.json` a hard dependency.
  - `hm2.txt` is encoded with base 700.

**Severity:**
- **P0**: must change in Phase 0. A second area would otherwise show wrong data, wrong text or wrong times, or could not load at all, or the Phase 0 acceptance checks would break.
- **P1**: can wait for Phase 0, but the general pipeline needs it (Phase 1). Campiglio's data is already built.
- **later**: can wait. This covers cosmetic text that falls back cleanly, comments, test fixtures that stay Campiglio fixtures, and the Campiglio-only seed.
- **keep**: looked at, and it should stay global. Listed so the grep check is complete.

**Region files named in the "Read from" column:**
- the `region.json` fields from plan section 3.2: `name`, `tz`, `origin`, `bbox`, `hBase`, `difficulty`, `liftOpenDefault`, `weather`, `live`, `areas`, `bookingTowns`;
- the files `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json` and `patches.json`.

Suggested additions to `region.json` are marked *(new)*.

---

## Big items not in section 3.1

1. **Terrain ceiling as well as floor.** `export.py:7` clips terrain to **745–3200 m**, and `build.py:148` floors it at 745 m.
   - Tignes (Grande Motte, 3,456 m) would be flattened at the top.
   - Brides-les-Bains (about 600 m) would be lifted at the bottom.
   - So `hBase` alone is not enough: the clip limits need to come from the region too.
2. **A fake mountain is hard-coded into the terrain edge.** In `template.html:496`, the skirt outside the grid adds a +1,100 m bump at x = −12500, z = 1000. That is the Presanella massif west of Campiglio. Every area would get it.
3. **The routing graph has hand-written links between named lifts.** These are in `template.html:595–607`:
   - walk and bus links, such as Spinale Express ↔ 5 Laghi, the 720 s bus to Grostè, Folgarida ↔ Belvedere, Pinzolo ↔ Tulot, and Marilleva 900 ↔ Daolasa 1;
   - the `'Link'` sub-area meaning "this lift can be ridden down".

   These belong in `roads.json` or `patches.json` and a `lifts_official.json` flag.
4. **`db/gen_seed.mjs` regex-parses `SPOTS` out of `template.html`** (line 15). It breaks the moment `SPOTS` moves to `spots.json`. It also has its own copy of the hut patches and the area map.
5. **Places are saved as local Campiglio x/z, not lat/lon:**
   - `urc_me`, `urc_favs` and `urc_dwell`;
   - the ski-day recorder `anchor` in `urc_ski_state`;
   - **saved routes in the database.** `plan_items.route` stores `{n, x, z}` from `plRef`, in `plan.js:300`, and stores no area.
6. **The time zone is hard-coded beyond `tzOff()`:**
   - `'Europe/Rome'` appears in `status.js:69`, `strava.js:206`, `days.js:8`, `plan.js:245` and `ui.js:68`;
   - the season-day index is fixed at 0..141 (`template.html:629`, `plan.js:22`) and −3..145 (`strava.js:51`);
   - `dayOf()` hard-codes 2026 and 2027 (`template.html:574`).
7. **Sub-area names are hard-wired in 10 places:**
   - `TOWN_OF`, `SEAS`/`liftArea` and the ride-menu `AREAS` (template);
   - `RESORT` (skiday);
   - `LIVE_AREAS` (status);
   - the run and lift filters (ui.js);
   - `TRIP_TOWNS` (trip.js);
   - `AREA_OF`/`TOWN_AREA` (gen_seed);
   - `area()` (export.py);
   - the lift `a` overrides (export.py:81–86).

   In the ride menu (`template.html:763`), runs in any sub-area not on the list are silently dropped.
8. **Live status is single-provider end to end:**
   - `status.js` matches slope numbers across all sub-areas (`byNo` is not scoped by area);
   - the trip API `lift_status` has no area parameter and one global cache;
   - the `items.length >= 20` sanity check is sized for Campiglio.
9. **The Phase 0 acceptance tools depend on the data being inlined:**
   - `shot.py` opens `index.html` from `file://`, which can't fetch region files;
   - `tests/strava/realdata.mjs` reads `source/data/data.json`;
   - the harnesses drive the page through `window.campiglio`.
10. **Nothing ships region files today:**
    - `sw.js` precaches only the shell;
    - `publish.py` copies only `static/`;
    - `build-www.mjs` copies only `index.html`, the manifest, the privacy page and the icons.
11. **08:30 appears beyond `route()`.** It is also in the lift card (`template.html:730`) and the Lifts list (`ui.js:217`). There is also a Campiglio-only rule, "Grostè only on the first two days" (`template.html:578`).
12. **Rendering constants are tuned to Campiglio:**
    - tree line 1960 m;
    - rock above 2450 m;
    - skirt snow at 1500 and 2000 m;
    - the camera start (tx 300, tz −1500, r 17000) and the phone overview distance (21000);
    - zoom and fog limits.
13. **Italian assumptions in strings:**
    - Google Maps searches add `", Trentino"`;
    - Booking.com search strings say `"…, Trentino, Italy"`;
    - `mapfx.js` drops the Italian words `campo`, `skiweg`, `variante` and `pista` when matching run names;
    - road labels skip names that start with `Via ` (Italian for street);
    - a church tower (campanile) is drawn in every town.

---

## Structural assumptions (whole app)

| # | Assumption | Where | What to do |
|---|---|---|---|
| S1 | **One area is baked into the page.** `assemble.py` fills `__DATA__`, `__HM__` and `__OSM__` in. All modules share one closure of module-level consts that are built once at load: `D, G, HM, runs, liftObjs, huts, SPOTS, ROADS, OSM, PL`, and the routing graph `V/adj`. | `template.html:142,171,345`, `assemble.py:13` | Fetch `regions/<slug>/*` before building the scene. The simplest approach is one page load per area (`?area=<slug>`, last area remembered). Rebuilding the scene inside the page means tearing down every const. |
| S2 | **Local metric coordinates around one origin.** `LL()` is copied in 9 places: template, `favs.js` (inverse), `osm_convert.py`, `build.py`, `export.py`, `gen_seed.mjs` (inverse), `nav_harness.cjs`, `tests/strava/{synth,realdata,geo.check}`. | see tables | One `region.origin` per area, with `KX = 111320·cos(lat0)`. Expose `LL` and `unLL` from the page so tests stop copying the constants. |
| S3 | **One bbox does every job:** map grid, GPS "inside area", far-away detection (30 km), Strava "in the ski area", the shared-location `in_area` flag, and the Nominatim viewbox. | `template.html:179`, `ui.js:247–258`, `strava.js:117`, `plan.js:117`, `favs.js:96` | Use the per-area `bbox`. With several areas, first answer "which area am I in or near", using the bboxes from the region index. |
| S4 | **One time zone and one season.** Day index 0 is `SEASON0` = 21 Nov 2026. Hand-written Italian DST. The day index is the key for `LIVE.day`, the route day picker and `plan.dayIdx`. | `template.html:550–561,574,629`, `plan.js:21–22`, `strava.js:50–51` | Use `Intl.DateTimeFormat` with `region.tz`. Take the season start and length from `region.areas[].open/close`. |
| S5 | **Runs are identified by number alone** in `RUN_LEN_OFFICIAL`, in the `status.js` slope match and in the `fix_runs.py` tables. `runKey` uses the number when there is one. | `mapfx.js:6,11`, `status.js:40–43`, `template.html:705`, `fix_runs.py:4–16` | Key by `area + number`, else `area + name` (plan 3.3 item 5). |
| S6 | **Difficulty kinds are a closed set, B/S/R/K/P.** Hard-coded in `COL`, `DN`, `W_RUN`, `SPD`, the pole colours, route weights, step text, ride-menu words, the legend, crowd speed, arrow colour, `tripMix`, `KCOL`, `CAP` and the export mapping. | template 109,122,181–182,236,270,527,582,640,670–671,683,765; mapfx 33; trip 23–25,55–56; days 11; profile_fix 9; export 51–61 | One kinds table that adds G (green, easiest) and U (ski route: dashed, treated as black). Labels by `region.difficulty`. |
| S7 | **The sub-area field `a` is free text with Campiglio values**, plus the magic value `'Link'`. | see item 7 above | Put a sub-area list in `region.json` *(new: `areas[].subAreas`, `areas[].town`)*. Mark ride-down lifts in `lifts_official.json`. |
| S8 | **One lift opening time (08:30)**; closing time per lift comes from `LE`. | template 638,668,730; ui 217 | Per-lift open and close in `lifts_official.json`, falling back to `region.liftOpenDefault`. |
| S9 | **One live-status source (ski.it).** | status.js, api/index.mjs | `{fetch, parse, match}` adapter per area, and `lift_status {area}` (plan 3.3 item 9). |
| S10 | **`window.campiglio` is the test and debug API** used by the perf, nav and UI harnesses. | `template.html:922` + 5 harness files | Give it a neutral name (for example `window.skimap`) and keep `window.campiglio` as an alias until the harnesses move. |
| S11 | **Every localStorage key is global** (full list below). | | Scope the area-bound ones as `urc_<x>:<slug>` and move the old values into the Campiglio slot. |

### localStorage keys (all of them)

| Key | Where | Holds | Decision |
|---|---|---|---|
| `urc_me` | `template.html:784–791` | last position, local x/z | **per area, P0** |
| `urc_favs` | `favs.js:11,16,20` | Home / Locker / Base camp, local x/z | **per area, P0** |
| `urc_dwell` | `favs.js:11,89,146–147` | après dwell point, local x/z | **per area, P0** |
| `urc_basecamp` (legacy, read only) | `favs.js:18` | old base camp, x/z | migrate into the Campiglio `urc_favs` slot, P0 |
| `urc_live` | `status.js:14,61,65` | today's live items | **per area, P0** |
| `urc_wx` | `ui.js:66,69` | weather reading | **per area, P0** |
| `urc_ski_state` | `strava.js:45,72–73` | recorder state, including `anchor` x/z | **per area, or store the slug, P0** |
| `urc_ski_days` | `strava.js:45,49,64` | recorded days | global; add `slug` to each day, P0 |
| `urc_ski_p_<tid>_<k>` | `strava.js:63` | raw lat/lon chunks | global (lat/lon is area-free), keep |
| `urc_ski_auto` | `strava.js:45` | auto-record on/off | keep (preference) |
| `urc_strava`, `urc_strava_cb` | `strava.js:45,257`, `static/strava-callback.html:47` | Strava account / OAuth hand-off | keep |
| `urc_units`, `urc_gear`, `urc_gear_pending`, `urc_skill`, `urc_nav_voice` | `template.html:146,539,769–770`; `plan.js:71,73,76,77`; `nav.js:23` | rider preferences | keep |
| `urc_auth`, `urc_email`, `urc_group`, `urc_join`, `urc_plan_cache`, `urc_plan_day` | `plan.js:7` | account and trip (the trip carries its region) | keep |
| `urc_share_q` | `plan.js:107` | queue of lat/lon points | keep |
| `urc_trip` | `trip.js:9` | trip-finder form | keep |
| `urc_trip_code`, `urc_member` | `plan.js:13–14` | legacy keys, already deleted | keep |
| SW cache `skitrip-v1` | `static/sw.js:4` | offline shell | bump when area files are added, P0 |

---

## source/app/template.html (shell, map, routing)

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 7 | `<meta description>` names the three resorts | generic text, or `region.name` | later |
| 21–22 | design-brief comment ("over the Brenta", "Pinzolo to Folgarida–Marilleva") | comment only | later |
| 109 | legend shows only Blue, Red and Black | kinds table (G, U), `region.difficulty` | P0 |
| 122, 640 | route modes "No blacks" and "Easiest" weight only `K` and `R` | per-kind weights: G easiest, U = K | P0 |
| 130 | help: "Madonna di Campiglio, Pinzolo and Folgarida–Marilleva… real time in Campiglio" | `region.name` | P0 |
| 134 | help small print: seasons "Campiglio 27 Nov–11 Apr, Pinzolo 3 Dec–31 Mar, Folgarida–Marilleva 3 Dec–4 Apr"; credit "SkiArea (ski.it)" | `region.areas[].open/close`, `region.live.source` *(new: `credit`)* | P0 |
| 142 | `const D=__DATA__`, data inlined at build | fetch `regions/<slug>/data.json` | P0 |
| 146 | `urc_units` | global preference | keep |
| 156–163 | LIVE comment (ski.it); `liveRunClosedNow` / `liveLiftClosedNow` compare with `italyNow().day` | day in the area's time zone (`Intl`, `region.tz`) | P0 |
| 171 | `atob('__HM__')` inlined; decode `v[i]/10+700` | fetch `hm.txt`; decode `v/10 + region.hBase` | P0 |
| 179 | `inside()` = the one grid bbox, minus 30 m | `region.bbox` / data grid; with several areas, which area | P0 |
| 180 | `LL()` with origin 46.2297 / 10.8262 and scale 77030 / 111190 | `region.origin`; `KX = 111320·cos(lat0)` | P0 |
| 181–182 | `COL` and `DN` cover only B/S/R/K/P; "Ski path (skiweg)" | kinds table with G and U | P0 |
| 189–191 | tree line 1960 m ± 110; forest thinned below 1050 m | *(new: `region.treeLine`)* | later |
| 221, 875, 899 | fog distances sized for an area about 20 km across | derive from the bbox | later |
| 236, 270, 582 | `W_RUN`, piste-pole colours and `SPD` keyed by B/S/R/K/P | add G and U (U drawn dashed) | P0 |
| 263 | `TOWN_OF`: sub-area → town for the Google Maps link | `region.areas[].town` *(new)* | P0 |
| 264 | `gmURL` appends `", Trentino"` | *(new: `region.gmSuffix`)* or the area's own name | P0 |
| 311 | Super G hut patch: moved to LL(46.237863, 10.815019), renamed "Arena Super G", hours and note text | `patches.json` (hut renames and moves) | P0 |
| 312 | "Chalet Spinale" → "Chalet Fiat Spinale", plus a `gq` override | `patches.json` | P0 |
| 313–322 | `SPOTS`: 8 town spots (Campiglio, Pinzolo, Marilleva) with lat/lon, hours and notes | `spots.json` | P0 |
| 332–343 | `ROADDEF`: 10 hand-traced roads (SS239 ×2, SS42, Folgarida, Marilleva 1400, Carisolo, Vallesinella, Patascoss, Via Pradalago, Tulot). Line 341 also matches the origin grep (a road point at 10.8262) | `roads.json` | P0 |
| 345 | `const OSM=__OSM__`, inlined | fetch `osm_towns.json` | P0 |
| 433–439 | house scatter per town (radius 560 / 200 m) and a church tower in every town | generic; tower style could be a region option | later |
| 472, 497 | rock above 2450 m; skirt snow colour bands at 2000, 1500 and 1900 m | *(new: region elevation bands)*, or derive from the height range | later |
| 493–498 (496) | outer skirt: synthetic **massif bump at x = −12500, z = 1000, +1,100 m** (Presanella), base 1500 + 1300·noise | *(new: `region.skirt`)*, or drop it once there is a real DEM | P0 |
| 550 | `LAT`, `LON` for the sun = Campiglio origin; `SEASON0 = Date.UTC(2026,10,21)` | `region.origin`; season start = min of `region.areas[].open` | P0 |
| 551 | `tzOff`: Italian DST switching at 28 Mar 2027 01:00 UTC, +1 / +2 | `Intl.DateTimeFormat(region.tz)` | P0 |
| 556 | first camera `st.orb` = tx 300, tz −1500, r 17000 | *(new: `region.camera`)*, or the bbox centre and size | P0 |
| 560–561 | `fmtD`, `italyNow()`: day index from `SEASON0`, manual offset then UTC formatting | `Intl` with `region.tz` | P0 |
| 568 | clock text "… in Campiglio" | *(new: `region.shortName`)* | P0 |
| 570–571 | `placeSun` overview centre y 1800, shadow radius 13500 | from the bbox and the height range | later |
| 574 | `dayOf`: years 2026 / 2027 hard-coded (`m<6 → 2027`) | season dates in `region.areas` | P0 |
| 575 | `SEAS` season windows for Campiglio, Pinzolo and Folgarida | `region.areas[].open/close` | P0 |
| 576 | `liftArea()`: lift `a` (Pinzolo / Link / Folgarida / Marilleva) → season area | `lifts_official.json` `area`, or the sub-area → area map in `region.json` | P0 |
| 578 | `liftOpen`: only Grostè runs on the first two days of the Campiglio season | `lifts_official.json` per-lift open dates | P0 |
| 592–597 | routing: **hard-coded walk and bus links between named lifts** (Spinale Express, 5 Laghi, Pradalago, Miramonti, Grostè 1 express (bus 720 s), Fortini Express, Nube d'Argento, Folgarida ↔ Belvedere (bus 600 s), Pinzolo – Prà Rodont ↔ Tulot (bus 600 s), Marilleva 900 ↔ Daolasa 1 (bus 900 s)) | `roads.json` (bus and shuttle links) or `patches.json` `links` | P0 |
| 598–607 | ride-down lifts: `L.a==='Link'` (Pinzolo–Campiglio Express) and valley gondolas; comments name Colarin, Mavignola and Ritorto | `lifts_official.json` flag *(new: `rideDown`)* | P0 |
| 629–630 | day picker: 0..141 days from `SEASON0`; departures 08:00–17:00 | season length from `region.areas`; times from opening and closing | P0 |
| 638, 668 | lift opening `8.5*3600` (08:30) when there are no live hours | `lifts_official.json` per-lift open, else `region.liftOpenDefault` | P0 |
| 670–671, 683 | step text "includes black / red / blue", "blue runs only" | kinds table | P0 |
| 681 | warning "Pinzolo and Folgarida–Marilleva open on 3 Dec; Campiglio's full area opens on 27 Nov." | generate from `region.areas` | P0 |
| 705 | `runKey`: number alone when there is one | `area + number` | P0 |
| 725 | `sunWindow` uses `tzOff`, 08:00–17:00 | `Intl` with `region.tz`; lift hours | P0 |
| 730 | lift card "Runs 08:30–…" and "(… season)" from `liftArea` | per-lift open time; `region.areas` | P0 |
| 733 | hut card map link falls back to the town "Madonna di Campiglio" | `region.areas[].town` / the hut's own town | P0 |
| 756 | Walk/Follow starts on "Spinale diretta" (falls back to `runs[0]`) | *(new: `region.defaults.walkRun`)* | later |
| 759 | header "Campiglio · Pinzolo · Folgarida–Marilleva" / "Campiglio ski area" | `region.name` / `shortName` | P0 |
| 763–766 | "Ski a run" menu grouped by a fixed list of 7 Campiglio sub-areas (runs elsewhere are dropped); kind words `{B:'blue',S:'path',R:'red',K:'black',P:'park'}` | sub-areas from `region.json` (or distinct `r.a`); kinds table | P0 |
| 780–781 | Super G label adds "+ Meraviglioso & Zangola"; the Meraviglioso and Zangola spot labels are hidden | `patches.json` label merge, or a `spots.json` flag *(new: `hideLabel`)* | P0 |
| 783 | street label shortening: "Strada Statale 239 di Campiglio" → "SS239", strips `^Via Campiglio - ` | `patches.json` *(new: `streetRenames`)* | later |
| 784–791 | `urc_me` saves local x/z | `urc_me:<slug>` | P0 |
| 539, 769–771 | `urc_gear` | global preference | keep |
| 792 | road labels skip names starting `Via ` | `roads.json` label flag | later |
| 686, 825, 840 | route fit up to 20000 m; zoom limit 30000 m | derive from the bbox | later |
| 922 | `window.campiglio = {…}`, the test and debug API | neutral name plus an alias | later |
| 923 | default route: A = "Madonna di Campiglio", B = /Chalet (Fiat )?Spinale/ (left empty when not found) | *(new: `region.defaults.from/to`)* | later |
| 924 | phone overview distance `r = 21000` | from the bbox | later |

## source/app/mapfx.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 4 | comment: lengths from the ski.it piste-map PDF | comment | later |
| 6 | `RUN_LEN_OFFICIAL`: about 150 Skirama runs keyed **by number alone** (Folgarida–Marilleva 1–…, Campiglio 45–…, Pinzolo 100–…) | `runs_official.json`, keyed by `area + number` (or `area + name`) | P0 |
| 7 | `_tok` drops the Italian words `campo`, `skiweg`, `variante`, `pista` | stop-word list per region (in `runs_official.json`), or a multi-language default | later |
| 9–12 | `runLenInfo`: lookup by number, and a name fallback across the whole map | lookups scoped to the area | P0 |
| 33 | arrow colour has a special case only for `K` | kinds table (G, U) | P0 |

## source/app/status.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 1–13, 20, 23, 32, 52 | comments about ski.it, Funivie Madonna di Campiglio, Pinzolo, Folgarida–Marilleva | adapter documentation | later |
| 14 | `urc_live` | `urc_live:<slug>` | P0 |
| 18 | `LIVE_URLS`: ski.it lift-status and slopes pages | `region.live`, as the Campiglio adapter `skiit` | P0 |
| 21 | `LIVE_AREAS`: ski.it table number → our sub-area names | Campiglio adapter config (`region.live.areaMap`) | P0 |
| 24–30 | `liveParse`: the shape of the ski.it HTML tables | `adapter.parse` | P0 |
| 33–46 | `liveMatch`: lifts by height ±30 m plus name; slopes **by number across all areas** (`byNo`) | `adapter.match`, `area + number` | P0 |
| 39 | comment: the Pinzolo link is listed twice | adapter | later |
| 48, 65, 71 | `italyNow().day` | day in the area's time zone | P0 |
| 55, 60 | `items.length >= 20` sanity threshold (Campiglio-sized) | adapter config *(new: `minItems`)* | P0 |
| 56–57 | `api('lift_status',{})` sends no area | send `{area: slug}` | P0 |
| 69 | `liveHm` uses `timeZone: 'Europe/Rome'` | `region.tz` | P0 |

## source/app/skiday.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 13 | recording window `armH` 7.5, `cutH` 18 | from `region.liftOpenDefault` and the last lift close | later |
| 15–16 | `RESORT`: sub-area → resort name for the activity title | passed in through `init(geo)` from `region.areas` | P0 |
| 121 | fallback place name "Skirama Dolomiti" | `region.name` | P0 |

## source/app/strava.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 3 | comment: shares `LL`, `inside`, `tzOff`, `SEASON0` | comment | later |
| 45 | `urc_strava`, `urc_ski_auto` (global); `urc_ski_state` (anchor x/z), `urc_ski_days` | see the localStorage table | P0 |
| 50 | `skiClock` uses `tzOff` | `Intl` with `region.tz` | P0 |
| 51 | `skInSeason`: −3..145 days from `SEASON0` | season dates in `region.areas` | P0 |
| 56–58 | `SkiDay.init` with this map's `LL`, `inside`, runs, lifts, towns, huts and `SPOTS` venues | re-init with the current region's geo | P0 |
| 63 | `urc_ski_p_<tid>_<k>` point chunks | global (lat/lon) | keep |
| 102, 117 | `LL` and the grid bbox; "far" = more than 30 km from the bbox | the region's bbox; nearest area | P0 |
| 206 | `svHm` uses `'Europe/Rome'` | time zone of the day's area | P0 |
| 257 | `urc_strava_cb` | global | keep |

## source/app/days.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 8 | `dayHm` uses `'Europe/Rome'` | time zone of the day's area (store the slug on the day) | P0 |
| 11 | `KCOL` covers only B/R/K/S/P | kinds table | P0 |
| 26, 29, 37 | text "07:30", "07:30–18:00" | from the `skiday` window | later |

## source/app/plan.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 7, 13–14, 71, 73, 76–77, 107 | `urc_*` account, preference and queue keys | global (see the table) | keep |
| 21–22 | `isoOfDay` / `dayIdx` from `SEASON0`, clamped to 141 | `region.areas` seasons | P0 |
| 114–117 | `sharePoint`: `LL`; `in_area: inside(x,z)` uses whichever map is open | the trip region's bbox (`regions.bbox_*`) | P0 |
| 198 | placeholder "e.g. URC Campiglio 2027" | generic | later |
| 245–246 | `romeToday()` uses `'Europe/Rome'` | `trip.region.timezone` (the API already returns it) | P0 |
| 276, 295 | `italyNow()` | `region.tz` | P0 |
| 281 | placeholder "e.g. Lunch at Graffer" | generic | later |
| 293, 303, 316 | `map_key` `'hut:'` / `'spot:'` + slug, matched against `plan.data.places` (the trip's region) while `huts` / `SPOTS` belong to the map that is open | check that the open area's slug equals `trip.region.slug` first | P0 |
| 300–313 | saved route: `plRef` stores local x/z and place names in `plan_items.route`; `findPL` resolves them on the open map | store the area slug in the route; open that area before resolving | P0 |
| 315 | `showItem`: `LL(p.lat, p.lon)` | `LL` of the trip's area (open it first) | P0 |

## source/app/trip.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 9 | `urc_trip` | global | keep |
| 10–21 | `TRIP_TOWNS`: 3 cards (Campiglio, Pinzolo, Folgarida–Marilleva) with sub-areas, map town, description and Booking/Airbnb strings ("…, Trentino, Italy", `Madonna-di-Campiglio--Italy`) | `region.bookingTowns` *(extend: `areas`, `desc`, `booking`, `airbnb`, `mapTown`)* for every region | P0 |
| 23–25 | `tripMix` buckets B/R/K/O | kinds table | P0 |
| 40–47 | prices in EUR | *(new: `region.currency`)*; all five areas use EUR today | later |
| 55–56 | mix bar and legend: Blue / Red / Black | kinds table | P0 |
| 64 | "Map" button flies to a town in the open map's `D.towns` | open that area first | P0 |
| 74 | "every ski area on the map" | read from the region index | P0 |

## source/app/favs.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 11, 16, 20, 89, 146–147 | `urc_favs` and `urc_dwell`, which hold local x/z | `:<slug>`, moving the old values into the Campiglio slot | P0 |
| 13–14 | placeholders "Spinale ski room, locker 42", "Bar Suisse" | generic, or *(new: `region.examples`)* | later |
| 18 | legacy `urc_basecamp` moved into base camp | move into the Campiglio slot | P0 |
| 96 | `favBox`: inverse `LL` with the Campiglio origin and scale | `region.bbox` (lat/lon) | P0 |
| 126–127 | Nominatim search with `viewbox` = `favBox()`, filtered by `inside` | same URL, region viewbox | P0 |

## source/app/ui.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 53, 55, 74 | "Temperature now at Madonna di Campiglio"; aria "Weather and time in Campiglio"; toast "Madonna di Campiglio: …" | `region.name` / `shortName` | P0 |
| 66, 69 | `urc_wx` | `urc_wx:<slug>` | P0 |
| 68 | Open-Meteo at 46.2297 / 10.8262, elevation 1550, `timezone=Europe/Rome` | `region.weather {lat, lon, elev}`, `region.tz` | P0 |
| 206, 211–212 | `italyNow().day` | `region.tz` | P0 |
| 210 | run filter: All, Spinale, Grostè, Pradalago, 5 Laghi, Pinzolo, Folgarida, Marilleva | sub-areas from `region.json` | P0 |
| 211 | lift filter: All, Campiglio, Pinzolo, Folgarida (through `liftArea`) | `region.areas` | P0 |
| 217 | "lifts run from 08:30" | `region.liftOpenDefault` / per-lift | P0 |
| 246–258, 279 | `FAR_M` 30 km and `areaDist` from the one grid bbox; `inside()` → "outside the ski area" | per-area bboxes; nearest area | P0 |
| 86, 286 | "All ski areas" button opens the Plan 'areas' list | becomes the area picker (plan 3.3 item 7) | P0 |

## source/app/nav.js

| Line(s) | What it is | Read from instead | Sev |
|---|---|---|---|
| 8, 18 | comments with "run 12, Spinale" examples | comment | later |
| 23, 27, 200 | `urc_nav_voice` | global | keep |
| 170 | `italyNow()` start time | `region.tz` | P0 |
| 181 | `LL(p.lat, p.lon)` | the region's `LL` (follows S2) | P0 |

## source/app/static/

| File:line | What it is | Read from instead | Sev |
|---|---|---|---|
| `sw.js:4–12` | cache `skitrip-v1`; `PRECACHE` holds only the shell; area data is never cached (inlined today) | cache every opened `regions/<slug>/*`; bump the version | P0 |
| `manifest.webmanifest:4` (and the root copy) | description names the three resorts | generic text | later |
| `strava-callback.html:47` | `urc_strava_cb` | global | keep |

## source/pipeline/

| File:line | What it is | Read from instead | Sev |
|---|---|---|---|
| `assemble.py:11` | comment "(ski.it)" | comment | later |
| `assemble.py:13` | inlines `data/osm_towns.json`, `data/data.json` and `data/hm2.txt` into the page | stop inlining; ship `regions/<slug>/` next to the page | P0 |
| `publish.py:10–15` | copies only `app/static/*` to the root | also copy `source/regions/*/` (the files the client fetches) | P0 |
| `shot.py:5–11,24` | opens `shots/test.html` from `file://`, with the data inside it | serve over http (or inline for tests) so fetching region files works. The harness is a Phase 0 acceptance check | P0 |
| `build.py:2,16,86,99` | one `data/raw` (all.json, sat.json, nodes.json) | `regions/<slug>/raw/` | P1 |
| `build.py:6–8` | `LAT0, LON0` 46.2297 / 10.8262; `KX, KY` 77.03 / 111.19 | `region.origin`; `KX = 111.32·cos(lat0)` | P1 |
| `build.py:9,17` | bbox `BB` s46.150 n46.335 w10.730 e10.935 | `region.bbox` | P1 |
| `build.py:11` | grid `STEP` 0.06 km | region option | later |
| `build.py:18–39` | `LE` lift table (bottom and top m, minutes, type, last ride) from ski.it | `lifts_official.json` | P1 |
| `build.py:46,48` | renames the Doss della Pesa platter; skips "Biancaneve" | `patches.json` | P1 |
| `build.py:57–64` | `TOWNS` (11, Pinzolo … Plaza) | region data (towns) | P1 |
| `build.py:66–72` | `VALLEY` floor control points | region data, or a real DEM (plan 4.1) | P1 |
| `build.py:73–77` | `PEAKS` (12) | region data | P1 |
| `build.py:78–84` | `CREST`, the Brenta crest line | region data / DEM | P1 |
| `build.py:118` | `FORCE_FLIP` (Vagliana, Boch, Bassetta, Grual) | `patches.json` | P1 |
| `build.py:148` | terrain floor `np.maximum(H, 745)` | region height range / none with a DEM | P1 |
| `build.py:155` | rock above 2350 m | region parameter | later |
| `export.py:2–3` | single data paths | `regions/<slug>/` | P1 |
| `export.py:5–6` | origin and `KX/KY` (must match `LL`) | `region.origin` | P1 |
| `export.py:7` | **clips terrain to 745–3200 m** (flattens anything above 3200, such as Grande Motte at 3456) | *(new: `region.hMin/hMax`)*, consistent with `hBase` | P1 |
| `export.py:25–31` | `area()`: lat/lon boxes → Pinzolo / Marilleva / Folgarida / Grostè / Spinale / Pradalago / 5 Laghi | *(new: sub-area rules or polygons in `region.json`)* | P1 |
| `export.py:34,49` | `inb` bbox; runs kept only if wholly inside it | `region.bbox` | P1 |
| `export.py:50–61` | OSM difficulty → B/R/K/S/P (novice → B, freeride dropped, "skiweg" → S) | `region.difficulty`: G for French green, U for ski routes | P1 |
| `export.py:53–54` | run number taken from the `"(NN) name"` OSM naming pattern | region option | P1 |
| `export.py:69–75` | `OFFICIAL_NO`: name → number (Campiglio and Pinzolo) | `runs_official.json` | P1 |
| `export.py:81–86` | lift sub-area: `'Pinzolo' in name`, `'Link'`, Genziana Express, Malghette / Vigo / Orso Bruno | `lifts_official.json` `area` | P1 |
| `export.py:87` | heightmap `(H − 700) × 10` as Uint16 | `region.hBase` (must match `template.html:171`) | P0 |
| `fix_runs.py:4–6` | official tables `FM` (Folgarida–Marilleva), `PZ` (Pinzolo), `CA` (Campiglio): number, name, colour | `runs_official.json` | P1 |
| `fix_runs.py:10–13` | table chosen by sub-area name | keyed by area | P1 |
| `fix_runs.py:17,21` | "STADIO SLALOM" → 33; number 140 → 14 | `patches.json` | P1 |
| `fix_runs.py:28–30` | drops the phantom unnamed run over 15 km (Pinzolo) | `patches.json` removed phantom runs | P1 |
| `profile_fix.py:4,54` | decode `/10+700`; encode `(clip(H,700,6000)−700)×10` | `region.hBase` (same pair as above) | P0 |
| `profile_fix.py:9` | gradient caps `CAP` for B/S/R/K/P | add G and U | P1 |
| `osm_convert.py:3–4` | `raw/towns.json`; `LL` with the Campiglio origin and scale | region paths and origin | P1 |
| `osm_parse.py:22` | writes the single `raw/towns.json` | region path | P1 |
| `perf_bench.mjs:92,95` | `window.campiglio`, "Spinale diretta" | Campiglio fixture; follow S10 | later |
| `perf_verify.mjs:13,127` | geolocation 46.2297 / 10.8262 and 46.2310 / 10.8280 | Campiglio fixture | later |
| `perf_verify.mjs:57,65,71,94,101,131,137,141,143` | `window.campiglio`, "Spinale", "Madonna di Campiglio", Chalet (Fiat) Spinale | Campiglio fixture; follow S10 | later |

## source/test/

| File:line | What it is | Read from instead | Sev |
|---|---|---|---|
| `nav_harness.cjs:11–12` | routes between Campiglio places (Spinale Express, Grostè 1 express, 5 Laghi, Pradalago, Madonna di Campiglio) | Campiglio fixture (add `?area=` once areas load on demand) | later |
| `nav_harness.cjs:68,81,95,107` | `window.campiglio` | follow S10 | later |
| `nav_harness.cjs:93,97` | geolocation at the origin; inverse `LL` constants copied in | read `LL` / `unLL` from the page | later |
| `nav_page.cjs:16,26` | page URL; waits for `window.campiglio` | follow S10 | later |

## db/

| File:line | What it is | Read from instead | Sev |
|---|---|---|---|
| `migrations/001_schema.sql` | generic already: `regions` has timezone, centre, bbox and map_version; `places` is unique on `(region_id, map_key)` | no change | — |
| `migrations/002_seed.sql` (whole file: 4, 6–11, 13–66, 67–77) | the Campiglio seed: region row, 3 areas with seasons, 48 places, trip "URC Campiglio 2026/27" | stays as Campiglio's seed; each new area gets its own `00N_seed_<slug>.sql` | later |
| `gen_seed.mjs:11–15` | reads `source/data/huts.json` and `data.json`; **regex-parses `SPOTS` out of `template.html`** | read `regions/<slug>/{huts,spots,data}.json`; take the slug as an argument | P0 |
| `gen_seed.mjs:19` | `unLL` with the Campiglio origin and scale | `region.origin` | P0 |
| `gen_seed.mjs:21–27` | Super G and Chalet Spinale patches, copied from the template | `patches.json` | P0 |
| `gen_seed.mjs:29–32` | `AREA_OF`, `TOWN_AREA`, `SPOT_KIND` | `region.areas` / spot fields | P1 |
| `gen_seed.mjs:35–46,62,66–75` | region row, season rows, slug `campiglio-dolomiti`, trip name and members as literals | generate from `region.json` | P1 |
| `api/index.mjs:8,122` | comments: lift_status from ski.it | comment | later |
| `api/index.mjs:124–147` | `lift_status`: ski.it URLs, ski.it parser, **one global `liveCache`**, `>=20` check, **no area parameter** | `lift_status {area}` → adapter per area, cache per area | P0 |
| `api/index.mjs:149–153` | `regions` action returns no timezone or bbox | add `timezone`, `bbox_*`, `map_version` for the picker | later |
| `api/index.mjs:231` | `create_trip` defaults to region `'campiglio-dolomiti'` | make the region required | later |

## mobile/

*Remote areas (2 Dec 2026):* the app now bundles no area files; it downloads each area on first open and keeps it on the phone. The build-www row below is superseded. See [REMOTE_AREAS.md](REMOTE_AREAS.md).

| File:line | What it is | Read from instead | Sev |
|---|---|---|---|
| `scripts/build-www.mjs:8–24` | copies `index.html` (data inlined), manifest, privacy page and icons; no region files | also copy `regions/<slug>/` for the bundled areas (plan 3.3 item 6) | P0 |
| `capacitor.config.json` | nothing area-specific | — | — |
| `ios/App/App/Info.plist:26,28` | location purpose strings are generic ("the ski map") | — | — |
| `ios/App/App/NavLive.swift:9`, `NavPlugins.swift:89`, `Shared/NavActivity.swift:10`, `SkiTripWatch/SkiTripWatchApp.swift:8` | message-format comments with "Fork left onto 12 Spinale" | comments only | later |
| `ios/App/App/NavPlugins.swift:39` | default voice `en-GB` | app language, not area | keep |

## tests/strava/

| File:line | What it is | Read from instead | Sev |
|---|---|---|---|
| `realdata.mjs:3` | reads `source/data/data.json` | `source/regions/campiglio-dolomiti/data.json` (breaks when the data moves) | P0 |
| `realdata.mjs:5–6,11,17` | `LL` constants; default lift "5 Laghi" | Campiglio fixture | later |
| `realdata.test.mjs:1,8,10` | real Skirama lifts and resort names | Campiglio fixture | later |
| `synth.mjs:7–8` | `xy` / `ll` with the Campiglio origin | fixture (or import from the page) | later |
| `synth.mjs:14–15` | sub-area names "Spinale" and "Pinzolo" (these exercise `RESORT`) | pass the resort map through `init(geo)` once `RESORT` moves | later |
| `synth.mjs:41–43` | clock fixed at UTC+1 ("Italy is UTC+1 in winter") | fixture | later |
| `skiday.test.mjs:15,61–67,92` | title "SkiTrip: Madonna di Campiglio"; times in UTC+1; lat/lon ≈ 46.22 / 10.83 | fixture | later |
| `daylog.test.mjs:16,44` | "5 Laghi"; "12:00 in Campiglio" | fixture | later |
| `geo.check.mjs:30,35,64` | region fixture `campiglio-dolomiti`, `Europe/Rome`; time comment | fixture | later |
| `geo.check.mjs:51–52` | sets `urc_auth`, `urc_ski_auto`, `urc_strava` (global keys) | unchanged if those stay global | later |
| `geo.check.mjs:73,82,87,121` | `LL` constants, start point at the origin | fixture | later |
| `ui.check.mjs:16,25,37` | trip "URC Campiglio 2027", region fixture, geolocation at the origin | fixture | later |
| `ui.check.mjs:68,90,103–107,113,131` | `urc_auth`, `urc_ski_auto`, `urc_strava`, `urc_ski_state`, `urc_ski_days`, `urc_ski_p_*` | update if `urc_ski_state` becomes scoped | later |
| `ui.check.mjs:70,74,112,117` | `window.campiglio.openPlan` | follow S10 | later |
| `ui.check.mjs:126`, `server.test.mjs:144` | expects "SkiTrip: Madonna di Campiglio, 2 runs" | fixture | later |

## Docs (not code, for completeness)

`README.md` (single-area wording throughout) and `docs/APP_STORE.md:45,59,86,109` ("Campiglio Dolomiti" in the store text and reviewer note): later.

---

## Grep check

Run from the repo root. The path list leaves out build outputs and dependencies:

```bash
F="source/app source/pipeline source/test db mobile/scripts mobile/capacitor.config.json mobile/ios/App/App mobile/ios/App/Shared mobile/ios/App/SkiTripLive mobile/ios/App/SkiTripWatch tests/strava .claude/launch.json manifest.webmanifest"
X="--exclude-dir=node_modules --exclude-dir=raw --exclude-dir=public --exclude=index.html --exclude=package-lock.json"
g(){ grep -rnE -I $X "$1" $F; }
```

| # | Grep | Files and lines hit | All in the list? |
|---|---|---|---|
| 1 | `g '46\.2297\|10\.8262\|77030\|111190\|77\.03\|111\.19'` (origin and scale) | template 180, 341, 550 · favs 96 · ui 68 · build.py 6, 7 · export.py 5 · osm_convert.py 4 · perf_verify 13 · nav_harness 93, 97 · gen_seed 19, 38 · 002_seed 4 · geo.check 73, 82, 87, 121 · realdata 5, 6 · synth 7, 8 · ui.check 37 | yes. 341 is a `ROADDEF` point that happens to equal 10.8262 |
| 2 | `g 'Campiglio\|campiglio\|Pinzolo\|Folgarida\|Marilleva\|Daolasa\|Carisolo\|Dimaro\|Commezzadura\|Mavignola\|Spinale\|Grost[eè]\|5 Laghi\|Cinque Laghi\|Pradalago\|Vallesinella\|Patascoss\|Carlo Magno\|Skirama\|Dolomiti\|Trentino\|Brenta\|Tulot\|Super G\|Chalet Fiat\|Val di Sole'` (area and town names) | template 7, 21, 22, 130, 134, 263, 264, 311, 312, 314–321, 333–342, 568, 575, 576, 578, 592, 595, 596, 599, 600, 681, 733, 756, 759, 763, 780, 783, 922, 923 · trip 13–21 · ui 53, 55, 74, 210, 211 · skiday 15, 16, 121 · status 4, 5, 21, 39 · mapfx 6 · favs 13 · nav 8, 18 · plan 198 · static/manifest 4 and root manifest 4 · build.py 20–38, 58–63, 73, 74, 78 · export.py 26–31, 69–73, 81, 84–86 · fix_runs 10, 28 · perf_bench 92, 95 · perf_verify 57, 65, 71, 94, 101, 131, 137, 141, 143 · nav_harness 11, 12, 68, 81, 95, 107 · nav_page 26 · api 231 · gen_seed 23, 26, 29–31, 38, 42–45, 62, 71, 72 · 002_seed (whole file) · NavLive 9 · NavPlugins 89 · NavActivity 10 · SkiTripWatchApp 8 · daylog 16, 44 · geo.check 30, 35, 64, 82 · realdata 11, 17 · realdata.test 1, 10 · server.test 144 · skiday.test 15 · synth 14, 15 · ui.check 16, 25, 70, 74, 112, 117, 126 | yes |
| 3 | `g 'urc_'` | template 146, 539, 769, 770, 784 · favs 11, 18 · nav 23 · plan 7, 13, 14, 71, 73, 76, 77, 107 · status 14 · strava 45, 63, 257 · trip 9 · ui 66, 69 · static/strava-callback 47 · geo.check 51, 52 · ui.check 68, 90, 103–107, 113, 131 | yes (localStorage table plus the file tables) |
| 4 | `g 'ski\.it'` | status 4, 5, 7, 10, 18, 20, 23, 32, 52 · template 134, 156 · mapfx 4 · assemble.py 11 · build.py 18 · api 8, 122, 124 | yes |
| 5 | `g '77030'` | covered by grep 1 | yes |
| 6 | `g '/10\+700\|- *700\)\|H *- *700\|,700,\|700.*\*10'` (heightmap base) | template 171 · export.py 87 · profile_fix 4, 54 | yes |

Extra greps run to catch what the six above would miss. Every hit is in the tables:
- `Europe/|timeZone|tzOff|italyNow|SEASON0|Date\.UTC\((2026|2027)|8\.5\*3600|08:30|romeToday`, which found `ui.js:217` "lifts run from 08:30";
- `open-meteo|nominatim|booking\.com|airbnb\.com|google\.com/maps`;
- `745|3200` (terrain clip);
- `k==='[BRKSP]'|COL\.[BRKSP]|\{B:|noblack|Blue|Red|Black` (difficulty kinds);
- lift, hut and spot names used in logic, which found `plan.js:281` "Lunch at Graffer", the `template.html:595–596` links and the `build.py:46/48/118` patches;
- `localStorage|sessionStorage|caches\.open|UserDefaults` for non-`urc_` storage, which found only the `sw.js` cache and the Swift `NavState` (not area-bound).

**Result:** for the Campiglio origin, the area names, `urc_` keys, `ski.it`, `77030` and the 700 base, every hit in the scanned paths is in this list.
