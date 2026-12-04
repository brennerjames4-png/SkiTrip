# Les 3 Vallées: region notes

All eight resorts: Courchevel (1850, Moriond 1650, Village 1550, Le Praz 1300), La Tania, Méribel (with Mottaret and Méribel
Village), Brides-les-Bains (Olympe gondola only, no pistes), Saint-Martin-de-Belleville, Les Menuires (Croisette, Bruyères,
Reberty, La Masse), Val Thorens and Orelle. Built by the Phase 1 pipeline (`python3 source/pipeline/build_region.py
les-3-vallees`) from `research/`, `region.json`, `build.json` and `patches.json`. The Area Builder's notes (files, decisions,
checklist, gaps, performance) are above the generated block. The block between the build_region markers is rewritten on every
build. Last Builder pass: 2 Dec 2026, branch `area/les-3-vallees` (shared pipeline from `phase1/pipeline` up to 3cb382f).

## Files

| File | What it is | Made by |
|---|---|---|
| `region.json` | Config the app reads: names, origin, bbox, hBase 500, French difficulty, 8 season areas (one per resort, each with its own dates), 8 sub-areas (1:1, Brides `liftsOnly`), weather point (Saulire Express mid-station), camera, 4 booking towns with the trip-finder level split. `live`: adapter `les3vallees`, read once a day (Owner decision, 2 Dec 2026; see Live status below) | hand (from `research/area_info.json` and the Lead decisions in STATUS.md) |
| `build.json` | Pipeline settings: 46 m grid, no lift or run numbers, 13 village boxes, 17 town labels at the main lift bases, `liftCloseDefault` 16:30 | hand |
| `patches.json` | `removeRuns` (15: 14 off-piste OSM lines and a stray "Chandon"), `renameRuns` (7: wrong cross-resort name matches) | hand |
| `data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json` | App files | build_region.py |
| `huts.json` | Huts with lat/lon for the DB seed | build_region.py |
| `db/seed_les_3_vallees.sql` | DB seed migration file (region, 8 season areas, 195 places). **Not applied.** The Lead moves it to `db/migrations/` at release | `node db/gen_seed.mjs les-3-vallees …`, then made re-runnable (006 style) |
| `checks/skiday_lap.mjs` | Ski days check: a synthetic lap over the area's own lift and piste lines | hand |

## Sources

- **Terrain:** Copernicus GLO-30 (attribution in `region.json` `dataNotes` and the build block). **Forests:** ESA WorldCover 2021.
- **Pistes, lifts, peaks, roads, buildings, streets:** © OpenStreetMap contributors, ODbL 1.0 (Overpass, 2 Dec 2026).
- **Run list (names, colours):** the lift companies' official live lists on les3vallees.com (one page per valley), meribel.net
  and courchevel.com, cross-checked against the official 2026/27 piste maps (kept in `source/reference/les-3-vallees/`,
  git-ignored, for fact-checking only). No resort numbers its runs. Official lengths for 13 runs and drops for 6 (press kits).
- **Lifts:** the official live list on les3vallees.com (158 lifts: names, hours, opening dates), the French national lift
  register STRMTG CAIRN (extract of 1 Aug 2026: type, base/top altitude, length, speed; copy in `source/reference/`) and the
  official Les 3 Vallées Footmap 2026/27 (ride times). Ride minutes for lifts without a Footmap time = register length / speed.
- **Huts:** courchevel.com and meribel.net mountain-restaurant listings (Apidae venue pages), les3vallees.com, lesmenuires.com,
  st-martin-belleville.com, orelle.net, lift-company and venue sites, OSM for positions (`research/huts.json`).
- **Town spots:** les3vallees.com "where to go out" pages and the tourist-office bar listings, venue sites, OSM positions.
- **Buses:** official GTFS on transport.data.gouv.fr (Courchevel skibus, Méribus, Vallée des Belleville skibus, Val Thorens),
  lesmenuires.com and st-martin-belleville.com timetables, the Footmap for the gondola links.
- **Seasons:** les3vallees.com live list per lift, resort sites and press releases (`research/area_info.json`).
- **Not used:** api.lesmenuires.com (robots.txt disallows it; two early one-off reads stay as background notes only, Lead
  decision 2), valthorens.com and courchevel.com/api (robots / bot protection). No Google imagery and no copied map art.

## Decisions

- **Terrain grid 46 m (324 × 625 = 202,500 nodes).** The box is about 14.9 × 28.5 km because the area runs 29 km north to south,
  from Brides-les-Bains (600 m) to the Orelle gondola base in the Maurienne. 30 m would be about 470k nodes, and the published
  area has to stay at 2.5 MB or less. 46 m keeps the node count close to Ski Arlberg's (196k at 45 m). The grid is lightly
  smoothed (pipeline), so sharp summit stations read 10–35 m low (see Lift stations below).
- **Sub-areas = the 8 resorts, each its own season area.** Courchevel 4 Dec–18 Apr (Village and Moriond from 5 Dec, Moriond
  lifts to 11 Apr by per-lift dates), La Tania 5 Dec–11 Apr (Lead decision 3), Méribel 5 Dec–18 Apr, Brides 5 Dec–9 Apr,
  Saint-Martin 12 Dec–18 Apr, Les Menuires 5 Dec–18 Apr, Val Thorens and Orelle 21 Nov–2 May. Per-lift `season` from the live
  list on top of that.
- **Live status, read once a day** (Owner decision, 2 Dec 2026, replaces Lead decision 1). See *Live status* below.
- **Lift count:** 158 on the official live list (canonical, Lead decision 4) + Olympe 3 (the third OSM section inside the live
  list's "Olympe 2") = 159 in `lifts_official.json`. The press figure of 169 probably counts beginner carpets and planned
  lifts; Brides' site says 161. 26 of the 159 are magic carpets, which the pipeline never draws.
- **Repeated lift names made unique** (the app keys lift cards by name): Altiport (Courchevel / Méribel), Granges
  (Moriond / Les Menuires), Doron (Mottaret / Les Menuires), Stade (Méribel / Les Menuires). `name_official` and `live_name`
  are kept in research.
- **Olympe gondola (Brides – Les Allues – Le Raffort – Méribel):** three OSM sections, so three lifts: Olympe 1, Olympe 2,
  Olympe 3 (live "Olympe 2" covers 2 and 3). The mid-stations use terrain heights (the register has one record, 1112 → 1442 m).
  First ride 08:30 on 5–11 Dec, then 07:45; last 17:30 (date-range `hours`).
- **Links ridden downhill (`rideDown`):** Olympe 1/2/3, Praz, Grangettes, Jardin Alpin, Petit Moriond, Preyerand, Chalets and
  the Orelle gondola. Without them there is no way down to Brides, Le Praz or Orelle at the end of the day.
- **Combes (Méribel):** one OSM line covers both sections, so it is drawn once as "Combes" (ride 10:20, Footmap); Combes 2 is
  not drawn.
- **Register altitudes that do not fit the line:** 9 lifts (Doron (Les Menuires), Loze A, Loze B, Adret, Teppes, Loze,
  Tougnète 2, Preyerand, Jardin d'Enfants) had register base/top figures 40–300 m off both the OSM line and the DEM (wrong
  register record or a renewed lift). They use terrain heights; the register values stay in research as `register_base_m` /
  `register_top_m`, `confirm`.
- **Hut altitudes:** Chez Pépé Nicolas (1907), Chalet du Sunny (2395), Aiguilles de Péclet (2938) and Caron (3186, the Cime
  Caron top station; the venue's "3200" is its name) use the terrain/station heights; published figures kept as
  `ele_published_m`. Les Roches Blanches has no position (gap).
- **Off-piste lines removed:** 14 OSM freeride/backcountry lines (couloirs on the Saulire, Lac de Lou par la Masse, Roches
  Grises…) are not on any 2026/27 run list. They are not marked or secured, and the router would send people down them.
- **Wrong cross-resort names fixed** (`renameRuns`): an "Altiport" piece in Val Thorens, a "Variante" and three "Bleue" pieces
  at Moriond took names of other resorts' runs; they are drawn unnamed. Two "Jardin d'Enfants" pieces in 1850 are renamed
  "Jardin d'Enfants 1850" so they do not take the Les Menuires lift's name.
- **Télécorde du Lac Bleu** (2025 rope tow, Courchevel) is not drawn: the only OSM "Télécorde" is about 1,860 m up and 1.2 km
  away (another tow), so it is not this lift.
- **Town labels** sit at the main lift base of each village so routes start and end where people board; Les Allues, Reberty,
  Méribel Altiport and the Col de la Loze are extra labels (place / pass).
- **Default walk run:** Combe Saulire (Courchevel; the name the run is drawn under); default route Courchevel 1850 → Le Rond Point (Méribel).
- **Camera:** opens on the whole area (r 31,000 m desktop, 42,000 m phone), looking north-west so all three valleys show.
- **Research edits by the Builder** (marked `Builder 2 Dec 2026` in the files, with `builder_edits` notes): the lift renames,
  Olympe 3, `rideDown`, Rhodos 1/2 mid-station on terrain, Combes, the 9 terrain altitudes, `lift_access` lines joined into a
  string and `every_min` filled from the GTFS sample day, Combes / Altiport names in `transport.json`, the 4 hut altitudes, and
  the two "Le Zinc (Fahrenheit Seven …)" town spots given their town in the name (the app and the DB key places by name).

## Live status (once a day)

**Owner decision, 2 Dec 2026** (replaces Lead decision 1): the les3vallees.com legal notice allows only personal, non-commercial
use of its data without written permission and forbids reusing a substantial part of its databases
([legal notice](https://www.les3vallees.com/en/guide/legal-information-conditions-of-use), section 3; research
`live_and_transport.md` §4). The owner decided to go ahead anyway with a strict limit: **les3vallees.com is read at most once a
day**. robots.txt allows the live pages ([robots.txt](https://www.les3vallees.com/robots.txt), checked 1–2 Dec 2026).

- **The rule:** at most one request that returns data per Paris calendar day, made after 09:45 Paris time; at most one retry,
  60 minutes after a failed try; never more than 2 requests a day. Only the trip API contacts the site (`lift_status`,
  `db/api/index.mjs` `liveDaily`); the phone and the website ask the trip API, never les3vallees.com, not even as a fallback. The
  tries and the day's reading are kept in the `live_reads` table (migration 014), so the rule holds across restarts and several
  function instances; a try is claimed in one SQL statement before the site is contacted, and nothing is read if the database
  is out of reach. A retry needs the earlier try recorded as failed: if a try's outcome is unknown (the function stopped
  mid-read, or a good reading couldn't be saved), there is no retry that day. The reading is served until the end of that
  Paris day; the next day's first try drops older days' items.
  Status and hours only, no text or images copied. Credit: "Live lift and slope status: Les 3 Vallées (les3vallees.com)".
- **Source:** `GET https://www.les3vallees.com/en/live/lifts-and-trails-opening` (one page, all 8 resorts). Parser
  `LiveParsers.les3vallees` (`source/app/live_parsers.js`); lifts and alpine runs only. A reading needs 140 lifts and 340 runs.
- **States:** Opened and Forecast (scheduled today) = open today; Closed = closed; Closed (off season) = no live information
  (season calendar). Closed while the season calendar says closed too (Les Menuires before its opening day) also keeps the
  season calendar.
- **Before 09:45** the app says "Live status is checked once a day, after 09:45" and shows the season calendar and lift hours.
  After the reading, cards and lists say *Open today* / *Closed today* (lifts) and *Run open* / *Run closed* (runs), and the
  Runs / Lifts lists say "Live status checked today at 09:46 · read once a day".
- **Matching** (`LiveParsers.match3v`, `region.json` `live.valleys` / `live.alias`): valley + kind + name (accents, case, trailing
  dots and the map's "(…)" qualifier removed), repeats split by lift type (icon) or run colour. Aliases: Olympe 3 → live
  "Olympe 2" (one live row for OSM sections 2 and 3), Combes → "Combes 1", Dent de Burgin → "Dent Burgin", Jardin d'Enfants →
  "JARDIN ENFANTS". On the saved sample (1 Dec 2026, `tests/live/fixtures/les3vallees_live.html`):
  - against the official tables (research): 158 of 158 live lifts and 364 of 383 live runs match (all 159 + 364 official rows);
  - against the drawn map: all 130 drawn lifts, and every drawn segment of all 319 official run names drawn, get a status. The 41
    drawn run names with no live row are OSM-only lines (parks, boulevards, connectors), not on the official list.
- **Live rows with nothing drawn to match** (they never affect the map). \* = magic carpet (the pipeline draws no carpets);
  † = not on the official run list (snowparks, kids' areas):
  - Lifts (29): Courchevel Valley: \*Balou, \*Golf 1850 n°1, \*Golf 1850 n°2, \*Grizzly, \*Mine, \*Mon Tania, \*Némo, \*Olaf,
    \*Ours Brun, \*Sheriff, \*Tapis du Praz, Télécorde du Lac Bleu (not in OSM). Meribel Valley: Chatelet. (not in OSM), Combes 2
    (drawn as one line "Combes"), \*Doron.., \*Loupiot, \*Ourson., \*Table Verte. Les Menuires - Saint-Martin: \*BIOLLEY 1,
    \*BIOLLEY 2, \*BRUYERES, \*PELVOUX, \*PLANS, \*PREYERAND, \*REBERTY. Val Thorens - Orelle: \*Campagnols., \*Castor Pollux,
    \*Musaraigne., \*Tapis des Marmottons.
  - Runs (64; official rows not in OSM, see the build block, unless marked †): Courchevel Valley: Jardin d'enfants Tania, Kodiak
    Area, Moriond, Slalom Park, Stade Croisette, Stade Emile Allais, Stade Moriond, Stade Tania, Stade Village, Traversée, Village
    des Enfants, Vizelle-Combe, Zen Ferme, Zen Mickey, Zen Practice, Zen Pralong, Zen Praz, Zen Tania G2. Meribel Valley: Bourbon,
    Chamois - 1, Chardonneret Bleue, Funny Run - Bump'N'Jump, Lac de la Chambre Bleue, Mauduit - 1, Mauduit - 2, Ourson, Sapins,
    Slalom World Champion, †Snowpark - Boardercross, †Snowpark - Half Pipe, †Snowpark - Parcours bleu, †Snowpark - Parcours noir,
    †Snowpark - Parcours rouge, †Snowpark - Turn & Run, Stade Corbey, Tara, Yéti Park. Les Menuires - Saint-Martin: Alpage Bas,
    Bd du Mollard, Bettex Bas, Gros Tougne Bas, †Jardin Bruyères, †Jardin Menuires, †Jardin Plans, †Jardin Preyerand, †Jardin
    Reberty, †Jardin St Martin, Léo Lacroix Bas, Paturages Bas, Pelvoux, †Pixel Area Boarder, †Pixel Area Snowpark, Preyerand
    Bas, Stade des Combes, Stade de slalom, Violette Bas, accès Chasse. Val Thorens - Orelle: Accès balcons, Combe de Peclet,
    Espace Débutant, †Expérience spatiale, Fond Bas, †Piste de l'espace, Stade Chloé Trespeuch.
- **Lift type icons:** the icon-to-type table (10 icons) is a hash of each icon's SVG paths. If the site redraws its icons, the
  types come back empty and repeated names in one valley keep the season calendar unless their states agree; everything else
  still matches by name.
- **Tests:** `node --test tests/live/live.test.mjs` (parser, matching, and no read without the database);
  `sh tests/live/run-daily-test.sh` (the once-a-day rule on a throwaway Postgres: fake clock, 10 instances at once, restarts,
  midnight Paris, failed reads, winter and summer time).
- **Not yet done:** migration 014 on Neon and the trip API redeploy (owner's go-ahead); a check from the live site after 09:45
  Paris (one reading, the counts, a single try in `live_reads`).

## Section 2 checklist (evidence)

Screenshots (scratch, deleted after the check): `desk-*.png` at 1280 × 800 and `phone-*.png` at 375 × 812, taken with a copy of
`source/pipeline/shot.py` (only change: mobile size and an `eval:` step) on the assembled page (`?region=les-3-vallees`, clock
faked to Fri 15 Jan 2027 11:30 Paris). Console: no errors. The only failed requests are the harness's own (the blocked weather
request and a missing `icons/icon-192.png` in the scratch site).

### Map and terrain
- [x] **3D terrain, Overview / Walk / Follow:** `*-overview` (the whole area), `*-walk` (Mont de la Chambre, Lac de la Chambre
  Rouge in view), `*-follow`.
- [x] **Runs from OSM, checked against the official list:** 316 of 364 official live-list rows drawn, with the official name and
  colour (no resort numbers its runs). The 48 not in OSM are mostly stadiums, Zen/beginner zones and "Bas" sections (list in
  the build block). 35 OSM colours overridden by the official ones, 7 wrong names fixed, 59 phantom, duplicate or off-piste ways
  removed. Map length by kind: blue 244, red 162, green 71, black 46 km, parks 11 km (535 km; the press says 600 km). Official
  lengths exist for 13 runs only (`runs_official.json`); validation below.
- [x] **Lifts:** 130 of 159 drawn: 54 chairs, 43 gondolas/cable cars, 33 drags. Not drawn: 26 magic carpets (pipeline rule),
  Châtelet (new chair, not in OSM), Combes 2 (one OSM line for both sections), Télécorde du Lac Bleu (not in OSM). Type from the
  register; base/top from the register (117) or terrain (13, labelled); ride minutes on all 130 (Footmap or length/speed); last
  ride per lift on all 130 (the 18 Mottaret lifts with no published hours on the Méribel company's 16:30 rule, `confirm`); opening time on
  116; per-lift season on all; hours by date range on 3 (Olympe 1 first week, Preyerand night opening to 23:00 from 19 Dec,
  Grand Fond 16:00 → 16:30 from 6 Feb). **Direction:** every lift oriented by its official altitudes (or terrain uphill); 0
  drawn the wrong way in OSM. 218 of 234 stations within ±15 m (each outlier explained below).
- [x] **Run cards:** colour, length (official where published), drop, average and steepest gradient, sun window (shared card
  code; route lists in `*-route`).
- [x] **Arrows, route focus, poles, trees, skiers, cabins:** arrows and route focus in `*-route` (yellow line); trees from
  `forest.txt` (WorldCover: 70–85 % below 1,500 m, under 10 % above 2,100 m) in every view; cabins and poles in `*-ride`
  (Saulire 2, Cime Caron); other skiers in `*-follow`.
- [x] **Real local sun:** Europe/Paris; the chip shows "Sun in the south" at 11:30.

### Towns
- [x] **OSM buildings and streets, every village:** 13 boxes, 4,624 buildings, 1,790 street pieces (724 named), table in the build
  block: Courchevel 1850, Moriond, Village, Le Praz, La Tania, Méribel, Mottaret, Méribel Village, Brides-les-Bains,
  Saint-Martin, Les Menuires, Val Thorens, Orelle (Francoz). `*-town-1850` and `*-town-vt` show buildings, street names (Rue
  Émile Allais, Grande Rue, Rue du Bouchet…) and spots. 110 of 112 town spots are in a box; La Bouitte (hamlet of Saint-Marcel below Saint-Martin) and Chez Kathy (600 m east
  of the Orelle gondola) are just outside, on open ground.
- [x] **Procedural chalets only where OSM has none:** the app adds chalets only around a town label, outside its OSM box. Here:
  around Les Allues (a hamlet on the Olympe gondola with no box), the Col de la Loze pass label, and on the edges of each
  village where its box was trimmed to keep the area under 2.5 MB.
- [x] **Roads, buses, walk edges:** 105 bus + 42 walk links between lift bottom stations (`roads.json`), from the official GTFS
  (Courchevel, Méribus, Belleville, Val Thorens), plus the Olympe gondola (three lift sections, ridden both ways). Routing checks
  on 15 Jan: Val Thorens 13:00 → Brides-les-Bains rides Olympe 2 and 1 down (1 h 30); Brides 09:00 → La Tania goes up the Olympe,
  Rhodos and Loze (1 h 08); Orelle → Val Thorens by the Orelle gondola and Rosaël (40 min); Val Thorens → Orelle over Cime Caron
  and down the gondola; Saint-Martin → Méribel by Saint-Martin 1 and Express (31 min).

### Places
- [x] **Huts and après:** 66 placed (10 après), hours on 66 (39 "opens with the lifts / not yet published, call ahead"), phone on
  58, elevation on all. `*-hut` (Chez Pépé Nicolas on the phone, Le Rond Point on desktop: après tag, hours, phone,
  Directions / Add as stop / Add to plan / Start here / Save place / Google Maps).
- [x] **Town spots:** 112 in a separate layer (bars 56, restaurants 24, après 21, night 11; 1850 18, Les Menuires 18, Méribel 15,
  Val Thorens 14, Saint-Martin 12, Brides 8, Moriond 6, Mottaret 5, La Tania 4, Village 3, Le Praz 3, Méribel Village 3,
  Orelle 3).
- [x] **Google Maps / Go here / Add as stop / Start here / Save place:** same card code as Campiglio (hut card screenshots).

### Routing and live data
- [x] **Quickest / no blacks / easiest:** Courchevel 1850 → Le Rond Point (stop) → Val Thorens on 15 Jan at 09:00: quickest takes Couloir Tournier
  (black) off the Saulire; easiest goes Creux → Marcassin → Biche → Marmotte (red/blue), 5 min longer (`*-route-easy`).
- [x] **Multi-stop with stay times:** Courchevel 1850 → stop Le Rond Point (stay 45 min) → Val Thorens, leave 09:00: 2 h 04,
  6 lifts (Verdons, Saulire, Côtes, Tougnète 1, Plattières, Côte Brune) (`*-route`).
- [x] **Season dates per sub-area and per lift:** on Thu 26 Nov, Méribel → Courchevel 1850 says "There is no open way at this date
  and time … Not running on Thu 26 Nov: Rhodos 1, Rhodos 2, Loze" and shows the season note; Val Thorens → Orelle works on
  23 Nov (both open from 21 Nov).
- [x] **Lift times:** every lift step shows its last ride for the day (Cime Caron 15:45, Olympe 17:30, Côtes 16:50).
- [x] **Live status:** built 2 Dec 2026 on branch `live/les-3-vallees`, read once a day (Owner decision, 2 Dec 2026). Checked on
  the saved sample at 375 × 812 (see *Live status* below); not yet checked against the live site (needs the trip API deployed).
- [x] **Weather chip:** `region.json` weather = Saulire Express mid-station, 45.3893 N 6.5881 E, 2057 m (chip in every shot; the
  harness blocks Open-Meteo, so it shows "--°").

### Everything else
- [x] **Ski days:** `node source/regions/les-3-vallees/checks/skiday_lap.mjs` → PASS: Jardin Alpin, Bellecôte, Verdons, 40 min at
  Il Rifugio, Vizelle, Combe Saulire and on down Verdons, bus 1850 → Le Praz = 3 lifts, 2 runs ("Bellecôte", "Combe Saulire →
  Verdons": one descent with no lift between), the Il Rifugio stop; the bus ride is not a run.
- [x] **GPS area box:** `inArea()` uses the area's own grid (bbox s 45.200 w 6.490 n 45.458 e 6.680). No `gpsExclude` is needed:
  nothing out of scope is drawn inside the box.
- [x] **My places, après check, route home:** shared code, unchanged; the Après chip lists the 10 après huts and 21 après spots.
- [x] **Plans, reservations, pins in the DB:** `db/seed_les_3_vallees.sql` applied twice on a throwaway local Postgres after
  migrations 001 and 003–007: 1 region, 8 areas, 195 places both times (all 178 huts and spots have an area; the 17 towns have
  none). Not run on Neon.
- [x] **Trip finder:** `bookingTowns` Courchevel (with La Tania; stays 1850, Moriond, Village, Le Praz, La Tania), Méribel (with
  Brides; Méribel, Mottaret, Méribel Village, Brides), Les Menuires–Saint-Martin, Val Thorens–Orelle, each with Booking.com and
  Airbnb, a description and `levels` from the map's runs (share of named run length, as `trip.js` works it out): Courchevel
  G 16 / B 37 / R 32 / K 12 %, Méribel 11 / 36 / 39 / 9, Les Menuires 7 / 63 / 19 / 9, Val Thorens 9 / 48 / 36 / 7. No resort
  publishes run lengths; the official run counts are in each `levels.how`.
- [x] **Offline (sw.js, iOS bundle):** shared code; Les 3 Vallées is in the region index (`publish.py` run, `regions/les-3-vallees/`
  published at the repo root, 2,401,293 bytes; hidden until the Lead removes `hidden`).

## Validation runs

Official length and drop from the press kits (research `validation_runs`); model figures from the build block.

| Run | Official | Model | Result | Why |
|---|---|---|---|---|
| Combe du Vallon (Méribel) | 3382 m, 1000 m | 3213 m (−5.0 %), 957 m (−4.3 %) | **Within 5 %** | |
| Rocher Noir (Les Menuires) | 1400 m, 500 m | 1463 m (+4.5 %), 502 m (+0.5 %) | **Within 5 %** | |
| Eclipse (Courchevel) | 3300 m, 970 m | 2915 m (−11.7 %), 868 m (−10.5 %) | **Known gap** | OSM's Eclipse ends at 1360 m above Le Praz (official bottom about 1300 m, the World Cup finish). Jockeys is a parallel piece, not the missing end, so it was not joined. |
| Couloir Tournier Vertical Xperience (Méribel) | 530 m, 208 m | 715 m, 315 m | **Known gap (different stretch)** | The official figure is the couloir only; OSM's line includes the run-out below it. |
| Combe de Rosaël (Orelle) | 2000 m, 500 m | 1439 m (−28 %), 459 m (−8 %) | **Known gap (OSM shorter)** | The official run starts at the Cime Caron top (3200 m); OSM's line starts lower (3103 m on the grid). |
| Masse (Les Menuires) | 800 m, 300 m | 736 m (−8 %), 245 m (−18 %) | **Known gap (rounded)** | The official figures are round numbers; top and bottom match La Masse 2 stations. |

## Lift stations off by more than 15 m (raw GLO-30 at the OSM station in brackets)

- **Cime Caron top −26 (−11), Bouchet top −33 (−24), Péclet top −18 (−11), Bellecôte top −26:** summit stations on crags; the
  46 m grid smooths summits.
- **Verdons −26 / −25, Roys −26 / −29, Côtes −17 / −17:** the same offset at both ends, so the register figures look about 20 m
  high (or a different datum); the lines are on the right slope. Confirm.
- **Rocher de l'Ombre top +17, Tovets base +19, Mûres Rouges base +19, Mickey top −15:** small; OSM end points a little off the
  stations.
- **Inuits −27 / −119:** OSM's line is about 500 m long against the register's 1,119 m: OSM is incomplete. Known gap.

## Performance

Terrain: 46 m grid, 324 × 625 = **202,500 nodes** (Ski Arlberg 196k, Livigno 103k, Campiglio 91k). Published area
(`regions/les-3-vallees/` after `publish.py`): **2,401,293 bytes** (limit 2.5 MB): `osm_towns.json` 963 KB (4,624 buildings
in 13 villages; boxes trimmed from 1.08 MB to get under the limit), `hm.txt` 540 KB, `data.json` 435 KB, `forest.txt` 270 KB,
`roads.json` 100 KB, the rest 91 KB.

`perf_bench.mjs` (iPhone viewport, touch, 4× CPU throttle, Metal), two runs each, on this branch's published root:

| | Les 3 Vallées | Campiglio |
|---|---|---|
| Map ready (ms) | 4690, 5321 | 2404, 2474, 2449 |
| Transferred (bytes) | 2,818,942 | 1,025,232 |
| Gesture fps / triangles | 25.4, 25.7 / 3.1 M | 14.9, 15.0, 14.9 / 1.2 M |
| Follow ride fps / triangles | 60, 59.8 / 5.1 M | 60 / 3.6 M |
| Long tasks during gestures | 0 | 0 |

Frame rates are fine (the gesture figure is higher than Campiglio's because the phone camera starts much further out, so the
scripted pan moves fewer screen pixels; Follow holds 60 fps). Time to the map was about twice Campiglio's.

**After fast load (2 Dec 2026, build.json `fastLoad`, 1 km buffer):** the same `perf_bench.mjs`, map ready **2641, 2724, 2714 ms**
against Campiglio's 2497, 2525 ms on the same server; gesture 25.4 fps / 3.0 M triangles, Follow 59.8 fps / 5.0 M, no long tasks.
Terrain more than 1 km from every run, lift, hut, town, peak and village box is stored on the 92 m grid (see the build report);
nodes near the map are unchanged.

## Known gaps

- **Live status is once a day:** a lift that opens or closes after the 09:45 reading isn't shown until the next day. "Opened" vs
  "Forecast" during lift hours is still unconfirmed (both count as open today). 29 live lifts and 64 live runs have nothing drawn
  to match (list under *Live status*).
- **Not in OSM, so not drawn:** Châtelet chair (Méribel), Télécorde du Lac Bleu (Courchevel), the second section of Combes, and
  48 official run rows (stadiums, beginner zones, "Bas" sections; list in the build block). Inuits drag drawn only in part.
- **Magic carpets:** 26 on the official list, none drawn (pipeline rule for every area).
- **Cable cars show as "Gondola":** the app has three lift types (gondola, chair, drag); the 6 cable cars and the funitel are
  gondolas on the card. Shared code, same for every area.
- **Lift hours:** 18 Méribel-Mottaret lifts have no published 2026/27 hours (16:30 default, `confirm`; re-check when Mottaret
  opens on 5 Dec). Spring times: only Grand Fond's change on 6 Feb is published for Val Thorens / Orelle; the others keep their
  winter time. 13 lifts use terrain altitudes (9 register figures that do not fit, 4 mid-stations).
- **Runs into a closed resort:** fixed 2 Dec 2026 (shared routing now checks runs against their sub-area's season and warns).
- **Hut data:** Les Roches Blanches has no position; most hut and spot hours are 2025/26 patterns or "call ahead" (`confirm`);
  Val Thorens huts rest on the map, les3vallees.com and venue sites (valthorens.com blocked).
- **Buses:** Courchevel high-season timetable is one combined table; Orelle S42 times only as an image (not routed); Brides
  shuttle stops unpublished.
- **Validation:** 4 of 6 official runs outside 5 %, each explained above. Official lengths exist for 13 runs only.
- **Map length 535 km vs press 600 km:** OSM lacks 48 official run rows, and the press total is the resorts' own figure with no
  per-run length table behind it, so the two cannot be reconciled run by run.

<!-- build_region:start -->
## Build report (build_region.py)

Generated 02 Dec 2026 10:35 UTC by `python3 source/pipeline/build_region.py les-3-vallees` in 2 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N45_00_E006_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 46 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-02 08:55 UTC, OSM data as of 2026-12-02T08:54:03Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 324 × 625 = 202,500 nodes at 46 m over bbox s 45.2 w 6.49 n 45.458 e 6.68.
- Height range 550–3526 m. `hm.txt` is Uint16 of (h − 500) × 10, so it covers 500–7053 m: no clipping.
- Tree cover by height band (WorldCover): 500: 74%; 600: 84%; 700: 86%; 800: 82%; 900: 85%; 1000: 83%; 1100: 82%; 1200: 80%; 1300: 81%; 1400: 75%; 1500: 71%; 1600: 68%; 1700: 58%; 1800: 48%; 1900: 34%; 2000: 19%; 2100: 8%; 2200: 3%; 2300: 1%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%; 3300: 0%; 3400: 0%.
- Fast load (`build.json` fastLoad): 20,328 of 50,232 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 92 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 46 m heights.

### Lifts: official altitudes vs terrain

130 of 159 official lifts drawn from OSM. 218 of 234 stations are within ±15 m of the official altitude; 12 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 46 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Cascades | c | 2248 | 2255 (+7) | 2567 | 2564 (-3) |  |
|  | Portette | c | 2360 | 2356 (-4) | 2800 | 2788 (-12) |  |
|  | Caron | g | 2105 | 2102 (-3) | 2325 | 2319 (-6) |  |
|  | Cime Caron | g | 2320 | 2321 (+1) | 3186 | 3160 (-26) | top off > 15 m |
|  | Boismint | c | 2081 | 2078 (-3) | 2672 | 2663 (-9) |  |
|  | Tortollet | c | 1661 | 1662 (+1) | 1869 | 1861 (-8) |  |
|  | Roc 1 | g | 1820 | 1822 (+2) | 2315 | 2313 (-2) |  |
|  | Cairn | g | 2105 | 2102 (-3) | 2294 | 2292 (-2) |  |
|  | Masse | s | 2280 | 2280 (-0) | 2534 | 2527 (-7) |  |
|  | Moutière | c | 2077 | 2079 (+2) | 2511 | 2502 (-9) |  |
|  | Grand Fond | g | 2461 | 2458 (-3) | 3003 | 3000 (-3) |  |
|  | Rosaël | c | 2356 | 2352 (-4) | 2987 | 2985 (-2) |  |
|  | Peyron | c | 2355 | 2348 (-7) | 2791 | 2778 (-13) |  |
|  | Bouchet | c | 2754 | 2751 (-3) | 3242 | 3209 (-33) | top off > 15 m |
|  | Plateau | s | 2480 | 2480 (-0) | 2646 | 2642 (-4) |  |
|  | Moraine | g | 2354 | 2348 (-6) | 2820 | 2812 (-8) |  |
|  | Plein Sud | c | 2208 | 2208 (-0) | 2585 | 2582 (-3) |  |
|  | 3 Vallées (funitel) | g | 2537 | 2539 (+2) | 2803 | 2794 (-9) |  |
|  | 3 Vallées (chairlift) | c | 2544 | 2543 (-1) | 2831 | 2819 (-12) |  |
|  | Mont de la Chambre | c | 2058 | 2057 (-1) | 2834 | 2827 (-7) |  |
|  | Becca | c | 2243 | 2242 (-1) | 2670 | 2664 (-6) |  |
|  | Roc 2 | c | 2293 | 2295 (+2) | 2699 | 2688 (-11) |  |
|  | Plan des Mains | c | 2115 | 2116 (+1) | 2407 | 2406 (-1) |  |
|  | Bruyères 2 | g | 2225 | 2224 (-1) | 2840 | 2830 (-10) |  |
|  | Mont Vallon | g | 2120 | 2115 (-5) | 2914 | 2902 (-12) |  |
|  | Bouquetin | c | 2402 | 2398 (-4) | 2704 | 2693 (-11) |  |
|  | Granges (Les Menuires) | c | 2252 | 2252 (+0) | 2702 | 2693 (-9) |  |
|  | Doron (Les Menuires) | c | 1723 | 1723 (-0) | 2055 | 2055 (+0) | no official altitude: terrain used |
|  | Menuires | c | 1815 | 1816 (+1) | 2084 | 2079 (-5) |  |
|  | Pas du Lac 1 | g | 1689 | 1689 (-0) | 2213 | 2210 (-3) |  |
|  | Pas du Lac 2 | g | 2214 | 2210 (-4) | 2680 | 2677 (-3) |  |
|  | Aiguille du Fruit | c | 1832 | 1831 (-1) | 2243 | 2234 (-9) |  |
|  | Marmottes | c | 2109 | 2110 (+1) | 2659 | 2649 (-10) |  |
|  | Suisses | c | 2090 | 2095 (+5) | 2655 | 2648 (-7) |  |
|  | Vizelle | g | 2078 | 2080 (+2) | 2659 | 2647 (-12) |  |
|  | Chanrossa | c | 2100 | 2107 (+7) | 2530 | 2537 (+7) |  |
|  | Saint-Martin Express | c | 1796 | 1795 (-1) | 2404 | 2392 (-12) |  |
|  | Pionniers | c | 2281 | 2279 (-2) | 2557 | 2549 (-8) |  |
|  | Tania | g | 1350 | 1349 (-1) | 1887 | 1886 (-1) |  |
|  | Dou des Lanches | c | 1865 | 1868 (+3) | 2304 | 2302 (-2) |  |
|  | Sources | s | 1886 | 1891 (+5) | 2093 | 2100 (+7) |  |
|  | Rocher de l'Ombre | s | 1885 | 1891 (+6) | 2084 | 2101 (+17) | top off > 15 m |
|  | Chenus | g | 1760 | 1763 (+3) | 2240 | 2238 (-2) |  |
|  | Tougnète 1 | g | 1446 | 1439 (-7) | 1920 | 1911 (-9) |  |
|  | Rhodos 1 | g | 1448 | 1441 (-7) | 1700 | 1700 (-0) | ride time estimated, no official altitude: terrain used |
|  | Saint-Martin 1 | g | 1427 | 1425 (-2) | 1801 | 1797 (-4) |  |
|  | Caves | s | 1959 | 1959 (-0) | 2016 | 2019 (+3) |  |
|  | Loze | c | 1817 | 1817 (-0) | 2297 | 2297 (+0) | no official altitude: terrain used |
|  | Roc Mugnier | c | 1829 | 1830 (+1) | 2189 | 2182 (-7) |  |
|  | Signal | c | 1880 | 1889 (+9) | 2247 | 2245 (-2) |  |
|  | Biollay | c | 1865 | 1864 (-1) | 2229 | 2221 (-8) |  |
|  | Pralong | c | 1867 | 1869 (+2) | 2226 | 2218 (-8) |  |
|  | Golf | c | 1422 | 1420 (-2) | 1724 | 1716 (-8) |  |
|  | Altiport (Méribel) | c | 1720 | 1721 (+1) | 1994 | 1988 (-6) |  |
|  | Inuits | s | 1746 | 1719 (-27) | 1920 | 1801 (-119) | base off > 15 m, top off > 15 m |
|  | Jardin Alpin | g | 1764 | 1758 (-6) | 1998 | 1990 (-8) |  |
|  | Gros Murger | s | 1340 | 1355 (+15) | 1696 | 1695 (-1) |  |
|  | Roc Merlet | c | 2400 | 2403 (+3) | 2541 | 2540 (-1) |  |
|  | Chapelets | c | 1797 | 1798 (+1) | 2245 | 2241 (-4) |  |
|  | Ariondaz | g | 1595 | 1586 (-9) | 2052 | 2042 (-10) |  |
|  | Croisette | g | 1710 | 1723 (+13) | 1801 | 1805 (+4) |  |
|  | Olympic | c | 1793 | 1790 (-3) | 2292 | 2284 (-8) |  |
|  | Legends | c | 1437 | 1437 (+0) | 2019 | 2010 (-9) |  |
|  | Arpasson | s | 1808 | 1806 (-2) | 2011 | 2008 (-3) |  |
|  | Dent de Burgin | c | 1877 | 1871 (-6) | 2316 | 2311 (-5) |  |
|  | Adret | c | 1585 | 1585 (-0) | 2185 | 2185 (+0) | no official altitude: terrain used |
|  | Saulire 1 | g | 1445 | 1436 (-9) | 2077 | 2066 (-11) |  |
|  | Grangettes | g | 1487 | 1485 (-2) | 1760 | 1754 (-6) |  |
|  | Petite Bosse | s | 1900 | 1888 (-12) | 1976 | 1963 (-13) |  |
|  | Plantrey | c | 1690 | 1688 (-2) | 2188 | 2183 (-5) |  |
|  | Tovets | c | 1458 | 1477 (+19) | 1712 | 1726 (+14) | base off > 15 m |
|  | Stade (Les Menuires) | s | 1851 | 1856 (+5) | 2231 | 2227 (-4) |  |
|  | Plan de l'Eau | c | 1825 | 1818 (-7) | 2515 | 2512 (-3) |  |
|  | Morel | c | 1538 | 1537 (-1) | 1740 | 1743 (+3) |  |
|  | Stade Tania | s | 1684 | 1684 (+0) | 1868 | 1864 (-4) |  |
|  | Roc de Tougne | c | 2145 | 2143 (-2) | 2546 | 2541 (-5) |  |
|  | Tougnète 2 | c | 1919 | 1919 (-0) | 2400 | 2400 (+0) | no official altitude: terrain used |
|  | Olympe 2 | g | 1112 | 1114 (+2) | 1319 | 1319 (-0) | no official altitude: terrain used |
|  | Sunny Express | c | 1879 | 1876 (-3) | 2520 | 2510 (-10) |  |
|  | Reberty | c | 1731 | 1729 (-2) | 1882 | 1874 (-8) |  |
|  | Granges (Moriond) | s | 1720 | 1726 (+6) | 1925 | 1928 (+3) |  |
|  | Teppes | s | 2251 | 2251 (+0) | 2539 | 2539 (-0) | no official altitude: terrain used |
|  | Mûres Rouges | c | 1888 | 1907 (+19) | 2110 | 2122 (+12) | base off > 15 m |
|  | Preyerand | g | 1755 | 1755 (-0) | 1820 | 1820 (+0) | no official altitude: terrain used |
|  | Aigle | s | 1681 | 1686 (+5) | 1801 | 1808 (+7) |  |
|  | Village | s | 1389 | 1389 (-0) | 1444 | 1440 (-4) |  |
|  | Saulire | g | 2077 | 2072 (-5) | 2698 | 2691 (-7) |  |
|  | Verdons | g | 1784 | 1758 (-26) | 2100 | 2075 (-25) | base off > 15 m, top off > 15 m |
|  | Chalets | g | 1677 | 1674 (-3) | 1785 | 1781 (-4) |  |
|  | Loze B | s | 1771 | 1771 (-0) | 2185 | 2185 (-0) | no official altitude: terrain used |
|  | Epicéa | s | 1698 | 1691 (-7) | 1864 | 1877 (+13) |  |
|  | Côtes | s | 1675 | 1658 (-17) | 1731 | 1714 (-17) | base off > 15 m, top off > 15 m |
|  | Etoiles | s | 1828 | 1835 (+7) | 1869 | 1869 (+0) |  |
|  | Fontany | s | 1719 | 1720 (+1) | 1726 | 1724 (-2) |  |
|  | Jardin d'Enfants | s | 1824 | 1824 (-0) | 1851 | 1851 (-0) | no official altitude: terrain used |
|  | Stade (Méribel) | s | 1437 | 1438 (+1) | 1642 | 1646 (+4) |  |
|  | Pyramides 1 | s | 2150 | 2155 (+5) | 2403 | 2400 (-3) |  |
|  | Pyramides 2 | s | 2151 | 2156 (+5) | 2403 | 2400 (-3) |  |
|  | Altiport (Courchevel) | s | 1870 | 1871 (+1) | 1982 | 1983 (+1) |  |
|  | Ferme | s | 1861 | 1871 (+10) | 1917 | 1927 (+10) |  |
|  | Mickey | s | 1600 | 1595 (-5) | 1633 | 1618 (-15) | top off > 15 m |
|  | Belvédère | s | 1593 | 1595 (+2) | 1771 | 1771 (-0) |  |
|  | Cospillot | s | 1759 | 1752 (-7) | 1866 | 1867 (+1) |  |
|  | Roys | s | 1505 | 1479 (-26) | 1557 | 1528 (-29) | base off > 15 m, top off > 15 m |
|  | Bellecôte | s | 1790 | 1777 (-13) | 1961 | 1935 (-26) | top off > 15 m |
|  | Côte Brune | g | 2307 | 2300 (-7) | 2840 | 2833 (-7) |  |
|  | Thorens | g | 2789 | 2789 (+0) | 3001 | 2990 (-11) |  |
|  | Saulire 2 | g | 2071 | 2066 (-5) | 2701 | 2694 (-7) |  |
|  | Loze A | s | 1771 | 1771 (-0) | 2184 | 2184 (+0) | no official altitude: terrain used |
|  | Bouc Blanc | c | 1678 | 1676 (-2) | 2231 | 2220 (-11) |  |
|  | Petit Moriond | g | 1599 | 1589 (-10) | 1646 | 1639 (-7) |  |
|  | Plattières | g | 1694 | 1692 (-2) | 2427 | 2419 (-8) |  |
|  | Combes | c | 1687 | 1687 (+0) | 2169 | 2158 (-11) |  |
|  | Forêt | c | 1259 | 1265 (+6) | 1902 | 1900 (-2) |  |
|  | Bettex | c | 1568 | 1566 (-2) | 1942 | 1935 (-7) |  |
|  | Arolles | s | 1763 | 1769 (+6) | 1791 | 1789 (-2) |  |
|  | Lac Blanc | c | 2287 | 2285 (-2) | 2767 | 2757 (-10) |  |
|  | Cherferie | c | 1953 | 1953 (+0) | 2267 | 2258 (-9) |  |
|  | Péclet | g | 2241 | 2242 (+1) | 2945 | 2927 (-18) | top off > 15 m |
|  | Grandes Combes | c | 1502 | 1507 (+5) | 1682 | 1676 (-6) |  |
|  | Praz | g | 1261 | 1261 (+0) | 1739 | 1733 (-6) |  |
|  | Orelle Caron | g | 2357 | 2350 (-7) | 3177 | 3165 (-12) |  |
|  | Pointe de la Masse | g | 1732 | 1732 (-0) | 2783 | 2774 (-9) |  |
|  | Télécabine d'Orelle | g | 890 | 885 (-5) | 2352 | 2347 (-5) |  |
|  | Rhodos 2 | g | 1700 | 1700 (-0) | 1912 | 1905 (-7) | ride time estimated, no official altitude: terrain used |
|  | Bruyères 1 | g | 1830 | 1827 (-3) | 2228 | 2224 (-4) |  |
|  | Olympe 1 | g | 612 | 621 (+9) | 1112 | 1114 (+2) |  |
|  | Olympe 3 | g | 1319 | 1319 (-0) | 1442 | 1441 (-1) | no official altitude: terrain used |
|  | Face Nord | g | 2681 | 2678 (-3) | 3000 | 2988 (-12) |  |
|  | Deux Lacs | g | 2193 | 2191 (-2) | 2512 | 2510 (-2) |  |

Missing from OSM (not drawn): Balou, Golf 1850 n°1, Golf 1850 n°2, Grizzly, Mine, Mon Tania, Némo, Olaf, Ours Brun, Sheriff, Tapis du Praz, Télécorde du Lac Bleu, Châtelet, Combes 2, Doron (Mottaret), Loupiot, Ourson, Table Verte, Biolley 1, Biolley 2, Bruyères, Pelvoux, Plans, Preyerand (tapis), Reberty (tapis), Campagnols, Castor Pollux, Musaraigne, Tapis des Marmottons

### Runs

- 1148 OSM run ways in the box; 1089 kept as run pieces (59 removed as phantoms or duplicates).
- 316 of 364 current official runs matched to OSM; 48 missing from OSM: Jardin d'enfants Tania (La Tania), Kodiak Area (Courchevel), Moriond (Courchevel), Slalom Park (Courchevel), Stade Croisette (Courchevel), Stade Emile Allais (Courchevel), Stade Moriond (Courchevel), Stade Tania (La Tania), Stade Village (Courchevel), Traversée (Courchevel), Village des Enfants (Courchevel), Vizelle-Combe (Courchevel), Zen Ferme (Courchevel), Zen Mickey (Courchevel), Zen Practice (Courchevel), Zen Pralong (Courchevel), Zen Praz (Courchevel), Zen Tania G2 (La Tania), Bourbon (Méribel), Chamois - 1 (Méribel), Chardonneret Bleue (Méribel), Funny Run - Bump'N'Jump (Méribel), Lac de la Chambre Bleue (Méribel), Mauduit - 1 (Méribel), Mauduit - 2 (Méribel), Ourson (Méribel), Sapins (Méribel), Slalom World Champion (Méribel), Stade Corbey (Méribel), Tara (Méribel), Yéti Park (Méribel), Alpage Bas (Les Menuires), Bd du Mollard (Saint-Martin-de-Belleville), Bettex Bas (Les Menuires), Gros Tougne Bas (Les Menuires), Léo Lacroix Bas (Les Menuires), Pâturages Bas (Les Menuires), Pelvoux (Les Menuires), Preyerand Bas (Les Menuires), Stade des Combes (Les Menuires), Stade de slalom (Les Menuires), Violette Bas (Les Menuires), Accès Chasse (Les Menuires), Accès balcons (Val Thorens), Combe de Péclet (Val Thorens), Espace Débutant (Val Thorens), Fond Bas (Val Thorens), Stade Chloé Trespeuch (Val Thorens).
- Named OSM runs not on the official list (kept with OSM colour): BK Park, Boardercross, Boulevard Boismint, Boulevard des Coqs, Boulevard du Hameau, Boulevard du Lac, Carabosse, Chemin Facile, Chemin Vizelle-Combe Saulire, Chemin Vizelle-Combe de la Saulire, Combes, Courchevel Aventure, Creux Noirs, Family Park, Forêt-Dou, Friendly Natural Park, Fun Park, Fun Slope, Grangettes, Jardin d'Enfants 1850, Jockeys, Linotte, Lou, Loze Ouest, Marmottons, Moon Wild, Néves, Open Park, Piou Piou, Pixel Area, Plan du Bouquet, Plan-Bouchet, Roys, Sainte-Agathe, Skicross Jean-Fred Chapuis, Snake Park, Stade Courchevel 1850, Stade Epicea, Triton, Trolles, Troïka, Turcs, VT Park.
- Piste length on the map by kind: B 244.4 km, G 70.5 km, K 46.3 km, P 11.3 km, R 161.6 km, U 0.4 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Eclipse | Courchevel | 3300 | 2915 | -11.7% | 2914 | 970 | 868 | -10.5% | — | 2228–1360 | outside 5% |
| Combe du Vallon | Méribel | 3382 | 3213 | -5.0% | 3053 | 1000 | 957 | -4.3% | 2952–None | 2896–1939 | within 5% |
| Couloir Tournier Vertical Xperience | Méribel | 530 | 715 | +35.0% | 630 | 208 | 315 | +51.5% | — | 2685–2370 | outside 5% |
| Combe de Rosaël | Orelle | 2000 | 1439 | -28.1% | 1352 | 500 | 459 | -8.1% | 3200–None | 3103–2643 | outside 5% |
| Rocher Noir | Les Menuires | 1400 | 1463 | +4.5% | 1366 | 500 | 502 | +0.5% | — | 2163–1660 | within 5% |
| Masse | Les Menuires | 800 | 736 | -8.0% | 689 | 300 | 245 | -18.2% | — | 2777–2531 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Le Bel Air | 2036 | 2039 |
| Ferme-Auberge de l'Ariondaz | 2015 | 2025 |
| La Casserole | 1883 | 1883 |
| La Cabane de Sul'Lys | 1826 | 1825 |
| La Cave des Creux | 2112 | 2111 |
| Le Cap Horn | 2029 | 2037 |
| Mille Sabords | 2035 | 2040 |
| La Pause Zen | 1864 | 1866 |
| Le Panoramic | 2662 | 2677 |
| Il Rifugio | 2067 | 2077 |
| La Cabane des Skieurs | 2067 | 2076 |
| Les Verdons | 2068 | 2079 |
| Baïes Courchevel | 1872 | 1870 |
| Le Chalet de Pierres | 1859 | 1854 |
| INEOS Club House restaurant | 1790 | 1795 |
| La Soucoupe | 2174 | 2182 |
| Bagatelle Courchevel | 2250 | 2233 |
| Le 1928 | 2304 | 2302 |
| Le Bouc Blanc | 1868 | 1874 |
| Chalet du lac de la Rosière | 1541 | 1541 |
| La Folie Douce Méribel-Courchevel | 2100 | 2045 |
| Le Rond Point | 1638 | 1638 |
| Le Monchu Méribel | 1750 | 1776 |
| L'Adray Télébar | 1596 | 1601 |
| Cookie's Club | 1596 | 1601 |
| Crêperie 2 du Doron | 1525 | 1526 |
| Le Blanchot | 1686 | 1686 |
| Le Clos Bernard | 1714 | 1711 |
| Les Pierres Plates | 2672 | 2677 |
| Tipi Méribel | 1964 | 1973 |
| La Buvette de Tuéda | 1715 | 1711 |
| Le Plan des Mains | 2117 | 2121 |
| La Sittelle | 2028 | 2026 |
| Chalet Tonia | 2146 | 2149 |
| L'Arpasson | 1914 | 1918 |
| Maya Altitude | 2300 | 2334 |
| La Table de la Traye | 1643 | 1644 |
| La Folie Douce Val Thorens | 2555 | 2563 |
| Les Chalets du Thorens | 2361 | 2366 |
| 360 Bar | 2357 | 2363 |
| Chalet de la Marine | 2500 | 2483 |
| Chalet des 2 Lacs | 2445 | 2443 |
| Chalet de la Moutière | 2482 | 2485 |
| Chalet Le Caribou | 2677 | 2685 |
| Les Aiguilles de Péclet | 2938 | 2938 |
| Caron 3200 | 3186 | 3164 |
| Chalet de Caron | 2090 | 2097 |
| Chalet des 2 Ours | 2195 | 2200 |
| Chalet Chinal Donat | 2364 | 2360 |
| Chez Pépé Nicolas | 1907 | 1907 |
| Le Mont de la Chambre | 2822 | 2830 |
| L'Alpage | 2447 | 2459 |
| L'Antigel | 2221 | 2224 |
| Chalet du Sunny | 2395 | 2395 |
| Le France (Chez Alfred) | 2034 | 2042 |
| Roc Seven | 2300 | 2315 |
| Le 2800 | 2800 | 2781 |
| Le Chalet de la Masse | 1808 | 1818 |
| Le Setor | 1775 | 1773 |
| Refuge du Lac du Lou | 2035 | 2050 |
| Le Grand Lac | 2250 | 2246 |
| Le Corbeleys | 1795 | 1800 |
| L'Eskis | 1799 | 1797 |
| Refuge du Trait d'Union | 1725 | 1723 |
| La Loy | 1618 | 1623 |
| Le Bouche à Oreille | 2704 | 2693 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Courchevel 1850 | 745 | 126 | 8 | 45.402, 6.625, 45.421, 6.641 |
| Courchevel Moriond (1650) | 308 | 130 | 11 | 45.4135, 6.646, 45.42, 6.657 |
| Courchevel Village (1550) | 206 | 29 | 1 | 45.42, 6.637, 45.426, 6.6475 |
| Courchevel Le Praz (1300) | 340 | 79 | 9 | 45.4295, 6.6165, 45.4345, 6.625 |
| La Tania | 237 | 71 | 4 | 45.43, 6.5925, 45.4335, 6.599 |
| Méribel | 698 | 320 | 53 | 45.389, 6.561, 45.4065, 6.581 |
| Méribel-Mottaret | 63 | 77 | 24 | 45.3695, 6.5765, 45.377, 6.585 |
| Méribel Village | 127 | 59 | 2 | 45.4135, 6.561, 45.4185, 6.569 |
| Brides-les-Bains | 184 | 114 | 13 | 45.4495, 6.562, 45.4545, 6.571 |
| Saint-Martin-de-Belleville | 590 | 162 | 31 | 45.374, 6.5, 45.382, 6.509 |
| Les Menuires | 621 | 344 | 101 | 45.311, 6.532, 45.3285, 6.556 |
| Val Thorens | 325 | 211 | 14 | 45.2925, 6.56, 45.302, 6.588 |
| Orelle (Francoz) | 180 | 68 | 9 | 45.2065, 6.5435, 45.209, 6.549 |

### Transport links

105 bus and 42 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 434,992 |
| hm.txt | 540,000 |
| osm_towns.json | 962,625 |
| spots.json | 29,917 |
| roads.json | 99,675 |
| patches.json | 5,113 |
| runs_official.json | 1,311 |
| lifts_official.json | 47,285 |
| forest.txt | 270,000 |

### Mismatch log

- **hut / altitude** (2)
  - La Folie Douce Méribel-Courchevel: published 2100 m, terrain 2045 m at its position
  - Maya Altitude: published 2300 m, terrain 2334 m at its position
- **hut / not-placed** (1)
  - Les Roches Blanches: no fixed position (map: false or no lat/lon), left off the map
- **lift / altitude-from-terrain** (13)
  - Doron (Les Menuires): no official base/top altitude, terrain heights used
  - Rhodos 1: no official base/top altitude, terrain heights used
  - Loze: no official base/top altitude, terrain heights used
  - Adret: no official base/top altitude, terrain heights used
  - Tougnète 2: no official base/top altitude, terrain heights used
  - Olympe 2: no official base/top altitude, terrain heights used
  - Teppes: no official base/top altitude, terrain heights used
  - Preyerand: no official base/top altitude, terrain heights used
  - Loze B: no official base/top altitude, terrain heights used
  - Jardin d'Enfants: no official base/top altitude, terrain heights used
  - Loze A: no official base/top altitude, terrain heights used
  - Rhodos 2: no official base/top altitude, terrain heights used
  - Olympe 3: no official base/top altitude, terrain heights used
- **lift / duplicate** (1)
  - OSM 321230486 is a second way for official lift Plateau: left out
- **lift / missing-from-osm** (29)
  - official lift Balou has no OSM line: not drawn
  - official lift Golf 1850 n°1 has no OSM line: not drawn
  - official lift Golf 1850 n°2 has no OSM line: not drawn
  - official lift Grizzly has no OSM line: not drawn
  - official lift Mine has no OSM line: not drawn
  - official lift Mon Tania has no OSM line: not drawn
  - official lift Némo has no OSM line: not drawn
  - official lift Olaf has no OSM line: not drawn
  - official lift Ours Brun has no OSM line: not drawn
  - official lift Sheriff has no OSM line: not drawn
  - official lift Tapis du Praz has no OSM line: not drawn
  - official lift Télécorde du Lac Bleu has no OSM line: not drawn
  - official lift Châtelet has no OSM line: not drawn
  - official lift Combes 2 has no OSM line: not drawn
  - official lift Doron (Mottaret) has no OSM line: not drawn
  - official lift Loupiot has no OSM line: not drawn
  - official lift Ourson has no OSM line: not drawn
  - official lift Table Verte has no OSM line: not drawn
  - official lift Biolley 1 has no OSM line: not drawn
  - official lift Biolley 2 has no OSM line: not drawn
  - official lift Bruyères has no OSM line: not drawn
  - official lift Pelvoux has no OSM line: not drawn
  - official lift Plans has no OSM line: not drawn
  - official lift Preyerand (tapis) has no OSM line: not drawn
  - official lift Reberty (tapis) has no OSM line: not drawn
  - official lift Campagnols has no OSM line: not drawn
  - official lift Castor Pollux has no OSM line: not drawn
  - official lift Musaraigne has no OSM line: not drawn
  - official lift Tapis des Marmottons has no OSM line: not drawn
- **lift / osm-not-official** (6)
  - OSM 102212536 rope_tow '' not in the official list: left out
  - OSM 216220204 cable_car 'Super-Bissorte' not in the official list: left out
  - OSM 267582585 platter 'Piou Piou' not in the official list: left out
  - OSM 329041282 rope_tow 'Télécorde' not in the official list: left out
  - OSM 473347179 platter '' not in the official list: left out
  - OSM 1030749604 rope_tow '' not in the official list: left out
- **lift / skipped** (31)
  - OSM 28242947 magic_carpet Castor Pollux (magic carpet: not drawn)
  - OSM 98031316 magic_carpet  (magic carpet: not drawn)
  - OSM 98939351 magic_carpet Plans (magic carpet: not drawn)
  - OSM 99075748 magic_carpet Musaraigne (magic carpet: not drawn)
  - OSM 99075769 magic_carpet Campagnols (magic carpet: not drawn)
  - OSM 100063942 magic_carpet  (magic carpet: not drawn)
  - OSM 102024136 magic_carpet Doron (magic carpet: not drawn)
  - OSM 103060905 magic_carpet  (magic carpet: not drawn)
  - OSM 103077907 magic_carpet  (magic carpet: not drawn)
  - OSM 107706611 magic_carpet Preyerand (magic carpet: not drawn)
  - OSM 614815758 magic_carpet Table verte (magic carpet: not drawn)
  - OSM 655035712 magic_carpet  (magic carpet: not drawn)
  - OSM 655035713 magic_carpet  (magic carpet: not drawn)
  - OSM 655035714 magic_carpet  (magic carpet: not drawn)
  - OSM 655035758 magic_carpet  (magic carpet: not drawn)
  - OSM 763936849 magic_carpet Bruyères (magic carpet: not drawn)
  - OSM 763936932 magic_carpet Reberty (magic carpet: not drawn)
  - OSM 763937301 magic_carpet Pelvoux (magic carpet: not drawn)
  - OSM 987049257 magic_carpet Biolley 2 (magic carpet: not drawn)
  - OSM 987049258 magic_carpet Biolley 1 (magic carpet: not drawn)
  - OSM 1028640559 magic_carpet  (magic carpet: not drawn)
  - OSM 1049443522 magic_carpet  (magic carpet: not drawn)
  - OSM 1049443523 magic_carpet Ours Brun (magic carpet: not drawn)
  - OSM 1062266198 magic_carpet  (magic carpet: not drawn)
  - OSM 1155842773 magic_carpet  (magic carpet: not drawn)
  - OSM 1155842774 magic_carpet  (magic carpet: not drawn)
  - OSM 1168275374 magic_carpet TPS VCS (magic carpet: not drawn)
  - OSM 1315599743 magic_carpet  (magic carpet: not drawn)
  - OSM 1349553275 magic_carpet Marmottons (magic carpet: not drawn)
  - OSM 1437086012 magic_carpet  (magic carpet: not drawn)
  - OSM 1512540587 magic_carpet  (magic carpet: not drawn)
- **run / area** (3)
  - OSM 102039008 'Creux' sits by a Méribel lift; official sub-area Courchevel used
  - OSM 1223280306 'Combe de la Saulire' sits by a Méribel lift; official sub-area Courchevel used
  - OSM 1352524881 'Creux' sits by a Méribel lift; official sub-area Courchevel used
- **run / colour** (35)
  - Lac de la Chambre Rouge: OSM B, official R (OSM 23454947)
  - Allée: OSM B, official R (OSM 31091705)
  - Tovets: OSM B, official R (OSM 47828906)
  - Les Pylônes: OSM U, official K (OSM 47906482)
  - Les Pylônes: OSM U, official K (OSM 47906483)
  - Tetras: OSM U, official K (OSM 103032418)
  - Bouc Blanc: OSM U, official R (OSM 103068264)
  - Arolle: OSM U, official K (OSM 103079567)
  - Léo Lacroix Haut: OSM U, official K (OSM 104713812)
  - Léo Lacroix Haut: OSM U, official K (OSM 104714408)
  - Plan du Lac: OSM R, official B (OSM 107088236)
  - Chardonneret Rouge: OSM B, official R (OSM 107168655)
  - Pralong: OSM G, official B (OSM 107477698)
  - Cascades: OSM U, official K (OSM 108031868)
  - Grand Couloir: OSM U, official K (OSM 207779994)
  - Couloir Tournier Vertical Xperience: OSM U, official K (OSM 262869485)
  - Accès UCPA: OSM G, official B (OSM 329967630)
  - Liberty Ride Riondaz: OSM U, official K (OSM 563720081)
  - Armoise: OSM U, official K (OSM 654449476)
  - Alpage Haut: OSM B, official R (OSM 734896960)
  - Liberty Ride Masse: OSM U, official K (OSM 762971678)
  - Ours: OSM R, official B (OSM 1032625967)
  - Ibex: OSM U, official K (OSM 1136926871)
  - Pralong: OSM G, official B (OSM 1170369931)
  - Tovets: OSM B, official R (OSM 1222741169)
  - Chardonneret Rouge: OSM B, official R (OSM 1435609115)
  - Chardonneret Rouge: OSM B, official R (OSM 1435609116)
  - Chardonneret Rouge: OSM B, official R (OSM 1435609117)
  - Chardonneret Rouge: OSM B, official R (OSM 1435609118)
  - Chardonneret Rouge: OSM B, official R (OSM 1435609119)
  - Pralinette: OSM B, official G (OSM 1441836168)
  - Speedy Run - Bump'N'Jump: OSM B, official R (OSM 1470060201)
  - Bumpy Run - Bump'N'Jump: OSM B, official G (OSM 1470060202)
  - Arolle: OSM U, official K (OSM 1550497832)
  - Marielle Goitschel: OSM U, official K (OSM 1550500667)
- **run / missing-from-osm** (48)
  - La Tania  Jardin d'enfants Tania (green): on the official list, not in OSM
  - Courchevel  Kodiak Area (green): on the official list, not in OSM
  - Courchevel  Moriond (green): on the official list, not in OSM
  - Courchevel  Slalom Park (red): on the official list, not in OSM
  - Courchevel  Stade Croisette (red): on the official list, not in OSM
  - Courchevel  Stade Emile Allais (red): on the official list, not in OSM
  - Courchevel  Stade Moriond (red): on the official list, not in OSM
  - La Tania  Stade Tania (red): on the official list, not in OSM
  - Courchevel  Stade Village (red): on the official list, not in OSM
  - Courchevel  Traversée (green): on the official list, not in OSM
  - Courchevel  Village des Enfants (green): on the official list, not in OSM
  - Courchevel  Vizelle-Combe (red): on the official list, not in OSM
  - Courchevel  Zen Ferme (green): on the official list, not in OSM
  - Courchevel  Zen Mickey (green): on the official list, not in OSM
  - Courchevel  Zen Practice (green): on the official list, not in OSM
  - Courchevel  Zen Pralong (green): on the official list, not in OSM
  - Courchevel  Zen Praz (green): on the official list, not in OSM
  - La Tania  Zen Tania G2 (green): on the official list, not in OSM
  - Méribel  Bourbon (blue): on the official list, not in OSM
  - Méribel  Chamois - 1 (red): on the official list, not in OSM
  - Méribel  Chardonneret Bleue (blue): on the official list, not in OSM
  - Méribel  Funny Run - Bump'N'Jump (green): on the official list, not in OSM
  - Méribel  Lac de la Chambre Bleue (blue): on the official list, not in OSM
  - Méribel  Mauduit - 1 (red): on the official list, not in OSM
  - Méribel  Mauduit - 2 (red): on the official list, not in OSM
  - Méribel  Ourson (green): on the official list, not in OSM
  - Méribel  Sapins (green): on the official list, not in OSM
  - Méribel  Slalom World Champion (green): on the official list, not in OSM
  - Méribel  Stade Corbey (black): on the official list, not in OSM
  - Méribel  Tara (blue): on the official list, not in OSM
  - Méribel  Yéti Park (green): on the official list, not in OSM
  - Les Menuires  Alpage Bas (red): on the official list, not in OSM
  - Saint-Martin-de-Belleville  Bd du Mollard (blue): on the official list, not in OSM
  - Les Menuires  Bettex Bas (blue): on the official list, not in OSM
  - Les Menuires  Gros Tougne Bas (blue): on the official list, not in OSM
  - Les Menuires  Léo Lacroix Bas (black): on the official list, not in OSM
  - Les Menuires  Pâturages Bas (blue): on the official list, not in OSM
  - Les Menuires  Pelvoux (green): on the official list, not in OSM
  - Les Menuires  Preyerand Bas (blue): on the official list, not in OSM
  - Les Menuires  Stade des Combes (red): on the official list, not in OSM
  - Les Menuires  Stade de slalom (red): on the official list, not in OSM
  - Les Menuires  Violette Bas (green): on the official list, not in OSM
  - Les Menuires  Accès Chasse (red): on the official list, not in OSM
  - Val Thorens  Accès balcons (red): on the official list, not in OSM
  - Val Thorens  Combe de Péclet (red): on the official list, not in OSM
  - Val Thorens  Espace Débutant (green): on the official list, not in OSM
  - Val Thorens  Fond Bas (blue): on the official list, not in OSM
  - Val Thorens  Stade Chloé Trespeuch (red): on the official list, not in OSM
- **run / osm-not-official** (67)
  - OSM 29454310 'Trolles' (R, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 30647502 'Turcs' (K, Courchevel) is not on the official list: kept with OSM colour
  - OSM 37570106 'Linotte' (B, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 45184565 'Boardercross' (P, Méribel) is not on the official list: kept with OSM colour
  - OSM 47370329 'Le Lac de Lou par la Masse' (U, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 47371318 'Pixel Area' (P, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 48415178 'BK Park' (B, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 53784875 'Roches Grises' (U, Méribel) is not on the official list: kept with OSM colour
  - OSM 53785119 'Boulevard du Lac' (B, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 93072085 'Creux Noirs' (R, Méribel) is not on the official list: kept with OSM colour
  - OSM 93614081 'Sainte-Agathe' (B, Courchevel) is not on the official list: kept with OSM colour
  - OSM 93760509 'BK Park' (P, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 93760512 'BK Park' (B, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 98820124 'VT Park' (P, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 100063933 'BK Park' (P, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 102039017 'Family Park' (P, Courchevel) is not on the official list: kept with OSM colour
  - OSM 103007733 'Stade Epicea' (R, Courchevel) is not on the official list: kept with OSM colour
  - OSM 103030214 'Chemin Vizelle-Combe de la Saulire' (R, Courchevel) is not on the official list: kept with OSM colour
  - OSM 103063658 'Troïka' (B, La Tania) is not on the official list: kept with OSM colour
  - OSM 104703252 'Boulevard Boismint' (R, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 104703259 'Boulevard Boismint' (R, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 104717496 'Plan du Bouquet' (B, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 105208870 'Boulevard du Hameau' (G, Méribel) is not on the official list: kept with OSM colour
  - OSM 107097505 'Marmottons' (R, Courchevel) is not on the official list: kept with OSM colour
  - OSM 108020398 'Combes' (R, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 108944478 'Chemin Vizelle-Combe Saulire' (R, Courchevel) is not on the official list: kept with OSM colour
  - OSM 141822071 'Grangettes' (B, Courchevel) is not on the official list: kept with OSM colour
  - OSM 141822395 'Roys' (B, Courchevel) is not on the official list: kept with OSM colour
  - OSM 220924377 'Loze Ouest' (G, Courchevel) is not on the official list: kept with OSM colour
  - OSM 254376558 'Couloir « Émile Allais »' (U, Courchevel) is not on the official list: kept with OSM colour
  - OSM 254376571 'Couloir « Sous le téléphérique »' (U, Courchevel) is not on the official list: kept with OSM colour
  - OSM 267582600 'Piou Piou' (G, Méribel) is not on the official list: kept with OSM colour
  - OSM 267582602 'Snake Park' (P, Courchevel) is not on the official list: kept with OSM colour
  - OSM 269999509 'Courchevel Aventure' (P, Courchevel) is not on the official list: kept with OSM colour
  - OSM 269999512 'Fun Park' (P, Courchevel) is not on the official list: kept with OSM colour
  - OSM 269999536 'Snake Park' (P, Courchevel) is not on the official list: kept with OSM colour
  - OSM 269999540 'Stade Courchevel 1850' (K, Courchevel) is not on the official list: kept with OSM colour
  - OSM 329041287 'Jardin d'Enfants 1850' (G, Courchevel) is not on the official list: kept with OSM colour
  - OSM 329041289 'Jardin d'Enfants 1850' (G, Courchevel) is not on the official list: kept with OSM colour
  - OSM 330430165 'Bouchet - Lory' (U, Orelle) is not on the official list: kept with OSM colour
  - OSM 339992974 'Triton' (K, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 339992982 'Itinéraire du Mont Vallon' (U, Méribel) is not on the official list: kept with OSM colour
  - OSM 397808191 'Boulevard des Coqs' (R, Méribel) is not on the official list: kept with OSM colour
  - OSM 474023491 'Le Lac de Lou par la Masse' (U, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 685013349 'Couloir des Belges' (U, Courchevel) is not on the official list: kept with OSM colour
  - OSM 729236076 'Boulevard Boismint' (R, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 762971674 'Friendly Natural Park' (B, Les Menuires) is not on the official list: kept with OSM colour
  - OSM 976774023 'Chemin Facile' (R, Courchevel) is not on the official list: kept with OSM colour
  - OSM 1137348805 'Skicross Jean-Fred Chapuis' (R, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 1158270521 'Jockeys' (K, Courchevel) is not on the official list: kept with OSM colour
  - OSM 1210651921 'Néves' (R, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 1222284607 'Plan-Bouchet' (G, Orelle) is not on the official list: kept with OSM colour
  - OSM 1240400962 'Moon Wild' (G, Méribel) is not on the official list: kept with OSM colour
  - OSM 1344844477 'Boulevard du Hameau' (G, Méribel) is not on the official list: kept with OSM colour
  - OSM 1364010194 'Plan-Bouchet' (G, Orelle) is not on the official list: kept with OSM colour
  - OSM 1364010195 'Plan-Bouchet' (G, Orelle) is not on the official list: kept with OSM colour
  - OSM 1373159991 'Caron-Lac du Lou' (U, Orelle) is not on the official list: kept with OSM colour
  - OSM 1434857722 'Open Park' (P, Méribel) is not on the official list: kept with OSM colour
  - OSM 1435092771 'Boardercross' (B, Méribel) is not on the official list: kept with OSM colour
  - OSM 1437091613 'Carabosse' (P, Courchevel) is not on the official list: kept with OSM colour
  - OSM 1442558422 'Lou' (B, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 1451292719 'Boardercross' (B, Orelle) is not on the official list: kept with OSM colour
  - OSM 1462897037 'Forêt-Dou' (R, Courchevel) is not on the official list: kept with OSM colour
  - OSM 1463415343 'Boulevard Boismint' (R, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 1463898592 'Fun Slope' (B, Val Thorens) is not on the official list: kept with OSM colour
  - OSM 1494322138 'Chemin Facile' (R, Courchevel) is not on the official list: kept with OSM colour
  - OSM 1550497830 'Chandon' (R, Brides-les-Bains) is not on the official list: kept with OSM colour
- **run / removed** (59)
  - OSM 47370329 'Le Lac de Lou par la Masse' 928 m: off-piste line in OSM (freeride, backcountry), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 53784875 'Roches Grises' 813 m: off-piste line in OSM (intermediate, backcountry), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 254376558 'Couloir « Émile Allais »' 314 m: off-piste line in OSM (freeride, backcountry), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 254376571 'Couloir « Sous le téléphérique »' 273 m: off-piste line in OSM (freeride, backcountry), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 267582591 '' 607 m: off-piste line in OSM (freeride, unnamed), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 328867566 '' 350 m: off-piste line in OSM (freeride, unnamed), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 330430165 'Bouchet - Lory' 1613 m: off-piste line in OSM (freeride, backcountry), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 339992982 'Itinéraire du Mont Vallon' 1517 m: off-piste line in OSM (freeride), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 474023491 'Le Lac de Lou par la Masse' 3460 m: off-piste line in OSM (freeride, backcountry), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 565825437 '' 1034 m: off-piste line in OSM (freeride, backcountry, unnamed), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 565826878 '' 951 m: off-piste line in OSM (freeride, backcountry, unnamed), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 685013349 'Couloir des Belges' 255 m: off-piste line in OSM (freeride), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 1059067756 '' 378 m: off-piste line in OSM (freeride, backcountry, unnamed), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 1373159991 'Caron-Lac du Lou' 4945 m: off-piste line in OSM (freeride, backcountry), not on the lift companies' 2026/27 run lists: not marked or secured, so not drawn as a ski route or routed
  - OSM 1550497830 'Chandon' 230 m: short OSM piste above Les Allues (no lift, not on the Méribel run list); it would show as a run of Brides-les-Bains, which has no pistes
  - OSM 269999539 '' 9 m: duplicate of OSM 103164607 'Loze Est'
  - OSM 330285948 '' 7 m: duplicate of OSM 107201705 'Tétras'
  - OSM 93072074 '' 11 m: duplicate of OSM 24815742 'Tête Ronde'
  - OSM 107875507 '' 18 m: duplicate of OSM 107875491 'Dou du Midi'
  - OSM 108944484 '' 14 m: duplicate of OSM 269999544 'Jardin Alpin'
  - OSM 107110297 '' 15 m: duplicate of OSM 107110269 'Pyramides'
  - OSM 93614087 '' 12 m: duplicate of OSM 107110269 'Pyramides'
  - OSM 107110265 '' 11 m: duplicate of OSM 107110269 'Pyramides'
  - OSM 1353238552 '' 8 m: duplicate of OSM 107110269 'Pyramides'
  - OSM 107619734 '' 11 m: duplicate of OSM 29458904 'Petite Bosse'
  - OSM 1435647508 '' 9 m: duplicate of OSM 30270657 'Niverolle'
  - OSM 102212539 '' 12 m: duplicate of OSM 103076321 'Forêt'
  - OSM 1441618188 '' 15 m: duplicate of OSM 269999510 'Belvédère'
  - OSM 1441618189 '' 9 m: duplicate of OSM 269999510 'Belvédère'
  - OSM 1472007462 '' 12 m: duplicate of OSM 142814386 'Asters'
  - OSM 384843564 '' 17 m: duplicate of OSM 27587011 'Plateau'
  - OSM 267289228 '' 12 m: duplicate of OSM 46721338 'Boyes'
  - OSM 329967629 'Access UCPA' 5 m: duplicate of OSM 329967630 'Accès UCPA'
  - OSM 92079038 '' 37 m: duplicate of OSM 99075771 'Lagopède'
  - OSM 92079024 '' 15 m: duplicate of OSM 99075771 'Lagopède'
  - OSM 107706610 'Bettex' 9 m: duplicate of OSM 107706609 'Bettex Haut'
  - OSM 1463971312 '2 Combes' 7 m: duplicate of OSM 107194914 ''
  - OSM 1052527018 'Boulevard Rosaël' 9 m: duplicate of OSM 1013509788 'Bd Rosaël'
  - OSM 762552672 '' 10 m: duplicate of OSM 1441836167 ''
  - OSM 1047435458 'Bouc Blanc' 6 m: duplicate of OSM 103060523 ''
  - OSM 267289227 '' 48 m: duplicate of OSM 200982659 ''
  - OSM 1352935099 '' 12 m: duplicate of OSM 107175851 'Campagnols'
  - OSM 45423649 '' 20 m: duplicate of OSM 103063657 ''
  - OSM 1222284608 'Mauriennaise' 9 m: duplicate of OSM 402255603 'Mauriennaise'
  - OSM 1462063608 'Bettex' 12 m: duplicate of OSM 1462063611 'Bettex Haut'
  - OSM 1352502541 '' 13 m: duplicate of OSM 398814578 ''
  - OSM 1470056672 '' 35 m: duplicate of OSM 1470056675 ''
  - OSM 762972024 'Cèpes' 12 m: duplicate of OSM 1412691442 'Cèpes'
  - OSM 1435609115 'Chardonneret' 24 m: duplicate of OSM 1435609121 ''
  - OSM 141812196 '' 17 m: duplicate of OSM 141812199 ''
  - OSM 47828891 '' 48 m: duplicate of OSM 24877767 ''
  - OSM 661532383 'Plein Sud' 11 m: duplicate of OSM 661532377 'Plein Sud'
  - OSM 1118481226 '' 14 m: duplicate of OSM 321429139 ''
  - OSM 384843563 '' 15 m: duplicate of OSM 384843565 ''
  - OSM 98820658 '' 31 m: duplicate of OSM 1027697136 ''
  - OSM 107475283 '' 18 m: duplicate of OSM 107475269 ''
  - OSM 1470056678 '' 8 m: duplicate of OSM 92273902 ''
  - OSM 1027697137 'Boulevard du Doron' 13 m: duplicate of OSM 1498208682 ''
  - OSM 1352937664 'La Val Tho' 4 m: duplicate of OSM 1073918511 'Val Tho'
- **run / renamed** (7)
  - OSM 23455206 'Altiport' shown as '' (patches.json renameRuns)
  - OSM 329041287 'Jardin d'Enfants' shown as 'Jardin d'Enfants 1850' (patches.json renameRuns)
  - OSM 329041289 'Jardin d'Enfants' shown as 'Jardin d'Enfants 1850' (patches.json renameRuns)
  - OSM 762552672 'Bleue' shown as '' (patches.json renameRuns)
  - OSM 1352648234 'Variante' shown as '' (patches.json renameRuns)
  - OSM 1441836166 'Bleue' shown as '' (patches.json renameRuns)
  - OSM 1441836167 'Bleue' shown as '' (patches.json renameRuns)
<!-- build_region:end -->

## Run facts (Session 2, builder F, 2 Dec 2026)
**What it is.** `run_facts.json` (made by `python3 source/pipeline/run_facts.py les-3-vallees`; the app loads it as an optional
file) holds, for every run in `data.json` (same order, with the name repeated so the app can tell a stale file):
`avg`, `max`, `pitch50`, `asp`, `zTop`, `zBot`, `len`, `sun` (share of the run in sun for each hour 08–17 on 15 Jan and
15 Mar), `fit` (level + reason) and `src`. The run card's "Gradient about X% average, Y% at its steepest" and its drop now
come from here, with "(approximate)" for GLO-30 runs and "(measured on survey terrain data)" otherwise.

**Method.** Each run line is resampled every 5 m. Heights are the median of 5 points across the line (±10 m), read
bilinearly from the source, then smoothed along the line (Gaussian, σ 7.5 m). Runs drawn uphill are read downhill.
- **Hollows** the line crosses (a stream bed, a road cut, the far side of a bank) are bridged to the next higher point
  downhill, the way a groomed piste bridges them; without that a line dipping into a gully reads as an 80–90% pitch. Only
  hollows up to 10 m deep, or up to 40 m deep and no longer than 150 m, are bridged (`FILL_*` in `run_facts.py`). A
  deeper or longer one is a real dip (a snowpark, a fun slope, a run that goes down and climbs back out) and stays as it
  is. Before this rule (Verifier S1), such lines were flattened to about 0%: e.g. a Campiglio snowpark read "0% average,
  1% at its steepest". The rule changed the numbers of 2–7 runs per area; all other runs are unchanged.
- `avg` = total descent ÷ **horizontal** length, i.e. the **tan** of the mean slope (not the sine). On a line that only goes
  down (nearly every run) that is drop ÷ length. On a 30% run the sine-based figure some resorts publish is about 1.5
  points lower.
- `max` = steepest 20 m (horizontal) window; `pitch50` = steepest 50 m. Both count height change either way, so a line
  that climbs back out of a dip still shows its slopes. `max` is never below `pitch50`, `pitch50` never below `avg`.
- `zTop` / `zBot` = highest and lowest point of the line (its start and end unless it climbs on the way).
- `asp` = direction the slope faces: the downhill fall line of the terrain (cross-slope gradient over ±10 m), as a
  length-weighted mean of unit vectors; flat bits (under 3%) don't vote.
- `sun` uses the app's own sun position (`sunPos`) and shade test (`lit`, ported to numpy) on the app's own terrain
  (`hm.txt`), points every 20 m, 3 m above the snow, mean of hh:00, hh:20 and hh:40. So the file agrees with the map. One
  difference: the app stops its shade test at a fixed 3,300 m ceiling; here the ceiling is the area's highest point.
- `fit`: beginner = `max` ≤ 25% and `pitch50` ≤ 22%; intermediate = `max` ≤ 40%; advanced = anything steeper on-piste;
  advanced_plus = marked ski routes (`k: "U"`) only. Colour can only make a run harder (green/blue/path → at least
  beginner, red/park → intermediate, black → advanced). On GLO-30 runs both beginner limits are 5 points tighter (GLO-30
  smooths short pitches). The numbers are constants at the top of `run_facts.py`.

**Terrain source.** IGN **RGE ALTI** (1 m DTM; 5 m where 1 m isn't available) through the Géoplateforme WMS-R
(`data.geopf.fr/wms-r`, layer `ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES`, float GeoTIFF, EPSG:2154), read at 2 m in 2 km
tiles cached in `source/.cache/ign-rgealti/` (shared with Tignes; about 310 MB for both). No key, no account. All 1,089
runs are covered (`src: "ign-rgealti"`).
- **Licence: Licence Ouverte / Open Licence 2.0 (Etalab).** Attribution (in the app's credits line): "Altitudes: IGN –
  RGE ALTI® (Géoplateforme, read Dec 2026), Licence Ouverte 2.0" (the licence asks for the date of the data used).
- In high mountains RGE ALTI is partly photogrammetric (not LiDAR); IGN's LiDAR HD will replace it. Figures from
  les3vallees.com in `research/gradients.json` are check-only (its terms forbid reuse) and were only compared, not used.

**Check of the frame and terrain: lift ends.** The source height at each lift's first and last point against `zb` / `zt` in `data.json` (260 ends): median difference -2.1 m, median absolute 3.4 m, 244 within 15 m. Largest: [(-120.0, 'Inuits top'), (-29.0, 'Inuits base'), (-29.0, 'Roys top'), (-28.0, 'Verdons base')] (a station drawn a little off its real spot, or a lift altitude from an old list).

**Spot-check result: 12 of 18 runs** (13 of 21 published figures; a run counts when one of its published figures
is within ±5). Race-course rows (Savoie homologation sheets) are
compared over the course's stated altitudes only. Misses: Adrien Théaux (the sheet's 11.6% average is a known typo),
Trolles (the app line is 192 m, the course 715 m), Chalets (−5.1), Grand Couloir (the app line runs down the whole
couloir and run-out, the 65% average is the couloir alone), Ibex (max only), Jockeys (app line 213 m vs 1.5 km).

Runs drawn uphill in `data.json` (read downhill for the facts; the map draws them as they are): [94, 132, Doron, Chamois, Accès UCPA, 612, 616, Col de l'Audzin, Bd Rosaël, 999, 1056] (numbers are unnamed pieces, by `data.json` index).

### Spot-check against `research/gradients.json`, colour disagreements

Made by `run_facts.py` (columns: what was published, the stretch compared, ours as average / steepest 20 m / steepest 100 m). "Steeper than the colour suggests" lists runs worth a later "steep section" warning; `pitch50` is the better figure for that (a 20 m `max` can be one steep step, or a mapped line clipping a bank).

Spot-check (les-3-vallees): **13 of 21** published figures within ±5 points. Judged on the average where one is published (ours as tan or sine, whichever is closer, since sources differ); max-only rows on our 20 m max. Race-course rows are compared over the course's stated altitudes only.

| Run (app sub-area) | Colour | Published avg / max % | Compared over | Ours avg / max 20 m / max 100 m % | Diff avg | Diff max (20 m / 100 m) | Result | Terrain; note |
|---|---|---|---|---|---|---|---|---|
| Eclipse (Courchevel) | black | 30 / – | whole app run | 32.0 / 69 / 57 | +0.4 | – / – | pass | ign-rgealti; race course |
| Eclipse (Courchevel) | black | 30 / 58 | 2235–1290 m (course) | 32.0 / 69 / 57 | +0.4 | +11.3 / -0.7 | pass | ign-rgealti; race course |
| Roc De Fer (Méribel) | blue | 27 / 60 | 2249–1432 m (course) | 25.8 / 51 / 47 | -1.2 | -8.8 / -12.6 | pass | ign-rgealti; race course |
| Stade Courchevel 1850 (Courchevel) | black | 36 / 52 | 2175–1801 m (course) | 33.4 / 54 / 51 | -2.6 | +1.6 / -1.0 | pass | ign-rgealti; race course |
| Rochers (Courchevel) | red | 26.5 / 51 | 2060–1805 m (course) | 25.4 / 50 / 47 | -1.1 | -1.4 / -4.1 | pass | ign-rgealti; race course |
| Aigle (Méribel) | red | 33.3 / 37 | 1830–1690 m (course) | 30.4 / 44 / 40 | -2.9 | +6.7 / +3.3 | pass | ign-rgealti; race course |
| Stade Yannick Richard (Val Thorens) | black | 29 / 45 | 2670–2325 m (course) | 28.1 / 46 / 45 | -0.9 | +1.3 / +0.2 | pass | ign-rgealti; race course |
| Adrien Théaux (Val Thorens) | red | 11.6 / 50 | 3000–2550 m (course) | 23.2 / 44 / 39 | +11.0 | -6.1 / -10.9 | fail | ign-rgealti; race course |
| Béranger (Val Thorens) | red | 24 / 43 | 2795–2330 m (course) | 23.0 / 47 / 45 | -1.0 | +3.9 / +2.2 | pass | ign-rgealti; race course |
| Trolles (Val Thorens) | red | 28 / 44 | whole app run | 15.7 / 24 / 18 | -12.3 | -20.0 / -26.1 | fail | ign-rgealti; race course |
| Chalets (Val Thorens) | blue | 29 / 40 | 2385–2220 m (course) | 23.9 / 35 / 29 | -5.1 | -5.3 / -10.5 | fail | ign-rgealti; race course |
| 4 Vents (Les Menuires) | red | 30 / 48 | 2842–2242 m (course) | 32.3 / 54 / 48 | +0.8 | +5.6 / -0.3 | pass | ign-rgealti; race course |
| Combes (Les Menuires) | red | 27 / 35 | 2510–2260 m (course) | 24.2 / 41 / 32 | -2.8 | +5.5 / -2.7 | pass | ign-rgealti; race course |
| Petits Creux (Les Menuires) | blue | 27 / 47 | 2225–1860 m (course) | 22.7 / 34 / 31 | -4.3 | -12.9 / -16.4 | pass | ign-rgealti; race course |
| Peyron (Orelle) | blue | 20 / 34 | 2770–2380 m (course) | 20.2 / 37 / 31 | -0.2 | +3.4 / -2.6 | pass | ign-rgealti; race course |
| Grand Couloir (Courchevel) | black | 64.9 / 81 | whole app run | 43.0 / 76 / 74 | -21.9 | -5.1 / -7.1 | fail | ign-rgealti |
| Grand Couloir (Courchevel) | black | – / 85 | whole app run | 43.0 / 76 / 74 | – | -9.1 / -11.1 | fail | ign-rgealti |
| Couloir Tournier Vertical Xperience (Méribel) | black | 57.7 / 75.4 | whole app run | 50.8 / 77 / 75 | -6.9 | +1.9 / -0.0 | fail | ign-rgealti |
| Couloir Tournier Vertical Xperience (Méribel) | black | – / 75 | whole app run | 50.8 / 77 / 75 | – | +2.3 / +0.4 | pass | ign-rgealti |
| Ibex (Méribel) | black | – / 64.9 | whole app run | 42.4 / 74 / 71 | – | +9.3 / +6.1 | fail | ign-rgealti |
| Jockeys (Courchevel) | black | 45 / – | whole app run | 37.7 / 54 / 42 | -7.3 | – / – | fail | ign-rgealti |
| Masse (Les Menuires) | black | 37.5 / – | whole app run | 37.0 / 56 / 53 | -0.5 | – / – | derived, pass | ign-rgealti; avg derived from official length / drop |
| Rocher Noir (Les Menuires) | black | 35.7 / – | whole app run | 37.1 / 67 / 54 | -1.0 | – / – | derived, pass | ign-rgealti; avg derived from official length / drop |
| Combe de Rosaël (Orelle) | black | 25 / – | whole app run | 34.2 / 63 / 54 | +7.3 | – / – | derived, fail | ign-rgealti; avg derived from official length / drop |
| Combe du Vallon (Méribel) | red | 29.6 / – | whole app run | 31.3 / 50 / 45 | +0.3 | – / – | derived, pass | ign-rgealti; avg derived from official length / drop |
| Léo Lacroix Haut (Les Menuires) | black | 59.7 / – | whole app run | 30.3 / 63 / 58 | -29.4 | – / – | derived, fail | ign-rgealti; avg derived from official length / drop |

Derived check (les-3-vallees): **4 of 4** runs whose official drop ÷ official length is within ±5 points of ours (official figures from research/runs_official.json; not a published gradient, and the official line can be longer or shorter than the app's).

| Run | Colour | Official length, drop | Official avg % | Our length | Our avg % | Diff | Official top–bottom / ours (m) | Result |
|---|---|---|---|---|---|---|---|---|
| Eclipse (Courchevel) | black | 3300 m, 970 m | 29.4 | 2914 m | 32.0 | +1.1 | – | pass |
| Combe du Vallon (Méribel) | red | 3382 m, 1000 m | 29.6 | 3053 m | 31.3 | +0.3 | 2952–None / 2893–1937 | pass |
| Masse (Les Menuires) | black | 800 m, 300 m | 37.5 | 689 m | 37.0 | -0.5 | – | pass |
| Rocher Noir (Les Menuires) | black | 1400 m, 500 m | 35.7 | 1366 m | 37.1 | -1.0 | – | pass |

Steeper than the colour suggests (blue/green/path with max > 30% or pitch50 > 27%; red with max > 45%): 172 named runs, steepest 30 shown (the full list: run_facts.py --check)

| Run | Colour | Avg % | Max % (20 m) | Pitch 50 m % | Terrain |
|---|---|---|---|---|---|
| BK Park (Les Menuires) | blue | 20 | 76 | 63 | ign-rgealti |
| Mauriennaise (Orelle) | red | 27 | 66 | 63 | ign-rgealti |
| Cime (Val Thorens) | red | 15 | 64 | 50 | ign-rgealti |
| Jean Pachod (Courchevel) | red | 26 | 62 | 52 | ign-rgealti |
| Rochers (Les Menuires) | red | 34 | 59 | 54 | ign-rgealti |
| Jantzen (Courchevel) | red | 35 | 58 | 54 | ign-rgealti |
| Petit Dou (Courchevel) | red | 37 | 58 | 54 | ign-rgealti |
| Boix Vives (Courchevel) | red | 27 | 57 | 54 | ign-rgealti |
| Corniche (Val Thorens) | red | 15 | 57 | 54 | ign-rgealti |
| Falaise (Val Thorens) | red | 26 | 57 | 52 | ign-rgealti |
| Renard (Méribel) | red | 32 | 56 | 55 | ign-rgealti |
| Bouc Blanc (La Tania) | red | 27 | 55 | 53 | ign-rgealti |
| Dou du Midi (Courchevel) | red | 28 | 55 | 52 | ign-rgealti |
| Mur Rouge (Les Menuires) | red | 39 | 54 | 52 | ign-rgealti |
| Chamois - 2 (Méribel) | red | 27 | 54 | 52 | ign-rgealti |
| Médaille (Val Thorens) | red | 31 | 54 | 52 | ign-rgealti |
| 4 Vents (Les Menuires) | red | 32 | 54 | 51 | ign-rgealti |
| Eterlou (Méribel) | red | 29 | 53 | 51 | ign-rgealti |
| Julie (Méribel) | red | 26 | 53 | 52 | ign-rgealti |
| Marmottes (Courchevel) | red | 37 | 53 | 51 | ign-rgealti |
| Mauduit - 3 (Méribel) | red | 30 | 53 | 51 | ign-rgealti |
| Park City (Courchevel) | red | 20 | 52 | 48 | ign-rgealti |
| Marmotte (Méribel) | blue | 26 | 52 | 51 | ign-rgealti |
| David Douillet Haut (Les Menuires) | red | 30 | 52 | 50 | ign-rgealti |
| Combe Saulire (Courchevel) | red | 27 | 52 | 50 | ign-rgealti |
| Loze (Courchevel) | red | 29 | 52 | 50 | ign-rgealti |
| Asters (Val Thorens) | red | 30 | 52 | 49 | ign-rgealti |
| Little Himalaya (Méribel) | green | 19 | 52 | 44 | ign-rgealti |
| Marcassin (Méribel) | red | 32 | 51 | 50 | ign-rgealti |
| Croissant (Val Thorens) | red | 21 | 51 | 45 | ign-rgealti |

Gentler than the colour suggests (black, longer than 200 m, max under 30%): 0

