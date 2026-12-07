# Alpe d'Huez Grand Domaine (card F): Builder status, handback 2 (7 Dec 2026)

Worktree `.worktrees/area-alpe-dhuez`, branch `area/alpe-dhuez`. Nothing pushed, merged, applied to Neon or deployed. Hidden in region.json. Full evidence in `NOTES.md` (section 2 checklist).

## Done
- Round 1: region/build/patches/prep/seed scripts, first build, run facts, places, islands check, slope.
- Round 2: village-box rebuild (Overpass 502 three times, then ok after waits; lock released, none held now); `prep_research`, `mk_region`, `mk_seed`, `run_facts`, `slope_grid` rerun; page assembled and checked; screenshots; tests; NOTES.md.
- Counts: 56 lifts drawn of 69 official, 378 run pieces, 92 official map names matched (black 16 / red 25 / blue 27 / green 24 vs official 16 / 30 / 31 / 34), 17 huts of 23, 20 spots of 46, 15 bus/walk links, 1,737 buildings, 7 towns.
- Islands: 56 of 56 lifts reachable from the hub and back; Alpe d'Huez <-> Vaujany, Oz, Auris, Villard-Reculas and Vaujany <-> Oz all route both ways (Alpette-Rousses fixed by the lift-top patches).
- Mont-de-Lans / Bons (Les 2 Alpes) runs removed; `gpsExclude` box added. FR-12 polygon check: every lift station, run end, hut (17) and town (7) is inside FR-12 (only the removed Les 2 Alpes pieces were FR-15).
- Sarenne: whole OSM chain traced, nothing missing above the end; measured 8.45 km / 1,638 m drop vs operator 16 km / 1,820 m, left as measured.
- Screenshots in `source/shots/alpe-dhuez/` (git-ignored) and 3 small PNGs in `docs/areas-west/screens/alpe-dhuez/`.
- Tests: 196 pass, 0 fail in 29 loadable files; the 4 known pg-only files plus catalogue fail to start (no `pg`); `tests/weather/api` and 2 conditions tests fail only on the "copy is out of date" checks (see requests).

## For the Lead at merge
- Run `node db/sync_wx.mjs` (weather points for alpe-dhuez; `tests/weather/api` and `dbarea` need it) and `node db/sync_conditions.mjs` (its `--check` fails; I did not find whether the cause is this branch or the base). I ran neither.
- Then `publish.py` as usual (catalogue, `regions/`, `index.html`, seed `source/regions/alpe-dhuez/db/seed_alpe_dhuez.sql`; not applied). I did not commit `index.html`, `source/app/index.html`, `regions/`, migrations or `version.json`.

## Shared-code requests
- `regionkit/pistes.py`: join `osm_id` chains of multi-way lifts (area-local `CHAIN` in `build.py`, as Ischgl); `piste:type=connection` is not read.
- The shot tool `source/pipeline/shot.py` uses a random port and serves only `regions/`; a fixture folder option would let the Advanced Plus brief shot run without copying files.
- Nothing blocking.

## Owner questions
- Q4: lift hours for 51 lifts and hut hours (the Day Planner finds no lunch hut because hut hours are free text, not times).
- Q5: nightly price default (100 +- 30 EUR, marked confirm).
- Sarenne's 16 km vs 8.45 km on the map: leave as measured, or phone SATA for the real route.
- Camera: framing is fine at r 26000 / 38000 phone (overview screenshot); change only if the Lead wants it tighter.
