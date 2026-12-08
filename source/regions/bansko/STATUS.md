# Bansko: status (card F, Sonnet high, round 1, 8 Dec 2026)

## Done
- `region.json` (hidden, `showUnconfirmed`, `bg`, EUR, `Europe/Sofia`, no `avalanche` key, 10 weather points, `bookingTowns`, `tripPrice`, `dataNotes`), `build.json`, `patches.json`, area-local `build.py` / `prep_research.py` / `mk_region.py` / `mk_seed.py` / `poi_query.py`, `checks/` (islands.py + islands.txt, skiday_lap.mjs PASS), `data.json`, `hm.txt`, `forest.txt`, `osm_towns.json`, `huts.json`, `spots.json`, `roads.json`, `run_facts.json`, `slope.json`, `db/seed_bansko.sql` (3 upserts, not applied), NOTES.md (decisions, checklist, U-kind list, gaps).
- Counts: **47 run pieces under 19 names** (19 of 21 official runs matched), **19 lifts** (13 matched by OSM way id, gondola in two sections, 4 OSM-only beginner lifts), **6 of 12 huts**, **20 of 40 town spots**, **0 buses**, 3,598 buildings. Islands: 18 of 19 lifts reachable from the town gondola and back.
- Sizes vs Paradiski: data.json 27 KB vs 383, hm.txt 173 vs 549, run_facts 14 vs 319, slope 47 vs 445, osm_towns 429 vs 844 (all smaller).
- Screenshots: 5 PNGs in `docs/areas-west/screens/bansko/` (overview, run card, hut card, Day Planner, Advanced Plus "not rated").
- Branch `area/bansko`, committed; nothing from `db/api`, `index.html`, `regions/`, migrations, `version.json`, `source/.cache` committed.

## Left
- Verifier (VERIFY.md), joint Check (`db/sync_wx.mjs`, publish, seed into migrations, catalogue), owner questions below.
- Tests not run this round (`node --test`): the 4 known DB-only failures are expected; `tests/weather/api.test.mjs` needs `db/sync_wx.mjs` (joint Check).

## Shared-code requests
- None blocking. Optional: `pistes.build_runs` could read member ways of a downhill route relation that carry no `piste:type` (Bansko did it in `build.py`); `pistes.build_lifts` could draw `magic_carpet`; the planner's wording "Walk to Bansko about 0.2 mi off the piste" at a ski-road end.

## Owner questions
1. **Season date:** show 1 Dec (price page) with the 19 Dec launch noted (done, `confirm`). Change if you prefer 19 Dec.
2. **Live status:** none for Bansko (owner policy). Ask Yulen AD later if wanted.
3. **Tsarna Mogila:** shown closed all season. Check with the operator.
4. **Nightly price EUR 45 ± 20** (Q5): approximate from Booking.com GBP averages; pick a figure from a hand search.
5. **Missing hours:** gondola last ride, ski-road closing, per-lift opening dates (Q4).
6. **Ski roads drawn blue** (OSM novice/easy; orange on the official map): fine?
