# C. Day Planner: status (Builder C1, planner core)

Branch `next/day-planner`, worktree `.worktrees/day-planner`. Nothing pushed, deployed or applied on Neon.
Written 3 Dec 2026. Builder C2 builds the screens on top of this API.

## PLAN §2C

| Item | State |
|---|---|
| Entry "Plan my day", question screens | C2 (the answers object below is what the screens fill) |
| Day types Chill / Classic / Big day / Progress / Explore | [x] `DayPlan.TYPES` |
| Timed plan: ride cards, lunch (hours, phone, book ahead), breaks, 30 min spare before last lifts, totals, temperature per step | [x] |
| Obeys lift closing times and live closures | [x] the same rules as `route()` (live reading for that day, otherwise the season calendar and `liftHM`) |
| Level via run facts | [x] `DayPlan.levelFit`. This is the owner's 3 Dec rule on the steepest 50 m, the same as `run_facts.py` `fit_of`. A test checks every run of every area |
| Sun timing, spring soft point, snow label | [x] run sun shares by hour (`run_facts` sun 01-15 / 03-15), `SnowRules.evaluate` per run and half-hour, spring penalty after 13:00 on sunny slopes at T ≥ 2 °C |
| Cold or windy lift tops avoided early | [x] a penalty from E's weather at the lift top, × 1.5 before 10:30 |
| "Start day", nav, re-plan offer | C2. The core gives `check()` (lift or run ahead closed, 20+ min behind) and `replan()` |
| Save to group plan | C2 |
| Group mode: lowest level, meeting points | [x] `groupNote`, `meetPoints` (lift bottoms, lunch, finish; at most 10) |
| Beginner never on a red, black or a run over the beginner limit, in every area | [x] checked in the harness on every vertex of every plan, connections included |
| Off-piste ideas | [x] information only. They appear only when the level is Advanced Plus, the rider ticked them, and `Conditions.state().allowOffPiste === true` (current bulletin, danger 1–3). They include the gear line and the guide line. Level 3 puts the warning first. Nothing off-piste is ever routed |

## API (`source/app/dayplan.js`, pure; `source/app/dayplan_page.js` builds ctx in the page)

```
window.__dayplan.plan(answers, o?)       -> plan
window.__dayplan.replan(plan, state, o?) -> plan        state {v, t, lunchDone?, reason?}
window.__dayplan.check(plan, state, o?)  -> {replan, reason?}   state {t, stepIndex?}
window.__dayplan.liftsFor(level, o?, {loop?}) -> [{li, n, a, v}]   lifts with a way down at the level (start suggestions)
window.__dayplan.places()                -> PL entries (start / finish choices)
window.__dayplan.ctx(o?), .DayPlan       (o: {day, now, conditions, wx})
```

The answers object (all fields optional; defaults in brackets):
- `who`: 'me' or 'group' [me]. `groupLowest`: a level, used in group mode.
- `level` [intermediate]. `gear`: 'ski' or 'board'.
- `dayType`: chill, classic, big, progress or explore [classic].
- `start`: `{v}`, `{lift, top?}` or `{hut}` [bottom of lift 0].
- `startTime` [09:00] and `finishTime` [16:00], as 'HH:MM' or seconds.
- `finishPlace`: same form as `start` [the start].
- `lunch`: `{type: hut|quick|packed|skip, at: 'HH:MM', mins?}` [hut, 12:30].
- `likes`: `{sun: 'sun'|'shade', quiet, long, views, mustDo: {run|lift|hut}}`.
- `breaks`: a number or 'none' / 'some' / 'lots'.
- `offPiste`: true or false.

The plan object:
- `steps`: `[{t0, t1, kind, ref, name, mins, tempC, feelsC?, note, colour, text, vs, runs?, stretch?, wait?}]`.
  - `kind` is one of lift, run, link, break, lunch, finish.
  - Times are seconds since local midnight. `vs` lists the vertices for the map.
- `cards`: `[{t0, text, from, to, transfer?}]`, for example "Take Spinale Express, ski 7 · Spinale Diretta → ..., 6 min". `from` and `to` index into the steps.
- `lunch`: `{hut, hutIndex, hrs, phone, bookAhead, checkHours, t0, mins, alt}`, or `{hut: null, packed: true}`, or null.
- `totals`: `{km, vert, lifts, skiMin, liftMin, breakMin, lunchMin, waitMin, walkMin, activeMin}`.
- `spareMin`: the smallest gap between boarding a lift and its last ride.
- Also: `warnings[]`, `groupNote`, `meetPoints[{t, name, v, kind}]`, `offPiste[{kind, text}]`, `level`, `dayType`, `answers`, and `replanned?` on re-plans.

The only change to `route()` is an optional 7th parameter `opt {runOk, runW}`. `runOk` means the route never enters a vertex of a run it rejects (run, link or walk edge), which closes the link-hop leak. Without `opt` the behaviour is identical: a test strips the addition, compares the source with 826d7cd's, and runs both on every pair of vertices.

## How it plans (PLAN §6)

1. **Candidate loops**: any lift bottom you can reach within 20 min without a lift, then the lift, then a cached descent tree from the top to every lift bottom. A loop counts only if it has at least 150 m of runs, stays inside the level's pool, and every run on it is open that day.
2. **Scoring**: each loop's score combines:
   - skiing per minute (by day type) and gentleness;
   - sun, snow label and the spring penalty;
   - the cold or windy top penalty;
   - quiet runs (the main way down is avoided at 15:00–16:30), views and long runs;
   - a repeat penalty and an explore bonus;
   - the must-do;
   - look-ahead to lunch and to the finish.
3. **Rules each loop must pass**:
   - the exact path walker obeys lift hours (with waits for the first ride) and boards every lift at least 30 min before its last ride;
   - it must end where the finish can still be reached at the level. Within 90 min of the deadline the way home is checked with `route()` itself;
   - it must not end in a dead end (no other loop at the level can start there).
4. **Transfers** when nothing can be skied from the current spot. **Backtracking** loop by loop if the way home fails.
5. **Lunch** at an open hut near the chosen time. Hours are read from the hut's text; if there are none it says "check hours". Après-only, evening-only, off-piste and out-of-season huts are left out. The hut is reached by a level-safe access point within 150 m.

## Tuning (record of the numbers)

| | active min [lo, hi] | lunch min hut / quick / packed | breaks × min | notes |
|---|---|---|---|---|
| chill | 150–210 | 90 / 40 / 30 | 2 × 25 | gentle 1, pace × 1.15 |
| classic | 240–300 | 60 / 30 / 20 | 1 × 15 | repeat penalty .25 |
| big | 330–390 | 35 / 25 / 15 | 0 | eff 1.5, long .3 |
| progress | 210–270 | 60 / 30 / 20 | 1 × 15 | at most 1 loop in 4 a step up (intermediates only; reds/blues ≤ 42 % pitch50, never blacks or ski routes) |
| explore | 240–330 | 60 / 30 / 20 | 1 × 15 | repeat .4, explore .5 |

- **Active time**: minutes of skiing, lifts and connections. Lunch, breaks and lift waits are not counted.
- **Pace by level**: Beginner × 1.6, Intermediate × 1.25, Advanced and Advanced Plus × 1. These multiply the graph's ski times.
- **Spare**: 30 min before each lift's last ride.
- **Lunch window**: from 30 min before to 25 min after the chosen time when possible.
- **"Here"**: lift bottoms within 20 min without a lift.

## Results: headless harness, 48 seeded plans per area, 20 Jan 2027, every check passing

| Area | Beginner | Intermediate | Advanced | Advanced Plus | ms per plan |
|---|---|---|---|---|---|
| Campiglio | 7/12 ski · 20 km · 36 lifts | 12/12 · 33 km · 5,900 m | 10/12 · 32 km · 7,800 m | 12/12 · 36 km | 2–13 |
| Livigno | 11/12 · 3.6 km · 9 lifts | 11/12 · 12 km | 12/12 · 11 km | 11/12 · 11 km | 3–11 |
| Arlberg | **0/12** (known gap, warned) | 11/12 · 28 km | 12/12 · 24 km | 12/12 · 25 km | 3–26 |
| Les 3 Vallées | 11/12 · 11 km · 26 lifts | 12/12 · 25 km | 12/12 · 28 km | 12/12 · 24 km | 9–51 |
| Tignes | 11/12 · 14 km · 19 lifts | 10/12 · 15 km | 10/12 · 29 km | 11/12 · 30 km | 3–23 |

- **Active time**: averages 281–305 min across these mostly classic-type random plans.
- **Plans without skiing**: these start where nothing at the level can be reached (a town, a far base). Each carries a warning that names where the level's runs are.
- **What the harness checks on every plan**:
  - every vertex of every step against the level limits (colour and pitch50, the GLO-30 margin included, connections included);
  - lift open and hours, and the 30 min spare;
  - time order, and finishing on time (or a warning);
  - lunch at a hut with matching hours and phone;
  - off-piste suppression in 8 bulletin states × 3 rider set-ups;
  - determinism (twice, with the cache cleared);
  - a live lift closure leading to `check()` and `replan()` without that lift, and the behind / on-time check.

**Tests:**
- `tests/dayplan/dayplan.test.mjs`: 17 pure tests on a fixture area using the page's real `route()`.
- `tests/dayplan/areas.test.mjs`: the five-area harness (`PLANS=n`, `DP_STATS=1`, `DP_DUMP=file`; about 55 s for 48 plans).

## Gaps

- **Arlberg beginners: no plan.** With the GLO-30 margin the beginner limit is 17 %. The Gampen nursery descent ends at the Kapall base, and Mattun doesn't lead back. Every Arlberg beginner plan says so. Kept as `KNOWN_GAPS` in the harness.
- **Campiglio beginners**: no beginner terrain around Madonna itself. Plans from there transfer, or warn.
- **Beginners lap small areas**: the plan warns "repeats X N times" when it does.
- **Beginner lunch**: many huts can't be reached on beginner runs, so the plan suggests a packed lunch.
- **"No way back" warnings**: when the finish can't be reached at the level, the plan keeps you near the lifts and says to take a lift down, the bus or a taxi.
- **Weather in the harness**: it uses a synthetic forecast. In the page, temperatures come from E's profile (`window.__wx.state.P`). Without one the plan says "No weather forecast here".
- **Live closures** are read through `liveLift` / `liveRun`, exactly as `route()` does. The descent cache clears when `LIVE.at` changes.
- **Book ahead** is a heuristic: a sit-down hut, not self-service and not "no reservations", where the hours mention booking or arrival is 11:45–13:30.

## Owner questions

1. Should the GLO-30 margin (5 points) also apply to the intermediate limit? It applies only to Beginner now, as in the brief. Applying it would drop Arlberg's intermediate share from 27 % to 17 % of runs.
2. Arlberg beginners: should the plan say "no beginner day here", or allow the Gampen descent with a lift down?
3. Progress days: intermediates only for now; a beginner gets a note. Is that right?
4. Skiing time in the day types is counted as active time (skiing + lifts + connections). Is that the intended reading of "Classic ~4–5 h"?
5. Book-ahead heuristic as above: is that acceptable?
