# Avalanche sources for the west areas: Andorra (Grandvalira), Bulgaria (Bansko), and the French massifs

Checked 7 Dec 2026 by card C (Foundation), branch `west/shared`. Code: `source/app/avalanche.js` (copied into the trip API by
`node db/sync_conditions.mjs`). Tests: `tests/conditions/west.test.mjs`. Fixtures: `tests/conditions/fixtures/` (README rows).

## Decisions

| Area | Decision | region.json |
|---|---|---|
| **Grandvalira** (AD) | **Not rated for now** (like Gudauri): no `avalanche` key. No Andorra source passes our rules today (below). | no `avalanche` key |
| **Bansko** (BG) | **Not rated**: no open machine-readable bulletin exists. | no `avalanche` key |
| **Alpe d'Huez** (FR) | `meteofrance`, `FR-12` Grandes-Rousses | `{"source":"meteofrance","regionIds":["FR-12"]}` |
| **Chamonix** (FR) | `meteofrance`, `FR-03` Mont-Blanc. Check Balme–Vallorcine (below). | `{"source":"meteofrance","regionIds":["FR-03"]}` |
| Verbier 4 Vallées (CH) | `slf`, as Zermatt (builder picks the CH-xxxx ids by polygon) | `{"source":"slf","regionIds":[...]}` |

With no `avalanche` key the page shows "There is no avalanche bulletin source for this area yet, so SkiTrip shows no off-piste
information here." (`cond.js`). The trip API answers 404 for conditions, and weather still works.

## Andorra: the candidates

### (a) Météo-France BRA "Andorre" through our `meteofrance` block: not available
- The EAWS FR aggregate our block reads (`https://static.avalanche.report/eaws_bulletins/<date>/<date>-FR.json`) has 35 bulletins on 7 Dec 2026: FR-01..FR-23, FR-40, FR-41, FR-64..FR-70, FR-72..FR-74. **FR-71 (Andorre) is missing**, and no AD- id is in it. The EAWS FR micro-region file (`https://regions.avalanches.org/micro-regions/FR_micro-regions.geojson.json`) has no FR-71 either.
- Météo-France does write a BRA for massif 71 "Andorre", but only as PDF (`BRA.ANDORRE.<ts>.pdf` on donneespubliques.meteofrance.fr), or through its DonneesPubliquesBRA API, which needs an account (the owner's call; see the comment in the `meteofrance` block). files.data.gouv.fr is off limits (robots.txt).
- So widening the `meteofrance` ids would give nothing. Not done. The block now says so in a comment.

### (b) Servei Meteorològic d'Andorra (meteo.ad) directly: no open feed, no licence
- https://www.meteo.ad/en/snowstate: three zones (North, Centre, South), European danger scale, problem, slopes, size, trend; snow depth by height; a PDF. Footer: made with Météo-France, to EAWS rules. On 7 Dec 2026 it shows a pre-season issue ("Prepared on 04/12/2026 13:36, valid until 09/12/2026"); regular bulletins "from around the start of December".
- Legal notice https://www.meteo.ad/en/legal: ownership (Government of Andorra), privacy, cookies. **Nothing on reusing data or content** (no licence, attribution or commercial-use terms).
- https://www.meteo.ad/en/json: a JSON forecast service by permission only (a form with contact details and a fixed IP). It covers the weather forecast; avalanche data isn't mentioned. Not applied for (that means contacting them).
- No Andorran open-data portal lists the bulletin (opendata.govern.ad / dadesobertes.govern.ad don't resolve).

### (c) EAWS: Andorra is its own provider (SMA), ids AD-01..AD-03: machine-readable, but not usable under our gates
- Feed: `https://static.avalanche.report/eaws_bulletins/<date>/<date>-AD.json` (CAAMLv6 JSON), converted from meteo.ad's own XML (`<date>-AD.raw.xml`, `<provider>Meteo.ad</provider>`). Provider in the file: "SMA", website https://www.meteo.ad/en/snowstate. Andorra (SMA-OECC) is listed as an EAWS member (https://www.avalanches.org/about/).
- Region names (https://regions.avalanches.org/micro-regions_names/en.json): **AD-01 North Zone, AD-02 Center Area, AD-03 South Zone**.
- **Grandvalira sectors by polygon** (`https://regions.avalanches.org/micro-regions/AD_micro-regions.geojson.json`, point in polygon):

  | Point | Zone |
  |---|---|
  | Pas de la Casa, Grau Roig, Soldeu, El Tarter, Canillo village, Canillo gondola top (El Forn), Tossa d'Encamp, Funicamp top | **AD-01** North Zone |
  | Encamp village / Funicamp base, Funicamp mid-line (about 42.548 N, 1.600 E) | **AD-02** Center Area |
  | Andorra la Vella | AD-03 South Zone (not Grandvalira) |

  So the zones do **not** split Pas de la Casa/Grau Roig from Soldeu/Canillo: all of the skiing is AD-01; only the Encamp valley end (Funicamp lower part) is AD-02. If a source is ever wired, Grandvalira takes `["AD-01","AD-02"]` (the builder confirms with the real lift lines). Ordino Arcalís and Pal Arinsal (out of scope) are AD-01.
- **Why it is not wired:**
  1. **The 24 h gate can never pass during ski hours.** The converted file has only the issue *date*: `publicationTime` is always `<issue date>T00:00:00+01:00`, valid 16:00 that day to 15:59 the next (checked on 13 Jan, 5 Feb, 17 Feb, 5 Mar and 7 Dec 2026). Our rule "published 24 h ago or less" then holds only from 16:00 to midnight on the issue day; at 09:00 on the ski day every bulletin is 33 h "old" and the area would show "No current avalanche bulletin" all day. Changing the gate for one source would mean guessing a publication time, which the rules forbid. Test: `west.test.mjs` "SMA (Andorra) via EAWS".
  2. **No reuse licence** from SMA (b above). Vorarlberg (`at-08`) is the precedent for facts only without a licence, but that needed the owner's OK and still depends on 1.
  3. **Thin and ambiguous content:** one or two ratings per zone with no elevation (meteo.ad's "3damunt2" = 3 above / 2 below becomes `considerable` + `moderate` without the height), no problems, no tendency. Pre-season the source sends `idstate 0`, which the aggregate writes as `no_snow`, and our scale reads `no_snow` as low (level 1): wiring it would need `no_snow` from this source treated as not rated.
- **Sample fetched today** (7 Dec 2026, 11:02 UTC): `2026-12-07-AD.json` = three bulletins `AD-01/02/03_2026-12-06`, `no_snow`, `publicationTime 2026-12-06T00:00:00+01:00`, valid 2026-12-06 16:00 to 2026-12-07 15:59 local (fixture `ad-sma-eaws-2026-12-07.json`). An in-season sample: `ad-sma-eaws-2026-02-17.json` (high in AD-01, considerable in AD-02/03).

### (d) Catalonia (ICGC, EAWS ES-CT) and Aran (ES-CT-L): don't cover Andorra
ICGC's bulletin covers the Catalan Pyrenees in 7 zones (Aran–Franja Nord Pallaresa, Ribagorçana–Vall Fosca, Pallaresa, Perafita–Puigpedrós, Vessant Nord Cadí–Moixeró, Prepirineu, Ter–Freser). Perafita–Puigpedrós borders Andorra but no zone covers it. ICGC data are CC BY 4.0 (https://www.icgc.cat/en/ICGC/Public-Information/Transparency/Re-use-information). Not useful for Grandvalira.

### How Grandvalira could get a bulletin later (owner's call, go-live list)
1. Ask SMA (meteo.ad) for reuse terms and a feed with the real publication time; or ask the EAWS/avalanche.report converter to keep the time. Either means contacting someone: the owner decides.
2. Or the Météo-France API account (DonneesPubliquesBRA) with a `meteofrance-api` adapter for massif 71 (sketched in the `meteofrance` comment).
Then: a new source block owning `^AD-` (facts only unless a licence allows prose, `no_snow` → not rated for this source, credit "Avalanche danger for Andorra: Servei Meteorològic d'Andorra (meteo.ad)"), `node db/sync_conditions.mjs`, and `avalanche: {"source": "<key>", "regionIds": ["AD-01","AD-02"]}` on Grandvalira.

## Bulgaria: no open feed, Bansko ships not rated
- **EAWS:** no Bulgarian member (https://www.avalanches.org/about/), no BG micro-regions (`https://regions.avalanches.org/micro-regions/BG_micro-regions.geojson.json` is 404), no `<date>-BG.json` in the EAWS bulletin folder.
- **Bulgarian Avalanche Association** (report.avalanche.bg, "official avalanche forecast for Bansko, Vitosha and Rila Lakes"): a disclaimer must be accepted before the forecast shows (not accepted: we don't accept terms); server-rendered HTML, no API, CAAML or JSON; avalanche.bg says "All rights reserved".
- **Mountain Rescue Service** (pss-bg.bg, Bulgarian Red Cross): the avalanche page shows no data for Pirin (last entry 21 Jan 2022); warnings are news posts and Facebook. Its RSS/WordPress API carries news, not danger levels; copying text needs written consent or a "Source:" credit.
- **NIMH** (meteo.bg): snow depth by station once a day, no avalanche bulletin.
- So no source; no code. Bansko: no `avalanche` key; its `NOTES.md` says why (builder).

## The French massifs for the new French areas
Checked by point in polygon against `FR_micro-regions.geojson.json` and in today's FR aggregate (both present, issued 6 Dec 16:00 local, valid to 7 Dec 18:00):
- **Alpe d'Huez: FR-12 Grandes-Rousses.** Alpe d'Huez, Pic Blanc, Sarenne, Vaujany, Oz, Auris, Villard-Reculas all inside. 7 Dec: low.
- **Chamonix: FR-03 Mont-Blanc.** Chamonix, Brévent, Flégère, Grands Montets, Le Tour, Les Houches, Aiguille du Midi all inside. A point at 46.03 N, 6.99 E (Col de Balme side towards Vallorcine) fell **outside every FR polygon**, likely on the Swiss side: the Chamonix builder checks the Balme lifts; if any are in Switzerland, add the SLF id (`"source":["meteofrance","slf"]`). 7 Dec: moderate above, low below.
- `RNAME` in `avalanche.js` now names FR-03 "Mont-Blanc" and FR-12 "Grandes-Rousses" (the EAWS names; the aggregate gives no names). No existing area uses either id.
- Météo-France stays `prose:false` (ratings and most exposed aspects + link). Its `link` is the Alpes du Nord page, which is right for both Isère (Alpe d'Huez) and Haute-Savoie (Chamonix).
- Attribution line (unchanged): "Avalanche danger for the French areas: Source: Météo-France (BRA), Licence Ouverte 2.0, via the EAWS aggregate on avalanche.report; only the ratings and most exposed aspects are shown."
