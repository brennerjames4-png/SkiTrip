# West areas: session state

Plan: `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md`. Research brief for E1–E6: `docs/areas-west/RESEARCH_BRIEF.md`.

## Current session
**Session 1 started 7 Dec 2026** (Lead: Opus 5.5, as plan section 14). Research all five, Scout, Phase 0, terrain test.

## Real state vs plan section 3 (checked 7 Dec 2026)
- **origin/main moved:** now `8cfa4d4` = merge of PR #28 (`release/five-more-areas` at `1052435`). The owner already took the five-more-areas work into main (12:01 on 7 Dec). So `release/areas-west` is branched from **origin/main `8cfa4d4`** (plan section 9 step 1), not from the release branch. The joint Check rebases on main only if main moves again.
- The sister plan's `release/areas-austria-italy` is also at `8cfa4d4` (worktree `.worktrees/areas-austria-italy`). Not touched.
- Owner's main checkout is still at `ff79c91` with uncommitted edits: left alone.
- Python venv from the last run still exists (read-only use): `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python`.

## Slugs
`grandvalira`, `alpe-dhuez`, `verbier-4-vallees`, `chamonix`, `bansko`.

## Branches and worktrees
| Branch | Worktree | What | State |
|---|---|---|---|
| `release/areas-west` | `.worktrees/areas-west` | everything lands here | from `8cfa4d4` |
| `west/shared` | `.worktrees/west-shared` | C: Phase 0 (schemes, avalanche, currency/tz) | started |
| `west/pipeline` | `.worktrees/west-pipeline` | D: terrain test; merged into `west/shared` before it goes to the release branch | started |

## Agents
| Agent | Model / effort | State |
|---|---|---|
| B Scout | Haiku / medium (Explore) | done: `SCOUT.md` (saved by the Lead) |
| C Foundation | Opus / high | running on `west/shared` |
| D Pipeline & terrain | Sonnet / high | done: `west/pipeline` `92d5205`, `TERRAIN.md` (merge into `west/shared` after C) |
| E1–E6 Grandvalira, Alpe d'Huez, Verbier 4 Vallées | Sonnet / medium | done, committed |
| E1, E2, E3, E5, E6 Chamonix | Sonnet / medium | running |
| Queue (5 at a time) | Sonnet / medium | Chamonix E4; Bansko E1, E2, E5, E6, E3, E4 |

Escalated models: none.

## Done / left / blocked
- Done: –
- Left: Session 1.
- Blocked: nothing.

## Decisions (Lead, Session 1)
- Researchers make **no Overpass calls** this run (two plans share the Mac; Overpass refused bursts last time). Builders match OSM, one caller at a time.
- Agents never commit in the release worktree; the Lead commits their files.
- D works on its own branch `west/pipeline` (own worktree) so C and D never share a working tree; the Lead merges `west/pipeline` into `west/shared`, then H, then `west/shared` into the release branch.

## Requests for files the sister plan owns
- none yet

## Research findings that change the plan's facts (Session 1)
- Grandvalira opens **4 Dec 2026** (operator), not 5 Dec. 142 runs (23 green / 53 blue / 46 red / 20 black), 73 lifts on the operator's list, no run numbers, no per-run lengths, no per-lift hours (slopes 09:00–17:00).
- Andorra avalanche: EAWS carries Andorra as `AD-01`..`AD-03` (`…-AD.json`, provider SMA); the EAWS FR aggregate has no Andorra ids. Météo-France BRA massif 71 "Andorre" exists as PDF. Decision is C's (`AVALANCHE.md`).
- Alpe d'Huez: Météo-France `FR-12` (Grandes Rousses); `RNAME` lacked FR-12 (C adds it). Full 111-run list not readable anywhere allowed (status panel live.aten-altitude.com is robots `Disallow: /`); builder takes runs from OSM and checks against 34/31/30/16. Shuttles from Résalp GTFS (ODbL). 69 lift rows, hours for 18 only.
- Verbier 4 Vallées: 107 runs and 65 lifts from Téléverbier; hours from the operator's 2026/27 PDF; per-lift pass; SLF `CH-4115` + `CH-4122` (maybe `CH-4116` for Mont-Fort summit: builder confirms by polygon). Live: Téléverbier page every 10 min with "Téléverbier SA" credit; NV Remontées (Nendaz/Veysonnaz/Thyon) lifts not allowed (infosnow, robots). Swiss GTFS feed 20261205.
- Terrain (D): Alpe d'Huez IGN; Chamonix new combined `ign-swisstopo` (IGN returns coarse data across the Swiss border, labelled as 1 m); Verbier swissALTI3D; Grandvalira GLO-30 by default (`ideandorra-dtm5` wired but off: no licence); Bansko GLO-30.

## Owner questions (for the joint Check; each with a recommendation)
- **Q1 Andorra terrain licence:** Govern d'Andorra serves a 5 m DTM anonymously but publishes no licence. Recommend: owner emails cartografia@govern.ad (one line in `TERRAIN.md`); until then Grandvalira stays on GLO-30 "approximate".
- **Q2 Live status permissions:** Grandvalira (reuse prohibited), Alpe d'Huez (SATA, robots + legal notice), NV Remontées Mécaniques (Nendaz/Veysonnaz/Thyon). Recommend: ship without live status for these; owner may ask each operator for written permission later.
- **Q3 Missing hours:** Grandvalira per-lift last rides (Funicamp, gondolas), Alpe d'Huez lift hours. Recommend: ship with area-wide hours marked unconfirmed; owner may phone the operators.
- **Q4 Nightly prices (`tripPrice`):** no sourced nightly prices found for Grandvalira, Alpe d'Huez, Verbier. Recommend: owner picks figures from a hand Booking.com search, or keep the default with the unconfirmed marker.
- **Q5 Existing French areas near borders:** plain IGN gives coarse foreign data near a border (D). Paradiski, Tignes–Val d'Isère, Les 3 Vallées runs are all French, so likely no effect. Recommend: no change now; note only.

## Go-live list (owner confirms once, at the joint Check)
- none yet

## Next start prompt
(written at the end of Session 1)
