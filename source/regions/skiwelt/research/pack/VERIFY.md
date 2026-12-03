# VERIFY: skiwelt (Session 6, verifier V2)

Checked 2026-12-03 by a fresh verifier. Old self-check kept as `VERIFY-selfcheck.md`. No live feed or /webapi/ URL was called; only static HTML / PDF pages on skiwelt.at, skimap.skiwelt.at and kitzbueheler-alpen.com.

## Verdict
PARTIAL, usable. Counts and numbers are internally consistent (83 lifts, 227 runs, 74 huts, 62 spots, 268,894 m) and the lift and run tables match the official static list pages row for row. Weak spots: hut elevations/near, village boxes, bus stops and lift_access, Wilder Kaiser buses, Westendorf 26/27 timetable, lift altitudes, sun tips, freeride zones, per-spot and per-hut coordinates (not checkable on HTML). 1 wrong phone, 1 wrong hours day-set, 1 wrong bus season were fixed; 1 probable duplicate hut flagged.

## Checklist
| # | Item | Result | Why |
|---|---|---|---|
| 1 | Every lift and run present with source | PASS | skimap lists page: 83 lift rows (13/13/12/19/15/11 per area) and 227 run rows (27/24/22/62/42/50) match the pack exactly; every row has a source URL |
| 2 | Hut icons on 2026/27 piste map | PARTIAL | 74 huts from the official list; icon count on the map is null and stated honestly; marketing says 80; Salvenmoos is probably listed twice (73 distinct?) |
| 3 | Every village has spots and a box | PARTIAL | 10 villages, all have spots (Itter 1, Kelchsau 2); village boxes all null (honestly flagged); town points are spot means, confirm |
| 4 | Season dates per sub-area, conflicts | PARTIAL | 6 sub-area seasons from feed ranges; homepage confirms 5 Dec start (3 Dec if snow) and Ellmau to 4 Apr; `season_conflicts` was empty, now lists the 6 known conflicts (see below) |
| 5 | Live source found, sampled, terms | PARTIAL | feed found and sampled; robots.txt re-read: only /preview.newsletter disallowed, /webapi/ not disallowed (matches terms.md); terms verdict "unclear" is fair; feed itself not re-called by rule |
| 6 | Transport between all bases | FAIL | Brixen Z line and Wörgl line only; Westendorf is 2025/26; Wilder Kaiser none; no stop coordinates; lift_access null. All flagged honestly |
| 7 | `checked` dates, URLs, `confirm` on guesses | PASS | every lift/run/hut/spot has `checked` and `source`; nulls carry confirm. Day planner picks marked confirm |
| 8 | Coordinates sane | PARTIAL | no swapped lat/lon; 3 huts, 2 spots, 11 lifts have no coordinates (flagged); 2 spots outside the bbox (Reischerwirt, Moderstock); per-spot coords cannot be checked on HTML (meta tags carry only the office position 47.5031/12.1908). OSM spot-check of 5 huts left to the main team |
| 9 | All JSON parses | PASS | 9 files, all valid after edits |

## A. Mechanical
- Rows vs stated counts: lifts 83=83; runs 227=227; huts 74=74; spots 62=62; run length sum 268,894=268,894; by_colour 114/85/19/9 match; spots by_village matches; lift length sum 75,632 matches the self-check.
- NOTES/STATUS numbers match the files. area_info description ("83 lifts and 227 runs") fine.
- Self-check claim "winter ranges only" is not true: lift 3 Zinsbergbahn keeps a summer range (2027-06-26 to 09-19). Noted in lifts_official.json `note_s6`.
- Lifts with no number: Mühlbichl (number null). It is in `Söll` lifts (12) but absent from build_hints liftAreas (11 numbers) for that reason.
- Duplicates: lift name Sonnenlift x2 (numbers 12 and 102, fine). Run (number,name) pairs repeated: 7a, 31a, 87a, 84, 70 (different lengths; the official page repeats them too). Hut Salvenmoos twice (Söll 374, Scheffau 427, same coordinates; probably a wrong-village duplicate, flagged). Hut map_no 27 and 56 shared by two huts each (plausible, same station).
- Missing: run top_m/bottom_m all null; lift base_m/top_m all null; ride_min null; hut ele_m all null; hut `near` all null; 4 runs without length (80 x2, 80c, 119c); 5 huts without phone.

## B. Cross-references (scripts/skiwelt_xref.py)
- build_hints liftAreas numbers all exist in lifts and sit in the right sub-area; no duplicates; only lift 'None' (Mühlbichl) is missing.
- sub_area names identical across lifts, runs, huts, seasons, liftAreas, numberedAreas.
- Villages: spots, area_info towns, build_hints towns/villages all match. Huts use short village names (Scheffau, Hopfgarten, Going) that differ from build_hints names (Scheffau am Wilden Kaiser, Hopfgarten im Brixental, Going am Wilden Kaiser). Build must map them.
- day_planner: beginner zone lifts all exist; zone runs empty. Famous run names/numbers exist. Lunch tip huts all exist and villages match. classic_routes: route 1 contains the placeholder "(Westendorf side)" in lifts_in_order; route 3 lists run "31" which does not exist (only 31a/b/c, 30-31). Both annotated `confirm_s6`.
- transport village_links: numbers in brackets are lifts, except 96b and 99a, which are runs (ok in prose).
- huts `near`: all null, nothing to cross-check.

## C. Sanity
- No lift base>=top (all null); no lift drop>length; ride_min null everywhere (honest).
- Run 80a Harmstätt: 449 m with 700 m drop. Flagged in the record (`confirm`), in runs flags.feed_errors, and shown identically on the official page. Only run with drop>length.
- 3 Ellmau runs without length/drop are flagged (the official page shows 0 m).
- Phone formats consistent (+43 ...) except hut phones without spaces (fine). Spots with no coordinates: Ski Rast (Westendorf), Irish Pub TheMill (Söll), 20'erl Pub (Kirchberg), flagged.
- Lifts with no start coordinates: 18, 27b, 36, 59, 73, 74, 89c, 91, 111, Mühlbichl (flagged in confirm).
- Seats null for 3 Zinsbergbahn (combined) and 47 Hans im Glück (gondola): official list gives type only; added confirm.

## D. Facts log (10 per file)
Static sources: L = https://skimap.skiwelt.at/en/winter/ (lifts list), S = https://skimap.skiwelt.at/en/winter/slopes.html.

### lifts_official.json (seed 6: indices 0,4,10,18,33,47,60,62,73,75)
| Record | Field | Pack | Source | Result |
|---|---|---|---|---|
| 1 6er Gondelbahn Hochbrixen | length/drop/seats | 1800/499/6 | L: 1800/499/6 | PASS |
| 6 Jochbahn | length/drop/seats | 2002/538/8 | 2002/538/8 | PASS |
| 12 Sonnenlift | length/drop | 205/5 | 205/5 | PASS |
| 24 Schernthannbahn | length/drop/seats | 1272/387/6 | same | PASS |
| 51 Siller-Keat | length/drop/seats | 940/330/6 | same | PASS |
| 91 Ellmi's 6er | length/drop/seats | 1202/300/6 | same | PASS |
| 64 Osthang | length/drop/seats | 520/125/8 | same | PASS |
| 66 Südhang | length/drop/seats | 818/253/6 | same | PASS |
| 111 Alpenrosenbahn II | length/drop/seats | 1618/452/6 | same | PASS |
| 120 KiWest | length/drop/seats | 3006/799/8 | same | PASS |
| (extra) 11 SkiWeltbahn | hours 5 Dec-29 Jan 08:00-16:15; 30 Jan-29 Mar 16:45 | same | skiweltbahn.html: same | PASS |
| (extra) 11 SkiWeltbahn | 12 Feb-29 Mar 07:30 range days | daily | Fri and Sat only | FAIL, fixed |
Hours, base/top altitudes, season of the other 10: not on the static page, UNREACHABLE (feed not called).

### runs_official.json (indices 0,9,20,37,66,124,146,195,203,210)
All 10 PASS on number, name, length, drop (S): Kaslach Downhill 2793/635; 2c South downhill 491/200; 10 Ski school lift 160/13; 25b Foisching 1040/230; Hans im Glück Skiparcours 854/50; 102a Sonnenlift 1651/395; 65a 581/45; 119a Gampenkogel II 1700/329; 119a bypass 759/20; Skiweg Chor-Talkaser 825/70. Colour: UNREACHABLE (S shows no colour). Extra: 80a Harmstätt 449/700 identical on S (source error).

### huts.json (indices 0,4,10,18,33,40,47,60,62,73; pages under skiwelt.at/en/info/)
| Hut | Field | Result |
|---|---|---|
| SkiWelt Hütte | all | UNREACHABLE (page fetch error) |
| Biwak | all | UNREACHABLE (fetch error) |
| Jausenstation Frankalm | phone, email | PASS; hours Wed-Sun 09-17 vs page "whole winter season": UNCONFIRMED, confirm added |
| Das Brixx | all | UNREACHABLE (fetch error) |
| Rübezahl-Alm | hours | FAIL vs page (daily until 13 Jan in pack, 6 Jan on page); phone/website not on page; confirm added |
| Mountain inn Hochschwendt | phone, email, hours 26 Dec-4 Apr Mon,Wed-Sun 09:00-19:30 | PASS |
| Skihütte Au Alm | phone | UNREACHABLE (page truncated; page address says Söll vs pack Scheffau, confirm added) |
| Jausenstation Fleidingalm | all | UNREACHABLE (fetch error) |
| Jausenstation Schrandlhof | phone, hours | UNREACHABLE (page has no phone, only 2025 summer hours); confirm added |
| Westalp | all | UNREACHABLE (fetch error) |
Extra: Brantlalm page phone +43 5334 8402 vs pack +43 69912372725 (mobile from feed): CONFLICT, both kept, confirm added; website and "no daily hours" PASS.
Result: 2 PASS, 1 FAIL (flagged), 2 PARTIAL, 5 UNREACHABLE.

### spots.json (indices 0,2,5,9,16,31,36,48,50,52)
Karat Bar: phone FAIL (pack +43 5334 6206, page +43 676 4228222; fixed; website www.karatbar.at added). Gerry's Inn, Kibo Bar, Greta's (no phone on page, address ok), Spitzbuam, Café Alexandra, Kaiser's Deli, Renee, Oberbräu, Salvena: phone/address PASS (9). Coordinates for all 10: UNREACHABLE (page meta carries one site-wide point). Hours not copied (honest). kind (bar/après/restaurant) is name-inferred, flagged.

### transport.json (5 lines; 10 facts)
2026/27 Brixen folder PDF: Z first from lift 08:40 PASS; last 16:50 PASS; evening 17:15/18:15/19:15 PASS; Wörgl-Kitzbühel free with ski pass or guest card from 19 Dec PASS; expected end 29 Mar PASS; stop list (12 stops) PASS; Z season "19 Dec-13 Mar" FAIL (timetable valid 12 Dec to about 29 Mar; 19 Dec-13 Mar belongs to the additional bus Tanzerabfahrt - Gondelbahnen), fixed with `season_s6`; evening-run dates not stated in folder, honest in pack. spojeni.html: 8 village links and Ki-West shuttle (every 5 min, from 20 Dec, no year) PASS. Westendorf 25/26 PDF, Going leaflet: not re-read, UNREACHABLE (not fetched).

### area_info.json (10 facts)
81 lifts PASS, 275 km PASS, 80 huts PASS, 9 access points PASS (all on skiwelt.at homepage / lift-status); season start 5 Dec PASS (3 Dec for Ellmau "if enough snow"); Ellmau to 4 Apr PASS (offer wording); end 29 Mar PASS (SkiWeltbahn hours to 29 Mar); default hours 08:30-16:00 / 16:30 UNCONFIRMED on static pages (SkiWeltbahn is 08:00-16:15/16:45, so "08:30" is not universal); Hochbrixen 6-seat PASS, 10-seat due Dec 2027 (trade press schneehoehen.de, not official) so not a 2026/27 change; Hexenwasser = 26 PASS on official list; floodlit 10 km, night skiing hours: UNREACHABLE.

### day_planner.json, live_sample.json, terms.md
day_planner: beginner-zone lift stats (9 Übungslift 120/13, 18 Sonnenband 23/4, 82 120 m, 108 220/40, etc.) all PASS vs L; famous runs 11 Kandleralm 5237/1211, 111 Windau 5034/885, 120 Ki-West 4693/729, Schrandl 4683/372, 40 Family 3830/418, 6a Holzalm 3805/715 PASS vs S. Lunch tips, classic routes: picks, not facts; routes have 2 defects (see B). live_sample: key_notes describe the feed, not re-callable; "9 of 81 open" appears on L, supports the 9 open count. terms.md: robots.txt PASS (re-read).

## Fixes made (all carry `fixed_s6` or a `confirm` note)
| File | Record | Before | After | Source |
|---|---|---|---|---|
| research/spots.json | Karat, Bar-Pub-Lounge | phone +43 5334 6206, website null | +43 676 4228222, https://www.karatbar.at | official place page |
| research/lifts_official.json | 11 8er SkiWeltbahn, range 2027-02-12 | days daily | Fri-Sat | skiweltbahn.html |
| research/transport.json | brixen-z | season 19 Dec-13 Mar only | added `season_s6` (Z timetable 12 Dec-~29 Mar; extra bus 19 Dec-13 Mar) | Brixen folder PDF |
| research/area_info.json | season_conflicts | empty | 6 conflicts listed with status; stats_official verified note | skiwelt.at/en, list page |
| research/huts.json | Salvenmoos x2, Brantlalm, Rübezahl-Alm, Frankalm, Au Alm, Schrandlhof | no flag | confirm notes added | info pages |
| research/lifts_official.json | 1, 3, 26, 47 | no flag | confirm notes (6-seat vs 10-seat, number 26, seats) | list page, trade press |
| day_planner.json, build_hints.json, runs_official.json | routes 1 and 3, bbox, repeated runs | no flag | `confirm_s6` / `note_s6` | pack internal |

## Known conflicts, as asked
- Lifts 83 feed vs 81 marketing: confirmed both exist (list page has 83 rows and says 81 / "9 of 81 open"); the 2 extra rows not identified (5 rows are outside the connected area: 36, 39, 73, 74, Mühlbichl). Flagged.
- 268.9 vs 275 km: flagged. 74 vs 80 huts: flagged, plus Salvenmoos duplicate.
- Hexenwasser 26 vs 40: official list shows 26; the 40 stays unconfirmed (Hohe Salve is 42).
- Hochbrixen: 2026/27 is the 6-seat gondola; 10-seat is a Dec 2027 build (old gondola's last day 29 Mar 2027), source is trade press only.
- Run 80a Harmstätt: flagged in three places; the official page itself shows 700 m on 449 m.
- Season end 29 Mar / 4 Apr Ellmau: confirmed on the official homepage (offer wording, not a formal closing date); flagged.

## Open (nothing guessed)
Bus stop coordinates and lift_access; Wilder Kaiser ski bus lines (bus.skiwelt.at disallows crawlers); Westendorf 2026/27 timetable; village boxes and town elevations; hut elevations, nearest lift, piste-map icon count; lift base/top altitudes and ride times; sun tips; freeride zones; thin day planner; hut/spot coordinates vs OSM (main team, 5-hut spot-check); hut pages that fail to load (SkiWelt Hütte, Biwak, Das Brixx, Fleidingalm, Westalp, Salvenmoos); run colours (static page shows none); default lift hours text; spot `kind` and hut `apres` are name-inferred.

## Field-name differences between files
- Lifts use `lat_start/lon_start`; huts and spots use `lat/lon`; build_hints towns use `lat/lon` and `label`, area_info towns use `name`, villages use `name`.
- Lifts `hours[]` uses from/to/open/close/days; huts `hours_ranges[]` uses the same plus `raw`.
- Lifts/runs carry `sub_area` + `sub_area_key`; huts too; spots use `village` + `village_key`. village_key values (westendorf, brixen-im-thale, going, scheffau) differ from sub_area_key names.
- `confirm` is a list in lifts/runs/huts/spots, but true or a string in area_info, transport, build_hints, day_planner.
- area_info seasons have `from/to/basis/source`; lifts `season` has `from/to`; transport line `season` has `from/to/note`.
- `source` (record) vs `source_list` (lifts) vs `source_feed` (file level).
