# SkiWelt Wilder Kaiser – Brixental: status

Research: see `research/pack/STATUS.md` (session 4, 3 Dec 2026: done, with gaps) and `research/pack/VERIFY.md`.

## Builder (Area Builder, card F), 3 Dec 2026

Branch `area/skiwelt-build`, worktree `.worktrees/build-skiwelt` (cut from `local/new-area-packs` d4fddc7). Local only: nothing
pushed, no PR, Neon untouched, no SQL run, nobody contacted. Details, decisions and gaps in `NOTES.md`.

- **Built** `region.json` (hidden; 6 season areas = the 6 research sub-areas with their 2026/27 dates, weather at the Hohe
  Salve, 6 `gpsExclude` boxes, 6 trip-finder cards, **no `live` key**), `build.json` (50 m grid, 178,400 nodes, fastLoad,
  10 village boxes from the OSM building clusters, 11 town labels), `patches.json` (251 out-of-scope pistes: KitzSki, Ski Juwel,
  Schwoich) and `build.py` (area-local wrapper: run number from the OSM name, shared run numbers). Research edits by
  `scope.py` and `prep_research.py`, recorded in each file's `builder_edits` with the old values kept.
- **Result:** 70 of 80 in-scope lifts drawn (the 10 missing are magic carpets / conveyors and Mühlbichl, none in OSM); lift
  altitudes from the terrain except 30 Salvistabahn (2 of 2 stations within ±15 m); 1 lift turned against its OSM way. 146 of
  224 official runs matched (460 run pieces); 62 of 82 shared-number OSM ways placed on a row. Validation: Kandleralm −2.4 %,
  Windau +6.1 %, Ki-West +1.0 % on length; two official drops do not fit the terrain (NOTES, Validation runs). 71 huts (12
  après), 59 town spots, 0 links (no bus or walk links, NOTES Decisions 8), 6,981 OSM buildings, 89 roads.
- **Data sizes (published):** 2,125,425 bytes in 10 files, largest `osm_towns.json` 1,067 KB.
- **Checks:** `checks/shots.py` desktop 1280 × 800 and iPhone 375 × 812 (44 shots in `source/shots/skiwelt/`): three views, a
  route with a stop (Söll → Gipfelrestaurant Hohe Salve 45 min → Ellmau, quickest 1 h 54, 6 lifts; easiest 2 h 19, 8 lifts),
  Westendorf → Berggasthaus Kandleralm → Hopfgarten (1 h 48, 5 lifts), a ride (8er Gondelbahn Hohe Salve), two hut cards, a
  lift card, 11 towns. No page errors; the only console lines are GPU notices and the harness's blocked weather call.
  `checks/skiday_lap.mjs` PASS. The `navigator.webdriver` guard is untouched and not stubbed; the ride ran only in Playwright.
- **Published locally** with `publish.py`: `regions/skiwelt/` (10 files), `regions/catalogue.json` (only a new hidden
  `skiwelt` entry), root `index.html` and `source/app/index.html`, `db/migrations/009_region_catalogue_seed.sql` regenerated
  (006 unchanged; nothing applied).
- **Diff scope:** `git diff d4fddc7..HEAD` touches only `source/regions/skiwelt/`, `regions/skiwelt/`, the catalogue, the two
  index.html files and the 009 seed. `git diff origin/main...HEAD -- regions/ source/regions/` also lists the Skicircus and
  Portes du Soleil research folders: they came with this branch's base (`local/new-area-packs`), not from the Builder.

### Section 2 checklist

Map and terrain
- [x] 3D terrain, Overview / Walk / Follow (`*-overview`, `*-walk`, `*-follow`, `*-over2`).
- [x] Runs from OSM checked against the official list: 146 of 224 with official name, number and colour; lengths official where
  published, else measured on the map (≈). Shared run numbers placed by name and colour (`checks/run_assign.txt`).
- [ ] **Lifts: not fully ticked.** Type, hours and season on all 70 drawn lifts, but base / top altitude comes from the terrain
  for 69 (only 30 Salvistabahn publishes them) and every ride time is estimated: the feed has neither. Direction by terrain,
  checked against the feed's drops and start points (`checks/lift_direction.txt`); six flat lifts are "direction to check on
  the official map".
- [x] Run cards, arrows, route focus, poles, trees, cabins: shared code; seen in `*-route`, `*-hut`, `*-ride`.
- [x] Real local sun: Europe/Vienna.

Towns
- [x] OSM buildings and streets for every village in scope: 10 boxes (build report table); shots of 11 town labels.
- [x] Procedural chalets only where OSM has none: none needed inside the boxes.
- [ ] **Roads, bus links, walk edges: not ticked.** 89 main roads from OSM, but no bus or walk links (NOTES Decisions 8):
  the research has no timed lift stops apart from Brixen's, and OSM stop names do not match the folders'.

Places
- [x] Huts and après: 71 (12 après) on the map (hours, phone, notes, après flag; elevation from the terrain). Das Brixx and Westalp not
  placed (no position anywhere).
- [x] Town spots: 59 in their own layer.
- [x] Google Maps / Go here / Add as stop / Start here / Save place: shared card code (`*-hut`, `*-lift`).

Routing and live data
- [x] Quickest / easiest, multi-stop with stay times, lift hours (`*-route`, `*-route-easy`, `*-route-west`). Season dates per
  sub-area (Ellmau / Going 3 Dec – 4 Apr, the rest 5 Dec – 29 Mar). A pre-season route was not run here.
- [ ] **Live lift and slope status: not ticked.** No `status.js` adapter for skiwelt.at's feed, and the owner has not decided on its
  terms (once a day at most, operator permission first), so `live` is off (no `live` key in `region.json`).
- [x] Weather chip: Hohe Salve summit (shows "--°" in shots because the harness blocks Open-Meteo).

Everything else
- [x] Ski days: `node source/regions/skiwelt/checks/skiday_lap.mjs` PASS (Almbahn, 40 min at Panorama restaurant Kaiserlounge,
  96b Kaiserexpress, Kaiserexpress chair, 98 Almbahn: 2 lifts, 2 runs, 1 stop).
- [x] GPS area box: the area's own grid minus 6 `gpsExclude` boxes (KitzSki, Ski Juwel and Schwoich ground inside the box);
  nothing out of scope drawn inside it (251 OSM pistes removed; out-of-scope lifts are not on the official list, so not drawn).
- [x] My places, après check, route home: shared code.
- [ ] **Plans, reservations and pins in the trip DB: not ticked.** The brief keeps me out of `db/` and SQL; no places seed was
  written or applied.
- [x] Trip finder: 6 `bookingTowns` cards (one per sub-area) with the level split, description and Booking.com / Airbnb links
  (search links not tested).
- [x] Offline / remote areas: published to `regions/skiwelt/`, listed hidden in the catalogue. The phone bundle path (`mobile/`)
  was not run.

### Requests for the Lead (shared code; not done here)

1. **`status.js` adapter for skiwelt.at's feed**, once the owner has decided on its terms (once a day at most, operator
   permission first). `live` is off until then.
2. **Run number from the OSM name** in `regionkit/pistes.py` (SkiWelt writes "24a Schernthannabfahrt" with no ref): `build.py`
   does it today.
3. **Shared run numbers** in `regionkit/pistes.py` `build_runs`: one row per number today, so the last row's name wins. The
   workaround is `prep_research.py` `assign_runs` + `build.py`. The app's run card has the same limit (`mapfx.js` `RUN_OFF` keys
   by area + number): a run with a shared number whose name differs from the last row shows the map length (≈).
4. **`pack2app.py`**: keep the feed's start point and `drop_m` per lift in a field the pipeline can use for direction checks
   (`checks/lift_direction.py` reads the pack today).
5. **Walk links between lift bottoms without a bus stop**: `regionkit/places.py` `links` only walk-links lift-access stops.
6. **shot.py viewport option** (`VIEW=375x812`): `checks/shot_at.py` patches the size in memory today.
7. **The shared "unconfirmed" marker** (the Lead's own work): confirm counts are in NOTES.md, Known gaps.
