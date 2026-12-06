# Mayrhofen: live status, transport, avalanche ids (E5)

Checked 6 Dec 2026. Facts only, short, our own words. Items marked **confirm** were not settled.

Files here: `transport.json`, `terms.md`, `live_sample.md`.

## 1. Live status

**Recommendation: no live feed. Do not poll.** Terms verdict `restricted`: the operator's live lift data is served from `https://www.mayrhofen.at/graphql`, which `mayrhofen.at/robots.txt` disallows. Recorded and stopped (no work-around, no Skiline / Peaksolution APIs). Details and quotes: `terms.md`.

- **Page:** https://www.mayrhofen.at/de/mountopolis/winter/pistenplan-geoeffnete-anlagen (EN: `/en/mountopolis/winter/piste-map-open-lifts`). Operator: Mayrhofner Bergbahnen AG (Penken-Horberg and Ahorn).
- **Format:** client-rendered Nuxt page; the lift and run states are loaded after page load via GraphQL. Page HTML has no states. The page text says "current for the day"; no timestamp is shown, update rate unknown.
- **What it shows:** per area (Penken-Horberg 19 facilities / 20 pistes, Ahorn 7 / 8) each lift as open or closed, plus last valley run (17:00, Kombibahn 16:30), and a closed-pistes list. Names are labels like "6SB Penken Express", "SL Penkenkuli", no numeric ids. Match to E2 by name (normalise "6SB"/"8SB"/"SL"/"4SB" prefixes).
- **Policy:** show E2's scheduled hours only and link to the operator page. If the owner wants live data, he could ask the operator (info@mayrhofner-bergbahnen.com, +43 5285 62277) for permission or a feed. Not contacted.
- **Sample:** `live_sample.md` is a snapshot of the rendered page, not a feed response (no allowed feed exists). All items were closed (pre-season). Other sources give Penken 4 Dec, Ahorn and Moesl 12 Dec 2026 (uibk.ac.at works-council page): lift dates are E2/E6's job, **confirm**.
- Aggregators with a "live" lift count exist (tirol.at, peakvisor, wetter.net). Not used.

## 2. Transport

Full detail in `transport.json` (9 bus-line entries plus Green Line, Red Line 4104, Tux-Finkenberg shuttle, Zillertalbahn).

- **Official sources:** https://www.mayrhofen.at/en/stories/skibus-mayrhofner-bergbahnen (free ski buses to Ahornbahn, Penkenbahn, Horbergbahn, Moeslbahn; each line own colour; the timetable block on that page did not load as text) and https://www.zillertal.at/en/information/holiday-info/mobile-in-the-zillertal/skibus-plans (rules).
- **Timetable found:** the **2025/26** sheet "Skibus Mayrhofen", valid 21 Dec 2025 - 6 Apr 2026, hosted at https://mayrhofen-zillertal.nl/files/skibus-mayrhofen-2025-2026.pdf (a lodging site, not the operator). The 2026/27 sheet was not found; the old zillertal.at PDF paths now return a web page, not a PDF. **Every line is `confirm`: re-check against the 2026/27 sheet.**
- **Lines (2025/26):**
  - **A** Penkenbahn Hotel Strass, Ahornbahn, then the village (11 stops), every 15 min 08:00-12:00 and 13:45-17:15.
  - **B** Penkenbahn Dornaustrasse to Bahnhof Mayrhofen (7 stops), every 15 min 08:10-11:55 and 14:00-17:15.
  - **C** Ahornbahn - Jaegerhof - ... - Bahnhof - Schmiedwiese - Burgstall - Horbergbahn, and back via Penkenbahn Hauptstrasse to Ahornbahn. About every 20 min, 08:08-17:35. Per-stop times in the file.
  - **D** Penkenbahn Hauptstrasse - Ahornbahn - Bahnhof - Laubichl - Hollenzen - Horbergbahn, and back. About every 25 min, 07:57-17:15. Per-stop times in the file.
  - **E** Penkenbahn Hauptstrasse - Ahornbahn - village loop (10 stops), every 15 min 08:15-12:00 and 14:30-17:15, every 30 min 13:00-14:00.
  - **F** Hochstegen and Zillergrund runs to Penkenbahn Hotel Strass and Ahornbahn: three morning and three afternoon runs.
- **Ahorn - Penken link:** there is no lift link and no named direct bus. By bus: Penkenbahn Hauptstrasse and Ahornbahn are consecutive stops on lines D (3 min), E and C (2 min), so any of them is the link. Walking: **confirm** distance and time (not measured).
- **Moeslbahn and Eggalm (Finkenberg):** Moeslbahn bus stop not found in the 2025/26 sheet. Red Line 4104 Mayrhofen - Eggalm Bahnen is free with ski equipment (zillertal.at). Both `confirm`.
- **Free?** Operator calls the ski buses free. zillertal.at: free with a valid Zillertaler Superskipass (also Zillertal trains and buses, not the steam train); lines 4100 and 4102 (Brandberg, Ginzling) free with equipment, pass or guest card. The buses run only while the lifts run.
- **Zillertalbahn:** Jenbach - Mayrhofen, half-hourly (zillertal.at). It ends at Mayrhofen Bahnhof, which is a stop on ski bus lines B, C, D. It does not reach a lift base; Finkenberg is not on the line.
- **Green Line** Mayrhofen - Hintertux, 18 Dec 2026 - 11 Apr 2027, free with the pass. Hintertux is out of scope.
- **Open data:** no GTFS checked (Verkehrsverbund Tirol / national feed not looked at: gap). Stop coordinates are null: OSM Overpass returned 502 twice, so none were collected.

## 3. Avalanche region ids

Euregio (avalanche.report) CAAML bulletin read once: https://avalanche.report/bulletins/2026-12-06/2026-12-06_AT-07_en_CAAMLv6.json (200 OK). Tyrol ids (`AT-07-xx`) near the area:
- **AT-07-15 Tuxer Alps West** and **AT-07-16 Tuxer Alps East**: the Penken, Horberg, Rastkogel, Eggalm side lies in the Tuxer Alps. Which of the two holds each lift: **confirm** against the region map (could not get the polygons: the eaws-regions GitHub paths I tried returned 404).
- **AT-07-23-02 Zillertal Alps Northwest** and **AT-07-23-01 Zillertal Alps Northeast**: Ahorn, across the Ziller valley. Likely Northwest: **confirm**.
- Suggested read order for the build: `AT-07-16`, `AT-07-15`, `AT-07-23-02`, then `AT-07-23-01`, pending confirmation.
- Licence of Euregio data not read: check avalanche.report terms before shipping.
- The id list in that file (names) was read from the bulletin itself; the polygons were not.
