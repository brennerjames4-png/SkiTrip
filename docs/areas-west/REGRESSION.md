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
