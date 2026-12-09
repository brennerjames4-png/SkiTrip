# Chamonix: live status, transport, avalanche (E5)

Checked 7 Dec 2026 (pre-season). Each live source was fetched once. Items marked **confirm** were not settled. Files: `transport.json`, `terms.md`, `live_sample_cmb_infolive_page_parsed.json (removed 8 Dec 2026, see NOTES.md)` (the one live sample: lifts of every Chamonix zone plus 8 trails each, parsed from one GET).

## 1. Live status

### 1.1 Compagnie du Mont-Blanc info-live page (restricted)
- URL: https://www.montblancnaturalresort.com/en/info-live (also /fr/info-live). One plain GET, HTTP 200, 542 KB. A server-rendered Next.js page: the lift and run data are embedded in the HTML, so no separate JSON feed was found (none called). No `last-modified` read.
- Zones (tab ids): `aiguille-du-midi`, `montenvers-mer-de-glace`, `brevent`, `flegere`, `balme` (Le Tour - Vallorcine), `grands-montets`, `houches-saint-gervais`, plus small ones `la-vormaine`, `les-planards`, `les-chosalets`, `les-bossons`, and Megève zones (out of scope).
- Each lift: `{id, name, type, operating, openingStatus (OPEN | CLOSED | CLOSE_S | OUT_OF_PERIOD | FORECAST), lastModified, messagePoi (fr_FR/en_US text such as "Closed: Reopening on December 19th"), liftType, capacity, duration, altitudes, length}`. Each trail: `{id, name, openingStatus, trailLevel (GREEN/BLUE/...), groomingStatus, snowQuality, altitudes, length}`. Zone-level `openingStatus`, `openingDate`, `closingDate` (e.g. Brévent zone CLOSE_S 2026-12-18 to 2027-05-30).
- Ids are Lumiplan ids (`7473` TPH Aiguille du Midi, `8143` TPH Brévent, `8216` TC Flégère, `8250` TC Lognan, `8253` TC Bochard, `8185` TC Charamillon, `8186` TC Vallorcine, `398` TC Prarion, `397` TPH Bellevue, `8287` Montenvers train). Names are upper case with prefixes (TPH, TC, TSD, TS, TK); no official numbers. Match to E2 by normalised name or id.
- State on 7 Dec: Flégère 5 of 6 lifts and 11 of 23 runs open; Grands Montets 5 of 7 lifts open (TC Lognan and TSD La Herse closed) and 10 runs open; Brévent lifts closed; Aiguille du Midi closed ("Reopening on December 19th"); Les Houches all closed; Balme closed; Montenvers train open.
- Note for E2: the feed lists a **TC Lognan** (`8250`) at Grands Montets, status CLOSED today (a gondola in the feed, not "closed all winter"). Only an operator statement settles it; Brévent zone shows "FUNI 2000", "TPH Brévent", "TC Planpraz" but no separate Brévent-Flégère link lift (confirm).
- Coverage: the page has no Vallorcine-specific zone; Vallorcine gondola is `TC VALLORCINE` under Balme. Les Houches is part of CMB, so one page covers all four areas and the excursion lifts.
- Update rate: not stated; `lastModified` stamps seen were 1 Dec 2026. Page `generatedAt` weather stamp 2026-12-07T11:09.
- **Policy: see terms.md (restricts reuse): once a day at most or not at all; recommend not at all until the owner asks.** If allowed, one GET of /en/info-live per day, parse `openingStatus` per id.
- Not used: skaping webcam JSON, bulletinv3.lumiplan.pro, third-party lift-status sites.

## 2. Transport
See `transport.json` (16 lines, 11 lift_access rows). Summary:
- **Mont-Blanc Express** (SNCF TER, Saint-Gervais-Le Fayet to Vallorcine): open GTFS (ODbL, valid 6 Dec 2026 to 31 May 2027). Stops with coordinates: Chedde, Servoz, Vaudagne, Viaduc Sainte-Marie, Les Houches, Taconnaz, Les Bossons, Chamonix-Mont-Blanc, Les Praz de Chamonix, Argentière, Montroc-le-Planet, Vallorcine. Per stop first/last on a typical weekday, about 40 calls a day (roughly hourly per direction). Winter timetable from 13 Dec 2026 to 4 Apr 2027 (tourist-office page). Free Servoz-Vallorcine with the Carte d'hôte (tourist-office page; the Carte d'hôte page says it is "evolving": confirm).
- **Chamonix Mobilité bus** (operator Transdev; GTFS on transport.data.gouv.fr, Licence Ouverte 2.0): the GTFS found is **autumn 2026, valid to 18 Dec 2026 only**; no winter feed yet. So bus times are from the 2025/26 printed winter guide (`Guide-Hiver-Chamonix-2025-2026.pdf`), all rows confirm. Skibus SKI1 DIRECT (Le Prarion - Les Praz Flégère), SKI2 DIRECT (Chamonix Sud - Les Grands Montets), SKI3 DIRECT (Chamonix Sud - Le Tour/Balme), SKI12-SKI17; the guide says skibuses are free with a lift pass. Regular lines 1-13 paid (2.20 EUR single, 5 EUR day); night buses N1/N3/N4 4.50 EUR. 2025/26 ran from 20 Dec 2025; 2026/27 dates unknown.
- Area to bus lines (2025/26): Les Houches SKI1/13/16; Brévent SKI14/17; Flégère SKI1/15/17; Grands Montets SKI2/12/15; Balme SKI3/12/15.
- No GTFS for the Aiguille du Midi or Montenvers (lifts, see lift_access).
- Not done: 2026/27 winter times, per-stop times for lines 1, 2, 3, SKI12/13 and return directions of SKI14/15/17.

## 3. Avalanche region ids (Météo-France BRA)
- **Proposed: `"avalanche": {"source": "meteofrance", "regionIds": ["FR-03"]}`**
- Proof: point-in-polygon on the EAWS FR micro-regions (https://regions.avalanches.org/micro-regions/FR_micro-regions.geojson.json, 35 features): Chamonix centre, Le Brévent, La Flégère, Les Praz, Argentière, Grands Montets (Lognan), Le Tour, Balme, Vallorcine, Les Houches, Montenvers and Aiguille du Midi all fall in **FR-03** and nothing else. Aiguilles Rouges (Brévent/Flégère side) is therefore in FR-03 too: one id covers all four areas.
- Today's EAWS FR feed https://static.avalanche.report/eaws_bulletins/2026-12-07/2026-12-07-FR.json (one GET) contains FR-03 (35 ids FR-01..23 plus 40, 41, 64-70, 72-74): rating low below 3000 m and **moderate from 3000 m** on 7 Dec.
- FR-03 is the Mont-Blanc massif id by the pattern used for Paradiski (FR-05 Beaufortain, FR-06 Haute-Tarentaise...). **RNAME in `source/app/avalanche.js` lists only FR-06, 09, 10, 11**: FR-03 is not named there, so the app would show "FR-03". Add `'FR-03':'Mont-Blanc'` (name per Météo-France massif list; the feed itself carries no names). Not edited (not my file).
