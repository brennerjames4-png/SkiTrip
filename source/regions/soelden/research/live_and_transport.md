# Sölden: live status, transport, avalanche ids (E5)

Checked 7 Dec 2026. `checked: "2026-12-07"`. Facts only, short, our own words. **confirm** marks open items.
Files here: `transport.json`, `terms.md`, `live_sample.json`.

## 1. Live status

**Recommendation: yes, poll every 10 minutes (at most), one GET** of the operator-side page. Details and quotes: `terms.md`.
- **URL:** https://www.soelden.com/en/live-information/status (cards `?card=lifts` and `?card=slopes` are the same page). Publisher Ötztal Tourismus; lifts by Bergbahnen Sölden.
- **Format:** not a JSON feed. Server-rendered HTML; data is escaped JSON in the `data-data` attribute of the `live-infos` section (1 MB per page). Cards: Lifts, Slopes, Huts & Pastures, Highlights, Winter Activities, Cross-Country, Road status.
- **Lifts card (31 lifts, one sample: 26 open):** per lift `title`, `state` (open/closed), `text` = "Operating time: HH:MM - HH:MM" plus, for the big gondolas, "Last descent: HH:MM". Grouped as the **operator's own sub-areas: Gaislachkogl (10), Giggijoch (12), Glacier (9)**. Titles carry a type code then the name (e.g. 8EUB Gaislachkogl I, 3SK Gaislachkogl II, SL = T-bar). **The per-lift hours the lift researcher could not read are here.** E.g. Gaislachkoglbahn I 08:00-16:00 (last descent 16:30), II 08:15-15:30 (16:00), Giggijochbahn 08:00-16:00 (16:30), Zentrum Shuttle 08:30-18:00, glacier lifts 09:00-16:00, Einzeiger 08:30-15:45, Schwarzkogl 09:15-15:45. Hours as shown on 7 Dec; they may change through the season (these are today's hours, not a season table).
- **Slopes card (59 rows):** `title` "Piste Nr. 1", "Skiroute Nr. 60" etc., `state`, colour label (Blue/Red/Black/Skiroute), `features` (length text, snow percent). Same groups. Totals on 7 Dec: 123.9 of 147.2 km open (blue 73.9/77.8, red 29/36.6, black 21/23, ski routes 0/8.1). Numbers match E1's run `no` (e.g. Piste Nr. 1a = gaislachkogl:1a). Row "Piste Nr. 19" appears twice (one closed, one open): two sections with the same number; key by group + order, confirm.
- **Identification:** by title text; no numeric id. All 31 lifts map to E2 names (table below). Mapping is by normalised name; `Rosskirpl` = Roßkirplbahn, `Hochsölden-Rotkogl` = Rotkoglbahn, `Tiefenbach` = Tiefenbachbahn, `Seiterkar` = Seiterkarbahn, `SL Seiterjoechl` = Seiterjöchl, `10EUB Giggijoch` = Giggijochbahn (gondola) and `8SK Giggijoch` = Giggijoch (chair).
- **Update rate:** page text says "The lift status is updated daily from 8.00 am." Not real time. No timestamp field found.
- **robots.txt:** soelden.com has no rule for generic agents (nothing disallowed); oetztal.at allows all. **Terms:** no automated-access or reuse clause found (imprint + GTCs, booking terms only). Verdict `open_with_caution`.
- **Sample:** `live_sample.json` (31 lifts, 59 slope rows; one GET on 7 Dec 2026).
- **Sub-area split:** operator groups differ from E2's `sub_area` for 11 lifts (Heidebahn, Stabele, Innerwald I/II, Zentrum Shuttle are in the operator's Gaislachkogl group; Hainbachkar, Silberbrünnl, Einzeiger, Schwarzkogl, Gletscherexpress, Rotkoglbahn are in its Giggijoch group). Decision for the area head: keep E2's geography or adopt the operator's groups for status display.

| Feed title | Feed group | Our name | Our sub_area |
|---|---|---|---|
| 8EUB Gaislachkogl I | Gaislachkogl | Gaislachkoglbahn I | Gaislachkogl |
| 3SK Gaislachkogl II | Gaislachkogl | Gaislachkoglbahn II | Gaislachkogl |
| 4SK Heidebahn | Gaislachkogl | Heidebahn | Hochsölden |
| 6SK Wasserkar | Gaislachkogl | Wasserkar | Gaislachkogl |
| SL Gaislachalm | Gaislachkogl | Gaislachalm | Gaislachkogl |
| 6SK Gratl | Gaislachkogl | Gratl | Gaislachkogl |
| 6SK Stabele | Gaislachkogl | Stabele | Hochsölden |
| Zentrum Shuttle | Gaislachkogl | Zentrum Shuttle | Giggijoch |
| SL Innerwald I | Gaislachkogl | Innerwald I | Giggijoch |
| SL Innerwald II | Gaislachkogl | Innerwald II | Giggijoch |
| 10EUB Giggijoch | Giggijoch | Giggijochbahn | Giggijoch |
| 6SK Langegg | Giggijoch | Langegg | Giggijoch |
| Minilift Giggijoch | Giggijoch | Mini Giggijoch | Giggijoch |
| 4SK Hainbachkar | Giggijoch | Hainbachkar | Rettenbach Glacier |
| 8SK Silberbrünnl | Giggijoch | Silberbrünnl | Gaislachkogl |
| 8SK Giggijoch | Giggijoch | Giggijoch | Giggijoch |
| 4SK Rosskirpl | Giggijoch | Roßkirplbahn | Giggijoch |
| 10EUB Hochsölden-Rotkogl | Giggijoch | Rotkoglbahn | Hochsölden |
| 4SB Seekogl | Giggijoch | Seekogl | Giggijoch |
| 8SK Einzeiger | Giggijoch | Einzeiger | Gaislachkogl |
| 4SK Schwarzkogl | Giggijoch | Schwarzkogl | Rettenbach Glacier |
| 8EUB Gletscherexpress | Giggijoch | Gletscherexpress | Rettenbach Glacier |
| Gletscherband | Glacier | Gletscherband | Rettenbach Glacier |
| 8EUB Schwarze Schneid I | Glacier | Schwarze Schneid Bahn I | Rettenbach Glacier |
| 8EUB Schwarze Schneid II | Glacier | Schwarze Schneid Bahn II | Rettenbach Glacier |
| SL Karleskogl | Glacier | Karleskogl | Tiefenbach Glacier |
| SL Seiterjoechl | Glacier | Seiterjöchl | Tiefenbach Glacier |
| 6SK Seiterkar | Glacier | Seiterkarbahn | Tiefenbach Glacier |
| 8EUB Tiefenbach | Glacier | Tiefenbachbahn | Tiefenbach Glacier |
| SL Mutkogl | Glacier | Mutkogl | Tiefenbach Glacier |
| Minilift Tiefenbach | Glacier | Minilift Tiefenbach | Tiefenbach Glacier |

## 2. Transport

Full detail in `transport.json`: **17 line entries** (each direction separate), 8 `lift_access` rows. Source: ÖTZTALER (Ötztaler Verkehrsgesellschaft) timetable PDFs linked from https://oetztaler.at/linienverkehr/ (robots allow). Times read from PDF text in one pass: `confirm`.
- **Line 60 Skibus Sölden - Obergurgl**, daily, **13 Dec 2026 - 4 Apr 2027**: mostly every 10 min. In Sölden from Innerschmiedhof (first 07:43) via Kaisers, Lochlehn, Tankstelle Hainbach, Giggijochbahn, Postamt, Hotel Hubertus, Tankstelle Hof, Gaislachkoglbahn, Wohlfahrt, Einsatzzentrum, Pitze, Gewerbegebiet to Zwieselstein (Hotel Neue Post, Grüne), 17 + 15 stops listed (Obergurgl stops left out: out of scope). Last printed runs: Kaisers 18:00, Innerschmiedhof 17:53.
- **Line 60b Skibus Sölden** pre-season sheet **6 Nov - 12 Dec 2026** (from opening of Giggijoch), about every 20 min, 08:20-17:35.
- **Dorfbus 52/57, 53, 54, 55, 56** (13 Dec - 4 Apr; ÖTZTALER page says 10 Apr for the same sheet: confirm): feeder buses from the hamlets (Leite, Grünwald, Granstein, Granbichl, Moos, See) to Giggijochbahn / Gaislachkoglbahn, 5-11 runs a day, some not Saturday, evening line 57 runs Fri/Sat 4-19 Dec then daily. Stops per direction in the file.
- **Shuttle Innerwald/Infang**: 12 Nov - 12 Dec sheet only: morning to Gaislachkoglbahn 08:00-10:10, afternoon back 14:30-16:25. No sheet from 13 Dec found: confirm.
- **Glacier skibus** (free to Rettenbach and Tiefenbach glacier stops, about 30 min): runs "as soon as the glacier ski slopes are open"; the toll glacier road is closed to public traffic in winter, so the winter area uses the connecting gondola (Gletscherexpress). Stops and times null: no winter sheet found (only a summer line-70 sheet exists on oetztaler.at).
- **Valley line 320** Imst - Ötztal Bf - Längenfeld - Sölden - Obergurgl: only the 21 Sep - 12 Dec 2026 sheet is linked (not read); no winter sheet found. Line 330 Sölden - Zwieselstein - Vent: out of scope. Line 58 Nachtskilauf Sölden: page exists, sheet not read.
- **Free?** Guest Card from the accommodation: free public bus and skibus in winter (soelden.com). Day-ticket-only guests: not stated.
- **Rechenau:** no stop of that name on any sheet read: brief's name unmatched, confirm.
- **lift_access:** Gaislachkoglbahn I and Giggijochbahn have stops named after them (several per direction: letters A-E are boarding bays). Others unmatched: lifts above the two valley stations are reached from them; Innerwald lifts probably by the Innerwald shuttle (not matched by name). No stop coordinates: none collected.
- **Open data:** Austrian national GTFS (data.mobilitaetsverbuende.at) lists VVT as owner; licence on the portal is "free use under its own licence agreement", not CC BY; not downloaded, confirm before use. The ÖTZTALER PDFs are the source here.
- **Trains:** no rail into the valley; railhead is Ötztal Bahnhof (line 320 from there).

## 3. Avalanche region ids

Polygons: EAWS micro-regions AT-07 (Tyrol, Euregio) from https://gitlab.com/eaws/eaws-regions/-/raw/master/public/micro-regions/AT-07_micro-regions.geojson.json (repo licence CC0). Names from `micro-regions_names/en.json`. Coordinates: lift start and end nodes from the plain OSM map API (bbox tiles, no Overpass, no Nominatim): 33 lifts, 66 points including all glacier tops (Schwarze Schneid II, Tiefenbachbahn, Mutkogl, Karleskogl, Seiterjöchl, Gletscherband). Point-in-polygon by ray casting.

**Result: all 66 points are inside `AT-07-20` "Weißkugel Group"** (also the village centre 46.966, 11.006 and Hochsölden 46.976, 10.983). **Use `AT-07-20` as the only id for the whole area.**
- Closest neighbours: AT-07-22 "Stubai Alps Central" (Gaislachkoglbahn I base 0.09 km, Giggijochbahn base 0.12 km, Innerwald 0.44 km: the village edge touches it), AT-07-14 "Northern Oetz and Stubai Alps" (Roßkirplbahn top 0.95 km; Hochsölden side 1.6-2.2 km), AT-07-21 "Gurgler Group" (Gaislachalm 0.78 km; glacier/Tiefenbach side 2.5-4 km). Rating can differ in the neighbours: treat `AT-07-20` as primary; optional second read `AT-07-22` for the village edge only.
- OSM lift list incl. coordinates was used from `/private/tmp/claude-501/s/298781388263/scratchpad/e5s/osm_lifts.json`, test script `pip7.py` and output `pip7.out` (same folder, not in the repo). Rotkogl coordinates and others are OSM node positions, ODbL.
- **Bulletin source:** Euregio / avalanche.report, Tyrol (CAAML, region ids `AT-07-xx`) as used in the earlier area research. Format and licence not re-checked here.

## 4. Gaps and owner questions
1. Live: ask Ötztal Tourismus for a yes? Source updates about daily, page is 1 MB: is 10-min polling worth it, or hourly 08:00-17:00?
2. Operator groups vs E2 sub_area: which geography wins?
3. "Piste Nr. 19" twice in the feed; "Skirouten Gaislachalm" row.
4. Bus: stop coordinates null; first/last per stop are earliest/latest printed on the sheet (variants merged); Dorfbus sheet end 4 vs 10 Apr; Innerwald shuttle after 12 Dec; glacier skibus winter times; valley line 320 winter sheet; Rechenau not found; free-with-ski-pass not stated.
5. Hochsölden has no bus stop on the sheets read.
