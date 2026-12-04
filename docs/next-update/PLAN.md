# Ski App next update: Day Planner, Advanced Plus, live weather at your position, area refresh, group changes

Read the repo's `README.md`, `docs/NEXT_PHASE_FIVE_AREAS.md`, `docs/REMOTE_AREAS.md`, `docs/APP_STORE.md` and the earlier handover files (the five-new-areas plan and the marketing plan) first. This file plans the **next app update**. It runs after (or alongside) the new-areas and marketing work; it replaces neither.

Plan written 2 Dec 2026, from `brennerjames4-png/SkiTrip`:
- `main` @ `123a506` ("Add handover-prompt-builder skill (#15)")
- `release/new-areas` @ `5ee6e61` ("Release: Ski Arlberg data from allowed sources…"). This branch holds the multi-area work (Campiglio, Livigno, Ski Arlberg) and is **191 files ahead of main**. Build this update on top of it, not on old main.

Size: **L**. Five workstreams (two big features, live weather, a data foundation, small fixes) across every ski area. **Planned as 5 sessions** (section 13): one session would run out of context.

> **Start here**
> - Goal: ship (1) a refresh button on the ski-area list; (2) delete/leave group, flexible group size and "not enough seats" warnings; (3) **live weather at the user's exact position** (temperature changes with altitude as you ride a lift or run); (4) a new **Advanced Plus** level with a daily off-piste conditions brief; (5) a **Day Planner** that builds a full ski day from a few questions.
> - First 3 moves: read section 13 and work out which session you are; confirm the branch state (section 9); do that session's work only.
> - Done when: every item in section 8 is ticked, on the website and the iOS test build, for every live area.
> - Ask the owner before: spending money (paid APIs, Open-Meteo commercial plan), publishing or releasing, running migrations on Neon, contacting anyone outside, deleting data, changing scope.

---

## 1. What the owner asked for

> "I want to look into the next update, or I want to plan the next update. My idea is, first things first, we've got to add a new level of skier or snowboarder, which is called Advanced Plus. Now, Advanced Plus will be advised of off-piste days and based on conditions and weather. It's going to be a more analytical level because there's a lot of research that goes into it, understanding the weather conditions, the side of the mountain that it's on, how much shade there is, will the snow hold up during the day, all these small things to understand the off-piste riding. And this is more for like professionals versus anything else. And along with that, the next major update that I want to do to the app is give in like a day, like an organized day. So someone will go onto the app and there'll be a couple of questions based on what they want out of this day. And based on their skill level, it will organize like a routine for them to do during the day. Maybe they chose to do a more chill day. So you'll give like a shorter routine, whatever it might be. You can advise them where to stop for lunch in the middle, whatever it is. But I like this idea of someone like getting on the mountain and instead of getting a ski instructor, they've got the app to use. And it just allows them to not have to worry about trying to figure out where they go in and trying to, say, for example, they're a beginner, then they're going to be trying to skip as many reds and blacks as possible. Whereas if they had a ski instructor, the ski instructor would know the best slopes to put them on. So this does involve quite a lot of research on the slopes itself to understand the slopes, the gradients of the slopes. The average gradient and the maximum gradient are really important for this. And it's allowing people to really get the best out of their skill level without having to worry about where they go in and no need to plan for the day. So I think this is a really cool idea that we should plan out now. So the skill set and just build up the prompt for me based on all of this information."
>
> "Also, this update should include a refresh button on the map selector, like the ski area section, so that they can update in case there's anything new that comes in. So just a refresh button."
>
> "also add an option to delete a group"
>
> "and groups must not have a set amount of people, it can change. but say for example a restaurant is added to the plan - and includes space for less than the group - then it must have a warning sign next to it"
>
> "I also want you to add in change of weather based on where the user currently is. Now, because we're in testing mode and no one's actually using it, it's hard to actually confirm that it's correct. But we'll start like this. When I click ride a ski lift or a run, then based on where it is, it should update the weather accordingly. So say, for example, I'm higher up in the mountain, it's always going to be a bit colder higher up. So we need to know the exact temperature at every given point. This is the tricky yet very important part to do. … if you think it is necessary to have more than one session dealing with this, add it into the plan so that Claude Code can automatically switch from one session and create a new session to continue doing whatever's needed to be done."

### Scope (settled)

| # | Owner's name for it | Exactly what to build | Notes |
|---|---|---|---|
| A | Slope research, "average and maximum gradient are really important" | **Run facts** for every run in every live area: average gradient, maximum gradient, steepest 50 m pitch, aspect, top/bottom altitude, length, sun/shade by hour, and a level fit. From the best open terrain data per country (section 12). | Foundation. B and C depend on it. |
| E | Weather based on where the user is | **Live weather at position**: temperature, feels-like, wind and conditions at the exact point and altitude of the user. Updates as you ride a lift or run (Walk/Follow) and as GPS moves. Built from a per-area vertical weather profile (section 5). Includes a way to check it's right without real users (backtest against real weather stations). | Foundation. Also feeds B and C. |
| B | Advanced Plus | A fourth level option, **Advanced Plus**, shown as "Advanced Plus: off-piste, for strong, experienced riders". Replaces the unreleased "expert" level (decision below). Daily **Off-piste conditions brief** per area. | Advisory only. Section 7 safety rules are hard rules. |
| C | Organised day | **Day Planner**: short question flow, then a timed plan (runs, lifts, lunch stop, breaks, finish), as ride cards and on the map, followed live with the existing directions/voice. | All levels. |
| D1 | Refresh button on the map selector | A refresh button on **Map › All ski areas** that re-checks the catalogue and updates any area with a newer version. | Website and iOS app. |
| D2 | Delete a group | Owner can delete the group (typed confirmation). Other members get **Leave group**. | Leave group is my addition: otherwise a non-owner has no way out. |
| D3 | No set group size + seat warning | Group size is the current member list; nothing assumes six. Lunch, dinner, après and restaurant reservations get "Booked for N". If N is less than the people it's for, a **warning sign** shows next to it. | Recomputed live as people join/leave. |

**Choices made by me, with the reason:**
- **Advanced Plus replaces "expert".** The app already has an unreleased fourth level, `expert` (`source/app/plan.js:218`, `db/migrations/005_expert_level.sql`, never applied on Neon). Two off-piste levels would confuse people. Label "Advanced Plus", key `advanced_plus`; rewrite migration 005; map phones with `urc_skill='expert'` to `advanced_plus` once. Ask the owner in the first update whether he wanted both.
- **The app never routes anyone through off-piste terrain.** Advanced Plus gets a brief and a map overlay, not turn-by-turn off-piste lines. Resort-published marked ski routes/itineraries (e.g. Arlberg's yellow ski routes) can be planned like runs, clearly labelled.
- **Seat warning compares against** the people marked "going" on that item if anyone is marked, otherwise the group's current member count.
- **Day Planner for a group plans to the lowest level in the group,** and says so.
- **Weather uses several points at different altitudes, not one point plus a fixed "colder by 6.5 °C per km" rule.** Alpine winter mornings often have inversions (cold valley, warmer above), and a fixed rule would get those exactly wrong.
- **Weather is fetched by the trip API per area, cached, not by each phone.** One call per area every 15 min serves every user, keeps working offline from the last copy, and keeps cost flat when there are real users.

**Out for now (ask before adding):** paid tiers; sub-group splitting in the planner; multi-day plans; booking restaurants from the app; areas beyond the new-areas plan; Android; weather on the 3D scene itself (falling snow, fog).

**Size:** Campiglio has 219 runs and 52 lifts; Livigno and Arlberg are similar (check `regions/*/data.json`). ~1,000+ runs across 5–6 areas. The planner reuses `route()` (`source/app/template.html:632`).

## 2. What "done" means for each piece

**A. Run facts (per area)**
- [ ] Every named run has: `avg` %, `max` % (steepest 20 m), `pitch50` %, `aspect` (compass + degrees), `zTop`, `zBot`, `len` m, `sunByHour` (08–17, for 15 Jan and 15 Mar), `fit` (beginner / intermediate / advanced / advanced_plus + one-line reason), `src` (terrain source).
- [ ] Terrain source per area recorded in `NOTES.md` with resolution and licence.
- [ ] Spot-check: ≥10 runs per area with published gradients match within ±5 points. Gaps listed.
- [ ] Run card shows "Gradient about X% average, Y% at its steepest" from run facts (replacing `runStats()`, `template.html:724`), with the source.
- [ ] Campiglio's *rendered* terrain stays as is; only its numbers come from real terrain (its current gradients were fitted to run colours, so they aren't measurements).

**E. Live weather at position**
- [ ] The weather chip (top bar, `ui.js:55–68` on the release branch) shows temperature, feels-like, wind and an icon **for the user's current point and altitude**, labelled with the altitude ("−7° at 2,340 m").
- [ ] It updates: while riding a lift or run in Walk/Follow (each 50 m of height change or every 20 s, whichever first, smoothly), on GPS updates inside the area, and when the user taps a place/lift/run/hut card ("At the top: −9°, wind 35 km/h").
- [ ] Lift and run cards show base and top temperature now ("Base −2°, top −8°, feels −15° in the wind").
- [ ] Inversions handled: if the profile says it's warmer higher up, the app shows that (and a small "warmer up high today" note).
- [ ] Works with no signal from the last saved profile (48 h of hourly data), with its age shown when older than 1 h.
- [ ] Dev view (`?dev=1`): a chart of temperature vs altitude for now and the next 12 h, the sample points used, and a height slider.
- [ ] **Accuracy check (backtest)**: for each live area, over at least 10 past winter days, the model's temperature at real weather stations' positions and altitudes is compared with what those stations measured. Target: average error ≤ 1.5 °C, and the profile gets the sign of inversions right on ≥ 80% of inversion hours. Results in `docs/next-update/E/BACKTEST.md`. If a source of station data isn't reachable, say which and use the others.
- [ ] The same profile feeds Advanced Plus (freezing level, temperature by altitude, wind) and the Day Planner (cold top in the morning → start lower; snow rules).

**B. Advanced Plus**
- [ ] Levels: Beginner / Intermediate / Advanced / Advanced Plus, with one line under Advanced Plus.
- [ ] Migration 005 rewritten for `advanced_plus`; old `expert` mapped once; ski-day off-piste counting (`skiday.js:31`, `strava.js:60`) keys on `advanced_plus`.
- [ ] Off-piste conditions brief, per area, per day: avalanche danger by elevation band; the bulletin's avalanche problems with aspects and elevations; new snow 24/48/72 h; wind; temperature at base and top (from E); freezing level; cloud/visibility; and a **snow-quality-by-aspect-and-time** table (e.g. "N-facing above 2,200 m: cold powder all day; E-facing: softens 10:30, best before 12:00; S-facing: crust until 11:00, heavy after 14:00").
- [ ] Map overlay (toggle, off by default): slope angle (<30°, 30–35°, 35–40°, >40°) and aspect, with bulletin-flagged aspects/elevations highlighted.
- [ ] Every brief shows bulletin issuer, issue time, link, gear line and "not a guide" line (section 7).
- [ ] Level 4–5: no off-piste suggestions at all. Level 3: warning first, recommends a qualified mountain guide.
- [ ] Offline: last brief, clearly dated.

**C. Day Planner**
- [ ] Entry: "Plan my day" on the Plan panel and the map.
- [ ] Questions (one screen each, defaults filled, under 30 s total): me / our group; level (from profile); skis or board; type of day; start point (GPS / Home / Base camp / a lift); start time; finish time and place; lunch (hut sit-down / quick / packed / skip; rough time); likes (sun or shade, quiet runs, long runs, views, a must-do run/hut/peak); breaks. Advanced Plus also: "include off-piste ideas" (only when the brief allows).
- [ ] Day types: **Chill**, **Classic**, **Big day**, **Progress** (a few runs one step up, the easiest of that step), **Explore**.
- [ ] Output: timed plan with ride cards ("Take Spinale gondola, ski 7 Spinale Diretta, 6 min"), lunch stop (hours, phone), breaks, 30 min spare before last lifts, totals (km, vertical, lifts, time skiing vs lifts vs breaks), temperature at each step from E.
- [ ] Obeys: lift closing times; live closures (`status.js`); level via run facts; sun timing (east-facing mornings, west-facing afternoons; in spring avoid slopes past their soft point); cold/windy tops avoided early when E says so.
- [ ] "Start day" follows the plan with `nav.js` directions/voice; offers a re-plan if a lift closes or the user is 20+ min behind.
- [ ] Save to the group plan (`save_item`, kinds `ski_route`, `lunch`).
- [ ] Group mode: lowest level, meeting points listed.
- [ ] Across all areas, a beginner plan never includes a red/black or a run whose `max` is over the beginner limit.

**D. Small items**
- [ ] D1: Refresh on **All ski areas**: spins, then "Up to date" / "N areas updated" / "New area: X". Calls `SkiAreas.refresh()` (`source/app/areas.js:133`), re-downloads kept areas with a newer `map_version`. Website: re-fetch `regions/catalogue.json` bypassing cache. Offline: "No connection, try again".
- [ ] D2: API `delete_trip {trip_id, confirm:'DELETE'}` (owner only, cascades) and `leave_trip {trip_id}` (non-owner). App: "Delete group" (red, typed confirmation) and "Leave group". Location-sharing and Strava rows for that trip go with it (check every table referencing `trips`).
- [ ] D3: nothing assumes six members (grep `6`, `Rider`, fixed arrays). `party_size` on plan items of kind `lunch`/`dinner`/`apres` (migration 010) and on restaurant reservations (exists). If smaller than the people it's for: ⚠ "Booked for 4, group is 6" next to the item and on its card; updates on join/leave/going changes.

## 3. Current state (checked, not remembered)

Checked from a fresh clone on 2 Dec 2026.

- **App:** single page, three.js r128, no framework; built from `source/app/` by `python3 source/pipeline/publish.py`. Website on GitHub Pages; iOS via Capacitor (`mobile/`). Areas load remotely (`areas.js`, `docs/REMOTE_AREAS.md`).
- **Areas live on `release/new-areas`:** `campiglio-dolomiti`, `livigno`, `ski-arlberg` (+ hidden `_stub`). Les 3 Vallées, Tignes and the fifth area are in progress.
- **Terrain:** new areas use Copernicus GLO-30. Campiglio uses reconstructed terrain fitted so steepness matches colour (`profile_fix.py`). `hAt(x,z)` (`template.html:195`) gives terrain height at any map point.
- **Weather today:** Open-Meteo, **current temperature only, at one fixed point per area** (`region.json` `weather: {lat, lon, elev, name}`; e.g. Livigno uses Mottolino at 2,402 m), free tier, no key, fetched by each phone (`ui.js:55–68`). Cached per area as `urc_wx:<slug>`.
- **Walk/Follow and rides:** `setMode('walk'|'follow')` (`template.html:811`); the rider's position is `st.pos`. Lifts have `zb`/`zt` (base/top altitude) in `data.json`.
- **Skill levels:** `beginner/intermediate/advanced` in DB; `expert` in app + unapplied `005`. Stored on phone as `urc_skill`.
- **Routing:** `route()` modes `fast`, `noblack`, `easy`; level is colour-only today.
- **Sun:** real sun position, per-run sun/shade and `sunWindow()` exist (`template.html:728`).
- **Live status:** per-area adapters via the trip API `lift_status`.
- **Huts:** `huts` in each `data.json` with hours, phone, altitude.
- **Groups:** API has `create_trip`, `join_trip`, `claim_member`, `load`, `save_item`, `delete_item`, `rsvp`, sharing, `delete_account`. **No delete-group or leave-group.** Roles `owner/admin/member`.
- **Group size:** no cap in schema; seed made 6 placeholders. `reservations.party_size` exists; `plan_items` has none.
- **Area list:** `SkiAreas.refresh()` runs once in the background in the app (`areas.js:151`); no button.

| Where | Built in today | Should read from |
|---|---|---|
| `template.html:724` `runStats()` | gradient from render heightmap | run facts |
| `template.html:640` | level = colour weights | run facts `fit`, `max`, `pitch50` |
| `ui.js:55–68` (release branch) | one weather point per area, current temp only | weather profile at the user's position |
| `region.json` `weather` | one point | `weather.points[]` (section 5) |
| `plan.js:71–75, 218–229` | `expert` | `advanced_plus` |
| `skiday.js:31`, `strava.js:60` | `'expert'` | `'advanced_plus'` |
| `005_expert_level.sql` | `expert` | `advanced_plus` (rewrite; never applied) |
| `db/api/index.mjs` | no delete/leave trip, no weather/conditions | new actions |
| `plan_items` | no `party_size` | migration 010 |

## 4. Phase 0: foundation (run facts)

Target: `source/regions/<slug>/run_facts.json`, copied to `regions/<slug>/` by `publish.py` and listed in the catalogue.
1. `source/pipeline/run_facts.py <slug>`: sample the best DEM (section 12) along each run every 5 m; light smoothing; compute `avg`, `max` (20 m window), `pitch50`, aspect, `zTop`, `zBot`, `len`.
2. `sunByHour`: reuse the app's sun/shade logic (port or run headless via `shot.py`).
3. `fit`: level bands (section 12) on `max`/`pitch50` first, colour second; colour can only make a run harder.
4. Report into `NOTES.md`: runs whose steepness disagrees with their colour (useful: the app can warn "steep section").
5. App loads it as an optional file; falls back to today's estimate.

Done when: every live area has it; spot-checks pass; only run-card numbers change visibly; all tests and `tests/areas/*` pass; `perf_verify.mjs` unchanged.

## 5. Phase 1: the reusable pieces

### 5.1 Weather profile (workstream E): how "exact temperature at every point" works

**Per area, a set of sample points** in `region.json` `weather.points[]`: 6–10 points covering the area's full height range and its main valleys/slopes: each town/valley base, mid stations, top stations, and at least one point per side of the area (e.g. Campiglio: Madonna village, Pinzolo, Folgarida, Marilleva base, Spinale top, Grostè top, Pradalago top, Doss del Sabion). Each point has `lat, lon, elev` (official lift altitudes where it's a station).

**Fetch** (trip API action `weather {region}`, cached 15 min per area; the phone never calls Open-Meteo directly any more):
- One Open-Meteo request with all points comma-separated and an `elevation` per point (supported; it downscales the forecast to that altitude).
- Hourly for the next 48 h plus 15-minute data for now: `temperature_2m`, `apparent_temperature`, `wind_speed_10m`, `wind_gusts_10m`, `wind_direction_10m`, `weather_code`, `cloud_cover`, `snowfall`, `freezing_level_height`, `visibility`.
- Model: try the high-resolution Alpine models (ICON-D2, MeteoSwiss ICON-CH, C-LAEF, AROME HD) against the backtest and pick the best per area; record the choice in `region.json`. Default "best match".

**Temperature at any point (x, z) at time t** (`source/app/wxpoint.js`, pure function, tested):
1. Altitude of the point: while riding/simulating, `hAt(x,z)` (terrain) or the lift line's height; with GPS, terrain height at the GPS position (GPS altitude is too noisy).
2. **Vertical profile for hour t:** sort the sample points by altitude; fit temperature vs altitude piecewise between them (not a fixed lapse rate). Above the highest or below the lowest point, extend with the slope of the nearest segment, capped at 10 °C/km.
3. **Horizontal correction:** each sample point's difference from the profile, spread by inverse-distance weighting (nearest 3 points), so a cold valley on one side doesn't chill the other side.
4. Interpolate between hours (and use 15-min data for the current hour).
5. Feels-like: Open-Meteo's apparent temperature at the nearest points adjusted the same way; on lifts, add wind exposure from the top-station wind.

**Accuracy check without users (backtest):** use Open-Meteo's past forecasts (historical-forecast API / `past_days`) for the same points, and compare the model's temperature at real weather stations inside each area with what they measured. Station data, per area (W4 confirms access and licence): Meteotrentino stations (Campiglio), Euregio/Tirol avalanche-service stations and GeoSphere Austria (Arlberg), ARPA Lombardia (Livigno), Météo-France / Infoclimat open stations (French areas). Tune point choice and model until targets in section 2E are met, or report why not.

**Test mode (owner's request):** in Walk/Follow, "ride" any lift or run and watch the chip change from base to top; the dev view shows the profile so the owner can see why.

### 5.2 Conditions service (Advanced Plus)
Trip API `conditions {region}` → bulletin + the weather profile + snow-quality table, cached 30 min. `region.json` gains `avalanche: {source, regionIds[]}`. **First task:** test one real fetch from every source in section 12 for every live area and report before building.

### 5.3 Planner core
`source/app/dayplan.js`: pure `planDay(answers, area, runFacts, live, wx, now)`; legs via `route()`; tested headless like `source/test/nav_harness.cjs`.

### 5.4 Snow rules
`source/app/snowrules.js`, shared by B and C: inputs aspect, altitude, hour, temperature (from E), freezing level, new snow, wind, sun exposure; output a label (powder / packed / soft / heavy / crust / icy / wind-affected) and a confidence. A table in code, a comment and source per rule.

## 6. Phase 2+: the work itself

**Order, and why:**
1. **D small items**: small, independent, useful now; own PR and release.
2. **A run facts** (Livigno first: smallest, proves the pipeline; then Arlberg; then Campiglio; then new areas as they land) and **E live weather** (Campiglio first: the owner skis there and can check it; then the rest). Both are foundations.
3. **B Advanced Plus** and **C Day Planner**, each proven on Campiglio first.
4. Extend B and C to every live area; release together.

**Day Planner logic:**
- Candidate pool: runs with `fit` ≤ level (Progress adds the easiest runs one level up, max 1 in 4; never for beginners).
- Score each loop (lift + run back to a lift): day type, sun at that time (`sunByHour`), snow label, temperature/wind at that altitude and time (E), length, quietness (avoid the main return run at 15:30), progress toward lunch/finish.
- Greedy with look-ahead: best next loop that still reaches lunch near the chosen time and the finish with 30 min spare. Re-run on live-status changes.
- Lunch: open hut near the midday position (`huts[].hrs`), phone, "book ahead" for sit-down at busy huts.
- Chill ~2.5–3.5 h skiing + ~90 min lunch; Classic ~4–5 h; Big day ~5.5–6.5 h + 30–40 min lunch. Tune; record in `NOTES.md`.

**Research:** done, section 12. Left for the receiving session: per-run gradient spot-check lists (W1), France's avalanche coverage once French areas land (W2), station-data access per area (W4).

## 7. Rules

**Carried over:**
- Web app first; iOS is a Capacitor wrapper (App Store later; `docs/APP_STORE.md`).
- Location stays on the phone except opt-in sharing. Weather needs no location upload: the phone gets the whole area's profile and computes its own point.
- `source/reference/` piste maps: check facts only, never reproduce. No Intermaps data.
- Migrations written but applied on Neon **only when the owner says** (005–009 still pending).
- Follow the repo's `CLAUDE.md` if present.

**Advanced Plus safety rules (never relax):**
- Information, never a verdict. Never call a slope "safe"; say "conditions look favourable/unfavourable according to <issuer>'s bulletin".
- Level 4–5: no off-piste suggestions anywhere, including the planner.
- Level 3: warning first; recommend a qualified mountain guide; flagged aspects/elevations first.
- Always show: issuer, issue time, link; "Off-piste: carry an avalanche transceiver, shovel and probe and know how to use them. In Italy this is required by law in avalanche terrain." and "This is not a substitute for a qualified mountain guide."
- No bulletin or older than 24 h: "No current avalanche bulletin" and no off-piste content.
- No off-piste turn-by-turn. Resort-published marked ski routes only, labelled.
- First time someone picks Advanced Plus: a screen they must accept stating the above.

**Never do:** copy text, maps or designs from other apps or piste maps; use sources whose terms or robots.txt forbid it; keep third-party data beyond its licence.

**Ask the owner first:** spending money, publishing/releasing, applying migrations, contacting anyone outside, deleting data, changing scope.

**Updates to the owner:** short, plain, iPhone-size screenshots, decisions flagged.

**Git:** branch per workstream, PRs into the release branch, never push to `main` without review. No secrets in files.

## 8. Definition of done (whole update)

- [ ] Section 2 checklists A, B, C, D, E ticked for every live area.
- [ ] Website and iOS test build both work; iPhone-size screenshots of: area refresh; delete/leave group; seat warning; weather chip changing during a lift ride (bottom, middle, top) and on an inversion day (fixture); Advanced Plus brief (calm day and level 3+, from fixtures); Day Planner flow and plans for a beginner and an advanced rider.
- [ ] Tests passing: `tests/dayplan/*` (incl. "beginner never gets red/black", all areas), `tests/conditions/*` (fixtures per source, level-4 and stale-bulletin suppression), `tests/weather/*` (profile fit, inversion, offline, interpolation), seat-warning unit test, API tests for `delete_trip`/`leave_trip`/`weather`/`conditions`.
- [ ] Weather backtest meets section 2E targets per area, or the gap is explained.
- [ ] No regressions: existing tests, `perf_verify.mjs`, offline load.
- [ ] Migrations 005 (rewritten) and 010 written, **not applied**; owner told.
- [ ] Attribution for every new data source (About screen), incl. "Weather data by Open-Meteo.com".
- [ ] Handback written (section 11).

## 9. First moves (every session)

1. Read section 13; find your session from `docs/next-update/SESSION-STATE.md` (if it doesn't exist, you are Session 1).
2. Pull latest; confirm `main` is still `123a506` and `release/new-areas` still `5ee6e61` (Session 1), or that the branches match what `SESSION-STATE.md` says (later sessions). Report any difference.
3. Do only your session's work list; start its background workers.
4. Before your context gets heavy, or when your session's end condition is met, run the session switch (section 13.3).

Session 1 also: read `docs/NEXT_PHASE_FIVE_AREAS.md` and `docs/REMOTE_AREAS.md`, and ask the owner the one question: "Advanced Plus replaces the unreleased Expert level. OK, or do you want both?"

## 10. Agents and sub-agents

### 10.1 Chain of command
```
Lead (one per session)
├── Scout · Run-facts builder · QA/Regression            ← shared work, report to the Lead
├── Head D: Small items        ── Builder D
├── Head E: Live weather       ── W4 Weather & stations · Builder E
├── Head B: Advanced Plus      ── W2 Conditions sources · W3 Snow rules · Builder B
├── Head C: Day Planner        ── W1 Gradient checks · Builder C
└── Verifier, one fresh per workstream (A, B, C, D, E), reports to the Lead
```

### 10.2 Team table
| ID | Agent | Type | How many | Runs in session | Writes code |
|---|---|---|---|---|---|
| L | Lead | main session | 1 per session | all | shared files, merges |
| S | Scout | Explore (read-only) | 1 | 1 | no |
| F | Run-facts builder | general | 1 | 2 | yes (pipeline) |
| Q | QA / Regression | general | 1 | after every merge | tests only |
| HD/HE/HB/HC | Heads | general | 4 | D: 1; E: 2; B: 3; C: 4 | no |
| BD/BE/BB/BC | Builders | general, own worktree | 1 each | with their Head | yes |
| W1 | Gradient checks | general | 1 per area | starts 1 (background) | no |
| W2 | Conditions sources | general | 1 | starts 1 (background) | no |
| W3 | Snow rules research | general | 1 | starts 1 (background) | no |
| W4 | Weather & stations | general | 1 | starts 1 (background) | no |
| V | Verifier | fresh general | 1 per workstream | when its Head signs off | no |

### 10.3 Rules for every agent
- Stay inside your card. Need something outside it: stop and report up.
- Every fact has a source link; unconfirmed = `"confirm": true`; never guess a number.
- Never copy copyrighted text, images or designs. Facts only.
- Report up with a short summary: what you did, counts, gaps, conflicts, file paths.
- Never spend money, publish, contact outside people, touch production data, apply migrations, or push to main.

### 10.4 What not to split
Phase 0 (one builder). The weather profile math (`wxpoint.js`, one builder). Changes to `template.html`, `areas.js`, `db/api/index.mjs`, migrations: the Lead makes these once; builders ask their Head, who asks the Lead. Merging.

### 10.5 Job cards

### S. Scout (Explore, 1)
**Job:** Map everything this update touches before anyone edits.
- **Starts when:** Session 1 start.
- **Does:** lists every use of skill level / `expert`, member count / "6" / placeholders, `party_size`, `SkiAreas.refresh`, area picker, `runStats`, route modes, huts hours, weather chip and `urc_wx`, `region.json` `weather`, Walk/Follow position updates (`st.pos`), every table referencing `trips`.
- **Output:** `docs/next-update/SCOUT.md`. **Never:** edits. **Reports to:** Lead.
- **Done when:** every row in section 3's table is confirmed or corrected, plus anything missed.

### F. Run-facts builder (general, 1)
**Job:** Phase 0 (section 4) for every live area.
- **Starts when:** Session 2.
- **Output:** `source/regions/<slug>/run_facts.json`, `source/pipeline/run_facts.py`, `NOTES.md` report.
- **May touch:** `source/pipeline/`, run facts files, `NOTES.md`. **Never:** `hm.txt` or other area files.
- **Reports to:** Lead. **Done when:** section 2A ticked per area, matched against W1.

### Q. QA / Regression (general, 1)
**Job:** Keep what works today working.
- **Starts when:** first merge, then after every merge.
- **Does:** all tests, `perf_verify.mjs`, offline area load, iPhone-size screenshots of key screens; diff vs last run.
- **Output:** `docs/next-update/QA.md`. **Reports to:** Lead. **Done when:** no open regressions before the next merge.

### HD. Head: Small items (general, 1)
**Job:** Owns workstream D. Starts BD, reviews against 2D, keeps `docs/next-update/D/STATUS.md`, signs off.
- **Starts when:** Session 1. **Never:** builds. **Reports to:** Lead. **Done when:** 2D ticked, V passed.

### BD. Builder: Small items (general, own worktree)
**Job:** D1 refresh button, D2 delete/leave group, D3 flexible size + seat warning.
- **Output:** branch `next/small-items`; API actions and migration 010 drafted for the Lead. **Never:** applies migrations or deploys the API.
- **Reports to:** HD. **Done when:** 2D demonstrable with screenshots and tests.

### HE. Head: Live weather (general, 1)
**Job:** Owns workstream E. Starts BE; reads W4's findings; checks the backtest numbers and the ride test with its own eyes (screenshots at base/mid/top); keeps `docs/next-update/E/STATUS.md`; signs off.
- **Starts when:** Session 2. **Never:** builds. **Reports to:** Lead. **Done when:** 2E ticked on every live area, V passed.

### W4. Weather & stations (general, 1)
**Job:** Confirm the data E needs.
- **Starts when:** Session 1, background.
- **Does:** for each live area: proposes the 6–10 sample points (with official altitudes); tests the Open-Meteo multi-point call with per-point elevation and the high-res models; finds the real weather stations inside the area (name, position, altitude, data URL, licence, past-data access) from the sources in 5.1; saves a fixture of a normal day and an inversion day.
- **Output:** `docs/next-update/E/sources.md`, `tests/weather/fixtures/*`. **Reports to:** HE.
- **Done when:** each area has points, a working forecast call, ≥2 stations with past data (or a stated gap), and two fixtures.

### BE. Builder: Live weather (general, own worktree)
**Job:** Build the trip API `weather` action, `wxpoint.js`, the chip/card changes, ride/GPS/card triggers, offline cache, dev view, and the backtest script.
- **Output:** branch `next/live-weather`; `source/app/wxpoint.js`; `tests/weather/*`; `source/pipeline/wx_backtest.py`; `docs/next-update/E/BACKTEST.md`.
- **May touch:** those files, `ui.js` weather block, `region.json` `weather.points`; shared files via the Lead. **Never:** calls Open-Meteo from the phone; uploads user location.
- **Reports to:** HE. **Done when:** 2E demonstrable; backtest targets met or gap explained.

### HB. Head: Advanced Plus (general, 1)
**Job:** Owns workstream B. Starts BB and hands it W2's and W3's findings (both started in Session 1); checks every brief against section 7 line by line; keeps `docs/next-update/B/STATUS.md`; signs off.
- **Starts when:** Session 3. **Never:** builds. **Reports to:** Lead. **Done when:** 2B ticked on every live area, V passed.

### W2. Conditions sources (general, 1)
**Job:** Bulletin source per area: issuer, region IDs, URL pattern, update times, licence/terms, fixtures for a calm day and a level-3+ day.
- **Starts when:** Session 1, background. **Output:** `docs/next-update/B/sources.md`, `tests/conditions/fixtures/*`. **Reports to:** HB.
- **Done when:** every live area has a working, licensed source and two fixtures, or a stated gap.

### W3. Snow rules research (general, 1)
**Job:** The rule table for `snowrules.js`, from avalanche services' public education pages (SLF, Tyrol, Météo-France, AINEVA) and EAWS definitions.
- **Starts when:** Session 1, background. **Output:** `docs/next-update/B/snow-rules.md`. **Reports to:** HB.
- **Done when:** ≥20 sourced rules covering powder, wind effect, sun softening, refreeze, rain crust, spring corn timing.

### BB. Builder: Advanced Plus (general, own worktree)
**Job:** Level rename, `conditions` API action, `snowrules.js`, brief UI, overlay, safety screens.
- **Output:** branch `next/advanced-plus`. **Never:** relaxes a safety rule; applies migrations. **Reports to:** HB.
- **Done when:** 2B demonstrable with fixtures for each source.

### HC. Head: Day Planner (general, 1)
**Job:** Owns workstream C. Starts BC; tests plans as each level and day type on every area, looking at the map; keeps `docs/next-update/C/STATUS.md`; signs off.
- **Starts when:** Session 4. **Never:** builds. **Reports to:** Lead. **Done when:** 2C ticked, V passed.

### W1. Gradient checks (general, 1 per area)
**Job:** Published gradient figures to check run facts against (resort run tables, tourist offices, reliable guides; not Intermaps).
- **Starts when:** Session 1, background, batched. **Output:** `source/regions/<slug>/research/gradients.json`. **Reports to:** HC (F reads it).
- **Done when:** ≥10 runs per area with sources, or a stated gap.

### BC. Builder: Day Planner (general, own worktree)
**Job:** `dayplan.js`, question flow, plan view, map display, "Start day", re-plan, save to group.
- **Output:** branch `next/day-planner`. **Never:** changes `route()` itself (ask the Lead). **Reports to:** HC.
- **Done when:** 2C demonstrable; headless tests pass.

### V. Verifier (fresh, 1 per workstream)
**Job:** Independent check by trying it, not reading code.
- **Starts when:** its Head signs off.
- **Does:** ticks section 2 for that workstream; spot-checks 10 facts; for E, re-runs the backtest itself and rides 5 lifts checking the chip; for B, tries to break every safety rule (old bulletin, level 4, no network); for C, 20 random plans per area checked against the rules.
- **Output:** `docs/next-update/<ws>/VERIFY.md`. **Reports to:** **Lead, not the Head.** **Done when:** pass, or a list of fixes.

### 10.6 The order, with agents
1. Session 1: L confirms state; S maps; W1–W4 start in the background; HD + BD build D → HD signs off → V → fixes → Q → L reviews HD → merge → update to owner → session switch.
2. Session 2: F builds run facts (Livigno first); HE + BE build live weather (Campiglio first) → each signs off → V → fixes → Q → L reviews → merge → update → session switch.
3. Session 3: HB + BB on Campiglio, then all areas → V → Q → L reviews → merge → session switch.
4. Session 4: HC + BC on Campiglio, then all areas → V → Q → L reviews → merge → session switch.
5. Session 5: full regression, screenshots, release prep, migrations list, handback; L waits for the owner's go-ahead.

### 10.7 Trail for later review
Everything in the repo: `docs/next-update/` (SCOUT, QA, SESSION-STATE, each Head's `STATUS.md`, each `VERIFY.md`, research, backtest), `NOTES.md` per area, one PR per workstream linking them. Commit as you go.

## 11. Handback (when you finish or stop)

Write `ski-app-next-update-handback.md` next to this file:
- What was done (commit / PR links)
- What's left, and why
- Decisions made along the way, and anything the owner must confirm (migrations ready, any paid plan needed)
- What differed from section 3

## 12. Research pack (done before handover)

All checked 2 Dec 2026.

### Level bands for run facts
| Topic | Finding / decision | Source | Confirm? |
|---|---|---|---|
| Piste colours in the Alps | Blue normally ≤25%, red ≤40% (short wide steeper bits allowed), black above 40%. A rule of thumb; resorts grade relative to their own area; France adds green. | [Wikipedia: Piste](https://en.wikipedia.org/wiki/Piste); [Intersport Rent](https://intersportrent.at/en/rentertainer-blog/difficulty-chart-of-ski-slopes~14364578) | no |
| **Decision: level fit** | Beginner: `max` ≤ 25% and no `pitch50` > 22%. Intermediate: `max` ≤ 40%. Advanced: anything on-piste. Advanced Plus: + marked ski routes and off-piste info. Colour only ever makes a run harder. | my call | tune after testing |

### Terrain data (gradients)
| Area(s) | Best open source | Resolution | Licence / access | Source |
|---|---|---|---|---|
| All (baseline, in use) | Copernicus GLO-30 | 30 m | Free licence, attribution notice. Surface model (includes trees) and 30 m smooths short pitches, so `max` reads low. | [Copernicus Data Space](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) |
| Campiglio (Trentino) | Provincia di Trento LiDAR 2014+2018 DTM | 1–2 m | Open download since Oct 2020 | [provincia.tn.it](https://www.provincia.tn.it/en/News/Insights/Lidar-survey-of-the-territory-of-the-Province-of-Trento) |
| Ski Arlberg | BEV national ALS DTM; Tirol also 0.5 m free | 1 m | Open download | [BEV via INSPIRE](https://inspire-geoportal.ec.europa.eu/srv/api/records/d2846c22-7293-48f8-8804-fb4e759b0752); [Tirol](https://tirol.gv.at/sicherheit/geoinformation/geodaten-tiris/laserscandaten) |
| Les 3 Vallées, Tignes | IGN RGE ALTI (Savoie = 73) | 1 m / 5 m | Licence Ouverte (Etalab 2.0); updates paused 2024 pending LiDAR HD | [geoservices.ign.fr](https://geoservices.ign.fr/rgealti); [data.gouv.fr](https://www.data.gouv.fr/fr/datasets/rge-alti-r/) |
| Livigno (Lombardy) | Regione Lombardia DTM | 5 m | Geoportale Lombardia | confirm |

Sample runs every 5 m; fall back to GLO-30 only where nothing better exists and mark `"src":"glo30"` so the card says "approximate".

### Weather (live weather at position)
| Topic | Finding / decision | Source | Confirm? |
|---|---|---|---|
| Elevation downscaling | Open-Meteo's `elevation` parameter adapts the forecast to the requested altitude (default: its 90 m terrain model). | [Open-Meteo docs](https://open-meteo.com/en/docs) | no |
| Many points in one call | Comma-separated latitudes/longitudes, with a matching comma-separated `elevation` per point; JSON returns one object per point. | [Open-Meteo docs](https://open-meteo.com/en/docs) | no |
| High-res Alpine models | ICON-D2 (Central Europe), AROME France HD (1.5 km), MeteoSwiss ICON-CH (1–2 km), C-LAEF by GeoSphere Austria (1 km, 2.5 days). | [Open-Meteo docs](https://open-meteo.com/en/docs) | pick per area by backtest |
| 15-minute data | `minutely_15` exists for Central Europe (elsewhere interpolated from hourly). | [Open-Meteo docs](https://open-meteo.com/en/docs) | no |
| Licence | Free with no key for **non-commercial** use only; commercial use needs a paid plan. | [terms](https://open-meteo.com/en/terms); [pricing](https://open-meteo.com/en/pricing) | **Owner: a paid plan is needed once the app charges money. Fine on the free tier now; one cached call per area keeps it cheap.** |
| Station data for the backtest | Candidates: Meteotrentino (Campiglio); Euregio avalanche-service and GeoSphere Austria stations (Arlberg); ARPA Lombardia (Livigno); Météo-France / Infoclimat open stations (French areas). | — | **W4 confirms access and licence per area** |

### Avalanche bulletins
| Area(s) | Issuer | How to get it | Source | Confirm? |
|---|---|---|---|---|
| Campiglio, Arlberg (Tirol) | Euregio (Tyrol–South Tyrol–Trentino) | CAAMLv6 JSON per day | [example](https://avalanche.report/bulletins/2026-01-13/2026-01-13_EUREGIO_en_CAAMLv6.json) | reuse terms |
| Livigno | AINEVA Lombardia | EAWS aggregate `static.avalanche.report/eaws_bulletins/<date>/<date>-IT-25.json` | [example](https://static.avalanche.report/eaws_bulletins/2026-04-13/2026-04-13-IT-25.json) | Livigno's region ID |
| Arlberg (Vorarlberg) | Vorarlberg service | check aggregate for `AT-08` | — | yes |
| Les 3 Vallées, Tignes | Météo-France BERA | XML via Météo-France API portal (free account + key); archive on data.gouv.fr | [format doc](https://donneespubliques.meteofrance.fr/client/document/descriptif_bulletinrisqueavalanche_formatxml_20231026_309.pdf); [data.gouv.fr](https://data.gouv.fr/en/datasets/bulletin-destimation-du-risque-davalanche) | **owner creates the account** |

CAAMLv6 gives danger by elevation band, problems (type, aspects, elevation, frequency, size) and tendency: [overview](https://arc.lib.montana.edu/snow-science/item/3096).

### Rules and law
| Topic | Finding | Source |
|---|---|---|
| Italy off-piste gear | Since 1 Jan 2022 (D.Lgs. 40/2021): transceiver, shovel and probe required in avalanche-risk terrain off-piste; third-party liability insurance mandatory on Italian pistes. | [LACRUX](https://www.lacrux.com/en/alpinism/more-obligations-more-security-italy-establishes-compulsory-lvs-and-more/); [CAI Veneto](https://www.caiveneto.it/res/files/news/2021/artva/Obbligo%20ARTVA%20pala%20e%20sonda%20BREVE.pdf) |
| Liability | Section 7 limits risk by design. **Owner should get legal advice before charging for Advanced Plus.** | — |

### Similar products (facts only)
| App | Overlap | Source |
|---|---|---|
| Ridge: Ski Route Planner | Pick runs, it routes; difficulty filters | [App Store](https://apps.apple.com/us/app/id6751917358) |
| Skiif | Itinerary by level, audio guidance; covers Campiglio, Pinzolo, Folgarida–Marilleva | [App Store](https://apps.apple.com/app/id6472262099) |
| Unnamed day-plan app (id6792559262) | Mountain + level → full day with ride cards | [App Store](https://apps.apple.com/app/id6792559262) |
| SkiAllDay | Level-matched routes, 3D, tracking | [App Store](https://apps.apple.com/app/skiallday/id6760369049) |

**Gap SkiTrip fills:** day plan + real gradients + live sun/shade + live closures + open huts for lunch + group-aware + temperature at your exact altitude + an off-piste conditions brief. Feed this to the marketing plan's positioning.

### Open questions (with my recommended answer)
1. Advanced Plus replaces Expert, or both? → **Replace.**
2. Lock Advanced Plus behind payment later? → **Not in this update.**
3. Météo-France API account for French areas → owner creates it when they go live; key in the Neon Function's environment.

## 13. Sessions (this plan is too big for one)

### 13.1 Why and how
This plan won't fit in one session's context. It's split into 5 sessions, each with one goal and an end condition. Everything a session needs is in this file plus `docs/next-update/SESSION-STATE.md`; a new session never relies on chat history.

| Session | Goal | Ends when |
|---|---|---|
| 1 | Setup: confirm state, Scout, start W1–W4 in the background, ship **D small items** | D merged into the release branch, owner updated |
| 2 | Foundations: **A run facts** (all live areas) and **E live weather** (all live areas, with backtest) | A and E merged; backtest results written |
| 3 | **B Advanced Plus** (Campiglio, then all areas) | B merged |
| 4 | **C Day Planner** (Campiglio, then all areas) | C merged |
| 5 | Full regression, screenshots, release prep, migrations list, handback | handback written; waiting for the owner's go-ahead |

Sessions 3 and 4 touch different files and may run at the same time in two sessions if the owner wants it faster; each then updates its own block in `SESSION-STATE.md`.

### 13.2 `docs/next-update/SESSION-STATE.md` (create in Session 1, update at every switch)
- Current session number and what it's doing
- Branches and their latest commits; open PRs
- What's done (by section 2 item), what's left, what's blocked and on whom
- Decisions taken and owner answers received
- Workers still running in the background and where their output goes
- **The exact start prompt for the next session** (13.4)

### 13.3 The session switch (run at the end condition, or early if context is getting heavy)
1. Commit and push everything; make sure no worker is mid-write.
2. Update `SESSION-STATE.md` (13.2) and commit it.
3. Send the owner a 3–5 line update: what's done, what the next session does, anything he must decide.
4. **Start the next session automatically if this environment allows it**: if a `claude` command is available and you're allowed to run it, start the next session with the start prompt (e.g. `claude -p "<start prompt>"` with the same permission settings as this session), confirm it began reading this file, and report its session ID to the owner. If you can't start one yourself, say so plainly and give the owner the start prompt as a single line to paste into a new Claude Code session in this repo.
5. Stop. Don't begin the next session's work in this one.

### 13.4 Start prompt (fill in N)
> Continue the Ski App next update. Read `ski-app-next-update-day-planner-advanced-plus-live-weather.md` (sections 1–13) and `docs/next-update/SESSION-STATE.md`. You are Session N. Confirm the branch state matches SESSION-STATE, then do only Session N's work as planned, and finish with the session switch in section 13.3.
