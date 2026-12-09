# Chamonix: terms of use for live data (E5)

Checked 7 Dec 2026. Short quotes only. Nothing was signed up for or accepted; no cookie banner touched.

## Compagnie du Mont-Blanc (montblancnaturalresort.com) - live lift and run status
Legal notice: https://www.montblancnaturalresort.com/en/page/legal-mentions (publisher: Compagnie du Mont-Blanc, SA). Copyright section: any reproduction, representation, use or adaptation needs written consent; the visitor may use content only for "exclusively private purposes (family circle)". The notice has no clause on scraping or databases specifically.
robots.txt (https://www.montblancnaturalresort.com/robots.txt): only `User-Agent: *`, no Disallow rules, so /en/info-live is not blocked.
Verdict: **restricts reuse** (no open-data licence, private use only).

## Les Houches
Les Houches lifts (TPH Bellevue, TC Prarion, ski area) are on the same CMB page (zone "Houches - Saint-Gervais"); there is no separate operator feed. Same terms.

## Lumiplan
The page content is Lumiplan "infolive" data (ids such as idResort 989) and links a `bulletinv3.lumiplan.pro` bulletin. No public terms page for the data was read; the feed is not documented as open. Not called.

## Policy decision (owner rule, plan section 7)
Terms restrict reuse and there is no open licence: **once a day at most, or not at all.** Recommendation: **not at all until the owner asks CMB for written permission** (nobody was contacted). If the owner approves a once-a-day read, use the single `/en/info-live` GET (see live_and_transport.md), not 10-minute polling.

## Transport and avalanche data
- Chamonix Mobilité GTFS (autumn 2026): Licence Ouverte 2.0 (per transport.data.gouv.fr).
- SNCF TGV/Intercités/TER GTFS: ODbL (per transport.data.gouv.fr); credit SNCF; share-alike applies to a derived database, Lead to check how the app uses it.
- Chamonix tourist-office timetable PDFs: copyright of the issuer; used only to read times by hand, none copied wholesale.
- Météo-France BRA: Licence Ouverte 2.0 (already credited in app/avalanche.js).
