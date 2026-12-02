# Livigno: Area Head status

Slug: `livigno` · Scope: Mottolino side (incl. Trepalle) + Carosello 3000 / Sitas–Tagliede side, joined by the free Skilink shuttle · Italy, Europe/Rome.
Area Head log, kept per `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (card AH). Phase: **research complete, ready for Builder** (1 Dec 2026). All six research files passed Area Head review; known gaps and open questions below.

## Step log

- **1 Dec 2026, step 1:** created the folders `research/` and `source/reference/livigno/`. Started E1–E6 in parallel as subagents (Agent tool, general-purpose). Each got its section 9 card verbatim, plus 9.2, the scope and the Campiglio examples.
- **1 Dec 2026, step 2:** all six reported back. I read every file:
  - checked that every entry has a `source`, and that the JSON parses;
  - cross-checked hut altitudes against lift stations, run drops against lift altitudes, and season dates against the live source;
  - checked that town spots sit in Livigno or Trepalle.
  - E2, E4, E5 and E6 passed. E1 and E3 were sent back for small fixes (below).
  - git is untouched: the research files are untracked, ready for the Lead.
- **1 Dec 2026, step 3:** E1 fixed and re-checked: passed.
- **1 Dec 2026, step 4:** E3 fixed and re-checked: passed.
  - Carosello 3000 and Stuvetta are now at 2750 m: lift 12's top station is about 40 m away. Still `confirm`, because the hut's own altitude is not published.
  - Costaccia keeps the hut's own published 2328 m. It sits about 70 m from lift 27's top station (2358 m), so 30 m lower is plausible. Still `confirm`.
  - Sub-areas now use the canonical names. Fat Cat has `map: false`.
  - **Research complete, ready for Builder.**

## Researchers

| Agent | Output | Counts | Review |
|---|---|---|---|
| E1 Runs | `research/runs_official.json` | 83 runs + 4 parks (32 blue / 39 red / 12 black). 40 have an official length, 13 are `confirm`. 3 validation runs. | Sent back once: 6 unnumbered Mottolino names (only on the Skipass list) could have made phantom runs. **Passed on re-check:** 5 `likely_obsolete` and Trepalle I `same_as:10` (none drawn on the 2026/27 map). Colour conflicts settled by "2026/27 map wins". Gessi and Valle stay `confirm`. Builder adds 77 runs (see `builder_note`). |
| E2 Lifts | `research/lifts_official.json` | 32 lifts (6 gondolas, 15 chairs, 11 drags). All have base and top altitude, opening and closing time, and season. 30 have an OSM id. 4 are `confirm` (11, 12, 26, 28). | **Passed.** Ride minutes come from skiresort.com (an aggregator) and are flagged. |
| E3 Huts & Après | `research/huts.json` | 13 huts. All 9 hut icons on the 2026/27 map are covered. 1 après. 5 are `confirm`. | Sent back once: the Carosello 3000 hut altitude (2797 m vs lift 12 top 2750 m), Costaccia, sub-area names, Fat Cat. **Passed on re-check.** |
| E4 Town Spots | `research/spots.json` | 19 spots: 16 in Livigno (5 après, 3 bar, 4 night, 4 restaurant) and 3 in Trepalle. All have coordinates and a source. All hours are `confirm`. | **Passed.** All in Livigno or Trepalle. No overlap with the huts. |
| E5 Live & Transport | `research/live_and_transport.md`, `research/transport.json`, 5 `live_sample_*` files | Live source picked; samples saved. 6 bus lines, 187 stop entries (all with OSM coordinates). 2 Skilink lines, 5 stops, **suspended**. 15 lift-to-stop links. | **Passed.** |
| E6 Seasons & Trip-Finder | `research/area_info.json` | 5 sub-area season rows. Conflicts settled. Weather point, description, towns, official stats. | **Passed.** |

## Decisions by the Area Head (small conflicts settled)

- **Opening day: 28 Nov 2026, not 29.** Mottolino's page, livigno.eu and skipasslivigno.com all say 28 Nov. The 29 Nov was last season's date (and the Cassana gondola's first day this season).
  - **Closing: 2 May 2027.** All three official sites agree; 3 May was 2025/26.
  - Opening is staged, so use each lift's own `season.from` in `lifts_official.json`. Sitas–Tagliede is planned for 2 Dec; the live lists already showed it on 1 Dec, which no longer matters.
- **Run numbering:** only Mottolino numbers its runs: 21 numbers on mottolino.com, 19 on its 2026/27 map legend.
  - Carosello 3000, Sitas and the combined Skipass Livigno map number only the **lifts (1–30, plus 17a/b and 29a/b)**.
  - Run keys for the app: the Mottolino number where there is one, otherwise sub-area + name.
- **Lift 28 Valandrea–Vetta altitudes:** use 2358 → 2614 m (skipasslivigno.com, the joint lift consortium). livigno.eu's row for lift 28 is a copy of lift 4's data (2708 / 479). The base agrees with lift 27's top (2358).
- **Lift 26 Olympic Park:** Mottolino side. E1, E2 (skiresort) and E3 (the Tea al Planel dal Ghet hut sits beside it on the lower Mottolino slope) all agree. Its exact line is still `confirm`.
- **Base après bars (Stalet, Alegra, Kosmo, Tagliede, Alm Centrale) go in Town Spots**, not the hut layer, as Campiglio did with Ober1 at the Spinale base.
- **Canonical sub-areas for the Builder.** The files use different labels. Map them as follows:

  | Canonical | Lifts (official numbers) | Other labels used in the files |
  |---|---|---|
  | Mottolino | 1–8 (Trepalle chair 8 included), 26 | "Mottolino side", "Mottolino - Trepalle", "Trepalle sector" |
  | Carosello 3000 | 11–16 | "Carosello 3000 side" |
  | Sitas–Tagliede | 19, 25, 27, 28, 29a, 29b, 30 | "Sitas (Tagliede/Vetta/Valandrea/Cassana)", "Carosello side - upper Fontane/Vetta", "Tagliede–Costaccia", "Cassana", "Sitas - Tagliede side" |
  | Village nursery | 9, 10, 17a, 17b, 18, 20–24 | "Village nursery (Tagliede base)", "Valley-floor and town lifts". In E2, lifts 9, 10, 17a, 17b and 18 are labelled "Carosello 3000". |

- **Live source:** primary is skipasslivigno.com/en/lifts-and-slopes/. It is server-rendered HTML covering all 32 lifts, keyed by official lift number, and the open flag is day-level. The fallback for lifts 11–16 is carosello3000.com's live table.
  - Not usable: livigno.eu Infolive lists only 6 lifts and lags; Mottolino returns 403 to non-browser clients.
  - Neither site has CORS headers, so the website needs a trip API action, as for Campiglio.

## Open questions for the Lead / owner

1. **Skilink is suspended** (1 Dec 2026, on skipasslivigno.com and carosello3000.com). Routing between the two sides should use the free Silvestri buses instead: Blue/Green for Mottolino 3 ↔ Carosello 11, and Red/Yellow for Teola 1. Skilink stays in the data as `status: suspended`. Lead: do you accept bus-only routing for v1? Re-check later in December.
2. **Per-run live status:** no area-wide feed exists. E5 proposes "run open today if any lift serving it is open", using skipasslivigno's lift-to-slope table, with the wording "lift open". This is a Lead decision on the adapter and the UI wording.
3. **Terms of use:** skipasslivigno.com and carosello3000.com publish no terms, and robots.txt allows the pages. Same-day cache only, as for Campiglio. Does the owner want a formal OK?
4. **Run count:** the official figures differ. The ski-pass office gives 74 runs, livigno.eu 78 (29 blue / 37 red / 12 black, 115 km), and E1 found 83 named runs (+4 parks). The levels table will be worked out from the map data, as planned.

## Known gaps

- 43 of 83 runs have no published official length: village runs and the smaller Carosello and Sitas runs. The Builder measures these from OSM.
- 23 official runs are missing from OSM, and about 15 named OSM runs are not on the official list (E1 `flags`). (E1's earlier note that OSM's Giorgio Rocca geometry was wrong is withdrawn: its line ways come to about 1349 m against the official 1300 m.)
- Lift ride minutes come from an aggregator (skiresort.com). Lifts 26 and 28 have none. Spring 2027 lift hours are not published yet. Carosello 11/12 opening time is 09:00 or 08:00 (`confirm`).
- No 2026/27 hours are confirmed for town spots (all `confirm`). Mottolino huts list only Mottolino's main phone line.
- Red/Yellow bus timetables end 5 Dec 2026, so the next ones need fetching. No end date is printed on the other lines. Skilink frequency is unknown (10 or 15 min).
- Mottolino's piste map refuses direct download, so it was viewed online only. The combined Skipass Livigno 2026/27 map (PDF + JPG) is in `source/reference/livigno/` (git-ignored).
- Not placed: Baita Pantarei, Fat Cat (mobile snowcat). Not found in official sources: Tea del Vidal, M00, Kuhstall.

## Lead decisions (1 Dec 2026)

1. **Skilink suspended:** model the Skilink as a transport line with a `status` field. While it is suspended, routing between the Mottolino and Carosello sides uses the free town bus lines that run, plus walking. Bus-only links are accepted for v1. Switch the Skilink edge back on when the official page shows it running.
2. **Run live status:** accepted. A run counts as open when a lift serving it is open, and the card says "lift open", not "run open". If an official per-run feed appears, replace this rule.
3. **Live-source terms:** none are published. Fetch skipasslivigno.com server-side through the trip API at most once every 10 minutes, cache it, and credit the source in the help text. The app fetches directly with the same rate limit. Revisit if the site publishes terms.
4. **Run count (74 / 78 / 83):** the canonical list is the official lift company lists as filtered in `runs_official.json` (77 runs to build + 4 parks). The other counts are marketing totals; note the difference in NOTES.md.

## Area Builder (agent F) log

- **2 Dec 2026:** fixes from the first build's report (hut altitudes, village boxes, `nameRuns` proposals), Ski days check,
  DB seed migration file, trip-finder levels, merge of `phase1/pipeline` (forest, per-lift seasons, live adapter), rebuild,
  screenshots at desktop and iPhone size. Every section-2 box is ticked in NOTES.md with evidence, or listed as a known gap.
  Livigno is `hidden` in region.json until the owner has seen it.

## Shared-code requests

1. **`patches.json` `nameRuns` in `build_region.py` / `pistes.build_runs`:** before matching, give the listed OSM way ids the
   official run name (`{osm: [ids], run, sub_area, why}`). Livigno's entries: Centrale ← 761566074 (fixes its drop: 718 →
   776 m vs official 771 m) and The Beach – Snowpark ← 1502772983, 1502772984. Simulated locally: official runs matched
   64 → 65 of 81, Centrale validation −7.2 % / −6.8 % → +5.6 % / +0.7 %. Other areas will need the same (unnamed OSM pieces
   of named runs are common).
2. **Lift line extension (optional):** a `patches.json` way to extend a lift's drawn line to its official length
   (Livigno lift 18 Doss: OSM line ~60 m short at the top, top station −35 m). Low priority: cards use the official altitudes.
3. **Variant rule both ways (small):** `pistes.build_runs` maps official "X destra/sinistra/nord/sud" onto an OSM "X" way, but
   not an official group name "X" onto OSM "X Nord" + "X Sud" (Livigno: Amerikan). Would make the report count it as matched.
4. **Deterministic `roads.json`:** when two bus lines give the same link time, the chosen `line` label flips between builds
   (set ordering in `places.links`); sort the candidates so rebuilds are byte-identical.
5. **At release (Lead):** move `source/regions/livigno/db/seed_livigno.sql` into `db/migrations/` with the next number, run
   `publish.py` (the root `regions/livigno/` copy predates this pass), and remove `"hidden": true`.
