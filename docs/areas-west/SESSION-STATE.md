# West areas: session state

Plan: `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md`. Research brief for E1–E6: `docs/areas-west/RESEARCH_BRIEF.md`.

## Current session
**Session 2 finished 7 Dec 2026** (Lead: Sonnet 5.5, high, as plan section 14): Grandvalira and Alpe d'Huez built (hidden), each verified by a fresh Verifier (PASS after one data fix), fixed, merged into `release/areas-west`, QA (H) after each merge. **Next: Session 3** (Sonnet, high): build Verbier 4 Vallées and Chamonix.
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

Escalated models: none.

## Done / left / blocked
- Done: Sessions 1 and 2 in full.
- Left: Sessions 3–4, then the joint Check.
- Blocked: nothing.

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

## Shared-code requests (for the joint Check, optional, none blocking)
- `source/app/dayplan.js` ~line 279: every bus link is labelled just "Ski bus / transfer", with no unconfirmed mark (Grandvalira's L3 times are borrowed and `confirm`): add a suffix for `confirm` links if wanted.
- `regionkit/places.py` `links()`: allow a ride time per stop pair so termini-only timetables can ship bus links (Grandvalira borrowed the free bus's example-day times).
- Router: walk from a run end to a lift base beyond 110 m (up to about 200 m): Grandvalira's Soldeu town marker is not reachable from the end of Avet; a route to Soldeu goes on to El Tarter and the L3 bus back.
- `regionkit/pistes.py`: join OSM way chains for multi-way lifts by `osm_id` (Alpe d'Huez used an area-local `CHAIN`, as Ischgl does); `piste:type=connection` is still not read.
- `shot.py`: fixed port option and fixture folder option.

## Go-live list (owner confirms once, at the joint Check)
1. Trip API redeploy carrying the `avalanche.js` copy (`db/api/index.mjs`): adds the FR-03 and FR-12 region names only (cosmetic until the areas go live).
2. Joint Check runs the generated-file syncs (not committed on this branch, QA confirmed they clear the failures): `node db/sync_wx.mjs` (Grandvalira and Alpe d'Huez weather points) and `node db/sync_conditions.mjs` (stale since Alpe d'Huez), then reruns `tests/weather/api.test.mjs` and `tests/conditions/*`.
3. Everything else comes with the joint Check (publish, catalogue seed migration, area seeds, merge to main, Pages, iOS build).

## Next start prompt
"[Start on Sonnet, high effort.] Continue the West areas plan. Read docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md and docs/areas-west/SESSION-STATE.md. You are Session 3. Confirm state and that you're on the model in section 14, do only Session 3's work (build Verbier 4 Vallées and Chamonix), finish with the session switch." 
