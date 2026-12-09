# Zell am See-Kaprun: live status, transport, avalanche ids (E5)

Checked 7 Dec 2026. `checked: "2026-12-07"`. Items marked **confirm** were not settled. Files: `transport.json`, `terms.md`, `live_sample.md`.

## 1. Live status

**Recommendation: no live feed. Do not poll either operator.** Details and quotes: `terms.md`.
- **Schmittenhöhe:** page https://www.schmitten.at/en/Winter-on-the-mountain/Skiing/Open-slopes-facilities, server-rendered HTML table (lift number + name, open/closed icon, hours text; pistes below). No feed, no timestamp. robots allows the page, but the imprint bars saving in databases and passing information on. Verdict `restricted`. Sample (one GET): `live_sample.md` (10 of 27 lifts open; season starts 4 Dec).
- **Kitzsteinhorn + Maiskogel:** status is an iframe from winter.intermaps.com (robots `Disallow: /*/`). No operator JSON found (no "Verbund Kaprun feed" trace). Imprint has the same database/reuse bar. Recorded and stopped; no sample.
- **Policy:** scheduled hours from E2 plus links to the operator pages. Owner could ask both operators for permission (not contacted).
- **Id note:** Schmitten lift numbers (1 areitXpress, 4 cityXpress, 7 Schmittenhöhebahn, 15 trassXpress, 17 Kapellenbahn ...) are the numbers E2 should use. Kitzsteinhorn ids not obtained. `lifts_official.json` did not exist yet when this was written.

## 2. Transport

Detail: `transport.json` (5 lines, 3 link entries, 9 lift_access rows, 63 stop rows). Sources: https://www.kitzsteinhorn.at/en/winter/information/ski-bus and https://www.schmitten.at/en/Service/Directions/Ski-bus.
- **Free?** Free with a valid ski pass (Kitzsteinhorn) / Ski ALPIN CARD (Schmitten); Zell am See <-> Kaprun also with Guest Mobility Ticket or KlimaTicket. **Within Kaprun (K, D) free for everyone.** Schüttdorf shuttle: ski pass only.
- **Line 660 Zell am See - Kaprun - Kitzsteinhorn (Postbus/Salzburg Verkehr):** 20 stops with per-stop first/last (Mon-Fri, Zell -> Kitzsteinhorn). Zell Postplatz 05:45, Kitzsteinhorn Bergbahn first 07:19, last 17:09 (arrival); Postplatz last 20:20. Frequency (operator): 30 min until 18 Dec, **15 min 19 Dec-4 Apr** (30 min 11:20-14:20), 30 min 5 Apr-2 May. Sheet valid from 22 May 2026 (image PDF: **times read by eye, confirm**). Return direction first 08:08, last 17:38 at Kitzsteinhorn Bergbahn.
- **Line K Burg - Maiskogelbahn - Ortsmitte - Kitzsteinhorn:** 16 stops both directions, daily every 30 min, 10 Oct 2026-2 May 2027, first Burg 07:45, last Burg 16:15 (Kitzsteinhorn arr. 16:34); back 08:20-16:50 from Kitzsteinhorn. Exact text sheet.
- **Line D Dorfbus Kaprun:** loop Maiskogelbahn - Lechnerberg - Ortsmitte (12 rows, start/end stop is the same), every 20 min, 25 Dec 2026-4 Apr 2027, 08:30-17:10 from Maiskogelbahn.
- **Line 71 Zell Postplatz - Schmittenhöhebahn Talstation (via cityXpress Talstation):** 8 stops, about every 15 min, **only the 2024/25 sheet found: confirm 2026/27**. First 08:20 (07:08 school days), last 18:15 from Postplatz.
- **Shuttle Schüttdorf - areitXpress:** 7 stops, two morning runs (08:35, 09:35) and one back (16:20). **2025/26 sheet only: confirm.**
- **Zell <-> Kaprun link:** bus 660, 23 min Postplatz to Kaprun Ortsmitte, 34 min to Kitzsteinhorn Bergbahn (07:20 run). No lift link between the two sides. Kaprun Maiskogel <-> Kitzsteinhorn: lift (K-ONNECTION, E2) and bus K 14 min.
- **Not read:** line 70 Zell-Thumersbach (sheet downloaded, not mapped), 680 and Viehhofen shuttle (to Skicircus, out of scope), Bruck-Fusch and Piesendorf-Niedernsill ski buses (runs per day only), Pinzgauer Lokalbahn.
- **Open data:** Salzburg Verkehr feeds sit in the Mobilitätsverbünde Österreich GTFS collection (https://mobilitaetsdaten.gv.at/en/daten/soll-fahrplandaten-gtfs; listed validity 1 Dec 2025-12 Dec 2026, so a new feed is due). The page says "Licence and Free of charge" and links a sample licence contract; exact licence name **not given: confirm**. Not downloaded. Stop coordinates are null (no OSM / Nominatim on this card); the GTFS holds them.

## 3. Avalanche region ids

Polygons: EAWS micro-regions, https://gitlab.com/eaws/eaws-regions (CC0), `AT-05` (Salzburg) with `AT-07` as neighbour; point-in-polygon by own script (`kzpip.py`, scratchpad, not in repo). Points are from Wikipedia coordinates (no station coordinates exist yet), so every id is **proven by a Wikipedia peak/village point, not by a lift station**.
- **`AT-05-10` "Glockner Group North": Kitzsteinhorn and Kaprun.** Inside: Kitzsteinhorn summit (47.1878, 12.6872; 1.98 km to AT-05-06), Gletscherbahn station point (47.2086, 12.6889), Gletscherbahn valley site (47.2256, 12.7207), Kaprun village (47.2725, 12.7594; **1.38 km to AT-05-14**), Burg Kaprun / Maiskogelbahn area (47.2744, 12.7701; 1.19 km to AT-05-14). Maiskogel summit coordinates not found: **the Maiskogel upper station may touch AT-05-14: confirm with lift coordinates**.
- **`AT-05-14` "Kitzbühel Alps Glemmtal": Schmittenhöhe and Zell am See.** Inside: Schmittenhöhe summit (47.3292, 12.7378; 4.87 km to AT-05-10, 4.95 to AT-05-13), Zell am See centre (47.3234, 12.7982; 0.72 km to AT-05-13 "Dienten Mountains"), Schüttdorf (47.3031, 12.7933; 1.10 km to AT-05-13, 2.28 to AT-05-10). The Zell valley-side stations are close to AT-05-13: **confirm with the areitXpress / Schmittenhöhebahn coordinates**.
- **Read order for the build:** `AT-05-14` for Schmitten, `AT-05-10` for Kitzsteinhorn and Maiskogel; `AT-05-13` and `AT-05-06` are neighbours (not expected). Expected candidates confirmed: Glocknergruppe North = Kitzsteinhorn; Schmittenhöhe is Glemmtal (Kitzbühel Alps), not Kitzbühel Alps Upper Pinzgau (AT-05-15).
- **Bulletin source:** Salzburg LWD (lawine.salzburg.at) / EAWS: format and licence not checked here.

## 4. Gaps and owner questions
1. Live: ask both operators for permission (restricted terms)? Otherwise scheduled hours only.
2. 2026/27 sheets for line 71 and the Schüttdorf shuttle; 660 times read from an image: re-check on Scotty / GTFS.
3. Lift station coordinates (E2/builder) to re-run the avalanche polygons for Maiskogel and the Zell valley stations.
4. GTFS licence name; stop coordinates null for all 63 rows.
