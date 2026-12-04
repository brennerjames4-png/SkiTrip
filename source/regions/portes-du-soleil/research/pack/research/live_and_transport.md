# Live source and transport: portes-du-soleil

Checked 3 Dec 2026 (Session 5).

## Live status

**Primary: the Portes du Soleil site's own per-resort pages.** Server-rendered HTML, no JSON call needed. One page per resort, all under `https://en.portesdusoleil.com/in-winter/openings-slopes-and-lifts/`:

| Page (slug) | Covers | Rows read |
|---|---|---|
| `avoriaz-1800-ski-lifts/` | Avoriaz and Montriond (identical to the `montriond-ski-slopes-and-lifts/` page) | 35 lifts, 67 slopes, 7 links |
| `morzine-ski-lifts/` | Nyon, Pleney, Chamossière | 20 lifts, 45 slopes, 1 link |
| `chatel-ski-lifts/` | Super-Châtel, Linga, Barbossine, Pré la Joux, fun lines, 6 links | 38 lifts, 76 slopes |
| `ski-lifts-la-chapelle-dabondance/` | Braitaz, Crêt-Béni | 9 lifts, 26 slopes, 2 links |
| `champery-lifts/` | Champéry and Les Crosets (the `val-dilliez-...` page shows the same list) | 17 lifts, 26 slopes, 7 links |
| `morgins-ski-lifts/` | Morgins and Champoussin | 19 lifts, 27 slopes, 6 links |
| `saint-jean-daulps-ski-lifts/` | Roc d'Enfer (later add) | 15 lifts, 32 slopes |
| `les-gets-ski-lifts/` | **only 3 links** (Chavannes/Mont-Chéry, Nyon, Pleney) | no lifts or slopes listed |
| `abondance-ski-lifts/`, `torgon-lifts/` | **no live block at all** | none |

The counters in each page header (open/total) match the rows read: 38 / 76 at Châtel, 35 / 67 at Avoriaz, and so on.

**How rows are identified:** by name only, no ids or numbers (Swiss lifts and Champéry runs start with their official number). Names have stray capitals (`Tc super-chÂtel`): lower-case before matching. Resort + sector + name is unique except for a few repeats (`Douanier` green and blue; `Barbossine` run and fun line).

**What a row carries:** type icon class, name, optional hours (`div.horaires`, filled only when open, e.g. `08:45 - 17:30`), status class (`closed`, `prepare` = coming soon, `open`). Slope rows carry `data-color`. See `live_sample.json`.

**Not in the feed:** lengths, altitudes, seats, run drops, lift numbers (except Swiss).

**Update frequency:** not stated on the page. Page also carries weather, snow depth and avalanche risk (x/5) per station point.

**Backups and gaps**
- Intermaps interactive map `https://winter.intermaps.com/portes_du_soleil` is the page's own map. Its data call (`/portes_du_soleil/data?lang=en`) sits under a path that Intermaps' robots.txt disallows (`Disallow: /*/`), so **do not read it**. The session saw the page load it; it was not fetched by script.
- Swiss side: `https://www.regiondentsdumidi.ch/en/lifts-26805/` shows 32 lifts, 57 slopes and 14 border links (InfoSnow icons). Total differs from the PdS page (see NOTES). Robots not checked.
- Les Gets: `https://www.lesgets.com/live/` currently lists only summer sectors (Chavannes-vtt, Chéry-vtt). Re-check once the winter list is switched on (about 12 Dec). robots.txt allows `/live/`.
- Torgon, Abondance: no live list found.

**Recommendation:** read the six main pages once a day (see `terms.md`) and ask the operator before anything faster. Parse by the markup in `live_sample.json`; re-test on a day when lifts are open because hours only appear then. Les Gets needs its own source before launch.

## Transport

See `transport.json`. Partial: line names, operators and sources for Morzine/Avoriaz/Les Gets (free Morzine shuttles, Balad'Aulps, Y91, Y92, Montriond line M), Châtel (three free lines, about every 15-20 min), and Switzerland (Morgins ski bus, Champéry shuttles, TPC train from Monthey). No stop lists, coordinates or 2026/27 timetables were read, so there is no `lift_access` table. Several timetables seen were for 2025/26 or 2024/25.
