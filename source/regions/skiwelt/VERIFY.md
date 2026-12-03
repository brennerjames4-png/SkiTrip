# SkiWelt Wilder Kaiser – Brixental: Verifier report (card G)

Verifier: a fresh agent that did not research or build this area. Date: Thu 3 Dec 2026, about 17:15–18:40 Vienna. Branch
`area/skiwelt-build` at 7a553e7. I changed no area data or app code. `navigator.webdriver` stayed true in every browser run; I
didn't stub it, and the guard in `nav.js` / `index.html` is untouched. No directions were spoken (`speechSynthesis.speaking`
was false before and after the ride).

**Sources I didn't call:** skiwelt.at's live feed (`/webapi/`, FacilityApi), bus.skiwelt.at, the skiwelt.at T&Cs page and
winter.intermaps.com.

**Sources I did read** (static HTML, fetched today):
- skimap.skiwelt.at/en/winter/slopes.html. Its HTML holds all 83 lift rows and 229 run rows, with number, length, height and
  a type class (`easy-piste` / `medium-piste` / `difficult-piste2` / `skiroute`, `chairlift6` …).
- The skiwelt.at hut pages, the access-lift info pages and the opening-hours page.
- The skiwelt.at homepage.

**Sources that only load data from the feed:** skiwelt.at's `lift-status-winter.html` and `slope-status.html`, which the
research cites for every lift hour and run, are empty shells in static HTML. The skimap lift pages (`…/eiberg.html` etc.) are
the same single-page app as slopes.html and show no hours. So lift hours could only be checked for the 12 access lifts that
have their own skiwelt.at info page.

## Verdict

| # | Check | Result |
|---|---|---|
| 1 | 25 random facts against sources | **PASS, 24 of 25.** 1 fail (Hexenalm hours). 3 more drawn facts couldn't be checked (listed). Full sweeps: 80 of 80 lifts and 224 of 224 runs match the official list on length, seats, number and colour. |
| 2 | Validation runs and lift 30 | **FAIL on 1 length and 2 drops, PASS on lift 30.** I get the Builder's figures. Kandleralm −2.4 % and Ki-West +1.0 % pass on length; Windau +6.1 % does not. Only Windau's drop fits (+1.1 %). Lift 30: +3 / −10 m, PASS. |
| 3 | Lift directions | **PASS.** 0 of 70 drawn lifts go downhill. 1 is flat within 5 m: lift 10 Skischullift Hochbrixen, +3 m. The Builder's six "flat" lifts all rise 7–36 m on the terrain. |
| 4 | The app at 375 × 812 | **PASS**, with notes. The new tags show on SkiWelt and are absent on Livigno. 0 page errors. |
| 5 | GPS box, Ski days, area picker, offline | **FAIL on the GPS box**, PASS on the rest. KitzSki pistes at Gaisberg / Schatzer / Kaser (Kirchberg) and the Ski Juwel run down to Kelchsau count as **inside**. |
| 6 | Live areas unchanged | **PASS** |
| 7 | Scope | **PASS.** The 251 removed pistes all lie in KitzSki, Ski Juwel or Schwoich, and no SkiWelt run was removed. I agree with the calls on 39, 73, 74, 36 and Mühlbichl. |
| 8 | Routing between sectors with 0 bus / walk links | **PASS.** 9 cross-village routes work on pistes and lifts alone. **0 islands** among the 148 lift-top, lift-bottom and town places, in either direction from Söll. Kelchsau and Kirchberg village are labels only and can't be routed to. |

**Failures**

- **GPS box lets in KitzSki and Ski Juwel ground (area data, `region.json` `gpsExclude`).** The six boxes miss the Kirchberg
  side of KitzSki:
  - Gaisberg chair and pistes, about 47.434–47.441 N, 12.300–12.316 E.
  - Schatzer lift and piste, about 47.443 N, 12.311 E.
  - Kaser / Kaser-Fleck / Skiroute, about 47.440–47.448 N, 12.320–12.326 E.

  They also miss the Ski Juwel "Talabfahrt Kelchsau" (47.394 N, 12.132 E, south of box 5 and east of its 12.124 E edge).

  A faked position on each of these four places shows **inside**. Pengelstein, Fleckalm, the Niederau side, Schwoich,
  Kitzbühel and Kufstein show outside, with the toast.

  In numbers: 428 of the 5,156 points of the 251 removed pistes lie outside every exclude box. Most are off the map anyway
  (east of 12.36 E or west of 12.095 E). The inside-the-box leaks are the ones above.

  Fix suggestion: widen box 2 west to about 12.298 E between 47.43 and 47.456 N (the KiWest valley station at 12.306 E,
  47.404 N stays outside it), and add a small box for the Kelchsau run. Kirchberg village (47.447 N, 12.318 E) then turns
  "outside" too. That's a call for the Lead, since NOTES keeps the village inside.
- **Validation runs (area data / feed figures, known to the Builder).**
  - Windau length +6.1 %: the OSM line is longer.
  - Kandleralm's official drop of 1,211 m is more than the mountain has. The Hohe Salve is 1,829 m and the Brixen valley about
    790 m.
  - Ki-West's official 729 m fits neither the Choralpe top nor the KiWest valley station.

  Same reading as NOTES; nothing to fix in the build. I suggest the Lead accepts this as a known gap.
- **Fact 18, Bar & Restaurant Hexenalm hours.** We have "7 Dec–27 Mar: daily 11:00–21:00". skiwelt.at/en/info/hexenalm-soell/
  today says 07/12/2026–27/03/2027, Monday–Sunday **07:30–00:00**. The dates match; the hours don't. The card shows our hours
  with no tag.

**Minor findings**

- **Söll lifts 26, 45, 47 have no hours from 25 Dec to 13 Mar, the core of the season (pack2app.py, shared).** The feed splits
  those weeks by weekday (Wed–Sat night skiing; Mon–Tue and Sun), so `pack2app.py` moved them to `days_note` and kept only
  5–24 Dec and 14–29 Mar. The app then falls back to data.json `cl`:
  - 26 Hexenwasser: 16:30. The official page says 08:00–16:30 every day to 29 Jan, then **16:45** from 30 Jan to 13 Mar, so
    the card is 15 min early.
  - 45 Hexen6er: 16:00, where the feed has 16:30.
  - 47 Hans im Glück: 16:00, where the feed has 16:30.

  Routing still works, because the lifts stay open on the season.
- **Hausberg (90)** has no hours or season in the feed. The card shows "Runs 08:30–16:30 · unconfirmed", the default, and it
  is tagged correctly.
- **Lifts 17 Schusterbühellift and 88 Schmiedalm stay shut until 30 Jan** (faded on 15 Jan). The feed publishes only a
  30 Jan–29 Mar range for them. That matches the research, but they probably open earlier. Something to ask the operator.
- **The access-lift sweep against the skiwelt.at info pages (12 lifts) agrees except for two:**
  - Astbergbahn (100): the research starts on 19 Dec. The page today says 5 Dec–24 Dec 08:00–16:00. It also has no daytime
    range from 10 to 29 Jan, and none after 27 Feb.
  - KiWest (120): the research opens at 08:15. The page says the lift opens at 08:00 and the cash desk at 08:15.
- **Two run rows on today's official list aren't in the research:** "Skitour Söll Route 2" (no type, 2,000 m) and "Brandstadl
  Bärbichel downhill" (60, 1,835 m / 266 m, no type). The list now has 229 run rows, against 227 in the pack.
- **The Itter town label sits at the Salvistabahn valley station** (47.486 N, 12.163 E), about 2.5 km from the village. The
  streets are drawn: 104 pieces within 700 m of the village centre, `4-town-itter-village.jpg`. But there are 0 within 700 m
  of the label. This follows Decisions 12 (labels at the main lift's valley station); it may confuse.
- **Kandleralm's run card shows the map length** ("about 3.2 mi", about 3,333 ft drop) instead of the official 5,237 m. The
  cause is shared number 11: `mapfx.js` `RUN_OFF` keys by area + number. This is the Builder's request 3.
- **All 59 town-spot cards read "Hours: unconfirmed" with no hours text** and an empty note. The spot card doesn't show the
  phone, though the data has one (Karat: +43 676 4228222). This is shared card code; a "not published" text would read better.
- **Ski Juwel and KitzSki lifts** (Gaisberg, Schatzer, Markbachjoch …) are in OSM inside the box. As the Builder says, they
  aren't drawn, because they aren't on the official list.

---

## 1. Facts against their sources

**Sampling:** I used `random.seed(20261204)` and `random.sample` over the research files:
- 5 lift length / seats (all 80 in-scope lifts)
- 4 lift hours (the 70 with `closes`)
- 6 runs: number, length, colour (current runs)
- 4 hut hours and 4 hut phones (Salvenmoos left out of the draw; it is fact 25 by brief)
- 1 season date (the 6 sub-areas)

Replacements for the facts that couldn't be checked came from `random.seed(202612041)`, taking the first entry on that list
with an allowed static source. Of the eight lift-hours replacements, only 6er Gondelbahn Hochbrixen has one. Each value was
also compared with what the app carries (data.json `cl`, huts.json, the cards); all match the research.

Official list = skimap.skiwelt.at/en/winter/slopes.html (static HTML rows: `data-number`, `data-length`, `data-height`,
`data-type`).

| # | Fact (ours) | Source checked | Result |
|---|---|---|---|
| 1 | 67 Eiberg, 476 m, 8 seats | Official list: 476 m, `chairlift8` | PASS |
| 2 | 2 Kälbersalvenbahn, 1,470 m, 6 seats | 1,470 m, `chairlift6` | PASS |
| 3 | 90 Hausberg, 1,100 m, 2 seats | 1,100 m, `chairlift2` | PASS |
| 4 | 12 Sonnenlift, 205 m, no seats (drag) | 205 m, `draglift` | PASS |
| 5 | 42 8er Gondelbahn Hohe Salve, 1,900 m, 8 seats | 1,900 m, `ropeway` (seat count not in the row; "8er" in the name) | PASS |
| 6 | 26 Hexenwasser, 5–24 Dec 08:00–16:30; 14–29 Mar 08:00–16:45 | skiwelt.at/en/soell/info/hexenwasser-gondel-bergbahnen-soell.html: the same two ranges | PASS, with the 25 Dec–13 Mar gap finding |
| 7 | 18 Sonnenband, 5 Dec–29 Jan 08:15–16:00 | Only the feed; no static page | **Not checkable** |
| 8 | 119 Gampenkogel, 09:00–16:00 / 16:30 | Only the feed | **Not checkable** |
| 9 | 45 Hexen6er, 08:15–16:00 / 16:30 | Only the feed | **Not checkable** |
| R1 | 1 Hochbrixen, 5 Dec–29 Jan 08:30–16:00; 30 Jan–29 Mar 08:30–16:15 | skiwelt.at/en/brixen-im-thale/info/gondola-hochbrixen.html: the same | PASS |
| 10 | Run 97 Köglbahn, red, 1,023 m | Official list: 97, `medium-piste`, 1,023 m | PASS |
| 11 | Run 31b Kraftalm – Kasbichl, red, 532 m | 31b, `medium-piste`, 532 m | PASS |
| 12 | Run 78 Verbindung Ostlift – Übungslift Berg, blue, 385 m | 78, `easy-piste`, 385 m | PASS |
| 13 | Run 77 Babylift downhill, blue, 234 m | 77, `easy-piste`, 234 m | PASS |
| 14 | Run 87 Ranhart, red, 800 m | 87, `medium-piste`, 800 m | PASS |
| 15 | Run 2 Kälberalm downhill, red, 3,257 m | 2, `medium-piste`, 3,257 m | PASS |
| 16 | Hochlechen, 18 Dec–29 Mar daily 10:00–18:00 | skiwelt.at/en/info/hochlechen/: 18/12/2026–29/03/2027, Mon–Sun 10:00–18:00 | PASS |
| 17 | Berggasthaus Kandleralm, 21 Dec–28 Mar daily 08:30–17:00 | …/kandleralm-brixen-im-thale/: same | PASS |
| 18 | Bar & Restaurant Hexenalm, 7 Dec–27 Mar daily 11:00–21:00 | …/hexenalm-soell/: 07/12–27/03, Mon–Sun **07:30–00:00** | **FAIL** (hours) |
| 19 | Berggasthof Bavaria, "Opens with the lifts; call ahead" | …/berggasthof-bavaria-scheffau/: no opening hours published | PASS (no hours claimed) |
| 20 | Brantlalm +43 69912372725 | …/brantlalm-brixen-im-thale/: +43 699 12372725 | PASS |
| 21 | Berggasthaus Gassnerwirt +43 6643555555 | …/berggasthaus-gassnerwirt/: +43 664 3555 555 | PASS. The page also has hours that the research lacks: 11 Dec–29 Mar, Mon and Thu–Sun 10:00–20:00, Tue–Wed 10:00–17:00 |
| 22 | Berggasthaus Osl-Panorama +43 6641358417 | …/berggasthaus-osl-panorama/: +43 664 1358417 (hours 12 Dec–29 Mar 09:00–16:30 also match) | PASS |
| 23 | Sonnalm +43 6769269455 | …/sonnalm/: +43 676 926 9455 (hours 12 Dec–30 Mar 09:00–17:00 also match) | PASS |
| 24 | Hopfgarten / Itter / Kelchsau season 5 Dec–29 Mar | Salvenbahn and Salvistabahn info pages: 05/12/2026–29/03/2027. The homepage says "open from 5 December", and its price table runs to 29 Mar, "SkiWelt Ellmau extended until 4 April 2027" | PASS |
| 25 | **Salvenmoos fix:** one hut, in Söll, Mon–Sun 10:00–16:00, 5 Dec–4 Apr, no phone; the Scheffau row `map: false` | skiwelt.at/en/soell/info/salvenmoos.html: "Salvenmoos in Söll", Salvenberg 13/14, 6306 Söll, 05/12/2026–04/04/2027, Monday–Sunday 10:00–16:00, info@salvenmoos.at, no phone. In the app, one place "Salvenmoos" (Söll) and the card shows those hours | PASS |

**Totals: 28 drawn, 24 pass, 1 fail, 3 not checkable.**

**Full sweeps against the official list (all rows):**
- **Lifts:** 80 of 80 in-scope lifts match on length. Every chairlift's seat count matches its `chairliftN` class.
- **Runs:** 224 of 224 current runs match on name, number, length and colour (`easy` blue, `medium` red, `difficult` black,
  `skiroute` ski route). The 33 runs without a number are "0" on the official list as well.
- **Access-lift hours (12 info pages):** 10 agree. The 2 differences (Astbergbahn, KiWest) are in the minor findings.

## 2. Validation runs and lift 30

I re-derived these from `data.json` and `hm.txt`: bilinear on the 50 m grid, slope length densified every 10 m, top and
bottom at the line's extremes.

| Run | Official | Pieces on the map | Measured | Result |
|---|---|---|---|---|
| Kandleralm downhill (11) | 5,237 m / 1,211 m | 3 pieces: the main line (4,973 m plan) and two side branches (260 m, 254 m) | Main line slope **5,111 m (−2.4 %)**, drop **1,016 m (−16.1 %)**, 1,804 → 788. All 3 summed: 5,680 m (+8.5 %) | Length PASS, drop FAIL (official drop impossible) |
| Windau downhill (111) | 5,034 m / 885 m | 4 pieces: 766 + 67 + 4,407 m in a chain, and a 79 m duplicate of the start | Chain **5,341 m (+6.1 %)**, drop **895 m (+1.1 %)**, 1,806 → 911 | Length FAIL (just outside), drop PASS |
| Ki-West downhill (120) | 4,693 m / 729 m | Main 4,642 m plan, a 165 m side piece, and the black 315 m "steep slope Haas Höhe" | Main **4,741 m (+1.0 %)**, drop **857–861 m (+17.7 to +18 %)**, 1,802 → 945 | Length PASS, drop FAIL |

These are the same as the Builder's table to within 1 m. The Builder's "model length" counts the main line and drops
duplicates; summing every piece makes Kandleralm and Ki-West look 8–12 % long, which is not the run.

**Lift 30 10er Gondelbahn Salvistabahn** (the only lift with published station heights): official 665 / 1,558 m; terrain at
the drawn ends 668 / 1,548 m (+3 / −10). **PASS (±15 m).** data.json carries the official 665 / 1,558, and the card shows no
"estimate" tag on its altitudes (correct).

## 3. Lift directions

I measured the terrain at every drawn lift's first and last point (70 lifts) and compared the rise with the official list's
height.

- **Drawn downhill (bottom higher than top): 0.** `zb` < `zt` for all 70.
- **Flat within 5 m: 1.** 10 Skischullift Hochbrixen, 1,287 → 1,290 m (+3 m; official height 10 m). The pipeline turned this
  one against its OSM way, and the feed's start point agrees with the drawn bottom. The Builder didn't flag it as flat.
- **The Builder's six "direction to check" lifts rise clearly on the terrain:**

  | Lift | Rise |
  |---|---|
  | 12 Sonnenlift | +7 m (official 5) |
  | 65 Ostlift | +29 m (35) |
  | 79 Übungslift – Dorf | +17 m (24) |
  | 82 Vetterstätt Zauberteppich | +10 m |
  | 108 Zauberteppich Astberg | +10 m (40) |
  | 115 Laubkogel | +36 m |

  Only 12 is marginal (+7 m). Their flag comes from the feed's start point sitting at the drawn top, not from flat ground. For
  drag lifts and carpets that climb 10–36 m, uphill is the only possible direction, so I'd clear 65, 79, 115, and probably 82
  and 108. Lifts 10 and 12 are the two where the official map should decide.
- **Rise against the official height off by more than 25 m:** 81 Marcher (terrain 141 m against 110) and 108 (10 m against
  40). Both are in NOTES. Every other lift is within 15 % or 25 m.

## 4. The app at 375 × 812

Playwright with headless Chromium + SwiftShader, 375 × 812, touch, 2×, Europe/Vienna. Page: the assembled
`source/app/index.html` with `?region=skiwelt&dev=1`, three.js inlined, every other host blocked, and Math.random seeded. Four
faked clocks:
- Wed 2 Dec 2026 11:30 (nothing open)
- Thu 3 Dec 11:30 (Ellmau / Going open)
- Fri 15 Jan 2027 11:30
- Thu 1 Apr 2027 11:30 (CEST)

Screenshots are in `source/shots/skiwelt/verify/`.

- **Views:** Overview `01-overview.jpg`, Walk `02-walk.jpg` (Söll valley, OSM buildings) and Follow `03-follow.jpg`. The
  website's first open is `00-overview-whole-area-website.jpg`.
- **Route with a stop and a stay time:** Westendorf → stop Sonnalm, stay 30 min → Söll, leaving 09:00. It takes **1 h 41**
  with 5 lifts: Alpenrosenbahn I, Choralmbahn, Sonnenlift (12), Hochbrixen, Kälbersalvenbahn. It is marked "includes ski
  routes". The stop shows "stay 30 min · 12 Dec–30 Mar: daily 09:00–17:00", and each lift step shows its last ride
  (`20-route-westendorf-sonnalm-soell.jpg`).
- **Easiest:** the same trip takes **1 h 56** with 6 lifts (adds Hohe Salve I) and is marked "includes red runs" instead of ski
  routes (`21-route-easiest.jpg`). Ellmau → Brixen gives 48 min quickest and 50 min easiest; the easiest trades the red 97b →
  98a → 97 → 97a chain for 97b → 97a and a blue 99.
- **Ride:** 10er Gondelbahn Hartkaiserbahn in follow view (`30-ride-hartkaiserbahn.jpg`). Progress read 0 % after 9 s, the
  same SwiftShader slowness the Sella verifier saw; it wasn't measured further. Speech stayed silent.
- **Hut cards:** Sonnalm (`31-hut-sonnalm.jpg`), Salvenmoos and Hexenalm. Each shows area, elevation, hours, note, phone, and
  the buttons Directions / Add as stop / Add to plan / Start here / ★ Save place / Look here / I'm here / Open in Google Maps.
- **Lift card:** Gampenkogel (`32-lift-card-gampenkogel.jpg`) reads "Chairlift · 5,167 ft → 5,915 ft **estimate** · about
  4 min ride **estimate** · Runs 09:00–16:00 · open today (season 5 Dec–29 Mar)".
- **Run card:** Kandleralm (see the minor finding on its length).
- **The new tags:**

  | Card | Tags |
  |---|---|
  | Lifts with terrain altitudes (Gampenkogel, Hohe Salve, Hexenwasser, Hartkaiserbahn) | "estimate" on altitudes and on ride time |
  | 30 Salvistabahn | "estimate" on ride time only (official altitudes) |
  | Hausberg | also "unconfirmed" on its default hours |
  | Huts | "unconfirmed" on elevation |
  | Town spots | "unconfirmed" on hours |

  **On Livigno** (`?region=livigno`, `33-livigno-hut-card-no-tags.jpg`): `showUnconfirmed` is false, a lift card and a hut
  card have no tags, and there are 0 `.unc` elements in the page. `showUnconfirmed` is set only in skiwelt's region.json; none
  of the five live areas has it.
- **Town streets** (pieces within 700 m of each town label):

  | Town | Pieces | Example names |
  |---|---|---|
  | Söll | 49 | Stampfanger, Bach |
  | Scheffau | 17 | Dorf, Am Trattenbach |
  | Ellmau | 123 | Weißachgraben, Harmstätt |
  | Going | 155 | Alte Straße, Loferer Straße |
  | Hopfgarten | 163 | Schnapfen, Lukasfeld |
  | Itter | 0 at the label; 104 around the village (see findings) | |
  | Brixen | 99 | Liftweg, Hof |
  | Westendorf | 184 | Bergliftstraße, Dorfstraße |
  | Ki-West (Kirchberg) | 0 (a lift station, no village box) | |
  | Kirchberg in Tirol | 412 | Achenweg, Gaisbergweg |
  | Kelchsau | 69 | Kelchsau-Oberdorf, Foischingweg |

  Shots: `4-town-soell.jpg`, `4-town-westendorf.jpg`, `4-town-ellmau.jpg`, `4-town-itter-village.jpg`.
- **Season fade with faked clocks** (the area has no live adapter, so this is the season calendar):

  | Clock | Lifts faded | Run pieces faded | Notes |
  |---|---|---|---|
  | 2 Dec | 70 of 70 | 460 of 460 | `10-fade-out-of-season-2dec.jpg`. The Hohe Salve card says "closed today (season 5 Dec–29 Mar)". The day list starts at Thu 3 Dec |
  | 3 Dec | 61 of 70 | 353 of 460 | Only the 9 Ellmau / Going lifts open (Hartkaiserbahn, Köglbahn, Almbahn, Kaiserexpress, Tanzbodenbahn, Ellmi's 6er, Hausberg, Maxilift …). Hartkaiserbahn card: "open today (season 3 Dec–4 Apr)" (`11-fade-3dec-ellmau-going-only.jpg`) |
  | 15 Jan | 2 of 70 | 0 of 460 | The 2 are 17 and 88, which open 30 Jan per the feed (finding). `12-fade-in-season-15jan.jpg` |
  | 1 Apr | 65 of 70 | 353 of 460 | Only Ellmau / Going (Hartkaiserbahn, Astbergbahn, Hausberg, Maxilift, Zauberteppich Astberg) |
- **Console:** 0 page errors. Per page load: 1 `Failed to load resource: net::ERR_FAILED`, from the blocked weather host,
  plus 4 SwiftShader "GL Driver Message" warnings.

## 5. GPS, Ski days, area picker, offline

- **GPS box:** I faked geolocation and tapped the locate button.

  | Result | Places |
  |---|---|
  | Inside | Söll, Ellmau, Westendorf, Hohe Salve summit, Brixen, KiWest valley station, Kirchberg village (by design) |
  | **Inside (wrong)** | KitzSki Gaisberg piste, Schatzer piste, Kaser piste (Kirchberg), Ski Juwel Talabfahrt Kelchsau |
  | Outside, with the toast "You're outside the ski area, so the map is in viewing mode." | KitzSki Pengelstein, Fleckalm, Ski Juwel Niederau side, Schwoich Hochfeld, Kitzbühel, Kufstein |

  The box is **FAIL**; details are under Failures.
- **Ski days:**
  - The Builder's `checks/skiday_lap.mjs` passes: Almbahn + Kaiserexpress, 2 lifts, 2 runs, the stop at Kaiserlounge.
  - `node --test tests/strava/skiday.test.mjs daylog.test.mjs` passes 12 of 12.
  - **My own laps** use the same skiday.js and synthetic-track method on this area's lines; the script is a scratch copy and
    isn't committed. Single laps (ride up, walk to the nearest numbered run top, ski it) each give **1 lift, 1 run** with the
    official number in the list:

    | Lift | Run |
    |---|---|
    | 8er Gondelbahn Hohe Salve | Black Eagle (42) |
    | 8er Gondelbahn Brandstadl II | Brandstadl downhill (60) |
    | Astbergbahn | Astbergbahn Hollenau (100b) |
    | Südhang | Südhang downhill (66) |
    | Kälbersalvenbahn | Kälberalm downhill (2) |
    | Gampenkogel | Gampenkogel downhill I (119) |
    | Hexen6er | Hexen6er-downhill (45) |
    | 10er Gondelbahn Hartkaiserbahn | Hartkaiserbahn downhill (80) |
    | Rigibahn | Hohe Salve – Rigi (22) |

  - **Three-lift days** give the right run count:
    - Jochbahn + Talkaser + Fleiding: 3 lifts, 3 runs.
    - Hohe Salve / Hohe Salve I / Siller-Keat: 4 lifts, 3 runs.
    - Brandstadl II / Südhang / Astbergbahn: 4 lifts, 3 runs.
  - The one extra lift in two of the three-lift days comes from my synthetic straight-line walks between lifts across the
    terrain. Each of those lifts counts once when ridden alone.
- **Area picker** (`?dev=1`, `51-area-picker.jpg`): campiglio-dolomiti, les-3-vallees, livigno, ski-arlberg,
  tignes-val-disere, _stub, **skiwelt (open)**. `SKI_REGIONS` marks skiwelt hidden. With no parameter at all, the page opens
  Campiglio and the picker lists only the five live areas.
- **Offline reload** (the published website: repo-root `index.html`, `sw.js` and `regions/`):
  - `sw.js` registered and controlled the page.
  - The cache `skitrip-v2` held 9 `regions/skiwelt/` files.
  - With the web server stopped, the reload opened skiwelt again (`52-offline-reload.jpg`).
  - The only errors were ERR_FAILED from blocked or offline hosts.

## 6. Live areas unchanged

- **`git diff origin/main...HEAD --stat -- regions/`** lists only `regions/skiwelt/` (10 files) and `regions/catalogue.json`.
- **`regions/catalogue.json`:** origin/main's file minus its closing `]}` is a byte-for-byte prefix of the branch's file. So the
  six existing entries (the five live areas and `_stub`) are byte-identical and in the same order. The only change is the
  added `skiwelt` entry: `hidden: true`, v `8bd94a459366`, sort 70, 10 files, 2,130,282 bytes.
- **`source/regions/`:** besides skiwelt, the diff holds only the Skicircus and Portes du Soleil research folders, which come
  from the branch's base, as expected.
- **The branch's other shared files:**
  - `index.html` / `source/app/index.html`: the five live `SKI_REGIONS` entries are identical, and skiwelt is added hidden.
    The template adds the opt-in `.unc` tags (off unless `showUnconfirmed`) and the `navigator.webdriver` guard.
  - `nav.js`: the guard only.
  - `build_region.py`, `pack2app.py`, `regionkit/unconfirmed.py`: pipeline changes.
  - `db/migrations/009_region_catalogue_seed.sql`: SkiWelt rows added.

## 7. Scope

- **Removed pistes.** Overpass failed on three endpoints today (502, 504, an empty reply), so I used the build's own cached Overpass reply
  (`source/.cache/osm/skiwelt-ski-0f7b0e20dd36.json`, OSM as of 2026-12-03 16:27 UTC). All 251 `removeRuns` ids are in it,
  and all are `piste:type=downhill`.

  | Group | Ways | Where (centres) | Nearest drawn SkiWelt lift end |
  |---|---|---|---|
  | KitzSki | 159 | 47.379–47.475 N, 12.307–12.372 E: Gaisberg, Fleck, Pengelstein, Hahnenkamm, Brunn, Kaser, Ochsalm, Sonnenrast … | 1,249 m (KiWest) |
  | Ski Juwel | 89 | 47.367–47.447 N, 12.089–12.127 E: numbered 17–26, Hagermoos / Hagerjoch, Talabfahrt Kelchsau | 3,880 m |
  | Schwoich | 3 | 47.535 N, 12.152 E: Hochfeld I / II, Übungslift Hochfeld (refs 73 / 74) | 4,836 m |

- **No SkiWelt official run was removed:**
  - None of the 251 ids is among the 74 OSM ids on official rows.
  - One name matches an official run: "Skimovie Strecke". The removed way is KitzSki's, at Pengelstein (47.407 N, 12.359 E).
    SkiWelt's own Skimovie Strecke (66, Scheffau) is drawn from OSM 331304255.
  - Every kept piste near the zone edges is SkiWelt's: the Ki-West run 120 at 12.29–12.30 E, and the Going and Ellmau runs east
    of 12.299 E but north of 47.48 N.
- **Scope calls:**
  - **39 Pfaringlift, out:** agree. It is on SkiWelt's list, but it stands alone at 47.50 N, 12.03 E, west of the map box and
    of Itter, and isn't connected. It isn't in OSM either.
  - **73 Hochfeldlift and 74 Babylift Schwoich, out:** agree. A separate village hill near Kufstein, 4.8 km from the nearest
    SkiWelt lift; OSM has both (refs 73 / 74) and neither is drawn.
  - **36 Förderband Kelchsau and Mühlbichl, kept:** reasonable. Both are on SkiWelt's own list, in in-scope villages, and cost
    nothing because neither is drawn (no OSM, no position). One side effect: Kelchsau has no drawn lift, so it can't be routed
    to (see 8).

## 8. Routing between sectors (0 bus / walk links)

All of these run at 09:00 on Fri 15 Jan, quickest unless noted, on pistes and lifts only. None uses a bus; a few take a short
"walk or skate" step.

| Route | Time | Lifts |
|---|---|---|
| **Westendorf → Söll** (via Sonnalm, 30 min) | 1 h 41 | Alpenrosenbahn I, Choralmbahn, Sonnenlift 12, Hochbrixen, Kälbersalvenbahn |
| **Ellmau → Brixen** | 48 min | Hartkaiserbahn, Köglbahn, Tanzbodenbahn, Aualm |
| **Going → Hopfgarten** | 1 h 30 | Astbergbahn, Sonnenlift 102, Hartkaiserbahn, Köglbahn, Tanzbodenbahn, Aualm, Kälbersalvenbahn |
| Brixen → Ellmau | 52 min | Hochbrixen, Zinsbergbahn, Aualm, Ostlift, Kaiserexpress |
| Itter → Westendorf | 58 min | Salvistabahn, Salvenbahn II, SkiWeltbahn |
| Scheffau → Ki-West | 1 h 27 | Brandstadl I, Brandstadl II, Aualm, SkiWeltbahn, Fleiding, Gampenkogel |
| Ki-West → Going | 2 h 03 | KiWest, Windauberg, Choralmbahn, Sonnenlift 12, Hochbrixen, Zinsbergbahn, Aualm, Ostlift, Kaiserexpress, Hausberg |

**Islands:**
- I routed from Söll to each of the 148 lift-top, lift-bottom and town places, and from each back to Söll. **0 failed in either
  direction**, so the drawn lifts and pistes form one connected network with no islands.
- The only places no route can reach are **Kelchsau** and **Kirchberg in Tirol**. Both are town labels without a place in the
  routing list: Kelchsau has no drawn lift (36 is not in OSM) and no bus link; Kirchberg's own lifts are KitzSki's, and its
  SkiWelt access is the Ki-West place, which routes.

## Files

- **This report:** `source/regions/skiwelt/VERIFY.md`.
- **Screenshots:** `source/shots/skiwelt/verify/*.jpg` (20 files). The folder is git-ignored, so they are not committed; they
  are on disk in the worktree.
- **Scripts:** the Verifier's scripts ran from a scratch folder and are not in the repo, because this card may only change
  VERIFY.md. They are the fact picker, the official-list sweep, validation and lift terrain, the scope check, the app harness
  and the ski-day laps.
