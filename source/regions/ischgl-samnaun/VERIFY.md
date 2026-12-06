# Ischgl-Samnaun: Verifier report (card G)

Independent check of branch `area/ischgl-samnaun` at d273af1, 6 Dec 2026 (evening), against primary pages fetched the same evening
(ischgl.com, Euregio and SLF bulletins, the Ischgl Weiler bus PDF) and a recompute from the built files. I did not research or build this area.
Nothing in the data was changed. Raw fetches are in the session scratchpad only.

## Summary

| # | Check | Result | Evidence (short) |
|---|---|---|---|
| 1 | 10+ lifts: name, type, altitudes, hours | **FAIL** (minor) | All 46 official rows matched for name and altitudes, hours match the operator table for every lift checked. But 4 lifts still carry terrain/estimated figures although the official page now publishes real ones (D1) |
| 1b | Lift direction | **PASS** (not re-derived) | 0 reversed per the build report; every drawn lift has base below top. G2 Schwarzwasserlift is 1697 to 1687 m on the official page too |
| 2 | 10 runs: name, number, colour | **PASS** (with 3 known gaps) | All 87 rows of the official slope list matched by number, colour and name (blue E, red M, black S). Gaps: 62b and Mathon not drawn, run 42 has two official rows but one is drawn (known, STATUS.md) |
| 2b | Run lengths | **NOT CHECKED** | The operator publishes no per-run length (cards show OSM length, flagged approximate). See D3 |
| 3 | 5 huts: hours, phone | **PASS** for 3, **NOT CHECKED** for 2 | Pardorama, Paznauner Taja and Alpenhaus match. Alp Bella, Höllboden, Schwarzwand: no readable detail page |
| 4 | 3 well-known runs, length and drop within 5% | **NOT CHECKED** against an official source | No official source exists any more (see D3). Only aggregator values, and the builder's own table shows two of them "not on the map" |
| 5 | Bus times, 3 stops | **PASS** | Silvrettabahn (A1), Tunnel Prenner (A2/A3), Piel, Therme, Florianplatz first/last match the 2026/27 PDF. Link time 570 s = 2 min ride + half of 15 min |
| 6 | Avalanche ids AT-07-12, AT-07-13, CH-7121 | **PASS** | All three exist in today's bulletins; polygons checked (below) |
| 7 | Season dates | **PASS** (ischgl.com) | 26 Nov 2026 to 2 May 2027, hours change 28 Mar. samnaun.ch still shows 2025/26 only |
| 8 | Ischgl to Samnaun and back | **PASS** (builder's run and screenshot reviewed; not re-run by me) | See details |
| 9 | Live status parser on a fresh fetch | **PASS** | 46 lifts / 36 open and 88 runs / 57 open agree with the page icons; all 41 drawn lifts and 219 run pieces have an id on the page; `tests/live/ischgl.test.mjs` 4 of 4 |
| 10 | Tests | **PASS with 4 known/Lead failures** | 82 tests, 78 pass, 4 fail (below) |
| 11 | NOTES.md section 2 ticks | **PASS** with two wording corrections | See end |

## Details

### 1. Lifts
Source: https://www.ischgl.com/en/winter/silvretta-arena/open-facilities (lift tab, 46 lift panels) and https://www.ischgl.com/en/winter/operating-times-prices (2026/27 tables, Silvrettaseilbahn AG and Bergbahnen Samnaun AG).

| Lift | App type, base-top, hours (winter / from 28 Mar) | Operator | Result |
|---|---|---|---|
| A1 Silvrettabahn | g, 1360-2321, 08:30-17:00 / 17:30 | 1360/2321, 11 min, last up 16:00, closes 17:00 / 17:30 | ok |
| A2 Pardatschgratbahn | g, 1365-2616, same | 1365/2616, 9.4 min | ok |
| A3 Fimbabahn | g, 1371-2321, same | 1371/2321, 15.1 min | ok |
| B2 Flimjochbahn | c, 2298-2752, 09:00-16:00 / 16:30 | same, 6.5 min | ok |
| C1 Höllbodenbahn | c, 2141-2379, to 16:30 / 17:00 | same | ok |
| E3 Bodenalpbahn | c, 1834-2150, to 16:15 / 16:45 | same | ok |
| E4 Gampenbahn | c, 1924-2848, 09:30-16:00 / 16:30 | same, 7.87 min | ok |
| E5 Piz Val Grondabahn | g, 2295-2811.5, to 15:30 / 16:00 | same | ok |
| G2 Schwarzwasserlift | s, 1697-1687, to 16:30 / 17:00 | same | ok |
| L1 Twinliner | g, 1789-2511, 08:15-17:00 both periods | 1789/2511, 08:15, closes 17:00 (last up 16:00 / 16:30) | ok |
| N1 Flimsattelbahn | c, 2265-2754, to 16:00 / 16:30 | "remaining" 16:00 winter; 16:30 spring | ok |
| O4 Viderjochbahn II | c, 2462-2756, to 16:00 / 16:30 | same | ok |
| O1 Greitspitzbahn | c, 2458-2872, to 16:00 / 16:15 | same | ok |
| M1, M2, N5, P1 | terrain/estimated figures | official page now has altitudes | **FAIL (D1)** |

All other 31 official lifts: base, top and ride minutes equal the page. Mathon practice lift G1: the lift tab says "09:00 - 16:00", the operating-times table says 10:00-16:00 (app uses 10:00, the table; fine).

### 3. Huts
- Pardorama: https://www.ischgl.com/en/pardorama_infra_100005249: 08:30-16:00 daily, 26 Nov 2026 to 2 May 2027, +43 5444 606 831. App matches. PASS.
- Paznauner Taja: https://www.ischgl.com/en/paznauner-taja_infra_100001615: 09:00-16:00, kitchen 09:00-15:30, 26 Nov to 1 May, +43 5444 5559. App matches (season end 1 May, as the builder noted). PASS.
- Alpenhaus: https://www.tyrol.com/activities/food/restaurants/alpenhaus-mountain-restaurant-1: +43 5444 606844. App matches; it shows no hours (none published). PASS.
- Alp Bella (+41 81 868 57 83), Höllboden (+43 5444 606806), Schwarzwand (+43 5444 606817): the ischgl.com list page has no detail links and samnaun.ch only shows the tourist office number. NOT CHECKED.

### 5. Bus (Ischgl Weiler 2026/27, PDF stand 1 Oct 2026, 26 Nov 2026 to 2 May 2027)
Source: the PDF linked in research/transport.json (see.at ... Ischgl Weiler 2026-2027).
- Silvrettabahn (A1) first 08:08 (Piel to Ischgl), Tunnel Prenner (A2, A3) first 08:10 and last 19:59: match.
- Ischgl to Piel direction: Tunnel Prenner 07:06, Silvrettabahn 07:08, Landeck-Zams 06:25: match.
- Therme 08:26, Florianplatz last 20:01, Piel 08:15: match.
- The link `Silvrettabahn - Pardatschgratbahn`, t = 570 s, is 2 min ride (08:08 to 08:10) + 7.5 min (half of 15). Both directions exist in the PDF (A2 before A1 in the Ischgl to Piel table), so the link is valid both ways. Cosmetic: `line` names only "back from the lifts".
- Note: the PDF itself has typing errors (e.g. "18:17" for Weiler Paznaun, repeated "13:07"). The research read the first/last values correctly.
- Samnaun SamnaunBus 951: no 2026/27 times, no link made (honest, as stated).

### 6. Avalanche regions
- Euregio https://avalanche.report/bulletins/latest/EUREGIO_en_CAAMLv6.json (published 6 Dec 2026 16:00 UTC): **AT-07-12 "Silvretta East"** and **AT-07-13 "Samnaun Mountains"**, danger low below 2600 m, moderate above.
- SLF https://aws.slf.ch/api/bulletin/caaml/v5/en/json: **CH-7121 "Samnaun"**, moderate.
- Polygons (https://regions.avalanches.org/micro-regions/AT-07_micro-regions.geojson.json, point in polygon): Ischgl village and Piz Val Gronda are in AT-07-12; Idalp, Pardorama top and Palinkopf are in AT-07-13; the Swiss side (Greitspitze, Alp Trida, Ravaisch, Samnaun) is outside AT-07, so CH-7121 is what covers it. Listing both Austrian ids is right. This closes the "polygons not checked" item in STATUS.md (CH-7121 polygon not tested).

### 7. Season
https://www.ischgl.com/en/winter/operating-times-prices: both operators 26.11.2026 to 27.03.2027 and 28.03.2027 to 02.05.2027. Matches region.json, lifts_official.json. https://www.samnaun.ch/en/operating-hours-and-seasonal-times still shows 2025/26 dates, so the Swiss own page cannot confirm.

### 8. Ischgl to Samnaun
I reviewed `docs/five-more-areas/screens/ischgl-samnaun/phone-route.png`: Directions Ischgl to Samnaun, a yellow route over Idalp, Palinkopf area and down to Samnaun; the Quickest / No blacks / Easiest chips show. The builder's text (50 min and 48 min, Fimbabahn, Höllkarbahn, Zeblasbahn, runs 22-81-80-80a; back by Musellalift, Twinliner, Flimsattelbahn, runs 10-8-2-1-1a) uses sensible lifts. Run colours on the Swiss side are blue/red/black as on the official list; `region.json` marks the Samnaun sub-areas `"difficulty": "ch"`. I did not re-run the router myself (no scripted route entry exists in `checks/`; only `skiday_lap.mjs`).

### 9. Live parser
Fresh fetches 6 Dec 2026 20:20 of the two pages. Parser output: lifts 46 / 36 open; runs 88 / 57 open. Independent count from the page's status icons: runs 57 open, 31 closed of 88; lifts 36 open icons. IDs: all 41 drawn lifts and all 219 named run pieces with an id are on the page.

### 10. Tests
Command: `node --test tests/live/*.test.mjs tests/foundation/*.test.mjs tests/runfacts/*.test.mjs tests/slope/*.test.mjs tests/conditions/*.test.mjs` (the directory form `node --test tests/live` does not run here). 82 tests, 78 pass, 4 fail:
1. `tests/live/daily.test.mjs`: `Cannot find package 'pg'`. Known pg-only (BASELINE.md).
2. foundation "live areas: every region ID goes to the same source as before": table lacks `ischgl-samnaun` CH-7121. **Lead** (test table).
3. "db/api/index.mjs carries an up-to-date copy of snowrules.js, avalanche.js ...": **Lead** (`node db/sync_conditions.mjs` after merge).
4. "trip API copy is in sync (slf, per-source IDs)": same cause, **Lead** (`node db/sync_conditions.mjs`).
The wx/weather copy failure the builder mentioned is not in these five folders; `node db/sync_wx.mjs` is still the Lead's. `tests/live/ischgl.test.mjs` 4 of 4 pass; runfacts, slope and the other conditions tests pass.

## Defects

- **D1 (minor, data): `research/lifts_official.json` and `lifts_official.json` / `data.json` for M1, M2, N5, P1.** The official lift tab now gives altitudes and ride times. M1 Grivaleabahn 2314 to **2657** m, 5.3 min (app 2314-2649, 6.9 min). M2 Mullerbahn 2306 to **2509**, 3.0 min (app 2306-2503, 3.8). N5 Alp Trider Ecklift **2377** to **2510**, 3.9 min (app 2367-2494, 4.0). P1 Musellalift **1840** to **1920**, 2.6 min (app 1833-1951, 2.8; top 31 m off). Source: https://www.ischgl.com/en/winter/silvretta-arena/open-facilities. Fix: put the official numbers in the research file and rebuild. The "ride time estimated, no official altitude" flags can go.
- **D2 (minor, hours): Musellalift P1 (and the Musella conveyor).** Samnaun table: 09:30-12:00 and 13:00-16:00 (lunch break). The app shows 09:30-16:00 without the break. Source: https://www.ischgl.com/en/winter/operating-times-prices. Only matters if the router should avoid 12:00-13:00.
- **D3 (gap, not a data error): per-run official lengths do not exist.** https://www.ischgl.com/en/active/ski-winter/slopes-facilities/slope-lengths is 404; the "Pistenlängenberechnung" page gives only the 239 km total. Aggregator https://www.skiresort.com/en/ski-resort/ischgl-samnaun-silvretta-arena/slope-offering/ gives Eleven 11 km / 1472 m and 14a Lange Wand 1.8 km / 633 m, not official. The builder's validation table has Eleven and Lange Wand "not on the map" (name join fails: official name is "Greitspitz - Höllkar" for 14a, and the 11 km run is a chain of 13/11/1/1a pieces) and Piste 5 at -30.8% against a 3812 m search snippet. The same snippet set gave 2,523 m on another page, and the model's pieces for run 5 sum to 2551 m (+1.1%), so the -30.8% looks like a bad reference, not a bad model. The validation block in NOTES.md should say so. No fix needed in the data.
- **D4 (cosmetic): roads.json link `line` label** names only the Ischgl to Piel table; the ride time comes from the other direction too. Harmless.
- **D5 (known, not new):** 62b, Mathon (row) and the run 42 ski-route row not drawn; Mathon practice lift (G1) an island; 12 spots without a position; Compatsch, Laret, Mathon have no village box.

## Section 2 checklist (NOTES.md): ticked but not fully true
- "Lifts: type, altitudes, ride minutes ... direction checked" is true for 42 of 46; the four in D1 use terrain/estimated figures that are no longer needed. Not wrong, but out of date against the live page.
- "Runs ... official colour, number, name: 85 of 88 official rows": the page has 87 rows in the slope tab (88 counting the second run 41 row is not separate); not a defect, but 88 is the research file's count.
- "Live status ... (not run against the live site from the page)": now confirmed by me with a fresh fetch (item 9).
- Items left unticked by the builder (No blacks, Easiest, My places, Plans, offline, iOS bundle, villages Compatsch/Laret/Mathon) are honest and I did not check them. Everything else ticked that I tested held.
