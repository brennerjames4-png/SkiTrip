# Verbier-4 Vallées: live status, transport, avalanche ids (E5)

Checked 7 Dec 2026, about 13:00-13:30 Europe/Zurich. Season about to open: on the sample some lifts and runs were open. Items marked **confirm** were not settled. Terms detail: `terms.md`.

Files: `transport.json` (20 line entries, 10 `lift_access` rows), `terms.md`, `live_sample_verbier4vallees_live_information.json`.

## 1. Live status

### 1.1 Téléverbier page (Verbier, La Tzoumaz, Bruson and the "4 Vallées" sector): every 10 minutes with credit
- Page: https://verbier4vallees.ch/en/useful-information/live-information-winter (fr, de too). Server-rendered HTML, no JSON call needed.
- Sectors (filter ids): Verbier 10, La Tzoumaz 11, Bruson 12, 4 Vallées 9. Sections per sector: "Lifts in ...", "Slopes in ...", plus "All activities" (zip-line, toboggan, touring, fun zones).
- Counts on 7 Dec: lifts Verbier 12, La Tzoumaz 4, 4 Vallées 3 (Matze, Siviez - Plan du Fou, Tortin); slopes Verbier 28, La Tzoumaz 13, Bruson 9, 4 Vallées 57 (this sector holds the Nendaz, Siviez, Veysonnaz, Thyon and link slopes); 14 activities.
- Row fields: name, type text (for lifts "Cable car", "Chairlift - 6 people", "Télémixte", "Ski lift", "Magic Carpet"), today's hours (only some rows), status (`open`, `closed`, `in preparation`), icon. Slopes carry a colour word: Blue, Red, Black, Yellow (freeride route), "Connection slope", or "Blue/Red". No run numbers; the few ids seen look like `infoRow--<n>`. **Match by name (and colour) to E1/E2.** Duplicate slope names exist ("Lacs" blue, red, black; "Chaux" blue, red).
- Dates: the page has Today / Tomorrow / pick-a-date filters; they work through scripts (ajax is disallowed in robots), so only today's view is used. Update rate: not stated (**confirm**; page showed a "last update" only through its header text).
- **Gaps:** many lifts are not listed (Ruinettes, Combe, Mont-Fort cable car, Tracouet, Veysonnaz, Thyon and most Bruson lifts), and Médran 2 shows closed with no hours. **Confirm** whether they appear later in the season.
- Notice seen on the page: Le Châble - Verbier gondola closed for maintenance Tue 8 Dec from 21:15, normal service Wed 05:15 (operations text, not copied).
- Robots: ajax and a few paths disallowed, the page is allowed. Terms: duplication allowed with mention of Téléverbier SA.
- **Decision: every 10 minutes via this page, facts only, credit "Téléverbier SA (verbier4vallees.ch)".**

### 1.2 NV Remontées Mécaniques (Nendaz, Veysonnaz, Thyon): no usable feed
- nvrm.ch is corporate only. Live data for Nendaz, Veysonnaz and Thyon is on the tourism sites (nendaz.ch live map) and is **infosnow** (APG|SGA) data: resort ids Verbier 31, Nendaz 36, Mont Fort 45, Thyon 99, Savoleyres 101, Veysonnaz 102 (from the nendaz.ch page). Both paths are refused: nendaz.ch / veysonnaz.ch robots disallow `/mycity/ajax/`; infosnow's API needs a key and "strictly prohibited to redistribute data without prior and explicit written permission of APG|SGA".
- **Decision: no direct NV feed.** The Nendaz/Veysonnaz/Thyon slopes still get a live state from 1.1 ("4 Vallées" sector); Nendaz/Veysonnaz/Thyon lifts have almost no live state (only Matze, Siviez - Plan du Fou, Tortin). **For the owner:** ask NV Remontées Mécaniques (info@nvrm.ch, 027 289 52 00 as printed on nvrm.ch) whether they allow reuse of their lift status.

### 1.3 Summary
| Side | Source | Rate | Why |
|---|---|---|---|
| Verbier, La Tzoumaz, Bruson, and 4 Vallées sector slopes | verbier4vallees.ch live page | 10 min | reuse allowed with credit |
| Nendaz, Veysonnaz, Thyon lifts | none | not at all | infosnow/tourism terms restrict, robots refuse the data path |

## 2. Transport
Source: open GTFS from opentransportdata.swiss, dataset "Timetable 2027 (GTFS2020)" (https://data.opentransportdata.swiss/en/dataset/timetable-2027-gtfs2020), file `gtfs_fp2027_20261205.zip` (feed_version 20261205, valid 2026-12-13 to 2027-12-11, publisher SBB). Licence: the dataset links "Open Data Terms of Use" (https://opentransportdata.swiss/en/terms-of-use); the app must name the source. The Lead should re-read the wording. Times below are a typical Tuesday (9 Feb 2027), both directions merged, in `transport.json`.

- **Valley access (Le Châble):** the St-Bernard Express train is route **R81** in the feed (Regionalps): Le Châble VS - Etiez - Sembrancher - Bovernier - Martigny-Croix - Martigny-Bourg - Martigny. Gap about 35 min; first from Le Châble 05:30, last 22:44; first from Martigny 06:02, last 23:24. **Le Châble - Verbier gondola** (Téléverbier, feed route 2160) starts at "Le Châble TV", about 42 m in a straight line from the station stop "Le Châble VS, gare". The feed shows 13 min ride but lists only two departures per direction, so use the live page hours (05:10-23:55 on 7 Dec). The Le Châble - Mayens de Bruson gondola starts at the same station (feed route 2158).
- **Verbier free shuttle buses (TMR, lines 1-7 in the feed):** all stops start at or loop through Verbier, Médran.
  - 1: Médran, La Tinte, Ransou, Les Creux, Nifortsié, Pleyeuse, Route du Golf, La Marlénaz, Savoleyres, Carrefour (loop), Brunet, Montaney, Parc Ermitage. 06:50 to 23:50, gap 15.
  - 2: Médran, La Tinte, Ransou, Les Creux, Camargue, Les Esserts, Hameau. 06:20 to 23:15, gap 10 (98 trips).
  - 3: Médran, La Tinte, Ransou, Les Creux, Brunet, Mondzeu, Pra Michaud, Centre Sportif, Crettaz Cô, Périn, Patier, Montaney, Parc Ermitage. 08:10 to 18:17, gap 15.
  - 4: Médran, La Tinte, Ransou, Les Creux, Brunet, Mondzeu, Pra Michaud, Centre Sportif, Crettaz Cô, fromagerie, Les Colonnes. 08:10 to 19:50, gap 30.
  - 5: Sonalon, la Cot, Rte de la Marlène, La Marlénaz, Savoleyres, Carrefour, Esserts Haut/Milieu/Bas, Les Creux. 08:15 to 17:41, gap 15.
  - 6: Médran, ... Planalui, Alani, Rte de la Marlène, La Marlénaz, Savoleyres, Carrefour (and back). 07:45 to 17:30, gap 30.
  - 7: Médran, La Tinte, Ransou, La Velle, La Bergerie, Plans Pras, Périn, Catogne. 08:22 to 17:50, gap 15.
  - **Free:** TMR's page says the resort shuttles are free with no ticket (read via search summary, not the page): `free: true`, **confirm**. The Verbier tourism site labels the lines L1-L7 differently and says buses run about 08:00-20:00: the GTFS line numbers 1-7 may not match those labels (**confirm** against the posted map). Season dates are not in the feed (calendar covers the whole year): **confirm**.
- **Le Châble - Verbier bus 251** (TMR): about 10 trips each way, gap up to 90 min; a TMR listing says free with the 4 Vallées annual pass (**confirm**). **Bruson:** bus 252 Le Châble - Bruson village - Valbord, about hourly; the Bruson gondola is the lift.
- **La Tzoumaz:** local buses 394 (télécabine - Les Portes, gap 15, 08:30-17:35) and 393 (village loops) by the Riddes commune; **PostBus 392** Riddes station - La Tzoumaz (paid, 8 trips, gap about 80 min). Gondola stop "La Tzoumaz, télécabine" (37 m).
- **Nendaz:** **PostBus 362** Sion poste/gare - Salins - Basse-Nendaz - Haute-Nendaz télécabine, first up 06:20 (Sion), last 22:05, first down 05:37, last 21:10, gap about 40 min. Siviez (Plan du Fou, Tortin) has a shuttle named only on the live page ("Nendaz-Siviez par bus navette"): no feed line, **confirm**.
- **Veysonnaz:** **PostBus 363** Sion - Salins - Les Agettes - Veysonnaz station (10-12 trips, gap 1 h); **PostBus 364** via Mayens-de-l'Ours (6-7 trips); local **365** (Theytaz) Clèbes - station - télécabine - parking Magrappé (gap 30 min).
- **Thyon / Les Collons:** **373** Les Collons local (Theytaz, gap 30, 08:00-16:40, Trabanta stop), **374** Hérémence - Les Masses - Les Collons - Pralong (2 round trips). No bus line to **Thyon 2000** in the feed (**confirm**; lifts link it to Veysonnaz and Les Collons). The brief asked for Sion - Thyon/Les Collons: not found as a PostBus line in this feed (confirm on postauto.ch).
- Fares: PostBus and the train are paid. Local lines 393/394/365/373/374 and the Nendaz shuttle: **fare not read (confirm)**.
- Not covered: Martigny - Orsières, Val de Bagnes bus 253, night bus 258.
- `lift_access`: 10 rows, straight-line distance from GTFS station coordinates to the nearest stop (the Savoleyres Verbier-side row is null: no station coordinate).

## 3. Avalanche ids (`avalanche`, source `slf`)
- Feed: https://aws.slf.ch/api/bulletin/caaml/v5/en/geojson (CAAML geojson with region polygons; 149 features; `properties.regions[0].regionID`). Checked 7 Dec 2026: bulletin valid 6 Dec 17:00 to 7 Dec 17:00 local. Region ids are `CH-4xxx`, as `source/app/avalanche.js` `slf` expects (`ids:/^CH-/`).
- **Proof (as `docs/five-more-areas/SLF.md` did for Zermatt):** each lift-station coordinate from the GTFS (official stop positions) was tested against the SLF polygons with a point-in-polygon check on the same file:
| Place (coordinate used) | SLF region id |
|---|---|
| Verbier (Médran 46.0936, 7.2337) | **CH-4115 Martigny - Verbier** |
| Mont-Fort / Col des Gentianes (46.0851, 7.3020), Tortin | CH-4115 |
| Bruson village (46.0666, 7.2190); Mayens de Bruson | CH-4115 |
| La Tzoumaz / Savoleyres (46.1447, 7.2331; 46.1224, 7.2190) | CH-4115 |
| Siviez, Plan du Fou, Combatzeline, Tracouet | CH-4115 |
| Haute-Nendaz télécabine (46.1799, 7.2912) | CH-4115 |
| Veysonnaz télécabine (46.1956, 7.3428) | CH-4115 |
| Thyon, Thyon 2000, Trabanta (Thyon side) | CH-4115 |
| Les Collons (Trabanta 46.1802, 7.3865), Les Masses | **CH-4122 Val d'Hérens** |
- **Result:** one id covers nearly everything: **`CH-4115`**. Add **`CH-4122`** for the Les Collons end (Télé-Thyon lifts east of Thyon). Neighbour: `CH-4116` Haut Val de Bagnes (not hit by any station; Mont-Fort summit and the Fionnay side are close: **confirm** with the Lead if the Mont-Fort summit should also list it).
- Sample 6-7 Dec bulletin: CH-4115 moderate (gliding snow, no distinct problem); CH-4122 low (persistent weak layers); CH-4116 low.
- Suggested `avalanche`: `source: ["slf"]`, `regionIds: ["CH-4115","CH-4122"]`. Credit and licence as in `docs/five-more-areas/SLF.md` (CC BY 4.0).
- Not checked: the 08:00 update rule is already in SLF.md.

## 4. Open questions for the owner
1. NV Remontées Mécaniques lift status: ask for written permission (info@nvrm.ch).
2. Verbier shuttle free/season: confirm on tmrsa.ch and the posted map; TMR line labels vs verbier.ch "L1-L7".
3. Sion - Thyon/Les Collons and a Thyon 2000 bus: not in the feed.
