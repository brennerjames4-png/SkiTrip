# VERIFY: portes-du-soleil

2026-12-03. Done inline by the same session that built the pack, not by a fresh agent (no agents were spawned). Treat it as a self-check.

| File | Check | Result |
|---|---|---|
| all `.json` (13 files) | parse | all valid |
| lifts_official.json | row counts per resort against the page's own lift counters | Avoriaz/Montriond 35, Morzine 20, Châtel 38, La Chapelle 9, Champéry 17, Morgins 19: all equal (plus 9 hand-listed Les Gets rows, not checkable against a feed) |
| runs_official.json | slope rows per resort against the page's own slope counters | Avoriaz 67, Morzine 45, Châtel 76, La Chapelle 26, Champéry 26, Morgins 27, Saint-Jean 32: all equal (runs + other lines) |
| links_official.json | link rows vs the page's liaison counters | Châtel 6, Champéry 7, Morgins 6, La Chapelle 2: equal to the header totals (header minus lifts) |
| huts.json / spots.json | 8 offers re-fetched from the official site (La Terrasse des Lindarets, Crêperie des Crosets, Chalet de Théo, Refuge du Corbeau, La Poya Avoriaz, La Pive, Refuge des Brochaux, Tovassière) | 8 / 8 match on name, latitude, longitude (5 decimals) and phone |
| live_sample.json | markup strings copied from the live page DOM | taken from the page, not retyped from memory |
| area_info.json | season dates re-read from the site's opening table and the Swiss shop page | match; two conflicts flagged in NOTES |
| transport.json | titles and sources only | not checked beyond the search snippets: no times or stops to test |
| huts.json | hut vs spot split | rule-based: not checked against the piste map |
| lifts_official.json | Les Gets rows | from non-feed sources (PDF, offers page, forum database): marked confirm |
| day_planner.json | beginner picks | rule-based picks, all marked confirm |

Not checked: lift types from the code prefix beyond the icon class; the 10-random-fact re-check per file (done only for huts); OSM positions.

Open points: lift and run dimensions, Les Gets, Torgon, Abondance, hut icon count, stop coordinates, village boxes, OSM spot-check, fresh-agent VERIFY.
