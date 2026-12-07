# Mayrhofen: Verifier report (card G)

Independent check of branch `area/mayrhofen`, 7 Dec 2026. Sources used: the operator page mayrhofen.at "ski-pass-prices-opening-hours" (one fetch), the operator piste-map / open-lifts page (one fetch), the operator Harakiri page (one fetch), four hut sites (one fetch each: gschoesswandhaus.at, penkentenne.com, stieralm.com, lattenalm.at), the live avalanche.report bulletin AT-07 of 7 Dec (one fetch), the EAWS micro-region polygons `regions.avalanches.org/micro-regions.geojson` (one GET), and a recompute from the committed data plus the page's own router. `/graphql` was not touched. No data or shared code changed; `source/app/index.html` was re-assembled once and restored with `git checkout`. Nothing pushed, applied or deployed. Overpass and the build pipeline not run.

## Summary

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Lifts: times, dates, type, direction, same-name lifts | **PASS for the four operator-listed lifts and the 8:30 line; FAIL for Eggalm / Rastkogelbahn / Finkenberger Almbahn hours (D3); altitudes not checkable** | Section 1 |
| 2 | Runs: name, number, colour, length; shortfalls | **PASS for names and numbers; FAIL for Knorren 33 colour (D1); shortfalls are wider than the builder lists (D2)** | Section 2 |
| 3 | 5 huts | **PASS** (5 of 5 phones; hours match or are honestly "not published") | Section 3 |
| 4 | 3 runs within 5% | **FAIL for length (Harakiri 8.5% short, BlackAttack 25%); PASS for steepness** | Section 4 |
| 5 | Bus times, Ahorn walk | **PASS** (low D5) | Section 5 |
| 6 | Avalanche | **PASS** | Section 6 |
| 7 | Season dates | **PASS** | Section 1 table |
| 8 | Routes both ways, walks | **PASS** | Section 8 |
| 9 | Q3 no live status | **PASS** | Section 9 |
| 10 | Q5 Tux spots | **PASS** (removal not exercised) | Section 10 |
| 11 | Currency, hidden, level split | **PASS** | Section 11 |
| 12 | Camera at phone size | **PASS with one low note (D8)** | Section 12 |

## 1. Lifts (and season, item 7)

Operator page (mayrhofen.at ski-pass-prices-opening-hours), as fetched:
| Lift | Operator | Built (`lifts_official.json`) | Result |
|---|---|---|---|
| Penkenbahn | 4 Dec-11 Apr; 8:30-17:00 to 24 Dec, 8:00-17:00 from 25 Dec; last ascent 16:30 | same dates and hours | PASS |
| Horbergbahn | same as Penkenbahn; last ascent 16:30 | same | PASS |
| Möslbahn (and 6SB Schneekar) | 12 Dec-4 Apr; 8:30/8:00-17:00; last ascent 16:00 | 12 Dec-4 Apr, same hours | PASS |
| Ahornbahn | 12 Dec-4 Apr; 7:30-17:00 daily | `open 07:30`, close 17:00, 12 Dec-4 Apr | PASS |
| General lift hours | 8:30-16:00 until 24 Dec, 8:00-16:00 from 25 Dec; season 4 Dec-11 Apr | the 8:30 line used for 53 lifts | **The builder is right and the research (08:00-16:00 flat) was wrong** |

- Ahorn sector lifts (Ahorn chair, Filzenalm, Filzenlift, Übungslift, Ebenwald) carry 12 Dec-4 Apr in the built hours: matches the Ahornbahn dates (the operator gives no per-lift dates; assumption flagged `hrs`). Season end 11 Apr in `region.json`; Ahorn and Möslbahn end 4 Apr, stated in `seasonNote`. PASS.
- Names against the operator open-lifts list: Penken Express, Lärchwald, Knorren, Penkenkuli, Babylift Penken, Tappenalm, Schneekar, Gerent, Unterbergalm, Sun-Jet, Mittertrett, Kombibahn, Ahorn 8SB, Ebenwald, Filzenlift, Filzenalmlift, Übungslift all present. Horberg Shuttle and the Übungsland / ExerciseArea carpets are skipped by the builder (carpets rule). 
- Directions: spot-checked from `data.json` polylines (bottom first, `zb` < `zt`): Penkenbahn 654-1790, Ahornbahn 670-1968, Horbergbahn 620-1645, Möslbahn 1377-1934, Rastkogelbahn 1275-2112, Eggalm 1284-1950, Penken Express 1720-2010, Gerent 1841-2269: all drawn base to top. Types match the research (g, c, s).
- Altitudes: the operator does not publish them (research says skiresort.info, aggregator). NOT CHECKABLE against the operator. Plausible against the terrain model (Gerent top 2269 vs model 2253).
- Same-name lifts (each has its own row): Lämmerbichl chair (1845-2285) and J-bar (2079-2125) and Übungsland Lämmerbichl (2095-2115) separate; Übungsland Penken 1 (drawn 105 m, official 110 m) and 2 (drawn 122 m, official 104 m); Kinderland Horberg (drawn 161 m, official rope tow 107 m or carpet 85 m). The pairings are plausible; Penken 1/2 lengths fit in the right order; Kinderland Horberg's drawn way is 50% longer than either official line (D6, low). All carry `alt` and `hrs` unconfirmed flags. Übungsland Mösl rope tow and the 150er Minilift not drawn (as the builder says).

## 2. Runs

- Names and numbers match the operator list for all 20 Penken-Horberg and 8 Ahorn pistes (10-16, 25 x2, 26-34, Rennstrecke Sun-Jet; 1-5, 4a, Ahorn Skiweg): in `data.json` all except Rennstrecke Sun-Jet and Ahorn Skiweg are present (the builder says so). PASS.
- Colours: the operator pages carry no colours; the research cites the 2026/27 Zillertal 3000 panorama (not in the repo: `source/reference/mayrhofen/` is absent from this worktree, so I could not re-read it). Built: Gerent 10 red, 11 blue, DevilsRun 12 black, BlackAttack 16 black, Tappenalm 14 blue, Harakiri 34 black, Ahorn 1/2/4a blue, 3 red, 4 red. Austrian scheme (B/R/K) is used. NOT CHECKED against the map. Two colours looked odd and could not be settled: Ahorn TalAbfahrt 5 is built **black** (3.3 km, max 78%, model); the other Ahorn runs are blue/red.
- **Knorren 33**: the patch (`patches.json`) names three OSM ways as the red 33, but `data.json` shows Knorren 33 only as **black** (4 pieces, 2,272 m); Knorren 32 is red (1,863 m). The research has red 33 (700 m) and black 33b (700 m). The page therefore shows one black run of 2,272 m under a number whose official black part is 700 m (D1).
- Shortfalls: Gerent 3,375 vs 4,800 and Gschößalm 1,123 vs 3,300 are OSM coverage (named ways are only part of the run), not wrong figures. But the same gap appears on most runs (D2).

## 3. Huts (own sites)

| Hut | Built | Site | Result |
|---|---|---|---|
| Gschößwandhaus | daily from 13 Dec, kitchen to 14:30, +43 5285 62880 | "ab 13. Dezember täglich geöffnet", "warme Küche bis 14.30", T +43 5285 62880 | PASS |
| Penkentenne | daily 08:30-16:30 from 4 Dec, +43 5285 62115 | "Ab 4. Dezember", "Täglich geöffnet 8:30-16:30", +43 5285 62115 | PASS |
| Stieralm Mountain Club | daily 09:00-16:45, +43 676 4677978 | "täglich 9:00 - 16:45", +43 676 467 79 78 | PASS |
| Jausenstation Lattenalm | early Dec-31 Mar, 09:30-16:45, closed Tuesday, +43 5287 87468 | "Anfang Dezember bis 31. März", 09:30-16:45, "Dienstag Ruhetag", 05287 87468 | PASS (the site also lists a mobile) |
| Lärchwaldhütte | 08:30-17:00 (mayrhofen.at), +43 676 7353977 | page not fetched | NOT CHECKED |

Fourth fetched hut counted: four of five checked, all match; Lärchwaldhütte not checked.

## 4. Length and drop against official (model = `run_facts.json`, GLO-30, approximate)

| Run | Official | Model | Difference |
|---|---|---|---|
| Harakiri (34) | research 1,200 m; operator Harakiri page says "Total length of the descent: 2 km", steep section 400 m, up to 78% | 1,098 m in two pieces (672 + 426), max slope 75.1% (pitch 72.8%), top 2063, bottom 1688 (drop 375 m) | length -8.5% vs research (outside 5%); vs the page's 2 km it is -45%. **Operator's own two figures disagree** (D2). Steepness 75.1 vs 78: -3.7%, inside 5% |
| BlackAttack (16) | 2,000 m | 1,510 m (1,402 + 108), drop 1916-1428 | -24.5% |
| Ahorn Süd (1) | 1,600 m | 1,298 m | -18.9% |
| Ahorn Nord (2) | 1,100 m | 905 m | -17.7% |
| Penken Gschößalm (25) | 3,300 m | 2,346 m named in data (1,123 per builder's table) | -29% |

Drops are not published by the operator; only the model drops exist. NOT CHECKABLE for drop.

## 5. Bus and walks

From `research/transport.json` (2025/26 sheet, 2026/27 not found: every line `confirm`, as the builder says): line C Horbergbahn 08:35, Penkenbahn Hauptstraße 08:45, Ahornbahn 08:47 (10 min and 2 min); C Ahornbahn 08:08, Bahnhof 08:15, Horbergbahn 08:23; D Penken Hauptstraße 07:57, Ahornbahn 08:00, Bahnhof 08:05, Horbergbahn 08:20.
`roads.json` links: Penkenbahn-Ahornbahn bus 720 s = 2 min ride + half the 20-minute interval: matches. Penkenbahn-Horbergbahn 1,200 s = 10 min + 10: matches C. Ahornbahn-Horbergbahn 1,320 s: matches the C forward leg (12 min) + 10; the reverse leg (Ahorn to Horberg) is 15 min on C, 25 on D (D5, low).
Ahorn link walk: bottom stations are 348 m apart (straight line from `data.json`); the router used the walk in both directions (Penken top to Ahorn top 43 min including bus, Ahorn top to Penken top 30 min with walk). Plausible.
Stop coordinates are null: bus times are not compared against stop positions. I did not re-fetch the 2025/26 PDF: NOT CHECKED against the sheet.

## 6. Avalanche

- Live bulletin 7 Dec: AT-07-15 Tuxer Alps West, AT-07-16 Tuxer Alps East, AT-07-23-01 Zillertal Alps Northeast, AT-07-23-02 Zillertal Alps Northwest (names match `region.json`).
- Point-in-polygon of lift stations (my own run on the EAWS micro-regions; `p` coordinates are x east and z = minus north from the region origin): all six Ahorn lifts, both ends, in **AT-07-23-01** (the Ahornbahn valley station included); all five Eggalm lifts (Eggalm, Eggalm Nord, Lattenalm and the others) in **AT-07-15**; Rastkogelbahn, Horbergjoch, Lämmerbichl, Horbergbahn, Möslbahn, Finkenberger Almbahn, Ebenwald-side Penken lifts in **AT-07-16**; one exception: Penkenbahn valley station falls in AT-07-23-01 (top in -16). The builder's -01 for Ahorn is right; the listed regions cover every lift. PASS.
- Advanced Plus brief for Euregio and the fixture `tests/conditions/fixtures/mayrhofen-calm.json`: NOT CLICKED through on the page (no brief render run); the fixture exists and holds the 7 Dec bulletin. `source/app/avalanche.js` was not changed by the branch (diff shows no app files).

## 8. Routes (page router, iPhone 390x844, clock Fri 15 Jan 2027 11:30, network blocked)

OK Top of Penkenbahn to Top of Ahornbahn 43 min (bus and walk); Ahornbahn to Penkenbahn 30 min (walk); Mayrhofen to top of Horbergbahn 34 min, back 43 min (bus, walk, Lärchwald run); Mayrhofen to top of Kinderland Horberg 27 min, back 22 min (walk and bus); Mayrhofen to top of Rastkogelbahn 1 h 10 (Penkenbahn, Kombibahn, 150er Pendelbahn, Eggalm Nord, Rastkogelbahn), back 1 h 10 (Horbergjoch, Wanglspitz, bus, walk); Vorderlanersbach to Penkenbahn top 56 min. Two of my test routes failed only because my regex ("^Eggalm$") matched no place name (the place is "Top of Eggalm"): not a defect.
Walks: Horbergbahn to Kinderland Horberg 249 m straight; Eggalm to Hinteranger 474 m straight (bottom to bottom): plausible, not teleports. Page errors: none.

## 9. Q3 no live status

`region.json` has no `live` key; the only "live" text is "No live lift or slope status is shown for Mayrhofen." `git diff release/five-more-areas...HEAD -- source/app db tests` is two files: `db/api/index.mjs` (the WX and COND area tables with Mayrhofen added) and the fixture; no change to `status.js`, `live_parsers.js` or `avalanche.js`. No `graphql` in any area JSON or db seed. `assemble.py` printed no Mayrhofen live warning. PASS.

## 10. Q5

Nine spots carry `q5: true` in `research/spots.json` (Vorderlanersbach: Das Lokal, Hexenkessel, Pizzeria Platzl; Lanersbach: Tuxer Grillkuchl, City Café Bar, Restaurant Swings, Pizzeria Alpenrose, Dorfbar Ratschkathl, Pizza Zillertal Lanersbach); the two Tux town labels carry `q5` in `build.json`. No Hintertux place. Removal steps are in NOTES.md; not exercised. PASS.

## 11. Currency, hidden, level split

`currency: "EUR"`, `hidden: true`. Booking-town level split Mayrhofen 33/50/12/5 equals my recompute from `data.json` named run length (B 33, R 50, K 12, U 5, 125 km, 43 lifts). PASS.

## 12. Camera

`phone-overview.png`: the whole area is visible (Hippach, Mayrhofen, Vorderlanersbach labels, Ahorn at right, Tux end at the left). The Eggalm end touches the left edge; the Lanersbach town label does not appear. Nothing else is cut (D8).

## Defects

**D1 (medium): Knorren 33 drawn black.** `data.json` has Knorren 33 only as black K (4 pieces, 2,272 m) although the patch says the ways are the red 33; official is red 33 (700 m) plus black 33b (700 m). Colour and length are wrong for this run.

**D2 (medium): run lengths short on most runs, official Harakiri figure disputed.** Against research lengths: BlackAttack -24.5%, Ahorn Süd -18.9%, Ahorn Nord -17.7%, Gschößalm and Gerent as the builder says, and Harakiri -8.5% (operator's Harakiri page says 2 km total, research says 1,200 m). Familienabfahrt is 20% over (2,398 vs 2,000 m, 13 pieces: possible duplicate ways). The builder's NOTES list only two shortfalls; the cards show the measured length, so the shortfall is OSM coverage, not typed data, but the comparison table should list all and Familienabfahrt should be checked for double-counting.

**D3 (medium): Eggalm, Rastkogelbahn and Finkenberger Almbahn hours have no source.** The operator page gives no hours for them (08:30-16:30, 08:45-16:30 then 08:30, 08:15 from 25 Dec): the research rows have `source: None`. Rastkogelbahn and Eggalm carry no unconfirmed flag; Finkenberger Almbahn 1 and 2 do. Flag all three unconfirmed.

**D4 (low): Kombibahn Penken.** Operator: last descent 16:30; built closing 16:00 (flagged `hrs`). Probably ride versus last descent mix-up.

**D5 (low): bus links are symmetrical,** but C and D differ by direction (Ahornbahn to Horbergbahn 15 min on C, 25 on D; built 22 min total). Within the stated 2025/26 caveat.

**D6 (low): Kinderland Horberg drawn 161 m** against official 107 m rope tow or 85 m carpet; pairing is `confirm`, plausible.

**D7 (low): Ahorn TalAbfahrt 5 is built black;** the colour could not be checked (map not in this worktree). Penkenbahn valley station sits in AT-07-23-01 although NOTES says Penken lifts are all AT-07-16: cosmetic.

**D8 (low): Tux end near the left edge at phone size;** Lanersbach label not visible.

## What I could not check

Run colours against the panorama map (file absent); lift altitudes (operator publishes none); Eggalm, Rastkogel, Finkenberg hours (no operator source); Lärchwaldhütte; run drops (not published); the 2025/26 and 2026/27 ski-bus sheets; the Advanced Plus brief rendering for Euregio on the page; Q5 removal in practice; the Mountopolis downloadable piste map.
