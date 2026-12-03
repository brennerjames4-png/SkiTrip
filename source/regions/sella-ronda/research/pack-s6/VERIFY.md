# VERIFY (Session 6, fresh check): Sella Ronda

Checked 3 Dec 2026 by the Session 6 Lead plus three fresh fact-check agents (V4a lifts/runs/area_info, V4b huts/spots, V4c transport/day_planner). The old self-check by the Session 2 verifier is kept as `VERIFY-selfcheck.md`. Scripts: `scripts/sella_xref.py` (cross-references), edits in `S6_corrections.json` (applied by `apply_s6_corrections.py`).

## Headline verdict
**PARTIAL, usable.** All 8 JSON files parse and every count matches. Cross-references hold. Of about 90 facts re-read against official pages, almost all match; 5 wrong or unsupported values were fixed or flagged (below). Dolomiti Superski (DSS) pages are Cloudflare-blocked for automated reads, so DSS-only facts (lift hours/seasons, run colours/numbers) could not be re-read this time: they stay as checked in Session 2 against the saved raw DSS tables (0 mismatches then). Still open from earlier sessions: hut-icon count by eye, stop coordinates and walk distances, Val di Fassa spot coordinates, village boxes from OSM.

## Checklist
| # | Item | Verdict | Why |
|---|---|---|---|
| 1 | Every official lift and run in the files, each with a source | PASS | 136 lifts, 267 runs, each with a source URL; DSS-only fields not re-readable now. |
| 2 | Every hut icon on the 2026/27 piste map in huts.json | FAIL (stated honestly) | `piste_map_hut_count` is a name count from the PDF text (floor). 7 Belvedere/Pecol huts `on_official_map: null`, 8 labels unresolved. Needs a person counting icons on the four PDFs. |
| 3 | Every village has spots and a box | PASS | 13 villages, 64 spots, 13 boxes. Boxes are approximations (centres plus padding): replace with OSM extents. Ortisei/Santa Cristina boxes flagged by the old verifier. |
| 4 | Season dates per sub-area, conflicts | PARTIAL | Four sub-areas dated. Marmolada 4 Dec is a press report, the operator says "December"; Sass Pordoi (103) start 22 Dec unverified (`confirm`). |
| 5 | Live source found, sampled, terms checked | PASS | DSS live pages sampled; verdict unclear (Cloudflare 403, robots allow), valgardena.it restricted. |
| 6 | Transport between all bases | PARTIAL | 31 lines, 21 village links, 32 lift_access rows; 9 rows without nearest stop; `walk_m` null; 195 of 206 stops without coordinates. |
| 7 | `checked` dates, URLs, `confirm` on guesses | PARTIAL | Per-entry on spots, huts, lifts, runs, lines; file-level on area_info, lift_access, day_planner. |
| 8 | Coordinates sane | PARTIAL | Tested spot/hut/stop coordinates match their pages exactly. 12 huts and 23 spots have none (confirm). All Val di Fassa spots null. OSM spot-check of 5 huts left to the main team. |
| 9 | All JSON parses | PASS | 8 of 8 (`python3 -I`). |

## A. Mechanical
| List | Rows | Pack counter | Result |
|---|---|---|---|
| lifts | 136 (VG 47, AB 47, AR 23, VF 19) | NOTES 136 | match |
| runs | 267 (VG 103, AB 100, AR 38, VF 26) | `counts` | match |
| huts | 105 | NOTES 105 | match |
| spots | 64 | `counts` | match |
| transport lines / lift_access / village_links | 31 / 32 / 21 | NOTES | match |
`confirm: true` now on 94 lifts and 261 runs (nulls are flagged). Field-name differences between files: lifts use `number` + `sub_area`, runs the same; huts `near` is a free list; transport lines use `id`; no renames made (Livigno example never seen).

## B. Cross-references (`sella_xref.py`)
- `liftAreas` in build_hints equals lifts_official per valley: 45/47/23/19 distinct names; Val Gardena has 47 rows but 45 distinct names (two shared names, stored as flagged). Nothing missing, nothing extra.
- lift_access: 32 rows, 9 without nearest stop (matches the stated 9).
- Huts `near`: one reference not found: `('Alta Badia', 27, 'Incisa')`. It is lift 27 Incisa of **Arabba-Marmolada** (a tag slip in my own check script, not a pack error).
- Observations: Restaurant Armentarola lies outside the San Cassiano village box; its phone equals La Locia's (check). 12 huts and 23 spots lack coordinates.

## C. Facts log (re-read in this session)
**lifts_official.json (V4a, 10)**: Val 703 m / 2 seats, Larciunei 290, Risaccia 2 483, Gran Paradiso 8 seats / 987, Parallel 631, Portados, Sass Becé: PASS. **Col Pradat (AB 45)** length 514 m: FAIL, skiresort.it shows 611 m. **Piz Sorega (AB 11)** length 1659 m: FAIL, page shows 1,728 m. **Sass Pordoi (VF 103)** base/top 2240/2945 vs fassa.com 2,239/2,950, length 1,487 and season start 22 Dec not found: FAIL/unverified. Opening hours: UNREACHABLE (DSS).
**runs_official.json (V4a, 10)**: Saslong, Cir, Ciampinoi 3, Bravo, Falk, La Longia, Gran Risa, Fodoma: PASS. Bellunese drop 1,815 m: source gives top 3,265 / bottom 1,450 and "more than 1,800 m": unverified (it equals top minus bottom). Biok/Paprica colours: UNREACHABLE (DSS).
**area_info.json (V4a, 10)**: valley statistics C1-C5 PASS; loop 39.6 km PASS; "about 26 km on skis" not on altabadia.org or fassa.com: unverified. Corvara 1568 m, Campolongo 1875 m PASS; Marmolada/Arabba dates PASS.
**huts.json + spots.json (V4b, 41 PASS)**: Moritzino hours FAIL (only "dinner Wed/Sat" confirmed; dates and times not on the page); Pralongiá ele 2157 vs page "about 2,200 m"; La Tambra 1920 m and La Crusc 2045 m, La Fraina 2003 m elevation not on their pages; Ciaulonch "Daily" not stated; Pralongiá hours dates not on page; Pizzeria Caterina and Ariston not found again (paginated list); two spots UNREACHABLE.
**transport.json, day_planner.json (V4c)**: ab-466-3 last departure 17:20 not found (page shows 17:34/17:42); fa-trenino-canazei morning departures to 11:40, not 11:30; fa-4 has two low-season periods (03.12-18.12.2026 and 15.03-04.04.2027), not one range; pass services 471/472/473 are not on the 2027 winter list but "no winter bus" is not proven (bus 465 runs 13.12.2026-16.06.2027); vg-skibus12 Guest Pass "free" is inferred; ab-460 times not reliably readable; Saslong "closed 14-19 Dec": only race days 18-19 Dec confirmed; Sella Ronda "about 26 km on skis" and "about 6 h" attribution unverified (altabadia.org 4-4.5 h, fassa.com 5-6 h).

## D. Fixes made (all with `fixed_s6` on the record)
| File | Record | Before | After | Source |
|---|---|---|---|---|
| lifts | AB 45 Col Pradat | length 514 m | 611 m, `confirm` (aggregator) | skiresort.it |
| lifts | AB 11 Piz Sorega | length 1659 m | 1728 m, `confirm` | skiresort.it |
| lifts | VF 103 Sass Pordoi | not flagged | `confirm`, `conflict_note` (values unchanged) | fassa.com |
| runs | Arabba-Marmolada Bellunese | no note | `confirm`, note (value unchanged) | DSS Super Stories |
| huts | Moritzino, Ciaulonch, Pralongiá, La Tambra | | `confirm` / notes, values unchanged | altabadia.org, valgardena.it |
| spots | Pizzeria Caterina, Bar Pizzeria Ariston | | `confirm_note`, values unchanged | altabadia.org |
| transport | ab-466-3 | last 17:20 | null (candidates 17:34/17:42), `confirm` | suedtirolmobil PDF |
| transport | fa-trenino-canazei | to 11:30 | to 11:40 | fassa.com PDF |
| transport | fa-4 | one range | two low-season periods | fassa.com PDF |
| transport | pass-471/472/473, gaps[0] | "no winter bus" | "not on the 2027 winter list; status unconfirmed" | suedtirolmobil |
| transport | ab-460 | | `confirm_note` | |
| day_planner | Saslong | "Closed 14-19 Dec" | race days 18-19 Dec only, `confirm` | saslong.org |
| day_planner | Sella Ronda route | "about 26 km", "about 6 h" | marked unverified, sourced hours given | altabadia.org, fassa.com |
| area_info | stats.sella_ronda_loop_note | | unverified part marked | altabadia.org |
The earlier (Session 2) fixes 1-6, 8-10, 12 stay applied.

## E. Still open
1. Hut icon count by eye (four 2026/27 PDFs). 2. Stop coordinates, `walk_m`, nine lift_access rows without a nearest stop. 3. Val di Fassa spot coordinates (all null). 4. Village boxes from OSM building extents; spot-check 5 huts against OSM (blocked here). 5. DSS facts (hours, season, colours) not re-readable: re-check from a normal browser. 6. Live terms: DSS unclear, valgardena.it restricted: read once a day until tested. 7. Sass Pordoi season start and length; Moritzino hours; La Tambra, La Crusc, La Fraina elevations.
