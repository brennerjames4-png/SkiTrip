# SkiWelt Wilder Kaiser - Brixental: notes

Session 4, checked 2026-12-03. Slug `skiwelt`.

## Sources
- Lifts, runs, huts, hours, live state: skiwelt.at's own JSON feed (FacilityApi, typeIDs 1 / 2; huts feed 74 winter entries). Read once on 3 Dec 2026.
- Places (spots): skiwelt.at A-Z place pages, found through its sitemap (243 places crawled in the ten villages, 62 kept).
- Village links: https://skiwelt.at/cz/spojeni.html (read through a summariser).
- Bus: Kitzbüheler Alpen PDFs (Brixen 2026/27 folder, Westendorf 2025/26) and the Going late-season leaflet.
- Marketing totals and season: scouting-report.md in the project.

## Decisions
- Season per sub-area comes from the earliest/latest winter hours range in the feed.
- Feed field `altitude` is the vertical drop, so it is stored as `drop_m`; base and top altitudes are mostly null.
- Live-source terms: unclear, so read once a day (see `research/terms.md`).
- `spots.json` kind (bar / après / restaurant) is inferred from the name only, hours are not copied (they change by date range), and notes are empty.
- No `new_2026_27` flag is set: the feed has none.
- `day_planner.json`: beginner zones = practice or carpet lifts by name/type; "famous runs" = the six longest runs; lunch tips = six summit or panorama huts picked by name. All are marked confirm.

## Conflicts
| Item | Value A | Value B | Used |
|---|---|---|---|
| Lifts | 81 (marketing) | 83 (feed) | both shown; the 2 extras are not identified |
| Run length | 275 km (marketing) | 268.9 km (feed sum) | both shown |
| Huts | 80 (marketing) | 74 (winter list) | both shown |
| Hexenwasser gondola | number 26 (feed) | 40 (other page) | 26 |
| Hochbrixen gondola | 6-seat in feed | 10-seat due 2027 (scouting) | feed value, flagged |

## Gaps
- Bus stop coordinates, Wilder Kaiser bus lines, Westendorf 2026/27 timetable, `transport.json` `lift_access`.
- Village boxes and town elevations (OSM was blocked); the town points in `build_hints.json` are averages of spot positions.
- Hut elevations and nearest lift/run; icon count on the piste map.
- Lift base/top altitudes and ride times (mostly null in the feed).
- Sun/shade tips, freeride zones, booking advice for huts.
- OSM spot-check of 5 huts (main team).
- Source data errors left as they are and flagged: run 80a Harmstätt drop 700 m on 449 m length; Schmiedalm hours note mentions 2026.

## Later adds
KitzSki-Welt-Tour and Kirchberg / Ki-West detail; Kitzbühel side of the Pengelstein link; Hopfgarten kids areas.

## Checklist (plan section 2)
- [x] area_info.json
- [x] lifts_official.json (83)
- [x] runs_official.json (227)
- [x] huts.json (74)
- [x] spots.json (62)
- [~] transport.json (partial, see gaps)
- [x] live_and_transport.md
- [x] terms.md
- [x] live_sample.json
- [~] day_planner.json (facts only, thin)
- [x] build_hints.json
- [x] NOTES.md, STATUS.md
- [x] VERIFY.md
