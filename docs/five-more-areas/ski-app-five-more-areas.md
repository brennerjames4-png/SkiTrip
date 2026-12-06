# Five more ski areas: Paradiski, Ischgl–Samnaun, Zermatt–Cervinia, Mayrhofen, Gudauri

Read the repo's `README.md`, `docs/NEXT_PHASE_FIVE_AREAS.md` (the first five-areas plan: its section 2 checklist is reused here), `docs/REMOTE_AREAS.md` and `docs/new-areas/ski-app-new-areas-research-followup.md` first. This file plans the next five areas, researched and built to the same depth as the nine already live.
Plan written 6 Dec 2026, from `brennerjames4-png/SkiTrip` origin/main `a23c18d` (SkiTrip 2.0 released, nine areas visible).
Size: L. Five large areas, research and build, two new countries (Switzerland, Georgia) and a new avalanche source.

> **Start here**
> - Goal: add five well-known areas where paying groups go, each with everything Campiglio has.
> - First 3 moves: (1) pull main and confirm it is still `a23c18d` or note what moved; (2) start all research agents in the background (section 10, cards E1–E6, all five areas); (3) Foundation: add the Swiss SLF avalanche source and the multi-country fields (section 4).
> - Done when: all five areas pass section 2, sit on `release/five-more-areas` with screenshots, and the owner has the go-live list.
> - Start this session on: Opus, high effort (full model plan: section 14).
> - Wait for first: nothing. `local/motion-wake` on the owner's Mac (2 commits, not pushed) touches the built `index.html` and `version.json`; rebuild those with `publish.py` after it lands (section 3).
> - Sessions: 4 work sessions + 1 final Check (section 13).
> - Live changes (merging to main, Pages deploy, Neon migrations or seeds, App Store, outside contact, spending): never during work sessions. Add each to the go-live list; the owner confirms once at the Check.

---

## 1. What the owner asked for
> "take a look at the next locations you want to add to the ski app. make them well known - where we will get expected customers."

Then, after the recommendation below:
> "lets do it. prep the handover. will stay on this account - no more jumpoing between"

What "stay on this account" means for this plan: **all research is done by this Claude Code environment's own agents, with the repo.** The earlier split (a second Claude account making research packs, then `pack2app.py` converting them) is retired. Agents write the build's own field names directly. `pack2app.py` stays for old packs; don't use it for these five.

### Scope (settled)
| # | Owner's name | Exactly what to build | Why it's on the list |
|---|---|---|---|
| 1 | Paradiski | **La Plagne + Les Arcs/Peisey-Vallandry + Villaroger**, linked by the Vanoise Express. Villages: Plagne Centre, Aime 2000, Plagne Villages, Plagne Soleil, Belle Plagne, Plagne Bellecôte, Plagne 1800, Montchavin–Les Coches, Champagny-en-Vanoise, Montalbert; Arc 1600, 1800, 1950, 2000, Peisey, Vallandry, Villaroger; Bourg-Saint-Maurice funicular (Arc-en-Ciel) as a transport link. 425 km. | Most visited ski area in the world; big British chalet and family market |
| 2 | Ischgl | **Silvretta Arena Ischgl/Samnaun**: Ischgl (AT) + Samnaun (CH) incl. Samnaun-Ravaisch double-decker and the Alp Trider Sattel side. 239 km, 46 lifts. Galtür (Silvapark) out. | Top-ranked Alps resort for popularity; party groups of friends |
| 3 | Zermatt | **Matterhorn Ski Paradise**: Zermatt (Sunnegga–Rothorn, Gornergrat incl. the rack railway, Schwarzsee–Trockener Steg–Matterhorn Glacier Paradise) + Breuil-Cervinia + Valtournenche (IT). Zermatt's own km: UNCHECKED, confirm; Cervinia + Valtournenche add 160 km. | The bucket-list name people share; first Swiss area; groups get split across the border |
| 4 | Zillertal (my choice: **Mayrhofen**) | **Mayrhofen ski area (Mountopolis)**: Penken, Horberg, Finkenberg, Rastkogel, Eggalm, plus Ahorn (own gondola from the village, not lift-linked: walk/bus link). 142 km, 61 lifts. | Dutch market (Tirol is their first choice) and big with British groups. Chosen over Zillertal Arena/Gerlos because it's the name more people search for. |
| 5 | Gudauri or Bansko (my choice: **Gudauri**) | **Gudauri, Georgia**: the whole lift-linked area incl. Kobi/Kobi–Gudauri gondolas and the new Kikilo lifts. Size: sources disagree (35 / 52 / 76 km); measure it from OSM. | Israelis' number one ski destination this winter; the owner's home market. Chosen over Bansko because it leads Israeli demand. |

- **Out for now (ask before adding):** Zillertal Arena/Gerlos, Hintertux Glacier, Sölden, Bansko, Galtür, Chamonix, Kitzbühel, Zell am See/Kaprun, Abondance/Roc d'Enfer, Alpe di Siusi, Cortina. Live status and avalanche configs for the four areas from the last batch (Sella Ronda, SkiWelt, Skicircus, Portes du Soleil) are also out, but note in the handback which of them the new SLF source would cover (Champéry/Morgins in Portes du Soleil).
- **Size:** Paradiski is the second largest linked area (425 km) and bigger than Les 3 Vallées' heavy parts on lift count; it's the performance test. Gudauri is the smallest.

## 2. What "done" means for each area
Each area ticks every box in **section 2 of `docs/NEXT_PHASE_FIVE_AREAS.md`** (map and terrain, towns, places, routing and live data, everything else that works for Campiglio). Plus these, which later work added:
- [ ] `run_facts.json` (avg, max, pitch50, aspect, sunByHour, fit) from the best open terrain for that country (section 12), GLO-30 only as fallback, marked "approximate"
- [ ] `slope.json` slope grid
- [ ] Day Planner works on the area (level bands as the owner set them on 3 Dec 2026)
- [ ] Weather: `weather.points[]` (10 points) and a chosen `weather.model`; trip API `weather` answers for the area
- [ ] Avalanche: `region.json` `avalanche {source, regionIds}`; Advanced Plus conditions brief works, or the area is "not rated" with no off-piste content (Gudauri, unless a rated CAAML source is found)
- [ ] Live lift and slope status from an allowed source, or a written reason in `NOTES.md` why not
- [ ] Bus links with per-stop times where published (Paradiski navettes, Ischgl/Samnaun buses, Zermatt e-buses, Mayrhofen ski bus, Gudauri none expected)
- [ ] Area picker card, country filter (adds CH and GE), trip finder card with level split and Booking.com/Airbnb links per main town
- [ ] Catalogue entry + `db/gen_regions.mjs` seed SQL generated (not applied)
- [ ] `source/regions/<slug>/NOTES.md`, `STATUS.md`, `VERIFY.md` written, as for the last four areas
- [ ] iPhone-sized screenshots: overview, a run card, a hut card, Day Planner, Advanced Plus brief

## 3. Current state (checked 6 Dec 2026, not remembered)
- **Live areas (catalogue, all visible):** campiglio-dolomiti, les-3-vallees, livigno, portes-du-soleil, sella-ronda, ski-arlberg, skicircus-saalbach, skiwelt, tignes-val-disere (+ hidden `_stub`).
- **Pipeline:** `source/pipeline/build_region.py <slug>` with `regionkit/` (dem, fetch, landcover, pistes, places, towns, report, unconfirmed); `run_facts.py`, `slope_grid.py`, `assemble.py`, `publish.py`, `db/gen_regions.mjs`. Per-area folders `source/regions/<slug>/` with `build.py`, `scope.py`, `prep_research.py`, `research/`, `checks/`. Use the Portes du Soleil folder as the template (newest).
- **Avalanche sources supported** (`region.json` `avalanche.source`): `euregio`, `at-08` (Vorarlberg), `aineva`, `meteofrance`. **No Swiss source** (needed for Samnaun and Zermatt). Georgia has none.
- **Live status parsers** (`source/app/live_parsers.js`, synced to the API by `db/sync_live_parsers.mjs`): Livigno, Ski Arlberg, Tignes, Les 3 Vallées (Lumiplay). None for the new five yet.
- **Weather:** every area except Campiglio uses `best_match`. Check what `best_match` resolves to in Georgia (outside the European high-res models).
- **What the plan depends on that's built for one country/currency/language:**
  | Where | What | Read from instead |
  |---|---|---|
  | `region.json` `country` (single code) | Ischgl–Samnaun and Zermatt–Cervinia span two countries | add `countries: [..]` (keep `country` as the main one); picker filter and avalanche source per sub-area |
  | `region.json` `difficulty` (`it`/`fr`/`at`) | Swiss and Georgian colour schemes; Cervinia uses Italian colours inside a Swiss area | check `difficulty` handling; per-sub-area if needed |
  | Area picker country filter (`fbd372e`) | no CH or GE | add both |
  | Lift pass / prices text, if any is shown | CHF and GEL | grep for `€` and currency strings; show local currency |
  The Scout (card B) confirms each with file:line before Phase 0 starts.
- **In flight elsewhere:**
  | Branch / session / local | What | Same files? | Decision |
  |---|---|---|---|
  | `local/motion-wake` (owner's Mac, 2 commits, not pushed) | Ski-day GPS motion wake, iPhone build 3 | built `index.html`, `source/app/index.html`, `version.json`, `strava.js`, iOS files | Go ahead. Area work touches `regions/`, `source/regions/`, `db/`. Before merging, rebase on main and re-run `publish.py` so the built `index.html` carries both. |
  | Owner's old `main` checkout (at `ff79c91`, uncommitted edits to `nav.js`, `index.html`) | Old local edits | no | Leave it alone. Work in a fresh worktree. |
  | Many prunable worktrees on the owner's Mac | Merged branches | no | Leave them; mention in the handback that they can be pruned. |

## 4. Phase 0: foundation
Target: the app can hold a two-country area and read a Swiss avalanche bulletin, and nothing that works today changes.
1. **SLF avalanche source.** Add `slf` to `avalanche.js` and the trip API `conditions` action (CAAMLv6 from SLF's open bulletin API; confirm the endpoint and licence first and write them in `NOTES.md`). Region ids for Samnaun and Zermatt. Same gates as the other sources (current + ≤ 24 h old, highest danger across regions, unrated → no off-piste content).
2. **Multi-country areas:** `countries[]` in `region.json`, picker filter, avalanche `source` allowed per region id group (Ischgl: euregio + slf; Zermatt: slf + aineva or Valle d'Aosta's own CAAML, confirm which publishes Valtournenche/Cervinia).
3. **Difficulty colours** for CH and GE (Swiss scheme is blue/red/black like Austria; Georgia uses green/blue/red/black; confirm from the official piste maps) and per-sub-area colours where a two-country area mixes schemes.
4. **Currency/locale strings** found by the Scout.
Done when: all existing tests pass unchanged (`node --test tests/**/*.test.mjs`, groups tests, areas checks, chip check, `perf_verify` same known failures only), screenshots of Campiglio and Les 3 Vallées match before/after, and a test fixture area with `countries:['AT','CH']` and an SLF bulletin fixture renders the brief.

## 5. Phase 1: the pipeline
The pipeline is proven on nine areas. Only two things are new:
- **Terrain access test first** (report before building): swisstopo swissALTI3D (CH), the Valle d'Aosta regional DTM (IT side of Cervinia), IGN RGE ALTI (Paradiski, already used), Tirol open government DGM (Ischgl, Mayrhofen; last time Tirol didn't answer and Arlberg fell back to GLO-30, try again), Georgia: no national open DEM known, so GLO-30 "approximate" unless one is found.
- **Research goes straight into the build's own JSON** (`research/` files the build reads), no converter.

## 6. Phase 2: the areas, in this order
1. **Ischgl–Samnaun**: mid-size and exercises everything new (two countries, SLF, Austrian + Swiss data). Proves Phase 0.
2. **Paradiski**: biggest customer value and the performance test (425 km).
3. **Zermatt–Cervinia**: two countries again plus a rack railway (Gornergrat) as a lift type; builds on what Ischgl proved.
4. **Mayrhofen**: Austrian pattern already known (SkiWelt, Skicircus, Arlberg); Ahorn as a separate sector linked by walk/bus.
5. **Gudauri**: smallest, but thinnest data (OSM quality, no live feed, no avalanche bulletin expected). Last, so data gaps don't block the others.

### Facts (checked 6 Dec 2026)
| Area | Season 2026/27 | Size | Source |
|---|---|---|---|
| Paradiski | 12 Dec 2026 – 24 Apr 2027; Vanoise Express link only to 17 Apr 2027 | 425 km, 260 runs | skipass-laplagne.com/en/tarifs; lesarcs.com/en/discover-les-arcs/les-arcs-destination/paradiski |
| Ischgl–Samnaun | 26 Nov 2026 – 2 May 2027 | 239 km, 46 lifts (skiresort.info says 45) | ischgl.com/en/winter/operating-times-prices/ikon-pass; ischgl.com/en/silvrettaseilbahnag/winter/news-winter |
| Zermatt | Glacier Paradise from 1 Nov 2026; Sunnegga–Rothorn and Gornergrat from 28 Nov 2026; to 2 May 2027 | UNCHECKED, confirm | matterhornparadise.ch ski pass page (via pixidia.com summary, confirm on the operator page) |
| Breuil-Cervinia / Valtournenche | Breuil 24 Oct 2026 – 2 May 2027; Valtournenche from 28 Nov 2026 | +160 km with the International pass | cervinia.it/en; zermatt.swiss ski pass page |
| Mayrhofen | 4 Dec 2026 – 11 Apr 2027 (Penken, Horberg); Ahorn from 12 Dec 2026. Penkenbahn 08:30–17:00 to 24 Dec, then 08:00–17:00 | 142 km, 61 lifts | mayrhofen.at/en/stories/prices-and-opening-hours-winter |
| Gudauri | 20 Dec 2026 (operator MTA) – about 18 Apr 2027; one aggregator says 2 Jan – 11 Apr 2027, so trust the operator | 35 / 52 / 76 km depending on source: measure | madloba.info (quoting MTA, 28 Oct 2026); skiresort.com; onthesnow; Wikipedia |
Re-check every date on the operator's own page before seeding.

## 7. Rules
- Carried over from `docs/NEXT_PHASE_FIVE_AREAS.md` section 6: no Google imagery or copied map art (official maps only in `source/reference/<slug>/` for facts), OSM/ODbL and DEM attribution in help text, huts and town spots in separate layers, real local time for the sun, test at iPhone size, branches + PRs.
- **Live data policy (owner, 2 Dec 2026):** pull a live source every 10 minutes only where the site doesn't restrict public data use; where terms restrict reuse, pull once a day at most (as Les 3 Vallées) or don't use it. Write the choice per area in `NOTES.md`.
- **Blocked or refused sources: don't work around** (no mirrors, caches, other tools). Note them. Also already known as blocked: winter.intermaps.com (robots), dolomitisuperski.com (403).
- Every fact has a source URL and a `checked` date; unconfirmed values get `"confirm": true` and the UI's unconfirmed marker. Never guess a number or a time.
- Live changes (merge to main, GitHub Pages, Neon migrations/seeds, App Store/TestFlight, contacting operators or tourist offices, paying for data): never during work sessions. Add to the go-live list in `SESSION-STATE.md`.
- Changing scope: note it for the Check, don't stop to ask unless it truly can't wait.
- Updates to the owner: short and plain, screenshots when an area is ready.
- Standing rules live in the repo's `CLAUDE.md`; follow it. No secrets in any file (Neon and API keys stay where they are kept today).

## 8. Definition of done (whole phase)
- All five areas tick section 2, each with `NOTES.md`, `STATUS.md`, `VERIFY.md` (Verifier PASS).
- Phase 0 proven: existing nine areas unchanged (tests + before/after screenshots).
- `perf_bench.mjs` on Paradiski is no worse than on Les 3 Vallées; Campiglio no worse than before.
- Area switching works on the website and in the iOS build, offline for downloaded areas.
- Seed SQL generated for all five; nothing applied.
- `release/five-more-areas` holds everything, one PR per area into it, go-live list complete.

## 9. First moves
1. Pull latest; confirm origin/main is `a23c18d` or list what changed and adjust section 3.
2. Create `release/five-more-areas` from main and `SESSION-STATE.md` at `docs/five-more-areas/SESSION-STATE.md`.
3. Start research agents E1–E6 for all five areas in the background (batches of about 6 to avoid rate limits).
4. Start the Scout (B); then the Foundation builder (C) on Phase 0.
5. Terrain access test (D) and report.
6. When Phase 0 passes, build Ischgl–Samnaun.

## 10. Agents and sub-agents

### Chain of command
```
Lead (main session)
├── Scout (B) · Foundation builder (C) · Pipeline & terrain (D) · QA/Regression (H)   → report to Lead
├── Research team per area: E1 Runs · E2 Lifts · E3 Huts & après · E4 Town spots · E5 Live & transport · E6 Seasons & trip finder
├── Area builder (F), one per area, own worktree
└── Verifier (G), one fresh per area → reports to Lead
```
Five areas run in sequence through build, so there are no Heads: the Lead coordinates the workers directly.

### Team table
| ID | Agent | Type | Model | Effort | How many | Runs when | Writes code |
|---|---|---|---|---|---|---|---|
| B | Scout | Explore | Haiku | medium | 1 | Session 1 start | no |
| C | Foundation builder | general | Opus | high | 1 | after B | yes |
| D | Pipeline & terrain | general | Sonnet | high | 1 | Session 1, parallel to C | yes (pipeline only) |
| E1–E6 | Researchers | general | Sonnet | medium | 6 per area (30) | Session 1, background | no (JSON/MD only) |
| F | Area builder | general | Sonnet | high | 1 per area | after its research is in and Phase 0 passed | yes (own worktree) |
| G | Verifier | general | Sonnet | medium | 1 per area | after F signs off | no |
| H | QA/Regression | general | Haiku | medium | after every merge | after every merge | no |

### Rules for every agent
- Stay inside your card. If you need something outside it, stop and report to the Lead.
- Stop at about 60 tool calls (Verifiers 40). If not done, write a short handback (done, left, file paths) and report; the Lead starts a fresh agent from it.
- Every fact has a source link and a checked date. Anything unconfirmed is `"confirm": true`. Never guess a number.
- Never copy copyrighted text, images or designs. Facts only.
- Report back with a short summary: what you did, counts, gaps, conflicts, file paths.
- Never spend money, publish, contact outside people, touch production data or Neon, or push to main.

### Job cards

#### B. Scout (Explore, 1)
**Job:** find everything in the app, API and pipeline that assumes one country, one avalanche source per area, one colour scheme or euros.
- **Model / effort:** Haiku, medium. Read-only mapping.
- **Starts when:** Session 1 start.
- **Input:** `source/app/*.js`, `db/api/*`, `source/pipeline/*`, `regions/*/region.json`.
- **Output:** `docs/five-more-areas/SCOUT.md`: file:line, what, what it should read from.
- **May touch:** that file only.
- **Reports to:** Lead.
- **Done when:** every row in section 3's hard-coded table has a file:line or "not found", plus anything new.

#### C. Foundation builder (1)
**Job:** Phase 0 (section 4), start to finish. Don't split this card.
- **Model / effort:** Opus, high. Shared code and the safety-relevant avalanche gate.
- **Starts when:** SCOUT.md exists.
- **Does:** SLF source (app + API, kept in sync with `db/sync_conditions.mjs`), `countries[]`, picker filter CH/GE, difficulty colours, currency strings, fixtures and tests.
- **Output:** branch `five/foundation`, tests, before/after screenshots in `docs/five-more-areas/screens/`.
- **Never:** change any existing area's data files.
- **Reports to:** Lead.
- **Done when:** section 4's "done when" passes and H confirms no regression.

#### D. Pipeline & terrain (1)
**Job:** test terrain access per country (section 5) and wire any new DEM into `regionkit/dem.py` and `run_facts.py`.
- **Model / effort:** Sonnet, high. External data access with edge cases.
- **Output:** `docs/five-more-areas/TERRAIN.md` (what works, licence, resolution, fallback); pipeline changes on `five/pipeline`.
- **Reports to:** Lead.
- **Done when:** each area has a named terrain source or a written fallback, and `run_facts.py` runs on a small test box per new source.

#### E1–E6. Researchers (6 per area)
Same cards as `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (E1 Runs, E2 Lifts, E3 Huts & après, E4 Town spots, E5 Live & transport, E6 Seasons & trip finder), with these changes:
- **Model / effort:** Sonnet, medium. Per-topic research to a clear spec.
- **Output:** straight into `source/regions/<slug>/research/` in the build's field names (copy the Portes du Soleil `research/` files' shapes). No packs, no converter.
- **E2 Lifts:** opening and closing time per lift, by date range where it changes. Zermatt: the Gornergrat railway as lift type `train`. Paradiski: Vanoise Express link dates separately.
- **E5 Live & transport:** per area, find the operator's live lift/run page or feed, read its terms, and record the policy decision (section 7). Bus lines with stops and per-stop first/last times and `lift_access` rows (as the follow-up doc's job A specified). Prefer open GTFS with a licence: transport.data.gouv.fr (Savoie), opentransportdata.swiss (Zermatt, Samnaun PostBus), Austrian national/VVT feeds (Ischgl, Mayrhofen).
- **E5 also:** avalanche region ids per area (SLF, Euregio, Météo-France, AINEVA/Valle d'Aosta), and whether any rated bulletin covers Gudauri.
- **E6:** levels split from the map's own data once built; Booking.com/Airbnb links per main town; short description in plain words.
- **Reports to:** Lead. **Done when:** each file parses, counts match, every value has a source or `confirm`.

#### F. Area builder (1 per area, own git worktree)
**Job:** build one area from its research: `source/regions/<slug>/` (copy Portes du Soleil's structure), `build_region.py`, `run_facts.py`, `slope_grid.py`, weather points, avalanche ids, live parser if allowed, `assemble.py`, catalogue entry, seed SQL.
- **Model / effort:** Sonnet, high. Known pipeline, but every area has its own mess.
- **Branch:** `area/<slug>` from `release/five-more-areas`. Shared code changes go to the Lead, never in the area branch.
- **Output:** the area folder, `NOTES.md` (sources, checks, gaps), `STATUS.md`, screenshots.
- **Reports to:** Lead. **Done when:** every section 2 box is ticked or explained in `NOTES.md`.

#### G. Verifier (1 per area, fresh)
**Job:** independent check of one finished area. A check, not a rebuild.
- **Model / effort:** Sonnet, medium (raise to Opus medium for Zermatt if the cross-border routing or avalanche gate fails once).
- **Spot-check list:** 10 lifts (altitudes, times, direction), 10 runs (name, number, colour, length), 5 huts (hours, phone), 3 well-known runs' length and drop vs the model within 5%, bus times at 3 stops, avalanche region ids, season dates, one cross-sub-area route (Ischgl→Samnaun, Les Arcs→La Plagne via Vanoise Express, Zermatt→Cervinia, Penken→Ahorn, Gudauri→Kobi).
- **Output:** `source/regions/<slug>/VERIFY.md`: PASS or FAIL per item with source.
- **Reports to:** Lead (not the builder). **Done when:** every item checked.

#### H. QA/Regression
**Job:** after each merge into `release/five-more-areas`, run all test suites, `perf_verify`, `perf_bench` on the biggest area so far, and screenshot two existing areas.
- **Model / effort:** Haiku, medium. Run and report.
- **Output:** `docs/five-more-areas/REGRESSION.md` (append). **Done when:** the report says pass, or lists each regression before the next merge.

### The order, with agents
1. Lead starts E1–E6 (all areas, background) and B.
2. B done → C (Phase 0). D runs alongside.
3. C done → H → Lead merges `five/foundation` and `five/pipeline` into the release branch.
4. Per area, in section 6's order: F builds → G verifies → F fixes → G re-checks → H → Lead reviews and merges the area PR → short update with screenshots to the owner.
5. Check session (section 13).

### Leave a trail
Research in `source/regions/<slug>/research/`, decisions in `NOTES.md`, per-area `STATUS.md` and `VERIFY.md`, `docs/five-more-areas/{SCOUT,TERRAIN,REGRESSION}.md`, one PR per area into the release branch linking them. Commit as you go.

## 11. Handback
Write `ski-app-five-more-areas-handback.md` next to this file (in `docs/five-more-areas/`):
- What was done, with commit and PR links
- What's left and why (e.g. Gudauri live status, terrain fallbacks)
- Decisions made, and anything the owner must confirm (each with a recommendation)
- Where the real state differed from section 3
- Which of the last batch's four areas the SLF source could now cover

## 12. Research pack (done before handover)
| Topic | Finding / decision | Source | Checked | Confirm? |
|---|---|---|---|---|
| Why these five | Paradiski most visited (La Plagne alone 2.5 m+ skier days); Ischgl top in SnowTrex popularity ranking (Dec 2025); Dutch: 81% choose Austria, 70% Tirol; Israelis: Georgia first, then Bulgaria, France, Austria, Italy (winter 2026) | chaletline.co.uk; snowtrex.co.uk; snowplaza.nl survey 2025/26; jpost.com/consumerism/article-885126 | 6 Dec 2026 | no |
| Season dates | Section 6 table | as listed | 6 Dec 2026 | re-check on operator pages |
| Paradiski link | Vanoise Express open 12 Dec 2026 – 17 Apr 2027; skiing in each half to 24 Apr | skipass-laplagne.com | 6 Dec 2026 | no |
| Ischgl lifts | Three new 8-seat chairlifts by winter 2026/27; Twinliner Samnaun renewal | ischgl.com news | 6 Dec 2026 | confirm names in E2 |
| Zermatt passes | Zermatt pass vs International pass (adds Cervinia/Valtournenche); app routing must know a Zermatt-only pass can't use Italian lifts → note in run/lift cards, don't block routing | zermatt.swiss | 6 Dec 2026 | owner choice later |
| Mayrhofen hours | Penkenbahn 08:30–17:00 to 24 Dec, then 08:00–17:00; Ahornbahn opens 07:30 all season (skiclub.co.uk) | mayrhofen.at; skiclub.co.uk | 6 Dec 2026 | confirm per lift in E2 |
| Gudauri | Operator M.T.A.; lifts 10:00–16:00, 09:00–17:00 later in the season (Wikipedia, confirm); new T-bars and snowmaking on Soliko/Kikilo for 2026/27 | madloba.info; en.wikipedia.org/wiki/Gudauri | 6 Dec 2026 | yes |
| Swiss terrain | swissALTI3D (open, swisstopo) | swisstopo | not tested | D tests |
| Swiss avalanche | SLF publishes open CAAML bulletins | slf.ch | not tested | C confirms endpoint and terms |
| Georgia avalanche | No rated CAAML source known → "not rated" | none found | 6 Dec 2026 | E5 checks |

## 13. Sessions (4 work + 1 Check)
| Session | Goal | Model | Effort | Ends when |
|---|---|---|---|---|
| 1 | Research started for all five; Scout; Phase 0; terrain test; merged into release branch | Opus | high | Phase 0 merged, H passes, TERRAIN.md written |
| 2 | Build Ischgl–Samnaun and Paradiski | Sonnet | high | both verified and merged |
| 3 | Build Zermatt–Cervinia and Mayrhofen | Sonnet | high | both verified and merged |
| 4 | Build Gudauri; catalogue, trip finder, seed SQL for all five; rebase on main (incl. motion-wake if landed); `publish.py` | Sonnet | high | Gudauri merged, seeds generated, release branch rebased |
| Check | Full regression, every section 2 box, perf, iOS build compiles, go-live list | Opus | medium | owner confirms the go-live list; then go live |
- `docs/five-more-areas/SESSION-STATE.md`: current session, branches and commits, done/left/blocked, decisions, running agents, escalated models, **go-live list**, next start prompt with its model and effort.
- Session switch: commit → update SESSION-STATE → 3–5 line update to the owner → start the next session yourself if the environment allows, else give the one-line start prompt → stop.
- Early hand-off: re-plan the remaining sessions so the total stays 4 + Check.
- Start prompt: "[Start on <model>, <effort> effort.] Continue the five-more-areas plan. Read docs/five-more-areas/ski-app-five-more-areas.md and docs/five-more-areas/SESSION-STATE.md. You are Session N. Confirm state and that you're on the model in section 14, do only Session N's work, finish with the session switch."

## 14. Model plan (read before any work starts)
| Session / agent | Model | Effort | Why |
|---|---|---|---|
| Session 1 (Lead) | Opus | high | Shared foundation, new avalanche source, plans all research |
| Sessions 2–4 (Lead) | Sonnet | high | Building on a proven pipeline; Opus only via an agent if shared code must change |
| Check session | Opus | medium | Judges readiness across five areas and the go-live list |
| B Scout | Haiku | medium | Read-only mapping |
| C Foundation | Opus | high | Shared code, safety gate |
| D Pipeline & terrain | Sonnet | high | External data access |
| E1–E6 Researchers | Sonnet | medium | Per-topic research to a spec |
| F Area builders | Sonnet | high | Known pipeline, messy data |
| G Verifiers | Sonnet | medium | Spot-check list |
| H QA | Haiku | medium | Run and report |
- Allowed: Opus, Sonnet, Haiku. Effort low, medium or high only. Never Fable, never above high.
- The Lead passes `model` and `effort` exactly as listed every time it starts an agent.
- Anything not listed: Sonnet, medium.
- Escalation: fails its "done when" twice or stuck → one step up (effort first, then model), noted in STATUS.md. Never step down mid-task.
- First message of each session: confirm the model and effort match this table; if not, tell the owner before working.
