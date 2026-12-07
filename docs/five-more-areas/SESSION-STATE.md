# Five more areas: session state

Plan: `docs/five-more-areas/ski-app-five-more-areas.md`. Research brief for E1–E6: `docs/five-more-areas/RESEARCH_BRIEF.md`.

## Current session
**Session 3 finished 7 Dec 2026** (Lead: Sonnet, high effort): Zermatt–Cervinia and Mayrhofen built, verified and merged into `release/five-more-areas` (both hidden, nothing live), plus a small shared-code branch (`five/shared-s3`). **Next: Session 4** (Sonnet, high): Gudauri; catalogue, trip finder and seed SQL for all five; rebase on main (incl. motion-wake if landed); `publish.py`. (Session 1: 6 Dec, Opus; Session 2: 7 Dec, Sonnet.)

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
| `area/ischgl-samnaun` | `.worktrees/area-ischgl-samnaun` | F: Ischgl–Samnaun (head `a8a17a5`, VERIFY.md `f3154d2`) | merged (`ba097ec`) |
| `area/paradiski` | `.worktrees/area-paradiski` | F: Paradiski (head `b238e27`, VERIFY.md `0ab2ee6`) | merged (`ed181ca`) |
| `five/shared-s3` | `.worktrees/five-shared-s3` | Opus: `train` lift type, same-name lift pairing, mid-season `closed`, CHF prefix, per-row `daily` label (`SHARED_S3.md`) | merged (3 merges, last `c2212e6`) |
| `area/zermatt-cervinia` | `.worktrees/area-zermatt-cervinia` | F: Zermatt–Cervinia (head `4569b7e`, VERIFY.md `ee9d5f6`) | merged (`bbe305a`) |
| `area/mayrhofen` | `.worktrees/area-mayrhofen` | F: Mayrhofen (head `111177c`, VERIFY.md `23ff3e3`) | merged (`6ff2c60`) |

## Session 1 results
- **Research (E1–E6, 30 agents):** all five areas, committed in `source/regions/<slug>/research/`. Counts: Ischgl–Samnaun 88 runs / 46 lifts / 17 huts / 35 spots; Paradiski 254 / 128 / 42 / 79; Zermatt–Cervinia 80 / 58 / 46 / 59; Mayrhofen 56 / 61 / 33 / 23; Gudauri 36 / 15 / 2 / 15.
- **Scout (B):** `SCOUT.md`.
- **Phase 0 (C):** `FOUNDATION.md`, `SLF.md`. SLF source (`https://aws.slf.ch/api/bulletin/caaml/v5/en/json`, CC BY 4.0, prose allowed), per-source region-id ownership (fail closed), AINEVA per region group (IT-23, IT-25), no silent `Europe/Rome`, `ch`/`ge` piste schemes + `subAreas[].difficulty` override + loud unknown scheme, area `currency` in the trip finder, region.json checks in `assemble.py`. Before/after screenshots identical.
- **Terrain (D):** `TERRAIN.md`. Paradiski IGN RGE ALTI; Ischgl–Samnaun and Zermatt–Cervinia swissALTI3D on the Swiss side, GLO-30 elsewhere (cross-border runs read wholly from GLO-30); Mayrhofen and Gudauri GLO-30 "approximate". Tirol DGM host still times out (Lead retried 6 Dec: no answer). Valle d'Aosta DTM needs SPID registration: not used.
- **QA (H):** `REGRESSION.md`: PASS. Tests same as baseline (165/169, the 4 DB-only failures); perf_verify 24 + same 2 known fails; screenshots 0.000% diff. perf_bench (iPhone, 4x throttle): Les 3 Vallées map ready 2662 ms, gesture 25.4 fps; Campiglio 2450 ms, 14.9 fps.

## Session 2 results (7 Dec 2026)
- **Ischgl–Samnaun** (`area/ischgl-samnaun`): 85 of 88 official runs matched (310 pieces), 41 of 46 lifts drawn (5 conveyors are OSM carpets, not drawn), 17 huts, 23 of 35 spots placed (12 not in OSM), 804 buildings, 1 bus link + 2 walk links. Run facts: 143 runs on swissALTI3D, 167 on GLO-30 (approximate). Ischgl↔Samnaun routing proven both ways (about 50 min). Live status from ischgl.com "Open facilities" every 10 min (adapter `ischgl`, API source `LIVE_SOURCES['ischgl-samnaun']`). Verifier (G): no blocking defect; D1 lift altitudes/times and D2 Musella lunch break fixed (the lunch break is a card note, see shared-code backlog). Open: Mathon practice lift G1 island (stop not confirmed), no village boxes for Compatsch, Laret, Mathon, run lengths not verifiable (operator publishes none).
- **Paradiski** (`area/paradiski`): 208 of 254 official runs matched (1137 pieces), 116 of 128 lifts drawn, 115 reachable both ways, 42 huts, 60 spots placed (19 without a position), 4214 buildings, 4 links. 50 m grid, 206,000 nodes (3V: 202,500), 2.7 MB. Les Arcs ↔ La Plagne over the Vanoise Express proven both ways. IGN RGE ALTI for every run. Live status once a day (after 09:45 Paris) by the trip API only, from the Lumiplay feed (La Plagne and, by id, Les Arcs lifts) and the lesarcs.com page (Les Arcs runs); the feed changed shape within hours on 6 Dec, the parser reads both shapes. Verifier (G): 9 defects, D1 (live parser vs new feed shape), D2–D6, D8 fixed; **D7 partly: only 21 of 114 official run lengths are within 5%** (OSM names only part of many runs: Laines 25 m of 3270 m); Millerette is a true OSM dead end. Open: 46 official runs and 12 lifts not drawn, 19 spots without a position, 9 run pieces drawn uphill, Les Arcs "open" value on lesarcs.com not yet seen.
- **QA (H):** Merge 2 (Ischgl) PASS; Merge 3 (Paradiski): see `REGRESSION.md`. perf_bench (iPhone, 4x throttle): Ischgl map ready 1925 ms, gesture 18.8 fps (3V 2754 ms, 25.3 fps). **Merge 3 (Paradiski): functional PASS, one performance miss.** Gesture 18.5–21.8 fps vs Les 3 Vallées 24.8–25.4 (three runs each, ranges do not overlap); map ready 2.4 s vs 2.75 s (better); ski ride 60 fps both; long tasks 0; triangles +5%. Not diagnosed: Ischgl (310 runs, a third of the triangles) also reads 18.7 fps, and the live Campiglio read 14.9 fps in Session 1, so the gesture figure does not follow data size (Paradiski's run/lift/hut/building counts are the same size as Les 3 Vallées). Plan section 8 says Paradiski no worse than 3V: carried to the Check as an open item (Q13).
- **Lead fixes after merging:** `foundation.test.mjs` live-areas test now covers the nine pre-existing areas only (the new ones use two-source configs by design); `node db/sync_conditions.mjs`, `sync_wx.mjs`, `sync_live_parsers.mjs` run after each merge (the two areas' live parsers/adapters combined by hand in `live_parsers.js`, `status.js`, `db/api/index.mjs`).
- **Builder budget lesson:** an area builder runs out at about 60 tool calls; each area took 2–3 rounds (build → app checks and screenshots → verifier fixes). Resume the same agent with a numbered list; keep the verifier fresh. Paradiski took about 215 tool calls in all.

## Session 3 results (7 Dec 2026)
- **Shared code (`five/shared-s3`, Opus, `SHARED_S3.md`):** lift type `train` end to end (`build.json` `trainWays` with OSM way ids, type code `t`, drawn along the track, "Rack railway" in cards, search, voice, Day Planner); official rows with one name now each get their own row (Paradiski's `Arpette` workaround is a no-op now; SkiWelt Sonnenlift 102 will lose Sonnenlift 12's hours on its next rebuild, correct but a change to a live area's files); mid-season lift closures (`closed: [{from,to,why,source}]` read by `liftOpen`, router and Day Planner); the trip finder's currency prefix fits CHF/₾; a per-row `daily: true` live flag ("live status checked once a day"). Old iPhone builds would draw a train as a chairlift: a release decision (`minApp`, see go-live).
- **Zermatt–Cervinia** (`area/zermatt-cervinia`): 74 of 83 official runs matched (445 pieces), 49 of 59 lifts drawn incl. the Gornergrat rack railway (39 OSM ways, 9292 m drawn vs 9339 official), 46 huts, 59 spots, 2736 buildings, 3 bus links (Elektrobus 571/572, both directions), 3 walk links. swissALTI3D 242 runs, GLO-30 203. Routing proven both ways on a day inside and outside the Glacier Ride II closure (Zermatt↔Cervinia 1 h 20 / 1 h 08, Valtournenche↔Cervinia ~53 min); the town-to-town route never uses Glacier Ride II, so the closure only changes routes that end at its stations (5 of 5 test trips detour inside it). Live status: cervinia.it every 10 min (Italian side), matterhornparadise.ch once a day by the API only (Zermatt side, `daily: true`), never via the cervinia.it copy of the Zermatt lifts. Verifier (G): no blocking defect; D1 Theodul Express not in OSM (not drawn), D2 altitudes flagged unconfirmed (46 of 49), D3 closure test added, D4–D7 fixed. Open: 10 official lifts and 9 runs not in OSM, Fluhalp and Plateau Rosa hours, Cervinia/Valtournenche buses unconfirmed, e-bus fare.
- **Mayrhofen** (`area/mayrhofen`): 54 of 56 official runs matched (294 pieces), 43 of 45 non-carpet lifts drawn (16 carpets skipped as in Ischgl–Samnaun), 33 huts, 32 spots (9 Tux-side lift-base spots flagged `q5`), 3 bus links (per-direction times in `tAB`/`tBA`) + 3 walk links, GLO-30 "approximate". Penken↔Ahorn 43 / 30 min; 88 of 88 village routes both ways. No live status (Q3). Ahorn avalanche id is `AT-07-23-01` (not `-02`): proven by polygon. Verifier (G): no blocking defect; Knorren 33/33b split, run-length table (only 1 of 24 compared runs within 5%: OSM names part of each run; cards say "about <measured>"), hours of Eggalm/Rastkogel/Finkenberger Almbahnen unpublished (confirm), camera fixed. Open: Rennstrecke Sun-Jet and Ahorn Skiweg not in OSM, which row 25 is red/blue, buses are the 2025/26 sheet only.
- **QA (H):** Merge 4 (Zermatt–Cervinia) PASS (Zermatt gesture 25.0–25.1 fps, map ready 2.4–2.5 s, 57% fewer triangles than 3V). Les 3 Vallées map-ready read 3.0 s on a busy machine against 2.74 s in Merge 3 (back to 2.66 s on a quiet machine: load, not code). Merge 5 (Mayrhofen) PASS: map ready 1.86 s, gesture 25.4 fps (3V 25.3), ski 60 fps; Paradiski gesture 18.7–21.9 still below 3V (Q13).
- **Builder budget lesson (again):** a builder ran about 60 calls in round 1, then 100–200 in rounds 2–3 (Zermatt used 201 calls in round 2); the verifier fixes took a third round each. Run the Mayrhofen builder in parallel with the Zermatt verifier: it worked (the Overpass cache was warm).

## Shared-code backlog (decided in Session 3, see below)
1. `pistes.py`: join OSM way chains of multi-section lifts (Ischgl's Silvrettabahn/Fimbabahn, Portes du Soleil's Dromonts: area-local `CHAIN` in each `build.py`); prefer an official `osm_id` over a name match; let `nameRuns` tell two official rows with the same name and number apart (Ischgl run 41); read `piste:type=connection` (`pistes.py:210`).
2. `build_region.py` (~line 190, `lifts_official.json` writer): look the official row up by name picks the first row for two lifts with one name (Paradiski "Arpette"); pair by osm_id or sub-area. Area-local workaround in Paradiski `build.py`.
3. `lift_hours()` / the app: no lunch breaks (two ranges on the same dates); a per-lift `breaks: [{from,to}]` would do it (Ischgl Musella P1/P2 show a card note).
4. `dayplan.js:63, 628–651`: loop cap and repeat penalty let one loop repeat 3–6 times (seen on Montchavin, Paradiski).
5. Review the hand edit `LIVE_SOURCES['ischgl-samnaun']` (+ `let ischglRuns`) in `db/api/index.mjs`, outside the sync markers.

### Backlog decision (Lead, Session 3, 7 Dec 2026)
- **Done now, by an Opus agent on `five/shared-s3`** (small, additive, existing areas byte-identical): lift type `train` end to end (Gornergrat rack railway: pipeline hook, app labels "rack railway"), and item 2 (pair official rows by osm_id, sub-area, altitude, then name: Mayrhofen has five duplicated lift names). Write-up: `SHARED_S3.md`.
- **Not done, why:** item 1 (chains, `piste:type=connection`): area-local `CHAIN` still works, neither new area needs more. Item 3 (lunch breaks): no break in Zermatt or Mayrhofen hours. Item 4 (`dayplan.js` loop repeats): a planner behaviour, not an area fault: carried to the Check. Item 5 (hand edit in `db/api/index.mjs`): the Zermatt adapter adds a second one, review both at the Check.
- Session 3 setup: live policy for Zermatt–Cervinia: Italian side (cervinia.it) every 10 min, Zermatt side (matterhornparadise.ch) once a day by the API only, never via the cervinia.it copy of Zermatt (Q2).
- **New requests from the builders, not done (for Session 4 or the Check):** (a) the app reads only `t` of a bus link: use `tAB`/`tBA` per direction (Zermatt, Mayrhofen); (b) the run model and `runLenInfo` key runs by name + number, so Knorren 33/33b and Mayrhofen's two rows numbered 25 share one length; (c) `places.links` can crash on a `lift_access` row with `stop: null` (Mayrhofen moved those to `lift_access_unpublished`); (d) `skiday.js` splits one gondola ride in three on the Cervinia side (counts 3 lifts instead of 2); (e) `regions.country` holds one code (CH) while the catalogue carries CH+IT; (f) item 4 above (Day Planner loop repeats) still open; (g) `pistes.build_lifts` should join two-section lifts by an `osm_id` list (Möslbahn: area-local `CHAIN`).
- `docs/five-more-areas/screens/BASELINE.md`: use `node --test $(find tests -name '*.test.mjs')`, because the `**` glob does not expand in zsh.

## Notes for the area builders (Session 2+)
- Tooling (Session 2): Python with rasterio + playwright is `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python` (built with `uv venv --python 3.13`; if the scratchpad was cleared, rebuild: `uv pip install rasterio==1.4.3 numpy scipy playwright==1.59.0`); Chromium is in `~/Library/Caches/ms-playwright`; three.js r128 at the main checkout `mobile/node_modules/three/build/three.min.js`. Overpass answered on 6–7 Dec with a plain User-Agent. `docs/five-more-areas/BUILDER_BRIEF.md` is the shared card F brief. Area branches commit only `source/regions/<slug>/` + tests: `index.html`, `regions/`, `db/migrations/`, `version.json` come from `publish.py` at the end (Session 4).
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
| H QA | Haiku / medium | done (after merges 1, 2, 3) |
| F Ischgl–Samnaun, F Paradiski | Sonnet / high | done (3 rounds each) |
| Shared-code engineer (`five/shared-s3`) | Opus / high | done (3 tasks, 3 merges) |
| F Zermatt–Cervinia, F Mayrhofen | Sonnet / high | done (3 rounds Zermatt, 2 rounds Mayrhofen) |
| G Zermatt–Cervinia, G Mayrhofen | Sonnet / medium | done (one pass each; fixes checked by the Lead from the data) |
| H Merge 4, Merge 5 | Haiku / medium | both PASS |
| G Ischgl–Samnaun, G Paradiski | Sonnet / medium | done (one pass each; fixes checked by the Lead from the data, not a second G pass) |

Escalated models: none.

## Done / left / blocked
- Done: Sessions 1, 2 and 3 in full (four areas built, verified, merged; H after each merge; shared-code branch merged).
- Left: Session 4 (Gudauri, catalogue/seeds/rebase/`publish.py`), Check.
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
| Q10 | Ischgl–Samnaun: Samnaun's 2026/27 bus timetable (951, ski bus 952) is unpublished; its own season page unreadable (joint dates used); Twinliner L1 renovation opening 26 Nov; Mathon practice lift stop | Leave unconfirmed, re-read after the winter PDF; owner may phone Samnaun tourist info +41 81 861 88 30 |
| Q11 | Paradiski: Vanoise Express 2026/27 hours, funicular Fri/Sat late departures, Glaciers 1 gondola ridden both ways | Leave unconfirmed (marked); re-read operator pages after opening day |
| Q12 | Paradiski: only 21 of 114 official run lengths agree within 5% with OSM (OSM names only part of many runs); cards show the measured OSM length | Accept for the release (cards say approximate length) or add a manual run-length pass after opening; not a blocker |
| Q14 | Zermatt trip price: no sourced nightly price in CHF; the default is 100 ± 30 CHF, too low for Zermatt | Owner gives a figure or accepts the default; else the builder in Session 4 looks for a sourced one |
| Q15 | Mayrhofen: which of the two rows numbered 25 is red and which blue (OSM and the map reading disagree); Harakiri length 2 km (operator page) vs 1200 m (lift list); Kinderland Horberg 107 vs 162 m | Leave marked `confirm`; owner can check the Mountopolis piste map |
| Q16 | Zermatt–Cervinia: the Cervinia/Valtournenche 2026/27 shuttle timetable and fare, the Zermatt e-bus fare, which Italian lifts open on 24 Oct, Fluhalp and Plateau Rosa hours (part of Q6) | Leave marked unconfirmed; re-read operator pages after opening day |
| Q13 | Performance: Paradiski (and Ischgl) gesture fps 18–22 vs Les 3 Vallées 25 under iPhone 4x throttle; plan section 8 wanted no worse than 3V | Release as is (faster to load, 60 fps on a ski ride, Campiglio live is slower at 14.9) or have the Check diagnose with a profile; owner's call |

## Go-live list (owner confirms once, at the Check)
1. Merge `release/five-more-areas` into main (after rebase on main incl. `local/motion-wake`, and a fresh `publish.py`), GitHub Pages deploy.
2. Trip API redeploy (new `slf` source, AINEVA IT-23, `sourceFor` change, synced from `db/sync_conditions.mjs`; plus, from Session 2, the Ischgl–Samnaun and Paradiski live sources and parsers in `db/api/index.mjs`, and the weather/avalanche copies). The nine live areas behave the same until then.
3. Neon: seed SQL for the five areas (area seeds `source/regions/<slug>/db/seed_*.sql` exist for Ischgl–Samnaun, Paradiski, Zermatt–Cervinia and Mayrhofen, not applied; region/catalogue seeds generated by `publish.py` in Session 4), applied by the owner. No schema migration needed for Phase 0.
4. iPhone build with version bump (currency and credit changes reach phones only with a new build; `docs/RELEASING.md`).
5. Live-status parsers for the new areas, per Q1–Q3, synced by `db/sync_live_parsers.mjs` (API redeploy). Built in Session 2: Ischgl–Samnaun (every 10 min), Paradiski (once a day: owner confirms policy Q1). Session 3: Zermatt–Cervinia (Italian side every 10 min, Zermatt side once a day by the API only: owner confirms Q2); Mayrhofen: none (Q3).
6. **iPhone build `minApp`:** an app built before the `train` lift type would draw Gornergrat as a chairlift: set `minApp` on Zermatt–Cervinia's region.json and raise the app build number in `assemble.py` and `areas.js` together at release (`docs/RELEASING.md`).
7. **SkiWelt:** its next rebuild gives Sonnenlift 102 its own row (no published hours) instead of Sonnenlift 12's: a correct fix that changes a live area's files; do not rebuild SkiWelt unless intended.
8. Outside contact, owner only: Q4 (Avalanche Georgia), Q7 (SLF list), any operator permissions from Q1–Q3.

## Next start prompt
Session 4 (Sonnet, high effort):
"[Start on Sonnet, high effort.] Continue the five-more-areas plan. Work in the worktree `/Users/jamesbrenner/building/skitrip planner/.worktrees/five-more-areas` (branch `release/five-more-areas`). Read docs/five-more-areas/ski-app-five-more-areas.md (sections 2, 6, 7, 10, 13, 14), docs/five-more-areas/SESSION-STATE.md (incl. 'Session 3 results', 'Shared-code backlog', 'Notes for the area builders', 'Go-live list'), docs/five-more-areas/BUILDER_BRIEF.md and docs/five-more-areas/SHARED_S3.md. You are Session 4. Confirm state and that you're on the model in section 14 (Sonnet, high), then do only Session 4's work: (1) build, verify and merge Gudauri (cards F, G, H; worktree `.worktrees/area-gudauri` on `area/gudauri` from the release branch; models and efforts from section 14; resume the same F agent for each round, fresh G, H after the merge): Georgia, `country: GE`, `difficulty: ge` (green/blue/red/black), `currency: GEL` with a sourced `tripPrice` (nightly price in GEL; the default 100 ± 30 is wrong), `tz: Asia/Tbilisi`, GLO-30 'approximate', no avalanche key (not rated, no off-piste content; Q4 is the owner's), weather per the Georgia note (Open-Meteo best_match falls back to global models), live status per research/live_and_transport.md (decide by the plan section 7 policy, written in NOTES.md), measure the real size from OSM (35/52/76 km conflict), Kobi/Kobi–Gudauri gondolas and the new Kikilo lifts, operator season 20 Dec 2026 to about 18 Apr 2027; use the train/`closed`/`daily`/same-name shared features only if needed; (2) for all five areas: catalogue entries, trip finder cards with level split and Booking.com/Airbnb links per main town, seed SQL for all five (`node db/gen_seed.mjs`, region/catalogue seeds by `publish.py`; none applied), country filter shows CH and GE; (3) rebase or merge `release/five-more-areas` onto main (origin/main `a23c18d` plus `local/motion-wake` if the owner has landed it: check `git log origin/main` and the owner's checkout, do not touch the owner's main checkout) and run `publish.py` fresh; re-run `node db/sync_conditions.mjs`, `sync_wx.mjs`, `sync_live_parsers.mjs`; (4) decide which of the new shared-code requests in 'Shared-code backlog' (bus `tAB`/`tBA`, run model key, `places.links` null stop, skiday split) are small and needed, and do them through an Opus agent on a `five/shared-s4` branch only if shared code must change. Nothing live (no push, merge to main, Pages, Neon, API deploy, outside contact): add each to the go-live list. Finish with the session switch (commit, update SESSION-STATE, 3–5 line owner update, start the Check session if the environment allows (Opus, medium, section 13), else write its start prompt)."
