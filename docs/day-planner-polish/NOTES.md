# Day planner polish pass (09/12/2026), first version

Branch `claude/project-thread-lz9wa4`. Not published: `publish.py` was not run, so the root `index.html` is unchanged.
Run `python3 source/pipeline/publish.py` at release to build the page with these changes.

## What changed

1. **Silent short days (VERIFY S12), fixed.** `plan._why` was written on the same line as a `//` comment in
   `planDay()`, so it never ran. `shortLine()` needs it, which means a calmer fallback (Classic or Big planned as Chill
   or Classic) never said why it was short. Fixed. The harness check is tighter now: any day that ends an hour or more
   early and is 20+ min under target has to say why. The old check only looked at days that ended 3 h early, so it missed
   L3V i=4 / i=8 and Tignes i=29.
2. **Shorter-day line minutes match the totals** (VERIFY R3-7 minor). `decorate()` now rewrites the line's
   "(X min of skiing, Y min on lifts)" with the plan's own totals.
3. **Practice laps for beginners in small zones** (owner question 8, **GUESS**). This applies when a beginner's loops
   are all at their lap cap and there is no richer zone to move to. Before, the day just ended (Campiglio Bamby: 4 laps,
   over by 09:28). Now the planner adds a 20-min rest, then another session of 4 laps, up to 2 extra sessions.
   - **Caps on the repeats:** never more than 12 laps of one loop, or 14 rides of one lift. Practice laps also keep lift
     time 2 points under the 70% beginner lift share.
   - Practice laps only happen when the day would otherwise be short, and only for Beginner.
   - The plan says so: "Bamby is the only beginner loop near you that comes back to a lift, so the plan does practice laps …".
   - `plan.laps.practice` gives the number of sessions used.
4. **"Why this day is shorter" box.** The plan view now shows the shorter-day line (or the practice-laps line) in its own
   box above the totals, instead of as one more orange warning.
5. **Back-to-back laps of the same loop are one card** ("Take Bamby chairlift, ski 34 Bamby, 4 laps, 28 min" and
   "Then the same lap 3 more times"). This is display only: `plan.cards` is unchanged.

**Tried and dropped:** a tighter lift cap in small zones (6 rides, and no +2 for a lift with one way down). It cut Arlberg
Intermediate days badly (Übungshangbahn and Babylift Zürs went from 226 to 64 min), so it is not in this version.

## Effect (five-area harness, 48 random plans per area, seed as in the test)

| Area | Change |
|---|---|
| Campiglio | Beginner default (Bamby) 27 → 80 min, ends 12:46 after lunch, not 09:28. Grual 37 → 115 min. 9 beginner plans 27–54 → 80–115 min. |
| Tignes | 9 beginner plans changed. Most are longer (Replat-type days 27 → 75 min). One got shorter: i=36, 129 → 101 min. |
| Les 3 Vallées | 4 plans longer (e.g. 122 → 219 min). i=4 is now told why it is short. |
| Livigno | 2 plans 25–39 → 76–89 min. |
| Arlberg | No change. Beginners still get no plan (known gap). |

Intermediate, Advanced and Advanced Plus plans are unchanged, apart from S12 lines being added.
Tests: `node --test tests/dayplan/areas.test.mjs` (6/6) and `tests/dayplan/dayplan.test.mjs` (29/29) both pass.
`ui.check.mjs` was not run: it needs the local trip API harness (Postgres).

## Open owner questions (from `docs/next-update/C/STATUS.md`, still open)

1. Should the GLO-30 5-point margin apply to the intermediate limit too? Arlberg intermediate runs would drop from 27% to 17%.
2. Arlberg beginners: say "no beginner day here", or allow the Gampen run with a lift down?
3. Progress days for intermediates only, with a note for beginners?
4. Does "Classic ~4–5 h" mean skiing + lifts, with walks not counted? That is how it works now.
5. "Book ahead" shows only for huts with a phone number (heuristic). Is that OK?
6. Saving a plan twice: add new items (now), or replace that day's earlier plan items?
7. Re-plan offer at 20+ min behind for every day type, or later for Chill?
8. Variety caps: 6 laps of one loop (4/3 for very short loops), 60 min of walking, 70% beginner lift share. Are these right?
   This version adds practice laps for beginners in small zones (above). Keep them, change the numbers, or drop them?
9. Walking: should it also stay under the skiing time? And when Classic comes out shorter than Chill, show the Chill plan
   (now) or Classic's own plan with a note?

Related: the handback's "short beginner days" question. Under the steepest-50 m rule, a single steep stretch rules out a
whole run. Should beginners be allowed blues with one short steeper stretch, with a "steep section" warning? This version
does not change the level rule.
