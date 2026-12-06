# Ischgl / Samnaun: live status, transport, avalanche ids (E5)

Checked 6 Dec 2026 (about 18:00-19:30 Europe/Vienna). Facts only; sources are links. Items marked **confirm** were not settled.

Files here: `transport.json`, `terms.md`, `live_sample_ischgl_open_facilities.json` (one parse of the lift page and one of the run page).

## 1. Live status
- **Source (primary):** the operator page "Open facilities" on ischgl.com, server-rendered HTML.
  - Lifts: https://www.ischgl.com/en/winter/silvretta-arena/open-facilities (about 1.2 MB, 46 rows)
  - Runs: https://www.ischgl.com/en/winter/silvretta-arena/open-facilities?type=slope (about 0.4 MB, 88 rows)
- **Format:** HTML accordion. Per lift: status icon (check = open), the lift code (A1, B2... L1, L2), name, and inside the panel `Operating hours HH:MM - HH:MM` (46 of 46 lift rows had hours on 6 Dec, including closed ones: it is the scheduled time), plus evening hours for the tobogganing night on the Silvrettabahn. Per run: status, run number (1, 1a, 2...), a short label, "artificially snowed", and its lift.
- **Update stamp:** the page prints "Last update 06.12.2026, 18:05". Rate looks like a few times per hour; **confirm** cadence.
- **Ids:** each row's map button carries the Intermaps id: `focus=L_32800_group` for lifts, `R_32713_group` for runs. Match to E2/E1 by this id, then by the lift code (A1...). Lift code letters give the sector: A Silvrettabahn zone, B Idalp, C Höllboden, D Palinkopf, E Paznauner Taja/Fimba, F Velilleck, G Mathon, L Samnaun-Ravaisch, M Grivale/Muller, N Alp Trida, O Greitspitz, P Musella.
- **Quirk:** id `L_34464` appears twice: L1 "Double-decker aerial tramway" (open) and L2 "Luftseilbahn" (closed). Treat L1/L2 as one lift for status but keep the code to tell them apart. Names are partly German (Luftseilbahn, Übungslift): match by id, not name.
- **Counts on 6 Dec:** lifts 36 open, 10 closed (46 rows; the official count is 46 lifts); runs 57 open, 31 closed (88 rows).
- **robots:** allowed (see `terms.md`). Terms: no data clause found.
- **Policy decision:** every 10 minutes, server-side, cached, credit line "Silvretta Arena Ischgl/Samnaun (ischgl.com)". Two fetches per cycle (lift page 1.2 MB is heavy: **suggest the Lead fetch the lift page every 10 min and the run page every 20 min** to keep load low). Soft caveat in `terms.md`.
- **Not used:** winter.intermaps.com (blocked: robots). samnaun.ch has no feed (the operating-hours page is static; "Live Info" link on ischgl.com is a dead `#`).
- **Samnaun side:** the Ischgl page lists all 46 facilities including L1/L2 and the Alp Trida N lifts, so one source covers both sides. Samnaun-only lifts (M, P rows) also appear.
- **Sample:** one fetch of each page, compacted to facts in `live_sample_ischgl_open_facilities.json` (ids, names, codes, state, hours). The raw HTML is not kept.

## 2. Transport
- No open GTFS downloaded in this pass (time cap). Licence and feeds to use next: Austria: Verkehrsverbund Tirol / data.gv.at; Switzerland: opentransportdata.swiss (Open Data licence, check name before use).
- **Ischgl:** hamlet ski buses from the 2026/27 timetable PDF (as of 1 Oct 2026): Piel - Mathon - Ischgl, Ebene - Waldhof - Silvrettabahn, Platt - Silvrettabahn, all valid 26 Nov 2026 - 2 May 2027 (some runs only 19 Dec - 11 Apr). Line 12 to Galtür is only a link. Source: https://www.ischgl.com/en/plan-your-trip/mobility and PDFs on see.at (URLs in `transport.json`).
  - Free: the page says local and ski buses are free with winter sports equipment plus ski pass or personalised guest card. Applies to the hamlet lines: **confirm**.
  - Stops near the lifts: Silvrettabahn (A1) and Tunnel Prenner (A2, A3) (stop name exact in the PDF).
- **Samnaun:** SamnaunBus 951 (Dorf - Ravaisch - Laret - Compatsch), ski bus 952, PostBus 921 are all free in the valley (https://www.samnaun.ch/en/offers-booking/samnaunbus). The 2026/27 winter timetable is **not published yet** (only summer 2026 PDFs on 6 Dec). Stop order in `transport.json` is from the federal timetable 2024 (Stand 3 Nov 2023, https://www.tp-info.ch/sites/default/files/fap/2024/pdf/90.951.pdf) and flagged confirm. Ski bus 952 route not found.
- **Samnaun-Ischgl:** the two villages are linked by lifts (Ravaisch double-decker, Alp Trida), not by a ski bus. PostBus 921 road link and Pfunds/Spiss ski bus (free only with ski pass per Samnaun's 2025/26 lift info) are noted but not detailed.
- **Left for the owner:** none to contact; if the Samnaun winter PDF is wanted early, tourist info Samnaun +41 81 861 88 30.

## 3. Avalanche region ids
- **Euregio (Tyrol, CAAML v6):** bulletin https://avalanche.report/bulletins/2026-12-06/2026-12-06_AT-07_en_CAAMLv6.json (read once, 200 OK). Micro-region ids: **AT-07-13 "Samnaun Mountains"** (covers the Ischgl ski area on the Samnaun group) and **AT-07-12 "Silvretta East"** (Silvretta side, Fimba/Paznaun end). I could not verify which one holds each Ischgl lift: **use both, confirm against the region map**. Licence of the Euregio data: check avalanche.report terms before shipping (not read).
- **SLF (Switzerland):** SLF API list (https://aws.slf.ch/api/bulletin/caaml/en/geojson, read once) gives **CH-7121 "Samnaun"**; neighbours CH-5113 "Western Silvretta" and CH-7122 "Eastern Silvretta". The SLF division-into-regions page: https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/about-the-avalanche-bulletin/division-into-regions
- **Ischgl's own snow report** shows a combined "Ischgl and Samnaun" warning (ischgl.com/en/winter/snow-report).
- Region id order for the build: `AT-07-13`, `AT-07-12` (Euregio), `CH-7121` (SLF).

## Gaps
- No GTFS. Samnaun winter bus 2026/27 and ski bus 952 missing. Line 12 last departure not read. Imprint may be partly script-loaded. Update cadence of the live page unconfirmed.
