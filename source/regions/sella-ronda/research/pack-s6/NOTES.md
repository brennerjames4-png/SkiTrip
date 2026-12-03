# Sella Ronda: research notes

Slug `sella-ronda`. Session 1 (3 Dec 2026): lifts, runs, huts. Session 2 (3 Dec 2026): spots, transport, live + terms, area info, day planner, build hints, verify. Files follow the field lists in section 2 of the plan (the Livigno example was not available in either session): **rename fields to match `example-livigno/research/` before building.**

## Sources
| What | URL | Access |
|---|---|---|
| Lift lists, winter 2026/27 (number, name, type, seats, season, hours) | dolomitisuperski.com/en/live-info/lifts/{groden-seiser-alm, alta-badia, arabba-marmolada, val-di-fassa-carezza} | **Fails in WebFetch** (client error). Read in the built-in browser on 3 Dec 2026; tables copied to `raw/` (not shipped). |
| Run lists, winter 2026/27 (number, level, name, season) | dolomitisuperski.com/it/live-info/piste/{val-gardena-alpe-di-siusi, alta-badia, arabba-marmolada, val-di-fassa-carezza} | Same: browser only. English `/en/live-info/slopes/...` returns 404; use the Italian path. |
| Official piste maps 2026/27 (PDF) | DSS `dam/jcr:...` links in `raw/BRIEF.md` | WebFetch works but returns a model summary, not raw text; facts double-checked where possible. |
| Valley tourism / lift companies | valgardena.it, altabadia.org, arabba.it, marmolada.com, fassa.com | WebFetch generally works. |
| Town spots | suedtirol.info (Val Gardena map links), altabadia.org ("plan the route" map links), arabba.it, venetoaroundme.regione.veneto.it, fassa.com, venues' own sites | WebFetch mostly works; valgardena.it, val-gardena.com and many altabadia.org detail pages failed. |
| Buses | valgardena.it, altabadia.org, suedtirolmobil / sii.bz.it, fassa.com, dolomitibus.it, kronplatz.com | valgardena.it `/dl/` timetable PDFs are blocked by its robots.txt: not used. |
| Live status + terms | dolomitisuperski.com live-info, robots.txt and legal pages; valgardena.it open-lifts and legal-info | Read in the built-in browser on 3 Dec 2026; see `research/terms.md`. |
| OpenStreetMap / Overpass | n/a | Not reachable from this environment. OSM matching and the 5-hut coordinate spot-check are left to the main team. |

## Decisions
- **Scope** as in the plan: Val Gardena (Selva, S. Cristina incl. Monte Pana, Ortisei incl. Seceda/Col Raiser/Resciesa), all of Alta Badia except Lagazuoi, Arabba–Marmolada, and the Val di Fassa core (Canazei–Belvedere, Passo Pordoi, Campitello–Col Rodella).
- **Later adds:** Alpe di Siusi (lifts 59–83, plus Ortisei–Alpe di Siusi 1, Furdenan 6, Palmer 7, runs Pilat and Direttissima), Lagazuoi/Hidden Valley (Falzarego–Lagazuoi cable car, Armentarola run), Cortina, and in Val di Fassa Alba–Ciampac (131–137), Pozza–Buffaure, Vigo–Catinaccio and Carezza. Alba–Col dei Rossi (130) stays in: it lands at Belvedere.
- **Numbering:** each valley numbers lifts and runs separately and the numbers collide, so the key is always sub_area + number. Val Gardena gives numbers to almost none of its runs on DSS; name is the key there.
- **Lifts listed by two valleys:** Passo Campolongo (24 Cherz 1, 25 La Vizza, 27 Incisa, 28 Masarei, 31 Cherz 2) are kept under Arabba–Marmolada (`also_listed: Alta Badia`). Lift 42 Val Setus (Passo Gardena) is kept under Alta Badia (`also_listed: Val Gardena`). Col Rodella / Passo Sella lifts 151–154 and 156 are kept under Val di Fassa (they also appear on the Val Gardena page).
- **Arabba–Marmolada opening conflict (28 Nov vs 4 Dec): settled.** The DSS lift table gives 4 Dec 2026 for Arabba's main lifts (12 Dec for Padon, Mesola, Sass de la Vegla and Antercrëp). Porta Vescovo (1) and Carpazza (9) run to 18 Apr 2027, Lezuo/Fodom/Maria/Alpenrose (124–127) to 11 Apr, and the rest to 4 Apr. 28 Nov is the DSS-wide season start (Plan de Corones etc.), not Arabba's. Marmolada cable cars: DSS gives no dates yet (confirm).
- **Val Gardena / Alta Badia / Val di Fassa:** 4 Dec 2026 – 4 Apr 2027 on DSS. Some lifts open early on 28 Nov (Puntea, Plan da Tieja, La Crusc 1 and Baby La Crusc), Dantercepies on 2 Dec, and a handful of Selva lifts on 3 Dec.

## DSS data quirks the builder must know
- Pradel–Salei (155) shows last season's dates (04/12/25–07/04/26). Vigo–Ciampedie (out of scope) shows 04/12/27. Many Selva runs (Plan de Gralba, Passo Sella, Saslong, Sochers) still carry 2025/26 dates.
- Number 40 is used for both Dantercepies II and the Mickey Mouse carpet.
- Hours `00:00 - 00:00` = not published (Plan da Tieja 16, Avisio 162).
- Col de Lin (161) closes 13:00–14:00 for lunch.
- Skibus rows appear in the DSS lift tables (Saltria–Monte Pana, Sompunt–Piculin 900/901, Campitello–Pozza): recorded in `skibus_on_lift_lists` for Session 2's transport work.

## Live source (Session 1 note; full write-up in research/live_and_transport.md)
DSS live-info pages render server-side HTML tables: rows `tr.tr-open-item` / `tr.tr-close-item`; lifts have `span.nr`, `p.title`, `p.type-lift`, `p.status`, `p.season > time[datetime]`; runs have `p.level.{easy|medium|hard} > span` (number), `p.title`, `p.status`, `p.season > time[datetime]`. Sector headings sit above each table. A Winter/Summer switch is shown (`button.winter-btn` / `.summer-btn`); the winter tables are visible by default in December. WebFetch is blocked, so a server-side fetch needs testing by the main team; terms not yet read.

## Session 1 results (3 Dec 2026)
| File | Count | Coverage | Main gaps |
|---|---|---|---|
| `lifts_official.json` | 136 lifts (Val Gardena 47, Alta Badia 47, Arabba–Marmolada 23, Val di Fassa 19) | season, opens/closes from DSS for all but 2; length 135; ride time 116; seats 103; base/top altitude 63 | Altitudes and ride times mostly from skiresort.info/.it (labelled gap-filler in `*_source`), since the official sites don't publish them. 92 rows `confirm`. `hours_by_date` empty: no source publishes in-season hour changes. Map-only lifts in `on_map_not_on_dss`. |
| `runs_official.json` | 267 runs (VG 103, AB 100, AR 38, VF 26) | number/colour/season from DSS for all | Length/drop official for only 9 (DSS and maps don't publish them). The pipeline computes them from OSM geometry, so this matters only for cross-checks. 110 seasons null (stale or blank on DSS). 4 colour conflicts flagged. |
| `huts.json` | 105 huts (VG 42, AB 32, VF 16, AR 15) | coords 93 (official pages or the hut's own map link), phone 101 | Icon counts are **name counts from the PDF text layer** (VG 41, VF 8, AB 35, AR 5), a floor. **Count the hut icons by eye on the 2026/27 maps.** Val di Fassa 2026/27 map has no readable hut names, so 7 Belvedere/Pecol huts have `on_official_map: null`. 12 huts have no coords (confirm). 8 map labels unresolved (`unresolved`). |

Other findings:
- New for 2026/27: Abrusé (18) and La Para (22) in Alta Badia are new platter lifts (source skiresort.it; the DSS release names no lifts). Nothing new among the in-scope Val Gardena and Val di Fassa lifts. A 16-person Ciampinoi gondola is approved but not scheduled.
- Conflicts flagged in the files: Alta Badia/Arabba lift 24 is Cherz 1 (4-seat) on DSS but Cherz II (2-seat) on both piste maps. Kristiania seats are 4 on fassa.com and 6 on DSS (kept 6). Cabin sizes differ for 102, 103 and 141. Sponata hut is closed for winter 2026/27.
- Marmolada cable car: the operator (funiviemarmolada.com) gives "December 2026, snow permitting" to 4 Apr 2027; 4 Dec is the planned start reported by mondoneve.it (confirm). It runs 1,446 → 2,944 m to Serauta. Middle station at Banc.
- Link lifts between valleys are tagged `link_lift`. Last-ride time = DSS closing time; no separate "last link" times are published.


## Session 2 results (3 Dec 2026)
| File | Count | Main gaps |
|---|---|---|
| `spots.json` | 64 spots in 13 villages (Selva 7, S. Cristina 1, Ortisei 7, Corvara 8, Colfosco 6, La Villa 7, S. Cassiano 4, Badia 6, Arabba 5, Malga Ciapela 1, Canazei 5, Alba 4, Campitello 3) | 23 have no coordinates, including **all of Val di Fassa** (fassa.com publishes none). Hours are mostly season ranges, not daily times. Santa Cristina and Malga Ciapela are thin. No Selva night club confirmed. |
| `transport.json` | 31 lines (VG 14, AB 6, AR 3, VF 6, plus 3 summer-only pass lines kept for reference), 206 stop entries, 32 `lift_access`, 21 `village_links` | **Only 11 stops have official coordinates** (Alta Badia). No operator publishes stop coordinates, and OSM is unreachable from here: the main team must add stop positions from OSM. `walk_m` null everywhere (unpublished). VG skibus 11/12/13/21 times are in robots-blocked PDFs. |
| `live_and_transport.md`, `terms.md`, `live_sample_lifts.html`, `live_sample_slopes.html` | DSS live-info: lifts (EN) + runs (IT) per valley, server-rendered HTML; markup documented; trimmed samples saved | **Cloudflare challenges cookie-less requests (403)**: test a server fetch. Terms verdict: DSS **unclear** (no website-use terms; robots allows), valgardena.it backup **restricted**. |
| `area_info.json` | 4 seasons, 18 towns (13 villages + 5 places/passes), weather point at Passo Pordoi | Village coordinates are from GeoNames (gap-filler, confirm). km_total and by_colour left null: dolomiti.it and altabadia.org disagree and cover more than our scope. Per-valley figures are given with sources. |
| `day_planner.json` | 5 beginner zones, both Sella Ronda loops (16 / 17 lifts, all matched to `lifts_official.json`), 9 famous runs, 10 lunch tips (all in huts.json), 2 freeride zones, Euregio + ARPAV avalanche bulletins | Loop lift sequences are from a WebFetch summary of the DSS SellaRonda map legend: confirm by eye. Loop length: sources say 30 to 49 km; 39.6 km kept (altabadia.org). `book_ahead` null, `sun_tips` empty, freeride aspects null (nothing sourced). |
| `build_hints.json` | liftAreas (all 136 lifts), numberedAreas, 13 village boxes, 18 towns, bbox, origin, tz Europe/Rome, difficulty `it`, defaults (walk run Gran Risa 17, from Corvara, to Ütia La Tambra) | Village boxes are built from village centres plus hut/spot coordinates, padded 600 m: **replace them with OSM building extents** when building. The bbox was widened in the cross-check to [46.41194, 11.64872, 46.62472, 11.96388] so it covers Ortisei. |

## Session 2 decisions and conflicts
- **No winter bus over the passes** (Gardena, Sella, Pordoi, Campolongo) was found. Lines 471/472/473 and B129/B130 are summer only. A skier stuck in the wrong valley after the last lift has valley buses via Bolzano/Brunico or a taxi. The app should warn about last links (see `day_planner.json` `last_link`).
- **Val di Fassa ski buses are paid** and not included in the skipass or Guest Card. Val Gardena and Alta Badia buses are free with the Guest Pass, except the Monte Pana–Saltria shuttle and the Badia/Piculin 900/901 line.
- Bus start dates conflict between sources: 466 (3 vs 13 Dec), 355/358 (4–5 vs 13 Dec), skibus 11/13 (20 vs 21 Dec). All flagged `confirm` in transport.json.
- Avalanche bulletins: Euregio (avalanche.report) covers South Tyrol and Trentino. Arabba–Marmolada is in Veneto, covered by ARPAV Centro Valanghe di Arabba (URL to confirm).
- The weather point is our choice (Passo Pordoi, at a hut's coordinates). It is not an official station.
- Live data: show DSS status only. Season dates come from our files, because DSS rows carry stale dates (see quirks above).

## Checklist (section 2)
- [x] Every official lift and run is in the files, each with a source
- [ ] Every hut icon on the official 2026/27 piste map is in huts.json: hut names are covered; **an icon count by eye is still needed** (the PDFs can only be read as text here)
- [x] Every village in scope has spots and a village box (boxes approximate, `confirm`)
- [x] Season dates per sub-area, conflicts settled or flagged
- [x] Live source found, sampled and terms checked
- [~] Transport between all lift bases covered: lines and links are covered; stop coordinates and walk distances are mostly missing (OSM step for the main team)
- [x] Every time-sensitive fact has a `checked` date; every fact has a URL; guesses are marked `confirm: true`
- [~] Coordinates come from official sites or are null, never invented. The exception is village centres from GeoNames (labelled). **Spot-checking 5 huts against OSM is left to the main team.**
- [x] JSON parses (all 8 files, 3 Dec 2026)
- Verifier (fresh agent, 3 Dec 2026): 70 facts checked, 66 confirmed, 3 wrong, 1 unreachable. All 136 lifts and 267 runs match the raw DSS tables. Full table in `VERIFY.md`.
- Fixed after verification: Selva town point (it was the hamlet La Selva), Santa Cristina point and box, Ortisei box, Badia/Pedraces point and elevation, wrong La Crusc lifts in the Val Gardena season note, Marmolada start attribution (lifts 41/43, area_info, NOTES), Piz Seteur closing date (5 Apr), Bar Manuela source/website/hours, N352 night bus times, `checked` dates on per-entry items, and confirm flags on Curona, Edelweiss, Toccami, Fodoma and four spots without phones.
- Left open (in VERIFY.md): hut icon count by eye; stop coordinates and `walk_m` (OSM step); 9 `lift_access` rows without a nearest stop; Val di Fassa spot coordinates.

## Checklist (Session 1 part, kept for history)
- [x] Every official lift and run is in the files, each with a source (DSS winter tables, 3 Dec 2026)
- [ ] Every hut icon on the official 2026/27 piste map is in huts.json: names covered, **icon count by eye still needed**
- [ ] Spot-check 5 huts against OSM: left to the main team (OSM unreachable here)
- [x] Every time-sensitive fact has `checked`; unknowns are `confirm: true`
- [x] JSON parses (all three files)
