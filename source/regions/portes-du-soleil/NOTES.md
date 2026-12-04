# Les Portes du Soleil: region notes

Area Builder (card F), 3–4 Dec 2026. Branch `area/portes-du-soleil-build`, worktree `.worktrees/build-pds`. **Hidden** (`region.json`
`hidden: true`); not pushed, not on Neon, no live status. Everything below the `build_region:start` marker is written by the
build; this part is by hand.

## Files

| File | What |
|---|---|
| `region.json` | hidden; Europe/Paris; 7 season areas, 19 sub-areas; `showUnconfirmed`; `gpsExclude` (Roc d'Enfer, Abondance); 8 booking towns |
| `build.json` | 52 m grid (438 × 461), 13 village boxes from OSM buildings, 15 town labels, `liftCloseDefault` 16:00, `fastLoad` |
| `patches.json` | 81 out-of-scope piste ways (written by `scope.py`) |
| `build.py` | `build_region.py` plus four area-local changes (see *Decisions*); run this, not `build_region.py` |
| `prep_research.py` | builder edits to `research/` (each keeps the old value as `<field>_research`, each file lists `builder_edits`) |
| `scope.py` | writes the out-of-scope piste ways into `patches.json` |
| `checks/` | `lift_direction.py/.txt`, `islands.py/.txt`, `run_assign.txt`, `skiday_lap.mjs`, `confirm_counts.py`, `shots.py` + `shot_at.py` |

Rebuild: `prep_research.py` (needs a build for heights) → `scope.py` → `build.py` → `python3 source/pipeline/publish.py`, with
`~/.local/bin/uv run --no-project --with numpy --with scipy --with rasterio python` for the first three.

## Sources

- **Research pack** (`research/`, Session 5, 3 Dec 2026): lift, run, hut and spot lists from the per-resort live pages and offers
  pages of en.portesdusoleil.com; seasons from its opening table and the Swiss ticket shop. Names, types and colours only: **no
  lift altitudes, lengths, ride times or hours, no run lengths**. Every row is `confirm: true`; nothing here changes that.
- **OpenStreetMap** (Overpass, data as of 3 Dec 2026, full-planet instances only, see *Decisions*): lift and piste lines,
  buildings, streets, roads, peaks.
- **Copernicus GLO-30** terrain, **ESA WorldCover 2021** forest (attribution in `region.json` `dataNotes`).
- Not read, per the brief: winter.intermaps.com, lesgets.com lift hours, any live feed. `hours_followup` not applied.

## Decisions

- **Lifts with no hours (all of them).** The research has no opening or closing time for any lift. Routing uses
  `liftOpenDefault` 09:00 (`region.json`) and `liftCloseDefault` 16:00 (`build.json`) for every lift, on that lift's area season.
  16:00 is the earlier of the usual mid-winter closings, so a plan errs towards being home early; a lift step shows "last ride
  16:00". Every lift card tags its hours **unconfirmed** (`hrs`, 136 of 136), and the season note says to check the last lift
  home. No late lift is invented and no third-party time is used.
- **Lift direction.** No lift has official altitudes, so `build_region.py` orients every lift uphill on the terrain and takes
  its altitudes from the terrain (tagged `alt`, ride minutes estimated from map length and a typical speed, tagged `min`). So
  none goes downhill. `checks/lift_direction.txt` flags 12 to check on the official map: 10 rise under 25 m (beginner drags,
  Dromonts 1/2, Gabelou, a flat liaison chair) and 2 where the terrain turned the OSM way round (Des Trashers, Chapelle (Les
  Crosets), both short flat drags).
- **OSM lift ids by hand** (`prep_research.py` `OSM_ID`, 136 lifts). The two Cubore chairs are told apart by commune: OSM
  29285756 (north) is Cubore Montriond, 29285752 Cubore Morzine (to check on the official map). Five rows that shared a name
  were made unique (`name_research` keeps the feed name). Baby Planachaux is a rope tow in OSM (type g → s).
- **`build.py` changes** (all area-local; each is a shared-code request in STATUS.md):
  1. Overpass: full-planet instances only. overpass.osm.ch (second in the shared list) holds only Switzerland and its borders and
     returned the box without Les Gets and half of Morzine, which would have been cached as complete.
  2. Run index: the 39 research rows with status `other` (parks, boardercross, sledging, touring, night lines) are left out of the
     run index, and the **name table is empty**: OSM ways become official runs only by the `osm_ids` that `assign_runs` writes
     (resort-aware, `checks/run_assign.txt`) or by Swiss run number. `build_runs`' area-wide name match gave Les Gets runs
     (Marmotte, Ourson, Mélèzes, Le Lac, Les Lanches) the rows, colours and sub-areas of same-named runs in Châtel, La Chapelle,
     Avoriaz and Morzine.
  3. Lifts: an official `osm_id` beats a name match (Corbeau had been drawn from a Châtel platter also called Corbeau instead of
     the Morgins chair), and Dromonts 1 and 2 (three OSM ways each) are joined into one line (~405 m instead of ~250 m).
  4. Walk links between lift bottoms in a village (see *Islands*).
- **Run matching** (`prep_research.py` `assign_runs`): 553 named OSM downhill ways after scope; 400 given to an official row by
  resort (drawn lifts within 1.5 km of the way's top), Swiss number, name with articles / "piste" / part and colour words
  stripped, or a near name of the same colour; sets like "Haut / Bas" split by height. 157 of 228 official runs have OSM ways;
  71 are not in OSM (list in `checks/run_assign.txt`). 153 named ways keep their OSM name and colour.
- **Map-only runs.** 292 named pieces (160 names) are not on the official list and are drawn with their OSM name and colour, as
  the pipeline does elsewhere: 50 names in Les Gets, the rest mostly La Chapelle, Lindarets and Avoriaz links. 246 unnamed pieces
  are kept (short links); 68 more were dropped as duplicates or phantoms.
- **Les Gets.** The research lists 9 Les Gets lifts by hand (all `confirm`) and **no runs** (the live page showed only summer
  sectors on 3 Dec). 8 are drawn (Mont-Chéry gondola, Chavannes, Chavannes Express, La Croix, Nauchets Express, Ranfoilly
  Express, Perrières Express, Rosta; Kids Club is not in OSM); 13 other Les Gets lifts in OSM are left out (not on the list:
  Charniaz Express, Folliets du Golf, Chéry Nord, La Pointe, Pointe Chery Express, Turche, Vieux Chêne, Boule de Gomme, Mouille au
  Roy, Tête des Crêts, Grand Cry and two rope tows). Les Gets runs are map-only, drawn with their OSM names and colours (50 names).
  Its booking-town level mix says so. Re-read the live page after about 12 Dec.
- **Scope** (`scope.py`, `patches.json`): Roc d'Enfer (Saint-Jean-d'Aulps; 48 ways, 9 lifts) and Abondance with Bernex (19 ways,
  9 lifts) are **out**, as the brief says; their lifts are not on the official list, so they are not drawn. Their terrain stays
  in the box (it has to reach from Mont Chéry to Torgon), so `gpsExclude` takes both out of "inside the ski area":
  `[46.185, 6.615, 46.335, 6.665]` and `[46.235, 6.665, 46.335, 6.745]`. No village of the build is inside either box.
- **Torgon (owner decision 2).** Not merged. Its pistes (14 ways) are removed by `scope.py`; the one Torgon lift OSM has in the
  box (Tronchey) is not on the official list, so it is not drawn. Its 3 huts (Buvette d'alpage La Bourri, Ski-Club Chalet,
  Restaurant Le Tseudron) and 1 spot (Restaurant de l'hôtel de Torgon) are inside the box and kept; Bar "La Piste" has no
  coordinates (the research dropped a placeholder). Torgon has a village box (204 buildings) and a label; it is inside the GPS
  area. **To include Torgon:** (1) the owner decides it belongs here (decision 2); (2) an official Torgon lift and run list
  (the research has none; the season conflicts: 19 Dec on the Portes du Soleil table vs 2 Jan – 29 Mar on skiinfo); (3) extend
  `bbox` east and north (most Torgon lifts lie outside it; only Tronchey is inside) and recheck the size; (4) add a `Torgon`
  area and sub-area with its season, OSM ids for its lifts in `prep_research.py`, drop the Torgon zone from `scope.py`; (5)
  rebuild, check the Braitaz – Torgon link in `checks/islands.py`, and add Torgon to `bookingTowns`.
- **Seasons.** Per area from the research. Châtel has only partial openings published, so it uses the whole Portes du Soleil
  season (19 Dec – 18 Apr); La Chapelle has no closing date, so it uses 18 Apr. Some closing dates come from seemorzine.com (a
  third-party site; noted on each area).
- **rideDown** on the 12 lifts whose OSM way is `oneway=no` (valley gondolas Super, Du Pleney, Chavannes, Mont-Chéry gondola,
  La Panthiaz; the Chavanette chair; Grand Paradis; Châtel's Portes du Soleil, Gabelou, Petit-Châtel and De Pierre Longue;
  Chavannes Express), set in `research/lifts_official.json` with the OSM way as `rideDown_source`, as Livigno does. Not on the
  official list: to confirm.
- **Villages.** Each box is the 2nd–98th percentile of OSM building centres around the place node plus 60 m. Morzine, Les Gets
  and Montriond use 8th–92nd plus 30 m to keep the area under 3 MB. Procedural chalets appear only around a town label outside
  its box: around Ardent, Pré-la-Joux (no box) and on the trimmed edges of Morzine, Les Gets and Montriond.

## Islands (route planner, `checks/islands.txt`)

`checks/islands.py` asks the app's own planner, for every drawn lift, for a route from the bottom of the Prodains 3S and back
from the lift's top (closed lifts allowed, so this is the network, not one day's opening).

- **Before the walk links:** six separate networks. The main one (Avoriaz, Lindarets, Super Morzine, Champéry / Les Crosets,
  most of Morgins, Linga, Pré la Joux; the France – Switzerland links over the Chavanette and the Mossettes and from Pré la
  Joux were inside it; Châtel – Morgins was not) plus Morzine – Les Gets (24 lifts), Super-Châtel – Barbossine – Corbeau (24), Crêt-Béni (7), Braitaz
  (2) and Mont-Chéry (1). Each split was a gap of 400–600 m between lift bottoms in a village, which a skier walks or takes a
  shuttle across. The research has bus lines but no stops, times or `lift_access`, so the build made no links.
- **Fix:** 5 walk links between lift bottoms in the same village box, 150 m to `walkLinkM` (1200 m) apart (`build.py` `WALK`):
  Du Pleney – Super (Morzine, 423 m), Chavannes – Mont-Chéry gondola (Les Gets, 431 m), Morgins – Corbeau (577 m), Morgins –
  Geant (543 m), De Barbossine – Petit-Châtel (Châtel, 727 m). Châtel's Portes du Soleil / Gabelou village stations connect
  through `rideDown`. No bus link is made (no times).
- **After:** 126 of 136 lifts reachable both ways; every town endpoint but La Chapelle works both ways. **Left:** La
  Chapelle-d'Abondance, Crêt-Béni (7 lifts) and Braitaz (2), where the real links are the Châtel navette (no stops or times in
  the research) and the Braitaz side towards Torgon (not built). The gap from La Panthiaz to Le Dahu is 1381 m, over
  `walkLinkM`. Baby Planachaux (a beginner rope tow) is reachable from its top only.

## Checks

- `node source/regions/portes-du-soleil/checks/skiday_lap.mjs` → **PASS** (Les Crosets: Mossettes (Les Crosets) chair, 40 min at
  Cookie Café Mossettes, 21 Les Mossettes, Crosets chair, 3 Les Crosets Rouge = 2 lifts, 2 runs, the stop).
- `checks/confirm_counts.py`: every research row is still `confirm` (147 lifts, 267 run rows, 75 huts, 111 spots, 15
  area_info entries). Card tags (`showUnconfirmed`): lifts `hrs` 136, `alt` 128, `min` 127, `*` 6 (of 136); huts `*` 72, `ph`
  2, `pos` 2 (of 75); spots `*` 110 (of 110); runs none.
- `publish.py`: the five live catalogue entries (and `_stub`) byte-identical; `portes-du-soleil` added hidden, **2,829,406
  bytes** (data.json 311 KB, hm.txt 538 KB, osm_towns.json 1.53 MB, forest.txt 269 KB, roads.json 100 KB, lifts_official.json
  45 KB). The database seed `009_region_catalogue_seed.sql` was regenerated by publish.py (hidden entry); not applied anywhere.
- `?region=portes-du-soleil&dev=1` on port 8785: loads, 136 lifts, 843 run pieces, 15 towns, 5 links, no console errors.

## Screenshots

`python source/regions/portes-du-soleil/checks/shots.py` (Playwright 1.59, the cached chromium-1217) on the assembled page,
`?region=portes-du-soleil&dev=1`, clock faked to Fri 15 Jan 2027 11:30 Paris, `Math.random` seeded; desktop 1280 × 800 and phone
375 × 812. 52 shots in `source/shots/portes-du-soleil/` (git-ignored): `{desktop,mobile}-` + `overview`, `walk`, `follow`,
`over2`; `route` (Avoriaz → stop Hôtel Restaurant Mountain Lodge, Les Crosets, 45 min → Champéry: 1 h 57, 7 lifts, across the
border; quickest takes a black), `route-easy` (same, Easiest: 1 h 58, reds and blues), `route-west` (Morgins → La Terrasse des
Lindarets → Morzine: 3 h 01, 10 lifts); `hut` and `hut2` (hours "opens with the lifts; call ahead", phone, the not-confirmed
line), `lift` (Prodains 3S: `estimate` on altitudes and ride time, `unconfirmed` on hours 09:00–16:00), `ride` (Champéry –
Croix de Culet); one per town label (15; Montriond and Torgon are labels only). Console: no page errors; the only failed request
is the harness blocking other hosts (weather); software-GL "GPU stall" notices only. The ride runs under Playwright, where
`navigator.webdriver` is true, so directions stay silent (guard not touched).

## Known gaps

- No official lift altitudes, lengths, ride times or hours, and no run lengths or drops: every such figure is from the terrain
  or estimated, and tagged. No validation runs possible.
- 11 lifts not drawn: 5 magic carpets (pipeline rule: De l'Aiglon, Viking, Tapis de Nabor, Tapis Super-Châtel, Tapis de Pré la
  Joux) and 6 not in OSM (Grains d'Or Express, De Covagnys, 3 Lechereuse, Kids Club, 52 Fil Neige, 64 Mini-Gourtet).
- 71 official runs not in OSM; most Morgins pistes in OSM are unnamed (Morgins' run length in the trip finder is low).
- 38 OSM lifts left out because they are not on the official list: Les Gets 13, Roc d'Enfer 9, Abondance 9, Torgon 1, and
  4 others (Atray, Planeys, Surf, Loy).
- No bus links (no stops or times); walk links only in four villages. La Chapelle is cut off from the rest for the planner.
- Huts: the research lists only places with an official offers page (Les Gets 1, Morzine 5, Avoriaz 3); no hours; elevations
  from the terrain.
- No live status adapter (Live status: off).
- `hours_followup` in the research not applied.

<!-- build_region:start -->
## Build report (build_region.py)

Generated 04 Dec 2026 05:03 UTC by `python3 source/pipeline/build_region.py portes-du-soleil` in 2 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N46_00_E006_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 52 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-03 17:49 UTC, OSM data as of 2026-12-03T17:47:37Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 438 × 461 = 201,918 nodes at 52 m over bbox s 46.12 w 6.615 n 46.335 e 6.91.
- Height range 377–3033 m. `hm.txt` is Uint16 of (h − 300) × 10, so it covers 300–6853 m: no clipping.
- Tree cover by height band (WorldCover): 300: 13%; 400: 76%; 500: 94%; 600: 80%; 700: 72%; 800: 60%; 900: 65%; 1000: 73%; 1100: 78%; 1200: 81%; 1300: 81%; 1400: 76%; 1500: 65%; 1600: 51%; 1700: 32%; 1800: 17%; 1900: 8%; 2000: 2%; 2100: 1%; 2200: 1%; 2300: 0%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%.
- Fast load (`build.json` fastLoad): 24,177 of 50,140 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 104 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 52 m heights.

### Lifts: official altitudes vs terrain

136 of 147 official lifts drawn from OSM. 2 of 2 stations are within ±15 m of the official altitude; 0 lifts have a station further off. 2 drawn the wrong way in OSM (flipped). Terrain = the 52 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Prolays | c | 1501 | 1501 (+0) | 1936 | 1936 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chaux des Rosées | c | 1642 | 1642 (+0) | 2045 | 2045 (-0) | ride time estimated, no official altitude: terrain used |
|  | Des Rochassons | c | 1634 | 1634 (-0) | 1918 | 1918 (-0) | ride time estimated, no official altitude: terrain used |
|  | Mossettes | c | 1585 | 1585 (-0) | 2245 | 2245 (+0) | ride time estimated, no official altitude: terrain used |
|  | Morclan | c | 1616 | 1616 (+0) | 1960 | 1960 (+0) | ride time estimated, no official altitude: terrain used |
|  | Super-Châtel | g | 1209 | 1209 (+0) | 1623 | 1623 (+0) | ride time estimated, no official altitude: terrain used |
|  | Des Coqs 1 | s | 1534 | 1534 (+0) | 1680 | 1680 (-0) | ride time estimated, no official altitude: terrain used |
|  | Des Bossons | s | 1538 | 1538 (-0) | 1677 | 1677 (-0) | ride time estimated, no official altitude: terrain used |
|  | De Barbossine | c | 1472 | 1472 (-0) | 1907 | 1907 (-0) | ride time estimated, no official altitude: terrain used |
|  | Tour de Don | s | 1840 | 1840 (+0) | 1979 | 1979 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chermeu | s | 1576 | 1576 (+0) | 1727 | 1727 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chalet Neuf 1 | s | 1616 | 1616 (+0) | 1839 | 1839 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chavanette 2 | s | 1806 | 1806 (-0) | 2155 | 2155 (-0) | ride time estimated, no official altitude: terrain used |
|  | Choucas | c | 1809 | 1809 (+0) | 2148 | 2148 (-0) | ride time estimated, no official altitude: terrain used |
|  | Fornet | c | 1812 | 1812 (+0) | 2212 | 2212 (-0) | ride time estimated, no official altitude: terrain used |
|  | Stade | c | 1741 | 1741 (+0) | 1932 | 1932 (+0) | ride time estimated, no official altitude: terrain used |
|  | Lindarets | c | 1496 | 1496 (-0) | 1863 | 1863 (+0) | ride time estimated, no official altitude: terrain used |
|  | Seraussaix | c | 1634 | 1634 (+0) | 1766 | 1766 (-0) | ride time estimated, no official altitude: terrain used |
|  | Proclou | c | 1632 | 1632 (+0) | 1865 | 1865 (+0) | ride time estimated, no official altitude: terrain used |
|  | Grandes Combes | c | 1503 | 1503 (-0) | 2199 | 2199 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chaux Fleurie | c | 1499 | 1499 (+0) | 1909 | 1909 (-0) | ride time estimated, no official altitude: terrain used |
|  | Les Combes | c | 1647 | 1647 (-0) | 2081 | 2081 (+0) | ride time estimated, no official altitude: terrain used |
|  | Cubore Morzine | c | 2052 | 2052 (-0) | 2193 | 2193 (-0) | ride time estimated, no official altitude: terrain used |
|  | Cubore Montriond | c | 2037 | 2037 (+0) | 2193 | 2193 (-0) | ride time estimated, no official altitude: terrain used |
|  | Tour | c | 1739 | 1739 (-0) | 1903 | 1903 (-0) | ride time estimated, no official altitude: terrain used |
|  | Lechere | c | 1502 | 1502 (+0) | 1734 | 1734 (-0) | ride time estimated, no official altitude: terrain used |
|  | Du Rubis | s | 1299 | 1299 (+0) | 1353 | 1353 (-0) | ride time estimated, no official altitude: terrain used |
|  | De Pré la Joux | c | 1280 | 1280 (-0) | 1768 | 1768 (-0) | ride time estimated, no official altitude: terrain used |
|  | Petit-Châtel | c | 1242 | 1242 (-0) | 1473 | 1473 (+0) | ride time estimated, no official altitude: terrain used |
|  | Brochaux | c | 1586 | 1586 (-0) | 1978 | 1978 (+0) | ride time estimated, no official altitude: terrain used |
|  | Baron | s | 1652 | 1652 (-0) | 1738 | 1738 (-0) | ride time estimated, no official altitude: terrain used |
|  | Zore | c | 1450 | 1450 (+0) | 1746 | 1746 (-0) | ride time estimated, no official altitude: terrain used |
|  | Ecoles 1 | s | 1822 | 1822 (-0) | 1852 | 1852 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chapelle | s | 1819 | 1819 (-0) | 1864 | 1864 (-0) | ride time estimated, no official altitude: terrain used |
|  | Des Trashers | s | 1768 | 1768 (+0) | 1782 | 1782 (-0) | reversed in OSM, ride time estimated, no official altitude: terrain used |
|  | Chavanette 1 | s | 1806 | 1806 (+0) | 2157 | 2157 (-0) | ride time estimated, no official altitude: terrain used |
|  | Plateau | c | 1762 | 1762 (-0) | 1832 | 1832 (-0) | ride time estimated, no official altitude: terrain used |
|  | Belvédère | c | 1472 | 1472 (+0) | 1544 | 1544 (-0) | ride time estimated, no official altitude: terrain used |
|  | De Cornebois | c | 1649 | 1649 (-0) | 2091 | 2091 (-0) | ride time estimated, no official altitude: terrain used |
|  | De la Crusaz | c | 985 | 985 (-0) | 1319 | 1319 (-0) | ride time estimated, no official altitude: terrain used |
|  | Dromonts 2 | s | 1805 | 1805 (-0) | 1829 | 1829 (+0) | ride time estimated, no official altitude: terrain used |
|  | Du Queyset | s | 1643 | 1643 (-0) | 1697 | 1697 (-0) | ride time estimated, no official altitude: terrain used |
|  | Rosta | c | 1399 | 1399 (+0) | 1655 | 1655 (+0) | ride time estimated, no official altitude: terrain used |
|  | De l'Echo Alpin | c | 1539 | 1539 (+0) | 2063 | 2063 (-0) | ride time estimated, no official altitude: terrain used |
|  | Des Mouilles | c | 1290 | 1290 (+0) | 1501 | 1501 (+0) | ride time estimated, no official altitude: terrain used |
|  | Du Pleney | g | 986 | 986 (-0) | 1496 | 1496 (-0) | ride time estimated, no official altitude: terrain used |
|  | Ranfoilly Express | c | 1394 | 1394 (-0) | 1803 | 1803 (-0) | ride time estimated, no official altitude: terrain used |
|  | Cret-Beni | c | 999 | 999 (-0) | 1344 | 1344 (+0) | ride time estimated, no official altitude: terrain used |
|  | Le Bambi | s | 1306 | 1306 (+0) | 1350 | 1350 (+0) | ride time estimated, no official altitude: terrain used |
|  | Les Pres 2 | s | 1299 | 1299 (+0) | 1369 | 1369 (-0) | ride time estimated, no official altitude: terrain used |
|  | Les Pres 1 | s | 1299 | 1299 (-0) | 1381 | 1381 (+0) | ride time estimated, no official altitude: terrain used |
|  | La Combe | s | 1306 | 1306 (+0) | 1569 | 1569 (+0) | ride time estimated, no official altitude: terrain used |
|  | Les Fontaines | c | 1294 | 1294 (+0) | 1522 | 1522 (-0) | ride time estimated, no official altitude: terrain used |
|  | La Panthiaz | g | 1009 | 1009 (+0) | 1478 | 1478 (-0) | ride time estimated, no official altitude: terrain used |
|  | Onnaz | s | 1704 | 1704 (+0) | 1910 | 1910 (-0) | ride time estimated, no official altitude: terrain used |
|  | De Chaux Longe | s | 1908 | 1908 (+0) | 1970 | 1970 (-0) | ride time estimated, no official altitude: terrain used |
|  | Des Contrebandiers | s | 1845 | 1845 (-0) | 1906 | 1906 (-0) | ride time estimated, no official altitude: terrain used |
|  | Les Têtes | c | 1325 | 1325 (-0) | 1642 | 1642 (+0) | ride time estimated, no official altitude: terrain used |
|  | Des Fys | c | 1155 | 1155 (-0) | 1545 | 1545 (+0) | ride time estimated, no official altitude: terrain used |
|  | Des Raverettes | c | 1416 | 1416 (+0) | 1533 | 1533 (+0) | ride time estimated, no official altitude: terrain used |
|  | Nauchets Express | c | 1388 | 1388 (+0) | 1656 | 1656 (-0) | ride time estimated, no official altitude: terrain used |
|  | Chamossière | c | 1483 | 1483 (-0) | 1978 | 1978 (-0) | ride time estimated, no official altitude: terrain used |
|  | De Nyon | g | 1027 | 1027 (-0) | 1416 | 1416 (+0) | ride time estimated, no official altitude: terrain used |
|  | Du Pré Favre | c | 1165 | 1165 (+0) | 1423 | 1423 (-0) | ride time estimated, no official altitude: terrain used |
|  | De Braitaz | c | 1391 | 1391 (-0) | 1796 | 1796 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chavannes | g | 1169 | 1169 (-0) | 1479 | 1479 (+0) | ride time estimated, no official altitude: terrain used |
|  | Chavannes Express | c | 1168 | 1169 (+1) | 1616 | 1612 (-4) | ride time estimated |
|  | Mont-Chéry gondola | g | 1166 | 1166 (-0) | 1534 | 1534 (-0) | ride time estimated, no official altitude: terrain used |
|  | La Croix | c | 1485 | 1485 (-0) | 1609 | 1609 (-0) | ride time estimated, no official altitude: terrain used |
|  | Super | g | 966 | 966 (+0) | 1455 | 1455 (-0) | ride time estimated, no official altitude: terrain used |
|  | Perrières Express | c | 1114 | 1114 (+0) | 1535 | 1535 (+0) | ride time estimated, no official altitude: terrain used |
|  | Pointe de Nyon | c | 1415 | 1415 (+0) | 1944 | 1944 (-0) | ride time estimated, no official altitude: terrain used |
|  | Des Coqs 2 | s | 1535 | 1535 (-0) | 1680 | 1680 (-0) | ride time estimated, no official altitude: terrain used |
|  | Prodains 3S | g | 1186 | 1186 (+0) | 1749 | 1749 (-0) | ride time estimated, no official altitude: terrain used |
|  | Du Poireau 2 | s | 1424 | 1424 (-0) | 1473 | 1473 (-0) | ride time estimated, no official altitude: terrain used |
|  | Du Poireau 1 | s | 1424 | 1424 (-0) | 1472 | 1472 (+0) | ride time estimated, no official altitude: terrain used |
|  | De Nabor | c | 1466 | 1466 (+0) | 1535 | 1535 (+0) | ride time estimated, no official altitude: terrain used |
|  | Bouchet | s | 992 | 992 (+0) | 1038 | 1038 (+0) | ride time estimated, no official altitude: terrain used |
|  | Mas Verjus | s | 989 | 989 (-0) | 1008 | 1008 (-0) | ride time estimated, no official altitude: terrain used |
|  | Ecoles 2 | s | 1821 | 1821 (+0) | 1852 | 1852 (-0) | ride time estimated, no official altitude: terrain used |
|  | Dromonts 1 | s | 1805 | 1805 (-0) | 1829 | 1829 (-0) | ride time estimated, no official altitude: terrain used |
|  | Barmettes | s | 1499 | 1499 (-0) | 1534 | 1534 (+0) | ride time estimated, no official altitude: terrain used |
|  | Arare1 | s | 1935 | 1935 (+0) | 2155 | 2155 (-0) | ride time estimated, no official altitude: terrain used |
|  | Des Poussinets | s | 1641 | 1641 (-0) | 1664 | 1664 (-0) | ride time estimated, no official altitude: terrain used |
|  | Des Debutants | s | 1647 | 1647 (-0) | 1684 | 1684 (+0) | ride time estimated, no official altitude: terrain used |
|  | Des Poussins | s | 1638 | 1638 (-0) | 1661 | 1661 (+0) | ride time estimated, no official altitude: terrain used |
|  | Des Coquelets | s | 1618 | 1618 (+0) | 1648 | 1648 (+0) | ride time estimated, no official altitude: terrain used |
|  | Pre de la Vieille | s | 1571 | 1571 (+0) | 1626 | 1626 (+0) | ride time estimated, no official altitude: terrain used |
|  | Le Dahu | s | 994 | 994 (-0) | 1027 | 1027 (+0) | ride time estimated, no official altitude: terrain used |
|  | Portes du Soleil | c | 1265 | 1265 (+0) | 1535 | 1535 (-0) | ride time estimated, no official altitude: terrain used |
|  | Gabelou | c | 1263 | 1263 (-0) | 1277 | 1277 (-0) | ride time estimated, no official altitude: terrain used |
|  | Chalet Neuf 2 | s | 1617 | 1617 (-0) | 1839 | 1839 (-0) | ride time estimated, no official altitude: terrain used |
|  | Prodains | s | 1169 | 1169 (+0) | 1188 | 1188 (-0) | ride time estimated, no official altitude: terrain used |
|  | Ardent | g | 1213 | 1213 (+0) | 1508 | 1508 (-0) | ride time estimated, no official altitude: terrain used |
|  | Arare 2 | s | 1936 | 1936 (-0) | 2154 | 2154 (+0) | ride time estimated, no official altitude: terrain used |
|  | Cases | c | 1722 | 1722 (-0) | 2150 | 2150 (-0) | ride time estimated, no official altitude: terrain used |
|  | Les Troncs | c | 1325 | 1325 (-0) | 1582 | 1582 (-0) | ride time estimated, no official altitude: terrain used |
|  | Du Douanier | s | 1862 | 1862 (+0) | 1881 | 1881 (-0) | ride time estimated, no official altitude: terrain used |
|  | De Pierre Longue | c | 1308 | 1308 (-0) | 1640 | 1640 (-0) | ride time estimated, no official altitude: terrain used |
|  | Du Linga | c | 1127 | 1127 (-0) | 1724 | 1724 (-0) | ride time estimated, no official altitude: terrain used |
|  | Du Lac | s | 1649 | 1649 (-0) | 1683 | 1683 (+0) | ride time estimated, no official altitude: terrain used |
|  | Conche | c | 1361 | 1361 (+0) | 1760 | 1760 (-0) | ride time estimated, no official altitude: terrain used |
|  | Lac-Intrets | c | 1740 | 1740 (-0) | 2221 | 2221 (-0) | ride time estimated, no official altitude: terrain used |
|  | Du Stade | s | 1130 | 1130 (+0) | 1285 | 1285 (-0) | ride time estimated, no official altitude: terrain used |
| 1 | Ripaille 1 | s | 1670 | 1670 (-0) | 1907 | 1907 (+0) | ride time estimated, no official altitude: terrain used |
| 1 | Ripaille 2 | s | 1670 | 1670 (+0) | 1910 | 1910 (-0) | ride time estimated, no official altitude: terrain used |
| 2 | Chavanette | c | 1816 | 1816 (-0) | 2150 | 2150 (-0) | ride time estimated, no official altitude: terrain used |
| 5 | Grand Paradis | c | 1061 | 1061 (-0) | 1693 | 1693 (-0) | ride time estimated, no official altitude: terrain used |
| 6 | Planachaux | c | 1678 | 1678 (+0) | 1930 | 1930 (-0) | ride time estimated, no official altitude: terrain used |
| 7 | Champery-Croix de Culet | g | 1034 | 1034 (-0) | 1933 | 1933 (-0) | ride time estimated, no official altitude: terrain used |
| 8 | Marcheuson | s | 1820 | 1820 (+0) | 1921 | 1921 (-0) | ride time estimated, no official altitude: terrain used |
| 9 | Hameau | s | 1651 | 1651 (-0) | 1690 | 1690 (-0) | ride time estimated, no official altitude: terrain used |
| 10 | Crosets | c | 1680 | 1680 (-0) | 1925 | 1925 (-0) | ride time estimated, no official altitude: terrain used |
| 11 | Chapelle (Les Crosets) | s | 1650 | 1650 (+0) | 1659 | 1659 (-0) | reversed in OSM, ride time estimated, no official altitude: terrain used |
| 12 | Pauvre Conche | c | 1674 | 1674 (+0) | 1964 | 1964 (-0) | ride time estimated, no official altitude: terrain used |
| 13 | Cubore | s | 1968 | 1968 (-0) | 2128 | 2128 (+0) | ride time estimated, no official altitude: terrain used |
| 14 | Grand Conche | c | 1682 | 1682 (+0) | 2130 | 2130 (+0) | ride time estimated, no official altitude: terrain used |
| 15 | Mossettes (Les Crosets) | c | 1678 | 1678 (-0) | 2239 | 2239 (+0) | ride time estimated, no official altitude: terrain used |
| 18 | Baby Planachaux | s | 1843 | 1843 (+0) | 1870 | 1870 (-0) | ride time estimated, no official altitude: terrain used |
| 20 | Gueilly | s | 1891 | 1891 (+0) | 1944 | 1944 (-0) | ride time estimated, no official altitude: terrain used |
| 30 | Champey | s | 1541 | 1541 (+0) | 1714 | 1714 (-0) | ride time estimated, no official altitude: terrain used |
| 31 | Pointe de l'au | c | 1777 | 1777 (+0) | 2134 | 2134 (-0) | ride time estimated, no official altitude: terrain used |
| 33 | Derriere-Pertuis | s | 1687 | 1687 (-0) | 1924 | 1924 (+0) | ride time estimated, no official altitude: terrain used |
| 34 | Sepaya I | s | 1454 | 1454 (+0) | 1700 | 1700 (+0) | ride time estimated, no official altitude: terrain used |
| 35 | Sepaya Ii | s | 1455 | 1455 (-0) | 1616 | 1616 (+0) | ride time estimated, no official altitude: terrain used |
| 36 | Aiguille des Champeys | c | 1665 | 1665 (+0) | 2016 | 2016 (+0) | ride time estimated, no official altitude: terrain used |
| 40 | Morgins | g | 1315 | 1315 (-0) | 1812 | 1812 (-0) | ride time estimated, no official altitude: terrain used |
| 41 | Chaux | c | 1534 | 1534 (+0) | 1843 | 1843 (+0) | ride time estimated, no official altitude: terrain used |
| 42 | Gourtet | s | 1799 | 1799 (+0) | 1810 | 1810 (-0) | ride time estimated, no official altitude: terrain used |
| 43 | La Truche | s | 1805 | 1805 (-0) | 1839 | 1839 (-0) | ride time estimated, no official altitude: terrain used |
| 46 | Bochasses | c | 1509 | 1509 (+0) | 1877 | 1877 (-0) | ride time estimated, no official altitude: terrain used |
| 48 | Corbeau | c | 1341 | 1341 (+0) | 1753 | 1753 (-0) | ride time estimated, no official altitude: terrain used |
| 49 | Ecottis | s | 1603 | 1603 (+0) | 1762 | 1762 (+0) | ride time estimated, no official altitude: terrain used |
| 51 | Geant | s | 1351 | 1351 (-0) | 1442 | 1442 (+0) | ride time estimated, no official altitude: terrain used |
| 61 | Culet | s | 1603 | 1603 (-0) | 1840 | 1840 (-0) | ride time estimated, no official altitude: terrain used |
| 62 | Snowly I | s | 1352 | 1352 (+0) | 1373 | 1373 (+0) | ride time estimated, no official altitude: terrain used |

Missing from OSM (not drawn): De l'Aiglon, Viking, Tapis de Nabor, Tapis Super-Châtel, Tapis de Pré la Joux, De Covagnys, 3 Lechereuse, Kids Club, 52 Fil Neige, 64 Mini-Gourtet, Grains d'Or Express

### Runs

- 992 OSM run ways in the box; 843 kept as run pieces (149 removed as phantoms or duplicates).
- 157 of 228 current official runs matched to OSM; 71 missing from OSM: Blanchots (Chavanette/Cubore), Cascade (Lindarets/Mossette), Covagnes (Lindarets/Mossette), Sapinette (Lindarets/Mossette), Tornafou (Lindarets/Mossette), La Ferme (Lindarets/Mossette), Glisse (Super Morzine), Alpage de Seraussaix (Super Morzine), Plan des Bolles (Super Morzine), Bleue Surf (Arare/Hauts-Forts), Zone Débutants (Nyon), Les Poireaux (Nyon), L'Aigle Noir (Nyon), Nabor (Pleney), Daim (Pleney), Olympique Partie Basse (Pleney), Débutant (Super Chatel), Poussin (Super Chatel), Tapis Super (Super Chatel), Chanterelle (Super Chatel), Chermeu (Super Chatel), Piste Green (Super Chatel), Le Boude Superieure (Super Chatel), Maxime (Super Chatel), Le Boude Inferieure (Super Chatel), Chermillon Bleu (Super Chatel), Chermillon Inferieure (Super Chatel), La Variante (Super Chatel), L'Aity Superieure (Linga), L'Aity Inferieure (Linga), Le Stade du Linga (Linga), Le Stade de la Forgne (Linga), L'Aity (Linga), Douanier (Barbossine), Contrebandiers (Barbossine), Les Covagnys (Pré la Joux), Tapis (Pré la Joux), Les Rennes (Pré la Joux), Les Renards Inferieure (Pré la Joux), Blanchot Bas (Braitaz), Stade Slalom (Braitaz), Bamby (Cret-Beni), Dahu (Cret-Beni), Biche Bas (Cret-Beni), Huski 1 (Cret-Beni), Huski 2 (Cret-Beni), Renard (Cret-Beni), Stade Slalom (Cret-Beni), Chable (Cret-Beni), Loup (Cret-Beni), La Chapelle (Champéry / Les Crosets), Le Hameau (Champéry / Les Crosets), Mossettes Grand Conche (Champéry / Les Crosets), Les Cases (Champéry / Les Crosets), Bochasses (Morgins / Champoussin), Bochasses par Restaurant (Morgins / Champoussin), Corbeau A (Morgins / Champoussin), Corbeau B (Morgins / Champoussin), Ecottis (Morgins / Champoussin), Foilleuse (Morgins / Champoussin), Gueilly-Champoussin (Morgins / Champoussin), Pertuis (Morgins / Champoussin), Planaille (Morgins / Champoussin), Sepaya (Morgins / Champoussin), Champeys (Morgins / Champoussin), Culet (Morgins / Champoussin), Foilleuse les Bochasses (Morgins / Champoussin), L'Hermine (Morgins / Champoussin), La Chaux (Morgins / Champoussin), Les Chapelles (Morgins / Champoussin), Plan-Joyeux (Morgins / Champoussin).
- Named OSM runs not on the official list (kept with OSM colour): 36, 54, 56, Accès TK Cuboré, Aigle Rouge, Aigle noir, Ambresalle, Arare, Barbossine, Blanchot, Bleuet, Bouquetin, Bruyère, Cabri, Campanule, Cerf, Chamois, Chapelle, Chardon Bleu, Chaux Longe, Chavanette (Le Mur Suisse), Chemin Rural du Riz à l'Auboury, Chemin des Jeurs, Chevreuil, Col Vert, Col de Croix, Combe du Machon, Combe à Floret, Combette, Coutalays, Crocus, Crozats, Crête, Cyclamen, Eglantine, Epervier, Espace Dromonts, Fenerêts, Free Ride, Gazelle, Gelinotte, Gentiane, Golf Les Gets, Hermine, Huskye, Indiens, Jean Bernard, Jonction Mossettes, L'Aity, L'Alpage, Le Corbeau, Le Snowpark des Gets, Le Stade, Les Combes, Les Rennes, Les Trembles, Lil'Stash, Lièvre, Marmotte, Mercheuson - Planachaux, Montée du Sirius, Mosettes, Mossettes, Mouflon, Myrtilles, Mélèzes, Onnaz-Chermeu, Orchis, Ourson, Parchets, Patenaille, Pauvre Conche, Perce-Neige, Piste Bleue, Piste C, Piste D', Piste Mauve, Piste N, Piste Pastorale du Follière, Piste V, Piste des Cowboys, Piste des Indiens, Piste entrainement ski club, Place Centrale, Place Jean Vuarnet, Place du Snow, Planachaux - Crosets, Planachaux - Grand Paradis, Pointe, Portes du Soleil, Proclou 1re Glisse, Prodains, Prolays, Promenade du Festival, Promenade du Pas du Lac, Recon, Reine des Pres, Renardière, Rhodo, Rhodos, Route de Planachaux, Route de l'Alpage, Route de la Joux Verte, Route des Crozats, Route des Lindarets, Route du Clos Baron, Rue des Traineaux, Sanglier, Sautenailles, Snowcross Crosats, Snowcross La Frontalière, Snowcross Marmottes, Snowcross Pschott, Snowpark Arare, Snowpark Chapelle, Stade, Stade Grande Ours, Séraussaix, The Stash, The Stash Main Street, The Stash sous le Télésiège, Tovassière, Tulipe, Tête du Tronchey, Uski, Violette, Vorosses, Yéti, Zone Vidéo, snowpark.
- Piste length on the map by kind: B 197.6 km, G 29.1 km, K 20.8 km, P 7.5 km, R 104.7 km, U 18.0 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| La Terrasse des Lindarets | — | 1471 |
| The Crêperie of Les Crosets | — | 1672 |
| Bar restaurant les Portes du Soleil | — | 1497 |
| Cantine de Barmaz | — | 1492 |
| Cantine Sur Coux | — | 1367 |
| Restaurant Le Blattin | — | 1725 |
| Restaurant d'alpage de Tovassière | — | 1686 |
| Les Alpages | — | 1510 |
| Cantine des Dents Blanches | — | 1496 |
| Buvette Chez Yoyo & Jibi | — | 1851 |
| Restaurant les Clarines | — | 1470 |
| The Refuge des Brochaux | — | 1583 |
| Perrières Snack | — | 1118 |
| Restaurant Gîte Alpage La Chaux | — | 1705 |
| La Ferme des Lindarets | — | 1465 |
| Hôtel Restaurant Mountain Lodge | — | 1656 |
| Abricotine Refuge | — | 1582 |
| Snack Le Pleney - Les Portes du Soleil | — | 1492 |
| Restaurant La Pointe Plein Ciel | — | 1787 |
| Le Mousseron altitude restaurant | — | 1409 |
| Mamo's Café | — | 1495 |
| O'padcha Restaurant | — | 2132 |
| Mountain Piz'Burg Restaurant | — | 1813 |
| Restaurant Les Prodains | — | 1176 |
| Restaurant La Pointe de Nyon | — | 1421 |
| Cookie Café Mossettes | — | 2230 |
| Refuge du Corbeau | — | 1651 |
| Refuge de Bonavau | — | 1547 |
| Buvette d'alpage La Bourri | — | 1595 |
| Les Aiguillettes altitude restaurant | — | 1803 |
| Ski-Club Chalet | — | 1555 |
| Restaurant La Croix de Culet | — | 1931 |
| Cantine des Rives | — | 1177 |
| Restaurant de la Foilleuse | — | 1814 |
| Cantine Lapisa | — | 1794 |
| Refuge de Chésery | — | 1981 |
| Mountain restaurant Le Chalet de Théo | — | 1435 |
| Ferme auberge Chez Denis | — | 1650 |
| Mountain restaurant La Terrasse du Morclan | — | 1629 |
| Mountain restaurant La Folie des Neiges | — | 1639 |
| Mountain restaurant Le Fantaski | — | 1645 |
| Mountain restaurant Les Portes du Soleil | — | 1527 |
| Mountain restaurant La Ferme des Pistes "Luessert" | — | 1705 |
| Restaurant La Perdrix Blanche | — | 1294 |
| Snack Bar d'altitude Les Combes | — | 1821 |
| Bar Restaurant Plaine Dranse Vuarand | — | 1637 |
| Mountain restaurant l'Oxxy Peak 1660 | — | 1649 |
| Mountain restaurant Chez Crépy | — | 1639 |
| Mountain restaurant Bistro du Col de Bassachaux (La Haute Bise) | — | 1788 |
| Mountain restaurant Le Bois Prin | — | 1640 |
| Mountain restaurant L'Etable | — | 1644 |
| Crêperie La Tane Ô Marmottes | — | 1647 |
| Bergrestaurant La Leiche | — | 1692 |
| Restaurant le Passe Montagne | — | 1821 |
| L'Alpage du Crôt | — | 1592 |
| Chalet Neuf alpine restaurant | — | 1692 |
| Auberge du Mont-Rond | — | 938 |
| Le Refuge | — | 1624 |
| Le Chalet du Verard | — | 1078 |
| Restaurant des Bochasses | — | 1729 |
| Restaurant Le Tseudron | — | 1339 |
| Les Clavets Alpine Club | — | 1602 |
| Mountain chalet restaurant Chaux Fleurie | — | 1735 |
| Restaurant - agriturismo du Vieux They | — | 1436 |
| Le Crêt-Béni mountain restaurant | — | 1296 |
| Hotel-Restaurant The Télécabine | — | 1676 |
| Restaurant Chez Gaby 1670 | — | 1682 |
| La Ferme à Gaby | — | 1665 |
| Restaurant Le Virage | — | 1555 |
| At 17 La Buvette | — | 1313 |
| Mountain restaurant L'Alpage | — | 1643 |
| Mountain restaurant Le Crêt Châtel | — | 1353 |
| Mountain restaurant L'Empreinte | — | 1645 |
| Chalet d'alpage de Barbossine | — | 1617 |
| Les Marmottes restaurant | — | 1499 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Morzine | 2229 | 561 | 164 | 46.1729, 6.6964, 46.1892, 6.7169 |
| Les Gets | 1633 | 690 | 141 | 46.1489, 6.654, 46.1612, 6.6767 |
| Avoriaz | 260 | 172 | 20 | 46.1869, 6.7663, 46.1979, 6.7803 |
| Montriond | 611 | 146 | 26 | 46.1925, 6.6877, 46.2029, 6.6981 |
| Les Lindarets | 49 | 11 | 5 | 46.2073, 6.7713, 46.2125, 6.7775 |
| Les Prodains | 105 | 36 | 4 | 46.1876, 6.7467, 46.1907, 6.7556 |
| Châtel | 1495 | 467 | 33 | 46.2554, 6.8272, 46.2794, 6.8522 |
| La Chapelle-d'Abondance | 611 | 194 | 14 | 46.2908, 6.7745, 46.2998, 6.8024 |
| Champéry | 745 | 267 | 12 | 46.1684, 6.8613, 46.1843, 6.8783 |
| Les Crosets | 78 | 24 | 3 | 46.1815, 6.8303, 46.1878, 6.8399 |
| Champoussin | 94 | 32 | 1 | 46.2053, 6.859, 46.21, 6.8677 |
| Morgins | 667 | 281 | 12 | 46.2355, 6.8497, 46.2444, 6.8715 |
| Torgon | 204 | 121 | 3 | 46.314, 6.8709, 46.3224, 6.8826 |

### Transport links

0 bus and 5 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 310,999 |
| hm.txt | 538,448 |
| osm_towns.json | 1,525,163 |
| spots.json | 20,246 |
| roads.json | 100,454 |
| patches.json | 4,475 |
| runs_official.json | 306 |
| lifts_official.json | 44,622 |
| forest.txt | 269,224 |

### Mismatch log

- **lift / altitude-from-terrain** (135)
  - Crosets: no official base/top altitude, terrain heights used
  - Pauvre Conche: no official base/top altitude, terrain heights used
  - Ripaille 1: no official base/top altitude, terrain heights used
  - Mossettes (Les Crosets): no official base/top altitude, terrain heights used
  - Prolays: no official base/top altitude, terrain heights used
  - Chaux des Rosées: no official base/top altitude, terrain heights used
  - Des Rochassons: no official base/top altitude, terrain heights used
  - Morgins: no official base/top altitude, terrain heights used
  - Chaux: no official base/top altitude, terrain heights used
  - Aiguille des Champeys: no official base/top altitude, terrain heights used
  - Champery-Croix de Culet: no official base/top altitude, terrain heights used
  - Marcheuson: no official base/top altitude, terrain heights used
  - Planachaux: no official base/top altitude, terrain heights used
  - Grand Conche: no official base/top altitude, terrain heights used
  - Mossettes: no official base/top altitude, terrain heights used
  - Ripaille 2: no official base/top altitude, terrain heights used
  - Champey: no official base/top altitude, terrain heights used
  - Morclan: no official base/top altitude, terrain heights used
  - Super-Châtel: no official base/top altitude, terrain heights used
  - Des Coqs 1: no official base/top altitude, terrain heights used
  - Des Bossons: no official base/top altitude, terrain heights used
  - De Barbossine: no official base/top altitude, terrain heights used
  - Tour de Don: no official base/top altitude, terrain heights used
  - Chermeu: no official base/top altitude, terrain heights used
  - Corbeau: no official base/top altitude, terrain heights used
  - Ecottis: no official base/top altitude, terrain heights used
  - Chalet Neuf 1: no official base/top altitude, terrain heights used
  - Derriere-Pertuis: no official base/top altitude, terrain heights used
  - Sepaya I: no official base/top altitude, terrain heights used
  - Grand Paradis: no official base/top altitude, terrain heights used
  - Chavanette: no official base/top altitude, terrain heights used
  - Chavanette 2: no official base/top altitude, terrain heights used
  - Choucas: no official base/top altitude, terrain heights used
  - Fornet: no official base/top altitude, terrain heights used
  - Stade: no official base/top altitude, terrain heights used
  - Lindarets: no official base/top altitude, terrain heights used
  - Seraussaix: no official base/top altitude, terrain heights used
  - Proclou: no official base/top altitude, terrain heights used
  - Grandes Combes: no official base/top altitude, terrain heights used
  - Chaux Fleurie: no official base/top altitude, terrain heights used
  - Les Combes: no official base/top altitude, terrain heights used
  - Hameau: no official base/top altitude, terrain heights used
  - Cubore: no official base/top altitude, terrain heights used
  - Cubore Morzine: no official base/top altitude, terrain heights used
  - Cubore Montriond: no official base/top altitude, terrain heights used
  - Tour: no official base/top altitude, terrain heights used
  - Lechere: no official base/top altitude, terrain heights used
  - Du Rubis: no official base/top altitude, terrain heights used
  - De Pré la Joux: no official base/top altitude, terrain heights used
  - Petit-Châtel: no official base/top altitude, terrain heights used
  - Brochaux: no official base/top altitude, terrain heights used
  - Baron: no official base/top altitude, terrain heights used
  - Zore: no official base/top altitude, terrain heights used
  - Ecoles 1: no official base/top altitude, terrain heights used
  - Chapelle: no official base/top altitude, terrain heights used
  - Des Trashers: no official base/top altitude, terrain heights used
  - Chavanette 1: no official base/top altitude, terrain heights used
  - Plateau: no official base/top altitude, terrain heights used
  - Belvédère: no official base/top altitude, terrain heights used
  - De Cornebois: no official base/top altitude, terrain heights used
  - De la Crusaz: no official base/top altitude, terrain heights used
  - Dromonts 2: no official base/top altitude, terrain heights used
  - Du Queyset: no official base/top altitude, terrain heights used
  - Rosta: no official base/top altitude, terrain heights used
  - De l'Echo Alpin: no official base/top altitude, terrain heights used
  - Des Mouilles: no official base/top altitude, terrain heights used
  - Du Pleney: no official base/top altitude, terrain heights used
  - Ranfoilly Express: no official base/top altitude, terrain heights used
  - Cret-Beni: no official base/top altitude, terrain heights used
  - Le Bambi: no official base/top altitude, terrain heights used
  - Les Pres 2: no official base/top altitude, terrain heights used
  - Les Pres 1: no official base/top altitude, terrain heights used
  - La Combe: no official base/top altitude, terrain heights used
  - Les Fontaines: no official base/top altitude, terrain heights used
  - La Panthiaz: no official base/top altitude, terrain heights used
  - Onnaz: no official base/top altitude, terrain heights used
  - De Chaux Longe: no official base/top altitude, terrain heights used
  - Des Contrebandiers: no official base/top altitude, terrain heights used
  - Les Têtes: no official base/top altitude, terrain heights used
  - Des Fys: no official base/top altitude, terrain heights used
  - Des Raverettes: no official base/top altitude, terrain heights used
  - Nauchets Express: no official base/top altitude, terrain heights used
  - Chamossière: no official base/top altitude, terrain heights used
  - De Nyon: no official base/top altitude, terrain heights used
  - Du Pré Favre: no official base/top altitude, terrain heights used
  - De Braitaz: no official base/top altitude, terrain heights used
  - Gueilly: no official base/top altitude, terrain heights used
  - Baby Planachaux: no official base/top altitude, terrain heights used
  - Chavannes: no official base/top altitude, terrain heights used
  - Mont-Chéry gondola: no official base/top altitude, terrain heights used
  - La Croix: no official base/top altitude, terrain heights used
  - Super: no official base/top altitude, terrain heights used
  - Perrières Express: no official base/top altitude, terrain heights used
  - Pointe de Nyon: no official base/top altitude, terrain heights used
  - Des Coqs 2: no official base/top altitude, terrain heights used
  - Geant: no official base/top altitude, terrain heights used
  - Sepaya Ii: no official base/top altitude, terrain heights used
  - Bochasses: no official base/top altitude, terrain heights used
  - Prodains 3S: no official base/top altitude, terrain heights used
  - Du Poireau 2: no official base/top altitude, terrain heights used
  - Du Poireau 1: no official base/top altitude, terrain heights used
  - De Nabor: no official base/top altitude, terrain heights used
  - Bouchet: no official base/top altitude, terrain heights used
  - Mas Verjus: no official base/top altitude, terrain heights used
  - Ecoles 2: no official base/top altitude, terrain heights used
  - Dromonts 1: no official base/top altitude, terrain heights used
  - Barmettes: no official base/top altitude, terrain heights used
  - Arare1: no official base/top altitude, terrain heights used
  - Des Poussinets: no official base/top altitude, terrain heights used
  - Des Debutants: no official base/top altitude, terrain heights used
  - Des Poussins: no official base/top altitude, terrain heights used
  - Des Coquelets: no official base/top altitude, terrain heights used
  - Pre de la Vieille: no official base/top altitude, terrain heights used
  - Le Dahu: no official base/top altitude, terrain heights used
  - Portes du Soleil: no official base/top altitude, terrain heights used
  - Gabelou: no official base/top altitude, terrain heights used
  - La Truche: no official base/top altitude, terrain heights used
  - Pointe de l'au: no official base/top altitude, terrain heights used
  - Gourtet: no official base/top altitude, terrain heights used
  - Culet: no official base/top altitude, terrain heights used
  - Snowly I: no official base/top altitude, terrain heights used
  - Chalet Neuf 2: no official base/top altitude, terrain heights used
  - Chapelle (Les Crosets): no official base/top altitude, terrain heights used
  - Prodains: no official base/top altitude, terrain heights used
  - Ardent: no official base/top altitude, terrain heights used
  - Arare 2: no official base/top altitude, terrain heights used
  - Cases: no official base/top altitude, terrain heights used
  - Les Troncs: no official base/top altitude, terrain heights used
  - Du Douanier: no official base/top altitude, terrain heights used
  - De Pierre Longue: no official base/top altitude, terrain heights used
  - Du Linga: no official base/top altitude, terrain heights used
  - Du Lac: no official base/top altitude, terrain heights used
  - Conche: no official base/top altitude, terrain heights used
  - Lac-Intrets: no official base/top altitude, terrain heights used
  - Du Stade: no official base/top altitude, terrain heights used
- **lift / joined** (2)
  - OSM 317027129 + 704966470, 704966473: one lift line (build.py CHAIN)
  - OSM 30685905 + 704966471, 704966472: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (11)
  - official lift De l'Aiglon has no OSM line: not drawn
  - official lift Viking has no OSM line: not drawn
  - official lift Tapis de Nabor has no OSM line: not drawn
  - official lift Tapis Super-Châtel has no OSM line: not drawn
  - official lift Tapis de Pré la Joux has no OSM line: not drawn
  - official lift De Covagnys has no OSM line: not drawn
  - official lift 3 Lechereuse has no OSM line: not drawn
  - official lift Kids Club has no OSM line: not drawn
  - official lift 52 Fil Neige has no OSM line: not drawn
  - official lift 64 Mini-Gourtet has no OSM line: not drawn
  - official lift Grains d'Or Express has no OSM line: not drawn
- **lift / name-only** (2)
  - OSM 49511437 drag_lift 'Stade': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 24898740 platter 'Corbeau': same name as an official lift that has its own OSM way: not that lift, left out
- **lift / osm-not-official** (38)
  - OSM 23275859 gondola 'Grande Terche' not in the official list: left out
  - OSM 29286845 platter 'Surf' not in the official list: left out
  - OSM 30626904 chair_lift 'Charniaz Express' not in the official list: left out
  - OSM 30961292 chair_lift 'Folliets du Golf' not in the official list: left out
  - OSM 31770796 t-bar 'Conche 2000' not in the official list: left out
  - OSM 31770797 chair_lift 'Tronchey' not in the official list: left out
  - OSM 31770798 t-bar 'Djeu des Têtes' not in the official list: left out
  - OSM 49511432 chair_lift 'Chéry Nord' not in the official list: left out
  - OSM 49511439 chair_lift 'La Pointe' not in the official list: left out
  - OSM 53180783 chair_lift 'Planeys' not in the official list: left out
  - OSM 53183269 drag_lift 'Turche' not in the official list: left out
  - OSM 55037927 gondola 'Essert' not in the official list: left out
  - OSM 55038474 platter 'Corne 2' not in the official list: left out
  - OSM 96360500 chair_lift 'Atray' not in the official list: left out
  - OSM 147476688 drag_lift 'Vieux Chêne' not in the official list: left out
  - OSM 147533117 drag_lift 'Boule de Gomme' not in the official list: left out
  - OSM 147533118 drag_lift 'Mouille au Roy' not in the official list: left out
  - OSM 151490329 platter 'Petit Covagny' not in the official list: left out
  - OSM 151490330 platter 'Grand Frémoux' not in the official list: left out
  - OSM 151490331 platter 'Petit Frémoux' not in the official list: left out
  - OSM 151490332 platter 'Lac' not in the official list: left out
  - OSM 203618751 drag_lift 'Tête des Crêts' not in the official list: left out
  - OSM 288892180 chair_lift 'Chargeau' not in the official list: left out
  - OSM 288893232 chair_lift 'Graydon' not in the official list: left out
  - OSM 297428605 platter 'Bray' not in the official list: left out
  - OSM 297428606 platter 'Esserailloux' not in the official list: left out
  - OSM 317020631 platter 'Terchette' not in the official list: left out
  - OSM 317023891 drag_lift 'Grand Cry' not in the official list: left out
  - OSM 317447558 platter 'Corne 1' not in the official list: left out
  - OSM 336811984 drag_lift 'Loy' not in the official list: left out
  - OSM 367575571 platter 'Pêche' not in the official list: left out
  - OSM 378209423 chair_lift 'Têtes' not in the official list: left out
  - OSM 776556045 platter 'Lac' not in the official list: left out
  - OSM 889626179 platter 'Follys' not in the official list: left out
  - OSM 904857550 platter 'Lanches' not in the official list: left out
  - OSM 1226916177 rope_tow 'Telecorde Mouille au Blé' not in the official list: left out
  - OSM 1450703362 rope_tow 'Ébauds' not in the official list: left out
  - OSM 1582367206 chair_lift 'Pointe Chery Express' not in the official list: left out
- **lift / skipped** (10)
  - OSM 316300475 magic_carpet Les Luttins (magic carpet: not drawn)
  - OSM 317023889 magic_carpet Tapis Chavannes (magic carpet: not drawn)
  - OSM 317023890 magic_carpet Tapis Platais (magic carpet: not drawn)
  - OSM 317029541 magic_carpet Tapis de Super Yeti (magic carpet: not drawn)
  - OSM 317254092 magic_carpet Viking (magic carpet: not drawn)
  - OSM 593806449 magic_carpet  (magic carpet: not drawn)
  - OSM 677468931 magic_carpet Pré la Joux (magic carpet: not drawn)
  - OSM 1308902671 magic_carpet Tapis de l'Aiglon (magic carpet: not drawn)
  - OSM 1325467177 magic_carpet  (magic carpet: not drawn)
  - OSM 1499143812 magic_carpet Tapis de Nabor (magic carpet: not drawn)
- **run / clipped** (3)
  - OSM 383430799 'Graydon' runs past the terrain box: clipped
  - OSM 387076910 'Follys' runs past the terrain box: clipped
  - OSM 387079469 'Graydon' runs past the terrain box: clipped
- **run / colour** (17)
  - Les Mossettes: OSM B, official R (OSM 8216220)
  - Piste B Partie Haute: OSM R, official B (OSM 30984624)
  - Blanchot Haut: OSM R, official B (OSM 31770795)
  - Les Choucas: OSM G, official B (OSM 32310289)
  - Tour de Don: OSM B, official R (OSM 45726069)
  - Le Lac: OSM R, official B (OSM 49802659)
  - Hermine: OSM B, official R (OSM 286275369)
  - Renard: OSM R, official B (OSM 286275378)
  - Barbossine: OSM R, official K (OSM 382673339)
  - Le Bouchet: OSM G, official B (OSM 693010445)
  - Le Bouchet: OSM G, official B (OSM 693010446)
  - Cubore: OSM R, official B (OSM 749945603)
  - Proclou: OSM B, official G (OSM 749952011)
  - Retour Chavanette: OSM G, official B (OSM 763210751)
  - Aller Chavanette: OSM G, official B (OSM 827705317)
  - Le Lac: OSM G, official B (OSM 1019585581)
  - Vautna: OSM K, official R (OSM 1449630618)
- **run / missing-from-osm** (71)
  - Chavanette/Cubore  Blanchots (blue): on the official list, not in OSM
  - Lindarets/Mossette  Cascade (blue): on the official list, not in OSM
  - Lindarets/Mossette  Covagnes (blue): on the official list, not in OSM
  - Lindarets/Mossette  Sapinette (blue): on the official list, not in OSM
  - Lindarets/Mossette  Tornafou (blue): on the official list, not in OSM
  - Lindarets/Mossette  La Ferme (blue): on the official list, not in OSM
  - Super Morzine 1 Glisse (green): on the official list, not in OSM
  - Super Morzine  Alpage de Seraussaix (blue): on the official list, not in OSM
  - Super Morzine  Plan des Bolles (blue): on the official list, not in OSM
  - Arare/Hauts-Forts  Bleue Surf (blue): on the official list, not in OSM
  - Nyon  Zone Débutants (green): on the official list, not in OSM
  - Nyon  Les Poireaux (blue): on the official list, not in OSM
  - Nyon  L'Aigle Noir (black): on the official list, not in OSM
  - Pleney  Nabor (blue): on the official list, not in OSM
  - Pleney  Daim (red): on the official list, not in OSM
  - Pleney  Olympique Partie Basse (black): on the official list, not in OSM
  - Super Chatel  Débutant (green): on the official list, not in OSM
  - Super Chatel  Poussin (green): on the official list, not in OSM
  - Super Chatel  Tapis Super (green): on the official list, not in OSM
  - Super Chatel  Chanterelle (blue): on the official list, not in OSM
  - Super Chatel  Chermeu (blue): on the official list, not in OSM
  - Super Chatel  Piste Green (blue): on the official list, not in OSM
  - Super Chatel  Le Boude Superieure (blue): on the official list, not in OSM
  - Super Chatel  Maxime (blue): on the official list, not in OSM
  - Super Chatel  Le Boude Inferieure (blue): on the official list, not in OSM
  - Super Chatel  Chermillon Bleu (blue): on the official list, not in OSM
  - Super Chatel  Chermillon Inferieure (red): on the official list, not in OSM
  - Super Chatel  La Variante (red): on the official list, not in OSM
  - Linga  L'Aity Superieure (red): on the official list, not in OSM
  - Linga  L'Aity Inferieure (red): on the official list, not in OSM
  - Linga  Le Stade du Linga (red): on the official list, not in OSM
  - Linga  Le Stade de la Forgne (red): on the official list, not in OSM
  - Linga  L'Aity (red): on the official list, not in OSM
  - Barbossine  Douanier (blue): on the official list, not in OSM
  - Barbossine  Contrebandiers (red): on the official list, not in OSM
  - Pré la Joux  Les Covagnys (green): on the official list, not in OSM
  - Pré la Joux  Tapis (green): on the official list, not in OSM
  - Pré la Joux  Les Rennes (red): on the official list, not in OSM
  - Pré la Joux  Les Renards Inferieure (black): on the official list, not in OSM
  - Braitaz  Blanchot Bas (blue): on the official list, not in OSM
  - Braitaz  Stade Slalom (red): on the official list, not in OSM
  - Cret-Beni  Bamby (green): on the official list, not in OSM
  - Cret-Beni  Dahu (green): on the official list, not in OSM
  - Cret-Beni  Biche Bas (blue): on the official list, not in OSM
  - Cret-Beni  Huski 1 (blue): on the official list, not in OSM
  - Cret-Beni  Huski 2 (blue): on the official list, not in OSM
  - Cret-Beni  Renard (blue): on the official list, not in OSM
  - Cret-Beni  Stade Slalom (blue): on the official list, not in OSM
  - Cret-Beni  Chable (blue): on the official list, not in OSM
  - Cret-Beni  Loup (red): on the official list, not in OSM
  - Champéry / Les Crosets 1 La Chapelle (blue): on the official list, not in OSM
  - Champéry / Les Crosets 2 Le Hameau (blue): on the official list, not in OSM
  - Champéry / Les Crosets 25 Mossettes Grand Conche (blue): on the official list, not in OSM
  - Champéry / Les Crosets 26 Les Cases (red): on the official list, not in OSM
  - Morgins / Champoussin  Bochasses (blue): on the official list, not in OSM
  - Morgins / Champoussin  Bochasses par Restaurant (blue): on the official list, not in OSM
  - Morgins / Champoussin  Corbeau A (blue): on the official list, not in OSM
  - Morgins / Champoussin  Corbeau B (blue): on the official list, not in OSM
  - Morgins / Champoussin  Ecottis (blue): on the official list, not in OSM
  - Morgins / Champoussin  Foilleuse (blue): on the official list, not in OSM
  - Morgins / Champoussin  Gueilly-Champoussin (blue): on the official list, not in OSM
  - Morgins / Champoussin  Pertuis (blue): on the official list, not in OSM
  - Morgins / Champoussin  Planaille (blue): on the official list, not in OSM
  - Morgins / Champoussin  Sepaya (blue): on the official list, not in OSM
  - Morgins / Champoussin  Champeys (red): on the official list, not in OSM
  - Morgins / Champoussin  Culet (red): on the official list, not in OSM
  - Morgins / Champoussin  Foilleuse les Bochasses (red): on the official list, not in OSM
  - Morgins / Champoussin  L'Hermine (red): on the official list, not in OSM
  - Morgins / Champoussin  La Chaux (red): on the official list, not in OSM
  - Morgins / Champoussin  Les Chapelles (red): on the official list, not in OSM
  - Morgins / Champoussin  Plan-Joyeux (red): on the official list, not in OSM
- **run / osm-not-official** (292)
  - OSM 8215546 'Stade' (R, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 8216161 '36' (R, Morgins / Champoussin) is not on the official list: kept with OSM colour
  - OSM 8216287 'Planachaux - Grand Paradis' (U, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 8216378 'Mercheuson - Planachaux' (B, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 8216490 'Jean Bernard' (B, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 8216509 'Mossettes' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 23657268 'Portes du Soleil' (B, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 24898728 'Barbossine' (U, Super Chatel) is not on the official list: kept with OSM colour
  - OSM 24898741 'Le Corbeau' (K, Super Chatel) is not on the official list: kept with OSM colour
  - OSM 24916427 'Combe du Machon' (U, Arare/Hauts-Forts) is not on the official list: kept with OSM colour
  - OSM 26268613 'Piste Bleue' (U, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 26268617 'Planachaux - Grand Paradis' (U, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 26268619 'Planachaux - Grand Paradis' (U, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 29145825 'Planachaux - Grand Paradis' (U, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 29285757 'Patenaille' (U, Chavanette/Cubore) is not on the official list: kept with OSM colour
  - OSM 29286847 'Zone Vidéo' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 29286942 'Snowcross Pschott' (U, Chavanette/Cubore) is not on the official list: kept with OSM colour
  - OSM 29287628 'Chavanette (Le Mur Suisse)' (U, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 30353774 'Chapelle' (P, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 30481274 'Blanchot' (R, Chavanette/Cubore) is not on the official list: kept with OSM colour
  - OSM 30481828 'Snowcross Marmottes' (U, Chavanette/Cubore) is not on the official list: kept with OSM colour
  - OSM 30481930 'Snowcross Pschott' (U, Chavanette/Cubore) is not on the official list: kept with OSM colour
  - OSM 30684744 'Combette' (U, Arare/Hauts-Forts) is not on the official list: kept with OSM colour
  - OSM 30686356 'Gentiane' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 30750444 'Le Stade' (R, Linga) is not on the official list: kept with OSM colour
  - OSM 30751810 'Pauvre Conche' (R, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 30752502 'Eglantine' (R, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 30923388 'Snowcross Crosats' (U, Arare/Hauts-Forts) is not on the official list: kept with OSM colour
  - OSM 30923985 'Fenerêts' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 30958032 'Snowcross La Frontalière' (U, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 30985473 'Chapelle' (P, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 30985622 'The Stash' (P, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 31349051 'Cerf' (R, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 31349263 'Uski' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 31738080 'Cerf' (R, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 31738083 'Cerf' (R, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 31738086 'Hermine' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 31770802 'Conches' (B, Braitaz) is not on the official list: kept with OSM colour
  - OSM 32285823 'Place Centrale' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 32310281 'Tulipe' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 32344720 'Renardière' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 32344723 'Myrtilles' (K, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 32344725 'Ambresalle' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 32344726 'Rhodos' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 32344727 'Violette' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 32381936 'Crocus' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 45666717 'Recon' (B, Braitaz) is not on the official list: kept with OSM colour
  - OSM 45666718 'Djeu des Têtes' (R, Braitaz) is not on the official list: kept with OSM colour
  - OSM 45666719 'Conches' (R, Braitaz) is not on the official list: kept with OSM colour
  - OSM 45726070 'Onnaz-Chermeu' (B, Barbossine) is not on the official list: kept with OSM colour
  - OSM 45815043 'Itinénaire Tronchey' (U, Barbossine) is not on the official list: kept with OSM colour
  - OSM 49444498 'Tovassière' (B, Morgins / Champoussin) is not on the official list: kept with OSM colour
  - OSM 49511431 'Gazelle' (K, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 49511433 'Marmotte' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 49511434 'Mouflon' (U, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 49511435 'Chevreuil' (K, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 49511441 'Epervier' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 49511445 'Violette' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 49511446 'Gentiane' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 49511447 'Gentiane' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 49532856 'Rhodo' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 53180784 'Bouquetin' (U, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 53180785 'Lièvre' (U, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 53181064 'Ourson' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 53183214 'Mélèzes' (R, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 53183255 'Sautenailles' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 53183263 'Yéti' (K, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 53183533 'Renardière' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 96360499 'Piste V' (R, Pleney) is not on the official list: kept with OSM colour
  - OSM 96364602 'Bruyère' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 96364682 'Gentiane' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 96364683 'Gentiane' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 100501829 'Campanule' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 100501849 'Reine des Pres' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 157395550 'Chaux Longe' (B, Barbossine) is not on the official list: kept with OSM colour
  - OSM 157395611 'Tête du Tronchey' (B, Barbossine) is not on the official list: kept with OSM colour
  - OSM 168362149 'Marmotte' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 258907441 'Cabri' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 258907447 'Stade Grande Ours' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 259080839 'Mélèzes' (R, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 274568548 'Route de Planachaux' (U, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 274579770 'Planachaux - Crosets' (B, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 274712178 'Chemin des Jeurs' (B, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 280176509 'Aigle noir' (U, Nyon) is not on the official list: kept with OSM colour
  - OSM 280421812 'Chamois' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 286275365 'Chardon Bleu' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 286275370 'Golf Les Gets' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 286275371 'Piste C' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 286275377 'Piste N' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 288894865 'Graydon bis' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 290408499 'Chamois' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 291126367 'Vorosses' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 303636674 'Gentiane' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 303878900 'Aigle Rouge' (R, Nyon) is not on the official list: kept with OSM colour
  - OSM 316300479 'Ludoffaz' (G, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 316300480 'Corne Bleue' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 316300481 'Corne Noire' (K, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 316300482 'Corne Rouge' (R, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 316300488 'Grand Frémoux' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 316300491 'Le Lac' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 316300493 'Petit Frémoux' (G, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 316597908 'Route de la Joux Verte' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 318287421 'La Bray' (G, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 318287423 'Terchette' (G, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 318287425 'Les Têtes' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 318287431 'Graydon bis' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 320695589 'Montée du Sirius' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 320695591 'Place du Snow' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 320695593 'Route de l'Alpage' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 323640994 'Rue des Traineaux' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 323640995 'Route des Crozats' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 325397238 'Promenade du Festival' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 325494213 'Montée du Sirius' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 325510958 'Place Jean Vuarnet' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 325516884 'Rue des Traineaux' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 325534150 'Mosettes' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 325534151 'Combe à Floret' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 325549569 'Mossettes' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 325549570 'Prolays' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 325866809 'Séraussaix' (G, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 327863772 'Parchets' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 327863773 'Route de la Joux Verte' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 327863776 'Parchets' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 327863778 'Route des Lindarets' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 328934893 'Prolays' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 328934896 'Prolays' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 328934901 'Mossettes' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 330406750 'Chemin Forestier des Follys' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 330406751 'Chemin Forestier des Follys' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 330406752 'Follys' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 332240211 'La Grande Terche' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 332240675 'La Grande Terche' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 332241796 'La Grande Terche' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 332242006 'Chemin Forestier des Follys' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 376346597 'Route du Clos Baron' (G, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 376346694 'Ourson' (G, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 376346911 'Ourson' (G, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 376371971 'Hermine' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 376371974 'Sanglier' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 376372736 'Sanglier' (G, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 376372737 'Piste Pastorale du Follière' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 376374286 'Cerf' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 376375533 'Piste Pastorale du Follière' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 377609038 'Les Rennes' (R, Pré la Joux) is not on the official list: kept with OSM colour
  - OSM 378051662 'Les Combes' (R, Linga) is not on the official list: kept with OSM colour
  - OSM 382669305 'Tête du Tronchey' (B, Barbossine) is not on the official list: kept with OSM colour
  - OSM 382669400 'Tête du Tronchey' (B, Barbossine) is not on the official list: kept with OSM colour
  - OSM 382672288 'Col de Croix' (R, Barbossine) is not on the official list: kept with OSM colour
  - OSM 382672289 'Col de Croix' (R, Barbossine) is not on the official list: kept with OSM colour
  - OSM 382672509 'Col de Croix' (B, Barbossine) is not on the official list: kept with OSM colour
  - OSM 382672887 'Tête du Tronchey' (B, Barbossine) is not on the official list: kept with OSM colour
  - OSM 383059250 'Col de Croix' (R, Barbossine) is not on the official list: kept with OSM colour
  - OSM 383059251 'Col de Croix' (R, Barbossine) is not on the official list: kept with OSM colour
  - OSM 383116044 'Col Vert' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 383116045 'Chemin Rural du Riz à l'Auboury' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 383249674 'Recon' (B, Braitaz) is not on the official list: kept with OSM colour
  - OSM 383420833 'Marmotte' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 383420835 'Marmotte' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 383422563 'Marmotte' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 383422564 'Marmotte' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 383430784 'Chargeau' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 383430785 'Graydon bis' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 383430788 'La Grande Terche' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 383430799 'Graydon' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 383430801 'Graydon bis' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 383430804 'Graydon bis' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 387076910 'Follys' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 387078138 'Follys' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 387079469 'Graydon' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 387309742 'Le Lac' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 387311517 'Retour village' (R, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 387311684 'Petit Covagny' (G, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 403535675 'Lac Léman' (R, Barbossine) is not on the official list: kept with OSM colour
  - OSM 420518194 'Parchets' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 420518195 'Route des Lindarets' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 420518200 'Prolays' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 420620984 'Place Jean Vuarnet' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 420620995 'Promenade du Pas du Lac' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 420620997 'Prolays' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 421476758 'Arare' (P, Arare/Hauts-Forts) is not on the official list: kept with OSM colour
  - OSM 422737342 'L'Alpage' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 422737351 'Jonction Mossettes' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 440013121 'Parchets' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 440013122 'Parchets' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 446569621 'Prolays' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 499629426 'Séraussaix' (G, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 503236772 'L'Alpage' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 545358494 'Proclou 1re Glisse' (G, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 626206813 'Coutalays' (R, Nyon) is not on the official list: kept with OSM colour
  - OSM 626396637 'Sautenailles' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 693011919 'Bruyère' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 693056538 'Orchis' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 693056544 'Bleuet' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 693056545 'Cyclamen' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 693056546 'Piste des Indiens' (G, Chavannes) is not on the official list: kept with OSM colour
  - OSM 693056547 'Perce-Neige' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 699212688 'Corne Rouge' (R, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 704940742 'Place du Snow' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 749926519 'Prodains' (G, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 749926521 'Crozats' (K, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 749945606 'Accès TK Cuboré' (B, Chavanette/Cubore) is not on the official list: kept with OSM colour
  - OSM 749952009 'Snowpark Chapelle' (P, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 749952015 'Lil'Stash' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 750073700 'The Stash sous le Télésiège' (P, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 750073701 'The Stash Main Street' (P, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 750073702 'Mossettes' (G, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 750073703 'Prolays' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 750073711 'Espace Dromonts' (G, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 787880622 'Crozats' (K, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 818692406 'Graydon bis' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 818692407 'Graydon' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 818829954 'Rue des Traineaux' (B, Plateau/Station) is not on the official list: kept with OSM colour
  - OSM 820113468 'Chargeau' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 827705316 'Crête' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 904857549 'La Chanterelle' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 904857551 'Les Lanches' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 904857552 'Les Lanches' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 904857553 'La Chanterelle' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 904857554 'Les Lanches' (G, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 904857555 'Terchette' (G, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 908938561 '36' (K, Morgins / Champoussin) is not on the official list: kept with OSM colour
  - OSM 938161597 'Recon' (B, Braitaz) is not on the official list: kept with OSM colour
  - OSM 945022529 'Aigle Rouge' (R, Nyon) is not on the official list: kept with OSM colour
  - OSM 945022530 'Pointe' (R, Nyon) is not on the official list: kept with OSM colour
  - OSM 973515328 'Marmotte' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 973515329 'Marmotte' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 982177802 'Huskye' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 1010800523 'L'Aity' (R, Linga) is not on the official list: kept with OSM colour
  - OSM 1019604396 'L'Ecuelle' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 1052674062 'Follys' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1055322363 'Planachaux - Grand Paradis' (U, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 1055327428 'Piste Mauve' (G, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1067741854 'L'Alpage' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 1067741855 'L'Alpage' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 1069028870 'Séraussaix' (B, Super Morzine) is not on the official list: kept with OSM colour
  - OSM 1081167896 'Uski' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 1081167897 'Sanglier' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 1081167905 'Route du Clos Baron' (G, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 1081167906 'Sanglier' (B, Cret-Beni) is not on the official list: kept with OSM colour
  - OSM 1081722238 'Mélèzes' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1081727820 'Les Têtes' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1081727821 'Les Têtes' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1081727822 'La Grande Terche' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1081727824 'La Grande Terche' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1081727825 'La Grande Terche' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1081727826 'Le Lac' (B, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1081737839 'Free Ride' (P, Chamossiere) is not on the official list: kept with OSM colour
  - OSM 1082706567 'Tête du Tronchey' (B, Barbossine) is not on the official list: kept with OSM colour
  - OSM 1082753567 'Col de Croix' (R, Barbossine) is not on the official list: kept with OSM colour
  - OSM 1126340610 'Mossettes' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 1126340611 'Mossettes' (B, Lindarets/Mossette) is not on the official list: kept with OSM colour
  - OSM 1135488580 'Ambresalle' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1143789809 'Gentiane' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1143796350 'Pointe' (R, Nyon) is not on the official list: kept with OSM colour
  - OSM 1153913044 'Chavanette (Le Mur Suisse)' (K, Champéry / Les Crosets) is not on the official list: kept with OSM colour
  - OSM 1159663179 'Les Trembles' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1227036604 'Les Trembles' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1227036605 'Les Trembles' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1227783080 'Follys' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1255615313 'Snowpark Arare' (B, Arare/Hauts-Forts) is not on the official list: kept with OSM colour
  - OSM 1255619936 'snowpark' (B, Arare/Hauts-Forts) is not on the official list: kept with OSM colour
  - OSM 1306337212 'Renardière' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1306337218 'Eglantine' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1306337219 'Ambresalle' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1306337221 'Eglantine' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1324639069 'Gelinotte' (R, Braitaz) is not on the official list: kept with OSM colour
  - OSM 1324639152 'Gelinotte' (R, Braitaz) is not on the official list: kept with OSM colour
  - OSM 1324639153 'Chemin Rural du Riz à l'Auboury' (G, Braitaz) is not on the official list: kept with OSM colour
  - OSM 1360634554 'Piste D'' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 1422365980 'Bruyère' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 1422365981 'Bruyère' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 1424422953 'Piste V' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 1448462122 '54' (B, Braitaz) is not on the official list: kept with OSM colour
  - OSM 1448462123 '56' (R, Braitaz) is not on the official list: kept with OSM colour
  - OSM 1452199596 'Les Trembles' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1452199597 'Les Trembles' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1452304605 'Vorosses' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1469844241 'Bleuet' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1470266923 'Piste des Cowboys' (G, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1473301560 'Rhodo' (R, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1473536542 'Marmotte' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1475937886 'Chardon Bleu' (B, Pleney) is not on the official list: kept with OSM colour
  - OSM 1478786399 'La Grande Terche' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1479236752 'Chamois' (R, Mont-Chéry) is not on the official list: kept with OSM colour
  - OSM 1482245586 'Renardière' (B, Perrières / Rosta) is not on the official list: kept with OSM colour
  - OSM 1482903274 'Cyclamen' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1489099570 'Piste des Cowboys' (G, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1489109363 'Indiens' (G, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1489109364 'Gentiane' (B, Chavannes) is not on the official list: kept with OSM colour
  - OSM 1553376436 'L'Aity' (R, Linga) is not on the official list: kept with OSM colour
  - OSM 1553904623 'Piste entrainement ski club' (R, Linga) is not on the official list: kept with OSM colour
  - OSM 1569229807 'Le Snowpark des Gets' (P, Chavannes) is not on the official list: kept with OSM colour
- **run / removed** (149)
  - OSM 31770802 'Conches' 472 m: scope: Torgon
  - OSM 45666718 'Djeu des Têtes' 1688 m: scope: Torgon
  - OSM 45666719 'Conches' 337 m: scope: Torgon
  - OSM 45815043 'Itinénaire Tronchey' 872 m: scope: Torgon
  - OSM 45817115 '' 379 m: scope: Torgon
  - OSM 288894865 'Graydon bis' 229 m: scope: Roc d'Enfer
  - OSM 316300479 'Ludoffaz' 115 m: scope: Abondance
  - OSM 316300480 'Corne Bleue' 1206 m: scope: Abondance
  - OSM 316300481 'Corne Noire' 533 m: scope: Abondance
  - OSM 316300482 'Corne Rouge' 811 m: scope: Abondance
  - OSM 316300488 'Grand Frémoux' 1254 m: scope: Abondance
  - OSM 316300491 'Le Lac' 879 m: scope: Abondance
  - OSM 316300493 'Petit Frémoux' 470 m: scope: Abondance
  - OSM 318287421 'La Bray' 357 m: scope: Roc d'Enfer
  - OSM 318287423 'Terchette' 234 m: scope: Roc d'Enfer
  - OSM 318287425 'Les Têtes' 685 m: scope: Roc d'Enfer
  - OSM 318287431 'Graydon bis' 176 m: scope: Roc d'Enfer
  - OSM 330406750 'Chemin Forestier des Follys' 131 m: scope: Roc d'Enfer
  - OSM 330406751 'Chemin Forestier des Follys' 5 m: scope: Roc d'Enfer
  - OSM 330406752 'Follys' 30 m: scope: Roc d'Enfer
  - OSM 332240211 'La Grande Terche' 685 m: scope: Roc d'Enfer
  - OSM 332240675 'La Grande Terche' 403 m: scope: Roc d'Enfer
  - OSM 332241796 'La Grande Terche' 732 m: scope: Roc d'Enfer
  - OSM 332242006 'Chemin Forestier des Follys' 273 m: scope: Roc d'Enfer
  - OSM 383059250 'Col de Croix' 1803 m: scope: Torgon
  - OSM 383249674 'Recon' 1565 m: scope: Torgon
  - OSM 383430784 'Chargeau' 592 m: scope: Roc d'Enfer
  - OSM 383430785 'Graydon bis' 36 m: scope: Roc d'Enfer
  - OSM 383430788 'La Grande Terche' 247 m: scope: Roc d'Enfer
  - OSM 383430799 'Graydon' 238 m: scope: Roc d'Enfer
  - OSM 383430801 'Graydon bis' 283 m: scope: Roc d'Enfer
  - OSM 383430804 'Graydon bis' 350 m: scope: Roc d'Enfer
  - OSM 387076910 'Follys' 338 m: scope: Roc d'Enfer
  - OSM 387078138 'Follys' 170 m: scope: Roc d'Enfer
  - OSM 387079469 'Graydon' 848 m: scope: Roc d'Enfer
  - OSM 387309742 'Le Lac' 71 m: scope: Roc d'Enfer
  - OSM 387311517 'Retour village' 2031 m: scope: Abondance
  - OSM 387311684 'Petit Covagny' 179 m: scope: Abondance
  - OSM 403535675 'Lac Léman' 2052 m: scope: Torgon
  - OSM 699212688 'Corne Rouge' 105 m: scope: Abondance
  - OSM 787515408 '' 58 m: scope: Abondance
  - OSM 787515409 '' 803 m: scope: Abondance
  - OSM 787515410 '' 217 m: scope: Abondance
  - OSM 787515411 '' 48 m: scope: Abondance
  - OSM 787515412 '' 292 m: scope: Abondance
  - OSM 787515413 '' 383 m: scope: Abondance
  - OSM 787515414 '' 118 m: scope: Abondance
  - OSM 818692406 'Graydon bis' 218 m: scope: Roc d'Enfer
  - OSM 818692407 'Graydon' 105 m: scope: Roc d'Enfer
  - OSM 820113468 'Chargeau' 56 m: scope: Roc d'Enfer
  - OSM 904857549 'La Chanterelle' 929 m: scope: Roc d'Enfer
  - OSM 904857551 'Les Lanches' 283 m: scope: Roc d'Enfer
  - OSM 904857552 'Les Lanches' 263 m: scope: Roc d'Enfer
  - OSM 904857553 'La Chanterelle' 189 m: scope: Roc d'Enfer
  - OSM 904857554 'Les Lanches' 304 m: scope: Roc d'Enfer
  - OSM 904857555 'Terchette' 219 m: scope: Roc d'Enfer
  - OSM 938161597 'Recon' 274 m: scope: Torgon
  - OSM 973515328 'Marmotte' 28 m: scope: Torgon
  - OSM 1019604390 '' 18 m: scope: Roc d'Enfer
  - OSM 1019604394 '' 93 m: scope: Abondance
  - OSM 1019604396 'L'Ecuelle' 335 m: scope: Abondance
  - OSM 1052674062 'Follys' 20 m: scope: Roc d'Enfer
  - OSM 1081722239 '' 217 m: scope: Roc d'Enfer
  - OSM 1081722240 '' 741 m: scope: Roc d'Enfer
  - OSM 1081727820 'Les Têtes' 1037 m: scope: Roc d'Enfer
  - OSM 1081727821 'Les Têtes' 37 m: scope: Roc d'Enfer
  - OSM 1081727822 'La Grande Terche' 26 m: scope: Roc d'Enfer
  - OSM 1081727823 '' 230 m: scope: Roc d'Enfer
  - OSM 1081727824 'La Grande Terche' 36 m: scope: Roc d'Enfer
  - OSM 1081727825 'La Grande Terche' 238 m: scope: Roc d'Enfer
  - OSM 1081727826 'Le Lac' 857 m: scope: Roc d'Enfer
  - OSM 1227783080 'Follys' 239 m: scope: Roc d'Enfer
  - OSM 1478786399 'La Grande Terche' 52 m: scope: Roc d'Enfer
  - OSM 1544692150 '' 1664 m: scope: Torgon
  - OSM 1544692151 '' 1550 m: scope: Torgon
  - OSM 1544692152 '' 140 m: scope: Torgon
  - OSM 1544692153 '' 1435 m: scope: Torgon
  - OSM 1009745414 'Les Blattins' 34 m: duplicate of OSM 1009745417 'Les Blattins'
  - OSM 1010776273 '' 7 m: duplicate of OSM 1009745417 'Les Blattins'
  - OSM 32233179 '' 7 m: duplicate of OSM 1009745417 'Les Blattins'
  - OSM 30754535 '' 10 m: duplicate of OSM 49397550 'Col des Portes du Soleil - les Crosets'
  - OSM 1450707251 '' 20 m: duplicate of OSM 49511433 'Marmotte'
  - OSM 1450711792 '' 10 m: duplicate of OSM 53180785 'Lièvre'
  - OSM 1450711791 '' 9 m: duplicate of OSM 53180785 'Lièvre'
  - OSM 503236757 'Tétras' 27 m: duplicate of OSM 545353050 'Tetras'
  - OSM 715411632 'Retour des Nants' 5 m: duplicate of OSM 693010439 'Retour des Nants'
  - OSM 1318602618 '' 10 m: duplicate of OSM 8216161 '36'
  - OSM 32233276 '' 18 m: duplicate of OSM 8216490 'Jean Bernard'
  - OSM 1450691889 '' 12 m: duplicate of OSM 693056546 'Piste des Indiens'
  - OSM 325530862 '' 8 m: duplicate of OSM 325530797 'La Crete'
  - OSM 316597910 '' 17 m: duplicate of OSM 1053589806 'Combe A Floret'
  - OSM 1450694843 '' 7 m: duplicate of OSM 286275377 'Piste N'
  - OSM 1553376446 '' 14 m: duplicate of OSM 1337333257 ''
  - OSM 503236769 'Séraussaix' 6 m: duplicate of OSM 705223853 'Seraussaix'
  - OSM 420620997 'Prolays' 11 m: duplicate of OSM 750073703 'Prolays'
  - OSM 749926534 'Aller Chavanette' 72 m: duplicate of OSM 1215489356 'Aller Chavanette'
  - OSM 149425685 '' 10 m: duplicate of OSM 24898722 ''
  - OSM 1450694265 '' 6 m: duplicate of OSM 286275380 'Zone Débutants'
  - OSM 827668557 'Bleue d'Arare' 776 m: duplicate of OSM 1214961755 'Bleue d'Arare'
  - OSM 1553988049 'Les Combes' 6 m: duplicate of OSM 1010061257 'Les Combes'
  - OSM 713672663 '' 12 m: duplicate of OSM 274712179 ''
  - OSM 328870498 'Combe à Floret' 209 m: duplicate of OSM 1053580544 'Combe A Floret'
  - OSM 1162857629 'Combe à Floret' 132 m: duplicate of OSM 1053580544 'Combe A Floret'
  - OSM 1162857631 'Combe à Floret' 94 m: duplicate of OSM 1053580544 'Combe A Floret'
  - OSM 1162857628 'Combe à Floret' 58 m: duplicate of OSM 1053580544 'Combe A Floret'
  - OSM 1162857630 'Combe à Floret' 47 m: duplicate of OSM 1053580544 'Combe A Floret'
  - OSM 1190828663 'Combe à Floret' 7 m: duplicate of OSM 1053580544 'Combe A Floret'
  - OSM 1553988044 '' 10 m: duplicate of OSM 1553921426 'Les Combes'
  - OSM 1553376442 'La Leiche' 10 m: duplicate of OSM 378042368 'La Leiche'
  - OSM 1019604370 '' 9 m: duplicate of OSM 96360499 'Piste V'
  - OSM 713622395 '' 20 m: duplicate of OSM 1544694588 ''
  - OSM 1553224786 '' 20 m: duplicate of OSM 1553376437 'La Forgne'
  - OSM 627563844 'Lievre' 6 m: duplicate of OSM 32345053 'Le Lièvre Partie Haute'
  - OSM 1055325055 'Paquérages' 6 m: duplicate of OSM 96366485 'Les Paquerages'
  - OSM 1082706567 'Tête du Tronchey' 14 m: duplicate of OSM 382672887 'Tête du Tronchey'
  - OSM 226051784 '' 139 m: duplicate of OSM 1587786134 'Parchets'
  - OSM 25790150 '' 65 m: duplicate of OSM 1587786134 'Parchets'
  - OSM 503568823 '' 60 m: duplicate of OSM 1587786134 'Parchets'
  - OSM 327863776 'Parchets' 40 m: duplicate of OSM 1587786134 'Parchets'
  - OSM 1126340610 'Mossettes' 6 m: duplicate of OSM 325549569 'Mossettes'
  - OSM 420518193 'Les Barmettes' 10 m: duplicate of OSM 763533248 'Barmettes'
  - OSM 157395618 '' 10 m: duplicate of OSM 382672288 'Col de Croix'
  - OSM 1010062854 '' 11 m: duplicate of OSM 1010062856 'Les Rubis'
  - OSM 1553979406 'L'Itinéraire' 10 m: duplicate of OSM 1010059616 'L'Itineraire Inferieure'
  - OSM 1010059617 '' 13 m: duplicate of OSM 30964122 'L'Itineraire Inferieure'
  - OSM 1055322363 'Planachaux - Grand Paradis' 207 m: duplicate of OSM 26268615 ''
  - OSM 1553376447 '' 8 m: duplicate of OSM 1335924633 'La Leiche'
  - OSM 951813994 'Retour des Nants' 37 m: duplicate of OSM 49532859 ''
  - OSM 1201936923 '' 11 m: duplicate of OSM 32312978 'Retour des Nants'
  - OSM 1010059618 '' 17 m: duplicate of OSM 1009745410 ''
  - OSM 1019585619 '' 13 m: duplicate of OSM 789215146 ''
  - OSM 1553221045 'Les Combes' 12 m: duplicate of OSM 378051662 'Les Combes'
  - OSM 1553221048 '' 11 m: duplicate of OSM 378051662 'Les Combes'
  - OSM 1450698475 '' 9 m: duplicate of OSM 1353207963 ''
  - OSM 659765558 'Mélèzes' 10 m: duplicate of OSM 760269512 'Melezes'
  - OSM 1553921422 'L'Itinéraire' 8 m: duplicate of OSM 377663882 'L'Itineraire Inferieure'
  - OSM 1554169341 '' 5 m: duplicate of OSM 377663882 'L'Itineraire Inferieure'
  - OSM 1452199597 'Les Trembles' 12 m: duplicate of OSM 1452199596 'Les Trembles'
  - OSM 1553988047 'Les Combes' 15 m: duplicate of OSM 378129864 'Les Combes'
  - OSM 1554727977 '' 8 m: duplicate of OSM 1010057872 ''
  - OSM 1463181550 '' 14 m: duplicate of OSM 30983078 ''
  - OSM 32233274 '' 65 m: duplicate of OSM 23390309 ''
  - OSM 8215610 '' 20 m: duplicate of OSM 8215628 ''
  - OSM 760269514 'Mélèzes' 5 m: duplicate of OSM 760269515 'Melezes'
  - OSM 1573344399 '' 8 m: duplicate of OSM 32235253 'Abricotine'
  - OSM 1554727970 'La Belette' 15 m: duplicate of OSM 1554727969 'La Belette Inferieure'
  - OSM 1135488581 '' 19 m: duplicate of OSM 1135488580 'Ambresalle'
  - OSM 1193516378 'Les Tannes' 6 m: duplicate of OSM 328867695 'Tannes'
  - OSM 760269513 'Mélèzes' 9 m: duplicate of OSM 659765560 'Melezes'
- **spot / not-placed** (1)
  - Bar "La Piste"
- **transport / walk** (5)
  - Du Pleney - Super (Morzine, 423 m): walk link between the bottom stations (build.py WALK)
  - Chavannes - Mont-Chéry gondola (Les Gets, 431 m): walk link between the bottom stations (build.py WALK)
  - Morgins - Corbeau (Morgins, 577 m): walk link between the bottom stations (build.py WALK)
  - Morgins - Geant (Morgins, 543 m): walk link between the bottom stations (build.py WALK)
  - Baby Planachaux - Marcheuson (None, 652 m): walk link between the bottom stations (build.py WALK)
<!-- build_region:end -->

## Fixer round (Lead, 4 Dec 2026, after VERIFY.md)

- **Walk links:** De Barbossine – Petit-Châtel removed (727 m and 230 m down beside the chair, no piste). Baby Planachaux –
  Marcheuson added (652 m on the Planachaux plateau, bottoms 23 m apart in height; build.py WALK accepts a pair with no village
  box only when the bottoms are within 40 m height). Now 127 of 136 lifts route from Les Prodains and back (`checks/islands.txt`),
  and Chez Coquoz, MacCoq and La Pointe Plein Ciel route both ways (they snap to Baby Planachaux).
- **Facts fixed from official sources (old values kept in `*_research`):** Les Gets lifts close 4 Apr 2027 with Morzine (Morzine-Avoriaz
  winter press kit, en.morzine-avoriaz.com …/dp-hiver-2027-gb-web.pdf), not 11 Apr from seemorzine.com; the same press kit confirms
  Avoriaz 18 Apr and Morzine 4 Apr. Tour (Avoriaz) is a detachable chair (TSD on the official 2025-26 Avoriaz piste map). Rosta has run
  since Christmas 2025 (pass.lesgets.com). The Panoramique (Torgon) phone is Swiss, +41 79 472 26 79 (its Portes du Soleil listing).
- **Not changed:** run #26 Champéry (research Les Cases; the 2025/10 RDDM map says Vautna, and the map is last season's edition: left
  with its confirm; Les Cases isn't drawn). Islands that need shared routing: off-piste huts 1.1 km+ from a piste (Barmaz, Dents
  Blanches, Bonavau); 9 Mont-Chéry run tops and the Les Gets snowpark (served by Les Gets lifts the research doesn't list); valley
  places at run ends with no lift (Cantine Lapisa, Les Clavets, L'Aprèski, La Pive, Le Festival, Les Enfants Terribles);
  La Chapelle-d'Abondance (shuttle in reality).
