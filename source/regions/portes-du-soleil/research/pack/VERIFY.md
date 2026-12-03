# VERIFY (Session 6, fresh verifier V3): portes-du-soleil

Checked 2026-12-03. Scripts: `/home/claude/work/session6/scripts/pds_check.py` (mechanical + cross-refs), `pds_fix.py` (edits). Old self-check kept as `VERIFY-selfcheck.md`.

## Headline verdict
**PARTIAL, usable as a names-and-colours pack.** Counts, sub_pack values, source/checked fields and cross-references are consistent and every JSON parses. Names/types/colours of 147 lifts, 228 runs + 39 other lines and 29 links could not be re-read, because terms for the live pages are "restricted" (UNREACHABLE by rule). All dimension fields are null by design (confirm flags added now). Huts and spots (static offer pages) re-checked: 17 of 20 sampled records match name, coordinates and phone to the page; 3 could not be confirmed. Piste-map hut icons, village boxes, transport timetables and lift_access remain open.

## Checklist
| # | Item | Verdict | Why |
|---|---|---|---|
| 1 | Every official lift and run in files with a source | PARTIAL | 147 lifts (9 hand-listed Les Gets), 228 runs + 39 other lines, 29 links, each with a source URL; no Les Gets runs, Torgon, Abondance. Lengths, altitudes, ride times, drops: null (now `confirm: true`). Not re-readable (restricted). |
| 2 | Hut icons on 2026/27 piste map | FAIL (honestly stated) | `icon_count_on_piste_map` null; `on_official_map` null on all 75; huts are offer-page restaurants classified by name; Les Gets 1, Morzine 5, Avoriaz 3 look short. |
| 3 | Every village has spots and a box | PARTIAL | Spots exist for 9 of 11 villages (none for Champoussin, Les Crosets); all 11 `box` values null. |
| 4 | Season dates per sub-area, conflicts | PARTIAL | Swiss dates re-confirmed (19 Dec official opening; Morgins/Champoussin end 4 Apr; Champéry/Crosets 11 Apr); Châtel partial dates confirmed; conflicts flagged (Swiss 18/19 Dec, Torgon unresolved, Torgon end null). Main PdS table is the live page: not re-read. |
| 5 | Live source found, sampled, terms checked | PASS | Per-resort HTML pages, `live_sample.json`, terms.md with robots result and verdict restricted/unclear; intermaps correctly not read. Not re-fetched (restricted). |
| 6 | Transport between bases | FAIL | 11 line records, no stops, no coordinates, no `lift_access`, timetables mostly 2024/25-2025/26. |
| 7 | Time-sensitive facts have `checked`; URLs; guesses `confirm` | PARTIAL | `checked` on every row (links fixed now: 29 rows lacked it). Huts/spots `source` is a text label with offer id, not a URL (I could rebuild working URLs as `en.portesdusoleil.com/offers/<slug>-<village>-en-<id>/`). Null dimensions now flagged `confirm`. |
| 8 | Coordinates sane | PARTIAL | All huts and spots inside bbox, none swapped; 1 spot has null coordinates (`Bar "La Piste"`, Torgon, placeholder dropped). 17 later-add places: 2 outside bbox (Saint-Jean, expected). Village centres are means of places (approximations). OSM spot-check left to the main team. |
| 9 | All JSON parses | PASS | 12 JSON files OK. |

## A. Mechanical results
| List | Rows | Pack counter | Result |
|---|---|---|---|
| lifts_official.lifts | 147 | count_total 147; by sub_pack 64/47/36 | match |
| runs_official.runs | 267 (228 run + 39 other) | 228, 39; by sub_pack runs 93/90/45 | match; colours blue 103, red 78, green 27, black 20 match |
| links_official.links | 29 | 29 (STATUS, NOTES) | match (no count field in file) |
| huts.huts | 75 | count_total 75; 19/27/29 by sub_pack | match |
| spots.spots | 111 | count_total 111; 44/45/22 | match |
| later_adds Saint-Jean | 15 lifts, 32 rows | NOTES 15 / 32 | match |
| later_adds_places | 17 | none stated | n/a |
| per resort lifts | Avoriaz 35, Morzine 20, Châtel 38, La Chapelle 9, Champéry 17, Morgins 19, Les Gets 9 | self-check | match |
| per resort runs | 67/45/76/26/26/27 | self-check | match |
Other: duplicate rows only where the pack says (Morzine Nabor, Châtel Super-Châtel and De Pré la Joux lifts; Douanier and Pauvre Conche runs; spot name `Ô Chalet` twice with different ids is NOT a dup of ids). No hut/spot offer_id overlap. NOTES total lifts 209 (marketing) vs 147 own: stated. Phones with two numbers are comma-joined in one field (8 huts, 10 spots): a field-format note for the build team.

## B. Cross-reference results
- `sub_pack`: lifts, runs, links, huts, spots use france / chatel / switzerland; a resort never has two values; the three keys equal build_hints.sub_packs and area_info.sub_packs. PASS. `later_adds.json` rows use `later_add` (not in build_hints, by design). Torgon is `switzerland` in huts/spots/build_hints, but the Châtel pass (Espace Liberté) and the La Chapelle link serve it: owner note.
- Village names: all 11 build_hints villages occur in huts or spots; none extra; towns[] labels = villages[] = area_info.towns labels. PASS. Spots exist for Avoriaz, Morzine, Les Gets, Montriond, Châtel, La Chapelle, Champéry, Morgins, Torgon; huts only for Champoussin and Les Crosets.
- build_hints `liftAreas` (147 names): all exist in lifts_official; two Swiss entries ("40 Morgins", "64 Mini-Gourtet") match by number+name only (feed names "tc morgins", "tapis mini-gourtet"). PASS.
- day_planner lifts: all match. Runs: 3 did not match exact names; fixed (see Fixes).
- huts `near`: null on all 75; day_planner lunch_tips empty; transport lift_access null: nothing to cross-check.
- Lift bounds: base_m < top_m trivially (only Chavannes Express has both: 1168 < 1616). No ride_min, drop or length to compare.

## C. Sanity
No lat/lon swaps; hut/spot distance from own village mean always under 6 km. Null fields now carry `confirm`. Phones: all start with +33 or +41; 18 multi-number fields. One suspicious: Torgon hut "Restaurant Le Tseudron" stored +33767108553, page shows Swiss grouping (076 710 85 53): flagged.

## D. Facts log (10 per file; live pages are UNREACHABLE by terms)
**huts.json** (indices 0,4,10,18,33,40,47,60,62,73; checked at en.portesdusoleil.com offers pages)
| Record | Field | Pack | Source | Result |
|---|---|---|---|---|
| La Terrasse des Lindarets | lat,lon,phone | 46.21074, 6.77382, +33450741617 | 46.210741, 6.773817, 04 50 74 16 17 | PASS |
| Cantine Sur Coux | coords, 2 phones | 46.18547, 6.86719; +41244791044, +41793584685 | same | PASS |
| Restaurant les Clarines | coords, phone | 46.2114, 6.7735; +33450741097 | 46.211404, 6.773504; 04 50 74 10 97 | PASS |
| Restaurant La Pointe Plein Ciel | coords, phone | 46.17027, 6.84674; +41244792838 | 46.170269, 6.846744; +41 24 479 28 38 | PASS (page shows a second masked number) |
| Restaurant de la Foilleuse | coords, phone | 46.22489, 6.86099; +41245651814 | same | PASS |
| Le Fantaski | coords, phone | 46.21838, 6.79207; +33641718384 | 46.218376, 6.792072; 06 41 71 83 84 | PASS |
| Chez Crépy | coords, phone | 46.21788, 6.7935; +33450733119 | not shown in extracted text | UNREACHABLE (not verifiable) |
| Le Tseudron | coords, phone | 46.30611, 6.85094; +33767108553 | 46.306113, 6.850943; "076 710 85 53" | PASS coords; phone prefix FAIL-suspect (flagged) |
| Chaux Fleurie | coords, 2 phones | 46.21071, 6.78422; +33450732305, +33675530105 | 46.210711, 6.784222; 04 50 73 23 05, 06 75 53 01 05 | PASS |
| Chalet d'alpage de Barbossine | coords, phone | 46.28368, 6.85368; +33450733034 | not shown in extracted text | UNREACHABLE (not verifiable) |

**spots.json** (indices 0,4,10,18,33,62,73,97,101,105): all 10 PASS on coordinates and phone: Le Tremplin, L'Aprèski Bar Resto, La Crêperie de Champéry, Les Cornettes brewery, La Poya Restaurant, Restaurant Le Chesery, Pizzeria le QG, Ô Chalet, Chalet du Lac, Pik Nik. Kind (bar/restaurant) is inferred from name only: not testable.

**area_info.json** (towns and stats and seasons)
| Record | Field | Pack | Source | Result |
|---|---|---|---|---|
| stats_official | km / runs / lifts | 600 / 308 / 209, meta 650 | avoriaz.com ski-area page: 600 km, 308, 209, meta 650 | PASS |
| stats_official | villages | 12 | page says 12 resorts | PASS |
| Avoriaz | ele_m 1800 | 1800 | avoriaz.com weather: snow point at 1,800 m, resort "perched at 1,800 m" | PASS |
| Les Crosets | ele_m | 1700 | PDF text 1,700 m (its map says 1,680) | PASS |
| Morgins | ele_m | 1330 | PDF 1,330 m | PASS |
| Swiss season | opening | 18 Dec used, conflict 19 Dec | Swiss shop: official opening 19 Dec 2026 | PASS (conflict stated) |
| Morgins/Champoussin | to | 2027-04-04 | shop: 4 Apr 2027 | PASS |
| Champéry/Crosets | to | 2027-04-11 | shop: 11 Apr 2027 | PASS |
| Châtel | partial | 5-6 Dec, 11-18 Dec Linga/Pré la Joux | skipass-chatel.com same dates | PASS |
| Châtel / Champéry elevations | 1100 / 1050 | live pages | UNREACHABLE (restricted) |
| Whole PdS 19 Dec - 18 Apr | from/to | PdS opening table | UNREACHABLE (live page) |

**transport.json** (9 of 11 lines opened)
| Line | Claim | Result |
|---|---|---|
| Morzine free shuttles | free in Morzine; Pleney start near Super Morzine | PASS (page names a little train, no operator; operator comes from the other source) |
| Balad'Aulps | winter, lines 1 and 2 | FAIL to support: page shows only a summer 2026 timetable (flagged) |
| Montriond line M | timetable is 2025/26 | PASS |
| Y91 | Avoriaz only weekends in winter | PASS |
| Y92 | extra Avoriaz service | PASS (Saturdays and some Sundays) |
| Châtel lines 1-3 | free, ~15/20/15 min | PASS |
| Morgins ski bus | "2024/25 dates only" | FAIL: page gives 19 Dec 2026 - 4 Apr 2027; corrected |
| Champéry shuttles | source ?p=4474 | FAIL: page does not mention them (flagged) |
| TPC Monthey | free with pass at TPC | PASS, but dates are 22 Dec 2025 - 12 Apr 2026 (flagged) |

**lifts_official.json (10 sampled, seed 6: idx 0,9,20,37,66,81,95,120,124,146)**: names, code prefixes, sub-areas and Swiss numbers all point at the live resort pages: 9 UNREACHABLE (restricted). Idx 146 (Mont-Chéry gondola, Les Gets, source Handiski PDF): FAIL to support, PDF does not name it (flagged). Extra Les Gets check against the PDF: La Croix, Chavannes Express, Chavannes (gondola), Nauchets, Ranfoilly, Perrières, Grains d'Or and La Rosta appear; types PASS; the Chavannes Express altitudes (1168/1616) and seat counts not in the PDF: UNREACHABLE.
**runs_official.json, links_official.json, day_planner.json, live_sample.json**: sources are the live pages: all UNREACHABLE (restricted). Internal check only (names exist).

## Fixes made
| File | Record | Before | After | Source |
|---|---|---|---|---|
| transport.json | Morgins winter ski bus | note "2024/25 dates seen only"; no season | season 2026-12-19 to 2027-04-04, frequency 15/30 min, line roles | regiondentsdumidi.ch ski-bus page |
| transport.json | TPC, Balad'Aulps, Champéry shuttles, Montriond | no caveats | confirm_note / season notes | pages above |
| day_planner.json | beginner zones | run names "Zone Débutants (Pleney)", "(Nyon)", "La Belette" not in runs_official | exact names "Zone Débutants", "La Belette Superieure/Inferieure" | runs_official.json |
| lifts_official.json | 137 rows + file | null dimensions without confirm | `confirm: true` + note, file-level note; Les Gets notes | pack's own nulls |
| runs_official.json | 245 rows + file | null dimensions without confirm | `confirm: true` + note, file-level note | pack's own nulls |
| links_official.json | 29 rows | no `checked` | `checked` = file date | file header |
| huts.json | Tseudron, Chez Crépy, Barbossine | no caveat | confirm_note | offer pages |
| area_info.json | stats_official | 209 vs 196-197 | also notes "200 lifts" on skipass-chatel.com | that page |

## Still open
Hut icon count and positions on the 2026/27 piste map; huts `near`, `ele_m`, hours, websites (all null); Les Gets runs, Torgon and Abondance lists; all lift/run dimensions, ride times, validation runs; village boxes (11 null); transport stops, coordinates, 2026/27 timetables, lift_access; day_planner classic routes, famous runs, lunch tips, freeride, sun tips; avalanche bulletin URL; OSM spot-check of 5 huts (main team); Les Gets live list from about 12 Dec.
Owner decisions: (1) whether the Lead may ask the PdS operator for permission to read the pages more often or for a lift/run dataset; (2) Torgon sub_pack (switzerland vs chatel pass area); (3) replace the text `source` on huts/spots with real offer URLs (pattern shown above).

## Field-name differences between files
Lifts use `name_feed`, `code`, `type_letter`, `resort`, `sub_area`, `sub_pack`; runs use `colour`, `feed_colour`, `kind`, `status` (no `code`); links use `sector` (not `sub_area`) and no `status`; huts use `village` plus `sub_area` (equal to village), spots only `village`; huts/spots carry `offer_id` and `basis`; spots/huts phone is one string with comma-joined numbers; `source` is a string or a list; lifts count key `count_total` vs runs `count_total` + `count_other_lines`; build_hints liftAreas keys are "resort / sector"; build_hints towns use `elevation`, area_info.towns use `ele_m`; later_adds_places has no `sub_pack`, `source`, `checked`.
