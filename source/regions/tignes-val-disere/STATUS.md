# Tignes–Val d'Isère: Area Head status

Slug: `tignes-val-disere` · Scope: Tignes (Val Claret, Le Lac, Le Lavachet, Tignes 1800, Les Brévières, Grande Motte glacier) + Val d'Isère (La Daille, Centre, Le Fornet, Pissaillas glacier) · France, Europe/Paris.
Area Head log, kept per `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (card AH). Phase: **built, verified, Verifier findings fixed or accepted; published hidden, ready for release** (Area Builder 2 Dec 2026, Verifier 2 Dec, fixes 2 Dec; research complete 1 Dec). All six research files passed Area Head review; known gaps and open questions below.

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

## Area Builder (card F), 2 Dec 2026

Branch `area/tignes-val-disere`, worktree `.worktrees/area-tignes-val-disere` (includes live main 0a8be2c). Details, evidence and
gaps in `NOTES.md`.

- **Built** `region.json` (hidden; 2 season areas, Tignes 21 Nov and Val d'Isère 28 Nov, both to 2 May; 8 Lumiplan sectors as
  sub-areas; weather at the Tovière top 2687 m; `live` = Lumiplan, per-run status), `build.json` (35 m grid, 174,600 nodes, 8
  village boxes, 8 town labels), `patches.json` (21 off-piste / summer ways removed, Diebold split haut / bas) and `build.py`, an
  area-local wrapper that adds the two funiculars (see Requests). Research edits marked `Builder 2 Dec 2026` (`builder_edits` in
  each file): sector names, 72 winter lifts, Lanches (La Daille), Grande Motte top 3456 m, link lifts from 28 Nov, `lift_access`
  in the pipeline's shape with estimated per-stop bus times, Face validation entry, four copied section lengths nulled.
- **Result:** 64 of 72 lifts drawn (the 8 not drawn are magic carpets), 0 reversed, 125 of 128 stations within ±15 m; 150 of 175
  official runs and parks drawn (14 runs and 11 parks not in OSM); 24 huts, 60 town spots, 135 bus + 47 walk links; live ids
  match the saved feed for 64/64 lifts and 150/150 runs. Validation: Face within 5 % (race course), Sache within on plan length
  (+1.3 %; slope length +6.1 %), Double M length −2.6 %, drop −5.3 % (OSM starts 40 m below the official top).
- **Checks:** `checks/skiday_lap.mjs` PASS; `db/seed_tignes_val_disere.sql` (places only, 92) applied twice on a throwaway local
  Postgres after 001–009, clean both times, not applied to Neon; `checks/shots.py` desktop + iPhone (all views, route with a
  stop and easiest, ride, two hut cards, a lift card, all 8 villages), no page errors.
- **Published** with `publish.py` (hidden: `regions/catalogue.json` has `hidden: true`; 009 regenerated, 006 unchanged):
  1,486,427 bytes in 10 files, largest 476 KB (limits 25 MB / 12 MB). Map ready in about 2.1 s at phone size with 4× CPU throttle
  (Campiglio 2.6 s, Ski Arlberg 2.8 s).
- **Not ticked:** live status seen live (the Verifier's daytime read, Lead decision 3).

### Requests for the Lead

1. **Funiculars in the pipeline** — `source/pipeline/build_region.py` (Overpass ski query) and `source/pipeline/regionkit/pistes.py`
   (`build_lifts`, `LIFT_T`): also fetch `way["railway"="funicular"]` in the box, join the pieces of one funicular (Perce-Neige is
   3 OSM ways, Funival a tunnel + a bridge way) and treat it as lift type `g`. Why: Perce-Neige is the only way up to the Grande
   Motte glacier and Funival a main lift out of La Daille; without them the pipeline drops both. Workaround in place:
   `source/regions/tignes-val-disere/build.py` does exactly this (only for funiculars the official list names by OSM id); delete it
   once the pipeline does.
2. **Funiculars drawn as cable lifts** — `template.html` / lift drawing: both run in tunnels but get pylons and cabins and the
   card says "Gondola". A `tunnel` flag (or type `f`) drawn as a dashed ground line with "Funicular" on the card would fix it.
   Data: OSM tags `tunnel=yes` on Perce-Neige and on Funival's main piece (its short top piece is a bridge).
3. **Resolved by the Lead in 7774f0b** (routing closes runs outside their sub-area's season; 25 Nov / 2 Dec checks in NOTES). **Runs are not season-gated in routing** — `template.html` route builder: lifts are checked against their season, runs only
   against live status, so before 28 Nov a route can go up Tufs (open with Tignes) and down Val d'Isère runs. Suggest closing runs
   whose sub-area's season area is closed on the chosen day.
4. **Withdrawn** (the Verifier showed Lumiplan's lengths sit nearer slope length: median ratio plan 0.990 / slope 1.008 over 70 single-piece runs; slope is the right test). **Validation uses slope length** — `build_region.py` validation table: official lengths here (Lumiplan) look like map lengths
   (Sache: plan +1.3 %, slope +6.1 %). Suggest judging on the plan length too, or flagging which one the source uses.
5. **Bus times** — not a code change: `research/transport.json` per-stop `first` times are estimates. The CCHT GTFS
   `stop_times.txt` (Licence Ouverte, transport.data.gouv.fr) would give real ones; I did not download it (no ad-hoc downloads).

## Verifier fixes (Area Builder, 2 Dec 2026)

The owner said "fix them" about the Verifier's findings (VERIFY.md, af34537). Each one is marked in VERIFY.md "Fixes, 2 Dec" with
evidence; details in NOTES.md.

- **Fixed:** hut opening dates (14 Val d'Isère huts; Les Marmottes 28 Dec, Trifollet and René 11 Dec) in the hours text; phone
  first view (camera centre 1.75 km west / south, `rPhone` 26,000; Val d'Isère listed before La Daille so its label shows); the
  Pitots park-coloured piece removed (verify_facts: 149 of 150 colours match, the other is the deliberate Boarder X); La Folie
  Douce phone confirmed on the official contacts page; NOTES wording (magic carpets, Sache).
- **Accepted as known gaps:** Double M drop −5.3 % (no OSM piece the pipeline can attach), Sache slope length +6.1 %, the 3
  stations outside ±15 m.
- **Run seasons:** handled by the Lead's 7774f0b; checked on 25 Nov (warning + bus, no Val d'Isère runs) and 2 Dec (normal).
- **FORECAST by day:** fixed by the Lead (1146be9).
- **DB:** `db/migrations/013_tignes_val_disere_places.sql` (places only, from the seed, as 3V's 010–012), applied after 001–012
  and again on a throwaway local Postgres: clean, 92 places, every hut and spot with an area. Not applied to Neon. Release only
  has to un-hide the area.
- **Verifier screenshots** untracked (`git rm --cached`; files kept on disk, folder git-ignored).
- **Published** hidden again: 1,486,748 bytes; the other areas' `regions/` files byte-identical to origin/main.
