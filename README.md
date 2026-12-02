# SkiTrip

A shareable 3D web map of the Skirama Dolomiti ski area (Madonna di Campiglio, Pinzolo, Folgarida–Marilleva), built for a group ski trip in the 2026/27 season.

**Live:** https://brennerjames4-png.github.io/SkiTrip/

The old address, `…/URCskitrip/`, is served by a tiny separate repo, [brennerjames4-png/URCskitrip](https://github.com/brennerjames4-png/URCskitrip). It forwards visitors here and keeps any `?trip=` or `?join=` part of the link.

It's one HTML page (the app shell) using three.js r128 from a CDN, with no build tooling or framework. Each ski area's data is a folder of files the page fetches when that area is opened. It stays a web app: no App Store.

## Layout

| Path | What it is |
|---|---|
| `index.html` | The built page that GitHub Pages serves. It's a copy of `source/app/index.html`. |
| `regions/<slug>/` | The published ski-area files the page fetches, and the iOS app downloads (copied from `source/regions/` by `publish.py`) |
| `regions/catalogue.json` | The area list with content versions, files and byte sizes (written by `publish.py`). The app's fallback when the trip API can't serve the catalogue. |
| `source/app/template.html` | The app code. `assemble.py` fills in the modules and the region index (`/*__REGIONS__*/`). |
| `source/app/areas.js` | Picks the area to open and loads its files: on the website from `regions/` next to the page; in the iOS app from the copy kept on the phone, downloading it the first time. Also the app's area catalogue refresh. Inlined in `<head>` by `assemble.py`. See [docs/REMOTE_AREAS.md](docs/REMOTE_AREAS.md). |
| `source/app/mapfx.js` | Official run lengths (from the resort's piste map table, with on-slope measurements as fallback), direction arrows on the runs, and route focus, which fades everything off the route while directions show |
| `source/app/ui.js`, `ui.css` | The map-app shell: search, category chips, a side panel (desktop) or bottom sheet (phone), map buttons, and long-press to drop a pin. `assemble.py` inlines both. |
| `source/app/favs.js` | My places (Home, Locker, Base camp) and the après check. `assemble.py` inlines it at the end of `ui.js`. |
| `source/regions/<slug>/` | One folder per ski area: `region.json` (config: names, time zone, origin, bbox, heightmap base, seasons, areas, live source…), `data.json` (runs, lifts, huts, towns, peaks, grid), `hm.txt` (heightmap), `osm_towns.json`, `spots.json`, `roads.json`, `runs_official.json`, `lifts_official.json`, `patches.json`, `NOTES.md`. Campiglio is `campiglio-dolomiti`; `_stub` is a tiny hidden test area. |
| `source/regions/campiglio-dolomiti/raw/` | Pipeline inputs: OSM pistes (`all.json`), SAT trails, nodes, `H2.npy` terrain |
| `source/pipeline/` | Python scripts that build the data and assemble the page |
| `source/reference/` | The official piste map, used **only** to check facts. Don't reproduce it. |

## Rebuild the page

After editing anything in `source/app/`:

```bash
python3 source/pipeline/publish.py
```

This checks every area (files present and parsing, heightmap matching the grid, sizes sane, `region.json` plain data), builds the page and copies `index.html`, `source/app/static/*` (icons, app manifest, offline worker `sw.js`, `privacy.html`) and every area's app files (to `regions/<slug>/`) to the repo root, which is what GitHub Pages serves. It also writes `regions/catalogue.json` and regenerates the catalogue seeds (`db/migrations/006_regions_seed.sql`, `009_region_catalogue_seed.sql`). A broken area stops it before anything is written.

## Ski areas

- The page opens `?region=<slug>`, else the last area opened, else the default (Campiglio). **Map › All ski areas** is the area picker; switching reloads the page with `?region=<slug>`. Areas marked `hidden` (the `_stub` test area) are listed only with `?dev=1`.
- Only the open area's files are downloaded. On the website the offline worker keeps every area you've opened. The iOS app bundles no area files: it downloads an area the first time it's opened and keeps it on the phone (see *iOS app* below).
- Per-area things saved on the phone use `urc_<name>:<slug>` keys (`urc_me`, `urc_favs`, `urc_dwell`, `urc_live`, `urc_wx`, `urc_ski_state`); preferences, account and trip keys stay global. The old Campiglio keys were moved into the Campiglio slot once.
- Live status uses an adapter per area (`status.js`, `region.json` `live`); ski.it is Campiglio's. The trip API's `lift_status` takes `{region}` (Campiglio when it's missing). Parsers for the newer sources are in `source/app/live_parsers.js`; the trip API carries a copy (`node db/sync_live_parsers.mjs` after editing). Tests: `node --test tests/live/live.test.mjs`. Each source is read at most once per 10 minutes per area (trip API cache; the app keeps its last reading).
- **Once a day:** a source with `live.every: "daily"` (Les 3 Vallées, whose terms limit reuse of its data: owner decision 2 Dec 2026) is read by the trip API at most once per local day, after `live.after` (09:45), with one retry 60 minutes after a failed try and never more than 2 tries a day. The tries and the day's reading are in the `live_reads` table (migration `014_live_reads.sql`), so the limit survives restarts and several function instances; the API never reads the source if the database is out of reach. The app only ever asks the trip API for these areas (no direct fetch from the phone), keeps today's reading once it has it, and shows when it was taken. Test: `sh tests/live/run-daily-test.sh` (throwaway local Postgres; `npm install` in `tests/live` once).

### Region file fields the app reads (beyond Phase 0)

| Where | Field | What it does |
|---|---|---|
| `forest.txt` | base64 Uint8 per terrain-grid node (0–255 tree cover, rows north to south like `hm.txt`) | Trees and the forest painting follow it. Without the file, Campiglio's altitude rule (tree line about 1960 m). |
| `lifts_official.json` `lifts[]` | `season: {from, to}` | The lift runs only between those dates (and inside its area's season). The lift card shows its own dates. Runs follow their sub-area's season area (`region.json` `areas` via `subAreas`): outside it routing avoids them (or warns "… pistes (season …)"), and run cards and the Runs list say closed today. |
| | `open` (HH:MM) | That lift's opening time (else `region.json` `liftOpenDefault`). A route that reaches the lift before it opens shows "Wait for …, first ride HH:MM" and the boarding time. |
| | `hours: [{from, to, open, close}]` | Hours that change through the season (e.g. later from 6 Feb). Cards, lists and routing use the range covering the day in the area's time zone; when several cover it, the shortest wins (New Year's Eve), then the first. A `close` at or before `open` is after midnight. Without it: `open` and `data.json` `cl`. |
| | `note` | Shown on the lift card (Valluga II guide-only, a suspended shuttle). |
| | `season` with only `to` (or `from`) | The card says "season until 18 Apr" (or "season from …"). |
| | `liveId` (or `intermaps_id`, `lumiplan_id`) | The live source's id for the lift, when `data.json` has no `id`. |
| `data.json` lifts | `no` | Lift number (Livigno: the live source matches by it). |
| `data.json` lifts and runs | `id` | The live source's id (Ski Arlberg `L_41361` / `R_41167`, Lumiplan `5333`), as text. Runs need it for per-run status; otherwise they fall back to number + name. |
| `data.json` `grid` | `lod: 2` | Written by `build.json` `fastLoad` (big areas). Far from the map the terrain is stored on a grid twice as coarse; the app draws those 2 × 2 blocks with 2 triangles instead of 8 on phones, paints them at half resolution, measures labels in one go and finds the nearest graph vertex from a grid. Areas without it take none of these paths. |
| `region.json` | `gpsExclude: [[s, w, n, e], …]` | Boxes inside the terrain box that don't count as "inside the ski area" for GPS (the blue dot, Ski days, location sharing): terrain the map draws but the area leaves out (Ski Arlberg: Klösterle Sonnenkopf). |
| `region.json` `live` | `adapter` | `skiit` (Campiglio), `skipasslivigno` (Livigno), `skiarlberg` (Ski Arlberg), `lumiplan` (Tignes–Val d'Isère), `les3vallees` (Les 3 Vallées). Optional `urls`, `minItems` override the adapter's defaults. |
| | `every`, `after` | `"daily"` and `"HH:MM"`: the source is read once a day after that local time (the trip API holds the matching rule in `LIVE_SOURCES`). Cards and lists then say *Open today* and "Live status checked today at …". |
| | `valleys`, `alias` | Les 3 Vallées: the live page's valley blocks → the map's sub-areas (`data.json` `a`), and map lift names the page lists under another name (`"Olympe 3": "Olympe 2"`). |
| | `credit` | Credited in the help text ("Live lift and slope status: …") unless `dataNotes` already names it. |

Run cards say *Open now / Closed today* (Campiglio), *Run open / Run closed* (sources with per-run status), or *Lift open / Lifts closed* (Livigno: a run counts as open when a lift it is reached from is open).

## Preview locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. Test at an iPhone-sized viewport as well as desktop.

## Data pipeline (only needed to change terrain, runs or towns)

```bash
python3 -m venv source/.venv && source/.venv/bin/pip install -r source/requirements.txt
```

One command builds an area's app files from its region folder:

```bash
python3 source/pipeline/build_region.py <slug> [--refresh-osm]
```

It reads `region.json`, `build.json` (pipeline settings: grid `step`, `liftAreas` by official number, `numberedAreas`,
`numbersUnique`, `runSubAreaLevel`, `villages` boxes, `towns`, `walkLinkM`, `fastLoad`), `patches.json` and `research/*.json` (runs, lifts, huts,
spots, transport). It writes `data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `huts.json`, `spots.json`,
`roads.json`, `runs_official.json`, `lifts_official.json`, and the validation report into `NOTES.md` (between the
`build_region` markers; hand-written notes outside them stay). Downloads are cached in `source/.cache/` (git-ignored).

- **Terrain:** Copernicus GLO-30 (AWS open data) sampled to the grid; no profile fitting. **Forests:** ESA WorldCover tree cover → `forest.txt`.
  `fastLoad: {bufferM: 1000}` (opt-in, for big areas): every 2 × 2 block of grid cells more than `bufferM` from any run, lift,
  hut, town, peak and village box has its inner nodes laid on the block's two triangles (`data.json` `grid.lod: 2`), so the app
  can draw and paint it coarser. Nodes near the map keep their heights, so runs, lifts and stations are unchanged.
- **Pistes, lifts, towns, peaks, roads:** OpenStreetMap via Overpass (`overpass-api.de`, else `overpass.osm.ch`). An empty
  reply counts as a failure and is never cached (osm.ch answers 0 elements outside its Swiss extract).
- **Official tables:** matched by the OSM ids the research lists, then official number (`area + number`, or area-wide
  with `numbersUnique`), then name (`osm_names`, a cut-short OSM name, group names such as "Amerikan" ↔ "Amerikan Nord/Sud",
  "X destra/sinistra" ↔ one OSM way). Lifts are flipped when OSM draws them against the official base/top altitudes.
  OSM freeride/backcountry pistes and official "ski route" runs become kind `U`.
- **Live ids:** data.json lifts and runs get `id` (text) from the official tables: `id`, `live_id`, `liveId`,
  `intermaps_id`, `map_id` (runs), `lumiplan_id`, in that order.
- **`patches.json` for the pipeline:** `removeRuns` (`{osm}` or `{name}`, with `why`), `forceFlipLifts` (official names),
  `nameRuns` (`{osm: [way ids], run, sub_area, why}`: OSM ways that belong to an official run), `renameRuns`
  (`{osm: way id, name, why}`: an OSM spelling fix for a run that is not on the official list), `extendLift`
  (`{lift: name or number, end: top|bottom, m?}`: carry the drawn line on, by `m` metres or to the official altitude).
- **Buses:** lines from `research/transport.json` become walk/bus links between lift bottom stations in `roads.json`;
  suspended lines go to `suspendedLinks` (not routed). `lift_access` names a lift by number, live id or name (a unique
  short form is enough), its stop by the line stop's `name` or `osm_name`, and its lines by `ref` or line id.
- **Lifts:** `lifts_official.json` carries `rideDown`, `note` and `alsoOpenUntil` from the research when set, and `hours`
  (every `closes` / `opens` date range with a time) when the research has more than one range. A lift with
  no official base/top altitude is oriented uphill and uses the terrain heights (flagged in the report).
- **Run sub-areas:** an unmatched run takes the sub-area of the nearest lift. `build.json` `runSubAreaLevel: "area"`
  puts it under that sub-area's `region.json` area instead (Arlberg: the sector, not the village); `runSubAreaOf` maps names one by one.

Campiglio has no `build.json` and keeps its reconstructed terrain: `build_region.py campiglio-dolomiti` re-runs the old
steps (`export.py`, `fix_runs.py`, `profile_fix.py --write`, from `raw/H2.npy` and `meta.json`) and checks that
`data.json` and `hm.txt` come out unchanged. `build.py` (the RBF terrain) and the town scripts (`osm_parse.py`,
`osm_convert.py`, which need raw `.osm` downloads not in the bundle) are only for Campiglio and are not re-run.

`shot.py` is a headless screenshot harness. It serves the page over a local http server (the area files are fetched) and blocks every other host. It needs Playwright and three.js r128 (`source/node_modules`, `mobile/node_modules`, or `THREE_JS=<path>`). Usage: `shot.py [mobile] js:<code> wait:<ms> name:<file> shot …`. `FAKE=<epoch ms>` fakes the clock, `SEED=<n>` makes `Math.random` repeatable, `QUERY=?region=<slug>` opens another area.

## Trip plan (database)

The shared itinerary lives in **Neon Postgres** (project `urcskitrip`, `aws-eu-central-1`).

```
map page (GitHub Pages)  ──POST {code, action}──▶  Neon Function "tripapi"  ──SQL over HTTP──▶  Postgres
```

| Path | What it is |
|---|---|
| `db/migrations/001_schema.sql` | The full schema: regions, areas, places, profiles, trips, members, plan items, reservations, pins, polls, locations |
| `db/migrations/002_seed.sql` | One region with 3 areas and season dates, 48 places, one trip and 6 members. Generated by `node db/gen_seed.mjs` from Campiglio's region folder (`node db/gen_seed.mjs <slug>` for another area). |
| `db/migrations/006_regions_seed.sql`, `007_plan_item_region.sql` | Every visible area and its seasons (`node db/gen_regions.mjs`), and `plan_items.region_slug` from saved routes. Not applied yet. |
| `db/migrations/008_region_catalogue.sql`, `009_region_catalogue_seed.sql` | The area catalogue the iOS app reads: per area its content version (`map_version`), files and sizes, `region.json`, `hidden` switch, `min_app` and sort order. 009 is generated by `node db/gen_regions.mjs` (run by `publish.py`). Not applied yet. |
| `db/api/index.mjs` | The trip API: a dependency-free Neon Function covering email-code sign-in, groups, invites, claiming placeholders, plans and account deletion. Neon injects the database URL, so the page never holds a credential. |
| `source/app/plan.js` | The Plan panel. `assemble.py` inlines it into the page. |

**Sign-in and groups.**
- Maps are free to use without an account.
- Groups need a sign-in. People sign in with an email code through Neon Auth (Managed Better Auth), with no passwords.
- Sign-in runs through the trip API, because Safari blocks Neon Auth's cross-site cookie on github.io. The API keeps the signed session value and gives the app an opaque token, which the app sends back as `Authorization: Bearer`.
- A group is a trip: one group per trip.
- An invite link (`…/SkiTrip/?join=<code>`) lets someone join. Plans can only be read or changed by members.
- Members created before sign-in existed (Jimbo, Rider 2…) are placeholders. The first time someone joins, they claim theirs and keep its plan history.
- People can delete their own account in the app.

**Run a migration.** Put `DATABASE_URL` in a git-ignored `.env`, then run:

```bash
set -a && . ./.env && set +a && psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/migrations/<file>.sql
```

**Redeploy the API.** Zip `db/api/index.mjs` as `index.mjs`, then deploy it to function slug `tripapi` on the `main` branch with the Neon CLI, the API or the Neon connector.

## GPS

Location stays on each person's own phone; nothing is uploaded.
- **Asking:** the browser asks for location the first time someone taps the locate button. Later visits pick it up silently once allowed.
- **Inside the mapped ski area, towns included:** GPS drives the blue "You are here" dot, an accuracy circle and a heading wedge (while moving). It is also used for the nearest-first lists, the "You are here" start in Directions, and the starting point for Walk and Follow.
- **Outside the area:** the map is viewing-only.
- **Battery:** watching pauses while the page is hidden.
- **Shared watcher:** location sharing and Strava auto-record use one background location watcher (`geoSub` in `strava.js`), never two.

## Strava (auto-record ski days)

Optional, per person: **Account › Connect with Strava**, then **Auto-record ski days**.

```
Connect   app ──strava_start──▶ tripapi (signed state) ──▶ strava.com/oauth/authorize
          strava.com ──redirect──▶ strava-callback.html ──(website: localStorage / app: URL scheme)──▶ app
          app ──strava_connect {code,state}──▶ tripapi ──token exchange──▶ Strava   (tokens stay in strava_connections)
Record    shared location watcher ─▶ SkiDay.recorder: armed 07:30–18:00 in the area ─▶ starts on the first lift/run
          ─▶ track kept on the phone (localStorage chunks) ─▶ ends: left the area 20 min / still 90 min / 18:00 / Finish
Send      GPX (gzipped) ──strava_upload──▶ tripapi ──/api/v3/uploads (AlpineSki or Snowboard from profile gear)──▶ Strava
          poll until ready ─▶ "View on Strava" link; offline: retried; a day (track_id) is never sent twice
```

| Path | What it is |
|---|---|
| `source/app/skiday.js` | Pure detection: lift vs run vs town/idle from the map's lift and piste lines and terrain, run counting, activity title, GPX, the day recorder. A run ends at the next lift or when you leave the piste network (town, outside the area, 300 m+ on the move away from any piste, so a bus ride is never added to a run). Back near the pistes after leaving them, with no lift ride since, a stretch only counts as a run if it drops at least 8 % along its length and 60 % of it is within 35 m of a piste (a bus on a road beside the pistes doesn't) |
| `source/app/strava.js` | The shared location watcher (`geoSub`, also used by location sharing), recorder persistence, uploads/retries, the Strava card |
| `source/app/static/strava-callback.html` | Where Strava returns after connecting; hands the code to the website or the app |
| `db/migrations/004_strava.sql` | `strava_connections` (tokens) and `strava_uploads` (one row per sent day) |
| `tests/strava/` | `npm install && npm test` there: detection on a synthetic and on real lift/piste laps, GPX checks, the UI in headless Chromium, and the trip API's Strava actions against a throwaway local Postgres with Strava mocked |

Strava's API only accepts finished activities (there is no live tracking), so a day appears on Strava when it ends.
To switch it on: create the Strava API app (callback domain `brennerjames4-png.github.io`), set `STRAVA_CLIENT_ID` and `STRAVA_CLIENT_SECRET` on the `tripapi` function, run migration 004 and redeploy the function.

## My places and the après check

`source/app/favs.js`. Everything is saved on the phone only (`localStorage` keys `urc_favs` and `urc_dwell`).

**My places** (the first chip) holds three favourites:
- **Home**: where you're staying. Pick Hotel, Airbnb, Apartment or Chalet, and add a name and address.
- **Locker**: your ski locker. Tick "My kit stays at my place" and routes home skip it.
- **Base camp**: where you go drinking after the slopes. This replaces the old single "basecamp", and an old basecamp moves across by itself.

You place each one by:
- *Find the address*, which looks it up on OpenStreetMap. This is the only time anything leaves the phone, and only when tapped.
- *Use my location*.
- *Pick on the map*: press and hold where it is.

Any hut, town spot or pin card also has **★ Save place**.

Home and Locker join the run network at the nearest lift station, so a route home ends with a walk from the valley station.

**Route home:** *Easiest* or *Quickest*, from where you are, stopping at the locker first unless your kit stays at your place.

**Après check:** with location on, if you stay within 150 m of an après bar (a hut marked après, a town bar, après or night spot, or your base camp) for 30 minutes (`APRES_MIN`) and then move off, a screen asks: *Easiest route home* or *I'm happy to stick to my level*. Time with the phone locked counts as time there, unless the gap is over 6 hours. It doesn't ask if the bar is within 200 m of your Home. It can be switched off in My places.

## Map rendering (battery)

The 3D map draws on demand, not every frame. One scheduler in `template.html` (`frame()`) draws only when the camera, scene, labels, GPS marker or an animation changed. An idle map draws nothing. Walk and Follow still draw every frame.
- Map input (touches, wheel, keys, clicks) and `scene.add`/`remove` request a frame automatically.
- Code that changes the map later from outside an event, such as a timer or a network reply, must call `mapInvalidate()`.
- Per-frame animations register with `mapHook(fn)`. The hook returns `true` while it is still animating.
- On phones the overview drops to a lower resolution while it moves and sharpens again about 0.2 s after it stops.
- The overview's shadow map is redrawn only when the sun moves (once a minute) or the scene changes.
- Lift cabins and other skiers only move on the overview when zoomed in close.

## Turn-by-turn guidance

`source/app/nav.js` is inlined by `assemble.py`. While directions are shown, it turns the route into manoeuvres:

- turn, fork or keep left or right, and continue straight, with run numbers and names;
- take a lift, and get off at the top;
- stops along the way, and "you have arrived".

It then speaks each manoeuvre once:

- an advance cue when the distance drops below max(30 m, 6 s at your current speed), up to 160 m. For example: "In 30 metres, fork left onto run 77, Fortini".
- a short "Now fork left" at the point.

If you're off the route for 8 seconds, it says "Off route" and works out a new route.

**Turning it on**
- The *Guide me* button starts guidance. It starts by itself if location is already on in the ski area.
- *Voice on/off* is remembered on the phone.
- *Clear* stops voice and clears the watch.

**Where it plays**
- In the iOS app it uses native speech that dips music and keeps going with the screen locked, and shows the next turn on the Apple Watch companion.
- On the website it uses the browser's speech.

**Test harness:** `source/test/nav_harness.cjs` replays fake GPS tracks along real routes and checks the cues. The instructions are at the top of the file.

## iOS app

`mobile/` is a Capacitor 8 project that wraps the published page as the native SkiTrip iPhone app. It bundles three.js and the font for offline use and uses native location. Building it needs Xcode. See [docs/APP_STORE.md](docs/APP_STORE.md) for the full App Store checklist.

```bash
cd mobile && npm install && npm run sync && npm run open
```

**Ski areas in the app (remote areas).** The app bundles no ski-area files, so it doesn't grow with each area (`mobile/www` went from 4.7 MB with three areas to 1.6 MB with none).
- The first time an area is opened (Campiglio included), the app downloads its files from the website (`AREA_BASE` in `source/app/areas.js`, `https://brennerjames4-png.github.io/SkiTrip/regions/`) and keeps them on the phone with `@capacitor/filesystem` (Library/NoCloud: kept until removed, not backed up to iCloud). After that it opens with no signal.
- Very first launch with no internet: "Connect to the internet once to download this ski area" with a *Try again* button.
- **Map › All ski areas** shows each area as *Downloaded* (with *Remove*), or its download size (with *Download*), a progress bar while downloading, and a plain line when offline.
- The area list comes from the trip API's `regions` (the catalogue in the database), saved on the phone; with no catalogue it uses the list built into the page. A new version of a kept area downloads in the background and is used from the next open.
- Areas whose `min_app` is above the app's build (`APP_BUILD` in `areas.js` and `assemble.py`, now 3) say "Needs a newer SkiTrip".
- The website is unchanged: it loads `regions/<slug>/` next to the page and its offline worker keeps them.
- Design, Apple's rules and risks: [docs/REMOTE_AREAS.md](docs/REMOTE_AREAS.md).

**Rebuild needed once:** this added the native plugin `@capacitor/filesystem` 8.1.6. Run `cd mobile && npm install && npm run sync`, then build in Xcode. (If an older build without the plugin runs this page, it falls back to IndexedDB, which iOS may clear when storage is low.)

### Publish a new area so it reaches the app with no app update

1. Build the area (`build_region.py <slug>`), then `python3 source/pipeline/publish.py`. That validates every area, copies the files to `regions/<slug>/`, writes `regions/catalogue.json` and regenerates `db/migrations/006_regions_seed.sql` and `009_region_catalogue_seed.sql`.
2. Merge to `main`, so GitHub Pages serves the files.
3. Apply the seeds to Neon (owner's OK): `006` and then `009` with the `psql` command below. The app picks the area up the next time it refreshes its list (a few seconds after any start), shows it in the picker and downloads it when opened.
4. To switch an area off in the app without republishing: `update regions set hidden = true where slug = '<slug>';`. The next seed puts `region.json`'s value back.
5. If the area needs code the installed app doesn't have (a new live-status adapter in `status.js`, a new `region.json` feature), it still opens (without live status) unless you set `"minApp": <next build>` in `region.json`. Old apps then say "Needs a newer SkiTrip". Raise `APP_BUILD` in the release that adds the code.

### One-time Neon steps (need the owner's OK; nothing is applied yet)

1. Run the migrations in order: `007_plan_item_region.sql` (if not yet), `008_region_catalogue.sql`, `006_regions_seed.sql`, `009_region_catalogue_seed.sql`. All are re-runnable.
2. Redeploy the trip API (`db/api/index.mjs`, function `tripapi`). The new `regions` action keeps the old fields (the live app reads them), adds the catalogue fields, lists switched-off areas separately under `hidden`, sends `Cache-Control: public, max-age=300`, and also answers `GET ?action=regions`. Until 008 is applied it answers the old way.
3. Until then the app still works: when the API answers the old way it uses the website's `regions/catalogue.json`, else the list built into the page.

Tests: `cd tests/areas && npm install && npm test` (publish validation, the migrations and the `regions` action on a throwaway local Postgres, and the app's download / offline / update / remove flow in headless Chromium against a local area server).

### Phone test build (areas from this Mac, before anything is live)

The live website doesn't have the new areas' files yet, so a test build can download them from this Mac over Wi-Fi instead:

1. `python3 source/pipeline/publish.py` (so `regions/` and `regions/catalogue.json` are current).
2. Start the file server. It serves only the repo's `regions/` folder, on port 8790, bound to the Mac's Wi-Fi (LAN) address, with `Access-Control-Allow-Origin: *`:
   ```bash
   node mobile/scripts/serve-areas.mjs            # or: --host 192.168.1.20 --port 8790
   ```
   It prints the exact `AREA_BASE` to use, normally the Mac's Bonjour name, e.g. `http://Jamess-MacBook-Air.local:8790/`. The iPhone must be on the same Wi-Fi. macOS may ask once to allow incoming connections for `node`: allow it.
3. Build the test app: `cd mobile && AREA_BASE=http://<that name>:8790/ npm run sync`, then build and install from Xcode.
   - `build-www.mjs` points the app's downloads at the Mac, and `scripts/ios-test-ats.mjs` adds `NSAppTransportSecurity › NSAllowsLocalNetworking` (plain http to local names and addresses only; everything else stays https-only) and a Local Network usage text to `Info.plist`. iOS asks once to "find devices on your local network": allow it.
   - The live trip API still answers `regions` the old way; the app then reads the catalogue from the Mac (`regions/catalogue.json`), else the built-in list. No errors either way.
4. Switch back before any release: `cd mobile && npm run sync` (no `AREA_BASE`). That restores the github.io address and removes both `Info.plist` keys. Check with `plutil -p ios/App/App/Info.plist | grep -i transport` (no output). Areas downloaded by a test build stay on that phone until removed in the picker; reinstalling clears them.

## Docs

- [docs/REMOTE_AREAS.md](docs/REMOTE_AREAS.md): how the iOS app gets ski areas from the server and keeps them for offline use; Apple's rules; risks.
- [docs/TRIP_FINDER_PLAN.md](docs/TRIP_FINDER_PLAN.md): plan for the future trip finder (dates and budget → ski areas → Booking.com and Airbnb links). Not built.

The full handover and the next-phase plan (database and trip planning) live with the project owner. Key constraints:

- No App Store.
- Skis or Snowboard is chosen on every open, until login exists.
- No sun or time controls; the sun always follows real time.
- The hut layer holds mountain huts only.
- Keep mobile working.
- Never use Google imagery or copyrighted map art.
