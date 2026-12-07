# Paradiski (card F): Builder status, handback 3 (7 Dec 2026, after VERIFY.md)

Worktree `.worktrees/area-paradiski`, branch `area/paradiski`. Nothing pushed, merged, applied to Neon or deployed. Rebuild steps are at the top of the "Builder notes" in NOTES.md.

## VERIFY.md items
- **D1 fixed** (high): `paradiskiLumi` reads both shapes of the Lumiplay `dynamicPoiData` (`{poi}` and `{items,totals}`); fixture of the new shape (one fresh GET, `tests/live/fixtures/paradiski_lumiplay_dynamic_items.json`), tests for both, `node db/sync_live_parsers.mjs` run and `--check` clean. The new feed carries all 556 pois, so the 51 Les Arcs / Peisey / Villaroger lifts that exist in the operator data now carry their Lumiplay id (joined by name from `research/lumiplay_static.json`) and get live status by id; the lesarcs.com page fills lifts without an id (1) and gives the Les Arcs runs. API guard: 250 Lumiplay rows + 40 Les Arcs lifts (the dead `region.json live.minItems` 400 is now consistent with total rows).
- **D2 fixed**: Arc 1600 Arpette 2030 to 2415 m, 1303 m, 09:10 to 16:20, own season note. Cause: shared `build_region.py` looks the official row up by name, so the second "Arpette" took the first row's season and first ride. Fixed area-locally in `build.py` (`fix_duplicate_names`, nearest altitudes). Shared-code request below.
- **D3 fixed**: 51 Les Arcs lift rows use the operator's altitudes and lengths (`altitude_source` names the Lumiplay id; terrain-estimate flag cleared). Funicular keeps its researched station altitudes (the feed's 805/1615 m differ from the drawn ends).
- **D4 fixed**: Chalet du Plan Bois phone +33 6 09 34 37 88 (huts.json, research/huts.json).
- **D5 fixed**: funicular 12 Dec 2026 to 25 Apr 2027 (lifts_official, area "Bourg-Saint-Maurice" in region.json and the seed SQL). The Fri/Sat late departures to 17 Apr in the verifier's note were not added (not checked by me).
- **D6 fixed**: avalanche ids stay FR-06, FR-10; note text and the research line rewritten (La Plagne, Montalbert, Montchavin, Les Coches, Champagny = FR-10; Peisey-Vallandry, Les Arcs, Villaroger = FR-06).
- **D7 partly**: cause found, true figure reported, only the justified pieces added. Of 114 official runs with a length and drawn pieces, **21 are within 5%** (43 more than 5% short, 50 more than 5% long). The NOTES.md claim "most within 5%" is corrected. Short runs: OSM names only part of the run (Laines 25 m of 3270, Leitchoums 781 of 2017, Geisha 2248 of 3015, Les Bois 2123 of 2804, Combe stops about 60 m below the official top); the rest is unnamed or differently named. Added 8 ways to 7 runs (same name in a neighbouring area, or the only unnamed way joining the run end, total kept within +5%). Closing the rest means guessing the official route; not done. Mont de la Guerre, Bozelet, Geisha, Les Bois, Combe, Hara-kiri remain short.
- **D8 fixed except Millerette (documented)**: Glaciers 1 way 1187199368 is the 'retour Roche de Mio' leg, now matched to that row; the 'vers Live 3000' row has no OSM line and is not drawn; the gondola is `rideDown` (operator lists two rows; marked confirm). Islands: **115 of 116 reachable both ways** (was 112), all towns both ways. Millerette: true OSM dead end (its way ends touch only its own green loop and the base of Bois de Saule; nearest other pistes 63 and 76 m, no path or road); no link invented. A 79 m OSM `piste:type=connection` ("Acces telecabine Glaicers") exists at Roche de Mio but the pipeline does not read `connection` pistes; not needed after the fix.
- **D9 not a data fault (from code reading, not reproduced in the page)**: runs drawn as several pieces are merged by name in the planner's loop key (`dayplan.js:185`, `key: lift + '>' + sorted run names`), so pieces are not counted as separate runs. The repeats are the planner's own rule: up to 3, 4 or 6 laps of one loop a day (`dayplan.js:63 loopCap`) with a repeat penalty (`dayplan.js:628-651`), which lets a Montchavin day (few lifts: Plan Leschaux drag, Dos Rond chair) repeat Mont Blanc. 156 of 337 run names are drawn as several pieces (up to 13), which is normal for OSM. Shared-code request: a lower `loopCap` or a stronger repeat penalty where the zone has few loops; not edited.

## Counts
Lifts 116 of 128 drawn; runs 208 of 254 official matched (1137 pieces, run_facts and slope.json rebuilt, 1137 runs); huts 42; spots 60 (19 without a position); links 4; buildings 4214. Live ids: all 116 drawn lifts and 238 run pieces.

## Checks run
`node --test tests/live/paradiski.test.mjs tests/live/live.test.mjs tests/runfacts tests/slope tests/foundation`: 48 pass. paradiski.test.mjs 9 pass (both shapes, ids on the feed, matching, daily rule, verifier fixes). `checks/skiday_lap.mjs` PASS (2 lifts, 2 runs, hut stop). `checks/islands.py`: 115 of 116. Whole-repo run earlier: 162 of 170, failures only `pg` missing (4) and the API-copy sync tests.

## Still open
- Run-length shortfalls above; 46 official runs and 12 official lifts not matched or drawn; 19 spots without a position; 9 run pieces drawn uphill (run_facts reads them downhill; arrows not checked).
- Les Arcs page "open" value unverified (all "closed" before the season); the Lumiplay feed changed shape within hours on 6 Dec.
- Advanced Plus / Day Planner screenshots of my own not taken (the verifier took them); `perf_bench.mjs` not run.
- The Vanoise Express has a Lumiplay id (3706) and now gets live status by id; the Express hours are still unpublished.

## Shared-code requests
- `source/pipeline/build_region.py` (~line 190, lifts_official.json writer): look the official row up by name; two lifts with one name get the first row's `open` and `season`. Pair by osm_id or sub_area (area-local workaround in `build.py`).
- `source/app/dayplan.js:63, 628-651`: repeat laps of one loop, see D9.
- `source/pipeline/regionkit/pistes.py:210`: `piste:type=connection` ways are not read (79 m link at Roche de Mio); optional.
- At merge: `node db/sync_wx.mjs` and `node db/sync_conditions.mjs`; `publish.py` for the catalogue entry.

## Owner questions
- Q1 live policy (once a day implemented). Vanoise Express hours; funicular late departures (Fri/Sat to 17 Apr per the verifier).
- Glaciers 1 gondola in both directions: confirm.
