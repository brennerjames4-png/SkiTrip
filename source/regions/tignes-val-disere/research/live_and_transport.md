# Tignes–Val d'Isère: live status and transport (E5)

Checked 1 Dec 2026, about 21:35–23:00 Europe/Paris, which is **after the lifts had closed**. Each public endpoint was fetched once or twice. Facts only. Every claim has a source URL. Items marked **confirm** were not settled.

Files in this folder:
- `transport.json`: shuttle lines, stops with lat/lon, times, and the lift-to-stop table.
- `live_sample_lumiplay_dynamic.json`: the **primary source** status feed, full response (35 kB).
- `live_sample_lumiplay_static.json`: the same feed's item list (names, types, altitudes, hours), trimmed. Map-drawing fields were removed.
- `live_sample_tignesnet_ajax.html`: tignes.net admin-ajax response (the fallback), trimmed to the summary and one sector.
- `live_sample_valdisere_snowflake.html`: valdisere.com server-rendered status block, trimmed to the summary and one sector.

---

## 1. Recommendation

| | Source | Why |
|---|---|---|
| **Primary (both resorts, lifts and runs)** | Lumiplan "Lumiplay" JSON: `https://public.lumiplay.link/interactive-map/v1/map/2c0c9c6c-8f92-47e1-9840-c150288250ff/dynamicPoiData?lang=en`, plus `.../staticPoiData?lang=en` for names and types | This is the lift companies' own feed: Lumiplan is the system both ALTTA (Tignes) and Val d'Isère Téléphériques use, and it drives the official interactive maps on tignes.net and valdisere.com. It is **JSON**, covers **both resorts in one call** (83 lift items, 161 downhill runs, 2 link items), gives **per-lift and per-run** status, and sends CORS headers that allow browsers. |
| **Fallback** | `POST https://www.tignes.net/wp-admin/admin-ajax.php` with `action=get_lumiplan_data_pistes&saison=hiver&station=653` (Tignes) or `664` (Val d'Isère), `type=all`, `lang=fr_FR` (or `en_GB`, **confirm**) | Same Lumiplan data, rendered as HTML inside JSON by the tourist office site. Covers both resorts. No CORS header. |
| Not recommended | valdisere.com "snowflake" block (`/en/live/ski-map/`) | A server-side cache: the block was stamped 17:35 when read at 21:45. Its header counts do not match its own item lists. |

The adapter's job: fetch `staticPoiData` once a day (names, types, altitudes, hours, sectors) and `dynamicPoiData` every 10 minutes, then join the two on `id`.

## 2. Live sources in detail

### 2.1 Lumiplay public API (PRIMARY)
- **How it was found:** tignes.net loads `https://lumiplay.link/application/interactive_map/Tignes-Val-d-isere` in an iframe ([lumiplan_script.js on tignes.net/ski/domaine-skiable/plan-des-pistes](https://www.tignes.net/ski/domaine-skiable/plan-des-pistes)), and valdisere.com links `.../interactive_map/Val-d-isere-Tignes` ([valdisere.com/en/live/ski-map](https://www.valdisere.com/en/live/ski-map/)). That Flutter app calls `https://public.lumiplay.link/interactive-map/v1/map/...`.
- **Map lookup by name:** `GET https://public.lumiplay.link/interactive-map/v1/map/name/Tignes-Val-d-isere` returns `{"id":"2c0c9c6c-8f92-47e1-9840-c150288250ff",...}`.
  - `Val-d-isere-Tignes` returns id `b4412353-d88a-4104-968a-cd63d7dbf599`.
  - Both maps return **identical** dynamic data and the same 357 static item ids. Use either. Resolve the id by name at start-up in case Lumiplan re-issues it.
- **`staticPoiData?lang=en|fr`** (396 kB):
  - Top level: `resorts[]`, which holds `{id:"653",name:"Tignes"}` and `{id:"664",name:"Val d'Isère"}`, each with `sectors[{id,name,itemIds[]}]`; plus `items[]`.
  - Each item is `{x,y,data:{...}}`. `x`/`y`/`paths` are positions on Lumiplan's own map **image (0–1)**, not lat/lon. **Do not use them** (that is map art).
  - Useful `data` fields:
    - `id` (number, stable), `name`, `type` (`LIFT|TRAIL|LINK|WEBCAM|OTHER`)
    - `liftType` (`FUNICULAR, TRAM, GONDOLA, DETACHABLE_CHAIRLIFT, CHAIRLIFT, SURFACE_LIFT, MAGIC_CARPET, ROPE_TOW`)
    - `trailType` (`DOWNHILL_SKIING, SNOWPARK, BOARDERCROSS, ...`) and `trailLevel` (`GREEN|BLUE|RED|BLACK`)
    - `departureAltitude` and `arrivalAltitude`: present on 68 of 83 lifts and on runs
    - `length`, `capacity`, `uphillCapacity`, `duration`
    - `openingTimesTheoretic[{beginTime,endTime}]`
- **`dynamicPoiData?lang=en|fr`** (35 kB): `items[{id, openingStatus, operating, message{content}?, groomingStatus?, snowQuality?, openingTimesReal?}]` (341 items), plus `totals[]` per sector (`trail.open/total`, `lift.open/total`).
  - In `totals`, `total` counts only in-period items, and `open` **includes FORECAST**.
- **`openingStatus` values** (from the app bundle):
  - **Green:** `OPEN`, `OPEN_DOWNHILL_ONLY`, `OPEN_PEDESTRIAN_ONLY`
  - **Amber:** `FORECAST`, `DELAYED`, `FORECAST_AURORA_SKI`, `FORECAST_NIGHT_SKI`, `DELAYED_TECHNICAL_ISSUE|SECURING|WEATHER|WIND|FROST|SNOW_REMOVAL`
  - **Stopped:** `STOPPED`, `STOPPED_TECHNICAL_ISSUE|SECURING|WEATHER|WIND`
  - **Closed:** `CLOSED`, `CLOSED_CONTEST`
  - **Off-season:** `OUT_OF_PERIOD`, `OUT_OF_PERIOD_SEASON_ENDING|BEGINNING`, `NONE`
  - Seen on 1 Dec: `OPEN, CLOSED, FORECAST, DELAYED, OUT_OF_PERIOD`. tignes.net shows them as Ouvert / Fermé / Prévision / Retardé / Hors période.
  - **Suggested app mapping:**
    - OPEN* = open
    - FORECAST/DELAYED* = "opening later / planned"
    - STOPPED* = "stopped now"
    - CLOSED* = closed
    - OUT_OF_PERIOD* = "not this season yet / ended"
- **Update frequency:**
  - `cache-control: max-age=60` on dynamic and `max-age=30` on static.
  - `Last-Modified` moved between two reads (16:19:43 → 16:20:02 UTC), so the feed follows operator edits.
  - tignes.net shows per-sector "Mise à jour le 1 décembre 2026 - 15h14 / 15h29 / 15h34" ([tignes.net live](https://www.tignes.net/ski/domaine-skiable/ouvertures-temps-reel)).
  - So it changes **within minutes of patrol updates**. Polling every 10 min is enough.
- **What the status means over the day** (from the evening read): after closing, Tignes lifts show `FORECAST` (planned for tomorrow) or `CLOSED`, and Val d'Isère lifts show `CLOSED`. Val d'Isère runs stay `FORECAST`/`OPEN` overnight, while Tignes runs go `CLOSED`. So the flag is **real-time** (hour level). It is not "runs today". **confirm** on a daytime read.
- **Names:** these are the operator names, in capitals, with type prefixes: `TC` gondola, `TSD` detachable chair, `TS` chair, `TK` drag, `TPH`/`TP` cable car, `TAPIS` carpet, `FUNICULAIRE`/`FUNIVAL`.
  - Examples: "TSD DES LANCHES", "TC DE TOVIERE", "TPH OLYMPIQUE", "TK SAVONETTE".
  - Lifts have **no numbers**.
- **CORS:** `access-control-allow-origin` echoes the request Origin (tested with `https://example.github.io`) and adds `access-control-allow-credentials: true`. So the website *could* fetch it directly from the browser.
- **robots.txt:** none on `public.lumiplay.link` (404). `lumiplay.link/robots.txt` returns the app's HTML.
- **Terms:** no API terms or licence found. It is an undocumented endpoint used by Lumiplan's own embed.
  - [tignes.net mentions légales](https://www.tignes.net/mentions-legales): reproduction allowed only for private use without written permission of Tignes Développement.
  - [valdisere.com legal notice](https://www.valdisere.com/en/legal-notice/): its databases are protected under the law of 1 July 1998.
  - **Recommendation:** same pattern as Lead decision 3 for Livigno. Fetch server-side through the trip API at most once every 10 min, cache it, and credit "Lumiplan / ALTTA / Val d'Isère Téléphériques". The app fetches directly with the same limit, the trip API as backup. **confirm with the owner** whether to ask Lumiplan/ALTTA for a formal OK.
- **Sample:** `live_sample_lumiplay_dynamic.json` (full) and `live_sample_lumiplay_static.json` (265 lift/run/link items, map fields removed).

### 2.2 tignes.net admin-ajax (FALLBACK)
- **Page:** https://www.tignes.net/ski/domaine-skiable/ouvertures-temps-reel. Its block `section.section-pistes-remontees` carries `data-station="653|664" data-type="resume|details" data-saison="hiver" data-lang="fr_FR"`, and the JS is `pistes-remontees/js/src.js`.
- **Call:** `POST /wp-admin/admin-ajax.php` with form fields `action=get_lumiplan_data_pistes, saison=hiver, station=653|664, type=all|resume|details, lang=fr_FR`. It returns `{"success":true,"data":{"resume":"<html>","details":"<html>"}}` (192 kB for Tignes, 232 kB for Val d'Isère).
- **Markup:**
  - Sectors: `div.secteur-pistes__row > h3` (e.g. GRANDE MOTTE, TOVIERE, PALET, AIGUILLE PERCEE, LIAISON…).
  - Items: `div.datas__detail` holds
    - an icon class `icon-telesiege-debrayable|telecabine|teleski|funiculaire|telepherique|tapis-roulant|ski|liaison…`
    - `span.datas__detail-name`, as "TSD DES LANCHES - Télésiège débrayable"
    - `span.datas__detail-status ouvert|ferme|prevision|retarde|hors-periode`
    - `div.datas__detail-horaires`, as "09:15 - 16:15"
    - an optional `div.datas__detail-message`
  - Run items also carry the colour class and grooming.
- **Summary block** (`data.resume`) has lifts open/total, runs per colour, and the link state "Liaison TIGNES > VAL D'ISERE Fermée".
- **Gaps:**
  - The Tignes list shows only the **19 in-period lifts**, against 37 skiing lifts in Lumiplan. Out-of-period lifts are omitted. Val d'Isère lists all 37.
  - No altitudes, no ids.
- **Headers:** `cache-control: no-cache, ... no-store, private`. No `Access-Control-Allow-Origin`, so it goes through the trip API only.
- **robots.txt:** `Disallow: /wp-admin/` with `Allow: /wp-admin/admin-ajax.php` ([robots.txt](https://www.tignes.net/robots.txt)).
- **Sample:** `live_sample_tignesnet_ajax.html`.

### 2.3 valdisere.com snowflake block (not recommended)
- https://www.valdisere.com/en/live/ski-map/ (Raccourci "Woody" CMS, `woody-addon-snowflake`). It is **server-rendered**: per-sector cards (`span.sector-name`, `valnum pistes|remontees`) list runs as `li.item[data-color]` with `span.status open|closed|prepare` (Opened / Closed / Coming soon).
- **Problems:**
  - The block was stamped "Updated: 01 December 2026 - 17:35" when read at 21:45.
  - The header says Bellevarde 19/31 runs, but the list shows 17 open.
  - Tignes sectors show lifts 4/4 "open" at night (FORECAST counted as open).
- The JS refresh calls `/wp-json/woody/snowflake?id=<config>`, which returned only layout config.
- **robots.txt** disallows `/wp/` and `/*?*p=` ([robots.txt](https://www.valdisere.com/robots.txt)).
- **Sample:** `live_sample_valdisere_snowflake.html`.

### 2.4 Other things checked
- **skipass-tignes.com:** the lift operator's shop is now **ALTTA**, "SPL Alliance Locale pour la Transition des Territoires d'Altitude", 238 Boucle du Rosset, Tignes. It replaced STGM. The site is a JS app with no status page found ([mentions légales](https://www.skipass-tignes.com/fr/mentions-legales), [conditions d'utilisation](https://www.skipass-tignes.com/fr/conditions-utilisation)). The same conditions name the **STVI** (Société des Téléphériques de Val d'Isère) as the Val d'Isère operator.
- **Val d'Isère lift company:** no separate live page found; valdisere-ski.com is an unrelated ski instructor. The "Val d'Isère Ski" app shows lifts and bus positions (not checked).

## 3. What is open on 1 Dec 2026 (from Lumiplay, read 21:46, after closing)

Counts of skiing lifts. The 9 "REMONTEES PIETONS" duplicates are excluded (ids 71548–71556, pedestrian entries of the same lifts).

| | Lifts in period | Of which status at 21:46 | Lifts OUT_OF_PERIOD | Downhill runs in period | Runs OUT_OF_PERIOD |
|---|---|---|---|---|---|
| **Tignes** (37 lifts, 82 downhill runs in feed) | **19** | 14 FORECAST (planned for 2 Dec), 5 CLOSED | 18 | 34 (all CLOSED at night) | 48 |
| **Val d'Isère** (37 lifts, 79 downhill runs) | **22** | 22 CLOSED | 15 | 51 (5 OPEN, 41 FORECAST, 2 DELAYED, 3 CLOSED) | 28 |
| **Link Tignes ↔ Val d'Isère** (LINK items 5184 / 5447) | in period (`operating:true`) | CLOSED at night | | | |

- **Tignes in-period lifts:**
  - Grande Motte: Funiculaire, TP Grande Motte (message "de icing / preparation"), TSD Vanoise, TSD Lanches
  - Tovière: TC Tovière, TSD Tommeuses, TSD Tufs, plus TSD Bollin, TS Rosset, TK Lavachet and 2 carpets (CLOSED)
  - Palet: TSD Grattalu, TSD Tichot, Tapis Balme
  - Aiguille Percée: TSD Merles, TSD Palafour, TS Grand Huit, Fil Neige Replat
- **Tignes out of period:** TC Boisses, TC Brévières, TSD Chaudannes, Aiguille Rouge, Marais, Paquis, Fresse, Col des Vés, Chardonnet and others. **So Tignes 1800 and Les Brévières are not lift-linked yet**; the bus is the only link.
- **Val d'Isère in-period lifts:**
  - Bellevarde: Funival, TPH Olympique, TC Daille, TSD Borsat, Fontaine Froide, Marmottes, TS Grand Pré, TK Lanches
  - Solaise: TC Solaise, TSD Glacier ("arrêt technique"), Leissières, Madeleine, Manchet, TS Datcha, TS Village, TK Savonette, 2 carpets
  - Fornet: TPH Fornet, TC Vallon
  - Pisaillas: TSD Cascade, TS Cema
- **Val d'Isère out of period:** TSD Bellevarde, TSD Loyes, TS Mont Blanc, TSD Laisinant, TSD Pyramides, TS Cugnai, TS Rogoney and some drags.
- **Daytime figure:** the valdisere.com block stamped 17:35 shows **46 runs open in Val d'Isère and 0 in Tignes** (area 46/166).
- **What this read cannot tell:** whether Tignes runs and the Tignes–Val d'Isère link actually ran on 1 Dec. **The AH should take one daytime read** (any time 10:00–15:00) of the dynamic feed to confirm the season dates (Tignes from 21 Nov, Val d'Isère and the link from 28 Nov).
- The lift and season counts above agree with tignes.net (Tignes 0/19 lifts, Val d'Isère 0/37 with 15 "hors période").
- **Matching by id:** E2 now records `lumiplan_id` per lift in `lifts_official.json`, and E1 records it per run in `runs_official.json`. These are the stable numeric `id` values of this feed (e.g. 5333 FUNICULAIRE, 5410 TPH OLYMPIQUE). So the adapter can **match by id, not by name**. The name and altitude rule in section 4 is only a fallback for items without a `lumiplan_id`, or if Lumiplan re-numbers items.

## 4. How an adapter matches rows to the map (vs Campiglio `status.js`)

- **Join** `staticPoiData.items[].data` to `dynamicPoiData.items[]` on `id`. Use `resorts[].sectors[].itemIds` for resort and sector.
- **Lifts: by name plus altitude.**
  - Normalise the Lumiplan name: drop the type prefix (`TC|TCD|TSD|TS|TK|TPH|TP|TAPIS|FIL NEIGE`), drop the articles `DE|DU|DES|LA|LE`, remove accents, lower-case.
  - Then compare with the map lift name (OSM names: "Lanches", "Tovière", "Olympique", "Savonnette 1/2", "Funiculaire Perce-Neige" = FUNICULAIRE).
  - Check `departureAltitude`/`arrivalAltitude` against the map's zb/zt within 30 m, as `liveMatch` does.
  - Data oddities to pass to E2:
    - TSD LEISSIERES is given as 2718 → 2696, which runs downhill, so probably swapped.
    - TSD DES TUFS is typed CHAIRLIFT despite the TSD name.
    - 15 lifts have no altitudes (carpets, Fil Neige, the pedestrian duplicates).
- **Runs: by name within sector plus colour.**
  - `trailLevel` gives the colour.
  - Some names carry suffixes ("DIEBOLD Bas"/"DIEBOLD Haut" on valdisere.com).
  - Unlike Livigno, there is a **real per-run status**, so the card can say "run open".
- **Ignore:**
  - the sectors `REMONTEES PIETONS`, `ITINERAIRES DE FOND`, `ITINERAIRES PIETONS`, `PIETONS`, `PISTE DE FOND`
  - trail types other than DOWNHILL_SKIING, unless the map has parks
  - webcams and OTHER items
- **Link items:** 5184 "TIGNES > VAL D'ISERE" and 5447 "VAL D'ISERE - TIGNES" carry the official link state. Show it on the area banner.
- **Sanity check:** reject the reading if fewer than 60 lift items join.

## 5. Transport

Everything listed here is **free**. Two operators run it:
- **ALTTA** runs the Tignes shuttles ([tignes.net se déplacer](https://www.tignes.net/guide-station/mobilite/se-deplacer); the timetables carry the ALTTA logo and contact).
- **Valbus**, a subsidiary of Val d'Isère Téléphériques, runs the Val d'Isère shuttles ([valdisere.com free shuttles](https://www.valdisere.com/en/village-guide/getting-around/free-shuttles/)).

**Timetables:** the 9 Tignes PDFs embed fonts with no text layer. They were rendered to images in scratch, read, and **not saved**; their URLs are stable and listed below. The Val d'Isère times are text on the web page.

**Official open data found:** both networks publish **GTFS and GTFS-RT** through Zenbus. The publisher is the Communauté de Communes Haute-Tarentaise, on transport.data.gouv.fr, under **Licence Ouverte v2.0**:
- Tignes: [navettes-tignes](https://transport.data.gouv.fr/datasets/navettes-tignes). GTFS `https://zenbus.net/gtfs/static/download.zip?dataset=tignes` (valid 27 Nov–4 Dec only; republished per timetable period). GTFS-RT `https://zenbus.net/gtfs/rt/poll.proto?dataset=tignes`.
- Val d'Isère: [navettes-val-disere](https://transport.data.gouv.fr/datasets/navettes-val-disere). GTFS `...?dataset=valdisere` (valid 27 Nov 2026–2 May 2027). GTFS-RT `.../rt/poll.proto?dataset=valdisere`.
- These are a possible v2 source for live bus positions and for automatic timetable refresh.

**Coordinates (method):**
- Every stop that appears in the GTFS uses the GTFS `stops.txt` lat/lon (`gtfs_stop_id` and `coord_source` are stored per stop). That covers all Val d'Isère stops, the purple shuttle and Ascenseur des Brévières.
- The Tignes 2100 and 1800 stops keep the OSM `highway=bus_stop` nodes matched by name and ALTTA stop number. They agree with the GTFS within about 20 m.
- **83 of 85 stop entries now have coordinates.** Previously missing, now from the GTFS:
  - Ascenseur des Brévières: 45.50687, 6.921583
  - Le Chevril: 45.496105, 6.933665
  - Parking du Crêt: 45.45642, 6.969044
  - Calabourdane: 45.444328, 6.976187
  - Praz de la Legettaz: 45.442554, 6.975523
  - Joseray: 45.44355, 6.974883
- **Le Manchet was corrected.** The GTFS puts it at 45.438095, 6.974657 (P7; OSM calls this platform "Clochetons"). It is not at Parc des Sports.
- **Still null + confirm: "Centre (Les Brévières)"** (stops 1bis/4bis, 2 entries). It is printed only on the ALTTA PDF. The GTFS route runs Ascenseur des Brévières > Parking Brévières > Tignes 1800 and leaves it out, and OSM has no node. It cannot be placed without the operator or a site visit.

| Line | Operator | Valid on 1 Dec | First–last | Every | Stops | Ski-relevant stops |
|---|---|---|---|---|---|---|
| Tignes 2100 Lavachet → Val Claret | ALTTA | 21 Nov–11 Dec | 07:30–23:30 | 15 min 08:30–18:30, else 30 | 10 | Lavachet (TK Lavachet, Paquis, Chaudannes via Les Rives), Gare Routière (Tovière, Almes), Val Claret (Funiculaire, Lanches, Bollin, Tichot) |
| Tignes 2100 Val Claret → Lavachet | ALTTA | 21 Nov–11 Dec | 07:45–23:45 | 15 min 08:45–18:15 | 11 | Tovière (TC Tovière, Palafour), Le Rosset (TS Rosset) |
| Tignes 1800 (both directions) | ALTTA | 21 Nov–4 Dec | 07:00–21:00 up, 07:15–21:15 down | 30 min | 3 + 4 | Tignes 1800 (TC Boisses/Brévières ~400 m), Les Boisses |
| Tignes 1550 (both directions) | ALTTA | 28 Nov–11 Dec | 08:00–17:30 up, 08:15–17:45 down, none 12–14 | 30 min | 4 + 4 | Les Brévières (TC Brévières base) |
| Tignes 1800 ↔ Val d'Isère Gare routière–Funival (purple) | STVI/Valbus (in both GTFS feeds), funded by both resorts | 28 Nov–2 May | T1800 08:15–18:30; VDI 08:05–18:20 | 7 runs each way, about 10 min | 5 + 4 | Funival / TC Daille |
| Train Rouge, direction Le Fornet (RT) | Valbus | 28 Nov–2 May | 07:00 – 02:30 | 10 min (28 Nov–4 Dec), 5 min (5 Dec–18 Apr), about 20 min evenings | 14 (calls at Office de Tourisme twice) | La Daille, Funival, Rond-Point des Pistes, Laisinant, Fornet |
| Train Rouge, direction La Daille (RD) | Valbus | 28 Nov–2 May | 07:30 – 02:30 | as RT | 12 (skips Village du Fornet and Parking du Crêt) | as RT |
| Train Bleu Rond-Point des Pistes ↔ Legettaz | Valbus | 28 Nov–2 May (GTFS calendar) | 08:30–23:00 | 15 min, out and back | 5 | Legettaz drag |
| Train Jaune Le Coin → Le Manchet → Rond-Point → Office de Tourisme → Le Coin | Valbus | 28 Nov–2 May (GTFS calendar) | 08:28–23:08 | 20 min, one-way loop | 9 | Le Manchet (ski-back from the Manchet valley) |

**Later timetables** are held in each line record (`next_timetable` / `periods`):
- **Tignes 2100 from 12 Dec:** first 06:30, continuous service 08:30–20:30, **night service until 05:30**. Runs marked * are "hors weekend".
- **Tignes 1800:**
  - 5–11 Dec: every 15 min 08:30–17:30, last 21:00.
  - 12–18 Dec: adds 22:00, 00:00 and 02:00.
  - From 19 Dec: continuous in the afternoon, last 02:00.
- **Tignes 1550 from 12 Dec:** only 08:00, 08:30 and evenings 16:30–00:00. By day use the **TCD8 Brévières gondola, free for pedestrians**.
- **Tignes 1550 conflict:** the GTFS for 27 Nov–4 Dec has 8 trips up (08:30–18:00) with 3 stops. The ALTTA PDF for 28 Nov–11 Dec has half-hourly runs with 4 stops. The PDF is used and the line is flagged `confirm`.
- **Tignes 1800 frequency (AH decision):** ALTTA's own timetable wins, so it is every 30 min from 21 Nov to 4 Dec. The GTFS agrees: 29 trips, 07:00–21:00. The "every 15 min" on the Tignes–Val d'Isère leaflet and valdisere.com applies from 5 Dec. This is recorded as `frequency_decision` on `tignes-1800-up`.

**Lift-to-stop table** (`transport.json → lift_access`): 29 lift rows. Each gives the straight-line distance from the nearest end of the OSM lift way to the stop coordinate (GTFS or OSM, as above). Examples:
- TPH Fornet: 23 m from Téléphérique du Fornet
- TSD Laisinant: 25 m from Laisinant
- TS Rogoney: 65 m from Rond-Point des Pistes
- TSD Bollin: 60 m from Val Claret
- TC Tovière: 70 m from Tovière (stop 1)
- TC Daille: 164 m from La Daille
- Funival: 138 m from Gare routière–Funival
- TC Brévières base: 78 m from Ascenseur des Brévières

Flagged `confirm` (more than 300 m):
- TC Boisses: 408 m from Tignes 1800 (220 m from Les Boisses)
- TC Brévières top: 432 m from Tignes 1800
- TSD Manchet: about 1.7 km from the Le Manchet stop. Not a real lift access.

**Real-time buses:** the open GTFS-RT feeds above, the same data as the Zenbus view in the Tignes app and the Val d'Isère Ski app. Not v1 (stored in `transport.json → realtime`).

**Walking:** in winter people walk across the frozen lake between Le Lac and Val Claret (tignes.net). Not modelled.

**Out of scope for v1:**
- Cars Région Savoie S82 (Bourg-Saint-Maurice → Val d'Isère, via Villaret du Nial, La Reculaz, La Daille) and S83 (→ Tignes 1800 and Le Lac): paid regional coaches, OSM relations 17013465 and 17013466.
- Flixbus SKI71 (Paris ↔ Val Claret).

### Timetable sources
- https://public.tignes.net/TIGNES.NET/NAVETTES/TIGNES_2100_21.11.pdf (21 Nov–11 Dec) and `TIGNES_2100_HIVER.pdf` (from 12 Dec)
- https://public.tignes.net/TIGNES.NET/NAVETTES/TIGNES_1800_21.11.pdf, `TIGNES_1800_05.12.pdf`, `TIGNES_1800_12.12.pdf`, `TIGNES_1800_HIVER.pdf` (from 19 Dec)
- https://public.tignes.net/TIGNES.NET/NAVETTES/TIGNES_1550_28.11.pdf (28 Nov–11 Dec) and `TIGNES_1550_HIVER.pdf` (from 12 Dec)
- https://public.tignes.net/TIGNES.NET/NAVETTES/TIGNES_VDI_HIVER.pdf (28 Nov 2026–2 May 2027)
- https://www.valdisere.com/en/village-guide/getting-around/free-shuttles/ (Val d'Isère lines, as text) and the route map https://www.valdisere.com/app/uploads/valdisere/2026/11/thumbs/51107/ratio_free/plan-lignes-bus-hiver-26-27-1920x1009.webp (used for the stop order)
- Official GTFS: https://transport.data.gouv.fr/datasets/navettes-tignes and https://transport.data.gouv.fr/datasets/navettes-val-disere. Used for stop coordinates, stop order and the season of the Blue and Yellow lines. Read in scratch, not saved.

## 6. Gaps and conflicts

1. **No daytime read.** The open and closed counts were taken after closing. Take one daytime read to confirm Tignes run openings and the link (section 3).
2. **Lumiplay terms:** it is an undocumented public API, and both sites' legal notices reserve reuse. The owner should decide whether to ask for permission.
3. **Settled by AH: Tignes 1800 ↔ 2100 frequency** (ALTTA wins: 30 min to 4 Dec, 15 min from 5 Dec). The original conflict: the Tignes–Val d'Isère leaflet and valdisere.com say "every 15 min". The Tignes 1800 timetable for 21 Nov–4 Dec says every 30 min. From 5 Dec it is every 15 min by day.
4. **Tignes 1800, 12–18 Dec:** the last run's arrival is printed as "21h30" for the 02:15 departure. It is a misprint.
5. **Train Bleu and Train Jaune: settled by the GTFS.** Both run 28 Nov–2 May. Blue runs out and back; Yellow is a one-way loop that returns through Rond-Point des Pistes and Office de Tourisme. The **Tignes 1550** PDF and GTFS disagree on times and stops; the PDF is used (`confirm`).
6. **Only "Centre (Les Brévières)" has no coordinates** (2 entries). It is in neither the GTFS nor OSM. All Val d'Isère stops now use the GTFS coordinates, which also settles "Le Coin" and "Village du Fornet".
7. **The purple shuttle** is published in both GTFS feeds, with agency STVI in the Val d'Isère feed. The leaflet prints identical Tignes 1800 times for both directions.
8. **For E2:** Lumiplan has 37 skiing lifts per resort, plus 9 pedestrian duplicates. Altitude oddities: TSD Leissières is reversed; 15 lifts have no altitude. tignes.net hides out-of-period lifts.
9. **Lift operator:** in Tignes it is now **ALTTA** (SPL), not STGM. OSM route relations still say STGM.
