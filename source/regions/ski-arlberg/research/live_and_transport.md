# Ski Arlberg: live status and transport (E5)

Checked 1 Dec 2026, about 21:40–23:15 Europe/Vienna. Each public page or feed was fetched once or twice. Facts only. Every claim has a source URL. Items marked **confirm** were not settled.

**Season state when checked:** pre-season. Only one lift was open: Bergbahn Lech-Oberlech, which also runs as village transport. The samples therefore show nearly everything closed. Ski Arlberg opens in stages from 4–5 Dec 2026: Warth events are dated 4/5 Dec on [warth-schroecken.at](https://www.warth-schroecken.at/en), and the St. Anton bus "Teilbetrieb" starts 2 Dec ([stantonamarlberg.com](https://www.stantonamarlberg.com/de/service/fahrplaene)).

**Lead decision (1 Dec 2026, relayed by the Area Head):** respect robots.txt. **The Intermaps data path is not used.** The primary live source is the **skiarlberg.at lift and slope tables** (the POST table endpoints). They are fetched server-side through the trip API at most every 10 minutes, cached, with a credit line.

Files in this folder:
- `transport.json`: 26 bus line entries (one per direction or loop), 281 stop entries on 143 distinct OSM stops, `gondola_links`, `lift_access` (27 valley lifts), and `not_in_scope_v1`.
- `live_sample_skiarlberg_lifts_table.html`: **primary source**, the full lift table, all 85 rows.
- `live_sample_skiarlberg_slopes_table.html`: **primary source**, the full slope and ski-route table, all 205 rows.
- `live_sample_skiarlberg_ids.json`: one row per table item (kind, id, name, state, type, difficulty or hours, and the region for lifts), plus the id cross-check against E1 and E2.
- ~~`live_sample_intermaps_data.json`~~: removed 2 Dec 2026 (F8). It was a trimmed copy of the disallowed Intermaps feed.

---

## 1. Recommendation

| | Source | Why |
|---|---|---|
| **Primary (lifts)** | `POST https://www.skiarlberg.at/en/live-info/table/lifts?regionId=3&loadMore=1&orderState=ASC`, header `X-Requested-With: XMLHttpRequest` | The official Ski Arlberg site's own live table. All **85 lifts** in one response, covering St. Anton, St. Christoph, Stuben, Zürs, Lech, Oberlech, Zug and Warth-Schröcken. Each row has the status, the type, **today's operating hours (only while open, e.g. `08:00 - 18:00`)**, and an id in its map link (`focus=L_41361`). That id equals E2's `intermaps_id`, so matching is exact. |
| **Primary (runs and ski routes)** | `POST https://www.skiarlberg.at/en/live-info/table/slopes?regionId=3&loadMore=1&orderState=ASC&orderDifficulty=ASC`, same header | All **205 runs and ski routes, each with its own status**. Each row has a difficulty text, a type (slope / ski route), and an id (`focus=R_41167`) that equals E1's `map_id`. |
| **Hours otherwise** | E2's `lifts_official.json` (`opens` / `closes`) | The table shows hours only for lifts that are open. |
| **Not used** | Intermaps feed (`skiarlberg.intermaps.com/skiarlberg/data`) | Its robots.txt disallows the path (2.3). |

The adapter's job: from the trip API, POST the two tables at most once every 10 minutes, parse each row's id, state and hours, cache the result, and serve it to the website and the app. Klösterle Sonnenkopf is not in these tables.

## 2. Live sources in detail

### 2.1 skiarlberg.at live tables (PRIMARY)
- **Pages:** https://www.skiarlberg.at/en/live-info/cable-cars-lifts and https://www.skiarlberg.at/en/live-info/ski-runs (Pimcore CMS). The GET page holds only the **first 10 rows**. The full table comes from the URL in the "Status" sort button's `data-facilities-map-table-fetch-url`, which must be fetched with **POST** (GET returns 405).
- **Response:** `application/json` `{"success":true,"html":"<table…>"}`. The html is a plain server-rendered table: no scripts, no loading overlay.
- **Row parsing:** one `<tbody>` per item.
  - `td[headers=liveInfoTable-name]` holds the name in bold. Slope names start with the piste number ("1 Rendl - Talabfahrt").
  - `td[headers=liveInfoTable-state]` holds `span.live-info__status--closed` plus the text "closed". An open item has **no modifier class** (`class="live-info__status "`) plus the text "open". So **parse the text**: `open` / `closed` / `Unknown`.
  - Lifts: `td[headers=liveInfoTable-type]` holds the type (Cable car, 6-chair lift, T-bar…), and `td[headers=liveInfoTable-uptime]` holds the hours `HH:MM - HH:MM`, blank when closed.
  - Slopes: `td[headers=liveInfoTable-difficulty]` holds the difficulty text, and `td[headers=liveInfoTable-type]` holds `slope` or `ski route`.
  - Every row has a "Show map" button whose `data-facilities-map-table-link` contains `focus=L_<n>` for lifts or `focus=R_<n>` for runs. **That is the id.**
  - Each row is repeated in a mobile sub-row (`d-md-none`). Take the first `td` per header only.
- **Lifts vs runs vs ski routes:** lifts come from the `/table/lifts` endpoint and have `L_` ids. Runs and ski routes both come from `/table/slopes` with `R_` ids. Tell them apart by the type text (`slope` 150 rows, `ski route` 55 rows), or by the difficulty text:
  - `easy` (77), `medium difficulty` (55) and `challenging` (18) are slopes: blue, red, black.
  - `ski route` (33) and `extreme ski route` (22) are ski routes.
- **Counts on 1 Dec:** lifts 84 closed, 1 open (Bergbahn Lech-Oberlech, `08:00 - 18:00`). Slopes 204 closed, 1 `Unknown` (R_60614 Paulis Abenteuerland, a kids' area).
- **Per-region tables:** the region pages use other `regionId` values. The "all" pages use `regionId=3`.

  | Region | Page | regionId | Lifts |
  |---|---|---|---|
  | St. Anton – St. Christoph – Stuben | `/en/st-anton/live-info/cable-cars-lifts` | 164 | 38 |
  | Lech – Oberlech – Zürs | `/en/lech-zuers/live-info/cable-cars-lifts` | 4 | 32 |
  | Warth-Schröcken | `/en/warth-schroecken/live-info/cable-cars-lifts` | 327 | 15 |

  The three regions add up to 85 (one POST each was checked for lifts). Their rows have the same format. The adapter needs only `regionId=3`. The `region` column in `live_sample_skiarlberg_ids.json` comes from these three. The slope tables presumably take the same regionIds (**confirm**, not fetched).
- **Headers:** page `cache-control: max-age=120, public` (2-minute output cache); POST endpoint `max-age=0, must-revalidate, private`. No CORS header, so fetch server-side (trip API) or from native HTTP.
- **robots.txt** ([skiarlberg.at/robots.txt](https://www.skiarlberg.at/robots.txt)): disallows only `/?focus=`, `/?season=`, `/?id=` and `?_dc`. The live-info pages and `/en/live-info/table/…` are not disallowed.
- **Update frequency:** not stated. The page heading says the live information has "updates flowing in continuously". Use at most every 10 minutes (Lead decision). Whether "open" means running now or scheduled today is **confirm** on opening day (4–5 Dec): compare after closing time.

### 2.2 Other sites (not used)
The resort tourism sites only link to or embed skiarlberg.at and the Intermaps map. They host no separate feed. No Feratel, Skiline, SKIDATA or infosnow status feed is used for lifts. Feratel appears only for accommodation search.
- [stantonamarlberg.com lifts-pistes](https://www.stantonamarlberg.com/en/service/lifts-pistes)
- [lechzuers.com lifte-und-pisten](https://www.lechzuers.com/de/live-infos/lifte-und-pisten) (lech-zuers.at redirects there)
- warth-schroecken.at

### 2.3 Intermaps feed: background only, not used (robots.txt)
- `GET https://skiarlberg.intermaps.com/skiarlberg/data?lang=en` is the JSON behind the official interactive map. It has 85 lifts, 200 slopes and ski routes with status, the same `L_`/`R_` ids, and lift altitudes. It has no hours, and it sends `Access-Control-Allow-Origin: *`.
- Its robots.txt ([skiarlberg.intermaps.com/robots.txt](https://skiarlberg.intermaps.com/robots.txt)) is `Disallow: /*/`, which covers the data path. **Lead decision: do not use it.**
- The trimmed copy `live_sample_intermaps_data.json` was removed on 2 Dec 2026 (F8, owner decision): no data from this path is kept. The lift altitudes E2 had taken from it were replaced from the Wikipedia lift table (or the DEM), and the run lengths dropped (`lifts_official.json` `f8_replacement`, `runs_official.json` `length_note`).
- Its 16 `routes` items are not ski runs: 3 toboggan runs, 9 cross-country sections and 4 status-less "Bus line" items.
- 5 slope ids are in the skiarlberg.at table but not in this feed: R_41533 217 Schafalp, R_41870 274 Wartherhorn, R_136844 307 Skiroute, R_41257 Piste Rauzlift, R_41256 Piste Fun Slope. The primary table covers them, so nothing is lost.

## 3. Identifiers and matching (vs Campiglio `status.js`)

- **Lifts: by the `focus=L_…` id** in each row's map link = E2 `lifts_official.json` → `intermaps_id`. **85 of 85 match, in both directions** (`live_sample_skiarlberg_ids.json → crosscheck`). Fallback: the normalised name. The table names equal the official names with umlauts, and the existing `liveNrm` (NFKD, strip marks) handles them. Lifts have no official numbers, and the table has no altitudes, so `status.js`'s height scoring is not available. Use the id.
- **Runs and ski routes: by the `focus=R_…` id** = E1 `runs_official.json` → `map_id`. **All 205 table ids are in E1.**
  - The only E1 `map_id`s not in the table are 5 park and fun-slope ids without the `R_` prefix: 41221 STANTON PARK, 41437 Lech Snowpark, 41579 Lech Familypark, 41210 Fun Slope Galzig, 41580 Lech Funslope. The tables have no rows for these, so the adapter shows them as "unknown" (season calendar).
  - Fallback: the piste number at the start of the name (= E1 `no`; 103 and 226 occur twice, so add the name), then the name.
- **Hours:** parse `HH:MM - HH:MM` from the uptime cell into `from`/`to`, as `status.js` already does with the ski.it hours. When the cell is blank, use E2 hours.
- **Status meaning:** `open`, `closed`, or `Unknown` (treat Unknown as "no live info", keep the season calendar). "Open now" = open plus the local time inside the hours. Per-run status is official here, so the card can say "run open" (no "lift open" inference needed, unlike Livigno).
- **Sanity check:** reject the reading if fewer than 70 lift rows or 150 slope rows parse (85 and 205 expected).

## 4. Terms

- **Owners:** skiarlberg.at is run by four companies, each responsible for its own content: Arlberger Bergbahnen AG (St. Anton / St. Christoph / Stuben), Ski Arlberg West GmbH (Lech / Oberlech / Zürs), Skilifte Warth GmbH & Co KG, and Skilifte Schröcken Strolz GmbH ([legal notice](https://www.skiarlberg.at/en/legal-notice)).
- **No reuse or automated-access clause** in the legal notice or the [AGB](https://www.skiarlberg.at/de/agb). The AGB says web and app content is non-binding, and that lift and run availability can change daily or within the day and is published on the website and app (sections 1, 5). No open-data licence.
- **robots.txt** of skiarlberg.at does not disallow the live-info pages or the table endpoints (2.1). The Intermaps host does disallow its data path, so that host is not used (Lead decision).
- **Use (Lead decision):** server-side through the trip API, at most once every 10 minutes, cached and shared by all users. Read status and hours only, keep them no longer than the same day, credit "Live status: Ski Arlberg (skiarlberg.at)" in the help text, and copy no descriptions or images. The app reads the same cached trip-API result, or fetches directly with the same rate limit. Revisit if the site publishes terms.

## 5. Transport

All 26 entries are in `transport.json → lines` (stops have lat/lon from OSM nodes, `name` as printed plus `name_ascii`, and per-stop first/last). Main-season times are the headline. The variant running today is in `other_periods`.

| Line(s) | Villages | Free? | Season (headline) | First–last (first stop) | Every |
|---|---|---|---|---|---|
| St. Anton **2** (AM loop / PM loop) | Terminal West – St. Jakob – Nasserein | yes, skiers | Vollbetrieb 19.12.26–11.04.27 (Teilbetrieb 02.–18.12 and 12.–18.04) | 07:20–11:35 / 12:05–18:35 (06:35 from Untergand) | 15 (30 at midday) |
| St. Anton **3** | Terminal West – Mooserkreuz loop | yes, skiers | same | 07:40–18:45 | 10 (30 at midday) |
| St. Anton **4** | Terminal West – Nasserein – Alt St. Anton | yes, skiers | same | 07:30–18:00 | 30 |
| St. Anton **5** | Terminal West – Untergand | yes, skiers | same | 07:30–18:10 | 20 / 30 |
| St. Anton **1** Zentrumshuttle | Hotel Arlberg – **Galzigbahn** (mornings) | yes, skiers | same | 08:30–10:45 | 15 |
| **760** (both directions) | St. Anton – St. Christoph – Alpe Rauz – Zürs – Lech | **free only St. Anton ↔ St. Christoph**; paid beyond | Vollbetrieb 13.12.26–11.04.27 (Teilbetrieb until 12.12) | to Lech 07:35–19:19 (Bahnhof); to St. Anton 08:12–20:03 (Lech) | about hourly, irregular |
| **750** (both directions) | Langen – **Stuben** – Zürs – Lech | **paid** | Winter 13.12.26–11.04.27 (Zwischensaison until 12.12) | 07:01–20:22 / 06:15–19:22 | irregular, 18 a day |
| Ortsbus Lech **701** | Rüfiplatz – Stubenbach | yes, ski ticket | 01.12.26–18.04.27; Hauptsaison 20.12–04.04 | 06:31–19:31 / 06:42–19:22 | 20 |
| Ortsbus Lech **702** | Dorfhus – **Zug** | yes | same | 06:51–19:31 / 06:37–19:17 | 20 (10 in peak, **confirm**) |
| Ortsbus Lech **703** | Dorfhus – **Zürs** | yes | same | 07:29–19:29 / 07:19–19:39 | 20; **10 min 08:39/08:49–17:19/17:29 in Hauptsaison** |
| Ortsbus Lech **704** | Rüfiplatz – **Oberlech** (Schlössle) | yes | same | 08:02–19:02 (+07:12) / 07:45–19:45 (+06:59) | 60; 30 in Hauptsaison |
| Ortsbus Lech **705** | Rüfiplatz – Oberstubenbach – sport.park.lech loops | yes | same | 07:30–12:20 / 13:20–19:20 | 60; 20 in peak windows |
| Ortsbus Lech **708** | Dorfhus – Omesberg | yes | same | 07:27–19:17 / 07:21–19:11 | 60; 20 in peak windows |
| Ortsbus Lech **711** | Rüfiplatz – Feuerwehrhaus (continues 703 to Zürs) | yes | **Hauptsaison only** | 08:57–10:37 and 14:57–16:57 | 10 |
| **Dorfbus Warth-Schröcken** (both directions) | Schröcken – Hochkrumbach/**Salober** – **Warth** | **yes, everyone** | **only the 04.–19.12.2026 plan is published** | 08:30–19:02 (Unterboden) / 08:59–17:28 (Warth) | 15 Tannbergbrücke–Salober, 30 otherwise |

**Free-with-pass rule (no single rule; see `free_rule`):**
- **St. Anton:** the official ticket rule ([Mitnahmeregelung PDF](https://www.stantonamarlberg.com/XooWebKit/bin/download.php/inline/167e4_07d4aa9ec3/Mitnahmeregelung_A4.pdf)) says lines 1–9 are free for winter-sports guests: people in winter-sports clothing, travelling to or from the lifts. Line 6 Verwall is excluded. Line 760 is free only between St. Anton and St. Christoph, the fare to Zürs and Lech is full, and night buses are paid. No ski-pass check is mentioned.
- **Lech:** the Ortsbus is free with a valid ski ticket ([lechzuers.com](https://www.lechzuers.com/en/local-bus), [skiarlberg.at Lech](https://www.skiarlberg.at/en/lech-zuers/winter/ski-local-bus)). 750, 760 and 720 are paid: cashless on board, 60-min ticket EUR 4.80, day cap EUR 9.20 ([vmobil.at/arlberg](https://www.vmobil.at/de/arlberg)).
- **Warth-Schröcken:** the Dorfbus is free for all guests ([warth-schroecken.at](https://www.warth-schroecken.at/en/arrival/ski-buses-in-warth-and-schroecken.html)).

**Routing notes:**
- **St. Anton ↔ Zürs/Lech by bus is paid (760). Stuben has only the paid line 750.** The ski-pass connections are the lifts: Flexenbahn plus Trittkopfbahn (Rauz ↔ Zürs), Valfagehrbahn (Rauz ↔ St. Anton side), Albonabahn I (Stuben). See `gondola_links`.
- **Lech ↔ Warth-Schröcken:** the road is usually closed in winter, so the link is the Auenfeldjet and skis ([skiarlberg.at Lech FAQ](https://www.skiarlberg.at/en/lech-zuers/winter/ski-local-bus)). No winter bus links them inside the area.
- **Oberlech** is reached from Lech by the Bergbahn Lech-Oberlech (open 08:00–18:00 today per the live table) or by bus 704 to Oberlech Schlössle.

**lift_access (27 valley lifts):** straight-line distance from the OSM aerialway valley end to the nearest stop of the modelled lines. An `also_near` stop is added where useful. Examples:
- Nassereinbahn: 30 m to St. Anton Nassereinbahn (lines 2, 4).
- Galzigbahn: 80 m to the "Galzigbahn" stop (line 1, mornings only). Also 150 m to Terminal West (2, 3, 4, 5, 760).
- Rendlbahn: 20 m to Terminal West.
- Trittkopfbahn I / Flexenbahn side: 50 m to Zürs Trittkopfbahn (703, 750, 760). Flexenbahn and Valfagehrbahn: 50 / 120 m to Klösterle Valfagehrbahn (750, 760, both paid).
- Rüfikopfbahn: 100 m to Lech Rüfiplatz. Bergbahn Oberlech: 70 m to Lech Dorfhus. Zugerbergbahn: 220 m to Zug Kirchle.
- Steffisalp-Express: 50 m to Warth Steffisalpe. Jägeralp-Express: 70 m to Warth Jägeralpe. Salober-Jet: 380 m to Hochkrumbach Saloberlifte.
- Flagged: Petersbodenbahn (680 m, Oberlech is car-free), Arlenmähderbahn (780 m), and Sonnen-Jet and Auenfeldjet (Auenfeld basin, ski-only, no bus).

**Coordinates:** OSM Overpass, 1 Dec 2026, bbox 47.10–47.30 / 10.05–10.35: 491 stop nodes, 67 bus route relations, 90 aerialways. Each stop is matched by name to a node, preferring nodes that are members of the line's route relation (relation ids are in each line). Result: 278 of 281 stop entries have coordinates. Alias matches flagged `confirm`:
- Lech "Gotthard" → OSM "Lech Filomena"
- "Zürs Alpenhof" → "Zürs Info"
- "Kirchblick" → "Lech Alexandra"
- "Warth Dorfbahn" → "Warth Dorfplatz"

Each alias sits at the same position in the OSM route order. Schröcken Mohnenfluh is OSM bus stop node 10994125944, named just "Mohnenfluh" and found via [Nominatim](https://nominatim.openstreetmap.org). Schröcken Hotel Widderstein has no mapped stop, so it uses the hotel's position ([way 172544520](https://www.openstreetmap.org/way/172544520)) with `coord_note: "hotel position, stop not mapped"`, flagged `confirm`. It is 67 m from the Schröcken Neßlegg stop. All 281 stop entries now have coordinates. Every line also has a `source` field, equal to its timetable URL.

**Out of scope v1:** the Sonnenkopf ski bus and line 720 (Klösterle), St. Anton 7/8/9/270 (Stanzertal villages), line 6 Verwall, night buses (St. Anton, Lech "James"), Postbus 110 Lechtal ski bus to Warth, Landbus Bregenzerwald 852/8R1, and Lech 709/706/707 (summer). Details are in the JSON.

### Timetable sources
- St. Anton (TVB page with all PDFs, per period): https://www.stantonamarlberg.com/de/service/fahrplaene. Line PDFs at `https://www.stantonamarlberg.com/XooWebKit/bin/download.php/inline/<id>/Linie_<n>_<Vollbetrieb|Teilbetrieb>_A4.pdf` (exact URLs per line in `transport.json`).
- Ortsbus Lech winter 2026/27: https://www.skiarlberg.at/lech-zuers/07-anreise-und-parken/orts-und-skibus/Taschenfahrplan_Ortsbus%20Lech_Winter_2026_2027.pdf (lechzuers.com currently links only the autumn plan).
- 750 winter: https://www.vmobil.at/sites/default/files/2026-11/750W.pdf. 750 Zwischensaison: https://www.lechzuers.com/media/54497/download/750ZH.pdf?v=1
- 760: St. Anton TVB PDFs above (also https://www.vmobil.at/sites/default/files/2026-11/760W.pdf, not cross-checked line by line).
- Dorfbus Warth-Schröcken 04.–19.12.2026: https://www.warth-schroecken.at/media/busfahrplaene/dorfbus/Vorsaisonsplan-Dezember-2026.pdf
- The PDFs were read in scratch and **not saved**.

## 6. Area Head / Lead decisions (1 Dec 2026)

0. **Live source (Lead):** respect robots.txt. Use the skiarlberg.at POST tables as the primary source, fetched through the trip API at most every 10 minutes, cached, with a credit line. Do not use the Intermaps data path.

1. **St. Anton buses 1–5:** treat as free for skiers. Both sources agree that skiers going to or from the lifts ride free. The difference between "ski pass" and "ski clothing" wording does not matter for routing.
2. **Stuben:** no free bus. Line 750 is paid, and line 760 is free only between St. Anton and St. Christoph. **Mark the Stuben bus leg as paid in routing.**

## 7. Gaps and conflicts

1. **Pre-season sample:** it is unknown whether "open" means running now or running today. Re-check on the first open day, 4–5 Dec.
2. **Terms:** none published. The Lead decided to use the skiarlberg.at tables (allowed by its robots.txt) and not the Intermaps feed (disallowed). Settled; revisit only if terms appear.
3. **Hours:** the table shows hours only for lifts that are open. Otherwise use E2.
4. **Warth-Schröcken Dorfbus:** only the 4–19 Dec plan is published. The main-season timetable is "not available at the moment" on [skiarlberg.at](https://www.skiarlberg.at/en/warth-schroecken/winter/skibus).
5. **Conflict, St. Anton free rule:** skiarlberg.at says the buses are "free to use with a valid ski ticket" ([local-ski-bus](https://www.skiarlberg.at/en/services/local-ski-bus)). The TVB ticket rule says free for anyone in winter-sports clothing going to or from the lifts, with no ticket mentioned. Modelled as free for skiers either way.
6. **Conflict, Stuben:** skiarlberg.at lists Stuben under the "St. Anton ski bus". The St. Anton TVB says the free ski bus runs St. Christoph–Flirsch, and no free line in the timetables reaches Stuben. Only paid line 750 stops there. Treated as **no free bus to Stuben** (**confirm**).
7. **Lech 702** peak 10-minute frequency appears only in the PDF text layer. The "ZK" columns on 704, 705 and 708 are unexplained (probably Zusatzkurs, an extra run).
8. **Name aliases** (Gotthard, Zürs Alpenhof, Kirchblick, Warth Dorfbahn). Schröcken Hotel Widderstein uses the hotel's position.
9. **Ids:** all 85 lift ids match E2 and all 205 slope ids are in E1. The only E1 ids without a table row are 5 parks and fun slopes (see 3), which are shown as "unknown".
10. The St. Anton "Galzigbahn" stop is served only by the morning line 1. All-day buses stop at Terminal West, about 150 m from the Galzigbahn valley end.
11. **Slope regionIds:** the per-region slope tables were not fetched. They presumably take the same regionIds (164 / 4 / 327) as the lift tables.

(Items 2, 5 and 6 are settled by the decisions in section 6.)
