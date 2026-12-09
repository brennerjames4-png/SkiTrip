# Terms check: live status for Verbier-4 Vallées (E5)

Checked 7 Dec 2026, about 13:00-13:30 Europe/Zurich. Each page read once. Facts only, short quotes.

## 1. Téléverbier SA (verbier4vallees.ch): the live information page
- **Data path:** the page https://verbier4vallees.ch/en/useful-information/live-information-winter (also /fr, /de) is server-rendered HTML. No JSON URL was called. One request, one sample (`live_sample_verbier4vallees_live_information.json`).
- **robots.txt** (https://www.verbier4vallees.ch/robots.txt, HTTP 200): `User-agent: *`, disallows `/*?pimcore_preview`, `/_test/*`, `/*?path=`, `/*ajax/*`, `/*.eps`. The live page path is not disallowed. The `/*ajax/*` rule is respected: nothing under it was called (the page's date/sector filters work through scripts, probably ajax: **not used**; only today's default view is read).
- **Legal mentions** (https://verbier4vallees.ch/en/imprint): "Duplication of this material, or parts thereof, in any written or electronic form is permitted only with a specific mention of Téléverbier SA." Also: "Téléverbier SA accepts no responsibility for the correctness, accuracy, currency, reliability or completeness of the information". No clause on scraping, databases or automated access.
- **Verdict: `credit` (reuse permitted with a named credit).** Nothing restricts public reuse of open/closed facts when Téléverbier SA is named.
- **Recommendation:** every 10 minutes is acceptable, one GET of the default page (today view), facts only (open/closed/in preparation, hours, colour), credit "Téléverbier SA (verbier4vallees.ch)". The page says status can change at any time; show a "last checked" time.
- **Coverage limits (important):** the page lists 12 Verbier lifts, 4 La Tzoumaz lifts and only 3 lifts under "4 Vallées" (Matze, Siviez - Plan du Fou, Tortin) but 28 + 13 + 9 + 57 slopes. Many known lifts (Ruinettes, Combe, Mont-Fort cable car, Tracouet, Veysonnaz, Thyon, most Bruson lifts) are **not on the page**: confirm whether they only appear in season or are on a different tab. Slope names are not numbered; match to E1 by name and colour. Lift hours are present for only some rows.

## 2. NV Remontées Mécaniques (Nendaz, Veysonnaz, Thyon)
- **Operator site:** https://nvrm.ch is a corporate page (history, shareholders, projects) with no live status. robots.txt: `User-agent: *` / `Crawl-delay: 10`. Lift tickets and info are on https://shop.nendazveysonnaz.ch and the tourism sites.
- **Live status found:** nendaz.ch "Live map of the 4 Vallées ski area" (https://www.nendaz.ch/en/Z13328/live-map-of-the-ski-area) shows a live map and status counts. Its data comes from **infosnow** (APG|SGA, infosnow.ch); resort ids on that page: Verbier 31, Nendaz 36, Mont Fort 45, Thyon 99, Savoleyres 101, Veysonnaz 102. The page loads the facility states by script from the tourism site's ajax path.
- **robots.txt** nendaz.ch and veysonnaz.ch: `Disallow: /mycity/ajax/` (the path the live data uses is refused: **not called**).
- **Tourism site terms** (nendaz.ch legal notice): "Copying any part of the documents, in written or electronic form, is only allowed with the explicit permission of Nendaz Tourisme." Restricts reuse.
- **infosnow API terms** (https://infosnow.ch/doc/?p=37): "It is strictly prohibited to redistribute data without prior and explicit written permission of APG|SGA." Needs an API key; "Do not use an interval below 10 seconds". Restricts reuse and needs a key: **not used**.
- **Verdict: `restricts` / no usable open feed.** The NV side has no public, unrestricted status feed. **Decision: no direct feed for Nendaz / Veysonnaz / Thyon.** Use only what Téléverbier's page already lists for the "4 Vallées" sector (57 slopes including Nendaz-Siviez, Veysonnaz, Thyon and the link slopes, plus 3 lifts), with the credit above. The lift rows for Nendaz/Veysonnaz/Thyon would stay without live state unless NV or APG|SGA agrees in writing (owner to ask: info@nvrm.ch).

## 3. Avalanche data
- SLF (https://aws.slf.ch/api/bulletin/caaml/v5/en/geojson): `/robots.txt` on aws.slf.ch is HTTP 404 (no rules). Licence CC BY 4.0 as recorded in `docs/five-more-areas/SLF.md`. One GET (2.2 MB, 149 bulletins) for the polygon check.

## 4. Transport data
- opentransportdata.swiss robots.txt: disallows `/harvest`, `/dataset?*`, `/*/activity`, `/revision`, group queries for named bots; `/api/` not touched. The GTFS zip (125 MB, `gtfs_fp2027_20261205.zip`) was downloaded once from the public dataset permalink https://data.opentransportdata.swiss/en/dataset/timetable-2027-gtfs2020/permalink and kept only in the session scratch folder (not in the repo).
- TMR / Verbier tourism free-bus pages: **not read directly**; only a search summary of https://www.tmrsa.ch/en/verbier-shuttle/ and verbier.ch. Confirm.

## 5. Blocked or refused (not worked around)
- nendaz.ch / veysonnaz.ch `/mycity/ajax/` (robots).
- verbier4vallees.ch `/en/useful-information/transport-mobility`: page body came back empty to the fetch (content loaded by script); not worked around.
- Not a block: an early guess at the operator domain (nvremontees.ch) did not resolve; the real domain is nvrm.ch.
