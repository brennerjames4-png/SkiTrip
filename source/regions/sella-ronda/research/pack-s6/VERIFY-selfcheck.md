> **Status after fixes (3 Dec 2026, Session 2):** fixes 1-6, 8-10, 12 and most of 11 have been applied to the files. Fixes 7 (hut icon count) and 13 (stop coordinates, walk distances, Fassa spot coordinates) are still open and listed in NOTES.md. The tables below show the state *before* the fixes.

# VERIFY: Sella Ronda research pack (verifier V, 3 Dec 2026)

**Summary: 70 facts checked (10 per file, seed 2026, non-confirm entries first) | 66 confirmed | 3 wrong | 1 source unreachable (third-party cross-check only) | 0 not stated.** All 8 JSON files parse (`python3 -I`). No research file was edited.

How I checked
- Picks: `random.Random(2026)`, entries without `confirm` shuffled first, then confirm entries (spots, transport, area_info had almost none unflagged). Within an entry I checked the field named in the table. Result for an entry is the worst result of the fields I checked. Smaller "not on the cited page" items are listed under Additional findings, not counted.
- DSS-only facts (lift type, seats, hours, season; run colour, season, number) were compared with `raw/dss_lifts_winter_2026-12-03.txt` and `raw/dss_slopes_winter_2026-12-03.txt` (marked "raw DSS"). I could not re-read dolomitisuperski.com, and a plain `curl` for the DSS map PDF was refused by the proxy (403), so I stopped there.
- Beyond the 70: I compared ALL 136 lifts (type, opens, closes, season) and all 267 runs (level, colour, season) in the JSON against the raw DSS tables. Lifts: 0 mismatches. Runs: 0 mismatches except where DSS carries duplicate names (Dantercepies, Sef, Piz Sella 5 are both stored, as flagged). The 22 raw run rows not in the JSON are 10 later-add rows (Ortisei-Palmer-Furdenan, Armentarola) and 12 duplicate listings of runs kept under another valley. Stale 2025/26 dates are stored as null.
- WebFetch returns model summaries, so "confirmed" means the summary stated the same value.

## Per-file facts

### spots.json
| # | Entry | Field | Value | Source | Result |
|---|---|---|---|---|---|
| 1 | spots[15] Toccami Wine Bar (Corvara) | hours, phone | Daily 07:30-00:00, season 4 Dec 2026-29 Mar 2027; +39 0471 836139 | altabadia.org detail page | confirmed (coords and website marmolada.org also match) |
| 2 | spots[1] Alpstay Bistrot B24 | phone | +39 0471 774444 | suedtirol.info detail | confirmed (coords 46.557327, 11.759775 match) |
| 3 | spots[61] Na Bela Vida (Campitello) | phone | +39 340 3200977 | fassa.com | confirmed (page also lists +39 329 0120163); null coords correct, page has none |
| 4 | spots[47] Louge Bar Pico Café | lat/lon, phone | 46.49707, 11.875233; +39 0436 79128 | arabba.it embed map | confirmed |
| 5 | spots[2] Ciastel de Val | lat/lon | 46.560856, 11.768459 | suedtirol.info detail | confirmed |
| 6 | spots[32] Bar Manuela (La Villa) | phone, season | +39 338 9384101; 5 Oct 2026-4 Apr 2027 | listed source is the bars list page; value found on altabadia.org/en/info/restaurants/detail/gastronomy/bar-manuela | confirmed, but the cited list page shows 12 of 92 entries and did not contain Manuela |
| 7 | spots[60] Tobià de Zeli (Alba) | phone | +39 0462 601594 | fassa.com (DE) | confirmed (second number +39 347 6154472 omitted) |
| 8 | spots[4] Steak Stube (Selva) | phone, coords | +39 0471 795242; 46.554153, 11.76073 | suedtirol.info detail | confirmed |
| 9 | spots[45] Guest House San Leonardo | season, phone | 22 Nov 2026-1 May 2027; +39 0471 839742 | altabadia.org bars list | confirmed (coords match map link) |
| 10 | spots[42] Restorant Ustaria Posta | season, phone | 1 Dec 2026-14 Mar 2027; +39 0471 839735 | altabadia.org bars list | confirmed |

### transport.json
| # | Entry | Field | Value | Source | Result |
|---|---|---|---|---|---|
| 1 | lines vg-n352 | season | 18.12.2026-12.12.2027 | suedtirolmobil N352 PDF | confirmed (valgardena.it says 13.12.2027). PDF is readable, contrary to `confirm_note` (see fix 8) |
| 2 | lines vg-skibus11 | season | 21.12.2026-29.03.2027 | valgardena.it bus schedule | confirmed (21.12-13.03 plus 14.03-29.03) |
| 3 | lines vg-montepana-saltria | season, Guest Pass, hotline, 09:00-16:25 | 04.12.2026-29.03.2027; not valid; +39 0471 706633 | valgardena.it; DSS hours from raw DSS (Saltria-Monte Pana row) | confirmed |
| 4 | lines db-3 | first/last from Arabba, validity | 06:20 / 15:54; 23.11.2026-08.06.2027 | dolomitibus Linea03 PDF | confirmed (stops match) |
| 5 | lines fa-3ab | first, season, fares | 08:05; 19.12.2026-14.03.2027; EUR 4/2, 10/5, 20/9, 70/30; not in Guest Card or skipass | fassa.com timetable PDF | confirmed |
| 6 | lift_access VG 17 Saslong | nearest_stop | Seilbahn Saslong-Ruacia (353) | suedtirolmobil 352_3_4 PDF | confirmed |
| 7 | lift_access VG 47 Plan de Gralba | nearest_stop | Plan, Stazion / Plan, Dopolavoro (352, 354) | same PDF | confirmed (Stazion is also served by 353) |
| 8 | lift_access VG 44 Piz Sella | nearest_stop | Seilbahn Plan de Gralba (352, 354) | same PDF | confirmed as a stop name; link to the lift is name-based (already flagged) |
| 9 | lift_access AB 46 Colfosco | stop coords, lines | 46.5539, 11.8513; line 460 | altabadia.org stop page | confirmed (466.3 is not on that page) |
| 10 | lift_access AR 41 Malga-Serauta | nearest_stop, S42 only 2025/26 | Malga Ciapela Bivio | arabba.it S42 PDF (valid 26/12/2025-06/04/2026) | confirmed |

### area_info.json
| # | Entry | Field | Value | Source | Result |
|---|---|---|---|---|---|
| 1 | seasons Alta Badia | open/close, Capanna Nera, Pezzei, undated lifts | 4 Dec 2026-4 Apr 2027; 7 Dec; 18 Dec | raw DSS | confirmed |
| 2 | seasons Val Gardena | notes, early/late lifts | 28 Nov Puntea and Plan da Tieja; Campo Freina 30 Mar; Cisles 28 Mar | raw DSS; valgardena.it "4 Dec 2026 - 4 Apr 2027" | **wrong**: notes also list "Baby La Crusc/La Crusc 1 on 28 Nov". Those are Alta Badia lifts 60/61 (raw DSS, lifts_official). Rest of the entry confirmed |
| 3 | seasons Arabba-Marmolada | 12 Dec lifts; 18 Apr; 11 Apr; "Marmolada 4 Dec-4 Apr per funiviemarmolada.com" | see value | raw DSS; funiviemarmolada.com (home and /orari-e-prezzi/); mondoneve.it | **wrong** on the Marmolada attribution: the operator says "Dicembre 2026 (neve permettendo)" and closing Sunday 4 Apr 2027. The 4 Dec date comes from mondoneve.it (news, "planned"). DSS dates themselves confirmed |
| 4 | seasons Val di Fassa | 103 from 22 Dec; 161 20 Dec-1 Mar; 155 stale; fassa.com 4 Dec-4 Apr | | raw DSS; fassa.com Sellaronda | confirmed |
| 5 | towns Selva (Wolkenstein) | lat/lon, elevation | 46.55523, 11.73887, null | GeoNames search | **wrong**: these are GeoNames "La Selva" (hamlet, N46°33'19" E11°44'20"). The village "Selva" (PPLA3) is N46°33'17" E11°45'37" = 46.5547, 11.7603, ca. 1567 m. Point is about 1.5 km west of where all Selva spots are. Elevation exists on GeoNames, so "not found" is wrong |
| 6 | towns San Cassiano | lat/lon, elev | 46.57, 11.93611, 1537 | GeoNames | confirmed (N46°34'12" E11°56'10", 1537 m) |
| 7 | towns La Villa | lat/lon, elev | 46.58639, 11.90444, 1483 | GeoNames | confirmed |
| 8 | towns Plan de Gralba | lat/lon, elev | 46.5261, 11.7631, 1800 | valgardena.it Piz Seteur page map link; skiresort lift 45 base 1800 | confirmed (hut used as proxy, flagged) |
| 9 | towns Passo Pordoi | lat/lon | 46.487977, 11.814485 | arabba.it Snack Bar Giusy embed map | confirmed (page gives no altitude; 2239 came from a list page) |
| 10 | towns Passo Sella | lat/lon, elev | 46.509216, 11.756889, 2180 | valgardena.it hotel page ("m.2180", map link) | confirmed as the hotel's values. GeoNames lists the pass at 46.5089, 11.7625, 2210 m, so 2180 is the hotel, not the pass (flagged proxy) |

### day_planner.json
| # | Entry | Field | Value | Source | Result |
|---|---|---|---|---|---|
| 1 | lunch_tips Edelweiss hut | Thursday snowcat dinner by reservation | | altabadia.org | confirmed (page gives no hours; "opens with the lifts" is not on it) |
| 2 | famous_runs Fodoma | black, 2.8 km, 804 m, 2,464 to 1,660 m, 30%/56% | | DSS Super Stories (blocked) | source unreachable. Cross-check tophoteldolomiti.it gives the same figures but also says 2,740 m and 50%; dolomiti.it says 2.0 km. Keep `confirm` |
| 3 | beginner_zones Malga Ciapela Campo Scuola | lift 14 opens 12 Dec; run 52 easy | | raw DSS | confirmed |
| 4 | lunch_tips Baita Pradel | restaurant 11:00-15:00 | | fassa.com | confirmed (site hours 09:00-17:00 daily, 4 Dec-4 Apr) |
| 5 | famous_runs La Longia | 10,500 m, 1,273 m | | valgardena.it Legendary 8 | confirmed |
| 6 | famous_runs Bravo | 2,200 m, 400 m | | same | confirmed |
| 7 | famous_runs Falk | 2,050 m, 316 m | | same | confirmed |
| 8 | beginner_zones Selva Dantercepies | runs all easy; lifts 32, 34, 35, 36, 37 x2, 40 carpet | | raw DSS | confirmed |
| 9 | famous_runs Gran Risa | 1,255 m, 448 m, 1,868 to 1,420 m, 69%; reached by Piz La Ila | | altabadia.org (two pages) | confirmed |
| 10 | famous_runs Ciampinoi 3 | 2,380 m, 677 m | | valgardena.it Legendary 8 | confirmed |

### huts.json
| # | Entry | Field | Value | Source | Result |
|---|---|---|---|---|---|
| 1 | huts[51] Prà Valentini | phone, hours, coords | +39 346 7857595; 10:00-23:00, 4 Dec-4 Apr; 46.547545, 11.766803 | valgardena.it | confirmed |
| 2 | huts[86] Caffè Val d'Anna | phone, hours, coords | +39 371 1240866; 10:00-19:00; 46.5801, 11.687118 | valgardena.it | confirmed |
| 3 | huts[71] Odles | phone, hours, coords | +39 338 2005571; 08:30-17:00; 46.585574, 11.745651 | valgardena.it | confirmed |
| 4 | huts[14] Ütia Bioch | phone, hours, alt, coords | +39 329 5914008; 08:30-16:15, meals 10-16; 2,079 m; 46.547056, 11.909695 | altabadia.org | confirmed |
| 5 | huts[29] La Locia | phone, hours, coords | +39 0471 849522; 18 Dec-20 Mar, 08:30-16:30; 46.560157, 11.953077 | altabadia.org | confirmed (2,000 m is the map label, not on the page) |
| 6 | huts[56] Utia Sole | phone, hours, coords | +39 0471 773333; 5 Dec-4 Apr 09:00-17:00; 46.524267, 11.767352 | valgardena.it | confirmed |
| 7 | huts[10] La Fraina | phone, hours, coords | +39 0471 836833; 10 Dec-31 Mar 09:30-16:00; 46.555261, 11.905275 | altabadia.org | confirmed |
| 8 | huts[54] Ciadinat | phone, hours, coords | +39 333 5959277; 08:30-16:30, evenings to 22:00; 46.534126, 11.759126 | valgardena.it | confirmed |
| 9 | huts[83] Curona | phone, hours, coords | +39 339 5208704; 09:00-17:00; 46.589305, 11.722606 | valgardena.it | confirmed ("Daily" is not stated: weekday columns blank) |
| 10 | huts[69] Almhotel Col Raiser | phone, hours, coords | +39 0471 796302; 07:00-23:00; 46.585005, 11.745192 | valgardena.it | confirmed |

### lifts_official.json
| # | Entry | Field | Value | Source | Result |
|---|---|---|---|---|---|
| 1 | VG 45 Piz Seteur 1 | seats, base/top | 10; 1800/2009 m | skiresort.com (gap-filler as labelled) | confirmed (length 970, ride 3:00 also match). dss_type Gondola and 08:30-16:30 match raw DSS |
| 2 | AR 125 Maria | season close | 2027-04-11 | raw DSS | confirmed (Chairlift 3, 09:00-16:30 too) |
| 3 | AB 3 Roby | closes | 16:15 | raw DSS | confirmed (Chairlift 6, 08:45) |
| 4 | AB 63 Pradüc | base/top, length, seats | 1353/1357 m; 958 m; 4 | skiresort.it; DSS piste map via WebFetch | confirmed. Vertical of 4 m on a 958 m lift is odd but is what both sources print |
| 5 | VG 44 Piz Sella | length, top, seats | 1680 m; 2249 m; 100 | skiresort.com | confirmed (season open 3 Dec per raw DSS) |
| 6 | VF 108 Belvedere | opens | 08:45 | raw DSS | confirmed (Chairlift 4, closes 16:30) |
| 7 | VF 153 Norei - Cinque Dita | type, hours | Chairlift 4; 09:00-16:30 | raw DSS (VF and VG tables) | confirmed |
| 8 | AR 124 Lezuo | type, seats, base/top, length | gondola 10; 2079/2418 m; 1288 m | skiresort.it; raw DSS | confirmed (closes 04-11 matches) |
| 9 | AB 36 Sodlisia | type/seats | Chairlift 8 with canopy | raw DSS; DSS piste map length 784 m | confirmed |
| 10 | AB 6 Bamby | closes, length | 16:15; 713 m | raw DSS; DSS piste map via WebFetch | confirmed |

### runs_official.json
| # | Entry | Field | Value | Source | Result |
|---|---|---|---|---|---|
| 1 | VG La Longia | length, drop, colour | 10,500 m; 1,273 m; red | valgardena.it; raw DSS (medium) | confirmed |
| 2 | VG Falk | drop, colour | 316 m; red | same | confirmed |
| 3 | VG Bravo | length, colour | 2,200 m; red | same | confirmed |
| 4 | VG Cir (Dantercepies) | colour | black | raw DSS (hard) | confirmed (2,750/675 also match) |
| 5 | VG Ciampinoi 3 | colour | black | raw DSS | confirmed (2,380/677 match) |
| 6 | AB 17 Gran Risa | top, bottom, length, drop, colour | 1,868; 1,420; 1,255; 448; black | altabadia.org; raw DSS | confirmed |
| 7 | AB 4 1/2 Col Alt 4 1/2 | colour, number | blue | raw DSS | confirmed |
| 8 | VF 8 Gonzaga | colour | red | raw DSS | confirmed |
| 9 | VG Risaccia | colour, season | blue; 2026-12-04..2027-04-04 | raw DSS | confirmed |
| 10 | AB 26 Doninz (night skiing) | number, colour | 26; blue | raw DSS | confirmed |

## Notes in own words (5 spot-checks plus 5 more reads)
Pass. Checked against source text: Alpstay B24 (suedtirol.info), Steak Stube, Ütia Bioch, La Locia, Curona (valgardena.it). All are short paraphrases (longest spots/huts note 142 chars, day_planner reasons 218 chars max), none matches source wording. Closest is Steak Stube ("some of the best steaks in the valley" vs the source "the best steaks in the valley"): a short, softened echo, acceptable. The Gran Risa line "altabadia.org calls it one of the most technical slopes" is attributed as a paraphrase; the page I read says "highly demanding", so treat that wording as unverified. The transport `confirm_note` that "stop names are copied from the timetable" refers to proper names only.

## Section-2 checklist
| Item | Result | Why |
|---|---|---|
| Every official lift and run in the files, each with a source | **pass** | 136/136 lifts and all in-scope runs match the raw DSS tables (type, hours, season, colour); every entry has a source URL. Caveat: raw tables are the researchers' copy; I could not re-read DSS |
| Every hut icon on the 2026/27 map is in huts.json | **fail (still open)** | `piste_map_hut_count` is a name count from PDF text (VG 41, VF 8, AB 35, AR 5), stated as a floor; 7 Belvedere/Pecol huts have `on_official_map: null`; 8 labels unresolved. I could not count icons either: the DSS PDFs return only text summaries through WebFetch and a direct download is refused (403). Needs a person with the PDFs |
| Every village in scope has spots and a village box | **pass** | All 13 villages have spots (Santa Cristina 1, Malga Ciapela 1 are thin) and a box in build_hints. Box for Santa Cristina probably misses the village core (see fix 2); one Ortisei spot lies 0.5 km outside its box |
| Season dates per sub-area, conflicts settled or flagged | **partial** | All four sub-areas have dates matching raw DSS, stale rows flagged. Errors: La Crusc lifts under Val Gardena notes; Marmolada 4 Dec attributed to the operator when it says only "December" (fixes 4, 5). Lifts 41/43 stay `confirm` |
| Live source found, sampled, terms checked | **pass** | DSS live-info found, trimmed samples saved and structure matches the raw tables; terms.md read. valgardena.it robots (`Disallow: /dl/`, open-lifts allowed) and legal page (no commercial copying, silent on scraping) verified by me. DSS robots/terms claims and Cloudflare 403 could not be re-checked; verdict "unclear, treat as restricted" is reasonable |
| Transport between all lift bases covered (or "walk, X m") | **partial** | 31 lines, 21 village links, 32 lift_access rows (VG 12, AB 10, AR 5, VF 5) so only some bases; `walk_m` is null in 32/32, 9 rows have no nearest stop; 195 of 206 stops have no coordinates; no winter bus found over any pass. Honest gaps are listed in `gaps`, but the "walk, X m" part is not met |
| Every time-sensitive fact has a checked date; every fact has a URL; guesses marked confirm | **partial** | Spots, huts, lifts, runs and lines have per-entry `checked` and a source. `checked` is only file-level for area_info seasons/towns, transport lift_access and day_planner entries (lunch hours, season dates). Nulls without `confirm`: spots La Stua, Snowbar, Soviso, Snackbar Al Lago have null phone and no flag |
| Coordinates from OSM or official site, never invented (build_hints from GeoNames: judge) | **partial** | Spot, hut and bus-stop coordinates I tested all match official pages exactly. GeoNames village points are not invented and are flagged `confirm`, but are not good enough: Selva uses the wrong GeoNames entry, Badia is rounded to the minute (46°36'00" E11°53'00") with a 1,649 m elevation that does not fit Pedraces, Santa Cristina point/box sits about 1 km east of the church. Prefer official tourist-office or stop-page coordinates |
| JSON parses | **pass** | All 7 research JSON files and build_hints.json load |

## Fixes needed (most important first)
1. **area_info.json towns "Selva (Wolkenstein)" and build_hints.json towns "Selva (Wolkenstein)"**: point is GeoNames "La Selva" hamlet. Use the village entry "Selva" N46°33'17" E11°45'37" (46.5547, 11.7603), elevation ca. 1567 m, source https://www.geonames.org/search.html?q=Selva+di+Val+Gardena, or better an official page. Elevation is not "not found".
2. **build_hints.json villages "Santa Cristina" box** [46.5576, 11.72432, 46.56838, 11.73999] and the Santa Cristina town point (46.562994, 11.732155): GeoNames "Chiesa parrocchiale" for Santa Cristina is at N46°33'33" E11°42'55" (46.5592, 11.7153), outside the box (lon min 11.72432). Re-derive from official coordinates and widen. Also widen "Ortisei" so spot "Bar 181" (46.574535, 11.658715) fits.
3. **area_info.json / build_hints.json towns "Badia (Pedraces)"** 46.6, 11.883, 1649 m: GeoNames value is rounded and the elevation is not credible for Pedraces. Use altabadia.org coordinates (Ustaria Posta Pedraces 46.6086, 11.8944; San Leonardo 46.6108, 11.8997) and set elevation null with `confirm`.
4. **area_info.json seasons "Val Gardena" notes**: delete "Baby La Crusc/La Crusc 1 on 28 Nov" (Alta Badia lifts 60 and 61 per raw DSS; already in the Alta Badia row).
5. **Marmolada lifts 41 and 43 (lifts_official.json season_open, confirm_note) and area_info.json seasons "Arabba-Marmolada" notes, NOTES.md**: https://www.funiviemarmolada.com/cosa-fare-in-inverno/orari-e-prezzi/ says "Dicembre 2026 (neve permettendo)" to "Domenica 4 aprile 2027", first ride 8:40 from Malga Ciapela, last pedestrian descent 16:00. 4 Dec as the planned start is from https://news.mondoneve.it/arabba-marmolada-apertura-impianti-4-dicembre-2026_31136.html. Correct the attribution; keep `confirm`.
6. **huts.json "Piz Seteur"** hours say "4 Dec 2026-4 Apr 2027"; the valgardena.it page lists 04.12.2026-05.04.2027 (08:00-17:00). The other nine valgardena.it huts I checked matched; recheck the remaining valgardena.it hut season ends against the page.
7. **huts.json icon count**: still undone; needs a person to count icons on the four 2026/27 PDFs. Keep `piste_map_hut_count` labelled as a floor.
8. **transport.json "vg-n352"**: the PDF https://www.suedtirolmobil.info/fileadmin/pdf/2027/N352_20261219.pdf is readable. Validity 18.12.2026-12.12.2027, Wolkenstein to St. Ulrich about hourly 22:00-03:00, St. Ulrich to Wolkenstein about every 30 min 21:30-03:30, runs Saturday nights (Friday nights 18 Jun-10 Oct; also until 4 Apr, 31 Dec, 11 Oct per footnote). Replace "PDF not read / days not read" and fill first/last after a second look (summary only).
9. **spots.json Bar Manuela [32]**: change `source` to https://www.altabadia.org/en/info/restaurants/detail/gastronomy/bar-manuela (the list page cited does not show it). That page lists "07:30 - 00:00" for Mon-Sun and website http://www.residencemanuela.it/ (website is null in the file). Toccami shows the identical 07:30-00:00 line, which looks like a template default: add `confirm` to Toccami hours or keep both flagged.
10. **Per-entry `checked: "2026-12-03"`** missing on area_info seasons/towns, transport lift_access, day_planner beginner_zones/famous_runs/lunch_tips.
11. **Smaller unsupported details**: huts.json Curona "Daily" (page leaves weekday columns blank); Edelweiss "Opens with the lifts" (not on page); lift_access AB 46 "466.3" (not on the cited stop page); N352 valgardena.it says 13.12.2027 vs PDF 12.12.2027 (note the conflict); Tobià de Zeli second phone +39 347 6154472 omitted; spots La Stua, Snowbar, Soviso, Snackbar Al Lago null phone without `confirm`.
12. **day_planner.json Fodoma**: DSS source unreachable for me; third-party pages disagree (2.74 / 2.8 / 2.0 km, 50 / 56%). Add `confirm: true` to the Fodoma entry.
13. **transport.json**: fill `nearest_stop` for the 9 rows that have none (Ortisei-Furnes; Alta Badia 34, 5, 55, 11, 61; Arabba 1, 3, 8) or state "walk, X m" once measured; Fassa spots (12 with null lat/lon) need coordinates.
