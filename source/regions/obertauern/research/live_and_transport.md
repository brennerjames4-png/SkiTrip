# Obertauern: live status, transport, avalanche ids (E5)

Checked 7 Dec 2026. `checked: "2026-12-07"`. Facts only, short, our own words. Items marked **confirm** were not settled.
Files here: `transport.json`, `terms.md`, `live_sample.md`.

## 1. Live status

**Recommendation: yes, poll every 10 minutes**, one GET of the tourist board page, lifts only (no pistes on the page). Details and quotes: `terms.md`.
- **URL:** https://www.obertauern.com/en/winter/lift-systems.html (DE `/winter/liftanlagen.html`). Operator side: Liftgemeinschaft Obertauern (ski-obertauern.at has its own "Open Lifts" page, not sampled).
- **Format:** server-rendered HTML table, no JSON. Per row: status icon (`1.gif` / `0.gif`, read as open / closed, no legend: confirm), two-digit lift id, name, type.
- **Identification:** 26 lifts with ids 01-26, equal to E2's `num` (same names). Also 4 ski links (Zehnerkar - Gamsleiten both ways, Plattenkar - Schaidberg both ways), 4 valley/pedestrian rides, night skiing (Edelweiß, Mon and Thu), Bibo baby park, 3 "Guten Morgen" first-chair lifts (Achenrain, Gamsleiten 1, Zehnerkar). Match by `liftid` + name.
- **Update rate:** no timestamp on the page, unknown. Info box: ski operation 09:00-16:00 daily, Pernerlift open as feeder to 12:00.
- **robots.txt:** `Allow: /` for all (obertauern.com). **Terms:** no automated-access clause; imprint copyright line about copying content to other sites. Verdict `open_with_caution`. Owner may want a yes from the tourist office (not contacted).
- **Sample:** `live_sample.md` (26 lifts, 7 Dec 2026: 21 open, 5 closed by the icon reading: 20, 23, 24, 25, 26 closed).
- **Not on the page:** pistes/runs status, per-lift timestamps, wait times.

## 2. Transport

Full detail in `transport.json`: line **280** (36 stops Radstadt Bahnhof to Tweng Seefeldnerweg) and the **Village Shuttle VS** (10 stops).
- **Line 280** Radstadt - Untertauern - Obertauern - Tweng - Mauterndorf - Tamsweg, Postbus for Salzburg Verkehr. Sheet "Winterfahrplan 2027", valid 13 Dec 2026 - 11 Apr 2027 (the earlier sheet covers 28 Nov - 12 Dec 2026). Mon-Fri at Radstadt Bahnhof 06:03 first, 18:48 last (that last run ends at Untertauern Ortsmitte); at Obertauern Passhöhe 06:30 first, 18:05 last toward Tweng; toward Radstadt Passhöhe 06:43 first, 17:45 last. Saturday starts later (Passhöhe 08:30). About hourly with extra morning runs. Some runs only 19 Dec - 14 Mar or 19 Dec - 29 Mar, some school days only. Source: https://www.ski-obertauern.at/fileadmin/user_upload/PDF/VS-NS_2026-27_Maut.-Tweng-Obert.-Radstadt.pdf
- **Stops that serve the area, in order:** Untertauern Gnadenalm (north, the Gnadenalm side), then Obertauern Felseralm, Gottschallalm, Kehrkreuz, Weningeralm, Wisenegg, Grünwaldkopfbahn, Passhöhe, Petersbühel, Plattenkarstraße, Schaidbergbahn Talstation, Schaidberg Jugendheim.
- **Village Shuttle** (in-resort, free, no pass): 19 Dec 2026 - 29 Mar 2027, hourly, 08:52 first at Felseralm, last 15:16 at Felseralm, 10 stops on the same B99 strip. Ends before the 16:00 lift close: confirm whether later runs exist. Source: https://www.ski-obertauern.at/fileadmin/user_upload/PDF/Village_Shuttle_2026_2027_A3.pdf
- **Free?** Valid ski pass (not season/points cards): free all over Lungau and from Obertauern to Radstadt, during lift hours 08:00-18:30. Season/points card: only when skiing, home to lift and back. Groups 10+ register. Source: https://www.ski-obertauern.at/en/ski-resort/skibus-village-shuttle . Other sites say the same; one lodging site's times differ slightly.
- **lift_access:** only 3 lifts could be matched by stop name (Schaidberg, Grünwaldkopf, Plattenkar). All other lifts: **unmatched, needs stop/lift coordinates (none collected)**.
- **Open data:** Austrian national GTFS (Mobilitätsverbünde Österreich, https://www.mobilitydata.gv.at/daten/soll-fahrplandaten-gtfs) lists Salzburger Verkehrsverbund; licence is the portal's own data licence, not CC BY (not read in full). **Not downloaded.** Stop coordinates are null. No Overpass used. `Nominatim` was queried for lift coordinates only (avalanche proof, below).
- **Trains:** no rail to Obertauern; Radstadt Bahnhof is the railhead (line 280 starts there).

## 3. Avalanche region ids

Polygons: EAWS micro-regions AT-05 (Salzburg, LWD Salzburg) from https://gitlab.com/eaws/eaws-regions/-/raw/master/public/micro-regions/AT-05_micro-regions.geojson.json (repo licence CC0; the same file is served at regions.avalanches.org). Names: `micro-regions_names/en.json` in the same repo. Point-in-polygon test (own script, ray casting) on lift stations whose coordinates came from OSM via Nominatim (one search per lift, ODbL data; lat, lon):

| Lift (E2 no.) | lat, lon | Polygon | Distance to nearest other region |
|---|---|---|---|
| Zehnerkarbahn (01) | 47.2465, 13.5434 | AT-05-04 | 0.79 km (AT-05-02) |
| Seekarspitzbahn (05) | 47.2678, 13.5553 | AT-05-04 | 2.12 km (AT-05-08) |
| Kehrkopfbahn top (07) | 47.2533, 13.5331 | AT-05-04 | 1.55 km (AT-05-02) |
| Grünwaldkopfbahn (08) | 47.2553, 13.5436 | AT-05-04 | 1.76 km |
| Gamsleitenbahn I (14) | 47.2443, 13.5584 | AT-05-04 | 0.75 km |
| Edelweißbahn (18) | 47.2490, 13.5694 | AT-05-04 | 0.88 km |
| Hochalmbahn (22) | 47.2633, 13.5470 | AT-05-04 | 2.64 km |
| Gamsleitenbahn 2 (26) | 47.2401, 13.5536 | AT-05-04 | 0.23 km (AT-05-02) |
| Village point (brief) | 47.25, 13.56 | AT-05-04 | 1.27 km |

**Result: AT-05-04 "Niedere Tauern Alpenhauptkamm" (Lower Tauern Central) holds all 9 points. Use it as the primary id.** Not AT-05-08 for the village.
- **Neighbours:** AT-05-02 "Niedere Tauern Süd" (Lower Tauern South): its boundary runs diagonally through the south-east (grid test: at latitude 47.25 the boundary lies near longitude 13.59; at 47.23 near 13.50). The southern end of the circuit (Gamsleiten 2 is 0.23 km from it; Schaidberg/Hundskogel/Plattenkar east side not point-tested, no coordinates found) and the Tweng side (47.198 N, in AT-05-02) fall there. **AT-05-08** "Niedere Tauern Nord" (Lower Tauern North) covers the far north-west (Untertauern/Radstadt side; grid points at 47.285 N and west of about 13.51 E).
- **Grid check:** 405 grid points over 47.22-47.29 N, 13.49-13.62 E: 232 AT-05-04, 135 AT-05-02, 31 AT-05-08, 7 outside (all inside the box that is wider than the ski area).
- **Suggested read order:** `AT-05-04`, then `AT-05-02` (south part), `AT-05-08` (north part).
- **Bulletin source:** LWD Salzburg (lawine.salzburg.at). The resort page lists an "Avalanche Report" link; format (CAAML or open feed) and licence **not checked**: the Foundation builder decides. The earlier area research used avalanche.report CAAML for Tyrol (`AT-07`); a Salzburg `AT-05` file there was not tested.
- Coordinates of Schaidberg, Plattenkar, Hundskogel, Kringsalm, Schönalm, Panorama, Monte Flu not found (Nominatim stopped answering after about 17 requests): the builder can re-run the same test with the full OSM lift list: `/private/tmp/claude-501/s/298781388263/scratchpad/pts.py` (not in the repo).

## 4. Gaps and owner questions
1. Live: use the tourist board page (not the lift company page)? Owner may ask the tourist office for a yes (not contacted).
2. Status icon meaning (1 open / 0 closed) unconfirmed; confirm on a day when lifts differ.
3. Bus: per-stop times from the PDF text in one pass, `confirm`; stop coordinates null; 14 unmatched lift-to-stop rows; Village Shuttle ends 15:16.
4. Salzburg avalanche bulletin format/licence unchecked.
