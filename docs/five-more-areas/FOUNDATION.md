# Phase 0: Foundation (agent C), branch `five/foundation`

**Handback (6 Dec 2026): done.** All 8 Phase 0 items are in, and every existing test passes with the same known failures as `screens/BASELINE.md`. The Campiglio and Les 3 Vallées after-screenshots match the before-screenshots pixel for pixel, apart from the known moving-object noise. The AT+CH fixture area renders the brief. Nothing pushed, merged, applied or deployed. Left for others: the area builders set the new region.json keys for each area (list below). The go-live items are at the end.

## What changed (files)

| File | Change |
|---|---|
| `source/app/avalanche.js` | `slf` source (SLF CAAMLv6, CC BY 4.0, `slfText` prose mapping). Every source has `ids` (owned region IDs): euregio `^(AT-07\|IT-32)(-\|$)`, aineva `^IT-(23\|25)(-\|$)`, at-08 `^AT-08(-\|$)`, meteofrance `^FR-`, slf `^CH-`. `sourceFor` returns the owning listed source or **null** (fail closed). New `idsFor`, `credits`. AINEVA fetches a latest + dated pair per region group (IT-25, IT-23), with its issuer and credit per group. `ymd`/`localHour` throw without a tz (no `Europe/Rome` default). `assess` fails closed with `reason: 'no-tz'`. |
| `source/app/cond.js` | Uses `idsFor` (fixture mode) and `credits` (help line). |
| `source/app/condview.js` | A time without tz is shown in UTC, labelled "UTC" (was a silent Rome). |
| `db/api/index.mjs` | Regenerated conditions copy (`node db/sync_conditions.mjs`). Hand-edited outside the markers: `condBrief` fetches and parses only each source's own IDs (`urls(now, tz, own)`), and `condFromDb` rejects an area with an ID no listed source owns. |
| `db/sync_conditions.mjs` | Fails on a missing tz, an unknown source key, or an ID no listed source owns. |
| `source/app/trip.js` | region.json `currency` (ISO, default EUR) and optional `tripPrice {price, pm}` drive the price text, input prefixes, Booking.com `selected_currency` + `nflt`, Airbnb `currency` and an `Intl.NumberFormat` formatter (narrow symbol: €, CHF, ₾). A price saved in another currency resets to the default. Euro areas keep the exact same text and links. |
| `source/pipeline/regionkit/pistes.py` | `SCHEMES` table: it/at/ch (novice → B), fr/ge (novice → G). An unknown scheme raises. Official colour word `yellow` → U (Swiss unprepared descents). `subAreas[].difficulty` overrides the scheme per sub-area in `build_runs` (only when set, so existing builds are byte-identical). |
| `source/pipeline/build_region.py` | Exits with a clear message on an unknown `difficulty` or `subAreas[].difficulty`. Passes the overrides as `cfg['_subAreaDifficulty']`. |
| `source/pipeline/assemble.py` | `validate_multi` checks: `country` and `countries` (ISO, distinct, main country listed), piste schemes, `avalanche.source` keys exist in avalanche.js, each region ID owned by exactly one listed source, `currency` in ISO 4217, `tripPrice`. |
| `db/gen_regions.mjs` | The `country` column falls back to `countries[0]` when `country` is missing. |
| `index.html`, `source/app/index.html` | Rebuilt by `publish.py`. These are the only published files that changed: no region files, seeds or Xcode files moved. |
| tests | `tests/conditions/foundation.test.mjs` (9 tests), `tests/foundation/currency.test.mjs` (3), `tests/foundation/pistes_check.py` (64 checks; run with `source/.venv/bin/python`, which needs numpy). |
| fixtures | `tests/conditions/fixtures/slf-caamlv6.json`, `it23-caamlv6.json`, `test-at-ch-calm.json`, `test-at-ch.region.json` (+ README rows) |
| docs | `docs/five-more-areas/SLF.md` (endpoint, licence, attribution, prose, IDs, IT-23), `screens/BASELINE.md`, `screens/before/`, `screens/after/` |

Not changed, on purpose:
- **No existing area's data files** were touched.
- **`_stub`** stays AT / Europe/Vienna / `at`. Those are the true values for its location (47.0 N, 11.0 E is in Tyrol), not template defaults, and changing it would change an existing area's files. New areas copy from Portes du Soleil (plan §3) and must set `country`/`countries`, `tz`, `difficulty`, `currency` themselves. `assemble.py` now rejects wrong values.
- **Picker:** already reads `countries[]`, and CH → "Switzerland" and GE → "Georgia" through Intl (tested). No code change.
- **Time zones:** one per area, as the Lead decided for CH/IT/AT.

## How region.json keys work now (for the area builders)
- `"country": "AT", "countries": ["AT","CH"]`: `country` is the main country and must be in `countries`.
- `"difficulty": "ch"` (allowed: it, at, ch, fr, ge). For a mixed area add `"difficulty": "it"` on each Cervinia/Valtournenche `subAreas[]` entry.
- `"currency": "CHF"` (Zermatt), `"GEL"` (Gudauri), `"EUR"` or nothing (Ischgl–Samnaun, Paradiski, Mayrhofen). For Gudauri, set `"tripPrice": {"price": …, "pm": …}` in GEL from a sourced nightly price. Without it the default is 100 ± 30 in that currency, which is too low in GEL.
- `"avalanche"`: Ischgl–Samnaun `{"source":["euregio","slf"],"regionIds":["AT-07-12","AT-07-13","CH-7121"]}`. Zermatt–Cervinia `{"source":["slf","aineva"],"regionIds":["CH-4222","CH-4224","IT-23-AO-20","IT-23-AO-24"]}`. Mayrhofen: euregio. Paradiski: meteofrance. Gudauri: no key. Check the IDs against the research.

## Test results vs baseline

| Suite | Before | After |
|---|---|---|
| `node --test tests/**/*.test.mjs` | 157 tests, 153 pass, 4 fail (pg-only DB tests) | 169 tests, 165 pass, the **same 4** fail (12 new tests, all pass) |
| Groups (`run-groups-test.sh`) | 10 pass | 10 pass |
| Areas (`npm test`: validate_check, DB test 5 pass, app.check) | pass | pass |
| `tests/areas/*.check.mjs` | pass | pass |
| Chip check | pass | pass |
| perf_verify | 24 PASS, 2 known FAIL (pin label; route focus bold 0) | 24 PASS, the same 2 FAIL |
| `tests/foundation/pistes_check.py` | n/a | 64 checks pass |
| `node db/sync_conditions.mjs --check` | | up to date |

## Screenshots (`screens/before/` vs `screens/after/`, `source/test/pdiff.py`, per area)
- **Campiglio**, 14 shots (desktop + iPhone 390x844): overview, town, route, hut, follow (mobile) are 0.000% different. The rest: walk 0.003%, lift 0.002%, follow (desktop) 0.007%, hut (mobile) 0.001%. That is the moving skiers, cabins and 1 px label noise noted in `phase0_shots.py`.
- **Les 3 Vallées**: overview at desktop and iPhone size are 100% identical.
- Four of the first before-shots caught panels mid-slide because the CPU was busy, so they were retaken from the base page (see BASELINE.md).

## Go-live list (owner confirms at the Check; none of this is done)
1. **Trip API redeploy** (`db/api/index.mjs`: SLF source, per-source region IDs, IT-23). Until then the live API cannot serve CH or IT-23 regions. The nine live areas behave the same either way.
2. **Website:** the rebuilt `index.html` goes out with the release merge (currency-aware trip finder, credits). Re-run `publish.py` after `local/motion-wake` lands (plan §3).
3. **iPhone app build:** the app bundles the page, so the currency change and the SLF credits reach phones only with a new build. Version bump per `docs/RELEASING.md`.
4. **Neon:** no migration needed. The `regions.country` column keeps the main country, and `countries` travels in `region_json` (catalogue path), which the picker already reads. No SQL file was written.
5. **SLF change-notice mailing list** (data@slf.ch): optional. It means contacting SLF, so it is the owner's call.
6. **Confirm** the English name of the Valle d'Aosta avalanche office used in the issuer/credit line (SLF.md).
