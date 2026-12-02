# A. Run facts: status (builder F, 2 Dec 2026)

Branch `next/run-facts` (worktree `.worktrees/run-facts`), cut from `release/next-update` @ 9613767. Local only: nothing
pushed, nothing deployed, Neon untouched.

## How to rebuild
- Python with numpy, scipy and rasterio: the venv at `.worktrees/phase1/source/.venv/bin/python` has them (the main
  checkout's venv has no rasterio).
- `python source/pipeline/run_facts.py <slug>` writes `source/regions/<slug>/run_facts.json` and prints the spot-check
  (Markdown) to stdout. `--glo30` = GLO-30 only; `--check` = full colour-disagreement lists; `--no-sun` for quick tests.
- Downloads cache in `source/.cache/` (gitignored): `ign-rgealti/` (France, ~330 MB), `lombardia-dtm5/` (12 MB),
  `pat-lidar2009/` (~420 MB), `dem/` (GLO-30 tiles; here symlinks into `.worktrees/.shared-cache/dem`).
- Then `python3 source/pipeline/publish.py` (copies the file to `regions/<slug>/`, lists it in the catalogue under `extra`).
- If `data.json` is rebuilt, run_facts must be rebuilt too; the app ignores a stale file (count or a name differs) and
  `assemble.validate` warns.

## Per area against PLAN §2A

| Area | Terrain (`src`) | Resolution | Licence | Runs | Spot-check (published) | Other checks |
|---|---|---|---|---|---|---|
| livigno | Regione Lombardia DTM 5x5 (`lombardia-dtm5`) | 5 m | **not confirmed** (CC BY 4.0 or CC BY-NC-ND 4.0, per record) | 172/172 | **32 of 40** ✓ | derived 31/37; lift ends median 4 m |
| ski-arlberg | Copernicus GLO-30 (`glo30`, "approximate") | 30 m | Copernicus (attribution) | 529/529 | **0 of 1** (only 1 published) | W1 derived averages 7/7; lift ends median 5 m |
| campiglio-dolomiti | Trento LiDAR 2006/2009 (`pat-lidar2009`) | 1 m / 2 m | CC BY 3.0 IT | 219/219 | **7 of 8** (only 8 published, all black) | lift ends median 4 m |
| les-3-vallees | IGN RGE ALTI (`ign-rgealti`) | 1 m product, read at 2 m | Licence Ouverte 2.0 | 1089/1089 | **12 of 18** ✓ | derived 4/4; lift ends median 3 m |
| tignes-val-disere | IGN RGE ALTI (`ign-rgealti`) | 1 m product, read at 2 m | Licence Ouverte 2.0 | 420/420 | **6 of 11** (race lines) | **derived 57/76**, official top/bottom altitudes match; lift ends median 1 m |

§2A checklist:
- [x] Every run (named or not) has avg, max (20 m), pitch50, aspect, zTop, zBot, len, sun by hour (08–17, 15 Jan and
  15 Mar), fit + reason, src. Tested in `tests/runfacts/`.
- [x] Terrain source, resolution, licence and what failed: each area's `NOTES.md`, section "Run facts".
- [~] Spot-check ≥10 runs within ±5: **met for Livigno (32) and Les 3 Vallées (12).** Not met, with reasons in NOTES:
  Campiglio (only 8 published; 7 pass), Arlberg (1 published), Tignes (published figures are race lines; 6 of 11 pass,
  but 57 of 76 runs match the official drop ÷ length).
- [x] Run card shows "Gradient about X% average, Y% at its steepest" from run facts, with "(approximate)" for GLO-30 and
  "(measured on survey terrain data)" otherwise; the drop on the card comes from run facts too. Falls back to the old
  estimate when the file is missing or stale.
- [x] Campiglio's rendered terrain (`hm.txt`) untouched; only the numbers come from real terrain.

## Decisions (mine, tune later)
- **avg is the tan** (drop ÷ horizontal length). Spot-checks compare our tan or sine, whichever is closer, since sources
  differ.
- **Heights**: median across the line (±10 m), Gaussian σ 7.5 m along it, hollows filled (a line dipping into a gully
  otherwise reads 80–90%). Runs drawn uphill are read downhill.
- **Published "max" isn't our max.** Operator maxima (Carosello 3000) match our steepest ~100 m, not 20 m (20 m reads a
  median 7 points higher). Pass/fail is on the average where one is published; max-only rows on our 20 m max. The NOTES
  tables show 20 m and 100 m for every row.
- **GLO-30 margin**: on glo30 runs the beginner limits are 5 points tighter (20% / 17%), because GLO-30's 30 m cells
  smooth short pitches, so its steepest 20 m reads low. The 5 is a judgement, not a measured figure.
- **Sun** uses the app's own terrain (`hm.txt`), `sunPos` and `lit`, so the file agrees with the map. The app's shade
  test stops at a fixed 3,300 m; the file uses the area's highest point instead (matters in Val Thorens / Tignes, where
  peaks pass 3,300 m). Worth changing in the app later (one constant in `lit()`), not done here.
- **Fit**: `advanced_plus` only for `k: "U"` (marked ski routes: Arlberg 74, Tignes 4, Les 3 Vallées 1). Snowparks start
  at intermediate.
- **File shape**: `facts` is an array in `data.json` order (the app's run index), each with `n` so the app can tell a
  stale file. Sizes: 47–287 KB (Les 3 Vallées largest).
- **Old installed apps**: their area loader drops a catalogue entry that names an unknown file. So `run_facts.json` is
  never in a catalogue entry's `files`: it goes under `extra` (old builds ignore it). New builds ask for it when
  downloading an area even when the catalogue doesn't list it (the trip API serves `files` only); a missing file is
  fine. The page's built-in list has it in `files`. `assemble.EXTRA_FILES` / `areas.js EXTRA`.

## Files changed
- `source/pipeline/run_facts.py` (new), `source/pipeline/regionkit/terrain_src.py` (new), `source/pipeline/assemble.py`
  (APP_FILES + EXTRA_FILES, catalogue `extra`, stale-file warning).
- `source/app/areas.js`: `EXTRA`, `clean()` reads `extra`, `build()` loads `run_facts.json` (a broken copy is ignored),
  `download()` probes it.
- `source/app/template.html`: `RF` guard + `RF_CREDIT` (credits line), `runStats()` uses run facts, run card line.
- `tests/runfacts/runfacts.test.mjs` (new); `tests/areas/app.check.mjs`: two picker size expectations now include the
  run facts file.
- `source/regions/<slug>/run_facts.json` + a "Run facts" section at the end of each `NOTES.md`; publish output
  (`index.html`, `source/app/index.html`, `regions/`, `db/migrations/006` and `009` seeds, regenerated by publish.py).
- Not touched: `ui.js`, weather code, `hm.txt`, any other area file.

## Tests (2 Dec)
- `node --test tests/runfacts/runfacts.test.mjs`: 13 pass.
- `node --test tests/live/live.test.mjs`: 7 pass.
- `tests/areas`: `validate_check.py` pass; `run-db-test.sh` 5 pass; `app.check.mjs` all pass (after the two size
  expectations above).
- `perf_verify.mjs` (script unchanged): same result as the pre-change build. 3 FAILs on both builds (pin label, route
  focus fade, route clear) — not caused by this work.
- Headless check of run cards on the website build: numbers and source note shown, no page errors.

## Gaps and owner items
- **Lombardia DTM licence**: confirm the DTM 5x5 record's "limitazioni d'uso". If NC-ND, run `run_facts.py livigno --glo30`.
- **Arlberg is GLO-30 ("approximate")**: Tirol's WCS and the geoland 10 m DGM were unreachable from this network; BEV's
  1 m tiles are disallowed by robots.txt for automated download. The owner could download the BEV tiles by hand.
- **Trento**: the 2014+2018 LiDAR portal (siat.provincia.tn.it) timed out; used the 2006/2009 LiDAR instead.
- Spot-check targets not met for Campiglio, Arlberg and Tignes (see table); no published targets were invented.
- Colour vs steepness lists (for a later "steep section" warning) are in each NOTES.md; use `pitch50` for that.
- Several `data.json` runs are drawn uphill (listed in NOTES); the map's arrows for them may point the wrong way.
- Lift `zb`/`zt` worth a look: Les 3 Vallées "Inuits" top (120 m off), Campiglio "Sghirlat" (both ends ~42 m off).
