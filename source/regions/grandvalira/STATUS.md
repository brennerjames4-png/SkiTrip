# Grandvalira: status (Area Builder, 7 Dec 2026, round 1 + Verifier fixes)

**Built and committed on `area/grandvalira`.** Hidden (`hidden: true`), `showUnconfirmed: true`, not applied anywhere. Details and the section 2 checklist: `NOTES.md`.

## Counts
- Runs: 274 pieces; 123 of 142 official runs on the map (checked by sector + name after the Tamarro Grau Roig fix), 19 unmatched (listed in NOTES.md), 20 OSM-only named runs kept. Lifts: 63 drawn of 74 research rows (+1: Funicamp split in two = 74 rows; 8 magic carpets are never drawn, 3 more have no OSM line). Huts 17 of 37 placed, spots 34 of 75 placed. Buses: national L3 6 routed links, 13 suspended free-bus links, no L2/L4/L4b link (no per-stop times).
- Tests: `node --test` 204 tests, 198 pass, 5 fail = the 4 known DB-only failures plus "the trip API carries the current copy of wxpoint.js and the areas' weather points" (needs `node db/sync_wx.mjs`, a shared generated file: see requests). `pistes_check.py` 93 pass, `guards_check.py` 5 pass, `assemble.py` validation passes (region.json, weather model, files), `checks/skiday_lap.mjs` PASS.

## Verifier round done\nTamarro (Grau Roig, black) added by a `nameRuns` entry (OSM 143428586); Gaig has no further OSM way to chain (note in NOTES.md); the Soldeu village routing observation is noted with its cause, not fixable area-locally (optional shared-code request in NOTES.md). `run_facts`, `slope`, `region.json` and the seed were re-made; `skiday_lap` PASS, `assemble.py` validation passes, tests unchanged (same 5 failures), overview screenshot refreshed.\n\n## Left for the next round (Verifier fixes / Lead)
- Hut/spot coverage (20 huts and 41 spots unplaced): OSM has no matching place; could place more at lift stations if the Lead wants.
- 19 unmatched official runs and Funicamp/carpet details: a map-label pass against the official PDF map (not downloaded: needs owner OK) would settle them.
- Re-run `make_seed.py` if region/huts/spots change. Screenshots were taken before the last camera tweak (`rPhone` 30000 -> 40000 in `mk_region.py`): re-take the overview if wanted.

## Shared-code requests (none blocking)
1. At merge: `node db/sync_wx.mjs` (regenerates `db/api/*` weather points; the test above fails until then). `node db/gen_regions.mjs` / catalogue seed / `publish.py` as for the other areas.
2. `pistes.norm()` drops `(word)` in lift names, so duplicate lift names cannot use brackets; worked around by renaming (`Llosada TK`). No change needed.
3. `places.links()` needs per-stop `first` times and a comma string for `lines`; worked around area-locally in `build.py`. A `ride_min` per stop pair would let areas with termini-only timetables ship bus links honestly.

## Owner questions (recommendations as in docs/areas-west/SESSION-STATE.md)
Q1 Andorra DTM licence (stay on GLO-30), Q2 live-status permission from Grandvalira Resorts (ship without), Q3 Andorra avalanche (ship not rated), Q4 per-lift hours (area-wide 09:00-17:00 unconfirmed), Q5 nightly price (default with marker). New: confirm that the free-bus example times are for this winter, and whether the L3-borrowed bus times are acceptable (otherwise remove the 6 L3 links; walking and skiing still connect the sectors except Encamp base to the villages).

## Files
`source/regions/grandvalira/`: region.json, build.json, patches.json, build.py, prep_research.py, mk_region.py, make_seed.py, data.json, hm.txt, forest.txt, osm_towns.json, runs_official.json, lifts_official.json, huts.json, spots.json, roads.json, run_facts.json, slope.json, db/seed_grandvalira.sql, checks/skiday_lap.mjs, research/ (edited by prep_research.py), NOTES.md. Screens: `docs/areas-west/screens/grandvalira/` (4 PNGs), `source/shots/grandvalira/` (ignored).
