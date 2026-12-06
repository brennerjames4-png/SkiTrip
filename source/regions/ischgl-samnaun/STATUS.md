# Ischgl-Samnaun: builder handback (card F, 7 Dec 2026)

Slug `ischgl-samnaun`, branch `area/ischgl-samnaun`. Stopped at the tool-call limit with the data build, live status and seed done; verification of the app (screenshots, route, ski-day check) not done.

## Built (committed)
- region.json (hidden, showUnconfirmed), build.json, patches.json (14 nameRuns), `build.py`, `prep_research.py`, all pipeline output files, `run_facts.json` (310 runs), `slope.json`, `db/seed_ischgl_samnaun.sql` (not applied), NOTES.md (decisions and checklist).
- Counts: runs 85 of 88 official matched (310 map pieces), lifts 41 of 46 (5 conveyors not drawn), huts 17, spots 23 (of 35), bus links 1 + 2 walk, OSM buildings 804, towns 2.
- Live adapter (separate commit): `LiveParsers.ischgl`, status.js `ischgl`, trip API source, `tests/live/ischgl.test.mjs` (4 pass), fixtures from the real pages; `node db/sync_live_parsers.mjs --check` up to date; `tests/live/live.test.mjs` 10 pass.
- `assemble.py` validates the area (all 11 areas pass `tests/areas/validate_check.py`).

## Tests (`node --test tests/**/*.test.mjs`): 168 tests, 8 fail
4 are the known pg-only files (catalogue, groups, live/daily, strava). **4 are new and caused by the new area, in shared files:**
1. `tests/conditions/foundation.test.mjs` "live areas: every region ID goes to the same source as before": its table does not know `ischgl-samnaun` CH-7121 (now `slf`, correct). The test table needs the new area.
2. `db/api/index.mjs` conditions copy out of date: run `node db/sync_conditions.mjs` after merging all areas (fails 2 tests).
3. wxpoint / weather areas copy out of date: run `node db/sync_wx.mjs`.
I did not run the syncs: five builders edit the same marked blocks; the Lead runs them once after merging.

## Not done (honest list)
- **No screenshots** (overview, run card, hut card, Day Planner, Advanced Plus brief): Playwright is not importable in `venv313` and installing it is a download. Run `shot.py` with `?region=ischgl-samnaun` (needs `assemble.py` for the page).
- **Cross-sub-area route Ischgl - Samnaun not proven** (needs the page in a browser). Data basis: Ravaisch L1/L2 gondolas, Alp Trida lifts and runs 60-81 to the village, Idalp - Alp Trida runs 63/64/72a, all matched. Check for islands in the routing graph (Musella lift P1 has no link: bus time missing, 1.5 km from Ravaisch).
- `checks/skiday_lap.mjs` not written. 2 runs drawn uphill by OSM (run_facts: indexes 79, 127). Advanced Plus brief, Day Planner, offline, Booking/Airbnb links (not tested) not viewed.
- Avalanche ids not checked against polygons. Compatsch, Laret, Mathon: no village boxes or labels. 12 spots without a position. Run 41 black row and 62b missing from OSM.

## Shared-code requests
1. `pistes.py`: (a) join OSM way chains for multi-section lifts (area-local `build.py` CHAIN does it now); (b) let `nameRuns` tell two official rows with the same name and number apart (run 41); (c) prefer an official `osm_id` over a name match (as Portes du Soleil asked).
2. Update the foundation test table (see Tests 1) and run the two syncs after merge.
3. `db/api/index.mjs` `LIVE_SOURCES['ischgl-samnaun']` (+ `let ischglRuns`) is a hand edit outside the markers: review. API redeploy needed for the live status on the web.

## Owner questions
1. Samnaun 2026/27 bus timetable (SamnaunBus 951, ski bus 952): not published on 6 Dec; stop order only from the 2023 table, no times used. Re-read after the winter PDF appears.
2. Samnaun's own operating-hours page was unreadable: Swiss season dates are the operator's joint page (unconfirmed). Ikon Pass terms for Ischgl-Samnaun: page 404, not recorded.
3. Twinliner L1 renovation: confirm it opens on 26 Nov (the live page showed it open on 6 Dec, 08:15-16:30).
4. Booking.com / Airbnb search wording for Ischgl and Samnaun was not tested.

Last commit: see `git log` on the branch.
