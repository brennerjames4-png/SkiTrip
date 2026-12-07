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

## `tripPrice` (set by the Lead, 7 Dec 2026): 130 ± 40 GEL per person a night, `confirm: true`
Estimate, not a winter-dated price: Priceline Gudauri list starting rates about 85 to 122 USD a double room; NBG rate 2.5902 GEL per USD (5 Dec 2026) gives 220 to 316 GEL a room, about 110 to 160 each for two. Sources in `region.json`. The owner can replace it with a dated figure.

## Round 2 (7 Dec 2026): done
D1 Sadzele runs moved to sub-area "Sadzele (idle)": cards now blue 73 / red 13 / green 13 / black 0, 31.1 km named runs, 12 lifts; about 34 km on running lifts (33.9 km = 31.1 named + 2.8 unnamed links) used in all texts. D2 run-length table in NOTES.md (`checks/run_lengths.py`). D5 caveats (close date, hours, night skiing) in `dataNotes` (Help footer) and `seasonNote`. D6 New Gudauri card has its own text; Black Dog Bar not placed and no longer named; village marker 1.6 km from Pirveli noted. D7 noted + owner question 7. Peaks in English via area-local `build.py` (Khirguma has no `name:en`, stays Georgian). Rebuilt with `source/regions/gudauri/build.py`; run_facts and slope grid not re-run (geometry unchanged: only run sub-area labels and peak names changed). Seed SQL regenerated: unchanged. Checks: route 30/30, ski-day PASS. VERIFY.md untouched.

## Left (round 2, from round 1)
- Verifier pass (spot checks: lifts, runs, colours, Gudauri to Kobi route, Day Planner).
- Optional: hut and spot coverage (10 research spots not in OSM), unnamed link ways (2.8 km) could be named, Kobi 1/Kobi 3 and Tatra 2/3 have no OSM way.
- Re-check live status when mta.ski leaves test mode.

## Shared-code requests (not done, not mine)
1. `db/api/index.mjs` weather points copy: Lead runs `node db/sync_wx.mjs` (and `sync_conditions.mjs`) after merging.
2. (Done area-locally in round 2, `build.py`; no shared change needed.) Optional for later: `places.peaks` could prefer `name:en` for every area.
3. The "Flag N/NE/E > 2400 m" slope overlay button shows on an area with no avalanche source (generic; harmless, may confuse).
4. `build_region.py` validation: a research `validation_runs` row with no `drop_m` crashes the report (`report.pct(..., None)`); area-local workaround in `prep_research.py`.

## Owner questions
1. Nightly accommodation price: the Lead set an estimate (130 +/- 40 GEL, `confirm`); a dated winter price would replace it.
2. Q4 (open): email Avalanche Georgia (zvavisaqartvelo@gmail.com) for the CAAML endpoint and region id; until then no off-piste content.
3. Kikilo base and New Goodaura top: operator altitudes (2500 m, 2560 m) are 158 and 177 m off OSM and the terrain; terrain heights used. Which is right?
4. New 2026/27 T-bars and 200 m carpet (announced by MTA): names and positions unknown, not built.
5. Closing date (about 18 Apr, aggregator only), per-lift hours, night skiing lifts, whether Kobi gondolas need their own ticket.
6. Sadzele (idle for seasons) runs: now drawn as "Sadzele (idle)" and left out of the trip cards (round 2); keep drawn or hide completely?
7. Does the Truso gondola carry down-riders? The router rides it down to the Kobi valley station because Kobi 3 is not in OSM; the operator does not say. Also the Kobi last-ride time and ticket (Q5).
