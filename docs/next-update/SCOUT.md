# Scout map: next update

Checked 2 Dec 2026 on `release/next-update` = `origin/main` @ `94ba5b4`. Read-only; nothing else edited.

How to read it:
- App source is `source/app/*`. `source/app/index.html` and the root `index.html` are **built output** (`assemble.py`, `publish.py`). Never edit or cite them.
- `plan.js`, `ui.js` (+ `favs.js`, `days.js`, `trip.js`), `nav.js`, `skiday.js` + `strava.js`, `status.js` and `areas.js` are inlined into `template.html`. They share scope (`$`, `st`, `REG`, `hAt`, `route` …).
- Line numbers below are current main. The plan's numbers came from `release/new-areas` and are mostly out of date.

Live areas on main (all in `regions/catalogue.json`, none hidden): `campiglio-dolomiti`, `livigno`, `ski-arlberg`, `les-3-vallees`, `tignes-val-disere`. The hidden test area is `_stub`.
Size: 2,429 runs and 361 lifts in total (Les 3 Vallées alone: 1,089 runs, 130 lifts).

---

## 1. Skill level, `expert`, `urc_skill`

| Where | What it does |
|---|---|
| `db/migrations/001_schema.sql:88` | `trip_members.skill` check: beginner / intermediate / advanced |
| `db/migrations/005_expert_level.sql:1-4` | Swaps the check to add `expert`. **Already applied on Neon** (Lead's note), so don't rewrite it. Add a new migration. |
| `db/api/index.mjs:315` | `update_me` whitelist is beginner / intermediate / advanced only, so the API **rejects `expert`** even though the DB allows it |
| `db/api/index.mjs:317` | Writes skill to **every** `trip_members` row of the profile. Skill is stored per membership, not on the profile. |
| `db/api/index.mjs:114` | `MEMBERS` returns `m.skill` per member in `load`. The app doesn't show it anywhere. |
| `source/app/plan.js:80-81` | Comment: levels, kept on the phone as `urc_skill` |
| `source/app/plan.js:82-84` | `SKK='urc_skill'`, `mySkill()`, `setMySkill()`. The setter calls `SkiDay.setLevel` and fires a `skill` window event that nothing listens to. |
| `source/app/plan.js:227` | Account `<select id="aSkill">` with options incl. `expert` ("Expert: anything, off-piste too") |
| `source/app/plan.js:232` | Select value: shows the phone's `expert` when the server says `advanced` |
| `source/app/plan.js:233` | Note text under `expert` |
| `source/app/plan.js:236-238` | Save. If the server rejects `expert`, it saves `advanced` to the server and keeps `expert` on the phone. |
| `source/app/skiday.js:21` | Comment: experts count off-piste descents |
| `source/app/skiday.js:30` | `setLevel(k){C.offPiste=k==='expert'}` |
| `source/app/skiday.js:67` | Comment on the off-piste detection branch |
| `source/app/strava.js:59` | `SkiDay.setLevel(mySkill())` at start |
| `source/app/strava.js:60` | `skExpert()` = `mySkill()==='expert'` |
| `source/app/strava.js:107` | Stop wait: 480 s for an expert, else 360 s |
| `source/app/strava.js:135` | GPS distance filter: 5 m for an expert, else 10 m |
| `source/pipeline/export.py:58`, `source/pipeline/regionkit/pistes.py:63` | OSM `piste:difficulty=expert` mapped to black `K`. This is piste data, not the user level: leave it alone. |
| `tests/strava/daylog.test.mjs:1,12,30-34,41` | `setLevel('advanced')` and `setLevel('expert')`; off-piste counts for experts only |
| `source/app/template.html:222` | `DN` run-colour labels ("Green · beginner" …). These are run colours, not user levels. |

Not linked: the user's level does **not** affect routing. `route()` uses the Quickest / No blacks / Easiest buttons only (section 6).

## 2. Group of 6, fixed members, placeholders

| Where | What it does |
|---|---|
| `db/migrations/002_seed.sql:69-76` | Seed trip "URC Campiglio 2026/27" with profiles Jimbo + Rider 2–6. Jimbo is owner, while still a placeholder until claimed. |
| `db/gen_seed.mjs:60-70` | Generator for the above (`members` array line 61, owner rule line 70) |
| `source/app/trip.js:23-25` | **Missed by the plan:** trip finder default `n:6` ("6 people") |
| `source/app/trip.js:64` | `openTrip(pre)` takes the group size from the plan (`pre.n>1`, capped at 30) |
| `source/app/plan.js:279-280,299` | `stayCard` / `openTrip` use `d.members.length` |
| `source/app/plan.js:221` | After a claim, regex `/^Rider \d|^Jimbo$/` sends the user to Account to rename |
| `source/app/plan.js:286` | Member chips; placeholders get class `ph` ("Not signed in yet") |
| `source/app/plan.js:196` | Group card shows `t.members` people (from `MY_TRIPS`) |
| `db/api/index.mjs:114-116` | `MEMBERS`: every non-declined member, **placeholders included**, owner first |
| `db/api/index.mjs:117-119` | `MY_TRIPS.members` count, also includes placeholders |
| `db/api/index.mjs:342-344` | `join_trip` returns `unclaimed` placeholders |
| `db/api/index.mjs:347-372` | `claim_member` merges the signed-in profile into a placeholder |

There is no cap on group size in the schema or API. The only limit is 20 owned groups per person (`index.mjs:328-329`).
Seat warning risk: the Campiglio seed group counts 6 members even when only 2 have signed in. Decide whether placeholders count.

## 3. `party_size`, lunch/dinner/après items, going/rsvp

| Where | What it does |
|---|---|
| `db/migrations/001_schema.sql:135` | `reservations.party_size integer`. This is the only `party_size` in the repo. |
| `db/migrations/001_schema.sql:121-151` | `reservations` + `reservation_people` tables. **No API action and no UI reads or writes them.** |
| `db/migrations/001_schema.sql:94-112` | `plan_items` (kind check lines 99-100). No `party_size` column. |
| `db/migrations/001_schema.sql:114-119` | `plan_item_people` (status going / maybe / out) |
| `db/api/index.mjs:23` | `KINDS` set (lunch, apres, dinner …) |
| `db/api/index.mjs:109-112` | `ITEMS` select: returns `people:[{profile_id,status}]` per item. Add `party_size` here. |
| `db/api/index.mjs:426-458` | `save_item`. The creator is auto-added as `going` (line 454). Add `party_size` here. |
| `db/api/index.mjs:466-473` | `rsvp` going / maybe / out |
| `source/app/plan.js:17-18` | `KIND` labels, `KCOL` colours |
| `source/app/plan.js:281-305` | `renderTrip()`: the **only** place plan items render (list by day) |
| `source/app/plan.js:291` | Per item: `going` = people with status `going`; `mine` = my row |
| `source/app/plan.js:294` | "Going: names" / "Nobody in yet". Put the seat warning here. |
| `source/app/plan.js:295,300-301` | "I'm in" toggle: calls `rsvp` with going / out, then `planLoad()` |
| `source/app/plan.js:309-323` | `renderForm()` add/edit item: add the "Booked for N" field here |
| `source/app/plan.js:326-330` | `planAddFromPlace`: hut/spot card "Add to plan" (kind lunch / apres / dinner, default times) |
| `source/app/plan.js:26,106` | Offline plan cache `urc_plan_cache` (the whole `load` result) |
| `source/app/plan.js:158` | Plan reloads every 30 s while open, so join/leave/going changes show up |
| `source/app/template.html:847-850` | Hut and spot **map cards** show hours, phone and "Add to plan", but **no plan items**. "On its card" in D3 needs new code. |

Data at render time: `d.members` (`load`), `it.people`, `d.me`, `memberName()` (`plan.js:76`; returns "?" for someone no longer a member).
`plan_item_people` rows of people who left stay behind (`delete_account` removes them, line 302). `leave_trip` must remove them too, or the warning will miscount.

## 4. Area refresh and the area picker

| Where | What it does |
|---|---|
| `source/app/ui.js:86` | Map (layers) panel button **"All ski areas"** (`#lyrAreas`) |
| `source/app/ui.js:286` | Its handler: `openPlan('areas')` |
| `source/app/plan.js:228,234` | Account › "Ski areas" link, the second way in |
| `source/app/plan.js:166` | `renderPlan`: view `areas` → `renderAreas()` (works signed out) |
| `source/app/plan.js:244-272` | `renderAreas()`: the picker. Header at line 256 (`<h3>Ski areas</h3>` + Back) is where a refresh button fits. |
| `source/app/plan.js:250-254` | App only, per area: "Needs a newer SkiTrip" / Downloading % / Downloaded + Remove / Not downloaded + Download |
| `source/app/plan.js:253` | Kept version ≠ catalogue version: "update next time it opens" |
| `source/app/plan.js:271` | Redraws on the `skiareas` event (app only) |
| `source/app/plan.js:204` | `regions()`: the create-group area list, `api('regions')`, cached in `plan.regions` **for the whole session**. Refresh should clear it. |
| `source/app/areas.js:20` | `BUILT` = `window.SKI_REGIONS` (inlined at `template.html:26` by `assemble.py:123`) |
| `source/app/areas.js:27-33` | `clean()` checks a server catalogue entry |
| `source/app/areas.js:35-38` | `merged()`: **website returns BUILT only.** App: saved `urc_catalogue` laid over BUILT. |
| `source/app/areas.js:90-117` | `download(slug)`: fetches `AREA_BASE/<slug>/<file>?v=<v>` with `no-store`, falls back to native HTTP, writes `areas/<slug>/<v>/`, updates the index, deletes old versions |
| `source/app/areas.js:122-128` | `appLoad`: opens the kept copy. If kept `v` ≠ list `v`, downloads the new one in the background 4 s later. |
| `source/app/areas.js:133-142` | **`refresh()`**: POST trip API `regions` (`regions`+`hidden`). Only if that gives nothing usable does it read `catalogue.json?t=<5-min bucket>`. Saves `urc_catalogue`, rebuilds the list, emits `change`, then for each kept slug with `e.v!==x[s].v` awaits `download()` one by one. **Returns only `true`/`false`.** |
| `source/app/areas.js:144-148` | `window.SkiAreas` (exports `refresh`, `status`, `kept`, `index` …) |
| `source/app/areas.js:151` | The one automatic call: app only, 1.5 s after the map loads |
| `db/api/index.mjs:236-248` | `regions`: from the Neon `regions` table. `v` = `map_version`, plus `files`, `bytes`, `region`, `hidden`, `minApp`, `sort`. `Cache-Control: max-age=300` (lines 482, 503). |
| `db/api/index.mjs:94-95` | `tripOf` also returns `region.map_version` |

Versions: compared as `v` (the content hash from `assemble.py`). Catalogue `v` = DB `map_version` = built-in `v`. Kept copies are tracked in `areas/index.json`, mirrored to `urc_area_dl` (`areas.js:76-79`).

**Website vs iOS:**
- **Website:** the list is fixed into the page at publish time. Re-fetching `catalogue.json` changes nothing, because `merged()` ignores it. The workable web path is: fetch `regions/catalogue.json?t=Date.now()`, compare each `v` with `SKI_REGIONS`, and if anything differs, `location.reload()`. Navigation is network-first in `sw.js:14`, and area files are cache-first by `?v=` (`sw.js:15-17`).
- **iOS:** `refresh()` already does the work. It needs to return `{added:[], updated:[], ok}` and a manual flag that skips the 5-min bucket (use `Date.now()`).
- **Catch:** when the trip API answers with a usable but stale list (Neon `regions` not re-seeded with `009`), `catalogue.json` is never consulted. A new area shows up in the app only after the seed is applied on Neon.

## 5. Groups: API, app, delete/leave, every table on `trips`

API (`db/api/index.mjs`):

| Line | Action / helper | Notes |
|---|---|---|
| 92-99 | `tripOf(profile, tripId)` | Membership check; returns `m.role`. Use it for owner checks. |
| 293-308 | `delete_account` | (1) deletes trips where I'm the **only** member (placeholders count as members) → cascades; (2) makes the earliest **signed-in** other member owner of trips I owned; (3) removes my `trip_members` rows; (4) removes my `plan_item_people` rows (all trips, line 302); (5) profile → "Former member"; (6) deletes `neon_auth.user`. **Does not delete my `member_locations` / `member_location_history` rows** in groups that survive. |
| 310 | `me` | Returns trips via `MY_TRIPS` (incl. `role`) |
| 321-335 | `create_trip` | Creator becomes `owner`. Cap of 20 owned groups. |
| 337-345 | `join_trip {code}` | Inserts `member`; returns `unclaimed` |
| 348-372 | `claim_member` | Moves memberships, rsvps, items and `trips.created_by` to the placeholder |
| 374-413 | `set_sharing`, `share_location`, `location_status` | Per-trip sharing |
| 415-424 | `load` | trip, me, members, places, items |
| 426-473 | `save_item`, `delete_item` (soft: `archived_at`), `rsvp` | |
| — | `delete_trip`, `leave_trip` | **Don't exist.** |

Roles: the schema allows `owner/admin/member` (`001:85`). **`admin` is never set or checked anywhere.** No action checks the role today; `delete_trip` will be the first. The app shows only "Owner" (`plan.js:196`).

App: groups list `plan.js:196-202` (`tripCard`, `renderGroups`); create `plan.js:205-213`; join `plan.js:214-217` (code kept in `urc_join`, used in `planLoad` `plan.js:102-104`); claim `plan.js:218-222`; account + delete account `plan.js:223-243` (the delete button `aDel` uses a tap-twice pattern at line 239-240 and clears `urc_auth`, `urc_plan_cache`, `urc_group`, then `stopShare()`). Trip header `plan.js:284` (Groups button). After a delete/leave: clear `urc_group` (`GK`) and `urc_plan_cache` (`CK`) and call `stopShare()`; `planLoad` then picks `plan.trips[0]` (`plan.js:105`).

Every FK to `trips` (all `ON DELETE CASCADE`, all in `001_schema.sql`):

| Table | Line | Child cascades |
|---|---|---|
| `trip_members` | 83 | — |
| `plan_items` | 96 | `plan_item_people` (115) |
| `reservations` | 123 | `reservation_people` (148) |
| `trip_pins` | 155 | — |
| `polls` | 169 | `poll_options` (181), `poll_votes` (188-189) |
| `member_locations` | 196 | — (003 adds columns only) |
| `member_location_history` | 210 | — |

Nothing references `trips` with RESTRICT, so `delete from trips where id=$1` removes everything.
**Strava (`004_strava.sql:6,20`) references `profiles`, not `trips`.** No Strava row belongs to a group, so delete/leave group needs no Strava change.
Leftovers after deleting a trip: its placeholder profiles (`auth_user_id is null`) stay as orphans; consider deleting them in the same transaction. `trips.created_by` / `region_id` have no ON DELETE (not a problem).

`leave_trip` should mirror `delete_account` for one trip:
- delete my `trip_members` row and my `plan_item_people` rows for this trip's items;
- delete my `member_locations` and `member_location_history` rows for this trip;
- if I'm owner: hand the role to the earliest signed-in member, or refuse;
- if I'm the last signed-in member: delete the trip.

Also: Strava API actions (`strava_start/connect/status/disconnect/upload`) are **not in main's `index.mjs`** (parked on `local/strava`), but `strava.js` calls them and `tests/strava/server.test.mjs` expects them.

## 6. Map engine: runStats, route, sun, height, modes, position

All in `source/app/template.html` unless noted.

| Line | Thing | Notes |
|---|---|---|
| 192-194 | `HB`, `H0` | Heightmap Uint16 /10 + `hBase`: **heights are real metres** |
| 195 | `HM` | Upsampled heightmap (×2 on desktop) |
| 208-209 | `hAt(x,z)` | Terrain altitude in metres at a map point |
| 633 | `sunPos(ms)` | Real sun position |
| 638 | `st` | `st.pos` (Vector3), `st.ride`, `st.ry`, `st.sunV` … |
| 640 | `runSun(o,d)` | Share of the run in sun for a direction |
| 132 | Mode buttons | `fast` "Quickest", `noblack` "No blacks", `easy` "Easiest" |
| 738 | `rMode` | Button handler |
| 742-753 | `route(src,dst,t0,day,modeR,ignoreClose)` | Dijkstra; lift open/close and live closures at 747-748 |
| 750 | **Level weighting** | Colour-only: `noblack` black/route ×40; `easy` black/route ×60, red ×3, green ×0.85 |
| 765-769 | `legSteps` | |
| 770-800 | `findRoute()` | Calls route at 774; `navSetRoute` at 799 |
| 836-839 | `runStats(o)` | Length, drop, avg % (drop/L), max % over 3-sample windows longer than 30 m, from the rendered `sp` y |
| 840 | `sunWindow(o)` | "sunny today about hh:mm–hh:mm", 08:00–17:00 every 30 min |
| 843 | Run card | "Gradient about X% average, Y% at its steepest" + sun line |
| 845 | Lift card | `zb → zt`, ride minutes |
| 847 | Hut card | Hours (`hrs`), phone (spot card at 849) |
| 856 | "Ski it" / "Ride it" | `startRide(..., mode==='walk'?'walk':'follow')` |
| 857 | Card "walk" | `st.pos.set`, `setMode('walk')` |
| 861-863 | `startPathRide` | Sets `st.ride`, `st.pos` to the start, `setMode(m,true)` |
| 864 | `startRide(v,m)` | Run = `r<i>`, lift = `l<i>` (lift y − 2.4) |
| 865 | `endRide()` | |
| 868-874 | `setMode(m,keepRide)` | `over` / `walk` / `follow`; line 871 drops you on `REG.defaults.walkRun` if there's no position |
| 875 | Buttons | Over / Walk / Follow |
| 877 | Search "go" | `st.pos.set` |
| 904 | `saveMe()` | Position to localStorage |
| 910 | Restore position | At start |
| 998-1001 | Ride step in `frame()` | Moves `st.pos` along the path; `st.ry` = cable height; `air` while on a lift |
| 1005, 1007 | Walk / follow movement | Keys or joystick |
| 1008 | **`st.pos.y = ride&&air ? st.ry : hAt()`** | Only in walk/follow (the `else` branch of `frame`). Weather altitude while riding = `st.pos.y`. |
| `ui.js:250-262` | `onFix` (GPS) | In `over` mode sets `st.pos.x/z` only (`ui.js:260`), **not y**. Use `hAt(x,z)` for altitude from GPS. |
| `nav.js:169-175` | `navReroute` | Calls `route()` with `nav.mode` |
| `favs.js:62-64` | `favGoHome(modeR)` | Clicks a mode button |

## 7. Huts hours, weather chip, `urc_wx`, `region.json` weather

Huts (`data.json` `huts[]`) fields: `n, a, e` (altitude), `ap` (après flag), `hrs`, `ph`, `note`, `web` (not in Campiglio), `x, z`.
**`hrs` is free text** ("Daily 08:30–16:30 with the Mottolino lifts…", "2026/27 dates not yet published…"). There are no structured hours, and no seat or capacity data. Town spots (`spots.json`) also have free-text `hrs`.
In the DB, `places.hours jsonb` exists (`001:46`) but every seed fills only `hours_text`.

| Area | Huts | Spots | `region.json` `weather` point |
|---|---|---|---|
| campiglio-dolomiti | 27 | 8 | 46.2297, 10.8262, 1550 m, "Madonna di Campiglio" |
| livigno | 12 | 19 | 46.5280739, 10.1627255, 2402 m, "Mottolino" |
| ski-arlberg | 48 | 65 | 47.1308393, 10.2307545, 2086 m, "Galzig" |
| les-3-vallees | 66 | 112 | 45.3892763, 6.5880518, 2057 m, "Saulire Express mid-station" |
| tignes-val-disere | 24 | 60 | 45.4558044, 6.9196246, 2687 m, "Tovière gondola top" |
| _stub (hidden) | 1 | — | 47.0, 11.0, 1500 m, "Stubdorf" |

Lifts have `zb`/`zt` in every area.

Weather chip, `source/app/ui.js:52-74`:
- 55: state `W`. `WXP` = `REG.weather`, falling back to the area origin. `WXK = RKEY('urc_wx')` = `urc_wx:<slug>` (`RKEY` at `template.html:155`).
- 56: chip markup.
- 62: weather code → icon.
- 65: `window.wxClock` (called from `updateSun`, `template.html:649`).
- 66: cached reading used for up to 3 h.
- 67-70: `load()` calls Open-Meteo straight from the phone: `current=temperature_2m,weather_code,is_day` with `elevation`. It runs at most every 20 min, on a 5-min timer and on visibility change (line 71).
- 73-74: tap toast.

## 8. Tests that exist, and how to run them

`node_modules` aren't installed in this worktree (`tests/areas`, `tests/strava` and `mobile` all need `npm install`). Most UI checks need `python3 source/pipeline/publish.py` first, then the site served from the repo root.

| Test | Run | Needs |
|---|---|---|
| `tests/live/live.test.mjs` | `node --test tests/live/` | Nothing (fixtures; mocks the API's `lift_status`) |
| `tests/areas` (all) | `cd tests/areas && npm install && npm test` | Python, Postgres CLI (`initdb`, `pg_ctl`, `psql`), Playwright, publish done, `mobile/node_modules` |
| · `validate_check.py` | `python3 -I tests/areas/validate_check.py` | — |
| · `run-db-test.sh` → `catalogue.test.mjs` | `sh tests/areas/run-db-test.sh` | Throwaway Postgres; loads 001+002; the test applies 006/008/009 |
| · `app.check.mjs` | `node tests/areas/app.check.mjs` (`SHOTS=dir`) | Fake Capacitor, local area server on 8781-8783 |
| `tests/strava` (all) | `cd tests/strava && npm install && npm test` | See below |
| · unit | `node --test skiday.test.mjs realdata.test.mjs daylog.test.mjs` | — |
| · `ui.check.mjs` | Serve on 8774 first: `python3 -m http.server 8774 --bind 127.0.0.1` | Playwright |
| · `run-server-test.sh` → `server.test.mjs` | Loads 001, 003, 004 into a throwaway Postgres | **Expected to fail on main: no Strava actions in `index.mjs`** |
| · `geo.check.mjs` | `npm run geo` | publish done |
| `source/pipeline/perf_verify.mjs` | Serve on 8772, then `node source/pipeline/perf_verify.mjs <label>` | `playwright-core` (`PW=`), Chrome (`CHROME=`; the default path is chromium-1217), `mobile/node_modules/three`. Campiglio only. |
| `source/pipeline/perf_bench.mjs` | Same as `perf_verify`, `node source/pipeline/perf_bench.mjs <label>` | Same |
| `source/test/nav_harness.cjs` | publish, serve on 8773, then `NODE_PATH=<dir with playwright> node source/test/nav_harness.cjs [--quiet]` | Campiglio routes |
| `source/test/area_switch.mjs` | `node source/test/area_switch.mjs <siteDir> [shotsDir]` | `tests/strava` and `mobile` `npm install` |
| `source/test/fingerprint.mjs` | `node source/test/fingerprint.mjs <siteDir> <out.json> [?query]` | Same |
| `source/test/phase0_shots.py` (+ `pdiff.py`) | `python3 source/test/phase0_shots.py <label> [page] [query]` | Campiglio screenshot set |
| Per-area checks | `node source/regions/<slug>/checks/skiday_lap.mjs` (Livigno, Arlberg, 3V, Tignes), plus Tignes `checks/verify_*.py` | — |

---

## Section 3 table: confirmed or corrected

| Plan row | Status | Current location / correction |
|---|---|---|
| `template.html:724` `runStats()`, gradient from render heightmap | **Line wrong, content right** | `template.html:836-839`; shown at `843` |
| `template.html:640` level = colour weights | **Line wrong** | Weights at `template.html:750` inside `route()` (742). Line 640 is now `runSun`. |
| `ui.js:55–68` one weather point, current temp only | **Confirmed, now on main** | `ui.js:52-74` (fetch at 68). Also gives code and is_day. Called from the phone on web **and** iOS. |
| `region.json` `weather` one point | Confirmed | Table in section 7 |
| `plan.js:71–75, 218–229` `expert` | **Lines wrong** | `plan.js:80-84`, `227`, `232-238` |
| `skiday.js:31`, `strava.js:60` `'expert'` | **Nearly right** | `skiday.js:30` (+ comments 21, 67); `strava.js:60` (used at 107, 135) |
| `005_expert_level.sql` "rewrite; never applied" | **Wrong** | 005 is **applied on Neon** (as are 006-013). Leave 005; write a new migration (next free: **014**): drop the check, `update trip_members set skill='advanced_plus' where skill='expert'`, add the check. Also change `index.mjs:315` (it rejects `expert` today, so no `expert` rows should exist) and `001:88` only by migration. |
| `db/api/index.mjs` no delete/leave trip, no weather/conditions | Confirmed | Also: no reservations actions, no role checks, no Strava actions on main |
| `plan_items` no `party_size` → "migration 010" | **Number taken** | 010-013 are the per-area places. Use **014/015**. `reservations.party_size` exists, but reservations have **no API and no UI**. |

Other section 3 / 1 / 2 claims to correct:
- `route()` is at `template.html:742`, not 632. `hAt` is at 208, not 195. `sunWindow` is at 840, not 728. `setMode` is at 868, not 811.
- `SkiAreas.refresh()` is at `areas.js:133`. The automatic call is at `areas.js:151` (app only).
- "Areas live on release/new-areas: 3" is out of date. All **5 areas are live on main**; build on main, not `release/new-areas`.
- "Live status via trip API `lift_status`" is only true for the **website**. The iOS app reads the lift companies itself (`status.js`; comment at `index.mjs:122`).
- "Migrations … 005–009 still pending" (§7) is out of date: 005-013 are applied.
- The plan says `perf_verify.mjs`. It is at `source/pipeline/perf_verify.mjs` and is Campiglio-only.

## Things the plan missed

1. **D1, website refresh:** the website ignores any fetched catalogue (`areas.js:35`). The refresh button there has to compare versions and reload the page. On iOS, `refresh()` must return what changed (today `true`/`false`) and skip its 5-min `?t=` bucket. Also clear `plan.regions` (`plan.js:204`).
2. **D1, server dependency:** the app trusts the trip API `regions` (the Neon table) before `catalogue.json`. "New area: X" needs the `009` seed applied on Neon after publishing.
3. **D2:** `admin` is never used and no action checks the role. A placeholder can hold `owner` (the seed's "Jimbo"). Decide who may delete a group whose owner is an unclaimed placeholder.
4. **D2:** the delete cascade is complete (7 tables + 4 child tables). Strava is per profile, not per group, so nothing to do there. Orphan placeholder profiles are left behind.
5. **D2 / privacy:** `delete_account` doesn't delete the user's `member_locations` / `member_location_history` in groups that survive. `leave_trip` must, and `delete_account` should be fixed at the same time.
6. **D3:** `trip.js:25` defaults to 6 people. `plan.js:221` hard-codes "Rider N" / "Jimbo". Placeholders count in `members` and `MY_TRIPS.members`.
7. **D3:** "restaurant reservations (exists)" is schema only. Either build reservations end to end or limit D3 to plan items (kinds lunch / dinner / apres).
8. **D3:** stale `plan_item_people` rows from people who left would inflate "going". Clean them up on leave.
9. **C / E data:** hut `hrs` is free text, with no capacity. Lunch planning needs a parser or new structured hours (`places.hours` jsonb exists but is empty).
10. **E:** `st.pos.y` is real altitude, but only in walk/follow (`template.html:1008`). GPS in `over` mode sets x/z only (`ui.js:260`).
11. **Strava:** actions are absent from main's API, but `strava.js` calls them. `tests/strava` `run-server-test.sh` will fail on main. QA should know this before calling it a regression.
12. **Level and routing:** the user's level is not used by routing at all (manual Quickest / No blacks / Easiest only).
