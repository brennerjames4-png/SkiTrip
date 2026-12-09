# Austria–Italy areas: handback (end of Session 4, 8 Dec 2026)

Plan: `ski-app-areas-austria-italy.md`. State and per-area detail: `SESSION-STATE.md`, each area's `NOTES.md`, `STATUS.md`, `VERIFY.md`. The joint Check (shared with the West plan) adds its own results at the end of this file.

**Everything is local, hidden and not live.** Nothing pushed, merged to main, deployed, applied to Neon, published (`publish.py` not run), and nobody outside was contacted. All five areas are merged into `release/areas-austria-italy`. State says "Ready for joint Check".

## 1. What was done

| Session | Work | Result |
|---|---|---|
| 1 (Opus) | Research (30 cards), Scout, Phase 0, terrain test | `at-05` (Salzburg, CC BY 4.0), AINEVA IT-34 (Veneto, ARPAV, CC BY 4.0), BEV ALS-DGM 1 m terrain for Austria; merged `e09ac51` |
| 2 (Sonnet) | Obertauern, Kitzbühel | merged `8731911`, `bf4ee78`; live adapters `cb96193`, `9791542` merged by commit |
| 3 (Sonnet) | Sölden, Zell am See–Kaprun | merged `7f3fd4d`, `8f15d3f`; Sölden live adapter `2ca1317`; Zell–Kaprun has no live status by design |
| 4 (Sonnet) | Cortina d'Ampezzo; readiness check of all five; this handback | area merged `d96f154` (branch `area/cortina-dampezzo`, round 3 `88d966e`, Verifier report `75ef1af`); live adapter `826f9c4` merged `fccf055`, Sella Ronda guard `2bcfc7e` |

Every area: one builder (3 rounds), a fresh Verifier (all PASS with defects, no blockers, defects fixed or written down), QA H after every merge (`REGRESSION.md`).

### Cortina d'Ampezzo (Session 4)
- **Built:** 27 lifts drawn (8 out of scope: Misurina, San Vito, Auronzo, Col Tondo, ski-bus record), 61 of 62 official runs matched (137 pieces; Stries is not in OSM), 23 huts and 17 spots placed (9 huts and 17 spots stay without coordinates), 7 Dolomiti Bus lines as 12 bus links + 3 walk links + 8 `lift_access` groups, seed 43 places. 91.8 km drawn (83.3 named) against "about 120 km", which is the marketing figure for the whole Cortina Skiworld incl. the out-of-scope sides.
- **Sectors** (Tofana–Socrepes–Pocol, Faloria–Cristallo–Rio Gere/Son Forca, Falzarego–Lagazuoi–Cinque Torri–Col Gallina, Skyline) are not lift-linked: bus links; the drawn network is one connected piece. 33 of 33 key journeys (141 of 141 lifts) route; Cortina town → top of 5 Torri 1 h 09.
- **Avalanche:** `aineva` + `euregio`, `IT-34-BL-02`, `IT-34-BL-01`, `IT-32-BZ-19`. Proof from the real lift ends: 54 stations, 48 in BL-02, 6 in BL-01, none in IT-32-BZ-19 (only the clipped Lagazuoi→Armentarola run touches it); `IT-34-BL-03` is not needed (nearest lift 38 m, Averau, sits in BL-01). Verifier re-ran the proof and the fail-closed brief test.
- **Terrain:** GLO-30, "approximate" (Veneto services unusable).
- **Live status:** Open Data Hub DSS import (CC0, region 1) via a new reusable `odhdss` parser + adapter on `aust/shared` (`826f9c4`, code only; tests 7/7; scope filters `skipPids` 101/56/57, `skipIds` 1_219; placeholder point ignored). "Open" means open today (importer runs every few hours).
- **Verifier G:** PASS with defects (D1–D10); D1–D3, D5–D10 fixed in round 3, D4 (Sella Ronda, below) is for the joint Check.

### Readiness for all five areas (checked 8 Dec 2026)
| Area | `bookingTowns` | `tripPrice` (EUR, `confirm`) | Seed (re-runnable, `on conflict … do update`, not applied) | Avalanche | Live code |
|---|---|---|---|---|---|
| Obertauern | 1 town | 140 ± 40 | `source/regions/obertauern/db/seed_obertauern.sql` | `at-05` AT-05-04, -02 | adapter `cb96193` |
| Kitzbühel | 4 towns (Kitzbühel, Kirchberg, Jochberg, Mittersill/Hollersbach) | 150 ± 50 | `…/kitzbuehel/db/seed_kitzbuehel.sql` | `euregio` + `at-05` | `9791542` |
| Sölden | 2 towns (Sölden, Hochsölden) | 170 ± 60 | `…/soelden/db/seed_soelden.sql` | `euregio` AT-07-20 | `2ca1317` |
| Zell am See–Kaprun | 2 towns | 155 ± 40 | `…/zell-am-see-kaprun/db/seed_zell-am-see-kaprun.sql` | `at-05` AT-05-10, -14 | none by design |
| Cortina | 1 town (Cortina) | 249 ± 60 (Christmas week: overstates) | `…/cortina-dampezzo/db/seed_cortina-dampezzo.sql` | `aineva` + `euregio` | `826f9c4` |

All five: `hidden: true`, level split from the map, plain description, Booking.com and Airbnb queries per town, each trip price has a source and `confirm`.

## 2. What's left and why
- **Nothing is live** until the owner confirms the go-live list at the joint Check (below).
- **Joint Check** waits for the West plan (its `SESSION-STATE.md` still says Session 3 next).
- **Generated copies out of date on purpose:** `db/api/index.mjs` (conditions, wx, live parsers). The joint Check re-runs `db/sync_conditions.mjs`, `sync_wx.mjs`, `sync_live_parsers.mjs` and adds the trip-API read/LIVE entries for `obertauern`, `kitzbuehel`, `soelden`, `cortina-dampezzo` (snippets in each area's `STATUS.md`). Expected test state until then: 4 DB-only `pg` failures + 4 copy-sync failures.
- **Data gaps carried forward** (each in the area's `NOTES.md`/`STATUS.md`): Obertauern run colours and no run names; Kitzbühel Streif card 2.8 of 3.3 km, 17 of 591 routes fail; Sölden 109 of 144 km drawn, World Cup slope short at the top; Zell–Kaprun `rideDown` on four valley gondolas is inference, 10 unreachable places; Cortina: Olimpia delle Tofane 2124 m / 664 m vs 2560 / 760 official (top 96 m low, rest unexplained), 24 of 57 runs over 25% off ODH lengths (source differences, table in NOTES), 11 lifts without published winter hours, Dolomiti Bus times read by eye from image PDFs (`confirm`), Skyline and Cima Tofana cable car `rideDown` assumed.
- **Shared-code requests** (not made in area branches; list in `SESSION-STATE.md` items 1–12 plus Cortina's): guards at `places.py:132` and `build_region.py:228-233`; `pistes.build_lifts` read `ref` by OSM id and `railway=funicular`; spot binding to the nearest lift base (area-local stopgap connectors in Kitzbühel and Sölden to delete afterwards); router time of day on bus links and per-direction link times; last-ascent, cable-car type, operator-link and run-note fields in the app model; Day Planner shows single-sector plans and repeats laps (Kitzbühel, Sölden, Zell–Kaprun, Mayrhofen); treeline only from `snowrules.js`.
- **Joint-Check risk D4 (Verifier G, then confirmed by QA Merge 6): Sella Ronda.** Its `region.json` `live` names `odhdss` with no `regionIds`; the adapter defaulted to Cortina's region 1, so Sella Ronda would have read Cortina's lifts. **Fixed on `aust/shared` (`2bcfc7e`, merged into the release branch):** `odhdss` is used only by an area that names its own `regionIds`; Sella Ronda stays without live status, as today, and its files are untouched. A test covers it (`tests/live/cortina-dampezzo.test.mjs`). If Sella Ronda should get live status later, give it its own region id and skip lists.

## 3. Decisions made (Lead, Sessions 1–4) and owner confirmations (each with a recommendation)
Full table with all questions: `SESSION-STATE.md` "Owner questions". The ones that gate the go-live:

| # | Question | Recommendation |
|---|---|---|
| A1–A3 | Live status for Obertauern (obertauern.com table), Kitzbühel (kitzski.at internal JSON), Sölden (soelden.com status page) every 10 min | Yes; optional courtesy emails to the operators |
| A4 | Zell am See–Kaprun: no live status (both imprints bar reuse; Kitzsteinhorn via intermaps robots) | Agree; owner may ask the operators |
| A11 | Cortina live status from the Open Data Hub, CC0, 10-minute server-side cache | Yes |
| A5/A6 | Credit wording for Salzburg and Veneto; BEV terrain attribution line | Accept |
| A7 | `at-05` for Skicircus Saalbach (Glemmtal AT-05-14, Leogang AT-05-18) and BEV terrain for existing Austrian areas | Later, own small change (changes live areas' files) |
| A8 | Obertauern has no Gnadenalm/Untertauern lifts on the official list | Drop; build the 26-lift circuit (done) |
| A9 | Cortina scope: Passo Giau lifts (Averau, Fedare, Croda Negra) included, joined by the Nuvolau pistes to Averau; valley practice lifts in; Misurina out | Accept |
| A10 | Trip prices are thin-sample estimates (Cortina's is Christmas week) | Accept as `confirm`, or give figures |
| Cortina Q1 | Keep `IT-32-BZ-19` + `euregio`: safer (highest danger across regions, the Armentarola run really lies there), but the Advanced Plus brief is withheld for the whole area when Euregio has no current bulletin | Keep (decided by the Lead, owner may overturn); alternative: AINEVA only and drop the Armentarola vertices |
| Cortina Q2 | Does the Skyline and the Ra Valles – Cima Tofana cable car carry skiers down (assumed, `confirm`)? S37 runs once a day as printed; Cortina Express and 2026/27 times; Armentarola taxi price | Confirm with the operators when asking about live status |

Decisions already taken: base on main `8cfa4d4`; Cortina is rated (AINEVA IT-34) not "not rated"; Salzburg `at-05` shows prose (CC BY 4.0); existing Austrian areas stay on GLO-30; agents never commit in the release worktree.

## 4. Where the real state differed from the plan (section 3)
- origin/main had moved to `8cfa4d4` (PR #28 holds the five-more-areas work): branched from main, no rebase needed at the joint Check.
- Cortina is rated: AINEVA publishes Veneto (`IT-34`); plan said "likely not rated".
- Salzburg is CC BY 4.0 (prose allowed, unlike `at-08`); the endpoint is `static.at-05.lawinen-warnung.eu` (the host without `at-05.` redirects to Vorarlberg).
- Terrain better than planned: BEV ALS-DGM 1 m for the four Austrian areas; Tirol/Salzburg state hosts not needed; Cortina stays GLO-30.
- The Obertauern "Gnadenalm/Untertauern lifts" do not exist on the official list (A8).
- `places.py:132` / `build_region.py:228-233` were hit by Sölden, Zell–Kaprun and Cortina (area-local workarounds).
- Sella Ronda's `odhdss` live source had no adapter in `status.js`; Cortina's adapter is the first (D4 above).
- Roughly 60 prunable worktrees on the Mac (merged branches), left alone.

## 5. Which already-live areas `at-05` could now cover
- **Skicircus Saalbach (live):** Glemmtal `AT-05-14`, Leogang `AT-05-18`. Others in Salzburg that are not in the app: Gastein, Schladming/Dachstein side (Styria is `AT-06`, not covered), Snow Space Salzburg.
- AINEVA IT-34 could also cover any later Veneto area (Civetta, Alleghe, Arabba's Veneto side). Not done (live areas' files).

## 6. Go-live list (unchanged, owner confirms once at the joint Check)
1. Trip API redeploy: `at-05` and IT-34 in `conditions`; live adapters for the areas the owner allows (A1–A3, A11), none for Zell–Kaprun.
2. `publish.py` once at the joint Check; iPhone build with version bump (`docs/RELEASING.md`).
3. Neon: five area seeds + catalogue seed migration, applied by the owner.
4. Merge to main / Pages deploy after the joint Check.
5. Un-hiding each area (owner's call, by DB row and `hidden`).
6. Sella Ronda guard (D4) already in `aust/shared` `2bcfc7e`; nothing to do unless Sella Ronda gets live status.

## Joint Check results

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
