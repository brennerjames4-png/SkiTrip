# Area builder brief (card F), five more areas

Read first: `docs/five-more-areas/ski-app-five-more-areas.md` (sections 2, 7, 10 card F), `SESSION-STATE.md` ("Notes for the area builders"), `FOUNDATION.md`, `TERRAIN.md`, `SLF.md`. Template for a build from in-repo research: **`source/regions/ski-arlberg/`** (`region.json`, `build.json`, `patches.json`, `NOTES.md`, `STATUS.md`, `VERIFY.md`, `checks/skiday_lap.mjs`). Portes du Soleil (`source/regions/portes-du-soleil/`, `build.py`, `prep_research.py`) shows how to add area-local fixes without touching shared code. The pipeline is `source/pipeline/build_region.py <slug>`, `run_facts.py`, `slope_grid.py` (see their docstrings).

## Setup
- You work in your own worktree and branch (the Lead names them). Never `cd` to another worktree, never switch branches in a shared one, never stash.
- Python with rasterio: `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python` (rasterio 1.4.3, numpy, scipy). Use it for every pipeline script. `source/.cache/` is per worktree; DEM tiles and OSM answers download again (swissALTI3D, GLO-30, IGN, WorldCover are all reachable).
- Overpass: send a plain User-Agent (the pipeline does). overpass-api.de and maps.mail.ru answered on 6 Dec evening; they refuse hammering. One build at a time, cached, retry later. Do not run parallel Overpass queries.

## What to build (every section 2 box ticked or explained)
1. `region.json` (names, headline, placesText, `country`/`countries`, `tz`, `difficulty` + per sub-area override if mixed, `currency`, origin, bbox, hBase, season, season `areas`, `subAreas`, `weather` (10 points, `model`), `avalanche {source, regionIds}`, `live` if a parser is allowed, booking towns with descriptions and level split, `gpsExclude` if the box takes in unwanted terrain, `hidden: true` until the Lead flips it, `showUnconfirmed: true`). Check every key against `assemble.py` (`validate_multi`) and `FOUNDATION.md`.
2. `build.json` (grid step; village boxes; town labels; sub-area settings), `patches.json` (reversed lifts, removed/renamed runs), area-local `build.py` if the shared code gets something wrong for this area. **Shared code (`source/app/*`, `source/pipeline/*`, `db/*`) is not yours**: write the request in `STATUS.md` and tell the Lead. One exception for live status, below.
3. Fill research gaps from OSM and the DEM (lengths, drops, altitudes, OSM ids, match flags, null coordinates); every value you add carries `source`/`confirm`.
4. Run `build_region.py <slug>`; read the validation report; fix what it flags (lift directions, phantom runs, unmatched official runs, islands in the routing graph: walk and bus links).
5. `run_facts.py <slug>` and `slope_grid.py <slug>` (terrain source per `TERRAIN.md`; the `BEST` keys are the slugs).
6. Bus links with per-stop times and `lift_access` from `research/transport.json` into `roads.json` (as Arlberg did). Where times are unpublished, say so in `NOTES.md`.
7. **Live status** per the policy decision in `research/live_and_transport.md`. If allowed, write the adapter as a separate commit: a parser in `source/app/live_parsers.js`, an adapter in `source/app/status.js` (`LIVE_ADAPTERS`), a fixture and test under `tests/live/`, then `node db/sync_live_parsers.mjs` (must stay in sync). Additive only: do not edit another area's adapter. If not allowed, no adapter, and `NOTES.md` says why.
8. Seed SQL: `node db/gen_seed.mjs <slug> ...` as Arlberg did (`source/regions/<slug>/db/seed_*.sql`, made re-runnable). **Not applied.** The Lead runs `publish.py` (catalogue, `regions/`, `index.html`, region seeds) after merging; **do not commit `index.html`, `source/app/index.html`, `regions/`, `db/migrations/` or `version.json`** from your branch.
9. `checks/skiday_lap.mjs`, tests that apply (`node --test tests/**/*.test.mjs` same known 4 pg failures as `docs/five-more-areas/screens/BASELINE.md`), the area's `tests/areas` checks.
10. Screenshots at iPhone size with `source/pipeline/shot.py` (overview, run card, hut card, Day Planner, Advanced Plus brief) into `source/shots/<slug>/` (git-ignored); keep two or three small PNGs under `docs/five-more-areas/screens/<slug>/`.
11. `NOTES.md` (sources, decisions, section 2 checklist with evidence, gaps), `STATUS.md` (what is built, what is left, shared-code requests, owner questions). Do not write `VERIFY.md` (the Verifier does).

## Rules
- Facts only; every value has a source and a checked date; unconfirmed → `"confirm": true`. Never guess a number or time.
- No Google imagery, no copied map art; OSM/ODbL and DEM attribution in help text (swissALTI3D line in `TERRAIN.md`).
- No push, no merge to main, no Neon, no deploy, no outside contact, no spending. Commit to your own branch as you go (only your files, with the Co-Authored-By line).
- Stop at about 60 tool calls and write a short handback (done, left, paths) in `STATUS.md`; the Lead starts a fresh agent from it.
- Reports to the Lead: counts (runs, lifts, huts, spots, buses), gaps, shared-code requests, owner questions, file paths, the commit.
