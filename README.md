# URCskitrip

A shareable 3D web map of the Skirama Dolomiti ski area (Madonna di Campiglio, Pinzolo, Folgarida–Marilleva), built for a group ski trip in the 2026/27 season.

**Live:** https://brennerjames4-png.github.io/URCskitrip/

It's a single self-contained HTML page using three.js r128 from a CDN, with no build tooling or framework. It stays a web app: no App Store.

## Layout

| Path | What it is |
|---|---|
| `index.html` | The built page that GitHub Pages serves. It's a copy of `source/app/index.html`. |
| `source/app/template.html` | The app code, with `__DATA__`, `__HM__` and `__OSM__` placeholders |
| `source/data/` | `data.json` (runs, lifts, huts, towns, peaks, grid), `hm2.txt` (heightmap), `osm_towns.json`, `huts.json`, `meta.json` |
| `source/data/raw/` | Pipeline inputs: OSM pistes (`all.json`), SAT trails, nodes, `H2.npy` terrain |
| `source/pipeline/` | Python scripts that build the data and assemble the page |
| `source/reference/` | The official piste map, used **only** to check facts. Don't reproduce it. |

## Rebuild the page

After editing `source/app/template.html`:

```bash
python3 source/pipeline/assemble.py && cp source/app/index.html index.html
```

Running `assemble.py` on the current source rebuilds the deployed `index.html` byte for byte.

## Preview locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. Test at an iPhone-sized viewport as well as desktop.

## Data pipeline (only needed to change terrain or runs)

```bash
python3 -m venv source/.venv && source/.venv/bin/pip install -r source/requirements.txt
```

Run the steps in this order, from anywhere. Paths resolve relative to `source/`.

1. `build.py`: RBF terrain reconstruction, giving `data/raw/H2.npy` and `data/meta.json`
2. `export.py`: gives `data/data.json` and `data/hm2.txt`
3. `fix_runs.py`: applies official run numbers and colours, and drops the phantom 16 km unnamed run
4. `profile_fix.py --write`: fits run gradients to their difficulty (use `--diag` to inspect without writing)
5. `assemble.py`: builds the page

Town data (`osm_parse.py` then `osm_convert.py`) needs raw `.osm` downloads that are **not** in the bundle. `osm_towns.json` is already built, so only re-run these to refresh the town data.

`shot.py` is a headless screenshot harness. It needs Playwright and three.js r128 in `source/node_modules`, or `THREE_JS=<path>`. Usage: `shot.py [mobile] js:<code> wait:<ms> shot …`. Set `FAKE=<epoch ms>` to fake the clock.

## Docs

The full handover and the next-phase plan (database and trip planning) live with the project owner. Key constraints:

- No App Store.
- Skis or Snowboard is chosen on every open, until login exists.
- No sun or time controls; the sun always follows real time.
- The hut layer holds mountain huts only.
- Keep mobile working.
- Never use Google imagery or copyrighted map art.
