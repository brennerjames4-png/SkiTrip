# Campiglio Dolomiti (Skirama): region notes

Madonna di Campiglio, Pinzolo and Folgarida–Marilleva. This folder is the area's data, moved here unchanged from
`source/data/` in Phase 0 (`hm2.txt` was renamed `hm.txt`). The map must look and behave exactly as it did before the move.

## Files

| File | What it is | Used by |
|---|---|---|
| `region.json` | Config: names, time zone, origin and scale, bbox, heightmap base, season dates, areas and sub-areas, weather point, live-status source, camera, skirt, booking towns | app (inlined in the page's region index), `db/gen_seed.mjs`, pipeline |
| `data.json` | Runs, lifts, huts, towns, peaks, grid (local x/z metres around the origin) | app |
| `hm.txt` | Heightmap: base64 Uint16 of (height − 700) × 10 | app |
| `osm_towns.json` | OSM buildings, streets and areas per town box | app |
| `spots.json` | The 8 town spots (bars, après, night spots), from the template's old `SPOTS` | app, `db/gen_seed.mjs` |
| `roads.json` | The 10 hand-traced roads (old `ROADDEF`) and the walk / ski-bus links between named lifts (old hard-coded list in the routing graph) | app |
| `runs_official.json` | Official run lengths (old `RUN_LEN_OFFICIAL` in `mapfx.js`), keyed by area + number | app |
| `lifts_official.json` | The official lift table (the `LE` table in `build.py`) plus per-lift app extras: `rideDown` (the Pinzolo–Campiglio Express, ridden downhill too) and `alsoOpenUntil` (Grostè's lifts run alone on the first two days, 21–22 Nov) | app (extras); pipeline in Phase 1 |
| `patches.json` | Hut corrections applied on load (Super G moved and renamed Arena Super G, Chalet Spinale renamed Chalet Fiat Spinale) and street label renames | app, `db/gen_seed.mjs` |
| `huts.json` | Hut research with lat/lon (pipeline input for `export.py`, and the DB seed) | pipeline, DB seed |
| `meta.json`, `raw/` | Pipeline intermediates and inputs (OSM pistes, SAT trails, nodes, `H2.npy` terrain) | pipeline only |

## Decisions kept from before

- **Scale.** `kx` 77030 and `ky` 111190 are stored explicitly, so nothing moves by a metre. New areas leave them out and get
  `kx = 111320 · cos(lat0)`.
- **Season.** Day 0 is 21 Nov 2026 (`season.start`) and the day picker runs to 11 Apr 2027 (`season.end`), as before. The
  areas open 27 Nov (Campiglio), 3 Dec (Pinzolo, Folgarida–Marilleva).
- **Sub-areas.** `Spinale`, `Grostè`, `Pradalago`, `5 Laghi` → Campiglio; `Pinzolo` and `Link` (the Pinzolo–Campiglio
  Express lifts) → Pinzolo; `Folgarida`, `Marilleva` → Folgarida. Official numbers don't repeat here (Folgarida–Marilleva
  1–44, Campiglio 45–99, Pinzolo 100+), and every numbered run's sub-area matches its number range, so area + number keys
  group runs exactly as the number alone did.
- **Live status.** ski.it, adapter `skiit`; ski.it table 1 = Campiglio, 2 = Pinzolo, 3 = Folgarida.
- **Skirt.** The synthetic mountain outside the grid at x −12500, z 1000 (+1,100 m) is the Presanella massif; only this area has it.
- **Time zone.** `Europe/Rome` through `Intl`. Before Phase 0 the offset was hard-coded (+1, +2 from 28 Mar 2027 01:00 UTC);
  that is the same for the whole season, and now also right outside it.

## Live status terms (checked 2 Dec 2026)

Terms (checked 2 Dec 2026): ski.it, `/en/info-live/lift-status` and `/en/info-live/slopes`. robots.txt
([ski.it/robots.txt](https://www.ski.it/robots.txt)) allows both paths. The website has no terms of use; the only terms page is for
the mobile app ([app terms](https://www.ski.it/en/app/terms-and-conditions-of-use)) and covers the app's design and content.
**Verdict: no restriction found**; stays on the 10-minute rule. Details: `research/terms.md`.

## Rebuilding (Phase 1)

`python3 source/pipeline/build_region.py campiglio-dolomiti` takes the **legacy path**: Campiglio has no `build.json`
and keeps its reconstructed terrain (`raw/H2.npy`, `meta.json`); moving it to the Copernicus DEM is a separate owner
decision. The command re-runs `export.py`, `fix_runs.py` and `profile_fix.py --write` and checks the result: on 2 Dec
2026 `data.json` and `hm.txt` came out byte for byte identical. `osm_towns.json`, `spots.json`, `roads.json`,
`runs_official.json` and `lifts_official.json` are not rebuilt (their raw inputs are not in the bundle) and stay as they are.

