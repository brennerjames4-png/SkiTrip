# Ski Arlberg: Verifier report (agent G)

Fresh, independent check of branch `area/ski-arlberg` at 5a25a9b, 2 Dec 2026 (opening day), against primary sources and a
recompute from the app files. I did not research or build this area. Scripts and raw outputs are in
`source/shots/ski-arlberg-verify/` (git-ignored); screenshots were looked at and then deleted to save disk space.

## Summary

| # | Check | Result | Evidence (short) |
|---|---|---|---|
| 1 | 26 random facts vs their sources | **FAIL** (2 shown wrongly in the app) | Every research value matched its source (26/26). The app shows 2 of them wrongly: Zürserseebahn's 16:15 last ride from 6 Feb, and the Bergbahn Lech–Oberlech's last ride (it shows 18:00). Both come from F1 |
| 2a | Validation runs (5 White Ring legs, ±5 %) | **FAIL** (minor) | Only 4 of 10 length/drop values are within 5 %. Drops come out 3–7 % low. Two legs don't start where OSM's run starts |
| 2b | Lift stations ±15 m | **FAIL** (minor) | 155 of 168 stations are within ±15 m. Schindlergrat's official top is the wrong station (F2). The other 12 misses are terrain-grid effects; the cards show the official heights |
| 3 | Lift directions; `rideDown` | **PASS** | No lift is drawn the wrong way. `rideDown` on the Flexenbahn, Trittkopfbahn I and Auenfeldjet matches how they are ridden |
| 4 | App at 390 × 844 | **PASS** (cosmetic issues) | All three views, a route with a stop and a stay time, an easiest route, a lift ride, the hut card, St Anton and Lech streets, dashed ski routes and the live fade all work. No console errors |
| 5 | Routing sanity | **PASS** (1 minor issue) | All the required routes work. The top of Vallugabahn II is a dead end (F4) |
| 6a | GPS "inside the area" box | **FAIL** (minor) | Covers every lift, run, village, hut and spot. It also takes in the east side of Klösterle Sonnenkopf (F6) |
| 6b | Ski days | **PASS** | My own lap: 3 lifts, 3 named runs and the MooserWirt stop. Builder lap PASS. `tests/strava` skiday tests 8/8 |
| 6c | Area picker ↔ Campiglio | **PASS** | Each area keeps its own My places after switching there and back |
| 6d | Offline reload | **PASS** | All 9 area files cached; offline reload opens Ski Arlberg (529 runs) |
| + | Live status on today's real tables (extra) | **PASS** | Flexenbahn open (09:00–16:05), Auenfeldjet closed; routes warn and fade correctly |

**Count: 6 pass, 4 fail (plus the extra live check, pass). None of the failures blocks the owner from seeing the area.** F1 is a shared fix the Lead is doing for all areas.

## Details

### 1. Random facts

**How they were picked:** `pick.py`, Python `random.seed(20261202)`, drawn from the app files joined to the research
records. Per sector: 2 numbered pistes and 1 ski route. Per lift region: 2 lifts. Also 4 random huts plus MooserWirt
(required), and 2 random bus lines. Season dates were checked as well.

| Fact (app value) | Source checked | Result |
|---|---|---|
| 15 Riffelkar, blue (St Anton) | skiarlberg.at slopes table, fetched today ("15 Riffelkar", easy, slope); arlbergerbergbahnen.com piste list (piste easy) | ✓ |
| 78 Ulmerhütte, blue | slopes table (easy, slope) | ✓ |
| 54 Oberloch, ski route | slopes table (ski route) | ✓ |
| 120 Hexenboden Standard, red (Zürs) | slopes table (medium difficulty) | ✓ |
| 238 Hasensprung, blue (Lech) | slopes table (easy) | ✓ |
| 152 Tanzböden, ski route | slopes table (ski route) | ✓ |
| 292 Karhorn, red (Warth) | slopes table regionId 327 (medium difficulty) | ✓ |
| 269 Dorfabfahrt, blue | slopes table (easy) | ✓ |
| 310 Nesslegg – Schröcken, ski route | table row R_41872 is a ski route with a **blank name**; the official skiguide 2026/27 lists "310 Nesslegg – Schröcken" | ✓ |
| Official run lengths for the 9 runs (figures removed, F8) | Source is `skiarlberg.intermaps.com/skiarlberg/data`, which robots.txt disallows (see F8) | **not verifiable** compliantly. The OSM lines differed by −38 % to +24 % from them. **Resolved by F8 (2 Dec):** these lengths were dropped; the cards show the OSM length |
| Nassereinlift 1290 → 1350 m, 08:30–16:30 | Arlberger Bergbahnen lift list (Austria-Forum / Wikipedia table: 1.290 / 1.350); arlbergerbergbahnen.com hours; today's live table | ✓ |
| Gampbergbahn 2009 → 2400 m, 09:00–16:00 | same list (2.009 / 2.400); arlbergerbergbahnen.com | ✓ |
| Babylift Zürs, 09:00–16:30 | official detail page `detail-info-best-of/31/41375` (robots-allowed path): 09:00–16:30, with a lunch break 12:00–12:45 the app doesn't model | ✓ |
| Zürserseebahn, 16:00 until 5 Feb, then 16:15 | official detail page 25/41369: "2 Dec – 5 Feb 09:00–16:00; 6 Feb – 18 Apr 09:00–16:15" | ✓ in the data, **✗ in the app**: it always says 16:00 (F1) |
| Hochalpbahn top 2044 m | official detail page 25/41810 ("auf 2044 m Höhe") | ✓ |
| Kuchlbahn (no published closing time) → app uses the 16:30 default | live table: no hours shown | ✓ (gap already listed) |
| Rüfikopfbahn I, 15:50, then 08:30–16:20 from 6 Feb (extra) | official detail page 2/41362 | ✓ in the data, ✗ in the app after 6 Feb (F1) |
| Bergbahn Lech–Oberlech: 07:00 to midnight (2–18 Dec), then to 01:00 (extra) | official detail page 2/41361; today's live table says 07:00–01:00 | ✓ in the data; **the app shows "last ride 18:00"** (the pre-season range, F1). Live today says 01:00, not 00:00 |
| MooserWirt: daily from 11:00, lunch 11–15, après 15–20; +43 5446 3588 | mooserwirt.at/de/kontakt ("Im Winter täglich ab 11.00 Uhr …", Tel +43-5446-3588); skiarlberg.at hut page | ✓ ✓ |
| Kapall Restaurant: daily 09:00–15:30; +43 5446 2352532 | skiarlberg.at hut page (Mon–Sun 09:00–15:30; +43 5446 2352-532) | ✓ ✓ |
| ARL ONE: daily 10:00–20:00; +43 5446 30297 | arl-one.com ("Täglich von 10 bis 20 Uhr"); skiarlberg.at has +43 5446 30297, while arl-one.com gives +43 664 516 6077 (a known conflict, flagged in research) | ✓ ✓ |
| SB-Restaurant Salober: daily 09:00–17:00; +43 5583 4259-400 | skiarlberg.at hut page | ✓ ✓ |
| Albonagratstube: no hours, "call ahead"; +43 5582 550972 | skiarlberg.at hut page (no hour table; +43 5582 550-972) | ✓ ✓ |
| Season: St Anton–Stuben and Lech–Zürs 2 Dec 2026 – 18 Apr 2027 | skiarlberg.at season times page | ✓ |
| Season: Warth–Schröcken 4 Dec 2026 – 11 Apr 2027 | same page | ✓ |
| St Anton line 3: 07:40–18:45 from Terminal West, every 10 min, 19 Dec – 11 Apr | Linie_3_Vollbetrieb PDF (stantonamarlberg.com) | ✓ (the PDF has every 30 min from 11:05 to 14:35; the app uses 10 min all day) |
| Lech 704 Rüfiplatz–Oberlech: 06:59 first, hourly to 19:45 | Ortsbus Lech Taschenfahrplan 2026/27 PDF | ✓ (in high season there are extra runs at :15, 10:15–18:15) |

**Whole lift-hours table (extra):** the app's first and last ride matches arlbergerbergbahnen.com for all 27 St Anton lifts
on that page. Against today's live table, 17 rows differ. They are opening-day hours: Albona I/II and Albonagratbahn
16:00 (F3), and several practice lifts until 12:00.

### 2a. Validation runs (recomputed)

`terrain_check.py` decodes `hm.txt` the way the app does: Uint16 (h − 900) × 10, row 0 north, the grid from `data.json`, and
the phone's triangle interpolation (UP=1, as `hAt`). It then does what the run card's `runStats` does: length = the sum of
`L` over every piece with that number, drop = the highest start minus the lowest end.

| Run (White Ring leg) | Official | App model | Within 5 %? |
|---|---|---|---|
| 185 Schüttboden-Zürs | 1607 m / 248 m | 1507 m (−6.2 %) / 240 m (−3.3 %) | drop yes, length no |
| 181 Steinmännle | 1634 / 366 | 1654 (+1.2 %) / 340 (−7.2 %) | length yes, drop no |
| 170 Madloch – Zug (ski route) | 4187 / 954 | 3940 (−5.9 %) / 947 (−0.7 %) | drop yes, length just outside |
| 125 Hexenboden Direkte | 1798 / 466 | 1797 (−0.1 %) / 433 (−7.0 %) | length yes, drop no |
| 200 Kriegeralpe-…-Lech | 4236 / 644 | 4676 (+10.4 %) / 601 (−6.7 %) | no / no |

- The run card shows the official length where one is published, so only the drop reaches the user. Drops run 3–7 % low,
  because the smoothed 45 m grid cuts off ridge tops (Rüfikopf top reads 2328 m on the grid against 2345 m official).
- The Builder's explanations for 125 and 200 hold: the White Ring leg starts at Trittalp and Balmengrat, not where OSM's run
  starts.
- **The NOTES table doesn't show what the app shows.** It gives 200 as 3556 m and 181 as 1699 m; the app's sum over all
  pieces is 4676 m and 1654 m.

### 2b. Lift stations (recomputed)

13 of 168 stations are off by more than 15 m. Terrain minus official:

| Lift | Station | Off by |
|---|---|---|
| Schindlergratbahn | top | −81 |
| Vallugabahn II | base / top | −28 / −24 |
| Rüfikopfbahn I | top | −30 |
| Rüfikopfbahn II | top | −17 |
| Schöngrabenlift | base / top | +24 / +21 |
| Flexenbahn | base | −19 |
| Zammermoosbahn | base | −19 |
| Maienseelift I + II, Maienseelift II | base | +19 each |
| Kindlisfeldlift | top | +17 |
| Schafalplift | top | −16 |

My numbers are the NOTES set, give or take 1–2 m (I compute Angerlift's top at −15, inside the limit).

**Schindlergrat, settled:**
- The 2019 Schindlergratbahn has three stations: valley 2035 m, a **mid station at 2643 m on the Schindlergrat** (the
  highest point, the old chair's top, exit only, "Expert" queue only) and an **end station at 2579 m** near the Vallugalift
  top, where both queues arrive. Sources: remontees-mecaniques.net reportage 8016 (Doppelmayr TCD10 data); the Arlberger
  Bergbahnen lift list on Austria-Forum/Wikipedia (Bergstation 2.579 m); skiresort.com ("old top station now serves as a
  mid-station, still the highest point").
- The drawn line's terrain profile rises to 2626 m two-thirds of the way along, then falls to 2561 m at the end. That
  matches.
- So OSM's 2579 m is right for the end of the line. The official 2642 m is the mid station, and the lift card wrongly shows
  it as the top (8,668 ft) (F2).

### 3. Directions and rideDown
- Every official top is above its base except **Balmengratlift** (2099 → 2094 m). It is a flat 220 m drag lift, and the
  drawn line rises 2 m.
- On the terrain, no drawn lift has its top lower than its bottom.
- **Flexenbahn** (Alpe Rauz 1665 ↔ Trittkopf middle station 2227) and **Trittkopfbahn I** (Zürs 1724 ↔ 2227) are the
  St Anton ↔ Zürs link, ridden both ways: research `gondola_links`, "with Trittkopfbahn I down to Zürs". `rideDown` is right.
- **Auenfeldjet** crosses a valley between the Weibermahdbahn base (Lech side, 1786 m) and Auenfeld (1719 m, next to the
  Sonnen-Jet and the end of run 258 "Auenfeld (Anschluss Lech Zürs)"). It is ridden both ways ("links the two ski areas",
  official detail page), and the profile dips to 1658 m in the middle. `rideDown` is right.

### 4. App at an iPhone viewport

**Setup:** `app_check.mjs`, Playwright with the cached Chromium, 390 × 844 @2, touch. The worktree root was served on a
free 127.0.0.1 port at `index.html?region=ski-arlberg`, with the clock faked to Fri 15 Jan 2027 11:30 Vienna.

**What I saw in the screenshots:**
- **Overview:** Warth, Lech, Zug, Zürs, Stuben and St Christoph are in view, with dashed orange ski routes. St Anton and
  Rendl need a pan (known gap).
- **Walk:** piste, poles and trees.
- **Follow** on "52 · Kandahar Galzig" shows the skier.
- **Galzigbahn ride** starts over St Anton's 3D buildings, with the street label "Kandaharweg".
- **St Anton streets:** buildings, B197, street names (Marktstraße, Fangweg…), spots (Murrmel, Hazienda, Alibi, Galzig
  Bistrobar…). 98 named streets across the villages.
- **Lech** is the same.
- **Routes:**
  - Easiest from Top of Vallugabahn I → St Anton: other runs fade and the route is drawn.
  - With a stop: St Anton → MooserWirt (stay 45 min) → Lech, leaving 09:00, takes 2 h 03 and shows the hut's hours on the
    stop.
- **MooserWirt card:** Après tag, 1414 m (4,639 ft), hours, phone, Directions / Add as stop / Add to plan / Start here /
  Save place / Google Maps.
- **Run card 185:** "0.9 mi long (official) · about 787 ft drop".
- **Live fade:**
  - Saved pre-season fixtures: 84/84 drawn lifts and 197 runs matched. Run 185's card says "Run closed"; the Bergbahn card
    says "Open now · 08:00–18:00 · live".
  - **Today's real tables:** open Galzig lifts and runs are bright and the closed Valluga lifts and ski routes are faded.
    Flexenbahn "Open now · 09:00–16:05", Auenfeldjet "Closed today", 102 Rauztobel and 52 Kandahar Galzig "Run open".
- **No console errors** in any run.

**Cosmetic issues:**
- 42 lift cards read "season –18 Apr": the lift's season has no `from`, and `liftSeasonTxt` prints the empty start (F5).
- The Valluga II card doesn't show the guide-only note (known gap, shared request 9).

### 5. Routing

Fri 15 Jan 2027 unless stated.

**Required routes:**

| Route | Result | Time |
|---|---|---|
| St Anton → Lech, 09:00 | Galzigbahn, 64 St. Christoph, then the bus | 1 h 02 |
| Lech → St Anton | bus to Zürs, Trittkopfbahn I up, Flexenbahn down, Valfagehrbahn, then 100 → 78 → 55 → 50 | 1 h 00 |
| St Anton → Zürs, easiest | Galzig, Tanzböden, Arlenmähder, 100 Valfagehr, Flexenbahn up, Trittkopfbahn I down. Blues only | 55 min |
| Zürs → Stuben | Trittkopfbahn I, Flexenbahn down, 102 Rauztobel | 21 min |
| Lech → Warth | Oberlech cable car, Petersboden, 200 → 243 Weibermahd, Auenfeldjet down, Dorfbus | 46 min |
| Warth → Lech | Dorfbus, Auenfeldjet, Weibermahdbahn, 201 → 200 | 38 min |
| St Anton → Top of Rendlbahn | walk, Rendlbahn | 13 min |

**Avoidance:**

| Route | Mode | Result |
|---|---|---|
| Top of Vallugabahn I → St Anton | quickest | 90 Mattunjoch / 40 Mattun ski routes |
| Top of Vallugabahn I → St Anton | no blacks | 85 Valfagehrjoch (red) → blues, no ski route |
| Top of Vallugabahn I → St Anton | easiest | 85 Valfagehrjoch (red) → blues, no ski route |
| Madloch → Zug | quickest | 170 ski route |
| Madloch → Zug | easiest | 165 red → blues → bus, no ski route |

**Valluga summit and removed lines:**
- No route leaves the Valluga summit on skis.
- None of the 69 removed freeride and Sonnenkopf OSM lines is drawn.
- **But "Top of Vallugabahn II → anywhere" says "No way found"** (F4). You can't ride Valluga II back down, which is how
  everyone without a guide comes down.

**Closed and out-of-season lifts:**
- On Thu 3 Dec and Thu 15 Apr, Lech → Warth and Warth → Lech say "Not running on …: Auenfeldjet" and "no open way … the
  route on a normal ski day". Nothing else links Warth, so that is the right behaviour.
- With today's live tables:
  - Zürs → Stuben goes over the Flexenbahn with no warning (it is open today).
  - Lech → Warth warns "Closed right now (live): Auenfeldjet, 200, 243".
  - St Anton → Rendl warns "Rendlbahn closed".

### 6. GPS, Ski days, picker, offline

**GPS box (a):**
- The app's `inside()` uses the grid (bbox ± 30 m). Every lift point, run point, the 16 towns, the 48 huts and the 65 spots
  are inside.
- Margins from the outermost lifts: west about 2970 m, east 2030 m, north 960 m, south 1100 m.
- Of the Sonnenkopf places in research `later_add`, Eisbar Glattingrat (10.0764 E) is **inside**. Bergrestaurant Sonnenkopf
  (10.0550 E) and Bündthütte (10.0577 E) are outside. The 29 Sonnenkopf pistes the bbox clips also confirm that its east
  side is inside the box.

**Ski days (b):**
- `skiday_verify.mjs`, my own lap: Galzigbahn up, 52 Kandahar Galzig, Gampenbahn, 50 Zammermoos part-way, 30 min at
  MooserWirt; later Steffisalp-Express in Warth and run 272.
- Result: 3 lifts, 3 runs named "Kandahar Galzig (52)", "Zammermoos - St. Anton (50)", "Wartherhorn (272)", and the
  MooserWirt stop. PASS.
- Run 52 is drawn in 5 separate OSM pieces (1622 m drawn against 2146 m official, gaps of 110–680 m). A lap built only by
  chaining pieces skied 216 m and wasn't counted. Skiing its longest piece (759 m) is counted.
- Builder `checks/skiday_lap.mjs`: PASS. `tests/strava` `skiday.test.mjs`: 8/8.

**Area picker (c):** `misc_check.mjs`, ?dev=1. Each area got its own Home before loading.
- The picker lists campiglio-dolomiti, livigno, _stub and ski-arlberg.
- Switching to Campiglio shows "Home · Hotel Campiglio Test" only.
- Switching back to Ski Arlberg shows "Home · Hotel Arlberg Test", and `urc_region` = ski-arlberg.
- Both `urc_favs:<slug>` keys are kept.

**Offline (d):**
- The page registers `sw.js` only on https, so I registered the same `sw.js` by hand on the local server.
- After one controlled load, all 9 `regions/ski-arlberg/*` files were in `skitrip-v2`.
- `setOffline(true)` and a reload: the map opened (ski-arlberg, 529 runs, 501 places), with no errors.
- The iOS bundle copies `regions/` whole (`mobile/scripts/build-www.mjs`).

## Failures: what the Builder (or Lead) must fix

- **F1 (Lead, shared fix in progress): closing and opening times by date range are ignored.**
  - **Cause:** `regionkit/pistes.py` sets `cl` from the first `closes` entry only. The app never reads `closes` and uses
    `L.cl` and `lifts_official.open`.
  - **Scope:** 28 lifts have date-ranged hours: 27 Lech–Zürs lifts switching on 6 Feb 2027, plus the Bergbahn
    Lech–Oberlech.
  - **Effects:**
    - From 6 Feb, cards and routes keep the early-season times. Examples: Rüfikopf I/II last ride 15:50 instead of 16:20,
      Zugerbergbahn 16:30 instead of 17:00, Hexenboden first ride 08:45 instead of 08:30.
    - The Bergbahn Lech–Oberlech says "last ride 18:00" all season. The real times are 00:00 from 2 to 18 Dec, 01:00 from
      19 Dec and 02:00 on New Year's Eve; today's live table says 07:00–01:00.
    - Live hours only cover today, when the feed is up.
  - **Done when:** the card and the route use the range for the chosen day.
- **F2 (Builder): Schindlergratbahn top.**
  - **Change:** `zt` from 2642 to **2579** m, the end station both queues reach. Optionally note the 2643 m expert-only
    mid-station exit.
  - **Done when:** the card says 2579 m (8,461 ft).
- **F3 (Builder, after F1): Albonabahn I, Albonabahn II and Albonagratbahn close at 16:00 now.**
  - **Evidence:** the official live table today says 16:00. The app says 16:15, from the current Arlberger Bergbahnen
    table, which has no dates; the 2024/25 pattern was 16:00 until 31 Jan.
  - **Change:** add a `closes` range with 16:00 until 31 Jan 2027 and 16:15 after (confirm), or 16:00 all season if the
    feed keeps showing 16:00 after 1 Feb.
- **F4 (Builder): Vallugabahn II is a dead end.**
  - **Change:** add `rideDown` on Vallugabahn II, so "Top of Vallugabahn II" routes back down by the cable car. The summit
    still has no ski lines.
  - **Also:** show the guide-only `note` on its card (shared request 9). It is safety text.
- **F5 (Lead, shared app code, cosmetic): "season –18 Apr".**
  - **Cause:** `liftSeasonTxt` prints an empty start when a lift's `season` has only `to`. 42 Arlberg lifts are affected.
  - **Change:** print the area start date, or "until 18 Apr".
- **F6 (Builder or Lead decision): the GPS box takes in the east side of Klösterle Sonnenkopf** (Glattingrat).
  - **Effect:** someone skiing there counts as "inside the mapped area", and Ski days may log off-piste runs there.
  - **Fix:** an exclusion polygon for `inside()` west of about 10.075 E and south of about 47.13 N. Or the Lead accepts
    it as a known gap; the west edge has to stay for Gasthaus Älpele.
- **F7 (Builder, notes):** replace the NOTES validation table with the values the app actually computes (2a above). Record
  as a known gap that the run-card drop reads 3–7 % low on ridge-top runs (45 m grid smoothing). Or the Lead accepts it.
- **F8 (Lead decision): provenance.**
  - **What:** official run lengths (`length_source`) and lift altitudes (`altitude_source`) were taken from
    `skiarlberg.intermaps.com/skiarlberg/data`. Its robots.txt disallows that path (`Disallow: /*/`, except
    `detail-info-*`, `tipp-*`, `gallery-*`).
  - **Effect:** I could not re-check them compliantly. Where I checked altitudes another way (6 stations), they matched.
  - **Decision needed:** keep them, or replace them from allowed sources: the lift companies' pages, the
    `detail-info-best-of` pages and the skiguide PDF.
  - **Resolved (2 Dec, owner: replace):** replaced from the German Wikipedia lift table (150 altitude values, 25 lengths,
    82 capacities), the official detail-info pages (3 top altitudes), the skiarlberg.at live table (types, chair seats) and the
    Ski Guide 2026/27 (3 run names). **195 values fell back to OSM/DEM:** 192 run lengths (cards show the OSM length) and
    3 lift altitudes (DEM: Übungslift Oberlech both ends, Rauzlift top). Removed with no replacement: Superbabylift's 2
    altitudes (not drawn), 3 capacities and 5 park / fun-slope ids that existed only in the feed. Details: NOTES.md "Sources", research `lifts_official.json` `f8_replacement`.

## Possibly wrong, not proven

- **Auenfeldjet dates:** the official detail page (2/41491) lists hours for **2 Dec 2026 – 18 Apr 2027**. The app limits
  it to 4 Dec – 11 Apr (Area Head: it runs only while Warth–Schröcken is open). Check the live table on 5–11 Dec and
  12–18 Apr.
- **"Open now" vs "open today" (open question 2):** at 08:42 today, lifts that open at 08:45 or 09:00 (Galzigbahn,
  Kriegerhornbahn…) were already "open", and closed lifts also show hours (Auenfeldjet "closed 09:15 – 16:00"). So the
  table's state looks like **"runs today"**, and the card's "Open now" overstates it before the first ride. Re-check in
  the afternoon after closing.
- **Schöngrabenlift:** both ends are 21–24 m above the official altitudes, so either the official figures or the OSM line
  are off.
- **Balmengratlift:** its official top is below its base. Its direction can't be settled from altitudes.
- **Run 274 Wartherhorn and "307 Skiroute"** rows in the live table match nothing. They are expected: 274b and 307b were
  skipped. Check that run 274 itself is matched.
- **Smaller timetable gaps:** Babylift Zürs' lunch break, line 3's 30-minute midday interval and the 704's high-season
  extra runs are not modelled.
- **Opening-day sample:** today's live replies (30 lifts and 26 runs open) are saved at
  `source/shots/ski-arlberg-verify/lifts_live_20261202.html` and `slopes_live_20261202.html`. They could become a second
  test fixture, since the committed one has only one open lift.

---

## Fixes (2 Dec)

Fixer pass on `area/ski-arlberg` (shared fixes on `phase1/pipeline`, merged here). Re-check only these items. Checked in
the app at 375 × 812 with Playwright on the published page (`?region=ski-arlberg`, clock 15 Jan 2027 12:30): no page or
console errors. Ski Arlberg is still `hidden` in `region.json`.

| Item | What was done | Result now |
|---|---|---|
| **F1 / check 1** hours by date range ignored | Shared: the pipeline writes every research `closes` / `opens` range into `lifts_official.json` `hours`; the app (`liftHM`) picks the range covering the day in the area's time zone for the lift card, the lift list and routing (waits, closing, "last ride" warnings). Shortest matching range wins; a closing at or before the opening is after midnight (also in live hours). | Zürserseebahn 16:00 on 5 Feb, 16:15 from 6 Feb. Rüfikopfbahn I 08:30–16:20 on 1 Mar. Bergbahn Lech–Oberlech 18:00 (30 Nov), 00:00 (10 Dec), 02:00 (31 Dec), 01:00 (15 Jan); its card reads "Runs 07:00–01:00" on 15 Jan. |
| **F2** Schindlergrat top | Research `top_m` 2642 → **2579** (end station), with the 2643 m expert-only mid station in a card note. | Card "2,039 m → 2,579 m". On the 45 m grid the line end reads 2561 m (−18, grid smoothing; NOTES). |
| **F3** Albona I/II, Albonagratbahn | `closes`: 16:00 from 2 Dec to 31 Jan (official live table, 2 Dec), 16:15 from 1 Feb (operator's undated table, 2024/25 pattern, `confirm`). | 16:00 on 3 Dec; 16:15 on 10 Feb. |
| **F4** Vallugabahn II dead end | `rideDown` + card note: skis and boards up only with a guide, otherwise ride back down. | Top of Vallugabahn II → St Anton (Easiest): ride Valluga II down, 92 Vallugagrat, Vallugalift, 85 → … → 50, 30 min. Card shows the note. |
| **F5** "season –18 Apr" | Shared `liftSeasonTxt`: only an end date reads "season until 18 Apr" (only a start: "season from …"). | 42 lifts read "season until 18 Apr"; none show a bare dash. |
| **F6** GPS box takes in Klösterle Sonnenkopf | Shared: `region.json` `gpsExclude` boxes are left out of "inside the ski area" (blue dot, Ski days, location sharing); terrain unchanged. Arlberg: [47.088, 10.062, 47.160, 10.125]. | Eisbar Glattingrat outside; St Anton and Gasthaus Älpele inside; nearest drawn run about 790 m from the box. |
| **F7 / 2a** NOTES validation table vs the app | Table rewritten with what the app shows: card length (official run list), model length (`runLen`), pieces summed (`runStats` L), card drop. Remaining misses are known gaps with reasons. | 185 within 5 %. 181 drop −7.3 %, 125 and 200 a different stretch from OSM's run, 170 length −9 %: accepted known gaps (45 m grid not refined, per the Lead). 186 of 186 drawn runs with a published length show it on the card. |
| **2b** lift stations | Schindlergrat fixed (F2). The other 12 are terrain-grid effects or doubtful official figures (Schöngraben), listed in NOTES. | 153 of 168 within ±15 m on the grid (Schindlergrat still −18 on the grid, now against the right station). |
| shared request 6, 7 | Overpass: an empty reply is a failure and never cached. Report: no "None" for missing lift numbers or OSM names. | NOTES has no "None". |
| Ski days | Shared `skiday.js` change (a run ends off the piste network). | `checks/skiday_lap.mjs` PASS; `tests/strava` 16/16, UI check pass. |
| **F8** provenance (Intermaps lengths/altitudes) | **Resolved: replaced from allowed sources** (Wikipedia lift table, official detail-info pages, skiarlberg.at table, Ski Guide). 192 run lengths dropped to OSM, 3 lift altitudes to the DEM (Superbabylift: none). `research/live_sample_intermaps_data.json` deleted. | 152 of 168 stations within ±15 m on the grid (Zugerbergbahn top −20, raw DEM −10, explained in NOTES); cards show OSM run lengths (≈). |
