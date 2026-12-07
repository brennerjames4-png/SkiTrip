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

