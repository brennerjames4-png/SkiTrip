# Next update: session state

Read this first, then `docs/next-update/PLAN.md` (the plan, sections 1–13).

## Now
- **Session 1 finished (2 Dec 2026).** Next: **Session 2**: A run facts + E live weather, all live areas (plan §13.1).
- Sessions 3 (B Advanced Plus) and 4 (C Day Planner) come after Session 2. They touch different files and may run side by side if the owner wants.

## Branches (all LOCAL: nothing pushed, nothing deployed, no migration applied)
| Branch | Worktree | What |
|---|---|---|
| `release/next-update` | `.worktrees/next-update` | the update's release branch. Started from origin/main 94ba5b4; holds D and the Session 1 research. PRs/merges go here. |
| `next/small-items` | (same worktree, merged) | D: refresh, delete/leave group, seat warnings |

**Differs from the plan (§3, §9):**
- origin/main moved from `123a506` to `94ba5b4`.
- `release/new-areas` (5ee6e61) is already merged and live (PR #16).
- Les 3 Vallées (#17), the season fade (#18) and Tignes (#19) are live too.
- Live areas are campiglio-dolomiti, livigno, ski-arlberg, les-3-vallees and tignes-val-disere. Sella Ronda is research only.
- Migrations 005–013 are **already applied on Neon** (2 Dec). So:
  - 005 (`expert`) can't be rewritten. Session 3 adds a NEW migration that renames expert → advanced_plus.
  - 010–013 are the per-area places. D took **014** (party_size). Next free: **015**.

## Owner answers
- 2 Dec: **Advanced Plus replaces Expert** (not both).

## Done (plan §2)
**D (all ticked, Verifier re-check: see `D/VERIFY.md`):**
- D1: Refresh on All ski areas.
- D2: delete_trip / leave_trip, plus remove_placeholder.
- D3: no fixed size, party_size + seat warning.
- Details and decisions: `D/STATUS.md`.
- Release order: snapshot → apply 014 → deploy API → publish site.

**Research (background workers W1–W4, all finished):**
- W1 gradients (`C/gradients-summary.md`, `source/regions/*/research/gradients.json`):
  - Livigno 40, Les 3 Vallées 18 and Tignes 11 runs meet the target.
  - Gaps: Campiglio has 8 (blacks only) and Arlberg has 1.
  - Les 3 Vallées figures from les3vallees.com are tagged check-only (its terms forbid reuse).
- W2 bulletins (`B/sources.md`, `tests/conditions/fixtures/`):
  - Euregio (CC BY) covers Campiglio and Arlberg-Tirol; AINEVA (CC BY) covers Livigno.
  - Vorarlberg (Lech/Zürs/Warth/Stuben): no reuse licence found. **Owner decision.**
  - French areas need the Météo-France API account, which the **owner creates**.
  - The French BRA XML fixtures came from data.gouv.fr, whose robots.txt blocks automated access. They are held outside the repo in `.worktrees/held-fixtures/`. **Owner decision.**
- W3 snow rules (`B/snow-rules.md`):
  - 29 sourced rules.
  - Timing constants are tunable.
  - About 9 rules need last night's low/cloud from E's 48 h data.
  - Sun hours must be cloud-weighted.
- W4 weather (`E/sources.md`, `tests/weather/fixtures/`):
  - 10 sample points per area.
  - Model to try first: ICON-CH1 (+CH2 after 33 h) in IT/AT, AROME HD in FR.
  - 2–11 stations per area with past data.
  - **Important:** Open-Meteo's `elevation=` only applies a fixed 6.5 °C/km inside one grid cell. Inversions come from using several points (default cell selection). Never `cell_selection=nearest`, and never derive a top temperature from a valley point.
  - Campiglio's station data covers only 1 Feb–16 Mar 2026.
- Scout map of the code: `SCOUT.md`. The plan's line numbers are out of date; use SCOUT.md.

## Left
Session 2: A and E (plan §4, §5.1, §2A, §2E). Then Session 3 (B), Session 4 (C), Session 5 (regression, release prep, handback).

## Blocked / waiting on the owner
- Releasing D: push, PR into main, Neon 014, API deploy, site publish. Each one only on the owner's go-ahead.
- Vorarlberg bulletin permission; the Météo-France API account; the held French fixtures.
- Existing (plan §12): an Open-Meteo paid plan once the app charges money.

## Workers still running
None.

## Tools and setup for the next session
- Tests:
  - `sh tests/groups/run-groups-test.sh` (local Postgres)
  - `node --test tests/live/live.test.mjs`
  - in `tests/areas`: `python3 -I validate_check.py && sh run-db-test.sh && node app.check.mjs`
- `node_modules` isn't installed in this worktree's test folders. Session 1 copied them from `.worktrees/release-tignes` (tests/areas) and linked `mobile/node_modules`. These are untracked: never commit them.
- Local harness: `sh tests/groups/dev-api.sh` serves the page and API on a throwaway Postgres, with sign-in faked (`?as=user-a`). It's the main checkout's `.claude/launch.json` entry `next-update-dev`, port 8781.
- `tests/strava` server tests fail on main (Strava actions are parked off main). That's not a regression.

## Start prompt for Session 2
> Continue the Ski App next update. Read `docs/next-update/PLAN.md` (sections 1–13) and `docs/next-update/SESSION-STATE.md` in the worktree `.worktrees/next-update` (branch `release/next-update`). You are Session 2. Confirm the branch state matches SESSION-STATE, then do only Session 2's work as planned (A run facts and E live weather, all live areas, with the backtest), and finish with the session switch in section 13.3. Nothing is pushed or deployed without the owner's go-ahead.
