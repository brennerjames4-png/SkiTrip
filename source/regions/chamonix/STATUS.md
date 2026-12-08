# Chamonix Mont-Blanc (card F): Builder status, handback 3 (8 Dec 2026, Verifier fixes)

Worktree `.worktrees/area-chamonix`, branch `area/chamonix`. Nothing pushed, merged, applied to Neon or deployed. `hidden: true`. Full detail, checklist and sources are in `NOTES.md` (Builder notes).

## Done
- Full build passed on try 4 (Overpass 502 on tries 1-3 at 06:40, 06:52, 07:03, then 200). Rebuilt three more times from the cache (no new Overpass calls).
- Counts: **61 lifts** drawn (62 official, Funi 2000 not in OSM), **278 run pieces / 142 names**, **23 huts**, **22 spots**, **23 bus + 5 walk links**, **7,533 buildings** in 6 villages, 51 seed places.
- `prep_research.py` rerun (runs take the nearest lift's area: Brévent 35, Flégère 41, Grands Montets 57, Balme 66, Les Houches 62, Montenvers 10, Aiguille du Midi 9).
- Balme/Switzerland check: everything in FR-03, no SLF id needed.
- `mk_region.py final` (10 weather points, `best_match`, 4 bookingTowns, tripPrice 110 +/- 45, dataNotes, defaults), `run_facts.py` (ign-swisstopo, 278 runs), `slope_grid.py` (ign-swisstopo, 64 tiles), `mk_seed.py` (`db/seed_chamonix.sql`, re-runnable, not applied).
- Islands check (`checks/islands.txt`): 52 of 61 lifts reachable from the hub and back, all 6 villages both ways, route proofs pass. Fixes made from it: Les Houches village was joined only to the isolated Tourchet drag, Chosalets and Planards were islands; all three are now on bus stops (SKI16, SKI15, SKI14).
- `checks/skiday_lap.mjs`: PASS (2 lifts, 2 runs, a stop at the Refuge de la Flégère).
- `tests/areas/validate_check.py`: all 18 areas pass. `catalogue.test.mjs` fails here as before (needs the throwaway Postgres; not run). `node db/sync_wx.mjs` and `perf_bench` not run, as instructed.
- Screenshots on port 8702 (fake clock 14 Jan 2027 12:30 UTC): `source/shots/chamonix/` overview, run card, hut card, Day Planner ("Plan with your group"); 3 small PNGs in `docs/areas-west/screens/chamonix/`.

## Left
- Advanced Plus brief screenshot (needs a fixture bulletin and an Advanced Plus session; the shot tool serves only `regions/`).
- Islands still open (9 lifts): Poya 1/2, TPH Plan Praz-Brévent top to hub, L'Aiguillette, TK du Mont-Blanc, Schuss des Dames, TPH de Bellevue top, TK des Grands Bois, Mer de Glace gondola top. Mostly blue-level walls, see NOTES.md Gaps.
- 21 official run labels without an OSM piste of that name; 8 huts and about 14 town spots unplaced (no OSM place of that name).
- Montenvers area notes text says "no pistes": should mention the Planards beginner lifts.

## Shared-code requests
- `regionkit/pistes.py`: a clear error when a research lift row has `type_letter` outside g/c/s/t (a `d` gave `KeyError: 'd'`).
- `regionkit/places.py` links: walk links only join the first lift of each `lift_access` group; the town-to-lift link in the app uses the nearest lift bottom, so a village next to a beginner drag lift can end up on an island. A request to let the town link prefer a lift on the network.
- Shot tool: option to serve a fixture folder so the Advanced Plus brief can be shot.

## Owner questions
- Q-Cham-1: the three Saint-Gervais-side Prarion-ridge lifts (Mélèzes, Crozat, Plancerts) are left out by the Lead's scope rule.
- Q-Cham-2: Les Houches pass is separate from Le Pass; Aiguille du Midi and Montenvers are not on Le Pass.
- Q-Cham-3: Plan Joran gondola: OSM line ends at 2,135 m terrain, official top 1,923 m, food court 1,915 m about 800 m away. Which is right?
- Q5-Cham: tripPrice rests on one blog's three hotels; confirm or replace.
- Argentière-Lognan gondola first day: 5 Dec, Christmas or 19 Dec (sources disagree); drawn closed 5-18 Dec, `confirm`.

## Last commit
See `git log -1` on `area/chamonix` (this handback's commit).

## Round 3: Verifier fixes (8 Dec 2026)
All eight defects and the live-sample removal are done; detail in NOTES.md "Verifier fixes".
- Vallée Blanche (9 pieces) and Point de Vue removed by name in `build.py` `OFFPISTE_NAMES` (then 262 run pieces; 257 after round 3b); none left in data.json; run_facts, slope_grid, mk_region base+final, mk_seed and the islands check rerun (53 of 61 lifts reachable from the hub and back).
- Plan Joran: card note plus `confirm` (line not clipped). Brévent TPH `rideDown`. SKI1 DIRECT Les Praz 07:54 (links 2,340 s and 1,380 s). Les Houches lifts `season.to` 4 Apr except Prarion gondola, Ecole chair, Tourchet. Montenvers note names Planards and Grépon.
- Poya 1/2 not linked (no stop); Mer de Glace gondola is an island now that the James Bond Track is gone: both in NOTES Gaps.
- 5 PNGs in `docs/areas-west/screens/chamonix/`, including a real Advanced Plus brief (FR-03 bulletin of 7 Dec 2026 through the dev fixture loader).
- `git rm` of the CMB live sample.
- Tests: `tests/areas/validate_check.py` all 18 areas pass; polygon check all inside FR-03; skiday lap PASS; `catalogue.test.mjs` needs the throwaway Postgres (same known failure, not run).
- Round 3b (Lead): Pas du Chèvre, Combe des Améthystes, La Face and Couloir de Poubelle removed the same way (`OFFPISTE_NAMES`); Pierre à Ric kept. Final counts: **257 run pieces, 127 run names, 61 lifts, 53 of 61 reachable from the hub and back**, 23 huts, 22 spots, 23 bus + 5 walk links. Polygon check all inside FR-03, lap check PASS, validate_check passes, screenshots re-shot.
- **Known gaps:** Poya 1/2 (Vallorcine beginner lifts: no stop to link to) and the Mer de Glace gondola (island both ways since the James Bond Track went); also L'Aiguillette, TK du Mont-Blanc, Schuss des Dames, TPH de Bellevue top and TK des Grands Bois at blue level.
