# VERIFY: skiwelt

2026-12-03. Done inline by the same session that built the pack, not by a fresh agent (no agents were spawned). Treat it as a self-check.

| File | Check | Result |
|---|---|---|
| all `.json` | parse | all valid |
| lifts_official.json | 10 lifts re-read from the live feed (number, name, length, drop, village, state) | 10 / 10 match; total 75,632 m; 9 open; 83 entries |
| lifts_official.json | hours ranges | winter ranges only; summer ranges dropped on purpose, so range counts are lower than the feed's |
| runs_official.json | 10 runs re-read from the live feed | 10 / 10 match; 227 entries; sum 268,894 m |
| spots.json | 5 spots re-read against the place pages' data (name, coordinates, phone) | 5 / 5 match; 62 spots; 2 have no coordinates (flagged) |
| transport.json | Brixen folder re-fetched: Z line dates, first/last times, evening runs, free line | match after two unsupported entries were removed (stop list of the Wörgl line, frequency) |
| area_info.json | unsupported statements removed (highest point, "biggest floodlit area", Dutch/British guests, austria.info end date, weather point) | removed |
| huts.json | count 74 only | not re-read this pass; per-hut fields were checked while building |
| day_planner.json | beginner zones, longest runs, lunch picks | rule-based picks, all marked confirm |
| NOTES / STATUS | checklist | matches the files in the zip |

Open points: village boxes, bus stop coordinates, Wilder Kaiser bus lines, Westendorf 2026/27 timetable, hut elevations, OSM spot-check.
