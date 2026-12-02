# Tignes–Val d'Isère: Verifier report (card G)

Verifier: a fresh agent that did not research or build this area. Date: Wed 2 Dec 2026, 11:48–13:15 Paris. Branch
`area/tignes-val-disere` at 971b775 (build commits 952ad3e..971b775). I changed no area data or app code. I fetched each live
source once (Lumiplan dynamic at 11:48, Lumiplan static at about 11:50). A helper agent fetched 13 hut, spot and season pages
once each.

**Follow-up:** the Area Builder fixed or accepted each finding the same day; see "Fixes, 2 Dec" at the end.

## Verdict

| # | Check | Result |
|---|---|---|
| 1 | Facts against sources (20+) | **PASS**, with 4 minor data findings (below) |
| 2 | Validation runs and station altitudes | **PARTIAL.** Face passes. Double M's drop is −5.3 % (fail, OSM's fault). Sache's slope length is +6.1 % (fail), though its plan length passes. The 3 stations outside ±15 m are confirmed. |
| 3 | Lift direction and known gaps | **PASS.** All 64 drawn lifts run the right way. Leissières is flagged: it can't be confirmed from the map art. Both gap lists are present. |
| 4 | The app at iPhone size | **PASS.** One minor point: the phone's first view of the whole area is small and clipped on the Tignes side. |
| 5 | Live status, daytime read | **PASS.** The link and the Tignes runs are running. One shared-code finding: FORECAST counts as open during the day. |
| 6 | GPS, Ski days, area picker, offline, remote areas | **PASS** |
| 7 | Routing: funiculars and the link | **PASS** |

**Failures to fix or accept as known gaps**

- **Double M drop is −5.3 %.** Area data. OSM's Double M way starts at the Rabotch / Epena junction (2819 m on the grid), not at
  the official top by the Lanches chair (2859 m). The terrain is right there: the Lanches top reads 2850 against 2858 official.
  Fix: give Double M its missing top piece in `patches.json`, or accept it as a known gap.
- **Sache slope length is +6.1 %.** Area data / accept. The Builder says Lumiplan publishes map (plan) lengths. The data doesn't
  back that up: across the 70 runs drawn as a single piece, the median model/official ratio is 0.990 for plan length and 1.008 for
  slope length. Lumiplan is, if anything, nearer to slope length. The OSM line is 1.3 % longer in plan and stops 24 m above the
  official bottom. Cards show the official length, so users don't see this. Suggest accepting it as a known gap with the correct
  reason.
- **FORECAST is treated as open during lift hours.** Shared code, `source/app/live_parsers.js` `lumiOpen`. In the evening FORECAST
  means "planned for tomorrow", which is fine. At 11:48, FORECAST means the run has not opened yet (Golf, black, Palet). The app
  shows Golf as "Run open" and routes over it. Fix: from about 10:00 local time, treat FORECAST / DELAYED as "opens later": not
  open for routing, and shown as "Opening later" on cards.

**Minor findings (area data unless noted)**

- **Pitots:** one 320 m piece is drawn in park colour. OSM 236569507 is a `snow_park` area also named Pitots. The official run is
  green (Lumiplan `trailLevel` GREEN). Fix: remove or recolour that piece in `patches.json`.
- **Hut opening dates:** the hours omit each venue's own opening date. Les Marmottes opens on 28 Dec 2026, Trifollet and René on 11
  Dec (their valdisere.com pages). Today their cards say "Daily", although they are closed.
- **La Folie Douce phone:** +33 4 79 06 07 17 is not on the cited page (lafoliedouce.com/fr/val-isere-tignes.html), so it is not
  confirmed. It may be on the contacts page listed in `sources`, which I didn't fetch.
- **Phone overview camera:** on first open (website, no GPS) the area fills under half the screen, and Les Brévières / Tignes 1800
  are cut off at the left edge (`00-overview-whole-area-website.jpg`). Fix: move `region.json` `camera` (tx) west and lower
  `rPhone` below 39,000.
- **Magic carpets wording:** the build block says the 8 carpets are "Missing from OSM". In fact 7 of them are in OSM as
  `magic_carpet` and skipped by the pipeline rule; Tapis Balme 1 & 2 is not there at all. NOTES' Files section words it correctly.
  Cosmetic.
- **Lift labels (shared, already known):** the Grande Motte cable car and the funiculars show as "Gondola" on cards and route steps.
- **Test command (shared):** `node --test tests/live/` (the folder form in the file header) fails on Node 24. `node --test
  tests/live/live.test.mjs` passes 7 of 7.

---

## 5. Live status, daytime read (done first)

- **Fetch:** `GET https://public.lumiplay.link/interactive-map/v1/map/2c0c9c6c-8f92-47e1-9840-c150288250ff/dynamicPoiData?lang=en`
  at 11:48:08 Paris. HTTP 200, 34,465 bytes, `Last-Modified` 10:41:27 UTC (11:41 Paris), `cache-control: max-age=60`.
- **Saved:** `checks/live_dynamic_20261202T1148.json` and `checks/live_dynamic_20261202T1148_headers.txt`.
- **Link:** both link items are **OPEN**: 5184 "TIGNES > VAL D'ISERE" and 5447 "VAL D'ISERE - TIGNES". In the 1 Dec 21:46 read
  both were CLOSED.
- **Link lifts:** Tovière, Tommeuses, Tufs, Bollin, Marmottes and L'Olympique are OPEN. Fresse is OUT_OF_PERIOD ("bad
  conditions").
- **Tignes runs:** running. 36 Tignes trails are OPEN in the feed, 35 of them drawn on the map. Per sector, open / total runs
  (lifts): Tovière 16/16 (8/8), Palet 8/8 (3/3), Aiguille Percée 9/9 (4/4), Grande Motte 6/8 (3/4). Tignes 1800 / Les Brévières
  lifts are still OUT_OF_PERIOD.
- **Status values in the daytime read** (341 items: 196 OUT_OF_PERIOD, 131 OPEN, 9 CLOSED, 3 FORECAST, 2 CLOSED_CONTEST):

| Status | What it means during the day (seen at 11:48) | App (`lumiOpen`) |
|---|---|---|
| OPEN | running now | open ✓ |
| CLOSED | not running today: the Grande Motte cable car "de icing / preparation", Pyramides "CHAIRLIFT ISSUE", Glacier, Rimaye | closed ✓ |
| CLOSED_CONTEST | reserved for training or racing (Merles "Training only", Prémou) | closed ✓ |
| OUT_OF_PERIOD | not in season yet, or not opened this period (Fresse, Tignes 1800 lifts, 196 items) | closed ✓ |
| FORECAST | planned but **not open yet**: Golf run; two pedestrian lift entries 71555/71556 (`operating:false`) | **open ✗**, see Failures |

  - `operating` does not mean "running": all Tignes OUT_OF_PERIOD lifts have `false`, while Val d'Isère's have `true`.
  - `openingTimesReal` is on only 1 item by day. The app falls back to the official hours, which is fine.
- **Adapter on this read**, in the page (`verify_app.py` → `__live.parse` + `__live.apply`):
  - 341 rows; **35 of 64 lifts and 80 of 150 runs open; 0 unmatched.**
  - The Lifts list header reads "35 of 64 lifts open now · Live from the lift company · 11:50" (`12-lifts-list-live.jpg`).
  - Closed lift card: "Téléphérique de la Grande Motte … Closed today · live from the lift company" (`13-card-lift-closed.jpg`).
  - Run cards: Pyramides and Sache "Run closed", Double M "Run open" (Lead decision 2 wording ✓).
- **Fade:** closed lifts and runs are almost transparent, open ones bright.
  - `10-live-fade-grande-motte.jpg`: cable car and Glacier / Rimaye faded; Perce-Neige and the red runs bright.
  - `11-live-fade-fornet-pissaillas.jpg`: Le Fornet cable car bright, closed lifts and runs faded.
- **Directions avoid closed items**, compared with and without the live read (same day and time):
  - Tignes Le Lac → Val d'Isère. Without live: Tovière, Creux, Edelweiss, **Les Tines**, Marmottes, Face. With live: Les Tines is
    CLOSED, so the route goes Tovière, Crêtes → Rocs → Violettes → Creux → Verte → Triffollet, then the bus from La Daille (29 min).
  - Top of Perce-Neige → Val Claret. Without live: Rabotch → **Cairn** → Double M. With live: Rabotch → Double M (Cairn is closed).
  - Top of Solaise → Le Fornet. Without live: Lac / Parc à Moutons → **L**. With live: Plan → Rhône-Alpes → Combe Martin →
    Savonnette.
  - Fresse (closed) is never used.
  - When there is no open way, the warning appears and lists the closed items:
    - Val Claret → top of the closed cable car: "Closed right now (live from the lift company): Téléphérique de la Grande Motte,
      Dahu".
    - Top of the cable car → Val Claret: "Glacier, Rimaye".
- **Saved fixture:** `node --test tests/live/live.test.mjs` passes 7 of 7.

## 1. Facts against their sources

**Lumiplan (operator data), every drawn item, matched by Lumiplan id** against a fresh read of `staticPoiData?lang=en`
(`checks/live_static_20261202.json`, `checks/verify_facts.py`):

- **Run colour:** 148 of 150 match.
  - Boarder X des Experts: drawn as a park, while Lumiplan says RED. This is deliberate (boardercross; `feed_colour` red kept).
  - Pitots: one piece drawn as a park (finding above).
  - Snowpark, Boarder Cross and Semanmille have no Lumiplan level (UNDEF).
- **Lift last ride:** 64 of 64 match today's `openingTimesTheoretic` end time.
- **Lift altitudes:** 58 of 64 match `departureAltitude` / `arrivalAltitude`. The other 6 are the Area Head's DEM decisions
  (Madeleine, Combe Folle, Brévières top, Parei top, Fresse base) plus the Leissières swap. All 6 are settled in STATUS.md.
- **Seeded random sample** (`random.seed(20261202)`), ours vs Lumiplan:
  - Runs, colour and length all equal: Pavots R 1355, 3J B 1162, Digues G 299, Petit Col B 2070, Plan Millet B 1400, Boarder
    Cross P 906, 3000 K 450, Lanches G 204, Village G 400, Rhône-Alpes K 1888.
  - Lifts, base / top / last ride / minutes all equal: Mont Blanc 2250/2507/16:15/7, Légettaz 1888/1982/16:30/2, Cascade
    2724/3121/16:00/5, Slalom 2399/2500/16:15/2, Grattalu 2430/2751/16:15/5, Marais 2168/2725/16:15/6, Manchet 1940/2631/16:15/6.
  - Fresse: base 2214 against Lumiplan's 2107, an Area Head DEM decision.

**Web sources** (each URL fetched once; values as the page showed them):

| Fact (ours) | Source | Result |
|---|---|---|
| L'Empreinte Avaline daily 09:00–16:30, +33 7 87 53 89 19 | valdisere.com/en/village-guide/lempreinte-avaline-val-disere-en-4041883/ | PASS |
| Le Panoramic lunch daily 21 Nov–2 May, +33 4 79 06 47 21 | maison-bouvier.com/le-panoramic-restaurant-tignes/ | PASS (the page's banner also says 27 Nov) |
| Trifollet daily 09:00–16:30, +33 4 79 41 96 99 | valdisere.com/…/trifollet-val-disere-en-4041812/ | PASS (venue season 11 Dec–23 Apr, not in our text) |
| La Folie Douce daily 09:00–17:00, 28 Nov–1 May; après 14:00–17:00 | lafoliedouce.com/fr/val-isere-tignes.html | PASS hours; phone not on this page |
| Les Marmottes daily 09:00–16:30, +33 4 82 53 05 38 | valdisere.com/…/les-marmottes-val-disere-en-4041833/ | PASS (venue opens 28 Dec, not in our text) |
| René daily 09:00–17:00, +33 7 71 00 18 17 | valdisere.com/…/rene-val-disere-en-4041807/ | PASS (venue season 11 Dec–24 Apr, not in our text) |
| Maison Louly brasserie daily 09:30–16:30, no booking, +33 6 10 56 50 44 | valdisere.com/…/maison-louly-val-disere-en-4041816/ | PASS |
| La Cascade 09:00–16:30, +33 4 58 00 11 54 | valdisere.com/…/la-cascade-val-disere-en-4041884/ | PASS |
| Cocorico Après-Ski Tignes 10 Dec–17 Apr, Sun–Fri 14:30–20:30 | tignes.net/…/bars/cocorico-apres-ski | PASS (Saturday unclear on the page; our text says so) |
| Jam Bar 21 Nov–28 Apr, daily 08:30–22:00 from early Dec | tignes.net/…/restaurants/jam-bar | PASS |
| La Bodega 14 Dec–17 Apr, daily 19:00–22:00 | tignes.net/…/restaurants/la-bodega | PASS |
| Tignes season 21 Nov 2026–2 May 2027 | tignes.net/ouvertures-station | PASS |
| Val d'Isère season 28 Nov–2 May | valdisere.ski/fr/ ("Ouverture du domaine du 28 novembre au 02 mai") | PASS |

## 2. Validation runs and station altitudes

Measured independently from the published `data.json` + `hm.txt` (`checks/verify_validation.py`). Official figures are the fresh
Lumiplan static data, and the World Cup course for Face.

| Run | Official | Measured | Result |
|---|---|---|---|
| Face (Bellevarde) | Race course 2988 m, 2807 → 1848 (959 m). Lumiplan length 2561 m. | Drop 960 m (+0.1 %), top 2797, bottom 1837. Main line plan 2786 m; all 5 pieces (with variants) 3431 m. Builder's model length 3038 (+1.7 % against the race course) is consistent. | **PASS** against the race course. Against Lumiplan's 2561 m the line is about 9 % longer (main line, plan). |
| Sache (Aiguille Percée) | 2777 m, 2616 → 1812 (804 m) | Plan 2813 (+1.3 %), slope 2947 (**+6.1 %**). Drop 781 (−2.9 %), top 2617, bottom 1836. | **FAIL on slope length**, pass on plan length and drop. OSM stops 24 m above the bottom. Plan-length reason not supported (above). |
| Double M (Grande Motte) | 2950 m, 2859 → 2106 (753 m) | Drop 713 (**−5.3 %**), top 2819. Main piece plan 2771; Builder's slope model 2875 (−2.6 %). Both pieces summed: plan 3189 (+8.1 %, includes a separate 417 m piece). | **FAIL on drop** (just outside). The fault is OSM's segmentation, not the source or the DEM. |

**Stations outside ±15 m** (`checks/verify_lifts.py`, terrain at the OSM end points, 35 m grid): exactly the Builder's three.

- **Aiguille Rouge top:** 2475 → 2454 (−21).
- **Vallon de l'Iseran base:** 2340 → 2321 (−19).
- **Montets top:** 3185 → 3203 (+18), on the Pissaillas ridge.

Lumiplan gives the same official figures. Each end point is on a steep slope or a ridge, where one 35 m cell spans the difference,
so the cause is the OSM end point or the grid, not the source. I can't prove which without surveying the station positions. All
other 125 stations are within ±15 m. This is acceptable as a known gap.

## 3. Lift direction and known gaps

- **Direction, every drawn lift** (`checks/verify_lifts.py`, `checks/verify_lifts.json`). For each of the 64 lifts:
  - the drawn line runs uphill on the terrain (first point lower than last);
  - `zb` < `zt`;
  - Lumiplan's `departureAltitude` < `arrivalAltitude`.
  - **63 of 64 pass all three. 0 lifts are drawn the wrong way.**
- **Leissières, the exception.** Lumiplan lists departure 2718 and arrival 2696; the Area Head swapped these to fit the DEM.
  - On the official map (`source/reference/tignes-val-disere/TI_x_VI-PlanDesPistes-RECTO-20251017-PRINT.pdf`) Leissières crosses
    the Crête des Leissières with an angle station. Both ends sit near 2700 m and there is no direction mark, so the map can't
    settle it.
  - Two independent sources agree with the app (Col de l'Iseran side → Solaise side): the OSM way order (`osm_runs_uphill`) and
    Lumiplan's own drawn path, which starts at the Iseran end.
  - Lumiplan's path order follows departure → arrival for 58 of 64 lifts.
  - **Owner check suggested**: confirm on the ground which way Leissières runs.
- **Known gaps:**
  - The 8 undrawn magic carpets are listed (build block and Files). Wording nit above.
  - The 25 official runs and parks missing from OSM are listed: 14 runs and 11 parks / stadiums, in the build block and in NOTES
    "Known gaps". ✓

## 4. The app at an iPhone viewport

Run with `checks/verify_app.py`: 390 × 844, touch, 2×, headless Chromium + SwiftShader. The page is the assembled
`source/app/index.html` with `?region=tignes-val-disere&dev=1`. The clock runs from 2 Dec 2026 11:50 Paris and every other host
is blocked. Screenshots are in `source/shots/tignes-val-disere/verify/`. Results are in `checks/verify_app.json`.

- **Views:** Overview `01-overview.jpg`, Walk `02-walk.jpg`, Follow `03-follow.jpg`. The fake GPS put the start in Val Claret.
  The whole area on first open, with no GPS, is `00-overview-whole-area-website.jpg` (camera finding above).
- **Route with a stop and a stay time:** Tignes Le Lac → stop La Folie Douce, stay 45 min → Le Fornet (`22-route-stop-folie-douce.jpg`):
  - quickest takes 1 h 38: Tovière, the Crêtes run, the La Daille gondola, the stop "stay 45 min" with the hut's hours, then on
    to Le Fornet.
  - **Easiest** (`23-route-easiest.jpg`) takes 1 h 40, "blue runs only": Creux → Verte → Diebold bas.
- **Ride:** Tovière gondola, follow view with cabin (`30-ride-toviere.jpg`).
- **Hut card:** La Folie Douce: Après tag, hours, note, phone, and the buttons Directions / Add as stop / Add to plan / Start
  here / ★ Save place / Look here / I'm here / Open in Google Maps (`31-hut-folie-douce.jpg`). Town spot card (Cocorico): hours
  and buttons.
- **Run and lift cards:** official length, drop, gradients, sun window and live state (`14-card-run-sache.jpg`,
  `13-card-lift-closed.jpg`).
- **Town streets, all 8 villages** (`40`–`47-town-*.jpg`), with OSM buildings and named streets. Street pieces within 700 m of each
  village label:

| Village | Street pieces | Example names |
|---|---|---|
| Val Claret | 162 | Avenue du Lac, Place du Curling |
| Le Lac | 280 | Avenue des Neiges, Place du Lac |
| Le Lavachet | 196 | Place Tignes Semper Vivens |
| Tignes 1800 | 55 | Route des Ruines, Rue de Ronnaz |
| Les Brévières | 42 | Route de l'Estive |
| La Daille | 104 | Avenue Olympique, Place du Bellecote |
| Val d'Isère | 177 | Rue de la Face, Rue du Joseray |
| Le Fornet | 36 | Route du Fornet, Rue du Hameau du Fornet |

- **Live-status fade:** see check 5 (`10-`, `11-`, `12-`, `13-`).
- **Console:** no page errors.
  - 4 SwiftShader "GPU stall due to ReadPixels" warnings, from the headless GL driver, not the app.
  - 1 `Failed to load resource: net::ERR_FAILED`, from the harness blocking other hosts (weather).

## 6. GPS, Ski days, area picker, offline, remote areas

- **GPS box:** fake geolocation, then tapping the locate button:
  - Val Claret, Le Fornet, Les Brévières and the Pissaillas glacier are **inside**.
  - Bonneval-sur-Arc, Bourg-Saint-Maurice and Sainte-Foy are **outside**, with the toast "You're outside the ski area, so the map
    is in viewing mode." (`50-gps-outside-toast.jpg`).
- **Ski days** (my own check, `checks/verify_skiday.mjs`, the `tests/strava/realdata.mjs` lap method on this area's lines):
  - 2 laps each on L'Olympique, Palafour, Tovière, Solaise, Le Fornet, Perce-Neige (funicular), Funival, Aiguille Percée, Signal
    (drag) and Cascade.
  - **All give 2 lifts and 2 runs**, titled "SkiTrip: Tignes, 2 runs" or "SkiTrip: Val d'Isère, 2 runs" by resort.
  - The recorder starts on the first Tovière ride.
- **Area picker** (`?dev=1`): lists campiglio-dolomiti, livigno, ski-arlberg, _stub and tignes-val-disere (open)
  (`51-area-picker.jpg`). `SKI_REGIONS` marks tignes-val-disere hidden.
- **Offline reload** (published site: repo-root `index.html` + `sw.js`):
  - `sw.js` registered as the page does on https; the page was controlled; cache `skitrip-v2` held 9 Tignes files.
  - With the web server stopped, the reload opened tignes-val-disere again (`52-offline-reload.jpg`).
- **Remote areas:**
  - `python3 source/pipeline/publish.py` ran clean, with no tracked-file changes.
  - `regions/catalogue.json` lists tignes-val-disere with `hidden: true`, v `f28231b6e31f`, 1,486,427 bytes, 10 files.
  - `python3 -I tests/areas/validate_check.py`: "all 5 areas pass; broken copies rejected".
  - `tests/areas/app.check.mjs`: **all remote-area checks passed** (phone download, offline, update, remove, website). Another
    session held ports 8781–8783, so I ran a temporary copy on 8841–8843 and deleted it afterwards. Note that this test exercises
    the shared download path with the catalogue as it is; it does not open Tignes itself.

## 7. Routing: funiculars and the link

- **Val Claret → Le Panoramic (glacier):** Perce-Neige funicular, 10 min, last ride 16:00 (`20-route-val-claret-glacier.jpg`).
  Same with and without live. Val Claret → top of the Grande Motte cable car also goes up Perce-Neige; the cable car is closed
  today, so the route is flagged.
- **La Daille → Maison Louly (Bellevarde):** Funival, 11 min.
- **Tignes Le Lac → Val d'Isère:** over the link: Tovière, then runs down to La Daille (live) or Marmottes and Face (no live)
  (`21-route-tignes-to-val-disere.jpg`).
- **Val d'Isère → Tignes Le Lac:** L'Olympique, Diebold haut → OK haut → Verte → Creux, Tommeuses, Crêtes → Combe Folle →
  Johan Clarey (28 min).

## Files

- **This report:** `VERIFY.md`
- **Live and static reads:** `checks/live_dynamic_20261202T1148.json` (+ `_headers.txt`), `checks/live_static_20261202.json`
- **Scripts:** `checks/verify_facts.py`, `checks/verify_validation.py`, `checks/verify_lifts.py` (+ `verify_lifts.json`),
  `checks/verify_skiday.mjs`, `checks/verify_app.py` (+ `verify_app.json`)
- **Screenshots:** `source/shots/tignes-val-disere/verify/*.jpg` (26). The folder is git-ignored and was force-added as the card
  asks.

---

## Fixes, 2 Dec

Area Builder, after the owner said "fix them". Area data only (`source/regions/tignes-val-disere/` and the files the pipeline and
`publish.py` write); no shared code. The Lead's 7774f0b (live main #17: run seasons, boarding times) and 1146be9 (FORECAST) were
already on the branch. Re-run afterwards: `checks/verify_facts.py`, `verify_validation.py`, `verify_lifts.py`,
`verify_skiday.mjs`, `verify_app.py` (screenshots rewritten in `source/shots/tignes-val-disere/verify/`, now untracked).

| Finding | Status | What changed, and the evidence |
|---|---|---|
| Hut opening dates | **Fixed** | No hut season field exists (cards show `hrs`), so each venue's own period now leads its hours text, from its valdisere.com page (fetched 2 Dec): Les Marmottes "28 Dec 2026–2 May 2027, daily 09:00–16:30", Trifollet "11 Dec 2026–23 Apr 2027 …", René "11 Dec 2026–24 Apr 2027 …"; also Refuge de Solaise and Le Petit Refuge 4 Dec, Le Signal and Edelweiss 5 Dec, La Fruitière 2 Dec, 6 more 28 Nov. The other 10 huts checked: the 5 Tignes huts and La Folie Douce already carried their dates; La Cucùcina and La Petite Cuisine open with La Folie Douce (no own dates published); La Peau de Vache and La Datcha say "opens with the lifts, call ahead". Sources in `research/huts.json` (`season_source`, `season_text`; old text in `hours_research`). |
| Phone overview camera | **Fixed** | `region.json` camera: centre tx −1750, tz 1750 (was 0 / 1500), `rPhone` 26,000 (was 39,000), desktop r 18,500 unchanged. All 8 villages now inside 390 × 844 (projected x 53–337); the map fills the screen width. Town labels overlapping at equal priority keep the first in the list, so `build.json` now lists Val d'Isère before La Daille: the main village shows its label in the first view. `00-overview-whole-area-website.jpg` (re-run): Tignes 1800, Tignes Le Lac, Val Claret, Val d'Isère, Le Fornet labelled; Les Brévières, Le Lavachet and La Daille points on screen with labels hidden by overlap. The outermost lift ends (Aiguille Percée side, Pissaillas) run off the edges. Desktop still shows the whole area. |
| Pitots park colour | **Fixed** | OSM 236569507 (the `snow_park` area) is in `removeRuns`; the green run stays drawn from OSM 236569509. `verify_facts.py`: colour mismatches 1 of 150 (Boarder X des Experts, deliberate). Run pieces 421 → 420. |
| La Folie Douce phone | **Fixed (confirmed)** | +33 4 79 06 07 17 is on the official contacts page, lafoliedouce.com/fr/val-isere-contacts-reservation.html, under "Nous appeler"; recorded as `phone_source` / `phone_note`. Phone kept. |
| Double M drop −5.3 % | **Accepted known gap** | `nameRuns` can only rename whole OSM ways, and the pipeline can't extend or split one. The only ways at the Rabotch / Epena junction are Rabotch, Face, Cairn and Epena, each an official run in its own right, so there is no top piece to give Double M. Cards show the official length and drop. NOTES "Validation runs". |
| Sache slope length +6.1 % | **Accepted known gap** | The "Lumiplan publishes plan lengths" claim is removed from NOTES and the Lead request about it withdrawn (your 70-run medians: plan 0.990, slope 1.008). `verify_validation.py` unchanged: plan 2813 (+1.3 %), slope 2947 (+6.1 %), drop −2.9 %. |
| 3 stations outside ±15 m | **Accepted known gap** | `verify_lifts.py` unchanged: Vallon de l'Iseran base −19, Montets top +18, Aiguille Rouge top −21; 0 lifts drawn the wrong way. NOTES "Lift stations". |
| Magic carpets wording | **Fixed** | NOTES Decisions: 7 of the 8 are in OSM as `magic_carpet` and skipped on purpose; Tapis Balme 1 & 2 is not in OSM. The build block's "Missing from OSM" heading is the pipeline's wording, explained there. |
| FORECAST open by day | **Fixed by the Lead** (1146be9) | `verify_app.py` on your 11:48 read: Golf (Palet) is now among the closed runs; runs open 80 → 79. |
| Run seasons (Builder's Request 3) | **Fixed by the Lead** (7774f0b), checked | Every official run and lift is in its own resort's sub-area (226 run pieces Tignes, 194 Val d'Isère, 0 unnamed pieces out of place). Wed 25 Nov 10:00, Tignes Le Lac → Val d'Isère: warning "L'Olympique isn't running on Wed 25 Nov (season 28 Nov–2 May)", then Chaudannes → Petit Col → Rhododendron → Mélèzes → Chardons and the bus (1 h 05), no Val d'Isère runs. Wed 2 Dec 10:00: normal, Tovière, Creux → Edelweiss → Les Tines, Marmottes, Fontaine Froide → Face (26 min). |
| DB migration | **Done** | `db/migrations/013_tignes_val_disere_places.sql` from the seed by `db/make_seed.py` (same SQL, header as 3V's 010–012). On a throwaway local Postgres (TCP, deleted after): 001–013 clean, 013 again clean; 92 places (19 huts, 17 après, 29 bars, 19 restaurants, 8 towns), all 84 huts and spots with an area, towns none; `regions` has tignes-val-disere hidden. Not applied to Neon. |
| Screenshots in git | **Fixed** | `git rm -r --cached source/shots/tignes-val-disere/verify` (26 files); kept on disk, the folder is git-ignored. |
| Leissières direction | Unchanged | Owner check on the ground, as you suggest. |
| Lift labels "Gondola", `node --test tests/live/` | Unchanged | Shared code, outside the Builder's scope. |

**Other re-runs:** `verify_skiday.mjs` all passed (10 lifts, 2 lifts / 2 runs each, recorder starts on Tovière);
`verify_app.py` routes, cards, GPS box, area picker and offline reload as before, 0 page errors (the same 4 SwiftShader warnings
and the blocked weather host). **Publish:** `python3 source/pipeline/publish.py`: Tignes hidden, 1,486,748 bytes in 10 files;
the other areas' `regions/` files and catalogue entries are byte-identical to origin/main; 006 unchanged, 009 differs only in
the Tignes rows.
