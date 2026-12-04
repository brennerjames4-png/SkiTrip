# B. Advanced Plus: slope overlay (builder BB2, 2 Dec 2026)

Branch `next/ap-overlay` (worktree `.worktrees/ap-overlay`), from `release/next-update` @ 2e118f3. Local only: nothing
pushed, deployed or applied on Neon; no paid APIs.

PLAN §2B line: *"Map overlay (toggle, off by default): slope angle (<30°, 30–35°, 35–40°, >40°) and aspect, with
bulletin-flagged aspects/elevations highlighted."* The toggle and its gating (Advanced Plus, current bulletin, danger ≤ 3)
are BB1's; this branch gives them `window.SlopeOverlay`.

## Pieces
| What | Where |
|---|---|
| Pipeline | `source/pipeline/slope_grid.py <slug>` → `source/regions/<slug>/slope.json` |
| Spot-check | `source/pipeline/slope_check.py <slug>` (output: `B/OVERLAY-SPOTCHECK.md`) |
| App module | `source/app/slope.js`, inlined at `/*__SLOPE__*/` (one line in `template.html`, after `/*__FX__*/`, so plan.js and ui.js can use it as they start) |
| Shipping | `slope.json` in `assemble.py` `APP_FILES` + `EXTRA_FILES` (catalogue `extra`, so installed builds ignore it), header check in `validate()`; `areas.js` `EXTRA` (downloads keep it for offline) and `build()` (optional load, `RG.slope`). `publish.py` copies it like any app file (no change). |
| Tests | `node --test tests/slope/*.test.mjs` (13); screenshots: `node tests/slope/shots.mjs [slug…]` |

## API (for BB1)
- `SlopeOverlay.available()`: true when the area has a slope file that decodes.
- `SlopeOverlay.set(on)`: show / hide. Off at every page load; nothing calls `set(true)` by itself. Returns the new state
  (false if unavailable).
- `SlopeOverlay.flag([{aspects:['N','NE',…], lower:<m|null>, upper:<m|null>}])`: hatch the cells whose aspect is listed
  and whose real-terrain height is in [lower, upper] (union of entries; unknown aspects dropped; `[]` clears). Returns
  the number of cells flagged. Works before `set(true)` (shown when the overlay is turned on).
- Extras (tests, dev view): `isOn()`, `info()`, `cellAt(x, z)`.
- Dev: with `?dev=1` two buttons at the bottom left, "Slope overlay" and "Flag N/NE/E >2400 m".
- Area switches reload the page (`plan.js openRegion`), so the overlay, its flags and its mesh go with the old area and
  the new area's file is read fresh.

## Method
- Terrain: the same best open DTM per area as run facts (`regionkit/terrain_src.py`); **never** the app's `hm.txt`
  (Campiglio's rendered terrain is reconstructed).
- Grid: square cells in the app's map coordinates (region.json origin, kx/ky), 25 m (GLO-30: 30 m, its native spacing),
  every cell within **800 m** of a run or lift, clipped to the app's terrain box; other cells "no data".
- Angle: heights read on a 5 m lattice (GLO-30: 10 m), Gaussian sigma 10 m (GLO-30: 15 m), gradient averaged over the
  cell = the plane through ~25 m of slope. Aspect = downhill direction, octants; under 5° = flat (no aspect, never
  flagged). Where the best source has a hole, GLO-30 shifted by the block's median offset fills it (Campiglio: 10 cells).
- File: one byte per cell (`band*9 + aspect`, 255 no data), run-length coded, base64; heights as Uint16 per 4×4-cell block
  (100 m), bilinear between block centres in the app. Header: grid origin/size, bands, source id, name, resolution,
  licence, attribution, `approx` (true for GLO-30), method, per-band counts.
- Drawing: one extra mesh on the terrain's own geometry (`tg`), shader-coloured from two small textures (colour, flags):
  30–35° yellow, 35–40° orange, >40° crimson; **<30° gets no tint** (a green "gentle" colour could read as "fine").
  Flagged cells: dark-indigo diagonal hatch (screen-space, so the same size at every zoom) over the band colour. Built on
  first `set(true)`; off = not drawn.
- Legend (bottom left while on): "Slope angle" with the four bands, "Aspects/elevations flagged in today's bulletin"
  when flags are set, and "[Approximate.] Steepness from <source>, <resolution>. Terrain only: it does not show snow
  conditions." No wording that calls anything safe; no lines or routes.

## Sources and sizes
| Area | Source (`src`) | Cell | Cells with data | `slope.json` | New tiles fetched |
|---|---|---|---|---|---|
| campiglio-dolomiti | Trento LiDAR 2006/2009, 1 m / 2 m (`pat-lidar2009`, CC BY 3.0 IT) | 25 m | 128,335 | 204 KB | 22 |
| livigno | Regione Lombardia DTM 5 m (`lombardia-dtm5`, CC BY 4.0) | 25 m | 58,673 | 53 KB | 2 |
| ski-arlberg | Copernicus GLO-30 (`glo30`, **approximate**) | 30 m | 145,157 | 210 KB | 0 |
| les-3-vallees | IGN RGE ALTI (`ign-rgealti`, Licence Ouverte 2.0) | 25 m | 301,181 | 437 KB | 48 |
| tignes-val-disere | IGN RGE ALTI (`ign-rgealti`, Licence Ouverte 2.0) | 25 m | 163,818 | 235 KB | 25 |

Same sources and licences as run facts (Session 2). Tiles: the run-facts cache was linked file by file into this
worktree's `source/.cache/` (gitignored); the new tiles (free services, no key) are in this worktree's cache only.
Attribution: the About line already credits each source through run facts; `slope.js` adds "Slope overlay: …" only for a
source not already credited (Campiglio: Copernicus, for its 10 filled cells). Checked in the browser for all five areas.

## Checks
- **Spot-check** (`B/OVERLAY-SPOTCHECK.md`): named runs over 300 m that follow the fall line; run facts' average gradient
  (as an angle) vs the grid's mean slope along the run, and aspect vs the grid's aspect. Shown (10 per area, steepest and
  gentlest): Campiglio 9/10, Livigno 10/10, Arlberg 10/10, Les 3 Vallées 10/10, Tignes 9/9 within ±3° and ±22.5°. All
  fall-line runs: 97%, 94%, 100%, 100%, 100%. The grid reads a median **+1.1°** steeper (a piste line is never exactly on
  the fall line, and run facts take the median across a 20 m corridor). Same terrain source on both sides: this checks the
  grid's method, not the terrain (run facts' own checks against published gradients cover that).
- Flat places (the biggest OSM car parks and lakes in the village boxes): every one reads under 30° (most 0–8°).
- Heights for flags vs official lift station altitudes (data.json): median 4–9 m, 90% within 14–24 m.
- `perf_verify.mjs`: the same 3 FAILs as the base build (route focus ×2, pin label), checked on both. Page load
  (Chromium, iPhone size, median of 4): Campiglio 962 vs 955 ms, Les 3 Vallées 1,201 vs 1,176 ms. Frame rate with the
  overlay on: unchanged (60 fps, desktop GPU). First `set(true)` + `flag()`: 18–31 ms once.
- Suites: slope 13/13, runfacts 15, weather 17, chip.check, live 7, groups 9, areas validate_check + DB test + app.check.
  `app.check.mjs` changed: the expected download sizes (+slope.json), and step 2b now waits for step 2's background
  catalogue refresh before clearing it (that race also failed the base build 1 run in 4; with the bigger download it
  failed every time).
- Screenshots (390×844 @3x, 11:00 15 Jan): `screens/b-overlay-campiglio-dolomiti.jpg`, `…-flagged.jpg` (N/NE/E above
  2,000 m: Campiglio tops out at 2,504 m), `screens/b-overlay-tignes-val-disere*.jpg` (N/NE/E above 2,400 m),
  `screens/b-overlay-ski-arlberg*.jpg` ("Approximate").

## Gaps
- **Campiglio's 3D relief is reconstructed**, so the real-terrain colours sit at the right places but can land on relief
  that looks gentler or steeper than they say. Moving Campiglio to real terrain is the owner's open decision.
- **Ski Arlberg is approximate**: GLO-30 is a 30 m surface model (trees, buildings), so forest edges can read steep and
  short pitches read gentle. Stays so unless the Tirol/Vorarlberg/BEV 1 m tiles are downloaded by hand.
- 25 m averaging softens features narrower than a cell (cliff bands, couloirs).
- Coverage stops 800 m from runs and lifts (and at the terrain box: Livigno's is tight).
- Every area's catalogue version changes (slope.json is hashed in), so installed apps re-download each kept area once
  (+53–437 KB). The 006/009 seeds were regenerated by `publish.py`; nothing applied.
- The hatch is screen-space: it shimmers slightly while the map moves (by design: readable at every zoom).
