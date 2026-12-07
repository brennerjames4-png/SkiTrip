# Obertauern: status (Area Builder F, 7 Dec 2026)

Branch `area/obertauern` (from `release/areas-austria-italy` b47d91e), worktree `.worktrees/area-obertauern`. Area stays `hidden: true`. Live adapter is on `aust/shared`, commit `cb96193`.

## Built
- `region.json`, `build.json`, `patches.json`, `build.py` (CHAIN for the Zehnerkar gondola, full-planet Overpass list), `prep_research.py` (gap fills), built files (`data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `huts.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json`), validation report in `NOTES.md`.
- Counts (after Round 2): runs 78 official (76 matched; 268 pieces; 19a removed, 3g not in OSM), lifts 26 official (25 drawn; lift 19 is a magic carpet), huts 19 of 21 on the map (Gnadenalm not drawn, Schaidberg Stubn no position), spots 21 of 32 on the map, buses 2 lines (280 with 36 stops, VS with 10), 24 bus + 7 walk links, 8 lifts with `lift_access`.
- Size measured: 73.3 km of piste drawn (69.1 km named) against the ~100 km claim. Data files about 423 KB (data 70, hm 76, osm_towns 60, forest 38, run_facts 80, slope 63).
- `run_facts.json` + `slope.json` on BEV ALS-DGM (268 runs, 0 GLO-30 cells). Avalanche proved by polygon: `at-05` `AT-05-04` + `AT-05-02` (`checks/avalanche_proof.py`, `.txt`).
- Live adapter (`aust/shared` cb96193): parser, adapter, real fixture, test (5 pass). `region.json` `live` points at it.
- `db/seed_obertauern.sql` (41 places, re-runnable, not applied). `checks/skiday_lap.mjs` PASS. `NOTES.md` complete (sources, decisions, checklist, gaps).

## Round 2 (done, 7 Dec 2026)
- Screenshots (iPhone size, looked at): overview, run card, hut card, Day Planner with a made plan, Advanced Plus brief with the AT-05 fixture; 3 kept in `docs/areas-austria-italy/screens/obertauern/`. Camera fixed (r 7500, rPhone 15000).
- Colours: 0 official green runs (no novice-to-blue issue); 17 of 77 official runs have an OSM piece of another colour, 6 mostly (2a, 2d, 3e, 4d, 10a, 14b). Official colour is drawn everywhere.
- Route check: 476 of 476 routes found (home to and from all 180 places, every lift both ends both ways, Tauernrunde both directions 80 / 119 min, bus links at 17:00), no islands. Fixes: Gnadenalm hut not drawn, dead-end village ski route and run 19a removed (`patches.json`).
- Tests: `tests/areas/obertauern.test.mjs` (8 pass); full suite 204 pass / 7 fail = 4 known DB + 3 pending generated `db/api` copies (pass after `node db/sync_conditions.mjs` and `node db/sync_wx.mjs`, verified and reverted); `skiday_lap.mjs` PASS.

## Round 3 fixes (done, 7 Dec 2026)
- D1: Pernerlift (lift 17) closes 12:00 (research file, rebuilt `data.json` `cl`); geometry unchanged. 476 of 476 routes at 11:30 Vienna (0 warnings, circuit 80 / 119 unchanged); after 12:00 the 6 Pernerlift-dependent routes show the "no open way" note and Grünwaldkopf is routed by Gamsleiten 1.
- D2: all 26 lifts `confirm` with `confirm_fields` base_m, top_m, closes (altitudes: aggregator; hours: one general rule); built rows `u: ['alt','hrs']`.
- D3: "2027" typo in `research/transport.json` fixed (2026 pre-season sheet).
- D5: bus first/last include school-day-only (S) and 19 Dec-only runs (01, 03); no per-time flags in the file, so documented in NOTES, not filtered.
- D8: counter-clockwise 119 min is real (one-way lifts: ski down, ride other lifts); documented in NOTES.
- Colours 2a, 2d, 3e, 4d: PDF not in the repo, stay official + `confirm`.
- `checks/route_check.py` default clock corrected to a true 11:30 Vienna (Round 2 default was 12:30).
- Not changed: VERIFY.md (the Verifier owns it); still open: D4 (save the PDF), D6, D7.

## Left (exact next steps)
1. Resolve the 6 majority colour disagreements (re-read the panorama PDF at 2a, 2d, 3e, 4d, 10a, 14b or ask the operator).
2. The one uphill-drawn run ("Gruenwaldkopf piste") in `run_facts.json`: check the OSM way direction.
3. Not exercised in the browser: route/walk/follow shots, My places, plans, "No blacks"/"Easiest" modes, iOS/offline (Round 3 or the Verifier).
4. Re-run after any OSM refresh: `<venv>/bin/python source/regions/obertauern/prep_research.py --apply`, then `build.py`, then `run_facts.py obertauern` and `slope_grid.py obertauern`; to re-shoot: `<venv>/bin/python source/pipeline/assemble.py` (then `git checkout source/app/index.html`), `THREE_JS=<mobile/node_modules/three/build/three.min.js> QUERY='?region=obertauern&dev=1&cond=obertauern-calm' OUT=source/shots/obertauern ... shot.py mobile ...` with the fixture copied into `source/shots/obertauern/_site/tests/conditions/fixtures/`.

## Shared-code requests (for the Lead; none made in this branch)
- `db/api/index.mjs`: a `LIVE` read entry for `obertauern`, like the other areas (not part of the adapter commit, per the brief): `'obertauern': { minItems: 20, read: async () => LiveParsers.obertauern(await getText('https://www.obertauern.com/en/winter/lift-systems.html')) }` (same shape as the `ischgl-samnaun` entry), 10-minute cache; then `node db/sync_live_parsers.mjs` (the `tests/live/live.test.mjs` copy-is-current check fails until it runs; the other 9 pass).
- Bus links carry no time of day (at 17:00 the router offers the Village Shuttle, last run 15:16): a shared-code limitation, not fixed here.
- `regionkit/places.py:132` and `build_region.py:228-233` guards were not hit.
- Joint Check: run `node db/sync_conditions.mjs` and `node db/sync_wx.mjs` (3 tests fail until then) as well as `db/sync_live_parsers.mjs`.

## Owner questions (recommendation first)
1. A1 live status from obertauern.com every 10 min: yes (no restriction found; optional courtesy mail to the tourist office). Also confirm what the 1.gif / 0.gif icons mean on a day when lifts differ.
2. Avalanche: both `AT-05-04` and `AT-05-02` listed (Schaidberg/Gamskar end stations and 7% of run nodes lie in AT-05-02): accept.
3. Run labels "<lift> piste" in place of names the operator does not publish: accept, or give names.
4. Sector split and names (own, by map position): accept.
5. BEV attribution wording (A6) and trip price 140 +/- 40 EUR (confirm, thin sample).
6. Village Shuttle last run 15:16 (before lifts close): confirm with the operator; 19 Apr to 2 May partial operation (lifts not named).
