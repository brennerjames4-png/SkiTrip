# Skicircus Saalbach Hinterglemm Leogang Fieberbrunn: research notes

Slug `skicircus-saalbach`. Session 3, 3 Dec 2026, chosen as top pick #1 in `scouting-report.md`. Files follow the field lists in section 2 of the plan, using the finished Sella Ronda pack as the shape, because the Livigno example was not available. **Rename fields to match `example-livigno/research/` before building.**

## Sources
| What | URL | Access |
|---|---|---|
| Lift list (code, name, type, status), run codes + difficulty | https://www.saalbach.com/en/live-info/lifts-and-pistes | WebFetch and built-in browser both work. Server-rendered HTML. |
| Lift hours, lengths, height differences, season | https://www.saalbach.com/en/winter/ski-resort/operating-hours ; https://www.fieberbrunn.com/en/winter/ski-area/operating-hours ; https://www.saalbach.com/en/winter/ski-resort/current-lift-operation | WebFetch |
| Circuits (lifts and runs in order) | https://www.saalbach.com/en/winter/ski-resort/ski-circuits | WebFetch |
| Huts (list, phones, sites, coordinates) | https://www.saalbach.com/en/service/gastronomy/winter-huts (embedded map data); fieberbrunn.com ski huts; kitzbueheler-alpen.com geo tags; saalfelden-leogang.com A–Z data-lat/long | Browser and WebFetch |
| Piste map 2026/27 (hut icon count) | https://www.saalbach.com/en/download__9564856 (JPG, 8897×6619) | Viewed once in the built-in browser to count hut icons. Note: saalbach.com robots.txt disallows `/*download__` for crawlers. Nothing was copied, and no script should fetch it. |
| Town spots | https://www.saalbach.com/en/service/gastronomy (mapData), fieberbrunn.com, saalfelden-leogang.com A–Z | Browser. leogang.com refuses automated reads. |
| Altitudes, seats, ride times | skiresort.com lift pages (**aggregator**, marked per lift in `*_source`) | saalbach.com does not publish them. |
| Buses | Postbus/Salzburg Verkehr, fieberbrunn.com, saalfelden-leogang.com, VVT | The saalbach.com bus PDFs sit under robots-disallowed `/download__` and were not read. |
| OpenStreetMap / Overpass | n/a | Not used (team policy). OSM checks are left to the main team. |

## Decisions
- **Scope:** the Skicircus pass area: Saalbach, Hinterglemm, Leogang, Fieberbrunn, plus Viehhofen (practice lift I6 and the run down to it). There are 70 lifts, matching the official count.
- **Later adds:** Zell am See–Schmittenhöhe and Kaprun–Kitzsteinhorn (Ski ALPIN CARD, a separate pass), and the zellamseeXpress gondola from Viehhofen (on the Alpin Card side, in the Intermaps data but not on the saalbach.com list). The Saalbach X-Press project is in `planned_not_built`.
- **Keys:** lifts use the official code (A1…L13, D1b). Runs use the official code (161a, 212b…). **All 138 run codes are unique across the whole area**, so the pipeline can match runs by code area-wide (`numberedAreas` lists every sub_area).
- **Sub-areas:** saalbach.com groups lifts by zone letter, not by village. Zone → village: A Schattberg (Saalbach/Hinterglemm split by lift), B/C/D Hinterglemm, E/F Fieberbrunn, G/H/I Saalbach, L Leogang. This is official for B, A7, H5, I1, I2, I4 and L, and inferred elsewhere (58 lifts `confirm`). The Lead moved the zone-I huts from Viehhofen to Saalbach to match the lifts. Runs get their sub_area from code blocks that follow the zones (see the `sub_area_basis` on each run). The Schattberg (zone A) runs keep sub_area null.
- **Season:** 27 Nov 2026 – 4 Apr 2027 (saalbach.com). Main lifts and connecting runs open on 4 Dec. Fieberbrunn opens fully on 4 Dec. Leogang ski opening is 28 Nov.
- **Hours:** core 08:30–16:15, per lift in `lifts_official.json`. From mid-January 11 lifts start at 08:00. From 13 Mar the Fieberbrunn F1, F2 and F8 start at 08:00. There are evening sessions on A9, D1 and L12.
- **New 2026/27:** D1/D1b Reiterkogel 10-seat gondola (2,111 m, 669 m height difference).
- **Live data:** read only the saalbach.com HTML list (codes plus open/closed). Do not poll the Intermaps JSON feed: robots disallows it, so no sample is shipped. Terms verdict **unclear**, so suggest once a day until the main team decides.
- **Robots-disallowed paths were not fetched by scripts.** The piste map was looked at once, as a visitor would, for the hut icon count only.

## Conflicts (flagged in the files)
- Hours differ between saalbach.com and fieberbrunn.com for B3, E2, F3, F8 and L6, and the D1 night tobogganing start (16:45 vs 16:15). saalbach.com is kept.
- Lift lengths differ by 4–150 m on 12 lifts. The split of D1/D1b length is unpublished. The aggregator gives the same base altitude for E5 and E6.
- Counts on saalbach.com: 13/70 = Skicircus lifts. 26/120 = the Alpin Card total. The 26/241 slope counter is unexplained, so don't use it. Intermaps has 73 lifts and 159 slopes against saalbach.com's 70 and 157.
- L7 is "Sportbahn 6er" on the circuits page and "Asitzkogelbahn 8er" on the live list.
- Schneekristall (validation run) drop is 920 m (SalzburgerLand) or 910 m (press sheet).
- "The Challenge" lasts about 7 h on the circuits page and about 6 h on its own page.
- There is **no ski bus between Saalbach/Hinterglemm and Leogang or Fieberbrunn** (fieberbrunn.com). This is a real last-lift risk, recorded in `transport.json` `village_links` with the closing times of the link lifts.

## Results
| File | Count | Main gaps |
|---|---|---|
| `lifts_official.json` | 70 (Saalbach 21, Hinterglemm 21, Fieberbrunn 14, Leogang 13, Viehhofen 1) | Altitudes 64/70 and ride times 68/70, both from the aggregator. No link last-ride times are published. 58 sub_areas inferred. |
| `runs_official.json` | 138 runs (78 blue, 49 red, 11 black) + 19 ski routes | **No run names, lengths or drops are published as text.** sub_area comes from code blocks (21 Schattberg runs null). Only 1 complete validation run (Schneekristall), 1 partial, 1 placeholder. |
| `huts.json` | 73 (70 on the map + 3 base-of-slope après bars) | **70 hut icons counted by eye** (±2). Coordinates 65/73 from official map data. Elevations are sparse (about 14). Real hours for 21 huts; the rest are only in the huts PDF, which robots.txt disallows. |
| `spots.json` | 51 (Saalbach 16, Hinterglemm 14, Fieberbrunn 13, Leogang 8) | Coordinates 51/51 from official map data (4 Fieberbrunn venues sit outside the village and carry a `location_note`). Hours for 18/30 Saalbach/Hinterglemm spots and all of Fieberbrunn; none for Leogang. The Leogang list is not exhaustive. |
| `transport.json` | 13 lines, 34 `lift_access`, 9 village links | **No stop coordinates and no `walk_m`** (unpublished). The 2026/27 Glemmtal ski bus plan sits under a robots-disallowed PDF, so the stop list is from the 2024/25 Postbus PDF. The 680 bus timetable read is from 14 Dec 2025. |
| `live_and_transport.md`, `terms.md`, `live_sample_lifts.html`, `live_sample_slopes.html` | HTML list `div#lifte` / `div#pisten`, rows `div.info-row.state-open/close`, keyed by code | Terms unclear. There is no per-lift backup for Fieberbrunn. |
| `area_info.json` | 5 seasons, 5 towns, stats 270 km (140 blue / 112 red / 18 black), 70 lifts | Towns and the weather point use GeoNames coordinates (gap-filler, confirm). |
| `day_planner.json` | 4 beginner zones, 5 official circuits, 7 famous runs, 3 lunch tips, 2 freeride zones, avalanche bulletins (Salzburg, Tyrol) | No official last-link times (derived from lift closing times and marked as derived). start_by is derived. No Fieberbrunn beginner area. sun_tips empty. Wildseeloderhaus was removed from the lunch tips because it is off the lift system. |
| `build_hints.json` | liftAreas, numberedAreas (all), 5 village boxes, 5 towns, bbox, origin, tz Europe/Vienna, difficulty `at`, defaults | Village boxes are computed from the village centre plus spot coordinates, padded 600 m: replace them with OSM extents. `walk_run` is null until a run code is read for Schneekristall. |

## Open items for the main team / Session 6
1. Read run names (and the Schattberg runs' village) off the piste map. Fill lengths and drops from OSM geometry.
2. Stop coordinates and `walk_m` from OSM. The 2026/27 Glemmtal ski bus plan (ask the tourism office, or read it by hand).
3. Spot-check 5 huts against OSM. Coordinates for 8 huts. Check the bus 8302 last departures by hand (two reads of the PDF differ).
4. Confirm the live-page fetch from a server (the proxy blocked a plain GET from here) and decide the read frequency.
5. Two more validation runs with official length and drop.

## Checklist (section 2)
- [x] Every official lift and run is in the files, each with a source (70 lifts, 138 runs + 19 ski routes; run names missing)
- [x] Every hut icon on the official 2026/27 piste map is in huts.json (70 icons counted, 70 on-map entries)
- [~] Every village in scope has spots and a village box (Viehhofen has a box but no spots, as nothing is listed officially)
- [x] Season dates per sub-area, conflicts settled or flagged
- [x] Live source found, sampled and terms checked
- [~] Transport between all lift bases covered: lines and village links yes; stop coordinates and walk distances missing (OSM step)
- [x] Every time-sensitive fact has `checked`; every fact has a URL; guesses are marked `confirm: true`
- [~] Coordinates from official sites or null, never invented (village centres and the weather point are GeoNames, labelled). Spot-checking 5 huts against OSM is left to the main team.
- [x] JSON parses (all files, 3 Dec 2026)
- Verifier (fresh agent, 3 Dec 2026): 70 facts checked, 64 confirmed, 5 wrong, 1 unreachable. Full table in `VERIFY.md`.
- Fixed after verification: hours for 18 Saalbach/Hinterglemm spots and 8 huts (Goaßstall and 7 others); coordinates for 11 Fieberbrunn spots; the transport winter-start note (last day 3 Dec, not "yesterday"); `source`/`checked` added to every village link; the "partial ski operation" attribution in area_info (Fieberbrunn page only); two transport notes that quoted Intermaps-feed altitudes now point to lifts_official.json; bus 8302 flagged `confirm`; village boxes and bbox recomputed.
