# Terms check: Cortina live status (Open Data Hub, Dolomiti Superski import)

**Date checked:** 7 Dec 2026. Nothing was signed up for, accepted or paid. One request each for lifts and slopes.

## Source used
- Open Data Hub (South Tyrol, NOI Techpark) tourism API, records with `source=dss` (Dolomiti Superski import), DSS region id `1` = Cortina.
- Lifts: `https://tourism.api.opendatahub.com/v1/ODHActivityPoi?source=dss&odhtagfilter=aufstiegsanlagen&pagesize=500&rawfilter=in(Mapping.dss.regionId,"1")&referer=<app-name>` (35 records). Slopes: same with `odhtagfilter=pisten&pagesize=1000` (89 records).
- Licence on every record (read in this response): `LicenseInfo {License: "CC0", ClosedData: false, LicenseHolder: "https://www.dolomitisuperski.com"}`.
- `https://tourism.api.opendatahub.com/robots.txt` was recorded as 404 (nothing disallowed) in the Sella Ronda check of 2 Dec; not re-fetched. The ODH licensing page (https://docs.opendatahub.com/licensing) answered 302 today and was not re-read; the Sella Ronda file quotes it as saying CC0 data "can be freely reused without restrictions". Quota from the same record: anonymous 10 req/s, 20 req/s with a `referer`.
- **dolomitisuperski.com** (the licence holder's own site) returns 403 to us. Not worked around; its own terms page is unread.
- **winter.intermaps.com**: blocked by robots. Recorded, not used.
- **cortinadolomiti.eu**: a plain GET failed to connect from this machine; not retried and not needed.

## Verdict: `open` (CC0)
Licence allows reuse; no restriction found. Policy per the owner's rule: **poll server-side at most every 10 minutes**, cache, credit "Dolomiti Superski (via Open Data Hub, CC0)". Same decision as Sella Ronda (same feed). The importer is not real time: see `live_and_transport.md` section 1 (wording "open today"). Owner may still want to tell Dolomiti Superski (not contacted).

## Bus timetables
Dolomiti Bus sheets (https://dolomitibus.it/it/skibus-2027): public PDFs under `/files/orari/invernali/skibus/`. `https://www.dolomitibus.it/robots.txt` answered a 301 to the http host (not followed). Times are facts from published timetables; no reuse terms were found; stored as our own table with source links. Footer of each sheet: times may change; check dolomitibus.it.
