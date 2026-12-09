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
1. (done in Round 2) Screenshots.
2. Bus times: read the VVT GTFS for lines 4010 / 4004 (licence text first), fill `first` / `last` / `every_min` in `research/transport.json`, then `<venv>/bin/python source/regions/kitzbuehel/build.py` (bus links appear), `run_facts.py` is not affected.
3. Camera (`region.json` r 30000 / rPhone 62000) and origin are set from the box size, not tuned in a browser.
4. Re-run order after any OSM refresh: `<venv>/bin/python -W ignore source/regions/kitzbuehel/prep_research.py --apply`, then `build.py --refresh-osm`, `prep_research.py --apply --places`, `build.py`, `run_facts.py kitzbuehel`, `slope_grid.py kitzbuehel`, `node db/gen_seed.mjs kitzbuehel source/regions/kitzbuehel/db/seed_kitzbuehel.sql` + `python3 source/regions/kitzbuehel/db/make_rerunnable.py`. (`--places` needs a first build for `data.json`; run_facts took about 8 minutes the first time, BEV blocks are cached.)
5. (done in Round 2) `tests/areas/kitzbuehel.test.mjs`; `tests/conditions/foundation.test.mjs` untouched.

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

## Round 2 (done, 7 Dec 2026)
- Merged `release/areas-austria-italy` (Obertauern); screenshots at 390x844 looked at (overview, run card Streif, hut card, Day Planner, Advanced Plus mixed Euregio + at-05); 3 kept in `docs/areas-austria-italy/screens/kitzbuehel/`; camera fixed (tx/tz -900, rPhone 42000).
- Route check found a real defect (159 of 597 routes failed): fixed `rideDown` on the 3-S-Bahn (D9, confirm) and Kirchberg `lift_access` (Gaisbergbahn, Seewiesen) -> **565 of 597**; 15 of 15 key routes at 08:00, 11:30 and 17:30. Remaining 32 explained in NOTES (practice lifts Reith / Aschau, valley ski-route ends, 13 town spots bound to dead-end run ends).
- Streif: stitched race course (OSM pieces + three pieces shared with the family run) 3361 m (+1.5%), drop 856 m (-0.5%) against 3312 / 860 m: within 5%, tested. The run card still shows the black pieces only (2.8 km). Five other biggest official lengths differ by 16-51% from the OSM sums (source difference): documented, owner/Lead question.
- Buses: no times, so no bus edge; no sector depends on a bus; walk links kept.
- Tests: `tests/areas/kitzbuehel.test.mjs` (9 pass); live test (6 pass, scratch copy of aust/shared + area); full suite 8 fail = 4 known DB + 4 pending db/api copies; `skiday_lap.mjs` PASS.
- Marks: all lifts `confirm_fields` base_m, top_m, ride_min (+ season dates / closing time); repeated confirm_note bug fixed.

### Shared-code requests added in Round 2
- Bind a town-spot to the nearest lift bottom (`nearestV(p.x, p.z, 'lift')`) like town places, or join a run end to a lift station within about 450 m: 13 bar spots in Kitzbühel and Kirchberg cannot start a route (dead-end valley run end is their nearest vertex).
- The town place binds to the nearest lift bottom even when that lift is an unconnected practice lift (Kirchberg: Seewiesen): prefer a lift in the main network.

### Left after Round 2
1. Owner/Lead: 3-S-Bahn ridden downhill (confirm with KitzSki); the 6 official run lengths 25-50% off OSM (treat as confirm, or ask the operator); whether practice lifts Reith and Aschau and the dead-end valley ski routes need a bus entry (needs times).
2. `db/sync_live_parsers.mjs`, `sync_conditions.mjs`, `sync_wx.mjs` at the joint Check; the `LIVE` entry for `kitzbuehel` in `db/api/index.mjs`.

## Round 3 (done, 7 Dec 2026): fixes after Verifier G
- D1: stopgap connectors (`build.py` CONNECT, 170 m Streif end to Hahnenkammbahn base, 225 m Fleck valley end to Fleckalmbahn base; flagged `stopgap`): 11 of 13 bars can start a route; route_check --all 574 of 591 found (17 fail: practice lifts, valley ski-route ends, Eisbar and Kupferstub'n in Kirchberg at 612 m).
- D2: no card-note field exists; the data note now says the Streif card measures only the race-course pieces (2.8 km vs 3.3 km). D3: Ki-West and Stanglalm runs removed (runs 296 to 294 with 2 connectors; run_facts and slope grid re-made, seed regenerated). D4: "32" named as Hieslegg run 32; "Skiroute" and the unnamed connector pieces documented. D5, D6, D7 text and marks done; D8-D10 wording in NOTES.
- Tests: kitzbuehel.test.mjs 10 pass; lap check PASS; suite 8 failures (4 DB-only + 4 db/api copies).
- Shared-code requests (open): bind spots to the nearest lift bottom (then delete CONNECT in `build.py`); a run `note` on the card.
- Left: owner/Lead items in Round 2; Eisbar and Kupferstub'n; practice lifts at Reith and Aschau need bus times.
