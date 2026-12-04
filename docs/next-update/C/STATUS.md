# C. Day Planner: status (Builder C1 planner core, Builder C2 screens)

Branch `next/day-planner`, worktree `.worktrees/day-planner`. Nothing pushed, deployed or applied on Neon.
Written 3 Dec 2026 (C1 core), screens added the same day (C2, section "Screens" below).

## PLAN §2C

| Item | State |
|---|---|
| Entry "Plan my day", question screens | [x] C2: map chip + Plan panel card; 10 screens (11 for Advanced Plus when allowed), defaults, Back, progress |
| Day types Chill / Classic / Big day / Progress / Explore | [x] `DayPlan.TYPES` |
| Timed plan: ride cards, lunch (hours, phone, book ahead), breaks, 30 min spare before last lifts, totals, temperature per step | [x] |
| Obeys lift closing times and live closures | [x] the same rules as `route()` (live reading for that day, otherwise the season calendar and `liftHM`) |
| Level via run facts | [x] `DayPlan.levelFit`. This is the owner's 3 Dec rule on the steepest 50 m, the same as `run_facts.py` `fit_of`. A test checks every run of every area |
| Sun timing, spring soft point, snow label | [x] run sun shares by hour (`run_facts` sun 01-15 / 03-15), `SnowRules.evaluate` per run and half-hour, spring penalty after 13:00 on sunny slopes at T ≥ 2 °C |
| Cold or windy lift tops avoided early | [x] a penalty from E's weather at the lift top, × 1.5 before 10:30 |
| "Start day", nav, re-plan offer | [x] C2: nav.js leg by leg, `check()` every 30 s and on live updates, re-plan only on tap, Stop day |
| Save to group plan | [x] C2: ski_route items (morning / afternoon) + lunch item via `save_item`; not signed in / no group: kept on the phone, said so |
| Group mode: lowest level, meeting points | [x] `groupNote`, `meetPoints` (lift bottoms, lunch, finish; at most 10) |
| Beginner never on a red, black or a run over the beginner limit, in every area | [x] checked in the harness on every vertex of every plan, connections included |
| Off-piste ideas | [x] information only. They appear only when the level is Advanced Plus, the rider ticked them, and `Conditions.state().allowOffPiste === true` (current bulletin, danger 1–3). They include the gear line and the guide line. Level 3 puts the warning first. Nothing off-piste is ever routed |

## API (`source/app/dayplan.js`, pure; `source/app/dayplan_page.js` builds ctx in the page)

```
window.__dayplan.plan(answers, o?)       -> plan
window.__dayplan.replan(plan, state, o?) -> plan        state {v, t, lunchDone?, reason?}
window.__dayplan.check(plan, state, o?)  -> {replan, reason?}   state {t, stepIndex?}
window.__dayplan.liftsFor(level, o?, {loop?, zone?}) -> [{li, n, a, v, zone?}]   lifts with a way down at the level (start suggestions)
DayPlan.mainLifts(list)                  -> the lifts on the main terrain (zone ≥ a third of the largest): the default start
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

1. **Candidate loops**: any lift bottom you can reach within 10 min on runs and walks (no lift, no bus), then the lift, then a cached descent tree from the top to every lift bottom. A loop counts only if it has at least 150 m of runs and at most 5 min of walking, stays inside the level's pool, and every run on it is open that day. A loop is the lift plus the named runs skied (the same runs to another bottom count as the same loop).
2. **Scoring**: each loop's score combines:
   - skiing per minute (by day type) and gentleness;
   - sun, snow label and the spring penalty;
   - the cold or windy top penalty;
   - quiet runs (the main way down is avoided at 15:00–16:30), views and long runs;
   - a repeat penalty that grows with each repeat (−(rep + .1) × n × (1 + n/2) for the n-th repeat of a loop, −.05 × m × (1 + m/2) for the m-th ride of a lift) and an explore bonus;
   - −.03 per minute of walking on the loop;
   - the must-do;
   - look-ahead to lunch and to the finish.
3. **Rules each loop must pass**:
   - the exact path walker obeys lift hours (with waits for the first ride) and boards every lift at least 30 min before its last ride;
   - it must end where the finish can still be reached at the level. Within 90 min of the deadline the way home is checked with `route()` itself;
   - it must not end in a dead end (no other loop at the level can start there);
   - **variety caps** (Lead review 3 Dec): at most 6 laps of one loop a day, 4 when its skiing takes under 4 min, 3 under 1.5 min; at most (the lift's longest loop's cap + 2) rides of one lift on loops; at most 60 min of walking on loops a day; Beginners: once lifts pass 60 min, lift time stays under 70 % of skiing + lifts. Laps ridden before a re-plan count towards the caps.
4. **Zone moves**: when less than 1,500 m of level-safe runs are left to ski "here" (a small zone, or its loops at their caps), the planner looks for the richest zone within 60 min by lifts up or down, level-safe runs, walks and buses, routed with `route()` and the level rule. Zone value is the metres of distinct runs on loops still open to the rider; a zone must be worth 1.5 × here and 800 m more, and each minute of travel costs 50 m. A move must leave something to ski on arrival and still reach the finish 40 min before the finish time. It must not ride a lift and then ski runs already skied that day (that would be a lap in disguise). The card says how: "Take Valley Gondola up to the beginner slopes at Beta, 10 min" or "Take X down, Y up and the ski bus to the beginner slopes at Z, 29 min". Zone moves and transfers share 75 min of travel a day. **Transfers** (the nearest bottom with loops left) when nothing at all can be skied here. **Backtracking** loop by loop if the way home fails.
5. **Shorter day**: when the caps stop the day early (under the day type's low target, less 15 min), the plan ends and says "Beginner terrain here is small: this is a shorter day (N min of skiing, M min on lifts) rather than more laps of the same runs.", naming larger zones of that level elsewhere in the area if there are any. A day that ends over an hour before lunch has no lunch warning.
6. **Lunch** at an open hut near the chosen time. Hours are read from the hut's text; if there are none it says "check hours". Après-only, evening-only, off-piste and out-of-season huts are left out. The hut is reached by a level-safe access point within 150 m.

### Verifier round 2 (C1 core, 3 Dec; VERIFY.md M5, S1–S11, C2's check() note)

- **M5: the day as a chain, backing off only as far as needed.** Each state keeps the state before it and what was chosen (`via`). When the way home fails, the planner steps back loop by loop until it works, then grows the day again from there. This time every loop is checked against the real way home (`route()`), so a full day isn't thrown away to fix its last loop.
  - A short day with time left is retried. The planner branches at up to 4 earlier zone changes, banning the choice made there, then tries a calmer day type's weights. It keeps the longest day.
- **M5: pockets.** If the start or finish reaches fewer than 3 lift bottoms at the level, the planner joins it on foot to the nearest bottom of the main network. The main network is one that reaches, and is reached from, 10+ bottoms. The walk is at most 400 m straight and 60 m of height. The walk is a step ("Walk 280 m through the village (not on the piste map)") and a warning. Example: Arlberg Übungslift Flühen to Rüfikopfbahn I.
- **M5 / S6: finish out of reach.** The plan aims for the reachable lift bottom nearest the finish. It ends there with an **"End of plan"** step (`unreached`, `where`), and the step's note says how to get to the finish:
  - lifts up or down and the ski bus, from a route with no runs;
  - otherwise a walk of up to 400 m;
  - otherwise "a lift down, the ski bus or a taxi".
  There is never a finish step without a route.
- **M5: Chill ≤ Classic ≤ Big.** Under its target, a Classic (Big) day also plans the Chill (Classic) day for the same answers. If that day is more than 5 min longer, the planner replays its choices (loops `L<lift>@<end>`, moves `Z<bottom>`, transfers `T<bottom>`) and then keeps growing. If the result is still shorter, the calmer day itself is returned, planned at the calmer pace (`plan.calmerPlan`). A faster rider then has time to spare.
- **S10: the shorter-day line names the cause.** Reasons are counted whenever a loop is turned down, and the largest count wins:
  - closed: a lift closed by the live feed (`liftState().liveClosed`), "Lift closures today cut this day short (X is closed)";
  - lift hours: "The lifts here stop early today (last rides by 11:30 …)";
  - the way home by the finish time;
  - every loop has to end where the finish can still be reached;
  - walking;
  - only then terrain (caps, lift share, dead ends).
  `plan.short` holds the cause.
- **S1/S5: cards.** A loop card names every named run skied for a minute or more, in order (else the longest): "Ski 7 Panoramica to the lift, take Bassetta chairlift, ski 5 Provetti → 2 Azzurra → 3 Belvedere, 10 min". Every lift ride is on a card. Ways to lunch, home and transfers get their own card naming every lift, e.g. "Take Folgarida gondola and Spolverino chairlift to lunch at Rifugio Spolverino, 15 min" or "Ski 1 Easy Street, take Valley Gondola to the bottom of Beta Chair".
- **S3/S4: caps and walking over the whole day.** Laps are counted the Verifier's way: each lift ridden up plus the named runs skied after it, until the next lift.
  - The count covers moves, ways to lunch (a lift up to a hut plus the run down after lunch is one lap) and the way home, including laps ridden before a re-plan.
  - Only what new steps add is checked against the caps.
  - Once a loop or lift is at its cap, every loop is checked against the real way home, and near lunch the hut must still be reachable within the caps.
  - A lift ridden down in a move isn't ridden back up for 2 loops, and the move must be worth it without that lift.
  - Walking: at most 60 min a day on loops, moves and transfers. Each loop walks at most max(10 min, its lifts and skiing). A transfer walks at most 10 min. A move on foot also counts the walk back. Huts within a 10 min walk of the way there are tried first. After lunch, a loop must not add more than 2 min to a walk home that is already over 10 min. Ski bus minutes are counted apart from walking (`totals.busMin`).
- **S2: lunch.** Only huts reached within 45 min after the chosen time are considered.
  - Stuck 45–90 min before lunch: a rest ("rest before lunch") until 45 min before.
  - Stuck within 2 h of lunch: lunch early.
  - Lunch more than 45 min from the chosen time gets the reason ("Lunch is at 10:44, earlier than your 12:30: nothing more at your level fits before it from where you are.").
- **S8**: "book ahead" only with a phone number. **S9**: the walk between piste and hut is a step before and after lunch. **S11**: hours "not yet published" or "last season" give "check hours".
- **check()**: "behind" only with a step number. A lunch, break or wait is behind only once it should have ended.

### Verifier round 2 re-check (Builder C1b, 3 Dec; VERIFY.md M6, S10b, S12–S16)

- **M6: the default path and the regressed starts.**
  - Walking rule 1 is adf297a's strict per-loop rule again (a loop walks at most max(10 min, its lifts and skiing); a transfer at most 10 min). Rule 2 (any loop, any transfer, while the day's walking stays within max(30 min, active time)) is tried only when walking turned loops down where the day ended, and kept when it adds 5+ min. `finish()` also steps back when the way home would make walking exceed the active time (S4).
  - The default start ("A lift at your level", no GPS) is the nearest lift **on the main terrain**: `liftsFor(…, {zone: true})` counts the m of runs at the level within an hour of each bottom (lifts, runs at the level, walks; capped at 30 km), and `DayPlan.mainLifts` keeps the lifts whose zone is at least a third of the largest. Picking Cairn by hand still gives a short day, with its real cause ("need long walks").
  - Default starts (UI path, Verifier's weather profile): L3V Beginner Cairn **9 min → Etoiles 152 min** (106 min walking, under the active time); Arlberg Intermediate Trittalpbahn **76 → Übungshangbahn 226 min**. Every other area/level keeps its default (Livigno 112/230/253, Campiglio 27/304/300, Tignes 177/310/301, L3V Int 297, Adv 306).
  - Regressed starts (Verifier weather; 6180beb / adf297a / now): Livigno Int Tagliede 260 / 151 / **236**, Campo Scuola 222 / 142 / **213**, Botarel 225 / 129 / **237**; Arlberg Int Albonabahn I 187 / 107 / **200**; Arlberg Int Flühen Classic (S10b) 129 → **216**; L3V Beginner Cairn 71 (121 min walking, invalid) / 9 / **18** (walk cause said).
  - M5 still holds: L3V Advanced Mont de la Chambre 104 / 302 / **302** (Chill 215, Big 345); Arlberg Advanced Flühen 28 / 256 / **256** (Chill 209, Big 317).
  - **Harness baseline** (`tests/dayplan/baseline-starts.json`): every suggested start × Beginner / Intermediate / Advanced, Classic 09:00–16:00, hut 12:30, back to the start, the harness weather; 574 starts, each with the best valid result of 6180beb and adf297a (pages built from `git show`). No start may lose more than 30 min against min(baseline, 240 = Classic's low end): **0 do**. Against the raw baseline, 6 starts lose more than 30 min, all against 6180beb, all still 224–296 min (Livigno Int Ski School Area 268 → 224, Del Sole 263 → 226; Campiglio Adv Zeledria 333 → 296; Tignes Adv Palafour 281 → 234, Chardonnet 282 → 243; Arlberg Adv Zürserseebahn 267 → 228). The harness also checks the default start of every area and level (a real day, a known gap, or a shorter day with its cause), the L3V Beginner default (≥ 60 min) and Cairn by hand (short, walk cause).
- **S15:** a start whose runs at the level never lead back (Campiglio Beginner from the bottom of Folgarida) is planned again with the finish as a soft target: Bamby laps, "None of the runs at your level near your start lead back to …", an "End of plan" with how to get back. Never "no runs reachable" when runs are reachable.
- **S10b / S12:** the shorter-day cause is counted where the day ended. Loops that can't come back count as "away"; "getting back" wins only when stepping back for the way home cost 15+ min. A calmer fallback that still ends hours early carries the shorter-day line with its cause (L3V i=4/8, Tignes i=29). Harness: a day that ends 3 h early, more than 60 min under target, must say why.
- **S12, caps:** a zone move is undone too when the way home would ride a loop over its cap (L3V Intermediate Mûres Rouges, Campiglio Fossadei: 7 → 6 laps). Tignes i=29 rides Datcha 8 times: that is its lift cap (6 + 2), within the harness's LIFT_CAP of 8.
- **S13:** no hut open at lunch reachable at the level: a "Packed lunch" stop at lunchtime (`lunch.packed`, `lunch.fallback`) and "bring a packed lunch (the plan stops for it at HH:MM)". Harness: "bring a packed lunch" never without a lunch stop.
- **S14:** with `?dev=1&cond=<fixture>` the planner shows **TEST BULLETIN (dev fixture "…"): not a real avalanche bulletin.** on the off-piste question, the breaks screen's off-piste note, the plan (above the warnings) and the off-piste ideas box (`Conditions.fixture()`). ui.check checks it is there with a fixture and absent without.
- **S16: planning time, results unchanged** (plan signatures identical on the 150 random cases × 4 day types and on 585 starts × 2 weathers):
  - one plan request keeps route() answers, open runs and the time-independent searches (`ctx._rm`);
  - once every lift running today has opened, route() waits for none, so a way found from a to b at t0 is reused at t0 + d while every lift on it is still boarded by its last ride (arriving d later); no way stays no way;
  - walking rule 2 only runs when walking turned loops down where the day ended (in 293 rule-2 runs measured, the others gained a plan only twice).
  - Timing, in the page, one area at a time, cold descent cache, the Verifier's 30 random cases per area × 4 day types (adf297a → now, median / max ms): Campiglio 11 / 1139 → **9 / 205**; Livigno 23 / 288 → **20 / 154**; Arlberg 34 / 918 → **26 / 223**; L3V 144 / 793 → **90 / 570**; Tignes 43 / 1038 → **29 / 366**. Only one case is over 500 ms: L3V i=18 as a Big day (570 ms; its descents of every lift in reach, for the zone moves). Starts (585, Verifier weather): L3V median 101, max 263.

- **Tests (C1b, 3 Dec):** node suites 130/130 (dayplan unit 29 incl. S10b, S13, S15, zone; the five-area harness with the new checks); ui.check 55/55 (run alone; new: M6 default plan, S14 label with and without a fixture); chip.check passed (port 8765 was held by another checkout's server, so it ran on [::1]:8765); groups 10/10; areas validate + db 5/5 + app.check passed (on ports 888x, 878x were in use); perf_verify: the 2 known failures (pin label, route focus), nothing new.
- The disk had about 0.5 GB free during these runs; one ui.check run timed out on a click and passed on the re-run.

## Tuning (record of the numbers)

| | active min [lo, hi] | lunch min hut / quick / packed | breaks × min | notes |
|---|---|---|---|---|
| chill | 150–210 | 90 / 40 / 30 | 2 × 25 | gentle 1, pace × 1.15 |
| classic | 240–300 | 60 / 30 / 20 | 1 × 15 | repeat penalty .25 |
| big | 330–390 | 35 / 25 / 15 | 0 | eff 1.5, long .3 |
| progress | 210–270 | 60 / 30 / 20 | 1 × 15 | at most 1 loop in 4 a step up (intermediates only; reds/blues ≤ 42 % pitch50, never blacks or ski routes) |
| explore | 240–330 | 60 / 30 / 20 | 1 × 15 | repeat .4, explore .5 |

- **Active time**: minutes of skiing and lifts. Walks, buses, lunch, breaks and lift waits are not counted (until 3 Dec walks counted, and plans filled the day with walking: Livigno beginners walked about 4 h).
- **Variety** (3 Dec): loop cap 6 / 4 (skiing < 4 min) / 3 (< 1.5 min); lift cap = longest loop's cap + 2; repeat penalty −(rep + .1) × n × (1 + n/2); walking on loops ≤ 60 min a day, −.03 per minute; a way down walks ≤ 5 min; Beginner lift share ≤ 70 % after the first 60 min of lifts.
- **Zones** (3 Dec): look for a move below 1,500 m left here; move within 60 min, for 1.5 × here and +800 m, 50 m per travel minute; zone moves + transfers ≤ 75 min a day; arrive with something to ski and 40 min of slack to the finish.
- **Pace by level**: Beginner × 1.6, Intermediate × 1.25, Advanced and Advanced Plus × 1. These multiply the graph's ski times.
- **Spare**: 30 min before each lift's last ride.
- **Lunch window**: huts reached at most 45 min after the chosen time; rest from 90 min before; early lunch from 2 h before (said when more than 45 min off).
- **Round 2 numbers** (3 Dec): walking 60 min a day (loops, moves, transfers), per loop ≤ max(10 min, lifts + skiing), transfer ≤ 10 min, the way home after lunch not +2 min past 10 min; pockets < 3 reachable bottoms, joined to a 10+ bottom hub on foot ≤ 400 m and ≤ 60 m of height (walk 1.3 × straight line at 1.1 m/s); 4 retries at zone changes; "small here" by level 1,500 m (Beginner) / 4,000 m (others); a calmer plan replaces the day type's when more than 5 min longer.
- **"Here"**: lift bottoms within 10 min on runs and walks (no lift, no bus).

## Results: headless harness, 48 seeded plans per area, 20 Jan 2027, every check passing (after Verifier round 2, 3 Dec)

| Area | Beginner | Intermediate | Advanced | Advanced Plus | ms per plan |
|---|---|---|---|---|---|
| Campiglio | 6/12 · 2.4 km · ski 12 / lifts 22 · laps ≤ 4 · 6 shorter | 10/12 · 29 km · 99 / 98 · ≤ 6 · 10 moves | 10/12 · 44 km · 123 / 163 · ≤ 4 | 12/12 · 44 km · 122 / 165 · ≤ 5 | 3–41 |
| Livigno | 12/12 · 6.0 km · 29 / 73 · ≤ 6 · 11 shorter | 12/12 · 26 km · 90 / 108 · ≤ 6 | 12/12 · 30 km · 86 / 137 · ≤ 4 | 11/12 · 26 km · 76 / 126 · ≤ 6 | 18–53 |
| Arlberg | **0/12** (known gap, warned) | 11/12 · 36 km · 118 / 134 · ≤ 4 | 12/12 · 39 km · 109 / 156 · ≤ 4 | 12/12 · 39 km · 108 / 151 · ≤ 5 | 6–67 |
| Les 3 Vallées | 11/12 · 9.7 km · 46 / 83 · ≤ 6 · 3 shorter | 12/12 · 41 km · 142 / 128 · ≤ 5 | 12/12 · 45 km · 129 / 147 · ≤ 3 | 12/12 · 43 km · 125 / 150 · ≤ 6 | 67–157 |
| Tignes | 10/12 · 10.7 km · 48 / 72 · ≤ 6 · 7 shorter | 10/12 · 13 km · 48 / 76 · ≤ 6 | 10/12 · 38 km · 107 / 141 · ≤ 6 | 11/12 · 36 km · 103 / 132 · ≤ 6 | 21–140 |

- **M5 repros** (in the page with the weather profile; the harness repeats both with its synthetic forecast):

  | Repro | Before (Verifier, 6180beb) | After |
  |---|---|---|
  | Les 3 Vallées Advanced Classic from Mont de la Chambre, 09:00–16:30, hut 12:30 | 104 min active, ends 10:55 (308 min without the weather profile) | **302 min**, ends 15:41, lunch 12:30 La Cave des Creux (Chill 215, Big 345) |
  | Arlberg Advanced Classic, start and finish Übungslift Flühen | 4 laps, 28 min, ends 09:29 | **256 min**, ends 15:20, lunch 12:27 Schlegelkopf (Chill 209, Big 317); walks 280 m through the village to Rüfikopfbahn I, said |

- **Chill ≤ Classic ≤ Big** (active time, same answers, 5 min slack):
  - the harness: 8 answers per area, 40 in all: **0 out of order**;
  - my scan: 18 per area with start = finish (Arlberg 12), 84 in all: **0** (Verifier: 20 / 56; before the calmer-plan fallback: 5 in Livigno and 2 in Tignes);
  - the fixture: 27 combinations, 0.
- **Planning time** (scan, in the page, Les 3 Vallées the slowest): median 20–100 ms, max ≈ 480 ms (a Big day under target plans Classic and Chill too).

### Before round 2 (after the variety fix, 3 Dec)

Averages over the plans that ski. Skiing / lift minutes, the most laps of one loop, and plans with a zone move or a "shorter day":

| Area | Beginner | Intermediate | Advanced | Advanced Plus | ms per plan |
|---|---|---|---|---|---|
| Campiglio | 7/12 · 2.3 km · ski 11 / lifts 23 · laps ≤ 4 · 7 shorter | 10/12 · 31 km · 102 / 98 · ≤ 6 · 9 moves | 10/12 · 44 km · 122 / 168 · ≤ 5 | 12/12 · 44 km · 122 / 160 · ≤ 5 | 2–17 |
| Livigno | 11/12 · 4.4 km · 20 / 62 · ≤ 4 · 10 shorter | 11/12 · 25 km · 89 / 111 · ≤ 6 | 12/12 · 28 km · 85 / 141 · ≤ 4 | 11/12 · 22 km · 67 / 127 · ≤ 6 | 3–13 |
| Arlberg | **0/12** (known gap, warned) | 11/12 · 29 km · 98 / 113 · ≤ 4 | 12/12 · 37 km · 102 / 148 · ≤ 3 | 12/12 · 36 km · 100 / 142 · ≤ 2 | 4–36 |
| Les 3 Vallées | 11/12 · 7.0 km · 33 / 68 · ≤ 6 · 9 shorter | 12/12 · 40 km · 138 / 122 · ≤ 3 | 12/12 · 45 km · 128 / 146 · ≤ 3 | 12/12 · 42 km · 120 / 144 · ≤ 6 | 16–89 |
| Tignes | 11/12 · 10.6 km · 47 / 71 · ≤ 6 · 10 shorter | 10/12 · 14 km · 50 / 80 · ≤ 4 · 9 shorter | 10/12 · 38 km · 107 / 141 · ≤ 6 | 11/12 · 35 km · 101 / 128 · ≤ 6 | 6–25 |

- **Before the fix** (same harness): beginner days were full-length laps or walks: Campiglio beginners 36 lift rides a day (Bamby 23 times per loop), Livigno beginners 3.6 km with about 4 h of walking. km were lower for every level (e.g. Les 3 Vallées intermediates 25 → 40 km) because walking counted as active time.
- **Active time** (skiing + lifts) now averages 200–290 min for Intermediate and above. Beginner days are mostly shorter days, and say so.
- **Walking budget trade-off**: without the 60 min walking cap Tignes intermediates would get 183 min instead of 130 (their loops need walks between lifts); kept at 60 min.
- **Plans without skiing**: these start where nothing at the level can be reached (a town, a far base). Each carries a warning that names where the level's runs are.
- **What the harness checks on every plan**:
  - every vertex of every step against the level limits (colour and pitch50, the GLO-30 margin included, connections included);
  - lift open and hours, and the 30 min spare;
  - time order, and finishing on time (or a warning);
  - lunch at a hut with matching hours and phone;
  - off-piste suppression in 8 bulletin states × 3 rider set-ups;
  - determinism (twice, with the cache cleared);
  - a live lift closure leading to `check()` and `replan()` without that lift, and the behind / on-time check;
  - variety: Beginner loops at most 70 % lift riding once past 75 min of lifts, zone cards in the "Take … to the … slopes at …" form;
  - round 2 (3 Dec):
    - laps counted the Verifier's way on all steps: ≤ 6 per loop, ≤ 8 rides of a lift before the way home, `plan.laps` matching;
    - every lift on a card that names it; loop cards name every run skied ≥ 1 min;
    - no gap over 45 s between steps;
    - walking ≤ max(30, active) min;
    - lunch within 45 min of the chosen time or a reason; "book ahead" only with a phone; "check hours" for unpublished hours;
    - an unreached finish ends in "End of plan" with how to get there;
    - off-map walks ≤ 400 m and said;
    - Chill ≤ Classic ≤ Big on 8 answers;
    - both M5 repros a full day (≥ 180 min, ends after 14:30, lunch near 12:30; the Arlberg village walk);
    - `check()` on a lunch step.

**Tests:**
- `tests/dayplan/dayplan.test.mjs`: 27 pure tests on a fixture area using the page's real `route()`:
  - lap caps and the shorter day; a zone move up a gondola to a richer beginner zone and back down; laps carried into a re-plan;
  - round 2 (Chill ≤ Classic ≤ Big over 27 combinations; cards, gaps, walking, whole-day laps and no down-and-up move over 108 plans; lunch window and early lunch; book ahead / check hours; S10 causes: live closure, lift hours, terrain; End of plan; `check()` on a lunch).
- `tests/dayplan/areas.test.mjs`: the five-area harness (`PLANS=n`, `DP_STATS=1`, `DP_DUMP=file`; about 55 s for 48 plans).

## Screens (Builder C2, `source/app/dayplan_ui.js`)

Inlined into ui.js with the core (`/*__DAYPLAN__*/` in `assemble.py`), so it shares ui.js's sheet, list panel, chips and map helpers. Plain text, own layout.

| §2C item | What it does |
|---|---|
| 1 Entry | "Plan my day" chip on the map (after the weather chip) and a "Plan my day" card at the top of the Plan panel (plan and group views). Both open the questions, or the day's plan if there is one. |
| 2 Questions | One screen each: who (just me / my group: lowest level in the group, from members' skills), level (from the profile), gear, day type, start lift (nearest to you, only lifts that fit the level), day + start time, finish time + place, lunch (sit-down hut, quick bite, packed, skip) and the time, likes (sun or shade, quiet, long runs, views, one must-do), breaks. Advanced Plus gets an off-piste screen only when `Conditions.state().allowOffPiste` is true; otherwise the breaks screen says why not (no bulletin, rules not accepted, danger 4+, not rated). Defaults on every screen, "Plan now with these answers" from any screen, Back, "2 of 10" progress. Answers are kept on the phone for next time. |
| 3 Plan view | Header (type, level, date, "re-planned"), totals (km, metres down, lift rides; skiing / lifts / breaks / walking times), the spare time before the last lifts, warnings, group note + meeting points, the action bar, the weather line, then the timed ride cards (each opens to its steps with times, last ride and temperature), lunch (hours, tap-to-call, "Book ahead"), breaks, finish. Temperatures come from E's profile (`__wx.state.P`, live or the offline copy); without one: "Weather unavailable: no temperatures shown." Advanced Plus off-piste ideas: information only, with the issuer, issue time, bulletin link, gear line and guide line. "Change answers" / "New plan". |
| 4 Map | Runs in their colour with a yellow edge, lifts dark with a yellow edge, walks grey; Start / Lunch / Finish marks. Tapping a card focuses that leg (the rest fades) and flies to it. Closing the panel clears the drawing (kept while the day is running). |
| 5 Start day | Splits the plan into nav legs at lunch, breaks and the finish and starts `nav.js` on them (GPS on). Re-routes during the day keep the plan's level (`navSetRoute` takes `routeOpt`, see nav.js below). `__dayplan.check()` runs every 30 s and on every live update; a closed lift or run ahead, or 20+ min behind, shows a box "Re-plan from here / Keep my plan" plus a toast and a spoken line. Nothing changes until tapped; "Keep" quiets it for 15 min. Re-plan uses `__dayplan.replan()` from where you are and restarts directions. "Stop day" ends directions; the plan stays. |
| 6 Save | Signed in with a group in this area: a "Morning skiing" and "Afternoon skiing" `ski_route` item (lift list in the notes, the map route under "Show route") and a "Lunch at …" item linked to the hut's place, via `save_item`. Not signed in, no group, a group for another area, or offline: the plan stays on the phone and the message says so. |
| 7 Offline | Everything is computed on the phone from the area data. The last plan is kept (`urc_dp_last`) until its day has passed, and shows again after a reload. |
| 8 Tests | `tests/dayplan/ui.check.mjs` (51 checks, see below). |
| 9 Screenshots | `docs/next-update/screens/C-*.jpg` (390×844). |

**nav.js change (small):** `navSetRoute(legs, {routeOpt, onReroute})`: the off-route re-route passes `routeOpt` to `route()` (so a Beginner never gets re-routed onto a red), and `onReroute` lets the Day Planner redraw its own line. Without the options nav behaves as before.

**Core bug found and fixed (216fd15):** after the final pass that folds short connections into neighbouring steps, ride cards still pointed at the old step numbers, so every card after a merge was one step off (a card could hold the next card's lift, and the lunch row could be missed). The cards' from / to are now remapped. Tests: a fixture test in `dayplan.test.mjs`, and a card check over real plans in `areas.test.mjs` (the old core fails it in all five areas).

**UI check** (`node tests/dayplan/ui.check.mjs`; local harness `tests/groups/dev-api.sh`, headless Chromium 390×844, clock fixed 20 Jan 2027 08:50): entry chip + panel card; the 10 screens tapped through with defaults; Campiglio Intermediate plan with cards, map line and marks, temperatures, no black/ski route; lunch row; card focus; Start day starts nav with the level-safe re-route; a live lift closure offers a re-plan, nothing silent, re-plan avoids it; Stop day; Save writes the ski_route + lunch items once each (read back with `load`); Campiglio Beginner (no red/black/ski route) and Advanced; reload keeps the plan; Advanced Plus off-piste screen hidden without a bulletin (reason shown) and shown with the dev bulletin fixture (ideas with gear and guide lines); Livigno not signed in (plan, map, "Weather unavailable", "kept on this phone only"), Livigno Beginner; New plan clears the map; no page errors.

**Screenshots** (`docs/next-update/screens/`): C-01-entry-map, C-02-entry-plan-panel, C-q01-who … C-q10-breaks (each question), C-10-plan-intermediate, C-11-map-plan-focused, C-12-map-plan, C-13-start-day, C-14-replan-offer, C-15-saved-group-plan, C-20-plan-beginner, C-21-plan-advanced, C-30-offpiste-hidden, C-31-offpiste-shown, C-32-offpiste-ideas, C-33-kept-plan-danger-4, C-34-offpiste-other-day, C-35-ap-rules-in-planner, C-36-start-day-after-wait, C-40-livigno-plan.

**Verifier fixes (C2, after VERIFY.md FAIL; screens / page layer only, dayplan.js unchanged):**
- **M1 (kept plan, off-piste):** one gate, `__dayplan.offGate(date, level)` in `dayplan_page.js`. It allows off-piste only when all of these hold: `Conditions.state()` allows it now; the conditions are for this area (`Conditions.area()`, new); the level is Advanced Plus with the rules accepted; and the day is the bulletin's day. A plan keeps its ideas only while the gate allows them *and* the bulletin is the same one they came from (issue time, danger, day; stored as `plan.offFrom`). Otherwise the ideas are dropped from the view and from the kept copy, and the reason is shown ("Avalanche danger is level 4…", "No current avalanche bulletin.", "…has changed since this plan was made…"). It is checked on every render, on reload (restore), on `conditions` (a new event `cond.js` sends after every refresh, API or fixture), on `skill` (level change), on `storage` (level, rules or kept bulletin changed in another tab), every 60 s and on visibilitychange. A kept plan from another area is not restored. An Advanced Plus plan is removed if the rules are no longer accepted on this phone.
- **M2 (other day):** the same gate compares the plan's day with the bulletin's day (`st.bulletinDay`; in `?dev=1&cond=` mode the phone's ski day is mapped onto the fixture's). For any other day the off-piste screen isn't offered, `ctx()` passes `allowOffPiste:false` to the core, and the screen says "The avalanche bulletin covers today only." (or names its day).
- **M3 (Advanced Plus without the rules):** picking Advanced Plus on the planner's level screen (also as the group's lowest level) shows plan.js's must-accept rules screen (`apAcceptScreen`, `urc_ap_accept_v1`). "Not now" keeps the level. Without acceptance, the answers sent to the core are Advanced at most (`apLv`), whatever is stored, so the plan has no ski routes. The default level from the profile is also Advanced if the rules aren't accepted.
- **M4 (Start day "In NaN metres"):** nav legs carried step numbers in `from`, which nav.js reads as map coordinates. They are now `s0`/`s1`. Legs are built from movement steps only (runs, lifts, connections, with valid vertices); waits, breaks, lunch and the finish anywhere in the plan only split legs. Also: with no GPS on the plan, a wait, lunch or break no longer counts as "behind the plan" (the first tick after Start day during a wait offered "50 min behind").
- **S7:** a plan with nothing to save (no skiing, no lunch) has no Save button. Otherwise the message lists only what was saved ("1 ski block and lunch", "lunch").
- `ui.check.mjs`, new checks:
  - M1: a level change in another tab; a newer bulletin; a Livigno kept plan at danger 4; a Livigno kept plan with no bulletin.
  - M2: a plan for tomorrow.
  - M3: Ski Arlberg rules screen, "Not now", Advanced at most, no ski route on Explore, accept.
  - M4: Les 3 Vallées Beginner from 08:00, so the plan starts "Wait for Cairn": directions on, no NaN, a fix engages, no false "behind".
  - S7: no Save button.
- Core note for C1: `check()` without `stepIndex` counted time spent in a wait / lunch / break as behind. The screens now always pass `stepIndex`. **Fixed in the core too (C1, 3 Dec)**: no "behind" without a step number, and a lunch / break / wait is behind only once it should have ended.

## Gaps

- **Arlberg beginners: no plan.** With the GLO-30 margin the beginner limit is 17 %. The Gampen nursery descent ends at the Kapall base, and Mattun doesn't lead back. Every Arlberg beginner plan says so. Kept as `KNOWN_GAPS` in the harness.
- **Campiglio beginners**: no beginner terrain around Madonna itself. Plans from there transfer, or warn.
- **Small beginner zones give short days** (Campiglio Bamby: 4 laps, 8 min of skiing; Livigno, Les 3 Vallées, Tignes beginners: mostly 1–2 h). That is the data under the 22 % rule plus the caps; the plan says so and names larger zones when there are any.
- **One way down per lift and bottom**: the descent tree keeps the best path to each bottom, so a second run between the same lift and bottom (fixture: Wide Way beside Meadow) is never offered.
- **Beginner lunch**: many huts can't be reached on beginner runs, so the plan suggests a packed lunch.
- **"No way back"**: when the finish can't be reached at the level, the plan ends at the reachable lift bottom nearest to it ("End of plan") and says how to get there (lift down / bus / walk / taxi).
- **Round 2 re-check, still open (C1b, 3 Dec):**
  - L3V i=18 Big day plans in 570 ms with a cold descent cache (the page keeps the cache between plans).
  - `liftsFor` for the start screen takes 0.4–2.3 s on L3V Intermediate / Advanced (1.75 s before the zone figure; cached per level and day).
  - The L3V Beginner default (Etoiles) walks 106 min against 152 min of skiing and lifts (Courchevel 1850's walks; under the active time, not under the skiing time).
  - Campiglio Beginner default (Bamby): 27 min, "terrain here is small" (unchanged). Arlberg Beginner: no plan (known gap).
- **Round 2, still open (C1, 3 Dec):**
  - **Small or isolated zones still give short days.** Campiglio Bamby or Grual with start = finish: 4 laps, 27–37 min. Tignes Replat: 27 min. The cause is named (terrain, walking, getting back) and larger zones are suggested, but the day is short.
  - **Walking-heavy beginner zones.** Les 3 Vallées Courchevel 1850 (Belvédère / Mickey / Petit Moriond) and Tignes beginners walk 45–80 min a day against 40–70 min of skiing. Walking stays under the active time (harness check), but not under the skiing time. The connections there are walks or skates of 100–900 m, and the huts are off the piste.
  - **Days that reach their active target end early** (e.g. a Progress day at 12:49 after a packed lunch). This is the day-type design: the "shorter day" line only shows under the low target.
  - **Card text for runs under a minute** is left out (the Verifier's soft note).
- **Weather in the harness**: it uses a synthetic forecast. In the page, temperatures come from E's profile (`window.__wx.state.P`). Without one the plan says "No weather forecast here".
- **Live closures** are read through `liveLift` / `liveRun`, exactly as `route()` does. The descent cache clears when `LIVE.at` changes.
- **Book ahead** is a heuristic: a sit-down hut, not self-service and not "no reservations", where the hours mention booking or arrival is 11:45–13:30.

- **Screens, not done:** no edit of single steps (change answers and re-plan instead); the group items are written as new items each time Save is tapped on a new plan (the button is off once saved; an older saved plan isn't replaced); "20+ min behind" needs GPS on the plan (no GPS: no lateness offer, closures still are).
- **Campiglio Beginner from Madonna** (fixed 3 Dec): it used to lap Bamby 23 times per loop (46 rides, 1 h 25 skiing vs 3 h 36 lifts). It now does 4 laps (8 min of skiing, 19 min on lifts) and says the beginner terrain is small. No richer beginner zone can be reached from Bamby on beginner runs and lifts: Grual (Pinzolo) is the only other loop, and its ways down don't lead back to a finish.
- **Off-piste chips** of B's slope overlay float over the bottom of the plan list when the overlay is on (B's UI, not changed here).

## Owner questions

1. Should the GLO-30 margin (5 points) also apply to the intermediate limit? It applies only to Beginner now, as in the brief. Applying it would drop Arlberg's intermediate share from 27 % to 17 % of runs.
2. Arlberg beginners: should the plan say "no beginner day here", or allow the Gampen descent with a lift down?
3. Progress days: intermediates only for now; a beginner gets a note. Is that right?
4. Skiing time in the day types is counted as active time (skiing + lifts; walks no longer count). Is that the intended reading of "Classic ~4–5 h"?
8. Variety caps (3 Dec, tune): 6 laps of one loop (4 / 3 for very short loops), 60 min of walking on loops, Beginner lift share 70 %. They make small-zone beginner days short (Campiglio from Bamby: 4 laps). Is that the right trade, or should nursery lifts allow more laps?
5. Book-ahead heuristic as above: is that acceptable?
6. Saving a plan twice (e.g. after a re-plan): add new items (now) or replace the earlier day-plan items for that day?
7. Re-plan offer when 20+ min behind: keep 20 min, or make it depend on the day type (e.g. later for Chill)?
9. Walking and travel (round 2):
   - Walking is now at most 60 min a day, and never more than the active time (skiing + lifts). Should it also stay under the skiing time? That would make Courchevel 1850 and Tignes beginner days shorter still.
   - When a Classic day comes out shorter than the Chill day for the same answers, the Chill plan is shown, at the slower pace. Is that acceptable, or should Classic keep its own, shorter plan with a note?
