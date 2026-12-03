# SkiWelt Wilder Kaiser - Brixental: live status and transport

Checked 2026-12-03. Facts only from the sources named; unknowns are marked.

## Live status

**Primary source (per lift and per run): skiwelt.at's own feed**
- Pages: https://www.skiwelt.at/en/lift-status-winter.html and https://www.skiwelt.at/en/slope-status.html (both are built from the feed below).
- Feed: `https://www.skiwelt.at/webapi/micadoweb?api=Micado.Ski.Web/Micado.Ski.Web.IO.Api.FacilityApi/List.api&client=https%3A%2F%2Fsgm.skiwelt.at&lang=en&region=skiwelt&season=winter&typeIDs=1` (lifts), `typeIDs=2&pageSize=300` (runs). Other ids: 3 map entry points, 4 snow status, 5 webcams.
- Format: JSON. Each item has `number`, `title`, `state` (`opened` / `closed` seen), `liftLength`, `operatingTimes`. See `live_sample.json`.
- Identification: lift number (unique across the whole area) plus name. Run numbers follow the lift number; many runs have no number, so match runs by name and village. The pack's lifts and runs carry the same numbers.
- Coverage: 83 lifts, 227 runs, 74 huts (huts through a separate feed, not used for status).
- Update rate: the feed carries a last-update time; at 08:20 on 3 Dec it showed 9 of 83 lifts open. The page appears to refresh about every 10 minutes (not stated by the operator).
- Gap: the feed gives open/closed only. No "on hold" / wind-closed reason was seen in what was read.

**Backup (area totals only)**
- https://www.kitzbueheler-alpen.com/de/bri/aktuelles/geoeffnete-lifte.html and `https://www.kitzbueheler-alpen.com/webapi/ski/livedata` (open pistes in km, temperature, webcam count: 18 km, 3 °C, 22 webcams on 3 Dec). Counts only, not per lift.

**Recommendation:** use the per-lift feed, read once a day until the terms question is settled (see `terms.md`); show the official page link next to the data. If the terms turn out to forbid it, fall back to the totals above and a link-out.

## Transport

Status: partial. See `transport.json`.

- **Brixen im Thale**: 2026/27 ski bus folder read. Z line to the gondolas, first departure from the lift 08:40, last 16:50, evening runs 17:15 / 18:15 / 19:15, 19 Dec 2026 to 13 Mar 2027. The Wörgl - Kitzbühel line (Kfl. 4051) runs from 19 Dec until further notice (expected 29 Mar 2027) and is free with a ski pass or guest card. Source: https://www.kitzbueheler-alpen.com/media/skibusfolder2026-2027-brixenimthale.pdf
- **Westendorf**: only last winter's timetable was found (stops, last departure from the lift 17:00). https://www.kitzbueheler-alpen.com/media/skibusfahrplan-westendorf-a3hoch-ansicht-3-1.pdf
- **Wilder Kaiser (Söll, Scheffau, Ellmau, Going)**: no ski bus lines collected. The operator's page bus.skiwelt.at is disallowed for crawlers and was not read. A Going late-season plan exists: https://www.ellmau-going.at/fileadmin/user_upload/Skibusplan-Going-Nachsaison__1_.pdf
- **Ki-West to Pengelstein (KitzSki)**: free shuttle bus every 5 minutes from 20 Dec (year not stated). https://skiwelt.at/cz/spojeni.html
- **Village-to-village links on skis** (8 routes with lift and run numbers) are in `transport.json` under `village_links`.
- **Bus stops with coordinates and the lift-to-stop table: not built**, because no source read gives coordinates.
