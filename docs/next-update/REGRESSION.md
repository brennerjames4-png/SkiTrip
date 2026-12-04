# Next update: Session 5 full regression (4 Dec 2026)

Build: `release/next-update` after merging origin/main 6034614 (merge d8e6bf3), D's migration renumbered to 016, the
voice-mute guard (a52ac98) and the test-port switches (64c4c6d). Page rebuilt with `publish.py`; it matches what is committed.
Everything ran locally: headless Chromium, throwaway local Postgres. Nothing touched Neon, the live site or a paid API.

| Suite | How it was run | Result |
|---|---|---|
| Node unit suites (runfacts, weather, conditions, snowrules, slope, dayplan incl. five-area harness, live parsers, strava daylog/realdata/skiday) | `node --test tests/{runfacts,weather,conditions,snowrules,slope,dayplan,live,areas,strava}/*.test.mjs` | **149/152 pass**. The 3 others are the DB suites run without their Postgres wrappers (below) |
| Groups API (delete_trip, leave_trip, party_size before/after 016, 015 Advanced Plus, delete_account) | `sh tests/groups/run-groups-test.sh` (now also applies main's 014_live_reads, as on Neon) | **10/10** |
| Area catalogue DB (006/008/009 seeds) | `sh tests/areas/run-db-test.sh` | **5/5** |
| Live status once-a-day rule (from main, PR #20) | `sh tests/live/run-daily-test.sh` | **10/10** |
| Area validation | `python3 -I tests/areas/validate_check.py` | **all 6 areas pass**, broken copies rejected |
| iOS remote areas incl. **offline area load** (first launch offline, kept areas open with the server stopped, no network at all, version update, remove, needs-newer-app) and the website build | `AREA_PORT=8792 WEB_PORT=8793 node tests/areas/app.check.mjs` | **all steps pass** |
| Weather chip (lift ride bottom/middle/top, inversion day, lift card, offline 3 h old, `?dev=1`, all 5 areas) | `CHIP_ROUTE=1 node tests/weather/chip.check.mjs` | **pass** |
| Day Planner screens | `DEV_PORT=8794 node tests/dayplan/ui.check.mjs` | **55/55** |
| Battery vs location accuracy | `node tests/strava/geo.check.mjs` | **11/11** |
| Strava UI (client) | `node tests/strava/ui.check.mjs` (site on :8774) | **pass** |
| Strava server | `sh tests/strava/run-server-test.sh` | 1/15: "Unknown action". Known: the Strava server actions are parked off main (not a regression) |
| Map functions | `PAGE=http://127.0.0.1:8796/index.html node source/pipeline/perf_verify.mjs` | **24 pass + the same 2 known failures** ("pin label shown": also false on the old build; "route focus fades and boldens runs") |
| Shared copies in the trip API | `node db/sync_wx.mjs --check`, `node db/sync_conditions.mjs --check`, `node --check db/api/index.mjs` | up to date |
| **iOS test build** | `npm run sync` in `mobile/`, then `xcodebuild -scheme App -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build` | **BUILD SUCCEEDED**. Not launched: this Mac has no iOS simulator runtime installed, and nothing was installed on the phone |

Notes
- Other sessions' servers were holding ports 8765, 8782 and 8783, so two checks got opt-in switches (defaults unchanged):
  `app.check.mjs` takes `APP_PORT`/`AREA_PORT`/`WEB_PORT`; `chip.check.mjs` takes `CHIP_ROUTE=1` to serve :8765 through
  Playwright's router (the app only calls the trip API from :8765, so the port can't move).
- `npm run sync` rewrites `mobile/ios/App/CapApp-SPM/Package.swift` with paths through the symlinked `mobile/node_modules`;
  reverted after the build, never commit that change.
- Raw logs: `/private/tmp/claude-501/s/625011221931/scratchpad/s5/` (lost on reboot; the table above is the record).
