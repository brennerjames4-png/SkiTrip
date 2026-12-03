# Sella Ronda: Verifier report (card G)

Verifier: a fresh agent that did not research or build this area. Date: Thu 3 Dec 2026, about 16:15–17:45 Rome. Branch
`area/sella-ronda-build` at 5bd589c. I changed no area data or app code. `navigator.webdriver` stayed true in every browser run.
I didn't stub it and the guard in `nav.js` / `index.html` is untouched; no directions were spoken (`speechSynthesis.speaking`
false during the ride).

Sources I didn't read: dolomitisuperski.com (also through the Wayback Machine), valgardena.it `/dl/` and winter.intermaps.com.
For Dolomiti Superski facts I used the Open Data Hub API (tourism.opendatahub.com, CC0), fetched fresh today: 135 lift and
309 slope records.

## Verdict

| # | Check | Result |
|---|---|---|
| 1 | 25 random facts against sources | **PASS.** 25 of 25 checkable facts pass, 0 fail; 6 more drawn facts couldn't be checked (listed). Full sweeps against the Open Data Hub agree too. There are 5 minor data findings. |
| 2 | Validation runs and station altitudes | **FAIL on the runs, PASS on the stations.** Only Gran Risa is within ±5 %. 6 of 7 runs are outside, as the Builder reported; the drops are within 1 % on 4. Stations: 231 of 270 within ±15 m, re-derived and identical to the report. |
| 3 | Lift directions | **PASS.** 0 of 135 lifts have their drawn bottom above their top. |
| 4 | The app at 375 × 812 | **PASS.** One note for Perf (card H): the ride view ran at 1 fps in software GL, against Tignes' 2.2 fps in the same harness. |
| 5 | GPS box, Ski days, area picker, offline | **PASS**, with two shared-code notes (below) |
| 6 | Live areas unchanged | **PASS** |
| 7 | Scope of removed pistes | **PASS** |

**Failures**

- **Validation runs, 6 of 7 outside ±5 % (area data, OSM coverage).** Saslong −10.0 %, La Longia −67.5 %, Bellunese −62.2 %,
  Fodoma −23.1 %, Diego +14.7 %, Sourasass −13.1 % (−19.7 % by the Builder's model). The lines are short because OSM doesn't tag
  the whole run (Fodoma's top, Bellunese's bottom, La Longia split in two), or because the official length doesn't fit the line
  (Diego, Sourasass, whose drops match within 1 %). This is the same finding as the Builder's own table. Cards show the official
  length. My suggestion: the Lead accepts it as a known gap, or someone names the missing OSM pieces of Fodoma and Bellunese.

**Minor findings (area data unless noted)**

- **Plan da Tieja shows "last ride 16:30" with no source.** Research `closes[0].time` is null, the Open Data Hub schedule is
  00:00–00:00, and data.json `cl` is 16:30, which is the pipeline default. NOTES warns about exactly this for Avisio but not for
  Plan da Tieja. Its altitudes also don't fit the terrain (−285 m, known).
- **Piz Setëur 1, the switch date is now published.** sassolungo.bz/orari-e-prezzi/ today says 08:30–16:30, then "Dal 25 gennaio
  2027 dalle 8:30 alle 17:00". The research's second range still has `from: null` with `confirm`. Fix: `from: 2027-01-25`.
- **Col de Lin's lunch break is missing.** fassa.com and the Open Data Hub both say 20/12–01/03, 09:00–13:00 | 14:00–16:30. The
  card shows one 09:00–16:30 block.
- **Official altitudes exist where the research says none.** The Open Data Hub has station altitudes for Piz Setëur 2 (1922 /
  1997), Campo Scuola (1678 / 1791), Sass de la Vegla, Alba – Col dei Rossi, Norei – Cinque Dita and Gabia. The research uses
  EU-DEM for these. For most of them the DEM value fits the terrain better: Piz Setëur 2's terrain reads 1995 / 2098, against
  ours 1988 / 2092, while the Open Data Hub figure is 70–100 m low. So the values can stay; only the "no official figure found"
  notes are wrong. Campo Scuola is the exception: the Open Data Hub base, 1678, fits the terrain (1672) better than ours (1657).
- **Sources the rules now block.** 119 of 136 lift `altitude_source` entries point to dolomitisuperski.com, and 25 first-range
  closing times (e.g. Masarei) come only from Wayback copies of dolomitisuperski.com. I didn't read them. The Open Data Hub
  confirms 124 altitudes and 116 closing times independently. A question for the Lead under decision 3: is reading the Wayback
  copy within the rule?
- **Shared code, for the Lead:**
  - Ski days never counts Ferata Gran Risa (22 m climb) as a lift, because of skiday.js's 30 m rule.
  - The Sass Pordoi cable car shows as "Gondola · 18 min ride". The label is shared; the ride time is already a known gap.
  - With `?region=sella-ronda` and no `dev=1`, the website opens the hidden area and the picker lists it, because the open area
    is always shown. This is the designed behaviour (plan.js `renderAreas`, areas.js). With no parameter the area stays hidden.
- **Lead decision 4 (daytime Open Data Hub freshness check) isn't done.** Today is before the season (4 Dec), so it can't be
  done yet. There is still no live adapter, which is known and not ticked in STATUS.

---

## 1. Facts against their sources

**Sampling:** I used `random.seed(20261203)`, `random.sample` from the merged research files: 5 run colours, 5 lift
altitude pairs, 5 lift closing times, 4 hut hours, 4 hut phones and 2 season dates. For the 6 facts that couldn't be checked, I
drew replacements with `random.seed(202612031)`: 3 lift closing times and 3 huts (hours and phone, from non-valgardena.it
sources). Where a fact's cited source was dolomitisuperski.com, I checked it against the lift's or slope's Open Data Hub record.
I also compared each value with what data.json (the app) carries; all match the research.

| # | Fact (ours) | Source checked | Result |
|---|---|---|---|
| 1 | Crep De Mont run blue | ODH slope 3_215714, Difficulty 2 | PASS |
| 2 | Bravo run red | ODH 4_216159, Difficulty 4 | PASS |
| 3 | Gran Paradiso run blue | ODH 4_216140, Difficulty 2 | PASS |
| 4 | Seceda - Fermeda run red | ODH 4_1739463862, Difficulty 4 | PASS |
| 5 | Pralongiá - Punta Trieste run blue | ODH 3_215746, Difficulty 2 | PASS |
| 6 | Piz Setëur 2, 1988 / 2092 m | Cited source is EU-DEM. Terrain at the drawn ends (GLO-30) reads 1995 / 2098 | PASS against the DEM. The ODH figure (1922 / 1997) is in the findings |
| 7 | Pradüc 1351 / 1355 | ODH lift 3_350: 1351 / 1355 | PASS |
| 8 | Portados 1630 / 2122 | ODH 6_11724639: 1630 / 2122 | PASS |
| 9 | Ciampai 1899 / 2018 | ODH 3_340: 1899 / 2018 | PASS |
| 10 | Bamby 1788 / 2078 | ODH 3_330: 1788 / 2078 | PASS |
| 11 | Masarei last ride 16:30 | Only source is a Wayback copy of dolomitisuperski.com. ODH has no schedule | **Not checkable** |
| 12 | Campo Scuola 08:45–16:00 from 12 Dec | ODH 6_528: 12 Dec–4 Apr, 08:45–16:00 | PASS |
| 13 | Roby 08:45–16:15 from 4 Dec | ODH 3_327: 08:45–16:15 | PASS |
| 14 | Piz Setëur 1 08:30–16:30 | sassolungo.bz/orari-e-prezzi/ (ODH 4_402 agrees) | PASS, with the switch-date finding |
| 15 | La Para 08:45–16:15 | valgardena.it open-lifts page shows "–" for hours. ODH 3_344 has no schedule. altabadia.org list cut off before La Para | **Not checkable** |
| 16 | Ütia La Fraina daily 09:30–16:00, 10 Dec–31 Mar | altabadia.org …/la-fraina: "10.12.2026 - 31.03.2027", 09:30–16:00, phone +39 0471 836833 | PASS |
| 17 | Baita Ciadinat hours | valgardena.it detail page: HTTP 400 to my fetcher | **Not checkable** |
| 18 | Ütia La Marmotta "Opens with the lifts, call ahead" | OSM way 42315706: restaurant, no opening hours | PASS (no hours claimed) |
| 19 | Ice Bar Piz La Ila "Opens with the lifts, call ahead" | OSM node 12598735398: bar, no opening hours | PASS (no hours claimed) |
| 20 | Baita Pauli +39 339 3238833 | valgardena.it detail page: HTTP 400 | **Not checkable** |
| 21 | Rifugio Fedaia +39 0437 722007 | rifugiofedaia.com: "0437 722007" | PASS |
| 22 | Rifugio Pralongià +39 0471 836072 (and daily 08:00–17:00, hot food 11:30–15:30, 5 Dec–4 Apr) | altabadia.org …/pralongia-hut: all the same | PASS |
| 23 | Baita Fermeda +39 0471 1632522 | valgardena.it detail page: HTTP 400 | **Not checkable** |
| 24 | Marmolada glacier: December "snow permitting" to 4 Apr 2027 | funiviemarmolada.com: "dicembre 2026 (neve permettendo)" to "4 aprile 2027" | PASS |
| 25 | Val di Fassa core 4 Dec 2026–4 Apr 2027 | fassa.com Piste-e-impianti: Belvedere – Col Rodella "aperto dal 4 dicembre 2026 al 4 aprile 2027" | PASS |
| R1 | Col de Lin last ride 16:30, 20 Dec–1 Mar | fassa.com belvedere-col-rodella and ODH 5_468 | PASS, with the lunch-break finding |
| R2 | Ciampai last ride 16:15 | ODH 3_340 has no schedule; same valgardena.it list as #15 | **Not checkable** |
| R3 | Biok 08:45–16:15 | ODH 3_339: 4 Dec–4 Apr, 08:45–16:15 | PASS |
| R4 | Rifugio Burz +39 0436 79399, hours not published | arabba.it …/rifugio-burz: "Tel: +39 0436 79399", no hours | PASS |
| R5 | Ristorante Hotel Savoia, 19 Dec–28 Mar, lunch 12:00–15:30 (kitchen 14:30), dinner 19:00–20:00, +39 0462 601717 | fassa.com …/ristorante-hotel-savoia | PASS |
| R6 | Snack Bar Pian de Frataces daily 08:00–17:00, 18 Dec–4 Apr, +39 0462 600209 | fassa.com …/snack-bar-pian-de-frataces | PASS |

**Totals: 31 drawn, 25 pass, 0 fail, 6 not checkable.** Three valgardena.it hut pages returned HTTP 400. Two Alta Badia lift
times have no allowed source with hours. One fact was sourced only from Wayback DSS.

**Full sweeps against the Open Data Hub** (every record with a live id):

- **Run colour:** 280 of 281 research rows match `Difficulty` (2 blue, 4 red, 6 black). The one difference is Family Park Canazei,
  a park that ODH calls red. That's deliberate. Across every official run that is drawn, no colour differs from ODH.
- **Lift station altitudes:** 124 of 136 are within 15 m of ODH. The 12 off: Piz Setëur 2, Porta Vescovo, Sass de la Vegla,
  Incisa, Padon, Campo Scuola, the two Marmolada sections (one ODH record covers both), Pecol – Col dei Rossi, Alba – Col dei
  Rossi, Norei – Cinque Dita and Gabia. In 10 of the 12, our value is nearer the terrain at the drawn line ends than ODH's is (summed over both ends). Gabia is a tie,
  and Campo Scuola is the one where ODH is nearer.
- **Last ride:** 116 of 119 lifts with an ODH winter schedule match data.json `cl`. The 3 differences:
  - Codes isn't drawn.
  - Plan da Tieja: ODH 00:00, app 16:30 (finding above).
  - Porta Vescovo: 16:15 against ODH 16:00. This is the known pack-s6 disagreement, which the Builder kept on purpose with
    three sources.

  17 lifts have no ODH winter schedule.

## 2. Validation runs and station altitudes

I re-derived these from `data.json` and `hm.txt` (bilinear on the 50 m grid). Slope length is the 3D length densified every 10 m,
summed over the run's pieces. Top and bottom are the highest and lowest terrain points on the pieces. Official figures are the
research's validation choices; the ODH values fetched today are in brackets.

| Run | Official | Measured | Result |
|---|---|---|---|
| Gran Risa (17) | 2193 m, 2073 → 1406 (ODH same) | slope 2150 (−1.9 %), drop 662 (−0.8 %), 2070 → 1409 | **PASS** |
| Saslong | 3750 m / 830 m (tourism; ODH 3400) | slope 3374 (−10.0 %), drop 824 (−0.8 %) | FAIL on length (passes against ODH's 3400, −0.8 %) |
| La Longia | 10,500 m / 1273 m (ODH 5750, 2511 → 1700) | 2 pieces, slope 3418, drop 627 | FAIL (OSM line 3.4 km) |
| La Bellunese (60) | 12,000 m, 3265 → 1446 | 4 pieces, slope 4538, 3209 → 2001 | FAIL (OSM stops at 2001 m) |
| Fodoma | 2740 m, 2464 → 1660 | slope 2108 (−23.1 %), 2286 → 1678 | FAIL (OSM top at 2286 m) |
| Diego | 1359 m, 2376 → 1935 | slope 1559 (+14.7 %), drop 440 (−0.3 %) | FAIL on length; drop matches |
| Sourasass | 2984 m, 2356 → 1607 | 5 pieces, slope 2594 (−13.1 %; Builder's model 2397, −19.7 %), drop 754 (+0.7 %) | FAIL on length; drop matches |

My figures agree with the Builder's build report to within a few metres. The one exception is Sourasass, where I summed all 5
pieces and the Builder's model doesn't count overlaps.

**Stations:** I measured every drawn lift's first and last point on the terrain against data.json `zb` / `zt`. **231 of 270 are
within ±15 m. The other 39 stations belong to 25 lifts**, the same list as the build report:

- Plan da Tieja −285 / −289.
- Sass Pordoi top −98.
- The Marmolada sections −46 to −79.
- Piz Setëur – Sole base +78.
- Risaccia 1 / 2 about −64.
- Pudra, Gran Paradiso, Doninz and Mickey Mouse +24 to +45 at both ends.
- 13 more at 15–35 m.

For Plan da Tieja, the ODH station points lie 2 m from the drawn line, but ODH's 1758 / 1784 m is 285 m above the terrain there.
So the official altitudes are wrong, not the line.

## 3. Lift directions

For all 135 drawn lifts: the terrain at the first point is lower than at the last, and `zb` < `zt`. **0 lifts are drawn with the
bottom higher than the top.** I also tested each lift against ODH's official low and high station altitudes: for none of the 135
do the drawn ends fit those altitudes better when swapped. Gherdëina Ronda, the one OSM line drawn backwards, is turned by the
pipeline and now runs 1415 → 1552.

## 4. The app at 375 × 812

Playwright with headless Chromium 147 + SwiftShader, 375 × 812, touch, 2×, Europe/Rome. Page: the assembled
`source/app/index.html` with `?region=sella-ronda&dev=1`, three.js inlined, every other host blocked. Clocks were faked the way
`checks/shots.py` does it: Thu 3 Dec 2026 11:30 Rome (out of season) and Fri 15 Jan 2027 11:30 Rome (in season). Math.random
was seeded. Screenshots are in `source/shots/sella-ronda/verify/`.

- **Views:** Overview `01-overview.jpg`, Walk `02-walk.jpg` (Corvara street level, buildings and labels), Follow `03-follow.jpg`.
  The website's first open, with no GPS, is `00-overview-whole-area-website.jpg`: the whole area is visible, with 5 town labels.
- **Route with a stop and a stay time:** Arabba → stop Rifugio Pralongià, stay 30 min → San Cassiano, leaving 09:00. It takes
  1 h 24 with 4 lifts: Burz, Le Pale, Cherz 1, Masarei. The stop shows "stay 30 min" and the hut's hours, and every lift step
  shows its last ride (`20-route-arabba-pralongia-sancassiano.jpg`).
- **Easiest:** the same trip gives the same lifts, and the summary says "includes red runs" (`21-route-easiest.jpg`). Reds 29
  Campolongo and 30 → 32 La Vizza can't be avoided from Arabba. Where there is a choice, Easiest does avoid harder runs. Selva →
  Rifugio Emilio Comici (45 min) → Corvara: quickest 2 h 29 "includes black runs", easiest 2 h 35 "includes red runs", with no
  blacks.
- **Other routes:**
  - Ortisei → Canazei: 2 h 45, 10 lifts over Seceda, Ciampinoi, Plan de Gralba and Passo Sella / Col Rodella, ending with the
    bus from Alba.
  - Canazei → Punta Rocca: 1 h 56 over Belvedere, Arabba, Padon and the three Marmolada sections.
  - Corvara → La Villa: the ski bus, 28 min, 0 lifts.
- **Ride:** Campitello – Col Rodella in follow view with cabins (`30-ride-col-rodella.jpg`). In SwiftShader the ride view ran at
  about 1 fps; the map view runs at 59. Progress reached 1 % after 50 s, so I couldn't judge the ride's speed here. In the same
  harness Tignes' Tovière ride runs at 2.2 fps. Flag for Perf (card H): measure the ride view on a real phone.
- **Hut card** Rifugio Pralongià: area, elevation, hours, note, phone, and the buttons Directions / Add as stop / Add to plan /
  Start here / ★ Save place / Look here / I'm here / Open in Google Maps (`31-hut-pralongia.jpg`). The town spot card (Café
  Adler) has hours, a note and the same buttons.
- **Run card** Gran Risa (`32-card-run-gran-risa.jpg`): "17 · Gran Risa, Black, 1.4 mi long (official), about 2,162 ft drop,
  33 % average, 71 % steepest", plus a sun window.
- **Lift card** Sass Pordoi: "Runs 09:00–16:30 · open today (season 22 Dec–4 Apr)".
- **Town streets, all 14 villages** (street pieces within 700 m of each label):

| Village | Pieces | Example names |
|---|---|---|
| Selva | 233 | Streda Mëisules, Streda Nives |
| Ortisei | 354 | Streda Sotria, Passeggiata Luis Trenker |
| Santa Cristina | 200 | Streda Val, Streda Pana |
| Plan de Gralba | 32 | Streda Plan de Gralba |
| Corvara | 172 | Strada Rütort, Strada Col Alt |
| Colfosco | 110 | Strada la Poza, Streda Frara |
| La Villa | 165 | Strada Picenin, Strada Colz |
| San Cassiano | 85 | Strada Armuntarora, Strada Micurá de Rü |
| Badia | 163 | Strada Pedraces, Ciaminades |
| Arabba | 128 | Via Precumon, Via Boè-Arabba |
| Malga Ciapela | 44 | Via Malga Ciapela |
| Canazei | 216 | Strèda Dolomites, Strèda de Piè |
| Alba | 68 | Via di Col de Pin, Strada del Pordoi |
| Campitello di Fassa | 154 | Strèda Dolomites, strèda Ciadenac |

  Screenshots of three villages: `4o-town-ortisei.jpg`, `4c-town-corvara.jpg`, `4c-town-canazei.jpg`.
- **Season fade with a faked clock.** It follows the season calendar, since the area has no live adapter.
  - **Out of season (3 Dec 11:30):** all 135 lifts and 607 run pieces are faded (`liveLiftClosedNow` / `liveRunClosedNow`), shown
    in `10-fade-out-of-season-3dec.jpg`. The Boè card says "closed today (season 4 Dec–4 Apr)". The day list starts at Fri 4 Dec,
    so a route planned that day is for 4 Dec.
  - **In season (15 Jan 11:30):** 0 of 135 faded, with lifts and runs bright in the same view (`11-fade-in-season-15jan.jpg`).
  - **Lifts in season per day** (the app's own `liftOpen`):

    | Day | Lifts in season |
    |---|---|
    | 3 Dec | 0 |
    | 4 Dec | 122 |
    | 11 Dec | 125 (Padon, Sass Pordoi, Col de Lin … still shut) |
    | 12 Dec | 130 |
    | 22 Dec | 135 |
    | 4 Apr | 128 |
    | 5 Apr | 9 (the Arabba–Marmolada side) |
    | 18 Apr | 5 |
    | 19 Apr | 0 |

    This matches the research dates.
- **Console:** 0 page errors.
  - 1 `Failed to load resource: net::ERR_FAILED` per page load, from the blocked weather host.
  - 4 SwiftShader "GL Driver Message" warnings.

## 5. GPS, Ski days, area picker, offline

- **GPS box:** I faked geolocation and tapped the locate button.
  - **Inside:** Selva, Corvara, Canazei, Arabba, Punta Rocca (Marmolada) and Ortisei.
  - **Outside:** Bolzano, Cortina, Moena and Compatsch (Alpe di Siusi). Each shows the toast "You're outside the ski area, so the
    map is in viewing mode."
- **Ski days:**
  - The Builder's `checks/skiday_lap.mjs` passes: Col Alto + Col Alt 4, Abrusé drag + Abrusé, 2 lifts, 2 runs, 1 stop at
    Rifugio Col Alt.
  - **My own laps** use the same skiday.js method on this area's lines. The script was a scratch copy and isn't committed. On each
    lift you ride up, walk to the nearest official run top, and ski that piece.
    - Ciampinoi + Ciampinoi 4, Porta Vescovo + Ornella (6), Canazei – Pecol + Pian Frataces (6), Piz Sorega + Piz Sorega A (12):
      **4 lifts, 4 runs**, titled "SkiTrip: Val Gardena & Alta Badia, 4 runs".
    - Single laps on Fodom + Maria (42), Campitello – Col Rodella + Rodella (12) and Sass Pordoi + Pordoi (7) each give 1 lift
      and 1 run.
  - **Caveats on the synthetic track:**
    - Boè counted as 2 lifts. The synthetic track follows the ground under the cabin, which dips; the Builder noted the same.
    - The Ferata Gran Risa funicular is never a lift (shared 30 m rule, above).
  - The shared tests `node --test tests/strava/skiday.test.mjs tests/strava/daylog.test.mjs` pass 12 of 12.
- **Area picker** (`?dev=1`): campiglio-dolomiti, les-3-vallees, livigno, ski-arlberg, tignes-val-disere, _stub and sella-ronda
  (open) (`51-area-picker.jpg`). `SKI_REGIONS` marks sella-ronda hidden. Without `dev=1` see the shared note above.
- **Offline reload** (the published website: repo-root `index.html`, `sw.js` and `regions/`):
  - `sw.js` registered and controlled the page.
  - The cache `skitrip-v2` held 9 `regions/sella-ronda/` files.
  - With the web server stopped, the reload opened sella-ronda again (`52-offline-reload.jpg`).

## 6. Live areas unchanged

- `git diff origin/main...HEAD --name-only -- regions/ source/regions/` lists nothing outside sella-ronda except
  `regions/catalogue.json`.
- **`regions/catalogue.json`:** the same format, and the 6 existing entries are byte-identical and in the same order. The only
  change is the added `sella-ronda` entry (`hidden: true`, v `825903e5583c`, 2,431,868 bytes, 10 files, sort 70).
- **The branch's other shared files:**
  - `index.html` / `source/app/index.html`: `SKI_REGIONS` gains only the hidden sella-ronda, and the other entries are unchanged.
    They also carry the `navigator.webdriver` guard.
  - `source/app/nav.js`: commit 0ca196e, "Test browsers stay silent", the guard itself; not on origin/main yet.
  - `db/migrations/009_region_catalogue_seed.sql`: Sella Ronda rows added only.

## 7. Scope

- **Removed pistes:** I fetched all 115 `removeRuns` ways from Overpass today. All are `piste:type=downhill`.

  | Group | Ways | Where (centres) |
  |---|---|---|
  | Alpe di Siusi / Mont Sëuc | 54 | 46.517–46.572 N, 11.642–11.685 E, south of Ortisei: Furdenan, Palmer, Pilat … |
  | Catinaccio / Buffaure / Ciampac | 58 | 46.420–46.448 N, 11.652–11.775 E: Vigo, Pozza, Alba side |
  | Ciampac run to Alba | 1 | 46.452 N, 11.780 E |
  | Joel Couloir (Sass Pordoi) | 1 | freeride couloir |
  | Canale Berger (Piz Boè) | 1 | freeride couloir |

  These are outside the four valleys' scope in STATUS.md. Alpe di Siusi and Ciampac–Buffaure are listed there as later adds.
- **No in-scope official run was removed:**
  - None of the 115 way ids is in any official run's `osm_ways` / `osm_ways_by_ref`.
  - No removed way's name matches an official run name or alias.
  - No removed way lies within 300 m of an official run's DSS point or 600 m of a drawn lift end. The nearest is Pilat, 543 m
    from the Ortisei – Furnes base, and it is an Alpe di Siusi run down to Ortisei.

## Files

- **This report:** `source/regions/sella-ronda/VERIFY.md`.
- **Screenshots:** `source/shots/sella-ronda/verify/*.jpg` (16, 1.7 MB). The folder is git-ignored and they are not committed,
  following the Tignes follow-up, which untracked its verify shots. They are on disk in the worktree.
- **Scripts:** the Verifier's scripts (fact picker, validation and stations, Overpass scope check, app harness, ski-day laps) ran
  from a scratch folder. I didn't add them to the repo, because this card may only change VERIFY.md.
