# Sölden: Verifier G report (7 Dec 2026)

Independent check of branch `area/soelden` (HEAD 55a60f6) and the live adapter on `aust/shared` 2ca1317 (read only). Read-only except this file.

Method: one fresh polite GET each of soelden.com `/en/live-information/status` (972 KB, 31 lifts, 59 slope rows) and `/en/live-information/ski-resort-news`; two ÖTZTALER timetable PDFs (line 60 and Dorfbus 52-57, oetztaler.at, one GET each); OSM cache (`source/.cache/osm/soelden-ski-*.json`) and BEV ALS-DGM tiles from the builder's cache (own script: rasterio, EPSG:3035, 5 m resample); the builder's prebuilt page `source/shots/soelden/_route/test.html` (copied to scratch, served from scratch on port 8701) to run the Day Planner for Sölden, Kitzbühel and Mayrhofen; area test, live test in a scratch copy of `aust/shared` 2ca1317 plus the area files, a per-file run of every test suite. Not done: re-run of `route_check.py` (it rewrites tracked `source/app/index.html`; port 8701 became busy while I was checking routes), a fresh point-in-polygon for the avalanche id (no EAWS polygons on disk; fetching them is outside the allowed contacts).

## Summary

| Area | Verdict |
|---|---|
| Lifts (10) | PASS |
| Runs (10, incl. World Cup slope and tunnel) | PASS with defects (D2, D3) |
| Huts (5) | PASS (limited, D5) |
| Bus times (3 stops) | PASS |
| Avalanche id and brief | PASS (builder's proof and screenshot; independent polygon check UNVERIFIED, D8) |
| Season dates, weather points, booking towns, tripPrice, hidden, help text, committed files | PASS |
| Cross-sector routes | PASS with defects (D1, D4: builder's results read, not re-run) |
| Day Planner | PASS with defects (D6, D7: mostly shared planner behaviour) |
| Live adapter (`aust/shared` 2ca1317) | PASS |
| Tests | PASS (8 expected failing files, nothing new) |

**Overall: PASS WITH DEFECTS. No blocker for the area staying hidden or for merging it into `release/areas-austria-italy`. Nothing found that must be fixed before the merge; D1 and D3 are worth a line in the owner update before go-live.**

## Defects

Blocking: none.

Minor (fix or accept before go-live):
- **D1. The Piste 21 to Zentrum Shuttle stopgap connector is honest in the files but invisible to the user.** It is flagged `stopgap` in `data.json` and described in `NOTES.md` and `STATUS.md`, but `region.json` (`dataNotes`, `seasonNote`, `areas.notes`) never mentions it: the app draws an unnamed blue 352 m "run" in the village (counted in the blue km that `bookingTowns` shows, 51 per cent blue, 106.9 km). It is a straight line, not a mapped path. Fix: one sentence in `dataNotes` ("one straight 352 m link in the village joins the end of Piste 21 to the Zentrum Shuttle base: our estimate, not a mapped path") and remove it, with the connector, when the shared fix (bind a spot to the nearest lift bottom) lands.
- **D2. Official list length versus drawn length is documented only for the World Cup slope.** Number, colour and lengths of the drawn runs match the list (colours: 0 differences), but lengths differ widely, from the list rounded to 100 m: Piste 13 list 10,800 m vs 2,055 m on the map (-81%), Piste 38 8,400 vs about 3,840 (-54%), Piste 22 3,000 vs 1,725 (-43%), Piste 25 1,600 vs 1,192 (-25%), Piste 10 1,600 vs 1,226 (-23%), Piste 31 2,400 vs 1,262 (-47%), Piste 7 800 vs 952 (+19%), Piste 41 800 vs 905 (+13%). `research/runs_official.json` warns that rows 2, 11, 13, 15, 38 "may be multi-piste routes", but `NOTES.md` has no table of the gaps (only the validation row for Piste 31). Fix: add a short "source difference" list to `NOTES.md` (as Kitzbühel's D10); the cards show measured lengths, so users are not misled.
- **D3. World Cup slope (Piste 31) is outside 5% and the card cannot say why.** See item R1: model 1,083 m / 314 m drop against 1,198 m / 370 m official. Cause is explained correctly in NOTES (no OSM line above the lift top, race start 50 m higher) and the numbers fit it; the run card has no note field (shared request already made by the builder). Also not written in NOTES: the official list gives Piste 31 as 2,400 m, twice the drawn 1.25 km (the OSM polygon of the whole slope, way 317701002, `area=yes`, 2,025 m ring, wikipedia "Rettenbach (ski slope)", is deliberately not drawn as a run). Documented, `confirm`; fix with the shared note field.
- **D4. Documented unreachable places (4 route failures, 3 places).** Seiterjöchl bottom (no run or lift ends there; reached only from above) and Sonnblick (hut and town spot, 520 m from the nearest station): both in `NOTES.md` and `STATUS.md`. Fix: none without inventing a path; keep the notes.
- **D5. Huts: a few small labels.** (a) Rettenbach Market Restaurant (BEV 2,669 m, at the Rettenbach glacier base by Schwarze Schneid I) is filed under sub-area Giggijoch; it should read Glacier (only the sub-area tag). (b) Gaislach Alm says 2,040 m, BEV ground 1,970 m (-70 m; builder lists it as 2,040/1,971). (c) s'Finale has no phone. (d) Hut hours are the builder's research and match `research/huts.json` on all 18 huts, but I could not confirm any against an operator page: the status page's huts card showed "closed" for nearly every hut when I fetched it (including Gampe Alm and Eugen's from 20 Nov, Rotkogelhütte from 12 Nov), so it neither confirms nor contradicts the dates.
- **D6. Day Planner, Beginner: every level-1 plan is empty ("This ski area has no runs open at Beginner level today").** Same at Kitzbühel and Mayrhofen (their wording: "No runs at Beginner level can be reached from your start"). Sölden has 31 beginner-fit run pieces (steepest 50 m at most 22%: Giggijoch 14, Gaislachkogl 11, Glacier 4, village 2, 8.2 km of pieces in all) but none is a whole lift-served descent at that level, so the shared planner finds none. Shared planner behaviour with an area contribution (steep terrain). Fix: none in the area; mention to the owner that Beginners get no plan here.
- **D7. Day Planner, Intermediate and Advanced never reach the glacier; Intermediate stays in the village and repeats laps.** Classic and Big day from the village at 09:00, 15 Jan 2027: Intermediate uses only Gaislachkoglbahn I, Innerwald I and II, Stabele and Zentrum Shuttle, 7 runs (Piste 9, 6, 7a, 7b, 50, 1b), each run 2 to 10 times, the Innerwald T-bars 3 to 5 times each; no Giggijoch, Hochsölden or glacier. Advanced reaches Giggijoch and Hochsölden (Giggijochbahn, Langegg, Rotkoglbahn; Pistes 21, 22, 12, 11) but not the glacier (Gaislachkogl II never used either). Not an area data defect in the sense of broken links (the village to glacier route exists: 56 min to 1 h 25 in the builder's file, 12 intermediate-fit glacier pieces, 6.3 km, exist) but the glacier is a 1 h+ lift chain away and the planner's day must return to the start; Kitzbühel (Advanced only) and Mayrhofen (repeats of 5 to 12 laps per run, "no way back" warnings) show the same shape. I did not try a glacier start; cause not isolated further. Shared planner behaviour; fix is in the planner, not the area. Suggest a Lead note: for Sölden a rider starting at a glacier lift could be tested at the joint Check.
- **D8. Avalanche id re-derivation UNVERIFIED independently.** I could not run a fresh polygon test (no EAWS polygon file on disk, outside allowed contacts). What I checked: `region.json` has `euregio` / `["AT-07-20"]`; the builder's `checks/avalanche_proof.txt` lists 62 lift ends (30 lifts plus the funicular) and 5,190 run nodes all in AT-07-20, nearest other region 91 m (village edge) and the lift coordinates I computed from the OSM cache (e.g. Gaislachkoglbahn I base 46.9600/11.0094, Schwarze Schneid II top 46.9259/10.9295, Tiefenbachbahn top 46.9206/10.9185) agree with the proof file; `advplus.png` shows the Tyrol bulletin (Euregio, danger 2) for Sölden. Fix: re-derive with the AT-07 polygons at the joint Check (one command: `checks/avalanche_proof.py <AT-07.geojson>`).
- **D9. Live read entry for the trip API is not added (documented).** `db/api/index.mjs` `LIVE` entry for `soelden` and the `db/sync_*` copies are the Lead's job at the joint Check; `tests/live/live.test.mjs` copy-is-current fails until then (one of the 8 expected failing files).

## Per item

### Lifts (10): PASS
Checked: Gletscherexpress, Zentrum Shuttle, Gaislachkoglbahn I and II, Giggijochbahn, Schwarze Schneid I and II, Tiefenbachbahn, plus Giggijoch top terrain and Rotkoglbahn from the hour check. Sources: `research/lifts_official.json` / `lifts_official.json`, fresh soelden.com status page, OSM ways, BEV.

| Lift | Listed base / top | BEV at the OSM way ends | Hours vs fresh feed | Direction | Sub-area (operator) |
|---|---|---|---|---|---|
| Gletscherexpress | 2672 / 2756 | 2669 / 2751 (OSM way drawn high end first: reversed) | 08:45-16:00, last 16:00: equal | `rideDown` set (`confirm`); village-to-glacier routes ride it downhill | Giggijoch: equal |
| Zentrum Shuttle (funicular) | 1350 / 1457 | not in the BEV pass (builder's terrain 1369 / 1454, base +19, flagged) | 08:30-18:00: equal | low to high | Gaislachkogl: equal |
| Gaislachkoglbahn I | 1363 / 2175 | 1360 / 2170 | 08:00-16:00 (last descent 16:30): equal | up | Gaislachkogl |
| Gaislachkoglbahn II | 2174 / 3040 | 2170 / 3039 | 08:15-15:30 (16:00): equal | up | Gaislachkogl |
| Giggijochbahn | 1362 / 2283 | 1346 / 2275 (base -16) | 08:00-16:00 (16:30): equal | up | Giggijoch |
| Schwarze Schneid I | 2673 / 2990 | 2671 / 2986 | 09:00-16:00: equal | up | Glacier |
| Schwarze Schneid II | 2990 / 3250 | 2986 / 3243 | 09:00-16:00: equal | up | Glacier |
| Tiefenbachbahn | 2795 / 3249 | 2790 / 3245 | 09:00-16:00: equal | up | Glacier |

All 30 drawn lifts: opening time, last ride and sub-area equal the fresh page on every one (0 differences); all 30 ids and all 57 numbered run titles have a row in the feed. Altitudes are aggregator values (skiresort.com; the operator page gives none), all carry `confirm_fields`; 8 of the 10 spot-checked lifts are within 5 m of BEV at both ends, Giggijochbahn base 16 m (builder flags it). Gaislachalm (-146 m) and the other five lifts the builder lists (Mutkogl, Innerwald I and II, Karleskogl, Giggijochbahn) carry "BEV CHECK" notes. Gaislachkoglbahn II type g (gondola, listed "3SK" by the operator, a 3S): fine.

### Runs (10): PASS with defects (D2, D3)
Colour: all drawn colours equal the operator's feed (Blue/Red/Black/Ski route) for every checked run. Name: builder labels "Piste n" (the operator publishes numbers only: stated in `dataNotes`).

| Run | Colour (feed / drawn) | List length | Map length (OSM plan, my numbers) | Note |
|---|---|---|---|---|
| Piste 1 | red / R | 3000 | 2898 (4 ways) | -3% |
| Piste 7 | black / K | 800 | 952 | +19% |
| Piste 10 | blue / B | 1600 | 1226 | -23% |
| Piste 13 | blue / B | 10800 | 2055 (2 ways) | list row is a multi-piste route (research note), D2 |
| Piste 22 | red / R | 3000 | 1725 (incl. 22a 453) | -43%, D2 |
| Piste 25 | black / K | 1600 | 1192 (way 30247789, 2961 to 2563 m) | -25% |
| Piste 41 | black / K | 800 | 905 | +13% |
| Skiroute 61 | ski route / U | 300 | 370 | |
| Piste 38 (tunnel, see below) | blue / B | 8400 | about 3840 (8 ways) | -54% |
| Piste 31 (see below) | black / K | 2400 (list), 1198 (WC slope) | see below | |

- **R1. World Cup slope (Piste 31): model 1083 m / 314 m drop against 1198 m / 370 m official: outside 5% (-9.6% / -15.2%), explained.** My numbers from OSM and BEV: the line (way 317701005, `oneway`, 2991 to 2671 m) is 1024 m on the map, 1092 m slope length on BEV 2 m data (-8.8%), drop 320 m (-13.5%); the second ref-31 piece (way 440323830) is 238 m and ends at 2939 m (it does not extend the line downhill). The model figure is therefore right for what OSM draws. The explanation in NOTES holds: OSM has no piste way above the lift top (2990 m), the race start is 3040 m: 50 m of missing drop at about 31% average gradient is about 160 m of slope length, which would turn 1092 m into about 1250 m (a few per cent over). The slope is identified as ref 31 because OSM carries the whole slope as a ref-31 area (way 317701002, wikidata Q21001128, "Rettenbach (ski slope)"): a good confirmation for the `confirm` row. The card shows the official 1198 m and measured drop 320 m; it cannot say why they differ (D3).
- **R2. Glacier ski tunnel (Piste 38):** OSM way 41749537 "Gletscher Skitunnel", ref 38, 192 m, 3223 to 3216 m, drawn as part of Piste 38 (official number, colour blue, `easy` in OSM). One-way (Rettenbach to Tiefenbach) in OSM per the builder; the operator's page does not say, `confirm` question to the owner. The route village to Tiefenbach does not need it.
- **R3. Novice run:** Austria has no green; the novice-level pieces are blue. Piste 38 piece way 440604016 (168 m, 2822 to 2797 m, steepest 50 m 8.8%, `beginner` fit in `run_facts`) and the Piste 13 / 38 blue valley runs; colour blue matches the feed. See D6 for the effect on the planner.

### Huts (5): PASS (limited, D5)
Compared with `research/huts.json` (all 18 huts identical in hours and phone) and BEV at the hut point: ice Q (3048 m listed, BEV 3035 m, +43 664 96 09 368, 09:00-16:00, restaurant from 12 Nov), Wirtshaus am Giggijoch (2282 / 2281, +43 664 96 09 362), Gampe Thaya (2000 / 2002, +43 664 2466 246), Rotkogelhütte (2666 / 2660, +43 664 4428 105, 09:30-16:00 from 12 Nov), Heidealm (2130 / 2127, +43 664 5048 641, from 4 Dec). All positions plausible (within 13 m of the listed height, except Gaislach Alm, 70 m). Hours and phones not confirmed on operator pages (only soelden.com and oetztal.at were allowed; hut hours are not on the status page): UNVERIFIED externally.

### Bus times, 3 stops: PASS
Against the ÖTZTALER PDFs (`60-j27-1_13_12_26_-_04_04_27.pdf`, `52-57-j27-1_13_12_26_-_04_04_27_misch.pdf`, read 7 Dec 2026): line 60 towards Obergurgl, Giggijochbahn (E) first 07:50, last 18:05, 56 departures; Postamt 07:51 / 18:06 / 56; Gaislachkoglbahn (D) 07:55 / 18:10 / 56; the 10 minute spacing of `region.json` and the 600 s bus link (Gaislachkoglbahn I to Giggijochbahn) are right. Dorfbus 54 Granbichl Schwalbennest: 07:30 to 17:40, 10 departures (07:30 08:40 09:25 10:10 10:55 13:45 15:25 16:10 16:55 17:40). All equal `research/transport.json`. Postamt in the opposite direction (07:53 to 17:48, 53) is a different list row: fine.

### Avalanche: PASS (D8)
`euregio` / `AT-07-20` in `region.json`; area test passes; Advanced Plus brief in `docs/areas-austria-italy/screens/soelden/advplus.png` reads "Province of Tyrol's bulletin" danger 2 for Sölden with the dev fixture `soelden-calm` (labelled as dev). Independent polygon check not done (D8).

### Season, weather, towns, flags, files: PASS
- Season (soelden.com ski-resort-news, read 7 Dec 2026): winter area 06 Nov 2026 to 18 Apr 2027, glacier ski area 09 Oct 2026 to 02 May 2027: equal to `areas` (`open` / `close`) and `season`. The Gaislachkogl I and II start 12 Nov is not on that page (builder's other source): UNVERIFIED. The page also says the Glacier Road is open for the last time to 8 Dec, the Giggijoch playground and Funcross/Funslope open 10 Dec, SB Panorama Giggijoch open at weekends only to 13 Dec: none affects the area data.
- Weather: exactly 10 points, all inside the box, all `confirm`, coordinates match the lift ends (Gaislachkoglbahn II top 46.9425/10.9672 at 3040 m, Schwarze Schneid II top 46.9259/10.9295 at 3250 m, Tiefenbachbahn top 46.9206/10.9185 at 3249 m, valley stations 1362 to 1470 m): plausible spread valley / mid / top.
- `bookingTowns`: Sölden and Hochsölden; `tripPrice` 170 +/- 60 EUR, `confirm: true`, `source` and note say "estimate from part-dated samples": ok. `hidden: true`. `dataNotes` has OpenStreetMap, ODbL, BEV ("Bundesamt für Eich- und Vermessungswesen") and Copernicus GLO-30.
- `git diff --stat release/areas-austria-italy...area/soelden`: 37 files, only `source/regions/soelden/*`, `tests/areas/soelden.test.mjs`, `tests/conditions/fixtures/soelden-calm.json`, 3 screenshots under `docs/areas-austria-italy/screens/soelden/`. None of `index.html`, `source/app/index.html`, `regions/`, `db/migrations/`, `version.json`, `db/api/*`, shared code. The seed SQL is not applied (re-runnable, tested).

### Cross-sector routes: PASS with defects (D1, D4); not re-run
Read from `checks/route_check_result.txt` and `route_check_key_times.txt` (Fri 15 Jan 2027): 492 of 496 found, key journeys 22 of 22 at 08:00, 11:30 and 17:30. Village to Rettenbach glacier (top of Schwarze Schneid II) 56 min at 11:30 / 1 h 10 at 08:00 (Giggijochbahn, Silberbrünnl, Einzeiger, Gletscherexpress, Schwarze Schneid I and II); village to Tiefenbach (top of Tiefenbachbahn) 1 h 11 / 1 h 25 (same chain plus Tiefenbachbahn); way back from Tiefenbach 36 min (Seiterkarbahn). The lift chain agrees with the lift list and the OSM ends I checked (Einzeiger top 2766, Gletscherexpress top 2756, Schwarze Schneid I base 2673). I attempted a live re-run on the builder's prebuilt page; port 8701 had become busy, so no re-run. The 4 failures (3 places: Seiterjöchl bottom twice, Sonnblick hut and spot) are documented. The stopgap is flagged in data and NOTES, not user-visible (D1).

### Day Planner: PASS with defects (D6, D7)
Method: builder's prebuilt `test.html` per area (clock 15 Jan 2027 11:30), `window.__dayplan.plan` with level, `dayType` classic and big, start the town place, 09:00 to 16:00, hut lunch 12:30.

| Area | Beginner | Intermediate | Advanced |
|---|---|---|---|
| Sölden | empty ("no runs open at Beginner level") | 75 steps, 52 km, 17 lifts, village side only, 7 runs repeated | 67 steps, 47 km, Gaislachkogl I, Giggijochbahn, Langegg, Rotkoglbahn, 14 runs; no glacier |
| Kitzbühel | empty | empty ("No runs at Intermediate level can be reached from your start") | 66 steps, 53 km, 13 runs |
| Mayrhofen | empty | 65 steps, 44 km, 15 runs repeated, "no way back" warnings | 65 steps, 50 km, 7 runs |

Same shape in all three areas, so mainly shared planner behaviour. The empty Beginner plan and the village-only Intermediate plan are real limits of the Sölden terrain as the planner sees it (D6, D7).

### Live adapter (`aust/shared` 2ca1317): PASS
- `tests/live/soelden.test.mjs` run from a scratch copy (adapter files from `git archive 2ca1317` plus the area folder): 6 of 6 pass (31 lifts, 59 slope rows, groups 10/12/9, hours per lift, last descent, "Piste Nr. 19" twice, bad page fails safe, built-area ids, status.js block).
- My own fresh GET through the parser (7 Dec, evening): 31 lift rows (26 open), 59 slope rows, 0 drawn lift ids missing, 0 official run names missing; "Piste 19" first row keeps its name, second row is "Piste 19 (row 2)" and takes the OR of both states; hours and last descent equal the fixture format. The parser reads the real structure (`<section ... live-infos ... data-data>` escaped JSON, `items[].detail.type` lifts / tracks, `groups`), and returns nothing, not wrong data, if the markup changes. Live page is about 1 MB: the builder's 10 minute 08:00-17:00 polling rule is right.
- `region.json` `live` -> `{"adapter": "soelden", "source": ".../live-information/status", "minItems": 25, ...}`: points at the adapter. Terms: robots allow, no clause against it (`open_with_caution`), owner decision A3 pending. `db/api` entry is the Lead's (D9).

### Tests
`node --test tests/areas/soelden.test.mjs`: 9 of 9 pass. Per-file run of all 33 files in the builder's worktree: 25 pass, 8 fail, all expected: 4 DB-only needing `pg` (`tests/areas/catalogue`, `tests/groups/groups`, `tests/live/daily`, `tests/strava/server`) and 4 db/api copy checks (`tests/conditions/api`, `tests/conditions/foundation` "trip API copy is in sync", `tests/live/live`, `tests/weather/api`). No Sölden-specific failure.
