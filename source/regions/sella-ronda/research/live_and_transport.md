# Sella Ronda: live status and transport (E5)

Checked 2 Dec 2026, about 05:00–06:30 Europe/Rome (before the lifts open; the Sella Ronda opens on 4 Dec). Each public endpoint was fetched once or twice, plus a light background poll (Open Data Hub every 15 min, valgardena.it every hour) to see how often the data changes. Facts only, in our own words. Every claim has a source URL. Items marked **confirm** were not settled.

Files in this folder:
- `transport.json`: bus lines with stops (lat/lon from the official GTFS), times and frequency, fare rules per valley, walking/escalator links, the lift-to-stop table, the "no bus over the passes" finding and the missed-last-lift note.
- `live_sample_odh_dss_lifts.json`: **primary source**, Open Data Hub response for all Dolomiti Superski lifts in DSS regions 3, 4, 5, 6 (202 records, read 04:03 UTC). Reduced fields (`fields=` parameter), nothing else removed.
- `live_sample_odh_dss_slopes.json`: same for slopes (432 records).
- `live_sample_valgardena_lifts.html`: valgardena.it server-rendered lift list (the fallback), trimmed to one section (Selva – Dantercepies).
- `live_sample_valgardena_lifts_parsed.json`: the whole valgardena.it list parsed to rows (214 rows: section, number, name, type, state, season, hours).
- `live_sample_altabadia_lifts.html`: altabadia.org first server-rendered table rows (tested, not recommended).

---

## Lead decisions (2 Dec 2026)
- **Live source:** the ODH Dolomiti Superski JSON (CC0) is the primary source; valgardena.it is the fallback, used only where its robots.txt allows.
- **Wording:** the feed updates every 3–4 h and "open" means open today, so cards say "Open today" / "Closed today", never "open now".
- **dolomitisuperski.com:** don't try to get around its 403.
- **`live_id`** = the ODH Id suffix `<regionId>_<pid>` (Area Head), because bare `pid` is not unique across regions.

## 1. Recommendation

| | Source | Why |
|---|---|---|
| **Primary (all four valleys, lifts and runs)** | **Open Data Hub (South Tyrol) tourism API, Dolomiti Superski import.** Lifts: `GET https://tourism.api.opendatahub.com/v1/ODHActivityPoi?source=dss&odhtagfilter=aufstiegsanlagen&pagesize=500&rawfilter=in(Mapping.dss.regionId,"3","4","5","6")&fields=Id,Number,IsOpen,LastChange,Mapping.dss,Detail.it.Title&referer=<app-name>`. Runs: same with `odhtagfilter=pisten&pagesize=1000`. | It is Dolomiti Superski's own lift and slope data, republished as open data: every record carries `LicenseInfo {License: "CC0", LicenseHolder: "https://www.dolomitisuperski.com"}`. **JSON**, one call covers Val Gardena, Alta Badia, Arabba–Marmolada and Val di Fassa. **Per-lift and per-run** `IsOpen`. Official lift numbers (`Number`) and a stable DSS id (`Mapping.dss.pid`; our `live_id` is the Id suffix `<regionId>_<pid>`). Season dates and daily hours per lift (`OperationSchedule`), valley/mountain station coordinates. No robots.txt (404), documented public API, **CORS open** (echoes the Origin). |
| **Fallback** | **valgardena.it** server-rendered lists: `https://www.valgardena.it/en/winter-holidays-dolomites/slopes-ski-lifts/open-lifts/` and `.../open-slopes/` | Same DSS data (same lift numbers and DSS type ids), already split into the four Sella valleys plus Alpe di Siusi and Carezza. HTML, server-rendered, robots.txt allows the path. Lifts have number + name + state + season + hours; slopes have name + state + difficulty, **no numbers**. No CORS header seen, so trip API only. |
| Not usable | dolomitisuperski.com live pages and its widgets (`/en/live-info/...`, `/en/widgets/<valley>/impianti`) | Cloudflare challenge: HTTP 403 "Attention Required" to scripted clients (and to WebFetch). Not bypassed. robots.txt itself would allow `/en/live-info/` (it disallows only `/mydss`, accommodation forms and `*ajaxMode=*`). |
| Not usable | ski.it | Covers only Madonna di Campiglio, Pinzolo and Folgarida–Marilleva (0 mentions of Gardena, Badia, Arabba, Fassa on the lift page). |
| Tested, not recommended | altabadia.org (`/en/open-lifts-snow-report-dolomites`), arabba.it, fassa.com | altabadia.org shows the same DSS lift list in a TYPO3 list whose further rows load through an `ajaxlist` action URL with a `cHash` (fragile). arabba.it embeds the blocked DSS widget in an iframe. fassa.com has no live list (only links). |

**Adapter job:** fetch lifts and slopes from Open Data Hub at most every 10 minutes server-side (Lead rule), cache, credit "Dolomiti Superski (via Open Data Hub, CC0)". Join on `live_id` = the ODH Id suffix `<regionId>_<pid>` (see section 4). The website could even call ODH directly because CORS is open; keep the trip API as the single fetcher anyway, as for the other areas.

**Caveat on freshness (important, see 2.3):** the ODH copy is refreshed by an importer at fixed times, so it is **not minute-real-time**. On 1 Dec, lift records changed at 15:00 and 18:00 UTC; slope records change at hh:20 UTC (00:25, 08:20, 12:20, 16:21, 20:20 seen). `IsOpen` behaves like **"open today / planned for the next operating day"**: Dantercepies I and II were switched to open at 18:00 UTC on 1 Dec for their 2 Dec opening. So cards should say "lift open today" / "run open today", and the Lead should decide whether that is good enough. A daytime read is still needed (section 6).

## 2. Live sources in detail

### 2.1 Open Data Hub, Dolomiti Superski import (PRIMARY)
- **What it is:** the Open Data Hub (NOI Techpark, South Tyrol) tourism "Content API". Records with `Source: "dss"` are imported by `https://importer.v2.opendatahub.com/dss.lifts` and `.../dss.slopes` (`_Meta.UpdateInfo.UpdateSource`). Totals on 2 Dec: 441 lift records and 971 slope records for all of Dolomiti Superski; 202 lifts and 432 slopes in regions 3–6.
- **DSS region ids** (`Mapping.dss.regionId`), worked out from the tourism-association names on the records: **3 = Alta Badia** (47 lifts), **4 = Val Gardena / Alpe di Siusi** (76; `skiarea_rid` 4a = Val Gardena, 4b = Alpe di Siusi), **5 = Val di Fassa / Carezza** (57; 5a = Fassa, 5b = Carezza), **6 = Arabba / Marmolada** (22; 6a). Others: 1 Cortina, 2 Kronplatz, 7 Tre Cime, 8 Fiemme/Obereggen, 9 San Martino, 10 Isarco valley, 11 Lusia/San Pellegrino, 12 Civetta.
- **Useful fields per record:**
  - `Id` = `urn:odhactivitypoi:dss:lift:<regionId>_<pid>` (slopes: `...:dss:slope:...`)
  - `Mapping.dss.pid` (DSS id; **not unique across regions**, e.g. lift pid 491 appears twice in the sample; our `live_id` is the Id suffix `<regionId>_<pid>`, e.g. `urn:odhactivitypoi:dss:lift:3_302` → `3_302`), `Mapping.dss.rid`, `regionId`, `skiarea_rid`, `lifttype_rid` (DSS type: 1 cable car, 3 gondola, 7/16/17/21/22/23 chairs of various sizes, 8 three-seat chair, 9 drag, 10/19 carpets/"lift", 14 = **ski bus** record, 24 = 3S)
  - `Number` (official lift number; for slopes the DSS run number where one exists)
  - `Detail.{it,de,en}.Title`, `Shortname`
  - `IsOpen` (boolean), `LastChange` (UTC timestamp of the last content change)
  - `OperationSchedule[]`: winter season `Start`/`Stop` and daily `Start`/`End` time (also a summer season)
  - lifts: `GpsPoints.valleystationpoint` / `mountainstationpoint` (lat/lon, no altitude), `Mapping.dss.capacity_per_hour`; slopes: `Difficulty` (2 blue, 4 red, 6 black), `DistanceLength` (m), `AltitudeHighestPoint`/`AltitudeLowestPoint`, `AltitudeDifference`, one `GpsInfo` point
  - `LicenseInfo`: CC0, holder dolomitisuperski.com
- **Filters that work:** `source=dss`, `odhtagfilter=aufstiegsanlagen` (lifts) or `pisten` (slopes), `rawfilter=in(Mapping.dss.regionId,"3","4","5","6")`, `fields=...`, `removenullvalues=true`, `pagesize`. One page each is enough.
- **Region vs our valley:** regions 3 Alta Badia, 4 Val Gardena, 5 Val di Fassa, 6 Arabba–Marmolada, **except Passo Sella**: its lifts and runs are filed under **Val di Fassa** in our files even where DSS puts them in region 4 (e.g. Sasso Levante, lift 4/55; the "Passo Sella" slope). The adapter maps by `live_id`, so this needs no filter change, only the valley label.
- **Headers:** `x-rate-limit-policy: Anonymous` 10 req/s; with a `referer` (header or query parameter) `Referer` 20 req/s ([ODH quotas](https://docs.opendatahub.com/use-data/authentication-and-access/quotas-and-tools)). `access-control-allow-origin` echoes the request Origin, with `access-control-allow-credentials: true`.
- **robots.txt:** `https://tourism.api.opendatahub.com/robots.txt` returns 404 (nothing disallowed).
- **Terms:** ODH says CC0 data "can be freely reused without restrictions" ([ODH licensing](https://docs.opendatahub.com/licensing)); no separate API terms found. Dolomiti Superski's own terms page could not be read (Cloudflare). **Recommendation:** same pattern as the other areas (server-side, ≤ every 10 min, cached, credited). This is the cleanest licence of all areas so far; no owner OK seems needed, but the Lead may still want to tell DSS.
- **Data-quality flags for E2/E1:**
  - Duplicate numbers inside a region: Val Gardena 37 (Risaccia 1 and 2), 40 (Dantercepies II and Mickey Mouse carpet). **Match on `live_id` (`<regionId>_<pid>`), not on number.**
  - A stale duplicate "Koenig Laurin 1" (Carezza) with no `skiarea_rid`, `IsOpen: true`, last changed 16 Sep 2026: ignore records without `skiarea_rid`.
  - Ski-bus records (`lifttype_rid` 14, no number: "Skibus Saltria–Monte Pana", "Campitello – Pozza", "Canazei–Alba–Passo Fedaia", Pozza ones): ignore.
  - Three valley-station points are placeholders on Ortisei's Piazza S. Antonio (Pralongià II [AB 16], Risaccia 1 [VG 37], Pecol – Col dei Rossi [FA 102]).
  - Some winter schedules are stale or missing: Pradel – Salei (FA 155) and Piz Seteur 2 (VG 46) show 2025/26 dates; Marmolada cable cars (AM 41, 43) show only a summer season; Masarei, Cherz 2, Pre dai Corf, Biok, Ciampai, Capanna Nera, Pralongià lifts have no winter season (may be closed for 2026/27 or not yet loaded: **confirm** with E2).
  - Bec de Roces (Arabba) is **not** in the DSS lift list (E2 to check whether it still runs or has another name).
  - Fassa "Vigo – Ciampedie" shows a start of 4 Dec 2027 (typo for 2026).
- **Samples:** `live_sample_odh_dss_lifts.json`, `live_sample_odh_dss_slopes.json`.

### 2.2 valgardena.it lists (FALLBACK)
- **Pages:** `/en/winter-holidays-dolomites/slopes-ski-lifts/open-lifts/` (864 kB) and `/open-slopes/` (277 kB). TYPO3, behind Cloudflare, `x-typo3-cache-lifetime: 60`.
- **Markup (lifts):** section caption `div.row.row-caption > div.col` (e.g. "Selva - Dantercepies", "Corvara", "Arabba", "Canazei - Belvedere", "Campitello Col Rodella", "Marmolada"), then one `div.row.gx-3` per lift with: `span[data-bs-title="closed|opened"]`, `div.number > b` (lift number), `span.icon-<type> type-<DSS lifttype id>`, `<div><b>Name</b> Type</div>`, season "dd.mm - dd.mm.yyyy", and hours written by inline script (`document.write("<b>08:30 - 16:30</b>")`). The first 17 rows ("Sellaronda" section, state "Geöffnet") are a legend; skip them.
- **Markup (slopes):** `div.col.name > span.important` (name), `div.state-label` with `icon-cross text-danger` + "closed" (or open), difficulty text Easy/Medium/Hard. **No run numbers.**
- **Coverage:** all four Sella valleys plus Alpe di Siusi, Carezza, Buffaure, Vigo: 214 lift rows.
- **robots.txt:** `Allow: /`; disallows `/dl/`, TYPO3 folders, `?id=`, `cHash`. The list pages are allowed.
- **Terms:** the legal page ([valgardena.it/en/legal-info/](https://www.valgardena.it/en/legal-info/)) has credits and a liability note, no reuse terms for data.
- **Reading on 2 Dec 04:00 UTC:** identical to ODH (Dantercepies I/II, Puntea, Plan da Tieja, La Crusc 1, Baby La Crusc "opened"; everything else "closed").

### 2.3 Update frequency and timestamps
- ODH `LastChange` per record is the time of the last import that changed it. Values seen on the lift records: 1 Dec 09:00 (18 Nov), 15:00, 18:00 UTC; on slope records: 08:20, 12:20, 16:21, 20:20, 00:25 UTC. That points to scheduled imports roughly every 3–4 hours, not live.
- `_Meta.UpdateInfo.UpdateHistory` keeps only the last update; `Revision` counts changes.
- valgardena.it shows the same values; whether it refreshes faster than ODH during the day is **not yet known** (needs a daytime comparison; background poll running, see section 6).
- **Suggested app wording:** "open today" (not "open now"), with the reading time. Use `OperationSchedule` hours for "closes at".

### 2.4 Other things checked
- **dolomitisuperski.com:** every page and widget returns the Cloudflare challenge (403) to non-browser clients, so its JSON (if any) could not be inspected. Not worked around.
- **Open GTFS-RT for buses:** none official. BusOne republishes STA and Trentino real-time, free only for non-commercial use: not recommended.

## 3. What is open on 2 Dec 2026 (ODH, read 04:03 UTC = 05:03 Rome, before opening)

| Valley (DSS region) | Lifts in feed | `IsOpen` true | Slopes in feed | `IsOpen` true |
|---|---|---|---|---|
| Alta Badia (3) | 47 | 2: La Crusc 1 (61), Baby La Crusc (60) | 110 | 4 (La Crusc runs 51, 52 and links) |
| Val Gardena (4a) | 54 | 4: Dantercepies I (30), Dantercepies II (40), Plan da Tieja (16), Puntea (26) | 124 | 5 (Dantercepies ×2, Plan da Tieja, Puntea 1, Puntea 2) |
| Alpe di Siusi (4b, out of scope) | 22 | 0 | 65 | 0 |
| Val di Fassa (5a) / Carezza (5b) | 43 / 13 | 0 (plus the stale Koenig Laurin duplicate) | 64 / 30 | 0 |
| Arabba–Marmolada (6a) | 22 | 0 | 39 | 0 |

- This matches the published season dates: most Sella lifts from **4 Dec**, some Selva/Plan de Gralba lifts from 3 Dec, Saslong/Sochers–Ciampinoi from 5 Dec, Arabba's Padon/Marmolada side from 12 Dec, Sass Pordoi from 22 Dec.
- The valgardena.it list (04:00 UTC) shows the same six lifts "opened".

## 4. How an adapter matches rows to the map (vs Campiglio `status.js`)

Campiglio's `status.js` parses ski.it HTML tables into `{kind, area, no, name, open, hrs, h:'1651 - 2085 mt.'}` and matches on area + number with an altitude check. For Sella Ronda:
- **Lifts:** match on `live_id` = ODH Id suffix `<regionId>_<pid>` (e.g. `3_302`), stored in `lifts_official.json` (E2). Bare `pid` is not unique across regions. Fallback: valley (`regionId`/`skiarea_rid`) + `Number` + normalised name; check the valley-station point within ~100 m of the map lift's bottom end (ODH gives coordinates, not altitudes).
- **Runs:** match on `live_id` = `<regionId>_<pid>` (from `urn:odhactivitypoi:dss:slope:<regionId>_<pid>`) in `runs_official.json` (E1). DSS run numbers:
  - **Alta Badia:** 91 of 110 slope records numbered (e.g. 1 Boè, 17 Gran Risa, 21B, 4 1/2, 1 A); several connecting stretches share a number (35 is used for five "collegamento" pieces).
  - **Arabba–Marmolada:** 39 of 39 numbered (1 Salere … 65 Finau; 60 Bellunese).
  - **Val di Fassa:** 76 of 94 numbered, **numbers repeat between sub-areas** (1 Sass Becé at Belvedere and 1 Thoeni at Ciampedie; formats 1a, 2 b, 6bis, 11bis). Key = valley + sector + number, or `live_id`.
  - **Val Gardena:** the 4a slopes have **no numbers** (only names such as "Ciampinoi 3", "Saslong", "La Longia"); the numbered region-4 slopes are Alpe di Siusi and the Col Rodella runs (12–15).
  - Whether DSS numbers equal the official piste-map numbers (keys `VG-3`, `AB-12`, `AM-5`, `FA-20`) **cannot be confirmed here** (E1's run list is not yet in the folder). E1 should compare and store `live_id` = `<regionId>_<pid>` either way.
- **Per-run status:** yes, each slope record has its own `IsOpen` (day-level). So cards can say "run open today".
- **Ignore:** records without `skiarea_rid`; `lifttype_rid` 14 (ski buses); Alpe di Siusi (4b) and Carezza (5b) unless kept as edge; out-of-scope sectors (Alba–Ciampac, Buffaure, Vigo, Armentarola–Lagazuoi).
- **Sanity check:** reject a reading if fewer than ~150 of the 202 lift records come back or if all `LastChange` values are older than 2 days in season.

## 5. Transport

### 5.1 The big picture
- **No winter bus crosses the Sella passes.** In the official STA GTFS, lines 471 (Val Gardena – Passo Sella), 472 (Val Gardena – Sella – Pordoi – Campolongo – Arabba/Val Badia) and 473 (Val Gardena – Passo Gardena – Val Badia) run 7 Jun – 11 Oct 2026 only, and the Trentino Canazei – Pordoi – Arabba – Corvara line is a summer timetable (27 Jun – 9 Sep 2026) ([STA GTFS](ftp://ftp.sta.bz.it/gtfs/google_transit.zip), [valgardena.it bus page](https://www.valgardena.it/en/bus-schedule/), [fassa.com PDF](https://www.fassa.com/02-file-documenti-APT/PIANIFICA/COME%20ARRIVARE/Orari-Timetables-Trentino-Trasporti_Canazei-Passo-Pordoi-Arabba-Corvara_27.06.2026-09.09.2026.pdf)). Buses only join villages **within** a valley.
- **Free or paid?** Never free with the Dolomiti Superski ski pass in any source read.
  - Val Gardena: free with the **Val Gardena Guest Pass** (partner accommodation), except Nightbus and Monte Pana – Saltria; tickets for 352/353/354 online only ([valgardena.it](https://www.valgardena.it/en/bus-schedule/)).
  - Alta Badia: free with the **South Tyrol Guest Pass** (member accommodation), incl. winter ski buses except the Badia ski bus ([altabadia.org](https://www.altabadia.org/en/how-to-get-to-alta-badia-dolomites/mobility/south-tyrol-guest-pass)).
  - Val di Fassa: **paid** ski bus, €4/day (€2 with Fassa Guest Card), €10/3 days, €20/7 days, under-12s free; not in the ski pass or Guest Card ([fassa.com](https://www.fassa.com/en/ski-bus-service)).
  - Arabba–Marmolada: **no ski bus** for 2026/27 (Dolomiti Bus ski buses are Cortina only this winter; last winter's S42 Alleghe – Malga Ciapela – Padon is not listed) ([dolomitibus.it skibus 2026/27](https://dolomitibus.it/it/skibus-2027)). One paid regional line (3) reaches Arabba 3 times a day.
- **Open data:** STA (South Tyrol) publishes an official GTFS on `ftp://ftp.sta.bz.it/gtfs/` (`google_transit.zip`, refreshed daily, file of 2 Dec 00:18); licence reported as CC0 but **not confirmed** on an official page. Trentino Trasporti publishes `google_transit_extraurbano_tte.zip` (feed 10 Sep 2026 – 25 Jun 2027) but it does **not** include the APT Fassa ski buses. Dolomiti Bus has no open GTFS (PDFs only).
- **Timetable year caveat:** the STA GTFS currently holds the timetable year to **12 Dec 2026** plus last winter. The 2026/27 winter timetable (from 13 Dec) is not in it yet. Line records give 10 Dec 2026 times (valid now) and 14 Jan 2026 times (last winter, for scale). **Re-pull the GTFS after 13 Dec.**
- **valgardena.it timetable PDFs** (`/dl/skibus/2026_27/...`) were **not read**: robots.txt disallows `/dl/`.

### 5.2 Lines (details and stops in `transport.json → lines`)

| Line | Valley | Season 2026/27 | Key stops (lift) | First–last (10 Dec 2026) | Every (09–17) |
|---|---|---|---|---|---|
| 352 Val Gardena Express Pontives – Ortisei – S. Cristina – Selva – Plan (some to Funivia Plan de Gralba) | VG | 4 Dec – 4 Apr | Ortisei Piazza S. Antonio (La Curta → Seceda), S. Cristina Dosses, Selva Piazza Nives, Selva La Bula (Ciampinoi 233 m, Costabella 58 m), Funivia Plan de Gralba (Piz Sella, Piz Seteur) | Ortisei→Plan 07:30–17:48 (20 runs); Selva→Ortisei 07:13–17:18 | 20–25 min (last winter Jan: 20 min, 34 runs) |
| 353 Pontives – Ortisei – S. Cristina – Saslong/Monte Pana | VG | 22 Dec – 4 Apr | Funivia Saslong-Ruacia, Seggiovia Monte Pana | last winter 08:15–17:40 | 10 min (last winter, weekday) **confirm** |
| 354 S. Cristina – Selva – Plan de Gralba | VG | 22 Dec – 29 Mar | Funivia Plan de Gralba | last winter 08:09–18:09 | ~55–60 min **confirm** |
| 355.3 / 355.4 Ortisei Skibus 4/5 | VG | 5 Dec – 4 Apr | Ortisei Seceda (119 m to Ortisei–Furnes), Resciesa, Hotel Gardena (Alpe di Siusi gondola) | last winter 07:00–18:00 | ~60 min **confirm** |
| 357 Selva citybus = Skibus 22/23 | VG | 4 Dec – (11 Dec 2027) | Selva Piazza Nives, Dantercepies (38 m), Col, Vallunga | Nives→Dantercepies 07:50–17:36 (9 runs) | ~50 min |
| 358 S. Cristina citybus | VG | 4 Dec – 4 Apr | S. Cristina Dosses, Plan da Tieja, Col Raiser (20 m) | Dosses→Col Raiser 08:12–18:16 (17) | 30 min |
| N352 Nightliner | VG | from 18 Dec | Selva – Ortisei | night | paid, **confirm** |
| 460 Brunico – Pedraces – La Villa – Corvara – Colfosco | AB | all year | La Villa (Piz La Ila 282 m), Corvara Autostazione (Col Alto 93 m), Corvara Boé (63 m), Colfosco | Corvara→Colfosco 05:43–22:12 (34) | **30 min weekdays, 60 min Saturdays** |
| 465 Corvara – La Villa – San Cassiano – Armentarola – Sciaré | AB | winter (in GTFS to 12 Dec; ran all last winter) | S. Cassiano Strada Berto (Piz Sorega 321 m), Armentarola | Corvara→S. Cassiano 06:54–20:02 (14) | 60 min |
| 466.1 / 466.2 Corvara local loops | AB | from 3 Dec | Sassongher, Agá, Boé, Autostazione | 08:20–17:20 / 07:55–17:45 | 35 / 20 min |
| 466.3 Colfosco local | AB | from 3 Dec | Mesules, Ski School (Colfosco gondola 76 m), Costa | 08:50–17:35 | 20 min |
| N460 night bus | AB | weekends | Corvara – La Villa | 21:00–01:10 (Sat) | **confirm** |
| Fassa Skibus 1, 2, 4 (low season) | FA | 3–18 Dec, 15 Mar – 4 Apr | Penia, Alba lifts (Ciampac/Col dei Rossi), Canazei Belvedere (22 m to Canazei–Pecol), Campitello Col Rodella | Canazei Belvedere 07:58–19:08 (33 one way) | ~20 min |
| Fassa Skibus 1, 2, 3A, 3B, 4, 5 (high season) | FA | 19 Dec – 14 Mar | same | Canazei Belvedere 07:38–19:13 (65) | ~10 min |
| Canazei road train | FA | 19 Dec – 14 Mar | hotel Centrale – La Campagnola – Belvedere gondola – Piaz Marconi | **confirm** | |
| Trentino Trasporti B101 | FA | 10 Sep – 25 Jun | Campitello Piazza, Canazei, Alba, Penia (regional) | not summarised | |
| Dolomiti Bus 3 Agordo – Caprile – Arabba | AM | 23 Nov – 8 Jun | Arabba (~200 m to Porta Vescovo / Burz) | from Arabba 06:20, 09:55, 15:54; arrives 08:58, 14:30, 18:35 (weekdays) | 3/day |

Counts: **19 line records, 301 stop entries, 295 with coordinates** (all STA ones from the GTFS `stops.txt`; Fassa from the Trentino GTFS). No coordinates: "Penia Piccola Cèsa" and "Campitello Impianti/Lifts Col Rodella" (Fassa ski-bus stops not in any open feed; the Col Rodella base is 46.475517, 11.745993 and "Campitello. Piazza" is ~405 m away), plus Pieve di Livinallongo and Caprile on Dolomiti Bus 3. OSM/Overpass was unreachable during this run, so these were not cross-checked.

### 5.3 Walking, escalator and lift links (`transport.json → walking_links`)
- **Ortisei "La Curta"**: pedestrian tunnel from Piazza S. Antonio to the Ortisei–Furnes (Seceda) valley station: 6 covered escalators + 4 moving walkways, 295 m long, 59 m climb, about 5–7 min. Tunnel open 24 h; escalators stop at night (hours not published) ([seceda.it](https://www.seceda.it/en/info), [valgardena.it](https://www.valgardena.it/en/summer-holidays-dolomites/trekking/seceda/the-way-to-the-seceda/)). The Seceda site also says all Ortisei ski-bus lines serve the valley station or Piazza S. Antonio.
- **Gherdëina Ronda** (DSS lift 11, "underground ropeway", 4 Dec – 4 Apr, 08:30–16:00): S. Cristina (Dorives / Saslong side) to the Col Raiser valley station. A lift (E2's), noted because it links the Ciampinoi/Saslong side with Col Raiser/Seceda without a bus.
- Selva Piazza Nives → Dantercepies base and → Ciampinoi base, Corvara Autostazione → Boé, Arabba stop → lift bases: straight-line distances only (`confirm`).

### 5.4 Lift-to-stop table (`transport.json → lift_access`)
60 rows (lift bases with a winter stop within 600 m, plus Arabba and Col Rodella by hand). Straight line from the DSS valley-station point to the nearest stop served in winter. Examples: Col Raiser 20 m (358), Piz Sella 22 m (Funivia Plan de Gralba, 352/354), Canazei – Pecol 22 m (Canazei Impianti Belvedere), Dantercepies 38 m (357), Saslong 47 m (352/353), Boé 63 m (Corvara Boé), Colfosco 76 m (466.3), Col Alto 93 m (Corvara Autostazione), Ortisei–Furnes 119 m (Ortisei Seceda; or La Curta from Piazza S. Antonio), Ciampinoi 233 m (Selva La Bula), Piz La Ila 282 m (La Villa Casa della cultura), Piz Sorega 321 m (S. Cassiano Strada Berto), Porta Vescovo 217 m (Arabba, Dolomiti Bus 3). Rows over 300 m are `confirm`.

### 5.5 Missed the last lift
- No official "Sella Ronda rescue" shuttle was found on Dolomiti Superski (blocked), valgardena.it, altabadia.org, arabba.it or fassa.com, and there is no winter bus over the passes. The way back is a **taxi** (Alta Badia Taxi Consortium, +39 0471 180180, listed by the tourist office: [altabadia.org](https://www.altabadia.org/en/how-to-get-to-alta-badia-dolomites/mobility/alta-badia-taxi-consortium)); other valleys' taxi lists were not collected. A commercial Val Gardena site advises starting the loop by ~10:00 and passing the last pass by ~15:30 ([val-gardena.com](https://www.val-gardena.com/en/winter/sella-ronda/), not official). **confirm** if the owner wants an official line.

### 5.6 Later adds / out of scope
Monte Pana – Saltria ski bus (Alpe di Siusi exit link, paid); Val Gardena Skibus 11/12/13 (S. Cristina) and Skibus 21 (Selva: Col Raiser – Rainel – Ciampinoi – Dantercepies – Nives), which valgardena.it lists for 2026/27 but which are **not in the STA GTFS** (probably run by the lift companies; their PDFs are under the robots-disallowed `/dl/`); Ortisei Skibus 1/2/5/6; regional lines 350, 351, 360, 172, 180, 464; Fassa lines 6–13 and the Pozza road train; Dolomiti Bus S42 (last winter only).

## 6. Gaps and conflicts
1. **Freshness of the primary feed.** ODH is refreshed by scheduled imports (~3–4 h) and `IsOpen` looks day-level ("open today"). A daytime comparison of ODH vs valgardena.it (after 4 Dec, when the Sella opens) is needed to see whether either reacts to mid-day closures (wind holds). If neither does, the app should say "open today" and show the reading time. **Lead decision.**
2. **dolomitisuperski.com is Cloudflare-blocked**, so its own live JSON could not be examined or compared.
3. **DSS run numbers vs piste-map numbers**: not checked (E1 file not available). Val Gardena runs have no DSS numbers; Fassa numbers repeat by sector.
4. **2026/27 STA timetable** from 13 Dec not yet in the GTFS; 353, 354, 355.x and N352 times are last winter's. Re-pull after 13 Dec.
5. **valgardena.it PDFs** not read (robots.txt `/dl/`). Skibus 11/12/13/21 have no stops or times.
6. **STA GTFS licence** not confirmed on an official page; Trentino licence not checked.
7. **Fassa ski bus**: operator not named; two core stops without coordinates; the road train not detailed.
8. **Arabba–Marmolada**: no ski bus and no Arabba–Malga Ciapela bus found for 2026/27 (**confirm** with the Arabba tourist office); Bec de Roces missing from the DSS list (for E2).
