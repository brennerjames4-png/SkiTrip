# Cortina d'Ampezzo: status (Area Builder F, round 1, 8 Dec 2026)

Branch `area/cortina-dampezzo` (from `release/areas-austria-italy`). Area is `hidden: true`. Nothing pushed, merged, applied to Neon or deployed. Live adapter is on `aust/shared` (SHA 826f9c4), not merged.

## Done (round 1)
- `region.json` (hidden, `showUnconfirmed`, 10 weather points, one bookingTown, tripPrice 249 +-60 EUR `confirm`, avalanche aineva + euregio, season dates, `live` odhdss), `build.json`, `patches.json`, `build.py` (Overpass full-planet list, `CHAIN` for the Freccia nel Cielo), `prep_research.py`, research JSON prepared, `build_region.py`, `run_facts.py` and `slope_grid.py` on GLO-30 (approximate).
- 27 lifts drawn (8 out of scope), 61 of 62 official runs matched (137 pieces, 91.8 km drawn, 83.3 km named), 23 huts, 17 spots, 12 bus + 3 walk links, 7 bus lines, ONE connected network.
- Avalanche proof (`checks/avalanche_proof.py/.txt`): all lift stations in IT-34-BL-02 or -01; only the Armentarola run touches IT-32-BZ-19.
- Route check: 33 of 33 (`checks/route_check.py`, result file). Cortina to Top of 5 Torri 1 h 09. Olimpia delle Tofane: model 2124 m / 664 m vs 2560 m / 760 m (bottom matches, top 96 m low).
- `checks/skiday_lap.mjs` PASS; `tests/areas/cortina-dampezzo.test.mjs` 9 of 9; seed `db/seed_cortina-dampezzo.sql` (re-runnable, NOT applied, 43 places).
- Screenshots (3 kept) in `docs/areas-austria-italy/screens/cortina-dampezzo/`; fixture `tests/conditions/fixtures/cortina-dampezzo-calm.json`.
- NOTES.md has sources, decisions, section-2 checklist with evidence, gaps and the polling decision.

## Left for round 2
1. `git merge release/areas-austria-italy` into the branch first, then rebuild if shared code changed.
2. Gaps to close if possible: Lagazuoi is within 5% of the Open Data Hub (2295 vs 2388 m; the 3500 m figure is not used); the Olimpia delle Tofane top (96 m low); Stries not in OSM; 9 huts and 17 spots unplaced; skirt and hBase untuned (camera set); 11 lifts without winter season.
3. Advanced Plus screenshot with a current Euregio bulletin for IT-32-BZ-19 (none in the repo; see owner question 1).
4. Joint Check with the West plan; Verifier G pass.

Exact commands (venv: `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python`, cwd = the area worktree):
- Rebuild: `$PY source/regions/cortina-dampezzo/prep_research.py` (idempotent: stages 1, 1b and 1c; add `--places` for huts and spots), then `$PY source/regions/cortina-dampezzo/build.py`.
- After ANY rebuild: `$PY source/pipeline/run_facts.py cortina-dampezzo --glo30` and `$PY source/pipeline/slope_grid.py cortina-dampezzo --glo30` (a stale `run_facts.json` makes the Day Planner say "No gradient data").
- Refresh OSM (one Overpass caller; wait 10 minutes after 406/429/502, do not switch servers): `OVERPASS_ONLY=1 $PY source/regions/cortina-dampezzo/build.py --refresh-osm`, then prep_research and build again.
- Page checks: `python3 source/pipeline/assemble.py`, then `$PY source/regions/cortina-dampezzo/checks/route_check.py [--lifts]` and `node source/regions/cortina-dampezzo/checks/skiday_lap.mjs`, `node --test tests/areas/cortina-dampezzo.test.mjs`. Then `git checkout source/app/index.html` (assemble changes it; never commit it).
- Seed (not applied): `node db/gen_seed.mjs cortina-dampezzo source/regions/cortina-dampezzo/db/seed_cortina-dampezzo.sql`, then `$PY source/regions/cortina-dampezzo/db/make_rerunnable.py`, then remove a stray `;` at the end of the regions `values (...)` line if the generator wrote one.
- Screenshots: copy `source/pipeline/shot.py` to a scratch file with the server pinned to port 8701, `FAKE=1800012600000 SEED=1`, `QUERY='?region=cortina-dampezzo&dev=1'`; for the brief add `&cond=cortina-dampezzo-calm`, `STORAGE='{"urc_skill":"advanced_plus","urc_ap_accept_v1":"1"}'` and serve `/tests/`.

Tests run: area test 9 of 9; conditions, foundation, runfacts, slope, dayplan, weather, areas: only the known failures (4 copy-sync checks on `db/api/*`, and DB-only tests that need `pg`).

## Shared-code requests (I did not edit shared code)
- `source/pipeline/regionkit/places.py:132`: guard `stop: null` (area-local workaround: stop names always strings).
- `source/pipeline/build_region.py:228-233`: guard validation rows without `drop_m`.
- Router: bus links carry no time of day (S37 runs once a day, about 12 h link time; the Cortina Express and other lines have first and last times).
- `pistes.build_lifts`: read `ref` by OSM id (the two Skyline sections and the Freccia nel Cielo need `CHAIN` and split rows).
- Bind a town spot to the nearest lift bottom station.
- Trip API (`db/api/index.mjs`): add a read entry for `odhdss` with `skipPids` and `skipIds` from the area config, then run the three syncs (`db/sync_live_parsers.mjs` etc.); I did not run them and did not commit `db/api/*`.
- Sella Ronda's `region.json` already names `odhdss` with no `regionIds`: before `aust/shared` is merged it needs its own region id and skip lists, or it would read Cortina's region 1.

## Owner questions
1. DECIDED by the Lead (8 Dec): KEEP IT-32-BZ-19 and euregio. Availability cost: the Advanced Plus brief is withheld for the whole area when Euregio has no current bulletin for BZ-19 (no lift is in it, only the Armentarola run).
2. A9: Passo Giau lifts (Averau, Fedare, Croda Negra) included because the Nuvolau pistes join them to the top of the Averau chair (no lift link, no bus link from Passo Giau): agree?
3. A11: live status from the Open Data Hub (CC0, Dolomiti Superski data, "open" means open today, updated every few hours): agree, and the 10-minute server-side cache?
4. A10: tripPrice 249 +-60 EUR (one Christmas-week source): keep or replace?
5. Does the Cortina Skyline carry skiers down, and the Ra Valles – Cima Tofana cable car (`rideDown` assumed, `confirm`)?
6. S37 (one run a day) and Cortina Express times: confirm for 2026/27. Armentarola taxi price and the Alta Badia link note.
7. Names: "Colfiere – Cortina (ski way)" (OSM calls it Taiarezze, an Auronzo name; Stries 44 or Skiweg Rumerlo 45?). Do the Col Tondo lifts and runs at Cortina town belong to the network (now removed)?
8. ODH second record 1_1796635792 for Col Drusciè – Ra Valles: which one is current?

## Handback
Round 1 complete. Commit SHAs are in the Lead report. Adapter: `aust/shared` 826f9c4.

## Round 3 (8 Dec 2026): done (Verifier G D1 to D10)
Done (details per defect in NOTES.md, section "Round 3"): D1 source-difference table + `dataNotes`; D2 Olimpia/Lagazuoi/Canalone texts; D3 `rideDown` in `dataNotes` and lift card `note` (Cima Tofana, Skyline 1 and 2), Fedare/Croda Negra wording; D5 count 11, season-end `confirm` on Col Gallina, Falzarego and Faloria; D7 `.bak` removed, usage line fixed; D8 `seasonNote` hours; D9 and D10 noted in NOTES (no format change possible / source difference). Seed regenerated (area notes changed), still re-runnable and NOT applied. Data rebuilt only for the lift notes (`prep_research.py` stage 1d, `build.py`); runs unchanged, so run_facts/slope_grid not re-run.

Not done here, shared requests (new):
- D6: `wx/cortina-dampezzo-calm.json` weather fixture and a `TREELINE` entry in `source/app/snowrules.js` (2000 or 2100 m with a source; default 2000 applies silently). Zell and Sölden have neither either.
- D9: the `roads.json` link has one time `t` for both directions (S33 Lacedel to Pocol 8 min, back 4 min); a per-direction time would need a shared change in `places.links()` and the router.
- D3: a direction tag ("rides down: assumed") on lift cards.
- D4 (Lead): Sella Ronda `regionIds` before `aust/shared` merges (already listed above).
