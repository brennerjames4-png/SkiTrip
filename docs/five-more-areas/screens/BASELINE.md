# Phase 0 baseline (before any change)

Taken 6 Dec 2026 on `five/foundation` at `f5be63d` (= `release/five-more-areas`), before Phase 0 edits. Agent C.

## Tests

| Suite | Command | Result |
|---|---|---|
| Node unit tests | `node --test tests/**/*.test.mjs` | 157 tests: **153 pass, 4 fail**. The 4 are known: `tests/areas/catalogue.test.mjs`, `tests/groups/groups.test.mjs`, `tests/live/daily.test.mjs`, `tests/strava/server.test.mjs` fail on `Cannot find package 'pg'`: they are DB tests run through their own scripts against a throwaway Postgres (below), not under plain `node --test` from the root. |
| Groups | `cd tests/groups && sh run-groups-test.sh` | 10 pass, 0 fail |
| Areas | `cd tests/areas && npm test` (validate_check.py, run-db-test.sh, app.check.mjs) | all pass (validate_check.py; run-db-test.sh 5 pass; "app.check: all remote-area checks passed") |
| Areas checks | `node tests/areas/*.check.mjs` (only `app.check.mjs`) | pass |
| Chip check | `node tests/weather/chip.check.mjs` | "weather chip checks passed" |
| perf_verify | `python3 -m http.server 8772` at repo root, then `PW=tests/areas/node_modules/playwright-core/index.mjs node source/pipeline/perf_verify.mjs before` | 24 PASS, **2 known FAIL**: "pin label shown" (info only, also false on the old build) and "route focus fades and boldens runs" (`bold: 0`) |

Tooling used: `tests/areas` and `tests/groups` `node_modules` copied from the `live-weather` worktree (same package.json), three.js r128 from the main checkout's `mobile/node_modules`, a `source/.venv` with Playwright, numpy, Pillow; Chromium 1217 from the Playwright cache (`CHROME=`).

## Screenshots

`python3 source/test/phase0_shots.py <label> [page] [query]` (shot.py, fixed clock 15 Jan 2027 12:30, seeded random), desktop 1280x800 and iPhone 390x844:
- `before/campiglio/`: overview, walk, follow, route, hut, town, lift (desktop + mobile).
- `before/les-3-vallees/`: overview (desktop + mobile), `?region=les-3-vallees`. The other scenes name Campiglio places, so they don't apply.

Known run-to-run noise (phase0_shots.py header): moving skiers and cabins (walk, follow, lift) and now and then a 1 px label shift (hut, town).

**Retaken:** the first `before` shots ran while `node --test` was using the CPU, and four of them (campiglio desktop-hut,
desktop-route, mobile-hut, mobile-route) caught the side panel / bottom sheet mid-slide. They were retaken from the base
page itself (`git show f5be63d:source/app/index.html`, which equals a fresh assemble at f5be63d) with nothing else running;
two retakes in a row were identical to each other. Those four files in `before/campiglio/` are the retakes.
