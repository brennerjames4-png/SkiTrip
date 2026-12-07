# Verbier 4 Vallées (card F): Builder status, handback 2 (7 Dec 2026)

Branch `area/verbier-4-vallees`. Nothing pushed, merged, applied or deployed. Hidden in region.json. **Overpass is still blocked**: one more attempt through the lock script (the Lead's single retry) answered `502 Bad Gateway` on both tries (7 Dec, after the 2 h block); `build.json` is back to the cut-down 3-village version, so the tree equals the committed state.

## Commits (all on the branch)
- `a291476`, `0e71bbb` round 1 (area files, handback 1)
- `565342c` region.json `live` key (adapter verbier4vallees, credit Téléverbier SA)
- `c1b2954` **live adapter, one separate commit**: `source/app/live_parsers.js` (`v4v`, `matchV4V`), `source/app/status.js` (block `// area: verbier-4-vallees`, `LIVE_ADAPTERS`), `tests/live/fixtures/verbier4vallees_live_information.html`, `tests/live/verbier-4-vallees.test.mjs` (4 tests pass: `node --test tests/live/verbier-4-vallees.test.mjs`). It was made before the transport commit, so it is not the very last commit; it touches no other file. `db/api/index.mjs` is not touched (shared: see requests). `node db/sync_live_parsers.mjs` was NOT run (shared file): the sync is a shared-code request.
- `7cf688b` transport re-pointed, ride-time fix, SLF CH-4113, NOTES.md builder section

## Done this round
1. Live adapter: real capture (126 rows = 19 lifts + 107 slopes), matched by name + colour (duplicate Lacs and Chaux told apart), Médran 4 matched via the page's name "Barnes Line".
2. Transport: 9 `lift_access` rows on drawn lifts and published stops (Le Châble gare for the Verbier and Bruson gondolas, Verbier Médran, Esserts, La Tzoumaz télécabine, Haute-Nendaz télécabine, Veysonnaz, Mayens de l'Ours, Les Collons Trabanta); all `confirm`. roads.json links: Médran 4 - Esserts (shuttle 2, 540 s), Veysonnaz - Mayens de l'Ours (PostBus 364, 1500 s). Fixed a 87300 s ride time: the feed's first-times fall along outward-listed lines and `places.ride` wraps them over 24 h; `prep_research.py` lists those lines the other way round (builder_edits note). No row for Siviez shuttle or Thyon 2000 (no feed line; "Les Collons, Télémixte aval" is not a stop of line 373): confirm.
3. Avalanche: point-in-polygon on the SLF geojson: CH-4115 (949 points), CH-4122 (94), **CH-4113 needed** (19: La Pasay and Grand-Tsai, west Bruson), **CH-4116 not needed** (0). region.json regionIds = CH-4115, CH-4122, CH-4113; entry in NOTES.md.
4. Rebuild is one command (below).

## Counts and sizes (cut-down build: Verbier, Le Châble, La Tzoumaz only)
60 lifts drawn of 68 rows (+3 OSM-only), 461 run pieces, 78 of 107 official runs matched, 20 huts, 21 spots, 3,466 buildings, 2 bus links, 0 shuttle buses (stops are in roads.json, the Verbier shuttle lines are in research). data.json 165 KB, hm.txt 406 KB, roads.json 106 KB, osm_towns.json 475 KB. Paradiski: data.json 383 KB (1,137 pieces / 116 lifts), hm.txt 549 KB, osm_towns 843 KB, roads 126 KB. Expect the 9-village build to grow (villages and ~40% more run pieces): re-measure then. run_facts.json and slope.json not made yet.

## What still needs Overpass
Remaining Overpass steps: 6 village queries (Bruson, Haute-Nendaz, Siviez, Veysonnaz, Les Collons, Thyon 2000) and 1 POI query (19 huts and 12 spots without coordinates in Nendaz/Veysonnaz/Thyon/Siviez).
**One-command rebuild when Overpass answers:**
```
cd "<worktree>" && cp source/regions/verbier-4-vallees/build.full.json source/regions/verbier-4-vallees/build.json && \
  scratchpad/build_locked.sh verbier-4-vallees /private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python source/regions/verbier-4-vallees/build.py > <log> 2>&1
```
(`prep_research.py` is already applied and idempotent; re-run it first only if research changed.) Then in order: `mk_region.py` (weather points, bookingTowns, tripPrice, dataNotes), `run_facts.py`, `slope_grid.py`, `mk_seed.py`, `checks/skiday_lap.mjs` (copy of alpe-dhuez, Médran 4), `checks/islands.py` on port 8702 (16 route proofs: Verbier to Thyon, Nendaz/Siviez, La Tzoumaz, Bruson, Le Châble both ways), screenshots, towns positions from drawn stations, NOTES.md section 2 checklist, re-run the SLF check on the full lift set.
Not Overpass but not done either: `mk_region.py`, `run_facts.py`, `slope_grid.py`, `mk_seed.py`, `skiday_lap.mjs`, screenshots, checklist (cut-down data would be thrown away by the full rebuild, so held back; the scripts are ready).

## Shared-code requests (new + old)
- `db/api/index.mjs` `LIVE_SOURCES`: add `verbier4vallees` (same URL as region.json live.source, parser `v4v`), then `node db/sync_live_parsers.mjs` so the trip API carries `v4v` and `matchV4V`.
- `regionkit/places.py` `ride()`: use the absolute stop-to-stop difference when `first` falls along the list (GTFS "first" is earliest in either direction); my data works around it.
- `regionkit/pistes.py`: join `osm_id` chains incl. reversed sections and gaps under 60 m (area-local `join` in build.py); magic carpets are never drawn (8 rows).
- Run cards have no note field: the Verbier/La Tzoumaz vs 4 Vallées pass note for runs needs a shared change (notes are on lift cards).

## Owner questions
- Téléverbier lift status info@nvrm.ch (NV Remontées Mécaniques); Verbier shuttle free? and season dates (TMR); nightly price CHF 125 +- 25 from one Nendaz hotel and one Verbier property manager (confirm); Savoleyres close 11 Apr vs 25 Apr; hours for Muraz, La Meina, La Combyre (OSM-only); how Siviez and Thyon 2000 are reached by bus (shuttle not in the feed); fare of PostBus lines.

---
(handback 1 below)

# Verbier 4 Vallées (card F): Builder status, handback 1 (7 Dec 2026)

Worktree `.worktrees/area-verbier-4-vallees`, branch `area/verbier-4-vallees`. Nothing pushed, merged, applied or deployed. Hidden in region.json. Lock: the Overpass lock is not held by this builder (a retry script `scratchpad/verbier_retry.sh` may still be sleeping; it only runs the cached build).

## Done (round 1)
- `region.json` (7 areas: Verbier, La Tzoumaz, Bruson, Mont-Fort, Nendaz, Veysonnaz, Thyon; CH, Europe/Zurich, `ch`, CHF, SLF `CH-4115` + `CH-4122`, hidden, showUnconfirmed), `build.json` (50 m grid, fastLoad), `patches.json`, area-local `build.py` (joins multi-section lifts, also reversed ones: Chaux-Express, Esserts-Planards-Savoleyres; `chain.json`), `osm_ids.json` (65 lifts paired to OSM way ids by hand), `prep_research.py` (areas, pass note per lift, remarks, rideDown for Le Châble-Verbier and Châble-Bruson, 3 OSM-only lifts Muraz / La Meina / La Combyre added as builder_added+confirm, run aliases/osm_ids by name+colour, run sub-area from nearest paired lift), `mk_region.py` (weather points snapped to stations, model `meteoswiss_icon_ch1`; bookingTowns; tripPrice CHF 125 +- 25 confirm; dataNotes), `mk_seed.py`, `checks/islands.py`.
- First full build (`build.py`, cached OSM from 7 Dec 16:40 UTC): 60 lifts drawn of 68 rows (8 carpets/baby lifts without a drawn OSM aerialway: Tapis Tzoumaz, Tapis Les Esserts, Tapis du Rouge, Baby-Lift Siviez, Tapis du Lac, Tapis Thyon 2000, Vallon 1 and 2 conveyors), 461 run pieces, 78 of 107 official runs matched (29 listed in NOTES.md build report: mostly Nendaz/La Tzoumaz names OSM spells differently, connection slopes, carpet slopes), 20 huts, 21 spots, 3,466 buildings (3 villages only, see below), 1 bus/walk link only (transport not done yet).
- Sizes vs Paradiski: data.json 165 KB (Paradiski 383 KB; 461 pieces / 60 lifts vs 1,137 / 116), hm.txt 406 KB (549 KB), osm_towns 475 KB (843 KB, only 3 villages so far), roads.json 106 KB (126 KB). run_facts.json and slope.json not made yet.
- Avalanche: CH-4115 + CH-4122 as the research proved by polygon; CH-4116 NOT added (no lift station or run end inside it per research; recheck against the SLF feed in round 2).

## Left (in this order)
1. **Overpass**: overpass-api.de answered 502 for every village-box query after Verbier, Le Châble and La Tzoumaz (6 attempts over 20 min; Chamonix hit the same). `build.json` is therefore cut to those 3 villages; **`build.full.json` holds the full list of 9 (add Bruson, Haute-Nendaz, Siviez, Veysonnaz, Les Collons, Thyon 2000): copy it over `build.json` and rebuild** with `scratchpad/build_locked.sh verbier-4-vallees <python> source/regions/verbier-4-vallees/build.py`. Remaining Overpass steps: 6 village queries, plus one POI query (huts/spots without coordinates: 19 huts and 12 spots in Nendaz, Veysonnaz, Thyon, Siviez have no lat/lon; add a `prep_research.py` POI step as Alpe d'Huez did).
2. Transport: `research/transport.json` -> lift_access rows must name drawn lifts (names changed in prep: re-point; "Médran 4", "Tracouet", "Veysonnaz", "Trabanta", "Siviez-Plan du Fou", "La Tzoumaz-Savoleyres", "Esserts-Planards-Savoleyres", "Le Châble-Verbier", "Châble-Bruson" exist); add the Bruson/Le Châble stop rows (bus 252/251, R81), per-stop times are in `lines[].stops`. Prove Verbier <-> Thyon, Nendaz/Siviez, La Tzoumaz, Bruson, Le Châble both ways with `checks/islands.py` (needs the assembled page; port 8702).
3. Lift directions/altitudes: no official altitudes in research, all taken from terrain (flagged). Check reversed lifts, Mont-Fort top join (extendLift if the run tops are islands), unmatched runs (29) and extra OSM unnamed pieces; set `towns` positions from drawn stations (current ones are estimates).
4. `mk_region.py` (needs data.json: ready), `run_facts.py`, `slope_grid.py` (swissALTI3D, `BEST` key already set; check sizes vs Paradiski), `mk_seed.py`, `checks/skiday_lap.mjs` (copy alpe-dhuez's, use Médran 4 / Funispace, runs from the data), screenshots into `source/shots/verbier-4-vallees/` + 2-3 PNGs in `docs/areas-west/screens/verbier-4-vallees/`, NOTES.md section 2 checklist, tests.
5. **Live adapter as ONE final separate commit** (parser in `source/app/live_parsers.js`, adapter in `status.js` `LIVE_ADAPTERS`, block `// area: verbier-4-vallees`, fixture + test in `tests/live/`): the research sample is parsed JSON, so one GET of the public live page is needed for the real HTML fixture (robots allow it). Match by name+colour. Also add `live` to region.json then. Not started.

## Shared-code requests
- `regionkit/pistes.py`: join `osm_id` chains incl. reversed sections (area-local `join` in build.py); magic carpets are never drawn (8 rows "not drawn").
- Run cards have no note field (pass note is on lift cards only, `note` in lifts_official.json); the Verbier-La Tzoumaz vs 4 Vallées pass note for runs would need a shared change.

## Owner questions
- NV Remontées Mécaniques lift status (info@nvrm.ch); Verbier shuttle free + season (TMR); nightly price CHF 125 +- 25 is built from one Nendaz hotel and a Verbier property manager (confirm); Savoleyres close 11 Apr vs 25 Apr; the 3 OSM-only lifts (Muraz, La Meina, La Combyre) have no published hours.
