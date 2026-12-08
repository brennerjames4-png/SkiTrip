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

## QA (H) Merge 2: Obertauern

Checked 7 Dec 2026 by agent H (QA/Regression), worktree `.worktrees/areas-austria-italy`, branch `release/areas-austria-italy`, head `0c0679a` (Obertauern merged, hidden). Nothing in the code was changed. Scratch copies, logs and scripts live in the agent's scratchpad (`/private/tmp/claude-501/s/794433453381/scratchpad/h2m2`), not in the repo. Baseline: the Merge 1 state, `e09ac51`.

Result: **PASS.** No regressions. The 4 known `pg` failures and 4 expected copy-sync failures are the only failing tests. The 13 new Obertauern tests pass, perf_verify shows the same 24 PASS and 2 known FAIL, and both Merge 1 screenshot diffs are 0.000%.

| # | Check | Command | Expected | Result | Verdict |
|---|---|---|---|---|---|
| 1a | Per-file test run (30 files, `node --test <file>` each) | loop over `find tests -name '*.test.mjs'` | 217 tests incl. 13 new Obertauern (8 areas + 5 live); 4 known `pg` fails; the 4 copy-sync fails; 1 skipped | 217 tests, 208 pass, 8 fail, 1 skipped (per-file sums; the 13 new tests all pass) | PASS (see failure list below) |
| 1b | Combined run, as Merge 1 | `node --test $(find tests -name '*.test.mjs')` | same totals as 1a | 217 tests, 208 pass, 8 fail, 1 skipped. Ran to the end; no early abort | PASS |
| 1c | New Obertauern tests | `node --test tests/areas/obertauern.test.mjs` and `tests/live/obertauern.test.mjs` | all pass | areas 8/8 pass; live 5/5 pass | PASS |
| 1d | Delta vs Merge 1 (204 / 199 / 4 / 1) | arithmetic | +13 tests, +13 pass from Obertauern, -4 pass from the copy-sync fails (net +9 pass), +4 fail | 217 = 204 + 13; 208 = 199 + 13 - 4; 8 = 4 + 4; skipped 1 = 1 | PASS |
| 1e | Failure list, by name | per-file logs | only the known ones | see below | PASS |
| 2a | Conditions copy | `node db/sync_conditions.mjs --check` | exit 0 | exit 1, "db/api/index.mjs: conditions copy is out of date" | EXPECTED (see note) |
| 2b | Live parsers copy | `node db/sync_live_parsers.mjs --check` | exit 1 now (Obertauern adapter) | exit 1, "live_parsers.js copy is out of date" | EXPECTED |
| 2c | Wx copy | `node db/sync_wx.mjs --check` | exit 0 | exit 1, "weather areas copy is out of date" | EXPECTED (see note) |
| 2d | What the sync would change | run the three syncs in a scratch `git archive` copy only (never in the worktree), diff against the committed copy | only Obertauern additions | `WX_AREAS` and `COND_AREAS` gain only `obertauern` (no existing key changed); `live_parsers` gains the `obertauern()` parser and its registration; 10 `obertauern` tokens added to `db/api/index.mjs` | PASS |
| 3 | perf_verify on the built page | Scratch copy of `HEAD` (`git archive`), `python3 source/pipeline/assemble.py` there (one warning, below), `python3 -m http.server 8701` there, then `PW=<five-foundation playwright-core/index.mjs> THREE_JS=<main mobile three.min.js> PAGE=http://127.0.0.1:8701/index.html node source/pipeline/perf_verify.mjs aust-obertauern` (perf_bench not run) | 24 PASS, 2 known FAIL | 24 PASS. 2 FAIL, both known: "pin label shown" (info only) and "route focus fades and boldens runs" (`bold: 0`). "no page errors" PASS | PASS |
| 3b | Assembled build | `assemble.py` output | builds | builds. One warning, same as Merge 1: `sella-ronda`, live source `odhdss` has no adapter in `status.js` | PASS (note) |
| 4a | Campiglio overview, desktop + iPhone, vs `before/campiglio/` | `OUT_DIR=<scratch> PYTHONPATH=<sitecustomize pinning shot server to 8701> ONLY=overview J=1 python3 source/test/phase0_shots.py cg-rerun` (scratch copy), then `python3 source/test/pdiff.py <new> docs/areas-austria-italy/screens/before/campiglio` | 0.000% (exact-equal 100%) | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 4b | Les 3 Vallées overview, desktop + iPhone, vs `before/les-3-vallees/` | same harness with `"" "?region=les-3-vallees"` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 5 | Data files byte-identical to Merge 1 (`e09ac51`) | `git diff --name-only e09ac51 HEAD -- source/regions` | only `source/regions/obertauern/` and `source/regions/*/research/` | 57 files: 30 under `source/regions/obertauern/`, 9 each under `cortina-dampezzo/research/`, `soelden/research/`, `zell-am-see-kaprun/research/`. Nothing else in `source/regions/` | PASS |
| 5b | Everything else changed since `e09ac51` | `git diff --name-only e09ac51 HEAD` outside `source/regions/` | named docs, tests and app files only | `source/app/live_parsers.js`, `source/app/status.js` (the Obertauern live adapter); `tests/areas/obertauern.test.mjs`; `tests/live/obertauern.test.mjs`; `tests/conditions/fixtures/obertauern-calm.json`; `tests/live/fixtures/` (Obertauern); `docs/areas-austria-italy/screens/obertauern/` and docs | PASS |

### Failures, by name (all 8 are known)
- `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`: `Cannot find package 'pg'` (DB-only, known from Merge 1).
- `tests/conditions/api.test.mjs`: "db/api/index.mjs carries an up-to-date copy of snowrules.js, avalanche.js and the areas' avalanche settings". Expected: copy-sync.
- `tests/conditions/foundation.test.mjs`: "trip API copy is in sync (slf, per-source IDs)". Expected: copy-sync.
- `tests/live/live.test.mjs`: "the trip API carries the current copy of live_parsers.js". Expected: copy-sync (Obertauern live adapter).
- `tests/weather/api.test.mjs`: "the trip API carries the current copy of wxpoint.js and the areas' weather points". Expected: copy-sync (Obertauern weather point).

No other test failed. Nothing new.

### Notes
- The three sync `--check` runs are expected to fail until the joint Check re-syncs the generated copies. Merge 1 had all three at exit 0. Now `live_parsers` (Obertauern adapter), `wxpoint`/weather areas and conditions (Obertauern `region.json` avalanche and weather points) are out of date. Nothing was synced: the worktree's `db/api/index.mjs` is unchanged.
- The combined run does not abort here, as Merge 1 found. Per-file totals are reported too, per the brief.
- The shot harness and perf_verify both ran from the scratch copy, so the worktree's `source/app/index.html`, `source/shots/` and `git status` were never touched. Playwright is read from the `five-foundation` worktree and three.js from the main checkout's `mobile/node_modules` (symlinked into the scratch copy; nothing copied into the worktree). The scratch copy's `source/.venv` points at the existing `venv313`.
- Port 8701 was used for the perf_verify server and, pinned by a `sitecustomize.py` in the scratchpad, for the screenshot server. The server was stopped before the screenshot runs. No other port was used.
- Not run, per the brief: `perf_bench`. Not checked: the iOS app build, the live areas' DB-side data (`pg` tests need a throwaway Postgres).

## QA (H) Merge 3: Kitzbühel

Checked 7 Dec 2026 by agent H (QA/Regression), worktree `.worktrees/areas-austria-italy`, branch `release/areas-austria-italy`, head `9c49c31` (Kitzbühel and its live adapter merged on top of Obertauern, both hidden). Nothing in the code was changed. Scratch copies, logs and scripts live in the agent's scratchpad (`/private/tmp/claude-501/s/794433453381/scratchpad/h3m3`), not in the repo. Baseline: the Merge 2 state, `0c0679a` (Obertauern merged).

Result: **PASS.** No regressions. The 10 Kitzbühel area tests and 6 Kitzbühel live tests pass. The failing tests are the same 8 known ones (4 `pg`, 4 copy-sync). perf_verify shows the same 24 PASS and 2 known FAIL, and both screenshot diffs for Campiglio and Les 3 Vallées are 0.000%.

| # | Check | Command | Expected | Result | Verdict |
|---|---|---|---|---|---|
| 1a | Per-file test run (32 files, `node --test <file>` each) | loop over `find tests -name '*.test.mjs'`, totals from each log's `ℹ` summary lines | 233 tests (217 + 16 Kitzbühel); 224 pass; 8 known fails; 1 skipped | 233 tests, 224 pass, 8 fail, 1 skipped | PASS |
| 1b | New Kitzbühel tests | `tests/areas/kitzbuehel.test.mjs`, `tests/live/kitzbuehel.test.mjs` | all pass | areas 10/10 pass; live 6/6 pass | PASS |
| 1c | Delta vs Merge 2 (217 / 208 / 8 / 1) | arithmetic | +16 tests, +16 pass, fail and skip unchanged | 233 = 217 + 16; 224 = 208 + 16; 8 = 8; 1 = 1 | PASS |
| 1d | Failure list, by name | per-file logs | only the known ones | see below | PASS |
| 2a | Conditions copy | `node db/sync_conditions.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "db/api/index.mjs: conditions copy is out of date" | EXPECTED |
| 2b | Wx copy | `node db/sync_wx.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "wxpoint.js / weather areas copy is out of date" | EXPECTED |
| 2c | Live parsers copy | `node db/sync_live_parsers.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "live_parsers.js copy is out of date" | EXPECTED |
| 2d | What the sync would change | the three syncs run without `--check` in a scratch `git archive HEAD` copy only (worktree `db/` untouched, git status shows no db change), then compared with the committed `db/api/index.mjs` | only Kitzbühel and Obertauern additions; no existing entry changed | `WX_AREAS` 14 to 16 keys and `COND_AREAS` 9 to 11 keys, each gaining only `kitzbuehel` and `obertauern` (no existing key changed or removed, checked by parsing both objects); `live_parsers` gains the `kitzbuehel` parser and the `obertauern` parser body and its registration in the return line (22 lines added, 3 replaced: the two map lines and the return line) | PASS |
| 3 | perf_verify on the built page | `git archive HEAD` into a scratch build, `python3 source/pipeline/assemble.py` there (one warning, below), `python3 -m http.server 8701` there, then `PW=<playwright-core/index.mjs> THREE_JS=<mobile three.min.js> PAGE=http://127.0.0.1:8701/index.html node source/pipeline/perf_verify.mjs aust-obertauern` (perf_bench not run) | 24 PASS, 2 known FAIL | 24 PASS. 2 FAIL, both known: "pin label shown" (info only) and "route focus fades and boldens runs" (`bold: 0`). "no page errors" PASS | PASS |
| 3b | Assembled build | `assemble.py` output | builds | builds. One warning, same as before: `sella-ronda`, live source `odhdss` has no adapter in `status.js` | PASS (note) |
| 4a | Campiglio overview, desktop + iPhone, vs `before/campiglio/` | `OUT_DIR=<scratch> PYTHONPATH=<sitecustomize pinning shot server to 8701> ONLY=overview J=1 python3 source/test/phase0_shots.py cg-rerun` (scratch build), then `python3 source/test/pdiff.py <new> docs/areas-austria-italy/screens/before/campiglio` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 4b | Les 3 Vallées overview, desktop + iPhone, vs `before/les-3-vallees/` | same harness with `"" "?region=les-3-vallees"` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 5 | Region data changes since Merge 1 (`e09ac51`) | `git diff e09ac51 HEAD --stat -- source/regions` | only `source/regions/obertauern/`, `source/regions/kitzbuehel/`, and the research folders of the other areas | obertauern 30 files, kitzbuehel 33 files, 9 each under `cortina-dampezzo/research/`, `soelden/research/`, `zell-am-see-kaprun/research/`. Nothing else in `source/regions/` | PASS |
| 5b | Paths that must not change | `git diff e09ac51 HEAD --name-only` for `index.html`, `source/app/index.html`, `regions/`, `db/migrations/`, `version.json` | none | 0 for each | PASS |
| 5c | Other app-file changes since `e09ac51` | `git diff e09ac51 HEAD --name-only` outside `source/regions/` | only `source/app/live_parsers.js` and `source/app/status.js` in app code | exactly those two in `source/app/`. Other changes are tests (`tests/areas/`, `tests/live/`, fixtures for both areas) and docs (`docs/areas-austria-italy/`, Kitzbühel and Obertauern screens) | PASS |

### Failures, by name (all 8 are known)
- `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`: `Cannot find package 'pg'` (DB-only, known from Merge 1).
- `tests/conditions/api.test.mjs`: "db/api/index.mjs carries an up-to-date copy of snowrules.js, avalanche.js and the areas' avalanche settings". Expected: copy-sync.
- `tests/conditions/foundation.test.mjs`: "trip API copy is in sync (slf, per-source IDs)". Expected: copy-sync.
- `tests/live/live.test.mjs`: "the trip API carries the current copy of live_parsers.js". Expected: copy-sync (Kitzbühel live adapter).
- `tests/weather/api.test.mjs`: "the trip API carries the current copy of wxpoint.js and the areas' weather points". Expected: copy-sync.

No other test failed.

### Notes
- The three sync `--check` runs fail until the joint Check re-syncs the generated copies. Nothing was synced in the worktree; `db/api/index.mjs` is unchanged.
- The `perf_verify` Playwright copy comes from the `phase0` worktree (`tests/strava/node_modules`), because the `five-foundation` worktree named in the Merge 2 recipe no longer exists. Same version of the harness; only the path differs. Three.js is the main checkout's `mobile/www/vendor/three.min.js`.
- Port 8701 was used for the perf_verify server, and the shot harness (pinned to 8701 by a `sitecustomize.py` in the scratchpad) ran after that server was stopped. No other port was used.
- Per-file runs only this time (the combined run was not repeated); the totals are the sums of the per-file `ℹ` summaries.
- Not run, per the brief: `perf_bench`. Not checked: the iOS app build, and the live areas' DB-side data (`pg` tests need a throwaway Postgres).

## QA (H) Merge 4: Sölden

Checked 7 Dec 2026 by agent H (QA/Regression), worktree `.worktrees/areas-austria-italy`, branch `release/areas-austria-italy`, head `2330dbe` (Sölden and its live adapter merged on top of Kitzbühel, both hidden). Nothing in the code was changed. Scratch copies, logs and screenshots live in the agent's scratchpad (`/private/tmp/claude-501/s/027203786606/scratchpad/h4`), not in the repo. Baseline: the Merge 3 state, `9c49c31` / `10b4e5c` (Kitzbühel merged).

Result: **PASS.** No regressions. The 9 Sölden area tests and 6 Sölden live tests pass. The failing tests are the same 8 known ones (4 `pg`, 4 copy-sync). perf_verify shows the same 24 PASS and 2 known FAIL, and both screenshot diffs for Campiglio and Les 3 Vallées are 0.000%.

| # | Check | Command | Expected | Result | Verdict |
|---|---|---|---|---|---|
| 1a | Per-file test run (34 files, `node --test <file>` each, `git archive HEAD` copy), totals from each log's `ℹ` summary lines | loop over `find tests -name '*.test.mjs'` | 248 tests (233 + 15 Sölden); 239 pass; 8 known fails; 1 skipped | 248 tests, 239 pass, 8 fail, 1 skipped | PASS |
| 1b | New Sölden tests | `tests/areas/soelden.test.mjs`, `tests/live/soelden.test.mjs` | all pass | areas 9/9 pass; live 6/6 pass | PASS |
| 1c | Delta vs Merge 3 (233 / 224 / 8 / 1) | arithmetic | +15 tests, +15 pass, fail and skip unchanged | 248 = 233 + 15; 239 = 224 + 15; 8 = 8; 1 = 1 | PASS |
| 1d | Failure list, by name | per-file logs | only the known ones | see below | PASS |
| 2a | Conditions copy | `node db/sync_conditions.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "db/api/index.mjs: conditions copy is out of date" | EXPECTED |
| 2b | Wx copy | `node db/sync_wx.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "wxpoint.js / weather areas copy is out of date" | EXPECTED |
| 2c | Live parsers copy | `node db/sync_live_parsers.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "live_parsers.js copy is out of date" | EXPECTED |
| 2d | What the sync would change | the three syncs run without `--check` in a scratch `git archive HEAD` copy only (worktree `db/` untouched, `git status` clean), then compared with the committed `db/api/index.mjs` | only Sölden, Kitzbühel and Obertauern additions; no existing entry changed | `WX_AREAS` 14 to 17 keys and `COND_AREAS` 9 to 12 keys, each gaining only `kitzbuehel`, `obertauern`, `soelden` (checked by parsing both maps: nothing removed, no existing entry changed). `live_parsers` return line gains `kitzbuehel` and `soelden` and the `obertauern` registration that the committed copy lacks (the return list is a superset of the committed one, nothing removed); the `soelden()` parser body is added. The synced file passes `node --check` | PASS |
| 3 | perf_verify on the built page | `git archive HEAD` into a scratch build, `python3 source/pipeline/assemble.py` there (one warning, below), `python3 -m http.server 8701` there, then `PW=<phase0 tests/strava/node_modules/playwright-core/index.mjs> THREE_JS=<main mobile/node_modules three.min.js> PAGE=http://127.0.0.1:8701/index.html node source/pipeline/perf_verify.mjs aust-soelden` (perf_bench not run) | 24 PASS, 2 known FAIL | 24 PASS. 2 FAIL, both known: "pin label shown" (info only) and "route focus fades and boldens runs" (`bold: 0`). "no page errors" PASS. Build lists `soelden` as hidden | PASS |
| 3b | Assembled build | `assemble.py` output | builds | builds. One warning, same as before: `sella-ronda`, live source `odhdss` has no adapter in `status.js` | PASS (note) |
| 4a | Campiglio overview, desktop + iPhone, vs `before/campiglio/` | `OUT_DIR=<scratch> PYTHONPATH=<sitecustomize pinning shot server to 8701> ONLY=overview J=1 python3 source/test/phase0_shots.py cg-rerun` (scratch build), then `python3 source/test/pdiff.py <new> docs/areas-austria-italy/screens/before/campiglio` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 4b | Les 3 Vallées overview, desktop + iPhone, vs `before/les-3-vallees/` | same harness with the scratch build's page and `?region=les-3-vallees` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 5 | Region data changes since Session 2 end (`bd65e6e`) | `git diff --name-only bd65e6e HEAD -- source/regions` | only `source/regions/soelden/` | 33 files, all under `source/regions/soelden/` (checks, research, db). Zell research folder unchanged | PASS |
| 5b | Paths that must not change | `git diff --name-only bd65e6e HEAD -- index.html source/app/index.html regions db/migrations version.json` | none | 0 | PASS |
| 5c | Other changes since `bd65e6e` | `git diff --name-only bd65e6e HEAD` outside `source/regions/` | only the Sölden live adapter in app code, plus tests, fixtures and screens for Sölden | `source/app/live_parsers.js` and `source/app/status.js` (the only app-code files); `tests/areas/soelden.test.mjs`, `tests/live/soelden.test.mjs` and their fixtures; `docs/areas-austria-italy/screens/soelden/` (3 files). No Zell or other-area files | PASS |

### Failures, by name (all 8 are known)
- `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`: `Cannot find package 'pg'` (DB-only, known from Merge 1).
- `tests/conditions/api.test.mjs`: "db/api/index.mjs carries an up-to-date copy of snowrules.js, avalanche.js and the areas' avalanche settings". Expected: copy-sync.
- `tests/conditions/foundation.test.mjs`: "trip API copy is in sync (slf, per-source IDs)". Expected: copy-sync.
- `tests/live/live.test.mjs`: "the trip API carries the current copy of live_parsers.js". Expected: copy-sync (Sölden live adapter).
- `tests/weather/api.test.mjs`: "the trip API carries the current copy of wxpoint.js and the areas' weather points". Expected: copy-sync.

No other test failed.

### Notes
- The three sync `--check` runs fail until the joint Check re-syncs the generated copies. Nothing was synced in the worktree; `db/api/index.mjs` is unchanged and `git status` is clean.
- The sync dry-run adds `kitzbuehel` and `obertauern` as well as `soelden`, because the committed copy predates those two areas. Those two were already expected from Merge 3's note; the new one here is `soelden`.
- Port 8701 was held by another builder's process (Zell, `route_check.py`) when this run started. It was left alone and was free a few seconds later. The perf_verify server and then the shot harness (pinned to 8701 by a `sitecustomize.py` in the scratchpad) ran on it one after the other, never together. No other port was used.
- Playwright is read from the `phase0` worktree's `tests/strava/node_modules`. The shot harness used the `phase0` worktree's `source/.venv` (symlinked into the scratch build; the main checkout's `.venv` has no playwright). Three.js is the main checkout's `mobile/node_modules`, symlinked into the scratch build. Nothing was copied into the worktree.
- Not run, per the brief: `perf_bench`. Not checked: the iOS app build, and the live areas' DB-side data (`pg` tests need a throwaway Postgres).

## QA (H) Merge 5: Zell am See–Kaprun

Checked 7 Dec 2026 by agent H (QA/Regression), worktree `.worktrees/areas-austria-italy`, branch `release/areas-austria-italy`, head `8f15d3f` (Zell am See–Kaprun built, hidden, merged on top of Sölden; no live adapter for this area by design). Nothing in the code was changed. Scratch copies, logs and screenshots live in the agent's scratchpad (`/private/tmp/claude-501/s/027203786606/scratchpad/h5`), not in the repo. Baseline: the Merge 4 state, `7a8b849` (Sölden merged).

Result: **PASS.** No regressions. The 9 Zell area tests pass. The failing tests are the same 8 known ones (4 `pg`, 4 copy-sync). perf_verify shows the same 24 PASS and 2 known FAIL, and both screenshot diffs (Campiglio and Les 3 Vallées overviews) are 0.000%. The three sync `--check` runs exit 1 as expected, and the sync dry-run adds only the Zell key (plus the earlier kitzbuehel, obertauern, soelden) with no existing entry changed.

| # | Check | Command | Expected | Result | Verdict |
|---|---|---|---|---|---|
| 1a | Per-file test run (34 files, `node --test <file>` each, `git archive HEAD` copy), totals from each log's `ℹ` summary lines | loop over `find tests -name '*.test.mjs'` | 257 tests (248 + 9 Zell); 248 pass; 8 known fails; 1 skipped | 257 tests, 248 pass, 8 fail, 1 skipped | PASS |
| 1b | New Zell tests | `tests/areas/zell-am-see-kaprun.test.mjs` | all pass | 9/9 pass | PASS |
| 1c | Delta vs Merge 4 (248 / 239 / 8 / 1) | arithmetic | +9 tests, +9 pass, fail and skip unchanged | 257 = 248 + 9; 248 = 239 + 9; 8 = 8; 1 = 1 | PASS |
| 1d | Failure list, by name | per-file logs | only the known ones | see below | PASS |
| 2a | Conditions copy | `node db/sync_conditions.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "db/api/index.mjs: conditions copy is out of date" | EXPECTED |
| 2b | Wx copy | `node db/sync_wx.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "wxpoint.js / weather areas copy is out of date" | EXPECTED |
| 2c | Live parsers copy | `node db/sync_live_parsers.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "live_parsers.js copy is out of date" | EXPECTED |
| 2d | What the sync would change | the three syncs run without `--check` in a scratch `git archive HEAD` copy only (worktree `db/` untouched, `git status` unchanged by this run), maps compared key by key with the committed `db/api/index.mjs` | only Zell added to the maps (plus the earlier kitzbuehel, obertauern, soelden); no existing entry changed; no Zell live parser | `WX_AREAS` 14 to 18 keys and `COND_AREAS` 9 to 13 keys, each gaining only `kitzbuehel`, `obertauern`, `soelden`, `zell-am-see-kaprun` (nothing removed, 0 existing entries changed). Live parser return list: 0 Zell entries, no `function zell` in the synced file. Diff is 3 lines removed, 45 added, all in the sync output. The synced file passes `node --check` | PASS |
| 3 | perf_verify on the built page | `git archive HEAD` into a scratch build, `python3 source/pipeline/assemble.py` there (one warning, below), `python3 -m http.server 8701` there (own PID, stopped after the run), then `PW=<phase0 tests/strava/node_modules/playwright-core/index.mjs> THREE_JS=<main mobile/www/vendor/three.min.js> PAGE=http://127.0.0.1:8701/index.html node source/pipeline/perf_verify.mjs aust-zell` (perf_bench not run) | 24 PASS, 2 known FAIL | 24 PASS. 2 FAIL, both known: "pin label shown" (info only) and "route focus fades and boldens runs" (`bold: 0`). "no page errors" PASS. Build lists `zell-am-see-kaprun` as hidden. The script takes no area argument, so `aust-zell` had no effect | PASS |
| 3b | Assembled build | `assemble.py` output | builds | builds. One warning, same as before: `sella-ronda`, live source `odhdss` has no adapter in `status.js` | PASS (note) |
| 4a | Campiglio overview, desktop + iPhone, vs `before/campiglio/` | `OUT_DIR=<scratch> PYTHONPATH=<sitecustomize pinning shot server to 8701> ONLY=overview J=1 python3 source/test/phase0_shots.py cg-rerun` (scratch build), then `python3 source/test/pdiff.py <new> docs/areas-austria-italy/screens/before/campiglio` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 4b | Les 3 Vallées overview, desktop + iPhone, vs `before/les-3-vallees/` | same harness with `?region=les-3-vallees` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 5 | Region data changes since Merge 4 head (`7a8b849`) | `git diff --name-only 7a8b849 HEAD -- source/regions` | only `source/regions/zell-am-see-kaprun/` | 33 files, all under `source/regions/zell-am-see-kaprun/`; 0 outside it | PASS |
| 5b | Paths that must not change | `git diff --name-only 7a8b849 HEAD -- index.html source/app regions db/migrations version.json source/pipeline` | none | 0 | PASS |
| 5c | Other changes since `7a8b849` | `git diff --name-only 7a8b849 HEAD` outside `source/regions/` | only Zell tests, fixture and screens | `tests/areas/zell-am-see-kaprun.test.mjs`, `tests/conditions/fixtures/zell-am-see-kaprun-calm.json`, `docs/areas-austria-italy/screens/zell-am-see-kaprun/` (3 files). No app code, no Sölden or other-area files | PASS |

### Failures, by name (all 8 are known)
- `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`: `Cannot find package 'pg'` (DB-only, known from Merge 1).
- `tests/conditions/api.test.mjs`: copy-sync (`db/api/index.mjs` copy of snowrules.js, avalanche.js and the areas' avalanche settings).
- `tests/conditions/foundation.test.mjs`: copy-sync (trip API copy, slf and per-source IDs).
- `tests/live/live.test.mjs`: copy-sync (trip API copy of `live_parsers.js`).
- `tests/weather/api.test.mjs`: copy-sync (trip API copy of `wxpoint.js` and the areas' weather points).

No other test failed.

### Notes
- The three sync `--check` runs fail until the joint Check re-syncs the generated copies. Nothing was synced in the worktree; `db/api/index.mjs` is unchanged by this run.
- Zell's absence of a live parser is correct by design: `live_parsers.js` and `status.js` contain no Zell entries, and the synced copy has no Zell parser function.
- Worktree status: during this run `git status` showed `M docs/areas-austria-italy/SESSION-STATE.md` (staged). That change was not made by this run and was left alone. Check it before the Lead commits.
- Shot harness: `phase0_shots.py` binds to a random port, so a `sitecustomize.py` in the agent's scratchpad (`h5/pin`) pinned it to 8701, and it ran after the perf_verify server had been stopped, never together. The scratch build's `source/.venv` (symlinked to the `phase0` worktree's venv) and `mobile/node_modules/three/build/three.min.js` (symlinked to the main checkout's `mobile/www/vendor/three.min.js`) are scratch-only symlinks. Nothing was copied into the worktree.
- Port 8701 was free at the start of the run and at each step. The server used for perf_verify was started and stopped by this run (its own PID only). No `pkill` or `kill` on any other process.
- Not run, per the brief: `perf_bench`. Not checked: the iOS app build, and the live areas' DB-side data (`pg` tests need a throwaway Postgres).

## QA (H) Merge 6: Cortina d'Ampezzo

Checked 8 Dec 2026 by agent H (QA/Regression), worktree `.worktrees/areas-austria-italy`, branch `release/areas-austria-italy`, head `fccf055` (Cortina d'Ampezzo built, hidden, merged in `d96f154`; odhdss live adapter merged in `826f9c4` / `fccf055`, code only). Nothing in the repo was changed. Scratch copy, logs and screenshots live in the agent's scratchpad (`/private/tmp/claude-501/s/305827158220/scratchpad/h6`), not in the repo. Baseline: Merge 5, `f7a261a` (Zell am See–Kaprun merged).

Result: **REGRESSION FOUND (1).** The test suite, perf_verify and the overview screenshots show no regression, but the live adapter merge changes what a visible area reads. **Sella Ronda** (`hidden: false`) now resolves to the `odhdss` adapter with no `regionIds`, so its live fetch reads Cortina's region 1 feed. Fix before the joint Check (see the list below). Everything else passes.

| # | Check | Command | Expected | Result | Verdict |
|---|---|---|---|---|---|
| 1a | Per-file test run (37 files, `node --test <file>` each, `git archive HEAD` copy), totals from each log's `ℹ` summary lines | loop over `find tests -name '*.test.mjs'` | about 274 tests; 265 pass; 8 known fails; 1 skipped | 274 tests, 265 pass, 8 fail, 1 skipped | PASS |
| 1b | New Cortina tests | `tests/areas/cortina-dampezzo.test.mjs` and `tests/live/cortina-dampezzo.test.mjs` | all pass | 10/10 and 7/7 pass | PASS |
| 1c | Delta vs Merge 5 (257 / 248 / 8 / 1) | arithmetic | +17 tests, +17 pass, fail and skip unchanged | 274 = 257 + 17; 265 = 248 + 17; 8 = 8; 1 = 1 | PASS |
| 1d | Failure list, by name | per-file logs | only the known 8 | see below | PASS |
| 2a | Conditions copy | `node db/sync_conditions.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "db/api/index.mjs: conditions copy is out of date" | EXPECTED |
| 2b | Wx copy | `node db/sync_wx.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "wxpoint.js / weather areas copy is out of date" | EXPECTED |
| 2c | Live parsers copy | `node db/sync_live_parsers.mjs --check` (worktree) | exit 1 until joint Check | exit 1, "live_parsers.js copy is out of date" | EXPECTED |
| 2d | What the syncs would change | the three syncs run without `--check` in the scratch copy only; maps compared key by key with the committed `db/api/index.mjs` | only the new area keys added; no existing entry changed | `WX_AREAS` 14 to 19 keys and `COND_AREAS` 9 to 14 keys. Added in both: `cortina-dampezzo`, `kitzbuehel`, `obertauern`, `soelden`, `zell-am-see-kaprun`. Removed: none. Changed existing entries: none. The synced file parses (`node --check`). The worktree `git status` was not changed by this run | PASS |
| 2e | Cortina live parser in the synced copy | grep the synced `db/api/index.mjs` | `odhdss` present as a function and in the export list; no read call | `function odhdss` at line 405 and in the `return{...}` export list (line 414). Zero call sites in `db/api/index.mjs`, so no read entry calls it. The sync also adds `kitzbuehel`, `obertauern` and `soelden` parser functions (earlier areas) | PASS (note) |
| 3 | perf_verify on the assembled scratch build (`python3 source/pipeline/assemble.py` in the scratch copy; own `http.server 8701`, stopped after the run; perf_bench not run) | `PW=<phase0 playwright-core> THREE_JS=<main three.min.js> PAGE=http://127.0.0.1:8701/index.html node source/pipeline/perf_verify.mjs aust-zell` | 24 PASS, 2 known FAIL | 24 PASS. 2 FAIL, both known: "pin label shown" (info only) and "route focus fades and boldens runs" (`bold: 0`). "no page errors" PASS | PASS |
| 3b | `assemble.py` output | scratch build | builds, no new warning | builds, exit 0. No warnings. The Merge 5 warning ("sella-ronda, live source `odhdss` has no adapter in `status.js`") is gone, because `status.js` now has an `odhdss` adapter. `cortina-dampezzo` is listed as hidden | PASS |
| 3c | Sella Ronda and Cortina `live` blocks against `source/app/status.js` (read only) | read `source/regions/*/region.json` `live`; read `odhdssUrl` and `LIVE_CFG` | each area reads its own region | Cortina: `regionIds: ["1"]`, skip lists, minItems 20. **Sella Ronda: `adapter: "odhdss"`, no `regionIds`, no skip lists.** `LIVE_CFG = REG.live` (status.js line 22), and `odhdssUrl` falls back to `(cfg.regionIds) || ['1']`. So Sella Ronda's fetch goes to `rawfilter in(Mapping.dss.regionId,"1")`, which is Cortina's feed | **FAIL (regression)** |
| 4a | Campiglio overview, desktop and iPhone, vs `before/campiglio/` | `OUT_DIR=<scratch> PYTHONPATH=<sitecustomize pinning the shot server to 8701> ONLY=overview J=1 python3 source/test/phase0_shots.py cg-rerun`, then `pdiff.py` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 4b | Les 3 Vallées overview, desktop and iPhone, vs `before/les-3-vallees/` | same harness, `?region=les-3-vallees` | 0.000% | desktop-overview 0.000%, exact-equal 100.00%, max 0. mobile-overview 0.000%, exact-equal 100.00%, max 0 | PASS |
| 5 | Scope since baseline | `git diff --name-only f7a261a HEAD` (42 paths) | all paths on the allowed list | all 42 paths are under `source/regions/cortina-dampezzo/`, or are `tests/areas/cortina-dampezzo.test.mjs`, `tests/conditions/fixtures/cortina-dampezzo-calm.json`, `tests/live/cortina-dampezzo.test.mjs`, `tests/live/fixtures/odhdss_cortina_*.json`, `docs/areas-austria-italy/screens/cortina-dampezzo/*`, `source/app/live_parsers.js` or `source/app/status.js` | PASS |
| 5b | Paths that must be zero | `git diff --name-only f7a261a HEAD -- index.html source/app/index.html regions db/migrations version.json source/pipeline db` | 0 | 0 | PASS |
| 5c | Shared adapter files: additive? | `git diff f7a261a HEAD -- source/app/status.js source/app/live_parsers.js` | additive, `// area: cortina-dampezzo` marker, no other area's lines changed | Numstat: `live_parsers.js` +16 −1, `status.js` +15 −1. The two removed lines are the shared `return{...}` line and the `LIVE_ADAPTERS={...}` line, each rewritten with only `odhdss` appended. No other area's entry or line changed. The Cortina block carries `// area: cortina-dampezzo`. Strictly, these two lines are edited, not added | PASS (note) |
| 6 | Cortina in the built page and its `region.json` | `assemble.py` output; `region.json` validation runs inside assemble (`validate()`, a broken area stops the build) | hidden, no new warning | `cortina-dampezzo (hidden)` in the build list; build exit 0 with no warning | PASS |

### Regressions, by name
- **Sella Ronda live source (check 3c).** Once `odhdss` exists in `status.js`, Sella Ronda's `region.json` `live` (adapter `odhdss`, no `regionIds`) falls back to region `"1"`, the Cortina feed. Sella is visible (`hidden: false`), so the built page would fetch Cortina's lift and run status for Sella's map. Not caught by the tests, perf_verify or the screenshots (all use fixtures or no live data). Matching by id probably leaves most of Sella's rows unmatched, but I did not verify that against Sella's data ids.
  - Fix for the owner or Lead (not done here): give Sella Ronda's `live` block its own `regionIds` (the Dolomiti Superski region numbers for Sella, which I did not look up), and possibly its own `skipPids` and `skipIds`. Alternatively make `odhdssUrl` require `cfg.regionIds` and stop defaulting to `'1'`. Then re-run check 3c and the Sella build.

### Failures, by name (all 8 are known)
- `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`: `Cannot find package 'pg'` (DB-only, known from Merge 1).
- `tests/conditions/api.test.mjs`, `tests/conditions/foundation.test.mjs`: copy-sync (`db/api/index.mjs` conditions copy out of date).
- `tests/live/live.test.mjs`: copy-sync (`live_parsers.js` copy out of date; the test then reports `db 503`).
- `tests/weather/api.test.mjs`: copy-sync (`wxpoint.js` / weather areas copy out of date).

No other test failed.

### Notes
- The three sync `--check` runs fail until the joint Check re-syncs the generated copies. The syncs were run only in the scratch copy; the worktree is unchanged.
- `live_parsers.js` in the synced copy now includes `kitzbuehel`, `obertauern` and `soelden` parsers as well as `odhdss`. None of the four has a read call in `db/api/index.mjs` yet, so the joint Check must wire them.
- Untracked file in the worktree, not created by this run: `docs/areas-austria-italy/ski-app-areas-austria-italy-handback.md`. It was not committed or touched here. Check who owns it before the Lead commits.
- Screenshot harness: `phase0_shots.py` binds to a random port, so a `sitecustomize.py` in the scratchpad (`h6/pin`) pinned `ThreadingHTTPServer` to 8701. Shots ran one at a time, after perf_verify's server had been stopped. Scratch-only symlinks: `src/source/.venv` (to the phase0 venv) and `src/mobile/node_modules/three/build/three.min.js` (to the main checkout's `mobile/www/vendor/three.min.js`). Nothing was copied into the worktree.
- Port 8701 was free before each step. The only server started was this run's `http.server`, stopped by its own PID. No `pkill` or `kill` on any other process. No `perf_bench`. No West plan worktrees or branches touched.
- Not checked: the iOS app build, the live areas' DB-side data (the `pg` tests need a throwaway Postgres), and the live feed itself (no network calls to the ODH API were made).

### Lead note after Merge 6 (8 Dec 2026)
The Sella Ronda finding above was fixed on `aust/shared` (`2bcfc7e`, merged into `release/areas-austria-italy`): `odhdss` is used only when the area's `live` config has its own `regionIds`, so Sella Ronda stays without live status as before. Re-run after the merge: `tests/live/*` per file (Cortina 8/8; the same two known failures: `daily` needs `pg`, `live.test` copy-sync) and `tests/areas/cortina-dampezzo.test.mjs` 10/10. Totals now 275 tests, 266 pass, 8 known fails, 1 skipped.
