# Terrain access test, Austria–Italy areas (card D)

Tested 7 Dec 2026 from the owner's Mac. Each source got a small real request; nothing was registered, signed up or accepted, and nothing was worked around (no mirrors, caches or other tools).
Code: `source/pipeline/regionkit/terrain_src.py` (new class `BevAlsDtm`, four new `BEST` keys). `run_facts.py` and `slope_grid.py` needed no change: they take whatever `BEST[slug]` returns and fall back to GLO-30 run by run (a run needs 95% of its points from the best source, else it is read wholly from GLO-30 with the 5-point beginner margin).

## Decision per area

| Area (slug used in `BEST`) | Terrain used | Resolution | Fallback | Status |
|---|---|---|---|---|
| Obertauern (`obertauern`) | BEV ALS-DGM (`bev-als-dtm`) | 1 m product, read at 2 m | GLO-30 | works, proved |
| Kitzbühel incl. Hollersbach side and Jochberg (`kitzbuehel`) | BEV ALS-DGM | 1 m, read at 2 m | GLO-30 | works, proved |
| Sölden (`soelden`) | BEV ALS-DGM | 1 m, read at 2 m | GLO-30 | works, proved. A run that touches Italy (e.g. at the Timmelsjoch border) is read wholly from GLO-30 |
| Zell am See–Kaprun incl. Kitzsteinhorn (`zell-am-see-kaprun`) | BEV ALS-DGM | 1 m, read at 2 m | GLO-30 | works, proved |
| Cortina d'Ampezzo (`cortina-dampezzo`, not in `BEST`) | GLO-30, marked approximate | 30 m (surface model) | none | Veneto's open DTM gives no usable bulk heights (below) |

One source, `bev-als-dtm`, covers all four Austrian areas. It is the national model the Länder surveys feed, so the Land Salzburg and Land Tirol models were not needed (both are described below). Consequence for the builders: every Austrian area gets a 1 m laser terrain model (trees and buildings removed), so the run grades use the normal margin and `run_facts.json` carries `bev-als-dtm`. Only Cortina is on GLO-30 and keeps the GLO-30 safety margin and the "approximate" source. The slugs are my guess from the plan; if an area folder gets a different name, edit the `BEST` keys.

## Per source

### BEV ALS-DGM, Austria-wide 1 m (works; also answers item 4, the Austria-wide model)
- Publisher: Bundesamt für Eich- und Vermessungswesen (BEV). Product page: https://www.bev.gv.at/Services/Produkte/Digitales-Gelaendehoehenmodell/ALS-Hoehenraster.html . Catalogue records (one per tile and year) at https://data.bev.gv.at/geonetwork/ , e.g. https://data.bev.gv.at/geonetwork/srv/api/records/7adf557b-4a6e-4a58-a21f-ae0dbc909b09 .
- Endpoint: `https://data.bev.gv.at/download/ALS/DTM/<yyyy>0915/ALS_DTM_CRS3035RES50000mN<northing>E<easting>.tif`, 50 km squares named by the lower-left corner in EPSG:3035. Folders 2022, 2023, 2024 and 2025 each hold the full set (the BEV publishes an annual nationwide mosaic); the code uses the newest folder that has the square (2025-09-15) and falls back to older ones. A HEAD request per square is made once and remembered in `source/.cache/bev-als-dtm/squares.json`.
- Format: Cloud Optimized GeoTIFF (LZW, predictor 3, 512 px blocks, overviews 2…256), float32, nodata -9999, 1 m cells, 50 001 x 50 001 px, **9.4 GB per square, so never downloaded whole.** The server supports HTTP range requests (and CORS), so GDAL reads only the blocks it needs. No key, no account, no terms to accept.
- CRS: ETRS89-extended / LAEA Europe (EPSG:3035). Heights: EVRF2000 Austria, orthometric (EPSG:9274); the squares of the 2021 folder use Austrian Gebrauchshöhen (Adria Triest, EPSG:5778). Differences are within a decimetre; the code uses the 2025 folder.
- Squares used: Obertauern E4550000 N2650000; Zell am See–Kaprun and Hollersbach E4500000 N2650000; Kitzbühel E4500000 N2700000 (and N2650000 for the southern part); Sölden E4350000 N2650000. All answered.
- Speed: opening a square about 0.5 s; one 2 km block at 2 m (1008 x 1008 cells) about 2–3 s over range requests; 14 blocks for the seven test boxes took about 80 s in all. Blocks are cached as small GeoTIFFs in `source/.cache/bev-als-dtm/` (43 MB for 14 blocks plus the proof runs). A big area (Sölden, 150 km²) is about 50–70 blocks, a few minutes once.
- Seams: a block that straddles two squares is stitched from both. Checked across the 50 km seam at x = 4 500 000 and y = 2 700 000 (Pass Thurn): no NaN, largest step between 2 m samples 1.2–1.3 m (the slope), no jump.
- Coverage: Austria only. Points outside (Italian side of Sölden, Cortina) are NaN and fall back to GLO-30 run by run. Cortina (46.54 N 12.14 E) returned NaN everywhere, as it must.
- Against GLO-30 on a 40 x 40 point box (about 1.3 x 1.3 km), BEV minus GLO-30:

| Box | BEV height range | mean | sd |
|---|---|---|---|
| Obertauern 47.25 N 13.56 E | 1645–1923 m | -0.2 m | 1.9 m |
| Kitzbühel 47.45 N 12.39 E | 735–874 m | -2.4 m | 3.4 m |
| Sölden 46.97 N 11.00 E | 1343–1900 m | -7.0 m | 6.5 m |
| Kitzsteinhorn 47.19 N 12.69 E | 2369–3199 m | -3.3 m | 16.4 m |
| Zell am See–Schmittenhöhe 47.32 N 12.76 E | 1005–1709 m | -12.8 m | 9.6 m |
| Hollersbach side 47.27 N 12.42 E | 797–1188 m | -4.3 m | 7.1 m |

  The negative means are the forest canopy that GLO-30 (a surface model) includes and the DTM does not; the large sd on the Kitzsteinhorn is the steep rock the 30 m model smooths. The DTM is the better source for run gradients.
- Licence: CC BY 4.0 (the catalogue says "Für dieses Produkt gilt die Standardlizenz CC-BY-4.0", link https://creativecommons.org/licenses/by/4.0/). The product page names no required source wording; it says the data is protected under the Urheberrechtsgesetz and is a cooperation product of the federal and state surveys. Attribution line for the help text (I wrote it, **confirm the wording against the BEV usage conditions before go-live**): **Altitudes: Bundesamt für Eich- und Vermessungswesen (BEV), ALS-DGM 1 m (CC BY 4.0), with the airborne laser scan data of the Austrian federal states**. Why a line is needed: CC BY 4.0 requires naming the creator and licence and noting changes (the pipeline computes gradients from it).
- Wired as: `terrain_src.BevAlsDtm`, id `bev-als-dtm`, in `BEST` for `obertauern`, `kitzbuehel`, `soelden`, `zell-am-see-kaprun`. 2 m is used, as for swissALTI3D and RGE ALTI (1 m would be 4 times the data for no gain at the 5 m sampling the slope grid uses). The source's `meta` goes into `run_facts.json` as before.
- Possible later use: the same class would serve Mayrhofen, the Austrian side of Ischgl, SkiWelt, Saalbach and Arlberg, which run on GLO-30 or another source today. I did not add them to `BEST` (that would change what those areas produce when re-run). One line each if the Lead wants it.

### Land Salzburg open DGM (Obertauern, Zell am See–Kaprun, Hollersbach) — exists, not used
- 1 m DGM (https://service.salzburg.gv.at/ogd/client/showDetail/093d4dec-8397-4faf-b690-b8cbe9a9dc31): CC BY 4.0, TIF with world file or ASC **per municipality**, last changed 28 Oct 2025. The download is an interactive DataLinq page (`https://www.salzburg.gv.at/api5/datalinq/report/vektorpublik@alsdownload@alsdownload`); fetched with curl and with the browser pane it loaded only a script shell with no links, so no municipality file was requested. No WCS or WMS-R is listed in the metadata or on the page.
- 5 m DGM (data.gv.at, https://www.salzburg.gv.at/ogd/d585e816-1a36-4c76-b2dc-6db487d22ca3/dgm5m.zip): answers (HEAD 200, range requests work). One ZIP of **954 714 958 bytes (955 MB)**, last modified 18 Jul 2017, a single deflate64 `dgm5m.asc` for the whole state (ESRI ASCII grid, text, so no random access inside). Licence on the 2018 data.gv.at record: CC BY 3.0 Austria. I did not download it (not a small test, and it is the 2017 vintage), so no comparison against GLO-30.
- Decision: not wired. The BEV model gives 1 m for Salzburg as a range-readable COG with no download step. If the BEV model were ever withdrawn, the 1 m municipality files (Obertauern lies in Tweng/Untertauern/Radstadt; check on the page) would need one manual download.

### Land Tirol open DGM (Kitzbühel, Sölden) — did not answer, not needed
- One more try today: `https://gis.tirol.gv.at/arcgis/services/Service_Public/terrain/MapServer/WCSServer?SERVICE=WCS&REQUEST=GetCapabilities` timed out after 25 s; `https://gis.tirol.gv.at/ogd/geografie_planung/DGM/` timed out after 25 s; `https://gis.tirol.gv.at/` timed out after 20 s. Same as last time. The Austria-wide 10 m ZIP on `gis.ktn.gv.at/OGD/Geographie_Planung/ogd-10m-at.zip` (Land Kärnten host) timed out after 25 s too.
- Decision: the BEV model covers Tirol (the Länder's laser data feeds it), so Kitzbühel and Sölden use `bev-als-dtm` and need neither the Tirol host nor GLO-30. (The GLO-30 "approximate" fallback in the plan is only for the Italian side of Sölden.)
- Item 4 (Austria-wide 10 m model on data.gv.at): the only listed host (Kärnten) does not answer; the BEV 1 m model above is the better Austria-wide source and does.

### Regione Veneto open DTM (Cortina) — no bulk heights, not used
- Region's own geoportal (`idt2.regione.veneto.it`, also `idt.regione.veneto.it` and the data endpoint `idt2-geoserver.regione.veneto.it`): connections time out (20 s, three hosts), as `gis.tirol.gv.at` does. The download page is a search-by-comune form in any case. Nothing was tried that would need an account.
- ARPA Veneto GeoNode (`gaia.arpa.veneto.it`, answers in 1–3 s): layer `geonode:DTM_5M_GBO`, "DTM of the whole region, 5 m cells", CRS EPSG:3003 (Monte Mario / Italy zone 1), licence **CC BY 3.0** (attribution), last data change 5 Dec 2023, no plans to update. Access tested: **WMS only. WCS 2.0.1 does not list the layer** (its 35 coverages are rainfall and radiation maps). WMS GetMap with `image/geotiff` or `image/tiff` returns an **8-bit styled image** (values 86–95 over a 1 km box), not heights. WMS GetFeatureInfo (JSON) does return the true height of one cell (1248.2 m at the test point), but one request takes about 1.6 s per point; the pipeline needs tens of thousands of points per area, so it is not usable. A custom SLD would only give 256 levels per image, a workaround I did not try.
- Ministry LiDAR (PST-A) for Veneto at `wms.pcn.minambiente.it` (map file `LIDAR_VENETO.map`, layers `EL.LIDAR.VENETO.1x1.DTM`, `.1x1.T1.DTM`, `.2x2.DTM`; fees "none", CC BY 4.0 per the national catalogue): WMS only (the WCS answer lists no coverage), styled output, and a 100 x 100 px test over Cortina (46.535–46.545 N, 12.135–12.145 E) came back as an empty transparent image in all three layers, so the flights do not cover Cortina.
- Decision: **GLO-30, marked approximate**, for Cortina. Cortina's runs keep the beginner-margin rule of the GLO-30 areas. If someone later gets the region's 5 m DTM tiles through the form (no registration was visible, but the host does not answer from here), a loader would be about 20 lines (GeoTIFF/ASC in EPSG:3003 or 32632).

### Copernicus GLO-30 (the fallback) — works
Used for Cortina and for any run that leaves Austria. Attribution is the existing `dem.ATTRIBUTION` text. Existing behaviour, unchanged.

## Proof runs
Fixture areas (synthetic straight-line runs, one per slug, `hm.txt` from GLO-30; folders `source/regions/<slug>/` created and deleted again, not committed, source cache ignored by git) run through `run_facts.py <slug> --no-sun --out <scratch>`:
- `obertauern`: run read from `bev-als-dtm` (11% average, max 35%, 1760 to 1695 m).
- `kitzbuehel`: `bev-als-dtm`. `zell-am-see-kaprun`: `bev-als-dtm` (steep line: max 206%, 1189 to 885 m, glacier-side terrain).
- `soelden`: two runs, sources {bev-als-dtm: 1, glo30: 1}. A run laid across the Austria–Italy border at the Timmelsjoch was read wholly from GLO-30 (fewer than 95% of its points had an Austrian cell), the other from BEV. This only shows the source choice: the fixture's GLO-30 box did not reach that far east, so that run's heights are flat and its numbers mean nothing.
- `cortina-dampezzo`: `glo30`.
- `slope_grid.py kitzbuehel` also ran (source bev-als-dtm, 2 blocks fetched, 80 x 76 cells of 25 m, 0 cells filled from GLO-30).
Existing areas unchanged: `run_facts.py livigno --no-sun --out <scratch>` reproduces the committed `run_facts.json` exactly (facts, method and sources; the committed file also has the `sun` block, which `--no-sun` leaves out, and a different `made` date). No existing `BEST` entry changed. The only edits to existing lines are the import line (`urllib.error` added) and the docstring; everything else is additive. `git status` after the runs shows only `source/pipeline/regionkit/terrain_src.py`, `tests/runfacts/runfacts.test.mjs` and this document: no existing area's files changed. `node --test tests/runfacts/*.test.mjs tests/slope/*.test.mjs`: 28 pass (15 + 13). (On this Node version a directory argument fails; pass the files.) `bev-als-dtm` is added to the allowed sources in `tests/runfacts/runfacts.test.mjs`.

## Notes for the Lead
- Python: `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python` (has rasterio and scipy). Run scripts with `-W ignore` to hide NumPy deprecation warnings from rasterio.
- BEV is the one source with a real "heavy" file behind it: always read it through `BevAlsDtm` (range requests), never fetch the 9.4 GB squares.
- Attribution lines to go into the help text: BEV line above (confirm wording, flagged); GLO-30 text as before. For Cortina: GLO-30 only.
- Items for the go-live list: none live. Handback candidates: confirm the BEV wording; optional re-run of the other Austrian areas on BEV; Cortina stays approximate unless the Veneto portal answers from another network.
- A sister plan runs on the same Mac; the cache folder `source/.cache/bev-als-dtm/` is not used by it.
