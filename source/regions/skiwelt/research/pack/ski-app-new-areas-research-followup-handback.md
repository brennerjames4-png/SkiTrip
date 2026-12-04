# SkiTrip new areas: research follow-up handback (3 Dec 2026)

Zip holds only changed files, in `<area>/research/<file>.json` layout. All edits are additive (new keys/rows, existing fields kept). Every JSON parses. Counts unchanged: PdS lifts 147, SkiWelt huts 74, Skicircus runs 138.

**Read this first: what limited this session.** The shell could not reach any GTFS or operator host (policy 403), so no GTFS feed was downloaded or parsed. All reads went through a page summariser. Flattened timetable PDFs could not be tied to stops, so per-stop times were NOT filled except 3 SkiWelt stops (flagged `confirm`). Nothing was guessed.

## Job A: bus stops, times, lift_access
| Area | Filled | Not filled |
|---|---|---|
| Skicircus | Line-level seasons, intervals (as windows), free-with-ski-pass for `vh-schoenleiten`, `sb-skibus-glemmtal`, `vh-mitterlengau`, `vh-12er-winterstart` (sources viehhofen.at, saalbach.com skibus) | Per-stop `first`/`last` for all 13 lines (set null); `lift_access` untouched (8 of 34 stops still set) |
| SkiWelt | `brixen-z` first times at 3 of 13 stops (Feuring 08:48, Tanzerabfahrt 08:20, Gondelbahnen Brixen 08:40, all `confirm`); new line `brixen-evening` (departures 17:15/18:15/19:15 from Gondelbahnen Brixen); Wörgl-Kitzbühel route towns (no times); 2 `lift_access` rows (lifts 1 and 11 -> "Gondelbahnen Brixen", `confirm`, assigned by name only) | Wilder Kaiser buses and Westendorf 2026/27 (no allowed source found); all other lifts |
| Portes du Soleil | Châtel lines 1-3 interval (15/20/15 min) and service window; Morgins ski bus dates, free, interval by period | Stop lists and times for all 11 lines; `lift_access` |

**Skicircus note:** `every_min` is null on lines where the interval changes by time of day; `every_min_windows` holds [from, to, minutes]. The converter will need to read that, or take a fixed value from you.

**GTFS pointers for the build session (none downloaded, licences not confirmed from here):**
- Austria (Skicircus, SkiWelt/VVT): Mobilitätsverbünde Österreich OG, data.mobilitaetsverbuende.at. Transitland attributes the VVT feed "Data source: Mobilitätsverbünde Österreich OG - data.mobilitaetsverbuende.at". The licence name was NOT confirmed; check on the portal before use.
- Haute-Savoie: transport.data.gouv.fr, "Réseau interurbain - Haute-Savoie (74)", GTFS_haute_savoie.zip, valid 2026-09-10 to 2027-08-31. Licence not shown for this dataset (sister Transdev Mont Blanc Bus datasets show Licence Ouverte 2.0). Also "Réseau urbain ARVI" (Arve valley, winter 2025-12-13 to 2026-04-19, old season). Morzine shuttles are not clearly in either.
- Switzerland: opentransportdata.swiss not checked.

## Job B: Portes du Soleil hours and seasons
- **Season dates** per resort added under `sector_seasons_2026_27` in `lifts_official.json` (operator page en.portesdusoleil.com openings, Swiss operator page skipass-pds-ch.ch, closing dates for Avoriaz/Morzine/Les Gets from seemorzine.com, a third-party site, flagged). Domain 19 Dec 2026 to 18 Apr 2027.
- **Lift hours: not found.** No page read states per-lift opening or last-ride times for 2026/27. The only lift time is Les Crosets chairlift 09:00-16:20 until 4 Dec (pre-season). skipass-pds-ch.ch "Teller Hours" are ticket-office hours, not lift hours. `hours` stays null on all 147 lifts. A resort-wide approximation for Avoriaz/Morzine (09:00-16:00; Prodains Express 09:00-17:00 for skiers) is recorded once under `hours_followup`, third-party, flagged.
- Conflict: one search snippet of the openings page said the domain opens 11 Dec; the page read in full says 19 Dec (11 Dec is Avoriaz). Châtel has no full-opening or closing date on the page. Torgon: operator page 19 Dec, an aggregator says 2 Jan 2027.
- lesgets.com not used.

## Job C: Skicircus names and zone A
- **Names: none exist to fill.** saalbach.com's own story says the numbering system replaced colloquial names; the guidance page lists numbers and zones only. `name` stays null on all 138 runs.
- **Length/drop:** not on any allowed page read; left null.
- **Zone A side:** no allowed source says Saalbach or Hinterglemm. The pack's own lift list puts zone-A lifts on both sides (A1, A2, A5, A6, A10-A12 Saalbach; A3, A4, A7-A9 Hinterglemm), so a single side cannot be derived. `sub_area` stays null with `confirm`.
- Added: zone letters A-L per the official page (no J).
All in a new key `followup_20261203` in `runs_official.json`.

## Job D
- **Salvenmoos: one hut, in Söll** (official page https://www.skiwelt.at/en/soell/info/salvenmoos.html: Alpengasthof, Salvenberg 13/14, 6306 Söll, Mon-Sun 10:00-16:00 from 2026-12-05 to 2027-04-04, info@salvenmoos.at, no phone; Scheffau not mentioned). **Answer for owner decision 5: drop the Scheffau row (feed id 427).** I kept the row, marked `duplicate_of_feed_id: 374`, so the count stays 74 (73 if dropped). The Söll row's source URL was wrong (a Keatalm page) and is corrected; the feed email differed from the page, page value used, old one recorded.
- **Torgon:** 6 current lifts from passionportesdusoleil.com (an enthusiast database, not the operator): Tronchey TSD4, Fignards, Chaux Longe, Djeu des Têtes, Conche 2000, Tour de Don. Stored apart under `torgon` in `lifts_official.json` (not merged into the 147; placement is owner decision 2). Altitudes, lengths, ride times: null. An aggregator says 7 lifts, so one is missing. **Runs: not found** from an allowed source (aggregator says 6 pistes).

## For the owner to ask (I contacted nobody)
1. Saalbach Bergbahnen / Skicircus: timetable data or GTFS for ski buses; which side zone A belongs to; official run lengths and drops.
2. Portes du Soleil lift operators (Avoriaz, Morzine/Les Gets, Châtel, Swiss resorts): per-lift first/last ride times 2026/27.
3. Morgins tourist office: "Schedule 2026-2027" ski bus PDF. Morzine tourist office: 2026/27 shuttle times and operator.
4. SkiWelt / Kitzbüheler Alpen: Wilder Kaiser and Westendorf 2026/27 timetables; stop for each lift.
5. Torgon operator: lift and run list with altitudes.

## Differences from the brief's "current state"
- Skicircus `transport.json` `first` is a free-text string on `sb-skibus-glemmtal`, and SkiWelt lines use `stops_towards_lift`/`village`; I filled a `stops` list alongside rather than renaming.
- Skicircus runs use key `no`, not `number`.
- Packs were read from the SkiTrip project docs, so I could not byte-compare them to your 3 Dec zip in Downloads.
- All reads were via a summariser, which flagged ambiguity on the Brixen folder; hence `confirm` on those times.
