# Mayrhofen: builder handback (card F, round 2, 7 Dec 2026)

Round 2 (verifier defects D1-D8, VERIFY.md untouched). Everything local. `db/api/index.mjs` reverted to the release version (commit a5c178c): the three sync tests (avalanche copy, trip API copy, wxpoint copy) fail until the Lead re-runs `node db/sync_wx.mjs && node db/sync_conditions.mjs` after merging; no area data changed that the syncs read (weather points, avalanche ids unchanged). Tests: 185, 177 pass, 7 fail = the same 4 pg failures + those 3 sync tests.

| D | Result |
|---|---|
| D1 Knorren 33 | **Fixed.** `osm_ids` on the research rows (patches nameRuns could not split two rows with one name and number): red 33 = three intermediate ways (1.7 km), black 33b = the advanced way 29191124 (0.6 km). Lengths do not fit (OSM about 2.3 km on ref 33, official 700 + 700 m): both rows `confirm` with `length`, cards say "about". The model and the app key runs by name + number, so both rows share one measured length (shared-code limit, request 4 below). |
| D2 run lengths | **Table in NOTES.md** (run, official, measured, cause): 1 of 24 compared runs within 5%, 23 outside. Cause for nearly all: OSM names only part of each run (no unnamed way is the only continuation of a run end, checked on the 63 unnamed ways, 12 km in all), so no line was invented. Fixed: Albert's Penken Tour takes all five Kraxler ways (was 2). Familienabfahrt: main chain of its ten ways is 2054 m (+3%), the model's +19% comes from three side spurs, so the official 2000 m stays on the card. Harakiri: operator page says "2 km run with a 400 m steep section", list 1200 m, drawn 1172 m: not settled, `confirm`. All 22 other runs over 5%: `confirm` with `length`, the official figure is dropped and the card says "about <measured>" (`checks/run_lengths.py --flag --write`). |
| D3 hours | **Done.** Eggalm, Rastkogelbahn, Finkenberger Almbahn 1 and 2: `confirm`, card note "Hours not published ...". |
| D4 Kombibahn | **Fixed.** The 16:30 line on the operator page is the SUMMER timetable (15 May-10 Oct 2027); last ascent removed from winter, closing 16:00 (general rule) stays `confirm`. |
| D5 buses | **Done** where the timetable allows: `tAB`/`tBA` on all 3 bus links (build.py `direction_times`), `t` = longer direction. Penken to Ahorn: no printed return time (null). The app reads only `t`. |
| D6 Kinderland Horberg | **Noted, not changed.** Drawn 162 m (OSM way 1057114985) vs 107 m rope tow or 85 m carpet; card note says which figures exist; pairing stays `confirm`. |
| D7 Ahorn TalAbfahrt 5 | **Checked, kept black.** OSM piste:difficulty advanced and the research's map reading black; only an aggregator says red. `confirm` stays. |
| D8 camera | **Fixed.** tx -1700, rPhone 48000: both ends inside the phone screen, looked at (`docs/five-more-areas/screens/mayrhofen/phone-overview.png`), desktop checked. |

Counts after round 2: runs 54 of 56 official matched (294 pieces; only Rennstrecke Sun-Jet and Ahorn Skiweg are not in OSM), lifts 43 of 45 non-carpet drawn, huts 33, spots 32 (9 Q5), bus links 3 (each with tAB/tBA), walk links 3; routing 88 of 88; `skiday_lap` PASS.

Shared-code requests (new): 5. The app reads only `t` on bus links; reading `tAB`/`tBA` (a to b, b to a) would route each way with its own bus time (same request as Zermatt). 4 (still open): the run model and `runLenInfo` key runs by name and number; a run key that includes colour or the research `key` would split Knorren 33 / 33b and Albert's Penken Tour / Gschoessalm lengths.
Owner questions: unchanged (Q3, Q5), plus: which Penken-side run is red and which blue for the two rows numbered 25 (OSM: Kraxler tour intermediate, Gschoessalm easy; the map reading says the reverse).

---
# Round 1 (kept for the record)


Slug `mayrhofen`, branch `area/mayrhofen`, hidden, nothing pushed, applied or deployed. About 75 tool calls used (over the 60 budget: the OSM name mismatch and the screenshot harness took several rounds).

## Built (committed)
- region.json (hidden, showUnconfirmed, 2 areas, 9+2 subAreas, 10 weather points best_match, Euregio AT-07-15/16/23-01, 3 booking towns with level split, camera, no `live`), build.json, patches.json (2 nameRuns), `build.py` (Moslbahn CHAIN, EXTRA_WALKS, full-planet Overpass only), `prep_research.py`, all pipeline output files, `run_facts.json` (294 runs, GLO-30 approximate), `slope.json`, `db/seed_mayrhofen.sql` (70 places, not applied), `checks/skiday_lap.mjs` (PASS), `checks/route_check.py`, NOTES.md, fixture `tests/conditions/fixtures/mayrhofen-calm.json` (real 7 Dec Euregio bulletin), 3 PNGs in `docs/five-more-areas/screens/mayrhofen/`.
- Counts: runs 53 of 56 official matched (294 pieces); lifts 43 of 45 non-carpet drawn (61 official, 16 carpets skipped); huts 33; spots 32 (23 + 9 Q5); bus links 3, walk links 3 (1 Penken-Ahorn, 2 EXTRA_WALKS); 3,385 OSM buildings; 5 town labels.
- Routing (page router, `checks/route_check.py --lifts`): Penken <-> Ahorn both ways (43 / 30 min); Mayrhofen <-> every lift both ways, 88 of 88 found.
- Tests: `node --test` over `tests/**/*.test.mjs` (use `find tests -name '*.test.mjs'`): 185 tests, 180 pass, the same 4 pg failures, 1 skipped. `assemble.py` accepts the area (no live warning).
- Separate commit: `db/api/index.mjs` from `node db/sync_wx.mjs` + `sync_conditions.mjs` (will conflict with the other areas' syncs: drop it and re-run the syncs after merging).

## Decisions to check
- Ahorn avalanche id is **AT-07-23-01**, not -02 (point-in-polygon of all six Ahorn lift stations, EAWS micro-regions).
- Judgement pairings (all `confirm`): OSM "Penken KarlKraxler Tour" = "Albert's Penken Tour"; Kinderland Horberg = OSM "Uebungsland Horberg"; Uebungsland Laemmerbichl = unnamed OSM rope tow; the two Uebungsland Penken drags paired arbitrarily.
- Lift hours: research said "08:00-16:00 general, days before 25 Dec not listed"; its own area_info shows the operator line 8:30 until 24 Dec: used (still confirm).

## Not done / open
- Screenshots: overview, run card, hut card, Day Planner (a made plan), Advanced Plus brief done and looked at; not exercised: route/walk/follow shots, iOS/offline, "No blacks"/"Easiest", My places, plans, pins. Weather chip only as "unavailable" (harness blocks the call).
- Run lengths: OSM names only part of many runs (Gerent 3375 of 4800 m, Gschoessalm 1123 of 3300 m); red Knorren 33 not matched (same name and number as black 33b); Rennstrecke Sun-Jet, Ahorn Skiweg not in OSM. Finkenberg/Rastkogel/Eggalm runs are named "Rastkogel run 63" etc. (no official names).
- Lifts: Uebungsland Moesl (drag) and Minilift/Zubringer 150er not drawn (no matching OSM line).
- Camera judged from two phone shots (rPhone 48000): the Tux end is near the left edge; check on a real phone size at the Check.
- Buses: 2025/26 sheet only; Red Line 4104, Tux-Finkenberg shuttle, Moslbahn stop, lines A/B/E/F per-stop times unpublished (no links).
- No village boxes for Vorderlanersbach/Lanersbach.

## Shared-code requests
1. `node --test tests/**/*.test.mjs` does not expand in zsh: BASELINE.md should say `node --test $(find tests -name '*.test.mjs')`.
2. `places.links` only links lifts named in `lift_access` and crashes on a `lift_access` row with `stop: null` (it logged "no such lift" first, but a drawn lift with a null stop would raise). Moved such rows to `lift_access_unpublished` in research.
3. `pistes.build_lifts`: join OSM ways of a two-section lift by `osm_id` list (Moslbahn I + II; area-local CHAIN again, as Ischgl).
4. `nameRuns` cannot split two official rows with one name and number (Knorren 33 / 33b).

## Owner questions
- Q3 (no live status) and Q5 (Tux-side spots: 9 flagged `q5`, removal steps in NOTES.md) stand as planned.
- Operator facts only the operator can settle: per-lift hours and dates (~50 lifts), 2026/27 ski bus sheet, Red Line 4104 stops.
