# Next update: migrations and release steps (Session 5, 4 Dec 2026)

**Nothing here has been applied, deployed or published.** Each step waits for the owner's go-ahead.

## On Neon today (`urcskitrip`, main branch)
001–013 applied (005 = `expert`, still applied), and **014_live_reads** (from origin/main PR #20, applied 2 Dec with the
Les 3 Vallées once-a-day rule; trip API deployment 9).

## New in this update (all re-runnable, all checked on a throwaway local Postgres by `tests/groups` and `tests/areas`)
| File | What it does | Needed before |
|---|---|---|
| `db/migrations/016_plan_item_party_size.sql` (was 014; renumbered because main took 014) | adds `plan_items.party_size` (1–200, lunch/dinner/après only) for the "Booked for 4, group is 6" warnings | the new trip API: **every** `save_item` fails until it exists, because the insert names the column |
| `db/migrations/015_advanced_plus.sql` | swaps the `expert` level for `advanced_plus` in `trip_members.skill`, moving any `expert` rows across once | riders saving Advanced Plus on the server (until then the API saves "advanced" and the phone keeps Advanced Plus) |
| `db/migrations/006_regions_seed.sql` (regenerated) | new content versions for all five areas | the app seeing the new area files from the trip API |
| `db/migrations/009_region_catalogue_seed.sql` (regenerated) | catalogue rows: new versions, files, sizes, `region.json` (avalanche + 10 weather points), the `extra` list (`run_facts.json`, `slope.json`) | same |

The plan (PLAN §8) named "005 rewritten" and "010": 005 was already applied and 010–014 were taken, so the update uses
015 (new, instead of rewriting 005) and 016 (instead of 010).

## Release order (when the owner says go)
1. Snapshot the Neon branch.
2. Apply **016**, then **015** (independent of each other; 016 first because the API depends on it).
3. Apply the regenerated **006** and **009** seeds.
4. Deploy the trip API (`db/api/index.mjs` = main's deployment-9 API + `delete_trip`, `leave_trip`, `weather`, `conditions`,
   `party_size`, `advanced_plus`). Until it is live the weather chip says "Weather unavailable" and the brief has no live
   bulletin (no phone fallback, by design).
5. Push `release/next-update` to GitHub and open the PR into `main`; merging publishes the website (GitHub Pages).
6. iOS: a new app build (TestFlight/phone) when wanted. Every installed app re-downloads each kept area once (new
   `run_facts.json`, `slope.json`, region.json: about 0.6–3 MB per area).
