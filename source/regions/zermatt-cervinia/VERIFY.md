# Zermatt-Cervinia: Verifier report (card G)

Independent check of branch `area/zermatt-cervinia` at 9c2533c, 7 Dec 2026, against: the Zermatt Bergbahnen winter timetable PDF 2026/27
(matterhornparadise.ch, text extracted with pdftotext), cervinia.it/en/impianti (fetched twice, one GET each), the live SLF and AINEVA feeds (one GET each),
and a recompute from the committed data and the page's own router. I did not research or build. No data or shared code was changed
(`source/app/index.html` was re-assembled once to open the area, then restored with `git checkout`). Nothing pushed, applied or deployed.
Network: one GET each of the PDF, cervinia.it/en/impianti (twice: fetch tool and curl), matterhornparadise lifts-and-pistes page, SLF geojson, avalanche.report IT-23 file,
bollettini.aineva.it IT-23 file, findlerhof.ch, chezvrony.ch, fluhalp.ch (redirected, not followed). gornergratbahn.ch answered 500 and gornergrat.ch/en/winter/timetable 404: noted, not worked around.

## Summary

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | 10 lifts: times, dates, type, direction | **PASS for times, dates and type; FAIL for altitudes (unconfirmed) and one missing lift (D1, D2)** | PDF: Zermatt-Sunnegga, Kumme, Gant-Hohtalli, Gifthittli, Furi-Riffelberg, Express 1/2/3.2, Glacier Ride I and II, Furggsattel, Hirli, Rote Nase hours and season ranges all match. Cervinia/Valtournenche hours (15 + 8 rows) match cervinia.it. Gornergrat Bahn hours **NOT CHECKED against gornergratbahn.ch** (500); the built hours 08:24-16:24 / 20:03 are the builder's GTFS reading |
| 1b | Rack railway: type, rideable both ways | **PASS (type `t`, drawn along track)**; both-way ride NOT clicked | `lifts_official.json` type t, 1605-3089 m; routes below use ski bus to the rail link |
| 2 | 10 runs: name, number, colour, scheme | **PASS** | Italian runs carry the `it` scheme (`subAreas[].difficulty`); cervinia.it lists the same 41 + 12 numbers; e.g. 11 Gran Sometta blue (Valtournenche), 7 Ventina red, 5 Plan Maison-Cervinia blue, 10 Du Col blue. Official lengths: **none published** by either operator |
| 3 | 5 huts: hours, phone | **PASS for phone, FAIL for hours of 2 of 3 checked (D5, low)** | Findlerhof +41 27 967 25 88 and Chez Vrony +41 27 967 25 52 match the hut sites. Fluhalp not fetched (redirect to fluhalp.swiss not followed within budget): NOT CHECKED |
| 4 | 3 known runs, length and drop within 5% | **NOT CHECKABLE against official figures** | No operator publishes run length or drop (research/runs_official.json says so; I confirmed on both operator pages). Internal sanity only: the model's `L` equals `run_facts` `len` (Kumme 2746 vs 2747, Furgg-Furi 2583 vs 2585), top/bottom heights are consistent with lift tops. Third-party figures (skiresort etc.) not used |
| 5 | Bus times at 3 stops | **PASS for 571 outbound, FAIL for return legs (D6, medium)** | transport.json 571: Talstation 07:06, Getwingbrucke 07:10, Bahnhof 07:12. roads.json links: Express 1 to Sunnegga 420 s (4 min + 3 min half-gap), Express 1 to Gornergrat 540 s (6 + 3), Sunnegga to Gornergrat 300 s (2 + 3). All three match the GTFS direction 0 ride times. The 572 line and GTFS were not re-fetched (121 MB): NOT CHECKED against the live GTFS |
| 6 | Avalanche ids | **PASS** | SLF geojson today: CH-4222 "Zermatt", CH-4224 "Monte Rosa" (moderate, 6-7 Dec). IT-23 file on avalanche.report and bollettini.aineva.it (HTTP 200): IT-23-AO-20 "D - CERVINIA E ALTA VALPELLINE" (low/moderate), IT-23-AO-24 "A - VALTOURNENCHE" (low), issuer AINEVA Valle d'Aosta. `region.json` avalanche `["slf","aineva"]` with the four ids; `COND_AREAS` in db/api has the same. The AINEVA adapter reads bollettini.aineva.it directly (not avalanche.report) with credit and CC BY 4.0; both URLs return the same publication time. Advanced Plus brief rendering both sources NOT clicked through (screenshot `brief` scene exists, not viewed) |
| 7 | Season dates by sector | **PASS** | PDF: Cervinia from 24 Oct; Valtournenche 28 Nov-25 Apr; Sunnegga-Rothorn 28 Nov-11 Apr (closed from 12 Apr, funicular control works); Gornergrat/Furi-Riffelberg/Gifthittli to 18 Apr; glacier to 2 May; Hohtalli-Rote Nase from 30 Jan, snow-dependent (fn 12); Glacier Ride II closed 7 Jan-26 Feb (fn 2); last ascent for Cervinia 14:50 (to 29 Jan) and 15:20 (from 30 Jan); Hirli from 19 Dec; Kumme, Eisfluh, Patrullarve from 12 Dec (fn 1). All present in `lifts_official.json` / `region.json` seasonNote |
| 8 | Cross-sub-area routes, both ways, inside and outside the closure | **PASS with one observation (D3)** | Section 8 |
| 9 | Live status adapter (code level) | **PASS** (D7 low) | Section 9 |
| 10 | Currency / locale | **PASS; owner question** | `currency: "CHF"`; no euro sign in region.json, huts.json, spots.json; trip.js builds the currency parameter from `REG.currency`. The default price is 100 +/- 30 CHF because `tripPrice` is not set (owner question, not a defect). Booking links not opened |
| 11 | Hidden | **PASS** | `region.json` line 329 `"hidden": true`; the assembled index shows `zermatt-cervinia (hidden)` |

## 8. Routes on the page (my own script, the app's `findRoute`, iPhone viewport, clock faked, 9:00 start, network blocked)

- Fri 15 Jan 2027 (inside the closure) and Fri 5 Mar 2027 (outside): Zermatt to Breuil-Cervinia 1 h 19 both days; Breuil-Cervinia to Zermatt 1 h 07 both days;
  Valtournenche to Breuil-Cervinia 51 min; Breuil-Cervinia to Valtournenche 55 min.
- Zermatt to Cervinia: Express 1, Express 2, ski 61 Skiweg, Express 3.2, Glacier Ride I, walk 400 ft, then **ski** Gobba di Rollin / 85.1 Glacier Paradise / Kilometro Lanciato / Testa II / Ventina to Falliniere, walk 580 ft. Cervinia to Zermatt: gondolas to Plateau Rosa, ski 6 Plateau Rosa-Bontadini, Testa Grigia, Theodulgletscher, Furgg-Furi to the Zen Steckenstrasse, ski bus 7 min, walk to Zermatt.
- **Glacier Ride II is not used in either direction on either day**, so inside the closure the route is valid (it is the same route, only the "last ride" times differ by the date's hours). But because the planner never picks Ride II even outside the closure, the builder's closure feature is not shown working by these town routes; the only proof is the builder's "Zermatt village to top of Glacier Ride II" test (1 h 09, 5 lifts). I did not re-run that test. No closure warning appeared in the text of any route (nothing to warn about). See D3.
- Valtournenche and Cervinia both ways route over Gran Sometta / Goillet lifts; no errors.

## 9. Live status adapter

- `git diff release/five-more-areas...HEAD -- source/app db`: 3 files only (`source/app/live_parsers.js`, `source/app/status.js`, `db/api/index.mjs`), all additions for this area (plus the WX/COND area tables regenerated). No other area's adapter changed.
- cervinia.it parser against a fresh GET: 78 rows (25 lifts, 53 runs), all `F`, three Italian sectors only, no Zermatt/Liaison rows. Unknown `etat` gives `open: null`, never true (`CZ_OPEN` is the only open test, tested). Ran `node --test tests/live/zermatt-cervinia.test.mjs`: 7 of 7 pass.
- Zermatt side: `LIVE_SOURCES['zermatt-cervinia-zbag']` is `every: 'daily', after: '09:45', tz Europe/Zurich, tries: 2, retryMin: 60`, read through `liveDaily` (live_reads claim, one data reading a day, DB unreachable means no read). The 10-minute source `zermatt-cervinia` calls `liveDaily` only to get the stored reading and never contacts matterhornparadise.ch itself; the daily and the 10-minute entries use separate cache keys. Rule and guard are right. The adapter always goes through the API, not the phone. Credits in region.json `live.credit` name both companies and "checked once a day".
- No literal `</script>` in `live_parsers.js` or `status.js` (built as `'</scr'+'ipt>'`); the assembled index.html has 5 `<script` and 5 `</script>`. The test guards it.

## Defects

**D1 (medium): Theodul Express missing.** The PDF has a row "Theodul Express" 08:50-15:30 (to 11 Apr, from 19 Dec by footnote 6; 16:30/16:00 later columns). `research/lifts_official.json` has it, `data.json` (49 lifts) and `lifts_official.json` do not. A real chair on the glacier is not drawn or routed.

**D2 (medium): altitudes of many lifts are terrain estimates, and not all are marked.** All Italian lifts and Glacier Ride II, Kumme, Furggsattel, Express 1 and others carry `altitudesFromTerrain: true`; only the Italian rows also carry the unconfirmed `u` flag. Neither operator page gives altitudes, so I could not verify any figure (Glacier Ride I top 3770 and Ride II 3451/3780 look low against the 3,883 m summit the research itself quotes; not checked on a source). Mark Kumme, Glacier Ride II, Furggsattel, Express 1 and the rest unconfirmed, or find the operator altitudes.

**D3 (medium, observation): closure not exercised by town routes.** See section 8. Add a route that really depends on Ride II (for example Glacier Paradise top to Testa Grigia with the piste not allowed) or a test showing the closed lift is skipped; as it stands the closure and the "last ascent 14:50/15:20" text are only visible on the lift card and in the season note.

**D4 (low): Matterhorn Express 3.1 (Schwarzsee-Furgg) altitudes are bottom 2583, top 2432** (a descending leg). Real, but the lift is not marked as ridden down; the PDF lists Schwarzsee-Trockener Steg as one row, so hours for 3.1 are unconfirmed (`u hrs`).

**D5 (low): huts.** Chez Vrony: built "no hours published", the hut's own page says 5 Dec 2026 to 11 Apr 2027, daily 11:30-16:00 (phone matches). Findlerhof: built says 11:30-16:00 from 28 Nov; the hut says 11:45-16:00, 5 Dec to 10 Apr (kitchen 11:45-15:00). Fluhalp not checked.

**D6 (medium): bus link return legs.** `roads.json` links are symmetrical (both ways, same t). GTFS direction 1 of line 571 does not stop at the Bahnhof and runs Spiss, Wiestibrucke, Getwingbrucke, Vispa, Kirchbrucke, ZenStecken, Talstation: Getwingbrucke to Talstation is 6 min (07:19 to 07:25) and from the Bahnhof it is Spiss first (about 13 min), so Gornergrat to Express 1 by bus is longer than the 540 s in the data. Cervinia-Valtournenche buses are unconfirmed in the research and not modelled (no link): not a defect, a gap.

**D7 (low): Cervinia lifts without hours in the built file.** `Breuil-Plan Maison (gondola)` and `(cable car)` have `open: null` (flag `hrs`) although cervinia.it shows 08:30-16:50 and 08:45-16:00; the Plateau Rosa drags and Testa have none. Also a lift row named "VALTOURNENCHE" (TPH) appears in the cervinia.it data and is unmatched (harmless). Desert and the carpet lifts on cervinia.it are not drawn.

## What I could not check

Gornergrat Bahn timetable at its operator (500/404); Fluhalp; huts 4 and 5 in full; run lengths and drops (not published); lift altitudes (not published); the 572 line and the GTFS itself; Booking link currency parameters in a real click-through; the Advanced Plus brief on the page; Glacier Ride II route when asked directly (builder's proof only); iPhone screenshots (not viewed); `tests` other than the area's live test.

## Verdict

**Not blocking for a hidden, local branch. No blocking defects.** Fix D1, D2 and D3 (and D6 if routes via the rack railway matter) before the area is switched on; D4, D5, D7 are low.
