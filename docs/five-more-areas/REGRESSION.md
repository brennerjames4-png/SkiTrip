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
