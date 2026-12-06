# Five more areas: session state

Plan: `docs/five-more-areas/ski-app-five-more-areas.md`. Research brief for E1–E6: `docs/five-more-areas/RESEARCH_BRIEF.md`.

## Current session
**Session 1 finished 6 Dec 2026** (Lead: Opus, high effort). **Next: Session 2** (Sonnet, high): build Ischgl–Samnaun and Paradiski.

## Real state vs plan section 3 (checked 6 Dec 2026)
- origin/main = `a23c18d`, same as the plan.
- `local/motion-wake` = 2 commits on top of `a23c18d` (`647356e`, `7d0397f`), not pushed. As the plan expected.
- **No `CLAUDE.md` in the repo** (the plan's section 7 points to one). Standing rules taken from the plan and the earlier phase docs instead.
- Owner's main checkout is still at `ff79c91` with uncommitted edits. Left alone; work happens in `.worktrees/five-more-areas`.
- Section 3 said "no Swiss source": now added (`slf`). It also said AINEVA covers only Lombardia: now IT-23 Valle d'Aosta too (AINEVA's own albina feed publishes it, CC BY 4.0).
- Scout's "one tz per area blocks Zermatt–Cervinia" is not a blocker: Zurich, Rome and Vienna share offset and EU DST dates.

## Slugs
`ischgl-samnaun`, `paradiski`, `zermatt-cervinia`, `mayrhofen`, `gudauri`.

## Branches and worktrees
| Branch | Worktree | What | State |
|---|---|---|---|
| `release/five-more-areas` | `.worktrees/five-more-areas` | everything lands here | HEAD = merge of foundation + pipeline + all research; local only |
| `five/foundation` | `.worktrees/five-foundation` | C: Phase 0 (squashed to `e4b7235`, without 35 `_site` page copies the screenshot tool left) | merged |
| `five/foundation-orig` | – | C's original 4 commits, kept for reference | can be deleted |
| `five/pipeline` | `.worktrees/five-pipeline` | D: terrain test + swissALTI3D | merged (`a2ee1ec`) |

## Session 1 results
- **Research (E1–E6, 30 agents):** all five areas, committed in `source/regions/<slug>/research/`. Counts: Ischgl–Samnaun 88 runs / 46 lifts / 17 huts / 35 spots; Paradiski 254 / 128 / 42 / 79; Zermatt–Cervinia 80 / 58 / 46 / 59; Mayrhofen 56 / 61 / 33 / 23; Gudauri 36 / 15 / 2 / 15.
- **Scout (B):** `SCOUT.md`.
- **Phase 0 (C):** `FOUNDATION.md`, `SLF.md`. SLF source (`https://aws.slf.ch/api/bulletin/caaml/v5/en/json`, CC BY 4.0, prose allowed), per-source region-id ownership (fail closed), AINEVA per region group (IT-23, IT-25), no silent `Europe/Rome`, `ch`/`ge` piste schemes + `subAreas[].difficulty` override + loud unknown scheme, area `currency` in the trip finder, region.json checks in `assemble.py`. Before/after screenshots identical.
- **Terrain (D):** `TERRAIN.md`. Paradiski IGN RGE ALTI; Ischgl–Samnaun and Zermatt–Cervinia swissALTI3D on the Swiss side, GLO-30 elsewhere (cross-border runs read wholly from GLO-30); Mayrhofen and Gudauri GLO-30 "approximate". Tirol DGM host still times out (Lead retried 6 Dec: no answer). Valle d'Aosta DTM needs SPID registration: not used.
- **QA (H):** `REGRESSION.md`: PASS. Tests same as baseline (165/169, the 4 DB-only failures); perf_verify 24 + same 2 known fails; screenshots 0.000% diff. perf_bench (iPhone, 4x throttle): Les 3 Vallées map ready 2662 ms, gesture 25.4 fps; Campiglio 2450 ms, 14.9 fps.

## Notes for the area builders (Session 2+)
- Research gaps the build fills itself: run/lift lengths, drops and altitudes (DEM + OSM), OSM match flags (no researcher finished the OpenSkiMap comparison), spot and hut coordinates that are null (OSM), weather-point positions marked `confirm` (snap to OSM lift stations).
- **Overpass:** overpass-api.de refused this machine late on 6 Dec after ~30 agents used it (406 without a User-Agent; later 502 / connection refused). Send a plain client User-Agent and `Accept: */*`; retry later. Don't hammer it from parallel agents.
- Duplicate lift names: Paradiski "Arpette" (Plagne Bellecôte and Arc 1600): key by sub-area.
- Avalanche setup suggestions are in `FOUNDATION.md`. Region ids from research: Ischgl `AT-07-12`, `AT-07-13` + SLF `CH-7121`; Zermatt SLF `CH-4222` + Cervinia `IT-23-AO-20`, Valtournenche `IT-23-AO-24` (`IT-23-AO-05` lower valley); Mayrhofen `AT-07-15`/`AT-07-16`, Ahorn `AT-07-23-02` (confirm by polygon); Paradiski meteofrance `FR-06`, `FR-10` (maybe `FR-05`); Gudauri none (not rated).
- Gudauri needs a sourced nightly price in GEL (`tripPrice`), else the default 100 ± 30 GEL is wrong.
- Ischgl–Samnaun prices are EUR on both sides; Zermatt CHF; Paradiski and Mayrhofen EUR; Gudauri GEL.
- Weather in Georgia: Open-Meteo `best_match` falls back to global models only (ICON, GFS, ECMWF IFS).
- Agents may use the Claude Browser pane; prefer fetch tools so the owner's pane is left alone.

## Agents
| Agent | Model / effort | State |
|---|---|---|
| B Scout | Haiku / medium | done |
| C Foundation | Opus / high | done |
| D Pipeline & terrain | Sonnet / high | done |
| E1–E6 × 5 areas | Sonnet / medium | done |
| H QA | Haiku / medium | done (after merge 1) |

Escalated models: none.

## Done / left / blocked
- Done: Session 1 in full (research for all five, Scout, Phase 0, terrain, merged, H PASS).
- Left: Sessions 2–4 (builds, verifiers, seeds, rebase), Check.
- Blocked: nothing.

## Decisions (Lead, Session 1)
- Research shapes follow `source/regions/ski-arlberg/research/` (researched in-repo), not the converted Portes du Soleil packs.
- Agents never commit in the shared release worktree; the Lead commits their files.
- Screenshot `_site/` page copies are not committed (`.gitignore`); PNGs only.
- `_stub` stays AT / Vienna / `at` (its real values; changing it would change an existing area's files).
- No Neon migration for `countries`: `country` keeps the main code, `countries` travels in `region_json`.

## Owner questions (for the Check; each with a recommendation)
| # | Question | Recommendation |
|---|---|---|
| Q1 | Paradiski live status: the Lumiplay feed (same system as Les 3 Vallées) and lesarcs.com; both tourist offices' terms restrict reuse without written permission | Once a day, as Les 3 Vallées, or ask La Plagne / Les Arcs tourist offices for permission |
| Q2 | Zermatt live status: matterhornparadise.ch terms forbid public/commercial use without consent; cervinia.it (no restriction found) also lists the Zermatt lifts | Cervinia side every 10 min from cervinia.it; Zermatt lifts once a day from Zermatt's own page, or ask Zermatt Bergbahnen. Don't use the cervinia.it copy of Zermatt to get around Zermatt's terms |
| Q3 | Mayrhofen live status: the lift data comes from `/graphql`, which robots.txt disallows | No live status; timetable hours + link. Ask Mayrhofner Bergbahnen for a feed if wanted |
| Q4 | Gudauri avalanche: Avalanche Georgia (NGO, avalanche.ge) publishes a rated daily CAAMLv6 bulletin for Gudauri, "free to use", but asks to be contacted before use in a product; endpoint and region id not published | Owner emails them; until then Gudauri is "not rated", no off-piste content |
| Q5 | Mayrhofen scope: the Rastkogel/Eggalm bases (Lanersbach, Vorderlanersbach on the Tux side): add their town spots? | Yes for the lift bases only; Hintertux glacier stays out |
| Q6 | Facts only the operators can settle: Vanoise Express 2026/27 hours, Arc-en-Ciel funicular season, Samnaun winter buses, Mayrhofen per-lift hours (~50 lifts), Cervinia shuttle timetable, Gudauri lift list (15 vs 21), Zermatt e-bus fare | Leave marked unconfirmed; re-read operator pages after opening day |
| Q7 | Join SLF's API-change mailing list (data@slf.ch) | Yes, owner signs up (it's contacting SLF) |
| Q8 | Valle d'Aosta terrain: a SPID login could download the regional DTM once for Cervinia | Not worth it now; GLO-30 is fine for the Italian side |
| Q9 | Tirol DGM (Ischgl, Mayrhofen) never answers from this network | Retry from another network at the Check; else keep GLO-30 "approximate" |

## Go-live list (owner confirms once, at the Check)
1. Merge `release/five-more-areas` into main (after rebase on main incl. `local/motion-wake`, and a fresh `publish.py`), GitHub Pages deploy.
2. Trip API redeploy (new `slf` source, AINEVA IT-23, `sourceFor` change, synced from `db/sync_conditions.mjs`). The nine live areas behave the same until then.
3. Neon: seed SQL for the five areas (generated in Session 4 by `db/gen_regions.mjs`), applied by the owner. No schema migration needed for Phase 0.
4. iPhone build with version bump (currency and credit changes reach phones only with a new build; `docs/RELEASING.md`).
5. Live-status parsers for the new areas, per Q1–Q3, synced by `db/sync_live_parsers.mjs` (API redeploy).
6. Outside contact, owner only: Q4 (Avalanche Georgia), Q7 (SLF list), any operator permissions from Q1–Q3.

## Next start prompt
Session 2 (Sonnet, high effort):
"[Start on Sonnet, high effort.] Continue the five-more-areas plan. Read docs/five-more-areas/ski-app-five-more-areas.md and docs/five-more-areas/SESSION-STATE.md (worktree `.worktrees/five-more-areas`, branch `release/five-more-areas`). You are Session 2. Confirm state and that you're on the model in section 14, do only Session 2's work (build, verify and merge Ischgl–Samnaun, then Paradiski), finish with the session switch."
