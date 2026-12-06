# Terrain access test, five more areas (card D)

Tested 6 Dec 2026 from the owner's Mac. Each source got a small real request; nothing was registered, signed up or accepted, and nothing was worked around.
Code: `source/pipeline/regionkit/terrain_src.py` (new class `SwissAlti3d`, new `BEST` entries). `run_facts.py` and `slope_grid.py` needed no change: they take whatever `BEST[slug]` returns and fall back to GLO-30 run by run (a run needs 95% of its points from the best source, else it is read wholly from GLO-30 with the 5-point beginner margin).

## Decision per area

| Area (slug used in `BEST`) | Terrain used | Resolution | Fallback | Status |
|---|---|---|---|---|
| Paradiski (`paradiski`) | IGN RGE ALTI (existing `ign_rgealti`) | 1 m product, read at 2 m | GLO-30 | works, confirmed today |
| Ischgl–Samnaun (`ischgl-samnaun`) | Swiss side: swissALTI3D. Austrian side: GLO-30 (approximate) | 2 m / 30 m | GLO-30 | Swiss works. Tirol's open DGM did not answer (below) |
| Zermatt–Cervinia (`zermatt-cervinia`) | Swiss side: swissALTI3D. Italian side: GLO-30 (approximate) | 2 m / 30 m | GLO-30 | Swiss works. Valle d'Aosta DTM needs registration (below) |
| Mayrhofen (not in `BEST`) | GLO-30, marked approximate | 30 m (surface model) | none | Tirol DGM unreachable |
| Gudauri (not in `BEST`) | GLO-30, marked approximate | 30 m (surface model) | none | no open national DEM found |

Consequence for the builders: most of Ischgl's runs and all of Mayrhofen and Gudauri are on GLO-30, so their run grades keep the existing GLO-30 safety margin and carry the "approximate" source in `run_facts.json`. A run that crosses a border (Samnaun to Ischgl, Zermatt to Cervinia) is read wholly from GLO-30. The slugs are my guess from the plan; if an area folder gets a different name, edit the `BEST` keys.

## Per source

### swisstopo swissALTI3D (Switzerland, Liechtenstein) — works
- Endpoint: STAC API `https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items?bbox=W,S,E,N` (no key). Tiles are cloud-optimised GeoTIFFs at `https://data.geo.admin.ch/ch.swisstopo.swissalti3d/<item>/<item>_<gsd>_2056_5728.tif`, 1 km squares, gsd 0.5 or 2 m, CRS EPSG:2056 (LV95), heights in metres (DTM, no vegetation or buildings). A 2 m tile is about 1.2 MB.
- Coverage: collection bbox 5.95–10.50 E, 45.72–47.82 N. Samnaun (46.94 N 10.36 E): 3 tiles, answered. Zermatt (45.98 N 7.75 E): 4 tiles, answered. Ischgl (AT) and Breuil-Cervinia (IT) correctly return no tile (NaN), as does everything outside the country.
- Speed: STAC query about 0.2–1.3 s; 3–4 tiles about 4–5 s in all; the Zermatt–Cervinia slope grid fetched 68 tiles. Tiles are cached in `source/.cache/swissalti3d/`.
- Against GLO-30 on a 40 x 40 point box: Samnaun mean -4 m (sd 9 m); Zermatt mean -5 m (sd 45 m, steep rock faces the 30 m model smooths). The DTM is the better source.
- Licence: swisstopo free geodata (OGD): use, distribute, modify and use commercially; a source line is mandatory. Terms: https://www.swisstopo.admin.ch/de/nutzungsbedingungen-kostenlose-geodaten-und-geodienste (swissALTI3D is not one of the products with its own wording; swissALTI Regio is). The STAC collection says `license: proprietary`; the terms page above is what governs. Heavy use may be throttled (clause 3): the pipeline fetches each tile once.
- Attribution line for the help text: **Altitudes: Federal Office of Topography swisstopo, swissALTI3D (©swisstopo)**. Why it is needed: the terms page lists "©swisstopo" or the office's name as the required source.
- Wired as: `terrain_src.SwissAlti3d`, id `swissalti3d`, in `BEST` for `ischgl-samnaun` and `zermatt-cervinia`. The 2 m grid is used (0.5 m would be 16 times the data for no gain at the 5 m sampling the slope grid uses).

### IGN RGE ALTI (Paradiski) — works, unchanged
`terrain_src.ign_rgealti`, Géoplateforme WMS-R `data.geopf.fr`. Test at 45.52 N 6.75 E: 1 tile in 1.9 s, heights 2191–2221 m. Licence Ouverte 2.0 (Etalab). Attribution: Altitudes: IGN – RGE ALTI® (Géoplateforme), Licence Ouverte 2.0. Added `paradiski` to `BEST` (Les 3 Vallées and Tignes–Val d'Isère already use it).

### Valle d'Aosta regional DTM (Cervinia, Valtournenche) — refused, not used
- The DTM family (2005/2008 aggregated, 2 m laser scanner, ED50 UTM 32N EPSG:23032; 2022 only for the Dora Baltea river) is listed at https://geoportale.regione.vda.it/download/dtm/ . Licence: CC BY 4.0 (https://metadati.partout.it/metadata_documents/CC_BY_DTM_v2.pdf, DGR 899/2014). Required wording: **Dati estratti dal Modello Digitale del Terreno (DTM) della Regione Autonoma Valle d'Aosta**, with a link to the licence and a note of any changes.
- Access: the "Download" buttons open the interactive GeoDownload map tool (`mappe.regione.vda.it/pub/geonavitg/geodownload.asp`), and the portal's download page says registration with SPID is needed. I found no anonymous WMS/WCS/ArcGIS service that returns heights and did not register. So: **GLO-30 (approximate) for the Italian side.** If the owner wants better Italian terrain, someone with a SPID login can download the Cervinia/Valtournenche tiles once; a loader for ED50 GeoTIFFs would then be a small addition (not built).

### Tirol open government DGM (Ischgl, Mayrhofen) — did not answer, not used
- The dataset exists and is open: data.gv.at "Digitales Geländemodell Tirol", Land Tirol, CC BY 4.0 (per the data.gv.at metadata), 50 cm / 1 m ALS DGM, WCS for 50 cm and 5 m (`https://gis.tirol.gv.at/arcgis/services/Service_Public/terrain/MapServer/WCSServer`), WMS, and 5 m / 10 m country ZIPs at `gis.tirol.gv.at/ogd/geografie_planung/DGM/`. CRS EPSG:31254 (MGI GK West) / 31255, heights in Austrian Gebrauchshöhen.
- Result: `gis.tirol.gv.at` (194.8.61.83) resolves but TCP on ports 443 and 80 both time out (30 s, three tries at different times, IPv4). `www.tirol.gv.at` answers (200), but its `/als` link only redirects to an ArcGIS Online web viewer (`tiris.maps.arcgis.com`), which is interactive, not a data endpoint. The Austria-wide 10 m DGM (`gis.ktn.gv.at/OGD/Geographie_Planung/ogd-10m-at.zip`, also listed on data.gv.at) timed out the same way. Same behaviour as last time (Arlberg). I did not use mirrors or other tools.
- Decision: GLO-30 (approximate) for Mayrhofen and the Austrian side of Ischgl. Worth one retry from another network (the host may block this ISP or region); if it answers, the WCS can be wired as a `GridTiles` source in about 20 lines, like `lombardia_dtm5`. Suggested attribution then: Datenquelle: Land Tirol – data.tirol.gv.at (confirm the wording on the dataset page).

### Georgia (Gudauri) — no open national DEM found
No national open DEM turned up (one web search returned only US results, so this is a thin check, not proof; the national mapping agency site napr.gov.ge answers but I did not find an open elevation download). Use **Copernicus GLO-30, marked approximate**, as for any area without a better source. GLO-30 tile N42/E044 exists (41.7 MB). The weather question for `best_match` in Georgia is for card C/E, not here.

### Copernicus GLO-30 (the fallback) — works for all five
HEAD requests on the tiles for 42N 44E, 45N 6E/7E, 46N 7E/10E, 47N 10E/11E all returned 200 (about 42 MB each, same 1-arc-second grid as the existing code asserts). Attribution is the existing `dem.ATTRIBUTION` text.

## Proof runs
Fixture areas (synthetic straight-line runs, one per slug, built from GLO-30 hm.txt; deleted again, not committed) run through `run_facts.py --no-sun`:
- `ischgl-samnaun`: Swiss run read from `swissalti3d`, Austrian run `glo30` (sources {swissalti3d: 1, glo30: 1}).
- `zermatt-cervinia`: Swiss run `swissalti3d`, Italian run `glo30`. `slope_grid.py zermatt-cervinia` also ran (source swissalti3d, 68 tiles, 146 cells partly filled from GLO-30).
- `paradiski`: `ign-rgealti`. `mayrhofen` and `gudauri`: `glo30`.
Existing areas unchanged: `run_facts.py livigno --no-sun` reproduces the committed `run_facts.json` exactly (facts and method). No existing `BEST` entry changed. The only edits to existing behaviour are additive (new function `_get_json`, new class, three new `BEST` keys) and `swissalti3d` added to the allowed sources in `tests/runfacts/runfacts.test.mjs`. `node --test` on `tests/runfacts` (15) and `tests/slope` (13) pass. The other test files import `pg` and the worktree has no `node_modules`, so they cannot start here (same on the release branch); they do not touch the pipeline.

## Notes for the Lead
- This Mac had no `rasterio`; I ran the pipeline from a throwaway venv built from the owner's existing uv cache (Python 3.9). Nothing was installed system-wide.
- Items for the Check or the go-live list: none live. Handback candidates: retry Tirol from another network; owner decision on a one-off SPID download for Valle d'Aosta.
