# Alpe d'Huez Grand Domaine (card F): Builder status, handback 1 (7 Dec 2026)

Worktree `.worktrees/area-alpe-dhuez`, branch `area/alpe-dhuez`. Nothing pushed, merged, applied to Neon or deployed. Hidden in region.json.

## Done (round 1)
- `region.json` (FR, Europe/Paris, `fr`, EUR, `avalanche meteofrance FR-12`, hidden, showUnconfirmed, 10 weather points snapped to drawn lift stations, `weather.model best_match`, 6 areas, 5 bookingTowns with level split from the map, default `tripPrice` 100 +- 30 EUR marked `confirm`, dataNotes with OSM/IGN/GLO-30/WorldCover/Météo-France credits). `mk_region.py` rebuilds the map-derived parts.
- `build.json`, `patches.json` (3 `extendLift`), `build.py` (single Overpass server, `CHAIN` joins for Huez Express, Alpe Express, Rif Nel, Poutran 1; name-only hiding), `prep_research.py` (lift areas/osm_id/rideDown, lift_access, OSM POI coordinates for huts/spots, run rows from the official map labels), `mk_seed.py`, `checks/skiday_lap.mjs` (PASS: 3 lifts, 3 runs), `checks/islands.py` (+ `islands.txt`).
- Build: 56 of 69 lifts drawn (13 not drawn: 10 magic carpets as in Ischgl/Mayrhofen, the Villard-Reculas inclined lift, Liaison Pôle Loisirs and the Allemont elevator have no OSM aerialway), 382 run pieces; 92 official map names matched to OSM (11 operator rows + 81 map labels); colours of those: black 16 (operator 16, exact), red 25 (30), blue 27 (31), green 24 (34). 3 map labels have no OSM downhill name (Premier Tronçon, Épicéa, Retours).
- `run_facts.json`: 382 of 382 runs on IGN RGE ALTI (none approximate); `slope.json` was running in the background when this round ended (check the file exists; else `python3 source/pipeline/slope_grid.py alpe-dhuez`).
- huts 17 of 23 and spots 20 of 46 placed from OSM (names matched one by one, 69 research places, others have no OSM place of that name).
- Transport: 5 Résalp lines (GTFS, per-stop first/last times) -> 5 lift_access rows (Huez Express, Alpe Express, Télécentre, Pic Blanc 1, Marmottes 1); 15 bus+walk links in roads.json at the last build. No live adapter (SATA live panel robots `Disallow: /`).
- Islands check (last build, no towns yet): 55 of 56 lifts reachable from the Alpe Express hub and back; Alpette-Rousses top was the one that failed: fixed by the `extendLift` patches (re-check after the rebuild).

## Left (round 2), in this order
1. **Rebuild with village boxes and towns** (`build.json` already has them): `build.py` needs Overpass (6 village queries); the first try got 502 on 7 Dec 14:17 and a retry after 10 minutes was started (`/private/tmp/claude-501/s/075051450793/scratchpad/ad_build6.log`). If it failed, take the lock (`mkdir .../overpass.lock`), run `source/regions/alpe-dhuez/build.py`, `rmdir` the lock. Then `prep_research.py`, `build.py` again only if runs changed, `mk_region.py`, `mk_seed.py`; `run_facts.py` only if data.json runs changed (`assemble.py` warns).
2. Re-run `checks/islands.py` (hub Alpe Express): town endpoints and the 10 cross-sector proofs (Alpe d'Huez <-> Vaujany, Oz, Auris, Villard-Reculas; Vaujany <-> Oz) must read as routes, both ways. Needs `PAGE_HTML=<assembled page>` (assemble, copy `source/app/index.html` to the scratchpad, `git checkout -- source/app/index.html`) and port 8702 (set in the script).
3. Screenshots (iPhone size, fixed clock 15 Jan 2027 12:30 = `FAKE=1799929800000`, `SEED=1`, via a scratchpad copy of `shot.py` patched to port 8702; `QUERY=?region=alpe-dhuez&dev=1`): overview, run card, hut card, Day Planner, Advanced Plus brief into `source/shots/alpe-dhuez/`, 2-3 small PNGs into `docs/areas-west/screens/alpe-dhuez/`.
4. Tests (`node --test` per file; same 4 DB-only failures) and `assemble.py` region validation (ran OK once: area listed, no warning for it).
5. NOTES.md (hand-written part below the build markers): section 2 checklist with evidence, sources, decisions, gaps.
6. Camera (`region.json` camera tx/tz/r) tuned from the first screenshot; origin is 45.10 N 6.07 E.

## Gaps and facts to carry
- The operator's 111-run list is not readable: run rows are the official map's label list (95 labels) matched to OSM; per-run lengths and drops are OSM's (measured, "about"); only Sarenne (16 km, drop 1,820 m, marked `confirm`) has an operator figure. OSM Sarenne measures 8.2 km and 1,630 m drop: the OSM line ends at the Chalvet base (about 1,650 m, official bottom 1,510 m) and the 16 km cannot be reproduced from OSM geometry. Not forced.
- OSM piste length on the map by kind: B 52.2, G 37.6, K 35.0, R 44.1, snowpark 2.7, ski routes 7.9 km (the operator says 250 km).
- Lift altitude flags (>15 m terrain vs official): Chalvet Express base +54 m (official 1,590 m), Lombards +19, Huez Express base +19, Babars top +30. Hours exist for 18 lifts only (first week, provisional); the rest show the default 09:00-16:30 marked unconfirmed.
- Oz village point in the research (Wikipedia) was 2 km off; the build uses the Eau d'Olle Express top (45.1273 N 6.0724 E) and Vaujany-Alpette base for Vaujany.
- Les 2 Alpes / Mont-de-Lans lifts and pistes lie in the south of the box (Mont-de-Lans, Col du Solude); they are no official lift (left out) and the run phantoms by name `Mont-de-Lans` etc. are kept as OSM-named runs: round 2 should add `removeRuns`/a `gpsExclude` box for them (bbox s 45.03, e up to 6.18).

## Shared-code requests
- `regionkit/pistes.py`: join `osm_id` chains of multi-way lifts (area-local `CHAIN` in `build.py`, as Ischgl). Also `piste:type=connection` is not read.
- None blocking.

## Owner questions
- Q4/Q5 stay as in the Lead's list: lift hours for 51 lifts, nightly prices (default marked unconfirmed).
- Sarenne's 16 km vs 8.2 km on the map: leave as measured, or phone SATA for the real route.
