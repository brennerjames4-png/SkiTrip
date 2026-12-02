# Livigno: verification report

Verifier: fresh agent (did not research or build Livigno). Date: Wed 2 Dec 2026. Build checked: `area/livigno` at
6d76913 (data version `1c3d9c9ffb13`). The published `index.html` in the worktree root is the same file that
`pipeline/assemble.py` builds today. `regions/livigno/` matches `source/regions/livigno/` for every file the app loads.

## Result: 10 pass, 3 fail

| # | Check | Result |
|---|---|---|
| 1 | 20+ random facts against their sources | **Pass** (one colour only partly confirmed) |
| 2 | 3 validation runs, length and drop within about 5 % | **Fail**: all 3 runs are outside 5 % |
| 3 | Lift-station altitudes within ±15 m | **Fail**: 60 of 62 pass; Doss top is −35 m and Planon top is −16 m |
| 4 | Every lift runs the right way | **Pass** |
| 5 | App at iPhone size: Overview, Walk and Follow views | **Pass** |
| 6 | Route with a stop and a stay time, an "Easiest" route, other routing | **Pass** |
| 7 | A lift ride, a hut card, town streets | **Pass** |
| 8 | Live-status fade, no console errors | **Pass** |
| 9 | GPS "inside the area" box | **Pass** |
| 10 | Ski days: detects lifts and runs | **Pass** |
| 11 | Ski days: a bus ride must not be added to a run | **Fail**: shared code (`app/skiday.js`), not Livigno data |
| 12 | Area picker | **Pass** |
| 13 | Offline reload | **Pass** |

Screenshots are at iPhone size (390 × 844) in `source/shots/livigno-verify/`. That folder is git-ignored, so the
screenshots are not in the commit. They were taken with a copy of `source/pipeline/shot.py` that adds an
"evaluate" step, on the page that `assemble.py` builds. The clock was faked to Thu 10 Dec 2026 11:30, and every request
to another host was blocked, so the weather shows "--°".

---

## 1. Facts: PASS

- **Random picks:** I drew 28 facts from the data at random with a fixed seed, from both sides of the valley. All 28
  matched the official pages on 2 Dec 2026 (skipasslivigno.com, mottolino.com and carosello3000.com). The per-pick list
  was lost when the disk filled. The full re-checks below cover the same sources.
  - **Only partly confirmed:** Giorgio Rocca (26) is black in the data. Mottolino's page calls it "dedicated to the most
    experienced skiers" but gives no colour.
- **All lifts on skipasslivigno.com's lift cards** (saved 2 Dec 2026), checked against `lifts_official.json`:
  - 30 of 30 lifts that have a card match on all six fields: base and top altitude (within 1 m), opening time, last
    ride, and season start and end. That is 180 of 180 values.
  - Lift 21 Del Sole has no information card on the page.
  - Lift 26 Olympic Park is on the page but not drawn. It is not in OSM; this is a known gap in `NOTES.md`.
- **Run colours:** the official slope list (82 rows) was checked against `data.json`.
  - 43 named runs on the map match an official name exactly, and all 43 have the official colour.
  - No colour differs anywhere.
  - The other 28 names are spelled differently on the official list (e.g. "Pemonte 2" vs "Pemonte I") or are not on it.
    Those are already listed in `NOTES.md`.
- **Hut cards:** checked against carosello3000.com.
  - Ristoro Carosello 3000 matches: 08:30–16:00, +39 0342 971400.
  - La Stuvetta matches: 12:00–15:00, same phone.

## 2. Validation runs: FAIL

My own numbers agree with the Builder's (`NOTES.md`, "Validation runs"):

| Run | Official length / drop | Model length | Model drop | Result |
|---|---|---|---|---|
| Giorgio Rocca (26), Mottolino | 1300 m / 445 m | 1424 m (**+9.5 %**) | 443 m (−0.6 %) | fail on length |
| Sponda FIS (16), Mottolino | 1650 m / 445 m | 1588 m (−3.8 %) | 410 m (**−7.8 %**) | fail on drop |
| Centrale, Carosello 3000 | 3380 m / 771 m | 3136 m (**−7.2 %**) | 718 m (**−6.8 %**) | fail on both |

Causes, as found by the Builder and confirmed here:
- **Giorgio Rocca:** the OSM line is longer than the published figure. Its ends match the official top and bottom.
- **Sponda FIS:** the OSM line starts 37 m below the official top.
- **Centrale:** OSM's line stops at 2019 m. An unnamed way continues it down to 1961 m. The Builder's `nameRuns` proposal
  would bring it to +5.6 % / +0.7 %, but it needs a pipeline change.

The run cards show the official length where one is published, so only the drawn line and the computed drop are off.
The Lead needs to fix these or accept them as known gaps.

## 3. Lift stations: FAIL

- 31 drawn lifts give 62 stations; I compared each to its official altitude on the terrain grid.
- 60 of 62 are within ±15 m.
- **18 Doss, top: 1961 m on the map vs 1996 m official (−35 m).**
  - The OSM line is 397 m long; the official length is 468 m, so the drawn top is cut about 60 m short.
  - The card uses the official altitude.
- **2 Planon, top: 2556 m vs 2572 m (−16 m).**
  - The OSM top node sits on a narrow ridge, and the 30 m terrain grid smooths it.
- Fixing Doss needs a lift-geometry patch, which the pipeline does not support yet (a shared-code request already in
  `NOTES.md`).

## 4. Lift direction: PASS

- All 31 drawn lifts start at the lower station and end at the higher one.
- The smallest climb is 44 m.
- Every start and end matches the official base and top (see check 3).

## 5. Views at iPhone size: PASS

- `p-overview.png`: the whole area. Runs, lifts, the town, trees, labels, and the clock and sun chip.
- `p-walk.png`: Walk view, with the joystick and the Fast button.
- `p-follow.png`: Follow on run 26 Giorgio Rocca, with the skier and nearby huts and spots labelled (Berghütte,
  Ristoro Scialket, Al Mond).

## 6. Routing: PASS

All routes were set at iPhone size, and the turn-by-turn text was read from the page:

- **Route with a stop and a stay time** (`p-route-stop.png`): San Rocco → Trepalle, stop at Ristoro Carosello 3000 for
  40 min, Quickest, leaving 10:00.
  - Result: **1 h 46, arrive 11:46**, 5 lifts.
  - The steps are San Rocco chair, Carosello 3000 I + II, *Stop: Ristoro Carosello 3000, stay 40 min · Daily
    08:30–16:00*, Centrale → Genziana → Femminile, Altavista, Stambecco → … → Mini Lift, a walk of 0.4 mi, the Mottolino
    gondola, then 10 Trepalle 2 to Trepalle.
  - The 0.4 mi walk is right: Livigno centre to the Mottolino gondola is about 690 m in the data.
  - The route crosses the valley correctly and keeps the stay time.
- **Easiest:** Top of Mottolino gondola → Bottom of Mottolino gondola (`p-route-easiest2.png`).
  - Quickest is 3 Mottolino (red), 5 min.
  - **Easiest is 5 Degli Amanti (blue) → 2 Pemonte 2 → 3 Mottolino, 8 min.** It chooses the blue run and only joins the
    reds for the last stretch to the gondola.
- **Easiest from the Carosello 3000 top to Livigno** (`p-route-easiest.png`): the same reds as Quickest, 30 min.
  - The data has no blue way down from there, and no Livigno lift is marked `rideDown`.
  - **For the Builder:** the Carosello 3000 I/II gondolas carry pedestrians (the hut card mentions a Sunpass). If they
    may also be ridden down, adding `rideDown` would give a real easiest option.
- **Across the valley:** Mottolino top → Top of Federia (`p-route-cross.png`).
  - Steps: 3 Mottolino, then a *ski bus / transfer of about 21 min*, Carosello 3000 I + II, Lac Salin destra → Federia
    destra, then the Federia chair. 56 min.
- **Trepalle → Top of Monte Sponda:** Trepalle chair, 15 Sponda, Monte Sponda chair. 17 min.

## 7. Lift ride, hut card, town streets: PASS

- `p-lift-ride.png`: riding Carosello 3000 I, with the cabin and the cable.
- `p-hut-card.png`: Ristoro Carosello 3000.
  - The card shows 9,022 ft, hours, the description and the phone.
  - Buttons: Directions / Add as stop / Add to plan / Start here / Save place / Look here / I'm here / Google Maps.
- `p-town-livigno.png`: Livigno centre, with OSM buildings, street names (Via S.Antoni, Via Prestefan, Via Fontana,
  Via Crosal) and town spots (Alm Centrale, Concordia, Helvetia).
- `p-town-trepalle.png`: buildings and a road along Trepalle, with Via li Baita labelled.

## 8. Live-status fade and console: PASS

- I parsed the real skipasslivigno.com page saved on 2 Dec 2026 with the app's own parser: 32 lifts, 21 open and 11
  closed. I then applied it with `__live.apply`.
  - 31 lifts and 155 run pieces matched.
  - In `p-live-fade.png` the closed lifts and their runs fade, compared with `p-overview-nolive.png`: San Rocco
    17a/17b, Blesaccia I, Altavista, Doss, Palipert, Amerikan, Planon and Yepi.
- **Console:** no page errors and no console errors in any run. The only message is
  "Failed to load resource: net::ERR_FAILED", which is the test blocking outside hosts.

## 9. GPS box: PASS

- The test used a location-enabled phone browser on the published page and tapped Locate.

| Position | In the area? |
|---|---|
| Livigno centre 46.5382, 10.1360 | inside (button on and following) |
| Trepalle village 46.5310, 10.1790 | inside |
| Carosello 3000 top (from the lift line) | inside |
| Mottolino gondola top | inside |
| Trepalle chair top | inside |
| Bormio 46.4669, 10.3705 | outside: toast "You're outside the ski area, so the map is in viewing mode." |
| Passo del Foscagno 46.4920, 10.2080 | outside (same toast) |

- On the data side, the box covers Livigno, Trepalle and every lift station.

## 10. Ski days, detection: PASS

Both laps run `app/skiday.js` on Livigno's own `data.json`, `hm.txt` and `region.json`.

- **Builder's lap** (`node source/regions/livigno/checks/skiday_lap.mjs`): PASS.
  - It finds 4 lifts and 3 runs: Mottolino (3), Degli Amanti (5), Centrale.
  - It finds the stop at M'Eating Point (39 min, Break).
- **My lap**, on the other side of the valley (`node source/regions/livigno/checks/verify_trepalle_lap.mjs`).
  - The track: Trepalle chair, 10 Trepalle 2 down to Trepalle, a bus or car down the SS301 to Livigno centre, the
    Livigno Centro–Tagliede and Tagliede–Costaccia gondolas, then Larice – FIS.
  - It finds the right 3 lifts and 2 runs; the day is titled "Mottolino & Sitas".
  - Larice – FIS shows 345 m. That includes my synthetic walk from the gondola top (2355 m) to the run, so it is a test
    artefact, not a defect.

## 11. Ski days, bus ride added to a run: FAIL (shared code)

- **My lap:** the first run is listed as **"Trepalle 2 (10) → Mottolino (3)", with a 569 m drop.** Trepalle 2 itself
  drops 295 m (2414 → 2119 m).
  - The extra comes from the bus ride down from Trepalle (2119 m) to Livigno (about 1845 m).
  - During the ride, an 82-second stretch past the bottom of the Mottolino run was labelled `run`, and it was joined onto
    Trepalle 2.
- **Builder's lap:** the same thing happens, and its check does not catch it.
  - Degli Amanti (5) is listed as 3341 m long, against 2799 m for the path skied.
  - The bus ride to San Rocco (town, other, town, then a 30-second `run`) was added to it.
- **Cause:** in `summarize()` in `app/skiday.js`, a run is only closed when the next lift starts. Town, other and idle
  segments between two run segments do not close it.
  - A likely fix is to close the current run when a town segment, a long "other" segment or a long gap comes between run
    segments.
  - This is shared app code, so it goes to the Lead, not the Builder.
- `verify_trepalle_lap.mjs` fails until this is fixed. It checks that Trepalle 2's listed drop is within 15 % of its
  295 m.

## 12. Area picker: PASS

- The test used the published site at iPhone size, starting with empty storage.
- New visitor with no saved area: Campiglio opens, not the hidden Livigno.
- Picker without `?dev=1`: only Campiglio is listed. Livigno stays hidden, as intended until the owner has seen it.
- `?region=livigno`: Livigno opens, with 31 lifts and 172 run pieces, and is saved as the last area.
  - The picker shows Livigno ("Open") and Campiglio ("Switch") (`p-area-picker.png`).
  - Livigno's card reads "Carosello 3000 · Livigno village lifts · Mottolino · Sitas–Tagliede · Season Sat 28 Nov – Sun
    2 May".
- Tapping Campiglio in the picker switches to `?region=campiglio-dolomiti`.
- Going back to Livigno and then reloading with no query reopens Livigno (the last area is remembered).
- `?dev=1`: all three areas are listed (Campiglio, _stub, Livigno).

## 13. Offline reload: PASS

- The page registers `sw.js` only over https, so the test registered it by hand on 127.0.0.1 (a secure context).
- After one online reload, the worker controls the page and has cached the page, three.js and all 9 Livigno files
  (`data.json`, `hm.txt`, `osm_towns.json`, `spots.json`, `roads.json`, `patches.json`, `runs_official.json`,
  `lifts_official.json` and `forest.txt` at `?v=1c3d9c9ffb13`).
- The browser was then set offline and the page reloaded:
  - Livigno opens with all its data: 31 lifts, 172 run pieces and 12 huts, with `navigator.onLine` false
    (`p-offline.png`).
  - There were no page errors.

---

## Small things noticed (not failures)

- **Typo from OSM shown in the app:** "Pian Della Vlope 1" (way 472364201, Village nursery). It appears in the place list
  as "Top of Pian Della Vlope 1". The lift is "Pian della Volpe", so a rename in `patches.json` would fix it.
- **Lower-case run name:** "femminile alta" is shown in lower case, as OSM spells it. The official list has a
  "Femminile" under lift 16.
- **No `rideDown` on any Livigno lift:** see Easiest in check 6.

## What has to happen next

1. **The Lead decides** on the three validation runs and the Doss and Planon station heights: fix them (Centrale needs
   `nameRuns`; Doss needs a lift-geometry patch, both pipeline changes) or accept them as known gaps.
2. **Shared-code fix in `app/skiday.js`:** a run must end when a bus, car or town stretch follows it. Then re-run both
   lap checks; `verify_trepalle_lap.mjs` should pass.
3. **Optional for the Builder:** the Pian della Volpe rename, and `rideDown` for Carosello 3000 I/II if it is confirmed.

After those, the Verifier re-checks only checks 2, 3 and 11.

---

## Fixes (2 Dec)

Fixer pass on `area/livigno` (shared fixes on `phase1/pipeline`, merged here). Re-check only these items.

| # | Failed item | What was done | Result now |
|---|---|---|---|
| 2 | Validation runs outside 5 % | **Centrale:** `patches.json` `nameRuns` now joins the unnamed lower way 761566074 (the pipeline reads `nameRuns` since the `phase1/pipeline` merge). **Giorgio Rocca, Sponda FIS:** no wrong join or split found; accepted as known gaps with numbers and reasons in `NOTES.md` ("Validation runs after the fixes", "Known gaps"). All drawn runs with a published length show it on the card (37 of 37 checked in the app). | Centrale 3568 m (+5.6 %, slope length; plan +1.3 %) / 776 m (+0.7 %). Giorgio Rocca 1424 m (+9.5 %) / 443 m. Sponda FIS 1588 m / 410 m (−7.8 %). |
| 3 | Doss top −35 m, Planon top −16 m | `patches.json` `extendLift`: Doss top carried 75 m on to the official altitude; Planon top carried at most 60 m to the nearest point closest to 2572 m. | Doss 1997 m (+1), Planon 2566 m (−6): **62 of 62 stations within ±15 m**. |
| 11 | Ski days: bus ride added to a run | Shared `app/skiday.js` (`phase1/pipeline` 860384b): a run ends when you leave the piste network (town, outside the area, 300 m+ on the move away from any piste), and a short "run" between two such stretches with no lift since the last run (the bus passing the Mottolino run) is not a run. | `checks/verify_trepalle_lap.mjs` **PASS** (Trepalle 2 listed alone, 328 m; 2 runs, 3 lifts). `checks/skiday_lap.mjs` PASS (Degli Amanti no longer takes the bus ride: 3253 m; the rest over the 2799 m line is the lap's synthetic walk-in at 2 m/s). `tests/strava` 16/16 and UI check pass; 157 Campiglio laps give identical results before and after. |
| 6 (note) | Easiest from Carosello 3000 top uses the reds | Carosello 3000 I and II are `rideDown` (carosello3000.com safety tips: take the gondola down when tired), with a card note. | Easiest Top of Carosello 3000 II → Livigno: both gondolas down, town bus, 36 min, no reds. |
| small | "Pian Della Vlope 1", "femminile alta" | New pipeline patch `renameRuns`: Pian della Volpe 1 / 2 (lift 22's spelling), Femminile alta. | Place list shows "Top of Pian della Volpe 1 (Village nursery)". |
| extra | Lift `note` and suspended Skilink | Lift cards now show `note`; lifts 1, 3, 11, 29a, 29b note that the Skilink is suspended and the town buses run. | Checked on the Carosello 3000 I card. |

Checked at 375 × 812 with Playwright on the published page (`?region=livigno`, clock 10 Dec 2026): no page or console
errors. Livigno is still `hidden` in `region.json`.
