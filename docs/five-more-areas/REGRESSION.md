# Five more areas: regression run (agent H, QA/Regression)

**Date:** 6 Dec 2026
**HEAD:** `31e330d` (`release/five-more-areas`: five/foundation and five/pipeline merged)
**Scope:** run and report only. No code changed, nothing committed, pushed, deployed or touched in Neon.
**Compared against:** `screens/BASELINE.md` (before Phase 0) and `FOUNDATION.md` (Phase 0 results).

## Setup notes (no repo files changed)

- `tests/areas/node_modules` and `tests/groups/node_modules` are symlinks to the same folders in the `live-weather` worktree (same package.json, as BASELINE did). Neither folder has a package-lock.json, so `npm ci` was not possible; nothing was installed or lock files changed.
- `mobile/node_modules` is a symlink to the main checkout's (three.js).
- `source/.venv` is a symlink to the `five-foundation` worktree's venv (Python 3.9, numpy, Pillow, playwright 1.60). Nothing installed system-wide.
- The screenshot tool's default Playwright browser (`chromium_headless_shell-1223`) is not installed; the run used the cached `chromium_headless_shell-1217` through `CHROME=`.
- perf_bench loads Les 3 Vallées through a local server: the app downloads area files from GitHub Pages, which perf_bench does not route. A scratch copy of `source/app/index.html` with a `regions` symlink to `source/regions` was served on port 8773 (outside the repo). perf_verify ran on the repo root, port 8772.

## Tests

| Check | Command | Result | vs baseline |
|---|---|---|---|
| Node unit tests | `node --test 'tests/**/*.test.mjs'` | 169 tests, 165 pass, 4 fail. Failing files: `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`, all `Cannot find package 'pg'` | Same. Baseline 157 (153 pass, same 4 DB-only fails). FOUNDATION 169 (165 pass). No new failure |
| Groups | `cd tests/groups && sh run-groups-test.sh` | 10 pass, 0 fail | Same as baseline |
| Areas npm test | `cd tests/areas && npm test` | validate_check: all 10 areas pass, broken copies rejected. run-db-test: 5 pass, 0 fail. app.check: all remote-area checks passed | Same as baseline |
| Areas checks | `node tests/areas/app.check.mjs` | passed (exit 0) | Same as baseline |
| Chip check | `node tests/weather/chip.check.mjs` | "weather chip checks passed" | Same as baseline |
| Pistes | `source/.venv/bin/python tests/foundation/pistes_check.py` | 64 checks pass | Same as FOUNDATION |
| Run facts and slope | `node --test tests/runfacts/runfacts.test.mjs tests/slope/slope.test.mjs` | 28 tests, 28 pass | Phase 0 notes say 15 + 13: same |
| perf_verify | `PW=<abs>/tests/areas/node_modules/playwright-core/index.mjs node source/pipeline/perf_verify.mjs h1` | 24 PASS, 2 FAIL: "pin label shown" (info only), "route focus fades and boldens runs" (bold 0) | Same as baseline and FOUNDATION (24 PASS, same 2 known FAIL) |

## Performance (perf_bench, iPhone 390x844 @3x, 4x CPU throttle, one run each)

No before-numbers exist for these two areas, so these are the first recorded values. Each run is a single pass; the output files are in the scratchpad, not the repo.

| Area | Load: map ready / FCP | Idle | Gesture (fps, frames, draw calls, tris K) | Ski ride (fps, frames, tris K) | Back to idle (frames) | Long tasks |
|---|---|---|---|---|---|---|
| les-3-vallees | 2662 ms / 104 ms | 0 frames | 25.4 fps, 211, 42, 2967 | 60 fps, 601, 4984 | 2 | 0 |
| campiglio-dolomiti | 2450 ms / 104 ms | 0 frames | 14.9 fps, 122, 38, 1217 | 60 fps, 601, 3558 | 2 | 0 |

Both runs logged the same two console messages: `net::ERR_FAILED` (blocked font requests) and one `404 File not found` for a resource not identified in this run.

## Screenshots

Taken with `source/test/phase0_shots.py` (FOUNDATION's tool, the `overview` scene, mobile 390x844 only, fixed clock). Output: `docs/five-more-areas/screens/h-1/`. The desktop shots were taken and then removed, because the request was mobile only. Each PNG sits in a per-shot folder, as the `after/` set does.

| Area | Compared with | Differing pixels | Exact match |
|---|---|---|---|
| campiglio-dolomiti (`mobile-overview.png`) | `screens/after/campiglio/mobile-overview.png` | 0.000% | 100.00% |
| les-3-vallees (`mobile-overview.png`) | `screens/after/les-3-vallees/mobile-overview.png` | 0.000% | 100.00% |

Pixel diff from `source/test/pdiff.py`. The other scenes (walk, follow, hut, town, route, lift) were not retaken. Only overview was in scope.

## Verdict

No regressions. Every check matches the baseline and FOUNDATION results, and the two areas render pixel-identical to the Phase 0 "after" set.

PASS
