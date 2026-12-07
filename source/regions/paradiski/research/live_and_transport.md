# Paradiski: live status, transport, avalanche (E5)

Checked 6 Dec 2026 (pre-season; opening 12 Dec 2026, La Plagne pre-opening 5-6 Dec). Each live source was fetched once. Items marked **confirm** were not settled.

Files: `transport.json`, `terms.md`, `live_sample_lumiplay_dynamic.json` (the one live sample, unmodified), `live_sample_lumiplay_ids.json` (static ids joined to it), `live_sample_lesarcs_page_parsed.json` (Les Arcs lift/run list parsed from one GET).

## 1. Live status

### 1.1 Lumiplay map feed (La Plagne): technical best source, terms restricted
- Map id for Paradiski: `e6302a83-ce5b-4717-bab8-4f282b1083d7` (from `GET https://public.lumiplay.link/interactive-map/v1/map/name/Paradiski`).
- Live: `GET .../map/<id>/dynamicPoiData?lang=en` (JSON, `cache-control: max-age=60`, `last-modified` 15:30 UTC when fetched). Shape: `{snow[], weather[], poi[]}`; `poi` is a list of sectors `{id, lifts[], trails[]}`; each lift/trail `{id, openingStatus (OPEN | CLOSED | OUT_OF_PERIOD), openingStatusCompl, operating, openings ["09:10 - 16:00"], msgType, message{en_US, fr_FR}}`. `snow[]` also carries an avalanche word (LOW) per sector.
- Static: `.../staticPoiData?lang=en` (216 KB): id, name, type, lift type, trail level, length, altitudes, capacity, ride duration, sectors and resorts. 556 items: 129 lifts (77 La Plagne, 52 Les Arcs), 397 trails, 27 links. **Useful for E1/E2** (official lengths, altitudes, capacity, names). Names are upper-case with stray full stops (`BORSELIERS.`), no official numbers: match by normalised name or by id.
- **Coverage gap:** today's dynamic response holds only the 12 La Plagne sectors (77 lifts, 220 trails). The 52 Les Arcs lifts are in the static list but **not in the dynamic response**. Confirm at opening whether they appear.
- State on 6 Dec: 7 La Plagne lifts OPEN (pre-opening, 09:10-16:00), 21 trails OPEN, rest OUT_OF_PERIOD.
- Update rate: 60 s cache. Policy: see terms.md (restricted: once a day at most or not at all).

### 1.2 Les Arcs: server-rendered page (restricted)
- https://en.lesarcs.com/practical-guide-les-arcs/ski-resorts-and-ski-lifts (one GET, plain HTML). Per sector (ARC 1600, 1800, 2000, Peisey-Vallandry, Villaroger, Espaces ludiques): `li.LiveSkiLiftItem` with `data-item-type` lift/trail, name, `time` hours, `data-status` (open/closed). Trails carry colour (`data-trail-color`) and type (DOWNHILL_SKIING, FUN_ZONE, SNOWPARK...). 52 lifts, 133 trails/areas. Totals 0/52 lifts, 0/115 pistes, 0/19 fun areas.
- Quirk: every trail has `data-is-open="true"` while `data-status="closed"`. Use `data-status` only. Names are title case, no numbers. **No Vanoise Express** and no La Plagne lifts on this page.
- Funicular row: Funiculaire 07:30-21:00, every 30 min.

### 1.3 La Plagne page
- skipass-laplagne.com/en/lift-opening-hours is a static CMS list (summer 2026 dates still shown). Not live. Live is in the Yuge app (Lumiplay). `en.la-plagne.com/encart-live/ajax` is a weather/snow widget, not lift status.
- seelaplagne.com (private resort site, not operator): has a lifts-status page; **not used**.

### 1.4 Recommendation
Do not build a live adapter on these until the owner decides (terms restrict reuse). If a once-a-day read is allowed: Lumiplay `dynamicPoiData` for La Plagne plus the lesarcs.com page for Les Arcs. Gap: Vanoise Express status (feed names `VANOISE EXPRESS MONTCHAVIN` / `PEISEY` exist in the static list). Season state otherwise from E2 dates.

## 2. Transport
See `transport.json`. Summary: La Plagne free shuttles (Centre-1800-Bellecôte every 15 min 08:30-23:15; Charmettes-Aime 2000 hourly 07:00-00:00; Soleil-Villages every 20 min 08:50-23:10), La Plagne gondolas as links (Belle Plagne 09:00-23:30, Télébus 08:45-23:30, Télémétro 08:00-01:00), Les Arcs shuttles (1600-1800, 1950-2000, Peisey-Vallandry, Chantel, Courbaton, Bourg town) free, Arc-en-Ciel funicular (7 min, 800 m climb, EUR 3 / 5 return, 07:30-21:00 every 30 min on the live page), Vanoise Express (winter hours not found). Open GTFS exists on transport.data.gouv.fr but is stale or unverified (Bourg-Saint-Maurice file: 2026 Jan-Mar only and possibly Courchevel stops; La Plagne file 2023-24). Times come from the official PDFs / pages. Not done: stop coordinates, middle-stop times for Arcs lines, Montalbert, regional S-lines.

## 3. Avalanche region ids (Météo-France BRA)
Format as in les-3-vallees / tignes-val-disere: `"avalanche": {"source": "meteofrance", "regionIds": [...]}` with the EAWS aggregate ids (FR-06 Haute-Tarentaise, FR-10 Vanoise; the aggregate feed for 6 Dec 2026 contains FR-05, 06, 09, 10, 11).
- **Proposed: `["FR-06", "FR-10"]`.**
- FR-06 Haute-Tarentaise: La Plagne, Les Arcs (a ski-info site; a Feb 2026 red alert on Haute-Tarentaise closed La Plagne and Les Arcs per Tourmag). Villaroger named in the Haute-Tarentaise alert (prefecture release quoted by Tourmag).
- FR-10 Vanoise: Champagny-en-Vanoise (same ski-info site).
- Placed by the verifier (6 Dec 2026, point-in-polygon on the EAWS FR micro-regions https://regions.avalanches.org/micro-regions/FR_micro-regions.geojson.json): La Plagne, Montalbert, Montchavin, Les Coches, Champagny = FR-10; Peisey-Vallandry, Les Arcs, Villaroger = FR-06. FR-05 is not needed. Sources: https://www.skiinfo.fr/haute-tarentaise/bulletin-neige, https://www.tourmag.com/Alerte-rouge-La-Plagne-Les-Arcs-et-Tignes-ferment-leurs-domaines-face-au-risque-d-avalanche-maximal_a130492.html, feed https://static.avalanche.report/eaws_bulletins/2026-12-06/2026-12-06-FR.json (one GET, status 200, ids FR-05/06/09/10/11 present, rating low).
