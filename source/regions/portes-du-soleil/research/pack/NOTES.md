# Les Portes du Soleil (France / Châtel / Switzerland): notes

Session 5, checked 2026-12-03. Slug `portes-du-soleil`. One pack, split into three sub-packs by a `sub_pack` field on every row: `france` (Avoriaz, Montriond / Lindarets, Morzine, Les Gets), `chatel` (Châtel, La Chapelle-d'Abondance) and `switzerland` (Champéry, Les Crosets, Champoussin, Morgins, Torgon).

## Sources
- **Lifts, runs, links, sectors:** the per-resort live pages on en.portesdusoleil.com (server-rendered HTML; read once on 3 Dec 2026). They list names, types and colours only: no lengths, drops, altitudes or seats.
- **Huts and spots:** the official offers pages on the same site (name, coordinates and phone from the page markup; 497 pages with food-related slugs read, 203 restaurants kept, 186 in scope).
- **Seasons:** the site's opening table; Swiss closing dates from shop.skipass-pds-ch.ch; Châtel pass area from skipass-chatel.com.
- **Transport:** morzine-avoriaz.com, haute-savoie-tourisme.org, chatel.com leaflets, regiondentsdumidi.ch, skipass-pds-ch.ch (titles and snippets; leaflets not read in full).
- **Totals:** avoriaz.com ski-area page (via scouting report).
- **Aggregators (gap-fill only, marked confirm):** skiinfo.fr (Torgon dates and counts), remontees-mecaniques.net and the official Les Gets Handiski PDF (Les Gets lift names).

## Decisions
- Split by sub-pack, one build. Abondance and Saint-Jean-d'Aulps / Roc d'Enfer are later adds, but the Saint-Jean lists were read anyway and kept in `later_adds.json` (15 lifts, 32 slope rows). La Chapelle-d'Abondance is in scope because it is lift-linked (Braitaz, Crêt-Béni, link to Torgon).
- `name_feed` keeps the live-page spelling; `name` is cleaned (code prefix and odd capitals removed). `code` keeps the French lift code (Td6, Tsd, Ts3, Tk, Tlc, Tph, Tapis).
- Slope rows that are parks, luges, ski routes, boardercross, snowcross or night lines are `kind: other` and not counted as runs (39 rows). The feed gives them a colour, kept as `feed_colour`.
- Hut vs spot is decided by name keywords and position (mountain restaurant, refuge, buvette, Les Crosets / Champoussin, Pré la Joux area, etc.). All `confirm: true`. Spot kind (bar / restaurant) is inferred from the name only. No hours are copied (the source gives none for winter).
- Two coordinate placeholders (46.0, 6.0) at Torgon "Bar La Piste" were dropped.
- Les Montriond runs and lifts sit on the same page as Avoriaz and are filed under "Avoriaz / Montriond" by sector (Lindarets/Mossettes sector is on the Montriond commune).

## Conflicts
| Item | A | B | Used |
|---|---|---|---|
| Lifts | 209 (Avoriaz page, scouting) | 196-197 (skiinfo, travelski) | both shown; own count is partial (147) |
| Distance | 600 km | 650 km (same Avoriaz page meta) | both shown |
| Swiss opening | 18 Dec (PdS table) | 19 Dec (Swiss ticket shop) | 18 Dec Swiss, 19 Dec area |
| Torgon season | 19 Dec (PdS table) | 2 Jan - 29 Mar (skiinfo, aggregator) | unresolved |
| Swiss lift totals | 17 + 19 (PdS pages) | 32 (regiondentsdumidi.ch) | PdS pages used; the Swiss page may count bike or fun lines, or lifts missing from the PdS pages (confirm) |
| Châtel opening | 5-6 Dec partial, 19 Dec full (PdS) | 4 Dec (skiinfo) | PdS |

## Gaps (what Session 6 or the main team must know)
- **Lift altitudes, lengths, ride times, seats (except the code prefix), run lengths, drops and validation runs: all null.** The live pages have none. Needs the 2026/27 piste maps or lift-operator pages (Avoriaz lift company SERMA, Châtel, Portes du Soleil Suisse, Les Gets).
- **Les Gets:** only 9 lifts hand-listed (confirm); no runs. The live feed shows only summer sectors until about 12 Dec: re-read then.
- **Torgon, Abondance:** no lift or run list.
- **Huts:** not the piste-map icon list. Icon count, hut elevations, nearest lift and run, hours, websites unknown. Les Gets has 1 hut, Morzine 5, Avoriaz 3: clearly short. The official site's list covers only places that registered an offer page.
- **Spots:** 111 restaurants and bars, no clubs or après identified. No shops, lodging excluded.
- **Transport:** no stop coordinates, no 2026/27 timetables, no `lift_access`.
- Village boxes (OSM blocked), town elevations (only 5 sourced), OSM spot-check of 5 huts (main team; the 8 re-read in VERIFY.md were checked against the source page, not OSM).
- Day planner is thin: no classic routes, famous runs, lunch tips, freeride zones or sun tips (no source read).
- Pass and ticket facts not researched beyond the two-pass note in `area_info.json`.

## Later adds
Abondance; Saint-Jean-d'Aulps / Roc d'Enfer (data already in later_adds.json); Val-d'Illiez village; Troistorrents; Torgon lifts; Les Gets runs.

## Checklist (plan section 2)
- [~] lifts_official.json (147 rows; names and types only; Les Gets partial)
- [~] runs_official.json (228 runs + 39 other lines; names and colours only)
- [~] huts.json (75, heuristic)
- [~] spots.json (111, heuristic)
- [~] transport.json (partial)
- [x] live_and_transport.md, terms.md, live_sample.json
- [~] area_info.json, day_planner.json (thin), build_hints.json (no village boxes)
- [x] NOTES.md, STATUS.md, VERIFY.md
- Extra files: `links_official.json`, `later_adds.json`, `later_adds_places.json`
