# Obertauern: status (Area Builder F, 7 Dec 2026)

Branch `area/obertauern` (from `release/areas-austria-italy` b47d91e), worktree `.worktrees/area-obertauern`. Area stays `hidden: true`. Live adapter is on `aust/shared`, commit `cb96193`.

## Built
- `region.json`, `build.json`, `patches.json`, `build.py` (CHAIN for the Zehnerkar gondola, full-planet Overpass list), `prep_research.py` (gap fills), built files (`data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `huts.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json`), validation report in `NOTES.md`.
- Counts: runs 78 official (77 matched; 271 pieces), lifts 26 official (25 drawn; lift 19 is a magic carpet), huts 20 of 21 on the map, spots 21 of 32 on the map, buses 2 lines (280 with 36 stops, VS with 10), 24 bus + 7 walk links, 8 lifts with `lift_access`.
- Size measured: 73.3 km of piste drawn (69.1 km named) against the ~100 km claim. Data files about 423 KB (data 70, hm 76, osm_towns 60, forest 38, run_facts 80, slope 63).
- `run_facts.json` + `slope.json` on BEV ALS-DGM (271 runs, 0 GLO-30 cells). Avalanche proved by polygon: `at-05` `AT-05-04` + `AT-05-02` (`checks/avalanche_proof.py`, `.txt`).
- Live adapter (`aust/shared` cb96193): parser, adapter, real fixture, test (5 pass). `region.json` `live` points at it.
- `db/seed_obertauern.sql` (42 places, re-runnable, not applied). `checks/skiday_lap.mjs` PASS. `NOTES.md` complete (sources, decisions, checklist, gaps).

## Left (exact next steps)
1. Screenshots at iPhone size (overview, run card, hut card, Day Planner, Advanced Plus brief): the test page `source/app/index.html` has no catalogue entry for the area, so `?region=obertauern` shows Campiglio. After the Lead adds the catalogue row / re-assembles (outside this branch): `THREE_JS=<mobile/node_modules/three/build/three.min.js> QUERY='?region=obertauern' OUT=source/shots/obertauern SEED=1 FAKE=1799917200000 <venv>/bin/python source/pipeline/shot.py mobile wait:3000 name:overview shot`, then keep 2-3 PNGs under `docs/areas-austria-italy/screens/obertauern/`.
2. Resolve the 35 colour disagreements (map re-read or operator) and the one uphill-drawn run (Gruenwaldkopf piste).
3. Re-run after any OSM refresh: `<venv>/bin/python source/regions/obertauern/prep_research.py --apply` then `<venv>/bin/python source/regions/obertauern/build.py`, then `run_facts.py obertauern` and `slope_grid.py obertauern`.
4. Area tests under `tests/areas`: none written (the Verifier's job per the plan); `tests/conditions/foundation.test.mjs` untouched.

## Shared-code requests (for the Lead; none made in this branch)
- `db/api/index.mjs`: a `LIVE` read entry for `obertauern`, like the other areas (not part of the adapter commit, per the brief): `'obertauern': { minItems: 20, read: async () => LiveParsers.obertauern(await getText('https://www.obertauern.com/en/winter/lift-systems.html')) }` (same shape as the `ischgl-samnaun` entry), 10-minute cache; then `node db/sync_live_parsers.mjs` (the `tests/live/live.test.mjs` copy-is-current check fails until it runs; the other 9 pass).
- `regionkit/places.py:132` and `build_region.py:228-233` guards were not hit.

## Owner questions (recommendation first)
1. A1 live status from obertauern.com every 10 min: yes (no restriction found; optional courtesy mail to the tourist office). Also confirm what the 1.gif / 0.gif icons mean on a day when lifts differ.
2. Avalanche: both `AT-05-04` and `AT-05-02` listed (Schaidberg/Gamskar end stations and 7% of run nodes lie in AT-05-02): accept.
3. Run labels "<lift> piste" in place of names the operator does not publish: accept, or give names.
4. Sector split and names (own, by map position): accept.
5. BEV attribution wording (A6) and trip price 140 +/- 40 EUR (confirm, thin sample).
6. Village Shuttle last run 15:16 (before lifts close): confirm with the operator; 19 Apr to 2 May partial operation (lifts not named).
