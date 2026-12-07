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

---

## Merge 2: area/ischgl-samnaun

**Date:** 6 Dec 2026
**HEAD:** `f377c25` (`release/five-more-areas`: `area/ischgl-samnaun` merged, plus the follow-up that syncs conditions and weather copies into the trip API)
**Scope:** run and report only. No code changed, nothing committed, pushed, deployed or touched in Neon. Ischgl-Samnaun stays hidden (`hidden: true`).
**Compared against:** the Merge 1 run above (`31e330d`, 6 Dec) and `screens/after/`.

### Setup notes (no repo files changed)

- Same symlinks as Merge 1: `tests/areas/node_modules` and `tests/groups/node_modules` (from `live-weather`), `mobile/node_modules` (main checkout).
- `source/.venv` (five-foundation's venv) was linked in for `source/test/phase0_shots.py` and removed afterwards. Pillow was installed into the scratchpad `venv313` for `source/test/pdiff.py`. `pistes_check.py` ran under `venv313` (numpy, rasterio, playwright).
- The screenshot tool used the cached `chromium_headless_shell-1217` through `CHROME=`. Output went to `docs/five-more-areas/screens/h-2/` via `OUT_DIR`. The desktop shots and the `_site` copies were removed afterwards, as in Merge 1.
- perf_verify ran against the repo root on port 8772. perf_bench ran against scratch copies outside the repo: les-3-vallees on port 8773 (a copy of the committed `source/app/index.html` with a `regions` symlink), and ischgl-samnaun on port 8774 (see below).
- The committed `source/app/index.html` lists nine areas and does not include `ischgl-samnaun` or the hidden `_stub`. `assemble.py` does include the hidden entries. So for the Ischgl bench, `assemble.py` was run with only its output path redirected to the scratchpad (nothing in the repo was rewritten), and that build was served. The first Ischgl bench attempt on the committed build loaded Campiglio instead (the page fell back to the first listed area), so those numbers were discarded.
- The first `chip.check.mjs` run printed its last log line and then sat idle for several minutes. It was stopped and rerun with a 240 s timeout; the rerun passed. The hang did not recur.

### Tests

| Check | Command | Result | vs Merge 1 |
|---|---|---|---|
| Node unit tests | `node --test 'tests/**/*.test.mjs'` | 173 tests, 169 pass, 4 fail. Failing files: `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`, all `Cannot find package 'pg'` | Merge 1: 169 tests, 165 pass, same 4 DB-only fails. +4 tests, all in the new `tests/live/ischgl.test.mjs`. No new failure |
| Groups | `cd tests/groups && sh run-groups-test.sh` | 10 pass, 0 fail | Same |
| Areas npm test | `cd tests/areas && npm test` | validate_check: all **11** areas pass (was 10; Ischgl-Samnaun added), broken copies rejected. run-db-test: 5 pass, 0 fail. app.check: all remote-area checks passed | Same, plus Ischgl-Samnaun |
| Areas checks | `node tests/areas/app.check.mjs` | passed (exit 0) | Same |
| Chip check | `node tests/weather/chip.check.mjs` | "weather chip checks passed" | Same (second run; see setup notes) |
| Pistes | `venv313/bin/python tests/foundation/pistes_check.py` | **65** checks pass (was 64; +1 for Ischgl-Samnaun) | +1 |
| Run facts and slope | `node --test tests/runfacts/runfacts.test.mjs tests/slope/slope.test.mjs` | 28 tests, 28 pass | Same |
| perf_verify | `PW=<abs>/tests/areas/node_modules/playwright-core/index.mjs node source/pipeline/perf_verify.mjs h2` | 24 PASS, 2 FAIL: "pin label shown" (info only), "route focus fades and boldens runs" (bold 0) | Same two known FAILs |

Ischgl-Samnaun's new tests (`tests/live/ischgl.test.mjs`) pass as part of the node run. The `validate_check` count went from 10 to 11 areas; the Ischgl region was validated along with the nine others.

### Performance (perf_bench, iPhone 390x844 @3x, 4x CPU throttle, one run each)

| Area | Load: map ready / FCP | Idle | Gesture (fps, frames, draw calls, tris K) | Ski ride (fps, frames, tris K) | Back to idle (frames) | Long tasks |
|---|---|---|---|---|---|---|
| les-3-vallees (Merge 1: 2662 ms / 104 ms; 25.4 fps, 211, 42, 2967; 60 fps, 601, 4984) | 2754 ms / 112 ms | 0 frames | 25.3 fps, 210, 42, 2966 | 59.8 fps, 599, 4984 | 2 | 0 |
| ischgl-samnaun (new, hidden, first recorded) | 1925 ms / 176 ms | 0 frames | 18.8 fps, 156, 30, 937 | 60 fps, 601, 2530 | 2 | 0 |

The les-3-vallees numbers sit within run-to-run noise of Merge 1. Both runs logged the same console messages as before: `net::ERR_FAILED` (blocked font requests) and one `404 File not found`. The Ischgl run logged the same two. The Ischgl gesture figure (18.8 fps on 937K triangles) is lower than les-3-vallees (25 fps on 2966K). It is one run with no baseline, so it is not a finding on its own; a repeat before the flip would settle it.

### Screenshots

Taken with `source/test/phase0_shots.py` (`ONLY=overview`, fixed clock). Campiglio on the default page; les-3-vallees with `?region=les-3-vallees`. Output: `docs/five-more-areas/screens/h-2/`. Compared with `screens/after/` through `source/test/pdiff.py`.

| Area | Shot | Differing pixels | Exact match |
|---|---|---|---|
| campiglio-dolomiti | `mobile-overview.png` | 0.000% | 100.00% |
| campiglio-dolomiti | `desktop-overview.png` (checked, then removed) | 0.000% | 100.00% |
| les-3-vallees | `mobile-overview.png` | 0.000% | 100.00% |
| les-3-vallees | `desktop-overview.png` (checked, then removed) | 0.000% | 100.00% |

The other scenes were not retaken.

### Notes (not regressions)

- The committed `source/app/index.html` is behind `assemble.py`: it has no `ischgl-samnaun` or `_stub` entries. Rebuild with `assemble.py` before any app or website deploy so the hidden area is in the build.
- `assemble.py` warns on every build: area `sella-ronda` has a live source `odhdss` with no adapter in `status.js`, so the map opens without live status there. It is not new in this merge, but it is in the build output.
- Ischgl-Samnaun has no "after" screenshot set in `screens/after/` (its own shots are in `screens/ischgl-samnaun/`), so no pixel comparison was made for it.

### Verdict

No regressions. The node, groups, areas, chip, pistes, runfacts and slope checks match Merge 1 except for the expected Ischgl-Samnaun additions (+4 node tests, +1 region in validate_check, +1 pistes check). The same 4 `pg` failures and the same 2 perf_verify FAILs remain. Both areas render pixel-identical to the Phase 0 "after" set.

PASS

---

## Merge 3: area/paradiski

**Date:** 7 Dec 2026
**HEAD:** `ed181ca` (`release/five-more-areas`: `area/paradiski` merged; all runs were on this code). Note: `5b03956` (docs only: `SESSION-STATE.md`) landed on the branch during the run, after the tests had started. Code is identical to `ed181ca`.
**Scope:** run and report only. No code changed, nothing committed, pushed, deployed or touched in Neon. Paradiski stays hidden (`hidden: true`).
**Compared against:** the Merge 2 run above (`f377c25`/`77d3b6d`, 6 Dec) and `screens/after/`.

### Setup notes (no repo files changed)

- Same symlinks as Merge 2: `tests/areas/node_modules` and `tests/groups/node_modules` (from `live-weather`), `mobile/node_modules` (main checkout).
- A fresh build was made with `assemble.py` (output copied to the scratchpad, then `source/app/index.html` restored with `git checkout`, so the committed copy is unchanged). That build lists all 12 areas, hidden ones included, and was served on port 8773 with a `regions` symlink for the three perf_bench runs (Les 3 Vallees, Paradiski, Ischgl-Samnaun). Les 3 Vallees was benched on this build too, not on the committed copy as in Merge 2; the page code is the same.
- `perf_bench.mjs` takes the page URL as its third argument, not from the `PAGE` env var. The first attempt used the env var and silently loaded Campiglio (identical numbers for all three areas); those results were discarded.
- `source/.venv` was linked to the scratchpad `venv313` for `source/test/phase0_shots.py` and removed afterwards. `phase0_shots.py` takes the query with its leading `?` (`?region=les-3-vallees`); a query without it loads a 404 page.
- Screenshots used `CHROME=` pointing at the cached `chromium_headless_shell-1217`, with `OUT_DIR` in the scratchpad. Nothing was written to `docs/` by this run.
- The 404 seen in the perf_bench console is `/icons/icon-192.png`: the scratch server does not serve `mobile/www/icons`. It is a harness artifact, not an app error.
- Raw output: `/private/tmp/claude-501/s/344744753937/scratchpad/h3/` (`perf_<area>[_rN]/*.json`, `nodetest.log`, `perfverify.log`, `screens/`).

### Tests

| Check | Command | Result | vs Merge 2 |
|---|---|---|---|
| Node unit tests | `node --test 'tests/**/*.test.mjs'` | 182 tests, 178 pass, 4 fail: `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs` (`Cannot find package 'pg'`), `tests/strava/server.test.mjs` (`Cannot find package 'pg'`). The catalogue and groups files also need a live Postgres (no `PG_TEST_HOST` here) | Merge 2: 173 tests, 169 pass, same 4 DB-only fails. +9 tests since then; no new failure |
| Groups | `cd tests/groups && sh run-groups-test.sh` | 10 pass, 0 fail | Same |
| Areas npm test | `cd tests/areas && npm test` | validate_check: all **12** areas pass (was 11; Paradiski added), broken copies rejected. run-db-test: 5 pass, 0 fail. app.check: all remote-area checks passed | Same, plus Paradiski |
| Areas checks | `node tests/areas/app.check.mjs` | passed (exit 0) | Same |
| Chip check | `node tests/weather/chip.check.mjs` | "weather chip checks passed" (exit 0; no hang this time) | Same |
| Pistes | `venv313/bin/python tests/foundation/pistes_check.py` | **66** checks pass (was 65; +1 for Paradiski) | +1 |
| Run facts and slope | `node --test tests/runfacts/runfacts.test.mjs tests/slope/slope.test.mjs` | 28 tests, 28 pass | Same |
| perf_verify | `PW=<abs>/tests/areas/node_modules/playwright-core/index.mjs node source/pipeline/perf_verify.mjs h3` | 24 PASS, 2 FAIL: "pin label shown" (info only), "route focus fades and boldens runs" (bold 0). Same two known FAILs | Same |

### Performance (perf_bench, iPhone 390x844 @3x, 4x CPU throttle, Metal GL)

Three runs each for Les 3 Vallees and Paradiski (Paradiski was repeated because its first run looked worse). One run for Ischgl-Samnaun, which is not part of the 3 vs 3 test.

| Area | Runs | Map ready (ms) | FCP (ms) | Gesture fps (frames, draw calls, tris K) | Ski ride fps (tris K) | Long tasks | Back to idle (frames) |
|---|---|---|---|---|---|---|---|
| les-3-vallees | 3 | 2741 / 2762 / 2763 | 112 / 116 / 104 | 25.4 (211, 42, 2967) / 25.1 (208, 42, 2966) / 24.8 (207, 42, 2967) | 59.9 / 59.9 / 60.0 (4984) | 0 in all | 2 |
| paradiski | 3 | 2380 / 2419 / 2409 | 112 / 104 / 112 | 18.5 (160, 46, 3142) / 21.8 (182, 42, 3114) / 18.5 (160, 46, 3142) | 60.0 / 60.1 / 60.0 (5335) | 0 in all | 2 |
| ischgl-samnaun (1 run) | 1 | 1778 | 100 | 18.7 (154, 30, 936) | 59.8 (2530) | 0 | 2 |

Paradiski against Les 3 Vallees (plan section 8: no worse than Les 3 Vallees):

- **Load:** Paradiski is faster to map-ready (about 2.4 s against 2.75 s). Better.
- **Ski ride:** both hold 60 fps. Paradiski has about 7 % more triangles (5335K against 4984K). Equal fps, so no regression on the measure.
- **Long tasks, back to idle:** none for either; both take 2 frames back to idle. Equal.
- **Gesture fps: worse.** Paradiski is 18.5 to 21.8 fps; Les 3 Vallees is 24.8 to 25.4. The ranges do not overlap, and the Paradiski repeat (run 2, 21.8 fps) is the best Paradiski run and still 3 fps below the worst Les 3 Vallees run. So this is not run-to-run noise. Paradiski also has about 5 % more triangles (3114K to 3142K against 2966K to 2967K), and 46 draw calls in two of three runs against 42. The triangle count explains part of it only: Ischgl-Samnaun, with a third of the triangles, also gets about 19 fps, so the cause is not diagnosed here.

Merge 2 Les 3 Vallees (25.3 fps, 210 frames, 42 draw calls, 2966K) agrees with these runs, so the bench setup is stable.

### Screenshots

Taken with `source/test/phase0_shots.py` (`ONLY=overview`, fixed clock), compared with `screens/after/` through `source/test/pdiff.py`.

| Area | Shot | Differing pixels | Exact match |
|---|---|---|---|
| campiglio-dolomiti | `mobile-overview.png` | 0.000% | 100.00% |
| campiglio-dolomiti | `desktop-overview.png` | 0.000% | 100.00% |
| les-3-vallees | `mobile-overview.png` | 0.000% | 100.00% |
| les-3-vallees | `desktop-overview.png` | 0.000% | 100.00% |

Paradiski has no "after" set (it is hidden and was not in the overview scope), so it was not screenshot-compared. The other Campiglio scenes were not retaken.

### Verdict

**NOT PASS: one regression, a performance one.**

1. **Paradiski gesture fps is lower than Les 3 Vallees in all three runs** (about 19.6 fps mean against 25.1 fps). This misses the plan section 8 rule that Paradiski be no worse than Les 3 Vallees. Paradiski is equal on ski-ride fps and long tasks, and better on map-ready time.

No functional regressions: every test, check, perf_verify and overview pixel comparison matches the expected result and the Merge 2 baseline. Only the four DB/`pg` node tests fail, as before.

---

## Merge 4: area/zermatt-cervinia

**Date:** 7 Dec 2026
**HEAD:** `bbe305a` (`release/five-more-areas`: `area/zermatt-cervinia` merged). Zermatt-Cervinia stays hidden (`hidden: true`).
**Scope:** run and report only. No code changed, nothing committed, pushed, deployed or touched in Neon. `source/app/index.html` is back at the committed copy (git status clean at the end).
**Compared against:** the Merge 3 run above (`ed181ca`, 7 Dec) and `screens/after/`.

### Setup notes (no repo files changed)

- Same symlinks as Merge 3: `tests/areas/node_modules` and `tests/groups/node_modules` (from `live-weather`), `mobile/node_modules` (main checkout).
- Fresh build: `assemble.py` ran in the repo (it writes `source/app/index.html`), the output was copied to the scratchpad (`h4/build/index.html`), then `git checkout -- source/app/index.html`. The build lists 13 entries: 9 visible areas, and `_stub`, `ischgl-samnaun`, `paradiski`, `zermatt-cervinia` hidden.
- The scratch server on port 8773 serves `h4/perfsrv/` (the fresh build as `index.html`, plus a `regions` symlink to `source/regions`). perf_verify ran against the repo root on port 8772.
- `perf_bench.mjs` took the page URL as its 3rd argument (`?region=les-3-vallees`, `?region=zermatt-cervinia`, `?region=paradiski`); `OUT` pointed at the scratchpad, so nothing was written to `source/shots`.
- `source/.venv` was linked to the scratchpad `venv313` for `phase0_shots.py` and removed afterwards. The query was passed with its leading `?`. Campiglio ran on the committed page, Les 3 Vallees on the committed page with `?region=les-3-vallees`.
- `gudauri` and `mayrhofen` exist in `source/regions` as research folders only (no `region.json`), so the build ignores them. Mayrhofen is being built on this machine by another agent right now; load averages were 2.5 to 7 during the timed runs (recorded per run below).
- Console messages seen in every run: `net::ERR_FAILED` (Google Fonts request, blocked in this environment) and one 404 for `/icons/icon-192.png` (the scratch server does not serve `mobile/www/icons`; harness artifact).
- Raw output: `/private/tmp/claude-501/s/344744753937/scratchpad/h4/` (`nodetest.log`, `perfverify.log`, `perf_<area>-rN/`, `bench_<area>-rN.log`, `bench_order.log`, `zermatt_check.json`, `zshots/`, `screens/`).

### Tests

| Check | Command | Result | vs Merge 3 |
|---|---|---|---|
| Node unit tests | `node --test 'tests/**/*.test.mjs'` | 200 tests, 196 pass, 4 fail: `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`. The `pg` package is missing for the last two; the catalogue and groups files need a live Postgres (no `PG_TEST_HOST` here) | Merge 3: 182 tests, 178 pass, same 4 DB-only fails. +18 tests, no new failure |
| Groups | `cd tests/groups && sh run-groups-test.sh` | 10 pass, 0 fail | Same |
| Areas npm test | `cd tests/areas && npm test` | validate_check: all **13** areas pass (was 12; Zermatt-Cervinia added), broken copies rejected. run-db-test: 5 pass, 0 fail. app.check: all remote-area checks passed | Same, plus Zermatt-Cervinia |
| Areas checks | `node tests/areas/app.check.mjs` | passed (exit 0) | Same |
| Chip check | `node tests/weather/chip.check.mjs` | "weather chip checks passed" (exit 0) | Same |
| Pistes | `venv313/bin/python tests/foundation/pistes_check.py` | **67** checks pass (was 66; +1 for Zermatt-Cervinia) | +1 |
| Train | `venv313/bin/python tests/foundation/train_check.py` | "train / same-name lift checks passed" (166) | First recorded here |
| Train app | `venv313/bin/python tests/foundation/train_app_check.py` | "train app checks passed" (7) | First recorded here |
| Currency prefix | `venv313/bin/python tests/foundation/currency_prefix_check.py` | "currency prefix checks passed" (7) | First recorded here |
| Run facts and slope | `node --test tests/runfacts/runfacts.test.mjs tests/slope/slope.test.mjs` | 28 tests, 28 pass | Same |
| Conditions sync | `node db/sync_conditions.mjs --check` | "conditions copy is up to date" | First recorded here |
| Weather sync | `node db/sync_wx.mjs --check` | "wxpoint.js copy is up to date" | First recorded here |
| Live parsers sync | `node db/sync_live_parsers.mjs --check` | "live_parsers.js copy is up to date" | First recorded here |
| perf_verify | `PW=<abs>/tests/areas/node_modules/playwright-core/index.mjs OUT=<scratch> node source/pipeline/perf_verify.mjs h4` | 24 PASS, 2 FAIL: "pin label shown" (info only), "route focus fades and boldens runs" (bold 0). No page errors | Same two known FAILs |

### Performance (perf_bench, iPhone 390x844 @3x, 4x CPU throttle, Metal GL)

Three runs for Les 3 Vallees and Zermatt-Cervinia; one for Paradiski (its Merge 3 gesture figure is the reference); a fourth Les 3 Vallees run was added because its map-ready time looked off (see Verdict).

| Area | Runs | Map ready (ms) | FCP (ms) | Gesture fps (frames, draw calls, tris K) | Ski ride fps (tris K) | Long tasks | Back to idle (frames) | Load at start |
|---|---|---|---|---|---|---|---|---|
| les-3-vallees | 4 | 2994 / 2995 / 2973 / 3028 (r4) | 100 / 116 / 104 / 172 (r4) | 25.0 (208, 42, 2966) / 25.1 (211, 42, 2967) / 25.2 (210, 42, 2966) / 25.1 (209, 42, 2966) (r4) | 59.8 / 59.9 / 59.8 / 60.0 (4984) | 0 in all | 2 | 7.0 / 5.3 / 4.3 / 6.2 |
| zermatt-cervinia (new, hidden) | 3 | 2380 / 2517 / 2488 | 116 / 120 / 116 | 25.1 (209, 32, 1266) / 25.0 (208, 32, 1267) / 25.0 (208, 32, 1267) | 60.0 (2071) in all | 0 in all | 2 / 2 / 3 | 3.3 / 3.1 / 3.2 |
| paradiski | 1 | 2598 | 120 | 18.7 (160, 46, 3142) | 59.8 (5335) | 0 | 2 | 2.7 |

Zermatt-Cervinia against Les 3 Vallees (plan section 8 rule for a new area: no worse than the reference):

- **Load:** faster to map-ready (2.4 to 2.5 s against 3.0 s).
- **Gesture fps:** equal (25.0 to 25.1 against 25.0 to 25.2), with 32 draw calls against 42 and about 57 % fewer triangles (1267K against 2966K).
- **Ski ride:** equal (60 fps against 60 fps); Zermatt has fewer triangles (2071K against 4984K).
- **Long tasks, back to idle:** none for either; both take 2 to 3 frames back to idle.

Paradiski (one run, same code as Merge 3): 18.7 fps on gesture, inside the Merge 3 range (18.5 to 21.8). Nothing in this merge touches Paradiski.

### Screenshots

Taken with `source/test/phase0_shots.py` (`ONLY=overview`, fixed clock), compared with `screens/after/` through `source/test/pdiff.py`. Images are in the scratchpad (`h4/screens/`), nothing was written to `docs/`.

| Area | Shot | Differing pixels | Exact match |
|---|---|---|---|
| campiglio-dolomiti | `mobile-overview.png` | 0.000% | 100.00% |
| campiglio-dolomiti | `desktop-overview.png` | 0.000% | 100.00% |
| les-3-vallees | `mobile-overview.png` | 0.000% | 100.00% |
| les-3-vallees | `desktop-overview.png` | 0.000% | 100.00% |

Zermatt-Cervinia has no "after" set (hidden, not in the overview scope), so it was not pixel-compared. Paradiski has none either.

### Zermatt-Cervinia page check (new for this merge)

Script: `h4/zermatt_check.mjs`, 390x844 at 3x, touch, page `error`, `console` (error and warning) and `requestfailed` listeners. Results in `h4/zermatt_check.json`.

- `index.html?region=zermatt-cervinia`: loads the Zermatt area (map labels Zermatt 5,276 ft, Breuil-Cervinia 6,726 ft, Valtournenche 5,000 ft; screenshot `h4/zshots/zermatt-query.png`). **Page errors: none. Console errors or warnings: none**, apart from the blocked Google Fonts request (`net::ERR_FAILED`), the same environment-level failure as every run here. The `REG` global is not visible from `evaluate`, so the area was confirmed from the screenshot, not from the variable.
- Default visitor (no query, default build): the area picker (`openPlan('areas')`) shows "All (9)" with Austria 3, France 3, Italy 3, Switzerland 1. It lists the 9 visible areas and no Zermatt, Matterhorn or Cervinia text. `SKI_REGIONS` hidden: `_stub`, `ischgl-samnaun`, `paradiski`, `zermatt-cervinia`. Passes.
- `index.html?region=les-3-vallees`: no page errors, no warnings beyond the font request.
- Not browser-tested: a visitor who opens Zermatt by URL will see it in the picker as the current area, because `renderAreas` in `source/app/plan.js` keeps `r.slug === REG.slug`. This matches the Paradiski behaviour. It is read from the code only.

### Verdict

**PASS for area/zermatt-cervinia: no regression from this merge.** Every test and check matches Merge 3 apart from the expected additions (+18 node tests, +1 region in validate_check, +1 pistes check, and the new Zermatt checks). The same 4 `pg` failures and the same 2 perf_verify FAILs remain. Zermatt-Cervinia is hidden for a normal visitor, and it renders pixel-identical to the Phase 0 "after" set for Campiglio and Les 3 Vallees.

Carry-over, not caused by this merge:

1. **Paradiski gesture fps is still below Les 3 Vallees.** The Merge 3 NOT PASS stands unchanged: 18.7 fps on one run, against 25 fps for Les 3 Vallees. Nothing in this merge changes Paradiski, so this is not re-fixed here and the Merge 3 item is still open.
2. **Les 3 Vallees map-ready is slower than in Merge 3:** 2973 to 3028 ms over four runs, against 2741 to 2763 ms in Merge 3. Gesture and ski numbers are the same as Merge 3, so this is load-time only. Load was 4 to 7 during these runs, so the machine state may explain part of it, but it is not diagnosed. A bench of the Merge 3 commit (`ed181ca`) on the same machine would settle whether the shared code changed it.

---

## Merge 5: area/mayrhofen

**Date:** 7 Dec 2026
**HEAD:** `d8b8a38` (`release/five-more-areas`: `area/mayrhofen` merged, on top of Zermatt-Cervinia). Mayrhofen stays hidden (`hidden: true` in `source/regions/mayrhofen/region.json`).
**Scope:** run and report only. No code changed, nothing committed, pushed, deployed or touched in Neon.
**Compared against:** the Merge 4 run above (`bbe305a`, 7 Dec) and `screens/after/`.

### Setup notes (no repo files changed)

- Same symlinks as Merge 4: `tests/areas/node_modules` and `tests/groups/node_modules` (from `live-weather`), `mobile/node_modules` (main checkout).
- Fresh build: `assemble.py` ran in the repo, the output was copied to the scratchpad (`h5/build_index.html`), then `git checkout -- source/app/index.html`. The build lists 14 entries: 9 visible, and `_stub`, `ischgl-samnaun`, `mayrhofen`, `paradiski`, `zermatt-cervinia` hidden.
- Scratch server on port 8773 serves `h5/perfsrv/` (the fresh build as `index.html`, plus a `regions` symlink to `source/regions`). A `python3 -m http.server` on the repo root served port 8772 for perf_verify.
- `perf_bench.mjs` took the full page URL as its 3rd argument (`http://127.0.0.1:8773/index.html?region=...`).
- `source/.venv` was linked to the scratchpad `venv313` for `phase0_shots.py` and removed afterwards.
- During the run, `docs/five-more-areas/SESSION-STATE.md` showed as modified for a few minutes (another session), then was clean again. This run did not touch it.
- Load: 5.1 at the start of the run, 4.0 at the first bench run, falling to 1.6 to 2.3 during the Mayrhofen and Paradiski runs. Per-run load is in the bench log.
- Raw output: `/private/tmp/claude-501/s/500305240911/scratchpad/h5/` (`nodetest.log`, `perfverify.log`, `perf_<run>/`, `bench_<run>.log`, `bench_order.log`, `mcheck/`, `screens/`).

### Tests

| Check | Command | Result | vs Merge 4 |
|---|---|---|---|
| Node unit tests | `node --test $(find tests -name '*.test.mjs')` | 200 tests, 196 pass, 4 fail: `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`. The `pg` package is missing for the last two; the catalogue and groups files need a live Postgres | Same: 200 / 196 / 4, same 4 DB-only fails. No new failure |
| Groups | `cd tests/groups && sh run-groups-test.sh` | 10 pass, 0 fail | Same |
| Areas npm test | `cd tests/areas && npm test` | validate_check: all **14** areas pass (was 13; Mayrhofen added), broken copies rejected. run-db-test: 5 pass, 0 fail. app.check: all remote-area checks passed | Same, plus Mayrhofen |
| Areas checks | `node tests/areas/app.check.mjs` | passed (exit 0) | Same |
| Chip check | `node tests/weather/chip.check.mjs` | "weather chip checks passed" (exit 0) | Same |
| Pistes | `venv313/bin/python tests/foundation/pistes_check.py` | **68** checks pass (was 67; +1 for Mayrhofen) | +1 |
| Train | `venv313/bin/python tests/foundation/train_check.py` | "train / same-name lift checks passed" (166) | Same |
| Train app | `venv313/bin/python tests/foundation/train_app_check.py` | "train app checks passed" (7) | Same |
| Currency prefix | `venv313/bin/python tests/foundation/currency_prefix_check.py` | "currency prefix checks passed" (7) | Same |
| Run facts and slope | `node --test tests/runfacts/runfacts.test.mjs tests/slope/slope.test.mjs` | 28 tests, 28 pass | Same |
| Conditions sync | `node db/sync_conditions.mjs --check` | "conditions copy is up to date" | Same |
| Weather sync | `node db/sync_wx.mjs --check` | "wxpoint.js copy is up to date" | Same |
| Live parsers sync | `node db/sync_live_parsers.mjs --check` | "live_parsers.js copy is up to date" | Same |
| perf_verify | `PW=<abs>/tests/areas/node_modules/playwright-core/index.mjs OUT=<scratch> node source/pipeline/perf_verify.mjs h5` | 24 PASS, 2 FAIL: "pin label shown" (info only), "route focus fades and boldens runs" (bold 0). No page errors | Same two known FAILs |

### Performance (perf_bench, iPhone 390x844 @3x, 4x CPU throttle, Metal GL)

Three runs each for Les 3 Vallees and Mayrhofen, two for Paradiski, as the brief asked.

| Area | Runs | Map ready (ms) | FCP (ms) | Gesture fps (frames, draw calls, tris K) | Ski ride fps (tris K) | Long tasks | Back to idle (frames) | Load at start |
|---|---|---|---|---|---|---|---|---|
| les-3-vallees | 3 | 2608 / 2701 / 2676 (mean 2662) | 104 / 104 / 104 | 25.2 (209, 42, 2966) / 25.3 (212, 42, 2966) / 25.3 (210, 42, 2967) | 60 / 60 / 60 (4984) | 0 in all | 2 in all | 4.0 / 3.0 / 2.8 |
| mayrhofen (new, hidden) | 3 | 1889 / 1848 / 1852 (mean 1863) | 104 / 100 / 100 | 25.4 (210, 36, 1461) / 25.3 (210, 36, 1461) / 25.4 (210, 36, 1461) | 60 in all (3614) | 0 in all | 2 in all | 2.2 / 1.8 / 1.6 |
| paradiski | 2 | 2323 / 2440 | 104 / 112 | 21.9 (182, 42, 3114) / 18.7 (160, 46, 3142) | 60 / 59.8 (5335) | 0 in both | 2 in both | 1.9 / 2.3 |

**Les 3 Vallees map-ready (the question from Merge 4):** back near the Merge 3 level. The three runs read 2608 to 2701 ms (mean 2.66 s), against 2973 to 3028 ms in Merge 4 and 2741 to 2763 ms in Merge 3. The Merge 4 slowdown did not reproduce on a quieter machine, so it looks like machine load (4 to 7 then, 1.6 to 4 now), not the code. Not bench-diffed against `ed181ca`, so a code cause is not ruled out, but there is no sign of one.

Mayrhofen against Les 3 Vallees (plan section 8 rule for a new area: no worse than the reference):

- **Load:** faster to map-ready (about 1.86 s against 2.66 s).
- **Gesture fps:** equal (25.3 to 25.4 against 25.2 to 25.3), with 36 draw calls against 42 and about 51 % fewer triangles (1461K against 2966K).
- **Ski ride:** equal (60 fps in all runs); Mayrhofen has fewer triangles (3614K against 4984K).
- **Long tasks, back to idle:** none for either; both take 2 frames back to idle.

Paradiski (2 runs, same code as Merge 3): gesture 21.9 and 18.7 fps, against 25.2 to 25.3 for Les 3 Vallees. Still below, as in Merges 3 and 4. Map-ready 2.3 to 2.4 s. Ski ride 60 fps, equal.

### Screenshots

Taken with `source/test/phase0_shots.py` (`ONLY=overview`, fixed clock, mobile 390x844). Campiglio on the committed page; Les 3 Vallees with `?region=les-3-vallees`. Compared with `screens/after/` through `source/test/pdiff.py`.

| Area | Shot | Differing pixels | Exact match |
|---|---|---|---|
| campiglio-dolomiti | `mobile-overview.png` | 0.000% | 100.00% |
| les-3-vallees | `mobile-overview.png` | 0.000% | 100.00% |

Desktop shots were not retaken (mobile only, as in Merge 4). Images are in the scratchpad (`h5/screens/`), nothing was written to `docs/`.

### Mayrhofen page check (new for this merge)

Script: `h5/mayrhofen_check.mjs`, 390x844 at 3x, touch, with `pageerror`, `console` (error and warning), `requestfailed` and HTTP 4xx/5xx listeners. Results in `h5/mcheck/mayrhofen_check.json`.

- `index.html?region=mayrhofen`: map loads. **Page errors: none. Console errors or warnings: none. Failed requests: none. HTTP errors: none.** The blocked Google Fonts request from earlier runs did not appear in this run. The picker shows "All (10)": the 9 visible areas plus Mayrhofen as the current area. That matches Zermatt in Merge 4 (`renderAreas` keeps `r.slug === REG.slug`), so it is expected.
- Default visitor (no query): the picker shows "All (9)". No Zermatt, Matterhorn, Cervinia, Mayrhofen, Ischgl or Paradiski text. Passes.
- Default page only (the first page loaded in the run): four console warnings, `GL Driver Message ... GPU stall due to ReadPixels`. These are WebGL driver performance messages, not app errors. None on the Mayrhofen or Les pages.
- Lift card: the first lift was opened through the app's own `showCard` (Horbergjoch, chairlift). It reads "Runs 08:30–16:00 unconfirmed · open today (Penken-Horberg season)". **No "live" badge and no "Live from the lift company" text** in the visible text. Passes.
- Limitation: the live-badge check has no positive control here. Les 3 Vallees, which is live, also showed no live badge in this headless run (live status did not load), so this run only confirms the absence of the badge on Mayrhofen. The phrase is in the app's script on every page; it is not visible text.

### Verdict

**PASS for area/mayrhofen: no regression from this merge.** Every test and check matches Merge 4 except the expected Mayrhofen additions (14 areas in validate_check, +1 pistes check). The same 4 `pg` failures and the same 2 perf_verify FAILs remain. Mayrhofen is hidden, the default visitor sees the 9 live areas, and the Mayrhofen page loads with no errors.

Carry-over, not caused by this merge:

1. **Paradiski gesture fps is still below Les 3 Vallees** (21.9 and 18.7 against 25.2 to 25.3). The Merge 3 NOT PASS item stays open. This merge does not change Paradiski.
2. **Les 3 Vallees map-ready is back near 2.75 s** (2.61 to 2.70 s on a quieter machine), so the Merge 4 slowdown was load, not a confirmed code change.

---

## Merge 6 (Gudauri)

**Date:** 7 Dec 2026
**HEAD:** `6fa7233` (`release/five-more-areas`: `area/gudauri` merged, on top of Mayrhofen). Gudauri stays hidden (`hidden: true` in `source/regions/gudauri/region.json`).
**Scope:** run and report only. No code changed, nothing pushed, deployed, published or touched in Neon.
**Compared against:** the Merge 5 run above (`d8b8a38`, 7 Dec) and `screens/after/`.

### Setup notes (no repo files changed)

- Same symlinks as Merge 5: `tests/areas/node_modules`, `tests/groups/node_modules`, `mobile/node_modules`.
- `source/.venv` does not exist in this worktree. The five-foundation venv (Python 3.9, numpy, Pillow, playwright) was used by absolute path for pistes, pdiff and phase0_shots. For phase0_shots the script hardcodes `source/.venv`, so a temporary symlink was made and removed afterwards (`git status` clean at the end).
- Chromium: the correct cached binary is `~/Library/Caches/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-mac-arm64/chrome-headless-shell`. (A first attempt used a `chrome-mac/headless_shell` path that does not exist; see the dayplan note below.)
- `assemble.py` writes into `source/app/index.html`. The build was copied to the scratchpad (`h6/perfsrv/index.html`) and the repo file restored with `git checkout`. The build includes Gudauri as a hidden entry. Scratch server on port 8773 (`h6/perfsrv/` with a `regions` symlink); the repo root served on port 8772 for perf_verify.
- Scratch output: `/private/tmp/claude-501/s/190139178926/scratchpad/h6/` (`perfverify.log`, `bench_*.log`, `perf_*/`, `screens/`, `gcheck/gudauri_check.json`, `perfile.txt`).
- The first full node run stalled for about 13 minutes at 0% CPU and was stopped. The cause was the wrong CHROME path: `tests/dayplan/areas.test.mjs` called `chromium.launch` with a missing executable, and the pending promise hung the run. With the right path, the file passes (see Tests).
- Load during the bench runs was 8 to 10 at the start (higher than Merge 5's 1.6 to 5.1), settling to about 2.5 by the last run. The bench numbers below should be read with that in mind.

### Tests

| Check | Command | Result | vs Merge 5 |
|---|---|---|---|
| Node unit tests | per-file run of every `tests/**/*.test.mjs` (see note) | **200 tests, 196 pass, 4 fail**: `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs`, all DB-only (`role "postgres" does not exist` or `Cannot find package 'pg'`) | Same: 200 / 196 / 4, same 4 DB-only fails. No new failure. Note: the single combined `node --test $(find ...)` run did not complete (see setup notes), so the counts come from the per-file loop |
| Groups | `cd tests/groups && sh run-groups-test.sh` | 10 pass, 0 fail | Same |
| Areas npm test | `cd tests/areas && npm test` | run-db-test and validate steps pass; app.check "all remote-area checks passed"; mobile/www built | Same as Merge 5 (14 areas in validate_check was Merge 5; Gudauri is hidden and the count was not re-read here) |
| Areas checks | `node tests/areas/app.check.mjs` | passed (exit 0) | Same |
| Chip check | `node tests/weather/chip.check.mjs` | "weather chip checks passed" (exit 0, with a 240 s timeout; the first attempt sat idle after its last log line, as in Merge 2) | Same |
| Pistes | `five-foundation venv python tests/foundation/pistes_check.py` | **69** checks pass ("pistes/region checks passed (69)") | Merge 5: 68. +1 for Gudauri |
| Run facts and slope | `node --test tests/runfacts/runfacts.test.mjs tests/slope/slope.test.mjs` | 28 tests, 28 pass | Same |
| perf_verify | `node source/pipeline/perf_verify.mjs h6` (repo root, port 8772) | 24 PASS, 2 FAIL: "pin label shown" (info only), "route focus fades and boldens runs" (bold 0). No page errors | Same two known FAILs |

Dayplan note: `tests/dayplan/areas.test.mjs` failed only in the run with the wrong CHROME path (`browserType.launch: Failed to launch chromium because executable doesn't exist`). Run alone with the default browser it passes (exit 0, 0 failures, about 88 s). Not a regression. Fixing the harness so a failed launch fails fast instead of hanging is a carry-over (see below).

### Performance (perf_bench, iPhone 390x844 @3x, 4x CPU throttle, Metal GL)

Two runs each for Gudauri and Les 3 Vallees, same method as Merge 5.

| Area | Runs | Map ready (ms) | FCP (ms) | Gesture fps (frames, draw calls, tris K) | Ski ride fps (tris K) | Long tasks | Back to idle (frames) | Bytes |
|---|---|---|---|---|---|---|---|---|
| gudauri (new, hidden) | 2 | 1843 / 1816 | 120 / 108 | 25.5 (211, 30, 599) / 25.4 (211, 30, 599) | 60 / 60 (1220) | 0 in both | 2 in both | 1.51 MB |
| les-3-vallees | 2 | 2827 / 2735 | 128 / 112 | 25.3 (211, 42, 2967) / 25.5 (210, 42, 2978) | 59.9 / 59.9 (4984) | 0 in both | 2 in both | 4.06 MB |

Plan section 8 rule (a new area is no worse than Les 3 Vallees): **Gudauri passes.** It is faster to map-ready (about 1.83 s against 2.78 s), with the same gesture fps (25.4 to 25.5 against 25.3 to 25.5), fewer draw calls (30 against 42), about 80% fewer triangles on gesture (599K against 2967K) and on ski ride (1220K against 4984K). No long tasks and the same back-to-idle behaviour. Its download is about 2.7 times smaller. Les 3 Vallees numbers are in the same band as Merge 5 (2.66 s mean then; 2.78 s now on a busier machine).

### Screenshots

Taken with `source/test/phase0_shots.py` (`ONLY=overview`, fixed clock). Campiglio on the committed page; Les 3 Vallees on the scratch build with `?region=les-3-vallees`. Compared with `screens/after/` through `source/test/pdiff.py`.

| Area | Shot | Differing pixels | Exact match |
|---|---|---|---|
| campiglio-dolomiti | `mobile-overview.png` | 0.000% | 100.00% |
| campiglio-dolomiti | `desktop-overview.png` | 0.000% | 100.00% |
| les-3-vallees | `mobile-overview.png` | 0.000% | 100.00% |
| les-3-vallees | `desktop-overview.png` | 0.000% | 100.00% |

Two earlier Les attempts were wrong and discarded: the first used the committed page, which cannot find `regions/` beside it (404 page); the second passed the query without its leading `?`. Both are shot-invocation errors, not app defects.

### Gudauri page check (new for this merge)

Script: `h6/gudauri_check.mjs` (and `h6/gcheck2.mjs` for the Kobi lookup), iPhone 390x844 @3x, touch, with pageerror, console (error and warning), requestfailed and HTTP 4xx/5xx listeners. Served from the scratch build on port 8773.

- `index.html?region=gudauri`: map loads. **Page errors: none. Console errors or warnings: none recorded. Failed requests: none. HTTP errors: none.** Only the `ERR_FAILED` on a blocked font request appears in the bench logs, as before.
- **Default visitor** (no query): picker shows "All (9)". No Gudauri, Georgia, Kobi, Sadzele or New Gudauri text. **PASS.**
- Gudauri as the current area: picker shows "All (10)", with "Georgia (1)" and the Gudauri entry, as Mayrhofen did in Merge 5 (the current area is listed). Expected.
- **Lift card, Kobi gondola** (`showCard('lift', 8)`): reads "Kobi / Gondola · 8,264 ft → 9,721 ft unconfirmed · about 8 min ride estimate / Runs 10:00–17:00 unconfirmed · closed today (season 20 Dec–18 Apr) / Ride it, Start at bottom, Start at top, Go to top, Look here". No live badge text. **PASS.** The "Firni (Kobi Pass)" card matched a looser search first; it is not the Kobi gondola.
- **Run card, Sadzele (idle)** (`showCard('run', 10)`, "Sadzele 2"): reads "Red · intermediate · Sadzele (idle) · closed today (season 20 Dec–18 Apr) / about 1.0 mi long · about 1,040 ft drop / Gradient about 20% average, 39% at its steepest (approximate) / In sun right now · sunny today about 09:00–17:30 / Ski it, Start at top, Go to its top, Add stop, Look here". The idle label appears as specified. **PASS.**
- **Peak names: PARTIAL.** `source/regions/gudauri/data.json` has five English peak names (Sadzele Main, Didi Bidara, Zeda-Soncho, Chrdili, Jvrisa) and one still in Georgian (`ხირგუმა`, Khirguma). Peak labels are not in the DOM, so the rendered label could not be checked. Needs a fix or a check against the on-map label.
- **Trip finder** (`openTrip()`): opens for Gudauri. Shows "Price a night ₾ / Give or take ± ₾" and "Sat 12 Dec – Sat 19 Dec · 7 night". The ₾ prefix is present. The default value of 130 ± 40 was not read from the input in this run (the field value was not captured; only the prefix and label were). **PASS for the ₾ prefix; the 130 ± 40 default is not confirmed here.**

### Verdict

**PASS for area/gudauri as hidden, with two items to close before the flip:**

1. **Peak name** `ხირგუმა` (Khirguma) is still Georgian in `data.json`. Does not affect the default visitor (hidden), but the English-names claim is only partly met.
2. **Trip-finder default 130 ± 40** not read back from the field. Needs one read of the input value.

No regression from this merge. The node suite matches Merge 5 (200 / 196 / 4), groups, areas, chip, runfacts and perf_verify match, pistes is +1 as expected, screenshots are pixel-identical, and Gudauri is no worse than Les 3 Vallees on the bench.

Carry-over, not caused by this merge:
1. **Paradiski gesture fps** still below Les 3 Vallees (Merge 3 NOT PASS item; not re-benched here).
2. **Dayplan headless test hangs on a bad browser path** (`chromium.launch` promise left pending, 13-minute stall). Harness should fail fast on a missing executable; not a product bug.
3. **Les 3 Vallees** and Gudauri bench numbers were taken under load (8 to 10 at start), so compare trends, not absolutes.
4. **Node suite as one command** does not complete in this worktree (a `pg` process-level error in `catalogue.test.mjs` aborts the run). Per-file runs are the reliable way to get counts.

PASS (with the two Gudauri items above open)
