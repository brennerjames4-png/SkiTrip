# Gudauri: Verifier report (card G)

Independent check of branch `area/gudauri` (head c197ece), 7 Dec 2026. No data or code changed. Live reads: gudauri.com/winter/ski-lifts.html (one fetch), NBG USD rate API (one fetch), Open-Meteo for 42.4813 N 44.4932 E (one fetch). mta.ski, skiresort.com and Priceline were not fetched (mta.ski is in test mode per research; the others are aggregators). OSM was checked through the built `data.json` only (the cached Overpass file has no way geometry in a readable form, so raw OSM length was not re-measured). `source/app/index.html` was assembled twice for the route check and restored with `git checkout`. Nothing pushed, applied or deployed.

## Summary

| # | Check | Result |
|---|---|---|
| 1 | Lifts (12 drawn, 3 not drawn) | PASS (notes D3, D4) |
| 2 | Runs: names, numbers, colours | PASS. Lengths: FAIL for part of the runs (D2) |
| 3 | Huts (4) | PASS (thin data, all flagged) |
| 4 | Bus: none invented | PASS |
| 5 | Avalanche: no key, no off-piste content | PASS |
| 6 | Season dates, hours, night skiing | PASS (D5, note) |
| 7 | Currency, tz, difficulty, country, tripPrice, town cards | PASS (D1, D6) |
| 8 | Weather points and model | PASS |
| 9 | Size claim about 34 km | PASS |
| 10 | Gudauri to Kobi/Truso both ways, no islands | PASS (D7) |
| 11 | Attribution, live status none | PASS |
| 12 | Test suite | PASS (only the expected 5 failures) |

Tally: 12 checks, 11 PASS, 1 PASS with a partial FAIL (item 2 length). No blocking defect.

## Defects

- **D1 (should-fix)** Trip finder cards and the level split count the idle Sadzele runs. `data.json` runs minus Sadzele: 33,927 m (the "about 34 km"), but `bookingTowns.levels` says 37.6 km and B 61 / R 22 / K 7 / G 11, because `tripMix` counts every named run, and Sadzele runs (6,490 m, no working lift) are included. All the black (7 %) is Sadzele 3, which no lift reaches. Without Sadzele the split is B 73 / R 13 / G 13 / K 0 and 31.1 km of named runs. Headline says 34 km, card says 37.6 km. Fix: decide the Sadzele question (owner Q6): hide the runs, or accept and add a note to the town card text ("includes idle Sadzele runs").
- **D2 (should-fix)** Length checks. The builder's validation table in NOTES.md is empty (no official drop is published for any run; known `build_region.py` crash, STATUS shared request 4), so no automated 5 % check ran. My check, `data.json` pieces summed against the official catalogue length (`runs_official.json`):

  | Run | Official m | Model m | Diff | Model drop (run_facts) |
  |---|---|---|---|---|
  | Tatra 1 | 3,080 | 3,143 (2,927 + 216) | +2.0 % PASS | 531 + 22 m |
  | Soliko 1 | 2,742 | 2,817 | +2.7 % PASS | 540 m (Soliko lift vertical 543) |
  | Goodaura 1 | 2,850 | 2,730 | -4.2 % PASS | 545 m (gondola vertical 553) |
  | Kobi 2 | 2,345 | 2,365 | +0.9 % PASS | 434 m |
  | Firni 2 | 2,418 | 2,306 | -4.6 % PASS | 251 m |
  | Pirveli | 1,200 | 1,162 | -3.2 % PASS | 159 m (lift vertical 158) |
  | Sportuli 1 | 2,692 | 1,909 | -29 % FAIL | 417 m |
  | Kikilo 1 | 2,113 | 1,756 (1,149 + 607) | -17 % FAIL | |
  | Kudebi 2 | 1,667 | 1,113 (643 + 470) | -33 % FAIL | |

  Official drops are not published, so drop vs official cannot be checked; model drops agree with the operator lift altitudes where a run runs the full lift (Soliko, Goodaura, Pirveli). The shortfalls are OSM naming only part of a run (Sportuli 2, 1,277 of 2,749 m, is similar). Kudebi 1 pieces sum 2,504 m against 1,366 official (parallel ways: not reconcilable by sum). Fix: note it in NOTES.md; nothing to rebuild.
- **D3 (note)** Kikilo base and New Goodaura top. The operator page (re-fetched): Kikilo 2500-2750, New Goodaura 2192-2560. Built uses the terrain height of the OSM station (Kikilo base 2342, New Goodaura top 2383), flagged `alt`, operator value kept, owner Q3 open. Correct and honest; the card will show a figure different from the operator page.
- **D4 (note)** Snow Park drawn line is the old chair (839 m); operator says a 620 m drag. Flagged in the lift note. Kikilo drawn 1,294 m against 1,400 official (-7.6 %), New Goodaura 1,234 against 1,300 (-5.1 %); the other ten lifts are within 4 % of the operator length.
- **D5 (note)** Season. 20 Dec open (research: operator announcement via madloba.info), 18 Apr close (skiresort.com only). The "unconfirmed" caveat is in `seasonNote` text only; `areas[0]` has no structured `confirm` and the Help footer ("Seasons: ... 20 Dec-18 Apr") shows both dates without a caveat. Hours 10:00-17:00 come from research (operator pages lifts-today / mta.ski); the ski-lifts page I re-read lists no hours; the plan table row cites Wikipedia 10:00-16:00. All lifts carry `hrs`. Night skiing (operator page: Fridays and Saturdays 20:00-22:00 on the run under Pirveli, "in recent seasons", 2026/27 schedule "has not been published yet") is flagged in `seasonNote`, not shown. Fix (optional): add a `confirm` on the area close date if the shared code supports it.
- **D6 (note)** Town cards. Both cards carry identical level split, 12 lifts, same slopes (stated). New Gudauri text names Black Dog Bar, which is not placed on the map (not in OSM, listed in NOTES gaps). The "Gudauri" village marker is about 1.6 km from the Pirveli bottom station, so "Gudauri to Top of Pirveli" routes via Shino and takes 29 min; harmless.
- **D7 (note)** The router rides the Truso gondola downhill ("Ride Truso Gondola, down") to reach the Kobi valley station, since Kobi 3 is not in OSM. The operator page does not say the gondola carries down-riders; the Kazbegi side is outside the main skiing, so this is an assumption worth one line to the owner (Kobi gondola last-ride and ticket questions are already owner Q5).

## 1. Lifts (operator page re-fetched: 4 gondolas, 6 chairlifts, 4 drag lifts, 1 carpet)

All 12 drawn lifts match the operator row on type, seats, length, bottom and top altitude, except the two flagged conflicts (D3). Hours: one resort-wide 10:00-17:00, `hrs` flagged on all. Operator lengths vs `lifts_official.json` all equal.

| Lift | Type, seats | Operator alt | Built zb-zt | Drawn m / operator m | Direction |
|---|---|---|---|---|---|
| Pirveli | open chair, 6 | 1989-2147 | same | 988 / 928 | up |
| Soliko | closed chair, 6 | 2146-2689 | same | 2266 / 2231 | up |
| Shino | open chair, 6 | 2187-2724 | same | 2326 / 2352 | up |
| New Goodaura | closed chair, 6 | 2192-2560 | 2192-2383 (D3) | 1234 / 1300 | up |
| Kikilo | closed chair, 6 | 2500-2750 | 2342-2750 (D3) | 1294 / 1400 | up |
| Kudebi | closed chair, 6 | 2665-2993 | same | 1257 / 1230 | up |
| Goodaura | 10 gondola | 2157-2710 | same | 2367 / 2360 | up |
| Firni (Kobi Pass) | 10 gondola | 2710-2963 | same | 2007 / 1992 | up |
| Kobi | 10 gondola | 2519-2963 | same | 2282 / 2271 | up |
| Truso | 10 gondola | 2000-2519 | same | 2787 / 2837 | up |
| Snow Park | drag | 2720-2850 | same | 839 / 620 (D4) | up |
| Zuma | drag | 2150-2210 | same | 297 / 317 | up |

Direction: `zb` < `zt` for all 12, and a bilinear sample of `hm.txt` at each polyline's first and last point gives start lower than end for all 12 (my sampler is a few tens of metres off the app's absolute heights, so only the ordering is claimed); the build report says 0 flipped. Every altitude not equal to the operator's is marked (`alt` on all 12, `altitudesFromTerrain` on the two). Not drawn (not in OSM): Alpina (drag, 220 m), Bombora (drag, 257 m), Juvenile magic carpet (150 m). OSM-only Sadzele chair (idle) and Khada chair (off the operator list) are left out; the operator page says both. Note the operator page says Kobi pass gondola is "KOBI PASS (FIRNI)": built name "Firni (Kobi Pass)" fine.

## 2. Runs

- Names and numbers: the operator numbers no runs (names plus a digit per lift); `no` is null everywhere and `numberedAreas` is empty. 22 of 36 official runs matched; the 14 missing are listed in NOTES.md and match `research/runs_official.json`.
- Colours: `difficulty: "ge"` is a key of `pistes.SCHEMES` (`regionkit/pistes.py`, green/blue/red/black; novice maps to G). Built `data.json` colours against the research catalogue, all runs: Pirveli G, Tatra 1 B, Soliko 1 B, Sportuli 1/2 B, Zuma 1/2 G, Goodaura 1/2 B, Sadzele 1/2 R, Sadzele 3 K, Kudebi 1/2/3 R, Snow Park 1 G, Khada 1 B, Firni 2 B, Kobi 2 B, Kikilo 1/2 B, New Goodaura 1 G: all match the catalogue (12 OSM-vs-catalogue disagreements in the mismatch log, catalogue used as the builder says). The Sadzele/Kikilo/New Goodaura 1 catalogue-vs-map conflicts remain `confirm` in the research. Lengths: see D2.

## 3. Huts

Four huts (Khada Hut, Vitamin Cafe, Kudebi top cafe, "2300"), all carry `u: [hrs, pos]`. No phones in any (none found). Hours: Khada "11:00-17:00 daily" from an aggregator (wanderlog), labelled as such; the other three blank. Positions from OSM. Nothing is claimed that the research does not source. Not checked against any venue site (none found by research). PASS as honest thin data.

## 4. Bus

`research/transport.json` has `lines: []`; the built `roads.json` links list is empty (0 bus, 0 walk links in the build report). NOTES.md says why (dataNotes "There is no public ski bus"; Decisions "Transport: none published"). The research flags the absence as unconfirmed by the operator. PASS.

## 5. Avalanche

`region.json` has no `avalanche` key (the only "avalanche" text is the seasonNote sentence). `cond.js` render: `if(!REG.avalanche&&!FIX)` shows "There is no avalanche bulletin source for this area yet, so SkiTrip shows no off-piste information here." Q4 is recorded in `docs/five-more-areas/SESSION-STATE.md` (Q4, owner emails Avalanche Georgia, nobody contacted) and in STATUS.md owner question 2. The generic "Flag N/NE/E > 2400 m" overlay button is still shown (builder's request 3). Phone screenshot not re-taken.

## 6-7. Season, settings, trip

- Season 2026-12-20 to 2027-04-18 in `region.json` (D5). `tz` Asia/Tbilisi, `currency` GEL, `difficulty` ge, `country` GE, `hidden` true, `showUnconfirmed` true.
- `tripPrice` 130 +- 40 GEL, per person, `confirm` true, two sources. NBG rate re-fetched: USD 2.5902, 2026-12-05. Arithmetic: 85 x 2.5902 = 220.2, 122 x 2.5902 = 316.0 GEL a room; halved 110.1 to 158.0 each; 130 +- 40 = 90 to 170 covers it. PASS. The Priceline page itself was not re-fetched; it is stated not winter-dated.
- Town cards: split B 61 / R 22 / K 7 / G 11 matches the named-run length in `data.json` (22,844 / 8,126 / 2,504 / 4,097 of 37,571 m; rounds to 101, the app rounds each) (D1). Booking `Gudauri, Georgia` and `New Gudauri, Georgia`; Airbnb `Gudauri--Georgia` and `New-Gudauri--Georgia` build `https://www.airbnb.com/s/<ab>/homes?...` as `trip.js` expects: sensible.

## 8. Weather

All 10 points sit within 6 m of a lift end station (distance computed from lat/lon against `data.json` polylines), altitude equal to the operator altitude of that station, ids cited. The main point is Kudebi top (2993 m). Open-Meteo re-run for 42.4813 N 44.4932 E: grid elevation 2396 m, temperatures -9.6, -9.5, -9.5 C, consistent with NOTES (model grid 2396 m vs a 2150 m slope; stations 1989-2993 m). No regional model covers Georgia; `best_match` is reasonable and the band correction handles the gap. PASS.

## 9. Size

`data.json`: 48 run pieces, 40,417 m; minus Sadzele (865 + 740 + 575 + 189 + 1,740 + 2,221 + 160 = 6,490 m) = 33,927 m, which includes 2,846 m of unnamed link ways. NOTES.md "about 34 km" matches. `placesText` and the NOTES "Headline and description say about 34 km" agree: `placesText` says about 34 km; `headline` is just the names. The trip card says 37.6 km (D1).

## 10. Routes

Re-run `checks/route_check.py --lifts` (clock Fri 15 Jan 2027 11:30 Tbilisi, assembled page, Playwright): 30 of 30 village-to-lift routes found both ways, 0 failed, no page errors; so no graph island among drawn lifts. Default pairs also re-run with full text: Gudauri to Bottom of Truso 40 min (Shino, Firni, ski Kobi 2, Truso gondola down), back 36 min (Truso up, ski Kobi 2, Kobi gondola up, ski Firni 2 / Tatra 1, walk 0.3 mi); New Gudauri 44 min / 38 min; Pirveli to Truso 62 min, back 40 min. Both directions work (D7).

## 11. Attribution and live status

Help footer: "Map data (c) OpenStreetMap contributors (ODbL)" plus `dataNotes`, which carries the Copernicus GLO-30 text with "heights and gradients are approximate" and the ESA WorldCover credit. Live status none, reason and re-check trigger written in NOTES.md ("Live status: none (policy, plan section 7)"). No `live` key in `region.json`. PASS.

## 12. Tests

`node --test $(find tests -name '*.test.mjs')`: 195 tests, 189 pass, 5 fail: `tests/areas/catalogue`, `tests/groups/groups`, `tests/live/daily`, `tests/strava/server` (the 4 known DB failures) and `tests/weather/api` "the trip API carries the current copy of wxpoint.js and the areas' weather points" (needs `node db/sync_wx.mjs` by the Lead). Nothing else failed.
