# Sölden (Gaislachkogl, Giggijoch with Hochsölden, Rettenbach and Tiefenbach glaciers): status (Area Builder F, round 3, 7 Dec 2026)

Branch `area/soelden` (from `release/areas-austria-italy` bd65e6e, still current in round 2), worktree `.worktrees/area-soelden`. Area stays `hidden: true`. Live adapter is on `aust/shared`, commit `2ca1317` (on top of Kitzbühel's `9791542`).

## Built
- `region.json` (two season areas, three operator sub-areas, 10 weather points, avalanche `euregio` `AT-07-20`, two booking towns, tripPrice 170 +/- 60 EUR `confirm`, help text with OSM/ODbL + BEV lines, `live` -> adapter `soelden`), `build.json`, `patches.json` (3 removed runs), `build.py` (Overpass list, CHAIN Rotkoglbahn, FUNI Zentrum Shuttle), `prep_research.py`, built files, `run_facts.json`, `slope.json`, `roads.json`, `db/seed_soelden.sql` (57 places, re-runnable, NOT applied), `checks/` (avalanche proof, route check + result, graph gaps, ski-day lap), `tests/areas/soelden.test.mjs` (8 pass), `NOTES.md`.
- Counts: runs 58 on the official list (57 current + Piste 19 second row folded), 52 matched, 184 OSM pieces (183 + the round 2 connector); lifts 31 official / 30 drawn; huts 18 of 21 drawn; spots 37 of 39 drawn; bus lines 17 entries (149 of 180 stop rows positioned), links 1 bus (line 60, Gaislachkoglbahn I - Giggijochbahn, 600 s) + 8 walk.
- Size: 109.1 km drawn (105.2 named) vs the operator's 144-147 km. World Cup slope = piste 31: model 1083 m / 314 m drop against 1198 m / 370 m (OSM line starts at the lift top; outside 5%, explained in NOTES). Routing: see Round 2 below (492 of 496).
- Avalanche proof: 62 lift ends and 5190 run nodes all in `AT-07-20`; nearest other region 91 m (village edge, `AT-07-22`).
- Live adapter (`aust/shared` 2ca1317): parser, adapter, real fixture, test (6 pass); `region.json` `live` points at it.

### Round 2 (done)
- Merge: already up to date. **Camera tuned** (`region.json`: tx -400, tz 300, r 11500, rPhone 20000, th -0.8); screenshots overview, run card (Piste 31), hut card (ice Q), Day Planner (full day, 33 mi, 18 lift rides, lunch s'Finale, coffee break) and Advanced Plus brief (Euregio AT-07-20, Weißkugel Group, Tyrol credit with CC BY 4.0) looked at; 3 kept in `docs/areas-austria-italy/screens/soelden/{overview,runcard,advplus}.png`. Console clean (only the dev weather fixture 404); `live` entry read in a scratch page with the `aust/shared` adapter.
- **Routes:** full area (`--all --lifts --towns`, 11:30) **492 of 496** (was 352 of 370): the 4 failures are Seiterjöchl bottom (twice) and Sonnblick (hut and spot). Key journeys **22 of 22 at 08:00, 11:30 and 17:30** (village to Rettenbach glacier 56 min, to Tiefenbach 1 h 11, Hochsölden both ways, Gaislachkogl and Giggijoch both ways). Results: `checks/route_check_result.txt`, `checks/route_check_key_times.txt`.
- **Stopgap** (`build.py` CONNECT): one 352 m straight connector (flagged `stopgap`) from the end of Piste 21 to the Zentrum Shuttle base: the 15 village bars and restaurants can now start a route. Sonnblick left unconnected (no faithful path, 520 m). Run pieces 184; `run_facts.json`, `slope.json` re-made; seed unchanged (57 places).
- **World Cup slope:** model 1083 m / 314 m drop vs 1198 / 370 (-9.6% / -15.2%); no OSM piste way above the lift top (2990 m), so no faithful extension; stays a `confirm` row; card shows the official 1198 m and a measured 320 m drop; the data note in the app explains it.
- **Altitudes:** Gletscherexpress BEV 2669-2751 m vs listed 2672-2756 (real, flat valley link; remark resolved). Six other lifts differ by more than 10 m from BEV and carry notes (Gaislachalm -146 m both ends unresolved).
- **Tests:** area test 9 pass; live test 6 pass (scratch copy of `aust/shared` + area); `skiday_lap.mjs` PASS; per-file suite 233 pass, 8 failing files = the 4 DB-only + 4 pending `db/api` copies.

### Round 3 (done, after Verifier G: PASS with defects, no blockers)
- D1: one sentence in `dataNotes` about the 352 m stopgap link (geometry and `stopgap` flag unchanged). D2: source-difference table in `NOTES.md` (8 runs) plus one line in `dataNotes`. D3: `NOTES.md` states both Piste 31 figures (list 2,400 m; World Cup course 1,198 m) and OSM way 317701002 as the whole-slope source (not drawn). D5: Rettenbach Market Restaurant now under Glacier; Gaislach Alm altitude `confirm` with a note; s'Finale phone left null (`confirm`). Seed regenerated (re-runnable, not applied).
- D6 / D7 / D8 / D9: see the notes below; no data changed for them.

## Left
1. Verifier G (then fixes: Kitzbühel and Obertauern needed 3 rounds). Things to look at: the Intermediate Day Planner plan stays on the village side and repeats laps; Sonnblick cannot start a route; Seiterjöchl bottom is reachable only from above; the tunnel is one-way in OSM.
2. Owner and Lead decisions below (A3 live, WC slope, Gletscherexpress both ways, trip price, BEV wording).
3. Re-run order after any OSM refresh: `<venv>/bin/python -W ignore source/regions/soelden/prep_research.py --apply`, `build.py --refresh-osm`, `prep_research.py --apply --places`, `build.py`, `run_facts.py soelden`, `slope_grid.py soelden`, `node db/gen_seed.mjs soelden source/regions/soelden/db/seed_soelden.sql`, `python3 source/regions/soelden/db/make_rerunnable.py`; then `python3 source/pipeline/assemble.py` for the browser checks (restore `source/app/index.html` with `git checkout` afterwards). Round 2 used the cache only (no Overpass).
4. Size shortfall (109 km drawn vs 144-147 km operator) cannot be fixed from OSM; unchanged.

## Shared-code requests (for the Lead; none made in this branch)
- `db/api/index.mjs`: a `LIVE` read entry for `soelden`: `'soelden': { minItems: 25, read: async () => LiveParsers.soelden(await getText('https://www.soelden.com/en/live-information/status')) }`, 10-minute cache (policy: 10 min between 08:00 and 17:00 is all that is useful; the page updates daily from 08:00), then `node db/sync_live_parsers.mjs`, `sync_conditions.mjs`, `sync_wx.mjs` at the joint Check (`tests/live/live.test.mjs` copy-is-current fails until then).
- Bind a town spot to the nearest lift bottom (`nearestV(p.x, p.z, 'lift')`) like town places, or join a run end to a lift station within about 450 m: 15 village bars could not start a route to the town (same as Kitzbühel); worked around area-locally in round 2 with a 352 m stopgap connector (`build.py` CONNECT, flagged `stopgap`); remove it when the fix lands. Sonnblick (Hochsölden) still cannot start a route (its nearest station is 520 m away).
- A run `note` field on the card (as asked for Kitzbühel's Streif): the World Cup slope card cannot say "line starts at the lift top, race start about 50 m higher"; only the app's data note says it.
- Optional: a weather fixture `tests/conditions/fixtures/wx/soelden-calm.json` would remove the dev-mode 404 (no app error; the map says "Weather unavailable").
- `regionkit/places.py:132`: a `lift_access` row with `stop: null` crashes (`a['stop'].split`); worked around here with `stop: ""` in `prep_research.py`. `build_region.py:228-233` guard not hit.
- `pistes.py build_lifts` reads only `aerialway` tags: a funicular drawn as `railway=funicular` (Zentrum Shuttle) is not drawn; added area-locally in `build.py` (FUNI). `official_letter` passes unknown research letters (`d`, `f`) straight to the app; mapped in `prep_research.py`.

- **Day Planner (D6, D7), shared planner behaviour, owner note; no data changed:** Beginner plans are empty at Sölden ("This ski area has no runs open at Beginner level today": 31 beginner-fit run pieces exist, 8.2 km, but none is a whole lift-served descent at that level); Intermediate plans stay on the village side (Gaislachkoglbahn I, Innerwald, Stabele, Zentrum Shuttle) and repeat laps; Intermediate and Advanced never reach the glacier (a 1 h+ lift chain away, the day must return to the start); Advanced reaches Giggijoch and Hochsölden. The same shape shows in Kitzbühel and Mayrhofen. Needs a planner decision (reach and variety rules), not area data.
- **Avalanche (D8):** no change. The joint Check should re-run `checks/avalanche_proof.py` with the AT-07 micro-region polygons (`<AT-07.geojson>`; the builder's proof file lists 62 lift ends and 5,190 run nodes in AT-07-20, nearest other region 91 m).

## Owner questions (recommendation first)
1. A3 live status from soelden.com's page every 10 min between 08:00 and 17:00 (hourly outside): yes (no clause against it; optional mail to info@oetztal.com).
2. Gletscherexpress ridden downhill too (assumed, `confirm`): confirm with Bergbahnen Sölden. Its altitudes are right (BEV agrees within 5 m; a flat valley link). Also ask whether the Piste 38 ski tunnel can be used in both directions (OSM says one way, Rettenbach to Tiefenbach) and for Gaislachalm's true altitudes (listed 146 m above the ground).
3. World Cup slope = piste 31 (by position, `confirm`): accept or ask.
4. Operator groups used for sub-areas (our earlier geography dropped): accept.
5. Run labels `Piste n` (no names published): accept. Piste 19 listed twice and drawn once: accept.
6. BEV attribution wording (A6) and trip price 170 +/- 60 EUR (confirm, thin sample): accept or give figures.
7. Whether a day ticket alone pays the bus (Ötztal Guest Card does): not stated; glacier skibus stops and times unpublished.

## Handback
Round 3 done. Left: nothing new for the builder. Open: Sonnblick cannot start a route; Seiterjöchl bottom unreachable from the village; World Cup slope short (documented, `confirm`, needs the card note field); size 109 of 144-147 km; Gaislachalm altitudes; Day Planner shape (owner note above); live read entry and `db/sync_*` at the joint Check. Commit SHAs: see the Lead report.
