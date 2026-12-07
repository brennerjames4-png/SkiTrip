# Regression checks, Austria–Italy areas

## Merge 1 (aust/shared: Phase 0 + terrain)

Checked 7 Dec 2026 by agent H (QA/Regression), worktree `.worktrees/aust-shared`, head `0824646`, against base `c9ad719` (= `release/areas-austria-italy`). Nothing in the code was changed. Scratch copies and scripts live in the agent's scratchpad, not in the repo.

Result: **PASS.** No regressions. The 4 known `pg` failures are the only failing tests, and perf_verify shows the same 24 PASS and 2 known FAIL as the baseline.

| # | Check | Command | Expected | Result | Verdict |
|---|---|---|---|---|---|
| 1a | Full node test run | `node --test $(find tests -name '*.test.mjs')` | 204 tests, 199 pass, the 4 known `pg` fails, 1 skipped | 204 tests, 199 pass, 4 fail (`tests/areas/catalogue`, `tests/groups/groups`, `tests/live/daily`, `tests/strava/server`: all `Cannot find package 'pg'`), 1 skipped. Ran in one go; no early abort | PASS |
| 1b | Base run (clean `git archive c9ad719` copy) | same command in a scratch copy | 195 tests, 190 pass, 4 fail, 1 skipped | 195 tests, 190 pass, 4 fail (the same four files), 1 skipped | PASS (baseline confirmed) |
| 1c | Delta is the 9 new AT05 tests | `node --test tests/conditions/at05.test.mjs` | 9 pass | 9 tests, 9 pass, 0 fail | PASS |
| 1d | No new failures vs base | compare 1a with 1b | +9 tests, +9 pass, same 4 fails | +9 tests, +9 pass, same 4 fails, same skip | PASS |
| 2a | Conditions copy in sync | `node db/sync_conditions.mjs --check` | exit 0 | "conditions copy is up to date", exit 0 | PASS |
| 2b | Live parsers copy in sync | `node db/sync_live_parsers.mjs --check` | exit 0 (script supports `--check`) | "live_parsers.js copy is up to date", exit 0 | PASS |
| 2c | Wx copy in sync | `node db/sync_wx.mjs --check` | exit 0 (script supports `--check`) | "wxpoint.js copy is up to date", exit 0 | PASS |
| 3 | Forbidden paths untouched | `git diff --name-only c9ad719..HEAD` filtered for `source/regions/`, `regions/`, root `index.html`, `version.json`, `db/migrations/` | none | none. The 45 changed files are: `source/app/avalanche.js`, `source/pipeline/regionkit/terrain_src.py`, `tests/conditions/*` (at05 test, fixtures, foundation test), `tests/runfacts/runfacts.test.mjs`, and the `docs/areas-austria-italy/screens/{before,after}` PNGs and docs | PASS |
| 3b | Diff size | `git diff --stat c9ad719..HEAD` | as the builders reported | 45 files, 1070 insertions, 17 deletions. Source change is small (`avalanche.js` 23 lines, `terrain_src.py` 120 lines) | PASS |
| 3c | Committed page unchanged | `git diff --name-only c9ad719..HEAD -- source/app/index.html` | not in list | not in list (the built page is not committed, as AT05 says) | PASS |
| 4 | perf_verify on the built page | Scratch copy of `HEAD` (`git archive`), `python3 source/pipeline/assemble.py` there, `python3 -m http.server 8701` there, then `PW=<five-foundation playwright-core> THREE_JS=<main mobile/node_modules three.min.js> PAGE=http://127.0.0.1:8701/index.html node source/pipeline/perf_verify.mjs aust-shared` (perf_bench not run) | 24 PASS, 2 known FAIL | 24 PASS. 2 FAIL, both known: "pin label shown" (info only) and "route focus fades and boldens runs" (`bold: 0`). No page errors | PASS |
| 4b | Assembled build clean | `assemble.py` output | builds | builds; one warning (`sella-ronda`: live source `odhdss` has no adapter in `status.js`). `status.js` is not in the diff, so this is not from this merge. Not checked against base | PASS (note) |
| 5a | Campiglio overview, desktop + iPhone, vs `before/campiglio/` | `OUT_DIR=<scratch> PYTHONPATH=<sitecustomize pinning shot server to 8701> ONLY=overview J=1 python3 source/test/phase0_shots.py cg-rerun` (in the scratch copy), then `python3 source/test/pdiff.py <new> docs/areas-austria-italy/screens/before/campiglio` | 0.000% (exact-equal 100%) | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 5b | Les 3 Vallées overview, desktop + iPhone, vs `before/les-3-vallees/` | same harness with `?region=les-3-vallees` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |

### Notes
- The shot harness and perf_verify both ran from the scratch copy, so the worktree's `source/app/index.html`, `source/shots/` and `git status` were never touched. `git status` is clean at the end of the run.
- Playwright and three.js are read from existing installs (the `five-foundation` worktree's `tests/areas/node_modules` and the main checkout's `mobile/node_modules`). Nothing was copied into this worktree, and nothing was committed.
- Port 8701 was used for the perf_verify server and for the screenshot server (pinned by a `sitecustomize.py` in the scratchpad, as AT05 did). No other port was used.
- Not run, per the brief: `perf_bench`. Not checked: the iOS app build, the live areas' DB-side data (`pg` tests need a throwaway Postgres).
