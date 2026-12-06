# Terms check: live status for Zermatt-Cervinia (E5)

Checked 6 Dec 2026, about 18:00-19:30 Europe/Zurich. Pages read once each. Facts only, short quotes.

## 1. Matterhorn Paradise (Zermatt Bergbahnen AG) - matterhornparadise.ch
- **Data path:** `GET https://www.matterhornparadise.ch/en/facility-tab?tab=<id>&date=` (JSON `{html, success}`), tabs 3000412 Gornergrat, 3000413 Valtournenche, 3000414 Breuil-Cervinia, 3000415 Sunnegga-Rothorn, 3000416 Matterhorn Glacier Paradise-Schwarzsee. Called by the page https://www.matterhornparadise.ch/en/information/lifts-and-pistes.
- **robots.txt** (https://www.matterhornparadise.ch/robots.txt, HTTP 200): `User-agent: *` / `Disallow:` (empty) = nothing disallowed. Also publishes /llms.txt that points at the live lift page ("Tagesaktueller Betriebsstatus").
- **Legal notice** (/en/legal-notice): "The entire content of this website is copyright protected... Duplication of this material... is permitted only with a specific mention of Zermatt Bergbahnen AG."
- **Terms and conditions** (/en/terms-and-conditions, website section 1 "Copyright and trademark rights"): content is "freely accessible for browsing purposes only"; "Reproduction, transfer, amendment, linking or use of the matterhornparadise.ch website for public or commercial purposes is prohibited without the prior written consent of Zermatt Bergbahnen AG."
- No clause naming scraping, databases or automated access.
- **Verdict: `restricts`.** Reuse "for public or commercial purposes" needs written consent. Owner rule (plan s.7): once a day at most, or not at all.
- **Recommendation:** do NOT poll every 10 minutes. At most one read per day (06:00), facts only (open/closed + hours), credit "Zermatt Bergbahnen AG (matterhornparadise.ch)", cached. Better: owner asks ZBAG for written consent (info@matterhornparadise.ch); then 10 minutes. Until then the Zermatt side can fall back to the Cervino feed (below), which also lists the Zermatt lifts.

## 2. Cervino Ski Paradise (Cervino S.p.A.) - cervinia.it
- **Data path:** the page https://www.cervinia.it/en/impianti (also /impianti, /fr/impianti) is server-rendered (Nuxt). The live list is inside the page state (`window.__NUXT__ ... impianti.SECTEUR[]` with `REMONTEE` lifts, `PISTE` runs, `Liaison` links). No separate JSON URL was called. One request, one sample.
- **robots.txt:** https://www.cervinia.it/robots.txt and https://cervinia.it/robots.txt both return HTTP 404 = no rules.
- **Pages read for terms:** /en/privacy-policy (personal data only), /en/note-e-regolamento-di-biglietteria (ticket terms, 50k chars), /en/credits, /en/media-kit.
- **Clauses:** none on database extraction, scraping, automated access or reuse of operating data. The media kit states the use of its press material is "not permitted, unless expressly authorized by Cervino SpA" (press images and text, not operating status). Footer: "(c) Cervino S.p.A - 2026".
- **Verdict: `none` found** (caveat: Italian text of the ticket terms was read through search, not line by line; the EU database right still exists in law).
- **Recommendation:** every 10 minutes is acceptable. One request per 10 min to /en/impianti, parse the state, facts only, credit "Cervino S.p.A. (cervinia.it)". Hours on this page are printed without the leading digit for the afternoon ("08:30 - 4:50" means 16:50): normalise.

## 3. Avalanche data
- SLF (aws.slf.ch CAAML geojson, https://aws.slf.ch/api/bulletin/caaml/en/geojson): `/robots.txt` at aws.slf.ch is 404. SLF terms not read here (Lead / the area that already uses SLF has them from ski-arlberg); same endpoint as the existing Swiss areas.
- AINEVA / Valle d'Aosta bulletins via https://static.avalanche.report/eaws_bulletins/ : robots.txt on static.avalanche.report is 404. aineva.it robots.txt disallows only admin / `/rilievi/` areas. Re-read the avalanche.report licence line before shipping (not found in the JSON).

## 4. Blocked or refused (not worked around)
- gemeinde.zermatt.ch/e-bus: Vercel security checkpoint, HTTP 429 to automated clients (the Zermatt Elektrobus fare page).
- zermatt.ch/en/Media/Attraction/Electric-bus: 404. cervinia.it /en/cosa-fare/trek-bus: "page not found".
- opentransportdata.swiss `/api/` is disallowed by robots.txt: not used. The GTFS file was downloaded from the public dataset page (permalink) instead. Disclosure: before reading that robots.txt, one `package_show` call was made to `/api/3/action/` (it returned no usable data); nothing else touched /api/.
