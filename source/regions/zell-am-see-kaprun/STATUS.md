# Zell am See-Kaprun: status (Area Builder F, round 1, 7 Dec 2026)

Branch `area/zell-am-see-kaprun` (from `release/areas-austria-italy`). Area is `hidden: true`. Nothing pushed, merged, applied to Neon or deployed.

## Built
- `region.json`, `build.json`, `patches.json`, `build.py`, `prep_research.py`, research JSON prepared, `build_region.py`, `run_facts.py` (BEV) and `slope_grid.py` run.
- 47 of 51 lifts drawn; 70 of 78 official runs matched (226 pieces, 105.4 km); 28 huts, 16 spots; 15 road/bus links; 17 of 17 key routes.
- Avalanche `at-05` (`AT-05-10`, `AT-05-14`) proven in `checks/avalanche_proof.py` and `.txt`.
- `checks/skiday_lap.mjs` PASS; `checks/route_check.py`; `tests/areas/zell-am-see-kaprun.test.mjs` 8 of 8; seed `db/seed_zell-am-see-kaprun.sql` (re-runnable, NOT applied).
- NOTES.md has sources, decisions, section-2 checklist, gaps and why there is no live status.

## Left (round 2), exact commands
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
