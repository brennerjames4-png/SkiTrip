# VERIFY: Skicircus Saalbach pack (verifier V, 3 Dec 2026)

**Summary: 70 facts checked (10 per file, 7 files, seed 3) | 64 confirmed | 5 wrong | 0 not stated | 1 unreachable.** All 8 JSON files parse (`python3 -I`: area_info, day_planner, huts, lifts_official, runs_official, spots, transport, build_hints). No pack file was edited. Beyond the 70 I ran bulk comparisons (all 70 lifts, all 157 run codes/colours, the hut map data) and found more problems (section "Additional findings").

## How I checked
- Picks: `random.Random(3)`; entries without `confirm` shuffled first, then confirm entries. Transport used the seed-3 shuffle order literally. A "fact" is the field(s) named in the table. The entry verdict is the worst result of the fields checked.
- Sources: saalbach.com pages were read with WebFetch **and** in my own built-in-browser tab (DOM, `mapData` arrays, `data-lat` attributes), because WebFetch returns model summaries and missed values twice (B3 coordinates; hut hours). "Confirmed" means the source page states the same value.
- Aggregator values (altitudes, ride_min, seats) were checked against the skiresort.com lift page cited in the entry.
- **Skipped (robots-disallowed):** every saalbach.com `/download__` URL (the piste map JPG, the "Mountain Huts Opening Hours" PDF, the ski bus PDFs) and `winter.intermaps.com/*/data`. So hut hours that exist only in that PDF, the hut-icon count of the piste map (70, by eye) and the three Fieberbrunn/Tirol S leaflets could not be checked. I did not fetch any of them.
- Not read: OSM (team policy).

## Per-file facts

### lifts_official.json
| # | Entry | Field | Value in pack | Source | Verdict |
|---|---|---|---|---|---|
| 1 | B1 12er KOGEL I | closes; base_m | 16:15; 1060 | saalbach.com/en/winter/ski-resort/operating-hours; skiresort.com l103293 | confirmed |
| 2 | L1 Asitzbahn I | opens; ride_min | 08:00; 5.33 | operating-hours; skiresort l92610 (5 min 20 s) | confirmed |
| 3 | L6 Muldenbahn | length_m; closes | 578; 16:00 | operating-hours | confirmed |
| 4 | A7 Oberschwarzach | length_m; ride_min | 189; 1.67 | operating-hours; skiresort l92575 (1:40) | confirmed |
| 5 | I4 Polten 8er | top_m; closes | 1895; 16:15 | skiresort l99783; operating-hours | confirmed |
| 6 | L7 Asitzkogel 8er | seats; closes | 8; 16:00 | operating-hours (name "8-seater") | confirmed |
| 7 | I1 Schönleitenbahn I | opens; derived length | 08:30; 1617 (2767 - 1150) | operating-hours (I1+I2 2767, I2 1150) | confirmed |
| 8 | I2 Schönleitenbahn II | base_m, top_m, alt diff | 1492; 1911; 419 | skiresort l103291; operating-hours | confirmed |
| 9 | B2 12er KOGEL II | ride_min; early start 08:00 from mid-January | 2.83; yes | skiresort l103294 (2:50); operating-hours footnote | confirmed |
| 10 | L2 Asitzbahn II | top_m; length_m | 1763; 1914 | skiresort l92611; operating-hours | confirmed |

### runs_official.json
Run codes, colours and sub_area on saalbach.com are not published as text. Colour comes from the CSS class on the live list (`text-state-easy/medium/difficult`), which I read from the DOM of `/en/live-info/lifts-and-pistes`. Mapping easy = blue, medium = red, difficult = black.

| # | Entry | Field | Value | Source | Verdict |
|---|---|---|---|---|---|
| 1 | 161a | colour | red | live list (medium) | confirmed |
| 2 | 108 | colour | blue | live list (easy) | confirmed |
| 3 | 125d | ski route | ski route | live list (ski-route group) | confirmed |
| 4 | 86a | colour | blue | live list | confirmed |
| 5 | 156 | colour | blue | live list | confirmed |
| 6 | 165 | colour | blue | live list | confirmed |
| 7 | 110a | colour | red | live list | confirmed |
| 8 | 11 | colour | blue | live list | confirmed |
| 9 | 202 | colour | black | live list (difficult) | confirmed |
| 10 | 13 | colour | blue | live list | confirmed |

Bulk: all 138 run codes and colours match the live list (0 mismatches; 78 blue / 49 red / 11 black), and the 19 ski routes match. Extra: validation run Schneekristall (3.6 km, 1980 m to 1060 m, 920 m drop, 72 %) confirmed on salzburgerland.com/de/magazin/weltcup-saalbach-hinterglemm-von-a-z.

### huts.json
| # | Entry | Field | Value | Source | Verdict |
|---|---|---|---|---|---|
| 1 | SonnAlm | phone; lon | +43 650 8141655; 12.601263 | saalbach.com/en/service/infrastructure/sonnalm_a_1398; winter-huts `mapData` | confirmed |
| 2 | Der Schwarzacher | phone; lat | +43 6541 6633; 47.377195 | winter-huts `mapData` popup | confirmed |
| 3 | Westernstadl | phone; hours | +43 664 3039969; default text | westernstadl_a_2007 (hours only in the disallowed PDF) | confirmed (phone); hours not checkable |
| 4 | Goaßstall | website; hours | goasstall.com; "Opens with the lifts; call ahead" | goassstall_a_1564 | **wrong** (hours): the page prints hours, see list below |
| 5 | AlpenOase Sonnhof | phone; near | +43 6541 6295; C1 / C3 area | alpenoase-sonnhof_a_1240 | confirmed (phone). Page says the closest lift is the Hochalm valley station, about 25 min away; "near the C top" is map reading, not checkable |
| 6 | Enzianhütte | lon; phone; hours | 12.552472; +43 5354 56185; hot food Sun-Thu 10-18, Fri-Sat 10:30-20 | kitzbueheler-alpen.com/en/pital/infra/a-z/enzianhuette.html | confirmed |
| 7 | B3 café.bar.après-ski | lat/lon; hours; near | 47.4393198, 12.7186023; default; L1 valley station | saalfelden-leogang.com/.../b3-cafe.bar.apres-ski_az_34167 (`data-lat` in DOM; page prints no hours) | confirmed |
| 8 | Mountainlovers Berghotel Seidl Alm | lat/lon; phone | 47.4029699, 12.6958545; +43 6541 722971 | winter-huts `mapData`; mountainlovers-berghotel-seidl-alm_a_1450 | confirmed |
| 9 | Jauseralm | phone; near | +43 676 5501167; I1 valley area | jauseralm_a_1315 | confirmed (phone). Page gives no lift hint: `near` rests on the map |
| 10 | Ellmaualm | lat; ele_m; near | 47.378358; 1506; B5 base | ellmaualm_a_1246; `mapData` | confirmed |

Extra (3): Pulvermacher Almhütte (1080 m, 19 Dec 2026-29 Mar 2027 daily 10-16, Wed from 9), Wildalpgatterl (4 Dec-4 Apr daily 10-17), Ferchlstadl (hours by date range) all confirmed on kitzbueheler-alpen.com a-z pages. All 44 hut names on the winter-huts `mapData` are present in huts.json; the coordinates of the 11 huts I compared against that map data all match.

### spots.json
| # | Entry | Field | Value | Source | Verdict |
|---|---|---|---|---|---|
| 1 | UPSIDEDOWN Restaurant & Bar | hours; lat/lon | 10:30-00:00, kitchen 12-16 and 18-21; 47.4681387, 12.5469286 | fieberbrunn.com page; kitzbueheler-alpen.com/en/pital/infra/a-z/upsidedown-restaurant-bar.html (`geo.position`) | confirmed |
| 2 | Biwak by D&D | lon; hours | 12.5509357; "rest day per notice" | kitzbueheler-alpen.com biwak-by-dd.html (`geo.position`); fieberbrunn.com | confirmed |
| 3 | Bar Freiraum (Hotel Puradies) | lat; phone | 47.4381426; +43 6583 8275 | saalfelden-leogang.com/.../bar-freiraum-in-the-hotel-puradies_az_11808444 (`data-lat`, tel) | confirmed |
| 4 | Restaurant Auwirt | phone; website | +43 5354 56278; gasthausauwirt.at | fieberbrunn.com/.../Restaurant-Auwirt_isd_55484 | confirmed |
| 5 | eva,Alm | lon; website; hours | 12.6369621; evahotels.com/de/alm; hours null, "not published" | saalbach.com/en/service/infrastructure/eva-alm_a_1183 | **wrong** (hours): page says "Daily from 11 am to midnight; hot food 11 am to 9:30 pm" |
| 6 | Lions Lounge | lat; phone | 47.4389478; +43 6583 7428 | saalfelden-leogang.com/.../lions-lounge_az_32809 | confirmed |
| 7 | THE VIEW BAR | lat; hours | 47.37903485; hours null, "not published" | the-view-bar_a_359574 | **wrong** (hours): page says "all day until 24:00 hrs". Kind `après` vs page tags Nightlife/Bar/Cocktails (minor) |
| 8 | Gasthof Obermair | hours; website | 11:30-22:00 (19 Dec-28 Mar), kitchen 11:30-13:45 and 17:00-20:45 | fieberbrunn.com/.../Gasthof-Obermair_isd_55192 | confirmed (phone +43 5354 56249 is on the page but is null in the pack) |
| 9 | Aprés Ski Schwips | phone; hours | +43 664 4272006; hours null | apres-ski-schwips_a_1328 | **wrong** (hours): page says "Aprés Ski Bar & patio daily from 12:00-24:00" |
| 10 | s'Wirtshaus Saalbacher Hof | lat; hours | 47.3915868; null | s-wirtshaus-saalbacher-hof_a_1263 (page: "Open daily according to the notice board", no times) | confirmed |

### transport.json
| # | Entry | Field | Value | Source | Verdict |
|---|---|---|---|---|---|
| 1 | lift_access D1 | nearest_stop | null (no stop named) | saalbach.com/en/service/info/skibus (page lists no stops) | confirmed (absence) |
| 2 | lift_access E6 TirolS II | nearest_stop | null | same | confirmed (absence) |
| 3 | fb-hochfilzen-tirols | season/first/last | null; leaflets listed | same page lists the 3 leaflets; PDFs are `/download__` | unreachable (robots-disallowed, skipped) |
| 4 | lift_access A7 | nearest_stop | null | same | confirmed (absence) |
| 5 | vh-12er-winterstart | season | 27.11-03.12.2026, "ended yesterday" | saalbach.com skibus page PDF title "27.11.26-03.12.26" | **wrong**: 3 Dec 2026 is the last day, so it runs today, it did not end yesterday |
| 6 | lift_access A1 | nearest_stop | Saalbach Schattberg X-Press (line 680) | salzburg-verkehr.at/wp-content/uploads/2025/11/96-680-j26-10.pdf lists the stop | confirmed (the cited saalbach.com skibus page has no stop list; cite the 680 PDF) |
| 7 | lift_access A10 | nearest_stop | null | skibus page | confirmed (absence) |
| 8 | lift_access F4 | nearest_stop | null | skibus page | confirmed (absence) |
| 9 | vvt-8301 | season | 19.12.2026-29.03.2027 | kitzbueheler-alpen.com/de/pillerseetal/service/fahrplaene-regiobus.html | confirmed |
| 10 | fb-leogang-skibus | first/last, trips, season | 08:16 / 08:50, 16:40 / 17:15; 7 trips; daily 18.12.2026-04.04.2027 plus 4-8 and 11-13 Dec | kitzbueheler-alpen.com/media/skibus-fb-leogang-winter-26-27.pdf | confirmed |

Extra (7): vh-schoenleiten frequency, season, free (viehhofen.at/en/winter/skiing/skibus) confirmed; sb-skibus-glemmtal "every 20 or 30 min 08:30-17:00", free (saalbach.com skibus) confirmed; vh-mitterlengau season 04.12-18.12.2026 and 30.03-04.04.2027 confirmed; leo-skibus and leo-saalfelden-skibus seasons (saalfelden-leogang.com/Ski-bus-en) confirmed; pb-680 first/last 06:00, 19:55 (Hinterglemm), 06:10, 20:06 (Zell am See), Sunday 06:48/06:55 confirmed on the Salzburg Verkehr PDF (that PDF is valid from 14.12.2025 and does not say "year-round"; the 2026/27 edition was not read, as the pack already states); **vvt-8302 last departures wrong or at least conflicting** (see below).

### area_info.json
| # | Entry | Field | Value | Source | Verdict |
|---|---|---|---|---|---|
| 1 | seasons[0] Saalbach | main_lifts_open | 2026-12-04 | saalbach.com/en/winter/ski-resort/current-lift-operation | confirmed |
| 2 | seasons[2] Leogang | open/close; "ski opening 28 Nov" | 27 Nov 2026-4 Apr 2027 | saalfelden-leogang.com/en/region-experience/ski-and-snowboard | confirmed |
| 3 | seasons[1] Hinterglemm | open/close | 27 Nov-4 Apr | operating-hours | confirmed |
| 4 | stats | km_total; by colour; lifts | 270; 140/112/18; 70 | saalbach.com/en/winter/ski-resort | confirmed |
| 5 | stats.ski_alpin_card | km; lifts | 408; 121 | saalfelden-leogang.com ski-and-snowboard | confirmed |
| 6 | default_lift_hours | closes | 16:15 | operating-hours (majority 16:15) | confirmed |
| 7 | by_date_range[3] | F1+F2, F8 start 08:00 from 13 Mar 2027 | | fieberbrunn.com/en/winter/ski-area/operating-hours | confirmed |
| 8 | towns[0] Saalbach | lat, lon, elev | 47.3914, 12.6364, 1003 | geonames.org search (N 47°23′29″ E 12°38′11″, 1003 m) | confirmed |
| 9 | towns[3] Fieberbrunn | lat, lon, elev | 47.4764, 12.5433, 777 | geonames.org (N 47°28′35″ E 12°32′36″, 777 m) | confirmed |
| 10 | weather_point Schattberg West | lat, lon, elev | 47.3653, 12.6228, 2096 | geonames.org (N 47°21′55″ E 12°37′22″, 2096 m); salzburgerland.com (2,096 m) | confirmed |

Extra: Hinterglemm town point (47°22′37″ E 12°35′45″, 1063 m) confirmed. **Minor wrong in the Saalbach season note:** it says "the ski-resort and Fieberbrunn pages call 27 Nov a 'partial ski operation'". The Fieberbrunn page does ("Partial ski operation from Friday, 27.11.2026 in Saalbach Hinterglemm & Leogang"); the saalbach.com ski-resort page does not contain that wording (I searched its DOM text).

### day_planner.json
| # | Entry | Field | Value | Source | Verdict |
|---|---|---|---|---|---|
| 1 | Saalbach Circuit | km, hours, altitude, lifts, runs | 19 km, 2 h, 3600 m; A1+A2, A5, I1+I2, I3, H5, H4 | saalbach.com/en/winter/ski-resort/ski-circuits | confirmed |
| 2 | Hinterglemm Circuit | km, hours, altitude, lifts | 25 km, 2.5 h, 6500 m; 12 lift steps; intro conflict (30 km / 3.5 h) recorded | ski-circuits | confirmed |
| 3 | Leogang Circuit | km, hours, altitude, lifts | 26 km, 2.5 h, 4300 m; L1+L2, L5, L7, I3, A1+A2, I1+I2, I4, L6 | ski-circuits | confirmed |
| 4 | Tyrol Circuit | km, level, lifts | 22 km, red (72 % red); 13 lifts | ski-circuits | confirmed |
| 5 | The Challenge | km, altitude, hours, start | 65 km, 12,400 m, about 7 h, 08:30 | ski-circuits | confirmed |
| 6 | Westgipfelhütte | phone; claim; book_ahead null | +43 6541 7679; highest ski hut; no booking info | saalbach.com/en/service/infrastructure/westgipfelhutte_a_1349 | confirmed |
| 7 | Wildenkarhütte | phone; access | +43 6541 7653; via Schönleiten lift | saalbach.com/en/winter/apres-ski/wildenkarhutte_a_2393 | confirmed |
| 8 | Seidl Alm | location claim | top of Schönleitenbahn, highest mountain hotel in the Pinzgau | saalbach.com/en/service/infrastructure/berghotel-seidl-alm_a_1449 | confirmed |
| 9 | freeride avalanche_bulletin | name, url | Lawinenwarndienst Salzburg, https://lawine.salzburg.at/en/; LO.LA local report | saalbach.com/en/winter/freeride/avalanche-reports | confirmed |
| 10 | famous_runs Wildseeloder North Face | start, finish, drop, angle, climb | 2118 m, 1500 m, 610-620 m, up to 70°, ~40 min | saalbach.com/en/winter/freeride/freeride-world-tour | confirmed |

Extra: Schneekristall 3.6 km / 920 m / 72 % confirmed; Reckmoos Nord 122a and the Kohlmais 1991 slalom/GS tip confirmed on the circuits page; Leo's Kids Area lift hours (L13/L10/L11 16:30, L9/L12 16:00) confirmed against the hours table.

## Section 2 checklist
| Item | Result |
|---|---|
| Every official lift and run in the files, each with a source | **PASS for coverage.** 70 lifts = 70 `#lifte` rows; 138 runs + 19 ski routes = the 157 `#pisten` rows, codes and colours identical. **Gap vs spec:** no run name, length_m or drop_m for any run (all null + confirm); only 1 of 3 validation runs complete. D1/D1b lengths are null although the hours table prints D1b 964 m / 241 m. |
| Every hut icon on the 2026/27 piste map in huts.json | **Not verifiable by me** (map is a `/download__` file). 70 icons counted by eye, ±2. Cross-check passes: all 44 huts on the saalbach.com winter-huts map data are in huts.json. `piste_map_hut_count.by_sub_area_on_map` is stale (Saalbach 21 / Viehhofen 7; entries show Saalbach 27 / Viehhofen 1 after the Lead's zone-I move). |
| Every village has spots and a village box | **FAIL (flagged in NOTES).** Viehhofen has a box but no spots. Fieberbrunn 13 spots, 11 without coordinates (see Additional findings). Leogang list not exhaustive. |
| Season dates per sub-area, conflicts settled/flagged | **PASS.** 27 Nov / 4 Dec / 28 Nov conflicts are recorded and match the sources. One wrong attribution (see above). |
| Live source found, sampled, terms checked | **PASS.** robots.txt text in terms.md equals what I read; DOM rows (`#lifte` 70, `#pisten` 157, `span.state-open/close`) match `live_and_transport.md` and the samples. See the Intermaps note below. |
| Transport between all lift bases covered | **PARTIAL (flagged).** 34 of 70 lifts have a `lift_access` row; only 8 of the 34 name a stop; no stop coordinates, no walk_m. Village links cover all valley pairs; they say there is no bus Saalbach/Hinterglemm to Leogang/Fieberbrunn, which matches fieberbrunn.com and saalfelden-leogang.com. |
| Every time-sensitive fact has `checked`; every fact has a URL; guesses carry `confirm: true` | **PARTIAL.** All lifts, runs, huts, spots, lines, lift_access, seasons, towns and day_planner items have a source and `checked`. The 9 `village_links` entries have **no source and no `checked`**. Null-without-confirm: lifts A7 `seats`, huts Goaßstall `phone` (the page lists none, so harmless). |
| Coordinates from OSM or official site, never invented | **PASS.** I re-read 20 huts/spots coordinates against their cited pages (saalbach.com map data, kitzbueheler-alpen.com `geo.position`, saalfelden-leogang.com `data-lat`): all match. Town/weather points match GeoNames and are labelled. OSM spot-check of 5 huts is left to the team (policy). |
| JSON parses | **PASS** (8 of 8). |

## Cross-checks
| Check | Result |
|---|---|
| Lift codes across files | **PASS.** build_hints `liftAreas` = the 70 codes in lifts_official (no extras, none missing), same sub_area for each. transport `lift_access` codes (34) all exist, names/sub_areas agree (only L13 name is shortened). day_planner circuits use only existing lift codes and existing run codes. |
| Huts' `near` lifts exist | **PASS.** Every lift code in `near` exists. 6 huts have no lift code (Hinterhag Alm, Rammern Alm, Lindlingalm, Ossmannalm, Burgeralm, Hecherhütte), described by run or valley instead. |
| Lunch-tip huts exist in huts.json | **PASS** (Westgipfelhütte, Wildenkarhütte, Mountainlovers Berghotel Seidl Alm). |
| Coordinates inside build_hints bbox [47.34632, 12.48532, 47.4864, 12.7713] | **PASS.** 127 points (huts, spots, towns, weather point, origin, village box corners) all inside; every spot lies inside its village box. Note: Gasthof Obermair's real coordinate (47.4908, 12.5240, see below) would lie **outside** the bbox, so the bbox must grow if it is added. |
| Nothing claims a value without a source | See `village_links` above; everything else has a URL. |
| Guesses carry `confirm` | **PASS** for sub_area (58 lifts flagged), run sub_area (flagged), village boxes, towns, weather point. |

## Wrong facts, with the correct value and source
| Where | Pack says | Source says |
|---|---|---|
| huts.json Goaßstall `hours` | "Opens with the lifts; call ahead" | goassstall_a_1564: outdoor bar from 10:30; snow bar 10:30-20:00; lunch restaurant 11:30-15:00; après-ski 15:00-20:00; closing 21:00; closed Mondays (open New Year's Eve). https://www.saalbach.com/en/service/infrastructure/goassstall_a_1564 |
| spots.json eva,Alm `hours` | null; "Hours not published on saalbach.com detail page" | "Opening hours: Daily from 11 am to midnight. Hot food daily 11 am to 9:30 pm." https://www.saalbach.com/en/service/infrastructure/eva-alm_a_1183 |
| spots.json THE VIEW BAR `hours` | null; same "not published" note | "Opening Times: all day until 24:00 hrs". https://www.saalbach.com/en/service/infrastructure/the-view-bar_a_359574 |
| spots.json Aprés Ski Schwips `hours` | null; same note | "Après Ski Bar & patio daily from 12:00-24:00". https://www.saalbach.com/en/service/infrastructure/apres-ski-schwips_a_1328 |
| transport.json vh-12er-winterstart `season` note | "ended yesterday" | PDF title 27.11.26-03.12.26: 3 Dec 2026 is the last day, so it runs today. https://www.saalbach.com/en/service/info/skibus |

## Additional findings (outside the 70)
1. **Same "hours not published" error on many more Saalbach/Hinterglemm spots.** The pack's gap note says Saalbach/Hinterglemm detail pages print no hours; I read the pages and found hours text on at least: Postbar (Wed-Sat 05:00-15:00 as printed, Sun 05:00-13:00), Almbar (mid-Dec to end of March daily from 8 pm), Hexenhäusl (winter daily 3 pm-4 am), Bar Pfiff (winter Tue-Sun from 4 pm), Spitzbub Après-Ski Bar (daily 14:00-02:00), Why Not Table Dancing (winter daily from 9 pm), Burgi's Bar (winter daily from 10 am), Thomsn Central (Mon, Wed-Sun 12:00-23:00, kitchen to 21:30). I scanned 43 pages; the other pages show only the PDF link. Source pattern: `https://www.saalbach.com/en/service/infrastructure/<slug>`.
2. **vvt-8302 last departures conflict.** Pack: Hochfilzen 18:57 / Waidring 19:10 (Mon-Fri), Sat/Sun 18:25 / 18:48. The PDF read (kitzbueheler-alpen.com/media/linie-8302-gueltig-von-19.12.2026-bis-29.03.2027.pdf, valid 19.12.2026-29.03.2027) gave Hochfilzen Bergbahnen latest 18:45 and Waidring Gondelbahn latest 18:57 (Mon-Fri), Sat/Sun 17:58 / 18:26. First departures match (05:53, 06:15). The text is flattened in both readings; a human should check the PDF.
3. **kitzbueheler-alpen.com a-z pages are not "archived (404)".** spots.json says they are, so 11 Fieberbrunn spots have no coordinates. UPSIDEDOWN, Biwak, Enzianhütte, Pulvermacher, Wildalpgatterl, Ferchlstadl and Gasthof Obermair pages all load. Obermair: https://www.kitzbueheler-alpen.com/en/pital/infra/a-z/gasthof-obermair.html gives `geo.position` 47.4908435, 12.5239986 and phone +43 5354 56249, which the pack has as null. The same route probably fills the other 10.
4. **D1b length** is null in the pack ("split unpublished"), but the operating-hours table prints D1b 964 m / 241 m and D1+D1b 1227 m / 428 m (the pack calls these "stale" because the gondola was rebuilt; the rebuilt D1/D1b are 2111 m in total per saalbach.com/en/winter/ski-resort/innovations). Keep null, but cite the table row.
5. **Intermaps `/data` was read.** `raw/live_sample_intermaps_feed.json` says the disallowed path `winter.intermaps.com/.../data` was read in the browser, and transport.json notes use values "from the Intermaps feed" (lift bottom altitudes 1066 m, 1082 m, Steinberg cable car name) while NOTES.md says no sample is shipped and nothing disallowed was fetched. The file is in `raw/` (not shipped) but the values are in shipped notes. The Lead should decide whether to drop them.
6. **Goaßstall** has no hut phone on its page (only the tourist office), so null is right.
7. WebFetch limit: it twice said a page had no coordinates/hours when the DOM did; for any recheck use the browser.


## Fixed after verification (Lead, 3 Dec 2026)
- Spots: hours filled from the saalbach.com pages for 18 of 30 Saalbach/Hinterglemm spots (incl. eva,Alm, THE VIEW BAR, Aprés Ski Schwips); 12 pages print none (null + confirm).
- Huts: Goaßstall hours fixed; 7 more saalbach.com huts given their printed hours.
- Spots: 11 Fieberbrunn coordinates filled from kitzbueheler-alpen.com geo tags; out-of-village venues noted; bbox recomputed (now covers Gasthof Obermair).
- Transport: vh-12er-winterstart season note corrected (last day 3 Dec 2026); vvt-8302 flagged confirm with both readings; values taken from the Intermaps feed removed from two notes; source and checked added to all village_links.
- area_info: "partial ski operation" attributed to the Fieberbrunn page only.
- Still open (accepted gaps, in NOTES.md): run names/lengths/drops; 2 validation runs; stop coordinates and walk_m; Viehhofen spots (none listed officially); 26 lift_access rows without a stop.
