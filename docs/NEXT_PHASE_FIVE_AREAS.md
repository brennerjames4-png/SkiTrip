# Next phase: five new ski areas, fully mapped

Read the repo's `README.md` and the existing handover notes first. This file plans the next phase: add **five new ski areas**, each mapped and researched **to the same depth as the current Campiglio map**. Start them and finish them all.

Plan written 1 Dec 2026, from the `SkiTrip` repo at `ff79c91` (PR #14 merged).

---

## 1. What the owner asked for

> "Begin and finish working on 5 additional major towns: Les 3 Vallées, Livigno, St Anton, Tignes, and any other 1 you decide. Then add the full ski mapping and research, to the exact same extent as the current map."

### The five areas (scope settled)

| # | Owner's name | What to build: the whole lift-linked ski area | Country / tz |
|---|---|---|---|
| 1 | **Livigno** | Mottolino side (incl. Trepalle) + Carosello 3000 / Sitas–Tagliede side, joined by the free **Skilink** shuttle | Italy · Europe/Rome |
| 2 | **St Anton** | **Ski Arlberg**: St Anton, St Christoph, Stuben, Zürs, Lech, Oberlech, Zug, Warth–Schröcken (Auenfeldjet link). **Leave out Klösterle Sonnenkopf in v1**: it has no lift link, only a bus. List it as a later add. | Austria · Europe/Vienna |
| 3 | **Tignes** | **Tignes–Val d'Isère** (once called Espace Killy). Tignes: Val Claret, Le Lac, Le Lavachet, 1800, Les Brévières, plus the Grande Motte glacier. Val d'Isère: La Daille, Centre, Le Fornet, Pissaillas glacier. | France · Europe/Paris |
| 4 | **Les 3 Vallées** | All 8 resorts: Courchevel (1850, Moriond 1650, Village 1550, Le Praz 1300, La Tania), Méribel (incl. Mottaret, Méribel Village), Brides-les-Bains (Olympe gondola), Saint-Martin-de-Belleville, Les Menuires, Val Thorens, Orelle | France · Europe/Paris |
| 5 | **Chosen by Claude: Sella Ronda (Dolomiti Superski core)** | The Sella Ronda loop and the sectors lift-linked to it in four valleys: **Val Gardena** (Selva, Santa Cristina, Ortisei incl. Seceda, Ciampinoi, Dantercepies), **Alta Badia** (Corvara, Colfosco, La Villa, San Cassiano, Badia), **Arabba–Marmolada** (Porta Vescovo, Padon, Marmolada), **Val di Fassa core** (Canazei–Belvedere, Campitello–Col Rodella, Passo Pordoi). Out for v1: Alpe di Siusi, Cortina, the Lagazuoi "Hidden Valley". | Italy · Europe/Rome |

**Why the Sella Ronda.** The earlier market research picked Dolomiti Superski as the best place to start. Its official app is weak, it's the area where groups most often get lost, and it sits next to the Campiglio map we already have (same country, same kind of data). All of Dolomiti Superski (12 regions, ~1,200 km) is too big for one pass, so v1 is the Sella Ronda core.

**Size compared with Campiglio.** Campiglio has 219 run segments and 52 lifts. Les 3 Vallées has about 600 km of slopes and 161 lifts. Ski Arlberg and Tignes–Val d'Isère each have about 300 km and 80–85 lifts. Livigno has about 74 runs and 30+ lifts. Data size and iPhone performance are real limits (see 3.6).

---

## 2. "To the same extent": what each area must have

Every new area gets everything Campiglio has today. Use this as a checklist per area.

### Map and terrain
- [ ] 3D terrain for the full area, with Overview, Walk and Follow views working
- [ ] Every run from OpenStreetMap, checked against the **official piste map and run list**: name, official number (where the resort numbers runs), colour, length
- [ ] Every lift: type (gondola / cable car / chair / drag / funicular / train), base and top altitude, ride minutes, **closing time per lift**, direction checked against the official map (Campiglio had 4 lifts reversed in OSM)
- [ ] Run cards: number, colour, length (official where published), drop, average and steepest gradient, sun windows
- [ ] Direction arrows, route focus, piste poles, trees, other skiers, moving cabins and chairs
- [ ] Real-time sun and shade at the area's real local time

### Towns
- [ ] OSM buildings and streets for **every village** in scope (extruded footprints, roofs, facades, 3D roads, snow banks, lamps, street names)
- [ ] Procedural chalets only where OSM has no buildings, listed in the area's notes
- [ ] Roads, bus links and shuttles between villages (e.g. Livigno Skilink, Lech–Zürs bus, Brides-les-Bains Olympe gondola), with walk/bus edges in routing

### Places
- [ ] **Mountain huts and après bars**: hours, phone, notes, après flag, elevation. Same standard as Campiglio's 27: hours collected one by one from hut and tourism sites; "opens with the lifts" means "call ahead"
- [ ] **Town spots** (bars, après, night spots in the villages), kept as a separate layer from huts
- [ ] Google Maps search links, Go here / Add as stop / Start here / Save place on every card

### Routing and live data
- [ ] Routing graph: quickest / no blacks / easiest, multi-stop with stay times, season dates per sub-area, lift opening and closing times
- [ ] **Live lift and slope status**, like `status.js` does for ski.it: closed lifts and runs faded and avoided by directions, Open now / Closed today on cards and lists
- [ ] Weather chip for the area

### Everything else that already works for Campiglio
- [ ] Ski days / Strava auto-record (`skiday.js` reads the map's lift and piste lines, so it has to work on every area)
- [ ] GPS: the "inside the mapped area" check uses each area's own box
- [ ] My places (Home, Locker, Base camp), the après check, route home
- [ ] Plans, reservations and pins in the trip DB
- [ ] Trip finder: area card with the blue/red/black level split, short description, Booking.com / Airbnb links per main town
- [ ] Offline: `sw.js` caches the area's data. The iOS app (`mobile/scripts/build-www.mjs`) bundles it.

---

## 3. Phase 0: make the app multi-area (do this first)

Today the app is built around Campiglio. Nothing for a new area should be built until this is general. **Campiglio must look and behave exactly as before** when this is done.

### 3.1 What's hard-coded for Campiglio now (found in the code)

| Where | What |
|---|---|
| `template.html:180` | `LL()` with origin 46.2297 / 10.8262 and fixed scale 77030 / 111190 |
| `template.html:550–561` | `LAT`, `LON`, `SEASON0`, `tzOff()` (Italian DST hard-coded to 28 Mar 2027), `italyNow()` |
| `template.html` | `ROADDEF` (hand-traced roads), `SPOTS` (town spots), Super G / Chalet Fiat patches, 08:30 lift opening, area names. There are 33 mentions of Campiglio/Pinzolo/Folgarida/Marilleva. |
| `ui.js:68` | Weather fetch at Campiglio's lat/lon/1550 m |
| `favs.js:96` | Address-search box built from the Campiglio origin |
| `mapfx.js` | `RUN_LEN_OFFICIAL`, the Campiglio piste table |
| `status.js` | ski.it parser and `LIVE_AREAS` mapping |
| `trip.js` | Area cards, towns for booking links |
| `skiday.js` | 2 Campiglio mentions |
| `pipeline/build.py`, `export.py`, `osm_convert.py` | Origin, bounding box `BB`, `LE` lift table, `TOWNS`, `PEAKS`, `CREST`, `FORCE_FLIP` |
| Heightmap encoding | `(H − 700) × 10` as Uint16. **This breaks below 700 m: Brides-les-Bains is about 600 m.** |
| localStorage | `urc_me`, `urc_favs`, `urc_dwell`, `urc_live` are not scoped by area |

### 3.2 Target structure

```
source/regions/<slug>/
  region.json        # config: see below
  data.json          # runs, lifts, huts, towns, peaks, grid
  hm.txt             # heightmap
  osm_towns.json     # buildings and streets (split per town if large)
  spots.json         # town spots (moved out of the template)
  roads.json         # connecting roads and bus/shuttle links
  runs_official.json # official run table (replaces RUN_LEN_OFFICIAL for that area)
  lifts_official.json# base/top, minutes, type, closing time per lift (replaces LE)
  patches.json       # renames, relocations, forced lift flips, removed phantom runs
  NOTES.md           # sources, decisions, known gaps for that area
source/reference/<slug>/   # official piste map etc.: fact-checking only, never reproduced
```

Suggested `region.json`:

```json
{
  "slug": "tignes-val-disere",
  "name": "Tignes–Val d'Isère",
  "country": "FR",
  "tz": "Europe/Paris",
  "origin": {"lat": 45.45, "lon": 6.95},
  "bbox": {"s": 0, "w": 0, "n": 0, "e": 0},
  "hBase": 1000,
  "difficulty": "fr",
  "liftOpenDefault": "08:45",
  "weather": {"lat": 0, "lon": 0, "elev": 2100},
  "live": {"adapter": "tbd", "source": "official live page URL"},
  "areas": [{"name": "Tignes", "open": "2026-11-21", "close": "2027-05-02"}],
  "bookingTowns": ["Tignes", "Val d'Isère"]
}
```
(The numbers are placeholders. Fill them from research.)

### 3.3 Code changes
1. **Per-area coordinates.** Use `KX = 111320 × cos(lat0)` per area. Campiglio's 77030 only holds at 46.2°N; Arlberg is about 47.1°N and Tignes about 45.5°N. Store lat/lon in the DB, as now.
2. **Time zones through `Intl`** (`Intl.DateTimeFormat` with the area's `tz`) in place of `tzOff()` / `italyNow()`. All five are on Central European time today, but don't hard-code it again.
3. **Heightmap base per area** (`hBase` in `region.json`). Check that Uint16 × 0.1 m covers the area's full range. The Grande Motte is 3,456 m and Brides-les-Bains is about 600 m, so the range is fine with a 500 m base.
4. **Difficulty kinds.** France has **green** runs. Add kind `G` (legend, colours, routing: green is easiest). Austria has **ski routes** (marked but not groomed, shown dashed): add kind `U`. Treat `U` like black in "no blacks" and "easiest". Keep `B/R/K/S/P`.
5. **Run keys.** Official numbers repeat across sub-areas (Dolomiti numbers runs per valley; France mostly doesn't number). Key runs by `area + number` where numbers exist, else `area + name`.
6. **Load areas on demand.** The app shell is one page. An area's data is fetched when it's opened, never inlined for all areas. `sw.js` caches the opened areas; `build-www.mjs` bundles them for the iOS app.
7. **Area picker.** A simple way to switch area (search or list). Remember the last one. The DB tables `regions` / `region_areas` / `places` already exist, so add a seed per area. Don't add region creation in the UI.
8. **Scope localStorage by area** (`urc_me:<slug>` etc.). Move the old keys into the Campiglio slot so no one loses anything.
9. **Live status adapters.** Make `status.js` take an adapter per area: `{fetch, parse, match}`. ski.it becomes the Campiglio adapter. Website traffic goes through the `tripapi` `lift_status` action as now, extended with an area parameter. The iOS app can fetch directly with the native HTTP plugin.
10. **Weather, favs box, trip finder** read from `region.json`.

**Phase 0 done when:** Campiglio is a region folder like any other, the screenshot harness and `source/test/nav_harness.cjs` give the same results as before, `perf_bench.mjs` is no worse, and a stub second area loads.

---

## 4. Phase 1: a general pipeline (one command per area)

Today's pipeline was written around Campiglio and around **having no elevation data**. Make it one parameterised pipeline: `python3 source/pipeline/build_region.py <slug>`.

### 4.1 Terrain: use a real DEM
Campiglio's terrain is reconstructed (an RBF fit to lift stations and huts, then `profile_fix.py` bending slopes to match run colours), because the old sandbox could reach no elevation data. The handover called a real DEM "the single biggest upgrade, and essential for other regions."
- **First, test access** from this environment: Copernicus GLO-30 (AWS open data, `copernicus-dem-30m`), AWS Terrain Tiles (`elevation-tiles-prod`, terrarium PNG), OpenTopography. Report which works.
- With a DEM: sample to the 60 m grid (or finer near pistes if performance allows). **Don't run `profile_fix.py` on real terrain.** Gradients come from the DEM. Keep the official-altitude check as a validation report only (lift stations within ±15 m).
- If no DEM host is reachable: tell the owner before falling back to the RBF method. It worked for one area but is weak for five large ones.
- Also offer to redo Campiglio on the DEM afterwards (separate task, owner's call).

### 4.2 Other data steps
- **Pistes and lifts:** OpenSkiMap / OSM (Overpass or a regional extract), with ODbL attribution kept.
- **Forests:** OSM `natural=wood` / `landuse=forest`, or ESA WorldCover (open, 10 m), in place of altitude rules. Treeline differs a lot (Val Thorens and Tignes are mostly above it; Arlberg and Val Gardena have forest).
- **Towns:** OSM buildings, streets and areas per village box. French villages are usually well mapped (cadastre import); check every village and record gaps.
- **Official tables** (runs, lifts) go in as JSON, applied by name and number matching, with every mismatch logged in `NOTES.md`.
- **Validation report per area** (written to `regions/<slug>/NOTES.md`):
  - lifts: OSM vs official base/top altitude, flagged if the direction looks reversed
  - runs: names and colours matched, unmatched official runs ("missing from OSM"), phantom/duplicate OSM runs removed
  - three well-known runs per area: official length and drop vs the model, within about 5%

---

## 5. Phase 2: build the five areas

Do them in this order. **Livigno is built alone first** to prove the pipeline. After that, research and data builds for the remaining areas can run in parallel (see section 9), but areas are **merged and shown to the owner one at a time, in this order**: each one is finished (checklist in section 2 fully ticked, owner has seen screenshots) before the next is merged.

1. **Livigno**: smallest and Italian, so it tests the new pipeline and the Skilink bus routing.
2. **Ski Arlberg (St Anton)**: German names, ski routes (`U`), the Flexen link and Auenfeldjet to Warth.
3. **Tignes–Val d'Isère**: first French area: green runs, glaciers, high altitude, little forest.
4. **Les 3 Vallées**: the largest. By now performance work from earlier areas is in place.
5. **Sella Ronda**: four valleys, per-valley run numbering, the Sella Ronda clockwise/anticlockwise loop as a suggested route.

### 5.1 Season dates (checked 1 Dec 2026; re-check on the official sites before seeding)

| Area | Sub-area | Opens | Closes | Note |
|---|---|---|---|---|
| Les 3 Vallées | Links between valleys | 5 Dec 2026 | 18 Apr 2027 | |
| | Val Thorens, Orelle | 21 Nov 2026 | 2 May 2027 | |
| | Courchevel | 4 Dec 2026 | 18 Apr 2027 | |
| | Méribel, Les Menuires | 5 Dec 2026 | 18 Apr 2027 | |
| | Saint-Martin-de-Belleville | 12 Dec 2026 | 18 Apr 2027 | |
| | Brides-les-Bains | 5 Dec 2026 | 9 Apr 2027 | |
| Livigno | Whole area | 28 Nov 2026 | early May 2027 | Mottolino's own page says 29 Nov. Confirm. |
| Ski Arlberg | St Anton–St Christoph–Stuben, Lech–Oberlech–Zürs | 2 Dec 2026 | 18 Apr 2027 | Official Ski Arlberg site. One aggregator says St Anton 9 Dec; use the official date. |
| | Warth–Schröcken | 4 Dec 2026 | 11 Apr 2027 | |
| Tignes–Val d'Isère | Tignes | 21 Nov 2026 | 2 May 2027 | |
| | Val d'Isère / the link | 28 Nov 2026 | 2 May 2027 | |
| Sella Ronda | Val Gardena, Alta Badia, Val di Fassa | 4 Dec 2026 | 4 Apr 2027 | |
| | Arabba–Marmolada | 4 Dec 2026 | 18 Apr 2027 | Sources disagree on opening (28 Nov vs 4 Dec). Confirm. |

Sources: [les3vallees.com](https://www.les3vallees.com/en/ski-area/ski-in-les-3-vallees/velvety-ski-slopes/), [snow-online (Livigno)](https://www.snow-online.com/skimag/new-winter-lasting-olympic-legacy-livigno-opens-its-ski-season.htm), [mottolino.com](https://www.mottolino.com/en/winter/winter-season-opening-livigno-2026-experience-winter-at-mottolino/), [skiarlberg.at](https://www.skiarlberg.at/en/Ski-Arlberg/Ski-tickets/Skipass-prices), [seetignes.com](https://www.seetignes.com/lifts/dates), [dolomiti.it](https://www.dolomiti.it/en/dolomites/news/dolomiti-superski-winter-ski-season).

### 5.2 Research to do per area (same as Campiglio)
- **Official run list and piste map** from the lift company: names, numbers, colours, official lengths
- **Official lift list**: altitudes, ride times, type, opening and closing times. French and Austrian closing times often change through the season (later in spring). Store them by date range if so.
- **Live status source**: find the lift company's own live page or feed. Starting points: les3vallees.com/en/live, skiarlberg.at live info, livigno.eu/en/lifts ("Infolive"), the Tignes and Val d'Isère official live pages, dolomitisuperski.com live. Check terms before scraping; prefer an open feed if there is one. Record the choice in `NOTES.md`.
- **Huts and après** with hours and phones, one by one. Famous names to start from (verify everything): St Anton: MooserWirt, Krazy Kanguruh. Val d'Isère: La Folie Douce, La Fruitière. Les 3 Vallées: La Folie Douce Méribel and Val Thorens, Le Rond Point (Méribel). Find the rest from hut and tourism sites.
- **Town spots** per village from tourism sites and outdooractive (as done for Campiglio).
- **Shuttles and buses** that matter for routing: Livigno Skilink, Lech–Zürs–St Anton buses, Val d'Isère and Tignes village shuttles, Brides-les-Bains Olympe gondola. Times and frequency if published.
- **Levels table** (blue/red/black split, plus green and ski routes) for the trip finder, worked out from the map's own run data.

---

## 6. Rules (carried over; keep them)

- **Never use Google imagery or copyrighted map art.** The official piste maps go in `source/reference/<slug>/` for checking facts only.
- Keep OSM / ODbL attribution in the app's help text, and add attribution for any DEM or land-cover data used.
- Mountain huts and bars in the hut layer; town places in the separate "Town spots" layer.
- No Sun & time controls: the sun is always real local time.
- Test at an iPhone-sized viewport every time. The owner tests on an iPhone.
- Work on branches and open PRs, as the repo history does.
- **Ask the owner (Jimbo) before:** spending money (paid data, tiles, APIs), App Store submission, anything destructive in the Neon database, or changing scope (e.g. adding Sonnenkopf, Alpe di Siusi, Cortina).
- He wants short, plain updates and moves fast. Send screenshots when an area is ready.

---

## 7. Definition of done for this phase

- Campiglio plus five new areas are in the app: Livigno, Ski Arlberg, Tignes–Val d'Isère, Les 3 Vallées, Sella Ronda.
- Each new area ticks every box in section 2, with a `NOTES.md` listing sources, checks and known gaps.
- Switching area works on the website and in the iOS app, and works offline for areas already opened.
- iPhone performance on the biggest area (Les 3 Vallées) is acceptable on `perf_bench.mjs`, and no worse for Campiglio than before.
- The DB has a region, its areas with season dates, and all places seeded for each new area.
- `docs/REMOTE_AREAS_FEASIBILITY.md` is written and the owner has had its summary (section 10). The phase isn't finished until then.

---

## 8. First moves

1. Pull the latest `main`; confirm nothing changed after `ff79c91`.
2. **At the same time:** start the five Area Heads (each starts its own researchers E1–E6), the Code Scout (B), and the Pipeline agent's DEM test (section 9). Report the DEM result to the owner.
3. Phase 0 refactor on a branch, Campiglio unchanged. Open a PR.
4. Generalise the pipeline. Build Livigno end to end. Send screenshots.
5. Continue in the order in section 5, using parallel agents as in section 9.

---


## 9. Agents and sub-agents

This phase is large: five areas, each with hundreds of facts to research and check. Split it across agents so independent work runs in parallel and the main context stays clean. Below is **every agent**, with its own job description. When you start an agent, give it its card from this section as its prompt (plus the area slug), so each one knows exactly what it is for, what it may touch, and when it is done.

**Chain of command.** Each area has its own group of agents, and every group has a **head agent (Area Head)** that watches over its work. The Lead looks at the work of every Area Head.

```
Lead (A)
├── Code Scout (B) · Refactor (C) · Pipeline (D) · Perf & Regression (H)   ← shared work, report to the Lead
├── Area Head: Livigno (AH)
│     ├── E1 Runs · E2 Lifts · E3 Huts & Après · E4 Town Spots · E5 Live & Transport · E6 Seasons
│     └── F Area Builder
├── Area Head: Ski Arlberg       (same group)
├── Area Head: Tignes–Val d'Isère (same group)
├── Area Head: Les 3 Vallées     (same group)
├── Area Head: Sella Ronda       (same group)
└── Verifier (G), one fresh per area, reports to the Lead, not to the Area Head
```

The Verifier sits outside the area groups on purpose: it checks the group's work, so it must not answer to the head of that group.

### 9.1 The team at a glance

| # | Agent | Type | How many | Runs when | Writes code? |
|---|---|---|---|---|---|
| A | Lead | main session | 1 | the whole phase | yes (shared code only) |
| B | Code Scout | Explore | 1–3 | before Phase 0 | no |
| C | Refactor | general-purpose | 1 | Phase 0 | yes |
| D | Pipeline | general-purpose | 1 | Phase 1 | yes (pipeline only) |
| AH | Area Head | general-purpose | 1 per area | from day one until the area is merged | no (reviews and coordinates) |
| E1 | Runs Researcher | general-purpose | 1 per area | from day one, background | no (research files) |
| E2 | Lifts Researcher | general-purpose | 1 per area | from day one, background | no |
| E3 | Huts & Après Researcher | general-purpose | 1 per area | from day one, background | no |
| E4 | Town Spots Researcher | general-purpose | 1 per area | from day one, background | no |
| E5 | Live & Transport Researcher | general-purpose | 1 per area | from day one, background | no |
| E6 | Seasons & Trip-Finder Researcher | general-purpose | 1 per area | from day one, background | no |
| F | Area Builder | general-purpose, own worktree | 1 per area | after Livigno is proven | area data only |
| G | Verifier | general-purpose, fresh | 1 per area | before an area is shown | no |
| H | Perf & Regression | general-purpose | 1 | after every merge; early on Les 3 Vallées | no |

Area slugs: `livigno`, `ski-arlberg`, `tignes-val-disere`, `les-3-vallees`, `sella-ronda`. 5 Area Heads, each starting and overseeing its own 6 researchers and its Builder. Research agents: 6 × 5 = 30 jobs. Run them in batches (e.g. one area at a time, 6 in parallel) to avoid rate limits.

### 9.2 Rules for every agent
- Stay inside your own card. If you need something outside it, stop and report to the agent above you.
- Every fact gets a **source URL**. Anything you could not confirm is marked `"confirm": true`. Never guess a number.
- Never copy text, piste-map art or images from any source. Facts only. Never use Google imagery.
- Report to the agent above you (your Area Head, or the Lead for shared agents) with only a **short summary**: what you did, counts, gaps, conflicts, and the paths of what you wrote. The detail lives in the files.
- Never touch the Neon database, spend money, or push to `main`.

---

### A. Lead (the main session)
**Job:** run the whole phase. Plan, start and brief the other agents, make every shared code change, merge, and report to the owner.
- Owns `main` and all **shared** app code (`template.html`, `source/app/*.js`, `status.js` adapters, `sw.js`, `build-www.mjs`, the trip API).
- Starts the 5 Area Heads on day one (each starts its own researchers), then the Code Scout, then the Refactor agent.
- **Looks at the work of every Area Head:** reads each head's status report (`source/regions/<slug>/STATUS.md`), spot-checks its research files and build, and sends work back when it isn't good enough. Decides anything a head escalates (conflicting sources, scope questions), or asks the owner.
- When an Area Head passes on a request for a shared change (a new run kind, a new live-status adapter), makes it once on `main`, then tells the builders to rebase.
- Merges areas **one at a time, in the order in section 5**, only after the Area Head signs the area off, the Verifier passes, and the Perf agent shows no regression.
- Sends the owner short updates and screenshots per area. Asks the owner before anything in the "ask first" list (section 6).

### B. Code Scout (Explore, read-only)
**Job:** find everything in the code that assumes Campiglio, so the refactor misses nothing.
- **Input:** the repo. Section 3.1 is a starting list, not complete.
- **Finds:** every hard-coded coordinate, scale factor, time zone or DST date, area or town name, lift or run name, URL (ski.it, weather), `localStorage` key, and every assumption in `status.js`, `skiday.js`, `trip.js`, `favs.js`, `nav.js`, `plan.js`, the pipeline scripts, `db/` and `mobile/`.
- **Output:** `docs/campiglio-hardcoding.md`: one row per item with file, line, what it is, and what it should read from instead (`region.json`, region data file, etc.).
- **Done when:** a grep for the Campiglio origin, area names and `urc_` keys turns up nothing not in the list.

### C. Refactor (Phase 0)
**Job:** make the app multi-area (section 3), with Campiglio unchanged. One agent, start to finish; don't split this work.
- **Input:** `docs/campiglio-hardcoding.md`, section 3.
- **Does:** moves Campiglio into `source/regions/campiglio-dolomiti/`, adds `region.json`, per-area coordinates, `Intl` time zones, heightmap base per area, run kinds `G` and `U`, area+number run keys, on-demand area loading, an area picker, `localStorage` scoped by area (old keys moved over), and live-status adapters with ski.it as the first one.
- **May touch:** `source/app/`, `source/pipeline/assemble.py` and `publish.py`, `sw.js`, `mobile/scripts/build-www.mjs`. Works on branch `phase0/multi-area`.
- **Done when:** section 3's "Phase 0 done" holds: Campiglio screenshots match before vs after, `nav_harness.cjs` and `tests/strava` pass, `perf_bench.mjs` is no worse, a stub second area loads. Opens a PR for the Lead.

### D. Pipeline (Phase 1)
**Job:** turn today's Campiglio-only scripts into one command per area: `python3 source/pipeline/build_region.py <slug>` (section 4).
- **First task:** test which DEM hosts are reachable (Copernicus GLO-30, AWS Terrain Tiles, OpenTopography) and report to the Lead before writing anything else.
- **Does:** DEM terrain on the 60 m grid (no `profile_fix.py` on real terrain), OSM/OpenSkiMap pistes and lifts, forests from OSM or ESA WorldCover, OSM towns per village, applies the research JSON files and `patches.json`, writes the validation report into `NOTES.md`.
- **May touch:** `source/pipeline/`, `source/requirements.txt`. Branch `phase1/pipeline`.
- **Done when:** it builds Livigno end to end from the research files, and rebuilding Campiglio's region folder still produces a working Campiglio.

### AH. Area Head (one per area)
**Job:** own one area from first research to merge. Start the area's agents, watch over their work, keep its quality at the Campiglio standard, and report to the Lead. The Area Head checks and coordinates; it doesn't do the research or the building itself.
- **Starts:** its six researchers (E1–E6) on day one, and its Area Builder (F) when the Lead says the pipeline is ready (Livigno first; the others after Livigno is merged or when the Lead allows).
- **Watches over the researchers:**
  - Reads every file they write. Checks that each fact has a source, that nothing was guessed, and that the file is complete against its agent's "done when".
  - Cross-checks between them: every hut is on a run or lift the Runs/Lifts files know; lift altitudes match the run drops; season dates match the live-status source; town spots are in villages that are in scope.
  - Sends incomplete or doubtful work back to the same researcher with exactly what to fix. Settles small conflicts itself (official site beats aggregators); escalates real conflicts to the Lead.
- **Watches over the Builder:** reviews the validation report and screenshots, checks the section 2 checklist line by line, and sends the Builder back until every box is ticked. Collects any shared-code requests from the Builder and passes them to the Lead.
- **Keeps a status file** `source/regions/<slug>/STATUS.md`, updated after each step: which agents are running or done, what passed review, what was sent back and why, open questions, known gaps. This is what the Lead (and later reviewers) read to see the group's work.
- **May touch:** `source/regions/<slug>/STATUS.md` and review notes only. Never shared app code.
- **Done when:** it signs the area off in `STATUS.md` ("ready for verification"), hands it to the Lead, who starts the Verifier. After the Verifier's report, it gets the Builder to fix failures, then signs off again for merge.

### E1. Runs Researcher (one per area)
**Job:** the official run list for one area.
- **Sources:** the lift company's official piste list and piste map (piste map saved only to `source/reference/<slug>/` for fact-checking); OpenSkiMap for cross-checking.
- **Output:** `source/regions/<slug>/research/runs_official.json`: per run: sub-area, official number (if the resort numbers runs), name, colour (green/blue/red/black/ski route/park), official length, source URL. Plus 3 well-known runs with official length and drop, for validation.
- **Flags:** runs on the official list but not in OSM, and OSM runs not on the official list.
- **Done when:** every run on the official list is in the file, each with a source.

### E2. Lifts Researcher (one per area)
**Job:** the official lift list for one area.
- **Output:** `research/lifts_official.json`: per lift: name, sub-area, type (gondola/cable car/chair/drag/funicular/train), base and top altitude, ride minutes, opening and closing time (**by date range** if they change through the season, e.g. later in spring), source URL.
- **Flags:** lifts new or removed for 2026/27 (check "what's new this winter" pages), lifts that only run on some days, and links between valleys with their own last-lift times.
- **Done when:** every lift on the official list has altitudes and a closing time, or is marked `"confirm": true`.

### E3. Huts & Après Researcher (one per area)
**Job:** every mountain hut, restaurant and après bar on the slopes, to the Campiglio standard.
- **Output:** `research/huts.json`: name, lat/lon, elevation, sub-area, hours (as shown to users), phone, website, après flag, short note (e.g. "book ahead", "terrace"), source URL. Where hours aren't published: "opens with the lifts, call ahead".
- **Rules:** mountain places only; anything in a village goes to the Town Spots agent. One by one from hut sites, tourism offices, outdooractive. Starting names to verify are in section 5.2.
- **Done when:** every hut shown on the official piste map is in the file.

### E4. Town Spots Researcher (one per area)
**Job:** bars, après spots, restaurants and night spots in each village in scope.
- **Output:** `research/spots.json`: name, village, lat/lon, kind (bar / après / restaurant / night), hours, phone, note, source URL. Leave out summer-only places and shops, as was done for Campiglio.
- **Done when:** each village has its well-known après and night spots, with coordinates.

### E5. Live & Transport Researcher (one per area)
**Job:** where live lift and slope status comes from, and the buses and shuttles that matter for routing.
- **Live status:** find the lift company's own live page or feed. Record the URL, the format (HTML table, JSON, etc.), how lifts and runs are identified (number, name, altitudes), how often it updates, and its terms of use. Prefer an open feed. Save one sample response to `research/live_sample.*`.
- **Transport:** ski buses, shuttles and gondola links between villages (e.g. Livigno Skilink, Lech–Zürs–St Anton buses, Tignes and Val d'Isère village shuttles, Brides-les-Bains Olympe gondola): stops with lat/lon, times or frequency, first and last runs.
- **Output:** `research/live_and_transport.md` and `research/transport.json`.
- **Done when:** the Lead has enough to write the area's live-status adapter and bus links without more research.

### E6. Seasons & Trip-Finder Researcher (one per area)
**Job:** season dates and the area card for the trip finder.
- **Output:** `research/area_info.json`: season open/close per sub-area (official sites first; note conflicts, as in 5.1), default lift opening time, weather point (lat/lon/elevation of a central mid-station), short area description in our own words (2–3 sentences), main towns for Booking.com and Airbnb links.
- **Done when:** every sub-area has dates with a source, and the conflicts in table 5.1 are settled or flagged for the owner.

### F. Area Builder (one per area, own git worktree)
**Job:** turn one area's research into a finished, working area in the app.
- **Runs:** Livigno first, alone (with the Pipeline agent's help). After that, one builder per remaining area, each in **its own worktree** (`isolation: "worktree"`) on branch `area/<slug>`.
- **Does:** runs `build_region.py <slug>`; writes `region.json` and `patches.json` (reversed lifts, phantom runs, renames); fixes whatever the validation report flags; writes `NOTES.md` (sources, decisions, known gaps); takes `shot.py` screenshots at desktop and iPhone size (all three views, a route with a stop, a ride, a hut card, town streets).
- **May touch:** only `source/regions/<slug>/` and `source/reference/<slug>/`. **Never shared app code.** If the area needs a shared change, it reports to its Area Head (who passes it to the Lead) and waits for the change on `main`.
- **Done when:** every box in section 2 is ticked for the area and its Area Head has accepted the work.

### G. Verifier (one per area, fresh agent)
**Job:** check an area independently before the owner sees it. Must be a **new agent that did not research or build that area**, so the work isn't grading itself.
- **Checks:**
  - 20+ random facts (run colours, lift altitudes and closing times, hut hours, season dates) against their sources
  - the 3 validation runs (length and drop within about 5%) and lift-station altitudes (±15 m)
  - every lift's direction against the official map
  - the app at an iPhone viewport with `shot.py`: all three views, a route with a stop and a stay time, an "easiest" route, a ride, a hut card, town streets, the live-status fade, no console errors
  - GPS "inside the area" box, Ski days detection on a lift and a run (use the `tests/strava` tools), area picker and offline reload
- **Output:** `source/regions/<slug>/VERIFY.md`: pass/fail per check, with evidence. It goes to the Lead and the Area Head. The Builder fixes failures; the Verifier re-checks only those.
- **Done when:** everything passes, or the remaining failures are written down as known gaps the Lead accepts.

### H. Perf & Regression
**Job:** make sure nothing gets slower or breaks as areas are added.
- **Runs:** after every merge to `main`, for Campiglio and every area merged so far: `perf_bench.mjs`, `perf_verify.mjs`, `source/test/nav_harness.cjs`, `tests/strava`.
- **Les 3 Vallées early warning:** as soon as its first build exists, measure data size, load time and frame rate at a mobile viewport, and report before the area is "finished", so the Lead can plan splitting the data (e.g. per-town OSM files, lower detail far away).
- **Output:** a short table per run in `docs/perf-log.md` (area, load time, frame rate, data size, test results) and a pass/regression note to the Lead.
- **Done when:** this phase ends. It runs each time `main` changes.

### 9.3 The order, with agents

1. **Day one, in parallel:** Lead starts the 5 Area Heads, and each head starts its own E1–E6 (in batches) · Code Scout (B) maps the hard-coding · Pipeline (D) tests DEM access.
2. **Refactor (C)** builds Phase 0 while research runs. Lead merges it.
3. **Pipeline (D)** generalises the build; **Area Builder (F)** builds Livigno with it, watched by the Livigno Area Head. The head signs off; **Verifier (G)** checks Livigno. **Perf (H)** runs. Lead merges and sends the owner screenshots.
4. Each Area Head starts its **Area Builder (F)** for Ski Arlberg, Tignes–Val d'Isère, Les 3 Vallées and Sella Ronda run in parallel worktrees. **Perf (H)** starts its Les 3 Vallées early warning.
5. For each area in order: Area Head signs off → **Verifier (G)** → fixes, watched by the Area Head → **Perf (H)** → the Lead reviews the head's work → Lead merges → screenshots to the owner.
6. **Automatically, straight after step 5 finishes for the last area:** the Lead starts the **Remote Areas Investigator (I)**. Don't stop to ask the owner first; he asked for this on 2 Dec 2026 to start by itself. See section 10.

---

## 10. Straight after the five areas: can areas load from the server?

**The owner's idea, 2 Dec 2026:** add new areas without shipping an app update. Today an area is baked into the app. The website updates on every merge, but the iOS app carries its own copy and needs a new release. The owner wants new areas to reach the app the moment a branch is merged.

**What was already agreed in chat:**
- This only works once adding an area needs **no code changes**, only data. That is why it waits until the five areas are done.
- Host area files **on the website** (GitHub Pages), not in the Neon database. Area files are large (heightmap, lifts, runs, forest); Postgres suits small rows. The database may still hold small extras, such as a per-area on/off switch.

**When it starts:** by itself, with no prompt from the owner, as soon as all five areas have:
- passed the Verifier (`VERIFY.md` all pass, or the remaining gaps accepted by the Lead), and
- had their Perf (H) run.

### I. Remote Areas Investigator (one agent, fresh)
**Job:** find out whether, and how, the app (website and iOS) can get new or updated areas from the server with no app update. Investigate and report; don't ship anything.
- **Answer these, with evidence from the code and the docs:**
  1. After the five areas, does adding an area really need zero code changes? List every area that still needed a code change during this phase, and why.
  2. The design: a small area list on the website, area files fetched on first open, and kept on the phone for offline use (service worker / app storage).
  3. Offline: an area once opened must work with no signal on the mountain.
  4. Old app versions: a "needs app version X or later" field per area, so older apps hide areas they can't draw.
  5. Safety: an automatic check that rejects a broken area before it goes live, plus the existing hidden flag.
  6. Apple's rules: downloading map data is allowed, but downloading code that changes how the app works is not. Check the current App Store Review Guidelines (2.5.2 and 4.7) and say exactly where the line falls for this app.
  7. What needs to change in `sw.js`, `publish.py`, `build-www.mjs` and the iOS build (Capacitor `public/`).
- **May do:** a small proof of concept on its own **local** branch (`local/remote-areas`), e.g. the iOS app loading one area from a local server.
- **Must not:** push, open a PR, merge, change the live site or the Neon database, or submit to the App Store.
- **Output:** `docs/REMOTE_AREAS_FEASIBILITY.md`, with a clear verdict (possible / possible with conditions / not worth it), the work it would take in small steps, and the risks. The Lead sends the owner a short, plain summary and waits for his go-ahead before anything is built for real.
- **Done when:** the report is written and the owner has had the summary.

### 9.4 Leave a trail for later review
The work will be reviewed later, outside this session. So everything the agents decide must be in the repo, not only in chat:
- each area's `research/` files, `NOTES.md`, `STATUS.md` (the Area Head's log) and `VERIFY.md` (the Verifier's report)
- `docs/campiglio-hardcoding.md` and `docs/perf-log.md`
- one PR per area, with a description linking those files and listing known gaps

Commit these as the work goes, not only at the end.
