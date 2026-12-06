# Paradiski (card F): Builder status, handback 2 (6 Dec 2026)

Worktree `.worktrees/area-paradiski`, branch `area/paradiski` (from `release/five-more-areas`). Nothing pushed, merged, applied to Neon or deployed. Rebuild steps are at the top of the "Builder notes" in NOTES.md.

## Done (round 2)
- Run matching 173 -> **208 of 254** official runs; 199 phantom OSM ways removed (Tignes and La Rosiere pistes in the terrain box, old lift lines, non-pistes). Run pieces 1136, run_facts.json and slope.json rebuilt on IGN RGE ALTI.
- Routing: 112 of 116 lifts reachable both ways from the hub, all 17 towns both ways, **Les Arcs <-> La Plagne over the Vanoise Express proven both ways** (`checks/islands.py`, `checks/islands.txt`).
- region.json: 5 bookingTowns with level split, 10 weather points on lift stations (`confirm: true`), camera, gpsExclude, `live` block.
- **Live status** (separate commit 3b8866c): once-a-day read by the trip API only (Lumiplay for La Plagne, lesarcs.com for Les Arcs). Additive: `paradiskiLumi` / `paradiskiArcs` in `source/app/live_parsers.js` (copy synced into `db/api/index.mjs`, `--check` clean), `paradiski` adapter in `source/app/status.js`, `LIVE_SOURCES.paradiski` in `db/api/index.mjs`, real-feed fixtures, `tests/live/paradiski.test.mjs`.
- Seed SQL `db/seed_paradiski.sql` (119 places, 14 areas, re-runnable, not applied), `checks/skiday_lap.mjs` (PASS), 3 screenshots in `docs/five-more-areas/screens/paradiski/`, NOTES.md builder notes with the section 2 checklist.

## Counts
Lifts 116 of 128 drawn; runs 208 of 254 official matched (1136 pieces); huts 42; spots 60 with a position (19 without); links 4; buildings 4214; live ids on 69 lifts and 238 run pieces.

## Defects and not verified
1. **Bellecote glacier trio unreachable from the hub**: Chalet de Bellecote, Glaciers 1, Glaciers 2 (sub-area "Glacier / Live 3000"). Millerette (Arc 1600) is a dead end (reachable, cannot be left). Cause not found; likely missing walk or piste links at the glacier base.
2. 46 official runs and 12 official lifts not matched or drawn; 19 spots without coordinates (no exact-name match in OSM).
3. Run length offsets outside 5%: Mont de la Guerre -11.2%, Combe -18.1%, Bozelet -18.9%; Aiguille Rouge (summit to Villaroger) not on the map.
4. 9 run pieces are drawn uphill (run_facts reads them downhill); direction arrows not checked or flipped.
5. Les Arcs page "open" value unverified (only pre-season "closed" seen). The adapter reads "open" as open and anything else as no information. Vanoise Express has no live source. Live not run end to end from the page (harness blocks outside requests); the daily read itself needs a Postgres run (`tests/live/run-daily-test.sh`), not run.
6. Advanced Plus brief and Day Planner screenshots not taken; `perf_bench.mjs`, My places / apres, offline and iOS bundle not exercised.
7. Test run: 162 of 170 pass. Failures: `pg` not installed (catalogue, groups, daily, strava: environment) and **three that are the Lead's merge-time regeneration**: `node db/sync_wx.mjs` and `node db/sync_conditions.mjs` (the API copies lack Paradiski's weather points and avalanche settings, as for any new area; I did not touch those generated blocks to avoid conflicts) and the api-copy test that reads them.

## Shared-code requests
- At merge: run `node db/sync_wx.mjs` and `node db/sync_conditions.mjs` (generated blocks in `db/api/index.mjs`); `build_region.py` could read `railway=funicular` ways and fall back to a full-planet Overpass list when an endpoint answers short (done area-locally in `build.py`).

## Owner questions
- Q1: once-a-day live status (implemented) or ask La Plagne and Les Arcs for permission to read more often.
- Vanoise Express 2026/27 daily hours and funicular dates/hours are not published: shown unconfirmed.
- Funicular season: research says 25 Apr in `transport.json`, no dates in `area_info.json`; region.json uses the Les Arcs dates (confirm).
