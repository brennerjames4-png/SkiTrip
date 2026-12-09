# Five more areas, France, Switzerland, Andorra and Bulgaria: Grandvalira, Alpe d'Huez, Verbier 4 Vallées, Chamonix, Bansko

Read first, in this order: the repo `README.md`; the last plan `docs/five-more-areas/ski-app-five-more-areas.md` (its section 2 checklist, job cards and rules are reused here); its `SESSION-STATE.md` (lessons, tooling paths, builder budgets) and `ski-app-five-more-areas-handback.md`; `docs/five-more-areas/{FOUNDATION,SLF,SHARED_S3,BUILDER_BRIEF,RESEARCH_BRIEF,TERRAIN}.md`; `docs/NEXT_PHASE_FIVE_AREAS.md` section 2.
This file plans five more areas, built to the same depth as the 14 already built. **A sister plan runs at the same time on the same Mac**: `ski-app-areas-austria-italy.md` (Obertauern, Kitzbühel, Sölden, Zell am See–Kaprun, Cortina). Section 7 keeps the two apart; both end in one **joint Check** (section 13).
Plan written 7 Dec 2026, from the owner's Mac: local branch `release/five-more-areas` at `1052435` (origin/main still `a23c18d`).
Size: L. Five areas, research and build, two new countries (Andorra, Bulgaria), one of the two biggest areas (Verbier 4 Vallées, 410 km), run in parallel with a second L plan.

> **Start here**
> - Goal: add Grandvalira, Alpe d'Huez, Verbier 4 Vallées, Chamonix and Bansko, each with everything Campiglio has, hidden until go-live.
> - First 3 moves: (1) on the Mac, find where `release/five-more-areas` and `main` stand and branch `release/areas-west` from the newer (section 3); (2) start research agents for all five, at most 5 at a time (section 10); (3) Foundation: Andorra and Bulgaria piste schemes and avalanche coverage (section 4).
> - Done when: all five areas pass section 2 on `release/areas-west`, `SESSION-STATE.md` says "Ready for joint Check", and the joint Check has sent the owner one go-live list.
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
The 10 were chosen by me, split by country so each plan's shared changes stay apart: the sister plan is Austria + Italy, this plan is France, Switzerland, Andorra and Bulgaria (avalanche sources Météo-France and SLF, plus two countries with new piste schemes).

| # | Area | Exactly what to build | Why it's on the list |
|---|---|---|---|
| 1 | **Grandvalira** (`grandvalira`) | All Grandvalira sectors: Encamp (Funicamp), Canillo, El Tarter, Soldeu, Grau Roig, Pas de la Casa (incl. Peretol). Ordino Arcalís and Pal Arinsal out. 210–215 km, about 73–75 lifts. | Largest area in the Pyrenees; big British, Spanish and budget-group market; new country (AD) |
| 2 | **Alpe d'Huez** (`alpe-dhuez`) | Alpe d'Huez Grand Domaine: Alpe d'Huez, Auris-en-Oisans, Oz-en-Oisans, Vaujany, Villard-Reculas, up to Pic Blanc (3,330 m) incl. Sarenne. 250 km, 111 runs, 67 lifts (operator). | Big with British and Dutch groups (Tomorrowland Winter, Alpe d'HuZes); France is third for Israelis |
| 3 | **Verbier 4 Vallées** (`verbier-4-vallees`) | Verbier, Savoleyres–La Tzoumaz, Bruson, Nendaz, Siviez, Veysonnaz, Thyon, Mont-Fort; the Le Châble gondola from the valley (train station) as the access link. 410 km. | Switzerland's largest area and the best-known name for British groups and experts |
| 4 | **Chamonix** (`chamonix`) | The Chamonix valley areas: Le Brévent–La Flégère (linked by cable car), Grands Montets (Argentière), Balme–Le Tour–Vallorcine, Les Houches; the Aiguille du Midi and the Montenvers rack railway as excursion lifts with no pistes (the Vallée Blanche is off-piste: no run); Chamonix buses and the Mont-Blanc Express train as transport links. 169 km, 82 lifts (2026/27 press kit). | The name every skier knows; serious groups, British and international |
| 5 | **Bansko** (`bansko`) | The whole Bansko ski area: town gondola via Chalin Valog to Banderishka Poliana, Shiligarnika, Todorka, Plato, the ski road back to town. 70–75 km, 14 lifts. Dobrinishte out. | Israelis' second ski destination (after Georgia); British budget market; new country (BG) |

- **Out for now (ask before adding):** Ordino Arcalís, Pal Arinsal, Les Deux Alpes, Serre Chevalier, La Grave, Megève/Saint-Gervais, Courmayeur, Saas-Fee, Crans-Montana, St. Moritz, Laax, Davos, Engelberg, Borovets, Pamporovo, Dobrinishte. Avalanche configs for already-live areas are also out.
- **Size:** Verbier 4 Vallées (410 km) is about as big as Paradiski (425 km), the largest so far, and Paradiski already missed the gesture-fps target: Verbier is the performance test. Chamonix is four separate areas joined by bus and train. Bansko is the smallest.

## 2. What "done" means for each area
Each area ticks every box in **section 2 of `docs/five-more-areas/ski-app-five-more-areas.md`** (which itself includes `docs/NEXT_PHASE_FIVE_AREAS.md` section 2: map and terrain, towns, places, routing, live data, everything that works for Campiglio). In short, per area:
- [ ] Map, terrain, lifts, runs, huts, town spots, buildings, roads; routing works between every village and its lifts both ways, and across any bus/train/walk link
- [ ] `run_facts.json` from the best open terrain (section 5), GLO-30 only as fallback and marked "approximate"; `slope.json`
- [ ] Day Planner works (level bands as set on 3 Dec 2026)
- [ ] Weather: 10 `weather.points[]`, a chosen `weather.model`, trip API `weather` answers
- [ ] Avalanche: `avalanche {source, regionIds}` with ids proven by polygon; Advanced Plus brief works, or "not rated" with no off-piste content (Bansko unless a rated open source is found)
- [ ] Live lift/slope status from an allowed source at the allowed rate (section 7), or the reason in `NOTES.md`
- [ ] Bus/train links with per-stop times where published (Grandvalira buses, Alpe d'Huez navettes, Verbier/Le Châble buses, Chamonix buses and Mont-Blanc Express, Bansko town buses if any)
- [ ] Lift hours by date range; mid-season `closed` where published; `train` type for the Montenvers railway
- [ ] `bookingTowns` (level split from the map, plain description, Booking.com and Airbnb queries per main town), `tripPrice` in local currency (EUR; CHF for Verbier) with a source or `confirm`
- [ ] Catalogue fields ready (hidden); area seed `source/regions/<slug>/db/seed_*.sql` re-runnable (`on conflict ... do update`), not applied
- [ ] `source/regions/<slug>/NOTES.md`, `STATUS.md`, `VERIFY.md` (Verifier PASS)
- [ ] iPhone-sized screenshots: overview, a run card, a hut card, Day Planner, Advanced Plus brief

## 3. Current state (checked 7 Dec 2026, on the owner's Mac and GitHub)
- **origin/main** = `a23c18d` (SkiTrip 2.0, nine areas). No new branches on GitHub.
- **Owner's Mac, `release/five-more-areas` = `1052435`** (7 Dec, 12:00): five more areas built, verified and merged there, hidden: ischgl-samnaun, paradiski, zermatt-cervinia, mayrhofen, gudauri. `local/motion-wake` is already merged into it (`f10dad7`); "Release 2.1 build 4" committed. The Check session is done; the owner's go-live decision is pending. Not pushed.
- **What that branch added that this plan uses:** `slf` avalanche source (CC BY 4.0, prose allowed); per-source region ownership (fail closed); `ch`/`ge` piste schemes with a loud unknown-scheme error and `subAreas[].difficulty`; area `currency` (CHF prefix fits); `train` lift type; per-lift `closed`; per-row `daily` live flag; same-name lift pairing; region.json checks in `assemble.py`; data-driven country filter (`plan.js` `ccOf`: AD and BG appear by themselves once an area is visible); swissALTI3D in the pipeline; non-CET time zones proven (Gudauri, Asia/Tbilisi).
- **Pipeline:** `source/pipeline/build_region.py <slug>` + `regionkit/`, `run_facts.py`, `slope_grid.py`, `assemble.py`, `publish.py`, `db/gen_regions.mjs`. Template folders: `source/regions/paradiski/` (French, big, IGN, Lumiplay live) and `zermatt-cervinia/` (Swiss, SLF, train).
- **Avalanche sources** (`source/app/avalanche.js` ~lines 37–67): `euregio`, `aineva`, `at-08`, `meteofrance` (`prose:false`, structured facts + link), `slf`. Météo-France also writes a bulletin for the **Andorre** massif (BRA "Andorre (massif)"): check whether the `meteofrance` block takes it as a region id or needs a change. Bulgaria: no source.
- **Built for one case today (this plan):**
  | Where | What | Read from instead |
  |---|---|---|
  | piste scheme (`difficulty`) code | no `ad` or `bg` scheme; unknown scheme fails loudly | add `bg`; `ad` as its own key (same colours as `fr` if confirmed) |
  | `avalanche.js` `meteofrance` block | Alps massifs only? | add the Andorre massif if the code limits it |
  | `regionkit/places.py:132` | crashes on a `lift_access` row with `stop: null` | one-line guard if an area hits it |
  | `build_region.py` run-validation report | crashes on a row without `drop_m` | one-line guard if hit |
  | weather `best_match` | Bulgaria and Andorra coverage unknown | check what it resolves to (as Gudauri) |
  The Scout (B) confirms each with file:line.
- **Open from the last run, not this plan's job:** Paradiski gesture fps below Les 3 Vallées (Q13, needs an iPhone). Watch Verbier for the same; the joint Check measures it.
- **No `CLAUDE.md` in the repo.** Standing rules are in section 7.
- **In flight elsewhere:**
  | Branch / session / local | What | Same files? | Decision |
  |---|---|---|---|
  | `release/five-more-areas` (Mac, `1052435`, not pushed) | Five areas done, go-live pending | yes: you build on it | Branch from it. If main already contains it when you start, branch from main. The joint Check rebases on main after its go-live. |
  | **Sister plan** `ski-app-areas-austria-italy.md` | Five areas, same repo, same time | shared app/API files only | Go ahead. Section 7's file ownership; one joint Check merges both. |
  | Owner's old main checkout (`ff79c91`, uncommitted edits) | Old local edits | no | Leave it alone. Work in `.worktrees/areas-west`. |
  | ~40 prunable worktrees on the Mac | Merged branches | no | Leave them; mention in the handback. |

## 4. Phase 0: foundation (small)
Target: the app can hold an Andorran and a Bulgarian area and knows which bulletin covers each, and nothing that works today changes.
1. **Piste schemes.** Confirm from the official piste maps: Andorra (Grandvalira: green/blue/red/black expected) and Bulgaria (Bansko: check whether green is used). Add `bg`, and `ad` as its own key. Existing schemes byte-identical.
2. **Andorra avalanche.** Two candidates: Météo-France's BRA for the Andorre massif (already our `meteofrance` source) and Andorra's own Servei Meteorològic Nacional bulletin (meteo.ad). Pick the one with an open, machine-readable feed and allowed reuse; add its id (and code, in the `meteofrance` block, if needed). Same gates: current + ≤ 24 h old, highest danger, unrated → no off-piste content. Write `docs/areas-west/AVALANCHE.md`.
3. **Bulgaria avalanche.** The Bulgarian Avalanche Association and the Mountain Rescue Service report danger levels in the news; look for an open CAAML or other machine feed. If none, Bansko ships "not rated" (as Gudauri) and `NOTES.md` says why.
4. **Currency and time zones:** EUR for Grandvalira, Alpe d'Huez, Chamonix and Bansko (Bulgaria uses the euro: confirm, and that no lev amounts remain in sources), CHF for Verbier. Check `Europe/Sofia` (UTC+2) and `Europe/Andorra` through lift hours and the sun, as Gudauri proved for Tbilisi.
Done when: all tests pass as before (`node --test $(find tests -name '*.test.mjs')`; same 4 DB-only failures), Campiglio and Les 3 Vallées screenshots 0.000% diff, every existing area's files byte-identical, and fixtures for an AD area (with its bulletin) and a BG area (not rated) render correctly.

## 5. Phase 1: pipeline and terrain
No new pipeline features expected. Terrain access test first, report before building (`docs/areas-west/TERRAIN.md`):
- **France** (Alpe d'Huez, Chamonix): IGN RGE ALTI, already used for Paradiski.
- **Switzerland** (Verbier): swissALTI3D, already used for Zermatt and Samnaun.
- **Andorra** (Grandvalira): Govern d'Andorra open elevation model (IDE Andorra); test licence, resolution and download; the Pas de la Casa edge touches France (IGN). Else GLO-30.
- **Bulgaria** (Bansko): no national open DEM known; GLO-30 "approximate" unless one is found.
Done when: each area has a named terrain source or a written fallback, and `run_facts.py` runs on a small test box per new source.

## 6. Phase 2: the areas, in this order
1. **Grandvalira**: mid-size, proves the new country, scheme and Andorra bulletin end to end.
2. **Alpe d'Huez**: French pattern already known (Les 3 Vallées, Tignes, Paradiski); several linked villages.
3. **Verbier 4 Vallées**: biggest area yet (performance), Swiss pattern known; the Verbier–La Tzoumaz pass vs the 4 Vallées pass goes in run/lift cards like Zermatt's pass note (don't block routing).
4. **Chamonix**: four separate areas joined by bus and train, excursion lifts with no runs, the Montenvers `train`.
5. **Bansko**: smallest, but thinnest data (OSM quality, likely no live feed, no bulletin). Last, so gaps don't block the others.

### Facts (checked 7 Dec 2026)
| Area | Season 2026/27 | Size | Source |
|---|---|---|---|
| Grandvalira | 5 Dec 2026 – 4 Apr 2027 | 210–215 km, 73–75 lifts | skiresort.info; onthesnow.co.uk (confirm on grandvalira.com) |
| Alpe d'Huez | 5 Dec 2026 – 25 Apr 2027 | 250 km, 111 runs, 67 lifts | skipass.alpedhuez.com season pass page; alpedhuez.com |
| Verbier 4 Vallées | Verbier–La Tzoumaz 5 Dec 2026 – 25 Apr 2027; whole 4 Vallées 12 Dec 2026 – 18 Apr 2027; Bruson 12 Dec 2026 – 4 Apr 2027 | 410 km (skiresort.info 412 km, 68 lifts) | seeverbier.com; guide-ski.fr (confirm on verbier4vallees.ch) |
| Chamonix | La Flégère 28 Nov 2026; Grands Montets 5 Dec 2026; Brévent and Balme 12 Dec 2026; closings per area: confirm | 169 km, 82 lifts, 91 runs | Chamonix 2026/27 press kit (en.chamonix.com); chamonix.com live news (24 Nov 2026); chamonix.net |
| Bansko | 12 Dec 2026 – 11 Apr 2027 | 70–75 km, 14 lifts | onthesnow.co.uk; skiresort.info; snow-forecast.com (confirm on banskoski.com) |
Re-check every date on the operator's own page before seeding.

## 7. Rules
- **Carried over** (last plan section 7 and `docs/NEXT_PHASE_FIVE_AREAS.md` section 6): no Google imagery or copied map art (official maps only in `source/reference/<slug>/` for facts); OSM/ODbL and DEM attribution in help text; huts and town spots in separate layers; real local time for the sun; test at iPhone size; branches + PRs; every fact has a source URL and a `checked` date; unconfirmed values get `"confirm": true` and the UI's marker; never guess a number or a time.
- **Live data policy (owner, 2 Dec 2026):** poll every 10 minutes only where the site doesn't restrict public data use; where terms restrict reuse, once a day at most (as Les 3 Vallées, Paradiski) or not at all. Record the choice per area in `NOTES.md`.
- **Blocked or refused sources: don't work around** (no mirrors, caches, other tools). Already known: winter.intermaps.com (robots), dolomitisuperski.com (403).
- **Running side by side with the sister plan (both plans have this same list):**
  - Work only in your own worktree and branches: the sister plan `release/areas-austria-italy`, `aust/shared`, `area/<slug>`; this plan `release/areas-west`, `west/shared`, `area/<slug>`. Never check out, rebase or edit the other plan's branches.
  - Area branches touch only `source/regions/<slug>/` and that area's tests.
  - Shared code changes go only on your plan's shared branch, are additive, and leave every existing area's files byte-identical. **The Austria–Italy plan owns** the `at-05` and `aineva` blocks of `source/app/avalanche.js` and their trip API `conditions` code. **This plan owns** the `meteofrance` block (and any Andorra source) and the piste scheme (`difficulty`) code, plus anything Andorra/Bulgaria-specific. If you need a change in something the other plan owns, write it as a request in your `SESSION-STATE.md`; the joint Check makes it.
  - New live adapters: one block per area with a `// area: <slug>` marker, on your shared branch. Generated files (`db/api/*` from the `sync_*.mjs` scripts) are rebuilt by re-running the script at the joint Check, never merged by hand.
  - **Nobody but the joint Check** runs `publish.py` or writes `regions/`, `regions/catalogue.json`, `db/migrations/`, the built `index.html` or `version.json`.
  - **Overpass:** one caller at a time per plan, plain client User-Agent, `Accept: */*`, reuse cached answers. On 406/429/502 wait 10 minutes and retry; don't switch to another Overpass server.
  - **Research agents:** at most 5 running at once per plan (10 across both).
  - **Perf numbers:** don't run `perf_bench` during work sessions (two sessions on one Mac skew it); the joint Check runs it on a quiet machine. Functional checks and screenshots are fine.
  - **Local servers:** the Austria–Italy plan uses port 8701 for page checks and screenshots, this plan 8702.
  - Tooling: reuse the Python venv path in the five-more-areas `SESSION-STATE.md` read-only; if it's gone, build your own inside your worktree.
- Live changes (merge to main, GitHub Pages, Neon migrations/seeds, App Store/TestFlight, contacting operators or tourist offices, paying for data, deleting data): never during work sessions. Add to the go-live list in `SESSION-STATE.md`.
- Changing scope: note it for the joint Check; ask only if it truly can't wait.
- Updates to the owner: short and plain, screenshots when an area is ready.
- No secrets in any file (Neon and API keys stay where they are kept today). Suggest at the joint Check that these rules go into a repo `CLAUDE.md`.

## 8. Definition of done (this plan)
- All five areas tick section 2, each with `NOTES.md`, `STATUS.md`, `VERIFY.md` (Verifier PASS or every FAIL explained).
- Phase 0 proven: existing 14 areas byte-identical, tests and screenshots unchanged.
- Area seeds re-runnable for all five; nothing applied.
- `release/areas-west` holds everything, one PR (or merge commit with a write-up) per area into it; go-live list complete; `SESSION-STATE.md` says "Ready for joint Check".
- After the joint Check: both plans merged, `publish.py` run once, full regression and perf pass (Verbier no worse than Les 3 Vallées, or the gap explained like Q13), owner has one go-live list.

## 9. First moves
1. On the Mac: `git fetch`; confirm origin/main is still `a23c18d` and `release/five-more-areas` is `1052435` or newer. If main now contains the five-more-areas work, base on main; else on `release/five-more-areas`. Note what changed in `SESSION-STATE.md`.
2. Create worktree `.worktrees/areas-west` on `release/areas-west`; copy this plan to `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md`; create `docs/areas-west/SESSION-STATE.md`; commit.
3. Start research (E1–E6) for all five areas in the background, 5 agents at a time, Grandvalira and Alpe d'Huez first.
4. Start the Scout (B); then the Foundation builder (C) on Phase 0.
5. Terrain test (D) and report.
6. When Phase 0 passes and is merged, build Grandvalira (Session 2 starts).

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
| C | Foundation builder | general | Opus | high | 1 | after B | yes (`west/shared`) |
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
- **Input:** piste scheme code, `source/app/avalanche.js` (`meteofrance` block), `source/app/wx*.js`, `db/api/*`, `source/pipeline/*`, `docs/five-more-areas/SCOUT.md` (last run's map; only report what changed or is new).
- **Output:** `docs/areas-west/SCOUT.md`: file:line, what, what it should read from.
- **May touch:** that file only.
- **Reports to:** Lead.
- **Done when:** every row of section 3's table has a file:line or "not found".

#### C. Foundation builder (1)
**Job:** Phase 0 (section 4): `ad`/`bg` schemes, Andorra and Bulgaria avalanche decisions, currency/time-zone checks. Don't split this card.
- **Model / effort:** Opus, high. Shared code and the safety-relevant avalanche gate.
- **Size:** about 60 tool calls.
- **Starts when:** SCOUT.md exists.
- **Does:** schemes, Andorra bulletin (data or `meteofrance` block), Bulgaria finding, fixtures and tests, `AVALANCHE.md`.
- **Output:** branch `west/shared`, tests, before/after screenshots in `docs/areas-west/screens/`.
- **Never:** change any existing area's data files; touch the `at-05`/`aineva` blocks (sister plan owns them).
- **Reports to:** Lead.
- **Done when:** section 4's "done when" passes and H confirms no regression.

#### D. Pipeline & terrain (1)
**Job:** terrain access test (section 5); wire any new DEM (Andorra) into `regionkit/dem.py` and `run_facts.py`.
- **Model / effort:** Sonnet, high. External data access with edge cases.
- **Size:** about 60 tool calls.
- **Output:** `docs/areas-west/TERRAIN.md`; pipeline changes on `west/shared`.
- **Reports to:** Lead.
- **Done when:** each area has a named terrain source or written fallback, and `run_facts.py` runs on a test box per new source.

#### E1–E6. Researchers (6 per area)
Same cards as the last plan's section 10 (E1 Runs, E2 Lifts, E3 Huts & après, E4 Town spots, E5 Live & transport, E6 Seasons & trip finder) and `docs/five-more-areas/RESEARCH_BRIEF.md`, with these changes:
- **Model / effort:** Sonnet, medium. Per-topic research to a spec. **Size:** about 60 tool calls each.
- **Output:** straight into `source/regions/<slug>/research/` in the build's field names (copy Paradiski's or Zermatt–Cervinia's `research/` shapes).
- **E2 Lifts:** open/close per lift by date range; mid-season closures as `closed`; Chamonix: Grands Montets' Lognan and top cable cars (one source says closed all winter, another names a new Argentière–Lognan gondola: settle it), the Brévent–Flégère link, Aiguille du Midi and Montenvers (`train`) as excursion lifts; Verbier: Le Châble gondola, Mont-Fort cable car and the pass split; Grandvalira: Funicamp, Soldeu and Canillo gondolas; Bansko: town gondola and mid-station.
- **E5 Live, transport & avalanche:** operator live page or feed and its terms, with the polling decision (section 7); bus/train lines with stops and per-stop first/last times and `lift_access` rows; prefer open GTFS with a licence (transport.data.gouv.fr for Isère and Haute-Savoie, opentransportdata.swiss for Verbier/PostBus, SNCF for the Mont-Blanc Express, Andorra's national bus if published); avalanche region ids per area proven by polygon (Météo-France massifs Grandes Rousses and Mont-Blanc, SLF for Verbier, Andorra per section 4); and whether any rated bulletin covers Bansko.
- **E6:** season dates from the operator page; Booking.com/Airbnb queries per main town; `tripPrice` with a source (EUR; CHF for Verbier); plain description; level split is filled from the map after the build.
- **Reports to:** Lead. **Done when:** each file parses, counts match, every value has a source or `confirm`.

#### F. Area builder (1 per area, own git worktree)
**Job:** build one area from its research: `source/regions/<slug>/` (copy Paradiski's or Zermatt–Cervinia's structure), `build_region.py`, `run_facts.py`, `slope_grid.py`, weather points, avalanche ids, live adapter if allowed (on `west/shared`, via the Lead), `assemble.py` checks, `bookingTowns`, area seed.
- **Model / effort:** Sonnet, high. Known pipeline, messy data.
- **Size:** about 60 tool calls per round; expect 2–3 rounds (build → app checks and screenshots → verifier fixes; Paradiski took about 215 calls in all, Verbier may too). The Lead resumes the same builder with a numbered list.
- **Branch:** `area/<slug>` from `release/areas-west`. Shared code changes go to the Lead, never in the area branch. No `publish.py`.
- **Output:** the area folder, `NOTES.md`, `STATUS.md`, screenshots.
- **Reports to:** Lead. **Done when:** every section 2 box is ticked or explained in `NOTES.md`.

#### G. Verifier (1 per area, fresh)
**Job:** independent check of one finished area. A check, not a rebuild.
- **Model / effort:** Sonnet, medium (raise to Opus medium for Chamonix if the cross-area bus/train routing fails once). **Size:** about 40 tool calls.
- **Spot-check list:** 10 lifts (altitudes, hours, direction), 10 runs (name, number, colour, length), 5 huts (hours, phone), 3 well-known runs' length and drop vs the model within 5% (Sarenne at Alpe d'Huez; Gall de Bosc at Grandvalira; Bansko's ski road), bus/train times at 3 stops, avalanche ids and that the brief shows the right bulletin (or "not rated"), season dates, one cross-sector route (Pas de la Casa → Soldeu; Alpe d'Huez → Vaujany; Verbier → Thyon and back; Brévent → Flégère and Chamonix → Le Tour by bus or train; Bansko town → Todorka and the ski road back).
- **Output:** `source/regions/<slug>/VERIFY.md`: PASS or FAIL per item with source.
- **Reports to:** Lead (not the builder). **Done when:** every item checked.

#### H. QA/Regression
**Job:** after each merge into `release/areas-west`, run all test suites (per-file runs; the combined run aborts on the DB-only test), `perf_verify`, screenshot Campiglio and Les 3 Vallées and diff. No `perf_bench` (section 7).
- **Model / effort:** Haiku, medium. Run and report. **Size:** about 40 tool calls.
- **Output:** `docs/areas-west/REGRESSION.md` (append). **Done when:** pass, or each regression listed before the next merge.

### The order, with agents
1. Lead starts E1–E6 (5 at a time, all areas, background) and B.
2. B done → C (Phase 0). D alongside.
3. C and D done → H → Lead merges `west/shared` into the release branch.
4. Per area, in section 6's order: F builds → G verifies → F fixes → Lead checks fixes from the data → H → Lead merges → short update with screenshots to the owner. Start the next area's builder while the previous area's verifier runs.
5. Session 4 end: "Ready for joint Check" → joint Check (section 13).

### Leave a trail
Research in `source/regions/<slug>/research/`, decisions in `NOTES.md`, per-area `STATUS.md` and `VERIFY.md`, `docs/areas-west/{SCOUT,TERRAIN,AVALANCHE,REGRESSION}.md`, one PR or merge write-up per area. Commit as you go.

## 11. Handback
Write `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria-handback.md` at the end of Session 4 (the joint Check adds its results):
- What was done, with commits/PRs
- What's left and why (e.g. Bansko bulletin and live status, Andorra terrain, refused live sources)
- Decisions made, and anything the owner must confirm (each with a recommendation)
- Where the real state differed from section 3
- Verbier performance vs Les 3 Vallées and Paradiski (from the joint Check)

## 12. Research pack (done before handover)
| Topic | Finding / decision | Source | Checked | Confirm? |
|---|---|---|---|---|
| Why these five | Israelis: Georgia first, then Bulgaria, France, Austria, Italy (winter 2026); Grandvalira largest in the Pyrenees; Alpe d'Huez, Verbier and Chamonix are the best-known French/Swiss names for British groups; Alpe d'Huez big with the Dutch | jpost.com/consumerism/article-885126; skiresort.info; alpedhuez.com | 6–7 Dec 2026 | no |
| Season dates | Section 6 table | as listed | 7 Dec 2026 | re-check on operator pages |
| Andorra avalanche | Météo-France writes a BRA for "Andorre (massif)"; Andorra's Servei Meteorològic Nacional also publishes avalanche bulletins (meteo.ad) | donneespubliques.meteofrance.fr (BRA ANDORRE file); meteo.ad snow-state page; ISSW 2024 paper | 7 Dec 2026 | C picks one, confirms feed and terms |
| Bulgaria avalanche | Danger levels reported by the Bulgarian Avalanche Association and the Mountain Rescue Service in the news; no open machine feed known → "not rated" | bntnews.bg; fakti.bg | 7 Dec 2026 | E5 checks |
| Verbier passes | Verbier–La Tzoumaz local pass (Verbier, La Tzoumaz, Bruson) vs the 4 Vallées pass (adds Nendaz, Veysonnaz, Thyon, Mont-Fort); note in cards, don't block routing | seeverbier.com | 7 Dec 2026 | owner choice later |
| Chamonix | Five valley-floor and four main areas; Aiguille du Midi to 3,842 m is sightseeing; Flégère opened 28 Nov, Grands Montets 5 Dec, Brévent and Balme 12 Dec; Lognan/top cable cars status disputed | Chamonix press kit 2026/27; chamonix.com; chamonix.net | 7 Dec 2026 | Grands Montets lifts: E2 |
| Alpe d'Huez | 250 km, 111 runs, 67 lifts; Tomorrowland Winter 20–27 Mar 2027 | alpedhuez.com | 7 Dec 2026 | no |
| Bansko | Two zones: Chalin Valog (1,100–1,600 m) and Shiligarnika (1,700–2,500 m); 6 km town gondola | onthesnow.co.uk; skiresort.info | 7 Dec 2026 | lift list in E2 |
| Terrain | IGN (France) and swissALTI3D proven; Andorra open DEM untested; Bulgaria GLO-30 | five-more-areas TERRAIN.md | 7 Dec 2026 | D tests Andorra |

## 13. Sessions (4 work + the joint Check)
| Session | Goal | Model | Effort | Ends when |
|---|---|---|---|---|
| 1 | Research all five; Scout; Phase 0 (`ad`/`bg`, Andorra and Bulgaria bulletins, currency/tz); terrain test | Opus | high | `west/shared` merged, H passes, TERRAIN.md written |
| 2 | Build Grandvalira and Alpe d'Huez | Sonnet | high | both verified and merged |
| 3 | Build Verbier 4 Vallées and Chamonix | Sonnet | high | both verified and merged |
| 4 | Build Bansko; `bookingTowns`, `tripPrice`, area seeds for all five; handback; "Ready for joint Check" | Sonnet | high | Bansko merged, seeds re-runnable, state says ready |
| Joint Check (shared with the sister plan) | Merge both plans, publish once, full regression and perf, iOS build, one go-live list | Opus | medium | owner confirms the go-live list; then go live |

- `docs/areas-west/SESSION-STATE.md`: current session, branches and commits, done/left/blocked, decisions, running agents, escalated models, requests for files the sister plan owns, **go-live list**, next start prompt with its model and effort.
- Session switch: commit → update SESSION-STATE → 3–5 line update to the owner → start the next session yourself if the environment allows, else give the one-line start prompt → stop.
- Early hand-off: re-plan the remaining sessions so the total stays 4 + the joint Check.
- Start prompt: "[Start on <model>, <effort> effort.] Continue the West areas plan. Read docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md and docs/areas-west/SESSION-STATE.md. You are Session N. Confirm state and that you're on the model in section 14, do only Session N's work, finish with the session switch."

### The joint Check (same text in both plans)
- **Starts when** both `docs/areas-austria-italy/SESSION-STATE.md` and `docs/areas-west/SESSION-STATE.md` say "Ready for joint Check". The plan that finishes second starts it. The plan that finishes first writes "Ready for joint Check", tells the owner in one line that it's waiting for the other plan, and stops.
- **Does:** fetch; if main now holds the five-more-areas work, rebase both release branches on main; create `release/ten-more-areas` and merge `release/areas-austria-italy` then `release/areas-west`; make the requests each plan left for the other's files; resolve shared-code conflicts by hand, generated files by re-running `db/sync_conditions.mjs`, `sync_wx.mjs`, `sync_live_parsers.mjs`; run `publish.py` once (ten hidden catalogue entries, next catalogue seed migration, built page); full test run; `perf_verify`; `perf_bench` on a quiet Mac for the biggest new areas (Verbier 4 Vallées, Alpe d'Huez) vs Les 3 Vallées and Paradiski; screenshots of Campiglio and Les 3 Vallées; iOS build compiles; `minApp`/app feature level right for any new feature; one combined go-live list (both plans + anything still pending from five-more-areas) with a recommendation per item; append results to both handbacks.
- **Ends when:** the owner confirms the go-live list; only then does anything go live.
- Start prompt: "[Start on Opus, medium effort.] Run the joint Check for the Austria–Italy and West areas plans. Read docs/areas-austria-italy/ski-app-areas-austria-italy.md section 13, docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md section 13, and both SESSION-STATE.md files. Confirm both say Ready for joint Check and that you're on Opus medium, then do the joint Check and send the owner one go-live list."

## 14. Model plan (read before any work starts)
| Session / agent | Model | Effort | Why |
|---|---|---|---|
| Session 1 (Lead) | Opus | high | Plans 30 research agents, two new countries, avalanche decisions, parallel-run rules |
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
