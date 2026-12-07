# Zell am See-Kaprun: status (Area Builder F, round 1, 7 Dec 2026)

Branch `area/zell-am-see-kaprun` (from `release/areas-austria-italy`). Area is `hidden: true`. Nothing pushed, merged, applied to Neon or deployed.

## Built
- `region.json`, `build.json`, `patches.json`, `build.py`, `prep_research.py`, research JSON prepared, `build_region.py`, `run_facts.py` (BEV) and `slope_grid.py` run.
- 47 of 51 lifts drawn; 70 of 78 official runs matched (226 pieces, 105.4 km); 28 huts, 16 spots; 15 road/bus links; 17 of 17 key routes.
- Avalanche `at-05` (`AT-05-10`, `AT-05-14`) proven in `checks/avalanche_proof.py` and `.txt`.
- `checks/skiday_lap.mjs` PASS; `checks/route_check.py`; `tests/areas/zell-am-see-kaprun.test.mjs` 8 of 8; seed `db/seed_zell-am-see-kaprun.sql` (re-runnable, NOT applied).
- NOTES.md has sources, decisions, section-2 checklist, gaps and why there is no live status.

## Left after round 1 (done in round 2, see below)
1. `git merge release/areas-austria-italy` into `area/zell-am-see-kaprun` first.
2. Rebuild if the merge changed shared code: `python3 source/pipeline/build_region.py zell-am-see-kaprun`, then `run_facts.py` and `slope_grid.py` for the slug.
3. `python3 source/pipeline/assemble.py`, serve on port 8701 only (wait if Sölden uses it).
4. iPhone-size screenshots with `source/pipeline/shot.py` on 8701; tune camera, skirt and hBase in `region.json`.
5. `python3 source/regions/zell-am-see-kaprun/checks/route_check.py` (add `--all` or `--lifts` for fuller numbers); `node --test tests/areas/zell-am-see-kaprun.test.mjs`.
6. OSM refresh when overpass-api.de answers: `build.py --refresh-osm`, then `prep_research.py --apply --patches --places`, then rebuild (order in NOTES.md). Check `railway=funicular` for the Gletschershuttle.
7. Before any commit: `git checkout source/app/index.html` (assemble modifies it).

## Shared-code requests (one line each; I did not edit shared code)
- `source/pipeline/regionkit/places.py:132`: guard `stop: null` (crashes; worked around with `stop: ""`).
- `source/pipeline/build_region.py:228-233`: guard validation rows without `drop_m` (worked around by keeping only rows that have it).
- Bind a town spot to the nearest lift bottom station.
- `build_lifts` does not read `railway=funicular`.
- Router: bus links have no time of day (first bus 07:20 is not respected).
- `official_letter` passes unknown letters through instead of rejecting.

## Owner questions
- Does Gletscherbahnen Kaprun allow riding the valley gondolas downhill (`rideDown` assumption on Gletscherjet 1, Panoramabahn, 3K K-onnection, MK Maiskogelbahn)? Marked `confirm`.
- Schmitten colours and lengths come from a hotel blog; accept or find an operator source.
- Ask the operators for a feed? Optional; both imprints bar storing data, so there is no live status.
- BEV attribution wording; trip price (one sample, 155 +-40 EUR); line 71 and Schüttdorf shuttle 2026/27 sheets; GTFS licence name.

## Handback
Round 1 complete. Commit SHA is in the Lead report.

## Round 2 (7 Dec 2026): done, left, new requests
Done: branch already contained `release/areas-austria-italy` (bd65e6e); **OSM refreshed from overpass-api.de** (base 2026-12-07T20:53Z; no more July data) and the whole chain re-run in order (build --refresh-osm with `OVERPASS_ONLY=1`, prep_research --apply --patches --places, build, run_facts, slope_grid, assemble, seed unchanged); **Gletschershuttle funicular drawn** (area-local FUNI, OSM way 49438343): 48 lifts, 54/54 stations; 233 run pieces, 70/78 official runs, 28 huts, 16 spots, 15 links; camera tuned (tz 2500, rPhone 34000); iPhone screenshots looked at (overview, run cards, hut card, lift card, Day Planner, Advanced Plus brief with the Salzburg bulletin and CC BY 4.0 credit) and 3 kept in `docs/areas-austria-italy/screens/zell-am-see-kaprun/`; route checks **21/21 key journeys at 08:00, 11:30 and 17:30, 639 of 649 in the full area** (10 failures explained in NOTES); rideDown experiment (6 of 21 key journeys fail without it): kept, `confirm`; Trass and Black Mamba lengths re-checked: not fixable faithfully from OSM; area test 8/8, `skiday_lap.mjs` PASS, per-file suite shows only the 8 known failures (4 DB-only, 4 pending db/api copies).

Left for the joint Check / owner:
1. After ANY rebuild run `python3 source/pipeline/run_facts.py zell-am-see-kaprun` and `slope_grid.py` (a stale `run_facts.json` makes the Day Planner say "No gradient data"); `assemble.py` before screenshots, then `git checkout source/app/index.html`.
2. To refresh OSM again: `OVERPASS_ONLY=1 <venv>/bin/python source/regions/zell-am-see-kaprun/build.py --refresh-osm` (one Overpass caller at a time), then `prep_research.py --apply --patches --places`, `build.py`, `run_facts.py`, `slope_grid.py`.
3. Seed `db/seed_zell-am-see-kaprun.sql` is NOT applied (47 places, re-runnable).
4. No live status (reason in NOTES). Hidden stays true until the owner decides.

New shared-code requests (one line each):
- App: a region field for operator links (schmitten.at, kitzsteinhorn.at hours pages) shown on lift cards or the area panel; `seasonNote`/`dataNotes` are not displayed anywhere.
- Router: let the planner and router use a marked ski route (X4 Viehhofen-Abfahrt) as the way down to a valley station for Advanced riders, or bind it to Viehhofen; today the zellamseeXpress valley end is unreachable from Zell (10 failed routes).
- `build_lifts` should read `railway=funicular` (area-local FUNI used here and at Sölden).
- (round 1 requests stand: `places.py:132` `stop: null`, `build_region.py:228-233` `drop_m`, bind a town spot to the nearest lift bottom, bus time of day, `official_letter`.)

Owner questions: unchanged from round 1 (rideDown on Gletscherjet 1, Panoramabahn, 3K K-onnection, MK Maiskogelbahn: K-ONNECTION and MK are supported by operator-linked pages, Gletscherjet 1 and Panoramabahn have no evidence; Schmitten colours from a hotel blog; BEV wording; trip price; 2026/27 sheets for line 71 and the shuttle; GTFS licence name; optional feed request to the operators).
