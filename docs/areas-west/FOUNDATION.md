# Phase 0: Foundation (card C), branch `west/shared`

**Handback (7 Dec 2026): done.** The app can hold an Andorran and a Bulgarian area: `ad` and `bg` piste schemes, EUR, their time
zones proven through lift hours and the sun. **Both ship "not rated"** (no `avalanche` key): no Andorra source passes our gates
and has a reuse licence, and Bulgaria has no machine-readable bulletin (`AVALANCHE.md`). The new French massifs are named
(FR-12 Alpe d'Huez, FR-03 Chamonix). Every existing test passes with the same 4 DB-only failures; Campiglio and Les 3 Vallées
screenshots match (below); every existing area's files are byte-identical. Nothing pushed, merged, applied or deployed.

## What changed (files)

| File | Change |
|---|---|
| `source/pipeline/regionkit/pistes.py` | `SCHEMES` + comment: `'ad': 'G'` (Grandvalira uses green for beginners: 23 green, 53 blue, 46 red, 20 black on grandvalira.com/en/resort/open-slopes, 7 Dec 2026; own key, same colours as `fr`), `'bg': 'B'` (Bansko: blue/red/black + orange ski roads, no green, banskoski.com/public/en/page/lifts-and-ski-slopes). Existing keys unchanged. |
| `source/app/avalanche.js` (`meteofrance` side only) | `RNAME` += `'FR-03':'Mont-Blanc'`, `'FR-12':'Grandes-Rousses'` (Lead's request; EAWS names). A comment in the `meteofrance` block: the FR aggregate has no Andorre / AD- ids. No new source, no change to `ids`, gates or the `at-05`/`aineva` blocks. |
| `db/api/index.mjs` | Regenerated conditions copy (`node db/sync_conditions.mjs`; `--check` up to date). Not hand-edited. |
| `source/pipeline/regionkit/places.py` | `links()`: a `lift_access` row with `stop` null/missing is logged ("no stop given") instead of crashing on `None.split`; `lift` and `lines` missing no longer raise `KeyError`. Rows that worked before give the same result. |
| `source/pipeline/build_region.py` | Run-validation table: a row without `length_m` or `drop_m` shows "—" and the result "no drop_m" / "no length_m" instead of a `KeyError`. Rows with both values (including 0) give the same text as before. |
| `source/pipeline/assemble.py` | New `wx_models()` and a `validate_multi` check: `weather.model` must be a key of `wxpoint.js` `CHAIN` (else the trip API silently uses `best_match`, SCOUT row 5). All 14 areas pass (13 `best_match`, Campiglio `meteoswiss_icon_ch1`). |
| tests | `tests/conditions/west.test.mjs` (5 tests), `tests/foundation/west_tz.test.mjs` (4), `tests/foundation/guards_check.py` (5 checks), `tests/foundation/pistes_check.py` (+ ad/bg rows, the 3 fixture areas, 4 more rejects: AD-01 under meteofrance, bad scheme, country not in countries, weather model not in CHAIN; 92 checks) |
| fixtures (`tests/conditions/fixtures/`) | `test-ad.region.json` (AD, Europe/Andorra, EUR, `ad`, no avalanche), `test-bg.region.json` (BG, Europe/Sofia, EUR, `bg`, no avalanche), `test-alpe-fr12.region.json` (FR-12 meteofrance), `ad-sma-eaws-2026-02-17.json` + `ad-sma-eaws-2026-12-07.json` (real EAWS AD files, unchanged), `fr-west-2026-12-07.json` (FR aggregate cut to FR-03/FR-12); README rows |
| docs | `docs/areas-west/AVALANCHE.md`, this file, `screens/before/`, `screens/after/` (PNGs only) |

Not changed, on purpose: no existing area's files; `source/app/index.html` and the root `index.html` (rebuilt for the screenshots
into the scratchpad only, then restored: the joint Check runs `publish.py`); `regions/`, migrations, `version.json`; the `_stub`
(still AT / Europe/Vienna / `at`: builders must set the keys below).

## What the fixtures prove
- **AD and BG areas, not rated:** `assess` gives no current bulletin, `allowOffPiste` false, no danger, no credit line; the brief view has no snow table, overlay toggle, routes, verdict or "safe"; `cond.js` shows "There is no avalanche bulletin source for this area yet, so SkiTrip shows no off-piste information here." (same path as Gudauri).
- **Fail closed for Andorra ids:** no source pattern matches `AD-` or `BG-`; `AD-01` under `meteofrance` routes to nothing, the area shows both ids missing; `assemble.py` rejects such a region.json.
- **Why SMA is not wired:** the real AD files' bulletins are current only 16:00–24:00 on the issue day, never at 09:00 or 14:00 on the ski day (date-only `publicationTime`).
- **FR-12 fixture area** renders a current Météo-France brief (danger 1, "Grandes-Rousses", gear and guide lines, Météo-France credit, no prose); FR-03 parses as "Mont-Blanc", danger 2.
- **Time zones** (page code cut from `template.html` and run in a vm): `tzOff` = Andorra +1/+2, Sofia +2/+3, switching 28 Mar 2027 01:00 UTC; `italyNow` hour and season day (what lift hours, closures and the sun use) are local, including Sofia's midnight a day ahead of UTC; the sun peaks due south near local solar noon (Bansko about 12:35, Soldeu about 13:00 on 15 Jan) at the right altitude. Bulletin `ymd`/`localHour`/`skiDay` follow both zones.
- **Currency:** Bulgaria has used the euro since 1 Jan 2026 (ECB press release, 1 Jan 2026: https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr260101~c830245e42.en.html). Bansko's operator prices in EUR ("All prices are in Euro (EUR) and include VAT", adult day pass 2026/27 €45: https://www.banskoski.com/public/en/page/ceni). The trip finder's EUR path is unchanged (`currency.test.mjs`); CHF is already proven by Zermatt.

## region.json keys the builders must set (each new area)

| Area | `country` / `countries` | `tz` | `difficulty` | `currency` | `avalanche` |
|---|---|---|---|---|---|
| Grandvalira | `"AD"` / `["AD"]` | `"Europe/Andorra"` | `"ad"` | `"EUR"` | **none** (not rated; `AVALANCHE.md`) |
| Alpe d'Huez | `"FR"` / `["FR"]` | `"Europe/Paris"` | `"fr"` | `"EUR"` | `{"source":"meteofrance","regionIds":["FR-12"]}` |
| Verbier 4 Vallées | `"CH"` / `["CH"]` | `"Europe/Zurich"` | `"ch"` | `"CHF"` (+ a sourced `tripPrice`) | `{"source":"slf","regionIds":[CH-xxxx by polygon]}` |
| Chamonix | `"FR"` / `["FR"]` (add `"CH"` only if a Balme lift is in Switzerland) | `"Europe/Paris"` | `"fr"` | `"EUR"` | `{"source":"meteofrance","regionIds":["FR-03"]}` (+ `slf` id if Balme is partly Swiss) |
| Bansko | `"BG"` / `["BG"]` | `"Europe/Sofia"` | `"bg"` | `"EUR"` | **none** (not rated) |

Also: `weather.model` must be a CHAIN key (`best_match` unless a request shows a better one; `meteofrance_arome_france_hd` for the French areas if wanted). Keep Bansko names in Latin script (SCOUT). Bansko's orange ski roads: OSM usually tags them `easy` → blue; check against the map. A `lift_access` row with no stop is now logged, not fatal: fix it in research anyway.

## Test results vs baseline (18ea3b5)

| Suite | Before (18ea3b5) | After |
|---|---|---|
| `node --test $(find tests -name '*.test.mjs')` | 195 tests: 188 pass, **4 fail** (pg-only: areas/catalogue, groups, live/daily, strava/server), 3 skipped* | 204 tests: 199 pass, the **same 4** fail, 1 skipped (9 new tests, all pass) |
| `tests/foundation/pistes_check.py` | 64+ checks | 92 checks pass |
| `tests/foundation/guards_check.py` | n/a | 5 checks pass |
| `node db/sync_conditions.mjs --check` | up to date | up to date |
| `git diff --stat 18ea3b5 -- source/regions/ regions/` | | empty (byte-identical) |

\* The baseline ran from a `git archive` copy without the root `regions/` folder, so 2 tests that need it skipped there; in the worktree they run and pass.

## Screenshots (`screens/before/` vs `screens/after/`, `source/test/pdiff.py`)
Taken with `source/test/phase0_shots.py` and `source/pipeline/shot.py` (fixed clock 15 Jan 2027 12:30, seeded random), run from
scratchpad copies patched to serve on port 8702 with one job at a time (the shared tools use a random port). Before = a fresh
assemble at 18ea3b5 (identical to the committed `source/app/index.html`); after = a fresh assemble with this branch's changes.
- **Campiglio**, 14 shots (desktop 1280x800 + iPhone 390x844: overview, walk, follow, route, hut, town, lift): 12 are 0.000% different (100.00% of pixels exactly equal). desktop-walk 0.002% and mobile-town 0.001%: the moving skiers and the 1 px label noise known from the last Phase 0.
- **Les 3 Vallées** overview, desktop and iPhone: 0.000%, every pixel equal.

## Go-live list (owner confirms at the joint Check; none of this is done)
1. **Trip API redeploy** with the regenerated `db/api/index.mjs` (only RNAME names and a comment changed: FR-03/FR-12 names in the brief for Alpe d'Huez and Chamonix). Live areas behave the same either way.
2. **Website / iPhone build:** the page carries the same small `avalanche.js` change and the new areas once `publish.py` runs; version bump per `docs/RELEASING.md`.
3. **Andorra bulletin (owner's call):** to give Grandvalira a bulletin, either ask SMA (meteo.ad) for reuse terms and a feed with a real publication time, or open a Météo-France DonneesPubliquesBRA account (massif 71). Both mean contacting someone or creating an account. Until then Grandvalira is not rated.
4. **Bansko:** stays not rated. report.avalanche.bg needs a disclaimer accepted and has no feed; revisit if the Bulgarian Avalanche Association publishes CAAML or joins EAWS.
5. **Neon:** no migration needed for Phase 0.
