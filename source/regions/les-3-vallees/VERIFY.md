# Les 3 Vallées: Verifier report (agent G)

Fresh, independent check of branch `area/les-3-vallees` at 507c4d9, 2 Dec 2026, against primary sources and a recompute from the
app files. I did not research or build this area. Small scripts and logs are in `source/shots/les-3-vallees-verify/`
(git-ignored); screenshots were looked at and then deleted to save disk space. My own Ski days lap is committed as
`checks/verify_belleville_lap.mjs`.

**Sources fetched today (robots.txt checked first):** the les3vallees.com live page (`/en/live/lifts-and-trails-opening`, 11:45 CET;
158 lifts and 437 slope rows parsed with their colour dot, hours and state), the STRMTG national lift register extract of 1 Aug 2026
(strmtg.developpement-durable.gouv.fr), courchevel.com venue pages (not `/api/`), meribel.net, skipass-meribel.com FAQ,
lesmenuires.com, le2800.com, chezpepenicolas.com and lafoliedouce.com. The Footmap 2026/27 and the Val Thorens–Orelle map are the
copies in `source/reference/les-3-vallees/`. **Not used:** api.lesmenuires.com, valthorens.com (or ski.valthorens.com),
courchevel.com/api.

**Fixes applied 2 Dec 2026:** F1–F7 fixed and load time improved; 2a and 2b accepted as known gaps. See "Fixes" below.

## Summary

| # | Check | Result | Evidence (short) |
|---|---|---|---|
| 1 | 30+ random facts vs their sources | **PASS** (1 minor gap) | 43 of 44 sampled facts match. Le 2800 publishes 09:00–17:00 daily, but the app says "call ahead" (F6). Bulk checks: all 113 drawn lifts that have hours on today's live page match it exactly (3 village gondolas use the documented urban hours). 311 of 316 drawn official runs have the live page's colour; the other 5 are parks, fun zones and Freeride Lab, as intended. 114 of 114 register altitudes match the register exactly |
| 2a | Validation runs (6, ±5 %) | **FAIL** (minor, known gaps) | Combe du Vallon and Rocher Noir are within 5 %. The other 4 are OSM covering a different stretch, as NOTES explains. Two cards mix an official length with a drop from a different stretch (F7) |
| 2b | Lift stations ±15 m | **FAIL** (minor, known gaps) | 217 of 234 stations with official heights are within ±15 m (NOTES says 218; Gros Murger's base is +15.4). Every outlier is listed and explained in NOTES |
| 3a | Lift directions | **PASS** | No drawn lift has its top lower than its bottom on the terrain, and every official top is above its base |
| 3b | `rideDown` | **FAIL** (minor) | The 10 village links are right. Cime Caron and Mont Vallon (and probably Orelle-Caron) need it: pedestrians ride them down, and only red or black runs leave their tops (F4) |
| 4 | App at 375 × 812 | **PASS** (cosmetic issues) | All three views, a lift ride (Cime Caron, Olympe 1), the Follow view on Combe Saulire, hut cards, streets in Courchevel 1850, Méribel and Val Thorens (308 named streets, 112 spots). No console errors in 4 sessions. The Walk view opens in the wrong place (F3) |
| 5a | Route across all three valleys, with a stop | **PASS** | 1850 → Le Rond Point (45 min) → Val Thorens: 2 h 04, 6 lifts; the reverse takes 1 h 06 |
| 5b | "Easiest" | **PASS** (as designed) | Saulire → 1850 swaps the Grand Couloir (black) for Creux, Lac des Creux and Altiport (blue). Quickest 1850 → Val Thorens uses Grande Rosière (black); easiest uses no black. Reds stay where the shared weighting (red × 3) allows them |
| 5c | Olympe gondola down to Brides | **PASS** | Méribel 15:00 → Brides goes down Olympe 2 and 1 (44 min); after 17:00 the route warns. Val Thorens 13:00 → Brides works |
| 5d | Orelle | **PASS** | Orelle → Val Thorens: gondola, Rosaël (36 min). Val Thorens → Orelle: Cime Caron, then the gondola down (45 min) |
| 5e | Season dates (before 5 Dec, after 18 Apr) | **FAIL** | Where a closed lift is needed, the route warns correctly. Runs are never checked against the season, though, so users get a normal route into a closed resort with no warning (F1) |
| 6a | GPS box (fake locations, real geolocation path) | **PASS** | 7 places inside (Val Thorens, 1850, Brides, the Orelle base, Saint-Martin, the Cime Caron top, Bozel) and 5 outside (Moûtiers, Pralognan, Saint-Michel-de-Maurienne, Champagny, Valmeinier). The toast says "outside the ski area" |
| 6b | Ski days | **FAIL** | The Builder's lap PASSES, and `tests/strava` skiday 8/8 and daylog 4/4 pass. My Val Thorens → Les Menuires lap logs part of the D 117 skibus ride as a run at every bus speed I tried (F2) |
| 6c | Area picker ↔ Campiglio | **PASS** | Each area keeps its own My places after switching. Without `dev=1` the hidden area is not listed |
| 6d | Offline reload | **PASS** | All 9 area files are cached in `skitrip-v2`. Offline reload opens Les 3 Vallées (1089 run pieces, 816 places) |
| 7 | Performance | **PASS** (at the edge) | Time to the map: 5.0–5.8 s at 4× CPU, 5.8–5.9 s with a phone-like network. Campiglio takes 2.7–3.0 s. Acceptable, but noticeably slow |
| 8 | No live status | **PASS** | Cards read "Runs 09:10–16:30 · closed today (season 4 Dec–18 Apr)" with no live wording. The only "live" on screen is Le Rond Point's "live bands" |

**Count: 12 pass, 5 fail.** Two of the failures need the owner or Lead: F1 and F2, both shared code. The rest are small Builder fixes
or accepted known gaps.

## Details

### 1. Random facts

**How they were picked:** `pick.py`, Python `random.seed(20261202)`, drawn from the app files joined to research.
- **Lifts:** one per sub-area that has drawn lifts, plus 3 more.
- **Runs:** 2 per sub-area.
- **Huts:** 7 random. Five more were added because the brief names them or the route cards show them.
- **Season rows:** all 9.
- **Footmap and map:** the hours and ride times that matter for routing.

**Lifts.** Each row checks the app's bottom/top against the register record (`cairn_id`), its hours against today's live page, and
its season against the live page's opening-dates block:

| Lift (sub-area) | App | Register / live page | Result |
|---|---|---|---|
| Olympe 2 (Brides) | 1112 → 1319 m (terrain), 07:55–17:30, 5 Dec–9 Apr | register OLYMPE 2 1112 → 1442 (one record for sections 2+3, documented); live "Olympe 2 07:55 17:30" | ✓ |
| Praz (Courchevel) | 1261 → 1739, 07:30–23:30, from 4 Dec | register 1261 / 1739; live "07:30 08:59"; Footmap "Praz* 07:00 23h30 23h30" (urban hours) | ✓ (see "possibly wrong") |
| Gros Murger (La Tania) | 1340 → 1696, 09:10–16:40, 5 Dec–11 Apr | register 1340 / 1696; live 09:10 16:40; La Tania 5 Dec–11 Apr | ✓ |
| Tortollet (Les Menuires) | 1661 → 1869, 09:00–16:45 | register ✓; live 09:00 16:45 | ✓ |
| Loze (Méribel) | 1817 → 2297 (terrain), 09:05–16:35 | register ROCHER DE LA LOZE 1750 / 2239 does not fit the line (Builder's documented override); live 09:05 16:35 | ✓ hours; altitude per NOTES |
| Télécabine d'Orelle | 890 → 2352, 09:00–16:30, 13 min | register ✓; live 09:00 16:30; Footmap "Orelle* 13:00 16h00 16h30" | ✓ |
| Saint-Martin Express | 1796 → 2404, 09:10–16:30, from 12 Dec | register ✓; live 09:10 16:30; Saint-Martin 12 Dec | ✓ |
| Péclet (Val Thorens) | 2241 → 2945, 09:15–16:15, 21 Nov–2 May | register ✓; live 09:15 16:15 (open today) | ✓ |
| Aiguille du Fruit | 1832 → 2243, 09:05–16:35 | register ✓; live 09:05 16:35 | ✓ |
| Portette | 2360 → 2800, 09:15–16:20 | register ✓; live ✓ | ✓ |
| Sources | 1886 → 2093, 09:00–16:35 | register ✓; live ✓ | ✓ |

**Whole lift tables (extra):**
- **Hours:** 113 of 113 drawn lifts that show hours on today's live page match the app's first and last ride exactly. The 3 that
  differ are Praz, Grangettes and Jardin Alpin. The live page shows their 07:30–08:59 or 08:35–08:59 pre-ski window, and the app uses
  the Footmap's urban hours (to 23:30, or 19:10 for Jardin Alpin). This is documented.
- **No hours:** 15 drawn Méribel-Mottaret lifts have none on the live page (Côte Brune, Pas du Lac 1/2, Plattières, Mont Vallon,
  Roc de Tougne…). The app gives them the 16:30 default, a known gap.
- **Register altitudes:** 130 drawn lifts have a register record. 114 match the register exactly. The other 16 are Cospillot,
  Caves and Fontany (no altitude in the register) and the Builder's 13 documented terrain overrides. Jardin d'Enfants' register
  record (1420/1450 m) is clearly another lift.

**Runs (colour on today's live page):**
- Loze Est G, Mur K, Arolles B, Plan Fontaine G, Bouquetin B, Liberty Ride Masse K, Chardonneret Rouge R, Boulevard Loze B, Peyron B,
  Bouchet R, Pelozet B, Fémaz B and Skicross Jean-Fred Chapuis R: all ✓.
- "Lou" (Val Thorens, blue) is an OSM name that is not on the official list. It is drawn with its OSM colour, as NOTES says.
- **All runs (extra):** 311 of 316 drawn official runs match. The 5 that don't are by design: Freeride Lab is drawn as a ski route
  (the live page shows red), the Moriond Natural Canyon and Western Ski Park fun slopes are parks, and the two Bump'N'Jump runs are
  partly park.

**Huts:**

| Hut | App | Source today | Result |
|---|---|---|---|
| L'Antigel | "opens with the lifts", +33 4 79 00 64 44 | lesmenuires.com/fr/lantigel: same phone, no hours | ✓ ✓ |
| Le 2800 | "Opens with the lifts, call ahead", +33 6 11 74 58 05 | le2800.com: "Horaires Hiver 26/27 : 09h00 – 17h00 7/7", same phone | phone ✓, **hours ✗ (F6)** |
| Le Bouc Blanc | no hours, +33 4 79 08 80 26 | courchevel.com venue page: 04 79 08 80 26, no hours | ✓ ✓ |
| Le Clos Bernard | 12 Dec–11 Apr, Mon–Fri 10:00–22:30, Sat–Sun 10:00–17:00 | meribel.net Apidae page: same periods and hours (the phone isn't in the page HTML) | ✓ |
| Les Pierres Plates, Chalet Le Caribou, L'Arpasson | "call ahead"; phones from aggregators | no official page exists (OSM and aggregators only, as research says) | not checkable officially |
| Chez Pépé Nicolas (extra) | lunch 11:45–14:30, snacks 16–18, dinner 18:30–21, closed Sunday evening, +33 6 09 45 28 35 | chezpepenicolas.com: same | ✓ ✓ |
| La Folie Douce Val Thorens (extra) | daily 09:00–17:00, +33 6 49 76 70 82 | lafoliedouce.com contact page: "horaires 09h - 17h", 0033649767082 | ✓ ✓ |
| Le Bel Air (extra) | +33 4 79 08 00 93 | courchevel.com venue page: 04 79 08 00 93 | ✓ |
| Il Rifugio (extra) | daily 12 Dec–18 Apr, 09:30–15:30 | courchevel.com: "From 12/12/2026 to 18/04/2027, daily between 9.30 am and 3.30 pm" | ✓ |
| Le Rond Point (extra) | daily 12 Dec–16 Apr, 09:30–19:30 | meribel.net: same | ✓ |

**Seasons:** the live page's opening-dates block today matches all of `region.json` `areas`:
- Val Thorens and Orelle: 21 Nov–2 May.
- Courchevel: 4 Dec–18 Apr, with "Village, Moriond & La Tania from 5th December; Moriond & La Tania until 11th April". The app's
  La Tania row is 5 Dec–11 Apr, and 17 Moriond and La Tania lifts end on 11 Apr.
- Méribel and Les Menuires: 5 Dec–18 Apr.
- Brides-les-Bains: 5 Dec–9 Apr.
- Saint-Martin: 12 Dec–18 Apr.
- Links: 5 Dec–18 Apr. **All ✓.**

**Footmap and other hours:**

| Lift | Footmap | App | Result |
|---|---|---|---|
| Saulire | 03:10, 16h30 | 3.2 min, 16:30 | ✓ |
| Cime Caron | 04:00, 15h45 | 4.0 min, 15:45 | ✓ |
| Olympe | 11:00 + 09:10 + 06:50, descent 17h30 | Olympe 1/2/3 11.0 / 9.2 / 6.8 min, 17:30 | ✓ |
| Praz, Grangettes, Chalets | 23h30 | 23:30 | ✓ |
| Preyerand | "18h*/23h" | 18:00 until 18 Dec and from 10 Apr, otherwise 23:00 | ✓ |

- **Olympe 1, first week:** the skipass-meribel.com FAQ says "from 7:45 a.m (8:30 a.m from 05/12/2026 to 11/12/2026)". The app
  matches ✓.
- **Grand Fond:** 16:00 now (live ✓). The app has 16:30 from 6 Feb; see "possibly wrong".

### 2a. Validation runs (recomputed)

`terrain_check.py` decodes `hm.txt` the way the app does: Uint16 (h − 500) × 10, row 0 north, the grid from `data.json`, and the
app's triangle interpolation. It then sums the pieces with that name in that sub-area.

| Run | Official | Pieces summed (plan) / drop on the grid | Card shows | Within 5 %? |
|---|---|---|---|---|
| Combe du Vallon (Méribel) | 3382 m / 1000 m | 3052 m (slope length ≈ 3200, −5 %) / 956 m (−4.4 %) | 2.1 mi (official) · 3,136 ft | yes (drop); length on the edge |
| Rocher Noir (Les Menuires) | 1400 / 500 | 1366 (−2.4 %) / 502 (+0.4 %) | 0.9 mi (official) · 1,647 ft | yes |
| Eclipse (Courchevel) | 3300 / 970 | 2912 (−11.8 %) / 868 (−10.5 %) | 2.1 mi (official) · 2,848 ft | no: OSM ends at 1360 m above Le Praz |
| Couloir Tournier Vertical Xperience | 530 / 208 | 630 / 316 (+52 %) | 0.3 mi (official) · 1,037 ft · "about 50 % average" | no: OSM includes the run-out (F7) |
| Combe de Rosaël (Orelle) | 2000 / 500 | 1352 (−32 %) / 460 (−8 %) | 1.2 mi (official) · 1,509 ft | no: OSM starts below the Cime Caron top |
| Masse (Les Menuires) | 800 / 300 | 689 (−14 %) / 245 (−18 %) | 0.5 mi (official) · 804 ft | no: the official figures are round |

My numbers match the build report give or take 1–3 m. The Builder's explanations hold.

### 2b. Lift stations (recomputed)

**217 of 234 stations** with official heights are within ±15 m; the 16 lifts on terrain heights are excluded. Terrain minus
official:

| Lift | Station(s) | Off by |
|---|---|---|
| Inuits | base / top | −27 / −119 |
| Bouchet | top | −33 |
| Cime Caron | top | −28 |
| Roys | base / top | −25 / −29 |
| Verdons | base / top | −26 / −25 |
| Bellecôte | top | −25 |
| Tovets | base | +19 |
| Mûres Rouges | base | +19 |
| Péclet | top | −18 |
| Côtes | base / top | −17 / −17 |
| Rocher de l'Ombre | top | +17 |
| Gros Murger | base | +15.4 |
| Mickey | top | −15.3 |

These are the same lifts NOTES lists, with the same explanations: summit smoothing on the 46 m grid, a constant offset on Verdons,
Roys and Côtes, and OSM's incomplete Inuits drag.

### 3. Directions and rideDown

- **Directions (3a):** on the terrain, no drawn lift has its top below its bottom. The flattest lifts all rise in their drawn
  direction, and the drags among them can only run uphill: Fontany (+7 m official), Arolles, Croisette, Caves and Etoiles.
- **The register can't settle direction:** it gives only lower and upper altitude, so there is no independent check of travel
  direction for the gondolas. The 10 `rideDown` links cover the ones ridden both ways.
- **`rideDown` set:** Olympe 1/2/3, Praz, Grangettes, Jardin Alpin, Petit Moriond, Preyerand, Chalets and the Orelle gondola. All
  are right. Without them there is no way down to Brides, Le Praz or Orelle, and the routes above use them correctly.
- **Missing (F4):**
  - **Cime Caron** (3186 m): every run from the top is red or black. Easiest from "Top of Cime Caron" to Val Thorens skis Cime
    (red), because the cable car can't be ridden down. The Footmap gives it pedestrian times both ways (15h30 up, 15h45 down).
  - **Mont Vallon:** easiest to Mottaret skis Combe du Vallon (red). The Footmap lists pedestrian times.
  - **Orelle-Caron:** same position as Cime Caron, also on the Footmap list. Not route-tested.
  - **Croisette** (Les Menuires town gondola, "open to pedestrians") would also help; low priority.

### 4. App at an iPhone viewport

**Setup:** `app_check.mjs`, Playwright with the cached Chromium, 375 × 812 @2, touch. The worktree root was served on a free
127.0.0.1 port at `index.html?region=les-3-vallees&dev=1`, with the clock faked to Fri 15 Jan 2027 11:30 Paris.

**What I saw in the screenshots:**
- **Overview:** the whole area. Courchevel 1850, Méribel, Saint-Martin, Les Menuires and Orelle are labelled.
- **Walk:** opens in Val Thorens by Lac de la Chambre Rouge, not on Combe Saulire (F3).
- **Follow** on Combe Saulire shows the skier, poles and the Home pin.
- **Rides:** the Cime Caron ride and the Olympe 1 ride both start.
- **Town views:**
  - 1850: Rue des Rois, Rue de l'Église, Route des Brigues, Les Caves de Courchevel, L'Equipe.
  - Méribel: buildings, trees, Jack's.
  - Val Thorens: Grande Rue, Rue du Bouchet, Rue des Lacs.
- **Hut cards:**
  - Chez Pépé Nicolas: 1907 m (6,257 ft), hours, phone, then Directions / Add as stop / Add to plan / Start here / Save place / Look
    here / Google Maps.
  - La Folie Douce Val Thorens: with the Après tag.
- **Lift cards** show the hours for the chosen day: Olympe 1 "Runs 07:45–17:30" on 15 Jan and Preyerand "08:00–23:00".
- **No console errors** in any session (`app_check`, `check2`, `nolive`, `perf_load`).

**Cosmetic issues:**
- On the phone overview, "Saint-Martin-de-Belleville" is clipped at the left edge ("tin-de-Belleville").
- Cable cars read "Gondola" (shared, known gap).

### 5. Routing

Fri 15 Jan 2027 unless stated.

**Required routes:**

| Route | Result | Time |
|---|---|---|
| 1850 → Le Rond Point (stay 45 min) → Val Thorens, 09:00 | Verdons, Saulire, Couloir Tournier → Chamois 2 → Rhodos → Doron; stop shows the hut's hours; Côtes, Tougnète 1, Plattières, Côte Brune | 2 h 04 |
| Val Thorens → 1850, 09:30 | Plein Sud, 3 Vallées funitel, Plan des Mains, Pas du Lac 1+2, Combe Saulire → Verdons | 1 h 06 |
| La Tania → Val Thorens, 09:00 | Tania, Dou des Lanches, Tougnète 1, Plattières, Côte Brune | 1 h 17 |
| Saint-Martin → Méribel, 10:00 | Saint-Martin 1, Saint-Martin Express, Combe Tougnète → Grive → Perdrix → Lièvre | 31 min |
| Méribel → Brides, 15:00 | Legends, Escargot → Gelinotte → Raffort, Olympe 2 down, Olympe 1 down, blue only | 44 min |
| Méribel → Brides, 17:00 | warns "You'd reach these lifts after they close: Legends (16:25), Olympe 1 (17:30)" | ✓ |
| 1850 → Brides, 16:00 | Saulire, Tougnète 1, then Olympe 2 + 1 down | 1 h 18 |
| Brides → Méribel, 08:00 | Olympe 1, 2, 3, Doron | 37 min |
| Orelle → Val Thorens, 10:00 | Orelle gondola, Rosaël, Gentianes → Chamois → … → Combe de Thorens | 36 min |
| Val Thorens → Orelle, 15:00 | Deux Lacs, Cime Caron, Col de l'Audzin → Combe de Rosaël → Mauriennaise → Peyron, gondola down (Cime Caron last ride 15:45 shown) | 45 min |
| 1850 → Orelle, 09:00 | over Saulire, Plattières, Côte Brune, then Cime Caron and the Orelle gondola down | 1 h 37 |

**Avoidance:**

| Route | Quickest | No blacks | Easiest |
|---|---|---|---|
| Top of Saulire → 1850 | Grand Couloir (black) → Combe Saulire → Verdons | Combe Saulire (red) → Verdons | Creux → Lac des Creux → Altiport → Bellecôte (blue/green after a short red link) |
| 1850 → Val Thorens | … Grande Rosière (black) … | — | Creux → Marcassin → Aigle (red) → Martre; no black |
| Top of Cime Caron → Val Thorens | Cime (red) → Chamois → Fond Haut | — | same (no ride-down, F4) |

Easiest uses the shared weighting (reds × 3, blacks × 60). The map script's graph isn't reachable from the page, so I couldn't
test whether a blue-only way from Courchevel to Méribel exists.

**Season dates (F1):**

| Day, route | What the user sees |
|---|---|
| Thu 3 Dec, Méribel → 1850 | "There is no open way at this date and time … Not running on Thu 3 Dec: Rhodos 1, Rhodos 2, Loze", then the season note ✓ |
| Thu 3 Dec, Val Thorens → 1850 | same warning (3 Vallées funitel, Plan des Mains, Pas du Lac 1/2) ✓ |
| Fri 4 Dec, Brides → Méribel | "Not running on Fri 4 Dec: Olympe 1, Olympe 2, Olympe 3" ✓ |
| Thu 3 Dec, Val Thorens → Orelle | normal route (both open) ✓ |
| Tue 8 Dec, Saint-Martin → Les Menuires | skibus, then Bettex (Saint-Martin 1 is shut until 12 Dec) ✓ |
| **Sat 28 Nov / Thu 3 Dec, Val Thorens → Les Menuires** | **"25 min · 1 lift · includes black runs": Cascades chair (Val Thorens, open), then 2 Combes → … → Cumin Haut → Cumin Bas into Les Menuires, which opens 5 Dec. No warning** ✗ |
| **Tue 20 Apr, Val Thorens → Les Menuires** | **the same route after Les Menuires closed on 18 Apr. No warning** ✗ |
| **Fri 4 Dec / Tue 13 Apr, 1850 → La Tania** | **Chenus, then Col de la Loze → Lanches → Eclipse → … → Moretta Blanche into La Tania (open 5 Dec–11 Apr). No warning** ✗ |
| Sun 25 Apr, Val Thorens → Le Praz | warns (the links are shut) ✓ |

So whenever the way into a closed resort is all downhill, the route looks normal. For Val Thorens guests that covers 21 Nov–4 Dec and
19 Apr–2 May, about four weeks.

**Waiting at a lift that isn't open yet (F5):** Brides → Méribel on Mon 7 Dec at 08:00 shows "08:00 Ride Olympe 1". Olympe 1 opens at
08:30 that week. The next step is at 08:43, so the wait is counted in the time but not shown.

### 6. GPS, Ski days, picker, offline

**GPS box (a):** `check2.mjs` grants geolocation, taps Locate, then moves the fake position:
- **Inside** (locate button on, no toast): Val Thorens, Courchevel 1850, Brides-les-Bains at the Olympe base (45.4528 N, 650 m
  inside the north edge), the Orelle gondola base (45.2087 N, 970 m inside the south edge), Saint-Martin, the Cime Caron top, and
  Bozel (a valley town with no lifts, inside the box, harmless).
- **Outside** (toast "You're outside the ski area, so the map is in viewing mode."): Moûtiers, Pralognan-la-Vanoise,
  Saint-Michel-de-Maurienne, Champagny-en-Vanoise, Valmeinier 1800.
- No other ski area falls inside the box, so `gpsExclude` isn't needed.

**Ski days (b):**
- Builder `checks/skiday_lap.mjs`: PASS (3 lifts, "Bellecôte", "Combe Saulire → Verdons", Il Rifugio).
- `tests/strava`: `skiday.test.mjs` 8/8, `daylog.test.mjs` 4/4.
- **My lap**, `checks/verify_belleville_lap.mjs`:
  - In Val Thorens: Péclet up, Tête Ronde down, Cime Caron up, Combe de Caron down.
  - Walk into Val Thorens, wait 7 minutes, then the skibus down the D 117 (Route de Val Thorens and Boulevard du Sommet: 9.6 km,
    531 m drop).
  - In Les Menuires: Bruyères 1 up, 30 minutes at L'Antigel, Bruyères down.
- **Result:** 3 lifts, the L'Antigel stop ("Lunch, 29 min"), and Tête Ronde, Combe de Caron and Bruyères, all correct. **But the bus
  adds a 4th run**, "Cumin Haut → Bd Masse" (about 2 km, 100–133 m drop). This happens with the bus at 6, 8, 11 or 14 m/s (F2).
  The road passes within 40 m of the Cumin / Bd Masse piste lines at 8 of its 91 points.

**Area picker (c):** `check2.mjs`, with `?dev=1`. Each area got its own Home before loading.
- The picker lists campiglio-dolomiti, livigno, _stub and les-3-vallees.
- Switching to Campiglio shows "Home · Hotel Campiglio Test" only.
- Switching back shows "Home · Hotel Trois Vallees Test", and `urc_region` = les-3-vallees.
- Without `dev=1` the picker lists only Campiglio and Livigno.

**Offline (d):**
- `sw.js` was registered by hand on the local http server.
- After one controlled load, all 9 `regions/les-3-vallees/*` files were in `skitrip-v2`.
- `setOffline(true)` and a reload: the map opened (les-3-vallees, 1089 run pieces, 816 places), with no errors.

### 7. Performance

**Setup:** `perf_load.mjs`, the same setup as `perf_bench` (390 × 844 @3, touch, 4× CPU throttle, Metal GL). The page was served with
gzip as a static host would serve it. Each figure is the time until the "Building the mountains…" cover goes; 3 runs each.

| | Les 3 Vallées | Campiglio |
|---|---|---|
| No network limit | 5097, 5000, 5776 ms | 3031, 2942, 2661 ms |
| 9 Mbit/s, 80 ms RTT | 5829, 5907, 5909 ms | 2918, 2913, 2911 ms |
| Transferred (gzip, three.js not counted) | 972 KB | 335 KB |

**Would a phone user accept it?**
- Yes, but it's at the edge. A mid-range phone waits about 6 s behind the loading cover on first open, twice as long as for
  Campiglio, and it's CPU-bound (the network adds under 1 s).
- Recent iPhones are faster than a 4×-throttled Mac, so the owner will probably see 2–3 s.
- Later opens use the cache.
- I'd keep the Builder's shared suggestion before this area goes live: a coarser grid away from the pistes. It is not a blocker.

### 8. No live status

`nolive.mjs` checked the cards on two days:
- **Wed 2 Dec 12:00 (only Val Thorens and Orelle open):**
  - Saulire: "Runs 09:10–16:30 · closed today (season 4 Dec–18 Apr)".
  - Cime Caron: "open today (season 21 Nov–2 May)".
  - Saint-Martin 1: "closed today (season 12 Dec–18 Apr)".
- **Fri 15 Jan:** all of them "open today".
- **Wording:** nothing claims live data. `seasonNote` ends "No live lift status for this area yet: the map shows season dates and
  each lift's published hours", and it is shown under every season warning.
- **Run cards** carry no season state at all. That's fine without live status, but a run in Courchevel on 2 Dec reads like any other
  day.

## Failures: what the Builder (or Lead) must fix

- **F1 (Lead, shared routing; the main user-facing issue): runs are not checked against season dates.**
  - **Effect:** when a closed resort can be reached downhill from an open one, the route is shown as normal, with no warning. Proven
    cases:
    - Val Thorens → Les Menuires on 28 Nov, 3 Dec and 20 Apr.
    - Courchevel 1850 → La Tania on 4 Dec and 13 Apr.
  - **Who it affects:** Val Thorens guests from 21 Nov to 4 Dec and 19 Apr to 2 May, and anyone in Courchevel near La Tania and
    Moriond at the season's ends.
  - **Fix:**
    - In `route()`, treat a run as closed (or warn) when its sub-area's season area (`region.json` `areas` via `subAreas`) is closed
      on the chosen day.
    - Show the same "not running" note as for lifts, e.g. "Les Menuires pistes open 5 Dec".
  - **Done when:** the cases above say "There is no open way…" or route only through open areas.
- **F2 (Lead, shared `skiday.js`): the Val Thorens → Les Menuires skibus logs a phantom run.**
  - **Effect:** part of the bus ride on the D 117 counts as "Cumin Haut → Bd Masse", a 2 km run with about 110 m drop, at any bus
    speed from 6 to 14 m/s. The Builder's bus from 1850 to Le Praz is fine.
  - **Fix:** reject a "run" that mostly follows a road in `roads.json` (or an OSM road) rather than a piste. Or require the piste match
    over most of its length when a road runs alongside.
  - **Done when:** `checks/verify_belleville_lap.mjs` passes.
- **F3 (Builder): the default Walk run doesn't exist.**
  - **Cause:** `region.json` `defaults.walkRun` is "Combe de la Saulire", but the run is drawn as "Combe Saulire".
  - **Effect:** Walk opens on `runs[0]` (Bd Goitschel area, Val Thorens).
  - **Change:** set it to "Combe Saulire", and fix the same name in NOTES "Decisions".
- **F4 (Builder): `rideDown` on the summit lifts pedestrians ride down.**
  - **Change:** add it on Cime Caron and Mont Vallon (proven: easiest from their tops uses a red), and probably Orelle-Caron. All
    three are on the Footmap with pedestrian times; the card note can say "pedestrians ride down".
  - **Optional:** Croisette (town gondola).
  - **Done when:** easiest from "Top of Cime Caron" can ride the cable car down.
- **F5 (Lead, shared, cosmetic): a lift step shows the arrival time, not the boarding time.**
  - **Evidence:** "08:00 Ride Olympe 1" on 7 Dec, when it opens at 08:30.
  - **Change:** show the wait ("wait 30 min, first ride 08:30"), or the boarding time.
- **F6 (Builder, data): Le 2800 hours.**
  - **Evidence:** le2800.com publishes "Horaires Hiver 26/27 : 09h00 – 17h00 7/7 durant la saison". The app says "Opens with the
    lifts, call ahead".
  - **Change:** use the published hours.
- **F7 (Builder or Lead, minor): two run cards mix figures from different stretches.**
  - **Couloir Tournier Vertical Xperience:** the card shows the official 530 m (couloir only) with OSM's 316 m drop including the
    run-out, so it reads "about 50 % average".
  - **Combe de Rosaël:** the official 2000 m from the Cime Caron top, with the drop of OSM's shorter line.
  - **Change:** for these two, show the OSM length (≈) or no official length. Or the Lead accepts it as a known gap, as for Arlberg.

Checks 2a and 2b fail only on the known gaps that NOTES already explains. I suggest the Lead accepts them, as for Arlberg.

## Fixes (Fixer, 2 Dec 2026)

Shared code on `local/shared-fixes-3v` (from origin/main 87bd9bb), merged into `area/les-3-vallees`; area data on this branch.
Campiglio, Livigno and Ski Arlberg `regions/<slug>/*` and `catalogue.json` are byte-identical before and after `publish.py`.

| # | Status | What was done |
|---|---|---|
| F1 | **Fixed** (shared) | `route()` skips a run whose sub-area's season area is closed that day (live status still wins where an area has it). The warning lists the shut areas, e.g. "Not running on Thu 3 Dec: … Les Menuires pistes (season 5 Dec–18 Apr)". Run cards and the runs list say "closed today (season …)". New arrival check: a route ending at a lift that isn't running says so and suggests a ski bus or taxi on. **Cases:** Val Thorens → Les Menuires on 28 Nov, 3 Dec and 20 Apr now ride only Val Thorens runs to the Cumin Haut foot and warn "Doron (Les Menuires) isn't running … season 5 Dec–18 Apr"; Courchevel 1850 → La Tania on 4 Dec and 13 Apr use Courchevel runs and the bus and warn "Tania isn't running". In-season routes are unchanged. 324 routes in Campiglio, Livigno and Arlberg compared: every in-season route is identical; only out-of-season days changed (Campiglio 28 Nov and 6 Apr, Livigno 1 Dec, Arlberg 3 Dec and 13 Apr), and they now carry the right warning. |
| F2 | **Fixed** (shared `skiday.js`) | After a ride off the network (bus, car), a "run" counts only if it looks like skiing: at least 8 % average grade and at least 60 % of its length within 35 m of a piste. A ride on the D 117 beside the Cumin / Bd Masse lines fails both. `checks/verify_belleville_lap.mjs` **PASS** at every bus speed; `checks/skiday_lap.mjs` still PASS; `tests/strava` skiday and daylog pass. |
| F3 | **Fixed** | `defaults.walkRun` is "Combe Saulire"; NOTES "Decisions" matches. Walk opens on Combe Saulire. |
| F4 | **Fixed** | `rideDown` with the card note "pedestrians ride down" on Cime Caron, Mont Vallon and Orelle-Caron (Footmap 2026/27 pedestrian list: last ride down 15:45, 15:30, 15:45). Easiest from each top now rides the lift down. Croisette not changed (town gondola, not a summit lift). |
| F5 | **Fixed** (shared) | A lift step uses that day's opening time: "Wait for Olympe 1 · first ride 08:30 · 30 min", then "08:30 Ride Olympe 1". Later times move on by the wait. |
| F6 | **Fixed** | Le 2800: "Daily 09:00–17:00 during the 2026/27 season (venue site)", source le2800.com. |
| F7 | **Fixed** | Couloir Tournier Vertical Xperience and Combe de Rosaël no longer show the official length; it is kept as `length_m_official` with a note. Their cards show the drawn line's length and drop, so both figures describe the same stretch. |
| Perf | **Improved** (shared, opt-in) | build.json `fastLoad` (bufferM 1000): 20,328 of 50,232 2 × 2 blocks more than 1 km from any run, lift, hut, town, peak or village box are stored on the 92 m grid (61,339 nodes changed, mean 3.2 m, max 46 m, none near the map). The app draws them with 2 triangles instead of 8 and paints them at half resolution. Labels are measured in one pass and nearest-vertex lookups use a grid. Areas without `fastLoad` run exactly the old code. `perf_bench.mjs` (4× CPU, Metal), map ready: **4.7–5.3 s before → 2.64–2.72 s after**; Campiglio 2.50–2.53 s on the same server. Gesture 25.4 fps and Follow 60 fps as before; triangles 3.1 M → 3.0 M (gesture), 5.1 M → 5.0 M (Follow). Screenshots fast vs not fast show no seams near the slopes, only finer forest speckle more than 1 km out; no console errors. |

**Accepted as known gaps (as for Arlberg):**

- **2a Validation runs:** Combe du Vallon (−5.0 % length, −4.3 % drop) and Rocher Noir (+4.5 %, +0.5 %) are within 5 %. The
  other four are OSM covering a different stretch and are explained in NOTES: Eclipse −11.7 % / −10.5 % (OSM ends above Le Praz),
  Couloir Tournier +35 % / +51.5 % (OSM includes the run-out), Combe de Rosaël −28 % / −8 % (OSM starts below the Cime Caron
  top), Masse −8 % / −18 % (official figures are round). After F7 no card mixes the two sources.
- **2b Lift stations:** 217 of 234 stations with official heights are within ±15 m (218 rounding to whole metres: Gros Murger's
  base is +15.4). The outliers are the 13 lifts in the 2b table above (Inuits −27 / −119, Bouchet −33, Cime Caron −28, Roys −25 /
  −29, Verdons −26 / −25, Bellecôte −25, Tovets +19, Mûres Rouges +19, Péclet −18, Côtes −17 / −17, Rocher de l'Ombre +17,
  Gros Murger +15.4, Mickey −15.3), mostly summit stations on crags that the 46 m grid smooths. Fast load does not touch any of
  them (all lie within 1 km of the map).

## Possibly wrong, not proven

- **Grand Fond's later closing:**
  - The app has 16:30 from **6 Feb 2027**, and research cites an October 2026 print of the Val Thorens–Orelle map.
  - The copy in `source/reference/les-3-vallees/plan-vt-orelle-2026-27.pdf` (created 22 Sep 2026) says "16H30 à partir du
    07/02/2027".
  - I didn't fetch ski.valthorens.com. Check the live page on 6–7 Feb.
- **Praz, Grangettes (07:30–23:30) and Jardin Alpin (to 19:10):**
  - The live page shows only the 07:30–08:59 or 08:35–08:59 pre-ski window. The app uses the Footmap's urban hours, which the
    Footmap confirms (23h30).
  - The lift cards say "Runs 07:30–23:30" with no word that the evening service is pedestrian or urban. A card note would help.
- **Méribel FAQ conflicts:** skipass-meribel.com says "3 Vallées connections: 5 December 2026 – 16 April 2027" and "Les Menuires:
  12 December 2026". les3vallees.com says 18 Apr and 5 Dec (used). Check after 16 Apr.
- **"From mid-February, some lifts open until 5pm"** (Méribel FAQ): not modelled. The lifts aren't named; known gap.
- **15 Mottaret lifts with no hours today** (including the link lifts Côte Brune and Roc de Tougne, which matter for getting home)
  use the 16:30 default. Re-check on 5 Dec, when Mottaret opens.
- **Freeride Lab** is drawn as a ski route. The live list shows it red, because it is ungroomed but secured. Defensible; the Lead may
  prefer red.
- **Ski days colour for merged runs:** the Builder's lap reports "Combe Saulire → Verdons" as green (k G) although Combe Saulire is
  red. It looks like the merged run takes the last piece's colour (shared `skiday.js`).
- **Bus waits show as an unnamed "Break"** (7 min in the Builder's lap, 19 min in mine). Harmless, but a "Bus" label would read
  better.
- **Easiest from Courchevel to Méribel or Val Thorens uses reds** (Marcassin, Aigle), as the shared ×3 weighting allows. The graph
  isn't reachable from the page, so I couldn't prove whether an all-blue alternative exists via the Col de la Loze.
- **Perf on a real iPhone** wasn't measured. The 4× throttle stands in for a mid-range phone.

## Live status (Verifier, 2 Dec 2026)

Fresh check of branch `live/les-3-vallees` at 90cf605 (4 commits on `origin/main` 94ba5b4) against the plan
`les-3-vallees-live-status.md` (Sections 2, 6.1 and 7). **Nothing was fetched from les3vallees.com or the other Les 3 Vallées
sites, the trip API or Neon.** Everything ran on the saved sample, a throwaway local Postgres, and the static server on
`localhost:8783` (which never calls the trip API). Every browser request to those hosts was blocked and counted: none was made.
My scripts are in `checks/`:
- `daily_break.test.mjs` + `run_daily_break.sh`: 13 attacks on the once-a-day rule.
- `live_match_dump.mjs` and `sample_rows.py` (an independent read of the sample): matching spot-checks.
- `live_shots.mjs`: the app at 375 × 812.
- `other_areas_refresh.mjs`: the four 10-minute areas, this branch vs `origin/main`.

Screenshots and `report.json` are in the session scratch folder (`…/scratchpad/verify/`), not in the repo.

### Summary

| # | Check | Result | Evidence (short) |
|---|---|---|---|
| 1 | Tests | **PASS** | `live.test.mjs` 10/10, `run-daily-test.sh` 9/9, `sync_live_parsers.mjs --check` up to date. The `live.test.mjs` diff only adds tests: 0 removed lines |
| 2 | Break the once-a-day rule | **FAIL** (minor, F2) | 12 of 13 attacks hold. Never a 3rd request in any scenario. But if the good reading can't be written to `live_reads` (db error, or the function dies between the read and the write), the row looks like a failed try. 60 minutes later a second request **that returns data** is made (F2) |
| 3 | No phone or browser path to les3vallees.com | **PASS** | The adapter only calls `postNative` (trip API) or `api()`. No `CapacitorHttp.get`, no `cfg.source` fetch. Old builds (APP_BUILD 2) have no `les3vallees` adapter, so they make no request. Browser run: 0 requests to banned hosts |
| 4 | 10-minute areas unchanged | **FAIL** (F1) | `db/api/index.mjs`: unchanged (one added `if (src.every === 'daily')`). `status.js`: **changed for all four areas**. `items.at` is `Array.prototype.at`, so the reading time becomes a function. Result: "Invalid Date" in the list header, and no 10-minute limit on the phone (it refetches every minute) |
| 5 | Matching spot-check (20 lifts, 20 runs) and counts | **PASS** | 40 of 40 match the sample by valley, name, state, hours and type or colour. Official tables: 158/158 lifts, 364/383 runs. Drawn map: 130/130 lifts (129 page rows), 319/383 page run rows. All 29 + 64 unused rows are listed in NOTES |
| 6 | App at 375 × 812 | **PASS** | Closed items fade, cards and lists show the right wording, directions avoid a closed lift, the 09:45 message shows. No page errors. No request to les3vallees.com or the trip API |
| 7 | README, NOTES, region.json, credit | **PASS** | Five NOTES have the owner decision or a "Terms (checked 2 Dec 2026)" line (Tignes is `confirm`, owner to decide). `seasonNote` explains the daily check. The About text has the exact credit |
| 8 | APP_BUILD and minApp | **PASS** | `areas.js` `APP_BUILD=3`, `assemble.py` `APP_BUILD = 3`. Les 3 Vallées has no `minApp` in `region.json`; the catalogue shows 1, as on main |

**Count: 6 pass, 2 fail.** F1 must be fixed before release because it changes the four live areas. F2 is a small hole in the
"at most one read that returns data" rule; the Lead decides.

### Findings

**F1 (must fix): the 10-minute areas lose their reading time and their 10-minute limit on the phone.**
- **Cause:** `source/app/status.js:167` is `const at=items.at||Date.now();`. Only the `les3vallees` adapter sets `items.at`
  (`status.js:131`). For every other adapter, `items` is a plain array, so `items.at` is the built-in `Array.prototype.at`
  function and `Date.now()` is never used.
- **Effects** (Campiglio, Livigno, Ski Arlberg, Tignes; the code is shared):
  - `LIVE.at` is a function, so the Lifts and Runs header says "Live from the lift company · Invalid Date".
  - `Date.now()-LIVE.at` is `NaN`, so the 10-minute check in `liveRefresh` never stops a fetch.
  - The stored reading loses its `at` (`JSON.stringify` drops functions), so the localStorage check fails too.
  - Result: the app reads the source again on every 60-second timer tick (`status.js:172`) and every return to the app. In the
    iPhone app that is a direct `CapacitorHttp` request to ski.it, skipasslivigno.com, skiarlberg.at or lumiplay.link each minute,
    per phone. On the website the trip API's own 10-minute cache still protects the sources.
- **Reproduce:**
  1. Run `python3 -m http.server 8783` in the worktree.
  2. Serve `git archive origin/main index.html regions tests/live/fixtures` the same way on 8784.
  3. Run `BASES="http://localhost:8783 http://127.0.0.1:8784" node source/regions/les-3-vallees/checks/other_areas_refresh.mjs`.

  The script gives each area's adapter the saved fixture as its fetch, then calls `__live.refresh(true)` and `refresh(false)`
  twice:

  | | Branch (8783) | origin/main (8784) |
  |---|---|---|
  | Livigno, Ski Arlberg, Tignes | `typeof LIVE.at` = `function`; **3 fetches**; stored `at` missing; header "· Invalid Date" | `number`; **1 fetch**; header "· 16:28" |

- **Fix idea:** take the time only from the daily reply, for example
  `const at=LIVE_DAILY&&typeof items.at==='number'?items.at:Date.now()`. Better still, use a property name that arrays don't
  already have (`items.readAt`). Then add a test that refreshes a 10-minute area twice.

**F2 (minor, Lead to decide): a second request that returns data is possible after a failed write.**
- **How the claim works:** `liveDaily` claims the try before reading (`db/api/index.mjs:284`). That part is sound. It then reads
  the site, and only afterwards writes `ok_at` / `items` (`:297`). A write error is only logged (`:299`).
- **What goes wrong:** if that write fails (a Neon HTTP error), or the function is killed in the ≤ 20 s between the read and the
  write, the row is left as `tries 1, ok_at null`. That is the same as a failed read, so any other instance, or the same one after
  a restart, claims the retry 60 minutes later and reads the site again.
- **Effect:** two requests that both return data on one Paris day. That breaks 6.1 "at most one that returns data". The ceiling of
  2 requests still holds.
- **Shown by:** `checks/daily_break.test.mjs`, test "BREAK: write of the good reading fails". Result: reads 2, goods 2, and no
  third request.
- **Fix idea:** allow the retry only after a try that was *recorded* as failed. For example, the claim holder writes a failure
  mark on a bad read, and the retry condition requires it. An unknown outcome (crash, lost write) then means no retry that day.
  This fails safe. A retry loop on the `ok_at` write alone would make the hole smaller but not close it.

### 1. Tests

| Command | Result |
|---|---|
| `node --test tests/live/live.test.mjs` | 10 pass, 0 fail. Includes the L3V parser (158 lifts, 383 runs, four states, hours, type and colour), the matcher, and "never reads its source when the database is out of reach" |
| `sh tests/live/run-daily-test.sh` (PATH with `/opt/homebrew/bin`) | 9 pass, 0 fail: 014 re-runnable, winter day, midnight Paris, 10 at once, failed read → retry at 60:00 (not 59:59), two failures → none until tomorrow, summer 07:45Z, db down, CHECK refuses a 3rd try |
| `node db/sync_live_parsers.mjs --check` | "live_parsers.js copy is up to date", exit 0 |
| `git diff origin/main -- tests/live/live.test.mjs` | Only `+` lines (2 hunks: two L3V tests and one `lift_status` test). The four existing areas' tests are untouched |

### 2. The once-a-day rule, attacked (`sh source/regions/les-3-vallees/checks/run_daily_break.sh`, 13/13 run as expected)

| Attack | Result |
|---|---|
| `Intl` helpers at midnight and on the change days | `00:00`, never `24:00`; 09:45 is right on 28 Mar 2027 (07:45Z) and 25 Oct 2026 (08:45Z) |
| 09:45 to the millisecond: winter, spring-forward Sunday, fall-back Sunday | 08:44:59.999Z → 503, no row; 08:45:00.000Z → 1 read (07:44:59.999Z / 07:45Z in summer time) |
| Midnight Paris in summer time | A reading taken at 21:59:59.999Z is served; at 22:00:00Z it is refused, even from memory; nothing until 07:45Z |
| 10 instances at once, exactly 60 min after a failed try | 1 retry (reads 2), then 5 more instances that evening make no read; row `tries 2, ok` |
| Failed read, then 20 restarts every 40 min through the day | 2 requests, 1 good |
| Claim statement fails (db error) | 500, **no read**, no row |
| Claim committed but its answer lost | 500, no read; the try counts, so the retry comes only at +60 min: 1 request that day |
| Fallback select fails | 500, no read |
| **Good read, then the write of the reading fails** | **2 requests, both return data (F2)** |
| A read held open past 60 min (fake) | A retry would be claimed meanwhile. In the real API it can't happen: `getText(…, {signal: AbortSignal.timeout(20000)})` (`index.mjs:266`) also stops a body that never ends (a local server that sends headers and then stalls is aborted at the timeout) |
| Clock edge: an instance 61 min fast | Claims the retry early (still ≤ 2 requests). The rule uses the function's `Date.now()`, not the database's `now()`; only a badly wrong server clock does this. Using `now()` in the SQL would remove the dependence |
| Clock edge: a try stamped in the future by a fast instance | A correct-clock instance waits 60 min from that stamp (no early retry) |

The 2-try CHECK constraint (`014_live_reads.sql`) is a hard ceiling under all of this.

### 3. No phone or browser path to les3vallees.com

- `source/app/status.js:130–132` (`les3vallees.fetch`):
  - Native app: `postNative({action:'lift_status',region})`, which is `CapacitorHttp.request` to `TRIP_API` (`plan.js:129–131`).
  - Website: `api('lift_status')`, only on github.io or :8765.
  - Otherwise it throws. There is no direct `H.get`, and nothing reads `cfg.source`. The other adapters read `cfg.urls` only, and
    this region.json has none.
- `source/app/live_parsers.js`: parsing only, no network.
- `git grep les3vallees.com` outside `research/`:
  - The only fetch is in `db/api/index.mjs:266` (the trip API).
  - Everything else is text: comments, NOTES, region.json `live.source` (metadata, never fetched), data and seed strings, tests,
    and the fixture header.
  - The built `index.html` and `source/app/index.html` hold the URL only inside the embedded region.json.
- Old builds (APP_BUILD 2) get the new region.json from the catalogue, but their `LIVE_ADAPTERS` has no `les3vallees`. So
  `LIVE_AD` is null and they make no request (`status.js` `LIVE_AD` line, unchanged from main).
- Browser runs (`live_shots.mjs`, 4 page loads): `banned: []`. The hosts requested were `localhost`, cdnjs, Google Fonts and
  open-meteo (weather, which the harness blocked).

### 4. The 10-minute sources

- **Trip API: PASS.**
  - In `db/api/index.mjs` the Campiglio, Livigno, Ski Arlberg and Tignes entries of `LIVE_SOURCES`, `LIVE_EVERY` and the
    `lift_status` 10-minute branch are byte-for-byte as on main. The only change is one added line that routes `every: 'daily'`
    to `liveDaily`.
  - The existing `lift_status` tests pass unchanged.
- **App: FAIL**, see F1. Every other `status.js` change is gated on `LIVE_DAILY` or is cosmetic:
  - `liveHm` gains `hourCycle:'h23'`.
  - The header text is the same for non-daily areas.
  - `lsSet` now stores `[...items]`.

### 5. Matching spot-check

Rows from the app's parser were checked against an independent read of the sample (`checks/sample_rows.py`). The full 1.2 MB
research page and the trimmed fixture give identical rows (541). All 158 lift types agree with the research table
`live_sample_ids.json` (0 differences).

**Lifts (20):**

| Map lift | Live row (valley, name, state, hours, type) |
|---|---|
| Altiport (Méribel) | Meribel, "Altiport", off season, 09:00–16:30, chair |
| Altiport (Courchevel) | Courchevel, "Altiport.", off season, 09:00–16:40, drag |
| Granges (Les Menuires) | Les Menuires, "GRANGES", Closed, 09:15–16:25, chair |
| Granges (Moriond) | Courchevel, "Granges.", off season, 09:00–16:40, drag |
| Doron (Les Menuires) | Les Menuires, "DORON", Closed, 09:00–16:40, chair. The Méribel "Doron.." is a carpet, not drawn |
| Stade (Les Menuires) | Les Menuires, "STADE", off season, 09:00–16:40, drag |
| Stade (Méribel) | Meribel, "Stade", off season, 09:05–16:30, drag |
| Stade Tania | Courchevel, "Stade Tania.", off season, 09:05–16:30, drag |
| 3 Vallées (funitel) | Val Thorens, "3 Vallées", off season, 09:15–16:30. Research table says funitel → g ✓ |
| 3 Vallées (chairlift) | Val Thorens, "3 Vallées.", off season, 09:15–16:30. Research says detachable chair → c ✓ |
| Olympe 1 | Meribel, "Olympe 1", off season, 07:45–17:30, g |
| Olympe 2 | Meribel, "Olympe 2", off season, 07:55–17:30, g |
| Olympe 3 | Uses the "Olympe 2" row (alias; one live row for both OSM sections) |
| Reberty | Les Menuires, "REBERTY" (chair, c), off season, 09:00–16:40. The second REBERTY row is the carpet (m), left unused |
| Preyerand | Les Menuires, "PREYERAND" cable car (g), Closed, 08:00–18:00. The second PREYERAND row is the carpet, off season 09:00–16:45 |
| Cime Caron | Val Thorens, Forecast, 09:30–15:45, g |
| Caron | Val Thorens, Forecast, 09:15–15:50, g |
| Orelle Caron | Val Thorens - Orelle, Forecast, 09:30–15:45, g |
| Saulire (Courchevel) | Courchevel, "Saulire", off season, 09:10–16:30, g. Saulire 1 and 2 go to Méribel rows 09:00–16:20 and 09:05–16:25 |
| Mont de la Chambre | Les Menuires, Closed, 09:10–16:25, c |

**Runs (20):**

| Map run | Live row (valley, state, hours, colour) |
|---|---|
| Altiport (Courchevel, B) | Courchevel, off season, 09:00–16:45, #00A0FF |
| Granges (Courchevel, B) | Courchevel, 09:00–16:45, blue |
| Doron (Méribel, B) | Meribel, off season, no hours, blue |
| Bd Doron (Les Menuires, G) | 09:00–16:40, green |
| Stade de Slalom (Méribel, R) | Meribel, no hours, red |
| Stade Yannick Richard (VT, K) | "STADE Yannick Richard", 09:00–16:40, black |
| Preyerand Haut (LM, B) | 09:00–16:50, blue |
| Combe Saulire (Courchevel, R) | 09:10–16:45, red |
| Cime (VT, R) | Forecast, 09:30–15:55, red |
| Combe de Caron (VT, K) | off season, 09:30–15:55, black |
| Combe de Rosaël (Orelle, K) | Forecast, 09:30–15:55, black |
| 2 Combes (VT, G) | Forecast, 09:00–16:40, green |
| Grandes Combes (LM, R) | Les Menuires, red, 09:00–16:40 |
| Grandes Combes (Courchevel, B) | Courchevel, blue, 09:00–16:45. The repeated name is split by valley ✓ |
| Loze (Courchevel, R) | 09:00–16:45, red |
| Loze Est (Courchevel, G) | 09:00–16:45, green |
| Col de la Loze (Courchevel, B) | 09:10–16:45, blue |
| Chenus (Courchevel, R) | 09:00–16:45, red |
| Bouquetin (LM, B) | 09:05–16:15, blue. The Méribel "Bouquetin" is a lift; split by kind ✓ |
| Adrien Théaux (VT, R) | Opened (the only open run), 09:00–16:40, red |

**Counts.** The plan's "≥ 150 of 158 lifts, ≥ 350 of 383 runs" is met against the official tables, and the test asserts it:
158/158 live lift rows and 364/383 live run rows find an official row. Against what is actually drawn, the honest figures are:
- **Lifts:** all **130 of 130 drawn lifts** get a status. They use **129 of 158** page lift rows (Olympe 2 and 3 share one).
- **Runs:** **319 of 383** page run rows reach the map, on 629 of the 683 named run segments.
- **Map runs with no live row:** 41 names (43 counting colour). They are OSM-only lines, such as parks, boulevards and connectors.

A script compared the 29 unused lift rows and 64 unused run rows with NOTES *Live status*: **all 93 are listed** (0 missing).

Side note (harmless today): `live.alias` applies to every item with that name, of any kind and in any valley. The Les Menuires
*run* "Combes" is therefore looked up as "Combes 1". There is no such live run, so nothing changes. Scoping aliases to lifts would
be safer.

### 6. App at 375 × 812

`live_shots.mjs` was run on `localhost:8783/?region=les-3-vallees`. The saved sample was applied with
`__live.apply(items, 2026-12-02T08:46Z)`. Deux Lacs (the first lift of the quickest Val Thorens → Orelle route), Caron, and the
runs 2 Combes and Cime were set to Closed.

| Shot | What it shows |
|---|---|
| `01-loaded.png` | Before any reading: the other resorts are faded by the season calendar; Val Thorens and Orelle are bright |
| `10-fade-before.png` / `10-fade-after.png` | Val Thorens close-up. After the reading, the Deux Lacs and Caron gondola lines are faded to grey; everything else is unchanged |
| `03-card-lift-closed.png` | Deux Lacs: "**Closed today** · 09:00 - 16:30 · live status checked today at 09:46" |
| `04-card-lift-open.png` | Orelle Caron: "Open today · 09:30 - 15:45 · live status checked today at 09:46" |
| `05-card-run-closed.png` / `06-card-run-open.png` | Cime: "Red · intermediate · Val Thorens · **Run closed**"; Adrien Théaux: "… · Run open" |
| `07-list-lifts.png` | "18 of 20 lifts open today / Live status checked today at 09:46 · read once a day", with All / Open / Closed; rows say "Open today" |
| `07-list-runs.png` | "48 of 51 slopes open today / Live status checked today at 09:46 · read once a day" |
| `02-applied-map.png`, `08-route-after.png` | Val Thorens → Orelle, leave 10:00. Before: 45 min via **Deux Lacs**, Cime Caron, Télécabine d'Orelle. After: 57 min via Péclet, Portette, Thorens, Télécabine d'Orelle, so Deux Lacs and the Cime run are avoided |
| `09-before-0945-lifts.png` | `Date.now` faked to 08:00 Paris, no stored reading, `refresh(true)`: "Live status is checked once a day, after 09:45; until then the season calendar." |

- **10:00 with no reading:** "Today's live status isn't in yet (it is checked once a day, after 09:45); showing the season
  calendar."
- **Errors:** no page errors. The only console errors are 4 × `net::ERR_FAILED`, the weather requests my harness blocked.
- **Network:** no request to les3vallees.com or the trip API.
- **Unmatched rows:** the app reports 93 (29 + 64), as in NOTES.

### 7. Notes and credit

- **README:** the once-a-day rule, `every` / `after` / `valleys` / `alias`, `les3vallees` in the adapter list, and APP_BUILD 3.
- **Les 3 Vallées NOTES:**
  - "Owner decision, 2 Dec 2026", with the rule, the source, the states, matching, the unmatched rows, the tests, and what's not
    done yet (migration 014, deploy, a live check).
  - "No live status" is gone from Known gaps.
- **"Terms (checked 2 Dec 2026)" lines:**
  - Campiglio (ski.it): no restriction.
  - Livigno: no restriction.
  - Ski Arlberg: no restriction.
  - Tignes–Val d'Isère: **`confirm`, owner to decide** (Lumiplan's site terms are personal and non-commercial but cover only
    lumiplan.com). It stays on 10 minutes. The Lead must put this to the owner.
- **`region.json`:** `seasonNote` ends with "Live lift and run status is checked once a day, after 09:45 …". `dataNotes`
  doesn't repeat the credit; the app adds it once.
- **About text:** the rendered page contains "Live lift and slope status: Les 3 Vallées (les3vallees.com)" (`template.html:235–236`,
  `LIVE_CREDIT`).
- **Published copy:** `regions/les-3-vallees/region.json` is identical to the source copy.

### 8. APP_BUILD

- `source/app/areas.js:13` has `APP_BUILD=3`, and `source/pipeline/assemble.py:20` has `APP_BUILD = 3`.
- `region.json` has no `minApp` key.
- The catalogue lists Les 3 Vallées with `minApp` 1, as on main. Only its `v` and region.json size changed (also in seeds 006 and
  009).

### Not checked

- The real trip API and Neon (migration 014 is not applied).
- A live read after 09:45, and the real iPhone app. Both come after the owner's go-ahead.
- Campiglio (ski.it) in the F1 browser run: no ski.it fixture in `tests/live/fixtures`. It runs the same `liveRefresh` line, so it
  is affected the same way.

### Fixes by the Lead (2 Dec 2026, after this check)

- **F1 fixed:** the reading time now travels as `items.readAt` (`source/app/status.js`, adapter `les3vallees` and `liveRefresh`);
  nothing reads `items.at` any more. Re-run of `checks/other_areas_refresh.mjs` against this branch and `origin/main`: Livigno,
  Ski Arlberg and Tignes–Val d'Isère each make 1 read, store a number, and show "Live from the lift company · 16:35" on both,
  with no page errors. Les 3 Vallées: three refreshes in a row make 1 request, and the stored and shown time is the API's
  reading time (09:46).
- **F2 fixed:** a retry now needs the earlier try **recorded as failed** (`live_reads.failed`, migration 014; the claim in
  `db/api/index.mjs` `liveDaily` requires `failed = cardinality(tried_at)`). A try whose outcome is unknown (the function stopped
  mid-read, a good reading that couldn't be saved, a lost claim reply) allows no retry that day. New test in
  `tests/live/daily.test.mjs` ("a good read that could not be saved"), 10/10. In `checks/daily_break.test.mjs` the three attacks
  that showed the old behaviour now assert the stricter one ("FIXED (was BREAK)", lost claim reply, read held open past
  60 min): 13/13 pass.
- **Minor:** `alias` now applies to lift names only (`LiveParsers.match3v`). Matching counts unchanged (`live.test.mjs` 10/10).
