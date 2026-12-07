# Five more areas: handback (Check session, 7 Dec 2026)

Plan: `ski-app-five-more-areas.md`. State: `SESSION-STATE.md`. Branch `release/five-more-areas` (head `d9c8bfc` plus the Check's uncommitted edits, listed in section 9). **Nothing is live: nothing pushed, merged, deployed, applied to Neon, or sent to anyone.**

> **Model note.** Plan section 14 says the Check runs on Opus, medium. This session ran on Sonnet 5.5 (the session that started it did not set the model, and the Check did not switch itself). The work is test runs, data audits and a compile; the judgements are written here with their evidence so the owner can overrule them. If the owner wants the readiness verdicts re-judged on Opus, say so: it is a read of this file, not a re-run.

## 1. What was done (Sessions 1 to 4, then the Check)

| Area | Slug | Built (official runs / lifts matched) | Huts / spots | Verifier |
|---|---|---|---|---|
| Ischgl–Samnaun | `ischgl-samnaun` | 85 of 88 runs, 41 of 46 lifts | 17 / 23 of 35 | no blocking defect |
| Paradiski | `paradiski` | 208 of 254 runs, 116 of 128 lifts | 42 / 60 of 79 | no blocking defect; 21 of 114 run lengths within 5% |
| Zermatt–Cervinia | `zermatt-cervinia` | 74 of 83 runs, 49 of 59 lifts (incl. Gornergrat rack railway) | 46 / 59 | no blocking defect |
| Mayrhofen | `mayrhofen` | 54 of 56 runs, 43 of 45 lifts | 33 / 32 | no blocking defect |
| Gudauri | `gudauri` | 22 of 36 runs, 12 of 15 lifts (about 34 km on running lifts) | 4 / 12 of 22 | no blocking defect |

Shared foundation (Session 1, `FOUNDATION.md`): Swiss avalanche source (SLF), `countries[]`, Swiss and Georgian piste colours, per-area currency, AINEVA Valle d'Aosta. Shared code (Session 3, `SHARED_S3.md`): lift type `train`, same-name lift pairing, mid-season closures, CHF/₾ price boxes, per-row "checked once a day" label. All five areas are `hidden: true` and exist as catalogue seed rows (not applied).

## 2. Check results

### 2.1 Regression (release branch, this Mac, 7 Dec)
| Suite | Result |
|---|---|
| Node tests, every file on its own (`node --test <file>`, 27 files) | all pass except the four that need a database |
| The four DB tests on a throwaway Postgres (never Neon) | `tests/areas` catalogue 5/5 pass (after the fix below), `tests/groups` 10/10, `tests/live/daily` 10/10. **`tests/strava/server.test.mjs` fails 14 of 15, and is not a regression**: it tests the Strava server actions, which exist only on the parked `local/strava` branch (0 mentions of strava in `db/api/index.mjs` here and on `a23c18d`). |
| `tests/areas` `npm test` (validate_check: 15 areas, broken copies rejected; app.check) | pass |
| Weather chip check, runfacts + slope (28), foundation + conditions (49) | pass |
| `perf_verify` | 24 PASS, 2 FAIL: "pin label shown" (info only) and "route focus fades and boldens runs" (bold 0). The same two known failures as the baseline and every earlier merge. No page errors. |
| **One real finding, fixed:** `tests/areas/catalogue.test.mjs` | It expected no hidden catalogue rows after `009`; `009` now seeds the five hidden areas, so two assertions were stale. Updated to expect exactly the five hidden slugs (test file only, no product change). |

### 2.2 Performance (`perf_bench`, iPhone 390x844 @3x, 4x CPU throttle, three runs each, repo root server)
| Area | Map ready | Gesture fps | Ski-ride fps | Triangles on gesture |
|---|---|---|---|---|
| Les 3 Vallées (reference) | 2.66 / 2.82 / 2.72 s | 25.4 / 25.1 / 25.5 | 60 | 2.97 M |
| **Paradiski** | 2.39 / 2.53 / 2.39 s | **18.6 / 18.9 / 19.1** | 60 | 3.14 M |
| **Gudauri** | 1.84 / 1.85 / 1.81 s | 25.3 / 25.4 / 25.5 | 60 | 0.60 M |
| Campiglio (live today) | 2.58 / 2.57 / 2.47 s | 16.8 / 16.9 / 14.9 | 60 | 1.22 M |

**Gudauri passes** (faster than Les 3 Vallées, same fps). **Paradiski loads faster than Les 3 Vallées but its gesture fps is 27% lower**, so plan section 8 ("no worse than Les 3 Vallées") is **not met on this test**. It is better than Campiglio, which is live today.

**Q13 profile (cheap, done):**
- The scripted gesture is not limited by JavaScript: main-thread work is 50 ms of every second on Paradiski, 71 ms on Les 3 Vallées. The page asked for a new frame only 21 times a second on Paradiski (173 requests) against 39 on Les 3 Vallées (315): the wait is in rendering, not our code.
- It is not the number of triangles or draw calls: Gudauri (0.6 M triangles) and Les 3 Vallées (3.0 M) both give 25.4 fps, and Campiglio, with 1.2 M, gives 17.
- It is not the CPU throttle: with the throttle off (one run each), Paradiski still gave 18.3 fps against 25.5 for Les 3 Vallées, and map-ready was 0.62 s against 0.70 s.
- So the limit is the graphics side of the headless browser on this Mac, and something in Paradiski's and Campiglio's scenes costs more per frame there than the counts show. I did not find what. **Only a real iPhone settles it.** Ski-ride mode runs at 60 fps on Paradiski, so the part people use while skiing is fine.

### 2.3 iOS build (no phone, nothing installed)
- Method: the release branch merged with `local/motion-wake` into a scratch folder (`git merge-tree`: **clean, no conflicts**), `publish.py` re-run on the merged tree (as the go-live list says), then `build-www`, `cap sync` and `xcodebuild`.
- **Result: `** BUILD SUCCEEDED **`** for the `App` scheme, Release, device SDK (`generic/platform=iOS`), unsigned. The Swift for the motion wake (`MotionWake.swift`, `MainViewController.swift`) is in it.
- A Debug build for the simulator fails, in the Watch and Live-activity extension targets only (an Xcode previews link step and a Watch icon-set message), not in the App target or any SkiTrip code. The phone build the owner does is the device one. Not chased further.
- Nothing was installed on a phone, so there is no DeviceSupport to clean up.
- **`train` lift type and old apps.** The Gornergrat rack railway is a new lift type old app builds cannot draw (they would show it as a chairlift). Done in the working tree (uncommitted, section 9): `APP_BUILD` 3 to 4 in `assemble.py` and `areas.js` together, and `"minApp": 4` on Zermatt–Cervinia. `publish.py` was re-run; the only changes are those lines, the built page, the Zermatt `regions/` copy, `catalogue.json` and the `009` row for Zermatt. The website serves the new code, so it shows Zermatt in full; an installed phone app on build 3 would say "update the app" for Zermatt only, and open the other areas as before. Page check: default visitor sees "All (9)" and no new areas; `SkiAreas.APP_BUILD` reads 4; no page errors. **`APP_BUILD` is the feature level, not the release number: the release version bump is a separate step (go-live item 10).**

### 2.4 Plan section 2, every box, per area
Evidence: the five builders' STATUS/NOTES/VERIFY files, this Check's data audit (region.json, catalogue, run facts, slope grid, seeds), the page check `screens/check/areacheck.mjs` (iPhone-size page per area: no page errors, a run card, a lift card, a hut card, the trip finder; screenshots in `screens/check/`) and the regression above. "Y" = ticked. "Y*" = ticked with a stated gap. "N" = not done, with why.

| Box | Ischgl–Samnaun | Paradiski | Zermatt–Cervinia | Mayrhofen | Gudauri |
|---|---|---|---|---|---|
| 3D terrain, Overview/Walk/Follow | Y | Y | Y | Y | Y |
| Runs vs official list (name, number, colour, length) | Y* 85/88; run lengths not published by operator | Y* 208/254; **21 of 114 lengths within 5%** (OSM names part of many runs), cards say measured length | Y* 74/83; 9 not in OSM | Y* 54/56; **1 of 24 compared lengths within 5%**, cards say "about" | Y* 22/36; 9 of 20 compared within 5% |
| Lifts: type, altitudes, ride time, closing time, direction | Y* 41/46 (5 conveyors not drawn) | Y* 116/128 drawn; 12 not in OSM; Vanoise Express hours unpublished | Y* 49/59; **altitudes of 46 of 49 are terrain estimates, marked**; Theodul Express not in OSM | Y* 43/45; hours of 4 lifts unpublished (marked) | Y* 12/15; Kikilo base and New Goodaura top use terrain heights, marked |
| Run cards (number, colour, length, drop, gradient, sun) | Y (seen) | Y (seen) | Y (seen) | Y (seen; one 50 ft OSM stub is a real "run" in the list) | Y (seen) |
| Arrows, route focus, poles, trees, skiers, cabins | Y (shared code, perf_verify) | Y | Y | Y | Y |
| Real local sun and shade | Y | Y | Y | Y | Y (Asia/Tbilisi) |
| Villages: OSM buildings and streets | Y 804 buildings; no boxes for Compatsch, Laret, Mathon | Y 4,214 | Y 2,736 | Y 3,385; no boxes for Vorderlanersbach/Lanersbach | Y 220 |
| Roads, bus links, walk links in routing | Y* 1 bus + 2 walk; Samnaun 2026/27 bus times unpublished | Y* 4 links | Y* 3 bus + 3 walk; Cervinia/Valtournenche shuttle times unpublished | Y* 3 bus + 3 walk; 2025/26 bus sheet only | n/a: none published |
| Huts and après (hours, phone) | Y 17 | Y 42 | Y 46 (Fluhalp, Plateau Rosa hours open) | Y 33 | Y* 4 huts only, hours from an aggregator, marked |
| Town spots, separate layer | Y 23/35 placed | Y 60/79 placed | Y 59/59 | Y 32 (9 Tux-side flagged `q5`) | Y* 12/22 placed |
| Google Maps links, card buttons | Y (seen) | Y | Y | Y | Y |
| Routing: quickest/no blacks/easiest, multi-stop, season dates, hours | Y* modes not exercised separately; Ischgl↔Samnaun both ways | Y* Arcs↔Plagne over Vanoise Express both ways | Y* both ways in and out of the Glacier Ride II closure | Y* 88/88 village routes both ways, Penken↔Ahorn | Y* 30/30 both ways; routes ride the Truso gondola downhill (Q19) |
| Live lift/slope status | Y every 10 min (needs API deploy) | Y* once a day (needs API deploy and Q1) | Y* Cervinia every 10 min, Zermatt once a day (needs API deploy and Q2) | N: operator feed disallowed by robots.txt (Q3) | N: operator site in test mode, terms unread |
| Weather chip, 10 points, model | Y | Y | Y | Y | Y `best_match` (no regional model covers Georgia) |
| Ski days / Strava record | Y (`skiday_lap` PASS) | Y | Y* (gondola split, see 2.5) | Y | Y |
| GPS inside-area box | Y | Y | Y | Y | Y |
| My places, après check, route home | Y (shared code, not re-exercised per area) | same | same | same | same |
| Plans/reservations/pins in the trip DB | Y (seed SQL re-runnable, not applied) | Y | Y | Y | Y |
| Trip finder card with level split, Booking/Airbnb | Y 2 towns | Y 5 | Y 3 (seen: CHF 150 ± 50, level bar) | Y 3 | Y 2 (₾ prefix; price 130 ± 40 estimate) |
| Offline `sw.js` and iOS bundle | Y* shared code; not exercised per area | Y* | Y* | Y* | Y* |
| Run facts, slope grid, "approximate" | Y 310 runs (Swiss side swissALTI3D) | Y 1,137 runs IGN RGE ALTI | Y 445 runs mixed | Y* GLO-30 approximate | Y* GLO-30 approximate |
| Day Planner | Y | Y* loop repeats (2.5) | Y | Y | Y |
| Avalanche brief | Y Euregio + SLF (fixture) | Y Météo-France FR-06, FR-10 | Y SLF + AINEVA IT-23 | Y Euregio (Ahorn `AT-07-23-01`) | "not rated", no off-piste content (by design, Q4) |
| Catalogue entry, seed SQL generated, not applied | Y | Y | Y (`minApp` 4) | Y | Y |
| NOTES, STATUS, VERIFY | Y | Y | Y | Y | Y |
| iPhone screenshots | Y | Y | Y | Y | Y |

**Not exercised per area by anyone** (shared code, tested on Campiglio and the earlier areas): "No blacks" and "Easiest" modes, My places/après check/route home, offline caching, the iOS bundle with each new area. Weather chip is verified only as "unavailable" in the offline harness for the new areas; the live Open-Meteo call was not made from a page.

### 2.5 Open items reviewed
- **Day Planner loop repeats (backlog 4).** `dayplan.js:63` lets one loop repeat up to 3, 4 or 6 times by length, with a repeat penalty at `:628–651`. Montchavin (few lifts) shows it. It is the planner's rule, not a data fault, and affects small zones on any area. **Not changed.** Recommendation: not a reason to hold any area; after opening, lower the cap or raise the penalty for zones with few loops (a small, testable change to one file).
- **Skiday gondola split (backlog d).** On a synthetic Cervinia track, one Cime Bianche gondola ride was counted as three lifts. Only the lift count in a ski-day summary is off; seen on a made-up track, never on a real GPS day. **Not investigated.** Recommendation: leave; check on the first real ski day on that side.
- **The two hand edits in `db/api/index.mjs`** (`LIVE_SOURCES['ischgl-samnaun']` with `ischglRuns`, and the Zermatt adapter with its second key `zermatt-cervinia-zbag`): read in full. Both sit **after** the `end live_parsers.js` marker, so `sync_live_parsers.mjs` cannot overwrite them. The Zermatt key rides the existing `live_reads` table from migration 014 (no foreign key on the region column, so the extra key is accepted). The Zermatt side reads once a day; the cervinia.it copy of Zermatt is not used. Recommendation: **keep as they are**; they are the API redeploy (go-live 2). One caveat: `ischglRuns` is a module variable, so a cold start re-reads the runs page once (a few KB, harmless).
- **Run-length gaps:** Paradiski 21 of 114, Mayrhofen 1 of 24, Gudauri 9 of 20, Ischgl none published, Zermatt not compared. Cause is one thing everywhere: OpenStreetMap names only part of a run, so the drawn length is short. Cards say "about <measured>" and flag it. It does not stop routing or the planner. Recommendation: accept; a manual length pass after opening if riders complain.
- **Altitude gaps:** Zermatt 46 of 49 lifts are terrain estimates (the operator publishes none), Gudauri Kikilo and New Goodaura (operator 2500/2560 m against 2342/2383 m used), Snow Park drawn as the old chair (839 m against 620 m). All marked unconfirmed in the cards. Recommendation: accept; fix after opening day.
- **Unconfirmed lists** (what only the operators can settle): Paradiski: Vanoise Express hours, funicular late departures, Glaciers 1 ridden both ways. Zermatt: Fluhalp, Plateau Rosa hours, shuttle timetable and fares, which Italian lifts open on 24 Oct, Glacier Ride II closure still current (7 Jan to 26 Feb), Gornergrat railway season dates on the card (15 Nov to 29 Mar, from the timetable; riders ski from 28 Nov). Mayrhofen: per-lift hours (about 50 lifts), bus sheet, which row 25 is red. Every one is shown as unconfirmed in the app.

## 3. Readiness verdict per area (ready to un-hide?)
| Area | Verdict | Why, and what goes with it |
|---|---|---|
| **Mayrhofen** | **Ready.** | No policy question. No live status (stated on the card, timetable hours). Needs only the catalogue row switched on. Camera and routing checked. |
| **Ischgl–Samnaun** | **Ready, after the API redeploy.** | Live status needs the trip API redeploy (go-live 2); without it the map works without live status. Mathon practice lift is an island (stop not confirmed). Samnaun bus times missing. |
| **Paradiski** | **Ready on function; one open performance question.** | Biggest data set, all routing proven both ways. Gesture fps is 18–19 on this test against 25 for Les 3 Vallées (Q13). Recommend: un-hide third, after the owner tries it on the iPhone. Live status once a day needs the API deploy and the owner's yes on Q1. 46 official runs and 12 lifts not drawn. |
| **Zermatt–Cervinia** | **Ready, after `minApp` 4, API deploy and the iPhone build.** | The `train` type means old phones must update (done in the working tree). Zermatt live status once a day needs Q2. Trip price is an estimate (Q14). 10 lifts and 9 runs not in OSM. |
| **Gudauri** | **Ready, last.** | The thinnest data: no live status, no avalanche bulletin ("not rated", no off-piste content), terrain approximate, 4 huts, trip price an estimate (Q17). Season opens 20 Dec. Safe because it says what it lacks. |

## 4. Where the real state differed from plan section 3
- origin/main was `a23c18d`, as planned, and is still `a23c18d` (fetched 7 Dec): no rebase needed.
- **No `CLAUDE.md`** in the repo (the plan pointed to one); standing rules came from the plan and earlier phase docs.
- Section 3 said "no Swiss source" and "AINEVA covers only Lombardia": now SLF is added, and AINEVA's own feed also carries Valle d'Aosta (IT-23).
- The Scout's "one time zone per area blocks Zermatt–Cervinia" was not a blocker (Zurich, Rome and Vienna share clock and daylight-saving dates).
- The country filter is data-driven: "Switzerland (1)" already shows today because Portes du Soleil is France and Switzerland. Un-hiding Zermatt and Ischgl–Samnaun adds areas to it; Gudauri adds "Georgia".
- Terrain: Tirol's elevation server never answered from this network (Ischgl Austrian side and Mayrhofen use the 30 m world model, marked approximate); Valle d'Aosta's needs a government login (not used). Swiss side of Ischgl and Zermatt uses swissALTI3D.
- Gudauri's size: measured about 34 km, not the 52 or 76 km some sources say.
- `tests/areas/catalogue.test.mjs` was stale against the hidden seed (fixed here).
- `local/motion-wake` is still only on the owner's Mac, not on origin/main.

## 5. Which of the last batch's four areas could the SLF source now cover
Only **Portes du Soleil** (Swiss side: Champéry, Morgins, Champoussin, Les Crosets, Torgon). SLF regions `CH-1312` (Monthey–Val d'Illiez) and `CH-1311` (Vouvry), checked against the SLF region shapes in `SLF.md`. Portes du Soleil has no avalanche configuration today; adding `avalanche {source: ["slf", ...], regionIds: [...]}` plus a French source for Avoriaz/Morzine/Châtel (Météo-France massif) would cover the whole area. **Sella Ronda** (Italy, Euregio region), **SkiWelt** (Tirol, Euregio) and **Skicircus Saalbach** (Salzburg) are not in SLF's territory. Recommendation: make Portes du Soleil's brief a small follow-up; it changes a live area, so it is the owner's call, after this release.

## 6. Decisions for the owner, each with a recommendation
| # | Decision | Recommendation |
|---|---|---|
| D1 | Release order | Mayrhofen and Ischgl–Samnaun first; then Paradiski after an iPhone test; Zermatt–Cervinia with the new phone build; Gudauri last (go-live item 9). |
| D2 | Paradiski performance (Q13) | Release as is after the owner has tried it on the iPhone: it loads faster than Les 3 Vallées and rides at 60 fps. If it is jerky on the phone, hold Paradiski only. |
| D3 | `train` lift type and old phones | Accept the working-tree change (app feature level 4, Zermatt `minApp` 4): old apps are told to update for Zermatt only. |
| D4 | Version for the release | 2.1 (new areas are features): `version`, `date` (day it goes live), `build` 4 if the phone is installed (motion-wake already uses 3), `whatsNew` lines. Suggested lines: "Five new ski areas: Ischgl–Samnaun, Paradiski, Zermatt–Cervinia, Mayrhofen and Gudauri." "Swiss avalanche bulletins (SLF) and Valle d'Aosta." "Rack railway shown on the map (Gornergrat)." "Prices in francs and lari." The owner confirms the number. |
| D5 | Where to merge `local/motion-wake` | Merge it into the release branch before going live (clean merge proven, iOS build proven), then `publish.py` once, so the phone build and the site match. |
| D6 | Open code items (Day Planner repeats, ski-day gondola split) | Leave for after opening; neither stops an area. |
| D7 | Delete `five/foundation-orig` and the prunable worktrees | Yes, later; harmless now. |

## 7. Owner questions Q1 to Q21 in plain words
Q numbers are the ones in `SESSION-STATE.md`. "Mine" = my recommendation.

1. **Paradiski live lift status.** The only feeds belong to the La Plagne and Les Arcs tourist offices, whose terms restrict reuse. *Mine:* once a day (like Les 3 Vallées), or ask both offices for permission.
2. **Zermatt live lift status.** Zermatt Bergbahnen's terms forbid public use without consent. *Mine:* Cervinia side every 10 minutes from cervinia.it; Zermatt lifts once a day with a credit; do not use the cervinia.it copy of Zermatt's lifts.
3. **Mayrhofen live status.** The data sits behind a page `robots.txt` forbids. *Mine:* none; timetable hours and a link. Ask Mayrhofner Bergbahnen for a feed if wanted.
4. **Gudauri avalanche bulletin.** Avalanche Georgia (an NGO) publishes a daily rated bulletin, free but "contact us first". *Mine:* the owner emails them; until then Gudauri shows no off-piste content.
5. **Mayrhofen: Tux-side lift bases (Lanersbach, Vorderlanersbach).** *Mine:* keep the nine spots; Hintertux glacier stays out.
6. **Facts only operators can give** (Vanoise Express hours, funicular season, Samnaun winter buses, about 50 Mayrhofen lift hours, Cervinia shuttle, Gudauri lift list, Zermatt e-bus fare). *Mine:* leave marked "unconfirmed"; re-read after opening day.
7. **SLF change mailing list** (data@slf.ch). *Mine:* yes, the owner signs up (it is contact).
8. **Valle d'Aosta terrain** (needs a government login). *Mine:* not worth it; the 30 m world model is fine on the Italian side.
9. **Tirol elevation data** never answers from this network. *Mine:* try once from another network; otherwise stay "approximate".
10. **Ischgl–Samnaun open points:** Samnaun's 2026/27 bus times, Twinliner opening on 26 Nov, Mathon practice lift. *Mine:* leave unconfirmed; phone Samnaun tourist information (+41 81 861 88 30) if wanted.
11. **Paradiski open points:** Vanoise Express hours, funicular late departures, Glaciers 1 gondola both ways. *Mine:* leave marked; re-read after opening day.
12. **Paradiski run lengths** (21 of 114 agree). *Mine:* accept for release; cards say "about".
13. **Paradiski speed on the map** (18–19 against 25). *Mine:* test on the iPhone; release if smooth, hold Paradiski only if not.
14. **Zermatt nightly price:** set to 150 ± 50 CHF a person. *Mine:* accept, or give a dated figure.
15. **Mayrhofen details:** which of two runs numbered 25 is red, Harakiri length, Kinderland Horberg length. *Mine:* leave marked; check the Mountopolis piste map.
16. **Zermatt–Cervinia open points:** Cervinia shuttle timetable and fare, Zermatt e-bus fare, Italian lifts open on 24 Oct, Fluhalp and Plateau Rosa hours. *Mine:* leave marked.
17. **Gudauri nightly price:** 130 ± 40 lari a person, an estimate from USD list prices. *Mine:* accept, or give a dated figure.
18. **Gudauri Sadzele (idle for seasons):** drawn "idle" and left out of the trip cards. *Mine:* keep drawn and marked.
19. **Does the Truso gondola carry people down?** The router rides it downhill to the Kobi valley. *Mine:* the owner or the resort confirms; otherwise accept.
20. **Gudauri altitudes** (Kikilo base, New Goodaura top, Snow Park). *Mine:* leave marked; fix after opening.
21. **Gudauri operator facts:** two new T-bars and a 200 m carpet (no names), closing date (about 18 Apr), per-lift hours, night skiing, Kobi ticket. *Mine:* leave marked; re-read mta.ski once it leaves test mode and read its terms before any live status.

## 8. Go-live list (owner confirms once; then in the owner's order)
Nothing below has been done. Each line is one decision for the owner.
1. **Merge `local/motion-wake`** (two commits on the owner's Mac) into the release branch, then run `python3 source/pipeline/publish.py` once. (Dry run clean, iOS build proven.)
2. **Version bump:** edit `source/app/version.json` (version, date, build, whatsNew), add a `CHANGELOG.md` entry, re-run `publish.py` (steps in `docs/RELEASING.md`).
3. **Commit the Check's edits** (section 9) on the release branch.
4. **Merge the release branch into main**, then the GitHub Pages deploy; tag the merge `v2.1` (or the chosen number).
5. **Trip API redeploy** (new `slf` source, AINEVA IT-23, the Ischgl–Samnaun / Paradiski / Zermatt live sources, weather and avalanche copies). The nine live areas behave the same until then.
6. **Neon, applied by the owner:** `009_region_catalogue_seed.sql` (five hidden rows; Zermatt now carries `minApp` 4) and the five `source/regions/<slug>/db/seed_*.sql` (re-runnable). Applying hidden rows changes nothing visible. No schema migration is needed for these (016 and the `live_reads` table 014 are already applied per the earlier release).
7. **iPhone build** (version and build bumped; unplug the phone afterwards and delete the iOS DeviceSupport folder, about 14 GB). Needed for Zermatt on the phone (`minApp` 4), the currency and credit changes and the motion wake.
8. **Outside contact, owner only:** Q4 (Avalanche Georgia), Q7 (SLF mailing list), operator permissions from Q1 to Q3.
9. **Un-hide, per area, by the database row** (and `hidden` in the published `region.json`): suggested order Mayrhofen, Ischgl–Samnaun, Paradiski (after the phone test), Zermatt–Cervinia (with the phone build), Gudauri. The country filter then shows Georgia (and more Swiss areas).
10. **Trip prices:** Zermatt 150 ± 50 CHF and Gudauri 130 ± 40 lari are estimates; replace before go-live if the owner has dated figures.
11. **SkiWelt note:** do not rebuild SkiWelt unless intended (Sonnenlift 102 would get its own row; a correct fix that changes a live area's files).

## 9. What the Check changed in the repo (uncommitted, for the owner's go-ahead to commit)
- `source/pipeline/assemble.py`, `source/app/areas.js`: `APP_BUILD` 3 to 4.
- `source/regions/zermatt-cervinia/region.json`: `"minApp": 4`.
- Regenerated by `publish.py`: `index.html`, `source/app/index.html`, `regions/catalogue.json`, `regions/zermatt-cervinia/region.json`, `db/migrations/009_region_catalogue_seed.sql` (one line).
- `tests/areas/catalogue.test.mjs`: expects the five hidden rows.
- New: this file and `docs/five-more-areas/screens/check/` (10 screenshots, the page check script and its output).
- Scratch only, not in the repo: the merged-tree iOS build, perf logs, throwaway databases.
