# Sella Ronda: Area Head status

Slug: `sella-ronda` · Scope: the Sella Ronda loop and the sectors lift-linked to it in four valleys: Val Gardena (Selva, Santa Cristina, Ortisei incl. Seceda, Ciampinoi, Dantercepies), Alta Badia (Corvara, Colfosco, La Villa, San Cassiano, Badia), Arabba–Marmolada (Porta Vescovo, Padon, Marmolada), Val di Fassa core (Canazei–Belvedere, Campitello–Col Rodella, Passo Pordoi) · Italy, Europe/Rome. Out for v1: Alpe di Siusi, Cortina, Lagazuoi "Hidden Valley".
Area Head log, kept per `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (card AH). Phase: **research complete, ready for Builder** (2 Dec 2026). All nine researchers passed Area Head review; nothing is still running. Known gaps and open questions below.

## Step log

- **1 Dec 2026, step 1:** created `research/`, `research/parts/` and `source/reference/sella-ronda/` (git-ignored). Wrote the shared brief (`research/parts/BRIEF.md`: scope, valley names, run keys `VG-/AB-/AM-/FA-<no>`, aliases, date-range `closes`, format = the reviewed Tignes files, 9.2 rules). Because four valleys is a lot, E1, E2 and E3 are split in two (A = Val Gardena + Alta Badia, B = Arabba–Marmolada + Val di Fassa core); the parts go to `research/parts/` and the Area Head merges them. Started 8 researchers in parallel (E1a, E1b, E2a, E2b, E3a, E3b, E5, E6; E6 also writes `research/sella_ronda_loop.json`); E4 to start when a slot frees (max 8 at once).
- **1 Dec 2026, step 1b:** all 8 were cut off by a usage limit within ~5 minutes. No output file was written.
- **2 Dec 2026, step 2:** resumed. Restarted all 8 researchers with the same brief; started E4 when they finished. All 9 reported back.
- **2 Dec 2026, step 3 (review):** read every file. All parse; every item has a `source`. Cross-checks run: run/lift part overlaps, hut duplicates across parts and hut↔spot proximity (40–60 m), spot spread per village, loop lift legs vs lift files (16/16 and 18/18 matched by name), season dates vs the ODH/DSS live data. Findings and fix lists:
  - **Live ids differ by file:** E1a used the bare DSS pid, E2a `<region>_<pid>`, E1b/E2b none (DS list numbers). Bare pids are not unique (lift pid 491 repeats). Decision D1 below. E1a, E1b, E2b sent back.
  - **Station altitudes** are mostly EU-DEM (91/95 and 40/44). The saved official maps carry text spot heights (e.g. Ciampinoi 2254, Seceda 2518, Belvedere 2388). E2a/E2b sent back to use them.
  - **Run lengths:** E1a has 29 runs without length and ~30 placeholder copies; sent back to use the DSS map detail endpoint E1b used.
  - **Passo Sella** was split inconsistently (E2a and E2b both had Sasso Levante; E1a handed runs to E1b, E1b added only 2). Decision D2. E1b sent back to add the handed-off rows.
  - **Sella Ronda flags** on runs/lifts disagree with E6's official legs (e.g. Campolongo, Carpazza, Gran Paradiso null). E1a, E1b, E2a, E2b sent back to align; E6 to add lift/run keys to each leg.
  - **Huts:** 4 venues in both parts (Ütia Cherz, Incisa Lodge, La Viza, La Ciasota); E3a's `near` uses OSM names, not our keys; only 7 après huts in total. E3a and E3b sent back (keys, après lists; Bar Giusy coords).
  - **E4:** small fix (Hexen Klub pin copied, Bar 181 pin). **E6:** small fix (Marmolada operator wording, weather-point altitude, keys on legs). **E5:** passed; one wording fix to follow (live_id form).

- **2 Dec 2026, step 4:** every fix came back and was re-checked: E1a and E1b took 2 rounds, E4 2, E6 3 (small key updates), E3a 2, the others 1. Two late follow-ups: Città dei Sassi stays Val Gardena; Incisa references in huts moved to AM-L27.
- **2 Dec 2026, step 5 (merge and final checks):** merged the parts into `research/runs_official.json` (310), `research/lifts_official.json` (136) and `research/huts.json` (130). The script is the Area Head's own; its `merge_note` lists what was dropped. Items are otherwise unchanged; per-part blocks are kept under `gardena_altabadia` / `arabba_fassa`. The parts stay in `research/parts/` as the trail; the Builder reads the merged files.
  - **Final checks:** all files parse; every item has a source. No duplicate keys. No duplicate live ids except `6_530`, where one DSS record covers Marmolada sections 41 and 42 (intended). Every live_id is `<region>_<pid>`; only FunPark Arabba has none.
  - **Loop:** every loop leg's key resolves in the merged files.
  - **Huts and spots:** every hut `near` lift key resolves. No hut and spot share a name or sit within 40 m of each other.
  - **Altitudes:** no run's top is above the highest lift in its valley, and no lift's top is below its base. 5 runs have an official drop that is implausible for their length (VG-catores-fermeda 480/500 m, VG-larciunei, VG-dantercepies-collegamento-red, AB-41, AB-25 variante). These are DSS data slips; 3 already carry `confirm`. The Builder should measure their drops from the DEM.
  - git is untouched: the research files are untracked, ready for the Lead.
  - **Research complete, ready for Builder.**

## Researchers

| Agent | Output | Status |
|---|---|---|
| E1a Runs (VG + AB) | `research/parts/runs_gardena_altabadia.json` → `research/runs_official.json` | **passed** after 2 fix rounds: 237 rows (VG 111, AB 126); live_id `<region>_<pid>` on all; D4 applied (AB-41 has `live_id_alt` 4_216131); Val Setus – Plans added; Città dei Sassi kept as VG (Gardena side); loop flags follow E6 (19 runs). Lengths: the DSS detail pages repeat the feed's placeholders, so 30 rows keep placeholder/unconfirmed lengths (16 with `length_osm_m`) and 3 have none; further scripted reads of dolomitisuperski.com were refused by the permission check and not retried. |
| E1b Runs (AM + FA) | `research/parts/runs_arabba_fassa.json` → `research/runs_official.json` | **passed** after 2 fix rounds: 73 rows (AM 39, FA 33, VG 1 = Piz Seteur–Plan de Gralba); live_id on 72 (FunPark Arabba has no DSS record); all E1a Passo Sella handoffs added (Traino Cavalli out: Hidden Valley exit); loop flags follow E6's legs (Passo Pordoi–Lezuo = AM-42 Maria; Gherdecia→Sass Becè link added). |
| E2a Lifts (VG + AB) | `research/parts/lifts_gardena_altabadia.json` → `research/lifts_official.json` | **passed** after fix: 92 lifts (VG 47, AB 45), all with closing times; 91 official station altitudes + lengths from the DSS lift detail pages (read in the browser view), only Piz Setëur 2 still DEM; ride_min = DSS duration (hours), runs ~15–50% longer than operator times, so labelled a planning time; loop flags match E6; Sasso Levante, Incisa, Forcella Sassolungo moved out. 87 `confirm`, mostly unpublished spring closing times. |
| E2b Lifts (AM + FA) | `research/parts/lifts_arabba_fassa.json` → `research/lifts_official.json` | **passed** after fix: 44 lifts, ODH live_id on all (Marmolada sections 41+42 share `6_530`: DSS has one record "Malga – Serauta" for both, kept on purpose); ODH confirms all Fassa hours except Sasso Levante (fassa.com 17:00 vs DSS 16:30 → 16:30); ODH ride minutes on 41 (5 look too long, `confirm`); altitudes: 18 lifts both ends official, 15 one end, 11 DEM (Belvedere/Col dei Rossi map labels disagree, tops stay DEM); loop flags match E6. One direct DSS detail fetch was refused by permissions; not retried (E6's values used). |
| E3a Huts (VG + AB) | `research/parts/huts_gardena_altabadia.json` → `research/huts.json` | **passed** after fix: 81 huts (VG 44, AB 37), 6 après (each sourced; the official après lists name only village bars), 60 confirm; `near` uses our keys (all resolve); 3 huts flagged with no lift/run nearby (Juac, Utia de Resciesa, Ranch da André); the 4 Arabba-side duplicates moved to E3b. |
| E3b Huts (AM + FA) | `research/parts/huts_arabba_fassa.json` → `research/huts.json` | **passed** after fix: 49 huts (AM 22, FA 27), 4 après (each sourced), 38 confirm; all `near` keys resolve; only Albergo Maria Flora is far from lifts/runs (flagged); Lezuo/Fodom map icons corrected; Bar Giusy placed at the Fodom gondola top. Two new Canazei handoffs (Après Ski Paradìs, La Baita Canazei) sent to E4. |
| E4 Town Spots | `research/spots.json` | **passed**: 114 spots (22 après, 39 confirm); E3b's 2 new Canazei handoffs handled (Après Ski Paradìs was already in; La Baita Canazei added, `confirm`). Earlier small fix: Hexen Klub pin still provisional (`confirm`), Bar 181 pin checked and correct. |
| E5 Live & Transport | `research/live_and_transport.md`, `research/transport.json`, `research/live_sample_*` | **passed** after wording fix: live_id `<region>_<pid>` everywhere (60 lift_access ids too), Lead decisions noted, Passo Sella → Val di Fassa label. |
| E6 Seasons & Trip-Finder | `research/area_info.json`, `research/sella_ronda_loop.json` | **passed** after small fix: keys on 34 lift + 39 run legs; Marmolada "December 2026, snow permitting" – 4 Apr 2027 (`confirm`); weather point 2239 m. then keyed the 5 legs E1b added: 44 run + 34 lift legs keyed; then updated keys after E1a's fix: every leg keyed and every key resolves in the parts files. |

## Decisions by the Area Head (small conflicts settled)

- **D1 live ids:** `live_id` = the Open Data Hub DSS id suffix `<regionId>_<pid>` (as in `urn:odhactivitypoi:dss:lift:3_302` → `3_302`). Regions: 3 Alta Badia, 4 Val Gardena, 5 Val di Fassa, 6 Arabba–Marmolada. Bare pids repeat across regions.
- **D2 Passo Sella** lifts, runs and huts are filed under **Val di Fassa** (sub_area "Passo Sella") as the scope says, even though DSS lists some of them under Val Gardena; matching is by `live_id`, so the DSS region doesn't matter.
- **D3 Campolongo Arabba side** (Incisa, Cherz, La Viza, La Ciasota) is Arabba–Marmolada, even where DSS puts Incisa in the Alta Badia list.
- **D4 Frara–Val Setus:** DSS lists it in both valleys; keep AB-41, drop the VG copy, keep its id as `live_id_alt`.
- **D5 Val Gardena has no run numbers** (DSS data and the official map number lifts only), so VG run keys are `VG-<name-slug>`.
- **D6 Arabba–Marmolada opening:** 4 Dec 2026 (arabba.it: 28 Nov is only the first day passes are valid). Closing is staged 4 / 11 / 18 Apr 2027.

## Lead decisions (2 Dec 2026)

1. **Live source:** the Open Data Hub DSS JSON (CC0) is the primary source. valgardena.it is the fallback, used only where its robots.txt allows. The feed updates every 3–4 h and "open" means open today, so cards say "Open today" / "Closed today", never "open now". Don't try to get around the 403 on dolomitisuperski.com.
2. **Trip-finder dates:** show the main season, 4 Dec 2026 – 4 Apr 2027, with the note "Arabba–Marmolada to 18 Apr". The per-sub-area dates stay in the seasons data for routing.

## Final counts

| File | Counts |
|---|---|
| `runs_official.json` | 310 rows: Val Gardena 112, Alta Badia 126, Arabba–Marmolada 39, Val di Fassa 33 (256 runs, 24 connections, 30 parks); by colour VG 40 blue / 51 red / 12 black, AB 80/24/4, AM 17/16/5, FA 6/24/2; 279 with official length; Sella Ronda flags 19 clockwise, 20 anticlockwise, 2 both; 90 `confirm`. Validation runs: Saslong (race 3446 m / 839 m), La Longia (10.5 km / 1273 m), Gran Risa, La Bellunese (12 km / 1819 m), Fodoma, Sourasass. |
| `lifts_official.json` | 136 lifts: VG 47, AB 45, AM 24, FA 20; 66 chairs, 32 drags, 27 gondolas, 9 cable cars, 2 funiculars; all have closing times; Sella Ronda flags 14 clockwise, 16 anticlockwise, 2 both; 120 `confirm` (mostly the unpublished spring switch date). |
| `huts.json` | 130 huts: VG 44, AB 37, AM 22, FA 27; 10 après; 98 `confirm` (mostly "opens with the lifts, call ahead"). |
| `spots.json` | 114 spots in 12 villages; 22 après, 31 bar, 12 night, 49 restaurant; 39 `confirm`. |
| `transport.json` / `live_and_transport.md` | 19 lines, 301 stop entries (295 with coordinates, official STA and Trentino GTFS), 6 walking links, 60 lift-access rows; live source + 5 samples. |
| `area_info.json` / `sella_ronda_loop.json` | seasons for 4 valleys + Marmolada glacier + the loop; loop 44 km (23 skiing / 21 lifts), about 6 h, start by 10:00, last pass by 15:30; clockwise 37 legs, anticlockwise 41, all keyed. |

## Open questions for the Lead / owner

1. **Live freshness:** the ODH feed was read only out of season. One daytime read after 4 Dec should confirm how fresh `IsOpen` is during lift hours (the Lead's "Open today" wording already covers the risk).
2. **Permission refusals:** scripted reads of dolomitisuperski.com (the per-run detail pages) were refused by the permission check for E1a and E2b. Neither retried. E2a read the lift detail pages in the in-app browser view. The remaining placeholder run lengths can only come from there or from the valley sites. The owner decides whether to allow it; otherwise the Builder measures them from OSM/DEM.
3. **Live-source terms:** ODH is CC0 with Dolomiti Superski as licence holder; no OK is needed for the data. valgardena.it is the fallback only; check its terms before any public launch.

## Known gaps

- **Runs:**
  - 30 Val Gardena / Alta Badia rows carry DSS placeholder or unconfirmed lengths (16 with `length_osm_m`).
  - 3 rows have no length: Colz – la Rüa, Pradüc – Sponata, Val Setus – Plans. 51 VG/AB runs have no drop.
  - La Longia (DSS 2 × 5750 m vs tourism 10.5 km) and Saslong (3 figures) keep both values.
  - Fodoma and Sourasass: DSS length vs operator length (DSS kept, `confirm`).
  - 5 runs have implausible drops (see step 5).
  - About 32 official runs are missing from OSM and about 30 named OSM pistes are not on the official lists (in each run part's `flags`).
- **Lifts:**
  - Spring closing times and the switch date for 2026/27 are not published, except Ciampinoi (17:00 from 31 Jan 2027). Second ranges follow the 2024/25 pattern with `confirm`.
  - Ride minutes are the DSS duration, which runs about 15–50% longer than operator times; treat it as a planning time. Dantercepies I/II have none.
  - Altitudes: 11 Arabba/Fassa lifts and Piz Setëur 2 are still DEM.
  - Tramans (VG 21) is gone this season with no official notice. Piz Setëur 2's status conflicts between sources. Cherz 1/2 numbers are swapped between the live list and the map.
- **Huts:**
  - 98 `confirm`, mostly with no published daily hours.
  - No hut is named on any official après list, so après flags rest on each hut's own page.
  - 4 huts are far from lifts/runs (flagged).
  - No bar found at the Punta Rocca top.
- **Spots:**
  - The Hexen Klub pin is provisional.
  - Malga Ciapela has spots from OSM only.
  - San Cassiano has no après or night spot.
  - Canazei/Arabba winter hours are not yet published.
- **Transport:**
  - The STA 2026/27 timetable (from 13 Dec) is not yet in the GTFS.
  - The valgardena.it timetable PDFs were not read, because robots.txt disallows `/dl/`.
  - 2 Fassa stops have no coordinates.
  - No bus crosses the passes in winter; after a missed last lift the only option found is a taxi.
  - No bus is free with the ski pass (VG/AB buses are free with the guest passes; the Fassa ski bus costs €4/day). Arabba has no ski bus.
- **Seasons:**
  - The Marmolada glacier has no fixed 2026/27 opening date ("December 2026, snow permitting", to 4 Apr 2027).
  - Padon opens 12 Dec and Sass Pordoi 22 Dec.
  - Val Gardena stats come from a 2025/26 press file; Arabba's come only from dolomiti.it.
- **Reference maps:** 6 official 2026/27 maps are in `source/reference/sella-ronda/` (git-ignored, facts only); the Sella Ronda map was saved 3 times under different names (identical files).
- **Later adds (out of v1):** Alpe di Siusi, Cortina, the Lagazuoi Hidden Valley (incl. Armentarola and Traino Cavalli), Ciampac–Buffaure and the rest of Fassa, Alba di Canazei.

## Lead decisions, continued (2 Dec 2026)

3. **Blocked dolomitisuperski.com pages:** don't get around the 403 or the refused reads. The Builder takes the 30 placeholder and 3 missing run lengths from the OSM line on the DEM, marked "measured on the map" (as Campiglio does for runs with no official length).
4. **Daytime freshness check** of the Open Data Hub feed: the Verifier does it during lift hours after 4 Dec.
5. **valgardena.it fallback terms:** check before any public or paid launch. Fine for the group's own use.
