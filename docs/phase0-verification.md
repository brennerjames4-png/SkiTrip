# Phase 0 verification: Campiglio before and after the multi-area refactor

Branch `phase0/multi-area`. **Before** = the published site at `ff79c91` (main). **After** = this branch, built with
`python3 source/pipeline/publish.py`. Run on 1 Dec 2026 on the owner's Mac (Apple silicon), Chromium 147 (Playwright cache
`chromium-1217`). Nothing was deployed, and no SQL was run on Neon.

## Result

| Check (plan section 3, "Phase 0 done when") | Before | After | Same? |
|---|---|---|---|
| Screenshots, 7 scenes × desktop + iPhone (14 shots) | baseline, taken twice | taken twice | **Yes**: every difference is within run-to-run noise (below) |
| Behaviour fingerprint (90 routes, seasons, lift open days, run lengths, places, menus, help text) | `fingerprint.mjs` | `fingerprint.mjs` | **Yes**, apart from 2 expected differences (below) |
| `source/test/nav_harness.cjs` | ALL OK (11 checks) | ALL OK (11 checks) | **Yes**: output identical except a random session id |
| `tests/strava` `npm test`: detection, real-data and day-log tests | 16 / 16 pass | 16 / 16 pass | **Yes** |
| `tests/strava` UI check (headless iPhone, mocked API) | passed | passed | **Yes** |
| `tests/strava` server test (trip API Strava actions, local Postgres) | 1 / 15 pass | 1 / 15 pass | **Yes**: the same 14 fail on `main` too, because `db/api/index.mjs` at `ff79c91` has no Strava actions ("Unknown action"; Strava is parked on another branch) |
| `perf_bench.mjs` (iPhone viewport, 4× CPU throttle, 3 runs each) | see below | see below | **No worse** |
| Live status: today's real ski.it tables parsed and matched | 169 rows, 52 lifts, 140 runs | 169 rows, 52 lifts, 140 runs | **Yes**: identical matches, opening hours and counts |
| `db/gen_seed.mjs` → `002_seed.sql` | — | regenerated from the region folder | **Yes**: byte for byte |
| Stub second area loads with no console errors | — | `source/test/area_switch.mjs` | **Pass** (17 / 17 checks) |
| Switching back to Campiglio keeps My places, gear, plans | — | `source/test/area_switch.mjs` | **Pass** |

## Screenshots

`source/test/phase0_shots.py` (scenes: overview, walk, follow, route Madonna di Campiglio → stop at Chalet Fiat Spinale
→ top of Grostè 1 express, Rifugio Graffer card, Madonna di Campiglio streets, Spinale Express card), clock faked to
15 Jan 2027 12:30 (`FAKE=1800012600000`), `SEED=1`, other hosts blocked. Compared with `source/test/pdiff.py`
(a pixel "differs" when any channel changes by more than 24).

| Shot | Before A vs before B (noise) | Before A vs after | Before B vs after |
|---|---|---|---|
| desktop-overview | 0 | 0 | 0 |
| desktop-walk | 0.002 % | 0.002 % | 0 |
| desktop-follow | 0.004 % | 0.003 % | 0.002 % |
| desktop-route | 0 | 0 | 0 |
| desktop-hut | 0 | 0.083 % | 0.083 % |
| desktop-town | 0.111 % | 0.111 % | 0 |
| desktop-lift | 0 | 0 | 0 |
| mobile-overview | 0 | 0 | 0 |
| mobile-walk | 0 | 0 | 0 (max channel change 16) |
| mobile-follow | 0 | 0 | 0 |
| mobile-route | 0 | 0 | 0 |
| mobile-hut | 0 | 0 | 0 |
| mobile-town | 0 | 0 | 0 |
| mobile-lift | 0.001 % | 0.001 % | 0 |

Every overview and route shot is pixel-identical. The differences:

- **walk, follow, lift (≤ 0.004 %)**: the other skiers and the lift cabins keep moving between frames, so they sit in
  slightly different places in every run. Before A vs before B shows the same.
- **desktop-town (0.111 %)** and **desktop-hut (0.083 %)**: a map label lands one pixel to the side in some runs (the label
  layout runs during the fly-in). It happens with the old build too: a third baseline run (before C) shows exactly the same
  0.083 % hut shift against before A, and before C vs after is 0.001 %. desktop-town after matches before B exactly.

## Behaviour fingerprint

`source/test/fingerprint.mjs` on both builds, same fake clock. Identical: all 90 route texts (5 routes × days 0, 1, 6, 12,
55, 135 × Quickest / No blacks / Easiest: steps, times, closed lifts, warnings), the 142 day labels, every lift's open days
(day −4 to 145, Grostè's early two days included), season windows, run lengths (official and modelled), run stats, sun
windows, the routing graph (6,387 vertices, 14,904 edges), all 264 places in the route menus, roads, town spots, hut patches, the
day / time / ski-a-run menus, the header and the help text.

Expected differences:

1. **Run keys** now read `area|number#name` (e.g. `Folgarida|27#biancaneve`). They group the run pieces exactly as before
   (115 groups, same members), so run lengths and the search list are unchanged.
2. **Time zone outside the season.** On 24 Oct 2026 the old hard-coded offset said UTC+1; `Intl` with `Europe/Rome` says
   UTC+2, which is correct (summer time ends 25 Oct). Inside the season (21 Nov–11 Apr, and the 28 Mar 2027 switch) both agree.

## Performance (`perf_bench.mjs`, median of 3 runs)

The baseline was run twice (before, then before2 after the after runs) to show drift.

| Scenario | Metric | Before | Before (re-run) | After |
|---|---|---|---|---|
| load | map ready (ms, 4× CPU throttle) | 2454 | 2462 | **2443** |
| load | first contentful paint (ms) | 76 | 88 | 88 |
| load | DOMContentLoaded (ms) | 2670 | 2666 | 2596 |
| load | bytes (local server, uncompressed) | 964,169 | 964,169 | 993,423 |
| idle 10 s | frames | 0 | 0 | 0 |
| gesture | fps / JS ms per s | 16.7 / 27 | 16.8 / 27 | 16.7 / 26 |
| gesture | draw calls / triangles (k) | 38 / 1219 | 38 / 1219 | 38 / 1219 |
| ski (Follow) | fps / JS ms per s | 60 / 116 | 60.1 / 108 | 60 / 114 |
| ski (Follow) | draw calls / triangles (k) | 75 / 3558 | 75 / 3558 | 75 / 3558 |
| back to idle | frames in 8 s | 2 | 2 | 2 |

Fetching the area's files costs nothing measurable: the shell is 355 KB instead of 912 KB, and its three data files load
in parallel while three.js downloads. The default area is therefore not preloaded or inlined. Bytes are 29 KB higher
because the page also carries the region index (both areas' `region.json`), and `hm.txt` and the JSON files arrive as
separate requests.

## Stub area and switching

`source/test/area_switch.mjs`, iPhone viewport, starting from the old global keys of an existing Campiglio user:

- old `urc_me`, `urc_favs`, `urc_dwell`, `urc_wx`, `urc_ski_state` moved to `…:campiglio-dolomiti`; global keys
  (`urc_gear`, `urc_units`, `urc_plan_cache`, `urc_group`, `urc_ski_days`) untouched; Home and the saved position still there
- only Campiglio's files are fetched; the picker (Map › All ski areas, `?dev=1`) lists both areas and its search filters
- picking the stub reloads with `?region=_stub`, fetches only `_stub/` files, shows its own (empty) My places, keeps the gear,
  routes on it ("green runs only", ride Stub Express), and is remembered on the next plain load
- back on Campiglio: My places, gear, the plan cache, the saved position and the ski days are all still there
- an unknown `?region=` falls back to Campiglio; no console errors anywhere

## How to repeat

```bash
(cd mobile && npm install) && (cd tests/strava && npm install)          # three.js, Playwright
python3 -m venv source/.venv && source/.venv/bin/pip install playwright==1.59.0 numpy pillow   # matches chromium-1217
python3 source/pipeline/publish.py
python3 source/test/phase0_shots.py after && source/.venv/bin/python source/test/pdiff.py source/shots/before source/shots/after
node source/test/fingerprint.mjs . /tmp/fp_after.json        # and the same on a copy of the old site, then diff
node source/test/area_switch.mjs .
python3 -m http.server 8773 --bind 127.0.0.1 &  NODE_PATH=tests/strava/node_modules node source/test/nav_harness.cjs
python3 -m http.server 8774 --bind 127.0.0.1 &  (cd tests/strava && BASE=http://127.0.0.1:8774/ npm test)
python3 -m http.server 8772 --bind 127.0.0.1 &  PW=$PWD/tests/strava/node_modules/playwright-core/index.mjs node source/pipeline/perf_bench.mjs after
```

## Shared changes for new areas (2 Dec 2026, branch `phase1/pipeline`)

Changes: forest from `forest.txt` (ESA WorldCover) when an area has one; per-lift `season {from, to}`; live-status
adapters and trip API sources for Livigno (skipasslivigno.com), Ski Arlberg (skiarlberg.at tables) and Tignes–Val d'Isère
(Lumiplan Lumiplay, tignes.net fallback), parsers shared in `source/app/live_parsers.js`; one retry for a failed area-file
request. **Before** = `phase1/pipeline` at `eb2be43`; **after** = the same with these commits, both built with `publish.py`.

| Check | Before | After | Same? |
|---|---|---|---|
| Campiglio screenshots (14) | taken twice (A, B) | taken once | **Yes**: overview, route and walk identical; the rest within the run-to-run noise A vs B shows (moving skiers and cabins, the 1 px hut / town label shift) |
| Behaviour fingerprint (90 routes, seasons, lift days, run lengths, places, menus, help text) | `fingerprint.mjs` | `fingerprint.mjs` | **Yes**: identical, no differences at all |
| `nav_harness.cjs` | ALL OK | ALL OK | **Yes** (a first baseline run failed once on a dropped request for the area files in the geolocation page; re-run ALL OK; that is why the loader now retries once) |
| `tests/strava` | 16/16, UI check passed, server 1/15 | 16/16, UI check passed, server 1/15 | **Yes** (server: no Strava actions on this branch's API, as on main) |
| `area_switch.mjs` (stub ↔ Campiglio, storage kept) | — | 17/17 | Pass |
| `tests/live/live.test.mjs` (new) | — | 7/7 | Pass: parsers on the researchers' saved samples (Livigno 32 lifts, 21 open, hours from every card; Arlberg 85 lifts + 205 runs by id, 55 ski routes, 1 Unknown; Lumiplay 341 items, 69 open/planned; tignes.net names and statuses); the API copy of the parsers is current; `lift_status` per area with mocked sources, 10-minute cache, failed reads not retried within 10 minutes, Tignes fallback, unknown area 404 |

New areas in the browser (checked with the saved Livigno sample and the stub; no console errors):
- Livigno: the saved skipasslivigno rows match 31 of 32 lifts by number (the Olympic Park chair, lift 26, is not on the map yet); 155 run pieces get a status from the lifts that serve them (66 of 74 named runs open with 21 lifts open); run cards say "Lift open" / "Lifts closed"; the help text credits Skipass Livigno; lift cards show their own season (e.g. "season 5 Dec–2 May"). The valley floor and the town are now clear of trees, and the forest sits on the slopes where WorldCover has it.
- Livigno has no green runs or ski routes in its data, so its legend is unchanged. The stub (one `G`, one `U`) shows Green and Ski route in the legend and the ski-a-run menu, draws the ski route dashed, and Easiest and No blacks both take the green run ("green runs only").
