# Austria–Italy areas: session state

Plan: `docs/areas-austria-italy/ski-app-areas-austria-italy.md`. Research brief for E1–E6: `docs/areas-austria-italy/RESEARCH_BRIEF.md`.
Sister plan (same Mac, same time): `docs/areas-west/` in `.worktrees/areas-west`, branches `release/areas-west`, `west/shared`. Never touch them.

## Current session
**Session 1 finished 7 Dec 2026** (Lead: Opus 5.5, high effort, as section 14). Research for all five areas committed; Scout done; Phase 0 (`at-05` + AINEVA Veneto IT-34) and BEV terrain merged into `release/areas-austria-italy` after H PASS. **Next: Session 2** (Sonnet, high): build Obertauern and Kitzbühel.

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
| E1–E6 × 5 areas (30) | Sonnet / medium | done (max 5 running at once) |

Escalated models: none.

## Done / left / blocked
- Done: all of Session 1.
- Left: Sessions 2–4 (builds), then the joint Check.
- Blocked: nothing.

## Decisions (Lead, Session 1)
- Base on main `8cfa4d4` (contains five-more-areas).
- Research shapes follow `source/regions/mayrhofen/research/` (newest Austrian).
- Agents never commit in the release worktree; the Lead commits their files.
- D worked on its own branch `aust/terrain` (one branch can't be checked out in two worktrees while C used `aust/shared`); merged into `aust/shared` before H.
- Cortina is rated (AINEVA IT-34), not "not rated".
- Existing Austrian areas stay on GLO-30 (switching them to BEV would change live areas' files): a later decision.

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

## Go-live list (owner confirms once, at the joint Check)
1. Trip API redeploy: `at-05` and AINEVA IT-34 in `conditions` (synced by `db/sync_conditions.mjs`); new live adapters for the areas the owner allows (A1–A3, Cortina via ODH if E5 confirms). Existing areas behave the same until then.
2. `publish.py` once at the joint Check (catalogue rows hidden, catalogue seed migration, built page); iPhone build with version bump so phones get the Salzburg/Veneto sources and new areas (`docs/RELEASING.md`).
3. Neon: area seeds for all five (made in Session 4, re-runnable, not applied) + the catalogue seed migration, applied by the owner.
4. Merge to main / Pages deploy after the joint Check.
5. Un-hiding each area (owner's call, by DB row and `hidden`).

## Next start prompt
Session 2 (Sonnet, high effort):
"[Start on Sonnet, high effort.] Continue the Austria–Italy areas plan. Read docs/areas-austria-italy/ski-app-areas-austria-italy.md and docs/areas-austria-italy/SESSION-STATE.md. You are Session 2. Confirm state and that you're on the model in section 14, do only Session 2's work, finish with the session switch."
