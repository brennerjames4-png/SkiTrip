# West areas: regression run after Phase 0 + terrain (card H, QA/Regression)

**Date:** 7 Dec 2026
**HEAD:** `4f062d3` (`west/shared`: Phase 0 + terrain merged)
**Baseline:** `18ea3b5` (before Phase 0), and `FOUNDATION.md` "Test results vs baseline"
**Scope:** run and report only. No code changed, nothing pushed, `publish.py` not run, no Neon touched, `perf_bench` not run.

## Setup notes (no repo files changed; all links are git-ignored)

- `tests/areas/node_modules`, `tests/groups/node_modules` and `mobile/node_modules` are symlinks: the first two to `live-weather`, `mobile` to the main checkout (three.js). No `npm ci` was possible (no lock files), nothing installed.
- Python is the read-only `venv313` (numpy, Pillow, playwright). `source/.venv` does not exist in this worktree, so `phase0_shots.py` and `shot.py` were run from scratch copies that use `venv313` and bind port 8702 instead of a random port. Copies live in the scratchpad, not the repo.
- Browser: `chromium_headless_shell-1217` via `CHROME=` (cached; default 1223 is not installed).
- perf_verify ran against the repo root served on port 8702 (`PAGE=http://127.0.0.1:8702/index.html`). Its output went to the scratchpad.
- Node tests ran one file at a time (Node 24.9.0). The combined glob was not used.

## Checks

| Check | Command | Result | vs baseline |
|---|---|---|---|
| Node unit tests (per file, 29 files) | `node --test <file>` for each `tests/**/*.test.mjs` | 204 tests: 199 pass, 4 fail, 1 skip | Same as FOUNDATION (204 / 199 / 4 / 1). Same 4 DB-only failures: `areas/catalogue`, `groups/groups`, `live/daily`, `strava/server`. Two fail on `Cannot find package 'pg'`, two on `role "postgres" does not exist` (DB not reachable). Not new |
| pistes | `venv313/bin/python tests/foundation/pistes_check.py` | 92 region checks pass | Same as FOUNDATION (92) |
| guards | `venv313/bin/python tests/foundation/guards_check.py` | 5 checks pass | Same as FOUNDATION (5) |
| runfacts + slope | `node --test` on `tests/runfacts/runfacts.test.mjs` and `tests/slope/slope.test.mjs` | 15 + 13 = 28 pass | Same |
| Groups | `cd tests/groups && sh run-groups-test.sh` | 10 pass, 0 fail | Same |
| Areas npm test | `cd tests/areas && npm test` | validate_check: all 15 areas pass, broken copies rejected; run-db-test 5/5; app.check passed; exit 0 | Same as last run's pass. Count is 15 on both `18ea3b5` and `4f062d3` (region folders) |
| Areas app.check | `node tests/areas/app.check.mjs` | passed, exit 0 | Same. First attempt failed only because `mobile/node_modules` was missing; linked, then passed |
| Weather chip | `node tests/weather/chip.check.mjs` | "weather chip checks passed" | Same |
| DB sync (conditions) | `node db/sync_conditions.mjs --check` | copy is up to date | Same as FOUNDATION |
| DB sync (wx) | `node db/sync_wx.mjs --check` | wxpoint.js copy is up to date | Same |
| DB sync (live parsers) | `db/sync_live_parsers.mjs` | no `--check` flag in this file, not run | n/a |
| perf_verify | `PAGE=http://127.0.0.1:8702/index.html PW=<playwright-core> CHROME=<headless shell> node source/pipeline/perf_verify.mjs west-h` | 24 PASS, 2 FAIL: "pin label shown" (info only) and "route focus fades and boldens runs" (bold 0) | Same two known FAILs as the last run and FOUNDATION |
| Screenshots, Campiglio (14 shots) | `phase0_8702.py west ""` (scratch copy, J=1) | 12 of 14 exact (0.000%). Moving-object noise: desktop-walk 0.001%, desktop-follow 0.001%, mobile-walk 0.000%, mobile-lift 0.002%, mobile-hut 0.002% (1 px label, max channel diff 43), mobile-town 0.001% | Within known noise (FOUNDATION: walk 0.002%, town 0.001%) |
| Screenshots, Les 3 Vallées (overview, desktop + iPhone) | `phase0_8702.py l3v "" "?region=les-3-vallees"` (ONLY=overview) | 0.000% both, 100.00% exact | Same as FOUNDATION (0.000%) |
| Byte-identical regions | `git diff --stat 18ea3b5 -- source/regions/ regions/` | empty | Same (byte-identical) |

Pixel diff: `source/test/pdiff.py` against `docs/areas-west/screens/before/`. Shot scratch output in the scratchpad, not committed.

## Regressions

None. Every check matches the baseline or FOUNDATION numbers. The only deviations are environment setup (symlinks and the port-8702 copies of the screenshot tools), not code.

## Verdict

**PASS**

---

## Merge 2: Grandvalira (7 Dec 2026, card H, QA/Regression)

**HEAD:** `b18aad7` (Grandvalira built, hidden, Verifier PASS after fixes, merged into `release/areas-west`)
**Baseline:** `07b86ce` (before the Grandvalira merge), and the "West areas: regression run" section above (204 tests, same 4 DB-only failures)
**Scope:** run and report only. No code changed, nothing committed or pushed, `publish.py` not run, no Neon touched, `perf_bench` not run. Tracked files unchanged (`git status --short` clean apart from this file). Git-ignored helpers only: `tests/areas/node_modules` and `mobile/node_modules` symlinks (both removed again), `mobile/www/` rebuilt by `app.check` (build output), port 8702 server (stopped before the shots, which needed the port).

### Results

| # | Check | Command | Result | vs earlier run |
|---|---|---|---|---|
| 1 | Node unit tests, per file (29 files) | `node --test <file>` for each `tests/**/*.test.mjs` | 204 tests: 198 pass, 5 fail, 1 skip. The 4 DB-only failures are the known ones (`areas/catalogue`, `groups/groups`, `live/daily`, `strava/server`). The 5th is NEW and expected: `weather/api.test.mjs` "the trip API carries the current copy of wxpoint.js and the areas' weather points" | Was 199 / 4 / 1. Only change: the weather-points test, see item 1a |
| 1a | Cause of the weather failure | `node db/sync_wx.mjs` (writes `db/api/index.mjs`), rerun that one test, then `git checkout -- db/` | After sync: 6 of 6 pass. Restored; `git status --short` clean. `sync_wx.mjs --check` again reports "out of date" (expected, the Lead's joint Check runs the sync) | New, as predicted |
| 1b | The 4 DB-only failures, reason | from the logs | All four: `Cannot find package 'pg'` (no `node_modules` linked in this worktree). The earlier run got past that and failed on `role "postgres" does not exist` for two of them. Still DB-only, not code | Same four tests; failure text differs because of the setup (no `pg` here) |
| 1c | pistes | `venv313/bin/python tests/foundation/pistes_check.py` | 93 region checks pass | Was 92; +1 for Grandvalira |
| 1d | guards | `venv313/bin/python tests/foundation/guards_check.py` | 5 checks pass | Same |
| 1e | DB sync (conditions) | `node db/sync_conditions.mjs --check` | copy is up to date | Same |
| 1f | perf_verify | `PAGE=http://127.0.0.1:8702/index.html PW=<playwright-core> CHROME=<headless shell> node source/pipeline/perf_verify.mjs west-h` (OUT in scratchpad) | 24 PASS, 2 FAIL: "pin label shown" (info only) and "route focus fades and boldens runs" (bold 0). Both are the known FAILs | Same as earlier run and FOUNDATION (24 / 2) |
| 2 | Merge touched nothing outside Grandvalira | `git diff --stat 07b86ce HEAD -- . ':!source/regions/grandvalira' ':!docs/areas-west'` | empty | Same as West run's byte-identical check, now for the whole tree |
| 2a | Forbidden files vs `07b86ce` | `git diff --name-only 07b86ce HEAD` filtered to `index.html`, `source/app/index.html`, `regions/`, `db/migrations/`, `version.json` (Grandvalira excepted) | none changed | Same |
| 3 | Overview screenshots, Campiglio (desktop + iPhone) | `phase0_8702.py campiglio ""` with `ONLY=overview` (copy in scratchpad, pointed at this worktree, port 8702) | desktop-overview 0.000% differing, 100.00% exact; mobile-overview 0.000%, 100.00% exact | Same as the "after" set |
| 3a | Overview screenshots, Les 3 Vallées (desktop + iPhone) | `phase0_8702.py l3v "" "?region=les-3-vallees"` with `ONLY=overview` | desktop-overview 0.000%, 100.00% exact; mobile-overview 0.000%, 100.00% exact | Same as the "after" set |
| 4 | Grandvalira hidden in the area list | assembled page (scratch copy, `assemble.py` run there, not in the worktree): `grandvalira` index entry has `hidden: true`; `source/app/areas.js` `shown()` drops hidden areas unless `?dev=1` or `urc_dev=1`; `tests/areas/app.check.mjs` (hidden areas stay hidden, catalogue split) | `app.check.mjs` exit 0, "all remote-area checks passed". Grandvalira is in the index only as hidden | New area, hidden as intended |
| 4a | Region validation for all areas | `python3 source/pipeline/assemble.py` (in scratch copy; it writes `app/index.html`, which stays out of the worktree) and `tests/areas/validate_check.py` | assemble exit 0, 16 entries (grandvalira `hidden`); validate_check: "all 16 areas pass; broken copies rejected" | Was 15 areas; +1 Grandvalira |

### Regressions

None in the app or the shared code. Everything matches the earlier run or FOUNDATION, except the one expected new failure (1, 1a): the trip API weather-points copy needs `node db/sync_wx.mjs`, which the Lead runs at the joint Check. The earlier run's `source/regions/` byte-identical check was not repeated (the merge changed `source/regions/grandvalira` by design; item 2 covers the rest of the tree).

### Verdict

**PASS**, with one expected failure to clear at the joint Check: run `node db/sync_wx.mjs`, then `tests/weather/api.test.mjs` passes (checked here, then restored).


---

## Merge 3: Alpe d'Huez (7 Dec 2026, card H, QA/Regression)

**HEAD:** `8559c9f` (Alpe d'Huez built, hidden, Verifier PASS after one fix, merged into `release/areas-west`)
**Baseline:** `07b86ce` (before the Grandvalira merge) and the Merge 2 section above
**Scope:** run and report only. No code changed, nothing committed or pushed, `publish.py` not run, no Neon touched, `perf_bench` not run. The `db/` sync steps were run in the worktree and restored with `git checkout -- db/`. Everything else (assemble, app.check, pistes, guards, perf_verify) ran in a scratch copy of the worktree, so the worktree gained no build output. Only `docs/areas-west/REGRESSION.md` was edited.

**Setup notes:** no `node_modules` in the worktree. Scratch copy (rsync, no `.git`) in the scratchpad `m3/root`. Its `mobile/node_modules` links to the main checkout's three.js and @fontsource, and its `tests/areas/node_modules` links to a scratchpad copy of `playwright`. `app.check` in the scratch copy was patched to read `CHROME` for its launch (the default browser, chromium-1234, is not installed; the cached 1217 headless shell is used). The `pg` package is not linked, so the four DB-only tests fail on `Cannot find package 'pg'` as in Merge 2. Screenshot harness copies point at this worktree on port 8702, one job at a time, with `THREE_JS` from the worktree's `mobile/www/vendor`. A read-only `http.server` on port 8702 serves the worktree root for perf_verify and was stopped afterwards.

### Results

| # | Check | Command | Result | vs Merge 2 |
|---|---|---|---|---|
| 1 | Node unit tests, per file (29 files), as the worktree stands | `node --test <file>` for each `tests/**/*.test.mjs` | 204 tests: 196 pass, 7 fail, 1 skip. Four are the known DB-only failures (`areas/catalogue`, `groups/groups`, `live/daily`, `strava/server`). Three are stale `db/api` copies: `weather/api` ("trip API carries the current wxpoint.js"), `conditions/api` ("db/api carries an up-to-date copy of snowrules.js, avalanche.js ...") and `conditions/foundation` ("trip API copy is in sync") | Was 198 / 5 / 1. Two new failures: the conditions copies are now stale because Alpe d'Huez changed the avalanche inputs |
| 1a | Weather copy | `node db/sync_wx.mjs`, rerun `tests/weather/api.test.mjs`, `git checkout -- db/` | 6 of 6 pass | As predicted in Merge 2 |
| 1b | Conditions copy | `node db/sync_conditions.mjs`, rerun the conditions tests, `git checkout -- db/` | `conditions/api` 5/5, `conditions/foundation` 9/9. The other conditions files were already green (`conditions` 12/12, `gates` 10/10, `west` 5/5). The weather sync alone does not clear `conditions/api` | Merge 2 said "copy up to date". That is no longer true on this state |
| 1c | Both syncs together | both syncs, then the three files, then `git checkout -- db/` | `weather/api` 6/6, `conditions/api` 5/5, `conditions/foundation` 9/9. The `--check` commands report "out of date" again after restore, as expected | Clears all three |
| 1d | Totals with both syncs | as 1c, plus the unchanged files | 199 pass, 4 fail (the DB-only four), 1 skip | Same as Merge 2 except the 1 skip is still there and 199 = 198 + 1 |
| 1e | pistes | `tests/foundation/pistes_check.py` (scratch) | 94 region checks pass | Was 93; +1 for Alpe d'Huez |
| 1f | guards | `tests/foundation/guards_check.py` (scratch) | 5 checks pass | Same |
| 2 | Merge touched nothing outside Grandvalira and Alpe d'Huez | `git diff --stat 07b86ce HEAD -- . ':!source/regions/grandvalira' ':!source/regions/alpe-dhuez' ':!docs/areas-west'` | empty | Same |
| 2a | Forbidden files vs `07b86ce` | `git diff --name-only 07b86ce HEAD` filtered to `index.html`, `source/app/index.html`, `regions/`, `db/migrations/`, `version.json` | none changed | Same |
| 3 | Overview screenshots, Campiglio (desktop + iPhone) | `phase0_w.py campiglio-h3` with `ONLY=overview`, then `pdiff.py` against `docs/areas-west/screens/after/campiglio` | desktop-overview 0.000%, 100.00% exact; mobile-overview 0.000%, 100.00% exact | Same as the "after" set |
| 3a | Overview screenshots, Les 3 Vallées (desktop + iPhone) | `phase0_w.py l3v-h3 "" "?region=les-3-vallees"` with `ONLY=overview`, `pdiff.py` against `after/les-3-vallees` and `before/les-3-vallees` | 0.000% and 100.00% exact on both, against both sets | Same |
| 4 | Hidden areas stay out of the normal picker | assembled region index (scratch), `source/app/areas.js` `shown()` drops hidden areas unless `?dev=1`, and `app.check` step 10b | 8 of 17 entries are hidden: `_stub`, `alpe-dhuez`, `grandvalira`, `gudauri`, `ischgl-samnaun`, `mayrhofen`, `paradiski`, `zermatt-cervinia`. `alpe-dhuez` is hidden as intended. No separate picker screenshot was taken | New area, hidden as intended |
| 4a | Region validation, all areas | `assemble.py` in scratch (exit 0, writes `app/index.html` in scratch only), `tests/areas/validate_check.py` | 17 entries. "all 17 areas pass; broken copies rejected" | Was 16; +1 Alpe d'Huez |
| 4b | App check | `node tests/areas/app.check.mjs` (scratch) | exit 0, "all remote-area checks passed", including 10b (an area switched off in the database disappears and does not reopen) | Same as Merge 2 |
| 4c | perf_verify | `PAGE=http://127.0.0.1:8702/index.html PW=<playwright> CHROME=<headless shell> node source/pipeline/perf_verify.mjs west-h` (scratch, OUT in scratchpad) | 24 PASS, 2 FAIL: "pin label shown" (info only) and "route focus fades and boldens runs" (bold 0). The same two known FAILs | Same (24 / 2) |

Other output: `assemble.py` prints a warning that the sella-ronda live source `odhdss` has no adapter in `status.js`. It is not from Alpe d'Huez, and the warning is not a failure. The `validate_check` warning for `brandnew` is the expected one.

### Regressions

None in the app or the shared code. The only new failures are the stale `db/api` copies, which Alpe d'Huez makes visible for the conditions copy as well as the weather copy. They are cleared by the two syncs (1a, 1b). Merge 2's "conditions copy up to date" no longer holds, so the joint Check must run both `node db/sync_conditions.mjs` and `node db/sync_wx.mjs`.

**Not mine, flagged:** during this run `docs/areas-west/SESSION-STATE.md` in the worktree was modified by something else (a session-status edit adding Grandvalira and Alpe d'Huez as built). The modification is not from these checks. I did not revert it. `git status --short` now shows it as the only change besides this file.

### Verdict

**PASS**, with two sync steps for the joint Check: `node db/sync_conditions.mjs` and `node db/sync_wx.mjs`. After both, all of `tests/weather/api`, `tests/conditions/api` and `tests/conditions/foundation` pass. Only the four DB-only tests still fail.

## Merge 4: Verbier 4 Vallées (8 Dec 2026, card H, QA/Regression)

**HEAD:** `c937937` (Verbier 4 Vallées built, hidden, Verifier PASS after fixes; live adapter merged via west/shared; merged into `release/areas-west`)
**Baseline:** `699964c` (the Merge 3 regression commit) and the Merge 3 section above
**Scope:** run and report only. No code changed, nothing committed or pushed, `publish.py` not run, no Neon touched, `perf_bench` not run, no Overpass calls. The `db/` syncs ran in the worktree and were restored with `git checkout -- db/`. Everything else (assemble, app.check, pistes, guards, perf_verify, screens) ran in a scratch copy, so the worktree gained no build output. `git status` in the worktree is clean after the run. Only this file was edited.

**Setup notes:** no `node_modules` in the worktree. Scratch copy (rsync, no `.git`) in the scratchpad `m4/root`. Its `tests/areas/node_modules` links to the scratchpad playwright copy, and its `mobile/node_modules` links read-only to the main checkout's three.js and @fontsource, as in Merge 3. The `pg` package is not linked, so the four DB-only tests fail as before. `app.check` was not patched: the edit to read `CHROME` did not apply (a sed quoting error), and the unpatched run passed with exit 0. Screenshot harness copies (`m4/shot_w.py`, `m4/phase0_w.py`) point at the scratch root, write to scratch `m4/shots`, and bind port 8702 themselves, one job at a time. For perf_verify a read-only `http.server` on port 8702 served the scratch root and was stopped afterwards. Port 8702 was free at each start, and no other process was touched. `dayplan/areas.test.mjs` was skipped in the first pass and passes 6/6 once the synced copies are in scratch.

### Results

| # | Check | Command | Result | vs Merge 3 |
|---|---|---|---|---|
| 1 | Node unit tests, per file (30 files), as the worktree stands | `node --test <file>` for each `tests/**/*.test.mjs` (scratch) | 199 pass, 8 fail, 1 skip. The eight: the four DB-only (`areas/catalogue`, `groups/groups`, `live/daily`, `strava/server`), three stale `db/api` copies (`weather/api`, `conditions/api`, `conditions/foundation`), and `live/live` ("the trip API carries the current copy of live_parsers.js") | Merge 3 ended at 199 / 4 / 1 after its two syncs. The live parsers copy is now stale because `live_parsers.js` changed |
| 1a | Weather copy | `node db/sync_wx.mjs`, then the file | `weather/api` 6/6 | As in Merge 3 |
| 1b | Conditions copy | `node db/sync_conditions.mjs`, then the files | `conditions/api` 5/5, `conditions/foundation` 9/9 | As in Merge 3 |
| 1c | Live parsers copy | `node db/sync_live_parsers.mjs`, then `--check` and `live/live` | `live/live` 10/10; `--check` reports "up to date" | New sync step for the joint Check |
| 1d | Full suite with the three syncs (copied into scratch) | `node --test` per file | 209 pass, 4 fail (the DB-only four), 0 skip, 213 tests | Clears everything except the DB-only four |
| 1e | Verbier live parser test | `node --test tests/live/verbier-4-vallees.test.mjs` | 4/4 pass | New |
| 1f | Other live parser tests | `tests/live/ischgl`, `paradiski`, `zermatt-cervinia` | 4/4, 9/9, 8/8 pass; `live/daily` is DB-only | Same |
| 1g | pistes | `tests/foundation/pistes_check.py` (scratch, venv313) | 95 region checks pass | Was 94; +1 for Verbier |
| 1h | guards | `tests/foundation/guards_check.py` (scratch) | 5 checks pass | Same |
| 2 | Merge touched nothing outside Verbier (diff vs `699964c`, 45 files) | `git diff --name-only 699964c HEAD` | Outside `source/regions/verbier-4-vallees/`: `source/app/status.js`, `source/app/live_parsers.js`, `tests/live/verbier-4-vallees.test.mjs`, `tests/live/fixtures/verbier4vallees_live_information.html`, and five screenshots under `docs/areas-west/screens/verbier-4-vallees/` (advanced_plus_brief, day_planner, hut_card, overview, run_card_attelas). All sit inside the allowed set | Same allowed set as Merge 3, plus the Verbier files |
| 2a | Forbidden files vs `699964c` | filter on `index.html`, `source/app/index.html`, `regions/`, `db/migrations/`, `version.json` | none changed | Same |
| 3 | Overview screenshots, Campiglio (desktop + iPhone) | `phase0_w.py campiglio-m4` (scratch copy, `ONLY=overview`, one job at a time), then `pdiff.py` against `docs/areas-west/screens/after/campiglio` | desktop-overview 0.000%, 100.00% exact; mobile-overview 0.000%, 100.00% exact | Same as the "after" set |
| 3a | Overview screenshots, Les 3 Vallées (desktop + iPhone) | `phase0_w.py l3v-m4 "" "?region=les-3-vallees"` (`ONLY=overview`), then `pdiff.py` against `after/les-3-vallees` and `before/les-3-vallees` | 0.000% and 100.00% exact on both, against both sets | Same |
| 4 | Hidden areas stay out of the normal picker | scratch assemble (`source/app/index.html`), `areas.js` `shown()` | 9 of 18 entries hidden: `_stub`, `alpe-dhuez`, `grandvalira`, `gudauri`, `ischgl-samnaun`, `mayrhofen`, `paradiski`, `verbier-4-vallees`, `zermatt-cervinia`. Verbier is hidden as intended. `shown()` still drops hidden areas unless `?dev=1` | Was 8 of 17; +1 Verbier |
| 4a | Region assembly and validation, all areas | `source/pipeline/assemble.py` (scratch, exit 0), `tests/areas/validate_check.py` | exit 0, 18 entries. "validate_check: all 18 areas pass; broken copies rejected" | Was 17; +1 Verbier |
| 4b | App check | `node tests/areas/app.check.mjs` (scratch) | exit 0, "app.check: all remote-area checks passed", including 10b | Same |
| 4c | perf_verify | `PAGE=http://127.0.0.1:8702/index.html ... node source/pipeline/perf_verify.mjs west-h` (scratch, OUT in scratch) | 24 PASS, 2 FAIL: "pin label shown" (info only) and "route focus fades and boldens runs" (bold 0). The same two known FAILs | Same (24 / 2) |
| 4d | Verbier size | `du` on `source/regions/verbier-4-vallees`; the scratch index `sizes` | Source folder 3.0 MB on disk (research, checks and notes included; publish copies the folder to `regions/`). The app loads 11 files plus `region.json`; the `sizes` entries total 2,447,700 bytes (about 2.4 MB) | New. Assemble writes no `regions/` folder; it writes `app/index.html` only |

Other output: `assemble.py` warns that the sella-ronda live source `odhdss` has no adapter in `status.js`. That warning is not from Verbier and is not a failure. The `validate_check` warning for `brandnew` is the expected one.

### Regressions

None in the app or the shared code. Three stale-copy items for the joint Check, none of them app regressions: `node db/sync_wx.mjs`, `node db/sync_conditions.mjs`, and, new in this merge, `node db/sync_live_parsers.mjs`. `tests/live/live.test.mjs` fails with "live_parsers.js copy is out of date" until the last one runs.

### Verdict

**PASS**, with three sync steps for the joint Check: `node db/sync_wx.mjs`, `node db/sync_conditions.mjs` and `node db/sync_live_parsers.mjs`. After all three, the only failing node tests are the four DB-only tests.

---

## Merge 5: Chamonix (8 Dec 2026, card H, QA/Regression)

**HEAD:** `77170ec` (Merge 5: Chamonix built hidden, on top of Merge 4 Verbier; Verifier PASS after fixes; merged into `release/areas-west`)
**Baseline:** `e4da417` (before the Chamonix merge) and the Merge 4 section above
**Scope:** run and report only. No code changed, nothing committed or pushed, `publish.py` not run, no Neon touched, `perf_bench` not run, no Overpass calls. The `db/` syncs ran in the worktree and were restored with `git checkout -- db/`. Everything else (assemble, app.check, pistes, guards, perf_verify, screens) ran in a scratch copy (rsync, no `.git`, no `node_modules`) at scratchpad `m5/root`, so the worktree gained no build output. Only this file was edited.

**Setup notes:** as in Merge 4. Scratch `tests/areas/node_modules` links to the scratchpad playwright copy, and `mobile/node_modules` links read-only to the main checkout's three.js. The `pg` package is not linked, so the four DB-only tests fail on `Cannot find package 'pg'`. `app.check` needed one change, in the scratch copy only: `chromium.launch()` takes `CHROME` as `executablePath`, because the default `chromium-1234` browser is not installed on this machine (the cached 1217 headless shell is used). The unpatched run failed at browser launch, before any area code ran. Screenshot harness copies (`m5/phase0_w.py`, `m5/shot_w.py`) point at scratch `m5/root`, write to `m5/shots`, bind port 8702 themselves, and ran one job at a time (`J=1`). perf_verify was served from a `python3 -m http.server 8702` on the scratch root, stopped afterwards. Port 8702 was free at each start.

`git status` in the worktree showed ` M docs/areas-west/SESSION-STATE.md` before this run started and still does. It is not from these checks and was not reverted.

### Results

| # | Check | Command | Result | vs Merge 4 |
|---|---|---|---|---|
| 1 | Node unit tests, per file (30 files, 213 tests), as the worktree stands | `node --test <file>` for each `tests/**/*.test.mjs` (scratch) | 205 pass, 8 fail, 0 skip. Four are the DB-only tests (`areas/catalogue`, `groups/groups`, `live/daily`, `strava/server`). Four are stale copies: `weather/api` (wxpoint), `conditions/api` and `conditions/foundation` (conditions), `live/live` (live parsers) | Same stale set as Merge 4. Chamonix needs no new sync step |
| 1a | The three syncs | `node db/sync_wx.mjs`, `node db/sync_conditions.mjs`, `node db/sync_live_parsers.mjs` in the worktree (each wrote `db/api/index.mjs`), then `--check` for wx and conditions (both "up to date"), copy `db/` to scratch, `git checkout -- db/` | Worktree restored; `git status` shows only SESSION-STATE.md | As Merge 4 |
| 1b | The four stale tests with synced copies (scratch) | `node --test` on each | `weather/api` 6/6, `conditions/api` 5/5, `conditions/foundation` 9/9, `live/live` 10/10. The weather copy includes chamonix's weather points | Clears all four |
| 1c | Full suite with synced copies (scratch) | `node --test` per file | 209 pass, 4 fail (the DB-only four), 0 skip, 213 tests | Same as Merge 4 |
| 1d | Conditions tests after the syncs | within 1c | `conditions` 12/12, `gates` 10/10, `west` 5/5, `api` 5/5, `foundation` 9/9 | Same |
| 1e | pistes | `venv313/bin/python tests/foundation/pistes_check.py` (scratch) | 96 region checks pass | Was 95; +1 for Chamonix |
| 1f | guards | `venv313/bin/python tests/foundation/guards_check.py` (scratch) | 5 checks pass | Same |
| 2 | Diff vs `e4da417` (`git diff --name-only e4da417 HEAD`) | Outside `source/regions/chamonix/` and `docs/areas-west/`: nothing. Inside: 34 files under `source/regions/chamonix/` (27 added, 6 modified, 1 deleted; 35 tracked files on disk) and 5 PNGs under `docs/areas-west/screens/chamonix/` (advanced_brief, day_planner, hut_card, overview, run_card) | Clean | Same allowed set as Merge 4 |
| 2a | Forbidden files vs `e4da417` | `index.html`, `source/app/index.html`, `regions/`, `db/migrations/`, `version.json` | none changed | Same |
| 3 | Overview screenshots, Campiglio (desktop + iPhone) | `phase0_w.py campiglio-m5` (scratch, `ONLY=overview`, `J=1`, port 8702), then `pdiff.py` against `docs/areas-west/screens/after/campiglio` | desktop-overview 0.000%, 100.00% exact; mobile-overview 0.000%, 100.00% exact | Same as the "after" set |
| 3a | Overview screenshots, Les 3 Vallées (desktop + iPhone) | `phase0_w.py l3v-m5 "" "?region=les-3-vallees"` (`ONLY=overview`), then `pdiff.py` against `after/les-3-vallees` and `before/les-3-vallees` | 0.000% and 100.00% exact on both, against both sets | Same |
| 4 | Hidden areas stay out of the picker | scratch `assemble.py` (exit 0, writes `app/index.html` in scratch only); `source/app/areas.js` line 147 `shown()` | 19 entries: 9 visible, 10 hidden (`_stub`, `alpe-dhuez`, `chamonix`, `grandvalira`, `gudauri`, `ischgl-samnaun`, `mayrhofen`, `paradiski`, `verbier-4-vallees`, `zermatt-cervinia`). `shown()` drops hidden areas unless `?dev=1` or `urc_dev=1`. Chamonix hidden as intended | Was 9 of 18; +1 Chamonix |
| 4a | Region validation, all areas | `tests/areas/validate_check.py` (scratch) | "validate_check: all 19 areas pass; broken copies rejected" (the oversized-file and `brandnew` warnings are the expected ones) | Was 18; +1 Chamonix |
| 4b | App check | `node tests/areas/app.check.mjs` (scratch, `CHROME` patch as above) | exit 0, "app.check: all remote-area checks passed" | Same |
| 4c | perf_verify | `PAGE=http://127.0.0.1:8702/index.html PW=<playwright> CHROME=<headless shell> node source/pipeline/perf_verify.mjs west-h` (scratch, OUT in scratchpad) | 24 PASS, 2 FAIL: "pin label shown" (info only) and "route focus fades and boldens runs" (bold 0). The same two known FAILs | Same (24 / 2) |
| 5 | Chamonix avalanche block and `FR-03` name | grep `source/app/avalanche.js` `RNAME`; `source/regions/chamonix/mk_region.py` | `RNAME` line 83 has `'FR-03':'Mont-Blanc'` (comment on line 82 names FR-03 Chamonix). The region's `avalanche` block is `{"source": "meteofrance", "regionIds": ["FR-03"]}`, so it resolves to `Mont-Blanc` | New |
| 6 | Size on disk | `du` and `find` on `source/regions/chamonix` | 2.8 MB on disk (`du` 2,908 KB), 35 files, 2,911,926 bytes apparent | New |

Other output: `assemble.py` warns that the sella-ronda live source `odhdss` has no adapter in `status.js`. Not from Chamonix, not a failure.

### Regressions

None in the app or the shared code. The four stale copies (1) are the expected ones and are cleared by the same three syncs as Merge 4. The DB-only four fail on `pg` as before.

Environment only, not code: the `app.check` browser patch in the scratch copy (see setup notes). `SESSION-STATE.md` is modified in the worktree, not by this run.

### Verdict

**PASS**, with three sync steps for the joint Check (as Merge 4): `node db/sync_wx.mjs`, `node db/sync_conditions.mjs` and `node db/sync_live_parsers.mjs`. After all three, the only failing node tests are the four DB-only tests.

---

## Merge 6: Bansko (8 Dec 2026, card H, QA/Regression)

**HEAD:** `a438f1d` (Merge 6: Bansko built, hidden, Verifier PASS after fixes; merged into `release/areas-west`)
**Baseline:** `2ee0a54` (before the Bansko merge) and the Merge 5 section above
**Scope:** run and report only. No code changed, nothing committed or pushed, `publish.py` not run, no Neon touched, `perf_bench` not run, no Overpass calls. The three `db/` syncs ran in the worktree and were restored with `git checkout -- db/`. Everything else ran in scratch `m6/root` (rsync, no `.git`, no `node_modules`), so the worktree gained no build output.

**Setup notes:** as in Merge 5. `tests/areas/node_modules` and `mobile/node_modules` are links into the scratchpad playwright copy and the main checkout's three.js. `app.check` was patched in the scratch copy only to pass `CHROME` to `chromium.launch`. Screenshot harness copies (`m6/phase0_w.py`, `m6/shot_w.py`) point at `m6/root`. perf_verify was served from `python3 -m http.server 8702` on the scratch root, stopped afterwards. The Bansko folder was moved out of scratch for one `app.check` run and moved back (worktree untouched).

### Results

| # | Check | Command | Result | vs Merge 5 |
|---|---|---|---|---|
| 1 | Node unit tests, per file (30 files, 213 tests), before syncs | `node --test <file>` per file (scratch) | 205 pass, 8 fail, 0 skip. Four DB-only (`areas/catalogue`, `groups/groups`, `live/daily`, `strava/server`); four stale copies (`weather/api`, `conditions/api`, `conditions/foundation`, `live/live`) | Same as Merge 5. Bansko adds no failure |
| 1a | The three syncs | `node db/sync_wx.mjs`, `node db/sync_conditions.mjs`, `node db/sync_live_parsers.mjs` in the worktree (each "updated db/api/index.mjs"); `--check` for wx and conditions: "up to date"; `db/` copied to scratch; `git checkout -- db/` | Worktree `db/` restored | As Merge 5 |
| 1b | Node unit tests after syncs (scratch) | `node --test` per file | 213 tests: 209 pass, 4 fail (the DB-only four, `Cannot find package 'pg'`), 0 skip | Same as Merge 5 |
| 2 | pistes | `tests/foundation/pistes_check.py` (venv313, scratch) | 97 region checks pass | Was 96; +1 Bansko |
| 3 | guards | `tests/foundation/guards_check.py` | 5 checks pass | Same |
| 4 | Diff vs `2ee0a54` (`git diff --name-only`) | 36 files: 31 under `source/regions/bansko/` (including `research/`, `checks/`, `db/`) and 5 under `docs/areas-west/screens/bansko/` | Nothing outside those two paths. `index.html`, `source/app/index.html`, `regions/`, `db/migrations/`, `version.json`: none changed. `source/app`, `source/pipeline`, `db`: no changes | Same allowed set as Merge 5, plus Bansko |
| 5 | Overview screenshots, Campiglio (desktop + iPhone) | `phase0_w.py campiglio-m6` (scratch, `ONLY=overview`, `J=1`, port 8702), then `pdiff.py` against `docs/areas-west/screens/after/campiglio` | desktop-overview 0.000%, 100.00% exact; mobile-overview 0.000%, 100.00% exact | Same as the "after" set |
| 6 | Overview screenshots, Les 3 Vallées (desktop + iPhone) | `phase0_w.py l3v-m6 "" "?region=les-3-vallees"`, `pdiff.py` against `after/les-3-vallees` and `before/les-3-vallees` | 0.000% and 100.00% exact on both sets | Same |
| 7 | Hidden areas stay out of the picker | scratch `assemble.py` (exit 0, writes `app/index.html` in scratch only); `source/app/areas.js` line 147 `shown()` | 20 entries: 9 visible, 11 hidden (`_stub`, `bansko`, `alpe-dhuez`, `chamonix`, `grandvalira`, `gudauri`, `ischgl-samnaun`, `mayrhofen`, `paradiski`, `verbier-4-vallees`, `zermatt-cervinia`). Bansko hidden as intended | Was 19 (9 + 10); +1 Bansko |
| 8 | Region validation, all areas | `tests/areas/validate_check.py` (scratch) | "validate_check: all 20 areas pass; broken copies rejected" | Was 19; +1 Bansko |
| 9 | App check | `node tests/areas/app.check.mjs` (scratch, `CHROME` patch) | **FAILED in this run, exit 1.** `TimeoutError`: `page.goto` with `domcontentloaded` timed out after 60 s at step 10b (line 290, the `open(APP)` after Livigno is switched off). Reproduced on a second run. Same failure with Bansko moved out of scratch. Same failure on the Merge 5 scratch copy (`m5/root`), which passed in Merge 5 | Regression in Merge 5 terms, but not caused by Bansko. Environment, not isolated further. **Needs a clean re-run before the joint Check** |
| 10 | perf_verify | `PAGE=http://127.0.0.1:8702/index.html PW=<playwright> CHROME=<headless shell> node source/pipeline/perf_verify.mjs west-h` (scratch) | 24 PASS, 2 FAIL: "pin label shown" (info only) and "route focus fades and boldens runs" (bold 0) | Same (24 / 2) |
| 11 | Bansko specifics | `region.json` read; `du` and `stat` on `source/regions/bansko`; `avalanche.js` and `cond.js` code | `avalanche` key: absent. `difficulty`: `bg`. `currency`: `EUR`. `hidden`: `true`. Size: 36 files, 1,080,788 bytes apparent, 1,144 KB on disk. "Not rated" path (code reading, not a runtime check): `cond.js` line 21 gives `avalanche:null` for a region without the key, `cond.js` line 65 skips loading, and `avalanche.js` line 132 falls back to `{}` with no `regionIds`, which yields "not rated" (line 128) | New |

Other output: `assemble.py` warns that the sella-ronda live source `odhdss` has no adapter in `status.js`. Not from Bansko, not a failure.

### Regressions

None caused by Bansko. Four stale-copy items (1) are the expected ones, cleared by the three syncs (1a). The four DB-only tests fail on `pg` as before.

Open item: `app.check` (9) failed in this run. The Merge 5 scratch copy fails at the same step now, and the Bansko-free build fails too, so the cause is the environment on this machine and not the Bansko merge. The check needs a clean re-run before the joint Check. Scratch `app.check` also needed the `CHROME` patch, as in Merge 5.

Environment, not code: `docs/areas-west/SESSION-STATE.md` is modified and `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria-handback.md` is untracked in the worktree. Both appeared during this run. Neither is from these checks; neither was reverted. `db/` is restored (`git status -- db/` clean).

### Verdict

**PASS** for Bansko: no regression in node, pistes, guards, diff scope, screenshots, picker, validate_check or perf_verify. **Open:** `app.check` needs a clean re-run (environment failure, not Bansko). After the three syncs, the only failing node tests are the four DB-only tests.
