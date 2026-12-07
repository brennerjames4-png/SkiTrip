# Gudauri: status (area builder, round 1, 7 Dec 2026)

Everything local on `area/gudauri`; `hidden: true`. VERIFY.md not written (Verifier). Details and evidence: `NOTES.md`.

## Built
- Overpass answered (no refusal today). `build_region.py gudauri`, `run_facts.py`, `slope_grid.py` run clean; GLO-30 "approximate".
- 12 of 15 official lifts drawn (4 gondolas, 6 chairs, 2 drags); Alpina, Bombora and the Juvenile carpet are not in OSM. 22 of 36 official runs matched (48 run pieces, 5 name patches); 14 official runs not in OSM. 4 huts, 12 spots placed (of 22), 0 buses (none published), 2 towns, 220 buildings.
- Measured size: about 34 km of marked piste on lifts that run (40.4 km incl. the idle Sadzele side); 12 lifts drawn / 15 operator list.
- Routing: 30 of 30 village-to-lift routes found both ways, Gudauri to Truso (Kobi valley) 40 min, back 36 min. No islands among drawn lifts.
- Weather: 10 points, model `best_match` (reason in NOTES.md). Avalanche: no key; app says "no avalanche bulletin source for this area yet, so SkiTrip shows no off-piste information here". Live status: none (decision + re-check trigger in NOTES.md).
- Seed SQL `db/seed_gudauri.sql` (not applied). `checks/route_check.py`, `checks/skiday_lap.mjs` (PASS). Screenshots: `docs/five-more-areas/screens/gudauri/` (3), rest in `source/shots/gudauri/` (git-ignored).
- Tests: `node --test $(find tests -name '*.test.mjs')`: 195 tests, 5 fail = the 4 known DB failures (catalogue, groups, daily, strava server) + `tests/weather` "trip API carries the current copy of wxpoint.js and the areas' weather points" (needs `node db/sync_wx.mjs` after merge; same as Mayrhofen).

## GAP (loud): `tripPrice` not set
No dated nightly price in GEL could be sourced (Booking.com city page shows undated GBP "from" prices; no GEL). The app default 100 +/- 30 GEL per person stays and is probably wrong. Set `region.json` `"tripPrice": {"price": ..., "pm": ...}` once the owner gives or approves a sourced figure.

## Left (round 2)
- Verifier pass (spot checks: lifts, runs, colours, Gudauri to Kobi route, Day Planner).
- Optional: hut and spot coverage (10 research spots not in OSM), unnamed link ways (2.8 km) could be named, Kobi 1/Kobi 3 and Tatra 2/3 have no OSM way.
- Re-check live status when mta.ski leaves test mode.

## Shared-code requests (not done, not mine)
1. `db/api/index.mjs` weather points copy: Lead runs `node db/sync_wx.mjs` (and `sync_conditions.mjs`) after merging.
2. Peak labels (`regionkit/places.peaks`): prefer OSM `name:en` (or `int_name`) when present; the overview shows peaks in Georgian script only.
3. The "Flag N/NE/E > 2400 m" slope overlay button shows on an area with no avalanche source (generic; harmless, may confuse).
4. `build_region.py` validation: a research `validation_runs` row with no `drop_m` crashes the report (`report.pct(..., None)`); area-local workaround in `prep_research.py`.

## Owner questions
1. Nightly accommodation price in GEL for Gudauri / New Gudauri (tripPrice), or accept the default.
2. Q4 (open): email Avalanche Georgia (zvavisaqartvelo@gmail.com) for the CAAML endpoint and region id; until then no off-piste content.
3. Kikilo base and New Goodaura top: operator altitudes (2500 m, 2560 m) are 158 and 177 m off OSM and the terrain; terrain heights used. Which is right?
4. New 2026/27 T-bars and 200 m carpet (announced by MTA): names and positions unknown, not built.
5. Closing date (about 18 Apr, aggregator only), per-lift hours, night skiing lifts, whether Kobi gondolas need their own ticket.
6. Sadzele (idle for seasons) runs are drawn from the operator list but no lift reaches them: keep or hide?
