# SCOUT: West areas (Andorra, Bulgaria, plus the France, Switzerland rows)

Written by the Scout (card B, Haiku), 7 Dec 2026, branch `release/areas-west` at `4ed3a61`; saved by the Lead (the Explore agent cannot write files). Paths are relative to the worktree root. "Copy" means a generated or synced mirror: edit the source, then run the sync. No network calls were made: the Andorre id, the Météo-France aggregate contents and Open-Meteo coverage are unverified here.

Key correction: this branch already contains the five-more-areas merge (`8cfa4d4` includes `1052435`). `ch`/`ge` schemes, `slf`, per-id avalanche ownership, the currency code and the `countries` checks are in place.

## Section 3 table, row by row

| # | Item | file:line | What the code does now | Should read from |
|---|---|---|---|---|
| 1 | Piste scheme (`difficulty`) | `source/pipeline/regionkit/pistes.py:24` `SCHEMES = {'it':'B','at':'B','ch':'B','fr':'G','ge':'G'}` | Value = the app kind for OSM `novice`. | Add `'ad'` and `'bg'`. `ad` likely `'G'` (confirm from the Grandvalira map). `bg`: `'G'` if Bansko has green runs, else `'B'`. Decide from research. |
| 1 | Unknown scheme fails loudly | `pistes.py:136` (`osm_kind` raises `ValueError`); `source/pipeline/build_region.py:134-138` (`sys.exit` on region or subArea scheme); `source/pipeline/assemble.py:74-77` (`bad()`) | Loud in all three places. | Nothing to change. All read `SCHEMES`. |
| 1 | Every place a scheme key is listed | `pistes.py:20-23` (comment); `assemble.py:61-64` `piste_schemes()` (regex reads `'key':` from line 24: keep keys lowercase, single-quoted); `tests/foundation/pistes_check.py:15-18` (loop of `(scheme, novice)` pairs); `pistes_check.py:20` (unknown `'xx'` must raise) | The app has no scheme list: its colour contract is the letters G/B/R/K/U/P. | Add `ad`/`bg` to `SCHEMES`, the comment, and the test loop. Nothing in `db/` lists schemes. |
| 2 | `meteofrance` block | `source/app/avalanche.js:61-69` (comment 61-65, `meteofrance:` 66, `ids:/^FR-/` 66, `urls` 67 uses the EAWS `-FR.json` aggregate on avalanche.report) | No Alps-only massif list: the only filter is `^FR-`. An Andorra id with an AD-/ES- prefix is rejected by `sourceFor` (`avalanche.js:84`): fail closed. | Andorre can be a region id only if its EAWS id appears in the FR aggregate. Then widen the regex (or a list). Then `node db/sync_conditions.mjs`. Unverified: whether the aggregate includes Andorre. |
| 2 | Area with no avalanche source ("not rated") | `source/regions/gudauri/region.json`: no `avalanche` key. `source/app/cond.js:65` returns early; `cond.js:85` shows the no-source text; `db/api/index.mjs:1167-1177` (`condFromDb`) returns null, `index.mjs:1181` 404 "No conditions for this area". Weather still works (`WX_AREAS`, `index.mjs:571`). | Handled, no crash. | Same pattern for Bansko (and Andorra if no bulletin). |
| 2 | Trip API side for meteofrance | `db/api/index.mjs:841` (synced copy); `index.mjs:1168-1173` (`condFromDb` id format + `sourceFor` ownership); `db/sync_conditions.mjs:16-21` (rejects unknown source or unowned id) | `sync_conditions.mjs --check` passes. | Edit `avalanche.js`, then sync. Never hand-edit the copy. |
| 3 | `places.py` `lift_access` with `stop: null` | `source/pipeline/regionkit/places.py:132` `a['stop'].split(';')` | **Confirmed** crash (`None.split`); missing key → `KeyError`; `a['lift']` (`:128`) same if absent. | `(a.get('stop') or '').split(';')`; consider a warning for an empty stop set. |
| 4 | `build_region.py` validation report, row without `drop_m` | `build_region.py:228` (unmatched run: `v['drop_m']`, `v['length_m']`); `:229` (matched: `report.pct`); `:233` (table) | **Confirmed** crash; also `length_m`. `report.py:72-73` `pct` already returns NaN on a falsy denominator. | `v.get(...)`, show "—"; label "no drop_m" rather than "outside 5%". |
| 5 | Weather model per area | `source/app/wxpoint.js:29-32` (`CHAIN`: `meteoswiss_icon_ch1/ch2`, `italia_meteo_arpae_icon_2i`, `icon_d2`, `meteofrance_arome_france_hd`); `wxpoint.js:37-41` (unknown model passed through as `models=<m>,best_match`); trip API copy `db/api/index.mjs:457-459`; default `db/sync_wx.mjs:13` (`w.model || 'best_match'`) | Per-area only, nothing country-specific. **Silent fallback:** `index.mjs:1161` `dbModel` turns any name not in `CHAIN` into `best_match` while the app keeps the name. | AD and BG: `best_match` unless a request shows a gap; Andorra could take `meteofrance_arome_france_hd` if AROME covers it. `source/pipeline/wx_backtest.py:49-51` has per-country model lists (backtest only). |

## Other findings

Done on this branch (no longer blockers): `ch`/`ge` schemes; `countries` check (`assemble.py:~66-72`); currency (`source/app/trip.js:23-35` reads `REG.currency`, default EUR; `assemble.py:90` ISO 4217 check incl. BGN, EUR, CHF, GEL); avalanche per id (`avalanche.js:84-85`); `slf` (`avalanche.js:74`); no silent `Europe/Rome` (`avalanche.js:34` throws on missing `tz`); sync checks (`db/sync_conditions.mjs:18-21`).

Still open from last run (not this plan's job unless hit):
- `source/app/plan.js:398` still adds raw `r.country` to the search haystack (`ccOf(r).map(ccName)` already covers it).
- `db/api/index.mjs:1122, 1127` read the old `country` (old-app response): keep.
- `source/regions/_stub/region.json`: AT / Vienna / `"at"`. New areas copied from the stub inherit Austria: builders must set country, tz, difficulty.
- `source/pipeline/export.py` legacy, Campiglio-only: not a blocker.
- One tz per area: `Europe/Andorra` and `Europe/Sofia` follow EU DST dates: fine.
- Terrain `BEST` keyed by slug (`source/pipeline/regionkit/terrain_src.py:282-284`): new slugs fall back to GLO-30 (card D adds them).
- Lift types: `pistes.py:203` `LIFT_T.get(at,'c')` silently turns an unknown aerialway type into a chair. `train` handled separately (`pistes.py:17`). Builders: check funicular (Funicamp is a gondola despite the name) and cable cars map correctly.
- Non-Latin names: `source/app/index.html:1591` `_tok` strips non-Latin letters. **Keep Bansko names in Latin script** (OSM `name:en` / transliteration).
- Live adapters keyed by slug: `db/api/index.mjs:395-412`. Areas without one just have no live feed.

New or to decide:
- Bulgaria adopted the euro on 1 Jan 2026: Bansko EUR (verify on the operator page).
- A weather model name not in `CHAIN` silently becomes `best_match` on the API: add an `assemble.py` check (C may add it; additive).
- Nothing in `assemble.py` validates avalanche ids; the check lives only in `sync_conditions.mjs`.
