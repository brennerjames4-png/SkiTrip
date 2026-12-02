# Les 3 Vallées: live status and transport (E5)

Checked 1 Dec 2026 about 22:00–22:30 and 2 Dec 2026 about 05:00–06:30 Europe/Paris. Each public page or feed was fetched once or twice. Facts only, in my own words. Every claim has a source URL. Items marked **confirm** were not settled.

**Season state when checked:** Val Thorens and Orelle open since 21 Nov; Courchevel opens 4 Dec (Village, Moriond, La Tania 5 Dec); Méribel, Les Menuires, Brides-les-Bains 5 Dec; Saint-Martin 12 Dec; 3 Vallées links 5 Dec 2026 – 18 Apr 2027 ([les3vallees.com live](https://www.les3vallees.com/en/live/lifts-and-trails-opening)). Both fetches were outside lift hours, so the sample shows Val Thorens–Orelle items as "Forecast" (scheduled), not "Opened" (see 2.1).

Files in this folder:
- `transport.json`: 50 line entries (one per direction or loop), 483 stop entries on 230 distinct positions (all with coordinates), `gondola_links` (20), `lift_access` (41 valley lifts), `routing_notes`, `not_in_scope_v1`.
- `live_sample_les3vallees_live.html`: **primary source**, the complete les3vallees.com live page (1 Dec 22:20 CET): all 594 items plus the 3 Vallées links table.
- `live_sample_ids.json`: one row per lift, run, sledding run, fun zone and pedestrian trail from that page (kind, live key, name, state, type, colour, groomed icon, hours, valley), plus the 16 links groups with their 41 "via" rows. Belleville rows also carry the Les Menuires API id/sector (background). No E1/E2 cross-check (Area Head).
- `live_sample_lesmenuires_api_area.json`: **background only, not usable** (robots.txt disallows the host, see 2.3).

---

## 1. Recommendation

| | Source | Why |
|---|---|---|
| **Primary (lifts and runs, all 8 resorts)** | `GET https://www.les3vallees.com/en/live/lifts-and-trails-opening` (also `/fr/live/ouverture-des-pistes-et-remontees`) | The official Les 3 Vallées site. One server-rendered HTML page lists **158 lifts and 383 alpine runs, each with its own status and scheduled hours**, plus sledding runs (11), fun zones (16), pedestrian trails (26) and the 3 Vallées links table. Covers every resort. robots.txt allows it. |
| **Per-valley pages (same data)** | `/en/live/lifts-and-trails-opening/<courchevel|meribel|brides-les-bains|les-menuires|saint-martin-de-belleville|val-thorens|orelle>` | Same markup, one valley each. Brides = Méribel valley, Saint-Martin = Les Menuires valley, Orelle = Val Thorens valley (the pages are per valley, not per resort). Not needed if the main page is used. |
| **Hours otherwise** | E2 `lifts_official.json` | The page shows scheduled hours for 493 of 594 items. |
| **Not usable** | `api.lesmenuires.com/get/json/area.json` (robots `Disallow: /`); `courchevel.com/api/` (robots disallows `/api/`); valthorens.com (Cloudflare blocks non-browser clients) | See 2.3. |

**Blocking issue: terms of use (Lead decision needed).** The les3vallees.com legal notice allows only strictly personal, private, non-commercial use of the site and its data without prior written permission from the Association Les 3 Vallées, and it forbids extracting or reusing a qualitatively or quantitatively substantial part of its databases, "including for private purposes" ([legal notice](https://www.les3vallees.com/en/guide/legal-information-conditions-of-use), section "3. Database"). robots.txt allows the page, but the terms are stricter than Ski Arlberg's (which had no clause). Options for the Lead: (a) ask the Association for written permission (contact: info@les3vallees.com, Association Les 3 Vallées, 378 avenue des Belleville, 73600 Moûtiers); (b) use it under the standing rule (server-side, at most every 10 min, credited, status only) and accept the risk; (c) fall back to "season calendar only" for this area. I recommend (a) before going live, building the adapter in the meantime.

The adapter's job (if approved): GET the main page at most once every 10 minutes from the trip API, parse each `div.prl__state-track-item`, match by name within the valley (there are no ids, see 3), cache, and credit "Live status: Les 3 Vallées (les3vallees.com)".

## 2. Live sources in detail

### 2.1 les3vallees.com live page (PRIMARY)
- **URL:** https://www.les3vallees.com/en/live/lifts-and-trails-opening (`/en/live` redirects here). nginx, `cache-control: private, must-revalidate`, `pragma: no-cache`. About 1.2 MB of HTML, no JSON or XHR behind it (the status is in the HTML). No CORS header: fetch server-side.
- **Structure:** after "Mountain and links status":
  - **3 Vallées links** (`prl__state-table`): 16 link groups such as "From Courchevel → Méribel Centre 0/5", each with "Via <lift or piste> – <SECTOR> sector", hours and a status tag (41 via rows). Useful for the "links open" banner.
  - **Four valley blocks** (`prl__state-action-name`): "Courchevel Valley", "Meribel Valley", "Les Menuires - Saint-Martin", "Val Thorens - Orelle". Each has categories (`prl__state-table-action-name`): Lifts, Alpine ski slopes, Sledding trails, Pedestrian trails, Fun zones, with an "open/total" counter.
- **Item parsing** (`div.prl__state-track-item`):
  - name: `span.prl__state-track-label-container > span` (some names end in "." or ".."; strip them for matching, meaning unknown, **confirm**).
  - hours: `span.prl__state-track-label-schedule`, "HH:MM HH:MM" (missing on 101 items).
  - status: `span.tag tag--<x>`: `success` = **Opened**, `error` = **Closed**, `warning` = **Forecast** (scheduled), `disabled` = **Closed (off season)**.
  - runs: colour dot `circle fill`: `#32A071` green, `#00A0FF` blue, `#D71B0D` red, `#000` black, `#FFF` no grade (itineraries, sledding).
  - groomed: an extra SVG icon in the tag cell = "Groomed trail" (39 runs flagged on 1 Dec).
  - lift type: only an inline SVG icon. Mapping by icon (checked against the Les Menuires API types for all 30 Belleville lifts): gondola, open gondola (télébenne), cable car, funitel, detachable chairlift, detachable chairlift with bubble, fixed-grip chairlift, surface lift, magic carpet, rope tow. The icon hash table is in `live_sample_ids.json → icon_types`. **confirm** the mapping outside Belleville (e.g. Côte Brune shows a gondola icon; OSM also maps it as a gondola).
- **Coverage (list lengths, 1 Dec):**

  | Valley block | Resorts | Lifts | Runs (G/B/R/K) | Other |
  |---|---|---|---|---|
  | Courchevel Valley | Courchevel, La Tania | 57 | 115 (25/39/40/11) | 2 sledding, 3 fun zones |
  | Meribel Valley | Méribel (incl. Mottaret, Village), Brides-les-Bains | 42 | 92 (15/33/32/12) | 2 sledding, 7 fun zones |
  | Les Menuires - Saint-Martin | Les Menuires, Saint-Martin-de-Belleville | 30 | 89 (13/43/24/9) | 4 sledding, 21 pedestrian, 3 fun zones |
  | Val Thorens - Orelle | Val Thorens, Orelle | 29 | 87 (13/36/30/8) | 3 sledding, 5 pedestrian, 3 fun zones |

  The page's own counters differ slightly from the list lengths (e.g. Méribel "0/78 slopes" vs 92 rows, Val Thorens "52/84" on the main page vs "52/87" on its valley page); they probably exclude some items. Use the rows.
- **Runs have their own status: yes**, official per run. Cards can say "run open / closed" (Lead decision 3 in the other areas).
- **"Open now" vs "open today":** at 22:20 (1 Dec) and 05:25 (2 Dec) the 24 Val Thorens–Orelle lifts and 51 runs that ran that day showed **Forecast**, not Opened, while the top counter said "24/29 lifts". So outside hours the feed switches to "scheduled", which suggests **Opened = running now**. One run ("Adrien Théaux", VT) stayed "Opened" overnight. **confirm** with a daytime fetch (after 09:30 any day): if Opened appears during hours, use Opened = open now, Forecast = scheduled later today (or tomorrow outside hours).
- **Les Menuires 1 Dec:** 13 lifts were "Closed" (not "off season") before opening day; the adapter should treat Closed before `season.from` like off-season.
- **List stability:** the second fetch had one extra item (sledding "Soirée Cosmojet"); names and order otherwise identical. The adapter should not assume a fixed row count; sanity floor: reject a reading with fewer than 140 lifts or 340 runs.
- **Update frequency:** not stated. The page text says the information on the ski area "is updated in real time". The data clearly comes from the same back end as the official 3 Vallées app (Cronos Technologies / Skiplan app id `com.cronostechnologies.skiplan`) and meribel.net (same names with the same trailing dots). Use at most every 10 minutes.
- **robots.txt** ([les3vallees.com/robots.txt](https://www.les3vallees.com/robots.txt)): disallows only `/admin/`, `/*?webcam=`, `/*~~`. The live pages are allowed.

### 2.2 Resort and lift-company sites (not used)
- **meribel.net** [slopes page](https://www.meribel.net/en/practical-information/slopes/): server-rendered list (names and status only, no hours), same feed as les3vallees.com. robots.txt disallows only `/?filterSeason=summer`. Méribel valley only.
- **skipass-meribel.com** (Méribel Alpina) [infos-live](https://www.skipass-meribel.com/en/infos-live): text and links, points to the 3 Vallées app.
- **courchevel.com** [pistes-et-remontees](https://courchevel.com/en/pistes-et-remontees/): Next.js; data from `/api/`, which robots.txt disallows.
- **valthorens.com**: Cloudflare returns 403 to non-browser clients; robots.txt allows `/` but blocks AI crawlers and sets `ai-train=no`. Not usable server-side.
- **orelle.net**: links a Lumiplan interactive map (`lumiplay.link/application/interactive_map/Orelle_hiver`), a Flutter app; its data API was not traced (Orelle only). lumiplay.link has no robots.txt (the path returns the app).
- **s3v.com**: company site, no live data.

### 2.3 api.lesmenuires.com: background only, not usable
- `GET https://api.lesmenuires.com/get/json/area.json` is the JSON behind lesmenuires.com/en/live and st-martin-belleville.com/en/live (found in `/assets/js/live.js`). It has numeric ids (e.g. Croisette 7201), sectors (Masse, Mont de la Chambre, Saint-Martin-de-Belleville, Trois Marches), lift types, per-run level, status (`open`/`scheduled`/`closed`/`delayed`), hours, `is_groomed`. `cache-control: public, max-age=300`, `access-control-allow-origin: *`, updated every few minutes (`date` field).
- **Its robots.txt is `Disallow: /`** and it sends `x-robots-tag: noindex, nofollow`. I fetched it once before checking robots.txt; it must not be used. It covers only Les Menuires and Saint-Martin anyway. The saved copy is kept only to show ids and to check the icon-to-type mapping (28 of 30 lifts and 89 runs matched by name; Saint Martin 1 and St Martin Express have different names).

## 3. Identifiers and matching (vs Campiglio `status.js`)

- **No ids on the page.** `live_sample_ids.json` uses `live_key = <valley-slug>:<kind>:<name>` (lower case, accents and trailing dots removed; `#2` when a name repeats in the same valley and kind: Preyerand cable car + carpet, Reberty chair + carpet, "3 Vallées" chair + funitel).
- **Matching to E1/E2:** by valley + kind + normalised name, then lift type (from the icon) or run colour to split duplicates. The existing `liveNrm` (NFKD, strip marks) plus stripping trailing dots and upper case covers the Belleville names (printed in capitals, e.g. "SAINT MARTIN EXPRESS"). Names repeat across valleys (Altiport in Courchevel and Méribel; Saulire cable car vs Saulire 1/2 gondolas), so always scope by valley.
- **Cross-check (Area Head, 2 Dec):** every E1/E2 name matches a live row: 158 of 158 lifts and all 364 E1 runs. The 36 live rows with no E1/E2 match are sledding, pedestrian, fun-zone or zipline items only.
- **Sub-area:** the page groups by valley only. Courchevel vs La Tania, Méribel vs Brides, Les Menuires vs Saint-Martin, Val Thorens vs Orelle must come from E1/E2 (`sub_area`) after matching. For Belleville, the background API's sector (`lm_api_sector`) shows which lifts are Saint-Martin.
- **No altitudes on the page**, so `status.js` height scoring is not available; use names.
- **Hours:** parse "HH:MM HH:MM" into from/to; blank → E2. Note the Courchevel urban gondolas show their pre-ski slot as ski-lift hours (Praz and Grangettes 07:30–08:59, Jardin Alpin 08:35–08:59); their urban hours are in `transport.json → gondola_links`.
- **Status meaning:** Opened / Closed / Forecast / Closed (off season). Treat Forecast as "scheduled" (not open), off season as season calendar.

## 4. Terms

- **Publisher:** Association Les 3 Vallées (Moûtiers), site by Mezcalito ([legal notice](https://www.les3vallees.com/en/guide/legal-information-conditions-of-use)).
- **Clauses (paraphrased):** the site and its components, explicitly including data and databases, belong to the Association or its licensors; only personal, private, non-commercial use is allowed without written permission; extracting or reusing a substantial part of the databases is forbidden even for private purposes; links are allowed only if pages are not embedded and the information is not used commercially.
- **robots.txt** allows the live pages (2.1).
- **Lead decision needed** (see section 1). If approved: server-side through the trip API at most every 10 minutes, cached and shared, status and hours only, kept no longer than the same day, credit "Live status: Les 3 Vallées (les3vallees.com)", no text or images copied.
- meribel.net's legal notice also reserves all reproduction rights to Méribel Tourisme ([legal notice](https://www.meribel.net/en/legal-notice/)).

## 5. Transport

All entries are in `transport.json → lines`. Stops have `name` as the source prints it (GTFS names are often capitals without accents), `name_ascii`, lat/lon, per-stop first/last, a `source` and a `coord_source`. Every line has its own `source`.

**Open data found:** the operators publish GTFS on transport.data.gouv.fr: [Transdev Courchevel winter](https://transport.data.gouv.fr/datasets/skibus-courchevel-hiver) (currently only 30 Nov – 18 Dec 2026), [Méribus winter 2026/27](https://transport.data.gouv.fr/datasets/meribus-ete) (5 Dec – 18 Apr), [Vallée des Belleville](https://transport.data.gouv.fr/datasets/skibus-vallee-des-belleville) (VT, P and Villarabout only; calendar has gaps), and [S3V cable transport Courchevel 2026/27](https://transport.data.gouv.fr/datasets/transport-urbain-par-cable-courchevel-hiver-2026-2027). Licences: Courchevel and Méribus `lov2` (Licence Ouverte), Belleville `odc-odbl`. These are the best long-term source for the Builder (stops, shapes, full timetables).

| Line(s) | Villages | Free? | Season (headline) | First–last (first stop) | Every |
|---|---|---|---|---|---|
| Courchevel trunk **A1 / A2 / C** (+ B) | Bozel – Le Carrey – Saint-Bon – Le Praz – Village – Aquamotion – Moriond – 1850 | yes, everyone | Haute saison 19 Dec 26 – 4 Apr 27; moyenne 12–18 Dec and 5–11 Apr; début 4–11 Dec | high season trunk 06:50 (La Tania) / 07:05 (Moriond) – about 01:30 (1850) | Moriond–1850 ~15 (max 25); Le Praz up ~30, down ~55; Saint-Bon ~35 |
| Courchevel **B** | La Tania ↔ Le Praz Alpinium | yes | high season | 06:50–01:00 from La Tania (42 runs); 07:50–01:20 back (41) | ~20–30 |
| Courchevel **E** | 1850 – Pralong – Altiport | yes | high season | 08:00–19:00 (18 runs) | ~35, irregular |
| Courchevel **F** | 1850 – Jardin Alpin | yes | high season | 08:00–00:35 (32 runs) | ~25–45 |
| Courchevel **G** | 1850 – Chenus | yes | high season | 08:55–16:10 (7 runs) | irregular |
| Courchevel **H** | Moriond – Belvédère | yes | high season | 08:40–20:00 (24 runs) | ~20–30 |
| Courchevel **I** | La Perrière / Giglary – Le Carrey – Saint-Bon – Le Praz – Village – Moriond | yes | high season | 07:15–18:00 up (10); back 08:55–01:40 (12) | ~70 |
| Courchevel **J** | Le Praz – Freney / Nouvaz (+ Cuerdy / Grenier pattern) | yes | high season | 08:30–16:40 (8) | ~60–90 |
| Courchevel **D** | Village / Aquamotion – Sommet des Brigues | yes | high season | sample day 09:07–19:37 (9 runs) | ~50 (**confirm**) |
| Méribus **A** | Les Allues – Méribel Village – Mussillon – Chaudanne | yes | 5 Dec 26 – 18 Apr 27 | 07:15–23:30 (+00:35) | ~25 (15 at peaks) |
| Méribus **C** | Chaudanne – Centre – Morel – Rond-point des Pistes – Altiport | yes | same | 07:40–00:00 | ~20 (10 at peaks) |
| Méribus **D** | Chaudanne – La Rosière – Mottaret OT – Le Châtelet | yes | same | 07:15–00:20 | ~20 (10 at peaks) |
| Méribus **E** | Mottaret loop (Le Châtelet – OT – Le Hameau) | yes | same | 08:40–19:35 | ~25 combined |
| Méribus **F** / **V** | Chaudanne – Centre (afternoon) / Le Villard – Les Allues – Chaudanne | yes | same (F from 19 Dec, **confirm**) | F 16:35–18:15; V 08:00–20:20 (4 a day each way) | F 15; V irregular |
| **Interstation INT** (green) | Villarly – Saint-Martin – Saint Marcel – Praranger – Les Menuires – Val Thorens | yes | 5 Dec 26 – 18 Apr 27, **not Saturday** | to VT 07:30–18:00 (14 runs); to Villarly 08:30–19:00 (15) | ~hourly (30 at the ends of the day) |
| Saint-Martin **Villarabout** (pink) | Le Villard / Villarabout – Les Places – Mairie – Cochet | yes | 19 Dec 26 – 18 Apr 27, not Saturday | 08:40, 09:15 / 16:00, 17:30 | 2 runs each half-day |
| Les Menuires **A** Reberty | Les Airelles – Gare Routière – La Croisette – Reberty 1850 – Le Kaya | yes | 5 Dec – 18 Apr | 07:55–20:15 / 08:00–20:20 | 20 |
| Les Menuires **B** Bruyères | loop Les Airelles – Gare Routière – Fontanettes – La Masse – Bruyères | yes | same | 07:53–20:13 from Gare Routière | 20 |
| Les Menuires **C** Preyerand / Marmottes | loop Gare Routière – La Viaz – Geffriand – Marmottes – Airelles – Croisette | yes | same | 08:35–18:35 | 60 |
| Les Menuires **evening** | A and B stops | yes | same | 20:35–23:17 | ~40 |
| Val Thorens **VT** (two loops) | Gare Routière – lower loop / upper loop | yes | GTFS 19 Nov – 4 Apr (**confirm**, gap in feed) | Sun–Fri 08:00–19:50; Sat 06:15–21:50 | 20 |
| Val Thorens **P** | Gare Routière – P3 – UCPA – P4 | yes | same | 08:30–19:40 (Sat/Sun 08:00–19:40) | 60 (30 at weekends) |
| **Brides** ski shuttle | village stops (no list published) – Olympe gondola | yes | 5 Dec 26 – 10 Apr 27 | 08:00–12:10 and 15:15–17:55 | 10–15 per L3V guide (**confirm**) |
| **Orelle** Hameau des Eaux shuttle | La Denise – Orelle gondola | yes | 21 Nov 26 – 2 May 27 | 08:00–18:15 | ~20, break 10:35–15:45 (L3V guide) |
| **Orelle** hamlets shuttle | Bonvillard, Cré du Vlé, Le Noiray, Les Provencières – gondola (OSM stop nodes) | yes | 19 Dec 26 – 2 May 27 (school holidays) | **confirm** | **confirm** |
| **S42** | Saint-Michel-Valloire station (OSM stop) – Orelle gondola | **paid** EUR 2.50 (free with TER ticket) | weekends / daily by period, 21 Nov – 2 May | times in an image (**confirm**) | – |

**Free rule:** everything modelled is free except S42. The Courchevel urban gondolas need a ski pass (any except 4 h) or a EUR 97 season / EUR 54 ten-trip card, and are free downhill ([Mairie insert](https://www.mairie-courchevel.com/fileadmin/courchevel/SERVICES_PRATIQUES/3-_Stationnement_et_Transports/Horaires_navette/Hiver_2026-2027/Encart_RM_urbaines_2026-27.pdf)). Belleville shuttles: seats permitting, may stop in bad weather ([PDF](https://static.lesmenuires.com/files/shuttle-schedules-vallee-belleville-winter-fr-en.pdf)).

**gondola_links (20):** Praz (Le Praz ↔ 1850) and Grangettes (Village ↔ 1850 Croisette), both 07:30–23:30 from 5 Dec to 11 Apr, ride 8 / 6 min; Jardin Alpin (1850 ↔ Jardin Alpin, 3 stations) 08:35–19:10 from 12 Dec to 4 Apr; Petit Moriond; La Tania gondola; Forêt (Le Praz); Olympe 1/2 (sub-area Brides-les-Bains: Brides ↔ Les Allues ↔ Le Raffort ↔ Méribel Chaudanne, 5 Dec – 9 Apr, from 07:45 (08:30 on 5–11 Dec, [Méribel FAQ](https://www.skipass-meribel.com/en/faq)) to 17:30; Footmap 2026/27 section times 11:00 + 09:10 + 06:50, about 27 min end to end, [Footmap](https://ski.valthorens.com/wp-content/uploads/2026/10/WEB_263147%E2%80%A23VALLEES_FootMap_Carte_2026-27_compressed.pdf); Brides says about 22 min, kept as a conflict; the extra "Olympe 3" entry is only OSM's split of register lift Olympe 2); Golf (Méribel Village); Morel; Chalets (Mottaret); Saint Martin 1 and Saint Martin Express; Preyerand cable car (08:00–18:00) and Brelin inclined lift; Croisette télébenne; Orelle gondola (Francoz 885 m ↔ Plan Bouchet 2345 m) and Orelle–Caron; Caron (VT). Each has the live key, live-page hours and OSM end points.

**lift_access (41):** straight-line distance from the OSM valley end of each base lift to the nearest modelled stop. Examples: Praz gondola 120 m from Le Praz (A1/A2/B/C/I/J); Grangettes 20 m from "TC Grangettes" (D); Ariondaz 50 m from Courchevel Moriond; Jardin Alpin 60 m from Courchevel 1850; La Tania 140 m from La Tania (B); Golf 90 m from Méribel Village (A); Saulire Express 1 230 m from Méribel Chaudanne; Morel 40 m from Méribel Morel (C); Pas du Lac 1 140 m from Mottaret Office de Tourisme (D/E); Saint Martin 1 80 m from Parking du Cochet (INT, V); Roc 1 120 m from La Croisette; Preyerand 230 m from Hôtel Le Menuire; Funitel Péclet 210 m from Temples du Soleil (VT); Cairn/Caron 250 m from Parking P4 (INT, P). Flagged (no stop within 300 m): Plantrey (450 m), Bettex (720 m), Plan de l'Eau (470 m).

**Coordinates:** GTFS stop positions for Courchevel, Méribus, Belleville (VT/P/Villarabout and all Les Menuires/INT stops by name), S3V cable stations. Six Saint-Martin hamlet stops (new on INT this winter) come from OSM via Nominatim: Villarly, Les Frênes, Les Varcins, Villarbon are OSM bus-stop nodes; **Saint Jean** (village node) and **Pont de la Combe** (road position) have no mapped stop (`confirm`). Lift end points: OpenStreetMap ways via [OpenSkiMap lifts.geojson](https://tiles.openskimap.org/geojson/lifts.geojson) (Overpass timed out on both days).

### Timetable sources
- Courchevel: [Mairie navettes page](https://www.mairie-courchevel.com/services-et-infos-pratiques/transports-stationnement/navettes.html) with PDFs Haute saison, Moyenne saison, Avant/Début de saison and the urban-lift insert (exact URLs in `transport.json`); Transdev GTFS.
- Méribel: [Méribus page](https://www.meribel.net/en/practical-information/navette-meribus/) (season dates; its timetable links still point to 2024/25 issuu documents) and the Méribus GTFS 2026/27.
- Vallée des Belleville: [inter-resort PDF](https://static.lesmenuires.com/files/shuttle-schedules-vallee-belleville-winter-fr-en.pdf) and [Les Menuires inter-district PDF](https://static.lesmenuires.com/files/timetables-shuttles-inter-district-menuires-winter-fr-en.pdf), [lesmenuires.com](https://lesmenuires.com/en/shuttle-bus), [st-martin-belleville.com](https://st-martin-belleville.com/en/shuttle-bus); Belleville GTFS.
- Val Thorens: Belleville GTFS and the [L3V shuttle guide](https://www.les3vallees.com/en/guide/shuttle-in-stations) (valthorens.com blocked).
- Brides: [transport page](https://www.brides-les-bains.com/hiver/guide-de-la-station/transport/) and [ski shuttle](https://www.brides-les-bains.com/hiver/guide-de-la-station/transport/?id=229238&nom=navette-ski-interne-brides-les-bains).
- Orelle: [access page](https://www.orelle.net/useful-information/access-transport-parking/), shuttle pages linked per line, [S42 PDF](https://www.orelle.net/build/files/navette-orelle-horaire-fr-2026-2027.61d4b121.pdf).
- PDFs and GTFS were read in scratch and **not saved** here.

**Out of scope v1:** Altibus / regional coaches from Moûtiers (paid, arrival only; regional GTFS timed out), Brides spa shuttle, Courchevel night through-runs (A1B, A1BC, A2B), small inclined lifts (Tremplins funicular, La Croisette 1850, Mottaret), the proposed Bozel–Courchevel gondola.

## 6. Gaps and conflicts

1. **Terms (blocking):** les3vallees.com forbids substantial database extraction and non-personal use without written permission. robots.txt allows the page. Lead decision needed (section 1).
2. **Open now vs today:** both samples are outside lift hours (Forecast everywhere it ran). Re-check during hours.
3. **No ids** on the live page: matching by valley + name (+ type/colour). Sub-area split inside a valley must come from E1/E2.
4. **Icon-to-type mapping** checked only for Belleville; trailing dots in names unexplained.
5. **Courchevel high season per line:** the PDF prints A1/A2/C/B as one combined table (row colours = line). Per-line first/last are from the moyenne-saison GTFS sample (14 Dec); the high-season figures are given as `high_season_trunk` (marked confirm). Line D high season only partly read.
6. **Courchevel urban gondola dates:** Mairie insert 5 Dec – 11 Apr (Praz, Grangettes) and 12 Dec – 4 Apr (Jardin Alpin) vs S3V GTFS 4 Dec – 18 Apr / 4 Dec – 11 Apr; ride 8/6 min (Mairie) vs 6/5 min (GTFS). Mairie used.
7. **Belleville GTFS calendar** has no VT/P service 5 Dec – 20 Mar and Villarabout only on Sundays; looks like a feed gap. The PDFs (INT, Villarabout, Les Menuires) were used; VT/P times are from the GTFS sample days (Mon 23 Nov, Sat 21 Nov), flagged confirm.
8. **Brides ski shuttle:** brides-les-bains.com (5 Dec – 10 Apr, 08:00–12:10 / 15:15–17:55) vs L3V guide (9 Dec – 14 Apr, 08:15–12:00 / 16:30–18:45, every 10–15 min). Resort site used; stop list not published.
9. **Olympe:** live page and lift register list Olympe 1 and 2; OSM splits Olympe 2 at Le Raffort (entry "Olympe 3"). Ride time from the official Footmap (about 27 min) vs Brides-les-Bains "about 22 min" (conflict). First departure 08:30 on 5–11 Dec, 07:45 after.
10. **Orelle:** S42 times are an image (not read); hamlet shuttle times and stop order not published (stops placed on OSM bus-stop nodes). Brides ski shuttle: no stop list published.
11. **Méribus timetable PDF** on meribel.net is still the 2024/25 one; the 2026/27 GTFS was used. Line F appears from 19 Dec only.
12. **GTFS stop names** are mostly capitals without accents (kept as published, `name_ascii` added).
13. **Overpass** did not respond on 1–2 Dec; OSM data came from OpenSkiMap's export and Nominatim.
