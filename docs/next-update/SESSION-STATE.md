# Next update: session state

Read this first, then `docs/next-update/PLAN.md` (the plan, sections 1–13).

## Now
- **Session 2 finished (2 Dec 2026).** A (run facts) and E (live weather) are built for all five live areas, verified and merged into `release/next-update` locally.
- Next: **Session 3**: B Advanced Plus (Campiglio first, then all areas). Session 4 (C Day Planner) touches different files and may run side by side with Session 3 if the owner wants.

## Branches (all LOCAL: nothing pushed, nothing deployed, no migration applied)
| Branch | Worktree | Latest | What |
|---|---|---|---|
| `release/next-update` | `.worktrees/next-update` | this commit (on top of de3067c) | the update's release branch, from origin/main 94ba5b4. Holds D, the Session 1 research, A and E. PRs/merges go here. |
| `next/small-items` | (merged) | 9c415a1 | D: refresh, delete/leave group, seat warnings |
| `next/run-facts` | `.worktrees/run-facts` | 959fce8 (merged as 6a536cd) | A: run facts |
| `next/live-weather` | `.worktrees/live-weather` | 05c872a (merged as de3067c) | E: live weather |

The `run-facts` and `live-weather` worktrees can be removed once the owner is happy; their branches are merged.

**Differs from the plan (§3, §9):** as Session 1 said: origin/main is `94ba5b4`, five areas are live (Campiglio, Livigno, Ski Arlberg, Les 3 Vallées, Tignes–Val d'Isère), migrations 005–013 are applied on Neon. D took **014** (not applied). **Next free migration: 015** (A and E needed none).

## Owner answers
- 2 Dec: **Advanced Plus replaces Expert** (not both).
- 2 Dec: D is not released on its own; it ships with the full update (Session 5).

## Done (plan §2)
**D:** all ticked (see `D/STATUS.md`, `D/VERIFY.md`).

**A. Run facts** (`A/STATUS.md`, `A/VERIFY.md`: PASS after re-check):
- `source/pipeline/run_facts.py` → `source/regions/<slug>/run_facts.json` for all 5 areas (2,429 runs): avg, max (20 m), pitch50, aspect, zTop/zBot, len, sunByHour (15 Jan, 15 Mar), fit, src.
- Terrain: Livigno Regione Lombardia DTM 5 m (CC BY 4.0); Campiglio Trento LiDAR 2006/2009 1–2 m (CC BY 3.0 IT); Les 3 Vallées + Tignes IGN RGE ALTI read at 2 m (Licence Ouverte 2.0); **Ski Arlberg GLO-30 (approximate)**: Tirol/geoland didn't answer, BEV's robots.txt blocks automated 1 m downloads.
- Spot-checks (±5 points): Livigno 32/40, Les 3 Vallées 12/18, Campiglio 7/8 (only 8 published), Tignes 6/11 (published figures are race lines), Arlberg 0/1 (only Langer Zug published). Verifier recomputed every run: 97–100% agree within ±5.
- App: run card shows "Gradient about X% average, Y% at its steepest (measured on survey terrain data)", "approximate" for GLO-30; falls back to the old estimate if the file is missing or broken. `run_facts.json` ships under a new catalogue `extra` list so older installed builds ignore it.
- Campiglio's rendered terrain unchanged.
- Tests: `node --test tests/runfacts/*.test.mjs` (Node 24 needs the glob).

**E. Live weather** (`E/STATUS.md`, `E/BACKTEST.md`, `E/VERIFY.md`: PASS on the plan's "targets met or gap explained" line):
- `region.json` `weather.points[]` (10 per area) + `weather.model`; trip API public action `weather` (also GET `?action=weather&region=`), cached 15 min per area, no DB. Its copy of `wxpoint.js` + points is kept in sync with `node db/sync_wx.mjs` (`--check`).
- `source/app/wxpoint.js` (profile maths, shared by app, API and backtest) and `source/app/wx.js` (chip, ride/GPS/card updates, offline 48 h profile, `?dev=1` view, Open-Meteo credit). The phone no longer calls Open-Meteo and never sends its position.
- Backtest (43–48 days per area, "now" accuracy): average error Campiglio 1.18 °C (ICON-CH1), Livigno 1.38, Arlberg 1.37 (target ≤ 1.5 met); Les 3 Vallées 1.99, Tignes 2.26 (missed). Inversion sign right in only 7–37% of inversion hours (target 80%): the forecast models themselves miss valley cold pools; when the app says "warmer up high" it's almost never wrong (0–2% false alarms).
- Tests: `node --test tests/weather/*.test.mjs`, `node tests/weather/chip.check.mjs`.

**Merged checks (de3067c):** runfacts 15, weather 17, live 7, groups 9, areas DB 5, validate_check, app.check, chip check all pass; fresh `publish.py` = committed. `perf_verify.mjs` fails the same 3 checks as before Session 2 (not a regression). Screenshot of the merged run card: `screens/s2-merged-run-card.jpg`.

## Left
Session 3 (B Advanced Plus), Session 4 (C Day Planner), Session 5 (regression, release prep, handback).
Inputs for B from Session 2: E's profile gives temperature by altitude, freezing level, wind and 48 h history for the snow rules; run facts give aspect, steepness and sun by hour.

## Owner decisions waiting
1. **Level bands (affects the Day Planner):** the "steepest 20 m" reading catches places where the mapped line cuts across steep side slopes, so many greens/blues come out "advanced" (37% of that length in Tignes, 29% in Arlberg). Options: judge level on the steepest 50 m, or keep blues at intermediate with a "steep section" warning. Decide before Session 4 routes by level.
2. **Weather accuracy:** accept the gap (inversions; French average error), or approve correcting the forecast with live station readings in the trip API (new work; France needs the Météo-France account).
3. **Arlberg terrain:** stays "approximate" unless someone downloads the Tirol/Vorarlberg/BEV 1 m tiles by hand.
4. Spot-check gaps for Arlberg, Campiglio, Tignes: accept, or ask for more published gradients.
Earlier ones still open: Vorarlberg bulletin permission; the Météo-France API account; the held French fixtures; an Open-Meteo paid plan once the app charges money.

## Release notes for Session 5 (nothing done yet)
- Order: snapshot → apply 014 → re-apply the 006/009 seeds (every area's version changed) → deploy the trip API (it has `weather`) → publish the site / ship the app. The chip says "Weather unavailable" until the API is deployed (no phone fallback, by design).
- Every installed app re-downloads each kept area once (0.6–2.7 MB).
- `wx.js` only calls the trip API on the iOS app, on github.io, or on port 8765 (the chip check). The local dev harness (`dev-api.sh`, port 8781) shows no weather; tidy this before release.
- The app's sun/shade check ignores terrain above 3,300 m (too low for Val Thorens/Tignes); run facts use each area's highest point. One-line fix in the app, not done.
- Runs drawn uphill in `data.json` (Arlberg 9, Campiglio 14, Les 3 Vallées 11, Tignes 3) and lift altitudes off (Les 3 Vallées "Inuits" top 120 m, Campiglio "Sghirlat" ~43 m): listed in each area's NOTES.md.

## Workers still running
None.

## Tools and setup for the next session
- Tests:
  - `sh tests/groups/run-groups-test.sh` (local Postgres)
  - `node --test tests/live/live.test.mjs`, `node --test tests/runfacts/*.test.mjs`, `node --test tests/weather/*.test.mjs`, `node tests/weather/chip.check.mjs`
  - in `tests/areas`: `python3 -I validate_check.py && sh run-db-test.sh && node app.check.mjs`
- `node_modules` aren't installed in the worktrees' test folders; they're symlinked from `.worktrees/next-update` (copied from `.worktrees/release-tignes` in Session 1). Untracked: never commit them.
- Python venv for pipeline scripts: `source/.venv` in the main checkout.
- Local harness: `sh tests/groups/dev-api.sh` (page + API on a throwaway Postgres, `?as=user-a`), main checkout `.claude/launch.json` entry `next-update-dev`, port 8781.
- `tests/strava` server tests fail on main (Strava actions are parked off main). Not a regression.

## Start prompt for Session 3
> Continue the Ski App next update. Work in the existing git worktree `.worktrees/next-update` (branch `release/next-update`), not the main checkout. Read `docs/next-update/PLAN.md` (sections 1–13) and `docs/next-update/SESSION-STATE.md` there. You are Session 3. Confirm the branch state matches SESSION-STATE, then do only Session 3's work as planned (B Advanced Plus: Campiglio first, then all live areas; plan §2B, §5.2, §5.4, §7, using `docs/next-update/B/` research and `tests/conditions/fixtures/`), on branch `next/advanced-plus`, merged into `release/next-update` locally after a fresh Verifier passes. The level rename needs a NEW migration (015), written but not applied. Finish with the session switch in section 13.3. Nothing is pushed, deployed or applied on Neon without the owner's go-ahead; no paid APIs.
