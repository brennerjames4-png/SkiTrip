# Skicircus Saalbach Hinterglemm Leogang Fieberbrunn: status

Research: see `research/pack/NOTES.md`, `research/pack/VERIFY.md`, `research/pack/VERIFY-selfcheck.md` and the 3 Dec follow-up
(`research/pack/VERIFY-followup.md`, `research/pack/ski-app-new-areas-research-followup-handback.md`).

## Builder (Area Builder, card F), 3 Dec 2026

Branch `area/skicircus-build`, worktree `.worktrees/build-skicircus` (cut from `local/new-area-packs` d4fddc7, with
`local/unconfirmed-marker` merged in). Local only: nothing pushed, no PR, Neon untouched, no SQL run, nobody contacted.
Details, decisions and gaps in `NOTES.md`.

- **Built** `region.json` (hidden; Europe/Vienna; 5 season areas = the 5 sub-areas, Fieberbrunn from 4 Dec; weather at
  Schattberg West; 2 `gpsExclude` boxes; 4 trip-finder cards; `showUnconfirmed`; **no `live` key**), `build.json` (50 m grid,
  151,548 nodes, fastLoad, 6 village boxes from the OSM building clusters, 7 town labels + 1 place label), `patches.json`
  (93 out-of-scope pistes: Buchensteinwand / Hochfilzen and Schmittenhöhe; 1 rename, 1 name patch) and `build.py` (run numbers
  from OSM names, ski-circuit relations, "Run N" / "Ski route N" display names). Research edits by `prep_research.py`,
  recorded in each file's `builder_edits` with old values kept; `confirm` never touched.
- **Result:** 69 of 70 lifts drawn (L13 Kinderland not in OSM); 121 of 128 stations within ±15 m, 0 reversed, 6 flat lifts
  where terrain and official heights agree. 151 of 156 official runs matched (133 runs + 18 ski routes; 490 run pieces);
  missing 103, 104, 11a, 214, 40b. 71 huts (27 après), 51 town spots, 1 walk link, 0 bus links, 4,120 OSM buildings, 21 roads.
  Validation: no course has a run number; Schneekristall indicative only (NOTES, Validation runs).
- **Numbered runs without names** show as "Run 162" / "Ski route 103d" (name written by `build.py`, no separate number, so the
  card does not read "162 · Run 162"). No name invented, no OSM local name used.
- **Zone A** (Schattberg, runs 1–15): split into Saalbach (13) and Hinterglemm (9) by the side each OSM line ends on, recorded
  as map-derived in `sub_area_basis` (`checks/zone_a.txt`); 11a not on the map, stays "Zone A".
- **Routing fix:** E1 Reckmoos Nord I marked `rideDown` (the official Tyrol Circuit rides E1 down to E2); without it nothing
  routed from the Fieberbrunn side. All 42 town pairs now route except the 6 from Viehhofen (practice lift only, bus not routed).
- **Data sizes (published):** 1,533,073 bytes in 10 files, largest `osm_towns.json` 669 KB.
- **Checks:** `checks/shots.py` desktop 1280 × 800 and phone 375 × 812 (42 shots in `source/shots/skicircus-saalbach/`, clock
  Fri 15 Jan 2027 11:30): three views, Saalbach → Westgipfelhütte 45 min → Hinterglemm (quickest 1 h 19, easiest 1 h 21),
  Fieberbrunn → AsitzBräu 45 min → Leogang (2 h 54, 13 lifts), a ride (Schattberg X-press I), two hut cards (Hecherhütte with
  "The pin is approximate"), two lift cards (Reiterkogel II with "estimate" and "unconfirmed" tags), a run card, 8 town views.
  No page errors; console lines are GPU notices and the harness's blocked outside request. `checks/skiday_lap.mjs` PASS. The
  `navigator.webdriver` guard is untouched and not stubbed; the ride ran only in Playwright.
- **Published locally** with `publish.py`: `regions/skicircus-saalbach/` (10 files), `regions/catalogue.json` (only a new
  hidden `skicircus-saalbach` entry; the five live entries and `_stub` byte-identical), root `index.html` and
  `source/app/index.html`, `db/migrations/009_region_catalogue_seed.sql` regenerated (006 unchanged; nothing applied).

### Section 2 checklist

Map and terrain
- [x] 3D terrain, Overview / Walk / Follow (`*-overview`, `*-walk`, `*-follow`, `*-over2`).
- [x] Runs from OSM checked against the official list: 151 of 156 with official number and colour (the Skicircus publishes no
  run names, lengths or drops, so names are "Run N" and lengths are measured on the map, ≈).
- [ ] **Lifts: not fully ticked.** Type, hours and season on all 69 drawn lifts and direction checked
  (`checks/lift_direction.txt`), but altitudes and ride times come from skiresort.com (an aggregator, not the operator), five
  lifts use terrain heights, and L13 is not drawn (not in OSM).
- [x] Run cards, arrows, route focus, poles, trees, cabins: shared code; seen in `*-route`, `*-run`, `*-ride`.
- [x] Real local sun: Europe/Vienna.

Towns
- [x] OSM buildings and streets for every village in scope: 6 boxes (build report table); shots of 8 town labels.
- [x] Procedural chalets only where OSM has none: none needed inside the boxes.
- [ ] **Roads, bus links, walk edges: not ticked.** 21 main roads from OSM and 1 walk link (Asitzbahn I – Steinbergbahn I), but
  no bus links: the research has no stop coordinates and almost no 2026/27 stop times (NOTES Decisions 10). Viehhofen has no
  way out on the map.

Places
- [x] Huts and après: 71 (27 après). 6 of the 8 huts without coordinates placed from OSM, 2 left off; Ellmaualm and Wieseralm
  moved from village points to OSM at their published height (NOTES Decisions 8).
- [x] Town spots: 51 in their own layer.
- [x] Google Maps / Go here / Add as stop / Start here / Save place: shared card code (`*-hut`, `*-lift`).

Routing and live data
- [x] Quickest / easiest, multi-stop with stay times, lift hours (`*-route`, `*-route-easy`, `*-route-east`). Season dates per
  sub-area. A pre-season route was not run here.
- [ ] **Live lift and slope status: not ticked.** No `status.js` adapter; the operator's terms are unclear and the owner has not
  decided, so `live` is off.
- [x] Weather chip: Schattberg West (shows "--°" in shots because the harness blocks Open-Meteo).

Everything else
- [x] Ski days: `node source/regions/skicircus-saalbach/checks/skiday_lap.mjs` PASS (A2, 40 min at SkyRest, Run 2, A5, Run 1).
- [x] GPS area box: the grid minus 2 `gpsExclude` boxes (Buchensteinwand / Hochfilzen, Schmittenhöhe); their 93 pistes removed.
- [x] My places, après check, route home: shared code.
- [ ] **Plans, reservations and pins in the trip DB: not ticked.** The brief keeps me out of `db/` beyond publish.py and out of
  SQL; no places seed written or applied.
- [x] Trip finder: 4 `bookingTowns` cards with the level split from the map (search links not tested).
- [x] Offline / remote areas: published to `regions/skicircus-saalbach/`, listed hidden in the catalogue. The phone bundle path
  (`mobile/`) was not run.
- [ ] **Validation runs: not ticked.** None of the three courses has a run number or (except the Schneekristall) official
  figures, so none could be tested; the Schneekristall comparison is indicative only.

### Requests for the Lead (shared code; not done here)

1. **`template.html` `runName`**: name a numbered run with no name "Run <no>" (and keep it in search, route steps, the ride list
   and spoken directions), so `build.py` can stop writing names and keep `no`.
2. **`regionkit/pistes.py`**: handle an official row with `name: null` (it fails on `o['name']` today; `build.py` passes a copy
   with display names).
3. **Run number from the OSM name and `piste:name`** in `regionkit/pistes.py` (`build.py` does it today, as SkiWelt's does).
4. **Ski-circuit route relations** (The Challenge, *-Runde) should not hand their name and ref to member ways (`build.py` strips
   them today).
5. **`pack2app.py`**: convert the pack's `ski_routes` into runs (`prep_research.py` adds them today).
6. **`status.js` adapter** for the Skicircus, once the owner has decided on the terms. `live` is off until then.
7. **Walk links between lift bottoms without a bus stop**, and bus links from stop names when coordinates arrive
   (`regionkit/places.py`).
8. **shot.py viewport option** (`VIEW=375x812`): `checks/shot_at.py` patches the size in memory today.
