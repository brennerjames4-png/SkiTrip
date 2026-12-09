# West areas: handback (France, Switzerland, Andorra, Bulgaria)

Plan: `ski-app-areas-france-switzerland-andorra-bulgaria.md`. Live state, branches and every owner question with its recommendation: `SESSION-STATE.md` (this file summarises it). Written at the end of Session 4 (8 Dec 2026). The joint Check adds its results at the bottom.

**State: five areas built, verified, merged into `release/areas-west`, all hidden. Nothing pushed, published, applied to Neon or merged to main.**

## 1. What was done

| Session | Work | Where it landed |
|---|---|---|
| 1 (Opus) | 30 research cards (5 areas x 6), Scout, Phase 0 (`ad` and `bg` schemes, Andorra and Bulgaria avalanche decisions, currency and time zones, guards in `places.py` and `build_region.py`), terrain test | `west/shared` (`1a9651d`, `9464ae7`) + `west/pipeline` (`92d5205`), merged into `release/areas-west` after QA |
| 2 | Grandvalira, Alpe d'Huez | merges `b18aad7`, `8559c9f` |
| 3 | Verbier 4 Vallées (+ live adapter), Chamonix | adapter `c0c55b4` on `west/shared` (merged `d459608`); merges `c937937`, `77170ec` |
| 4 | Bansko; `bookingTowns`, `tripPrice`, seeds checked for all five; this handback | merge `a438f1d` |

Each area went builder (Sonnet high, 2 to 4 rounds) → fresh Verifier (Sonnet medium, PASS with fixes) → fixes → Lead checks the data → merge `--no-ff` → QA (Haiku medium, appended to `REGRESSION.md`, all PASS).

| Area | Run pieces | Lifts drawn | Huts / spots placed | Scheme, currency | Terrain | Avalanche | Live status | Bus / train links |
|---|---|---|---|---|---|---|---|---|
| Grandvalira | 274 (123 of 142 official runs) | 63 of 74 | 17 of 37 / 34 of 75 | `ad`, EUR | GLO-30 approximate | not rated | none | national L3 (6 links, borrowed times, `confirm`) + free bus (13 suspended links) |
| Alpe d'Huez | 378 (92 of 92 labels) | 56 of 69 | 17 of 23 / 20 of 46 | `fr`, EUR | IGN RGE ALTI | Météo-France `FR-12` | none | 5 Résalp lines + 5 `lift_access` |
| Verbier 4 Vallées | 461 (78 of 107) | 60 of 68 | 35 of 38 / 24 of 33 | `ch`, CHF | swissALTI3D | SLF `CH-4115`, `CH-4122`, `CH-4113` | every 10 min, Téléverbier SA (adapter + 4 tests) | 2 bus links + 9 `lift_access` |
| Chamonix | 257 (127 names) | 61 of 62 | 23 / 22 | `fr`, EUR | IGN + swissALTI3D | Météo-France `FR-03` | none (CMB legal notice) | 23 bus + 5 walk links; Montenvers `train` |
| Bansko | 47 pieces / 19 names (19 of 21 official) | 19 (14 official + 4 OSM-only beginner + gondola in two sections) | 6 of 12 / 20 of 40 | `bg`, EUR | GLO-30 approximate | not rated | none (policy) | none (no public bus) |

Every area has `NOTES.md`, `STATUS.md`, `VERIFY.md`, a re-runnable seed (`source/regions/<slug>/db/seed_*.sql`: regions, region_areas and places each `on conflict ... do update`; regenerated on 8 Dec with each area's `mk_seed.py` / `make_seed.py` and byte-identical to what is committed), `bookingTowns` (Booking.com and Airbnb queries, level split from the map, plain descriptions) and a `tripPrice` marked `confirm`, and iPhone-sized screenshots in `docs/areas-west/screens/<slug>/`.

Phase 0 effect on existing areas: none (their files are byte-identical; Campiglio and Les 3 Vallées screenshots 0.000% diff at every merge).

## 2. What is left, and why

- **Bansko:** no avalanche bulletin (the volunteer bulletin at avalanche.bg returned 403 and has no feed), no live status (operator terms silent, HTML only), no bus data, 6 of 12 huts and 20 of 40 spots have no OSM position, GLO-30 terrain. Lift hours for the gondola's last ride and the ski roads are unpublished.
- **Grandvalira:** GLO-30 until the Andorra 5 m DTM licence is clear (Q1); not rated (Q3); no live status; L3 bus times borrowed (Q8).
- **Alpe d'Huez, Chamonix, Grandvalira, Bansko:** no live status (refused or silent terms). Verbier only.
- **Generated files** are rebuilt at the joint Check, never by hand: `node db/sync_wx.mjs`, `sync_conditions.mjs`, `sync_live_parsers.mjs` (QA confirmed these clear the stale-copy test failures; 4 DB-only `pg` failures remain as before).
- **`app.check` re-run:** `tests/areas/app.check.mjs` passed at Merge 5 but timed out on `page.goto` at Merge 6 and again when the Lead re-ran it on fresh ports (different step each time; it also fails on the Merge 5 scratch copy and without Bansko), while the Mac's network daemons were spinning. Treated as the machine, not the merge; the joint Check re-runs it on a quiet Mac. All other Merge 6 checks pass.
- **Not run by design:** `perf_bench` (needs a quiet Mac, joint Check), `publish.py`, catalogue seed migration, iOS build, offline `sw.js`.
- **Shared-code requests** (none blocking): list in `SESSION-STATE.md`, including the `LIVE_SOURCES` entry for `verbier4vallees` in `db/api/index.mjs` (needed before the trip API redeploy), `places.ride()` absolute time difference, `pistes.py` joins for reversed sections and member ways without `piste:type`, a pass-note field on run cards, the town link joining an island lift, Montenvers top to Mer de Glace top in the planner.
- **~40 prunable worktrees** from earlier phases and the area worktrees of both plans are still on the Mac. Leave them until the owner says.

## 3. Decisions made, and what the owner must confirm

Full list (Q1 to Q23) is in `SESSION-STATE.md` with a recommendation each. The ones that change what a user sees:

| # | Question | Recommendation |
|---|---|---|
| Q1, Q3 | Andorra terrain licence; Andorra avalanche | Owner emails cartografia@govern.ad; ship Grandvalira approximate and not rated until answered |
| Q2, Q10 | Live-status permission: Grandvalira, Alpe d'Huez (SATA), Chamonix (CMB), NV Remontées Mécaniques (3 lifts), Bansko (Yulen) | Ship without; owner may ask each operator for written permission later |
| Q4, Q12 | Missing hours (Grandvalira, Alpe d'Huez, Bansko, Verbier Muraz/La Meina/La Combyre; Savoleyres close date) | Ship with `confirm`; owner phones the operators before go-live |
| Q5, Q13, Q15 | Nightly prices (`tripPrice`) for all five | Owner picks a figure from a hand Booking.com search; until then they show as unconfirmed (Bansko EUR 45 +- 20 is the weakest: GBP averages with an approximate rate) |
| Q8, Q11, Q17 | Bus times (Grandvalira L3 borrowed; Verbier shuttle; Chamonix 2025/26 until the 2026/27 guide) | Keep `confirm`; re-check at go-live |
| Q7, Q14 | Chamonix scope: Les Houches side only, Saint-Gervais and Megève out | Keep; add later with Megève if wanted |
| Q9 | Sarenne measures 8.4 km / 1,638 m on OSM vs 16 km officially | Ship as measured with the data note |
| Q16, Q17 | Chamonix Plan Joran top; Grands Montets gondola opening (5 Dec / Christmas / 19 Dec by source, drawn closed 5-18 Dec) | Ship with `confirm`; re-check the operator page at go-live |
| Bansko | Season start shown 1 Dec (operator price page) with the 19 Dec official launch noted; Tsarna Mogila (lift 14) drawn closed all season `confirm`; the two ski roads drawn blue (orange on the official map); Ski road 1 drawn from Shiligarnika (7.9 km vs 16 km old catalogue); 4 huts placed at the lift station, `confirm`; no live status until the owner asks Yulen | Ship as built; owner confirms the season date and Tsarna Mogila with the operator |

Go-live list (once, at the joint Check): see `SESSION-STATE.md` "Go-live list".

## 4. Where the real state differed from the plan's section 3

- `origin/main` had moved to `8cfa4d4` (PR #28 took in the five-more-areas work), so `release/areas-west` was branched from main, not from the release branch.
- Section 3's "built for one case" table was partly stale: the `ch`/`ge` schemes, `slf`, currency and per-id avalanche ownership were already in main (`SCOUT.md`).
- Overpass was unavailable from the evening of 7 Dec to about 07:15 on 8 Dec (502/504); builders waited 10 minutes between tries and did other work meanwhile. Bansko's build ran after it recovered.
- The owner's main checkout is still at `ff79c91` with uncommitted edits and was not touched. The sister plan's worktree was not touched.

## 5. Performance: Verbier vs Les 3 Vallées and Paradiski

Not measured in work sessions (two sessions share the Mac). File sizes vs Paradiski: Verbier's `data.json` 170 KB vs 383, `hm.txt` 406 vs 549, `run_facts.json` 134 vs 319, `slope.json` 306 vs 445; only `osm_towns.json` is larger (1.06 MB vs 0.84 MB, nine villages). Chamonix has the same pattern (`osm_towns.json` 1.09 MB; `data.json` 119 KB, `hm.txt` 450 KB, `slope.json` 267 KB). Grandvalira, Alpe d'Huez and Bansko are smaller than Paradiski on every file (Bansko: 27 KB `data.json`, 429 KB `osm_towns.json`). The joint Check runs `perf_bench` on a quiet Mac for Verbier and Alpe d'Huez against Les 3 Vallées and Paradiski.

## 6. Joint Check results

Joint Check, 09/12/2026 (Opus, medium), branch `release/ten-more-areas` (local, nothing live). Full report and the one
combined go-live list: `docs/ten-more-areas/JOINT-CHECK.md`.
- Both release branches merged onto origin/main `97fd321` (main had moved: five-more-areas go-live); 5 additive conflicts
  resolved by hand (live_parsers.js, status.js, terrain_src.py, runfacts test, fixtures README).
- Trip API `LIVE_SOURCES` entries for Obertauern, Kitzbühel, Sölden, Cortina and Verbier (code only); three syncs re-run,
  all `--check` pass.
- App feature level 5; `minApp: 5` on Obertauern, Kitzbühel, Zell am See–Kaprun, Cortina (new at-05 / IT-34 sources).
- Release 2.2 build 5 prepared (version.json, CHANGELOG, publish.py: ten hidden catalogue rows, 009 seed, built page).
- Tests 288 / 283 pass / 4 known `pg` / 1 skipped; app.check all passed; perf_verify 24 PASS + 2 known; screenshots
  Campiglio and Les 3 Vallées 0.000%; perf_bench Verbier 22 fps gesture / 2.3 s load, Alpe d'Huez 25.2 / 1.7 s vs
  Les 3 Vallées 26.5 / 2.8 s and Paradiski 18.7 / 2.5 s; iOS Release device build succeeded (2.2, 5).
- Waiting for the owner to confirm the go-live list.
