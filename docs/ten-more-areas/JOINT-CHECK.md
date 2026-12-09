# Ten more areas: joint Check (09/12/2026)

Branch `release/ten-more-areas`, worktree `.worktrees/ten-more-areas`, local only. Nothing is live: no push, no merge into
main, no Pages deploy, no trip API deploy, no Neon writes, no TestFlight, nobody contacted.

Areas (all `hidden: true`): Austria–Italy plan `obertauern`, `kitzbuehel`, `soelden`, `zell-am-see-kaprun`,
`cortina-dampezzo`; West plan `grandvalira`, `alpe-dhuez`, `verbier-4-vallees`, `chamonix`, `bansko`.

## What was done

1. **Base.** origin/main had moved past `8cfa4d4` to `97fd321` (the five-more-areas go-live, PRs #29–#31). The new branch
   was cut from origin/main and both release branches were merged into it (`release/areas-austria-italy` 2d07380, then
   `release/areas-west` 52be038). I did not rebase the two release branches themselves: merging gives the same tree and
   leaves both plans' branches as they were. main's own changes (seed SQL fixes, un-hidden region.json files) merged
   cleanly.
2. **Conflicts (5 files, all additive, resolved by hand, both sides kept):** `source/app/live_parsers.js` and
   `source/app/status.js` (Austria–Italy adapters + Sella Ronda guard, and the Verbier adapter: one `LIVE_ADAPTERS` map and
   one export list), `source/pipeline/regionkit/terrain_src.py` (`BevAlsDtm` and `IgnSwiss`, one `BEST` map),
   `tests/runfacts/runfacts.test.mjs` (terrain source list), `tests/conditions/fixtures/README.md`.
3. **Requests for the other plan's files:** none from either plan.
4. **Shared-code requests made:** `db/api/index.mjs` `LIVE_SOURCES` read entries for `obertauern`, `kitzbuehel`,
   `soelden`, `cortina-dampezzo` (odhdss, region 1 + skip lists) and `verbier-4-vallees` (keyed by area slug, as the API
   looks them up). Code only. Then `node db/sync_live_parsers.mjs`, `sync_conditions.mjs`, `sync_wx.mjs` (all three
   `--check` now pass). The optional pipeline/router/planner requests in both SESSION-STATE files were **not** made: they
   change how areas build or route, so they belong in their own change (follow-ups below).
5. **App feature level:** `APP_BUILD` 5 (`assemble.py`, `areas.js`) and `minApp: 5` on Obertauern, Kitzbühel,
   Zell am See–Kaprun and Cortina. Reason: build 4 apps don't know the `at-05` and AINEVA `IT-34` sources and would show
   "No current avalanche bulletin" for those areas. The other new things degrade safely on old builds (unknown live
   adapter → season calendar; `ad`/`bg` schemes are pipeline-only), so no other area needs it.
6. **Release prep (docs/RELEASING.md):** `version.json` 2.2, build 5, date 09/12/2026 (reset to the go-live day),
   `whatsNew`, `CHANGELOG.md` entry, then `python3 source/pipeline/publish.py` once: built page, `regions/` (ten hidden
   areas, 291 region files), `regions/catalogue.json`, `db/migrations/009_region_catalogue_seed.sql` (ten hidden rows;
   `006` unchanged), iOS MARKETING_VERSION 2.2 / CURRENT_PROJECT_VERSION 5, `mobile/package.json` 2.2.0.
7. **Test fix:** `tests/live/soelden.test.mjs` required `soelden` to be last in `LIVE_ADAPTERS`; now it only requires it in
   the map.

## Results

| Check | Result |
|---|---|
| Full test run (37 files, `node --test` each) | **288 tests, 283 pass, 4 fail, 1 skipped.** The 4 are the known `pg` ones (`catalogue`, `groups`, `live/daily`, `strava/server`: no `pg` package in the worktree). With a borrowed `pg` and a throwaway local Postgres: `live/daily` 10/10 pass; the other three need a prepared base schema (`profiles`, `neon_auth`) that no earlier run had either: not judged. The copy-sync failures from both plans' QA are gone. |
| `tests/areas/app.check.mjs` (West plan's open item) | **All remote-area checks passed** (steps 1–12, 0 website trip-API calls). The earlier timeouts were the busy Mac. |
| `perf_verify` (Campiglio) | **24 PASS, 2 known FAIL** ("pin label shown", info only; "route focus boldens", `bold: 0`), no page errors. Same as both plans' baselines. |
| Screenshots vs `docs/areas-west/screens/before/` | Campiglio: all 14 scenes 0.000–0.002% (follow/walk differ by moving skiers only). Les 3 Vallées overview desktop + iPhone 0.000%, 100% exact. iPhone shots in `screens/`. |
| iOS build (`npm ci`, `npm run sync`, `xcodebuild` Release, generic iOS device, no signing) | **BUILD SUCCEEDED**, 7 warnings; app 2.2 (5), bundled page has `APP_BUILD=5` and the new areas. (A simulator build fails on the Watch target's asset catalogue: a destination quirk, not this change.) No phone install. |
| navigator.webdriver guard | Present in `navSpeak` and `navUnlockVoice` (`source/app/nav.js`, built `index.html`). |
| Sella Ronda guard | Kept (`odhdss` only with the area's own `regionIds`). |

**perf_bench** (iPhone 4x CPU throttle, Metal, Mac quiet, `?region=`):

| Area | Map ready | Bytes | Gesture fps | Ski fps | Gesture JS ms/s | Ski JS ms/s | Long tasks |
|---|---|---|---|---|---|---|---|
| Verbier 4 Vallées | 2,282 ms | 3.53 MB | 22.0 | 60 | 56 | 163 | 0 |
| Alpe d'Huez | 1,704 ms | 2.42 MB | 25.2 | 60 | 48 | 153 | 0 |
| Les 3 Vallées (live) | 2,761 ms | 4.24 MB | 26.5 | 59.9 | 106 | 278 | 0 |
| Paradiski (live) | 2,500 ms | 4.14 MB | 18.7 | 59.9 | 72 | 223 | 0 |

Both new areas load faster and use less JS than Les 3 Vallées and Paradiski and ski at 60 fps. Verbier's gesture fps (22)
is below Les 3 Vallées (26.5) and above Paradiski (18.7, live since 07/12/2026), the same gap the five-more-areas Check
found (its Q13). Not a blocker.

## Go-live list (owner confirms once; nothing happens before that)

Order: answers first, then files on main, then Neon (snapshot first), then the trip API, then the phone, then one area
at a time by its database row.

| # | Step | Recommendation |
|---|---|---|
| 1 | **Live status answers.** Obertauern (A1) and Kitzbühel (A2) every 10 min; Sölden (A3') every 10 min; Cortina from the Open Data Hub (A11, CC0); Verbier from Téléverbier (West, credit "Téléverbier SA"). None for Zell am See–Kaprun (A4), Grandvalira, Alpe d'Huez, Chamonix, NV Remontées lifts, Bansko (Q2, Q23). | Yes to all five; no live status for the others. Any you say no to, I take out of `LIVE_SOURCES` before step 7. |
| 2 | **All other owner questions** (Austria–Italy A5–A10, B1, B2, C1–C4, D1c; West Q1, Q3–Q22): each has a recommendation in its SESSION-STATE.md. | Accept every recommendation (ship with `confirm` marks; ask operators later). |
| 3 | **`whatsNew` wording.** It names all ten areas, but they stay hidden until step 10, and the profile page shows it from the merge. | Either merge on the day the first areas are un-hidden, or I shorten it to what's visible. Your pick. |
| 4 | **Push `release/ten-more-areas`, PR into main, merge.** GitHub Pages then serves 2.2 with ten hidden areas (visible change: version line only). | Yes, after 1–3. |
| 5 | **Tag:** `git tag -a v2.2 <merge sha> -m "SkiTrip 2.2"`, `git push origin v2.2` (RELEASING step 5; set `version.json` date to the go-live day first). | Yes. |
| 6 | **Snapshot Neon before writing**, then apply `db/migrations/009_region_catalogue_seed.sql` (ten hidden catalogue rows; min_app 5 for four) and the ten area seeds `source/regions/<slug>/db/seed_*.sql` (re-runnable, hidden). Nothing visible changes. | Yes. |
| 7 | **Trip API redeploy** (`db/api/index.mjs`): `conditions` with at-05, AINEVA IT-34, FR-03/FR-12 names; weather points for ten areas; five live readers (step 1). Live areas behave the same. | Yes, after 6. |
| 8 | **iPhone build 2.2 (5)**: needed so phones show the Salzburg/Veneto bulletins (build 4 asks for an update for those four areas). Before install: 20+ GB free on the Mac (**14 GB free now**: clear space first). After: you unplug, delete the iOS DeviceSupport folder for that iOS version, I report free space. TestFlight/App Store only on your word. | Yes, before un-hiding the four `minApp 5` areas. |
| 9 | **Before each un-hide:** re-read the operator pages for opening dates (Chamonix Grands Montets gondola 5/12 vs 19/12/2026, Bansko 01/12 vs 19/12/2026, Verbier Savoleyres close date). | Yes. |
| 10 | **Un-hide one area at a time** (after a fresh Neon snapshot): the live `regions` row first, then `hidden: false` in its `region.json`, `publish.py`, PR to main. Suggested order: (a) Verbier 4 Vallées, Sölden, Alpe d'Huez, Chamonix (no app update needed); (b) after the phone build: Obertauern, Kitzbühel, Zell am See–Kaprun, Cortina; (c) last: Grandvalira and Bansko (not rated, most `confirm` marks). | Yes, in that order. |
| 11 | **Outside contact, owner only:** Andorra terrain licence (cartografia@govern.ad, Q1); operator permissions for live status (Q2, Q10, A4); operator confirmations of down-riding lifts and hours (B2, C1, C2, D1c, Q4, Q12, Q19, Q22); Bulgarian/Andorran avalanche sources (Q3, Q23). Still open from five-more-areas: Avalanche Georgia (Q4), SLF API list (Q7). | Optional, any time; nothing above waits for them. |
| 12 | **Pending from five-more-areas** (all five already live): v2.1 tag is pushed; Paradiski gesture fps (Q13, still 18.7) needs an iPhone profile; Tirol DGM retry (Q9); SkiWelt: don't rebuild unless the Sonnenlift 102 change is wanted. | No action for this release. |

## Follow-ups (not part of this release; own change each)
- Pipeline guards and fixes: `places.py:132` `stop: null`, `build_region.py:228-233` missing `drop_m`, `build_lifts` ref/osm_id
  matching, `railway=funicular`, magic carpets, reversed/gapped `osm_id` chains, relation member ways without `piste:type`,
  `places.ride()` absolute time, clear error for unknown `type_letter`.
- Router/places: bus links with time of day and per-direction times; spot/town binding to the nearest lift in the main
  network (then remove the area-local stopgap connectors in Kitzbühel and Sölden); walk to a lift up to ~200 m.
- App: run-card `note` field (Streif, World Cup slope, Verbier pass note), last-ascent field, cable-car type, `confirm`
  suffix on borrowed bus times in the Day Planner.
- Day Planner reach and variety (Sölden, Zell, Kitzbühel, Mayrhofen, Cortina plans stay in one sector).
- A7: Skicircus Saalbach on `at-05`, existing Austrian areas on BEV terrain (changes live areas' files).
- Suggest a repo `CLAUDE.md` with the standing rules (both plans' section 7).
