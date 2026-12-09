# Five more areas, Austria and Italy: Obertauern, Kitzbühel, Sölden, Zell am See–Kaprun, Cortina

Read first, in this order: the repo `README.md`; the last plan `docs/five-more-areas/ski-app-five-more-areas.md` (its section 2 checklist, job cards and rules are reused here); its `SESSION-STATE.md` (lessons, tooling paths, builder budgets) and `ski-app-five-more-areas-handback.md`; `docs/five-more-areas/{FOUNDATION,SLF,SHARED_S3,BUILDER_BRIEF,RESEARCH_BRIEF,TERRAIN}.md`; `docs/NEXT_PHASE_FIVE_AREAS.md` section 2.
This file plans five more areas, built to the same depth as the 14 already built. **A sister plan runs at the same time on the same Mac**: `ski-app-areas-france-switzerland-andorra-bulgaria.md` (Grandvalira, Alpe d'Huez, Verbier 4 Vallées, Chamonix, Bansko). Section 7 keeps the two apart; both end in one **joint Check** (section 13).
Plan written 7 Dec 2026, from the owner's Mac: local branch `release/five-more-areas` at `1052435` (origin/main still `a23c18d`).
Size: L. Five areas, research and build, a new avalanche source, run in parallel with a second L plan.

> **Start here**
> - Goal: add Obertauern, Kitzbühel, Sölden, Zell am See–Kaprun and Cortina, each with everything Campiglio has, hidden until go-live.
> - First 3 moves: (1) on the Mac, find where `release/five-more-areas` and `main` stand and branch `release/areas-austria-italy` from the newer (section 3); (2) start research agents for all five, at most 5 at a time (section 10); (3) Foundation: Salzburg avalanche source `at-05` and the Cortina bulletin question (section 4).
> - Done when: all five areas pass section 2 on `release/areas-austria-italy`, `SESSION-STATE.md` says "Ready for joint Check", and the joint Check has sent the owner one go-live list.
> - Start this session on: Opus, high effort (full model plan: section 14).
> - Wait for first: nothing. The five-more-areas run is finished and waiting for the owner's go-live; build on top of it (section 3).
> - Sessions: 4 work sessions + the joint Check shared with the sister plan (section 13).
> - Running side by side: the sister plan works in the same repo at the same time. Touch only the files section 7 gives you.
> - Live changes (merging to main, Pages deploy, Neon migrations or seeds, App Store/TestFlight, outside contact, spending): never during work sessions. Add each to the go-live list; the owner confirms once at the joint Check.

---

## 1. What the owner asked for
> "prompt for 10 more areas. split 5 and 5. i will run them at the same time. i got tokens to use up for this week"

Standing brief from the last batch (6 Dec 2026), which still sets the bar for choosing:
> "take a look at the next locations you want to add to the ski app. make them well known - where we will get expected customers."

And: "will stay on this account - no more jumping between": all research by this environment's own agents, written straight into the build's field names. No packs, no `pack2app.py`.

### Scope (settled)
The 10 were chosen by me, split by country so each plan's shared changes stay apart: this plan is Austria + Italy (avalanche sources Euregio, Salzburg, Veneto), the sister plan is France, Switzerland, Andorra, Bulgaria.

| # | Area | Exactly what to build | Why it's on the list |
|---|---|---|---|
| 1 | **Obertauern** (`obertauern`) | The whole Obertauern ski circuit (Tauernrunde, both directions) around the village, incl. the Gnadenalm/Untertauern side lifts that join it. Size: UNCHECKED, measure from OSM (~100 km quoted). | Austria's best-known snow-sure resort for the Dutch market; season 20 Nov – 2 May; Salzburg, so it proves the new avalanche source |
| 2 | **Kitzbühel** (`kitzbuehel`) | **KitzSki**: Hahnenkamm, Fleckalm, Pengelstein, Ehrenbachhöhe, Kirchberg, Jochberg, Pass Thurn/Resterhöhe, plus Kitzbüheler Horn (own lifts from town; bus/walk link) and the Panoramabahn Kitzbüheler Alpen to Hollersbach/Mittersill as a transport link. Bichlalm out. Size: UNCHECKED, measure. | The Hahnenkamm name; first big non-glacier area to open (6 Nov); British, Dutch and German groups |
| 3 | **Sölden** (`soelden`) | Sölden ski area: Gaislachkogl, Giggijoch, Hochsölden, Rettenbach and Tiefenbach glaciers incl. the BIG3 peaks. 144 km (operator). Obergurgl–Hochgurgl and Vent out (separate, bus). | World Cup opener, glacier skiing from October, party groups; Dutch and British favourite |
| 4 | **Zell am See–Kaprun** (`zell-am-see-kaprun`) | Schmittenhöhe (Zell am See, incl. the new Kapellenbahn 8-seat chair) + Kitzsteinhorn glacier and Maiskogel (Kaprun) joined by the K-ONNECTION lift axis; Zell ↔ Kaprun as a bus link. Skicircus is already its own area: out (mention the shared Ski ALPIN CARD in the area text only). | Classic lake-and-glacier trip, big with Dutch, British and Gulf visitors; season Oct–May on the glacier |
| 5 | **Cortina d'Ampezzo** (`cortina-dampezzo`) | Cortina's own areas: Tofana–Socrepes–Pocol, Cristallo–Faloria–Mietres, Cinque Torri–Passo Falzarego–Lagazuoi, Col Gallina, and the Cortina Skyline gondola (Cianzopè – Bai de Dones). The Lagazuoi run down to Armentarola (Alta Badia) is shown as a run that leaves the area; the Sella Ronda area is already built, so only note the link. ~120 km (skiresort.info; confirm). | 2026 Olympic host, famous name; Italy is in the Israeli top five; luxury and British groups |

- **Out for now (ask before adding):** Obergurgl–Hochgurgl, Vent, Hintertux, Zillertal Arena/Gerlos, Stubai, Serfaus–Fiss–Ladis, Schladming, Gastein, Snow Space Salzburg, Kronplatz, more of Alta Badia/Arabba/Marmolada (Sella Ronda covers them), Bichlalm. Avalanche configs for already-live areas are also out, but note in the handback which of them `at-05` would cover (Skicircus Saalbach: Glemmtal, Leogang).
- **Size:** all five are smaller than Les 3 Vallées and Paradiski. Cortina's sectors are not lift-linked into one piece; Zell am See–Kaprun is two areas plus a bus.

## 2. What "done" means for each area
Each area ticks every box in **section 2 of `docs/five-more-areas/ski-app-five-more-areas.md`** (which itself includes `docs/NEXT_PHASE_FIVE_AREAS.md` section 2: map and terrain, towns, places, routing, live data, everything that works for Campiglio). In short, per area:
- [ ] Map, terrain, lifts, runs, huts, town spots, buildings, roads; routing works between every village and its lifts both ways, and across any bus/walk link
- [ ] `run_facts.json` from the best open terrain (section 5), GLO-30 only as fallback and marked "approximate"; `slope.json`
- [ ] Day Planner works (level bands as set on 3 Dec 2026)
- [ ] Weather: 10 `weather.points[]`, a chosen `weather.model`, trip API `weather` answers
- [ ] Avalanche: `avalanche {source, regionIds}` with ids proven by polygon; Advanced Plus brief works, or "not rated" with no off-piste content
- [ ] Live lift/slope status from an allowed source at the allowed rate (section 7), or the reason in `NOTES.md`
- [ ] Bus links with per-stop times where published (Obertauern ski bus, KitzSki buses, Ötztal valley bus, Zell am See–Kaprun buses, Cortina Dolomiti Bus/ski bus)
- [ ] Lift hours by date range; mid-season `closed` where published; `train` type where a rail line is a lift
- [ ] `bookingTowns` (level split from the map, plain description, Booking.com and Airbnb queries per main town), `tripPrice` in EUR with a source or `confirm`
- [ ] Catalogue fields ready (hidden); area seed `source/regions/<slug>/db/seed_*.sql` re-runnable (`on conflict ... do update`), not applied
- [ ] `source/regions/<slug>/NOTES.md`, `STATUS.md`, `VERIFY.md` (Verifier PASS)
- [ ] iPhone-sized screenshots: overview, a run card, a hut card, Day Planner, Advanced Plus brief

## 3. Current state (checked 7 Dec 2026, on the owner's Mac and GitHub)
- **origin/main** = `a23c18d` (SkiTrip 2.0, nine areas). No new branches on GitHub.
- **Owner's Mac, `release/five-more-areas` = `1052435`** (7 Dec, 12:00): five more areas built, verified and merged there, hidden: ischgl-samnaun, paradiski, zermatt-cervinia, mayrhofen, gudauri. `local/motion-wake` is already merged into it (`f10dad7`); "Release 2.1 build 4" committed. The Check session is done; the owner's go-live decision is pending. Not pushed.
- **What that branch added that this plan uses:** `slf` avalanche source; per-source region ownership (fail closed); AINEVA per region group (IT-23 Valle d'Aosta, IT-25 Lombardia); `ch`/`ge` piste schemes with a loud unknown-scheme error and `subAreas[].difficulty`; area `currency`; `train` lift type; per-lift `closed: [{from,to,why,source}]`; per-row `daily` live flag; same-name lift pairing by osm_id/sub-area; region.json checks in `assemble.py`; data-driven country filter (`plan.js` `ccOf`).
- **Pipeline:** `source/pipeline/build_region.py <slug>` + `regionkit/`, `run_facts.py`, `slope_grid.py`, `assemble.py`, `publish.py`, `db/gen_regions.mjs`. Template folder: `source/regions/gudauri/` or `mayrhofen/` (newest, Austrian pattern).
- **Avalanche sources** (`source/app/avalanche.js` ~lines 37–67): `euregio`, `aineva` (IT-23, IT-25), `at-08`, `meteofrance`, `slf`. **No Salzburg (`AT-05`)**: needed for Obertauern, Zell am See–Kaprun and KitzSki's Hollersbach side. **Veneto (Cortina) unknown**: not in the AINEVA groups.
- **Built for one case today (this plan):**
  | Where | What | Read from instead |
  |---|---|---|
  | `avalanche.js` sources list, trip API `conditions` (synced by `db/sync_conditions.mjs`) | no `at-05` | add `at-05` (section 4) |
  | `avalanche.js` `aineva` groups | IT-23, IT-25 only | add Veneto's group if an open CAAML publishes it |
  | `regionkit/places.py:132` | crashes on a `lift_access` row with `stop: null` | one-line guard if an area hits it (backlog item c) |
  | `build_region.py` run-validation report | crashes on a row without `drop_m` | one-line guard if hit (Gudauri worked around it) |
  The Scout (B) confirms each with file:line.
- **Open from the last run, not this plan's job:** Paradiski gesture fps below Les 3 Vallées (Q13, needs an iPhone); Day Planner loop repeats (backlog item 4); two hand edits in `db/api/index.mjs` outside the sync markers.
- **No `CLAUDE.md` in the repo.** Standing rules are in section 7.
- **In flight elsewhere:**
  | Branch / session / local | What | Same files? | Decision |
  |---|---|---|---|
  | `release/five-more-areas` (Mac, `1052435`, not pushed) | Five areas done, go-live pending | yes: you build on it | Branch from it. If main already contains it when you start, branch from main. The joint Check rebases on main after its go-live. |
  | **Sister plan** `ski-app-areas-france-switzerland-andorra-bulgaria.md` | Five areas, same repo, same time | shared app/API files only | Go ahead. Section 7's file ownership; one joint Check merges both. |
  | Owner's old main checkout (`ff79c91`, uncommitted edits) | Old local edits | no | Leave it alone. Work in `.worktrees/areas-austria-italy`. |
  | ~40 prunable worktrees on the Mac | Merged branches | no | Leave them; mention in the handback. |

## 4. Phase 0: foundation (small)
Target: the app reads the Salzburg bulletin and knows whether Cortina is rated, and nothing that works today changes.
1. **`at-05` (LWD Salzburg).** Salzburg publishes CAAMLv6 JSON on the same host as Vorarlberg's `at-08`: `static.lawinen-warnung.eu/bulletins/<date>/<date>_AT-05_en_CAAMLv6.json` (seen for 2026 dates; confirm the `latest` path) and on `static.avalanche.report/eaws_bulletins/`. Find the reuse licence; if none, do as `at-08`: structured facts only, `prose:false`, link to lawine.salzburg.at. Add to `avalanche.js` and the trip API `conditions` (run `db/sync_conditions.mjs` on your shared branch). Same gates as the others: current + ≤ 24 h old, highest danger across the area's regions, unrated → no off-piste content. Write `docs/areas-austria-italy/AT05.md` (endpoint, licence, region ids).
2. **Cortina.** Find whether an open CAAML bulletin covers Cortina's regions (Veneto, ARPAV; check AINEVA's albina feed for an IT-34 file, the way IT-23 was found). If yes, add it as an AINEVA group or a source. If not, Cortina ships "not rated" (as Gudauri) and `NOTES.md` says why.
Done when: all tests pass as before (`node --test $(find tests -name '*.test.mjs')`; same 4 DB-only failures), Campiglio and Les 3 Vallées screenshots 0.000% diff, every existing area's files byte-identical, and fixtures for an `at-05` bulletin (and Veneto if added) render the brief.

## 5. Phase 1: pipeline and terrain
No new pipeline features expected. Terrain access test first, report before building (`docs/areas-austria-italy/TERRAIN.md`):
- **Salzburg** (Obertauern, Zell am See–Kaprun): Land Salzburg open DGM (SAGIS / data.gv.at); test licence, resolution, download.
- **Tirol** (Kitzbühel, Sölden): Tirol open DGM timed out twice in the last run; try once more, then GLO-30 "approximate".
- **Veneto** (Cortina): Regione Veneto open DTM (geoportale); test. Else GLO-30.
- Cross-border/edge runs read wholly from one source, as last time.
Done when: each area has a named terrain source or a written fallback, and `run_facts.py` runs on a small test box per new source.

## 6. Phase 2: the areas, in this order
1. **Obertauern**: smallest, one compact circuit, Salzburg: proves `at-05` end to end.
2. **Kitzbühel**: Tirol pattern already known (SkiWelt, Mayrhofen); Kitzbüheler Horn as a separate sector by bus/walk; Hollersbach link in Salzburg.
3. **Sölden**: glaciers and the glacier road; two glacier sectors joined by tunnel/lifts; check what OSM draws.
4. **Zell am See–Kaprun**: two areas plus a bus link and a glacier; K-ONNECTION axis.
5. **Cortina**: last: thinnest official data (dolomitisuperski.com refuses us), separate sectors, new Skyline gondola, open avalanche question.

### Facts (checked 7 Dec 2026)
| Area | Season 2026/27 | Size | Source |
|---|---|---|---|
| Obertauern | 20 Nov 2026 – 2 May 2027 | UNCHECKED (measure) | Austrian National Tourist Office press release "Ski Opening Dates in Austria 2026/27" (b2b.austria.info, 8 Sep 2026) |
| KitzSki | 6 Nov 2026 (Resterkogel, partial) – 4 Apr 2027; Horn daily from 28 Nov; whole Hahnenkamm–Fleckalm–Pengelstein–Jochberg–Resterhöhe link from 11 Dec | UNCHECKED (measure) | b2b.austria.info; snow-forecast.com; alpenparks.at (confirm on kitzski.at) |
| Sölden | Glacier from early Oct; whole area planned 12 Nov 2026 (bergfex) — austria.info lists 4 Dec "partial opening": sources disagree, confirm on soelden.com; to end Apr/early May 2027 | 144 km, 31 lifts (operator via bergfex); skiresort.com 145.7 km | bergfex.at; skiresort.com; snowtrex.co.uk |
| Zell am See–Kaprun | Kitzsteinhorn 10 Oct 2026 – 2 May 2027; Schmittenhöhe planned 4 Dec 2026 | Area total UNCHECKED (408 km is the Ski ALPIN CARD incl. Skicircus: don't use) | kitzsteinhorn.at; schmitten.at |
| Cortina | 28 Nov 2026 (Col Gallina 27 Nov) – about 2 May 2027 | ~120 km, 25 lifts (skiresort.info); 110 km on PeakVisor: measure | dolomiti.it (24 Nov 2026); il Sole 24 Ore; skiresort.info |
Re-check every date on the operator's own page before seeding.

## 7. Rules
- **Carried over** (last plan section 7 and `docs/NEXT_PHASE_FIVE_AREAS.md` section 6): no Google imagery or copied map art (official maps only in `source/reference/<slug>/` for facts); OSM/ODbL and DEM attribution in help text; huts and town spots in separate layers; real local time for the sun; test at iPhone size; branches + PRs; every fact has a source URL and a `checked` date; unconfirmed values get `"confirm": true` and the UI's marker; never guess a number or a time.
- **Live data policy (owner, 2 Dec 2026):** poll every 10 minutes only where the site doesn't restrict public data use; where terms restrict reuse, once a day at most (as Les 3 Vallées, Paradiski) or not at all. Record the choice per area in `NOTES.md`.
- **Blocked or refused sources: don't work around** (no mirrors, caches, other tools). Already known: winter.intermaps.com (robots), dolomitisuperski.com (403).
- **Running side by side with the sister plan (both plans have this same list):**
  - Work only in your own worktree and branches: this plan `release/areas-austria-italy`, `aust/shared`, `area/<slug>`; the sister plan `release/areas-west`, `west/shared`, `area/<slug>`. Never check out, rebase or edit the other plan's branches.
  - Area branches touch only `source/regions/<slug>/` and that area's tests.
  - Shared code changes go only on your plan's shared branch, are additive, and leave every existing area's files byte-identical. **This plan owns** the `at-05` and `aineva` blocks of `source/app/avalanche.js` and their trip API `conditions` code. **The West plan owns** the `meteofrance` block (and any Andorra source) and the piste scheme (`difficulty`) code, plus anything Andorra/Bulgaria-specific. If you need a change in a file the other plan owns, write it as a request in your `SESSION-STATE.md`; the joint Check makes it.
  - New live adapters: one block per area with a `// area: <slug>` marker, on your shared branch. Generated files (`db/api/*` from the `sync_*.mjs` scripts) are rebuilt by re-running the script at the joint Check, never merged by hand.
  - **Nobody but the joint Check** runs `publish.py` or writes `regions/`, `regions/catalogue.json`, `db/migrations/`, the built `index.html` or `version.json`.
  - **Overpass:** one caller at a time per plan, plain client User-Agent, `Accept: */*`, reuse cached answers. On 406/429/502 wait 10 minutes and retry; don't switch to another Overpass server.
  - **Research agents:** at most 5 running at once per plan (10 across both).
  - **Perf numbers:** don't run `perf_bench` during work sessions (two sessions on one Mac skew it); the joint Check runs it on a quiet machine. Functional checks and screenshots are fine.
  - **Local servers:** this plan uses port 8701 for page checks and screenshots, the sister plan 8702.
  - Tooling: reuse the Python venv path in the five-more-areas `SESSION-STATE.md` read-only; if it's gone, build your own inside your worktree.
- Live changes (merge to main, GitHub Pages, Neon migrations/seeds, App Store/TestFlight, contacting operators or tourist offices, paying for data, deleting data): never during work sessions. Add to the go-live list in `SESSION-STATE.md`.
- Changing scope: note it for the joint Check; ask only if it truly can't wait.
- Updates to the owner: short and plain, screenshots when an area is ready.
- No secrets in any file (Neon and API keys stay where they are kept today). Suggest at the joint Check that these rules go into a repo `CLAUDE.md`.

## 8. Definition of done (this plan)
- All five areas tick section 2, each with `NOTES.md`, `STATUS.md`, `VERIFY.md` (Verifier PASS or every FAIL explained).
- Phase 0 proven: existing 14 areas byte-identical, tests and screenshots unchanged.
- Area seeds re-runnable for all five; nothing applied.
- `release/areas-austria-italy` holds everything, one PR (or merge commit with a write-up) per area into it; go-live list complete; `SESSION-STATE.md` says "Ready for joint Check".
- After the joint Check: both plans merged, `publish.py` run once, full regression and perf pass, owner has one go-live list.

## 9. First moves
1. On the Mac: `git fetch`; confirm origin/main is still `a23c18d` and `release/five-more-areas` is `1052435` or newer. If main now contains the five-more-areas work, base on main; else on `release/five-more-areas`. Note what changed in `SESSION-STATE.md`.
2. Create worktree `.worktrees/areas-austria-italy` on `release/areas-austria-italy`; copy this plan to `docs/areas-austria-italy/ski-app-areas-austria-italy.md`; create `docs/areas-austria-italy/SESSION-STATE.md`; commit.
3. Start research (E1–E6) for all five areas in the background, 5 agents at a time, Obertauern and Kitzbühel first.
4. Start the Scout (B); then the Foundation builder (C) on Phase 0.
5. Terrain test (D) and report.
6. When Phase 0 passes and is merged, build Obertauern (Session 2 starts).

## 10. Agents and sub-agents

### Chain of command
```
Lead (main session)
├── Scout (B) · Foundation builder (C) · Pipeline & terrain (D) · QA/Regression (H)   → report to Lead
├── Researchers per area: E1 Runs · E2 Lifts · E3 Huts & après · E4 Town spots · E5 Live, transport & avalanche · E6 Seasons & trip finder
├── Area builder (F), one per area, own worktree
└── Verifier (G), one fresh per area → reports to Lead
```
Five areas in sequence through build: no Heads; the Lead coordinates directly.

### Team table
| ID | Agent | Type | Model | Effort | How many | Runs when | Writes code |
|---|---|---|---|---|---|---|---|
| B | Scout | Explore | Haiku | medium | 1 | Session 1 start | no |
| C | Foundation builder | general | Opus | high | 1 | after B | yes (`aust/shared`) |
| D | Pipeline & terrain | general | Sonnet | high | 1 | Session 1, parallel to C | yes (pipeline only) |
| E1–E6 | Researchers | general | Sonnet | medium | 6 per area (30) | Session 1, background, 5 at a time | no (JSON/MD only) |
| F | Area builder | general | Sonnet | high | 1 per area | after its research and Phase 0 | yes (own worktree) |
| G | Verifier | general | Sonnet | medium | 1 per area | after F signs off | no |
| H | QA/Regression | general | Haiku | medium | after every merge | after every merge | no |

### Rules for every agent
- Stay inside your card. If you need something outside it, stop and report to the Lead.
- Stop at about 60 tool calls (Verifiers 40). If not done, write a short handback (done, left, file paths) and report; the Lead resumes you or starts a fresh agent from it.
- Every fact has a source link and a checked date. Anything unconfirmed is `"confirm": true`. Never guess a number.
- Never copy copyrighted text, images or designs. Facts only.
- Report back with a short summary: what you did, counts, gaps, conflicts, file paths.
- Never spend money, publish, contact outside people, touch production data or Neon, push to main, or touch the sister plan's branches.

### Job cards

#### B. Scout (Explore, 1)
**Job:** confirm section 3's "built for one case" table and find anything else the five areas will trip on.
- **Model / effort:** Haiku, medium. Read-only mapping.
- **Size:** about 40 tool calls.
- **Starts when:** Session 1 start.
- **Input:** `source/app/avalanche.js`, `db/api/*`, `db/sync_conditions.mjs`, `source/pipeline/*`, `docs/five-more-areas/SCOUT.md` (last run's map; only report what changed or is new).
- **Output:** `docs/areas-austria-italy/SCOUT.md`: file:line, what, what it should read from.
- **May touch:** that file only.
- **Reports to:** Lead.
- **Done when:** every row of section 3's table has a file:line or "not found".

#### C. Foundation builder (1)
**Job:** Phase 0 (section 4): `at-05`, and the Cortina bulletin decision. Don't split this card.
- **Model / effort:** Opus, high. Safety-relevant avalanche gate in shared code.
- **Size:** about 60 tool calls.
- **Starts when:** SCOUT.md exists.
- **Does:** source in app + API (`sync_conditions.mjs`), licence check, fixtures and tests, `AT05.md`, Veneto finding.
- **Output:** branch `aust/shared`, tests, before/after screenshots in `docs/areas-austria-italy/screens/`.
- **Never:** change any existing area's data files; touch the piste scheme code or the `meteofrance` block (sister plan owns them).
- **Reports to:** Lead.
- **Done when:** section 4's "done when" passes and H confirms no regression.

#### D. Pipeline & terrain (1)
**Job:** terrain access test (section 5); wire any new DEM into `regionkit/dem.py` and `run_facts.py`.
- **Model / effort:** Sonnet, high. External data access with edge cases.
- **Size:** about 60 tool calls.
- **Output:** `docs/areas-austria-italy/TERRAIN.md` (works or not, licence, resolution, fallback); pipeline changes on `aust/shared`.
- **Reports to:** Lead.
- **Done when:** each area has a named terrain source or written fallback, and `run_facts.py` runs on a test box per new source.

#### E1–E6. Researchers (6 per area)
Same cards as the last plan's section 10 (E1 Runs, E2 Lifts, E3 Huts & après, E4 Town spots, E5 Live & transport, E6 Seasons & trip finder) and `docs/five-more-areas/RESEARCH_BRIEF.md`, with these changes:
- **Model / effort:** Sonnet, medium. Per-topic research to a spec. **Size:** about 60 tool calls each.
- **Output:** straight into `source/regions/<slug>/research/` in the build's field names (copy Mayrhofen's or Gudauri's `research/` shapes).
- **E2 Lifts:** open/close per lift by date range; mid-season closures as `closed`; Kitzsteinhorn/K-ONNECTION and Schmittenhöhe's new Kapellenbahn named; Sölden glacier lifts with their own dates; Cortina Skyline gondola.
- **E5 Live, transport & avalanche:** operator live page or feed and its terms, with the polling decision (section 7); bus lines with stops and per-stop first/last times and `lift_access` rows; prefer open GTFS with a licence (Austrian national/VVT/SVV feeds; Dolomiti Bus); avalanche region ids per area proven by polygon (Euregio AT-07 for Kitzbühel and Sölden; AT-05 for Obertauern, Zell am See–Kaprun, Hollersbach; Cortina per section 4).
- **E6:** season dates from the operator page; Booking.com/Airbnb queries per main town; `tripPrice` in EUR with a source; plain description; level split is filled from the map after the build.
- **Reports to:** Lead. **Done when:** each file parses, counts match, every value has a source or `confirm`.

#### F. Area builder (1 per area, own git worktree)
**Job:** build one area from its research: `source/regions/<slug>/` (copy Mayrhofen's structure), `build_region.py`, `run_facts.py`, `slope_grid.py`, weather points, avalanche ids, live adapter if allowed (on `aust/shared`, via the Lead), `assemble.py` checks, `bookingTowns`, area seed.
- **Model / effort:** Sonnet, high. Known pipeline, messy data.
- **Size:** about 60 tool calls per round; expect 2–3 rounds (build → app checks and screenshots → verifier fixes). The Lead resumes the same builder with a numbered list.
- **Branch:** `area/<slug>` from `release/areas-austria-italy`. Shared code changes go to the Lead, never in the area branch. No `publish.py`.
- **Output:** the area folder, `NOTES.md`, `STATUS.md`, screenshots.
- **Reports to:** Lead. **Done when:** every section 2 box is ticked or explained in `NOTES.md`.

#### G. Verifier (1 per area, fresh)
**Job:** independent check of one finished area. A check, not a rebuild.
- **Model / effort:** Sonnet, medium. **Size:** about 40 tool calls.
- **Spot-check list:** 10 lifts (altitudes, hours, direction), 10 runs (name, number, colour, length), 5 huts (hours, phone), 3 well-known runs' length and drop vs the model within 5% (Streif on the Hahnenkamm; Sölden's glacier World Cup slope; Cortina's Olympia delle Tofane), bus times at 3 stops, avalanche ids and that the brief shows the right bulletin, season dates, one cross-sector route (Obertauern full circuit; Kitzbühel town → Resterhöhe; Sölden village → Rettenbach glacier; Zell am See → Kitzsteinhorn by bus and K-ONNECTION; Cortina town → Cinque Torri via the Skyline gondola).
- **Output:** `source/regions/<slug>/VERIFY.md`: PASS or FAIL per item with source.
- **Reports to:** Lead (not the builder). **Done when:** every item checked.

#### H. QA/Regression
**Job:** after each merge into `release/areas-austria-italy`, run all test suites (per-file runs; the combined run aborts on the DB-only test), `perf_verify`, screenshot Campiglio and Les 3 Vallées and diff. No `perf_bench` (section 7).
- **Model / effort:** Haiku, medium. Run and report. **Size:** about 40 tool calls.
- **Output:** `docs/areas-austria-italy/REGRESSION.md` (append). **Done when:** pass, or each regression listed before the next merge.

### The order, with agents
1. Lead starts E1–E6 (5 at a time, all areas, background) and B.
2. B done → C (Phase 0). D alongside.
3. C and D done → H → Lead merges `aust/shared` into the release branch.
4. Per area, in section 6's order: F builds → G verifies → F fixes → Lead checks fixes from the data → H → Lead merges → short update with screenshots to the owner. Start the next area's builder while the previous area's verifier runs.
5. Session 4 end: "Ready for joint Check" → joint Check (section 13).

### Leave a trail
Research in `source/regions/<slug>/research/`, decisions in `NOTES.md`, per-area `STATUS.md` and `VERIFY.md`, `docs/areas-austria-italy/{SCOUT,TERRAIN,AT05,REGRESSION}.md`, one PR or merge write-up per area. Commit as you go.

## 11. Handback
Write `docs/areas-austria-italy/ski-app-areas-austria-italy-handback.md` at the end of Session 4 (the joint Check adds its results):
- What was done, with commits/PRs
- What's left and why (e.g. Cortina avalanche, terrain fallbacks, live sources refused)
- Decisions made, and anything the owner must confirm (each with a recommendation)
- Where the real state differed from section 3
- Which already-live areas `at-05` could now cover

## 12. Research pack (done before handover)
| Topic | Finding / decision | Source | Checked | Confirm? |
|---|---|---|---|---|
| Why these five | Dutch: 81% choose Austria, 70% Tirol (as in the last plan); Obertauern and Zell am See–Kaprun are Dutch staples; Kitzbühel and Sölden are the best-known Austrian names; Italy in Israelis' top five; Cortina hosted the 2026 Olympics | snowplaza.nl survey 2025/26; jpost.com/consumerism/article-885126; il Sole 24 Ore | 6–7 Dec 2026 | no |
| Season dates | Section 6 table | as listed | 7 Dec 2026 | re-check on operator pages |
| Salzburg avalanche | LWD Salzburg CAAMLv6 JSON on static.lawinen-warnung.eu (same host as `at-08`) and on static.avalanche.report EAWS JSON; region ids AT-05-01…AT-05-21 (e.g. Niedere Tauern Alpenhauptkamm AT-05-04, Niedere Tauern North AT-05-08, Glocknergruppe North AT-05-10, Kitzbühel Alps Glemmtal AT-05-14, Oberpinzgau AT-05-15) | static.lawinen-warnung.eu bulletin files; static.avalanche.report | 7 Dec 2026 | licence and `latest` path: C confirms; area ids by polygon: E5 |
| Tirol avalanche | Euregio (`euregio`, already supported) | avalanche.report | known | ids by polygon |
| Cortina avalanche | Veneto (ARPAV); not in today's AINEVA groups | — | 7 Dec 2026 | C finds an open CAAML or ships "not rated" |
| Zell am See–Kaprun | K-ONNECTION 12 km lift axis Kaprun → Maiskogel → Kitzsteinhorn; new Kapellenbahn 8-seat chair on the Schmittenhöhe from Dec 2026 | kitzsteinhorn.at press text; b2b.austria.info | 7 Dec 2026 | names in E2 |
| Kitzbühel link | Whole Hahnenkamm–Fleckalm–Pengelstein–Jochberg–Resterhöhe link open from 11 Dec 2026 | alpenparks.at | 7 Dec 2026 | yes (kitzski.at) |
| Sölden opening | 12 Nov (bergfex) vs 4 Dec "partial" (austria.info) | bergfex.at; austria.info | 7 Dec 2026 | yes (soelden.com) |
| Cortina | Season start 28 Nov 2026; Col Gallina first on 27 Nov; Cortina Skiworld consortium; dolomitisuperski.com refuses requests (403) | dolomiti.it; il Sole 24 Ore | 7 Dec 2026 | dates on cortinadolomiti.eu |
| Terrain | Salzburg/Tirol/Veneto open DEMs untested; GLO-30 fallback | — | not tested | D tests |

## 13. Sessions (4 work + the joint Check)
| Session | Goal | Model | Effort | Ends when |
|---|---|---|---|---|
| 1 | Research all five; Scout; Phase 0 (`at-05`, Cortina bulletin); terrain test | Opus | high | `aust/shared` merged, H passes, TERRAIN.md written |
| 2 | Build Obertauern and Kitzbühel | Sonnet | high | both verified and merged |
| 3 | Build Sölden and Zell am See–Kaprun | Sonnet | high | both verified and merged |
| 4 | Build Cortina; `bookingTowns`, `tripPrice`, area seeds for all five; handback; "Ready for joint Check" | Sonnet | high | Cortina merged, seeds re-runnable, state says ready |
| Joint Check (shared with the sister plan) | Merge both plans, publish once, full regression and perf, iOS build, one go-live list | Opus | medium | owner confirms the go-live list; then go live |

- `docs/areas-austria-italy/SESSION-STATE.md`: current session, branches and commits, done/left/blocked, decisions, running agents, escalated models, requests for files the sister plan owns, **go-live list**, next start prompt with its model and effort.
- Session switch: commit → update SESSION-STATE → 3–5 line update to the owner → start the next session yourself if the environment allows, else give the one-line start prompt → stop.
- Early hand-off: re-plan the remaining sessions so the total stays 4 + the joint Check.
- Start prompt: "[Start on <model>, <effort> effort.] Continue the Austria–Italy areas plan. Read docs/areas-austria-italy/ski-app-areas-austria-italy.md and docs/areas-austria-italy/SESSION-STATE.md. You are Session N. Confirm state and that you're on the model in section 14, do only Session N's work, finish with the session switch."

### The joint Check (same text in both plans)
- **Starts when** both `docs/areas-austria-italy/SESSION-STATE.md` and `docs/areas-west/SESSION-STATE.md` say "Ready for joint Check". The plan that finishes second starts it. The plan that finishes first writes "Ready for joint Check", tells the owner in one line that it's waiting for the other plan, and stops.
- **Does:** fetch; if main now holds the five-more-areas work, rebase both release branches on main; create `release/ten-more-areas` and merge `release/areas-austria-italy` then `release/areas-west`; make the requests each plan left for the other's files; resolve shared-code conflicts by hand, generated files by re-running `db/sync_conditions.mjs`, `sync_wx.mjs`, `sync_live_parsers.mjs`; run `publish.py` once (ten hidden catalogue entries, next catalogue seed migration, built page); full test run; `perf_verify`; `perf_bench` on a quiet Mac for the biggest new areas (Verbier 4 Vallées, Alpe d'Huez) vs Les 3 Vallées and Paradiski; screenshots of Campiglio and Les 3 Vallées; iOS build compiles; `minApp`/app feature level right for any new feature; one combined go-live list (both plans + anything still pending from five-more-areas) with a recommendation per item; append results to both handbacks.
- **Ends when:** the owner confirms the go-live list; only then does anything go live.
- Start prompt: "[Start on Opus, medium effort.] Run the joint Check for the Austria–Italy and West areas plans. Read docs/areas-austria-italy/ski-app-areas-austria-italy.md section 13, docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md section 13, and both SESSION-STATE.md files. Confirm both say Ready for joint Check and that you're on Opus medium, then do the joint Check and send the owner one go-live list."

## 14. Model plan (read before any work starts)
| Session / agent | Model | Effort | Why |
|---|---|---|---|
| Session 1 (Lead) | Opus | high | Plans 30 research agents, new avalanche source, parallel-run rules |
| Sessions 2–4 (Lead) | Sonnet | high | Building on a proven pipeline; Opus only via an agent if shared code must change |
| Joint Check | Opus | medium | Merges two plans' shared code and judges readiness across ten areas |
| B Scout | Haiku | medium | Read-only mapping |
| C Foundation | Opus | high | Shared code, safety gate |
| D Pipeline & terrain | Sonnet | high | External data access |
| E1–E6 Researchers | Sonnet | medium | Per-topic research to a spec |
| F Area builders | Sonnet | high | Known pipeline, messy data |
| G Verifiers | Sonnet | medium | Spot-check list |
| H QA | Haiku | medium | Run and report |
- Allowed: Opus, Sonnet, Haiku. Effort low, medium or high only. Never Fable, never above high.
- The Lead passes `model` and `effort` exactly as listed every time it starts an agent; agents otherwise inherit the session's model.
- Anything not listed: Sonnet, medium. Opus only for shared foundations, production data or safety logic.
- Escalation: fails its "done when" twice or stuck → one step up (effort first, then model), noted in STATUS.md. Never step down mid-task.
- First message of each session: confirm the model and effort match this table; if not, tell the owner before working. (The last run's Check ran on Sonnet instead of the planned Opus: don't repeat that.)
