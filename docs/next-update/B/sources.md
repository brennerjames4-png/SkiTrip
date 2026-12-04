# B. Avalanche bulletin sources per area (W2)

Written by W2 on 2 Dec 2026 (start of the season). This file covers research and fixtures only: no app code, no accounts, nobody contacted. Every fact links to its source. Anything not confirmed is marked `"confirm": true`. Fixtures and their exact URLs are in `tests/conditions/fixtures/README.md`.

## Summary

| Area | Issuer(s) | Region IDs (share of lift/run points) | Machine feed (tested 2 Dec) | Licence | Status |
|---|---|---|---|---|---|
| campiglio-dolomiti | Euregio: Avalanche Warning Service Trentino (Meteotrentino) | IT-32-TN-04 (68%), IT-32-TN-19 (28%), IT-32-TN-05 (5%) | Euregio CAAMLv6 JSON: works, current | CC BY 4.0, commercial use OK | **Ready** |
| livigno | AINEVA, for Centro Nivometeorologico ARPA Lombardia | IT-25-SO-03 (100%) | AINEVA CAAMLv6 JSON: works, current | CC BY 4.0 | **Ready** |
| ski-arlberg | Euregio/LWD Tirol (St Anton, St Christoph, Rendl) + LWD Vorarlberg (Lech, Zürs, Stuben, Warth–Schröcken) | AT-07-07 (25%), AT-07-10 (8%); AT-08-03-02 (48%), AT-08-03-01 (15%), AT-08-04 (3.5%), AT-08-02 (0.1%) | Tirol: Euregio JSON works. Vorarlberg: CAAMLv6 JSON on lawinen-warnung.eu works, current | Tirol CC BY 4.0. **Vorarlberg: no licence found, `"confirm": true`** | Tirol ready; **Vorarlberg gap (licence)** |
| les-3-vallees | Météo-France (BRA) | FR-10 Vanoise (99%), FR-09 Maurienne (1%, Orelle) | MF API needs an account: **not tested** (owner). Keyless EAWS CAAML copy: reachable, but **stale on 2 Dec** | Licence Ouverte 2.0 | **Gap: owner creates the MF API account** |
| tignes-val-disere | Météo-France (BRA) | FR-06 Haute-Tarentaise (97%), FR-10 Vanoise (2.6%, Grande Motte/Palet), FR-11 Haute-Maurienne (0.7%, Pissaillas) | as above | Licence Ouverte 2.0 | **Gap: as above** |

How the region IDs were found: each area's lift and run points (`source/regions/<slug>/data.json`, converted with `region.json` origin/kx/ky) were tested against the current EAWS micro-region polygons ([gitlab.com/eaws/eaws-regions](https://gitlab.com/eaws/eaws-regions), `public/micro-regions/*`, CC0 1.0 per its [LICENSE](https://gitlab.com/eaws/eaws-regions/-/raw/master/LICENSE)). Polygons with an `end_date` before today were left out. A second check on the bbox alone added these regions, which hold no lifts: IT-32-TN-01 (Campiglio, Presanella side), CH-7115 (Livigno, Swiss corner), AT-07-01 (Arlberg, Allgäu Alps East).

`region.json` should gain (PLAN 5.2):
```
campiglio-dolomiti: avalanche: {source: "euregio", regionIds: ["IT-32-TN-04","IT-32-TN-19","IT-32-TN-05"]}
livigno:            avalanche: {source: "aineva", regionIds: ["IT-25-SO-03"]}
ski-arlberg:        avalanche: {source: ["euregio","at-08"], regionIds: ["AT-07-07","AT-07-10","AT-08-03-01","AT-08-03-02","AT-08-04","AT-08-02"]}
les-3-vallees:      avalanche: {source: "meteofrance", regionIds: ["FR-10","FR-09"]}
tignes-val-disere:  avalanche: {source: "meteofrance", regionIds: ["FR-06","FR-10","FR-11"]}
```

---

## 1. Euregio (Campiglio; Arlberg Tirol side)

- **Issuer**: the Euregio avalanche report, made jointly by the warning services of Tirol, South Tyrol and Trentino (plus Carinthia, which now appears in the file as AT-02-*). Imprint: Office of the Tyrolean Provincial Government ([imprint](https://lawinen-warnung.eu/content/more/imprint/de.html)).
- **Feeds** (CAAMLv6 JSON, also XML; 7 languages):
  - Latest: `https://static.avalanche.report/bulletins/latest/EUREGIO_en_CAAMLv6.json`, which redirects to `avalanche.report/bulletins/latest/...` ([open-data page](https://avalanche.report/more/open-data); content file [en.html](https://avalanche.report/content/more/open-data/en.html)).
  - By date (path date = the ski day it covers): `https://avalanche.report/bulletins/<date>/<date>_EUREGIO_en_CAAMLv6.json` (the PLAN 12 example, tested).
  - Per province: `https://avalanche.report/bulletins/{date}/{date}_AT-07_{lang}_CAAMLv6.json` and `..._IT-32-TN_...` ([EAWS outline properties](https://gitlab.com/eaws/eaws-regions/-/raw/master/public/outline_properties/index.json)). One EUREGIO fetch covers both Campiglio and Tirol-Arlberg.
- **Publish and update times**: daily at 17:00 local, valid for the next 24 h ([Land Tirol](https://www.tirol.gv.at/presse/meldungen/meldung/taeglicher-euregio-lawinenreport-startet/); [Euregio](https://europaregion.info/euregio/aktuelles/news/details/euregio-lawinenreport-informiert-wieder-taeglich-ueber-lawinensituation)). In last season's files, `publicationTime` was 16:00Z, or 15:00Z after the switch to summer time, with `validTime` running 17:00 to 17:00 local. Morning updates appear as `unscheduled: true`, published between 06:00Z and 07:32Z on 10 of the 47 days sampled (every third day, 1 Dec 2025 to 18 Apr 2026). There is no fixed morning slot: `"confirm": true` for any regular 08:00 update.
- **Licence**: bulletins are **CC BY 4.0**, including commercial use. The rights holder is the service for each region ([open data](https://avalanche.report/more/open-data)). The same page sets conditions:
  - Anything shown *as the bulletin* must be unchanged.
  - Changes must be marked, and our own additions (for example the snow-quality table) must be clearly separate from the official content.
  - Nothing may suggest endorsement.
  - Cite the source and link to it.
  - Attribution wording: "Avalanche Warning Service of the Province of Tyrol" / "Avalanche Warning Service of the Autonomous Province of Trento".
  - **Fair use**: requests need a unique User-Agent. Bulk fetching should avoid peak times. Check freshness before use, because bulletins can change at any time.
  - The page explicitly **does not** cover other EAWS members' bulletins shown in aggregated form, the EAWS icons, or third-party photos.
- **robots.txt**: none. `avalanche.report/robots.txt` returns the app shell and `static.avalanche.report/robots.txt` returns 404. The fair-use policy above allows direct requests from apps.
- **Fetch on 2 Dec 2026 (14:40Z)**: 200 OK, 10 bulletins, `publicationTime` 2026-12-01T16:00Z, valid until 2026-12-02T16:00Z.
  - Campiglio (TN-01/04/05/19): low below 2500 m, moderate above. Problems: wind slab ≥2500 m (all aspects), persistent weak layers ≥2600 m (W–N–E). Tendency steady.
  - Tirol-Arlberg (AT-07-07/-10, in a 14-region bulletin): low below 2400 m, moderate above. Problem: persistent weak layers 2400–2900 m (W–N–E). Tendency steady.
- **Fields** (checked in the live file and the fixtures):

| Need | Present? | Where |
|---|---|---|
| Danger by elevation band + boundary | yes | `dangerRatings[].mainValue`, `.elevation.lowerBound/upperBound`. Bounds are strings and can be `"treeline"`. |
| Problems: aspects, elevation, frequency, size | yes | `avalancheProblems[].problemType/aspects/elevation/frequency/avalancheSize/snowpackStability`. `elevation` can be `{}`. |
| Tendency | yes | `tendency[].tendencyType` (steady/increasing/decreasing) + `validTime` |
| Publication time / validity | yes | `publicationTime`, `validTime`, `unscheduled` |
| Human link | yes | `https://avalanche.report/simple/<date>/EUREGIO_en.html` (tested 200). App route `https://avalanche.report/bulletin/<date>`, `"confirm": true` (it's a single-page app, so it can't be checked by fetch). |

## 2. AINEVA / ARPA Lombardia (Livigno)

- **Issuer**: Centro Nivometeorologico (CNM) of ARPA Lombardia, published on the AINEVA platform, an ALBINA instance ([AINEVA open data](https://bollettini.aineva.it/content/more/open-data/en.html); [about](https://bollettini.aineva.it/content/more/about/en.html)).
- **Region**: Livigno is entirely in **IT-25-SO-03** (Eastern Retiche Alps), whose current polygon starts on 2025-11-03 ([eaws-regions IT-25](https://gitlab.com/eaws/eaws-regions/-/raw/master/public/micro-regions/IT-25_micro-regions.geojson.json)). eaws-regions also has a separate **IT-25-SO-LI "Livigno"** region (added 2026-04-01, [commit history](https://gitlab.com/eaws/eaws-regions/-/commits/master/public/micro-regions/IT-25-SO-LI_micro-regions.geojson.json)). It lists three issuers: ALPSOLUT (a local bulletin on [livigno.eu](https://www.livigno.eu/en/avalanche-bulletin)), AINEVA (feed `.../{date}_IT-25-SO-LI_{lang}_CAAMLv6.json`) and METEOMONT Carabinieri ([outline properties](https://gitlab.com/eaws/eaws-regions/-/raw/master/public/outline_properties/index.json)). **The AINEVA IT-25-SO-LI feed returns 404 today.** It is also absent from the archive folders checked (2026-01-15, 02-15, 03-15, 04-01, 04-10). All Lombardy bulletins checked use IT-25-SO-03. Recommendation: use IT-25-SO-03, and add IT-25-SO-LI if it ever starts publishing, `"confirm": true`. The ALPSOLUT bulletin is a web page with no feed and unknown reuse terms: don't use it.
- **Feeds** (CAAMLv6; en/de/it/fr):
  - Latest: `https://bollettini.aineva.it/albina_files/latest/IT-25_en_CAAMLv6.json`
  - By date: `https://bollettini.aineva.it/albina_files/{date}/{date}_IT-25_en_CAAMLv6.json` (both tested 200; pattern from [outline properties](https://gitlab.com/eaws/eaws-regions/-/raw/master/public/outline_properties/index.json))
  - The same data appears in the EAWS aggregate `https://static.avalanche.report/eaws_bulletins/<date>/<date>-IT-25.json` (identical bulletin IDs). Use AINEVA's own feed, because it carries the CC BY grant.
- **Times**: `publicationTime` 16:00Z (17:00 local) the evening before. `validTime` runs 23:00Z to 23:00Z, which is the local calendar day (observed in the live file and the fixtures). AINEVA publishes "roughly December to May" ([about](https://bollettini.aineva.it/content/more/about/en.html)). Lombardy was already publishing on 2 Dec.
- **Licence**: **CC BY 4.0** for all bulletin data, and ownership stays with the producing administration: for Lombardy, the CNM of ARPA Lombardia ([open data](https://bollettini.aineva.it/content/more/open-data/en.html)). AINEVA's legal notice adds two conditions: don't change content in a way that harms its integrity or misattributes it, and don't imply affiliation ([legal notice](https://bollettini.aineva.it/content/more/imprint/en.html)).
- **robots.txt**: none (`/robots.txt` returns the app shell).
- **Fetch on 2 Dec 2026**: 200 OK. IT-25-SO-03 is in a 6-region bulletin published 2026-12-01T16:00Z, valid 2 Dec. Danger: low below 2200 m, moderate above. Problems:
  - wind slab ≥2200 m (all aspects, few, size 2)
  - persistent weak layers ≥2500 m (W–N–E, few, size 2)
  - wind slab 1700–2200 m (size 1)
  
  Tendency steady.
- **Fields**: the same CAAMLv6 fields as Euregio, all present, plus `travelAdvisory` and `weatherForecast`. Human link: `https://bollettini.aineva.it/bulletin/latest` (named on the [about page](https://bollettini.aineva.it/content/more/about/en.html)). The dated PDF `https://bollettini.aineva.it/albina_files/<date>/<date>_IT-25_en.pdf` was tested 200.

## 3. LWD Vorarlberg (Arlberg: Lech, Zürs, Stuben, Warth–Schröcken)

- **Issuer**: Lawinenwarndienst (LWD) of the Landeswarnzentrale Vorarlberg ([warning portal](https://warnung.vorarlberg.at/vtgdb/dist/index.html#//lwd_lagebericht_en.html)).
- **Why two issuers for Arlberg**: by lift/run points, the Vorarlberg regions AT-08-03-02 Lechquellen Mountains (48%) and AT-08-03-01 Lechtal Alps Vorarlberg (15%) cover most of the area. Tirol covers St Anton/Rendl (AT-07-07 Lechtal Alps West 25%, AT-07-10 Verwall Central 8%).
- **Feeds** (CAAMLv6 JSON/XML, en/de):
  - Latest: `https://static.at-08.lawinen-warnung.eu/bulletins/latest/AT-08_en_CAAMLv6.json`
  - By date: `https://static.at-08.lawinen-warnung.eu/bulletins/{date}/{date}_AT-08_en_CAAMLv6.json` (both tested 200; `static.lawinen-warnung.eu/...` redirects here; pattern from [outline properties](https://gitlab.com/eaws/eaws-regions/-/raw/master/public/outline_properties/index.json))
  - Also in the EAWS aggregate `https://static.avalanche.report/eaws_bulletins/<date>/<date>-AT-08.json`
- **Times**: on 2 Dec, `publicationTime` was 2026-12-01T16:53:12Z, valid 17:00 to 17:00 local. In last season's sample the scheduled issue was 16:00Z / 15:00Z, with morning updates (`unscheduled: true`) around 06:00Z. An older press item says reports usually appear by 07:45 ([vol.at](https://www.vol.at/sicher-durch-den-winter/3779465)), which suggests that described an earlier morning-only routine, `"confirm": true`.
- **Licence**: **not found**, `"confirm": true`.
  - The avalanche.report licence explicitly excludes other EAWS members' bulletins ([open data, "Not covered by this license"](https://avalanche.report/more/open-data)).
  - lawinen-warnung.eu is run by Land Tirol. Its open-data page states CC BY 4.0, but the text describes the Euregio files ([lawinen-warnung.eu open data](https://lawinen-warnung.eu/content/more/open-data/en.html)), so it doesn't establish Vorarlberg's terms.
  - data.gv.at has no Vorarlberg avalanche dataset: a search for "lawinen" returned Tirol datasets only ([data.gv.at search API](https://www.data.gv.at/api/hub/search/search?q=lawinen&filter=dataset)).
  - Bulletin PDFs reportedly carry "© Landeswarnzentrale Vorarlberg" (search snippet of a [2025 PDF](https://static.lawinen-warnung.eu/bulletins/2025-01-14/2025-01-13_16-00-00/2025-01-14_AT-08_de.pdf)), `"confirm": true`.
  - **Owner decision needed**: ask LWD Vorarlberg for reuse terms (contact listed in the outline properties). Until then, the safest option is to show Vorarlberg's danger level and problems as facts with a link out, or link out only. The fixture keeps only structured facts, with the prose stripped.
- **robots.txt**: none (`static.at-08.lawinen-warnung.eu/robots.txt` returns 404). `warnung.vorarlberg.at/robots.txt` returns 404 too.
- **Fetch on 2 Dec 2026**: 200 OK. AT-08-03-01/03-02/04/02 are in a 7-region bulletin: moderate with no elevation split. Problems: persistent weak layers ≥2400 m (W–N–E, few, size 2) and gliding snow ≤2200 m (E–S–W, size 2). Tendency steady.
- **Fields**: all CAAMLv6 fields are present, but problems sometimes lack `frequency`, `avalancheSize` and `snowpackStability` (fixtures from 2026-03-10 and 2026-02-17). Human link: the [warning portal](https://warnung.vorarlberg.at/vtgdb/dist/index.html#//lwd_lagebericht_en.html). The dated German PDF `https://static.at-08.lawinen-warnung.eu/bulletins/<date>/<date>_AT-08_de.pdf` was tested 200 (the English PDF returns 404).

## 4. Météo-France BRA (Les 3 Vallées, Tignes–Val d'Isère)

- **Issuer**: Météo-France, BRA (Bulletin d'estimation du Risque d'Avalanche), one per massif. Massif IDs: 6 Haute-Tarentaise, 9 Maurienne, 10 Vanoise, 11 Haute-Maurienne ([format description, annex 1](https://static.data.gouv.fr/resources/archive-des-bulletins-avalanches/20260805-132029/donnees-expertisees-descriptif-bulletin-avalanche-format-xml-20260805.pdf)). EAWS IDs FR-06/09/10/11 match these numbers.
- **Real-time feed**: the **DonneesPubliquesBRA** API on the Météo-France API portal requires authentication ([portal](https://portail-api.meteofrance.fr/web/fr/api/DonneesPubliquesBRA); [MF open-data docs](https://confluence-meteofrance.atlassian.net/wiki/spaces/OpenDataMeteoFrance/pages/874741792/Donn+es+expertis+es)). **Not tested. No account created. The owner must create the account (PLAN 12, open question 3).** Rate limits and the exact key/token flow: `"confirm": true`.
- **Times**: issued daily around 16:00, early November to end of May. Valid until D+1 18:00 ([format description](https://static.data.gouv.fr/resources/archive-des-bulletins-avalanches/20260805-132029/donnees-expertisees-descriptif-bulletin-avalanche-format-xml-20260805.pdf), p.1–2). Fixtures show `DATEDIFFUSION` between 15:43 and 16:29 local.
- **Licence**: **Licence Ouverte / Open Licence 2.0**. Both data.gouv.fr datasets carry `lov2` ([archive dataset](https://www.data.gouv.fr/datasets/archive-des-bulletins-avalanches); [BRA dataset](https://data.gouv.fr/en/datasets/bulletin-destimation-du-risque-davalanche)), and MF's access conditions name the Etalab Licence Ouverte with "Météo-France" as source ([MF open-data docs](https://confluence-meteofrance.atlassian.net/wiki/spaces/OpenDataMeteoFrance/pages/874741792/Donn+es+expertis+es)). That page's licence statement is general, not BRA-specific, so the API's own terms of use (CGU) are `"confirm": true` once the account exists.
- **Archive (fixtures only, not live)**: `https://files.data.gouv.fr/meteofrance/data/BULLETIN/BRA/YYYY/MM/DD/xml/<Massif>_<YYYYMMDDhhmmss>.xml` (PDF alongside in `/pdf/`). Both are open with no key.
  - It is about **24 h behind**: the 30 Nov bulletin was uploaded 2026-12-01T15:57Z, and on 2 Dec at 14:50Z the `2026/12/` folder was still empty. The rule "no bulletin or older than 24 h: no off-piste content" makes it useless live.
  - **`files.data.gouv.fr/robots.txt` is `Disallow: /` for all agents**, so the app must not poll it. Note: W2 used a small script for the fixture search: about 50 index pages and about 150 XML files, User-Agent identified, 0.15 s between requests. That was one-off research, not app use.
- **Keyless alternative (not recommended as primary)**: the EAWS aggregate `https://static.avalanche.report/eaws_bulletins/<date>/<date>-FR.json` (PLAN 12 pattern) is a CAAMLv6 conversion of the BRA.
  - It is not an MF channel, and avalanche.report grants no rights over it ([not covered](https://avalanche.report/more/open-data)). The underlying content is still MF's Licence Ouverte data.
  - The conversion keeps danger by elevation, the "most exposed aspects" (`dangerRatings[].aspects`, `customData.MeteoFrance.avalancheProneLocation`) and the prose. It has **no `avalancheProblems` and no `tendency`**.
  - In the 2026-03-05 file, the above-2200 m "earlier" rating is labelled `later`, so the time periods are not reliable.
  - **On 2 Dec 2026 its FR-06/09/10/11 entries were the 30 Nov issue (valid only until 1 Dec 18:00), so they were stale.** Whether MF issued a northern-Alps BRA on 1 Dec can't be checked without the API or until the archive catches up: `"confirm": true`.
- **Other MF endpoint**: EAWS lists `rwg.meteofrance.com/gdss/v1/metronome_bra/blob?...BRA_{micro_region}.xml` ([outline properties](https://gitlab.com/eaws/eaws-regions/-/raw/master/public/outline_properties/index.json)). It answered 401 "you must provide a token". It belongs to meteofrance.com, not the open-data API: don't use it.
- **Fields in the MF XML** (fixtures `*.bra.xml`; [format description](https://static.data.gouv.fr/resources/archive-des-bulletins-avalanches/20260805-132029/donnees-expertisees-descriptif-bulletin-avalanche-format-xml-20260805.pdf)):

| Need | Present? | Where |
|---|---|---|
| Danger by elevation band + boundary | yes | `CARTOUCHERISQUE/RISQUE`: `RISQUE1` (below), `RISQUE2` (above), `ALTITUDE` (boundary), `RISQUEMAXI`. `LOC1/LOC2` can also be a geographic split (E/W or S/N). Other `<RISQUE DATE=…>` elements are a 7-day history. |
| Change during the day | yes | `EVOLURISQUE1/2` (the level the risk moves to) |
| Problems with aspects + elevation | **partly** | Problem types are only `STABILITE/SitAvalTyp SAT1/SAT2`, as codes 1–6. The mapping to EAWS problems is in a pictogram file not in the description, `"confirm": true`. Observed: SAT 4 occurs in spring and SAT 1 on big new-snow days, consistent with 1 = new snow, 2 = wind slab, 3 = persistent, 4 = wet, 5 = gliding (`"confirm": true`). There is **one** set of most-exposed aspects for the whole bulletin (`PENTE N/NE/…=true`). There is **no per-problem elevation, frequency or size**: these appear only in prose. |
| Tendency | yes (different form) | `RISQUEMAXIJ2` + `DATE_RISQUE_J2` (next day's max) + prose `CommentaireRisqueJ2` |
| Publication / validity | yes | `DATEBULLETIN`, `DATEDIFFUSION`, `DATEVALIDITE`, `AMENDEMENT` |
| Extras useful for the brief | yes | `NEIGEFRAICHE/NEIGE24H` (new snow by day at `ALTITUDESS`), `ENNEIGEMENT` (snow depth N/S by altitude, continuous snow limit), `METEO/ECHEANCE` (wind at 2 heights, `ISO0` freezing level, every 6 h), `QUALITE/TEXTE` (snow quality prose) |
| Human link | yes | `https://meteofrance.com/meteo-montagne/alpes-du-nord/risques-avalanche` (tested 200). Per-massif deep link `"confirm": true`. The archive PDF is about a day late. |

## Other sources seen (not recommended)

- METEOMONT Carabinieri (Italy) has a JSON API listed for IT-25 and IT-25-SO-LI ([outline properties](https://gitlab.com/eaws/eaws-regions/-/raw/master/public/outline_properties/index.json)). It is not the regional authority's bulletin and its terms are unknown. Not pursued.
- SLF (Switzerland, CH-7115 corner of the Livigno bbox) is CC BY 4.0 ([SLF data service](https://www.slf.ch/en/services-and-products/slf-data-service)). No Livigno lifts are in Swiss regions, so it isn't needed.

## Notes for the builder (BB)

1. Pick bulletins by region ID, then take the highest danger across the area's regions. Show the per-region split where the levels differ (fixture `tignes-val-disere-high`: 4 in FR-06 and FR-11, 3 in FR-10).
2. Treat a bulletin as current only if `validTime` contains *now*. Otherwise show "No current avalanche bulletin" (PLAN 7). The French aggregate on 2 Dec is the real-life case.
3. Elevation bounds are strings: they may be `"treeline"` or missing.
4. Send a unique User-Agent (Euregio fair-use) and cache 30 min (PLAN 5.2). Re-fetch before showing, because morning updates happen.
5. Keep official content unchanged and visually separate from our snow-quality table. Show issuer, publication time, link and licence attribution (Euregio and AINEVA CC BY; MF Licence Ouverte "Source: Météo-France").
6. French areas: build the parser on the MF XML (fixtures `*.bra.xml`), and plug in the API once the owner has the account. Problems will be coarser there than in CAAML. Show the SAT situation(s) and the bulletin-wide aspects, not per-problem elevations.
