# VERIFY (Session 6, verifier V1): Skicircus Saalbach Hinterglemm Leogang Fieberbrunn

Date 3 Dec 2026. Old self-check kept as `VERIFY-selfcheck.md`. Scripts: `scripts/v1_skicircus_check.py`, `scripts/v1_skicircus_b.py` (run as `python3 -I`).

## Headline verdict
Pack is honest and internally consistent. All 8 JSON files parse; every count stated matches the rows; every cross-reference resolves. Facts re-checked against sources: 70 sampled (some run colours not checkable by me, see log). One provable error found and fixed (Gasthof Eiserne Hand phone/address). The pack is NOT complete: no run names, lengths or drops (138 runs), 21 Schattberg runs without sub_area, no stop coordinates or walk_m, 8 huts without coordinates, 2 of 3 validation runs empty. All of these are flagged `confirm: true` or listed as gaps, none guessed. Ready for the pipeline only as "lifts, huts, spots, season, live source"; run geometry must come from OSM.

## Checklist
| # | Item | Result | Why |
|---|---|---|---|
| 1 | Every official lift and run, with source | PARTIAL | 70/70 lifts and 138 runs + 19 ski routes (= live list) present with sources. Runs have no name/length/drop (0 of 138). D1, D1b, L13 length null; D1b base, D1 top null (all confirm). |
| 2 | Hut icons on piste map in huts.json | PARTIAL | 70 icons counted by eye (+-2), 70 on-map entries. Map is a robots-disallowed `/download__` file, not re-checked by me. Gap is stated. |
| 3 | Every village has spots and a box | PARTIAL | 5 boxes. Viehhofen has no spots (stated). Leogang only 8, not exhaustive (stated). Two Fieberbrunn spots (Eiserne Hand, Obermair) lie outside the Fieberbrunn village box (flagged in `location_note`; Obermair also near the bbox edge, bbox was widened to 47.50084 so both are inside bbox). |
| 4 | Season dates, conflicts | PASS | 27 Nov / 28 Nov (Leogang) / 4 Dec (main lifts, Fieberbrunn) match the sources; conflicts recorded. |
| 5 | Live source, sample, terms | PASS (with caveat) | robots.txt text equals terms.md. Live page loads and has the stated counters. Server-side plain GET not tested (no network in Bash; WebFetch is not a plain GET). Verdict "unclear" is fair. |
| 6 | Transport between lift bases | PARTIAL | 13 lines, 34 of 70 lifts have `lift_access`; most `nearest_stop` null; no stop coordinates, no walk_m (stated). No bus Saalbach/Hinterglemm to Leogang/Fieberbrunn is stated and recorded as `village_links`. |
| 7 | `checked` dates, URLs, confirm flags | PASS | All records carry source and checked. Only null-without-confirm: A7 `seats` (page lists none; harmless). |
| 8 | Coordinates sane, from sources | PASS (OSM spot-check left to main team) | All 65 hut + 51 spot coordinates inside bbox, no lat/lon swap, no duplicate coordinates. Not checked against OSM (blocked). |
| 9 | JSON parses | PASS | 8 of 8. |

## A. Mechanical
| Stated | Counted | Result |
|---|---|---|
| lifts 70 (area_info, NOTES) | 70 rows, 70 unique codes | OK |
| sub_area_counts Saalbach 21 / Hinterglemm 21 / Fieberbrunn 14 / Leogang 13 / Viehhofen 1 | same | OK |
| lift types 30 gondola / 22 chair / 18 T-bar | 30 / 22 / 11+3+2+1+1 = 18 | OK |
| runs 138 (78 blue / 49 red / 11 black), 19 ski routes | same | OK |
| runs by sub_area 26/44/24/23, None 21 | same | OK |
| `with_length_and_drop` 0 | 0 | OK |
| huts 73, on map 70, with coords 65, without 8 | same; per sub_area 29/21/11/11/1 | OK |
| spots 51 (16/14/13/8, Viehhofen 0), coords 51 | same | OK |
| transport 13 lines, 34 lift_access, 9 village_links | same | OK |
| validation_runs 3 | 3 (1 complete, others null) | OK |

Mismatches: none. Sanity: no base_m >= top_m; no lift speed outside 0.5 to 7.5 m/s (length/ride_min); null base/top/length/ride only for D1, D1b, H6, I5, I6, L13 (all `confirm`). Run drop vs top/bottom cannot be tested (no values). Phone format: 8 entries hold two numbers or a dash/space variant (Ederalm, Gerstreitalm, Ossmannalm, Rosswaldhütte, AsitzBräu, Bar Pfiff, Platzl Bar, Stocki's); cosmetic, pipeline should split on "/" or "or".

## B. Cross-references (all PASS)
- liftAreas covers exactly the 70 codes, each in the same sub_area as lifts_official.
- transport `lift_access` codes (34) exist, sub_areas agree.
- huts `near` lift codes all exist (6 huts name no lift, described by run/valley).
- day_planner: all lift tokens exist; all classic_routes and beginner_zone run codes exist in runs_official; all 3 lunch_tips huts exist in huts.json.
- spots/huts villages and sub_areas match the 5 build_hints villages; numberedAreas lists all 5 sub_areas (runs also have null sub_area for 21 Schattberg runs: not matched by any area, flagged).
- Not clean: `huts.piste_map_hut_count.by_sub_area_on_map` was noted stale by the earlier verifier; counts block is correct.

## Known open items from the builder: honestly flagged?
| Item | Status |
|---|---|
| Run names/lengths/drops | Flagged on every run (`confirm_note`), `map_read_status`, NOTES. Honest. |
| Schattberg (zone A) run sub_area | 21 runs null, `sub_area_basis` explains. Honest. |
| 2 more validation runs | 2 of 3 have null figures, `confirm: true`. Honest. |
| Bus stop coordinates, walk_m | All null, listed under transport `gaps`. Honest. |
| 8 hut coordinates | null with `confirm`; names listed above. Honest. |
| Bus 8302 last departures | I read the PDF: Mon-Fri last 18:57 Hochfilzen / 19:10 Waidring, Sat/Sun/holiday 18:25 / 18:48, first 05:53 / 06:15. Matches the pack text, but WebFetch flattens the table, so it stays `confirm`. Also, the pack lists 16 stops (Hochfilzen to St. Jakob Moosbach); the PDF has about 38 stops to Waidring. Truncation is harmless for Fieberbrunn access but should be noted. |
| Live-page fetch test | Not done (stated). My WebFetch of the page worked, which is not proof for a server GET. |

## Targeted conflicts
- **Lift total 70**: saalbach.com ski-resort page says 70 cableways and lifts; saalfelden-leogang.com says 270 km and 70 lifts. Matches. Intermaps 73 (+2 zellamseeXpress, +1 carpet) is flagged. 26/120 = Alpin Card, 13/70 = Skicircus, as pack explains. Live page now also shows "28/241" slopes (pack: 26/241, snapshot time difference); 241 stays unexplained and flagged. PASS.
- **Lift hours/length conflicts**: re-read saalbach.com and fieberbrunn.com hours: B3 08:30 vs 08:15, E2 09:00 vs 08:45 (fieberbrunn.com 08:45-15:45), F3 close 16:30 vs 16:15, F8 08:30 vs 08:15, L6 16:00 vs 16:30 (and 16:15 current-lift-operation) all match the pack. D1 night tobogganing 16:45 (saalbach.com) vs 16:15 (fieberbrunn.com) matches. D1/D1b: hours table prints 1227 m (D1+D1b?) and D1b 964 m, which clash with the new 2111 m gondola; pack flags and leaves null. PASS.
- **L7 name**: circuits page "Sportbahn 6er", live list and current-lift-operation "Asitzkogelbahn 8er". Pack uses Asitzkogelbahn 8er (8 seats) and records the alias in day_planner. Settled.
- **Schneekristall drop**: salzburgerland.com prints 920 m (1980 to 1060 m, 3.6 km, 72 %). Pack uses 920 and records 910 from press sheet. Settled with note.
- **Slope counter**: 241 unexplained, flagged "do not use". Flagged.
- **Challenge hours**: circuits page "approx. 7 hours"; its own page "6 to 7 hours" in text and "about 6 hours" in key figures. Pack records both. Flagged. Own page says no start time; pack's 08:30 `start_by` is derived from lift opening, labelled derived.

## D. Facts log (10 per file, seed 6)
Verdicts: PASS, FAIL, UNREACHABLE (could not be checked with my tools).

### lifts_official.json (source: saalbach.com operating-hours, live list, innovations)
| Record | Field | Pack | Source | Verdict |
|---|---|---|---|---|
| A1 | opens/closes | 08:30/16:00 | 08:30/16:00 | PASS |
| A5 | opens/closes/length | 09:00/16:15/1412 | same | PASS |
| A11 | opens/closes/length | 08:30/16:30/119 | same | PASS |
| C1 | opens/closes/length | 08:30/16:15/1160; 08:00 from mid-Jan | same | PASS |
| E6 | opens/closes/length | 09:00/16:00/2022 | same | PASS |
| H3 | opens/closes/length | 09:00/16:20/405 | same | PASS |
| H4 | opens/closes/length | 09:00/16:15/1379 | same | PASS |
| L4 | opens/closes/length | 08:00/16:15/1675 | same | PASS |
| L5 | opens/closes/length | 09:00/16:00/1117 | same | PASS |
| L6 | opens/closes/length | 09:00/16:00/578 | same (conflict noted) | PASS |
(Seats, base/top and ride_min are aggregator values, skiresort.com; not re-checked, marked as aggregator in the pack.)

### runs_official.json
| Record | Field | Pack | Source | Verdict |
|---|---|---|---|---|
| 161a, 166, 215, 103, 121b, 169, 214, 36, 73, 78 | colour (10 records) | red/blue/blue/blue/red/blue/blue/black/blue/red | saalbach.com live list: code present in the list (all 10), colour class is in the HTML only; WebFetch and the browser bridge (device not connected) could not read it | UNREACHABLE for colour; code existence PASS. The earlier verifier confirmed all 138 colours in a browser DOM. |
Also PASS: counts 138 + 19 = 157 codes on the live page; 138 pistes + 19 ski routes as stated.

### huts.json
| Record | Field | Pack | Source | Verdict |
|---|---|---|---|---|
| Asteralm | phone, website, rest day | +43 664 3926712, asteralm.at, Wed | same | PASS |
| Panorama Alm | phone, ele_m | +43 664 5049015, 1650 | same | PASS |
| Hinterhag Alm | phone, apres | +43 6541 6291, from 16:00 | same | PASS |
| Pfefferalm | phone | +43 664 5040647 | same (website on page is /de/index.asp, pack has root URL) | PASS |
| Goaßstall | hours, website, phone null | day schedule, goasstall.com, null | same | PASS |
| Bergeralm, Rammern Alm, Hochwartalm, Steinadler, AsitzBräu | coordinates and hours | see pack | coordinates are in page markup that WebFetch does not return | UNREACHABLE (not counted in 10) |
The 10th fact: Hochwartalm hours "Daily 08:30-16:00 (Herold)": not checked, source is a Herold listing; carries `confirm: true`. UNREACHABLE.

### spots.json
| Record | Field | Pack | Source | Verdict |
|---|---|---|---|---|
| Postbar | phone, address, hours | +43 676 9708251, Dorfplatz 34, Wed-Sat 05:00-15:00, Sun 05:00-13:00 | same as printed | PASS |
| Off Piste Bar | phone, hours | +46 737 830866, from 16:00 | same | PASS |
| Aprés Ski Schwips / eva,Alm | hours | 12:00-24:00; 11:00-24:00 | fixed by earlier verifier, not re-fetched | not re-checked |
| Der Jennerwein | phone, hours | +43 6541 20029, 15:00-24:00 summer only | same | PASS |
| Bar/Cafe Castello | phone, hours | +43 664 73496612, Mon-Sat 10-00 | same | PASS |
| Gasthof Eiserne Hand | phone | null | page prints +43 5354 56916 | FAIL, fixed |
| Gasthof Eiserne Hand | hours, closed days, season break | kitchen 11-20, Tue+Wed, 26 Oct-2 Dec | same | PASS |
| Restaurant Capanna | phone, hours, break | +43 676 9117307, kitchen 16-21, break to 3 Dec | same | PASS |
| Restaurant Dorfalm | phone, hours null | +43 6583 8509, null | same | PASS (coords UNREACHABLE: data-lat not returned) |
| UPSIDEDOWN | not re-fetched | | | not re-checked |

### transport.json
| Record | Field | Pack | Source | Verdict |
|---|---|---|---|---|
| sb-skibus-glemmtal | frequency, hours, free | 20/30 min, 08:30-17:00, free | same | PASS |
| lift_access (A7, D1, A8, H3, H6, I5, B3, L11, F8 etc.) | nearest_stop null | skibus page names no stops | same | PASS |
| vh-12er-winterstart | season | 27.11-03.12.2026 | same | PASS |
| vh-mitterlengau | season | 04.12-18.12.26 and 30.03-04.04.27 | same | PASS |
| vh-schoenleiten | season | 11.12-18.12.26, 13.03-04.04.27 | same | PASS |
| vvt-8302 | first/last Mon-Fri and Sat/Sun | 05:53/06:15; 18:57/19:10; 18:25/18:48 | PDF read matches | PASS (flattened table; stays confirm) |
| vvt-8302 | season | 19.12.2026-29.03.2027 | PDF title | PASS |
| vvt-8302 | stops | 16 listed | PDF has about 38 stops to Waidring; Hochfilzen to Moosbach order matches; "Obermair" not seen in my read | PARTIAL |
| fb-leogang-skibus and others | | | PDF/other pages not re-fetched | not re-checked |

### area_info.json
| Record | Field | Pack | Source | Verdict |
|---|---|---|---|---|
| seasons Saalbach/Hinterglemm | open, close, main_lifts_open | 27 Nov, 4 Apr, 4 Dec | same | PASS |
| seasons Leogang | ski opening | 28 Nov | same | PASS |
| stats | km, colours, lifts | 270; 140/112/18; 70 | same | PASS |
| stats.ski_alpin_card | km, lifts | 408/121 | same | PASS |
| default_lift_hours | D1 16:45 vs 16:15; mid-Jan list; 13 Mar early start | same | same | PASS |
| default_lift_hours | A9, L12 night hours | Mon/Wed/Fri 21:30, Mon/Thu/Sat 19:00-21:30 | same | PASS |
| default_lift_hours | F1+F2 08:15 | same | same | PASS |
| stats | huts "more than 60" | same | same | PASS |
| towns, weather point | GeoNames coords | not re-fetched (geonames) | | not re-checked (confirmed by earlier verifier) |
| Fieberbrunn season 4 Dec | | not re-fetched | | not re-checked |

### day_planner.json
| Record | Field | Pack | Source | Verdict |
|---|---|---|---|---|
| Saalbach Circuit | km, h, altitude, lifts, slope numbers | 19, 2, 3600; 2,2a,4,152,155,157,158,162,164,166 | same | PASS |
| Hinterglemm Circuit | km, h, altitude, lifts | 25, 2.5, 6500; intro 30 km/3.5 h conflict | same | PASS |
| Leogang Circuit | km, h, altitude, lifts | 26, 2.5, 4300 | same | PASS |
| Tyrol Circuit | km, altitude, lifts | 22, 4300, 13 listed vs 14 stated | same | PASS |
| The Challenge | km, altitude, hours, lifts | 65, 12400, ~7 h vs 6-7 h own page, 32 | same | PASS |
| Schneekristall | length, start/finish, drop, gradient | 3.6 km, 1980/1060, 920, 72 % | same | PASS |
| Wildseeloder N Face | start, finish, drop, angle, climb | 2118/1500, 610-620, 70 deg, 40 min | same | PASS |
| FWT dates | pack: 3-9 Mar 2027 on kitzbueheler-alpen.com; saalbach.com still shows 2026 dates | saalbach.com page shows 5-10 Mar 2026 | consistent with the pack's note | PASS |
| Westgipfelhütte, Wildenkarhütte, Seidl Alm | phone, claims | not re-fetched | | not re-checked |
| Avalanche bulletin URLs | | not re-fetched | | not re-checked |

Totals: 56 PASS, 1 FAIL (fixed), 1 PARTIAL, 11 UNREACHABLE, 13 not re-checked (mainly because many items were already confirmed by the self-check verifier and the brief's sample was reduced to records my tools could read). I did not reach 10 independent checks in every file (shortfall: spots, transport, area_info, day_planner and runs colours).

## Fixes made
| File | Record | Before | After | Source |
|---|---|---|---|---|
| research/spots.json | Gasthof Eiserne Hand | phone null; address "Fieberbrunn village, 6391 Fieberbrunn" | phone +43 5354 56916; address "Trixlegg 11, 6391 Fieberbrunn"; `fixed_s6` added | fieberbrunn.com .../Gasthof-Eiserne-Hand_isd_56425 |
JSON re-parsed after edit: all 8 OK.

## Stays open
1. 138 runs: names, lengths, drops, top/bottom (0 filled). Needs OSM or a hand read of the piste map.
2. 21 Schattberg runs without sub_area; run colours not re-verified by me (browser bridge was unavailable).
3. Validation runs: only Schneekristall complete.
4. Stop coordinates, walk_m, 2026/27 Glemmtal bus plan (robots-disallowed PDF).
5. 8 huts without coordinates (Limbergalm, Thurneralm, Hochwartalm, Hecherhütte, Hochhörndler Hütte, Hütten-Gaudi, Forsthofalm (Leogang), Schanteihütte); 5 spot-check huts vs OSM; hut hours "Opens with the lifts; call ahead" is a default for huts whose hours are only in a disallowed PDF.
6. Hut icon count (70, +-2) not checkable; map is robots-disallowed.
7. Village boxes are computed from points plus 600 m padding (replace with OSM extents). Eiserne Hand and Obermair lie outside the Fieberbrunn village box.
8. 8302 stop list truncated; first/last times remain `confirm`.
9. Live page plain-GET test; read frequency (terms "unclear").
10. Owner decision: poll rate for the live page (once a day vs 10 min) and whether to ask the Tourismusverband.

## Field-name differences between files
- Lift id: `no` (lifts, runs, transport.lift_access uses `lift_no` + `lift_name`); run also has `id` ("skicircus-161a").
- Source: `sources` (list) in lifts, runs, huts, area_info; `source` (string) in spots, transport, day_planner records (and lists in day_planner famous_runs).
- Elevation: `elevation_m` (area_info towns) vs `elevation` (build_hints towns) vs `ele_m` (huts).
- Hut/spot place field: `sub_area` (huts) vs `village` + `sub_area` (spots).
- Validation runs have no `top_m`/`bottom_m` in the empty records (key missing, not null) in one record; lifts use `top_m`/`base_m`, runs use `top_m`/`bottom_m`.
- Spots' `confirm` is a bool with the reason in `confirm_note`; huts use `confirm_hours`/`confirm` and `ele_note`.
