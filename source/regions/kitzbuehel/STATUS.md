# Kitzbühel (KitzSki + Kitzbüheler Horn + Panoramabahn): status (Area Builder F, round 1, 7 Dec 2026)

Branch `area/kitzbuehel` (from `release/areas-austria-italy` b47d91e), worktree `.worktrees/area-kitzbuehel`. Area stays `hidden: true`. Live adapter is on `aust/shared`, commit `9791542` (on top of Obertauern's `cb96193`).

## Built
- `region.json`, `build.json`, `patches.json` (253 `removeRuns` for other ski areas and Bichlalm), `build.py` (CHAIN for the Wagstättbahn, DROP of Harschbichl II, full-planet Overpass list), `prep_research.py`, built files (`data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `huts.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json`), validation report in `NOTES.md`.
- Counts: runs 108 official rows (94 matched; 296 pieces), lifts 57 official (47 drawn; 10 conveyors not drawn), huts 44 of 45 on the map, spots 37 of 39 on the map, buses 2 lines with stop order (4010: 34 stops, 4004: 36) + 3 numbers without route, **0 bus links** (no 2026/27 times), 10 walk links.
- Size measured: 206 km of piste drawn (named runs 201.6 km as the trip finder counts) against the operator's 233 km (with Bichlalm and ski routes). Data files 2.96 MB.
- `run_facts.json` + `slope.json` on BEV ALS-DGM (296 runs, 0 GLO-30). Avalanche proved by polygon: `["euregio","at-05"]`, `AT-07-17-02` + `AT-07-18` + `AT-05-15` (`checks/avalanche_proof.py`, `.txt`).
- Streif check: drop 879 vs 860 m (+2.2%, OK); length 2797 vs 3312 m (-15.5%, outside 5%): see NOTES.
- Live adapter (`aust/shared` 9791542): parser, adapter, real fixture, test (6 pass). `region.json` `live` points at it.
- `db/seed_kitzbuehel.sql` (85 places, re-runnable, not applied). `checks/skiday_lap.mjs` PASS. `NOTES.md` complete (sources, decisions, checklist, gaps).

## Left (exact next steps)
1. Screenshots at iPhone size (overview, run card, hut card, Day Planner, Advanced Plus brief): the test page `source/app/index.html` has no catalogue entry for the area. After the Lead adds the catalogue row / re-assembles (outside this branch): `THREE_JS=<mobile/node_modules/three/build/three.min.js> QUERY='?region=kitzbuehel' OUT=source/shots/kitzbuehel SEED=1 FAKE=1799917200000 <venv>/bin/python source/pipeline/shot.py mobile wait:3000 name:overview shot` (port 8701), then keep 2-3 PNGs under `docs/areas-austria-italy/screens/kitzbuehel/`.
2. Bus times: read the VVT GTFS for lines 4010 / 4004 (licence text first), fill `first` / `last` / `every_min` in `research/transport.json`, then `<venv>/bin/python source/regions/kitzbuehel/build.py` (bus links appear), `run_facts.py` is not affected.
3. Camera (`region.json` r 30000 / rPhone 62000) and origin are set from the box size, not tuned in a browser.
4. Re-run order after any OSM refresh: `<venv>/bin/python -W ignore source/regions/kitzbuehel/prep_research.py --apply`, then `build.py --refresh-osm`, `prep_research.py --apply --places`, `build.py`, `run_facts.py kitzbuehel`, `slope_grid.py kitzbuehel`, `node db/gen_seed.mjs kitzbuehel source/regions/kitzbuehel/db/seed_kitzbuehel.sql` + `python3 source/regions/kitzbuehel/db/make_rerunnable.py`. (`--places` needs a first build for `data.json`; run_facts took about 8 minutes the first time, BEV blocks are cached.)
5. Area tests under `tests/areas`: none written (the Verifier's job); `tests/conditions/foundation.test.mjs` untouched.

## Shared-code requests (for the Lead; none made in this branch)
- `db/api/index.mjs`: a `LIVE` read entry for `kitzbuehel`: `'kitzbuehel': { minItems: 40, read: async () => LiveParsers.kitzbuehel(await getText('https://www.kitzski.at/webapi/micadoweb?api=SkigebieteManager/Micado.SkigebieteManager.Plugin.FacilityApi/ListFacilities.api&client=https://sgm.kitzski.at&lang=en&region=kitzski&season=winter&type=lift')) }`, 10-minute cache; then `node db/sync_live_parsers.mjs` (the `tests/live/live.test.mjs` copy-is-current check fails until it runs; the others pass).
- `source/pipeline/regionkit/pistes.py` `build_lifts`: an OSM way whose `ref` equals an official lift number is matched before the name (`by_no`), so a foreign OSM lift with the same ref (Harschbichl II, ref H2) can take an official lift. Suggest requiring the way inside the box or the name to agree; worked around here (`build.py` DROP + `osm_id`). Also: OSM ways sharing one `ref` over several official runs (Streif 21 x3, Zweitausender 75 x2) get the last official name; worked around with `osm_ids` rows.
- `regionkit/places.py:132` and `build_region.py:228-233` guards were not hit.

## Owner questions (recommendation first)
1. A2 live status from kitzski.at's internal JSON every 10 min: yes (no restriction found; optional mail to info@kitzski.at). Also: allow the second feed (`type=piste`) for per-run status? Recommendation yes, same terms, one more GET per poll.
2. Season end 4 Apr 2027 (aggregators only; operator shows lifts to 31 Jan): accept as "about 4 Apr, snow permitting", Horn to 21 Mar.
3. Streif length: the OSM line is 15% shorter than the official course; accept, or ask OSM mappers / measure from a GPS track.
4. No bus links without 2026/27 times: accept walk links only for now, or read the VVT GTFS (licence).
5. Sub-area names and the Panoramabahn grouping (our own labels): accept.
6. BEV attribution wording (A6) and trip price 150 +/- 50 EUR (confirm, thin sample).
7. Panoramabahn covered by the KitzSki pass (assumed): confirm with KitzSki.
