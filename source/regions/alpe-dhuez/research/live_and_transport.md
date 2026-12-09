# Alpe d'Huez: live status, transport, avalanche (E5)

Checked 7 Dec 2026 (opening 5 Dec 2026 to 25 Apr 2027 per the ski-pass office listing). Items marked **confirm** were not settled.
Files: `transport.json`, `terms.md`. **No live_sample file**: no allowed live source (see 1).

## 1. Live status
- **Operator status panel:** the lift-times page https://skipass.alpedhuez.com/en/ski-lift-opening-times/ embeds an iframe from `https://live.aten-altitude.com/alpehuez/` (ATEN, "Informations neige"). Its robots.txt is `Disallow: /`, so it is **blocked: not used, no sample**. (One GET of the panel page happened by mistake; content discarded, nothing recorded from it. See terms.md.)
- **Is the status table an image?** On skipass.alpedhuez.com the lift-times page only holds that iframe; E1's finding of an image is not contradicted.
- **Lumiplan / Lumiplay (like Paradiski):** the operator app is Lumiplan, but **no Alpe d'Huez Lumiplay map id was found** (name guesses 404/400; nothing on the official pages). Not found, so no feed documented.
- **Full run list with colours (111 runs: green 34, blue 31, red 30, black 16): NOT obtained.** No allowed source gives it. Nothing from this card helps E1.
- **Decision:** terms restrict reuse (SATA legal notice names databases) and the panel is robots-disallowed: **no live polling at all.** Season state from E2 dates. Owner may ask SATA Group for a feed.

## 2. Transport
See `transport.json`. Summary:
- Résalp free shuttles, 5 lines in the open GTFS (ODbL, valid 2026-12-05 to 2027-04-25), 25 stops with coordinates, all inside Alpe d'Huez village (Huez Bas to Altiport): Huez line (first 07:15, hourly-ish loop, last arrival 19:05), Héliotropes (07:15-18:05, about every 25 min), Altiport (08:05-18:25, every 30 min), Nocturne (19:10-23:30, hourly), start/end-of-season line (feed name is winter 2022-23: **confirm**). The tourist office says four lines run (the feed has five).
- Free resort lifts (tourist office): Télécentre (Place Jean Moulin / tourist office to Grandes Rousses 1800), Alpe Express (Place Paganon to Eclose and Bergers), Huez Express (Huez village to Alpe d'Huez). Hours 8:00-18:00 in the 2025-26 leaflet (a search snippet; 2026-27 hours not read: **confirm**).
- **Oz link:** Eau d'Olle Express gondola, Allemont to Oz 3300, 8 min, daily 08:30-18:00, 5 Dec 2026 to 25 Apr 2027, weather permitting; in the Oz-Vaujany or Alpe d'Huez Grand Domaine pass; EUR 1.80 pedestrian with skipass, EUR 2.50 otherwise; 217 free covered parking spaces (alpes-isere.com).
- **Vaujany link:** Vaujany-Montfrais cable car (from a search snippet, Vaujany tourist office 2026): opens access to the Alpe d'Huez area, free for pedestrians; times not found: **confirm**.
- **Auris, Villard-Reculas:** no link found: **confirm**.
- **Isère buses:** Transaltitude 38 GTFS exists (ODbL + specific conditions, valid 2026-11-28 to 2027-04-25) but api.oura3.cityway.fr did not answer twice; not read. Regional cars (ex TransIsère) not read. Not done: valley bus lines, village-to-village shuttles for Oz/Vaujany/Auris/Villard.
- Blocked: auvergnerhonealpes-tourisme.com (403), alpes-isere.com/?p=157348 (500 once).

## 3. Avalanche (Météo-France BRA)
- Format: `"avalanche": {"source": "meteofrance", "regionIds": ["FR-12"]}`.
- **Proposed: `["FR-12"]`** (Grandes Rousses). The EAWS micro-region file https://regions.avalanches.org/micro-regions/FR_micro-regions.geojson.json (one GET) puts these points inside FR-12: Alpe d'Huez resort and Huez village (feed coordinates), and rough centres for Pic Blanc, Sarenne, Auris, Oz, Vaujany, Villard-Reculas and the Dôme des Rousses. Only Allemont (valley gondola base) falls in FR-08 (Belledonne), not needed. **Oisans (FR-15) is not needed** for any point tested. Caveat: points other than Alpe d'Huez were rough, not surveyed: confirm with lift-station coordinates in the build.
- Feed for 7 Dec 2026 (https://static.avalanche.report/eaws_bulletins/2026-12-07/2026-12-07-FR.json, one GET, 200): FR-12 present, rating low.
- **Builder edit:** `RNAME` in source/app/avalanche.js has no FR-12; add `'FR-12':'Grandes Rousses'` (name from the BRA massif list; the feed's own name was not read: confirm).
