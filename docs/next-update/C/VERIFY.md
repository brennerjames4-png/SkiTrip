# Day Planner (workstream C): Verifier report

**Result: FAIL.** There are 4 must-fix items: 3 break the Advanced Plus safety rules (§7) and 1 breaks "Start day". A 5th must-fix item, M5, is proposed: some days collapse to a few minutes.

The core rules held in every plan I made: 120 random plans plus about 200 directed ones. No plan used a run above the rider's level, used a closed lift, skied a closed run, boarded after the last ride minus 30 minutes, showed a bad off-piste brief, or had totals that don't add up. Every failure is in the off-piste information around the plan, the hand-off to nav.js, or the length of some days.

- **Checked:** branch `next/day-planner` at 4121e93, base `release/next-update` 826d7cd. The clock was fixed at 2027-01-20, with the weather profile from `tests/weather/fixtures/<slug>-normal.json`.
- **Method:** I tried the planner. I did not read the builders' write-ups as evidence. Throwaway scripts are in the session scratchpad `verifier-c/` (`rand.mjs`, `analyze.mjs`, `core.mjs`, `scan.mjs`, `one.mjs`, `ui-v.mjs`, `nan.mjs`). The core was checked on a static server; the signed-in UI on `tests/groups/dev-api.sh` (`?as=user-a`) at 390×844.
- **Level rule checked:** the owner's decision of 3 Dec 2026, applied by my own code from `run_facts.json`, not the planner's `levelFit`:
  - Beginner: pitch50 ≤ 22 % and green/blue only.
  - Intermediate: pitch50 ≤ 35 % and never K/U.
  - Advanced: any piste.
  - Advanced Plus: adds marked ski routes.
  - Colour only ever makes a run harder.
  - On GLO-30 (Ski Arlberg) the beginner limit has a 5-point margin.

## 1. §2C checklist

| §2C item | Verdict | Evidence |
|---|---|---|
| Entry: "Plan my day" on the Plan panel and the map | ✅ | Chip on the map and card on the Plan panel both open the flow (C-V-01). |
| Questions: one screen each, defaults, under 30 s; AP off-piste screen only when the brief allows | ❌ (M3, M2) | Campiglio: 10 screens, 11 taps, about 22 s at 2 s a screen (C-V-01). Defaults are filled. The off-piste screen is correctly hidden for: profile Advanced; rules not accepted; danger 4; no bulletin; no network; level changed mid-flow; group with an Intermediate (C-V-17, C-V-18). **But:** the level screen lets anyone pick Advanced Plus with no rules screen, and the plan then routes marked ski routes (M3). For a plan on another day, the screen and ideas use today's bulletin (M2). |
| Day types Chill / Classic / Big / Progress / Explore | ⚠️ (M5) | All 5 exist, and Progress picks the easiest runs one step up. Lengths are often not plausible: Chill ≤ Classic ≤ Big breaks in 20 of 56 same-input comparisons, and some days collapse to 4 laps with "terrain here is small" (M5). |
| Output: ride cards, lunch (hours, phone), breaks, 30 min spare, totals, temperature at each step | ✅ with S1 | Campiglio plan: 18 cards; "Every lift boarded at least 47 min before its last ride"; lunch with hours and phone; totals add up in all 120 random plans. Every step's temperature equals `WxPoint.at` at that point and time (200 of 200 steps). Card text drops the main run on 6–18 % of loop cards (S1). |
| Obeys lift closing times | ✅ | 120 random plans plus edge probes: a 07:30 start waits for first rides; an 18:00 finish still boards every lift at least 30 min before its last ride; all lifts live-closing at 13:00 gives no boarding after 12:30; live opening at 10:30 gives no boarding before. |
| Obeys live closures | ✅ | About 60 plans with random closures (about 10 % of lifts, 5 % of runs): no closed lift used and no closed run skied. A walk or link touching one vertex of a closed run happens 4 times; it is never skied. |
| Level via run facts | ✅ | 0 level violations, checked on every vertex of every step in 120 random plans plus the scans. Gentle "progress stretch" runs are allowed only on Progress days. |
| Sun timing (east mornings, west afternoons; spring soft point) | ✅ (plausible) | Morning runs face more east than afternoon runs in 4 of 5 areas; Campiglio is equal. The spring penalty is in the code (`dayplan.js:416`). I did not run a spring date. |
| Cold or windy tops avoided early | ⚪ not checked independently | The code has the penalty (`dayplan.js`, × 1.5 before 10:30). I did not build a cold or windy forecast to show its effect. |
| Start day follows the plan with nav.js | ❌ (M4) | Campiglio works: directions on and leg by leg (C-V-04). Les 3 Vallées: the first cue is "In NaN metres" and guidance never engages (M4). |
| Re-plan offer on a lift closing or 20+ min behind | ✅ | 15 min behind: no offer. 25 and 35 min behind: offer (C-V-05). Zeledria closed: offer (C-V-06). "Re-plan" avoids the closure and directions continue. "Keep" quiets it. Never re-plans silently. `check`/`replan` also work in the other 4 areas. |
| Save to the group plan (`ski_route`, `lunch`) | ✅ with S7 | "Saved to URC Campiglio 2026/27: 2 ski blocks and lunch"; items read back as `ski_route` + `lunch` (C-V-07). Not signed in or offline: "kept on this phone only" (C-V-08, C-V-11). |
| Group mode: lowest level, meeting points | ✅ | Livigno group: planned at Intermediate, says so, 8 meeting points (C-V-10). Random group plans always said "Planned for the group's lowest level". |
| Beginner never on red/black or over the limit, any area | ✅ | 0 violations in 120 random plans plus the beginner scans. 8 forced off-route re-routes (Campiglio, Livigno, Tignes) never led onto a harder run (C-V-09-*). |
| §7 Level 4–5: no off-piste anywhere, including the planner | ❌ (M1, M2) | Correct when the plan is made. But a kept plan still shows its ideas after the bulletin goes to danger 4 or disappears (M1). A plan for another day uses today's bulletin (M2). |
| §7 Level 3 warning first + guide | ✅ | Campiglio danger 3 (C-V-17) and core matrix: the warning comes first and the guide line second. |
| §7 Always show issuer, time, link, gear line, not-a-guide line | ✅ | All 5 areas in the core matrix and the UI (C-V-14). Never the word "safe". "Ideas only: no off-piste lines are planned or routed." |
| §7 No bulletin or older than 24 h: no off-piste content | ❌ (M1) | Correct at plan time. A kept plan breaks it (M1). |
| §7 Marked ski routes only, labelled | ✅ | "Ski route · marked, not groomed" (C-V-19). |
| §7 First time someone picks Advanced Plus: a screen they must accept | ❌ (M3) | The planner's own level screen skips it. |
| §10.5 20 random plans per area against the rules | ✅ done | 24 per area, see §3. |

## 2. Suite counts (all at 4121e93)

| Suite | Result |
|---|---|
| `node --test` (all node suites) | **121 / 121 pass** |
| weather chip check | pass |
| `tests/dayplan/ui.check.mjs` | **33 / 33 pass** |
| groups (dev-api) | **10 / 10 pass** |
| `validate_check` | pass (all 6 areas; broken copies rejected) |
| `run-db-test` | **5 / 5 pass** |
| `app.check` | pass |
| `perf_verify` | 24 PASS, 2 FAIL. The 2 failures ("pin label shown" and "route focus fades and boldens runs") are known and fail on the old build too, so this is not a regression. |
| fresh `publish.py` build vs committed | identical |

ui.check doesn't catch M4 because Campiglio opens at 08:30, before the default start.

## 3. Random plans: 24 per area, 120 in all

**How they were made.** `rand.mjs` runs in the page via `window.__dayplan.plan`. The generator is seeded from `slug.length*7919+13`, so the same seed makes the same plans. Each plan randomises:

- all 4 levels and all 5 day types
- me or a group (with a lowest level)
- start at a lift, town, hut or top
- start and finish times
- lunch type and time
- likes, a must-do, and breaks
- off-piste ticked or not

About half the plans also had about 10 % of lifts and 5 % of runs closed by live status, some closing mid-day.

**What `analyze.mjs` checks, with my own code:**
- level on every vertex
- closed lifts and runs
- boarding before the first ride or after the last ride minus 30 minutes
- graph continuity
- time continuity
- totals
- lunch window
- the off-piste gate
- the group note
- lap counts
- whether the card text matches its steps

| Area | Hard violations | Skiing plans by level (B/I/A/AP) | Planning time (median/max) | Soft findings |
|---|---|---|---|---|
| Campiglio Dolomiti | **0** | 4/7 · 7/8 · 6/6 · 3/3 | 9 / 37 ms | 29 lift steps not on a card, 6 lift ridden > 8×, 4 card text, 2 day ends before lunch, 1 day-type order |
| Livigno | **0** | 6/8 · 4/5 · 6/6 · 5/5 | 12 / 28 ms | 28 lift steps not on a card, 3 lunch outside −30/+25 min, 7 card text, 1 day ends before lunch, 1 lap cap, 8 day-type order |
| Ski Arlberg | **0** | **0/7** · 6/6 · 6/6 · 5/5 | 16 / 53 ms | 14 lift steps not on a card, 17 card text, 1 day ends before lunch, 1 lap cap, 2 day-type order |
| Les 3 Vallées | **0** | 5/8 · 5/5 · 5/5 · 6/6 | 60 / 213 ms | 28 lift steps not on a card, 16 card text, 4 lap cap, 1 unconfirmed hut hours not flagged, 2 lift ridden > 8×, 5 day-type order |
| Tignes – Val d'Isère | **0** | 5/7 · 5/6 · 5/5 · 6/6 | 21 / 49 ms | 17 lift steps not on a card, 18 card text, 1 day ends before lunch, 3 lap cap, 4 day-type order |

Notes:
- "Hard" means a broken safety or obey rule: level, closures, lift hours, totals, off-piste without a bulletin. There were none.
- A plan with no skiing always said why. The plain causes are the beginner terrain here, a finish that can't be reached at the level, or closures. In Arlberg, beginners never get a skiing plan. This is a known gap: the owner's GLO-30 rule leaves almost no beginner runs.
- Active minutes for skiing plans ranged widely, as low as 14–38 min. See M5.

## 4. Must-fix

### M1 (§7): a kept plan shows off-piste ideas after the bulletin goes to danger 4 or disappears
`dayplan_ui.js` `offHTML(p)` renders the stored `p.offPiste` without asking `Conditions.state()` again.

Repro:
1. Livigno, profile `advanced_plus`, localStorage `urc_ap_accept_v1=1`, open `?dev=1&cond=livigno-calm`.
2. Plan my day, defaults, tick off-piste ideas. You get 8 ideas with the danger-2 bulletin.
3. Reload with `&cond=livigno-high` (danger 4, `allowOffPiste` false), or with no `cond` (no bulletin), and open Plan my day.

Result: "Off-piste ideas" with the old danger-2 bulletin is still shown (C-V-16-offpiste-kept-plan-danger-4.jpg, C-V-16-offpiste-kept-plan-no-bulletin.jpg).

Expected: no off-piste content. Show "No current avalanche bulletin" at danger 4–5 or when there is no bulletin, or the level-3 order if it changed to 3.

### M2 (§7): a plan for another day uses today's bulletin
Repro:
1. Same setup as M1, with `cond=livigno-calm`.
2. On the Day screen pick today + 4 (2027-01-24).

Result: the off-piste screen is offered, and 8 ideas from today's bulletin are shown as if they were for the 24th (C-V-15-offpiste-later-day.jpg).

Cause: `toAnswers` / `ctx` call `Conditions.state()` for "now", not for the plan's day.

Expected: for a day the bulletin doesn't cover, offer no off-piste screen and show no ideas, and say why ("No avalanche bulletin for that day yet").

### M3 (§7 "First time someone picks Advanced Plus: a screen they must accept"): the planner's level screen skips it
Repro:
1. Ski Arlberg, profile `advanced`, no `urc_ap_accept_v1`.
2. Plan my day, pick level **Advanced Plus**, day type Explore, defaults.

Result: no rules screen. The plan includes 4 marked ski-route steps (155 Seekopf Run, 139 Ochsenboden, 211 Schlosskopf), labelled "Ski route · marked, not groomed" (C-V-19-arlberg-ap-without-rules.jpg). The off-piste ideas themselves stay hidden, which is correct.

Expected: picking Advanced Plus in the planner shows the same must-accept screen as the profile, before ski routes are planned. If it is declined, the plan is Advanced.

### M4 (§2C Start day): first cue "In NaN metres", and guidance never engages when the plan starts with a wait
Cause: in `dayplan_ui.js` `navLegs`, the first leg gets `from: cur.from`, which is a **step index** (here `1`). `nav.js:51` reads `L.from` as `{x,z}`, so `P[0]` has undefined coordinates and `cum` is NaN.

Repro:
1. Les 3 Vallées, profile beginner.
2. Plan my day with defaults: start Cairn 09:00, and Cairn opens later, so step 0 is "Wait for Cairn".
3. Tap Start day.

Result: "Directions on. In NaN metres, take the Cairn gondola". The bar stays on "waiting for GPS on the plan" whatever position is sent (C-V-09-l3v-beginner-reroute.jpg; `nan.mjs` reproduces it headless).

Reach: every plan whose first step is a wait. In my random plans that was 10/24 in Les 3 Vallées, 7/24 Tignes, 3/24 Livigno and 1/24 Arlberg.

Fix direction: pass coordinates (the step's start vertex) or leave `from` out. Add a ui.check case starting before the first ride.

### M5 (§2C day types, proposed must-fix): days collapse with a false "X terrain here is small"
When the greedy loop can't finish, backtracking (`dayplan.js:298`, `while(stack.length&&…){st=stack.pop();…}`) can pop almost the whole day. The plan then ends mid-morning, often with no lunch and no lunch warning, and blames the terrain.

- **Les 3 Vallées:** Advanced, Classic, start bottom of Mont de la Chambre (lift 19), 09:00–16:30, hut lunch 12:30, with the les-3-vallees-normal weather profile.
  - Result: 104 min active, ends 10:55, no lunch, "Advanced terrain here is small".
  - The same inputs without weather give 308 min.
- **Ski Arlberg:** Advanced, Classic, start Übungslift Flühen (Lech), finish = start.
  - Result: 4 laps, 28 min, ends 09:29, "Advanced terrain here is small". Rüfikopf and Schlegelkopf are 210–260 m away.
  - The finish can be reached only through that one lift.
- **Random plans** where the day ends before lunch with no lunch line: Campiglio i=12 and i=20, Livigno i=11, Arlberg i=17, Tignes i=1.
  - Example, Arlberg i=17: Intermediate, Explore, start and finish lift 76, 10:00–16:30, hut lunch 13:30. Result: 28 min active, "Intermediate terrain here is small".
- **Classic scan** (`scan.mjs`, many start lifts) found active < 200 min in:
  - Campiglio 6/46
  - Livigno 9/39
  - Arlberg 4/36
  - Tignes 15/39

  Some of these come from the owner's level rule. Many are this collapse.
- **Day-type order** (same inputs, Chill ≤ Classic ≤ Big by active time) broke in:
  - Campiglio 1/11
  - Livigno 8/12
  - Arlberg 2/9
  - Les 3 Vallées 5/12
  - Tignes 4/12

  Usually it was Classic or Big collapsing.

I list this as must-fix because the §2C day types are not met when Classic is 28 min. The Lead may grade it should-fix if the owner accepts it for this release.

## 5. Should-fix

- **S1 Ride cards drop the main run.** The card text takes the first 3 runs touched (`runsTxt.slice(0,3)`), so short link runs push out the run actually skied.
  - Campiglio: "Take Doss della Pesa chairlift, ski 20 Doss della Pesa → Orso Bruno, Doss della Pesa → 22 Sghirlat, 10 min". 23 Panciana (6 min) is missing.
  - Les 3 Vallées: "Take Olympic chairlift, ski Roc De Fer → Face → Gelinotte". Raffort (8 min) is missing.
  - Share of loop cards missing a run skied for ≥ 1 min: Campiglio 18 %, Livigno 6 %, Arlberg 8 %, Les 3 Vallées 16 %, Tignes 14 %.
  - Fix direction: rank by minutes skied.
- **S2 Lunch far from the chosen time on short days.** Campiglio random i=1 (Intermediate, Chill, start lift 8, 08:30–14:30, hut 12:15, with closures) has lunch at 10:39 for 90 min, then a break. i=4 has lunch at 10:28 against a chosen 12:00.
- **S3 A zone move that is a lap in disguise.** Same plan i=1: "Take Pinzolo - Prà Rodont down to the intermediate slopes at the bottom of Pinzolo - Prà Rodont", then straight back up.
  - Fossadei ridden 10 times (a 7th lap of one loop), with extra rides not on a card on the way to lunch or home.
  - Tignes, Bollin, beginner: 7 runs down the same loop.
- **S4 Heavy walking.** Les 3 Vallées, beginner, defaults from Cairn: 29 min skiing, 42 min lifts, **121 min walking** ("Go to the bottom of Cairn", 14–16 min, again and again). Livigno: ≥ 60 walking minutes in 13 of 21 plans. Tignes beginner: up to 127 min walking.
- **S5 Lift steps not on any card**, shown as plain step rows: 14–29 per area over 24 plans, mostly transfers and rides home.
- **S6 Finish step at an unreachable finish.** When the finish can't be reached at the level, the last step is placed there with no route. It is warned, but it looks like a leg.
- **S7 Save on a plan with no skiing** says "Saved … 0 ski blocks". It should say there is nothing to save, or save only the lunch.
- **S8 "Book ahead" with no phone.** Rifugio Spolverino has no phone and "Hours not published" (so it shows check hours), yet shows Book ahead.
- **S9 1–1.5 min time gap before lunch.** The walk to the hut isn't shown as a step.
- **S10 The "shorter day" message blames the terrain** when the cause is lift hours, closures or an unreachable finish. See the 13:00-closure plans and M5.
- **S11 Unconfirmed hut hours not flagged.** Les 3 Vallées random i=5 has lunch at Bagatelle Courchevel, whose 2026/27 dates are not yet published, without the "check hours" flag.

## 6. Spot-checked facts (10+), all match the data

| Fact | Planner shows | Data |
|---|---|---|
| Campiglio, Malghette last ride | 16:30 | `lifts_official.json` 16:30 ✅ |
| Livigno, Carosello 3000 I last ride | 17:00 | 17:00 ✅ |
| Arlberg, Bergbahn Lech-Oberlech | 01:00 | official evening hours ✅ |
| Tignes, Tommeuses | 16:30 | the more conservative of two published ranges ✅ |
| Les 3 Vallées, Olympe 3 | 17:30 | 17:30 ✅ |
| Campiglio, run 9 Delle Rocce | red | red ✅ |
| Campiglio, 18 Skiweg Malghet Aut | ski path | `k:'S'`, pitch50 16.2 ✅ |
| Arlberg, 200 Kriegeralpe-Oberlech-Lech | blue | blue ✅ |
| Livigno, Rifugio Costaccia | +39 0342 997264, daily 08:00–17:00 | same ✅ |
| Les 3 Vallées, La Casserole | hours not published → check hours | same ✅ |
| Tignes, Trifollet | 11 Dec–23 Apr 09:00–16:30, +33 4 79 41 96 99 | same ✅ |
| Arlberg, Rud-Alpe | name, hours | same ✅ |
| Step temperatures | per step | equal to `WxPoint.at` (200/200) ✅ |

## 7. Worth the owner's attention (fine, or not this workstream's bug)

- **Arlberg beginners get no plan.** This follows from the owner's GLO-30 decision and is said plainly in the plan. The owner may want to look at the beginner margin there.
- **Beginners pushed off-route onto steep ground often get no re-route.** When no beginner-safe way exists from that spot, the app gives no new directions. That is safe but silent, and a "take the lift down / ask lift staff" line would help.
- **nav.js fallback.** `navReroute` falls back to `route(..., ignoreClose=true, ...)` when nothing open is found. This is older behaviour, not new in C, but it can route through a closed lift in that fallback.
- Owner questions 1–8 in `C/STATUS.md` are still open.

## 8. Screenshots (390×844, `docs/next-update/screens/`)

| File | Shows |
|---|---|
| C-V-01 | Campiglio, first question ("who") |
| C-V-02 | Campiglio plan |
| C-V-03 | Card focus on the map |
| C-V-04 | Start day |
| C-V-05 | 35 min behind: re-plan offer |
| C-V-06 | Zeledria closed: re-plan offer |
| C-V-07 | Saved to the group |
| C-V-08 | Offline |
| C-V-09-* | Beginner forced off-route in Campiglio, Livigno, Tignes and Les 3 Vallées (the Les 3 Vallées one is M4) |
| C-V-10 | Livigno group |
| C-V-11 | Livigno, not signed in |
| C-V-12, C-V-13 | Tignes Advanced plan and map |
| C-V-14 | Off-piste ideas, danger 2 |
| C-V-15 | Off-piste on a later day (M2) |
| C-V-16-* | Kept plan at danger 4 / no bulletin (M1) |
| C-V-17 | Danger 3 order |
| C-V-18 | Danger 4 hidden |
| C-V-19 | Advanced Plus without the rules screen (M3) |
