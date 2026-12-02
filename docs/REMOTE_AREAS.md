# Remote areas: ski maps from the server, kept on the phone

**Status (2 Dec 2026):** built and tested on the local branch `local/remote-areas`. Nothing is live: no push, no Neon
migration, no trip API deploy. The owner's direction: maps are not stored inside the app. The area list lives in the
database, the map files come from the server, and an area once opened is kept on the phone for offline use. Every area
is treated the same, Campiglio included: the iOS app bundles **no** area files.

## The design

```
                         publish.py (validates every area first)
source/regions/<slug>/ ──────────────────────────────▶ regions/<slug>/*        (GitHub Pages: the files)
                                                    ├▶ regions/catalogue.json   (list: v, files + bytes, region.json, hidden, minApp, sort)
                                                    └▶ db/gen_regions.mjs ─▶ 006 + 009 seed SQL ─(owner applies)─▶ Neon `regions` table

iOS app start-up  (never waits on the network for the list)
  area list  = catalogue saved on the phone (urc_catalogue) laid over the list built into the page (SKI_REGIONS)
  pick area  = ?region > last opened (urc_region) > first visible area the app build can draw
  files      = kept copy on the phone (Filesystem, Library/NoCloud: areas/<slug>/<v>/…)
               else download from AREA_BASE now, with progress on the loading screen
               else (offline, never downloaded) "Connect to the internet once to download this ski area" + Try again
  background = trip API `regions` (else AREA_BASE/catalogue.json) ─▶ save list ─▶ new areas appear in the picker
               ─▶ kept areas whose v changed download again; the new copy is used from the next open

Website  (unchanged)
  area list  = the list built into the page (published together with the files, so always current)
  files      = regions/<slug>/<file>?v=<v> next to the page; sw.js keeps them (cache first, keyed by v)
```

- **Content version `v`:** the short hash `assemble.py` computes over `region.json` and the area's files (unchanged from
  Phase 0). It is `map_version` in the database. The app re-downloads only when it changes.
- **Catalogue entry:** `{slug, v, files: [{name, bytes}], bytes, hidden, minApp, sort, region}`. `region` is the area's
  `region.json` (names, seasons, bbox… what the picker and start-up need; 1–9 KB each).
- **Kept copy:** `areas/<slug>/<v>/<file>` plus `manifest.json`, and `areas/index.json` (`{slug: {v, bytes, at}}`),
  mirrored in localStorage `urc_area_dl` so the picker draws at once. A new version is written in full, then the index
  switches to it, then older versions of that area are deleted. A copy that can't be read is downloaded again.
- **Storage choice:** `@capacitor/filesystem` with `Directory.LibraryNoCloud` (Library/NoCloud on iOS). Like
  `Directory.Data` it is durable and never cleared by iOS, unlike IndexedDB/WebKit storage, which iOS can evict under
  storage pressure. Unlike `Data` (= Documents) it is excluded from iCloud backup, which Apple's data-storage guidance
  asks for re-downloadable content. If an app build without the plugin runs this page, it falls back to IndexedDB.
- **Downloads:** `fetch` from the website (GitHub Pages sends `Access-Control-Allow-Origin: *` on every response,
  checked 2 Dec 2026, so the app's `capacitor://localhost` page may read them), streamed for progress. If the web view's
  fetch fails, the app tries its native HTTP (`CapacitorHttp`, no CORS or mixed-content rules) once before calling it
  offline. Each JSON file must parse, `region.json` must name the area, the heightmap must be base64 text.
- **Old and new API:** the live trip API answers `regions` the old way (no `v`/`files`/`region`). The app treats that as
  "no catalogue" and reads `regions/catalogue.json` from `AREA_BASE`; with neither it keeps its list. No errors.
- **`min_app`:** the app build number is `APP_BUILD` (2) in `areas.js` and `assemble.py`. An area with a higher `minApp`
  shows "Needs a newer SkiTrip. Update the app to open it." and never opens; asked for by link, the app opens the last or
  default area instead.
- **`hidden`:** hidden areas are left out of the picker (shown with `?dev=1`). The trip API lists them under `hidden`, not
  `regions`, so the old app's group form doesn't offer them. `region.json` is the source of truth: a database-only
  switch-off lasts until the next seed.

## What changed, file by file

| File | Change |
|---|---|
| `source/app/areas.js` (new) | Area picking, loading (website: relative fetch as before; app: kept copy / download / offline message), Filesystem + IndexedDB storage, catalogue refresh and checks, background updates, `window.SkiAreas` for the picker |
| `source/app/template.html` | The `<head>` loader moved into `areas.js` (`/*__AREAS__*/`). The load-failure screen escapes area names and, in the app, says "Connect to the internet once…" with *Try again* and a link to a kept area |
| `source/app/plan.js` | Area picker: in the app each card has a line (Downloaded · size + Remove, Not downloaded · size + Download, a progress bar, offline text, "Needs a newer SkiTrip"). Remove takes two taps. The website picker markup is unchanged |
| `source/pipeline/assemble.py` | `validate()` per area (required fields and files, every file parses, heightmap/forest match the grid, 12 MB per file and 25 MB per area, `region.json` under 64 KB and free of markup or script URLs, `minApp`); `sizes` per file in the inlined list; `catalogue()`; `APP_BUILD`; warns when a live adapter is unknown |
| `source/pipeline/publish.py` | Validates before writing anything; writes `regions/catalogue.json`; runs `node db/gen_regions.mjs` |
| `source/app/static/sw.js` | **Unchanged.** The website keeps its relative `regions/` paths and cache-first area cache. It never requests `catalogue.json` |
| `mobile/scripts/build-www.mjs` | No longer copies `regions/`. Optional `AREA_BASE=<url>` (test builds) points downloads elsewhere. Prints the bundle size |
| `mobile/scripts/ios-test-ats.mjs` (new) | Run by `npm run sync`: with an `http://` `AREA_BASE` adds `NSAllowsLocalNetworking` and `NSLocalNetworkUsageDescription` to `Info.plist`; without, removes them |
| `mobile/scripts/serve-areas.mjs` (new) | Serves the repo's `regions/` to a phone on the Wi-Fi for a test build (CORS like GitHub Pages) |
| `mobile/package.json`, lock | `@capacitor/filesystem` 8.1.6; `sync` runs `ios-test-ats.mjs`; `serve-areas` script |
| `db/migrations/008_region_catalogue.sql` (new) | `regions` gains `files`, `bytes`, `region_json`, `hidden`, `min_app`, `sort_order`, `published_at` (+ checks). Re-runnable |
| `db/gen_regions.mjs` | Reads `regions/catalogue.json`; writes 006 (visible areas, 001 columns) and `009_region_catalogue_seed.sql` (every non-test area, catalogue columns) |
| `db/api/index.mjs` | `regions` returns the old fields plus `v`, `files`, `bytes`, `region`, `hidden`, `minApp`, `sort`; switched-off areas under `hidden`; `Cache-Control: public, max-age=300`; `GET ?action=regions`; falls back to the old query before 008 |
| `tests/areas/` (new) | `validate_check.py`, `catalogue.test.mjs` (throwaway Postgres), `app.check.mjs` (headless Chromium, fake Capacitor + local area server) |

## Apple's rules

App Store Review Guideline **2.5.2** (checked 2 Dec 2026) says apps must not "download, install, or execute code which
introduces or changes features or functionality of the app". **4.7** allows only specific kinds of downloaded software
(HTML5 mini apps and games, streaming games, chatbots, plug-ins, emulator games), none of which applies here.

Where the line falls for SkiTrip:
- **Allowed (data):** heightmaps, run and lift geometry, names, seasons, places, `region.json` settings. Map apps download
  map data all the time. The app reads them with `JSON.parse` and `atob` only. They're drawn by code that is already
  in the build.
- **Not allowed (code):** downloading JavaScript or HTML that runs. Nothing in this design does. `areas.js` only
  accepts known file names (`FILES`), a plain slug and a hex version, and the publish step rejects any `region.json`
  string that looks like markup or a script URL. Area names are always shown as text (escaped).
- **Consequence:** a new kind of live-status source needs new parser code in `status.js`, so it needs an app update. An
  area whose adapter the app doesn't know **still opens**, without live lift and slope status (`LIVE_AD` is null), and
  `publish.py` warns about it. If an area needs other new drawing code, set `minApp` so older apps ask for an update.
- **App Transport Security:** release builds keep https-only (github.io) with no ATS exception. Only test builds made
  with `AREA_BASE=http://…` add `NSAllowsLocalNetworking`; never submit one.

## App size

| | `mobile/www` |
|---|---|
| Before (Campiglio, Livigno, Ski Arlberg and the stub bundled) | 4.7 MB |
| After (no area files) | 1.6 MB (index.html 0.4 MB, three.js 0.6 MB, fonts, icons) |

Each area now costs nothing in the app and is downloaded on first open: Campiglio 0.60 MB, Livigno 0.79 MB, Ski Arlberg
1.74 MB (uncompressed; GitHub Pages serves them gzip-compressed, so the transfer is smaller).

## Tests (all on this branch)

- `python3 -I tests/areas/validate_check.py`: every area passes; ten kinds of broken copy are rejected; an unknown live
  adapter only warns.
- `sh tests/areas/run-db-test.sh`: on a throwaway local Postgres loaded like the live one (001 + 002): `regions` answers
  the old way before 008; 008, 006 and 009 apply twice cleanly; catalogue fields, old fields, `hidden`, `min_app`,
  cache header, `GET ?action=regions`.
- `node tests/areas/app.check.mjs` at 375x812: first launch offline (message + retry), retry downloads Campiglio with
  progress, old-shape API falls back to the built-in list and then to `catalogue.json`, a server-only area appears,
  Download with progress bar, areas open with the area server stopped, offline picker and load messages, version swap
  (old copy used, new one downloaded in the background, used next open, old one deleted), Remove, `minApp`, Campiglio
  with no network, and the website build loading as before.
- Website unchanged: `source/test/fingerprint.mjs` output is byte-identical before and after for Campiglio, Livigno and
  Ski Arlberg; `tests/strava` UI check and `tests/live` pass.

## Risks and gaps

- **First open needs signal.** A fresh install (or the first open of an area) needs internet once; on the mountain with
  no signal, only kept areas open. People should open their area at home or in the hotel. Phones updating from a build
  that bundled the areas start with nothing kept: the first launch after the update needs internet.
- **The catalogue and the files can disagree briefly.** The app downloads `?v=<catalogue v>`, but GitHub Pages ignores
  the query and serves whatever is published. If the saved list is older than the files, the app keeps new files under
  the old version and downloads them again after its next list refresh. Harmless, slightly wasteful.
- **No checksum.** Files are checked for parsing and type, not against a hash (TLS protects them in transit). A
  per-file sha256 in the catalogue could be added later.
- **A bad area published to the website reaches every app** that opens it. The publish validation and the `hidden`
  switch are the guards; there is no staged rollout.
- **Database switch vs `region.json`:** reseeding (009) resets `hidden`, `min_app` and sort order to `region.json`'s values.
- **Kept areas use space** (about 0.6–1.8 MB each) until removed in the picker. Removing the open area keeps it on screen
  until another area is opened.
- **Native plugin:** the app must be rebuilt with `@capacitor/filesystem` (`npm install && npm run sync`). Without it,
  areas still download but live in IndexedDB, which iOS may clear.
- **Not tested on a device here.** The browser tests fake Capacitor's Filesystem; the owner's phone test build checks the
  real plugin, ATS and the web view's cross-origin fetch.
