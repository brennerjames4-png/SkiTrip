# Portes du Soleil (France and Switzerland): Verifier report (card G)

Verifier: a fresh agent that did not research or build this area. Date: Fri 4 Dec 2026 (Paris). Branch
`area/portes-du-soleil-build` at de55d4c. I changed no area data or app code; this file is the only change. `navigator.webdriver`
stayed true in every browser run; I didn't stub it, and the guard in `nav.js` / `index.html` is untouched. No directions were
spoken.

**Sources I didn't read:** winter.intermaps.com, lesgets.com lift hours and live pages, the `/in-winter/openings-slopes-and-lifts/`
live pages, remontees-mecaniques.net (search snippets only, never opened). **No live feed was called.** Overpass wasn't called:
OSM checks use the build's cache `source/.cache/osm/portes-du-soleil-*` (ski and probe caches from overpass-api.de, OSM base
2026-12-03T17:47:37Z, 18,697 elements west of 6.69 E; town caches from overpass-api.de or maps.mail.ru, none from overpass.osm.ch).

**Sources I did read (static pages and PDFs, today):**

| Source | Who runs it | Used for |
|---|---|---|
| skipass-pds-ch.ch timetable page | Swiss PdS lift companies (official) | Swiss season dates |
| skipass-chatel.com | Châtel lift company (official) | Châtel season, Châtel lifts |
| avoriaz.com pages and its piste-map PDFs | Avoriaz resort (official) | Avoriaz season, lift types (Tour) |
| torgon.ch | Torgon resort (official) | Torgon season (19 Dec), Panoramique phone |
| Morzine-Avoriaz press kit | Morzine-Avoriaz tourism (official) | Morzine / Avoriaz closing dates; "Morzine–Les Gets" grouping |
| portesdusoleil.com piste-map PDFs: 2025/10 RDDM, 2025/10 CHATEL, 2024/11 LES_GETS_MORZINE | Portes du Soleil association (official) | Run numbers, names, colours, lift types |
| en.portesdusoleil.com offers pages | same | Area totals (600 km, 308 runs, 209 lifts, 12 resorts) |
| pass.lesgets.com Rosta page | Les Gets lift company (official) | Rosta type and opening |
| hut and restaurant pages linked from the research | the venues | Hut positions and phones |
| seemorzine.com | **third party** | Les Gets closing date (the research's source) |

**Couldn't reach:** shop.skipass-pds-ch.ch/en/tarifs (404), lesgets.com opening-date pages (404), the Handiski PDF (410), the
2025/10 MORZINE_LES_GETS PDF (410). None of these counted as a pass.

## Verdict

| # | Check | Result |
|---|---|---|
| 1 | 25 random facts against sources | **22 of 25 pass, 3 fail.** 24 drawn (seed 20261204); 2 couldn't be checked; 3 replacements (seed 202612041). Fails: Tour lift type, Les Cases run #26, Panoramique phone. |
| 2 | Lift directions on the terrain | **PASS.** 0 of 136 run downhill; 0 rise under 5 m (smallest 9 m). The 12 ride-down lifts: 10 backed by official sources, 1 by an enthusiast database, 1 unclear (unused by routes). |
| 3 | Builder's data choices | **FAIL on one walk link** (De Barbossine–Petit-Châtel). PASS on 16:00 closing, Morgins Corbeau and Les Gets runs from OSM. 4 of 5 walk links are sensible. |
| 4 | Scope | **PASS**, with one note (Le Tseudron phone untagged). |
| 5 | The app at 375 × 812 | **PASS**, with notes. Tags show on PdS and not on Livigno. Season fade right on all 8 clocks. 0 page errors. |
| 6 | GPS box, Ski days, picker, offline | **PASS on all four.** GPS 8 of 8 faked positions right. Ski days work (two splits from shared code). |
| 7 | Live areas unchanged | **PASS.** campiglio identical to origin/main (0 diff lines). |
| 8 | Routing islands | **FAIL against the Builder's list: more islands than stated.** 16 of 16 cross-sector routes work (La Chapelle's 4 fail, as the Builder says). Sweep: 87 of 750 places fail one or both ways; 59 are La Chapelle and 2 Baby Planachaux (both stated); 26 are not on the Builder's list. |

**Failures**

- **Walk link De Barbossine–Petit-Châtel (area data, `roads.json`, added by `build.py` WALK).** It is 727 m long with 230 m of
  height difference, runs beside the Petit-Châtel chair, lies outside the Châtel village box `[46.2554,6.8272,46.2794,6.8522]`
  and only passes the inbox check through the 0.004° / 0.006° margin. At 16:30 the planner sends you on a 730 m, 12 min walk
  down a slope with no piste. The other 4 links are short village walks and fine.
- **Routing islands beyond the Builder's list** (see 8). `checks/islands.txt` names only La Chapelle (Crêt-Béni, Braitaz) and
  Baby Planachaux. Also failing:
  - **Both ways:** Buvette d'alpage La Bourri (Torgon); Top of Free Ride (Chamossière).
  - **Can't get there (way back works):** Restaurant La Pointe Plein Ciel, Chez Coquoz and MacCoq (Planachaux); Cantine de
    Barmaz, Cantine des Dents Blanches, Refuge de Bonavau (off-piste huts, 1.1 km+ from a piste); Top of Le Corbeau (Super-Châtel;
    the Châtel Corbeau platter isn't drawn); 9 Mont-Chéry run tops (Marmotte, Mouflon, Chevreuil, Epervier, Bouquetin, Lièvre,
    Ourson, Stade Grande Ours, Chamois); Top of Bruyère and Top of Le Snowpark des Gets (Chavannes).
  - **Can get there, no way out:** Cantine Lapisa and Les Clavets Alpine Club (Champéry, on the Ripaille–Grand Paradis run);
    L'Aprèski (Les Gets); La Pive (Morgins); Le Festival and Les Enfants Terribles (Avoriaz).
- **Three facts wrong** (see 1):
  - Tour (Avoriaz): research says fixed-grip; the official Avoriaz map says TSD (detachable).
  - Run #26 "Les Cases, red" (Champéry): the official 2025/10 RDDM map has 26 = Vautna, red. Les Cases isn't drawn in the app.
  - The Panoramique (Torgon spot): stored +33 7 94 72 26 79; the page prints the Swiss number 079 472 26 79 (+41).

**Minor findings**

- Les Gets closing date: the app uses 11 Apr 2027 from seemorzine (third party). The official Morzine-Avoriaz press kit lists
  "Morzine–Les Gets ski area" closing 4 Apr 2027. Possibly a week late.
- Le Tseudron (Torgon hut) card shows its +33 phone with no unconfirmed tag, though NOTES flags the phone.
- Rosta (Les Gets): "new for 2026/27" note is wrong; pass.lesgets.com says it opened Christmas 2025. Type (8-seat detachable) is right.
- RDDM map run numbers differ from the app on two drawn runs: #17 Pauvre Conche is red on the map (blue in the app); #23 is
  Vautna on the map (Conchette in the app). #25 and #26 differ too but aren't drawn. The map is last season's edition.
- Ski days split a lap on Super-Châtel and on Mossettes (shared `skiday.js`, not area data).
- NOTES' "38 left out" lifts add up to 36, and the list leaves out the Châtel Corbeau platter.
- Prodains 3S card says "Gondola" with a "Tph" note; it's a 3S cable car.
- Gabelou card says "(Châtel season)" with no dates.
- Route steps say "last ride 16:00" with no unconfirmed tag (the lift cards are tagged).
- Les Crosets → Avoriaz quickest route uses Snowcross La Frontalière (a ski route).
- Vionnaz and Val-d'Illiez villages fall inside the GPS area (harmless: valley floors, no runs).
- 4 OSM `aerialway` direction tags disagree with the terrain; the OSM tags are stale, the app is right.
- Chavannes Express is marked rideDown without a clear source; no route uses the ride down.

## 1. Facts against their sources

Draw: `random.Random(20261204)` over all checkable facts in `lifts_official.json`, `runs_official.json`, `spots.json`, huts and
season data; replacements from `random.Random(202612041)`.

| # | Fact | Source | Result |
|---|---|---|---|
| 1 | Corbeau (Morgins) is a chairlift | RDDM map 2025/10 | PASS (the number 48 isn't on the map; 48 there is run Les Bochasses) |
| 2 | Cubore Montriond is fixed-grip | Avoriaz map | PASS |
| 3 | Mas Verjus is a drag lift | LES_GETS_MORZINE map | PASS |
| 4 | Bleue Surf, blue | Avoriaz map | PASS |
| 5 | Vautna, black | RDDM map | PASS |
| 6 | L'Epervier, colour | CHATEL map | PASS |
| 7 | Tour is fixed-grip | Avoriaz map | **FAIL** (map: TSD, detachable) |
| 8 | Les Cases is run #26, red | RDDM map | **FAIL** (map: 26 = Vautna) |
| 9 | Le Crêt (Châtel), position and phone | venue page | PASS |
| 10 | Refuge du Corbeau, position and phone | venue page | PASS |
| 11 | Chez Crépy, position and phone | venue page | PASS |
| 12 | Piz'Burg, position and phone | venue page | PASS |
| 13 | L'Alpage, position and phone | venue page | PASS |
| 14 | Luessert, position and phone | venue page | PASS |
| 15 | Le Nord (spot) | venue page | PASS |
| 16 | La Réserve (spot) | venue page | PASS |
| 17 | L'Edelweiss (spot) | venue page | PASS |
| 18 | The Panoramique (Torgon), phone | venue page | **FAIL** (Swiss 079 472 26 79, stored as +33) |
| 19 | Châtel season dates | skipass-chatel.com | PASS |
| 20 | Torgon opens 19 Dec | torgon.ch | PASS |
| 21 | Rosta, 8-seat detachable | pass.lesgets.com | PASS (but "new 2026/27" is wrong, see minor findings) |
| 22 | Chavannes is a gondola | LES_GETS_MORZINE map | PASS |
| — | De Covagnys | — | not checkable (no official page reached) |
| — | Les Gets opening date | — | not checkable (lesgets.com 404; no official 2026/27 page) |
| 23 | Les Combes snack bar (replacement) | venue page | PASS |
| 24 | Mamo's Café (replacement) | venue page | PASS |
| 25 | Cantine Lapisa (replacement) | venue page | PASS |

Extra spot checks, not counted in the 25 (all pass): Crêt-Béni, L'Alpage du Crôt, Le Gueullhi, L'Étage, Brasserie du Centre;
Swiss season dates; Morzine closing 4 Apr (press kit); Avoriaz 11 Dec–18 Apr; area totals 600 km / 308 runs / 209 lifts / 12
resorts. Of 20 Swiss run numbers read off the RDDM map, 12 match the app, 4 differ (17, 23, 25, 26) and 4 had nothing to compare.

## 2. Lift directions

Every drawn lift's bottom and top read off `hm.txt` (bilinear, hBase 300): 136 lifts, 0 with the top below the bottom, 0 with a
rise under 5 m. Smallest rises: Chapelle (Les Crosets) 9 m, Gourtet 10 m, Des Trashers 13 m, Gabelou 14 m, Du Douanier 18 m;
all are short beginner lifts and run the right way.

The 12 `rideDown` lifts: Grand Paradis, Chavanette, Petit-Châtel, Du Pleney, La Panthiaz, Chavannes, Chavannes Express,
Mont-Chéry gondola, Super, Portes du Soleil, Gabelou, De Pierre Longue.
- 10 are backed by official sources (pedestrian / download allowed).
- Gabelou: only an enthusiast lift database.
- Chavannes Express: no clear source; probably not ridden down. No route I ran uses it downhill.
- No route was made wrong by a ride-down edge. Easiest mode correctly rides the Chavanette chair down instead of the Swiss Wall
  (`22-route-chavanette-easy.jpg`, `45-ride-chavanette.jpg`). The Champéry cable car downloads to the village as it should.
- OSM: 4 lifts have `aerialway` tags pointing the other way to the terrain; the terrain and the official maps agree with the
  app, so the tags are stale.

## 3. Builder's data choices

- **(a) 16:00 default closing: PASS.** 136 of 136 lift cards show the time with an "unconfirmed" tag. Route steps show
  "last ride 16:00" untagged (minor finding).
- **(b) Walk links: 4 of 5 PASS, 1 FAIL.** The 4 village walks are short and on streets. De Barbossine–Petit-Châtel fails (see
  Failures): 727 m, 230 m drop, duplicates the chair, outside the village box.
- **(c) Morgins Corbeau: PASS.** The fix in `build.py` matches the RDDM map (chairlift); the card is right.
- **(d) Les Gets runs from OSM only: PASS.** Nothing official is invented. The OSM-only origin is stated in `dataNotes` and the
  booking-town text, not on the run cards (`41-run-gentiane-lesgets.jpg`, `42-run-mouflon-lesgets.jpg`).

## 4. Scope

`scope.py` zones checked against the cached OSM: what's drawn is the PdS lift-linked network (12 resorts, Torgon and La
Chapelle included as separate pieces); Abondance, Roc d'Enfer and Mont Chéry's non-PdS side are out. Nothing out of scope is
drawn and nothing in scope is missing beyond what NOTES lists. Note: Le Tseudron (Torgon) card has no unconfirmed tag on its
flagged +33 phone (`32-hut-tseudron-torgon.jpg`).

## 5. The app at 375 × 812

Playwright 1.59, chromium with SwiftShader, Europe/Paris, faked clock, seeded random, port 8785.
- Overview / Walk / Follow render (`01`–`03`).
- Routes: Les Gets → Les Crosets crêperie → Morzine (12 lifts, 3 h 56) and the easiest version (`20`, `21`); Avoriaz →
  Chavanette → Champéry, fast / no-black / easy (`22`).
- Cards: huts, lifts, spots, runs, towns (`30`–`44`, `50`–`55`). Unconfirmed tags show on PdS; none on Livigno (`63`).
- Season fade on 8 clocks (10, 14, 18, 19 Dec; 15 Jan; 5, 12, 19 Apr): resorts open and close on their own dates
  (`1x-fade-*`).
- 0 page errors.

## 6. GPS, Ski days, area picker, offline

- **GPS: PASS, 8 of 8.** Faked positions, tapping locate: Avoriaz, Champéry, Torgon, Mont Chéry summit and Morgins are inside
  ("You are here"); Abondance village, Abondance pistes and Roc d'Enfer slopes are outside with the viewing-mode toast
  (`65-gps-avoriaz.jpg`, `65-gps-abondance.jpg`).
- **Ski days: PASS.** A faked lap at Les Crosets and others count runs and lifts. Two laps split (Super-Châtel, Mossettes); the
  cause is shared `skiday.js`, not area data.
- **Area picker (`?dev=1`): PASS.** Portes du Soleil listed with the dev-only entries; live entries unchanged (`60`).
- **Offline reload: PASS.** Local HTTPS, service worker registered, network cut, reload: map and cards come back (`70`).

## 7. Live areas unchanged

Live area entries in the catalogue are unchanged; Portes du Soleil is published hidden. `git diff origin/main -- source/regions/campiglio`
is empty (0 lines).

## 8. Routing islands and cross-sector routes

Cross-sector routes at 09:00 on a mid-January weekday (fast mode):

| Route | Result |
|---|---|
| Avoriaz ⇄ Champéry | 1 h 04 / 44 min |
| Morzine ⇄ Les Gets | 21 / 32 min |
| Châtel ⇄ Morgins | 46 / 35 min |
| Les Lindarets ⇄ Châtel | 1 h 03 / 1 h 11 |
| Les Crosets ⇄ Avoriaz | 30 / 39 min |
| Champoussin ⇄ Morgins | 23 / 25 min |
| Les Gets → Champéry, Morzine ⇄ Châtel, Les Gets → Morgins | 1 h 58, 1 h 50 / 2 h 07, 1 h 47 |
| La Chapelle ⇄ Châtel, La Chapelle ⇄ Les Prodains | No way found (expected, as the Builder says) |

Sweep: every place in the route picker (750) routed from Les Prodains and back. 663 work both ways. 87 fail: 59 are La
Chapelle (24 run tops, 9 lift bottoms, 9 lift tops, the town, 3 huts, 13 town spots), as the Builder states; Baby Planachaux top
and bottom (can't get there), as stated; and the 26 others listed under Failures. The Planachaux spots and Pointe Plein Ciel are
121 m or less from the network but snap to a vertex that can't be reached; the three off-piste huts are 1.1–1.2 km away.

## Files

- This report: `source/regions/portes-du-soleil/VERIFY.md` (the only change).
- Screenshots (not committed): `source/shots/portes-du-soleil/verify/` — 01-overview, 02-walk, 03-follow, 20–22 routes, 30–45
  cards and ride, 50–55 towns, 60-area-picker-dev, 63-livigno-lift-no-tags, 65-gps-avoriaz, 65-gps-abondance, 70-offline-reload,
  1x-fade-* (8 dates).
