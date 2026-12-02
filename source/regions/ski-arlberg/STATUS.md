# Ski Arlberg (St Anton): Area Head status

Slug: `ski-arlberg` · Scope: St Anton, St Christoph, Stuben, Zürs, Lech, Oberlech, Zug, Warth–Schröcken (via the Auenfeldjet) · Austria, Europe/Vienna. **Out for v1:** Klösterle Sonnenkopf (no lift link, bus only; a later add).
Area Head log, kept per `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (card AH). Phase: **research complete, ready for Builder** (1 Dec 2026, 23:20). All six research files passed Area Head review; known gaps and open questions below.

## Step log

- **1 Dec 2026, step 1:** created `research/` here and `source/reference/ski-arlberg/` (git-ignored) in the main checkout. Read the plan (sections 1, 2, 5.1, 5.2, 6, 9.2, cards AH and E1–E6) and the reviewed Livigno research as the format. Starting E1–E6 in parallel as subagents (Agent tool, general-purpose). Each gets its section 9 card verbatim, plus 9.2, the slug, the scope, the output path, the Livigno file of the same name as the format, and the Arlberg points it must settle.
- **1 Dec 2026, step 2:** all six reported back. I read every file and ran checks (script, not committed):
  - every JSON parses; every run, lift, hut and spot has a `source`; transport lines had sources only as `timetable_url`;
  - E2's 85 Intermaps lift ids = the live feed's 85 exactly; 200 of E1's 205 run ids are in the feed (5 are on the skiarlberg.at list only);
  - White Ring lift rises match E2's altitudes (Rüfikopf 890, Seekopf 514, Trittalp 288, Madloch 285, Schüttboden 155, Zugerberg 605 vs 615);
  - hut altitudes vs lift stations: all within ~25 m except Hochalphütte (1850 vs Hochalpbahn 1914/2044);
  - seasons: E6 rows = E2 lift `season` values = table 5.1; live sample is pre-season (only the Lech–Oberlech village cable car open, from 25 Nov), consistent;
  - all 69 spots are in the 9 in-scope villages; 5 spots duplicate E3 huts;
  - **E1 passed.** Sent back with exact fix lists: **E2** (Auenfeldjet hour ranges outside its 4 Dec–11 Apr season; after-midnight Oberlech cable car times), **E3** (Hochalphütte altitude; Burg Treff vs the unlabelled Oberlech icon), **E4** (drop 5 duplicates of huts; add 2 E3 handoffs it lacked: Robi's Rodelstall, Bistro Mila), **E5** (3 Schröcken stops with no coordinates; per-line `source`; note feed `routes` are toboggan/XC/bus), **E6** (lift defaults ignored E2's official 2026/27 Lech–Zürs table with the 6 Feb switch).

- **1 Dec 2026, step 6 (23:20):** E3 and E5 fixes re-checked: both **passed**. Every file parses. Hochalphütte is now 1951 m (DEM at the OSM building, ~215 m from the Hochalpbahn valley station at 1914 m; `confirm`). Burg Treff was added and matched to the unlabelled Oberlech icon (a judgement call; Alter Goldener Berg is now `on_official_map: false`). E5 full samples: 85 lift rows and 205 slope rows; every table id is in E1/E2, and E2's 85 ids all match. 5 E1 parks/fun slopes have no table row and show as "unknown". **Research complete, ready for Builder.**
- **1 Dec 2026, step 5 (23:12):** told to hand back again. E1, E2, E4, E6 passed. **Still open:** E3's fix (Hochalphütte altitude, Burg Treff, `ah_decisions`); `huts.json` is unchanged since 23:06. E5's Lead-decision task (skiarlberg.at tables as primary, full 85/205-row samples, `live_sample_skiarlberg_ids.json`) was still running. **Lead: re-check those two, then set the phase to "research complete, ready for Builder".**
- **1 Dec 2026, step 4:** Lead decisions received (section at the end). E5 asked to make the skiarlberg.at tables the primary source in `live_and_transport.md`, save full-table samples (85 lifts, 205 slopes) and an id file checked against E1/E2.
- **1 Dec 2026, step 3 (23:10):** the Area Head run was told to hand back before the fixes were re-checked. E2 and E6 fixes arrived and passed on re-check before handback; E3, E4, E5 fixes were still running. **Lead: when E3, E4, E5 report their fixes, re-check them against the step 2 lists (or restart an Area Head to do it), then mark the area "research complete, ready for Builder".** The fixes are small and change no counts except E4 (−5 duplicates, +2 handoffs).

## Researchers

| Agent | Output | Counts | Review |
|---|---|---|---|
| E1 Runs | `research/runs_official.json` | 205 runs + 3 parks + 4 fun slopes. 150 pistes (77 blue / 55 red / 18 black) + **55 ski routes** (33 ski route, 22 extreme; kind `U`). By sector: St Anton 81, Lech–Zürs 77, Warth–Schröcken 47. 192 with official length, 5 with official drop, 5 `confirm`. 7 official runs not in OSM; 7 named OSM pistes not official (+54 off-piste variants, 57 unnamed). White Ring in `suggested_loops` (12 steps, 21,688 m / 5,439 m). 3 validation runs (all Lech: 200, 125, 181). | **Passed.** |
| E2 Lifts | `research/lifts_official.json` | 85 lifts = official total (12 gondolas, 5 cable cars, 43 chairs, 25 drags). Altitudes 84/85, closing time 77/85, ride minutes 85/85 (84 from skiresort.info, an aggregator), OSM id 83, live-table `L_` id 85/85 (key `intermaps_id`). Altitudes, lengths and capacities replaced on 2 Dec (F8, below). 19 `confirm`. No official lift numbers (`num` null). | Sent back once: Auenfeldjet ranges; Oberlech cable car after-midnight times. **Passed on re-check** (ranges now 4 Dec–11 Apr; `after_midnight` set). |
| E3 Huts & Après | `research/huts.json` | 48 huts (St Anton 18, St Christoph 3, Stuben 3, Zürs 4, Lech 3, Oberlech 4, Zug 2, Warth 5, Schröcken 6). 14 après, 33 `confirm`. All 25 in-scope hut icons on the 2026/27 map covered. 8 base bars handed to E4. 5 Sonnenkopf huts under `later_add`. `ah_decisions` recorded. | Sent back once: Hochalphütte altitude, Burg Treff vs the Oberlech icon, AH decisions. **Passed on re-check.** |
| E4 Town Spots | `research/spots.json` | 65 spots (St Anton 21, Lech 18, Warth 7, Zürs 6, Stuben 5, Schröcken 4, Oberlech 3, Zug 1, St Christoph 0). 43 `confirm`. All within the in-scope villages; none duplicate a hut. | Sent back once: dropped 5 duplicates of huts, added Bistro Mila; Robi's Rodelstall = old name of Thony's Barn (same address and phone; `aka`). Thony's Barn (Nasserein, toboggan-run bottom) is a different place from E3's Thony's hut (ex-Rodelalm, ~1.1 km away). Umbrella bar Steffisalp / WunderBAR / Pub "Best Of" kept as separate venues. **Passed on re-check.** |
| E5 Live & Transport | `research/live_and_transport.md`, `research/transport.json`, `live_sample_skiarlberg_lifts_table.html` (85 rows), `live_sample_skiarlberg_slopes_table.html` (205 rows), `live_sample_skiarlberg_ids.json` (`live_sample_intermaps_data.json` deleted 2 Dec, F8) | **Primary live source: the skiarlberg.at POST tables** (Lead decision 1). Lift region ids: 3 = all, 164 St Anton, 4 Lech–Zürs, 327 Warth–Schröcken. Ids map exactly to E1/E2. 26 bus line entries, 281 stops (all with coordinates; 1 is a hotel position, `confirm`), 13 gondola links, 27 lift-to-stop links. | Sent back once (stops, sources, feed notes), then a second task after the Lead decision. **Passed on re-check.** Region slope tables not checked (`confirm`). |
| E6 Seasons & Trip-Finder | `research/area_info.json` | 5 season rows + Sonnenkopf as a later add. 2 vs 9 Dec settled on 2 Dec. Weather point Galzig top 2086 m. Stats 301 km pistes, >200 km ski routes, 85 lifts, top 2811 m. 7 towns. | Sent back once: per-region lift defaults. **Passed on re-check** (St Anton 08:30–16:15 confirm; Lech–Zürs 09:00–16:00, then 08:30–16:30 from 6 Feb 2027; Warth 09:00–16:15 confirm). |

## Decisions by the Area Head (small conflicts settled)

- **St Anton opens 2 Dec 2026.** All five official sites agree. The 9 Dec date was an old OnTheSnow projection, and that page now says 2 Dec too. Warth–Schröcken runs 4 Dec–11 Apr 2027; the main area closes 18 Apr 2027. Opening is staged, so the Builder uses each lift's `season.from`. 43 lifts have no first day yet ("as snow allows").
- **Flexenbahn and Auenfeldjet:** neither is on the day-one list. Treat both links as closed until the live feed says open. The Auenfeldjet runs only while Warth–Schröcken is open.
- **Run keys:** numbers are unique across the whole area (St Anton 1–108, Lech–Zürs 120–243, Warth–Schröcken 251–310). Use E1's `key` (sector:number, with a/b on the 4 doubled numbers). Skip 274b and 307b until confirmed.
- **Canonical sub-areas:** runs use 3 sectors (St Anton–St Christoph–Stuben / Lech–Oberlech–Zürs / Warth–Schröcken). Lifts, huts and spots use villages: St Anton (incl. Rendl), St Christoph, Stuben (incl. Alpe Rauz), Zürs, Lech, Oberlech, Zug (incl. Auenfeld), Warth (incl. Hochkrumbach), Schröcken. Each lift's `region` maps it to a sector.
- **Huts vs spots:** Taps, Hospiz Alm, Sennkuchi, Steffis Restaurant and Burgermeisterei stay in huts, because they are on-piste or share an official map icon; E4 drops its copies. Schneggarei, Burg Eisbar, Sonnenburg and Bistro Wolfegg stay in spots. Das Bistro (Alpe Rauz) stays in huts: Alpe Rauz is in Klösterle municipality but is the Flexenbahn base inside the linked area.
- **Hut positions:** OSM beats the official map pin where the pin is clearly wrong (Krazy Kanguruh about 1 km off; Galzig, Kapall, Hochalp, Sennkuchi).
- **Buses:** St Anton lines 1–5 are free for skiers (both sources agree for skiers going to or from the lifts). Stuben has no free bus: line 750 is paid, and line 760 is free only between St Anton and St Christoph. The Lech Ortsbus is free with a ski pass. The Warth Dorfbus is free for all.
- **Valluga II:** going up to the Valluga summit with skis or a board is allowed only with a professional guide. Show this on the lift card.

## Open questions for the Lead / owner

1. **"Open now" vs "open today"** in the skiarlberg.at tables is unknown: only the Lech–Oberlech village cable car was open pre-season. Re-check on 4–5 Dec once lifts are running (Lead decision 2).

## Known gaps

- Run drop/top/bottom: official figures exist only for the 5 White Ring legs. The Builder takes the rest from the DEM. No St Anton validation run has an official drop.
- Two runs have different names on the live table and the map (173, 254), marked `confirm`. The White Ring table rows don't add up to its totals.
- Lift ride minutes come from an aggregator. St Anton hours are one table with no spring date range. All 15 Warth–Schröcken lifts have no dated 2026/27 hours (`confirm`). 8 Warth/Schröcken lifts have no closing time. Kitzeliftle has no altitude. No new or removed lifts for 2026/27 were found (`confirm`).
- The colour split in km (128/121/51) rests on a 2025/26 sheet that now returns 404. The levels table will be worked out from the map data.
- 22 hut altitudes come from the DEM (flagged). 9 huts have no published hours ("call ahead"). Phones disagree for Kriegeralpe and ARL ONE.
- No spots found for Kandahar, Funky Chicken, Mascha or a Lech Postkeller. St Christoph and Zug have one spot each. 45 spot hours are `confirm`.
- The Warth main-season bus timetable is not published (pre-season only). 4 stop names are matched to OSM stops with different names.
- **Later add (out of v1):** Klösterle Sonnenkopf: its lifts, 5 huts, 60 OSM ways, bus.

## Lead decisions (1 Dec 2026)

1. **Live source: respect robots.txt.** Do not use the Intermaps feed path (`skiarlberg.intermaps.com/skiarlberg/data`), because its robots.txt disallows it. **Primary source: the skiarlberg.at lift and slope tables** (POST `/en/live-info/table/lifts|slopes?regionId=3&loadMore=1`), which robots.txt allows.
   - Fetch server-side through the trip API at most once every 10 minutes, cache it, and credit the source.
   - Each row's `focus=L_…/R_…` id maps to `lifts_official.json` `intermaps_id` and `runs_official.json` `map_id`.
   - The Intermaps notes stay in `live_and_transport.md` as background only.
2. **"Open now" vs "open today":** an open question. Re-check on 4–5 Dec once lifts are running.
3. **Per-run status: yes.** Where the source gives a run its own status, cards say "run open" / "run closed". Fall back to the Livigno "lift open" rule only where it doesn't.


## Area Builder (F), 2 Dec 2026

Branch `area/ski-arlberg` (worktree `.worktrees/area-ski-arlberg`). Built with `build_region.py` after merging `phase1/pipeline`
twice (62274ef, then the Arlberg fixes 66935e9/d0cfeaf/e2d846a). Checklist with evidence, decisions and known gaps: `NOTES.md`.
Research edits by the Builder are marked `builder` / `Builder 2 Dec 2026` in the files: Kitzeliftle altitudes from the DEM
(confirm), the 3 parks copied into `runs[]`, 274b/307b skipped (per E1's builder_note), 103a/b and 226a/b OSM ids split by
colour, `rideDown` on Flexenbahn, Trittkopfbahn I and Auenfeldjet, a guide-only `note` on Vallugabahn II, two more White Ring
legs (185, 170) in `validation_runs`, Flexenhäusl altitude from the terrain (published 1717 m kept, confirm).

## Shared-code requests

Sent to the Lead on 2 Dec; items 1–5 landed on `phase1/pipeline` the same day (66935e9, d0cfeaf, e2d846a) and are merged here.

1. ~~`places.links()` matched `lift_access` by lift number only, so Arlberg (no lift numbers; names, stop `osm_name`, line refs) got 0 bus and 0 walk links.~~ Done: 88 bus + 30 walk links.
2. ~~`lifts_official.json` output dropped `rideDown` and `note`.~~ Done.
3. ~~`build_runs` park branch IndexError when no official park is in the run's sub-area.~~ Done.
4. ~~`build_lifts` TypeError on an official lift with no altitudes (Kitzeliftle).~~ Done (the research keeps the DEM values, confirm).
5. ~~Unmatched runs took a village sub-area.~~ Done: `build.json` `runSubAreaLevel: "area"`.
6. **Open (pipeline):** `fetch.overpass()` caches an empty reply. When overpass-api.de times out, the fallback `overpass.osm.ch` (Switzerland and its borders only) answers Arlberg queries with 0 elements, and that empty result is cached as if real: the Moos and Hochkrumbach village boxes and once the whole ski query came back empty. Fix: treat 0 elements as a failure (don't cache it, try the next endpoint), or drop osm.ch for areas outside its extract. Worked around by deleting the cached files.
7. **Open (pipeline, cosmetic):** the lift table in the NOTES report prints `None` in the No column for areas without lift numbers.
8. **Open (app):** suggested loops. The White Ring (`research/runs_official.json` `suggested_loops`, 12 steps, 22 km / 5,500 m) can't be offered as a route yet. Lead: noted for later (Sella Ronda needs the same). Known gap.
9. **Open (app, small):** lift cards don't show `lifts_official.json` `note` (Valluga II guide-only). The note is in the data now.
10. **Open (app, perf):** see `NOTES.md` Performance: Arlberg is 2.1 MB to load and its map is ready about 0.2–0.3 s after Campiglio on the 4×-throttled iPhone bench. Not a blocker; the larger areas would gain from a coarser grid far from the pistes.

## F8 provenance fix (2 Dec 2026)

Owner decision: replace everything taken from `skiarlberg.intermaps.com/skiarlberg/data` (robots.txt `Disallow: /*/`, only
`detail-info-*`, `tipp-*`, `gallery-*` allowed) from allowed sources before Ski Arlberg goes public. Robots.txt checked for
every site used.

- **Lift altitudes (158 values, 79 lifts):** 150 from the German Wikipedia lift table ("Skigebiet Ski Arlberg", revision
  265410770), 3 tops from the official detail-info pages (Hochalpbahn, Jägeralp-Express, Wartherhorn-Express), 3 from the DEM
  (Übungslift Oberlech both ends: Wikipedia is 110 m above the terrain; the Rauzlift top), 2 none (Superbabylift, not drawn).
  27 lifts moved, by up to 18 m. 152 of 168 stations within ±15 m on the 45 m grid (was 153); the new miss, Zugerbergbahn top
  −20 m (raw DEM −10), is backed by the official White Ring rise of 615 m. All misses explained in NOTES.
- **Other lift fields:** 25 lengths and 82 capacities from Wikipedia (3 capacities dropped); type and chair seats from the
  skiarlberg.at live table. The 85 `L_` ids and the run `R_` ids are the skiarlberg.at table's map-link ids (`id_source`); kept.
- **Run lengths:** all 192 dropped (no allowed per-run source). The app falls back to the measured OSM length ("≈";
  `mapfx.js runLenInfo`). Run 138, 154 and 310 names now cite the Ski Guide 2026/27. The 5 park / fun-slope ids that existed
  only in the feed were removed (2 drawn parks lose their live id; they had no live-table row anyway).
- **Deleted:** `research/live_sample_intermaps_data.json` (a trimmed copy of the feed). `region.json`: the levels notes no longer
  quote run-table km sums, and `dataNotes` names Wikipedia for lift altitudes and says run lengths are measured on the map.
- **Checks:** rebuilt with `build_region.py`; `checks/skiday_lap.mjs` PASS; `tests/live` 7/7; validation report unchanged
  (model values). Published with `publish.py`; still `hidden`.

