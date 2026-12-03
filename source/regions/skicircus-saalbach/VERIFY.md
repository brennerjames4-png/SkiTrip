# Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (+ Viehhofen): Verifier report (card G)

Verifier: a fresh agent that did not research or build this area. Date: Thu 3 Dec 2026, evening (Vienna). Branch
`area/skicircus-build` at 1624f03. I changed no area data or app code; this file is the only change. `navigator.webdriver`
stayed true in every browser run; I didn't stub it, and the guard in `nav.js` / `index.html` is untouched. No directions were
spoken (`speechSynthesis.speaking` and `.pending` false after the ride).

**Sources I didn't read:** winter.intermaps.com, saalbach.com `/download__` PDFs (including the "Mountain Huts Opening Hours"
PDF that every hut page links to), leogang.com. **No live feed:** I didn't open saalbach.com `/en/live-info/lifts-and-pistes`
(the research's live source, terms "unclear"), saalbach.com `/en/winter/ski-resort/current-lift-operation` or
saalfelden-leogang.com `Current-lift-operation` (daily status pages). Overpass wasn't called: OSM checks use the build's cache
`source/.cache/osm/skicircus-saalbach-*` (OSM as of 2026-12-03 17:22–17:27 UTC).

**Sources I did read (static pages, today):**

| Source | Who runs it | Used for |
|---|---|---|
| saalbach.com `/en/winter/ski-resort/operating-hours` | Tourismusverband Saalbach Hinterglemm (the Skicircus's official site) | Season, per-lift hours, **length and altitude difference for every lift** |
| saalbach.com `/en/service/infrastructure/skicircus-circuits_a_1720` | same | Circuits (Tyrol Circuit order for E1) |
| saalbach.com hut pages (`/en/service/infrastructure/<hut>_a_<id>`) and `/piste-guiding-system` | same | Hut phones / hours; numbering system |
| fieberbrunn.com `/en/winter/ski-area` and `/operating-hours` | Fieberbrunn tourism (official) | Fieberbrunn start date, F-zone hours |
| saalfelden-leogang.com `/en/region-experience/ski-and-snowboard` | Saalfelden Leogang Touristik (official) | Season, Leogang opening |
| kitzbueheler-alpen.com hut pages | Kitzbüheler Alpen tourism (official) | Fieberbrunn hut hours |
| skiresort.com lift pages | **aggregator** | Lift seats, station altitudes, ride times (as the research says, the operator doesn't publish these) |

## Verdict

| # | Check | Result |
|---|---|---|
| 1 | 25 random facts against sources | **PASS, 25 of 25 checked.** 29 drawn: 4 run-colour facts couldn't be checked (their only source is the live page, not read); 4 replacements drawn. 0 fails. |
| 2 | Lift stations ±15 m, directions | **8 of 130 stations miss** (122 within ±15 m); **PASS on directions** (0 of 69 downhill). Against the operator's own altitude differences, the drawn rise agrees on 68 of 69 lifts. |
| 3 | Builder's data edits | **PASS on all four.** E1 ridden down: supported by the operator's own numbers, and E1 still runs up too. Ellmaualm / Wieseralm: right huts. 6 OSM-placed huts: all right. Zone A: 5 of 5 agree with the map. |
| 4 | Numbered unnamed runs | **PASS.** 151 matched codes, every one "Run N" / "Ski route N", no invented names, 0 colour differences from the research list; 5 of 5 cards match. The official list itself couldn't be re-read (live page). |
| 5 | The app at 375 × 812 | **PASS**, with notes. Tags show on Skicircus and not on Livigno. Season fade right on all five clocks. 0 page errors. |
| 6 | GPS box, Ski days, picker, offline | **FAIL on the GPS box** (Schmittenhöhe ground above Viehhofen counts as inside). PASS on Ski days, picker and offline (see 6). |
| 7 | Live areas unchanged | **PASS** |
| 8 | Routing islands | **FAIL against the Builder's list: more islands than stated.** The four the Builder names are real, plus Leogang village centre (a place label) and 4 Leogang town spots, and 9 places you can reach but not leave. 9 of 10 cross-village routes work; Viehhofen → anywhere fails. |

**Failures**

- **GPS box lets in Schmittenhöhe ground north of 47.36 N (area data, `region.json` `gpsExclude` box 2).** Box 2 is
  `[47.34, 12.70, 47.36, 12.775]`, but the Zell am See side reaches down to Viehhofen:
  - "Viehhofen-Abfahrt (Skiroute)" (OSM 513219368, removed from the map by `scope.py`): all 116 points inside, about
    47.361–47.365 N, 12.725–12.732 E.
  - zellamseeXpress I: valley station 47.3665 N 12.7313 E and middle station 47.3622 N 12.7291 E, both inside; the bottom of
    zellamseeXpress II (the same middle station) too.
  - Bits of Tannwaldabfahrt, X4 Skiroute Viehhofen neu and three unnamed pieces.
  - In numbers: 177 of the 2,275 points of the 93 removed pistes are inside the GPS area; all are these Schmittenhöhe pieces.
    None of the 21 Buchensteinwand / Hochfilzen pieces is inside.
  - Faked positions in the app, tapping the locate button: the ski route (47.3612, 12.7297) and the zellamseeXpress middle
    station show **inside** ("You are here", follow on). Tannwaldabfahrt lower down (47.3560, 12.7335), Buchensteinwand
    bottom, Hochfilzen I bottom and Zell am See show outside, with the toast.
  - Fix suggestion: raise box 2's north edge to about 47.3645 N between 12.70 and 12.735 E (Viehhofen's village box starts at
    47.3648, so the village stays inside). The zellamseeXpress valley station stands inside Viehhofen's village box, so it
    stays inside whatever the box does; that's a call for the Lead.
- **Routing islands beyond the Builder's list (area data / shared place snapping).** I routed from Saalbach to each of the 442
  places in the route picker and from each back, at 09:00 on Fri 15 Jan 2027.
  - **Both ways fail:** H6 Übungslift Kreuzkapelle and L12 Schanteilift (as the Builder says), **plus "Leogang village
    centre"** (the place label at 47.4386 N 12.7599 E) **and four town spots by it**: Lions Lounge, LEOs Kitchen & Bar,
    Kirchenwirt and Pizzeria Damals. They all snap to the same vertex on the Schantei island, so "Start here" or "Go here" on
    any of them gives "No way found".
  - **Reachable, but no way back:** Viehhofen, I6, Top of Run 168 (as the Builder says), **plus** Hecherhütte (one of the
    Builder's own OSM-placed huts, on run 168 above Viehhofen), Spielberghaus (788 m off the piste), Top of Skiroute Eibing,
    Restaurant Dorfalm and Bar Freiraum (Leogang), and Specialities Restaurant Forellenhof and Glemm by AvenidA (Hinterglemm).
  - **Can't be reached:** Top of Women DH Start, Top of Übungslift Kreuzkapelle (run tops on short OSM pieces).
  - The Builder's "all 42 town pairs route except the 6 from Viehhofen" holds for the 7 town labels. The eighth label, Leogang
    village centre, routes nowhere.

**Minor findings**

- **Station misses: 8, not the 7 the Builder lists.** The build report flags D1b Reiterkogel II's top (−24.5 m against the
  pack's 1,722 m), but NOTES / STATUS leave it out of "121 of 128". C2's top is +15.2 m (just over). Details under 2.
- **skiresort.com station heights disagree with the operator's altitude difference on 6 lifts** (by more than 5 m): I4 Polten
  8er (262 m against 232 m), C2 (571 / 584), B1 (470 / 464), F2 (428 / 435), F6 (112 / 120), L11 (26 / 36). I4's terrain rise
  is 223 m, so its base miss (+25 m) is the aggregator's base height, not the map. These lift cards carry no tag, because only
  confirm-flagged values are tagged.
- **The operator's hours page gives every lift's length and altitude difference.** The research used it for hours only. It
  could replace skiresort.com for the vertical, and for D1b (964 m / 241 m) if the new Reiterkogel's figures are current.
  D1+D1b on the page (1,227 m / 428 m) don't fit the new D1 the map draws (1,167 m plan length, 428 m rise on its own), as the
  pack says.
- **Lift card season text against the area season:** on 28 Nov, Streuböden I reads "closed today (season 27 Nov–4 Apr)". The
  lift's own season is the Skicircus-wide one, while the Fieberbrunn area opens on 4 Dec. The fade is right; the card text
  reads oddly.
- **On 28 Nov, 55 of 69 lifts show open.** That follows the research's season rows (27 Nov for everything but Fieberbrunn).
  The research also says only 13 of 70 ran on 3 Dec and the main lifts open 4 Dec; the season note says so, but the map
  doesn't.
- **F1 / F2 hours carry "unconfirmed"**, though fieberbrunn.com and saalbach.com both print 08:15–16:00 (fact R3).
- **Hut elevations from the terrain aren't tagged.** Most huts have no published height and the card shows the terrain
  height with no "estimate" / "unconfirmed" tag. SkiWelt tags hut elevation.
- **Ellmaualm and Wieseralm have no "pin is approximate" note**, which is right: their OSM points are precise. The six other
  OSM-placed huts carry `pos`.
- **An OSM name shows between numbered runs in route steps:** "Run 166 → Bergeralmabfahrt → Run 159". That piece (OSM
  31865569) matches no official code, so it keeps its OSM name (Decisions 3). The same goes for "Skiroute" (a red ski route in
  Leogang) and "Rennstrecke".
- **Leogang's bike park shows as streets:** names like "Bongo Bongo" and "greenhorn line" are `highway=cycleway` MTB trails in
  the OSM town data, drawn and labelled as streets.
- **Hochfilzen village is inside the GPS area:** its place node (47.4699 N, 12.6184 E) is just south of box 1's 47.471 N edge.
  There are no lifts or pistes there (the Hochfilzen lifts are outside), so this is harmless.
- **Ski days: one flat chair splits.** A straight synthetic ride on G2 Bernkogel 6er (1,397 m, 178 m rise) counts as 2 lifts
  (a 54 s "run" in the middle). Every other single lap gives 1 lift, 1 run. This is shared `skiday.js`.
- **Ride progress** read 1 % after 20 s (SwiftShader, as on SkiWelt). It wasn't measured further.
- **Luis Alm** has a second number on its page (043 6541 20513) that the research doesn't keep. Turmfalke's page agrees with
  our hours (Daily 09:30–22:00).

---

## 1. Facts against their sources

**Sampling:** `random.seed(20261205)` and `random.sample` over the pack's `research/pack/research/*.json`:
- 6 lift hours (70 lifts with `opens`)
- 4 lift seats / altitudes (the lifts with `base_m`)
- 2 lift seasons
- 4 runs (138)
- 4 hut hours and 3 hut phones
- 2 season rows (`area_info.json`)

The 4 run facts can't be checked (their only source is the live page). Their 4 replacements came from `random.seed(202612051)`:
- 2 hut hours whose hours aren't "call ahead"
- 1 Fieberbrunn lift
- the Fieberbrunn season row

Each value matches what the app carries (data.json, cards).

| # | Fact (ours) | Source checked | Result |
|---|---|---|---|
| 1 | A2 Schattberg X-press II 08:30–16:00 | saalbach.com operating-hours: 08:30–16:00 (1,546 m, 527 m) | PASS |
| 2 | I2 Schönleitenbahn II 08:30–16:15 | 08:30–16:15 | PASS |
| 3 | A3 Westgipfelbahn I 08:30–16:00 | only an "A3+A4" row: 08:30–16:00 | PASS |
| 4 | L11 Übungslift Kraller 09:00–16:30 | 09:00–16:30 | PASS |
| 5 | H6 Übungslift Kreuzkapelle 09:00–16:00 | 09:00–16:00 | PASS |
| 6 | I6 Übungslift Viehhofen 09:00–16:00 | 09:00–16:00 | PASS |
| 7 | D3 Rosswald 6er: 6 seats, 1,530 → 1,734 m, 2.83 min | skiresort.com l100725: 6 pers., 1,530 / 1,734 m, approx. 2:50 | PASS (aggregator) |
| 8 | B2 12er KOGEL II: 10 seats, 1,530 → 1,984 m, 2.83 min | l103294: 10 pers., 1,530 / 1,984 m, 2:50 | PASS (aggregator; our length 1,069 m is the operator's, skiresort says 1,011) |
| 9 | A10 Bergfriedlift: T-bar, 1,035 → 1,169 m, 4.83 min | l92571: T-bar, 1,035 / 1,169 m, 4:50 | PASS (aggregator) |
| 10 | F1 Streuböden I: 10 seats, 839 → 1,214 m, 4.17 min | l112708: 10 pers., 839 / 1,214 m, 4:10 | PASS (aggregator) |
| 11 | C1 Hochalmbahn season 27 Nov–4 Apr | operating-hours: "27.11.2026 - 04.04.2027 … Subject to change" | PASS |
| 12 | A4 Westgipfelbahn II season 27 Nov–4 Apr | same | PASS |
| 13 | Run 40a black | Live page only; not on the circuits page | **Not checkable** |
| 14 | Run 55 black | Live page only; not on the circuits page | **Not checkable** |
| 15 | Run 4 blue | The number is on the circuits page (Saalbach Circuit "A1+A2, slope 4"); the colour is on the live page only | **Not checkable** (colour) |
| 16 | Run 50a blue | The number is on the circuits page (Skicircus Circuit "slopes 52, 51 & 50a"); the colour is on the live page only | **Not checkable** (colour) |
| 17 | 12er Treff: "Opens with the lifts; call ahead" | hut page: no hours printed (links the PDF); phone +43 6541 20287 matches | PASS |
| 18 | Gerstreitalm: call ahead | no hours printed; phones "+43 6541 6565 oder +43 676 5574937" | PASS |
| 19 | Genuss Hoch 12: call ahead | no hours printed | PASS |
| 20 | Luis Alm: call ahead | no hours printed (whole page read); 1,580 m matches | PASS |
| 21 | Turmfalke +43 676 5519388 | "+436765519388"; hours Daily 9:30–22:00 also match | PASS |
| 22 | AlpenOase Sonnhof +43 6541 6295 | "+43 6541 6295" | PASS |
| 23 | Rosswaldhütte +43 676 847798802 / +43 6541 6959 | "+43 676 847798802 oder +43 6541 6959"; 1,600 m matches | PASS |
| 24 | Leogang 27 Nov–4 Apr, ski opening 28 Nov | saalfelden-leogang.com: "27.11.2026 - 04.04.2027 …", "Ski opening on 28.11.2026 in Leogang" | PASS |
| 25 | Hinterglemm 27 Nov–4 Apr | operating-hours: 27.11.2026–04.04.2027 (its "main lifts 4 Dec" is from the current-lift-operation page, not read) | PASS |
| R1 | S4 Alm: 4 Dec–4 Apr daily 11:00–24:00 | kitzbueheler-alpen.com: 04.12.2026–04.04.2027, Mon–Sun 11:00–24:00 (plus 2–3 Dec from 16:00) | PASS |
| R2 | Lärchfilzhochalm: kitchen 10:00–16:00, closed Fri, break to early Dec | "Warm kitchen 10:00–4:00 p.m.", "Friday closed", break 13 Oct to early Dec 2026 | PASS |
| R3 | F2 Streuböden II 08:15–16:00; 08:00 from 13 Mar | fieberbrunn.com and saalbach.com: 08:15–16:00; "from 13.03.2027 … start at 8 am" | PASS |
| R4 | Fieberbrunn opens 4 Dec | fieberbrunn.com: "Ski operation in Fieberbrunn … starts on Friday, 04.12.2026!" | PASS |

**Totals: 29 drawn, 25 pass, 0 fail, 4 not checkable.**

**Operator vs aggregator:** hours, seasons, phones and the lift lengths come from the official tourism sites. Seats, station
altitudes and ride times come from skiresort.com (an aggregator), as the research marks per lift. The operator page does give
each lift's altitude difference, which I used under 2.

## 2. Lift stations and directions

I re-derived these from `data.json` and `hm.txt`: bilinear on the 50 m grid, at the first and last point of each drawn lift (69
of 70; L13 isn't in OSM). The official altitudes are the pack's `base_m` / `top_m` (skiresort.com). There are 130 stations with
a value: H6, I5 and I6 have none, nor do D1's top and D1b's base.

**122 of 130 within ±15 m. Misses (8):**

| Lift | Station | Pack | Terrain | Δ |
|---|---|---|---|---|
| A11 Wieshoflift | base / top | 1,060 / 1,088 | 1,031 / 1,056 | −29 / −32 |
| I4 Polten 8er | base | 1,633 | 1,658 | +25 (the pack's height disagrees with the operator's vertical; see minor findings) |
| D1b Reiterkogel II | top | 1,722 | 1,697.5 | −24.5 |
| A10 Bergfriedlift | top | 1,169 | 1,190 | +21 |
| L8 Almbahn 4er | top | 1,330 | 1,310 | −20 |
| A6 Schattberg Sprinter | top | 2,096 | 2,080 | −16 |
| C2 Spieleck 6er | top | 1,919 | 1,934 | +15.2 |

The Builder's table agrees within 1 m. Its summary ("121 of 128", 7 lifts) leaves out D1b's top.

**Against the operator's altitude difference** (saalbach.com operating-hours, the A1 / A3 / B1 / H1 / I1 / L1 / L3 / F1 values
from the combined rows minus the upper section): the terrain rise of every drawn lift is within 25 m or 15 % of it, except D1
Reiterkogel I. The page's D1 / D1b figures belong to the old lift.

**Directions:**
- **0 of 69 drawn lifts go downhill**, and none rises less than 5 m.
- E1 Reckmoos Nord I is drawn 1,371 → 1,424 m (terrain 1,359 → 1,415) and can also be ridden down (see 3a).

## 3. Builder's data edits

**(a) E1 Reckmoos Nord I `rideDown`: supported, and nothing breaks.**
- The operator's hours table gives "E1+E2 Reckmoos Nord I+II: 1,718 m, 447 m"; E1 379 m / 53 m; E2 1,339 m / 500 m. The
  lengths add up (379 + 1,339 = 1,718), but the verticals only add up as 500 − 53 = 447.
- So the through ride boards at E1's upper end (1,424 m), goes 53 m **down** to the shared station, then 500 m up. That's an
  allowed operator source and stronger than the circuit order the Builder cites.
- The Tyrol Circuit text (read today) has "F2 Lärchfilzkogel, slope 110, E1+E2 Reckmoos Nord, slope 122a …". It also has
  "… E4 Reckmoos Süd, slope 121, **E1 Reckmoos Nord, slope 109**, F8 …", so E1 is also ridden up, back towards Fieberbrunn.
- The app's `rideDown` adds a down edge and keeps the up edge (`template.html`, the rideDown block), so both directions route:
  - Fieberbrunn → Hinterglemm, 1 h 17, 9 lifts: F1, F2, run 110 → ski route 110d, **E1 down** ("Gondola · down to 4,498 ft"),
    E2, 122 → 122a → 123 → 124, E6 …
  - Hinterglemm → Fieberbrunn, 1 h 33, 9 lifts: … E5, E4, run 121, **E1 up**, 109 → 107 → 107b → 110a → 105. That's the
    circuit's own order.
- I found no route made wrong by it.

**(b) Ellmaualm and Wieseralm moved to OSM: right huts.**
- OSM has one restaurant of each name in the box.
- Ellmaualm (node 544213696) is 60 m from B5 Zehner 6er's bottom (the pack: "at the foot of the Zehner 6er"). Terrain is
  1,500 m against the published 1,506 m.
- Wieseralm (way 129229821) is 68 m from D1b's line and 81 m from its bottom. Terrain is 1,476 m against "about 1,500 m".
- The only other OSM hits are hiking-route relations ("H01 Ellmaualm", "H05 Rosswaldhutte Wieseralm").

**(c) The 6 huts placed by OSM name: all right.** Each name has one OSM restaurant or hotel in the box. Distances are to the
drawn lines.

| Hut | OSM | Where | Against the pack |
|---|---|---|---|
| Limbergalm | node 330860655 | 84 m from the A5 line, 24 m from run 2, terrain 1,714 m | "Limberg 8er side": fits |
| Thurneralm | way 179476465 (also `tourism=alpine_hut`) | 44 m from run 156, 229 m from H5, terrain 1,581 m | published 1,574 m; "Kohlmais side": fits |
| Hochwartalm | node 291188570 | 68 m from the I1 line, 76 m from I1's top (the middle station) | "Schönleiten mid-station": fits |
| Hecherhütte | node 1561422013, OSM `ele` 1250 | 48 m from run 168 | published 1,250 m, "on the ski run down to Viehhofen": fits (but see the island under 8) |
| Hochhörndler Hütte | way 142782875, `ele` 1800 | 94 m from the E3 line, 41 m from run 122 | "at the Hochhörndl 4er": fits |
| Forsthofalm (Leogang) | way 219655004 "Holzhotel Forsthofalm" | 80 m from L8 Almbahn, 53 m from run 203 | "wooden-style hotel … lift about 50 m away, near run 203": fits. OSM's other Forsthofalm (node 552386995) is 17 km away at the head of the Glemmtal |

Hütten-Gaudi and Schanteihütte: no OSM feature by those names in the hut probe (only place names "Hütten …" and a "Schantei"
node). Leaving them off is right.

**(d) Zone A split: 5 of 5 agree.** `random.seed(20261205)` drew Runs 1, 8, 13, 14 and 7a from the 22 zone-A codes. I measured
each run's lowest drawn end against the nearest lift bottom:

| Run | Ends at | Side given | Agrees |
|---|---|---|---|
| 1 | 1,475 m, 46 m from A2's bottom (the Schattberg X-press middle station) | Saalbach | yes |
| 8 | 1,496 m, 97 m from A4's bottom (the Westgipfelbahn middle station) | Hinterglemm | yes |
| 13 | 1,029 m, at A12 Mitteregglift in Hinterglemm village | Hinterglemm | yes |
| 14 | 1,106 m, 303 m from A10, about 1 km from the Hinterglemm label | Hinterglemm | yes |
| 7a | 1,851 m, 75 m from A6 Schattberg Sprinter | Saalbach (as A6 is) | yes |

One small difference: I find 2 pieces for Run 14 (bottom 1,106 m), where `checks/zone_a.txt` lists 1 (bottom 1,132 m). The side
is the same.

## 4. Numbered runs without names

- **Names:** all 151 matched official codes are named "Run N" or "Ski route N". No run has a separate `no`, so no card reads
  "162 · Run 162". No other name is used for a matched code.
  - The 23 OSM names left (Westabfahrt, Rennstrecke, Bergeralmabfahrt …) are pieces that match no official row.
- **Colours:** 0 differences between data.json `k` and the research list for all 151 codes (blue B, red R, black K, ski route U),
  and ski routes are exactly the codes listed as ski routes.
  - OSM disagreed on 38 pieces (the build's mismatch log), and the app uses the official colour.
  - The research's colours come from the saalbach.com live page. I didn't read it, so the official list itself wasn't re-checked
    today. The pack's own verifier read it in a browser.
- **5 random cards** (`random.seed(20261205)` over the 151 codes):

  | Card | Area | Map length / drop | Research |
  |---|---|---|---|
  | Run 102 | Blue · easy · Fieberbrunn | about 1.1 mi / 1,217 ft | blue |
  | Run 35 | Red · intermediate · Hinterglemm | | red |
  | Run 105 | Red · Fieberbrunn | | red |
  | Ski route 103d | marked, not groomed · Fieberbrunn | | ski route |
  | Run 31a | Blue · Hinterglemm | | blue (OSM says red) |

  Number and colour match on all 5; lengths are map lengths ("about"). Shots `40-run-*.jpg`.

## 5. The app at 375 × 812

Playwright with headless Chromium + SwiftShader, 375 × 812, touch, 2×, Europe/Vienna. Page: the assembled
`source/app/index.html`, `?region=skicircus-saalbach&dev=1`, three.js inlined, every other host blocked, Math.random seeded,
`Date` faked. Screenshots are in `source/shots/skicircus-saalbach/verify/`.

- **Views:** Overview `01-overview.jpg`, Walk `02-walk.jpg` and Follow `03-follow.jpg`.
- **Route with a stop and a stay time:** Leogang → stop Alte Schmiede, stay 30 min → Hinterglemm, leaving 09:00 on Fri 15 Jan.
  - **2 h 15**, 10 lifts: Asitzbahn I + II, Asitzgipfelbahn 8er, Asitzkogelbahn 8er, Schönleitenbahn II, Bernkogelbahn I,
    Schattberg X-press I + II, Schattberg Sprinter, 12er Express.
  - The stop shows "stay 30 min · Opens with the lifts; call ahead". Each lift step shows its last ride.
  - Shot `20-route-leogang-alteschmiede-hinterglemm.jpg`.
- **Easiest:** the same trip takes **2 h 19**, 10 lifts. It swaps run 218 (red) for 215 → 217 (blue), and Run 159 → 153a for
  158 → 151. It still says "includes red runs" (`21-route-easiest.jpg`).
- **Ride:** Asitzbahn II in follow view (`30-ride-asitzbahn2.jpg`). The bar reads "1 % · on the lift (3× speed)" after 20 s.
  Speech stayed silent.
- **Hut cards:**

  | Card | Shot | What it shows |
  |---|---|---|
  | Hochwartalm | `31` | "The pin is approximate", Herold hours with "(… confirm)" in the text |
  | Turmfalke | `32` | Après tag, hours, phone |
  | Ellmaualm | `33` | |
  | Hecherhütte | `34` | "The pin is approximate" |
  | Asteralm | `39` | "Some details here are not confirmed yet: check before you go." |

  Each has Directions / Add as stop / Add to plan / Start here / ★ Save place / Look here / I'm here / Open in Google Maps.
- **Lift cards:**

  | Card | Shot | What it shows |
  |---|---|---|
  | Reiterkogel II | `36` | "4,849 ft → 5,650 ft **estimate** · about 4 min ride **estimate** · Runs 08:30–16:15 **unconfirmed** · open today" |
  | Übungslift Viehhofen | `38` | "estimate" on altitudes |
  | Polten 8er | `35` | no tag |
  | Reckmoos Nord I | `37` | no tag |
- **Spot card:** Postbar (`41`) shows hours "unconfirmed" and "The pin is approximate".
- **On Livigno** (`?region=livigno`, `63-livigno-hut-no-tags.jpg`): `showUnconfirmed` is false, a lift card and a hut card have
  0 tags, there are 0 `.unc` elements in the page, and neither note text appears.
- **Town streets** (pieces within 700 m of each label):

  | Label | Pieces | Example names |
  |---|---|---|
  | Saalbach | 183 | Glemmtaler Landesstraße, Schulstraße |
  | Hinterglemm | 165 | Stererfeldweg, Schwarzacherweg |
  | Vorderglemm | 74 | Motorikweg, Wölfl-Weg |
  | Viehhofen | 95 | Glemmerstraße, Sonnweg |
  | Leogang | 135 | Rain; also bike trails, see minor findings |
  | Leogang (Steinbergbahn) | 184 | Sonnberg, Hochkönig Straße |
  | Leogang village centre | 155 | |
  | Fieberbrunn | 99 | Lindau, Brunnau |

  Walk-view shots `50`–`54`.
- **Season fade with faked clocks** (11:30 Vienna; no live adapter, so this is the season calendar). Shots
  `1x-fade-<date>.jpg` and `1x-fade-map-<date>.jpg`.

  | Clock | Lifts closed | Runs closed (Runs list, 174) | Notes |
  |---|---|---|---|
  | Thu 26 Nov 2026 | 69 of 69 | 174 | Before the season |
  | Sat 28 Nov | 14 of 69 | 30 (Fieberbrunn only) | Only the Fieberbrunn area is shut: the 14 F / E lifts incl. TirolS I / II. The Schattberg X-press I card says "open today" |
  | Fri 15 Jan 2027 | 0 | 0 | |
  | Sun 4 Apr | 0 | 0 | Last day; F1 opens 08:00 (the 13 Mar change) |
  | Mon 5 Apr | 69 of 69 | 174 | After the season |
- **Console:** 0 page errors in every run. Per load: 1 `Failed to load resource: net::ERR_FAILED` (the blocked weather host) and
  SwiftShader "GL Driver Message" warnings.

## 6. GPS, Ski days, area picker, offline

- **GPS box:** I faked geolocation and tapped the locate button.

  | Result | Places |
  |---|---|
  | Inside | Saalbach, Hinterglemm, Vorderglemm, Viehhofen and Leogang centres, Fieberbrunn, Schattberg summit |
  | **Inside (wrong)** | Viehhofen-Abfahrt ski route, zellamseeXpress middle station (Schmittenhöhe) |
  | Outside, with the toast "You're outside the ski area, so the map is in viewing mode." | Tannwaldabfahrt (47.356 N), Buchensteinwand chair bottom, Hochfilzen I bottom, Zell am See |

  The box is **FAIL**; details are under Failures. Hochfilzen village (no ski terrain) is inside; minor.
- **Ski days:**
  - The Builder's `checks/skiday_lap.mjs` passes: A2, 39 min at SkyRest, Run 2, A5, Run 1.
  - `node --test tests/strava/skiday.test.mjs daylog.test.mjs` passes 12 of 12.
  - **My own laps** use the Builder's synthetic-track method on this area's lines. Each is a ride up, then the nearest numbered
    run from the top; the script is a scratch copy and isn't committed. Each gives **1 lift, 1 run** with the right name:

    | Lift | Run |
    |---|---|
    | Asitzbahn II | Run 206 |
    | Streuböden II | Run 110 |
    | 12er KOGEL II | Run 30 |
    | Schönleitenbahn II | Run 166 |
    | Hochhörndl 4er | Run 122 |
    | Westgipfelbahn II | Run 8 |
    | Reiterkogel I | Run 70a |

  - Exceptions:
    - Reiterkogel II and Bernkogelbahn I give 2 lifts. My synthetic straight-line walks to and from the stations cross a
      neighbouring lift's line.
    - Bernkogel 6er gives 2 lifts on the ride itself (a minor finding).
    - Übungslift Viehhofen has no numbered run at its top.
- **Area picker** (`60-area-picker-dev.jpg`):
  - With `?dev=1`: the five live areas, Stub test area and Skicircus ("Fieberbrunn · Hinterglemm · Leogang · Saalbach ·
    Viehhofen, Season Fri 27 Nov – Sun 4 Apr").
  - With `?region=skicircus-saalbach` and no dev: the five live areas plus Skicircus (the open area), no Stub.
  - With no parameter: Campiglio opens, and the picker lists only the five live areas.
  - `SKI_REGIONS` marks skicircus-saalbach hidden.
- **Offline reload** (the published website: repo-root `index.html`, `sw.js` and `regions/`):
  - It was served over local HTTPS with a self-signed certificate, because `index.html` registers `sw.js` only on `https:`.
    three.js was answered from the local copy.
  - `sw.js` registered and controlled the page.
  - After one online reload, the cache `skitrip-v2` held 9 `regions/skicircus-saalbach/` files (data, hm, osm_towns, spots,
    roads, patches, runs_official, lifts_official, forest, all `?v=84e2f48d2afc`).
  - With the web server stopped and the browser offline, the reload opened skicircus-saalbach again with 69 lifts
    (`70-offline-reload.jpg`).
  - The only errors were ERR_FAILED from blocked hosts.
  - One note for testers: the first visit doesn't cache the area. The files load before the service worker takes control, so
    offline works from the second visit on. That is the same for every area.

## 7. Live areas unchanged

- **`git diff origin/main...HEAD --stat -- regions/`** lists only `regions/skicircus-saalbach/` (10 files) and
  `regions/catalogue.json`. origin/main is 6034614 (the merge base).
- **`regions/catalogue.json`:** origin/main's file minus its closing `]}` is a byte-for-byte prefix of the branch's file, so
  the five live entries and `_stub` are byte-identical and in the same order. The only addition is `skicircus-saalbach`:
  hidden, v `84e2f48d2afc`, 10 files.
- **`index.html` and `source/app/index.html`:** the six existing `SKI_REGIONS` entries are identical; skicircus-saalbach is
  added with `hidden: true`.
- **`nav.js`:** only the `navigator.webdriver` guard.
- **The branch's other shared files:**
  - `template.html`: the opt-in `.unc` tags.
  - `build_region.py`, `pack2app.py`, `regionkit/unconfirmed.py`.
  - `db/migrations/009_region_catalogue_seed.sql`.
- **`source/regions/`:** the diff also holds the SkiWelt and Portes du Soleil research folders from the branch's base, as
  expected.

## 8. Routing islands and cross-village routes

All at 09:00 on Fri 15 Jan, quickest. No bus links exist, so every route is pistes, lifts and short walks.

| Route | Time | Lifts |
|---|---|---|
| **Fieberbrunn → Hinterglemm** | 1 h 17 | 9: F1, F2, E1 (down), E2, E6, Wieshoflift, Mitteregglift, Bergfriedlift, 12er Express |
| **Hinterglemm → Fieberbrunn** | 1 h 33 | 9: 12er KOGEL I + II, Hochalmbahn, Hochalm 6er, Rosswald 6er, Sunliner 4er, TirolS I, Reckmoos Süd, E1 (up) |
| **Leogang → Saalbach** | 1 h 10 | 6: Asitzbahn I + II, Asitzgipfelbahn 8er, Asitzkogelbahn 8er, Schönleitenbahn II, Bernkogelbahn I |
| **Saalbach → Leogang** | 1 h 05 | 6: Schattberg X-press I + II, Schönleitenbahn I + II, Polten 8er, Muldenbahn 8er |
| **Saalbach → Viehhofen** | 1 h 00 | 5, ending Run 222 → Run 168, then "Walk to Viehhofen" |
| **Viehhofen → Saalbach** | **No way found** | |
| Leogang (Steinbergbahn) → Fieberbrunn | 1 h 52 | 11 |
| Fieberbrunn → Leogang | 2 h 03 | 12 |
| Vorderglemm → Hinterglemm | 1 h 14 | 7 |
| **Leogang village centre → Saalbach** | **No way found** | |

**Islands** (routed from Saalbach to each of the 442 picker places and back):

| Kind | Places |
|---|---|
| No way in or out | H6 Übungslift Kreuzkapelle (top / bottom, and the run top "Übungslift Kreuzkapelle"); L12 Schanteilift (top / bottom); **Leogang village centre**; **Lions Lounge, LEOs Kitchen & Bar, Kirchenwirt, Pizzeria Damals** (Leogang spots that snap onto the Schantei island) |
| In, no way out | Viehhofen; I6 Übungslift Viehhofen (top / bottom); Top of Run 168; **Hecherhütte**; **Spielberghaus**; **Top of Skiroute Eibing**; **Restaurant Dorfalm**; **Bar Freiraum**; **Specialities Restaurant Forellenhof**; **Glemm by AvenidA** |
| Out, no way in | Top of Women DH Start |

The Builder's list (Viehhofen, H6, L12, I6) is right, but incomplete: the bold places are new.

## Files

- **This report:** `source/regions/skicircus-saalbach/VERIFY.md`.
- **Screenshots:** `source/shots/skicircus-saalbach/verify/*.jpg`. The folder is git-ignored, so they are not committed; they
  are on disk in the worktree.
- **Scripts:** the Verifier's scripts ran from a scratch folder and are not in the repo, because this card may only change
  VERIFY.md. They are the fact draw, the terrain and station check, the operator-vertical comparison, the OSM hut and GPS
  checks, the zone-A sample, the Playwright harness, the season fade, the island sweep, the ski-day laps and the offline test.
