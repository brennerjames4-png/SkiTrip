# Sölden (Gaislachkogl, Giggijoch with Hochsölden, Rettenbach and Tiefenbach glaciers): status (Area Builder F, round 1, 7 Dec 2026)

Branch `area/soelden` (from `release/areas-austria-italy` bd65e6e), worktree `.worktrees/area-soelden`. Area stays `hidden: true`. Live adapter is on `aust/shared`, commit `2ca1317` (on top of Kitzbühel's `9791542`).

## Built
- `region.json` (two season areas, three operator sub-areas, 10 weather points, avalanche `euregio` `AT-07-20`, two booking towns, tripPrice 170 +/- 60 EUR `confirm`, help text with OSM/ODbL + BEV lines, `live` -> adapter `soelden`), `build.json`, `patches.json` (3 removed runs), `build.py` (Overpass list, CHAIN Rotkoglbahn, FUNI Zentrum Shuttle), `prep_research.py`, built files, `run_facts.json`, `slope.json`, `roads.json`, `db/seed_soelden.sql` (57 places, re-runnable, NOT applied), `checks/` (avalanche proof, route check + result, graph gaps, ski-day lap), `tests/areas/soelden.test.mjs` (8 pass), `NOTES.md`.
- Counts: runs 58 on the official list (57 current + Piste 19 second row folded), 52 matched, 183 OSM pieces; lifts 31 official / 30 drawn; huts 18 of 21 drawn; spots 37 of 39 drawn; bus lines 17 entries (149 of 180 stop rows positioned), links 1 bus (line 60, Gaislachkoglbahn I - Giggijochbahn, 600 s) + 8 walk.
- Size: 109.1 km drawn (105.2 named) vs the operator's 144-147 km. World Cup slope = piste 31: model 1083 m / 314 m drop against 1198 m / 370 m (OSM line starts at the lift top; outside 5%, explained in NOTES). Routing 352 of 370; key journeys all found.
- Avalanche proof: 62 lift ends and 5190 run nodes all in `AT-07-20`; nearest other region 91 m (village edge, `AT-07-22`).
- Live adapter (`aust/shared` 2ca1317): parser, adapter, real fixture, test (6 pass); `region.json` `live` points at it.

## Left (exact next steps, round 2)
1. `git merge release/areas-austria-italy` into `area/soelden` first (the Lead may have moved it).
2. Screenshots at iPhone size on port 8701: `<venv>/bin/python source/pipeline/shot.py` (see its docstring; overview, a run card (Piste 31 / World Cup), a hut card (ice Q), Day Planner, Advanced Plus brief); keep 2-3 small PNGs in `docs/areas-austria-italy/screens/soelden/`. Tune `camera` (r 16000 / rPhone 30000 are from the box size), `skirt` and `hBase` while looking.
3. Open Day Planner and the Advanced Plus brief in the page once (mixed sources not needed: one Euregio region).
4. Decide with the Lead whether to add stopgap connectors for the 17 bars (as Kitzbühel's `CONNECT`) or wait for the shared fix below.
5. Re-run order after any OSM refresh: `<venv>/bin/python -W ignore source/regions/soelden/prep_research.py --apply`, `build.py --refresh-osm`, `prep_research.py --apply --places`, `build.py`, `run_facts.py soelden`, `slope_grid.py soelden`, `node db/gen_seed.mjs soelden source/regions/soelden/db/seed_soelden.sql`, `python3 source/regions/soelden/db/make_rerunnable.py`; then `python3 source/pipeline/assemble.py` for the browser checks (restore `source/app/index.html` with `git checkout` afterwards).
6. Verifier G, then fixes (Kitzbühel and Obertauern needed 3 rounds).

## Shared-code requests (for the Lead; none made in this branch)
- `db/api/index.mjs`: a `LIVE` read entry for `soelden`: `'soelden': { minItems: 25, read: async () => LiveParsers.soelden(await getText('https://www.soelden.com/en/live-information/status')) }`, 10-minute cache (policy: 10 min between 08:00 and 17:00 is all that is useful; the page updates daily from 08:00), then `node db/sync_live_parsers.mjs`, `sync_conditions.mjs`, `sync_wx.mjs` at the joint Check (`tests/live/live.test.mjs` copy-is-current fails until then).
- Bind a town spot to the nearest lift bottom (`nearestV(p.x, p.z, 'lift')`) like town places, or join a run end to a lift station within about 450 m: 17 bars cannot start a route to the town (same as Kitzbühel).
- `regionkit/places.py:132`: a `lift_access` row with `stop: null` crashes (`a['stop'].split`); worked around here with `stop: ""` in `prep_research.py`. `build_region.py:228-233` guard not hit.
- `pistes.py build_lifts` reads only `aerialway` tags: a funicular drawn as `railway=funicular` (Zentrum Shuttle) is not drawn; added area-locally in `build.py` (FUNI). `official_letter` passes unknown research letters (`d`, `f`) straight to the app; mapped in `prep_research.py`.

## Owner questions (recommendation first)
1. A3 live status from soelden.com's page every 10 min between 08:00 and 17:00 (hourly outside): yes (no clause against it; optional mail to info@oetztal.com).
2. Gletscherexpress ridden downhill too (assumed, `confirm`): confirm with Bergbahnen Sölden; its altitudes look low for a 1.6 km line.
3. World Cup slope = piste 31 (by position, `confirm`): accept or ask.
4. Operator groups used for sub-areas (our earlier geography dropped): accept.
5. Run labels `Piste n` (no names published): accept. Piste 19 listed twice and drawn once: accept.
6. BEV attribution wording (A6) and trip price 170 +/- 60 EUR (confirm, thin sample): accept or give figures.
7. Whether a day ticket alone pays the bus (Ötztal Guest Card does): not stated; glacier skibus stops and times unpublished.

## Handback
Round 1 done (about 80 tool calls). Next: round 2 per "Left". Commit SHAs: see the Lead report (area commit on `area/soelden`; adapter `2ca1317` on `aust/shared`).
