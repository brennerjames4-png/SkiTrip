# Day Planner (workstream C): Verifier report

## Re-check round 3 (668aa1e, 3 Dec 2026)

**Result: PASS. There are no must-fix items.** All of the following were checked by trying them:

- M6 is fixed. The Les 3 Vallées Beginner default went from 9 min to 145 min.
- The 4 regressed starts are back to 200–237 min.
- M1–M5 still hold.
- S13, S14, S15 and S16 are fixed. S10b is fixed for the reported cases.
- No default path in the five areas got worse than at 42b9156.
- The new default start (the nearest lift on the main terrain) never led to a harder run.

Two should-fix items remain:
- S12 is only partly fixed.
- A new owner question, S17: the L3V Beginner default now walks 1 h 45.

How I checked:
- **Checked:** `next/day-planner` at 668aa1e (4a51f76 + 668aa1e). Same method as before: my own level rule from `run_facts.json`, the clock fixed at 2027-01-20 with the normal weather fixtures, and the UI on `tests/groups/dev-api.sh` at 390×844.
  - Live-mode tests use the `*.github.io` host routed to a static server.
  - Scripts are in the session scratchpad `verifier-c/r3/`: `suites.sh`, `rand3.mjs` + `analyze3.mjs`, `starts_old.mjs` (writes `starts3.json`), `multi.mjs` + `cases3.json`, and `ui-v3.mjs` (sections A–G).
- **Ports:**
  - 8765 and 8782 were held by servers from other checkouts. So `chip.check` and `app.check` ran from a temporary `git archive HEAD` copy in the scratchpad: `chip.check` on `[::1]:8765` (so `cond.js` still sees port 8765), and `app.check` on 8881–8883.
  - The copy is deleted after this run.
- I changed no source, tests or data.

### R3-1. Suites (re-run by me at 668aa1e)

| Suite | Result |
|---|---|
| `node --test` (all `tests/**/*.test.mjs`) | **146 / 147**. The 1 failure is `tests/strava/server.test.mjs` ("Cannot find package 'pg'"), the same environment gap as rounds 1 and 2. |
| `tests/dayplan/ui.check.mjs`, run alone | **55 / 55** |
| weather chip check (copy, `[::1]:8765`) | pass |
| groups (`dev-api`) | 10 / 10 |
| `validate_check` + `run-db-test` | pass, 5 / 5 |
| `app.check` (copy, ports 8881–8883) | pass |
| `perf_verify` | 24 PASS + the same 2 known FAIL (pin label; route focus doesn't bolden runs) |

### R3-2. M6 and the regressed starts (my own numbers)

Each start is a Classic day, 09:00–16:00, hut lunch at 12:30, back to the start, Verifier weather.

| Area, level, start | 6180beb | adf297a | **668aa1e** |
|---|---|---|---|
| **L3V Beginner, all defaults (UI)** | Cairn 71 (121 min walking) | Cairn **9** | **Etoiles 145** (ski 49, walk 105), ends 14:15 (C-V3-05) |
| L3V Beginner, all defaults, 08:00 start (UI) | — | — | 144, starts with "Wait for Etoiles" |
| L3V Beginner, Cairn picked by hand | 71 | 9 | 18, with "More lifts at your level from here need long walks…" (cause given) |
| Livigno Int, Livigno Centro – Tagliede | 260 | 151 | **236** |
| Livigno Int, Campo Scuola | 222 | 142 | **213** |
| Livigno Int, Botarel | 225 | 129 | **237** |
| Arlberg Int, Albonabahn I | 187 | 107 | **200** |
| Arlberg Int, Übungslift Flühen (S10b) | 28 | 129 | **216** |
| Arlberg Int, all defaults (UI) | — | Trittalpbahn 76 | **Übungshangbahn 226** |

All 576 suggested starts (every start × Beginner, Intermediate and Advanced) against adf297a:
- No start loses more than 30 min.
- 7 starts gain more than 60 min.

Against min(the better of 6180beb and adf297a, 240), 3 starts lose more than 30 min. None of the 3 is new since adf297a:
- L3V Cairn: the 6180beb figure had 121 min of walking, so it doesn't count.
- Campiglio Int Fossadei – Malga Cioca: 127 / 79 / 64.
- Tignes Int Brévières: 217 / 166 / 166.

### R3-3. M1–M5 still hold (UI, `ui-v3` sections A–E: 49 / 49 checks pass, plus 2 / 2 in G)

- **M1:** a kept plan at danger 4 or with no bulletin loses its ideas, in the view and the kept copy (C-V3-01).
- **M2:** plans for today + 1 and today + 4 show "The avalanche bulletin covers today only." (C-V3-02).
- **M3:**
  - the rules screen appears (C-V3-03);
  - "Not now", a stored profile, stored answers and a group lowest of AP each plan Advanced with no U runs;
  - after accepting, AP Explore can include U runs.
- **M4:** Start day after a wait shows no NaN, engages on a fix, and gives no false "behind" (C-V3-04).
- **M5:**
  - L3V Advanced Mont de la Chambre: 302 min (Chill 215, Big 345).
  - Arlberg Advanced Flühen: 263 min (Chill 206, Big 317).
  - Chill ≤ Classic ≤ Big broke 0 times in 253 sets.
- **Off-piste gate B1–B8:** every attack still held, including:
  - live bulletin replaced by danger 4 (C-V3-07);
  - rules revoked in another tab (C-V3-06);
  - offline copy (today's or yesterday's);
  - the 60 s timer the next morning.
- **Start day:** passes on 6 plans in all areas. All legs are covered, and there is no NaN. The Arlberg village walk is C-V3-09.
- **Re-plan offer:** asks, never changes the plan by itself (C-V3-10):
  - 10 min behind: no offer;
  - 25 min behind: offer;
  - lunch and a lift closing behave as in round 2;
  - with no GPS: never an offer.
- **S7:** no Save button when there is nothing to save (C-V3-11).

### R3-4. Random plans: 150 + 103 default-start plans, all hard rules

- 30 random plans per area, with the same inputs as round 2: all levels, all day types, about 50 % with injected closures. Each also gets a Chill / Classic / Big set.
- New this round: every **default-start candidate** the UI can pick, planned once each with the day types rotated. A candidate is a main-terrain lift, the same zone ≥ ⅓ rule as the UI. That is 19–22 per area, 103 in all.

| Area | Plans (random + default) | Hard violations | Median / max ms, quiet run (single plan) | Max ms, a Chill / Classic / Big set |
|---|---|---|---|---|
| Campiglio | 30 + 19 | 0 | 10 / 208 | 183 |
| Livigno | 30 + 21 | 0 | 19 / 72 | 139 |
| Ski Arlberg | 30 + 21 | 0 (3 checker flags, see below) | 25 / 212 | 167 |
| Les 3 Vallées | 30 + 22 | 0 (3 checker flags) | 79 / 225 | 381 |
| Tignes – Val d'Isère | 30 + 20 | 0 (1 checker flag) | 29 / 218 | 342 |

None of the 253 plans broke any of these:
- the level rule;
- no closed lift used and no closed run skied;
- lift hours, with the 30 min spare;
- totals add up;
- lunch rules (S2, S8, S11);
- card rules (S1, S5);
- "End of plan" says where and how (S6);
- caps (S3) and walking ≤ max(30, active) (S4);
- day-type order (M5);
- **new:** "bring a packed lunch" always has a lunch stop (S13).

**S16 timing is fixed:**
- Single plans: max 225 ms in a quiet run. The overall median is 24 ms and p90 is 117 ms.
- Chill / Classic / Big sets: max 381 ms.
- Under full load (suites running alongside), the maxima are 359 / 625 ms, against 1378 / 1501 ms at adf297a.
- The second run produced identical plans (253 / 253).

The 8 checker flags are not real breaks:
- **2 false positives:** my off-map check sums the whole day. Each single walk is under 400 m: 2 × 212 m in Arlberg, and 3 × 261 m in L3V from Etoiles.
- **4 unlisted gaps of 58–75 s:** the rider reaches a lift a minute before it opens (09:10, 09:15 or 09:30) and the wait has no step. Arlberg Auenfeldjet, L3V Teppes × 2, Tignes Mont Blanc. A nit.
- **2 hidden moves of 24 m / 35 s:** between two runs at the bottom of Übungshangbahn in Zürs, there is no graph edge (Arlberg default candidates, Advanced Explore). A nit.

### R3-5. The new default start (nearest lift on the main terrain)

- **It never gives a harder run.**
  - The candidates are a subset of `liftsFor`, so each one already has a way down at the level that comes back.
  - The zone count only crosses runs at the level.
  - In 103 default-candidate plans and all 20 UI defaults, there were 0 level breaks by my rule. UI colours: Beginner G/B only; Intermediate never K or U; U only with AP and the rules accepted.
- **It is sensible for Intermediate and above.**
  - Every Intermediate+ default stays where it was or improves.
  - Main-terrain lists are 15–126 lifts. Small pockets drop out: for example, Campiglio Beginner keeps Bamby only, and Tignes Beginner keeps Bollin, Lavachet and Brévières.

UI defaults, all screens left at their defaults, by area (Beginner / Intermediate / Advanced / Advanced Plus):

| Area | 42b9156 | 668aa1e |
|---|---|---|
| Campiglio | 27 / 305 / 299 / – | 27 / 305 / 299 / 299 (unchanged; Bamby is small terrain) |
| Livigno | 112 / 230 / 210 / – | 112 / 230 / **253** / 253 |
| Ski Arlberg | 0 / 76 / 271 / – | 0 / **226** / 271 / 277 (no Beginner runs on GLO-30) |
| Les 3 Vallées | 9 / 310 / 306 / – | **145** / 310 / 306 / 306 |
| Tignes | 158 / 310 / 301 / – | **178** (now has a Packed lunch stop) / 310 / 301 / 301 |

- **No regression on any default path.**
- **For Beginners in L3V it works but is heavy on foot (S17):** see below.

### R3-6. S items

| Item | Status |
|---|---|
| S10b, misleading "Getting back" | ✅ for the reported cases. Arlberg Flühen is 216 min with no such line. Campiglio i=1 now gives the right cause ("Every loop has to end where … can still be reached"). The one "Getting back" line left (Campiglio i=11: AP Big, 10:30 start, finish elsewhere, 13:00 early closings) is plausible. |
| S12, silent short calmer days | ⚠️ **Partly fixed, see below** |
| S13, packed lunch | ✅ The Tignes Beginner default now has a "Packed lunch" stop at 12:04 and the line "bring a packed lunch (the plan stops for it at 12:04)" (C-V3-12). The random-plan check found 0 breaks. |
| S14, dev fixture label | ✅ On the live host with `?dev=1&cond=livigno-calm`: "TEST BULLETIN (dev fixture "livigno-calm"): not a real avalanche bulletin." appears on the off-piste question, on the plan and in the ideas box (C-V3-08). Without a fixture, no label anywhere. |
| S15, Campiglio Folgarida | ✅ Bamby is skied, with "None of the runs at your level near your start lead back to …" and an End of plan with how to get back. "No runs reachable" is no longer shown. |
| S16, timing | ✅ (R3-4) |

### R3-7. Should-fix (remaining)

**S12 (partly fixed): some calmer-fallback days are still silent about being short.** The builder's harness only checks days that end 3 h or more early, so these slip through:

| Case | Day type | Active | Ends | Early | What it says |
|---|---|---|---|---|---|
| L3V i=4 (Beginner, start lift 115, 09:00–16:30, quick lunch) | Classic | 145 min, against a 240 target | 14:16 | 133 min | Only the packed-lunch line (`calmer: true`, `short: null`) |
| L3V i=8 | Big | 145 min, against 330 | 14:01 | 118 min | No warnings at all |
| Tignes i=29 (group Intermediate Big, Datcha → L'Olympique) | Big | 160 min | 12:16 | 3 h 14 | Only "There is no way from your start to the bottom of L'Olympique … the plan ends at the bottom of Madeleine". It doesn't say why the day stops at 12:16. `short` is null, and Datcha is ridden 8 times. |

STATUS.md says these 3 cases now carry the shorter-day line. In my runs they don't.

**S17 (new, for the owner): the L3V Beginner default walks 1 h 45 against 49 min of skiing** (C-V3-05).
- The default is Etoiles, whose bottom "has no way out on the piste map at your level". The plan walks through the village 3 times, and one "Walk or skate" step lasts 30 min (09:14–09:44).
- It meets the rule (walking ≤ active time, 145 min), and it states its cause.
- But every L3V Beginner main-terrain candidate walks 73–105 min (Grangettes 148 min active / 73 walk, Belvédère 149 / 79, Praz 153 / 97, Etoiles 142 / 102).
- Owner question: is a day with more walking than skiing acceptable as the Beginner default? Or should the default prefer the least walking per minute of skiing?

**Minor:**
- The minutes in the shorter-day line sometimes differ from the totals. This is pre-existing (4 cases in round 2, 10 now).
  - Example: Campiglio i=11 says "30 min of skiing, 36 min on lifts", but the plan totals 59 and 106.
  - Example: L3V default says 47 / 91, against 49 / 97.
- The 1-minute unlisted waits for lift opening and the 24 m Zürs gap from R3-4.
- Small or isolated zones are unchanged (builders acknowledge these):
  - Campiglio: Bamby 27, Grual, Sghirlat;
  - Livigno: Easy Lift 25;
  - Tignes: Replat 27, plus Intermediate Céma, Montets and Pays Désert;
  - Arlberg Intermediate: Schafalplift, Salzbödenlift.

### R3-8. Screenshots (390×844, `docs/next-update/screens/`)

| File | Shows |
|---|---|
| C-V3-01 to C-V3-04 | M1–M4 still fixed |
| C-V3-05-l3v-beginner-default-plan.jpg | M6 fixed: the L3V Beginner default is 145 min; also S17 (walking 1 h 45) |
| C-V3-06 / C-V3-07 | Gate attacks B3 and B5 |
| C-V3-08-s14-test-bulletin-label.jpg | S14 label on the ideas box, on the live host |
| C-V3-09 / C-V3-10 | Start day with the Arlberg village walk; the re-plan offer |
| C-V3-11 | S7: no Save button |
| C-V3-12-s13-packed-lunch-stop.jpg | S13: the Packed lunch stop on the Tignes Beginner default |

---

## Re-check round 2 (adf297a, 3 Dec 2026)

**Result: FAIL, on one proposed must-fix (M6, Lead to grade).** M1–M5 are all fixed, and I re-checked each one by trying it. Every off-piste gate attack I tried held. Start day and the re-plan offer work. All S items pass, or pass with a small residual.

The one new must-fix is a regression. It is on the default path: in Les 3 Vallées, a beginner who accepts the defaults gets a 9-minute day (M6). If the Lead grades M6 as should-fix, the result is **PASS with should-fix items**.

- **Checked:** `next/day-planner` at adf297a. That is b4c0482 + 1cd7b0b (Builder C2) and adf297a (Builder C1).
- **Same method as round 1:**
  - My own code applies the owner's level rule from `run_facts.json`.
  - The clock is fixed at 2027-01-20, with the normal weather fixtures.
  - The UI runs on `tests/groups/dev-api.sh` (`?as=user-a`) at 390×844.
  - Live-mode tests use a `*.github.io` host routed to a plain static server, so the API URL keeps `?action=conditions`.
  - Throwaway scripts are in the session scratchpad `verifier-c/r2/`:
    - `suites.sh`
    - `rand2.mjs` and `analyze2.mjs`
    - `multi.mjs`
    - `starts.mjs` and `starts_old.mjs` (the same starts on the 6180beb bundle)
    - `ui-v2.mjs`, in sections A–F
    - `dbg-gh.mjs`
- **I changed no source, tests or data.** A fresh `assemble.py` + `publish.py` build is byte-identical to the committed files.

### R1. Suites (re-run by me at adf297a)

| Suite | Result |
|---|---|
| `node --test` (all `tests/**/*.test.mjs`) | 144 / 145. The 1 failure is `tests/strava/server.test.mjs`: "Cannot find package 'pg'". It needs `tests/strava/run-server-test.sh` and `npm install` in that folder. This is environment-related and pre-existing; round 1's 121 excluded it. The other 144 = round 1's 121 + 23 new, all pass. |
| weather chip check | pass |
| `tests/dayplan/ui.check.mjs` | 51 / 51 when run alone. Under parallel load it failed twice on "#shGrab not stable", a timing flake. |
| groups (`dev-api`) | 10 / 10 |
| `validate_check` | pass |
| `run-db-test` | 5 / 5 |
| `app.check` (remote areas) | pass |
| `perf_verify` | 24 PASS. 2 known FAIL, the same as round 1 and the old build: the pin label is hidden by a higher-priority label, and route focus fades but does not bolden runs. |

### R2. Must-fix from round 1: all fixed

| Item | Repro (round 1) | Now |
|---|---|---|
| **M1** kept plan keeps off-piste ideas after danger 4 or no bulletin | Livigno, AP plan with ideas → bulletin goes to danger 4 → reopen | ✅ Ideas are dropped from the view **and** from the kept copy, and a reason is shown. The same happens with no bulletin. (C-V2-01) |
| **M2** a plan for another day uses today's bulletin | Plan for today + 4 | ✅ For today + 1 and today + 4: no off-piste screen, no ideas, and the message "The avalanche bulletin covers today only." (C-V2-02) |
| **M3** Advanced Plus picked in the planner without the rules screen | Level screen → Advanced Plus | ✅ The rules screen is shown (C-V2-03). Each path to Advanced Plus without the rules is capped at Advanced, with no U runs: "Not now" on the rules screen; a stored profile; stored answers; a group whose lowest level is AP. After accepting, an AP Explore day includes U runs. |
| **M4** Start day says "In NaN metres" when the plan starts with a wait | Les 3 Vallées, plan starting with "Wait for …", then Start day | ✅ No NaN. Guidance engages on the first fix, and there is no false "behind". (C-V2-04) |
| **M5** days collapse ("terrain here is small") | L3V Advanced Classic from Mont de la Chambre; Arlberg Advanced Classic from Flühen | ✅ L3V: 302 min, ends 15:41 (Chill 215, Big 345). Arlberg: 253 min (Chill 206, Big 317). Chill ≤ Classic ≤ Big breaks 0 times in 150 random triples, against 20 of 56 in round 1. |

### R3. Off-piste gate attacks (`__dayplan.offGate`): all held

| # | Attack | Result |
|---|---|---|
| B1 | Fixture for **another area** (Livigno page, `cond=campiglio-dolomiti-calm`) | ✅ No ideas: "No current avalanche bulletin for this area." |
| B2 | **Other day**: page left open past the bulletin day (18:20, then the next morning) | ✅ Ideas dropped. The 60 s timer alone drops them, with no reload. |
| B3 | **Rules revoked**, in another tab and in the same tab | ✅ Another tab: the AP plan is removed from the view and the kept copy, with a message (C-V2-06). Same tab: removed at the next visibility re-check. Re-accepting gives ideas again. |
| B4 | **Level lowered** to Advanced in the profile | ✅ Ideas dropped at once. The plan stays, with no off-piste. |
| B5 | **Bulletin replaced**, live mode, no reload | ✅ Danger 4: ideas dropped (C-V2-07). A newer bulletin at danger 2: ideas dropped, with "make a new plan". |
| B6 | **Offline copy** (`urc_cond:<slug>`) | ✅ Today's saved brief: ideas allowed and dated. Yesterday's saved brief: stale, so no ideas and no off-piste screen. |
| B7 | **Dev params** | ✅ `?cond=` without `dev=1`: no fixture. ⚠️ `?dev=1&cond=livigno-calm` on the **live host** still works (S14). |
| B8 | Kept plan from the **old build** (no `offFrom`) | ✅ Ideas not shown ("bulletin has changed"). |

### R4. Start day and the re-plan offer

- **Start day: PASS** on 6 plans across all 5 areas. The plans included:
  - a wait at the start;
  - breaks;
  - lunch with hut walks;
  - buses;
  - the Arlberg off-network village walk (C-V2-09).

  What I checked:
  - every movement step is covered by legs, in order;
  - legs split at each wait, lunch, break, finish and `offNet` walk;
  - there is no NaN anywhere;
  - a simulated rider who followed the route got no off-route events and reached the end.

  Minor observations:
  - In Arlberg the village walk itself is not guided: the first cue starts at Rüfikopfbahn II.
  - In Livigno there is an 80 m jump between legs around lunch.
- **Re-plan offer: PASS. It always asks and never changes the plan by itself.**

  | Situation | Result |
  |---|---|
  | 10 min behind | no offer |
  | 25 min behind | offer shown, plan unchanged (C-V2-10) |
  | "Keep my plan" | quiets the offer |
  | Halfway through lunch at the hut, after riding there | no offer |
  | 25 min past the end of lunch | offer |
  | A lift later in the plan closes live | offer. "Re-plan" avoids that lift and directions continue. |
  | No GPS (clock only, during a break, lunch, lift or run) | never an offer |

  Minor: if the GPS jumps forward it can snap to an earlier pass of the same spot and over-state "behind". In one test that gave "126 min behind". It is only an offer.

### R5. Random plans: 30 per area, 150 in all

The first 24 per area use the same inputs as round 1. Each case also plans a Chill / Classic / Big triple, and about 10 % of lifts and 5 % of runs are closed at random.

| Area | Plans | Hard violations | Median active (min) | Median / max plan time (ms) |
|---|---|---|---|---|
| Campiglio Dolomiti | 30 | 0 | 129 | 13 / 1378 |
| Livigno | 30 | 0 | 154 | 27 / 312 |
| Ski Arlberg | 30 | 0 (1 flag, see note) | 203 | 51 / 630 |
| Les 3 Vallées | 30 | 0 | 205 | 217 / 504 |
| Tignes – Val d'Isère | 30 | 0 | 165 | 57 / 805 |

Note on the Arlberg flag: an off-map walk of 424 m. It is a walk there and back of about 212 m each way, so it is a false positive against the 400 m cap.

None of the 150 plans broke any of these:
- the level rule;
- no closed lift used and no closed run skied;
- no boarding outside lift hours or later than 30 min before the last ride;
- totals add up;
- time continuity (S9);
- every run skied for 1 min or more is named on a card (S1);
- every lift ride is on a card (S5);
- "End of plan" always says where and how (S6);
- no "book ahead" without a phone (S8);
- unpublished hours always say "check hours" (S11);
- no move to a zone and straight back up (S3);
- no lift more than 8 times and no loop more than 6 times;
- lunch more than 45 min from the chosen time always gives a reason (S2);
- walking never over max(30 min, active time) (S4);
- Chill ≤ Classic ≤ Big held in all 150 triples (M5).

On the 120 inputs that are the same as round 1:
- plans with walking over skiing and over 30 min fell from 27 to 9;
- the longest walk fell from 141 to 82 min;
- plans that end more than 60 min early and under target fell from 25 to 22;
- median active time rose in every area.

Arlberg beginner: 9 cases with no skiing ("No runs at Beginner level…"). This is the owner's rule on GLO-30 data, not a planner bug.

### R6. S items from round 1

| Item | Status |
|---|---|
| S1 card text drops runs | ✅ No run of 1 min or more is missing. Runs under 1 min are still left off some cards, as the builders say. |
| S2 lunch far from the chosen time | ✅ More than 45 min off always gives a reason. |
| S3 zone ping-pong / laps | ✅ No move straight back up, and no lift more than 8 times. Some short loops are still lapped 6–8 times (see S12, Tignes i=29). |
| S4 walking | ✅ Never over max(30, active). In 4 plans walking passes 60 min once hut walks are counted, and walk > ski in 11 of 150. |
| S5 lift rides on cards | ✅ |
| S6 "End of plan" | ✅ Always has where and how. |
| S7 Save | ✅ No Save with nothing to save (Arlberg beginner, C-V2-11). A Campiglio save says "Saved to URC Campiglio 2026/27: 2 ski blocks and lunch, on Wed 20 Jan." |
| S8 book ahead | ✅ Spolverino: no "book ahead", and "check hours" shown. |
| S9 time continuity | ✅ |
| S10 early-close / short-day reasons | ⚠️ Mostly: "The lifts here stop early today (last rides by 13:00…)" is right in L3V and Campiglio. The residual is in S10b below. |
| S11 unpublished hours | ✅ |

### R7. New findings

#### M6 (proposed must-fix, regression): L3V beginner default plan is a 9-minute day

1. Open Les 3 Vallées.
2. Set the profile to Beginner.
3. Tap Plan my day and accept every default. The default start is Cairn.

The plan is "Wait for Cairn", one ride, 4 min of skiing and 14 min of walking, ending at 09:38. The message is "The other lifts here need more walking than a day allows…" (C-V2-05). At 6180beb the same default start gave 71 min of active time.

This is what a first-time user of that area sees. Other default starts through the UI:

| Area, level | Default start | Result |
|---|---|---|
| Campiglio, Beginner | Bamby | 27 min, ends 09:28 (unchanged from round 1) |
| Arlberg, Intermediate | Trittalpbahn | 76 min, ends 10:16, "Intermediate terrain here is small" |
| Livigno, Beginner | — | 112 min |
| Tignes, Beginner | Bollin | 157 min, ends 14:22, no lunch, 82 min of bus |
| Intermediate and Advanced elsewhere | — | 210–310 min |

Other regressions of more than 60 min for the same start (`starts.json` vs `starts_old.json`):

| Area, level | Start | Before → now (min) |
|---|---|---|
| Livigno, Intermediate | Livigno Centro – Tagliede | 260 → 151 |
| Livigno, Intermediate | Campo Scuola | 222 → 142 |
| Livigno, Intermediate | Botarel | 225 → 129 |
| Arlberg, Intermediate | Albonabahn I | 187 → 107 |

29 starts improved by more than 60 min.

Suggested fix: when the default start leads to a dead end, pick a start that reaches the level's main terrain. Or keep the round-1 laps when the walking cap would leave less than about an hour.

#### Should-fix (new or remaining)

- **S12 (new): the calmer fallback gives silent short days.** When a Classic or Big day falls short, the planner returns the calmer plan. Some of those still end hours early with no shorter-day line:
  - L3V i=4, Beginner Classic: 145 min, ends 13:46, 163 min under target.
  - L3V i=8.
  - Tignes i=4.
  - Tignes i=29, group Intermediate Big, Datcha → L'Olympique: ends 12:16, just after a packed lunch. End of plan is at Madeleine, and Datcha is ridden 8 times.
  - The Tignes Beginner default (Bollin).

  Fix: when `plan.calmerPlan` is set and the plan is still well under target, say why, the way `plan.short` does.
- **S10b: "Getting back … limits this day" is misleading on plans that end 92–272 min early,** when the real limit is small terrain.
  - Arlberg Intermediate Classic / Explore from Flühen: 129 min, ends 13:47 / 14:58. Lunch at Oberlech, 6 laps of Albona, 52 min of bus.
  - Campiglio i=1: 7 laps of Fossadei, ends 09:58.
- **S13 (new): "No hut open at lunchtime … bring a packed lunch" is shown but no lunch stop is planned.** Seen on the Tignes Bollin default and L3V i=4.
- **S15: wrong "no runs reachable" message for Campiglio Beginner from the bottom of Folgarida.** With the finish = start, or the finish at Daolasa 2, the plan has 0 min of skiing. The message says "No runs at Beginner level can be reached from your start… Runs at this level are in: Folgarida, Pinzolo". That is false: Bamby is reachable by the gondola, and round 1 planned Bamby laps. Folgarida bottom is not a suggested start.
- **S16: planning time grew.**
  - Random plans: median 40 ms, p90 287 ms, max 1378 ms (Campiglio i=11, AP Big).
  - Triples: up to 1501 ms (a Tignes Big day).
  - L3V median 228 ms; its slowest starts take up to 748 ms.
  - Round 1's max was 213 ms.

  These are desktop times. Worth checking on a phone.
- **S14: the dev fixture works on the live host.** `?dev=1&cond=livigno-calm` on the github.io host shows 8 off-piste ideas from a 2026-03-09 fixture bulletin on 2027-01-20 (C-V2-08). The planner shows no dev label, only the issue date. It needs a hand-typed URL, so the risk is low. Gate fixtures to local hosts, or label them in the planner.
- **Remaining (builders acknowledge these):** small or isolated zones still give short days:
  - Campiglio: Bamby, Grual and Sghirlat;
  - Tignes: Replat;
  - Livigno: Easy Lift.

### R8. Screenshots (390×844, `docs/next-update/screens/`)

| File | Shows |
|---|---|
| C-V2-01-m1-kept-plan-danger4.jpg | M1: kept plan at danger 4, ideas gone with the reason |
| C-V2-02-m2-other-day.jpg | M2: a plan for another day, "bulletin covers today only" |
| C-V2-03-m3-rules-in-planner.jpg | M3: rules screen when Advanced Plus is picked in the planner |
| C-V2-04-m4-start-day-after-wait.jpg | M4: Start day after a wait, no NaN |
| C-V2-05-l3v-beginner-default-plan.jpg | M6: L3V Beginner default, 9-minute day |
| C-V2-06-rules-revoked-other-tab.jpg | B3: rules revoked in another tab, AP plan removed |
| C-V2-07-live-bulletin-replaced-danger4.jpg | B5: live bulletin replaced by danger 4, ideas dropped |
| C-V2-08-dev-fixture-on-live-host.jpg | S14: dev fixture ideas on the live host |
| C-V2-09-start-day-arlberg-village-walk.jpg | Start day with the Arlberg village walk |
| C-V2-10-behind-offer.jpg | Re-plan offer at 25 min behind |
| C-V2-11-s7-no-save.jpg | S7: no Save with nothing to save |

---

## Round 1 (4121e93)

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

### 1. §2C checklist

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

### 2. Suite counts (all at 4121e93)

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

### 3. Random plans: 24 per area, 120 in all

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

### 4. Must-fix

#### M1 (§7): a kept plan shows off-piste ideas after the bulletin goes to danger 4 or disappears
`dayplan_ui.js` `offHTML(p)` renders the stored `p.offPiste` without asking `Conditions.state()` again.

Repro:
1. Livigno, profile `advanced_plus`, localStorage `urc_ap_accept_v1=1`, open `?dev=1&cond=livigno-calm`.
2. Plan my day, defaults, tick off-piste ideas. You get 8 ideas with the danger-2 bulletin.
3. Reload with `&cond=livigno-high` (danger 4, `allowOffPiste` false), or with no `cond` (no bulletin), and open Plan my day.

Result: "Off-piste ideas" with the old danger-2 bulletin is still shown (C-V-16-offpiste-kept-plan-danger-4.jpg, C-V-16-offpiste-kept-plan-no-bulletin.jpg).

Expected: no off-piste content. Show "No current avalanche bulletin" at danger 4–5 or when there is no bulletin, or the level-3 order if it changed to 3.

#### M2 (§7): a plan for another day uses today's bulletin
Repro:
1. Same setup as M1, with `cond=livigno-calm`.
2. On the Day screen pick today + 4 (2027-01-24).

Result: the off-piste screen is offered, and 8 ideas from today's bulletin are shown as if they were for the 24th (C-V-15-offpiste-later-day.jpg).

Cause: `toAnswers` / `ctx` call `Conditions.state()` for "now", not for the plan's day.

Expected: for a day the bulletin doesn't cover, offer no off-piste screen and show no ideas, and say why ("No avalanche bulletin for that day yet").

#### M3 (§7 "First time someone picks Advanced Plus: a screen they must accept"): the planner's level screen skips it
Repro:
1. Ski Arlberg, profile `advanced`, no `urc_ap_accept_v1`.
2. Plan my day, pick level **Advanced Plus**, day type Explore, defaults.

Result: no rules screen. The plan includes 4 marked ski-route steps (155 Seekopf Run, 139 Ochsenboden, 211 Schlosskopf), labelled "Ski route · marked, not groomed" (C-V-19-arlberg-ap-without-rules.jpg). The off-piste ideas themselves stay hidden, which is correct.

Expected: picking Advanced Plus in the planner shows the same must-accept screen as the profile, before ski routes are planned. If it is declined, the plan is Advanced.

#### M4 (§2C Start day): first cue "In NaN metres", and guidance never engages when the plan starts with a wait
Cause: in `dayplan_ui.js` `navLegs`, the first leg gets `from: cur.from`, which is a **step index** (here `1`). `nav.js:51` reads `L.from` as `{x,z}`, so `P[0]` has undefined coordinates and `cum` is NaN.

Repro:
1. Les 3 Vallées, profile beginner.
2. Plan my day with defaults: start Cairn 09:00, and Cairn opens later, so step 0 is "Wait for Cairn".
3. Tap Start day.

Result: "Directions on. In NaN metres, take the Cairn gondola". The bar stays on "waiting for GPS on the plan" whatever position is sent (C-V-09-l3v-beginner-reroute.jpg; `nan.mjs` reproduces it headless).

Reach: every plan whose first step is a wait. In my random plans that was 10/24 in Les 3 Vallées, 7/24 Tignes, 3/24 Livigno and 1/24 Arlberg.

Fix direction: pass coordinates (the step's start vertex) or leave `from` out. Add a ui.check case starting before the first ride.

#### M5 (§2C day types, proposed must-fix): days collapse with a false "X terrain here is small"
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

### 5. Should-fix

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

### 6. Spot-checked facts (10+), all match the data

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

### 7. Worth the owner's attention (fine, or not this workstream's bug)

- **Arlberg beginners get no plan.** This follows from the owner's GLO-30 decision and is said plainly in the plan. The owner may want to look at the beginner margin there.
- **Beginners pushed off-route onto steep ground often get no re-route.** When no beginner-safe way exists from that spot, the app gives no new directions. That is safe but silent, and a "take the lift down / ask lift staff" line would help.
- **nav.js fallback.** `navReroute` falls back to `route(..., ignoreClose=true, ...)` when nothing open is found. This is older behaviour, not new in C, but it can route through a closed lift in that fallback.
- Owner questions 1–8 in `C/STATUS.md` are still open.

### 8. Screenshots (390×844, `docs/next-update/screens/`)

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
