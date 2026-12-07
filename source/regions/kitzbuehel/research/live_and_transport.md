# Kitzbühel (KitzSki): live status, transport, avalanche ids (E5)

Checked 7 Dec 2026. `checked: "2026-12-07"`. Items marked **confirm** were not settled. Files: `transport.json`, `terms.md`, `live_sample.md`.

## 1. Live status

**Recommendation: yes, poll every 10 minutes**, one GET of the operator's own JSON (lifts; runs via `type=piste`, not sampled). Quotes and reasoning: `terms.md`.
- **URL (page):** https://www.kitzski.at/en/current-info/kitz-lift-status.html. **Feed:** https://www.kitzski.at/webapi/micadoweb?api=SkigebieteManager/Micado.SkigebieteManager.Plugin.FacilityApi/ListFacilities.api&client=https://sgm.kitzski.at&lang=en&region=kitzski&season=winter&type=lift (the page's own front-end call, found in its JavaScript; not a documented API).
- **Format:** JSON, 59 facility rows + `count` + `meta.lastUpdate` (sample 12:02:48 local, request about 12:05).
- **Identification:** `identifier` A1..H12 (e.g. A1 Hahnenkammbahn, B1 Fleckalmbahn, G8/G9 Panoramabahn, H1 Hornbahn I), equal to the lift codes E2 should use as `num`. Each row also has `title`, `status` (1 open, 2 closed), `openingHours`, own season dates, `length`, `height`, `mapURL`. Groups by letter: A Hahnenkamm, B Fleckalm, C Steinbergkogel/Jufen, D Pengelstein/Aschau, E Gaisberg/Reith, F Jochberg, G Resterhöhe/Pass Thurn/Panoramabahn, H Horn (incl. Bichlalm H11 and Schneekatze H12: Bichlalm is out of scope).
- **Update rate:** timestamp present; was about 3 min old. Poll no faster than 10 min.
- **robots.txt:** `Allow: /`. **Terms:** nothing on automated access; footer copyright only. Verdict `open_with_caution`.
- **Sample:** `live_sample.md`: 7 Dec 2026, count says 31 of 58 open; row array has 59 (confirm the extra row). Many "closed" lifts have season windows starting 11-23 Dec.
- **Quirks:** `operatingText` has stale strings on some rows ("Winter 2024/2025", "from 24.12.2022 - depending on snow conditions"): treat `status` + dates as truth. F2 Hausleiten has status 1 but operatingState 2: confirm meaning.

## 2. Transport

Detail in `transport.json` (4 numbered lines, 2 link entries, 13 lift_access rows).
- **Free?** Every bus marked "Skibus" is free for KitzSki guests with a valid ski ticket and in ski clothing (info plan 2026/27). Source: the winter info plan PDF.
- **Line 4010** Kitzbühel (Hahnenkamm) - Aurach - Jochberg - Pass Thurn - Mittersill, Postbus: **34 stops** in order (names/order from the 2024/25 sheet, 21 Dec 2024 - 16 Mar 2025).
- **Line 4004** Kitzbühel - Kirchberg - Fleckalm - Ki-West / Aschau: **36 stops** (March 2025 sheet, third-party host). Calls at Hornbahn Talstation on very few runs.
- **860, 861, 850:** line numbers only (info plan schematic); no route or times read.
- **Times:** **2026/27 per-stop timetables were not found**; first/last/every_min are null. kitzski.at's "Fahrplan Winter 2026/27" page has dates only. The builder can read times from VVT GTFS (Mobilitätsverbünde Österreich platform, dataset "Verkehrsverbund Tirol", licence "Data License Mobilitätsverbünde Österreich", text not read; not downloaded; one source says the current feed ends 12 Dec 2026, so a new one is due).
- **Hahnenkamm to Horn:** bus 4004 (Hornbahn Talstation, few runs), Kitzbühel town buses (4002/4008, Stadtwerke), a Ringbus (third-party guide); walk about 10 min from town centre (third-party guide). No measured value. **confirm**.
- **Panoramabahn:** G8/G9 are KitzSki lifts on the ski pass (not a separate ticket on the feed); valley station Breitmoos 46, Mittersill. Bus 4010 stop "Pass Thurn Panoramabahn Mittelstation". How skiers reach the valley station by bus: **confirm**.
- **Events:** free evening rides Hahnenkamm and Gaisberg, 20 Dec 2026 - 13 Mar 2027 (info plan, not lift transport).
- **Trains:** Kitzbühel and Kirchberg stations (ÖBB); not detailed.

## 3. Avalanche region ids

Polygons: EAWS micro-regions, https://gitlab.com/eaws/eaws-regions (CC0), files `AT-07_micro-regions.geojson.json` (Tirol, Euregio) and `AT-05_micro-regions.geojson.json` (Salzburg), names `micro-regions_names/en.json`. Point-in-polygon: own ray-casting script `/private/tmp/claude-501/s/298781388263/scratchpad/kz/kzpip.py` (not in repo). Lift station coordinates: OSM way endpoints from the plain OSM map API (ODbL), 26 lifts; Nominatim refused (HTTP 629) and the OSM API then answered 429, so I stopped.

**Result:** 
- **Tirol side: `AT-07-17-02` "Kitzbühel Alps Brixental" (inside parent `AT-07-17` "Kitzbühel Alps West").** Holds all 32 end points of Fleckalmbahn, Maierlbahn, Pengelstein I/II, Brunn, Walde, Ki-West, Hieslegg, Hartkaser, Hanglalm, Zweitausender, Bärenbadkogel I/II, Gauxjoch, Trattenbach, Talsen. Nearest other region 3-7 km for the core (Fleckalmbahn top 47.4179, 12.3578: 3.92 km to AT-07-18; Pengelstein I valley 47.4171, 12.3154: 6.81 km); close to Salzburg only at Hanglalm top (47.3139, 12.3693: 0.08 km to AT-05-15), Hartkaser top (0.18 km), Zweitausender top (0.12 km).
- **Salzburg side: `AT-05-15` "Kitzbühel Alps Upper Pinzgau".** Holds all 8 end points of Resterhöhe (47.3109, 12.4051 to 47.313, 12.3862), Resterkogel (47.3131, 12.3825 to 47.3074, 12.3825), Pass Thurn T-bar (47.3096, 12.4069), Panoramabahn II (mid 47.2997, 12.4081; top 47.3069, 12.3828). So **Pass Thurn / Resterhöhe / Resterkogel are Salzburg, not Tirol**, although the lift company is Tirolean. The Resterhöhe top and Resterkogel valley station touch the Tirol border (0.10 km and 0.00 km to AT-07-17).
- **Hahnenkamm summit / Kitzbühel town** (approximate points, no lift coordinates): AT-07-17-02 (town point 0.24 km from AT-07-18).
- **Horn (approximate points only):** summit about (47.4645, 12.4097) and a valley-station guess (47.4560, 12.4020) both fall in **`AT-07-18` "Kitzbühel Alps Wildseeloder"**. **Unproven**: Hornbahn lift coordinates were not obtained (OSM tile for it was rate-limited). Treat as probable, **confirm**.
- **Panoramabahn valley station / Hollersbach:** not tested with real coordinates (Panoramabahn I way not obtained). An approximate Hollersbach point fell in `AT-05-14` "Glemmtal" (1.28 km margin): **unproven, confirm**. Mittersill centre approx is AT-05-11.
- **Suggested read order for the area:** `AT-07-17-02` (Hahnenkamm, Fleckalm, Pengelstein, Jochberg), `AT-05-15` (Pass Thurn, Resterkogel, Panoramabahn), `AT-07-18` (Horn).
- **Bulletin sources:** Tirol: Lawinenwarndienst Tirol / Euregio (avalanche.report; format/licence not checked here; the earlier area research used its CAAML for `AT-07`). Salzburg: LWD Salzburg (lawine.salzburg.at); a Salzburg `AT-05` file was not tested.

## 4. Gaps and owner questions
1. Live: use the operator's internal JSON (polling every 10 min)? Optional yes from info@kitzski.at (not contacted).
2. 2026/27 bus times: none published where I looked; builder to read VVT GTFS or the kitzski.at "Bus & Bahn" timetable once up (not found by direct URL; linked from the travel-information page).
3. Lines 860/861/850: routes unknown; Stadtbus 4002/4008 and the Ringbus not mapped.
4. Horn and Panoramabahn-valley avalanche region need real lift coordinates (re-run `kzpip.py` with OSM way endpoints for Hornbahn I and Panoramabahn I).
5. Stop coordinates null for all 70 stops.
