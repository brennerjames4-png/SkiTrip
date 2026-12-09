# Austria–Italy areas: session state

Plan: `docs/areas-austria-italy/ski-app-areas-austria-italy.md`. Research brief for E1–E6: `docs/areas-austria-italy/RESEARCH_BRIEF.md`.
Sister plan (same Mac, same time): `docs/areas-west/` in `.worktrees/areas-west`, branches `release/areas-west`, `west/shared`. Never touch them.

## Current session
**Joint Check done 09/12/2026** on `release/ten-more-areas` (`.worktrees/ten-more-areas`, local): both plans merged, published hidden, all checks passed (`docs/ten-more-areas/JOINT-CHECK.md`). **Waiting for the owner to confirm the go-live list.** Nothing is live.

**Session 4 finished 8 Dec 2026** (Lead: Sonnet 5.5, high effort, as section 14): Cortina d'Ampezzo (`cortina-dampezzo`, live adapter as code only) built (F, 3 rounds), verified (Verifier G: PASS with defects, no blockers, D1–D3, D5–D10 fixed), merged into `release/areas-austria-italy`, hidden, nothing live; QA H Merge 6 (`REGRESSION.md`). Readiness of all five areas checked; handback written: `ski-app-areas-austria-italy-handback.md`.

**Ready for joint Check.** The joint Check starts only when the West plan's `docs/areas-west/SESSION-STATE.md` also says "Ready for joint Check" (it was at "Session 3 next" on 8 Dec). Whoever finishes second starts it. (Session 1: 7 Dec, Opus; Session 2: Obertauern, Kitzbühel; Session 3: Sölden, Zell am See–Kaprun.)

## Real state vs plan section 3 (checked 7 Dec 2026)
- **origin/main moved to `8cfa4d4`** ("Merge pull request #28 from release/five-more-areas"): main holds the whole five-more-areas run (`1052435`, Release 2.1 build 4, motion-wake merged). So, per sections 3/9, this plan branches from **main**. The joint Check needs no five-more-areas rebase.
- Sister plan: no `release/areas-west` branch existed when this session started.
- Owner's main checkout still at `ff79c91` with uncommitted edits: left alone.
- The Python venv from five-more-areas still exists: `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python` (rasterio, numpy, scipy, playwright). Use it read-only.
- **Section 3/4 said Cortina was likely "not rated": wrong.** AINEVA's albina feed publishes Veneto (`IT-34`, ARPAV, CC BY 4.0); wired as a third AINEVA group. Cortina = `IT-34-BL-02` (Ampezzo – Cadore) by approximate points; one Cristallo point in `IT-34-BL-03`.
- **Salzburg (`at-05`) is CC BY 4.0** (imprint of lawine.salzburg.at), so prose is shown (unlike `at-08`). Endpoint `https://static.at-05.lawinen-warnung.eu/bulletins/latest/AT-05_en_CAAMLv6.json` (the URL without `at-05.` redirects to Vorarlberg's host).
- **Terrain is better than planned:** the Austria-wide BEV ALS-DGM 1 m (CC BY 4.0) answers by HTTP range requests, so all four Austrian areas use it (`bev-als-dtm`). Land Salzburg/Tirol hosts not needed (Tirol timed out again). Cortina: GLO-30 "approximate" (Veneto services time out or give images only).
- Scout: section 3's four rows all confirmed (`SCOUT.md`); `places.py:132` and `build_region.py:228-233` guards still needed only if an area hits them.

## Slugs
`obertauern`, `kitzbuehel`, `soelden`, `zell-am-see-kaprun`, `cortina-dampezzo`.

## Branches and worktrees
| Branch | Worktree | What | State |
|---|---|---|---|
| `release/areas-austria-italy` | `.worktrees/areas-austria-italy` | everything lands here | local only; Phase 0 + terrain merged (`e09ac51`); research for all five committed |
| `aust/shared` | `.worktrees/aust-shared` | C: Phase 0 (`cac2f67`, `1b97aa3`), D merged in (`0824646`), H report (`641a329`) | merged into release (`e09ac51`) |
| `aust/terrain` | `.worktrees/aust-terrain` | D: BEV terrain (`69559b8`) | merged via `aust/shared` |
| `area/obertauern` | `.worktrees/area-obertauern` | F: Obertauern (`b5b219e`), G report `699a7b8` | merged (`8731911`) |
| `aust/shared` (adapters) | `.worktrees/aust-shared` | live adapters: Obertauern `cb96193`, Kitzbühel `9791542` | both merged into release by commit (`0c0679a`, `9c49c31`); branch otherwise untouched |
| `area/kitzbuehel` | `.worktrees/area-kitzbuehel` | F: Kitzbühel (`fb963f1`), G report `37d0e52` | merged (`bf4ee78`) |
| `area/soelden` | `.worktrees/area-soelden` | F: Sölden (round 3 `5d201c0`), G report `8c0e7b8` | merged (`7f3fd4d`) |
| `aust/shared` (adapter) | `.worktrees/aust-shared` | live adapter Sölden `2ca1317` | merged into release by commit (`2330dbe`); branch otherwise untouched |
| `area/zell-am-see-kaprun` | `.worktrees/area-zell-am-see-kaprun` | F: Zell–Kaprun (round 3 `c3e1d40`), G report `df3db4f` | merged (`8f15d3f`) |
| `area/cortina-dampezzo` | `.worktrees/area-cortina-dampezzo` | F: Cortina (round 3 `88d966e`), G report `75ef1af` | merged (`d96f154`) |
| `aust/shared` (adapter + guard) | `.worktrees/aust-shared` | live adapter Cortina `826f9c4` (odhdss, reusable by region id); guard `2bcfc7e` (odhdss only with the area's own `regionIds`: Sella Ronda would otherwise read Cortina's region 1) | merged into release (`fccf055`, then guard commit) |

## Session 1 results
- **Scout (B, Haiku):** `SCOUT.md`. New: `sync_conditions.mjs:16` silently drops an area without `weather.points`; AT/IT map OSM `novice` to blue (`pistes.py:24`, `:141`) — check one green run before building; `tests/conditions/foundation.test.mjs` now has an `AUST_IT` list (C added it) so builders don't edit it.
- **Phase 0 (C, Opus):** `AT05.md`. `at-05` source (owns `AT-05-` only, fail closed), AINEVA IT-34 group with ARPAV issuer/credit, `db/api/index.mjs` re-synced. 9 new tests (real 7 Dec fixtures; mixed Euregio + at-05 KitzSki case: highest danger across both, both credits; Salzburg feed down → no off-piste content). Tests 195/190 → 204/199 (same 4 DB-only `pg` failures, 1 skipped). Screenshots: overviews 0.000%, moving-object scenes 0.001–0.003% (known noise).
- **Terrain (D, Sonnet):** `TERRAIN.md`. `BevAlsDtm` in `terrain_src.py`, `BEST` for the four Austrian slugs; BEV − GLO-30 means −0.2 to −12.8 m (canopy). Livigno run facts reproduce exactly. Existing Austrian areas not switched to BEV (would change live areas' files).
- **QA (H, Haiku) Merge 1:** `REGRESSION.md`: PASS (tests as above, syncs `--check` 0, perf_verify 24 + same 2 known FAIL, screenshots 0.000%).
- **Research (E1–E6, 30 agents, Sonnet/medium):** committed in `source/regions/<slug>/research/`.
  | Area | Runs | Lifts | Huts | Spots | Live | Buses | Avalanche (proven by polygon) | tripPrice (confirm) |
  |---|---|---|---|---|---|---|---|---|
  | Obertauern | 78 (read from the 2026/27 panorama PDF, all `confirm`; numbered by lift + letter, no names) | 26 (official numbers 01–26; altitudes from skiresort.com) | 21 | 32 | obertauern.com HTML table, every 10 min (`open_with_caution`) | Postbus 280 (36 stops, per-stop times), free Village Shuttle | `AT-05-04` (9 lift points; Gamsleiten 2 top 0.23 km from `AT-05-02`) | 140 ± 40 EUR |
  | Kitzbühel | 108 (kitzbuehel.com list + 2026/27 plan PDF; Streif race course 3312 m / 860 m) | 57 (+ Panoramabahn, 3S) | 45 | 39 | kitzski.at keyless JSON (`FacilityApi/ListFacilities`, codes A1–H12), every 10 min (`open_with_caution`, internal endpoint) | 4010, 4004 (stop order only; 2026/27 times not found) | `AT-07-17-02` (core) + **`AT-05-15`** (Pass Thurn, Resterhöhe, Resterkogel, Panoramabahn II: real OSM lift endpoints) + `AT-07-18` Horn (approx.); C's approximate points said `AT-05-11`: builder proves with real coordinates | 150 ± 50 EUR |
  | Sölden | 58 (oetztal.at list; World Cup slope 1198 m / 370 m) | 31 (matches operator) | 21 (no coordinates) | 39 | soelden.com status page, JSON embedded in HTML, all 31 lifts + 59 slopes with per-lift hours and the operator's sub-areas; every 10 min allowed (page updates daily from 08:00) | line 60 + Dorfbus 52–57 (per-stop times) | `AT-07-20` (all 66 lift endpoints) | 170 ± 60 EUR |
  | Zell am See–Kaprun | 78 (Schmitten 45, Kitzsteinhorn 27, Maiskogel 5, Lechnerberg 1) | 51 (Schmitten 27 incl. Kapellenbahn no. 17; Kitzsteinhorn 18; Maiskogel 4; Lechnerberg 2) | 39 (no coordinates) | 23 (no coordinates) | **none**: both operators' imprints bar database storage/reuse; Kitzsteinhorn status is a winter.intermaps.com iframe (robots) | 660 (Zell ↔ Kaprun ↔ Kitzsteinhorn, 23 min to Kaprun), K, D, 71, Schüttdorf shuttle | `AT-05-10` (Kitzsteinhorn, Kaprun), `AT-05-14` (Schmittenhöhe, Zell): approximate points only | 155 ± 40 EUR |
  | Cortina | 63 (Cortina Marketing ski map; Olimpia delle Tofane 2560 m / 760 m, `confirm`) | 34 (Open Data Hub, **CC0**, skiarea 1, ids `1_xxx`) | 32 | 34 | Open Data Hub DSS (`odhdss`, same as Sella Ronda, CC0): 26 in-scope lifts + slopes, every 10 min server-side, cached | Dolomiti Bus S31–S34, S37, S38 (5 Dec – 29 Mar, free with ski pass); sectors linked by bus only; Lagazuoi→Armentarola return by paid taxi | `IT-34-BL-02` (all in-scope points; Averau/Falzarego 0.03 km from `-01`, Cristallo 0.96 km from `-03`) | 249 ± 60 EUR (Christmas-week sample: overstates) |

## Session 2 results (7 Dec 2026)
Brief for builders: `BUILDER_BRIEF.md` (this plan's overrides; reuse for Sessions 3–4). Order used: F round 1 (~65–90 calls) → round 2 (screenshots, route checks, tests) → G → round 3 fixes → Lead check → merge → H. Kitzbühel's builder ran in parallel with Obertauern's round 2/verifier (Overpass cache warm: fine). Builders needed 3 rounds each (Obertauern 67+128+20 calls, Kitzbühel 90+179+23).
| Area | Built | Size / routing | Avalanche (proved with real lift coords) | Live | Verifier G |
|---|---|---|---|---|---|
| Obertauern | 26 official lifts (25 drawn; lift 19 magic carpet not drawn), 77 of 78 runs matched ("<lift> piste" labels, official numbers), 20 of 21 huts drawn, 21 of 32 spots, Postbus 280 (36 stops) + Village Shuttle (10 stops) as 24 bus + 7 walk links, seed 41 places | 73.3 km drawn (69.1 named) vs ~100 km claimed; 476/476 routes, no islands; Tauernrunde 80 min clockwise / 119 counter-clockwise (real: Zehnerkar gondola goes up only) | `at-05` `["AT-05-04","AT-05-02"]` (widened: Schaidbergbahn and Gamskarlift ends and 7% of run nodes in -02); `checks/avalanche_proof.*` | adapter `cb96193` (obertauern.com table, 1.gif/0.gif = open/closed, no legend: confirm); `region.json` `live` points at it | PASS with defects; D1 Pernerlift 12:00 fixed; D2/D3/D5/D8 fixed; D4 (PDF not in repo), D6, D7 open/minor |
| Kitzbühel | 108 official runs (94 matched to OSM, 294 pieces), 57 lifts (47 drawn; belts and carpets not), 44 of 45 huts, 37 of 39 spots, buses 4010/4004 as stop order only (no links: no times), 10 + 2 walk links, seed 85 places | 206 km drawn (201.6 named) vs 233 km operator (incl. Bichlalm and ski routes); 574/591 routes; BEV terrain | `["euregio","at-05"]` `["AT-07-17-02","AT-07-18","AT-05-15"]` (Pass Thurn/Panoramabahn in -15 not -11) | adapter `9791542` (kitzski.at FacilityApi, Bichlalm H11/H12 filtered) | PASS with defects; D1–D3, D5–D10 fixed; D4 documented |
**Gaps to carry forward:** Obertauern: 6 run colours (2a,2d,3e,4d,10a,14b) disagree with OSM, kept official `confirm`; 11 spots and Schaidberg Stubn have no coordinates; Village Shuttle last run 15:16 but router has no time of day on bus links. Kitzbühel: Streif card shows 2.8 km of the 3.3 km course (stitched model 3361 m / 856 m vs published 3312 m / 860 m; verifier path 3264 m / 850 m; shared ground with the red family run); 5 biggest official run lengths differ from OSM 16–51% (source difference, verified); 17 of 591 routes fail (Reith/Aschau practice lifts, ski-route tops, Eisbar and Kupferstub'n 612 m from a lift base); two unnamed straight `stopgap` connector pieces (Streif end → Hahnenkammbahn base 170 m, west of Kirchberg → Fleckalmbahn base 225 m) in the area's `build.py` CONNECT, to delete once the shared fix lands.
**Expected test state now (QA Merge 4/5):** 4 DB-only pg failures + 4 copy-sync failures (conditions api/foundation, live live.test, weather api): all pass after the joint Check re-syncs `db/api` (`sync_conditions.mjs`, `sync_wx.mjs`, `sync_live_parsers.mjs`; `--check` exits 1 until then). Test totals after Session 3: 257 tests, 248 pass, 8 fail, 1 skipped.

## Session 3 results (7 Dec 2026)
Order used: Sölden F round 1 (86 calls, with its live adapter) → Zell F round 1 started once Sölden round 1 was done, in parallel with Sölden round 2 (Overpass: only Zell called it) → G → round 3 → Lead check from the data → merge → H. Builders again needed 3 rounds each (Sölden 86+207+14 calls, Zell 73+207+16). Verifiers: Sölden `8c0e7b8`, Zell `df3db4f`, both PASS with defects, no blockers.
| Area | Built | Size / routing | Avalanche (proved with real lift coords) | Live | Verifier G |
|---|---|---|---|---|---|
| Sölden | 31 official lifts (30 drawn; Gletscherband magic carpet not drawn; Zentrum Shuttle funicular added area-locally `FUNI`), 58 official runs (52 of 57 matched, 183 pieces; labels "Piste n", Piste 19 once), 18 of 21 huts, 37 of 39 spots, line 60 + Dorfbus 52–57 (17 line entries, 1 bus link + 9 walk links), seed 57 places | 109 km drawn (105 named) vs 144–147 km operator (OSM coverage); 492/496 routes, 22/22 key journeys (glacier Rettenbach 56 min, Tiefenbach 1 h 11); BEV terrain; ski tunnel is in OSM (piste 38, one-way) | `euregio` `["AT-07-20"]`: all 62 lift ends and 5190 run nodes inside; nearest `AT-07-22` 91 m | adapter `2ca1317` (soelden.com status page, escaped JSON in `data-data`; 31 lifts + 59 slope rows; 6 tests; fresh GET parses); `region.json` `live` points at it | PASS with defects; D1 stopgap note, D2 length table, D3 WC slope wording, D5 hut labels done; D6/D7 Day Planner = shared behaviour; D8 proof to re-run at Check |
| Zell am See–Kaprun | 51 official lifts (48 drawn incl. Gletschershuttle funicular `FUNI`), 78 official runs (70 matched, 233 pieces), 28 of 39 huts, 16 of 23 spots, bus 660/K/D/71/Schüttdorf as 15 links; fresh OSM (7 Dec 20:53 UTC); seed regenerated | 105.4 km named; 639/649 routes at 11:30, 21/21 key journeys; Zell → Kaprun bus 26 min, Zell → Gipfelbahn top 1 h 08; BEV terrain | `at-05` `["AT-05-10","AT-05-14"]`: nearest other region 811 m; proof file current | **none** (no adapter, no `live` key); `dataNotes` says why; last-ascent times in lift notes | PASS with defects; D1 last ascent, D2 length table, D3 wording, D4 rideDown note, D5 dataNotes done; D6 Day Planner shared; D8 proof to re-run at Check |
**Gaps to carry forward:** Sölden: size 109 of 144–147 km; World Cup slope (piste 31) 1083 m / 314 m drop vs 1198 / 370 (OSM line starts at the lift top, 50 m under the race start; model within 5% impossible without inventing); 4 unreachable places (Seiterjöchl bottom twice, Sonnblick hut and spot); one 352 m `stopgap` connector (Piste 21 end → Zentrum Shuttle base, flagged, in `dataNotes`; remove after the shared spot-binding fix); Gletscherexpress rideDown (`confirm`); Gaislachalm altitudes off BEV by −146 m; hut hours/phones not confirmed on operator pages. Zell–Kaprun: `rideDown` on four valley gondolas (Gletscherjet 1, Panoramabahn, 3K K-onnection, MK Maiskogelbahn) is inference only (6 of 21 key journeys fail without it); 10 unreachable places (Viehhofen valley end, Glockneralm, Pinzgauer Hütte → Zell, Lechnerberglift 2 top → Zell); Trass 8–13% short of "over 4 km", Black Mamba inside rounding; 14 official-vs-map length gaps in NOTES; lines 660/71/shuttle times `confirm` (660 read by eye from an image PDF; 71 and shuttle sheets are 2024/25 and 2025/26); Day Planner plans stay in one sector in both areas (shared planner behaviour, as Kitzbühel/Mayrhofen).
**Process notes:** QA H's `pkill` in Merge 4 matched more than intended (arguments in the wrong order); no damage found afterwards (other sessions' servers still up), but later QA briefs forbid `pkill`. Overpass: overpass-api.de refused Zell's large query once and a mirror gave July data; it answered on the second try in round 2 and the build was refreshed. Port 8701 was shared by builder and QA: they waited for each other.

## Session 4 results (8 Dec 2026)
Order used: F round 1 (164 calls: build, route checks, tests, screenshots) → G (44 calls, PASS with defects D1–D10) → F round 3 (25 calls, D1–D3, D5–D10) → Lead check from the data → merge → H Merge 6 → Sella Ronda guard (Lead).
| Area | Built | Size / routing | Avalanche (proved with real lift coords) | Live | Verifier G |
|---|---|---|---|---|---|
| Cortina d'Ampezzo | 27 lifts drawn (8 out of scope; Passo Giau lifts in, joined by the Nuvolau pistes to Averau), 61 of 62 official runs (137 pieces; Stries not in OSM), 23 of 32 huts, 17 of 34 spots, 7 Dolomiti Bus lines as 12 bus + 3 walk links + 8 `lift_access` groups, seed 43 places | 91.8 km drawn (83.3 named) vs ~120 km marketing figure incl. out-of-scope sides; GLO-30 "approximate"; 33/33 key journeys, 141/141 lifts, one connected network; town → 5 Torri top 1 h 09 | `aineva`+`euregio` `["IT-34-BL-02","IT-34-BL-01","IT-32-BZ-19"]`: 54 lift ends (48 in -02, 6 in -01, none in -19; Armentarola run touches -19); `-03` not needed | adapter `826f9c4` (Open Data Hub DSS import, CC0, region 1; 7 tests); guard `2bcfc7e`; `region.json` `live` points at it | PASS with defects; D1 length table, D2 Olimpia/Lagazuoi/Canalone texts, D3 rideDown notes, D5 season confirms, D6–D10 done; D4 Sella Ronda: guard `2bcfc7e` |
**Gaps to carry forward (Cortina):** Olimpia delle Tofane model 2124 m / 664 m vs 2560 / 760 official (top 96 m low; about 115 m of length unexplained; ODH pieces ~30% above model); 24 of 57 runs over 25% off ODH lengths (source differences, table in NOTES); 11 lifts without winter hours; 9 huts and 17 spots without coordinates; bus times read by eye from image PDFs (`confirm`); S37 once a day; link time cannot differ by direction (S33 8 min out, 4 back); Skyline and Cima Tofana cable car `rideDown` assumed (`confirm`); Advanced Plus screenshot not clean (no current Euregio bulletin for IT-32-BZ-19 in the repo; the brief fails closed).
**Expected test state now (QA Merge 6):** 275 tests, 266 pass, 8 known fails (4 `pg`, 4 copy-sync), 1 skipped; perf_verify 24 PASS + 2 known FAIL; screenshots 0.000%.

## Notes for the area builders (Session 2+)
- Brief for card F: `docs/five-more-areas/BUILDER_BRIEF.md` (still valid) with this plan's paths: branch `area/<slug>` from `release/areas-austria-italy`, worktree `.worktrees/area-<slug>` (never nested), local server port **8701** only, no `perf_bench`, no `publish.py`, never commit `index.html`, `source/app/index.html`, `regions/`, `db/migrations/`, `version.json`. Templates: `source/regions/mayrhofen/` (Austrian) and `source/regions/sella-ronda/` (Dolomites, ODH live source `odhdss`).
- **Avalanche configs:** Obertauern `{source:"at-05", regionIds:["AT-05-04"]}`; Kitzbühel `{source:["euregio","at-05"], …}` (prove `AT-05-15` vs `AT-05-11` with real lift coordinates); Sölden `euregio` `AT-07-20`; Zell–Kaprun `at-05` `AT-05-10` + `AT-05-14` (re-prove with lift coordinates); Cortina `aineva` `IT-34-BL-02` (+ `-03` if Cristallo/Faloria fall in it). Lagazuoi–Armentarola leaves into South Tyrol (Euregio): only if the area box takes it in.
- **Terrain:** `run_facts.py <slug>` picks BEV for the four Austrian slugs automatically; Cortina GLO-30 "approximate". Add the BEV attribution line from `TERRAIN.md` to the help text (wording to confirm against BEV's terms).
- **Coordinates:** Sölden huts, all Zell–Kaprun huts/spots, all Cortina huts/spots have null coordinates by design (OSM map API and Nominatim refused the researchers on 7 Dec): fill from the Overpass build data. Overpass: one caller at a time, plain User-Agent, `Accept: */*`, 406/429/502 → wait 10 min.
- **Obertauern:** the plan's "Gnadenalm/Untertauern side lifts" don't exist on the official list of 26 (Gnadenalm is a hut/toboggan area with a bus stop): build the 26-lift circuit; Untertauern/Tweng out. Lift sub-areas are not published: split by map position. Hours: one rule 09:00–16:00 (Kirchbühel, Achenrain to 16:30).
- **Kitzbühel:** the lifts file has hours for only 4 lifts, but the E6 agent read per-lift hours for ~66 facilities from kitzski.at's timetable (main gondolas 08:30–16:00) — see `research/area_info.json` and re-read; the live JSON feed also carries opening hours and season dates per lift (`research/live_sample.md`). Horn lifts end 21 Mar 2027 (operator), most of the link 29 Mar; the 4 Apr end is secondary sources only. Bichlalm rows H11/H12 appear in the live feed: filter out. Hahnenkamm race week 18–24 Jan 2027: no closure published (row says "do not apply").
- **Sölden:** the live page gives per-lift hours, last-descent times and the operator's sub-area split (Gaislachkogl 10, Giggijoch 12, Glacier 9): use it over the lifts file's own grouping. Whole area 6 Nov 2026 – 18 Apr 2027, glacier 9 Oct 2026 – 2 May 2027, Gaislachkogl lifts from 12 Nov. Glacier road is a toll road (not a lift); 200 m ski tunnel links the two glaciers.
- **Zell am See–Kaprun:** two areas plus bus 660; no live status (scheduled hours + operator links). K-ONNECTION = MK Maiskogelbahn (two sections) + 3K K-onnection; Gletscherjet 1–4 are separate lifts. Kitzsteinhorn run colours are not published: from OSM. Schmitten colours/lengths are from a hotel blog quoting the operator (`confirm`).
- **Cortina:** lifts and seasons from Open Data Hub (CC0). E2 and E6 disagree on sector openings (E2/ODH: Col Gallina 27 Nov, Tofana 4 Dec, Cristallo/Faloria/5 Torri 5 Dec, Lagazuoi 23 Dec; E6 used 28 Nov placeholder): prefer ODH + operators. Passo Giau lifts (Fedare, Croda Negra) and the Cortina valley group / Misurina: scope questions (see owner questions). Skyline: opened 2021, stations Son dei Prade – Cianzopè – Bai de Dones, no 2026/27 hours yet. cortinadolomiti.eu refused connections; dolomitisuperski.com never used.
- Research files also hold per-area owner questions in their reports; the builders keep `confirm` on every unverified value.

## Agents
| Agent | Model / effort | State |
|---|---|---|
| B Scout | Haiku / medium | done |
| C Foundation | Opus / high | done |
| D Pipeline & terrain | Sonnet / high | done |
| H QA Merge 1 | Haiku / medium | PASS |
| F Sölden, F Zell–Kaprun, F Cortina (3 rounds each) | Sonnet / high | done |
| G Sölden, G Zell–Kaprun, G Cortina | Sonnet / medium | PASS with defects |
| H QA Merges 2–6 | Haiku / medium | PASS (Merge 6 found the Sella Ronda read; guard `2bcfc7e` added) |
| E1–E6 × 5 areas (30) | Sonnet / medium | done (max 5 running at once) |

Escalated models: none.

## Done / left / blocked
- Done: Sessions 1, 2, 3 and 4.
- Left: the joint Check (needs the West plan ready too).
- Blocked: nothing.

## Decisions (Lead, Session 1)
- Base on main `8cfa4d4` (contains five-more-areas).
- Research shapes follow `source/regions/mayrhofen/research/` (newest Austrian).
- Agents never commit in the release worktree; the Lead commits their files.
- D worked on its own branch `aust/terrain` (one branch can't be checked out in two worktrees while C used `aust/shared`); merged into `aust/shared` before H.
- Cortina is rated (AINEVA IT-34), not "not rated".
- Existing Austrian areas stay on GLO-30 (switching them to BEV would change live areas' files): a later decision.

## Shared-code requests from Session 2 (for the joint Check; none made in area branches)
1. `db/api/index.mjs`: read/LIVE entries for `obertauern` and `kitzbuehel` (snippets in each area's `STATUS.md`), then `node db/sync_live_parsers.mjs`, `sync_conditions.mjs`, `sync_wx.mjs`.
2. Router: bus links without a time of day are offered after the last bus (Obertauern shuttle 15:16).
3. `places`: bind a town spot to the nearest lift base, and prefer a lift in the main network (Kitzbühel bars bind to a valley run end; area-local stopgap CONNECT in `kitzbuehel/build.py`); a `note` field on run cards (Streif).
4. `pistes.py build_lifts`: an OSM lift way is matched by `ref` before name (Harschbichl II took Hornbahn II; shared refs 21 and 75 gave several runs one name): area-locally worked around; suggested fix in `kitzbuehel/STATUS.md`.
5. Guards at `places.py:132` and `build_region.py:228-233` were not hit.

## Shared-code requests from Session 3 (for the joint Check; none made in area branches)
6. `db/api/index.mjs`: read/LIVE entry for `soelden` (snippet in `source/regions/soelden/STATUS.md`), then the three syncs (as item 1). Zell–Kaprun has no live entry.
7. `places.py:132` crashes on `lift_access` with `stop: null` (hit by Sölden and Zell–Kaprun, worked around with `""`); `build_region.py:228-233` (row without `drop_m`) hit by Zell–Kaprun: one-line guards. `official_letter` should reject unknown letters (Zell).
8. `pistes.py build_lifts`: read `railway=funicular` (Sölden's Zentrum Shuttle and Zell's Gletschershuttle are area-local `FUNI`).
9. Spot binding to the nearest lift bottom (again: Sölden's 17 bars, one 352 m area-local `stopgap` connector; remove when fixed; same as item 3).
10. Router: marked ski route as a way down to a valley station (Zell's Viehhofen end); bus links without time of day (item 2 again).
11. App model: a **last-ascent** field (and a direction tag) on the lift card; a **cable-car** lift type (Schmittenhöhebahn, Gipfelbahn drawn as `g`); an **operator-link** field (no area shows one; `seasonNote` only appears in the Day Planner warning); a run `note` field on the card (Streif, World Cup slope); optional dev weather fixture handling (a 404 for areas without `wx/<slug>-calm.json`).
12. Day Planner (shared): Beginner plans empty and Intermediate/Advanced plans stay in one sector and repeat laps in Sölden, Zell–Kaprun, Kitzbühel and Mayrhofen; the joint Check may test a glacier-start plan.

## Shared-code requests from Session 4 (for the joint Check; none made in area branches)
13. `db/api/index.mjs`: read/LIVE entry for `cortina-dampezzo` (snippet in its `STATUS.md`: `odhdss` with `regionIds`, `skipPids`, `skipIds` from the area config), then the three syncs. Sella Ronda: no change needed (guard `2bcfc7e`).
14. Router: per-direction time on a bus link (S33 8 min out, 4 back); guards at `places.py:132` and `build_region.py:228-233` (hit again); `build_lifts` ref by OSM id; spot binding to the nearest lift base; treeline entry only via `snowrules.js`.
15. Day Planner: Cortina's sectors are bus-linked, plans stay in one sector (as item 12).

## Requests for files the sister plan owns
- None. (Note for the joint Check: Scout found AT/IT `novice` → blue in `pistes.py`; that is pipeline code, not the West plan's `difficulty` scheme code, and no change was made.)

## Owner questions (for the joint Check; each with a recommendation)
| # | Question | Recommendation |
|---|---|---|
| A1 | Live status, Obertauern: obertauern.com lift table (no reuse clause, copyright line only) every 10 min | Yes, every 10 min; a courtesy email to the tourist office is optional |
| A2 | Live status, Kitzbühel: kitzski.at's internal keyless JSON (no terms on automated use) every 10 min | Yes, every 10 min with a plain User-Agent; or ask info@kitzski.at first |
| A3 | Live status, Sölden: soelden.com status page (no terms against it; updates daily from 08:00) | Every 10 min in lift hours, hourly outside |
| A4 | Live status, Zell am See–Kaprun: both operators' imprints bar storing/passing on data; Kitzsteinhorn via intermaps (robots) | No live status; scheduled hours + links; owner may ask schmitten@schmitten.at and office@kitzsteinhorn.at |
| A5 | Salzburg and Veneto credit wording: "Avalanche Warning Service of Salzburg (Lawinenwarndienst Salzburg)"; Veneto credit names ARPAV (not its Arabba centre) | Accept |
| A6 | BEV terrain attribution line (`TERRAIN.md`): BEV names no required wording | Accept the line; owner glances at BEV's terms |
| A7 | Skicircus Saalbach (live) could use `at-05` (Glemmtal `AT-05-14`, Leogang `AT-05-18`); existing Austrian areas could use BEV terrain | Later, as its own small change (changes live areas' files) |
| A8 | Obertauern: no Gnadenalm/Untertauern lifts exist on the official list | Drop that scope item; build the 26-lift circuit |
| A9 | Cortina scope: Passo Giau lifts (Fedare, Croda Negra, runs 90–92), the Cortina valley lifts and Misurina–Col de Varda | Include Passo Giau only if lift-linked in OSM; valley practice lifts yes; Misurina out |
| A11 | Cortina live status from the Open Data Hub CC0 feed (Dolomiti Superski as licence holder), as Sella Ronda | Yes |
| A10 | Trip prices are estimates from thin samples (Cortina's is Christmas week) | Accept as `confirm`, or give figures |
| B1 | Obertauern: list `AT-05-02` next to `AT-05-04` (7% of run nodes, two lift ends); "<lift> piste" labels because the operator publishes numbers only; the five sector names are ours; Village Shuttle's last run is before lift close | Accept all; labels stay |
| B2 | Kitzbühel: does the 3-S-Bahn also carry skiers downhill (assumed yes, `confirm`)? Does the KitzSki pass cover the Panoramabahn (assumed yes)? Walk only to the Horn (no bus times published); read the Tyrol timetable data later? Streif card note | Confirm with KitzSki when asking about live status (A2); accept walk-only |
| A3' | Sölden live status: Verifier ran the parser on a fresh GET (31 lifts, 59 slope rows) | Every 10 min 08:00–17:00 (page updates daily from 08:00), hourly outside; or ask Ötztal Tourismus |
| C1 | Sölden: is the Gletscherexpress ridden downhill (assumed)? Piste 31 accepted as the World Cup slope (card is short: OSM line starts 50 m below the race start)? Operator's sub-areas Gaislachkogl/Giggijoch/Glacier accepted? "Piste n" labels (operator publishes numbers only)? Does a day ticket alone pay the bus (not stated)? | Accept all; confirm the Gletscherexpress with Bergbahnen Sölden when asking about live status |
| C2 | Zell–Kaprun: do Gletscherjet 1, Panoramabahn, 3K K-onnection and MK Maiskogelbahn carry skiers downhill (assumed, 6 of 21 key journeys fail without)? Schmitten run colours/lengths come from a hotel blog quoting the operator | Ask Gletscherbahnen Kaprun / Schmittenhöhebahn when asking about data (A4); accept `confirm` until then |
| C3 | Zell–Kaprun line 71 and Schüttdorf shuttle sheets are 2024/25 and 2025/26; the 660 sheet was read by eye from an image PDF; the national GTFS licence | Accept as `confirm`; owner may check the 2026/27 sheets |
| C4 | Trip prices Sölden 170 ± 60 EUR and Zell–Kaprun 155 ± 40 EUR (thin samples) | Accept as `confirm` (A10) |
| D1c | Cortina: keep `IT-32-BZ-19` + `euregio` (Armentarola run lies there; brief withheld for the whole area while Euregio has no current bulletin)? Skyline / Cima Tofana cable car carry skiers down (assumed)? S37 once a day, Cortina Express 2026/27 times, Armentarola taxi price | Keep (Lead decided); confirm the rest with the operators when asking about live status (A11) |

## Go-live list (owner confirms once, at the joint Check)
1. Trip API redeploy: `at-05` and AINEVA IT-34 in `conditions` (synced by `db/sync_conditions.mjs`); new live adapters for the areas the owner allows (A1–A3: Obertauern, Kitzbühel, Sölden; Cortina via ODH if E5 confirms; none for Zell–Kaprun). Existing areas behave the same until then.
2. `publish.py` once at the joint Check (catalogue rows hidden, catalogue seed migration, built page); iPhone build with version bump so phones get the Salzburg/Veneto sources and new areas (`docs/RELEASING.md`).
3. Neon: area seeds for all five (made in Session 4, re-runnable, not applied) + the catalogue seed migration, applied by the owner.
4. Merge to main / Pages deploy after the joint Check.
5. Un-hiding each area (owner's call, by DB row and `hidden`).

## Next start prompt
The joint Check (Opus, medium): "[Start on Opus, medium effort.] Run the joint Check for the Austria–Italy and West areas plans. Read docs/areas-austria-italy/ski-app-areas-austria-italy.md section 13, docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md section 13, and both SESSION-STATE.md files. Confirm both say Ready for joint Check and that you're on Opus medium, then do the joint Check and send the owner one go-live list." It starts only when both plans say "Ready for joint Check" (the plan that finishes second starts it).
