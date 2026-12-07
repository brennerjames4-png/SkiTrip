# West areas: session state

Plan: `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md`. Research brief for E1–E6: `docs/areas-west/RESEARCH_BRIEF.md`.

## Current session
**Session 1 finished 7 Dec 2026** (Lead: Opus 5.5, as plan section 14): research for all five areas (30 cards) committed; Scout; Phase 0 and the terrain test merged into the release branch after QA (H) passed. **Next: Session 2** (Sonnet, high): build Grandvalira and Alpe d'Huez.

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

Escalated models: none.

## Done / left / blocked
- Done: Session 1 in full.
- Left: Sessions 2–4, then the joint Check.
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
- **Q7 Chamonix Les Houches scope:** Lead decision above (Les Houches side only, Saint-Gervais/Megève out). Recommend: keep; add Saint-Gervais with Megève later if wanted.

## Go-live list (owner confirms once, at the joint Check)
1. Trip API redeploy carrying the `avalanche.js` copy (`db/api/index.mjs`): adds the FR-03 and FR-12 region names only (cosmetic until the areas go live).
2. Everything else comes with the joint Check (publish, catalogue seed migration, area seeds, merge to main, Pages, iOS build).

## Next start prompt
"[Start on Sonnet, high effort.] Continue the West areas plan. Read docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md and docs/areas-west/SESSION-STATE.md. You are Session 2. Confirm state and that you're on the model in section 14, do only Session 2's work (build Grandvalira and Alpe d'Huez), finish with the session switch."
