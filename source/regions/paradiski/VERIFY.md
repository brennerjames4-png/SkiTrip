# Paradiski: Verifier report (card G)

Independent check of branch `area/paradiski` at 59db3ca, 6 Dec 2026 (evening), against primary pages fetched the same evening: the Lumiplay
map feed (La Plagne's operator data, also carries Les Arcs lifts), lesarcs.com, en.la-plagne.com, lesarcs-peiseyvallandry.com, the EAWS FR bulletin
and micro-region polygons, plus a recompute from the built files and the page's own router. I did not research or build this area. Nothing in the
data was changed (`source/app/index.html` was regenerated once with `assemble.py` to be able to open the area, then restored with `git checkout`).
Raw fetches are in the session scratchpad only. Network use: one GET of staticPoiData, THREE GETs of dynamicPoiData (the second and third, with and
without a User-Agent / Accept header, only to confirm the shape change in D1), one GET each of the lesarcs.com lift page and a handful of operator pages.

## Summary

| # | Check | Result | Evidence (short) |
|---|---|---|---|
| 1 | 10 lifts: name, type, altitudes, direction, hours | **FAIL** (2 data defects) | La Plagne and Les Arcs names, types and hours match; **Arc 1600 "Arpette" altitudes wrong (D2)**; Les Arcs altitudes are DEM estimates, 42 rows differ from the operator's own figures by more than 3 m (D3); funicular season missing (D5) |
| 1b | Both "Arpette" lifts, Vanoise Express | **FAIL** for Arc 1600 Arpette, **PASS** for Plagne Bellecote Arpette and the Express | see section 1 |
| 2 | 10 runs: name, colour, length | **PASS** for name and colour, **FAIL** for length of several | 193 runs with the same name on the operator lists: 0 colour differences. Lengths: section 4 |
| 3 | 5 huts: hours, phone | **FAIL** (1 of 7 checked) | 6 of 7 match; Chalet du Plan Bois has the tourist office's number (D4) |
| 4 | 3 known runs, length and drop within 5% | **FAIL** (confirmed, builder's numbers right; two more runs worse) | section 4 |
| 5 | Bus, funicular, link times at 3 stops | **PASS** (La Plagne shuttle table **NOT CHECKED**) | section 5 |
| 6 | Avalanche ids FR-06, FR-10; is FR-05 needed | **PASS**; FR-05 not needed; note text wrong (D6) | section 6 |
| 7 | Season dates | **PASS** for 12 Dec 2026 to 24 Apr 2027, Express 12 Dec to 17 Apr, low villages 17 Apr; **FAIL** funicular (D5) | section 7 |
| 8 | Les Arcs <-> La Plagne over the Vanoise Express, both ways, in the app | **PASS** | section 8 |
| 8b | Glacier trio, Chalet de Bellecote, Millerette | **FAIL, defect confirmed**, cause named | section 8 |
| 9 | Live status: parsers vs a fresh GET | **FAIL** (La Plagne half returns 0 rows on the feed as served now, D1); Les Arcs half **PASS**; policy and additivity **PASS** | section 9 |
| 10 | Performance sanity | **PASS** for sizes and node count; `perf_bench.mjs` **NOT CHECKED** | section 10 |
| 11 | Tests | **PASS with 3 known/Lead failures** | 84 tests, 81 pass, 3 fail (below) |
| 12 | Day Planner, Advanced Plus brief open on the area | **PASS** (one observation) | section 12 |
| 13 | NOTES.md ticks | **2 ticks not true**, 1 wording | section 13 |

## Defects (file / field, correct value, source)

**D1 (high, live status): the La Plagne parser returns 0 rows on the feed as it is served now.**
`source/app/live_parsers.js` `paradiskiLumi` (copy in `db/api/index.mjs`) reads `j.poi[].lifts/trails`. A fresh GET of
`https://public.lumiplay.link/interactive-map/v1/map/e6302a83-ce5b-4717-bab8-4f282b1083d7/dynamicPoiData?lang=en` at 19:42 UTC returned
`{"items":[{"id":3638,"openingStatus":"OUT_OF_PERIOD","operating":false}, ...556 items],"totals":[...]}` (same with no headers, with
`Accept: application/json`; `last-modified` 15:30 UTC). The builder's fixture and research sample, from the same URL at 17:11 UTC, are `{snow, weather, poi}`.
Result of `P.paradiskiLumi(<fresh body>)`: **0 rows**, so `LIVE_SOURCES.paradiski.ok` (needs 60 Lumiplay lifts) fails and the **whole reading is discarded, Les Arcs half included**
(no wrong data, simply no live status). The test `tests/live/paradiski.test.mjs` passes only because it reads the old-shape fixture. Fix: accept both shapes; the
`items` shape is the one `LiveParsers.lumiplay` already reads for Tignes; the new feed carries ids for **all 556 pois including the 52 Les Arcs lifts** (e.g. Arpette 3863, Vanoise Express Montchavin 3706), which also removes the
"Les Arcs not in the feed" gap in `research/live_and_transport.md` 1.1 (the Les Arcs lifts still have no id in `data.json`; ids would have to be joined by name from `staticPoiData`). Add a fixture in the new shape.
The shape may flip back and forth (two shapes on one URL in two hours), so the parser should take either.

**D2 (medium): Arc 1600 "Arpette" chair altitudes.** `lifts_official.json` (first "Arpette", `bottom 1927, top 2340`, built from `research/lifts_official.json` "terrain estimate"): correct is **2030 to 2415 m**, length 1303 m, 09:10-16:20
(Lumiplay `staticPoiData` id 3863 "ARPETTE.", departure 2030, arrival 2415; hours also on https://www.lesarcs.com/en/practical-guide-les-arcs/ski-resorts-and-ski-lifts, sector ARC 1600). The OSM line's own terrain is 2026 to 2400, so the research value 1927/2340 was copied from the La Plagne Arpette's neighbourhood by mistake. In the built file this row also has `open: null` (the page says 09:10) and the season note says "operator season for this village (la-plagne.com)" instead of the Les Arcs note. The other Arpette (Plagne Bellecote, 1935 to 2346, 8 seats, 1810 m, Lumiplay id 3613) is right.

**D3 (medium/low): Les Arcs lift altitudes are terrain estimates; the operator's own feed has real ones.** Examples (app -> Lumiplay static): Aiguille Rouge 2674/3131 -> 2670/3210; Arcabulle 2187/2510 -> 2145/2540; Varet 2108/2659 -> 2120/2675; Vagere 1708/2270 -> 1713/2275; Transarc 1 1701/2095 -> 1707/2108; Transarc 2 2095/2539 -> 2108/2540; Mont Blanc 1619/2238 -> 1628/2272; Grand Col 2446/2797 -> 2450/2830; Derby 1932/2299 -> 1935/2330; Vallandry 1562/2112 -> 1565/2140. 42 of the 116 rows differ by more than 3 m from the matching Lumiplay row; the La Plagne rows all match (they came from this feed). Ride times for these lifts are estimated from length, so they shift slightly too. The rows are marked unconfirmed (`u: alt`), so this is a data gap, not a wrong claim.

**D4 (low): Chalet du Plan Bois 'Chez Laurette' phone.** `huts.json` and `research/huts.json` carry +33 4 79 07 82 82, which on the hut's own page
(https://en.la-plagne.com/explore-the-multitude-of-activities-on-offer/going-out/restaurants/chalet-du-plan-bois-chez-laurette) is the Montchavin - Les Coches tourist office ("Contact the tourist office"). The hut's own number is **+33 6 09 34 37 88** (also in the text: reservations by phone at 0609343788). Hours (19 Dec 2026 to 23 Apr 2027, Tue-Fri, weekends and bank holidays, 10:00-16:30) are right.

**D5 (low): funicular season.** `lifts_official.json` "Funiculaire Arc-en-Ciel": `season from/to null` ("no season dates found"). https://www.lesarcs-peiseyvallandry.com/en/the-funicular says "open from 12 December 2026 to 25 April 2027" (prices valid 12/12/2026 to 25/04/2027); the shuttle page adds that the funicular after 21:30/21:45 runs Fridays and Saturdays only until 17 April 2027. `research/transport.json` already has 25 Apr; the built lift lost it. 07:30-21:00 and every 30 min match the lesarcs.com page.

**D6 (text only): avalanche note.** `region.json` `avalancheNote` says Peisey, Montchavin and Montalbert "may fall in FR-05"; point-in-polygon on the EAWS FR micro-regions (https://regions.avalanches.org/micro-regions/FR_micro-regions.geojson.json) puts **Plagne Centre, Aime 2000, Plagne Bellecote, Belle Plagne, Roche de Mio, the Bellecote glacier, Montalbert, Montchavin, Les Coches and Champagny in FR-10**, and **Peisey-Vallandry, Arc 1600, 1800, 2000, Aiguille Rouge top and Villaroger in FR-06**. FR-05 only holds the Bourg-Saint-Maurice valley point. So `["FR-06","FR-10"]` is complete and FR-05 is not needed; the research line "FR-06: La Plagne" should read FR-10 (La Plagne is Vanoise, not Haute-Tarentaise).

**D7 (medium): run lengths.** Section 4. Not a new defect (the builder lists three), but Geisha and Les Bois are as bad or worse and not listed.

**D8 (medium): routing islands, cause named.** Section 8: Glaciers 1 is attached to the wrong official row / geometry, and nothing links the glacier plateau to the hub; Millerette has no exit link.

**D9 (low): Day Planner plan repeats pieces of one run** (observation, section 12).

## Details

### 1. Lifts
Sources: https://public.lumiplay.link/interactive-map/v1/map/e6302a83-ce5b-4717-bab8-4f282b1083d7/staticPoiData?lang=en (556 pois: id, name, type, lift type, altitudes, length, `openingTimesTheoretic`) and the lesarcs.com live page (52 lifts with hours).

| Lift | App | Operator | Result |
|---|---|---|---|
| Funiplagne Grande Rochette | g, 1990-2500 | FUNITEL, 1990-2500 | ok (feed theoretical hours 09:10-16:00; app default 16:30, flagged unconfirmed) |
| Roche de Mio 1 / 2 | g, 1938-2277 / 2277-2719 | gondolas, same | ok |
| Arpette (Plagne Bellecote) | c, 1935-2346 | detachable chair 1935-2346, id 3613 | ok |
| **Arpette (Arc 1600)** | c, **1927-2340**, hours from 16:20 only | chair 2030-2415, 09:10-16:20 | **D2** |
| Vanoise Express | g, 1548-1612, rideDown, 4 min, season 12 Dec-17 Apr | TRAM 1548-1612, length 1840; the feed duration says 2 min, `area_info` says about 4 min; no hours published | ok (ride time sources disagree: 2 vs 4 min, left) |
| Funicular Arc-en-Ciel | g, 07:30-21:00, 7 min, altitudes from terrain | 07:30-21:00 every 30 min, 7 min | hours ok, season **D5** |
| Aiguille Rouge | g, 09:45-15:35 | 9:45-15:35 | hours ok, altitude **D3** |
| Varet | g, 09:15-16:05 | 9:15-16:05 | hours ok, altitude **D3** |
| Transarc 1 / 2 | g, 09:00-16:10 / 09:05-16:20 | same | hours ok, altitude **D3** |
| Villaroger | g, 1201-2120, 09:00-16:05 | same | ok |

All 47 Les Arcs, Peisey-Vallandry and Villaroger lifts with hours on the lesarcs.com page match the app's open and last ride to the minute; Rhonaz has no hours on the page (app default 16:30). Types: the 69 rows I could match to the feed by name and altitude map correctly from its lift type (Funitel, Tram and cable car as g, rope tow and surface lift as s, chairs as c); the other rows were not compared. La Plagne lift hours are a 16:30 default marked unconfirmed; the feed's theoretical hours for 7 lifts (Funiplagne GR, Blanchets, Boulevard, Telemetro, France, Colorado, Colosses) read 09:10-16:00 (these are the 5-6 Dec pre-opening hours; low). Direction: not re-derived; the build report lists Replat as reversed in OSM and handled.

### 2. Runs
Colours: 193 runs whose names appear on the operator lists (Lumiplay static downhill trails, lesarcs.com sector lists) agree on colour with `data.json` (French scheme; 0 differences; no numbers exist on either list). Official lengths in `runs_official.json` (129 rows) equal the Lumiplay `length` (spot checks Bergerie 202, Levasset Bas 2411, Roclisse 821, Arpette 1 3133).

### 4. Length and drop, three known runs plus one
Official source: Lumiplay `staticPoiData` (length, departure and arrival altitude). Drawn: sum of the OSM pieces' plan length in `data.json`, which equals the builder's "plan length" column; the builder's model length (slope distance, joined) is a few per cent longer.

| Run | Official length / drop | Drawn (plan) | Verdict |
|---|---|---|---|
| Mont de la Guerre (red, Champagny) | 6895 m, 2260 to 1250 | 5947 m (-13.7%; builder's model -11.2%) | **FAIL, confirmed.** The three pieces end short of the official bottom (the model's top-bottom 2322-1247 is close, so the line is simply shorter/straighter than the official trace; a named "Variante Mont de la Guerre - Liaison Les Bois" sits in the not-on-official list). Cause not proven. |
| Combe (red, Glacier / Live 3000) | 3662 m, 3110 to 2515 (drop 595) | 2936 m (-19.8%; builder -18.1%) | **FAIL, confirmed.** Top at 3047 m instead of 3110: the OSM line stops about 60 m below the official start. |
| Bozelet (blue, Champagny) | 4318 m, 2475 to 1825 | 3752 m (-13.1%; builder -18.9% on the model) | **FAIL, confirmed** (drop is fine, -1.4%). |
| Mont Blanc (blue, Montchavin) | 7693 m, 2335 to 1210 | model 7771 m (+1.0%), drop -1.5% (builder's table) | PASS |
| Geisha (blue, Champagny) | 3015 m, 2285 to 1820 | 2247 m (**-25.5%**) | **FAIL, not in the builder's list** |
| Les Bois (black, Champagny) | 2804 m | 2124 m (**-24.3%**) | **FAIL, not in the builder's list** |
| Hara-kiri (red, Champagny) | 1929 m | 1783 m (-7.6%) | FAIL (small) |

Indicator across the whole area: of 166 runs with a unique official name and drawn pieces, only 33 are within 5% by name-sum (the sum can also include extra OSM pieces of the same name, so this over-states the misses; it is a pointer, not a count). The builder's "most within 5%" is therefore not supported by this check; the Champagny runs look systematically short. "Aiguille Rouge" (7000 m, 2000 m drop) is not drawn: confirmed absent as stated.

### 3. Huts
Official pages (en.la-plagne.com restaurant pages, lesarcs.com shop and restaurant pages), read 6 Dec: Chalet des Dolines (+33 4 79 09 02 58, 12/12/2026-24/04/2027 daily) ok; L'Arpette La Plagne (+33 4 79 09 15 40, daily from 9:00 until the pistes close) ok; Le Bonnet (+33 6 24 74 00 28) ok; Le Chalet de la Roche (+33 4 79 09 05 99, daily) ok; Chalet Grillette (daily 9:00-17:30, 12/12-24/04) ok; l'Arpette Arcs (12/12/2026-11/04/2027, 9:00-17:00) ok; Les Chalets de l'Arc (Mon/Tue/Fri/weekends 9:00-17:00, Wed and Thu also 19:00-21:00 by reservation, to 24/04) ok. **Chalet du Plan Bois: phone wrong (D4).** The 18 Les Arcs huts carry no phone (the pages hide numbers behind a reveal), which `huts.json` states as empty rather than wrong.

### 5. Transport
- Arc 1600 - Arc 1800 shuttle: https://www.lesarcs.com/en/practical-guide-les-arcs/getting-around-and-parking/arc-1600-shuttles: first run funicular arrival 07:45, Plan Devin 07:50, Villards 08:15, every 20 min. `transport.json` and the `roads.json` link (Cachette to Villards, 2400 s = 30 min ride + half the 20 min interval) agree. PASS.
- Arc-en-Ciel funicular: 7 min, 07:30-21:00 every 30 min (lesarcs.com live page and https://www.lesarcs-peiseyvallandry.com/en/the-funicular). PASS (season D5).
- La Plagne gondola links (https://en.la-plagne.com/discover/practical/shuttle-buses-and-links/free-shuttle-buses-in-la-plagne): Belle Plagne 9:00-23:30, Telebus 8:45-23:30, Telemetro 8:00-1:00. PASS.
- La Plagne Centre / 1800 / Bellecote shuttle PDF: text extraction gives only the "saisonniers" staff run (8:05, 8:08, 8:09, 8:20, 8:25, 8:30, return via Plagne 1800), which matches `transport.json`; the public table (8:30 / 8:40 / 8:50, last 23:15 / 23:25 / 23:35, link 1050 s) is in the PDF as an image: **NOT CHECKED**. The link time is consistent with 10 min ride + half of 15.

### 6. Avalanche
https://static.avalanche.report/eaws_bulletins/2026-12-06/2026-12-06-FR.json: 35 bulletins, FR-06 and FR-10 present (both danger low, all day; FR-05, 09 and 11 also present). Coverage: D6.

### 7. Season
https://en.la-plagne.com/discover/our-opening-information: 12 Dec to 24 Apr (altitude villages), 12 Dec to 17 Apr for Montchavin - Les Coches, Champagny-en-Vanoise and Montalbert. https://www.lesarcs.com/en/packages-and-passes/pedestrian-pass: "The ski lifts are open from December 12, 2026, to April 24, 2027. The Vanoise Express is open from December 12, 2026, to April 17, 2027." In the built lifts: 83 lifts to 24 Apr, 32 to 17 Apr, Vanoise Express 12 Dec-17 Apr, `region.json` season 12 Dec to 24 Apr. PASS. Funicular: D5.

### 8. Routing in the app
Method: the assembled page (`?region=paradiski&dev=1`, clock faked, every outside host blocked) and the planner `findRoute`, as the builder's `islands.py`.
- Fri 15 Jan 2027: Arc 2000 (Bottom of Varet) -> Plagne Centre (Funiplagne base): 1 h 30, Saint-Jacques, Arcabulle, red runs, **Vanoise Express (down to 1548 m)**, Mont Blanc, Lac Noir, Bijolin, Salla... ; back: 1 h 25, Funiplagne, Arpette, ..., **Vanoise Express**, Peisey, Derby, Transarc 2 ... Arc 1800 (Villards) both ways: 1 h 13 and 1 h 03, both via the Express. PASS.
- Tue 20 Apr 2027: the same routes show "There is no open way at this date and time. This is the route on a normal ski day. Not running on Tue 20 Apr: Vanoise Express, Lac Noir, Bijolin, Salla, Montchavin - Les Coches pistes (season 12 Dec-17 Apr)". Correct message, no silent crossing. PASS.
- Unreachable from the hub: Glaciers 2, Chalet de Bellecote ("No way found ... on the lift and run network"), and Millerette (top) back to the hub; Millerette base is reachable (route found). Defect confirmed.
- **Causes, from `data.json` and the build report:**
  1. Glacier trio: Chalet de Bellecote chair (bottom 2278 m) is joined only to runs that end or start at its own station (Derochoir, Frete, Le Rochu), and Frete/Lanche Ronde start at its top; Glaciers 1 and 2 bottoms (2734 official) touch only glacier runs (Combe, two unnamed blues) that return to the same plateau. The runs "Bellecote" (black, ends 218 m from the chair bottom) and the Roche de Mio runs (Mio, start 86 m from the Glaciers 1 top) stop short of the lift ends, so nothing joins the plateau to the hub. In addition **the geometry of Glaciers 1 does not match its official row**: the official "Glaciers 1 - Vers Live3000" is 2734 to 3080 m (identical to Glaciers 2), but the matched OSM way 1187199368 runs from the glacier floor (terrain 2508 m) to Roche de Mio (terrain 2715 m), i.e. it looks like the "Glaciers 1 - Retour Roche de Mio" leg (listed under "missing from OSM"). The build report shows the offsets (-226 base, -365 top). So the lift that should join Roche de Mio and the glacier is drawn but wired to the wrong end/row. Fix to try: attach the right OSM way to the right official row, or add a `lift_access` walk link from Roche de Mio 2 top to the Glaciers 1 bottom; check the three joins at 86 m, 218 m and 13 m with the router's join radius.
  2. Millerette (Arc 1600 sector, 1211 to 1252 m by DEM; the feed says 1220 to 1260): a 40 m drag whose top connects only to its own run Jardin Millerette (green, start 0 m) that comes back to the same base; the nearest other pistes are 71 m (Violettes) and 132 m away. Bois de Saule (blue) ends at its base, so you can arrive but nothing leaves. There is no walk, bus or lift link at this base (`roads.json` holds 4 links, none here). In the real world it is a children's lift at the foot of the Arc 1600 pistes; a link to the funicular side (or to Violettes) is needed.

### 9. Live status
- Fresh Les Arcs page (https://www.lesarcs.com/en/practical-guide-les-arcs/ski-resorts-and-ski-lifts, 301 to the www host): `paradiskiArcs` gives 167 rows (52 lifts, 115 runs), all `closed`, matching the page's 52 empty-status lift entries and 185 `data-status="closed"` markers (the 52 empty ones are the lifts' wait-time tags, not items). The value for an open item is still unseen (season starts 12 Dec): the adapter reads only "open" as open; leave a note for the first opening day. PASS.
- La Plagne half: **FAIL (D1).** Everything else: `node --test tests/live/paradiski.test.mjs` passes (fixtures).
- Policy and additivity: `region.json` `live` and `LIVE_SOURCES.paradiski` both say `every: daily`, `after: 09:45`, Europe/Paris, 2 tries 60 min apart, read by the API only. The diff against the merge base touches `live_parsers.js` (+23, 1 line of the export extended), `status.js` (+25, `LIVE_ADAPTERS` extended) and `db/api/index.mjs` (+33): no line of the Les 3 Vallees or Tignes adapters is changed. PASS. Small note: `region.json live.minItems` is 400 while the API's own `ok` asks for 60 Lumiplay and 40 Les Arcs lifts; they do not conflict, but one of them is dead.

### 10. Performance
| Area | Nodes | data.json | hm.txt | all runtime files |
|---|---|---|---|---|
| Les 3 Vallees | 202,500 | 435 KB | 540 KB | 2.79 MB |
| Paradiski | 206,000 (+1.7%) | 382 KB | 549 KB | 2.67 MB |

`roads.json` is 126 KB (3V 100 KB), `osm_towns.json` 844 KB (3V 963 KB). Same class as Les 3 Vallees. `perf_bench.mjs` **NOT CHECKED** (needs the Metal GL and a throttled run; not attempted in this pass).

### 11. Tests
`node --test tests/live/*.test.mjs tests/foundation/*.test.mjs tests/runfacts/*.test.mjs tests/slope/*.test.mjs tests/conditions/*.test.mjs`: 84 tests, 81 pass, 3 fail:
- `tests/live/daily.test.mjs`: `Cannot find package 'pg'` (environment, known).
- `tests/conditions/api.test.mjs` "db/api/index.mjs carries an up-to-date copy of snowrules.js, avalanche.js and the areas' avalanche settings" and `tests/conditions/foundation.test.mjs` "trip API copy is in sync": both are "conditions copy is out of date (run node db/sync_conditions.mjs)", the Lead's merge-time sync. No sync_wx failure showed in this glob.
`tests/live/paradiski.test.mjs` passes, but see D1: it tests an old response shape.

### 12. Day Planner and Advanced Plus brief (iPhone 390 x 844, clock Fri 15 Jan 2027 11:30 Paris, assembled page)
- Day Planner (`openList('dayplan')`, defaults, Plan now): a plan for Classic, Intermediate, Fri 15 Jan, 13 mi, 11,982 ft down, 13 lift rides, start 11:30 near Montchavin, weather "unavailable" (harness blocks outside). PASS. **Observation (D9):** the plan rides Plan Leschaux drag and Dos Rond chair repeatedly and skis "Mont Blanc" five or more times in a row (the Montchavin "Mont Blanc" run is drawn as many pieces); a ski day built from one repeated run is a weak plan, worth a look at how pieces with one name are de-duplicated. Screenshot in the scratchpad: `/private/tmp/claude-501/s/344744753937/scratchpad/par/shots/dp2.png`.
- Advanced Plus brief (`?region=paradiski&dev=1&cond=tignes-val-disere-calm&condopen=1`, fixture `tests/conditions/fixtures/tignes-val-disere-calm.json`, the real 5 Mar 2026 Meteo-France bulletin for FR-06, FR-10, FR-11): rules screen, then "Off-piste conditions": danger 2 (moderate) above 2,200 m (7,218 ft), 1 below, "Haute-Tarentaise bulletin", Meteo-France credit, "avalanche problems and the trend aren't in this copy". PASS for opening on the area. The page names the fixture's own area (Tignes) in its dev banner, so this proves the screen, not Paradiski's own `avalanche` block; the ids themselves are checked in section 6. Screenshot: `.../shots/ap2.png`.

### 13. NOTES.md ticks that are not true
- "[x] Catalogue entry via assemble.py (area listed, hidden)": the committed `source/app/index.html` contains **0** occurrences of "paradiski"; the area is listed only after `python3 source/pipeline/assemble.py` is run (then 6 occurrences, "paradiski (hidden)"). Same for the other new areas on the release branch (Lead's regeneration), but the tick says it is done.
- "[x] Lifts: type, altitudes, direction checked": the Arc 1600 Arpette altitudes are wrong and 42 Les Arcs rows are DEM estimates where the operator's feed has real figures (D2, D3).
- "[x] Live status: adapter, parsers ... tests": true for the fixtures, not for the feed as it is served now (D1).
- "Run lengths ... most within 5%": not supported (section 4).
- "[x] Huts (42) ... checked": the Plan Bois phone is the tourist office's (D4).
