# Next update: session state

Read this first, then `docs/next-update/PLAN.md` (the plan, sections 1–13).

## Now
- **Session 5 finished (4 Dec 2026): waiting for the owner's go-ahead to release.** origin/main 6034614 merged (d8e6bf3), D's migration renumbered to **016**, voice-mute guard re-added (a52ac98), full regression passed (`REGRESSION.md`), iOS test build compiles, screenshots `screens/S5-*.jpg`, migrations and release order in `MIGRATIONS.md`, handback `ski-app-next-update-handback.md` (all decisions waiting). Still nothing pushed, deployed or applied on Neon.
- **Session 4 finished (3 Dec 2026).** C Day Planner is built for all five live areas, verified (fresh Verifier: FAIL, fixes, FAIL on a regression, fixes, round 3 PASS) and merged into `release/next-update` locally (8041716).
- Session 3 finished (3 Dec 2026): B Advanced Plus merged (b32af87).
- Next: the owner's answers to the handback's decisions and the release go-ahead. No session 6 is planned: the release steps are in `MIGRATIONS.md`.

## Branches (all LOCAL: nothing pushed, nothing deployed, no migration applied)
| Branch | Worktree | Latest | What |
|---|---|---|---|
| `release/next-update` | `.worktrees/next-update` | Session 5 handback commit (on top of 64c4c6d) | the update's release branch, from origin/main 94ba5b4, origin/main 6034614 merged in Session 5. Holds D, the Session 1 research, A, E, B and C. PRs/merges go here. |
| `next/small-items` | (merged) | 9c415a1 | D: refresh, delete/leave group, seat warnings |
| `next/run-facts` | `.worktrees/run-facts` | 959fce8 (merged as 6a536cd) | A: run facts |
| `next/live-weather` | `.worktrees/live-weather` | 05c872a (merged as de3067c) | E: live weather |
| `next/advanced-plus` | `.worktrees/advanced-plus` | 757f93c (merged as b32af87) | B: Advanced Plus (rename, conditions, brief, safety) |
| `next/ap-overlay` | `.worktrees/ap-overlay` | 268a62b (merged into next/advanced-plus as c181517) | B: slope-angle map overlay |
| `next/day-planner` | `.worktrees/day-planner` | 8030409 (merged as 8041716) | C: Day Planner (core, screens, level bands on the steepest 50 m) |

The `run-facts`, `live-weather`, `advanced-plus`, `ap-overlay` and `day-planner` worktrees can be removed once the owner is happy; their branches are merged.

**Differs from the plan (§3, §9):** as Session 1 said: origin/main is `94ba5b4`, five areas are live (Campiglio, Livigno, Ski Arlberg, Les 3 Vallées, Tignes–Val d'Isère), migrations 005–013 are applied on Neon. D took **014** (not applied). B took **015** `015_advanced_plus.sql` (expert → advanced_plus; idempotent; not applied). **Next free migration on this branch: 016.**

**Migration number clash: DONE in Session 5 (d8e6bf3), D's file is now `016_plan_item_party_size.sql`.** Background: `origin/main` moved on to `d58799d` (PR #20 Les 3 Vallées live status, #21 skill update, #22 lift-count fix). #20 added `014_live_reads.sql`, already applied on Neon. This branch's D migration is also `014` (`014_plan_item_party_size.sql`, not applied). When Session 5 merges origin/main into `release/next-update`, renumber D's file to `016_plan_item_party_size.sql` (update `tests/groups/*`, `dev-api.sh`, D docs). 015 is free on main.

## Owner answers
- 2 Dec: **Advanced Plus replaces Expert** (not both).
- 2 Dec: D is not released on its own; it ships with the full update (Session 5).
- **3 Dec: level bands use the steepest 50 m** (decision 1 answered). Beginner: `pitch50` ≤ 22% and green/blue only; Intermediate: `pitch50` ≤ 35% and never black/ski route; Advanced: any on-piste; Advanced Plus adds marked ski routes; colour only makes a run harder; GLO-30 (Arlberg) keeps a 5-point margin on the beginner limit. Applied everywhere: `run_facts.py` bands and the `fit` field re-derived in every `run_facts.json` (`source/pipeline/refit_run_facts.py`, no terrain re-run; runs that changed level: Campiglio 12, Les 3 Vallées 65, Livigno 14, Arlberg 29, Tignes 30).
- Lead decisions in Session 3 (owner can overturn): bulletin counts only if now is inside its validity AND it was published ≤ 24 h ago; area danger = highest across its regions; any unrated region = area not rated (no off-piste content); danger 4–5 = bulletin facts + weather facts + gear/guide lines only; danger 3 = warning + guide line first; Vorarlberg facts only (no prose) with link out; French areas use the keyless EAWS aggregate (never files.data.gouv.fr); brief only for Advanced Plus riders who accepted the rules (and `?dev=1`).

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

**B. Advanced Plus** (`B/STATUS.md`, `B/OVERLAY.md`, `B/VERIFY.md`: FAIL → fixes → re-check PASS; Lead fixes 757f93c):
- Levels Beginner / Intermediate / Advanced / Advanced Plus ("off-piste, for strong, experienced riders"); rules screen to accept on first pick (declining leaves the level); phones with `urc_skill='expert'` move across once; ski-day off-piste counting keys on `advanced_plus`; API `update_me` accepts it (falls back to "advanced" until 015 is applied).
- `source/app/snowrules.js` (R01–R29 from W3, table builder; shared with the API via `node db/sync_conditions.mjs`, `--check`), `avalanche.js` (CAAMLv6 parsing, gates), `condview.js` (brief), `cond.js` (chip, panel, offline copy, overlay guard, `Conditions.state()`), `slope.js` (`SlopeOverlay`).
- Trip API `conditions {region}` (also GET), cached 30 min, no DB: bulletins (Euregio, AINEVA, LWD Vorarlberg facts only, EAWS aggregate for France) + its own Open-Meteo call (72 h history) + the snow table. `region.json` `avalanche: {source, regionIds}`.
- Slope overlay: `slope.json` per area from survey terrain (25 m; Arlberg 30 m GLO-30 "approximate"), 53–437 KB, catalogue `extra` list; off by default; only the guard can switch it; goes off when the bulletin expires, danger rises, the level changes (also from another tab) or the area changes.
- **For Session 4:** `Conditions.state()` → `{current, danger, allowOffPiste, flagged:[{aspects, lower, upper}], snowTable, …}`; `allowOffPiste` is already false unless Advanced Plus + rules accepted + current, rated bulletin at danger ≤ 3. `SnowRules` takes `context:'piste'` for on-piste labels (icy instead of crust).
- Live check 2–3 Dec: Campiglio, Arlberg (both services), French areas current at danger 2; Livigno "No current avalanche bulletin" in the evening gap (below).
- Tests: `node --test tests/conditions/*.test.mjs tests/snowrules/*.test.mjs tests/slope/*.test.mjs` (+ the others below): all node suites 107/107, groups 10/10 (incl. 015), areas checks, chip check pass; perf_verify same 3 known failures (run with `PAGE=` set to the worktree's page: port 8772 may serve another worktree).
- Screenshots: `screens/B-*.jpg` (picker, rules screen, calm, level 3, level 4, stale), `screens/b-overlay-*.jpg`, Verifier's `screens/B-V-*.jpg`, `B-V2-*.jpg`.

**C. Day Planner** (`C/STATUS.md`, `C/VERIFY.md`: FAIL (M1–M5) → fixes → FAIL (M6 regression) → fixes → round 3 PASS):
- `source/app/dayplan.js` (pure: `planDay`, `replan`, `check`, `levelFit`, `liftsFor`), `dayplan_page.js` (ctx from the map, `window.__dayplan`, `offGate`), `dayplan_ui.js` (screens). `route()` got one optional 7th argument `opt {runOk, runW}` (identical without it); `nav.js` `navSetRoute` takes `routeOpt`/`onReroute` so off-route re-routes keep the plan's level; `cond.js` gained `Conditions.area()` and a `conditions` event.
- Entry: "Plan my day" chip on the map + card on the Plan panel. 10 one-question screens with defaults (under 30 s), Back, progress, "Plan now". Group mode plans to the lowest level and says so. Advanced Plus: the planner's level picker shows the must-accept rules screen; off-piste ideas only when `offGate` allows now (Conditions allow, same area, level + rules, the plan's day = bulletin day, same bulletin), re-checked on render/reload/refresh/level change/other tab/60 s; information only with issuer/time/link, gear and guide lines; "TEST BULLETIN" label with dev fixtures.
- Plan: ride cards ("Take Spinale Express, ski 7 · Spinale Diretta, 6 min"), lunch hut (hours, tap-to-call, "book ahead" only with a phone), packed-lunch stop when no hut, breaks, ≥30 min spare before last lifts, totals, temperatures from the weather profile (or "Weather unavailable"), warnings with the real cause of a short day, meeting points. Drawn on the map; card tap focuses its leg. Start day follows nav.js leg by leg; `check()` every 30 s and on live updates; a closed lift or 20+ min behind offers "Re-plan from here / Keep my plan" (never silent). Save: `ski_route` (morning/afternoon) + `lunch` items via `save_item`, else kept on the phone and said so. Last plan kept for the day.
- Logic: loops scored by day type, sun, snow label, temperature/wind, length, quietness, progress to lunch/finish; caps 6 laps per loop (4/3 for short loops), walking ≤ 60 min a day and never more than active time, beginner lift share ≤ 70%; zone moves to richer level-safe terrain; default start = nearest lift on the main terrain at the rider's level; Chill ≤ Classic ≤ Big day.
- Verifier round 3: 150 random plans + 103 default-start plans, 0 hard-rule breaks (level incl. connections, closures, lift hours, spare, totals, caps), all off-piste gate attacks held, M1–M6 fixed, no start loses > 30 min vs `tests/dayplan/baseline-starts.json` (574 starts). Slowest plan 225 ms (desktop).
- Tests: `node --test tests/dayplan/*.test.mjs` (fixture 29 + five-area harness), `node tests/dayplan/ui.check.mjs` (55; run it alone; uses the local group harness). Screenshots `screens/C-*.jpg`, Verifier's `C-V-*`, `C-V2-*`, `C-V3-*`.
- Gaps: beginner days are short where gentle runs don't join into loops (Campiglio from Bamby/Grual ~27–37 min, Tignes Replat 27 min; on paper beginner terrain is Campiglio 14.6 km, Livigno 6.4, Arlberg 12.8, Les 3 Vallées 95.9, Tignes 19.9); **Arlberg beginners get no plan** (GLO-30 margin → 17%; Gampen ends at a dead end) and the plan says so; Les 3 Vallées beginner default walks ~1 h 45 vs ~50 min skiing (within the rule); should-fix S12: a few short days don't say why (L3V i=4/i=8, Tignes i=29, VERIFY.md round 3); shorter-day line minutes sometimes differ from totals; start-screen lift list 0.4–2.3 s on L3V intermediate/advanced; "cold/windy tops avoided early" and the spring soft-point penalty are coded but not tested with a real cold/spring forecast; no single-step editing; saving twice adds items.

**Merged checks (8041716):** node unit suites 124/124; fresh `publish.py` = committed. Verifier round 3 at 668aa1e: node 146/147 (Strava server test needs `pg`, as before), ui.check 55/55, chip check, groups 10/10, areas validate/db 5/5/app.check pass, `perf_verify` 24 pass + the same 2 known failures ("pin label shown", "route focus"; Session 3 counted 3).

**Merged checks (de3067c):** runfacts 15, weather 17, live 7, groups 9, areas DB 5, validate_check, app.check, chip check all pass; fresh `publish.py` = committed. `perf_verify.mjs` fails the same 3 checks as before Session 2 (not a regression). Screenshot of the merged run card: `screens/s2-merged-run-card.jpg`.

## Left
The release (owner's go-ahead). C should-fix S12 (short days that don't say why) can go in Session 5 if the owner wants it before release.
B gaps: no snow rule for 5–15 cm new snow in mild air without sun (falls back to "packed"); many table rows read "low confidence"; the table assumes a generic 30° slope without terrain shade; no Météo-France adapter (French briefs have danger + exposed aspects only, no problems).

## Owner decisions waiting
(1, level bands, answered 3 Dec: steepest 50 m.)
1. **Weather accuracy:** accept the gap (inversions; French average error), or approve correcting the forecast with live station readings in the trip API (new work; France needs the Météo-France account).
2. **Arlberg terrain:** stays "approximate" unless someone downloads the Tirol/Vorarlberg/BEV 1 m tiles by hand.
3. Spot-check gaps for Arlberg, Campiglio, Tignes: accept, or ask for more published gradients.
4. **Livigno evening gap:** under the strict "published ≤ 24 h ago" rule Livigno shows "No current avalanche bulletin" every evening 16:00–23:00 UTC (and French areas ~16:00–18:00). Keep, or count from when a bulletin becomes valid?
5. **Gear line:** "In Italy this is required by law" shows in Austrian and French areas too (PLAN §7 wording). Keep, or per country?
6. **Migration 015** (Advanced Plus) to apply on Neon at release, before the API that accepts `advanced_plus` is relied on.
7. **Day Planner (C/STATUS.md "Owner questions" 1–9):** GLO-30 margin on the intermediate limit too? (Arlberg intermediate 27% → 17%); Arlberg beginners: "no beginner day" or Gampen with a lift down?; Progress days intermediates only?; does "Classic ~4–5 h" mean skiing + lifts?; book-ahead guess OK?; saving twice: add or replace?; re-plan offer at 20 min for every day type?; variety caps (6 laps, 60 min walking, 70% beginner lift share) right?; walking also under skiing time?; Classic shorter than Chill → show the Chill plan (now) or Classic's own with a note?
8. **Short beginner days:** under the steepest-50 m rule one steep stretch knocks out a whole run, so gentle pieces rarely join into loops (Campiglio beginner ~30 min). Keep, or allow blues with one short steeper stretch for beginners with a "steep section" warning?
Earlier ones still open: Vorarlberg bulletin permission (Advanced Plus shows Vorarlberg facts only until then); the Météo-France API account; the held French fixtures; an Open-Meteo paid plan once the app charges money.

## Release notes (Session 5 did the merge + renumbering; the rest waits for the owner; order in `MIGRATIONS.md`)
- Session 4 changed every area's `run_facts.json` (`fit` re-derived): one more re-download per kept area and the 006/009 seeds re-applied with new versions.
- Order: merge origin/main and renumber D's migration (above) → snapshot → apply D's party-size migration and 015 → re-apply the 006/009 seeds (every area's version changed again in Session 3: region.json `avalanche`, slope.json) → deploy the trip API (it has `weather` and `conditions`) → publish the site / ship the app. The chip says "Weather unavailable" and the brief has no live bulletin until the API is deployed (no phone fallback, by design).
- Every installed app re-downloads each kept area once more for Session 3 (slope.json adds 53–437 KB).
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

## Start prompt used for Session 5 (kept for reference)
> Continue the Ski App next update. Work in the existing git worktree `.worktrees/next-update` (branch `release/next-update`), not the main checkout. Read `docs/next-update/PLAN.md` (sections 1–13) and `docs/next-update/SESSION-STATE.md` there. You are Session 5. Confirm the branch state matches SESSION-STATE (`release/next-update` at the Session 4 state commit or later), then do only Session 5's work as planned: full regression (every suite, `perf_verify.mjs`, offline area load, iOS test build), the PLAN §8 screenshot list, release prep (merge origin/main into `release/next-update` and renumber D's migration to 016 as SESSION-STATE says; the release order in "Release notes for Session 5"), the migrations list, and the handback `ski-app-next-update-handback.md` (PLAN §11) with every open owner decision. Nothing is pushed, deployed, published or applied on Neon without the owner's go-ahead; no paid APIs. Finish by waiting for the owner's go-ahead.
