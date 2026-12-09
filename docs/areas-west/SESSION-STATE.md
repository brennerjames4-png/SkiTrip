# West areas: session state

Plan: `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md`. Research brief for E1–E6: `docs/areas-west/RESEARCH_BRIEF.md`.

## Current session
**Joint Check done 09/12/2026** on `release/ten-more-areas` (`.worktrees/ten-more-areas`, local): both plans merged, published hidden, all checks passed (`docs/ten-more-areas/JOINT-CHECK.md`). **Waiting for the owner to confirm the go-live list.** Nothing is live.

**Ready for joint Check** (Session 4 finished 8 Dec 2026, Lead: Sonnet 5.5, high, as plan section 14): Bansko built (hidden), verified by a fresh Verifier (PASS with fixes), fixed, merged into `release/areas-west` (`a438f1d`), QA (H) after the merge. `bookingTowns`, `tripPrice` and re-runnable seeds checked for all five areas. Handback written: `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria-handback.md`. **Next: the joint Check** (Opus, medium) once the Austria-Italy plan also says "Ready for joint Check"; nothing is live.
**Session 3 finished 8 Dec 2026**: Verbier 4 Vallées and Chamonix built (hidden), each verified (PASS with fixes), fixed, merged, QA after each merge.
Session 2 (7 Dec 2026): Grandvalira and Alpe d'Huez built (hidden), verified, merged, QA after each merge.
Session 1 (Opus, 7 Dec 2026): research for all five areas (30 cards) committed; Scout; Phase 0 and the terrain test merged after QA.

## Real state vs plan section 3 (checked 7 Dec 2026)
- **origin/main moved:** now `8cfa4d4` = merge of PR #28 (`release/five-more-areas` at `1052435`). The owner already took the five-more-areas work into main (12:01 on 7 Dec). So `release/areas-west` is branched from **origin/main `8cfa4d4`** (plan section 9 step 1), not from the release branch. The joint Check rebases on main only if main moves again.
- The sister plan's `release/areas-austria-italy` is also at `8cfa4d4` (worktree `.worktrees/areas-austria-italy`). Not touched.
- Section 3's "built for one case" table was partly stale: `ch`/`ge` schemes, `slf`, currency and per-id avalanche ownership were already in main. See `SCOUT.md`.
- Owner's main checkout is still at `ff79c91` with uncommitted edits: left alone.
- Python venv from the last run still exists (read-only use): `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python`.

## Slugs
`grandvalira`, `alpe-dhuez`, `verbier-4-vallees`, `chamonix`, `bansko`.

## Branches and worktrees
| Branch | Worktree | What | State |
|---|---|---|---|
| `release/areas-west` | `.worktrees/areas-west` | everything lands here | from `8cfa4d4`; research + `west/shared` merged |
| `west/shared` | `.worktrees/west-shared` | C: Phase 0 (`1a9651d`, `9464ae7`) + D merged (`4f062d3`) + H report | merged into the release branch |
| `west/pipeline` | `.worktrees/west-pipeline` | D: terrain (`92d5205`) | merged into `west/shared` |
| `area/grandvalira` | `.worktrees/area-grandvalira` | F + G fixes (`b7869bc`, VERIFY `fbebb58`) | merged (`b18aad7`) |
| `area/alpe-dhuez` | `.worktrees/area-alpe-dhuez` | F rounds 1-2 + G fix (`bf672fc`, VERIFY `ff316fc`) | merged (`8559c9f`) |
| `area/verbier-4-vallees` | `.worktrees/area-verbier-4-vallees` | F rounds 1-3 + G fixes (`510afd7`, rebased: the live adapter commit was moved out, see below) | merged (`c937937`) |
| `area/chamonix` | `.worktrees/area-chamonix` | F rounds 1-3 + G fixes + 4 itineraries off (`3ab334d`, VERIFY `0338ef5`) | merged (`77170ec`) |
| `area/bansko` | `.worktrees/area-bansko` | F rounds 1-2 (`b0b9e41`), VERIFY `b3610a7` | merged (`a438f1d`) |
| `west/shared` | `.worktrees/west-shared` | + Verbier live adapter `c0c55b4` (cherry-picked from `c1b2954`), merged into the release branch (`d459608`) before the Verbier area merge | merged |

## Session 1 results
- **Research (E1–E6, 30 agents, Sonnet medium):** all in `source/regions/<slug>/research/` (9 files each). Counts (runs / lifts / huts / town spots):
  - Grandvalira 142 / 73 / 37 / 65
  - Alpe d'Huez 11 of 111 (+ map label list; full list from OSM) / 69 / 23 / 46
  - Verbier 4 Vallées 107 / 65 / 38 / 33
  - Chamonix 66 map labels (colours from OSM) / 58 of 82 / 31 / 36
  - Bansko 21 / 14 / 12 / 40
- **Scout (B):** `SCOUT.md`.
- **Phase 0 (C, Opus high):** `FOUNDATION.md`, `AVALANCHE.md`. `ad` (novice green) and `bg` (novice blue, no green runs) schemes; Grandvalira and Bansko **not rated** (no `avalanche` key); `RNAME` gets `FR-03` Mont-Blanc and `FR-12` Grandes-Rousses; guards in `places.py` and `build_region.py`; `assemble.py` checks `weather.model` against the model list; EUR (CHF Verbier); Europe/Andorra and Europe/Sofia proven for lift hours and the sun. Tests 204 / 199 pass / same 4 DB-only failures. Screenshots unchanged. Existing areas byte-identical.
- **Terrain (D, Sonnet high):** `TERRAIN.md`. Alpe d'Huez IGN RGE ALTI; Chamonix `ign-swisstopo` (new: swissALTI3D inside Switzerland, IGN elsewhere); Verbier swissALTI3D; Grandvalira GLO-30 (Andorra 5 m DTM `ideandorra-dtm5` built, off until a licence); Bansko GLO-30.
- **QA (H, Haiku):** `REGRESSION.md`. See verdict there.

## Agents
| Agent | Model / effort | State |
|---|---|---|
| B Scout | Haiku / medium (Explore) | done (`SCOUT.md` saved by the Lead: Explore cannot write) |
| C Foundation | Opus / high | done |
| D Pipeline & terrain | Sonnet / high | done |
| E1–E6 × 5 areas | Sonnet / medium | done (30) |
| H QA after merge 1 | Haiku / medium | done |

| F Grandvalira (2 rounds), F Alpe d'Huez (3 rounds) | Sonnet / high | done |
| G Grandvalira, G Alpe d'Huez | Sonnet / medium | done (one pass each; fixes checked by the Lead from the data) |
| H after merge 2 (Grandvalira), merge 3 (Alpe d'Huez) | Haiku / medium | see `REGRESSION.md` |
| F Verbier (3 rounds + fixes), F Chamonix (3 rounds + 2 fix rounds) | Sonnet / high | done |
| G Verbier, G Chamonix | Sonnet / medium | PASS with fixes (all fixed except what is listed in the area's NOTES gaps) |
| H after merge 4 (Verbier), merge 5 (Chamonix) | Haiku / medium | see `REGRESSION.md` |
| F Bansko (2 rounds, 70 + 10 calls) | Sonnet / high | done |
| G Bansko | Sonnet / medium | PASS with fixes (all fixed) |
| H after merge 6 (Bansko) | Haiku / medium | see `REGRESSION.md` |

Escalated models: none.

## Done / left / blocked
- Done: Sessions 1, 2, 3 and 4 in full (five areas built, verified, merged; seeds, `bookingTowns`, `tripPrice` checked; handback written).
- Left: the joint Check (shared with the sister plan).
- **Open for the joint Check:** `tests/areas/app.check.mjs` times out on `page.goto` after 6 to 8 steps on this Mac (8 Dec evening), at a different step each run; it also fails on the Merge 5 scratch copy that passed earlier, and with Bansko removed, so it is the machine (`airportd`/`WiFiAgent` were spinning at 100%+ CPU), not the merge. Re-run it on a quiet Mac (`CHROME=<headless shell> node tests/areas/app.check.mjs`; ports via `APP_PORT`/`AREA_PORT`/`WEB_PORT`). Everything else in QA Merge 6 passes.
- Blocked: nothing. (Overpass was at capacity 7 Dec evening to 8 Dec morning: builders waited; no other server used.)

## Decisions (Lead, Session 1)
- Researchers made **no Overpass calls** (two plans share the Mac). Builders match OSM, one Overpass caller at a time per plan, plain User-Agent, `Accept: */*`, 10 min wait on 406/429/502.
- Agents never commit in the release worktree; the Lead commits their files.
- D worked on its own branch `west/pipeline`; merged into `west/shared`, then H, then into the release branch.
- **Lead tip:** never `cd` into another worktree from the Lead shell (the session's working directory follows it, and agents started afterwards wrote into the wrong worktree once). Use `git -C <path>` and absolute paths; give every agent its absolute write path.
- **Chamonix scope (Les Houches):** the press kit's 169 km includes the Saint-Gervais side of the Les Houches–Saint-Gervais area. Build the Les Houches lift-linked area (Prarion, Bellevue, Col de Voza and the runs down to its lifts); Saint-Gervais' own Bettex/Mont d'Arbois side and Megève stay out (Megève/Saint-Gervais is on the "ask first" list). Note it in Chamonix `NOTES.md`.
- **Chamonix Balme:** C found one point near Col de Balme outside every French polygon: the builder checks whether any Balme lift is in Switzerland and, if so, adds the SLF id (proven by polygon) next to `FR-03`.
- **Bansko ski roads** are orange on the official map. Use the OSM `piste:difficulty` for the kind; where OSM has none, treat them as blue (they are the groomed way home, not an unprepared route). Note it in `NOTES.md`.
- **Opening dates:** use the operator's own dates (Grandvalira 4 Dec; Bansko operator price page 1 Dec with the official launch 19 Dec: show 1 Dec with `confirm` and the 19 Dec note).

## Region.json keys for the builders (from `FOUNDATION.md`)
| Area | country | tz | difficulty | currency | avalanche |
|---|---|---|---|---|---|
| grandvalira | AD | Europe/Andorra | ad | EUR | none (not rated) |
| alpe-dhuez | FR | Europe/Paris | fr | EUR | meteofrance `FR-12` |
| verbier-4-vallees | CH | Europe/Zurich | ch | CHF | slf `CH-4115`, `CH-4122` (check `CH-4116` for the Mont-Fort summit by polygon) |
| chamonix | FR | Europe/Paris | fr | EUR | meteofrance `FR-03` (+ SLF if a Balme lift is in CH) |
| bansko | BG | Europe/Sofia | bg | EUR | none (not rated) |

## Live status (owner rule: 10 min only where reuse isn't restricted; else once a day or not at all)
| Area | Source | Decision |
|---|---|---|
| grandvalira | grandvalira.com open-slopes page (HTML) | not at all (legal note prohibits reproduction) |
| alpe-dhuez | live.aten-altitude.com (robots `Disallow: /`) | not at all |
| verbier-4-vallees | Téléverbier live-information page | every 10 min, facts only, credit "Téléverbier SA"; NV Remontées lifts (Nendaz/Veysonnaz/Thyon) not at all |
| chamonix | Compagnie du Mont-Blanc info-live page | not at all until written consent (legal notice) |
| bansko | banskoski.com status (HTML) | once a day at most (terms silent; app terms personal-use) — recommend not at all until asked |

## Session 2 results
**Grandvalira** (`source/regions/grandvalira/`, NOTES/STATUS/VERIFY): 274 run pieces (123 of the 142 official runs matched to OSM, 19 not drawn: mostly beginner/carpet-area runs, listed in NOTES), 63 lifts drawn of 74 research rows (11 mostly magic carpets), 17 of 37 huts and 34 of 75 town spots placed, GLO-30 "approximate" terrain, `ad` scheme, not rated, no live status. Buses: national L3 (6 routed links) and the free bus (13 `suspendedLinks`, runs only when connections are closed). Lift names carry the operator code (`TSD6 Soldeu`): the builder paired 70 lifts by hand with OSM way ids. 8 OSM piste ways east of lon 1.7455 (France) removed. All lift hours area-wide 09:00-17:00 marked unconfirmed.
**Alpe d'Huez** (`source/regions/alpe-dhuez/`): 378 run pieces (92 of 92 official map-label names matched; colours 24/27/25/16 vs the operator's 34/31/30/16: black exact, the rest short because the operator's per-run list isn't readable), 56 lifts drawn of 69 (13 without OSM aerialway: 10 carpets, Villard-Reculas inclined lift, Liaison Pôle Loisirs, Allemont elevator), 17 of 23 huts, 20 of 46 spots, 5 Résalp lines with per-stop times + 5 `lift_access` rows, IGN RGE ALTI (no GLO-30 cells), meteofrance FR-12 (all stations inside FR-12 by polygon), no live status, Les 2 Alpes / Mont-de-Lans pieces removed + `gpsExclude`. All lengths and drops are OSM-measured: Sarenne 8.4 km / 1,638 m vs 16 km / 1,820 m officially, La Fare 2.7 vs 4.7 km; `dataNotes` says so.
**Verifier findings fixed:** Grandvalira's second Tamarro (Grau Roig, black) was merged with El Tarter's by name: matched by sector now. Alpe d'Huez: `dataNotes` states measured lengths.
**Lessons for Sessions 3-4:** (1) OSM lift names often carry operator codes: name matching fails, pair by OSM way id and keep names unique by adding the code (the pipeline drops bracketed words). (2) Overpass returned 502 repeatedly: the lock + 10 min wait worked; one builder at a time. (3) Don't force run counts to operator totals. (4) Hut `hrs` as dated free text is how Paradiski does it; the Day Planner then finds no open lunch hut (shared behaviour, not an area bug). (5) `shot.py` picks a random port and a fixed clock `FAKE=1799929800000` is 14 Jan 2027 12:30 UTC: use a scratchpad copy patched to port 8702. (6) After the build, `node db/sync_wx.mjs` is needed for `tests/weather/api.test.mjs` to pass: the joint Check runs it (generated file, not committed).

## Session 3 results
**Verbier 4 Vallées** (`source/regions/verbier-4-vallees/`, NOTES/STATUS/VERIFY): 9 villages, 461 run pieces (78 of 107 official runs matched to OSM; ~14 official runs match nothing, listed in NOTES), 60 lifts drawn of 68 research rows (the 8 not drawn are carpets/baby lifts; plus 3 OSM-only lifts Muraz, La Meina, La Combyre marked `confirm`, no hours), 35 of 38 huts, 24 of 33 spots, 6,949 buildings, `ch` scheme, CHF, swissALTI3D, `avalanche` slf `CH-4115`, `CH-4122`, **`CH-4113`** (La Pasay, Grand-Tsai, west Bruson; `CH-4116` has no station or run end by polygon: 972/95/19 points), live status every 10 min from the Téléverbier SA page (adapter on `west/shared`, `// area: verbier-4-vallees`, 4 tests), 2 bus links + 9 `lift_access` rows (all `confirm`), pass note on lift cards (Verbier–La Tzoumaz vs 4 Vallées vs Bruson). Sizes vs Paradiski: `data.json` 170 KB vs 383 KB, `hm.txt` 406 vs 549, `run_facts.json` 134 vs 319, `slope.json` 306 vs 445; only `osm_towns.json` is larger (1.06 MB vs 0.84 MB, nine villages). 58 of 60 lifts reachable from the Médran hub and back (Les Moulins, Grand-Tsai not), 16 cross-sector route proofs pass. `perf_bench` not run (joint Check). Verifier: PASS with fixes (hut-hours wording, Savoleyres close date shown as 18 Apr lifts / 25 Apr area / 11 Apr agency page all `confirm`, 5 screenshots, PostBus 364 link 120 min gap `confirm`).
**Chamonix** (`source/regions/chamonix/`): 61 lifts drawn of 62 research rows (Funi 2000 has no OSM line), 257 run pieces under 127 names (21 official map labels have no OSM piste of that name), 23 huts, 22 spots, 23 bus + 5 walk links (SKI buses 2025/26 times, all `confirm`; Mont-Blanc Express from SNCF GTFS, ODbL), 7,533 buildings, `fr`, EUR, `ign-swisstopo`, `avalanche` meteofrance `FR-03` only (all 122 lift ends, 556 run ends, 23 huts and 6 villages are inside FR-03: no Swiss ends, no SLF id), no live status (CMB legal notice; the parsed live sample was removed from the repo), weather model `best_match`. Montenvers is type `train`; Aiguille du Midi two cable-car sections as excursion lifts; Vallée Blanche, Point de Vue, Pas du Chèvre, Combe des Améthystes, La Face and Couloir de Poubelle are **not** drawn (off-piste/touring). Les Houches: lift-linked side only (Mélèzes, Crozat, Plancerts out). Grands Montets: old Lognan/summit cable cars closed all winter, new Argentière–Lognan gondola drawn closed 5–18 Dec `confirm` (sources say 5 Dec / Christmas / 19 Dec), Bochard top. 53 of 61 lifts reachable from the Chamonix hub and back. Known gaps: Poya 1/2 (Vallorcine beginner lifts, no stop to link), Mer de Glace gondola island, five lifts that fail only at blue level. Verifier: PASS with fixes (Vallée Blanche/Point de Vue drawn as runs: fixed; Plan Joran line ends ~212 m above the official 1,923 m: note + `confirm`).
**Process lessons for Session 4:** (1) Overpass was unavailable from the evening of 7 Dec to about 07:15 on 8 Dec (502/504 even though the status page showed free slots): builders waited 10 min between tries and did non-Overpass work meanwhile (live adapter, transport, polygon checks); keep the lock script. (2) A researcher's lift `type_letter` `d` crashed the pipeline (`KeyError: 'd'`): normalise types in `prep_research.py`. (3) A town label joins the nearest lift bottom even when that lift is an island: move the label to the hub lift (Verbier, Siviez). (4) Verifier findings that mattered most were scope ones (itineraries drawn as runs): ask the builder to list every `U`-kind piece by name before the Verifier starts. (5) A live adapter commit goes on `west/shared` (cherry-pick, then rebase it out of the area branch), merged into the release branch before the area; its test reads the area's `data.json`, so it only passes once both are merged.

## Session 4 results
**Bansko** (`source/regions/bansko/`, NOTES/STATUS/VERIFY): 47 run pieces under 19 names (19 of 21 official runs matched; 10a and 14 have no OSM piste), 19 lifts (14 official rows with the gondola in two sections joined at Chalin Valog, plus 4 OSM-only beginner lifts Baby Drag and Panitsa A, C, D marked `confirm`), 6 of 12 huts (4 at the lift station of the area the operator names, `confirm`), 20 of 40 spots, 0 buses (no public bus, no GTFS: none invented), 3,598 buildings, `bg` scheme (no green), EUR, `Europe/Sofia`, GLO-30 approximate, **no `avalanche` key** (not rated; the Advanced Plus brief says "no avalanche bulletin source for this area yet"), weather `best_match` resolves to ICON-EU (`weather.modelNote`), no live adapter (policy), nothing under `source/app`, `source/pipeline` or `db` changed. Both ski roads drawn blue by the Lead's rule (OSM novice/easy); Ski road 1 is 18 pieces plus 1a variants, drawn from Shiligarnika (7.9 km vs the old catalogue's 16 km: `dataNotes`). Island check: 18 of 19 lifts reachable from the town gondola and back (Tsarna Mogila no: drawn closed all season, `confirm`). `tripPrice` EUR 45 +- 20 `confirm`. Sizes vs Paradiski: all smaller (`data.json` 27 KB vs 383). Verifier: PASS with fixes (Kolarski base 1,538 -> 1,598 m and Mosta 1,657 -> 1,626 m from the operator's rise, ski road note, Tomba length explanation, Panitsa B length `confirm`, three huts at the same pin fanned, Latin peak labels, Tsarna Mogila wording, town label note). Todorka's run line stops about 120 m below the lift top (OSM geometry, noted).
**Cross-area check (Session 4):** all five areas have `bookingTowns` (Grandvalira 6, Alpe d'Huez 5, Verbier 6, Chamonix 4, Bansko 1 town; levels, Booking.com and Airbnb queries, plain descriptions), a `tripPrice` with `confirm` and its basis, and a seed with `on conflict ... do update` for regions, region_areas and places. The four earlier seeds were regenerated (`make_seed.py` for Grandvalira, `mk_seed.py` for the others): no diff. Seeds are not applied.
**Lessons for the joint Check:** (1) The committed `source/app/index.html` has no new-area data: to open a new area in a browser for checks, assemble a scratch page (`source/regions/bansko/checks/assemble_scratch.py` writes to `$OUT_HTML`); the Verifier's own rerun loaded another region without it. (2) OSM relation member ways without `piste:type` are dropped by `pistes.build_runs`; Bansko draws them in `build.py` by way id. (3) A derived base altitude (top minus the operator's rise) beat the research value where the two disagreed; both are kept.

## Requests for files the sister plan owns
- none

## Research findings that change the plan's facts (Session 1)
- Grandvalira opens **4 Dec 2026** (operator), not 5 Dec. 142 runs (23 green / 53 blue / 46 red / 20 black), 73 lifts, no run numbers, no per-run lengths, no per-lift hours (slopes 09:00–17:00).
- Alpe d'Huez: full 111-run list not readable anywhere allowed; builder takes runs from OSM and checks against 34/31/30/16. Shuttles from Résalp GTFS (ODbL). 69 lift rows, hours for 18 only. Auris and Villard-Reculas close 18 Apr.
- Verbier 4 Vallées: 107 runs and 65 lifts from Téléverbier; hours from the operator's 2026/27 PDF; pass per lift (Bruson has its own pass per the operator); Swiss GTFS feed 20261205.
- Chamonix: Grands Montets top cable car closed until 2027/28; new Argentière–Lognan 10-seat gondola due around 19 Dec; Bochard (2,765 m) is the top this winter; Point de Vue only on skins. Bus times are 2025/26 (2026/27 guide not out). Mont-Blanc Express from SNCF GTFS (ODbL). Closings: Flégère 11 Apr, Grands Montets 2 May, Brévent 18 Apr, Balme 11 Apr, Les Houches 11 Apr, Aiguille du Midi 30 May, Montenvers 30 Apr.
- Bansko: no green runs; 2 orange ski roads; no public bus; EUR confirmed (day pass €45); operator publishes no run lengths.

## Owner questions (for the joint Check; each with a recommendation)
- **Q1 Andorra terrain licence:** Govern d'Andorra serves a 5 m DTM anonymously but publishes no licence. Recommend: owner emails cartografia@govern.ad (one line in `TERRAIN.md`); until then Grandvalira stays on GLO-30 "approximate".
- **Q2 Live status permissions:** Grandvalira, Alpe d'Huez (SATA), Chamonix (Compagnie du Mont-Blanc), NV Remontées Mécaniques (Nendaz/Veysonnaz/Thyon), Bansko (Yulen). Recommend: ship without live status for these (Verbier's Téléverbier page only); owner may ask each operator for written permission later.
- **Q3 Andorra avalanche:** Grandvalira ships "not rated". A bulletin needs either SMA (meteo.ad) reuse terms and a feed with real publication times, or a Météo-France data account (massif 71). Recommend: ship not rated; owner decides later whether to ask.
- **Q4 Missing hours:** Grandvalira per-lift last rides (Funicamp, gondolas), Alpe d'Huez lift hours, Bansko gondola last ride down and ski-road closing. Recommend: ship with area-wide hours marked unconfirmed; owner may phone the operators.
- **Q5 Nightly prices (`tripPrice`):** no sourced nightly prices for Grandvalira, Alpe d'Huez, Verbier, Bansko (Chamonix: one blog range). Recommend: owner picks figures from a hand Booking.com search, or keep the default with the unconfirmed marker.
- **Q6 Existing French areas near borders:** plain IGN gives coarse foreign data near a border. Paradiski, Tignes–Val d'Isère, Les 3 Vallées runs are all French, so likely no effect. Recommend: no change; note only.
- **Q8 Grandvalira bus times:** the national L3 has termini times only; the builder borrowed the free bus's example-day stop times (marked `confirm`, 6 links). Do those example days apply this winter? Recommend: keep marked unconfirmed (Encamp base needs them); owner may ask the Govern or Grandvalira for the stop times. If removed, the Encamp base links one way only.
- **Q9 Sarenne length (Alpe d'Huez):** OSM measures 8.4 km / 1,638 m vs 16 km / 1,820 m officially (the OSM line ends at the Chalvet base). Recommend: ship as measured with the data note; owner may ask SATA for the real route.
- **Q7 Chamonix Les Houches scope:** Lead decision above (Les Houches side only, Saint-Gervais/Megève out). Recommend: keep; add Saint-Gervais with Megève later if wanted.
- **Q10 NV Remontées Mécaniques (Nendaz/Veysonnaz/Thyon lifts):** only 3 of those lifts get a live state (from the Téléverbier page). Recommend: owner may ask info@nvrm.ch for written permission to reuse lift status; until then ship as is.
- **Q11 Verbier shuttle and times:** free-ness and season dates of the Verbier shuttle (TMR), no bus line to Thyon 2000 or Siviez in the feed, local-line fares not read. Recommend: ship with `confirm`; owner confirms on tmrsa.ch / the posted map.
- **Q12 Verbier hours and dates:** Muraz, La Meina, La Combyre have no hours; the Savoleyres/La Tzoumaz close date is 18 Apr (lifts PDF) / 25 Apr (area pass) / 11 Apr (agency page). Recommend: owner phones Téléverbier or checks verbier4vallees.ch before go-live; ships `confirm`.
- **Q13 Verbier nightly price:** CHF 125 ± 25 from one Nendaz hotel and one Verbier property manager (`confirm`). Recommend: owner picks a figure from a hand Booking.com search.
- **Q14 Chamonix Saint-Gervais side:** Mélèzes, Crozat, Plancerts (Prarion ridge, Saint-Gervais side) are out by the scope rule. Recommend: add them with Saint-Gervais/Megève later if wanted.
- **Q15 Chamonix passes and prices:** the Les Houches pass is separate from Chamonix Le Pass (price sheet not read); Aiguille du Midi and Montenvers are not on Le Pass. Nightly price EUR 110 ± 45 rests on one blog's three hotels (`confirm`). Recommend: owner checks the pass sheet and picks a price.
- **Q16 Chamonix Plan Joran gondola top:** OSM line ends ~2,135 m, official top 1,923 m (food court 1,915 m about 800 m away). Recommend: ship with the note and `confirm`; owner or a local checks.
- **Q17 Chamonix Grands Montets gondola opening:** the new Argentière–Lognan gondola's first day is 5 Dec / Christmas / 19 Dec by source; drawn closed 5–18 Dec `confirm`. Recommend: re-check the operator's page at go-live. Bus times are 2025/26 until the 2026/27 guide is out.

- **Q18 Bansko season start:** shown 1 Dec (operator price page) with the 19 Dec official launch in the season note, `confirm`. Recommend: keep; owner confirms with Yulen AD.
- **Q19 Bansko Tsarna Mogila (lift 14):** drawn closed all season `confirm` (the operator's page showed "Closed" on 7/8 Dec but so did most lifts; the evidence is the 2016 catalogue). Recommend: owner asks the operator.
- **Q20 Bansko ski roads colour:** drawn blue (OSM novice/easy; orange on the official map); Ski road 1 drawn from Shiligarnika (7.9 km vs the old catalogue's 16 km). Recommend: keep, with the `dataNotes` line.
- **Q21 Bansko nightly price:** EUR 45 +- 20 `confirm` (Booking.com all-year GBP averages with an approximate rate). Recommend: owner picks a figure from a hand search.
- **Q22 Bansko missing data:** gondola last ride, ski-road closing time, per-lift opening dates; 6 huts and 20 spots with no OSM position; 4 huts placed at lift stations. Recommend: ship `confirm`; owner phones Yulen AD.
- **Q23 Bansko live status and avalanche:** none (terms silent, HTML only; avalanche.bg 403, no feed). Recommend: ship without; owner may ask Yulen AD and the Bulgarian Avalanche Association later.

## Shared-code requests (for the joint Check, optional, none blocking)
- `source/app/dayplan.js` ~line 279: every bus link is labelled just "Ski bus / transfer", with no unconfirmed mark (Grandvalira's L3 times are borrowed and `confirm`): add a suffix for `confirm` links if wanted.
- `regionkit/places.py` `links()`: allow a ride time per stop pair so termini-only timetables can ship bus links (Grandvalira borrowed the free bus's example-day times).
- Router: walk from a run end to a lift base beyond 110 m (up to about 200 m): Grandvalira's Soldeu town marker is not reachable from the end of Avet; a route to Soldeu goes on to El Tarter and the L3 bus back.
- `regionkit/pistes.py`: join OSM way chains for multi-way lifts by `osm_id` (Alpe d'Huez used an area-local `CHAIN`, as Ischgl does); `piste:type=connection` is still not read.
- `shot.py`: fixed port option and fixture folder option (Chamonix and Verbier both worked around it with scratch pages).
- `db/api/index.mjs`: add a `verbier4vallees` entry to `LIVE_SOURCES` (Verbier adapter is `// area: verbier-4-vallees` in `live_parsers.js`/`status.js`), then `node db/sync_live_parsers.mjs` (the QA run shows `tests/live/live.test.mjs` fails "copy is out of date" until it runs).
- `places.ride()` should use the absolute time difference (a stop-time list running backwards gave a 24 h ride for PostBus 364; Verbier fixed it in data).
- `regionkit/pistes.py`: join reversed lift sections and gaps under 60 m (Verbier); clear error for a research `type_letter` outside g/c/s/t (Chamonix `d`).
- Run cards have no pass-note field (the Verbier pass note shows on lift cards only).
- App town link: a town joins the nearest lift bottom even when that lift is an island (Verbier, Siviez, Chamonix villages beside beginner drags); both areas fixed it in data by moving labels.
- `regionkit/pistes.py` `build_runs`: read member ways of a downhill route relation that carry no `piste:type` (Bansko did it area-locally by way id); `build_lifts`: draw `magic_carpet` (Bansko's beginner carpets are not drawn).
- Planner wording at the end of a ski road: "Walk to Bansko about 0.2 mi off the piste" (the Bansko town label is 380 m from the ski-road end; moving it would change every town route).
- The planner does not join the Montenvers train top to the Mer de Glace gondola top (Chamonix: that gondola is an island).

## Go-live list (owner confirms once, at the joint Check)
1. Trip API redeploy carrying the `avalanche.js` copy (`db/api/index.mjs`): adds the FR-03 and FR-12 region names only (cosmetic until the areas go live).
2. Joint Check runs the generated-file syncs (not committed on this branch, QA confirmed they clear the failures): `node db/sync_wx.mjs` (weather points of the built West areas) and `node db/sync_conditions.mjs`, and **`node db/sync_live_parsers.mjs`** (new with Verbier), then reruns `tests/weather/api.test.mjs`, `tests/conditions/*` and `tests/live/*`. Also add the `verbier4vallees` entry to `LIVE_SOURCES` in `db/api/index.mjs` (see shared-code requests) before the trip API redeploy.
3. Everything else comes with the joint Check (publish, catalogue seed migration, area seeds, merge to main, Pages, iOS build).

## Next start prompt
"[Start on Opus, medium effort.] Run the joint Check for the Austria-Italy and West areas plans. Read docs/areas-austria-italy/ski-app-areas-austria-italy.md section 13, docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md section 13, and both SESSION-STATE.md files. Confirm both say Ready for joint Check and that you're on Opus medium, then do the joint Check and send the owner one go-live list."
(West plan: Ready for joint Check, handback `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria-handback.md`. If the Austria-Italy plan does not say Ready yet, this plan finishes first: stop and wait.)
