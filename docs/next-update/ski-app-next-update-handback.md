# Ski App next update: handback (Session 5, 4 Dec 2026)

**State: built, checked and ready. Nothing is live yet.** Nothing has been pushed, deployed, published or applied on Neon.
Everything is on the local branch `release/next-update` (worktree `.worktrees/next-update`). Each release step waits for
your go-ahead.

## 1. What was done
Five pieces, each built on its own branch, checked by a separate Verifier, then merged into `release/next-update` (all local
commits, no PRs yet):

| Piece | What you get | Merge |
|---|---|---|
| D small items | Refresh button on All ski areas; Delete group (owner, typed confirmation) and Leave group; no fixed group of six; "Booked for 4, group is 6" warnings on lunch/dinner/après | 9c415a1, 9613767 |
| A run facts | Every run in all 5 areas measured on survey terrain: average and steepest gradient, aspect, top/bottom height, sun by hour. The run card shows "Gradient about X% average, Y% at its steepest" | 6a536cd |
| E live weather | The weather chip shows the temperature at your own height and updates as you ride; lift and run cards show base and top; "warmer up high" on inversion days; works offline for 48 h; the phone never sends its position | de3067c |
| B Advanced Plus | Replaces Expert. Rules screen to accept; daily off-piste brief per area (bulletin, problems, new snow, wind, temperatures, snow by aspect and time); slope-angle map overlay; no off-piste content at danger 4–5 or with no current bulletin | b32af87 |
| C Day Planner | "Plan my day" on the map and the Plan panel: 10 quick questions, then a timed plan with ride cards, lunch hut, breaks, totals and temperatures; Start day with directions and a re-plan offer; save to the group plan | 8041716 |

Session 5 (this session):
- Merged origin/main (6034614: Les 3 Vallées live status, lift-count fix, skill update) into `release/next-update`: d8e6bf3.
  One real conflict (Les 3 Vallées `region.json`: main's live-status block and this update's bulletin and weather points
  both kept); built files and seeds regenerated.
- Renumbered D's migration `014_plan_item_party_size.sql` → **016** (main had taken 014). Tests and the local harness now
  also apply main's 014, so they match Neon.
- Re-added the voice-mute guard for test browsers to `nav.js` (a52ac98). Session 4 had removed it as "not ours", but your
  standing rule is to keep it in every branch.
- Full regression: **all suites pass** except the known ones (`REGRESSION.md`). iOS test build compiles (BUILD SUCCEEDED).
  It wasn't launched: no simulator is installed and nothing went on the phone.
- Screenshots (iPhone size) on the merged build: `screens/S5-*.jpg` (list in section 5).
- Migrations list and release order: `MIGRATIONS.md`.

## 2. Definition of done (PLAN §8)
- [x] Section 2 checklists A–E ticked for every live area, with the gaps below. The one partly met item is A's
  spot-check (≥ 10 published gradients per area): met for Livigno and Les 3 Vallées. Too few were published for Campiglio,
  Tignes and Arlberg.
- [x] Website works; iOS test build compiles. Screenshots for every item in the list.
- [x] Tests pass: dayplan (incl. "beginner never gets red/black", all areas), conditions (per source, level 4, stale),
  weather (profile, inversion, offline, interpolation), seat warning, API tests for delete_trip / leave_trip / weather / conditions.
- [~] Weather backtest: the ≤ 1.5 °C target is met for Campiglio (1.18), Livigno (1.38) and Arlberg (1.37). It is missed for
  Les 3 Vallées (1.99) and Tignes (2.26). The inversion-sign target (80%) is missed everywhere (7–37%): the forecast models miss
  valley cold pools. When the app says "warmer up high" it is almost never wrong (0–2%). Explained in `E/BACKTEST.md`. Decision 1 below.
- [x] No regressions: every existing suite passes, `perf_verify` has the same 2 known failures, and offline area load passes.
- [x] Migrations written, **not applied** (015 and 016 instead of "005 rewritten" and "010": see `MIGRATIONS.md`).
- [x] Attribution: "Weather data by Open-Meteo.com" and each bulletin source in the About line and Map credits.
- [x] Handback written (this file).

## 3. What's left, and why
- **Release itself:** waits for your go-ahead (order in `MIGRATIONS.md`: snapshot → 016 → 015 → 006/009 seeds → deploy
  the trip API → push + PR into main → app build).
- Small fixes noted but not made (any code change now would need the regression run again):
  - The sun/shade check ignores terrain above 3,300 m, which is too low for Val Thorens and Tignes. The run facts already use each area's highest point. It's a one-line fix.
  - The local dev harness (port 8781) shows no weather, because `wx.js` only calls the trip API from the app, github.io or :8765. Only local testing is affected.
  - A few runs are drawn uphill in `data.json` (Arlberg 9, Campiglio 14, Les 3 Vallées 11, Tignes 3) and two lift altitudes are off. Each area's NOTES.md lists them.
- Day Planner gaps (from `C/STATUS.md`):
  - Beginner days are short where gentle runs don't join up. Arlberg beginners get no plan, and the plan says so.
  - A few short days don't say why (should-fix S12).
  - The start-screen lift list is slow on Les 3 Vallées (0.4–2.3 s).
  - "Cold/windy tops avoided early" and the spring soft-snow rule are coded but not yet tested with a real forecast.
  - You can't edit one step of a plan, and saving twice adds the items again.
- Advanced Plus gaps (from `B/STATUS.md`):
  - There is no snow rule for 5–15 cm of new snow in mild air without sun.
  - Many snow-table rows read "low confidence".
  - The table assumes a generic 30° slope.
  - There is no Météo-France adapter, so French briefs show danger and exposed aspects only.
- Already on the live site, not new: a signed-in page asks the trip API for `strava_status` and gets 400 "Unknown action"
  (Strava server parked off main). It shows only in the console, but it would be tidier to silence it in a later update.
- In `?dev=1` the slope overlay's dev buttons cover the bottom of the brief sheet. This affects dev mode only (they were hidden for the screenshots).
- Worktrees `run-facts`, `live-weather`, `advanced-plus`, `ap-overlay` and `day-planner` can be removed once you're happy
  (their branches are merged).

## 4. Decisions waiting for you
1. **Weather accuracy:** accept the gap (inversions, French average error)? Or approve correcting the forecast with live
   station readings in the trip API? That is new work, and France needs a Météo-France account.
2. **Arlberg terrain:** it stays "approximate" (GLO-30) unless someone downloads the Tirol/Vorarlberg/BEV 1 m tiles by hand.
3. **Spot-check gaps** for Arlberg, Campiglio and Tignes: accept, or ask for more published gradients?
4. **Livigno evening gap:** with the strict "published ≤ 24 h ago" rule, Livigno shows "No current avalanche bulletin" every
   evening 16:00–23:00 UTC, and the French areas about 16:00–18:00. Keep it, or count from when a bulletin becomes valid?
5. **Gear line:** "In Italy this is required by law" also shows in Austrian and French areas. Keep it, or word it per country?
6. **Migration 015** (Advanced Plus) and **016** (party size): apply on Neon at release, before the new trip API (016 must
   come first, or saving plan items breaks).
7. **Day Planner** (`C/STATUS.md`, owner questions 1–9):
   1. Should the GLO-30 5-point margin apply to the intermediate limit too? Arlberg intermediate runs would drop from 27% to 17%.
   2. Arlberg beginners: say "no beginner day here", or allow the Gampen run with a lift down?
   3. Progress days for intermediates only (beginners get a note)?
   4. Does "Classic ~4–5 h" mean skiing + lifts (walks not counted)? That's how it works now.
   5. "Book ahead" shows only for huts with a phone number. OK?
   6. Saving a plan twice: add new items (now), or replace that day's earlier plan items?
   7. Re-plan offer at 20+ min behind for every day type, or later for Chill?
   8. Variety caps: 6 laps of one loop (4/3 for very short loops), 60 min walking, beginner lift share 70%. Right, or more laps on nursery lifts?
   9. Walking: should it also stay under the skiing time? And if Classic comes out shorter than Chill, show the Chill plan (now) or Classic's own with a note?
8. **Short beginner days:** under the steepest-50 m rule, one steep stretch rules out a whole run, so gentle pieces rarely
   join into loops (Campiglio beginner about 30 min). Keep, or allow blues with one short steeper stretch for beginners,
   with a "steep section" warning?
9. **Should-fix S12** (short days that don't say why): fix before release, or after?
10. Earlier, still open:
    - Vorarlberg bulletin permission. Until it comes, Advanced Plus shows Vorarlberg facts only.
    - The Météo-France API account.
    - The held French fixtures.
    - An Open-Meteo paid plan once the app charges money. No paid plan is needed for this release.
    - Tignes live-status terms ("personal use"), from the five-areas work.
11. **Go-ahead for the release** (`MIGRATIONS.md`): all at once, or step by step (for example Neon + API first, then the site)?

## 5. Screenshots (`docs/next-update/screens/`, iPhone size, merged build, 4 Dec)
- Area refresh: `S5-D1-refresh-button.jpg`, then "Up to date" `S5-D1b-refresh-result.jpg`. Seat warning ("Booked for 4, group is 7") with
  Leave/Delete group: `S5-D3-seat-warning.jpg`. Delete group typed confirmation `S5-D2-delete-group-confirm.jpg`, after
  deleting `S5-D2b-group-deleted.jpg`, a member's Leave group `S5-D2c-leave-group.jpg`
- Weather chip during a lift ride, bottom / middle / top: `S5-E-normal-bottom|middle|top.jpg`. Inversion day:
  `S5-E-inversion-bottom|middle|top.jpg`. Lift card: `S5-E-normal-lift-card.jpg`. Offline, 3 h old: `S5-E-offline-3h-old.jpg`
- Advanced Plus brief (fixtures): calm `S5-B-calm.jpg`, level 3 `S5-B-level3.jpg`, level 4 `S5-B-level4.jpg`, no bulletin `S5-B-stale.jpg`
- Day Planner flow: `S5-C-01-entry-map`, `S5-C-q01-who`, `q02-level`, `q04-type`, `q05-start`, `q08-lunch`.
  Plans: beginner `S5-C-20-plan-beginner`, advanced `S5-C-21-plan-advanced`. Map `S5-C-12-map-plan`, Start day `S5-C-13`,
  re-plan offer `S5-C-14`, saved to group `S5-C-15`, off-piste question `S5-C-31`
- Remote areas on the app: picker `S5-app-3-picker`, Livigno opened offline `S5-app-5-livigno-offline`, no network at all
  `S5-app-11-campiglio-no-network`

## 6. What differed from the plan (PLAN §3)
- The base was origin/main (five areas live), not `release/new-areas`, which was already merged. All five live areas are covered.
- 005 was already applied on Neon, so Advanced Plus is a new 015. Party size is 016, not 010: 010–014 were taken, and main's
  014 arrived mid-update.
- Level bands use the steepest 50 m, not colour (your decision, 3 Dec).
- The weather chip calls the trip API (cached 15 min per area), not Open-Meteo from each phone.
- The French bulletins come from the keyless EAWS aggregate. There is no Météo-France adapter yet.
- Ski Arlberg terrain is GLO-30 30 m ("approximate"), because no 1 m source could be downloaded automatically.
