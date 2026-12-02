# Les 3 Vallées: Area Head status

Slug: `les-3-vallees` · Scope: all 8 resorts: Courchevel (1850, Moriond 1650, Village 1550, Le Praz 1300, La Tania), Méribel (incl. Mottaret, Méribel Village), Brides-les-Bains (Olympe gondola), Saint-Martin-de-Belleville, Les Menuires, Val Thorens, Orelle · France, Europe/Paris.
Area Head log, kept per `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (card AH). Phase: **built, published hidden, ready for the Verifier** (Area Builder, 2 Dec 2026; research complete the same morning). All eight research files passed Area Head review; known gaps and open questions below.

## Step log

- **1 Dec 2026, step 1:** created `research/` (and `research/parts/` for per-valley part files) here, and `source/reference/les-3-vallees/` (git-ignored) in the main checkout. Read the plan (sections 1, 2, 5.1, 5.2, 6, 9.2, cards AH and E1–E6) and the reviewed Livigno and Ski Arlberg research as the format, plus the Lead decisions recorded in the Arlberg STATUS (robots.txt, 10-minute server-side fetch, per-run status where given, canonical run list = the lift companies' lists).
  - Largest area (~600 km, ~160 lifts), so E1 Runs and E3 Huts are split by valley into two agents each, 8 researchers in all (the limit):
    - **E1a** Runs Courchevel–La Tania + Méribel–Brides → `research/parts/runs_courchevel_meribel.json`
    - **E1b** Runs Belleville (St-Martin, Les Menuires, Val Thorens, Orelle) → `research/parts/runs_belleville.json`
    - **E2** Lifts, all → `research/lifts_official.json`
    - **E3a** Huts Courchevel–La Tania + Méribel–Brides → `research/parts/huts_courchevel_meribel.json`
    - **E3b** Huts Belleville → `research/parts/huts_belleville.json`
    - **E4** Town Spots → `research/spots.json`
    - **E5** Live & Transport → `research/live_and_transport.md`, `research/transport.json`, `research/live_sample_*`
    - **E6** Seasons & Trip-Finder → `research/area_info.json`
  - The Area Head merges the part files into `runs_official.json` and `huts.json`.
- **1 Dec 2026, ~23:30: interrupted.** A usage limit stopped the Area Head and all eight researchers before any research file was written (only downloaded pages and the official maps in `source/reference/les-3-vallees/` survived).
- **2 Dec 2026, step 2 (restart):** resumed E1a, E2, E3a, E3b, E5 from their own transcripts; restarted E1b, E4, E6 fresh with the same briefs (their first runs had no resumable id). All eight reported back by ~06:30.
- **2 Dec 2026, step 3 (review):** read every file and ran checks (scripts in the scratchpad, not committed):
  - every JSON parses; every run, lift, hut, spot, season row and transport line has a `source`;
  - **live cross-check:** E5's live sample has 158 lifts and 383 "run" rows. All 158 live lifts match E2 by name; all 364 E1 alpine runs match a live row; the 36 live rows with no E1 match are sledding, pedestrian trails, fun zones and a zipline only. The live page has **no ids**, so matching is by valley + name (E1/E2 keep `live_name`);
  - colour split: 59 green / 143 blue / 122 red / 39 black + 1 ski route = 364 rows vs the official 337 (50/137/113/37). The difference is the live lists' section rows (Haut/Bas, 1/2/3) and beginner zones/stadiums; every row is one official live-list row, so this is accepted;
  - **huts vs runs/lifts:** every hut's `near` names a run or lift in E1/E2. Hut altitudes vs lift stations agree (Caron 3200 vs Cime Caron top 3186; Mont de la Chambre 2850 vs lift top 2834; Bouche à Oreille 2704 = Roc des 3 Marches; Panoramic 2662 vs Saulire 2698; Aiguilles de Péclet 3000 (venue, rounded) vs Péclet funitel top 2945);
  - **seasons:** E6's rows = E2's per-lift `season` values (Courchevel 1850/Le Praz 4 Dec; Village, Moriond, La Tania 5 Dec; Moriond and La Tania close 11 Apr; Méribel, Les Menuires 5 Dec–18 Apr; Brides 5 Dec–9 Apr; Saint-Martin 12 Dec; VT/Orelle 21 Nov–2 May) and the live page (only the 24 VT/Orelle lifts running on 2 Dec);
  - **spots:** all 100 spots are in the 13 in-scope villages; 2 duplicate huts (Le Rond Point, Le Setor); 10 of the huts' 19 village handoffs are missing from spots;
  - **E1a passed. E1b passed** → merged into `research/runs_official.json` (364 runs, 10 parks, 13 fun slopes, 4 sled runs, 6 kids' gardens, 6 validation runs). **E3a passed. E6 passed.**
  - **Sent back with exact fix lists:**
    - **E2:** add a unique `key` per lift (Altiport, Granges, Doron, Stade repeat across resorts); fill `part` for 42 Belleville lifts; copy the 16 DEM heights into base/top (labelled, confirm); Olympe 08:30 first lift on 5–11 Dec and the Olympe 2 = OSM sections 2+3 note; one more try for the 18 Méribel-Mottaret lifts with no hours (link lifts matter for getting home).
    - **E3b:** coordinates for Mont de la Chambre, Les Roches Blanches, L'Eskis; check OSM venues Le Ski Drive and Le Chardon Bleu.
    - **E4:** drop Le Rond Point and Le Setor (huts); add or explain the 10 missing hut handoffs; one more try for Courchevel Village, Méribel Village, Orelle; check "Les 4 Vallées" (Orelle).
    - **E5:** align Olympe with E2 (sub-area, Olympe 3 = part of live "Olympe 2", official Footmap ride times, 5–11 Dec 08:30); stops for the Orelle hamlet shuttle and S42; note the AH name cross-check.

- **2 Dec 2026, step 4 (06:35): told to hand back before the fixes came back.** `huts.json` merged from the two parts (67 huts) so the file exists; re-merge if E3b's part changes (concatenate `huts[]`). At handback none of the four fixes had landed (files unchanged since 06:09–06:28). **Lead: when E2, E3b, E4, E5 report, re-check them (E5 has since passed, step 5) against the step 3 lists (or restart an Area Head to do it), re-merge `huts.json`, then mark the area "research complete, ready for Builder".** The fixes change no counts except E4 (−2 duplicates, + up to 10 handoffs) and E3b (+ up to 2 huts). Agent ids to resume: E2 `a5508b0dae561bde4`, E3b `a2c5d5c19c53cdd4b`, E4 `acdd4a42c4a78d428`, E5 `aa8cab65d7788e472`.
- **2 Dec 2026, step 5 (after handback):** E5's fix arrived and I re-checked it: Olympe 1/2 in sub-area Brides-les-Bains, "Olympe 3" marked as the OSM section inside live "Olympe 2", Footmap ride times (11 + 16 min), 5–11 Dec 08:30 added; Orelle hamlet stops and Saint-Michel-Valloire Gare added from OSM bus-stop nodes; Brides shuttle `stops_note`; cross-check line in §3. **E5 passed.** Still open: E2, E3b, E4.
- **2 Dec 2026, step 6 (after handback):** E4 and E3b fixes arrived; I re-checked both. **E4 passed:** 112 spots (Le Rond Point and Le Setor removed; 8 of the 10 hut handoffs added, Chez Bif / La Cima / Le Village Igloo left out with reasons; Courchevel Village, Méribel Village and Orelle now 3 each; Les 4 Vallées = Orelle bar). All have sources and coordinates; the two "Le Zinc" entries are different venues (Moriond and Val Thorens, different OSM nodes); no spot within 60 m of a hut. **E3b passed:** Mont de la Chambre placed at the OSM Bruyères 2 top station (DEM 2822 m) and L'Eskis at the Saint-Martin 1 top station (DEM 1799 m), both from their official addresses and `confirm`; Les Roches Blanches still has no position (not in OSM, official page gives only a Google link; gap); Le Ski Drive and Le Chardon Bleu not added (not on any 2026/27 official list; reasons in gaps). `huts.json` re-merged (67 huts, 1 without coordinates). **Still open: E2 only.**
- **2 Dec 2026, step 7: research complete, ready for Builder.** E2's fix arrived and I re-checked it. **E2 passed:**
  - all 158 lifts have a unique `key` (e.g. `courchevel:altiport` and `meribel:altiport`), and none has an empty `part`;
  - 18 lifts carry DEM heights in base/top, labelled "not official" with `confirm`. Grizzly and Tapis du Praz were matched to unnamed OSM carpets by position only;
  - 11 carpets still have no altitude (`confirm`). The 18 Méribel-Mottaret lifts still have no official 2026/27 hours (`confirm`, as the card allows). Bouquetin, Pas du Lac 2 and Mont Vallon carry the Footmap's latest pedestrian times, which are not lift closing times;
  - Olympe 1 runs 08:30–17:30 on 5–11 Dec, then 07:45–17:30.
  
  All eight researchers have passed and none is still running. The files for the Builder are `runs_official.json` (merged), `lifts_official.json`, `huts.json` (merged), `spots.json`, `transport.json`, `live_and_transport.md`, `area_info.json` and the live samples.

## Researchers

| Agent | Output | Counts | Review |
|---|---|---|---|
| E1a Runs (Courchevel, La Tania, Méribel, Brides) | `research/parts/runs_courchevel_meribel.json` | 201 runs (Courchevel 105, La Tania 10, Méribel 86, Brides 0: no piste to Brides); 40 G / 68 B / 70 R / 22 K + 1 U (Freeride Lab); 7 parks, 9 fun slopes, 4 sled runs; 31 links, 12 valley runs; 8 official lengths, 3 drops; 28 confirm; 25 official runs not in OSM | **Passed.** |
| E1b Runs (Belleville) | `research/parts/runs_belleville.json` | 163 runs (Les Menuires 63, Saint-Martin 17, Val Thorens 74, Orelle 9); 19 G / 75 B / 52 R / 17 K; 3 parks, 4 fun slopes, 6 kids' gardens; 29 links, 19 home runs; 5 official lengths, 3 drops; 36 confirm | **Passed.** Merged with E1a into `research/runs_official.json` (364 runs). |
| E2 Lifts | `research/lifts_official.json` | 158 lifts = live list (56 chairs, 36 gondolas, 34 drags, 26 carpets, 6 cable cars); official altitudes 129 (STRMTG register), DEM 16, none 13 (carpets); closing time 140; ride min 154 (48 official, 106 from official length/speed); 45 confirm; valley links table with last-lift times | Sent back once (keys, parts, DEM heights, Olympe first week, Mottaret hours). **Passed on re-check** (11 carpets without altitude and 18 Mottaret lifts without hours stay `confirm`). |
| E3a Huts (Courchevel, La Tania, Méribel, Brides) | `research/parts/huts_courchevel_meribel.json` | 37 huts (Courchevel 18, La Tania 2, Méribel 17); 6 après; all 18 Courchevel map-legend restaurants covered; 13/14 Méribel icons identified; 14 village handoffs | **Passed.** |
| E3b Huts (Belleville) | `research/parts/huts_belleville.json` | 30 huts (VT 11, Orelle 1, Les Menuires 12, Saint-Martin 6); 4 après; 27/30 map icons covered (3 are Méribel/village); all 18 lesmenuires.com chalets; 3 without coordinates | Sent back once (3 coordinates; Ski Drive, Chardon Bleu). **Passed on re-check** (Les Roches Blanches has no position: gap). |
| E4 Town Spots | `research/spots.json` | 100 spots in 13 villages (1850 14, Moriond 6, 1550 1, Le Praz 2, La Tania 4, Méribel 15, Mottaret 4, Méribel Village 1, Brides 8, Saint-Martin 11, Les Menuires 19, VT 14, Orelle 1); 98 confirm (hours) | Sent back once (2 hut duplicates, 10 handoffs, thin villages). **Passed on re-check:** now 112 spots. |
| E5 Live & Transport | `research/live_and_transport.md`, `research/transport.json`, `live_sample_les3vallees_live.html`, `live_sample_ids.json`, `live_sample_lesmenuires_api_area.json` (background only) | Primary: les3vallees.com live page, all 8 resorts, 158 lifts + 383 runs each with own status and hours; no ids. 50 bus line entries (official GTFS), 478 stops all with coordinates, 20 gondola links, 41 lift-access rows | Sent back once (Olympe alignment, Orelle stops, note). **Passed on re-check.** |
| E6 Seasons & Trip-Finder | `research/area_info.json` | 9 season rows (8 sub-areas + links); 9 conflicts settled, 3 flagged; lift defaults per resort; weather point Saulire Express mid-station; 12 towns; press stats 600 km / 337 runs (50/137/113/37) / 169 lifts / 1,300–3,230 m | **Passed.** |

## Decisions by the Area Head (small conflicts settled)

- **Run keys:** no resort numbers its runs; key = `<sub-area slug>:<ascii name>`; live status matches on `live_name` within the valley.
- **Run count 364 vs official 337:** accepted; the live lists split runs into sections and list beginner zones/stadiums. Every row is one official live-list row.
- **Sub-areas:** Courchevel (1850, Moriond, Village, Le Praz), La Tania, Méribel (incl. Mottaret, Méribel Village), Brides-les-Bains (Olympe only, no pistes), Saint-Martin, Les Menuires, Val Thorens, Orelle. Saint-Martin vs Les Menuires runs follow SEVABEL sectors; Orelle runs = the 9 on orelle.net.
- **Olympe gondola:** both live sections (Olympe 1, Olympe 2) are sub-area Brides-les-Bains; live "Olympe 2" = OSM sections 2+3 (one register record 1112→1442 m).
- **Boundary huts:** Maya Altitude stays once, in Méribel (E3a; Les Allues address). Bouche à Oreille (Roc des 3 Marches) = Saint-Martin; Mont de la Chambre and Chez Pépé Nicolas = Les Menuires; Caron 3200 = Val Thorens.
- **Huts vs spots:** Le Rond Point and Le Setor stay huts (on-slope / official map icon); E4 drops its copies.
- **Seasons:** official dates beat aggregators (Brides 5 Dec not 12 Dec; Courchevel closes 18 Apr not 12 Apr). Brides tourist page "16 Apr" for the area is a stray; 18 Apr used.

## Open questions for the Lead / owner

1. **Live-status terms (blocking for going live).** les3vallees.com's legal notice allows only personal, non-commercial use and forbids reusing a substantial part of its databases without written permission from the Association Les 3 Vallées, although robots.txt allows the live page. E5 recommends asking the Association first (info@les3vallees.com) and building the adapter meanwhile. Options in `live_and_transport.md` §1.
2. **robots.txt slips (for the record):** E5 and E1b each fetched `api.lesmenuires.com/get/json/area.json` once before seeing its `Disallow: /`. It is kept only as background (sector split, ids) and must not be polled. valthorens.com and courchevel.com/api/ were not used (robots / bot protection).
3. **Table 5.1 needs a La Tania row** (5 Dec 2026–11 Apr 2027); Courchevel Village and Moriond open 5 Dec, Moriond closes 11 Apr.
4. **Lift count:** 158 on the live list (used) vs 169 press figure vs 161 on the Brides site.
5. **"Opened" = open now?** Samples were outside lift hours (showed "Forecast"). Re-check with a daytime fetch and on 5 Dec when the links open.

## Known gaps

- No ids on the live page: lifts and runs match by valley + name (+ type/colour for repeats).
- Spring (later) closing times are not published per lift for 2026/27: only VT/Orelle's switch date (6 Feb 2027) and Méribel's "mid-February, some lifts to 17:00". 18 Méribel-Mottaret lifts have no published hours pre-season (incl. link lifts Côte Brune and Roc de Tougne); re-check once Mottaret opens on 5 Dec.
- Run drops/lengths: official figures for only 13 runs (lengths) and 6 (drops); the Builder takes the rest from OSM/DEM. Léo Lacroix's official 955 m drop looks wrong (flagged).
- 11 carpets have no altitude; 18 lifts have DEM heights only (labelled).
- Les Roches Blanches (Les Menuires hut) has no position.
- Val Thorens huts rest on the map, les3vallees.com, venue sites and OSM (valthorens.com blocked): a human check of its restaurant list is worthwhile. One Méribel map icon (Renardeau) unidentified; 8 Belleville icon-to-hut matches are judgement calls.
- Most hut and spot hours are 2025/26 patterns or unpublished (`confirm`).
- Courchevel high-season bus timetable is one combined table; Orelle S42 times only as an image; Brides shuttle stops unpublished.

## Lead decisions (2 Dec 2026)

1. **Live status: replaced by the Owner decision, 2 Dec 2026** (read once a day; see NOTES.md *Live status*). Originally: **Live status: waiting on the owner.** The les3vallees.com legal notice forbids reusing its data without written permission. Until the owner gets permission from the Les 3 Vallées association, the area ships **without live status**: no adapter, and cards show season dates and lift hours only. The parser can be written against the saved sample, but it stays switched off.
2. **api.lesmenuires.com:** robots.txt disallows it. The two one-off reads stay as background notes only. Never poll it.
3. **La Tania season row (5 Dec 2026 – 11 Apr 2027):** added to the area's seasons. The phase plan's table 5.1 will be updated when the area is merged.
4. **Lift count (158 live list vs 169 press):** the live list is canonical. The press figure probably counts carpets/beginner lifts and planned lifts; note it in NOTES.md.
5. **"Opened" meaning:** the Verifier checks during lift hours (5 Dec or later), if live status is ever switched on.

## Area Builder (card F), 2 Dec 2026

Branch `area/les-3-vallees`, worktree `.worktrees/area-les-3-vallees`. Details, evidence and gaps in `NOTES.md`.

- **Built** `region.json` (hidden, 8 season areas incl. La Tania 5 Dec–11 Apr, no live key), `build.json` (46 m grid, 13 village
  boxes, 17 town labels), `patches.json` (15 removed off-piste/stray lines, 7 renames). Research fixes marked `Builder 2 Dec
  2026`: unique lift names (Altiport, Granges, Doron, Stade), Olympe split into 3 OSM sections, 10 `rideDown` links, 13 lifts on
  terrain altitudes (9 register figures do not fit), bus `lift_access` lines, 4 hut altitudes, the two "Le Zinc" spots.
- **Result:** 130 of 159 lifts drawn (26 carpets by pipeline rule; Châtelet, Télécorde du Lac Bleu and Combes 2 not in OSM), 0
  reversed; 218 of 234 stations within ±15 m; 316 of 364 official run rows drawn; 66 huts, 112 town spots, 147 bus/walk links;
  4 booking towns for the trip finder.
- **Checks:** `checks/skiday_lap.mjs` PASS; DB seed `db/seed_les_3_vallees.sql` applied twice on a throwaway local Postgres (1
  region, 8 areas, 195 places; not applied to Neon); screenshots at desktop and 375 × 812 with no console errors; routes across
  all three valleys, Brides by the Olympe, Orelle, and the pre-season date check.
- **Published** with `publish.py` (still hidden): 2,401,293 bytes, 202,500 terrain nodes. perf_bench: 60 fps on Follow, gestures
  fine; time to the map about 5 s against Campiglio's 2.5 s (4× throttle). Shared fix suggested in NOTES "Performance".
- **For the owner / Lead:** live status still waits on the association's permission; the slower first load (shared
  coarser-grid idea); 18 Mottaret lifts' hours to re-check on 5 Dec; cable cars show as "Gondola" (shared).

## Fixer, 2 Dec 2026

Fixed the Verifier's F1–F7 (details in `VERIFY.md` "Fixes"). Shared code (run seasons in routing, arrival warning, lift boarding
time, Ski days bus rule, opt-in fast load) on `local/shared-fixes-3v`, merged here; F3, F4, F6, F7 in this area's data. Fast load
switched on: time to the map 2.6–2.7 s against Campiglio's 2.5 s (was about 5 s). Still hidden. Validation runs and lift stations
accepted as known gaps.
