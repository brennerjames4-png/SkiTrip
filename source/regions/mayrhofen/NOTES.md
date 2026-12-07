# Mayrhofen Mountopolis (Penken, Ahorn, Rastkogel, Eggalm): region notes

Area builder (card F), round 1, 7 Dec 2026. Slug `mayrhofen`, branch `area/mayrhofen`, hidden, nothing live, nothing applied. Hand-written sections are outside the build_region markers.

## Sources and decisions
- **Research** (`research/`, E1-E6, 6 Dec): operator pages mayrhofen.at (hours, seasons, run list), zillertal.at, hintertuxergletscher.at (Tux-Finkenberg gondolas), skiresort.info (lift list, types, altitudes, ride minutes: an aggregator, marked), the 2025/26 ski bus sheet. Geometry: OpenStreetMap (ODbL), Overpass 7 Dec 2026 06:34 UTC. Terrain: Copernicus GLO-30 (the Tirol DGM never answers: TERRAIN.md), so `run_facts.json` (294 runs) and `slope.json` are all `glo30` "approximate". Forest: ESA WorldCover.
- **Sectors:** two `areas`: Penken-Horberg (with Finkenberg, Rastkogel, Eggalm as run sub-areas, one lift-linked network, 4 Dec-11 Apr) and Ahorn (12 Dec-4 Apr, own gondola, not lift-linked). The Moslbahn has its own season (12 Dec-4 Apr) per lift.
- **Prep script** `prep_research.py` (area-local, idempotent, edits research with provenance): (1) `osm_id` on 27 lifts whose OSM way is named with the seat count ("6er Gerent", "8er Horbergjoch"): name matches, checked by the build's station-height test; judgement pairings carry `confirm` (Kinderland Horberg = OSM "Uebungsland Horberg", Uebungsland Laemmerbichl = unnamed OSM rope tow, the two Uebungsland Penken drags paired arbitrarily). (2) lift_access rows with no stop (Moeslbahn, Eggalmbahn) moved to `lift_access_unpublished`; Penkenbahn stop spelt with and without the sharp s. (3) hours: the 53 lifts with only the "general rule" got the operator's two periods (4-24 Dec 08:30-16:00, from 25 Dec 08:00-16:00; Ahorn from 12 Dec), still `confirm`. (4) Q5 spots, below.
- **Duplicate lift names:** Laemmerbichl chair vs drag, Uebungsland Penken 1/2, Kinderland Horberg, Uebungsland Moesl: the shared pairing plus `osm_id` gave each its own row (checked in the built `lifts_official.json`: Laemmerbichl chair 1845-2285 m 5.7 min, drag from terrain 2079-2125 m). Uebungsland Moesl (drag) has no OSM line: not drawn. "Minilift/Zubringer 150er" is NOT drawn: the only OSM rope tow near the 150er is at 2383 m, the list says 1950 m (not the same lift).
- **Magic carpets:** the 16 official carpets and the 9 OSM `magic_carpet` ways are skipped by the pipeline (not drawn), as in Ischgl-Samnaun.
- **Moslbahn** is two OSM ways (I + II): `build.py` CHAIN joins them. Two practice drags nothing reaches (Kinderland Horberg, Hinteranger) got a walk link each (`build.py` EXTRA_WALKS, OSM distances 230 m and 450 m to the neighbouring valley station).
- **Run numbers (round 2):** the research gives two rows numbered 25 and two numbered 33 (keys 25b, 33b). They are split by `osm_ids` on the research rows (prep_research.py `round2`), not by patches.json nameRuns (a nameRun needs exactly one official row with that name and number, so Knorren 33 was silently ignored). Albert's Penken Tour (25) takes all five OSM ways named "Penken KarlKraxler Tour" (judgement: same ref 25; OSM calls it intermediate, the map reading says blue: confirm); Penken Gschoessalm (25b) keeps its two ways. Knorren 33 red = the three intermediate ref-33 ways (97609421, 97609436, 1135459798, 1.7 km), Knorren 33b black = the one advanced way (29191124, 0.6 km). OSM has about 2.3 km on ref 33 against 700 m + 700 m official: both rows say so (`length` confirm). The run model and the app key runs by name and number, so both Knorren 33 rows share one measured length (1045 m); the colours are separate.
- **Live status: none (owner question Q3).** The operator's lift states come from `https://www.mayrhofen.at/graphql`, which robots.txt disallows (terms.md). No adapter, no workaround. `region.json` has no `live` key, so the page shows no live badge; lift cards show the timetable hours with the "unconfirmed" tag.
- **Avalanche (Euregio):** point-in-polygon of every built lift station against the EAWS micro-regions (`https://regions.avalanches.org/micro-regions.geojson`, 7 Dec): Penken, Finkenberg, Horberg and Rastkogel lifts are in **AT-07-16** (the verifier found the Penkenbahn valley station inside AT-07-23-01: cosmetic, all three ids are on the page) (Tuxer Alps East), the five Eggalm lifts in **AT-07-15** (Tuxer Alps West), all six Ahorn lifts in **AT-07-23-01** (Zillertal Alps Northeast, NOT -02 as the research guessed). `regionIds`: AT-07-15, AT-07-16, AT-07-23-01; all three are in the 7 Dec Euregio bulletin. The brief renders on the real bulletin (`tests/conditions/fixtures/mayrhofen-calm.json`, `?dev=1&cond=mayrhofen-calm&condopen=1`, danger 2).
- **Weather:** 10 points on OSM lift stations (research list; the Penkenjoch saddle, not a station, replaced by the Kombibahn Penken top station). Open-Meteo `best_match` answered 24 hourly values for every point on 7 Dec; `weather.model` = best_match as the other Austrian areas.
- **Booking towns:** Mayrhofen, Finkenberg, Hippach / Schwendau; level split computed from the built map with the trip finder's own mix. Finkenberg and Hippach share the same split (the whole network except Ahorn). Booking.com / Airbnb search wording not tested (Hippach alone may return few places).
- **Buses (round 2, per direction):** ski bus lines A-F from the 2025/26 sheet (valid 21 Dec 2025-6 Apr 2026; the 2026/27 sheet was not found): all `confirm`. The lines run differently each way (C: Ahornbahn to Horbergbahn 15 min, back 12 min; D: Penkenbahn to Horbergbahn 23 min one way), so every bus link in roads.json carries `tAB` and `tBA` (seconds: printed ride minutes plus half the gap, best line per direction; computed in build.py `direction_times`, same pattern as the Zermatt builder) and `t` is the LONGER direction. Penkenbahn to Ahornbahn 12 min, **return not in any printed timetable (null)**; Penkenbahn to Horbergbahn 35.5 min, back 20 min; Ahornbahn to Horbergbahn 25 min, back 22 min. The app only reads `t` today (shared-code request in STATUS.md). Per-stop times exist only for lines C and D; lines A, B, E, F print only the first stop. **Unpublished, no link built:** Red Line 4104 (Eggalm), Tux-Finkenberg shuttle, Moslbahn stop, Green Line (Hintertux, out of scope), Zillertalbahn times (it ends at the Bahnhof, not at a lift).
- **Hours not published (round 2, D3/D4):** Eggalm, Rastkogelbahn and both Finkenberger Almbahnen have no per-lift page; the Hintertux operator-group page times (08:30-16:30) stay as the shown hours, flagged `confirm`, card note "Hours not published ...". Kombibahn Penken: the 16:30 last ascent is the operator's SUMMER line ("Kombibahn Penken: 4.30 p.m.", 15 May to 10 Oct 2027, mayrhofen.at ski-pass-prices-opening-hours, read 7 Dec); removed from winter, the 16:00 general rule stays (confirm), so there is no longer a last descent after the closing time.
- **Harakiri (D2):** the operator page (mayrhofen.at/en/mountopolis/winter/harakiri, read once 7 Dec) says in its description "a 2 km run with a 400 m steep section, up to 78% gradient"; the lifts list says 1200 m; the drawn run measures 1172 m (model). Not settled: `confirm`, card shows the measured length.
- **Kinderland Horberg (D6):** the OSM rope tow "Uebungsland Horberg" is 162 m; the operator list gives 107 m (rope tow) and 85 m (moving carpet) for the two Kinderland Horberg lifts and does not say which line is which. Pairing kept (confirm), card note says so; no geometry changed.
- **Ahorn TalAbfahrt 5 (D7):** built black. OSM way 51519932 is piste:difficulty=advanced (black) and the 2026/27 panorama reading in the research is black; only an aggregator calls it red (about 5.5 km). Colour agrees in both primary sources: kept, `confirm` stays on the row.
- **Camera (D8):** `tx -1700, rPhone 48000` (was tx -500): at phone size both ends (Vorderlanersbach/Lanersbach side and Ahorn) are inside the screen with margin; desktop checked too (`docs/five-more-areas/screens/mayrhofen/phone-overview.png`).
- **Q5 (Tux-side spots, flagged `q5: true` in `research/spots.json`, town labels `q5` in `build.json`):** 9 OSM-only spots within 350 m of the valley stations (Vorderlanersbach: Das Lokal, Hexenkessel, Pizzeria Platzl; Lanersbach: Tuxer Grillkuchl, City Cafe Bar, Restaurant Swings, Pizzeria Alpenrose, Dorfbar Ratschkathl, Pizza Zillertal), subAreas Vorderlanersbach and Lanersbach, and two town labels. To drop them if the owner says no: delete the `q5` spots, the two subAreas, the two `build.json` towns and rebuild. (The OSM restaurant "Kasermandl" at the Vorderlanersbach base was left out: the research lists a mountain hut of that name.)

## Section 2 checklist (evidence)
- [x] Map, terrain, lifts, runs: 43 of 45 non-carpet official lifts drawn (61 official with 16 carpets); 53 of 56 official runs matched (294 pieces); 62 of 78 lift stations within 15 m of the published altitude (the rest are aggregator altitudes 16-38 m off the terrain model, or no published altitude). Build report below.
- [x] Towns/villages: Mayrhofen, Finkenberg, Hippach and Schwendau boxes (3,385 OSM buildings), 5 town labels. No village boxes for Vorderlanersbach/Lanersbach (not built).
- [x] Huts 33, town spots 32 (23 researched + 9 Q5).
- [x] Routing (the page's router, Fri 15 Jan 2027 11:30, `checks/route_check.py --lifts`): Top of Penkenbahn to Top of Ahornbahn 43 min (down, bus + walk, up the Ahornbahn), Ahornbahn to Penkenbahn 30 min; Mayrhofen village to and from every lift place both ways: **88 of 88 routes found**, no page error (the first run found 85: Hinteranger both ways and Kinderland Horberg inbound had no way in; EXTRA_WALKS fixed it). The Tux side (Rastkogel, Eggalm) is 1 h 10 up from Mayrhofen, 1 h 30 to 1 h 46 back (mountain, then ski bus).
- [x] Ski days: `checks/skiday_lap.mjs` PASS (2 runs, a hut stop; the synthetic straight walks cross lift lines so extra lifts are counted).
- [x] run_facts.json, slope.json (GLO-30, approximate), Day Planner works (a Classic intermediate plan: 13 mi, 6 lift rides), weather points, avalanche, booking towns, seed SQL `db/seed_mayrhofen.sql` (70 places, not applied), screenshots (`docs/five-more-areas/screens/mayrhofen/`, rest in `source/shots/mayrhofen/`).
- [x] Live status: none, reason above.
- [ ] Not done: iOS app check, offline bundle, "No blacks"/"Easiest" modes, My places and plans; weather chip seen only as "unavailable" (harness blocks the request).

## Gaps
- Run lengths: OSM names only part of many runs (Gerent 3375 of 4800 m, Penken Gschoessalm 1123 of 3300 m): cards show the measured length (about). Rennstrecke Sun-Jet and Ahorn Skiweg are not in OSM (race course / link, unnumbered). Runs of Finkenberg, Rastkogel and Eggalm have no official name or length (piste map numbers only: "Rastkogel run 63").
- Per-lift hours and dates are the general rule for ~50 lifts (confirm). Finkenberg lift dates as the main season (confirm). 150er Tux hours none.
- Tirol terrain: GLO-30 only (Q9).

<!-- run_lengths:start -->
1 matched runs are within 5% of the official length; 23 are not (2 official runs have no drawn run: Rennstrecke Sun-Jet, Ahorn Skiweg).

| Run | Official m | Measured m | Difference | Cause |
|---|---|---|---|---|
| Penken Gschößalm (25b, Penken-Horberg) | 3300 | 715 | -78% | OSM has two ways named Gschoessalm (0.98 km); the rest of the run is not mapped under that name |
| Tappenalm (14, Penken-Horberg) | 3200 | 826 | -74% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Knorren (32, Penken-Horberg) | 3500 | 1386 | -60% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Lärchwald (31, Penken-Horberg) | 2400 | 1154 | -52% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Albert's Penken Tour (25, Penken-Horberg) | 2900 | 1426 | -51% | only the five named ref-25 ways are drawn (1.6 km); the rest of the tour has no OSM way with that name |
| Ahorn Ebenwald (4, Ahorn) | 2500 | 1248 | -50% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Knorren (33b, Penken-Horberg) | 700 | 1045 | +49% | see row 33: same name and number, the model cannot tell the two apart |
| Knorren (33, Penken-Horberg) | 700 | 1045 | +49% | OSM has about 1.7 km red + 0.6 km black on ref 33, the list gives 700 m + 700 m; model merges both rows (same name and number) |
| Unterbergalm (15, Penken-Horberg) | 2700 | 1406 | -48% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Ahorn Nord (2, Ahorn) | 1100 | 637 | -42% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Penken Standard (26, Penken-Horberg) | 1800 | 1052 | -42% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Penken Mittlere (27, Penken-Horberg) | 1400 | 833 | -40% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Ahorn Süd (1, Ahorn) | 1600 | 1017 | -36% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Gerent (10, Penken-Horberg) | 4800 | 3375 | -30% | OSM draws the upper part with unnamed pieces that no name or number ties to the run |
| Ahorn Filzen (3, Ahorn) | 600 | 437 | -27% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| BlackAttack (16, Penken-Horberg) | 2000 | 1490 | -26% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Familienabfahrt (28, Penken-Horberg) | 2000 | 2382 | +19% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| DevilsRun (12, Penken-Horberg) | 1700 | 1428 | -16% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| AlbertAdler Tour (4a, Ahorn) | 3700 | 3230 | -13% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Gerent (11, Penken-Horberg) | 4900 | 4368 | -11% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Tappental (13, Penken-Horberg) | 1500 | 1351 | -10% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Horberg Baby Tour (29, Penken-Horberg) | 2000 | 1861 | -7% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |
| Ahorn TalAbfahrt (5, Ahorn) | 3700 | 3465 | -6% | OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it) |

Kept official: Familienabfahrt: the main chain of ten OSM ref-28 ways is 2054 m (+3% on 2000 m official); the model adds three side spurs (31776902 205 m, 390227676 135 m, 97609414 49 m), so the official figure is kept on the card.
<!-- run_lengths:end -->

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 07:04 UTC by `python3 source/pipeline/build_region.py mayrhofen` in 0 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N47_00_E011_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://overpass-api.de/api/interpreter), fetched 2026-12-07 06:35 UTC, OSM data as of 2026-12-07T06:34:35Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 349 × 268 = 93,532 nodes at 50 m over bbox s 47.105 w 11.675 n 47.225 e 11.905.
- Height range 577–2957 m. `hm.txt` is Uint16 of (h − 500) × 10, so it covers 500–7053 m: no clipping.
- Tree cover by height band (WorldCover): 500: 9%; 600: 34%; 700: 80%; 800: 77%; 900: 75%; 1000: 75%; 1100: 71%; 1200: 77%; 1300: 73%; 1400: 74%; 1500: 79%; 1600: 73%; 1700: 65%; 1800: 47%; 1900: 32%; 2000: 15%; 2100: 5%; 2200: 2%; 2300: 1%; 2400: 1%; 2500: 1%; 2600: 1%; 2700: 1%; 2800: 1%; 2900: 1%.

### Lifts: official altitudes vs terrain

43 of 61 official lifts drawn from OSM. 62 of 76 stations are within ±15 m of the official altitude; 8 lifts have a station further off. 0 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Horbergjoch | c | 2022 | 2012 (-10) | 2473 | 2463 (-10) |  |
|  | Wanglspitz | c | 2184 | 2182 (-2) | 2400 | 2393 (-7) |  |
|  | Lämmerbichl | c | 1845 | 1840 (-5) | 2285 | 2277 (-8) |  |
|  | Nordhang | c | 1695 | 1693 (-2) | 2087 | 2077 (-10) |  |
|  | Knorren | c | 1692 | 1690 (-2) | 2068 | 2058 (-10) |  |
|  | Penken Express | c | 1720 | 1713 (-7) | 2010 | 2001 (-9) |  |
|  | Tappenalm | c | 1624 | 1626 (+2) | 1772 | 1766 (-6) |  |
|  | 150er Tux/Pendelbahn Wanglspitz | g | 1706 | 1703 (-3) | 2415 | 2403 (-12) |  |
|  | Rastkogelbahn | g | 1275 | 1272 (-3) | 2112 | 2109 (-3) |  |
|  | Sun-Jet | c | 1695 | 1693 (-2) | 1820 | 1815 (-5) |  |
|  | Mittertrett | s | 1690 | 1692 (+2) | 1750 | 1758 (+8) |  |
|  | Schneekarbahn | c | 1622 | 1618 (-4) | 2267 | 2254 (-13) |  |
|  | Unterbergalmbahn | c | 1944 | 1936 (-8) | 2267 | 2258 (-9) |  |
|  | Gerent | c | 1841 | 1830 (-11) | 2269 | 2253 (-16) | top off > 15 m |
|  | Lärchwald | c | 1620 | 1624 (+4) | 2000 | 1987 (-13) |  |
|  | Finkenberger Almbahn 1 | g | 875 | 872 (-3) | 1760 | 1757 (-3) |  |
|  | Katzenmoosbahn | c | 1506 | 1502 (-4) | 2087 | 2078 (-9) |  |
|  | Eggalm Nord | c | 1490 | 1487 (-3) | 2155 | 2148 (-7) |  |
|  | Penkenbahn | g | 654 | 650 (-4) | 1790 | 1789 (-1) |  |
|  | Ahorn | c | 1880 | 1882 (+2) | 1990 | 1982 (-8) |  |
|  | Filzenalm | s | 1885 | 1909 (+24) | 1945 | 1967 (+22) | base off > 15 m, top off > 15 m |
|  | Übungslift Ahorn | s | 1935 | 1964 (+29) | 1965 | 2001 (+36) | base off > 15 m, top off > 15 m |
|  | Ahornbahn | g | 670 | 665 (-5) | 1968 | 1960 (-8) |  |
|  | Eggalm | g | 1284 | 1280 (-4) | 1950 | 1943 (-7) |  |
|  | Lattenalm | c | 1687 | 1678 (-9) | 2008 | 1996 (-12) |  |
|  | Beilspitz | s | 1930 | 1897 (-33) | 2224 | 2191 (-33) | base off > 15 m, top off > 15 m |
|  | Finkenberger Almbahn 2 | g | 1760 | 1749 (-11) | 2090 | 2082 (-8) |  |
|  | Filzenlift | s | 1840 | 1842 (+2) | 1950 | 1956 (+6) |  |
|  | Ebenwald | c | 1463 | 1429 (-34) | 1912 | 1874 (-38) | base off > 15 m, top off > 15 m |
|  | Lämmerbichl | s | 2079 | 2079 (+0) | 2125 | 2125 (+0) | no official altitude: terrain used |
|  | Hinteranger | s | 1300 | 1289 (-11) | 1356 | 1346 (-10) |  |
|  | Kombibahn Penken | g | 1792 | 1786 (-6) | 1993 | 1985 (-8) |  |
|  | Hasenmuldenlift II | s | 1987 | 1971 (-16) | 2090 | 2075 (-15) | base off > 15 m, top off > 15 m |
|  | Horbergbahn | g | 620 | 623 (+3) | 1645 | 1653 (+8) |  |
|  | Penkenkuli | s | 1760 | 1742 (-18) | 1800 | 1786 (-14) | base off > 15 m |
|  | Babylift Penkenjoch | s | 2071 | 2071 (+0) | 2078 | 2078 (+0) | no official altitude: terrain used |
|  | Hasenmuldenlift I | s | 1995 | 1982 (-13) | 2090 | 2079 (-11) |  |
|  | Babylift Penken | s | 1800 | 1784 (-16) | 1815 | 1796 (-19) | base off > 15 m, top off > 15 m |
|  | Übungsland Penken 1 | s | 1779 | 1779 (-0) | 1795 | 1795 (-0) | no official altitude: terrain used |
|  | Übungsland Penken 2 | s | 1776 | 1776 (-0) | 1785 | 1785 (+0) | no official altitude: terrain used |
|  | Kinderland Horberg | s | 615 | 615 (+0) | 642 | 642 (+0) | no official altitude: terrain used |
|  | Übungsland Lämmerbichl | s | 2095 | 2091 (-4) | 2115 | 2109 (-6) |  |
|  | Möslbahn | g | 1377 | 1373 (-4) | 1934 | 1927 (-7) |  |

Missing from OSM (not drawn): Minilift/Zubringer 150er, Übungsland Mösl, Horberg Shuttle 1, Horberg Shuttle 2, Horberg Shuttle 3, Übungsland Ahorn II, Übungsland Mösl, Übungsland Penken 1, Übungsland Penken 2, Übungsland Ahorn I, Übungsland Lärchwald, Kinderland Horberg, Übungsland Penken III, Übungsland Penken IV, Übungsland Eggalm 1, Übungsland Eggalm 2, Übungsland Lämmerbichl 1, Übungsland Lämmerbichl 2

### Runs

- 313 OSM run ways in the box; 294 kept as run pieces (19 removed as phantoms or duplicates).
- 54 of 56 current official runs matched to OSM; 2 missing from OSM: Rennstrecke Sun-Jet (Penken-Horberg), Ahorn Skiweg (Ahorn).
- Named OSM runs not on the official list (kept with OSM colour): 1 Schwarze Pfanne, 1a, 2, 51, 53, 78, Eggalm Bärenroute, Hinteranger, Horberg Baby Tour Penken, Skiweg Filzen, Vans Penken Park, Waldabfahrt (manchmal präpariert), Zauberwald.
- Piste length on the map by kind: B 51.3 km, K 13.0 km, P 0.5 km, R 66.3 km, U 6.0 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Harakiri (34) | Penken-Horberg | 1200 | 1172 | -2.3% | 1098 | 376 | 368 | -2.2% | — | 2058–1690 | within 5% |
| Ahorn TalAbfahrt (5) | Ahorn | 3700 | 3465 | -6.4% | 3320 |  | 775 | +nan% | 1965–670 | 1442–667 | outside 5% |
| Gerent (10) | Penken-Horberg | 4800 | 3375 | -29.7% | 3691 |  | 632 | +nan% | — | 2255–1623 | outside 5% |
| Penken Gschößalm (25) | Penken-Horberg | 3300 | 715 | -78.3% | 971 |  | 82 | +nan% | — | 1795–1714 | outside 5% |
| Unterbergalm (15) | Penken-Horberg | 2700 | 1406 | -47.9% | 1882 |  | 565 | +nan% | — | 2258–1693 | outside 5% |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Gschößwandhaus | 1800 | 1760 |
| Kasermandl am Penken | 2000 | 1988 |
| Grillhofalm | 1693 | 1695 |
| Stieralm Mountain Club | 1777 | 1782 |
| Restaurant Bergrast | 1800 | 1789 |
| Skihütte Pilzbar | 1787 | 1787 |
| Penkentenne | 2095 | 2078 |
| Penkenjochhaus | 2075 | 2080 |
| Granatalm | 2095 | 2076 |
| Panorahma Restaurant | 2049 | 2039 |
| Lärchwaldhütte | 1999 | 1986 |
| Almstüberl | 1760 | 1760 |
| Schneekarhütte | 2223 | 2223 |
| Schiestl's Sunnalm | 1750 | 1777 |
| Hilde's Skitenne | 1725 | 1726 |
| Jausenstation Tappenalm | 1714 | 1712 |
| Kressbrunnalm | 1636 | 1625 |
| Bergrestaurant Horberg | 1650 | 1648 |
| Eisberghütte | 1620 | 1626 |
| Unterbergalm | 2012 | 2017 |
| Ahornhütte | 1965 | 1950 |
| Restaurant Panorama (Ahorn) | 1952 | 1941 |
| Filzenstadl | 1975 | 1973 |
| SchneeBar Ahorn (WhiteLounge?) | 1967 | 1982 |
| Edelhütte (Karl-von-Edel-Hütte) | 2238 | 2235 |
| Jausenstation Lattenalm | 1680 | 1673 |
| Berggasthaus Eggalm | 1940 | 1946 |
| Egger Schialm | 1940 | 1947 |
| Heidi's Skistall | 1885 | 1889 |
| Lämmerbichl (Mountain Inn) | 2080 | 2082 |
| Rastkogelhütte | 2124 | 2247 |
| Gamshütte | 1921 | 1917 |
| Christler Alm | 1380 | 1385 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Mayrhofen | 1151 | 589 | 61 | 47.155, 11.848, 47.176, 11.876 |
| Finkenberg | 419 | 158 | 20 | 47.144, 11.812, 47.158, 11.834 |
| Hippach and Schwendau | 1815 | 662 | 50 | 47.184, 11.848, 47.212, 11.878 |

### Transport links

3 bus and 3 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 116,655 |
| hm.txt | 249,420 |
| osm_towns.json | 469,311 |
| spots.json | 7,438 |
| roads.json | 22,076 |
| patches.json | 390 |
| runs_official.json | 629 |
| lifts_official.json | 25,939 |
| forest.txt | 124,712 |

### Mismatch log

- **hut / altitude** (2)
  - Gschößwandhaus: published 1800 m, terrain 1760 m at its position
  - Rastkogelhütte: published 2124 m, terrain 2247 m at its position
- **lift / altitude-from-terrain** (5)
  - Lämmerbichl: no official base/top altitude, terrain heights used
  - Babylift Penkenjoch: no official base/top altitude, terrain heights used
  - Übungsland Penken 1: no official base/top altitude, terrain heights used
  - Übungsland Penken 2: no official base/top altitude, terrain heights used
  - Kinderland Horberg: no official base/top altitude, terrain heights used
- **lift / joined** (1)
  - OSM 1547790150 + 655440326: one lift line (build.py CHAIN)
- **lift / missing-from-osm** (18)
  - official lift Minilift/Zubringer 150er has no OSM line: not drawn
  - official lift Übungsland Mösl has no OSM line: not drawn
  - official lift Horberg Shuttle 1 has no OSM line: not drawn
  - official lift Horberg Shuttle 2 has no OSM line: not drawn
  - official lift Horberg Shuttle 3 has no OSM line: not drawn
  - official lift Übungsland Ahorn II has no OSM line: not drawn
  - official lift Übungsland Mösl has no OSM line: not drawn
  - official lift Übungsland Penken 1 has no OSM line: not drawn
  - official lift Übungsland Penken 2 has no OSM line: not drawn
  - official lift Übungsland Ahorn I has no OSM line: not drawn
  - official lift Übungsland Lärchwald has no OSM line: not drawn
  - official lift Kinderland Horberg has no OSM line: not drawn
  - official lift Übungsland Penken III has no OSM line: not drawn
  - official lift Übungsland Penken IV has no OSM line: not drawn
  - official lift Übungsland Eggalm 1 has no OSM line: not drawn
  - official lift Übungsland Eggalm 2 has no OSM line: not drawn
  - official lift Übungsland Lämmerbichl 1 has no OSM line: not drawn
  - official lift Übungsland Lämmerbichl 2 has no OSM line: not drawn
- **lift / osm-not-official** (5)
  - OSM 76424905 cable_car 'Gerlossteinbahn' not in the official list: left out
  - OSM 138971755 chair_lift 'Sonnalm' not in the official list: left out
  - OSM 209254360 rope_tow 'Minilift' not in the official list: left out
  - OSM 821504772 explosive 'Tappental' not in the official list: left out
  - OSM 821504775 explosive 'Tappental' not in the official list: left out
- **lift / skipped** (9)
  - OSM 32076202 magic_carpet  (magic carpet: not drawn)
  - OSM 32076222 magic_carpet  (magic carpet: not drawn)
  - OSM 208444896 magic_carpet  (magic carpet: not drawn)
  - OSM 208720781 magic_carpet  (magic carpet: not drawn)
  - OSM 475122533 magic_carpet  (magic carpet: not drawn)
  - OSM 564726491 magic_carpet  (magic carpet: not drawn)
  - OSM 598626246 magic_carpet  (magic carpet: not drawn)
  - OSM 777532865 magic_carpet  (magic carpet: not drawn)
  - OSM 1040656055 magic_carpet Übungsland Penken (magic carpet: not drawn)
- **run / clipped** (3)
  - OSM 8143546 'Waldabfahrt (manchmal präpariert)' runs past the terrain box: clipped
  - OSM 138971770 '2' runs past the terrain box: clipped
  - OSM 394469912 '1 Schwarze Pfanne' runs past the terrain box: clipped
- **run / colour** (40)
  - Penken Gschößalm: OSM B, official R (OSM 32549962)
  - Talabfahrt: OSM B, official R (OSM 48144042)
  - Talabfahrt: OSM B, official R (OSM 68248206)
  - Talabfahrt: OSM B, official R (OSM 68280577)
  - Talabfahrt: OSM B, official R (OSM 68280585)
  - Talabfahrt: OSM B, official R (OSM 68281650)
  - Talabfahrt: OSM B, official R (OSM 68282091)
  - Ahorn TalAbfahrt: OSM B, official K (OSM 97474368)
  - Talabfahrt: OSM B, official R (OSM 97474371)
  - Talabfahrt: OSM B, official R (OSM 97474374)
  - Talabfahrt: OSM B, official R (OSM 97474375)
  - Talabfahrt: OSM B, official R (OSM 97474376)
  - Talabfahrt: OSM B, official R (OSM 97474378)
  - Talabfahrt: OSM B, official R (OSM 97474379)
  - Talabfahrt: OSM B, official R (OSM 97474390)
  - Talabfahrt: OSM B, official R (OSM 124774015)
  - Talabfahrt: OSM B, official R (OSM 124775312)
  - Gerent: OSM B, official R (OSM 139080845)
  - Gerent: OSM B, official R (OSM 140153029)
  - Gerent: OSM B, official R (OSM 140153030)
  - Talabfahrt: OSM B, official R (OSM 202867172)
  - Talabfahrt: OSM B, official R (OSM 202867175)
  - Talabfahrt: OSM B, official R (OSM 202867176)
  - Unterbergalm: OSM B, official R (OSM 208080256)
  - Talabfahrt: OSM B, official R (OSM 208444875)
  - Rastkogel run 67: OSM R, official B (OSM 327088916)
  - Talabfahrt: OSM B, official R (OSM 371238522)
  - Albert's Penken Tour: OSM R, official B (OSM 390227680)
  - Albert's Penken Tour: OSM R, official B (OSM 390227681)
  - Albert's Penken Tour: OSM R, official B (OSM 390227682)
  - Ahorn Ebenwald: OSM B, official R (OSM 475122535)
  - Talabfahrt: OSM B, official R (OSM 700627333)
  - Gerent: OSM B, official R (OSM 768662995)
  - Gerent: OSM B, official R (OSM 768662996)
  - Talabfahrt: OSM B, official R (OSM 977977739)
  - Albert's Penken Tour: OSM R, official B (OSM 1134931279)
  - Albert's Penken Tour: OSM R, official B (OSM 1134931280)
  - Penken Gschößalm: OSM B, official R (OSM 1135421703)
  - Talabfahrt: OSM B, official R (OSM 1163829757)
  - Harakiri: OSM R, official K (OSM 1577823350)
- **run / missing-from-osm** (2)
  - Penken-Horberg  Rennstrecke Sun-Jet (None): on the official list, not in OSM
  - Ahorn  Ahorn Skiweg (None): on the official list, not in OSM
- **run / name** (136)
  - OSM 23309379 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 29165286 ref 75 'Verbindung Eggalm' is official 75 'Rastkogel run 75': official name used
  - OSM 29165287 ref 77 'Eggalm Nordabfahrt' is official 77 'Talabfahrt': official name used
  - OSM 29190904 ref 60 'Rastkogel Horberggrube' is official 60 'Rastkogel run 60': official name used
  - OSM 29190908 ref 66 'Rastkogel Panoramaabfahrt' is official 66 'Rastkogel run 66': official name used
  - OSM 29190909 ref 56 'Rastkogel Gspielkopfabfahrt' is official 56 'Rastkogel run 56': official name used
  - OSM 29190910 ref 63 'Rastkogel Zeigerspitze' is official 63 'Rastkogel run 63': official name used
  - OSM 29190911 ref 67 'Rastkogel Weit offen' is official 67 'Rastkogel run 67': official name used
  - OSM 29190912 ref 63 'Rastkogel Zeigerspitze' is official 63 'Rastkogel run 63': official name used
  - OSM 29190913 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 29190914 ref 63 'Rastkogel Zeigerspitze' is official 63 'Rastkogel run 63': official name used
  - OSM 29190916 ref 14 'Penken Tappenalm' is official 14 'Tappenalm': official name used
  - OSM 29190918 ref 15 'Penken Unterbergalm' is official 15 'Unterbergalm': official name used
  - OSM 29190919 ref 15 'Penken Unterbergalm' is official 15 'Unterbergalm': official name used
  - OSM 29190920 ref 10 'Geschwindigkeits-Messstrecke' is official 10 'Gerent': official name used
  - OSM 29190921 ref 11 'Penken Gerent' is official 11 'Gerent': official name used
  - OSM 29190922 ref 12 'Devil's Run' is official 12 'DevilsRun': official name used
  - OSM 29191127 ref 48 'Penkenabfahrt' is official 48 'Finkenberg run 48': official name used
  - OSM 29191306 ref 55 'Penken Nordhangabfahrt' is official 55 'Rastkogel run 55': official name used
  - OSM 29191307 ref 66 'Rastkogel Panoramaabfahrt' is official 66 'Rastkogel run 66': official name used
  - OSM 30291247 ref 51 'Babytour' is official 51 'Finkenberg run 51': official name used
  - OSM 30293123 ref 49 'Lanersteinabfahrt' is official 49 'Finkenberg run 49': official name used
  - OSM 31776902 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 31777086 ref 14 'Penken Tappenalm' is official 14 'Tappenalm': official name used
  - OSM 31837939 ref 51 'Babytour' is official 51 'Finkenberg run 51': official name used
  - OSM 31839907 ref 31 'Penken Lärchwald' is official 31 'Lärchwald': official name used
  - OSM 31892795 ref 67 'Rastkogel Weit offen' is official 67 'Rastkogel run 67': official name used
  - OSM 32075980 ref 14 'Penken Tappenalm' is official 14 'Tappenalm': official name used
  - OSM 32076298 ref 63 'Rastkogel Zeigerspitze' is official 63 'Rastkogel run 63': official name used
  - OSM 32076301 ref 60 'Rastkogel Horberggrube' is official 60 'Rastkogel run 60': official name used
  - OSM 32549632 ref 63 'Rastkogel Zeigerspitze' is official 63 'Rastkogel run 63': official name used
  - OSM 32549796 ref 61 'Rastkogel Grauer Spitz' is official 61 'Rastkogel run 61': official name used
  - OSM 48144041 ref 77 'Eggalm Waldabfahrt' is official 77 'Talabfahrt': official name used
  - OSM 48144042 ref 78 'Lattenalmabfahrt' is official 78 'Talabfahrt': official name used
  - OSM 48144043 ref 77 'Eggalm Waldabfahrt' is official 77 'Talabfahrt': official name used
  - OSM 48144044 ref 64 'Rastkogel Alter Hochleger' is official 64 'Rastkogel run 64': official name used
  - OSM 48144045 ref 14 'Penken Tappenalm' is official 14 'Tappenalm': official name used
  - OSM 51781541 ref 3 'Filzen' is official 3 'Ahorn Filzen': official name used
  - OSM 51781542 ref 4a 'Ahorn AlbertAdler Tour' is official 4a 'AlbertAdler Tour': official name used
  - OSM 68252489 ref 75 'Verbindung Eggalm' is official 75 'Rastkogel run 75': official name used
  - OSM 68252541 ref 75 'Verbindung Eggalm' is official 75 'Rastkogel run 75': official name used
  - OSM 68281650 ref 78 'Eggalm Bärenroute' is official 78 'Talabfahrt': official name used
  - OSM 68282091 ref 78 'Eggalm Bärenroute' is official 78 'Talabfahrt': official name used
  - OSM 93658771 ref 78 'Eggalm Talabfahrt' is official 78 'Talabfahrt': official name used
  - OSM 93658773 ref 77b 'Talabfahrt Lanersbach' is official 77b 'Talabfahrt Lanersbach/Eggalmbahnen': official name used
  - OSM 97474361 ref 77b 'Talabfahrt Lanersbach' is official 77b 'Talabfahrt Lanersbach/Eggalmbahnen': official name used
  - OSM 97474362 ref 76 'Eggalm Beilabfahrt' is official 76 'Eggalm run 76': official name used
  - OSM 97474363 ref 77a 'Eggalm Nordabfahrt-Pfanne' is official 77a 'Eggalm run 77a': official name used
  - OSM 97474367 ref 1 'Eggalm Bärenroute' is official 1 'Ahorn Süd': official name used
  - OSM 97474368 ref 5 'Talabfahrt Lanersbach Zentrum' is official 5 'Ahorn TalAbfahrt': official name used
  - OSM 97474372 ref 75 'Verbindungspiste Lämmerbichl-Eggalm' is official 75 'Rastkogel run 75': official name used
  - OSM 97474374 ref 77 'Talabfahr' is official 77 'Talabfahrt': official name used
  - OSM 97474376 ref 78 'Lattenalmabfahrt' is official 78 'Talabfahrt': official name used
  - OSM 97474377 ref 76 'Eggalm Beilabfahrt' is official 76 'Eggalm run 76': official name used
  - OSM 97474382 ref 77a 'Eggalm Nordabfahrt-Pfanne' is official 77a 'Eggalm run 77a': official name used
  - OSM 97474390 ref 78 'Eggalm Bärenroute' is official 78 'Talabfahrt': official name used
  - OSM 97609414 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 97609419 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 97609427 ref 67 'Rastkogel Weit offen' is official 67 'Rastkogel run 67': official name used
  - OSM 97609437 ref 67a 'Rastkogel Weit offen' is official 67a 'Rastkogel run 67a': official name used
  - OSM 97725123 ref 29 'Horberg Baby Tour Penken' is official 29 'Horberg Baby Tour': official name used
  - OSM 97725126 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 97725129 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 124774015 ref 78 'Eggalm Bärenroute' is official 78 'Talabfahrt': official name used
  - OSM 124781430 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 124781439 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 130740600 ref 10 'Penken Gerent' is official 10 'Gerent': official name used
  - OSM 130740610 ref 11 'Penken Gerent' is official 11 'Gerent': official name used
  - OSM 139080665 ref 31 'Penken Lärchwald' is official 31 'Lärchwald': official name used
  - OSM 139080666 ref 14 'Penken Tappenalm' is official 14 'Tappenalm': official name used
  - OSM 139080667 ref 15 'Riesenslalom-Messstrecke' is official 15 'Unterbergalm': official name used
  - OSM 140152823 ref 15 'Penken Nordhang' is official 15 'Unterbergalm': official name used
  - OSM 140152824 ref 55 'Penken Nordhang' is official 55 'Rastkogel run 55': official name used
  - OSM 144008972 ref 66 'Rastkogel Panoramaabfahrt' is official 66 'Rastkogel run 66': official name used
  - OSM 144009154 ref 77 'Eggalm Waldabfahrt' is official 77 'Talabfahrt': official name used
  - OSM 144009250 ref 77 'Eggalm Waldabfahrt' is official 77 'Talabfahrt': official name used
  - OSM 156215480 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 156215488 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 202867172 ref 78 'Eggalm Bärenroute' is official 78 'Talabfahrt': official name used
  - OSM 208080240 ref 45 'Neurautabfahrt' is official 45 'Finkenberg run 45': official name used
  - OSM 208080241 ref 51 'Babytour' is official 51 'Finkenberg run 51': official name used
  - OSM 208080242 ref 49 'Lanersteinabfahrt' is official 49 'Finkenberg run 49': official name used
  - OSM 208080243 ref 45 'Neurautabfahrt' is official 45 'Finkenberg run 45': official name used
  - OSM 208080248 ref 45 'Neurautabfahrt' is official 45 'Finkenberg run 45': official name used
  - OSM 208080249 ref 45 'Neurautabfahrt' is official 45 'Finkenberg run 45': official name used
  - OSM 208080250 ref 45 'Neurautabfahrt' is official 45 'Finkenberg run 45': official name used
  - OSM 208080253 ref 47 'Katzenmoosabfahrt' is official 47 'Finkenberg run 47': official name used
  - OSM 208080254 ref 48 'Penkenabfahrt' is official 48 'Finkenberg run 48': official name used
  - OSM 208080255 ref 48 'Penkenabfahrt' is official 48 'Finkenberg run 48': official name used
  - OSM 208081237 ref 52 'Hasenmuldenabfahrt' is official 52 'Finkenberg run 52': official name used
  - OSM 208081238 ref 52 'Hasenmuldenabfahrt' is official 52 'Finkenberg run 52': official name used
  - OSM 208444875 ref 78 'Eggalm Bärenroute' is official 78 'Talabfahrt': official name used
  - OSM 209254361 ref 68 'Wanglseite' is official 68 'Rastkogel run 68': official name used
  - OSM 209254707 ref 51 'Babytour' is official 51 'Finkenberg run 51': official name used
  - OSM 209254708 ref 52 'Hasenmuldenabfahrt' is official 52 'Finkenberg run 52': official name used
  - OSM 257455451 ref 64 'Rastkogel Alter Hochleger' is official 64 'Rastkogel run 64': official name used
  - OSM 265279752 ref 47 'Katzenmoosabfahrt' is official 47 'Finkenberg run 47': official name used
  - OSM 265279758 ref 47 'Katzenmoosabfahrt' is official 47 'Finkenberg run 47': official name used
  - OSM 331868081 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 331869373 ref 60 'Rastkogel Horberggrube' is official 60 'Rastkogel run 60': official name used
  - OSM 331869376 ref 63 'Rastkogel Zeigerspitze' is official 63 'Rastkogel run 63': official name used
  - OSM 331870822 ref 69 'Skiroute Weitental' is official 69 'Rastkogel ski route 69': official name used
  - OSM 331870824 ref 69 'Skiroute Weitental' is official 69 'Rastkogel ski route 69': official name used
  - OSM 332025048 ref 63 'Rastkogel Zeigerspitze' is official 63 'Rastkogel run 63': official name used
  - OSM 332025052 ref 67 'Rastkogel Weit offen' is official 67 'Rastkogel run 67': official name used
  - OSM 390227665 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 390227667 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 390227676 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 390227677 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
  - OSM 390227704 ref 30 'Skiroute Talabfahrt Schwendau' is official 30 'Skiroute Schwendau': official name used
  - OSM 402477684 ref 1 'Zauberwald' is official 1 'Ahorn Süd': official name used
  - OSM 466626950 ref 45 'Neurautabfahrt' is official 45 'Finkenberg run 45': official name used
  - OSM 466626955 ref 46 'Neurautabfahrt' is official 46 'Finkenberg run 46': official name used
  - OSM 669486541 ref 16 'Black Attack' is official 16 'BlackAttack': official name used
  - OSM 768662995 ref 10 'Vans Penken Park' is official 10 'Gerent': official name used
  - OSM 768662996 ref 10 'Vans Penken Park' is official 10 'Gerent': official name used
  - OSM 777536487 ref 48 'Penkenabfahrt' is official 48 'Finkenberg run 48': official name used
  - OSM 1054061900 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 1054061902 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 1133481474 ref 45 'Neurautabfahrt' is official 45 'Finkenberg run 45': official name used
  - OSM 1133481476 ref 48 'Penkenabfahrt' is official 48 'Finkenberg run 48': official name used
  - OSM 1135459800 ref 66 'Rastkogel Panoramaabfahrt' is official 66 'Rastkogel run 66': official name used
  - OSM 1135459801 ref 66 'Rastkogel Panoramaabfahrt' is official 66 'Rastkogel run 66': official name used
  - OSM 1135475547 ref 4a 'Ahorn AlbertAdler Tour' is official 4a 'AlbertAdler Tour': official name used
  - OSM 1135955298 ref 49 'Lanersteinabfahrt' is official 49 'Finkenberg run 49': official name used
  - OSM 1136182511 ref 52 'Hasenmuldenabfahrt' is official 52 'Finkenberg run 52': official name used
  - OSM 1152249348 ref 16 'Black Attack' is official 16 'BlackAttack': official name used
  - OSM 1163856633 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 1201194957 ref 67a 'Rastkogel Weit offen' is official 67a 'Rastkogel run 67a': official name used
  - OSM 1257898098 ref 63 'Rastkogel Zeigerspitze' is official 63 'Rastkogel run 63': official name used
  - OSM 1257898103 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 1257898105 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 1257898114 ref 62 'Rastkogel Niederleger' is official 62 'Rastkogel run 62': official name used
  - OSM 1359313670 ref 14 'Penken Tappenalm' is official 14 'Tappenalm': official name used
  - OSM 1362618527 ref 55 'Penken Nordhangabfahrt' is official 55 'Rastkogel run 55': official name used
  - OSM 1577823351 ref 28 'Penken Familienabfahrt' is official 28 'Familienabfahrt': official name used
- **run / osm-not-official** (17)
  - OSM 8143546 'Waldabfahrt (manchmal präpariert)' (U, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 29190923 'Vans Penken Park' (P, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 51781544 'Skiweg Filzen' (B, Ahorn) is not on the official list: kept with OSM colour
  - OSM 68260292 'Zauberwald' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 97474370 'Eggalm Bärenroute' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 98034599 'Hinteranger' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 138971766 '1a' (R, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 138971770 '2' (R, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 139080640 'Horberg Baby Tour Penken' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 139080641 'Horberg Baby Tour Penken' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 141323624 'Skiweg Filzen' (B, Ahorn) is not on the official list: kept with OSM colour
  - OSM 394469912 '1 Schwarze Pfanne' (R, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 402477682 'Zauberwald' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 775115845 '53' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 1577830665 '53' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 1577830666 '51' (B, Penken-Horberg) is not on the official list: kept with OSM colour
  - OSM 1577845605 '78' (R, Penken-Horberg) is not on the official list: kept with OSM colour
- **run / removed** (19)
  - OSM 265279758 'Katzenmoosabfahrt' 123 m: duplicate of OSM 331853433 'Finkenberg run 47'
  - OSM 30293123 'Lanersteinabfahrt' 153 m: duplicate of OSM 777536486 'Finkenberg run 49'
  - OSM 208080247 '' 80 m: duplicate of OSM 777536486 'Finkenberg run 49'
  - OSM 208080238 '' 37 m: duplicate of OSM 777536486 'Finkenberg run 49'
  - OSM 1254967122 '' 17 m: duplicate of OSM 777536486 'Finkenberg run 49'
  - OSM 202867176 'Talabfahrt' 11 m: duplicate of OSM 97474371 'Talabfahrt'
  - OSM 1133481475 '' 54 m: duplicate of OSM 777536488 'Finkenberg run 51'
  - OSM 265279748 '' 41 m: duplicate of OSM 777536488 'Finkenberg run 51'
  - OSM 97474375 'Talabfahrt' 10 m: duplicate of OSM 202867175 'Talabfahrt'
  - OSM 1257898106 '' 13 m: duplicate of OSM 29190912 'Rastkogel run 63'
  - OSM 768662998 '' 6 m: duplicate of OSM 97609426 ''
  - OSM 768662996 'Vans Penken Park' 6 m: duplicate of OSM 97609426 ''
  - OSM 208080246 '' 5 m: duplicate of OSM 1134931278 'Finkenberg run 53'
  - OSM 140153029 '' 11 m: duplicate of OSM 140153030 'Gerent'
  - OSM 700627333 'Talabfahrt' 8 m: duplicate of OSM 97474374 'Talabfahrt'
  - OSM 68248206 'Talabfahrt' 11 m: duplicate of OSM 68280577 'Talabfahrt'
  - OSM 68280585 'Talabfahrt' 10 m: duplicate of OSM 68280577 'Talabfahrt'
  - OSM 371238522 'Talabfahrt' 4 m: duplicate of OSM 68280577 'Talabfahrt'
  - OSM 768662997 '' 11 m: duplicate of OSM 768662995 'Gerent'
- **transport / direction** (3)
  - Penkenbahn -> Ahornbahn: 720 s, back None s (null = no printed timetable in that direction); t = longer direction
  - Penkenbahn -> Horbergbahn: 2130 s, back 1200 s (null = no printed timetable in that direction); t = longer direction
  - Ahornbahn -> Horbergbahn: 1500 s, back 1320 s (null = no printed timetable in that direction); t = longer direction
- **transport / walk** (2)
  - Kinderland Horberg: bottom station 249 m from Horbergbahn (OSM), walk link added by build.py EXTRA_WALKS: nothing else reaches it
  - Hinteranger: bottom station 474 m from Eggalm (OSM), walk link added by build.py EXTRA_WALKS: nothing else reaches it
<!-- build_region:end -->
