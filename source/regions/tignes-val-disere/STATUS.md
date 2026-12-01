# Tignes–Val d'Isère: Area Head status

Slug: `tignes-val-disere` · Scope: Tignes (Val Claret, Le Lac, Le Lavachet, Tignes 1800, Les Brévières, Grande Motte glacier) + Val d'Isère (La Daille, Centre, Le Fornet, Pissaillas glacier) · France, Europe/Paris.
Area Head log, kept per `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (card AH). Phase: **research complete, ready for Builder** (1 Dec 2026). All six research files passed Area Head review; known gaps and open questions below.

## Step log

- **1 Dec 2026, step 1:** created `research/` and `source/reference/tignes-val-disere/` (git-ignored). Started E1–E6 in parallel as subagents (Agent tool, general-purpose). Each got its section 9 card verbatim, plus 9.2, the scope, its output path, the Livigno file of the same name as the format, and the Tignes–Val d'Isère points to settle.
- **1 Dec 2026, step 2:** all six reported back. I read every file:
  - all parse, and every item has a `source`;
  - cross-checked huts against lift tops, lift altitudes against the official Lumiplan data, E1's run list against Lumiplan, the hut/spot handoffs, spot spread per village (all within ~450 m of their village centroid), and 1 Dec status across E2/E5/E6.
  - **Key finding:** E5 saved the operator-fed Lumiplan static data (`live_sample_lumiplay_static.json`). It holds **official run lengths (169 of 180 trails)** and **official lift altitudes, length, ride minutes and hours**. E1 had said no per-run lengths exist, and E2 had used skiresort.com because their own probes of the feed were blocked. Both were sent back to use the saved file (no new fetch needed).
  - E6 passed. E1, E2, E3 and E4 were sent back; E5 got one small fix.
- **1 Dec 2026, step 3:** E3 fixed and re-checked: passed. Huts at lift stations now use the Lumiplan station altitude, with the published figure kept in `ele_note`.
- **1 Dec 2026, step 4:** E2 got an addendum (a DEM check on Lumiplan altitudes, after E3 found the Madeleine base 90 m off). E1, E2, E4 and E5 fixed and re-checked: all passed.
  - Final checks: all files parse; every item has a source; every run and lift carries a `lumiplan_id` with no duplicates; no venue is in both huts.json and spots.json; 83 of 85 bus stops have coordinates.
  - git is untouched: the research files are untracked, ready for the Lead.
  - **Research complete, ready for Builder.**

## Researchers

| Agent | Output | Final counts | Review |
|---|---|---|---|
| E1 Runs | `research/runs_official.json` | **180 entries:** 161 runs (Tignes 82, Val d'Isère 79), 14 parks, 4 ski-touring trails, 1 sledging area.<br>**By colour:** 21 green / 65 blue / 45 red / 29 black / 1 with no colour (Semanmille).<br>**Lengths:** 155 of 161 runs have an official length (Lumiplan). 79 Tignes runs also have top/bottom altitudes; Val d'Isère trails carry length only.<br>**Flags:** 3 runs `confirm`, 5 `name_confirm`, 7 `length_confirm` (possibly copied lengths).<br>**Validation runs:** Sache, Double M, La Face (race course 2988 m / 959 m). | Sent back once: use Lumiplan lengths and ids; 16 unmatched trails (10 were accent variants, 6 added with `on_live_list: false`); colour check (no mismatches). **Passed.** |
| E2 Lifts | `research/lifts_official.json` | **74 entries:** 72 winter lifts (Tignes 35, Val d'Isère 37) + 2 summer-only (Panoramique, Termignon; recommended out).<br>**By type:** 39 chair, 16 drag, 8 carpet, 6 gondola, 3 cable car, 2 funicular.<br>**Fields:** all have `lumiplan_id`, hours from Lumiplan (they match the tignes.net feed for all 56 lifts in it), and walker hours as `pedestrian_hours`. Both link items are included.<br>**Confirm:** 48 (36 only because no per-lift opening date is published). | Sent back once: official altitudes, hours, walker entries, links; a DEM check on 7 lifts. **Passed.** |
| E3 Huts & Après | `research/huts.json` | **24 huts:** Val d'Isère 19, Tignes 5.<br>**Après:** 5 (Folie Douce, Le Bollin, Le Palet, Plage de l'Ouillette, Le Signal).<br>**Piste-map icons:** 24 (18 on the mountain, all matched; 6 at village bases, handed to E4).<br>**Confirm:** 13.<br>**Folie Douce / La Fruitière:** daily 09:00–17:00, 28 Nov 2026–1 May 2027, lunch 12:00–15:30, DJ 14:00–17:00. | Sent back once: elevations at lift stations. **Passed.** |
| E4 Town Spots | `research/spots.json` | **60 spots:** Val Claret 17, Le Lac 9, Lavachet 7, Brévières 2, Tignes 1800 0, Val d'Isère Centre 20, La Daille 4, Le Fornet 1.<br>**By kind:** 12 après, 23 bar, 6 night, 19 restaurant.<br>**Confirm:** 29.<br>**Left out with sources:** Dick's Tea Bar (restaurant only now), Café Face (domain parked), L'Embuscade (now The White Rabbit), Sun Bar (listing gone), and 14 unconfirmed names. | Sent back once: L'Étincelle added; Le Chardonnet and the La Daille base icons checked; Tignes 1800 re-checked; overlap check done. **Passed.** |
| E5 Live & Transport | `research/live_and_transport.md`, `research/transport.json`, 4 `live_sample_*` | **Live:** primary is Lumiplan Lumiplay JSON (one map for both resorts, every lift, run and link, CORS open); fallback is tignes.net admin-ajax.<br>**Transport:** 12 line records and 85 stop entries (83 with coordinates, from official GTFS, Licence Ouverte), plus the lift-to-stop table. | Small fix: coordinates for 9 stops (7 placed). **Passed.** |
| E6 Seasons & Trip-Finder | `research/area_info.json` | 5 season rows; conflicts settled; weather point at the Tovière top; 4 towns; official stats (300 km, 160 runs, 71 lifts, top 3456 m). | **Passed** first time. |

## Decisions by the Area Head (small conflicts settled)

- **Official data beats aggregators:** Lumiplan static data is the official source. It is fed by ALTTA and STVI and used by both official piste maps, and it covers lift altitudes, lengths, ride minutes, hours and run lengths. skiresort.com and the DEM are used only where Lumiplan has nothing or fails the DEM check.
- **Lumiplan vs DEM:** where a station differs from the DEM by more than 40 m, use the DEM-consistent value and keep Lumiplan in `lumiplan_alt` (7 lifts: Madeleine, Leissières (swapped), Brévières top, Fresse base, Combe Folle, Parei top, Grande Motte cable car top).
  - **Exception, Grande Motte cable car top:** use **3456 m**, the official summit figure. The DEM (3415 m) smooths the peak. The Builder should apply this over E2's 3415.
- **Season dates:** Tignes 21 Nov 2026 – 2 May 2027; Val d'Isère and the link 28 Nov 2026 – 2 May 2027; glaciers follow their resort (`confirm`). Summer glacier skiing is left out.
- **Tignes operator:** SPL ALTTA, which took over from STGM on 1 June 2026.
- **Run keys:** neither resort numbers its runs. The key is resort + name, because Génépy, Face and Signal exist in both resorts. Live matching uses `lumiplan_id`. L, M, S and G are names, not numbers. Green is kind `G`.
- **Hut / spot boundary:**
  - L'Étincelle goes to Town Spots (village address).
  - Sun Bar is left out (listing gone). Ignore its entry in E3's `village_base_handoff`.
  - Les Boisses counts as part of Tignes 1800.
  - La Petite Cuisine is placed at the TC Daille top (E3). The valdisere.com pin at the La Daille base looks copied from Les Tontons.
- **Tignes 1800 ↔ 2100 bus frequency:** ALTTA's own timetable (and GTFS) wins: every 30 min until 4 Dec, every 15 min by day from 5 Dec. On the Tignes 1550 line, the ALTTA PDF is kept over GTFS (`confirm`).
- **1 Dec status:** E2, E5 and E6 agree once reading time is counted. All reads were in the evening:
  - Tignes: 19 lifts in season, showing FORECAST/CLOSED after closing. The Tovière gondola is FORECAST.
  - Val d'Isère: 22 lifts in season. Its runs stay OPEN/FORECAST overnight.
  - The link shows CLOSED both ways after hours.
  - E6's "Tignes ran nothing, likely wind" is not proven: it came from a copy stamped 17:35, after lifts close.
- **Weather point:** the Tovière gondola top. Use Lumiplan's arrival altitude, 2687 m.
- **Lift count:** use the 72 Lumiplan winter lifts. The map's "71" is a marketing total.

## Open questions for the Lead / owner

1. **Live-source terms:** Lumiplan (public.lumiplay.link) publishes no terms, and both resort sites' legal notices reserve reuse. I propose the Livigno rule: server-side fetch through the trip API at most every 10 minutes, cached, and the source credited in the help text. The owner may want a formal OK from Lumiplan or ALTTA/STVI.
2. **Daytime read:** all live reads were in the evening. One read of the dynamic feed on 2 Dec, between 10:00 and 15:00, should confirm that the link and the Tignes runs are actually running. This also tests what the status values mean during the day.
3. **Run count:** the map headline is 160 runs (23 G / 67 B / 41 R / 29 Bk). Our list has 161 run entries, or 158 distinct runs because three are split haut/bas, at 21/65/45/29. Black matches; green, blue and red differ by 2/2/4. As for Livigno, I recommend building from the Lumiplan list and noting the gap in NOTES.md.
4. **Run live status:** Lumiplan gives a real per-run status, unlike Livigno. So the cards can say "run open", not "lift open". Lead to confirm the adapter wording.

## Known gaps

- **Run lengths and altitudes:**
  - 6 runs have no length: Chartreux, Airelles, Aigle, 3500, Isérane, Semanmille.
  - Val d'Isère runs have no official top/bottom altitudes, so the Builder measures drops from the DEM.
  - 69 runs differ from OSM length by more than 25%, mostly because OSM segments runs differently.
  - 10 official runs are missing from OSM.
- **Uncertain runs and names:**
  - Semanmille has no colour anywhere.
  - Descente and 3500 are on Lumiplan's map but not on the live list (`confirm`).
  - Naturide runs could not be identified.
- **Lifts:**
  - Per-lift opening dates are not published (36 lifts flagged for this alone).
  - Spring 2027 later hours are not published. The 2025/26 pattern is stored as `confirm`, with the switch date left null.
  - The 6 Tignes beginner lifts have no official altitudes (Tapis Balme 1 & 2 has none at all).
  - Tapis du Centre is too flat to tell its direction.
- **Huts:**
  - 13 are `confirm`, mostly DEM altitudes.
  - La Peau de Vache and La Datcha are on the map but not on the 2026/27 tourism list.
  - No phone is published for Le Palet or La Peau de Vache.
- **Town spots:**
  - Tignes 1800 has none confirmed for 2026/27; candidates are listed in `gaps`.
  - Le Fornet has 1 spot and Les Brévières 2.
  - 29 spots have unconfirmed hours.
- **Transport:**
  - "Centre (Les Brévières)" has no coordinates.
  - The Train Bleu/Jaune peak-season detail is thin.
  - The Tignes 1550 timetable conflicts between GTFS and the PDF.
- **Reference maps:** the official 2026/27 piste map (tignes.net) and STVI's map are in `source/reference/tignes-val-disere/` (git-ignored, facts only). Run labels on the map are vector art, so the run list comes from the Lumiplan feed.

## Lead decisions (1 Dec 2026)

1. **Live source:** the Lumiplan JSON (`public.lumiplay.link`) is the primary source. It has no robots.txt, so nothing disallows it. Fetch server-side through the trip API at most once every 10 minutes, cache it and credit it. The fallback is the tignes.net ajax endpoint (robots.txt allows `admin-ajax.php`). Don't use the valdisere.com snowflake block. **Owner flag:** tignes.net's legal notice allows reproduction only for private use without written permission, and Val d'Isère says its databases are protected. That's fine for the group's own use. Get a formal OK from Lumiplan / the resorts before any public or paid launch.
2. **Per-run status:** yes. Lumiplan gives each run its own status, so cards say "run open" / "run closed" (same as Arlberg).
3. **Daytime check:** the Verifier reads the live feed during lift hours (2 Dec or later) to confirm the link and the Tignes runs show as running.
4. **Run count (map 160 vs our 158 distinct):** our list stands. Note the colour-split differences in NOTES.md.
