# Avalanche sources for the five new areas: SLF (Switzerland) and AINEVA Valle d'Aosta (IT-23)

Checked 6 Dec 2026 by agent C (Foundation), from the official pages below. Code: `source/app/avalanche.js` `SOURCES.slf`,
`SOURCES.aineva` (copied into the trip API by `node db/sync_conditions.mjs`).

## SLF: WSL Institute for Snow and Avalanche Research SLF

| What | Value |
|---|---|
| Endpoint used | `https://aws.slf.ch/api/bulletin/caaml/v5/en/json` (CAAMLv6 JSON, English, all of Switzerland, no key) |
| API docs | https://aws.slf.ch/api/bulletin/caaml : the unversioned path `.../caaml/en/json` is "currently v5" and may change, so the pinned `v5` path is used (same content on 6 Dec 2026) |
| Other endpoints (not used) | `.../caaml/v5/en/geojson` (with region shapes), `/api/bulletin-list/caaml/v5/en/json` (past bulletins), `?activeAt=`, region shapes `https://aws.slf.ch/api/warningregion/` |
| Licence | CC BY 4.0, stated on the API docs and https://www.slf.ch/en/services-and-products/slf-data-service/ |
| Attribution | A clearly visible reference to the source (WSL Institute for Snow and Avalanche Research SLF) and a link to www.slf.ch. App line: "Avalanche bulletin: WSL Institute for Snow and Avalanche Research SLF (www.slf.ch), CC BY 4.0, shown unchanged; not endorsed by them." |
| Prose shown? | Yes, unchanged (CC BY 4.0 allows it; no SLF rule against it). SLF stresses the bulletin is an official federal warning and must be current, which our 24 h gate enforces. SLF offers a change-notice mailing list (data@slf.ch): owner's call, it means contacting SLF (go-live list). |
| Issue times | 17:00 local daily, valid to 17:00 the next day. An 08:00 update only when the evening bulletin had level 3+ somewhere (case by case at 2 and below). `nextUpdate` is in each bulletin. |
| Region ID format | `CH-` + 4 digits, one micro-region per bulletin (`CH-4222`). Owned by `slf` with `ids: /^CH-/`. |

### Shape differences from the EAWS CAAMLv6 the other sources send (handled in `parse`)
- One bulletin per region; `dangerRatings` has one entry with **no elevation** (all elevations), `validTimePeriod: all_day`. The "2-" style sub-level is in `customData.CH.subdivision` (ignored: we show the EAWS level).
- **No `highlights` and no `avalancheActivity`.** The danger description is each `avalancheProblems[].comment` (HTML): shown as the bulletin text (`slfText`). `snowpackStructure.comment` is shown as the snowpack text.
- `avalancheProblems[]`: `problemType`, `elevation` (strings like `"2400"`), `aspects`, `validTimePeriod`, `comment`, `dangerRatingValue`; no frequency, size or stability.
- `tendency` is `[{comment}]` only (no `tendencyType`): shown as text, no tendency arrow.
- `weatherForecast` / `weatherReview` are not shown (the brief has its own Open-Meteo weather).

### Region IDs for the areas (checked against the SLF GeoJSON shapes)
| Area | IDs | Note |
|---|---|---|
| Ischgl–Samnaun (CH side) | `CH-7121` Samnaun | Ischgl side is Euregio (Tyrol) `AT-07-12` / `AT-07-13` (Lead's research note). Neighbours CH-7122 Eastern Silvretta. |
| Zermatt | `CH-4222` Zermatt, `CH-4224` Monte Rosa | Gornergrat, Trockener Steg, Matterhorn Glacier Paradise are in CH-4224. |
| Portes du Soleil (Swiss side, NOT in scope) | `CH-1312` Monthey - Val d'Illiez (Champéry, Morgins, Champoussin, Les Crosets); `CH-1311` Vouvry (Torgon) | Would let Portes du Soleil get a CH bulletin later (out of scope this phase). |

Fixture: `tests/conditions/fixtures/slf-caamlv6.json` = the 6 Dec 2026 17:00 file, cut to the 5 regions above; each bulletin is unchanged.

## Valle d'Aosta (EAWS IT-23): Cervinia and Valtournenche

An open CAAMLv6 feed exists: **AINEVA's albina feed publishes IT-23** the same way as IT-25 (Lombardia, Livigno).

| URL | HTTP on 6 Dec 2026 |
|---|---|
| https://bollettini.aineva.it/albina_files/latest/IT-23_en_CAAMLv6.json | 200 (used) |
| https://bollettini.aineva.it/albina_files/2026-12-06/2026-12-06_IT-23_en_CAAMLv6.json | 200 (used: dated file of the local day, as for IT-25) |
| https://static.avalanche.report/eaws_bulletins/2026-12-06/2026-12-06-IT-23.json | 200 (EAWS copy, names "AINEVA Valle d'Aosta"; not used, AINEVA is the licensed origin) |
| https://bollettinovalanghe.regione.vda.it/home | the regional office's site; no feed of its own, it loads AINEVA's files |

- Licence: CC BY 4.0 (https://bollettini.aineva.it/content/more/open-data/en.html); the data belong to the Regione Autonoma Valle d'Aosta.
- Issuer line in the app: "Ufficio neve e valanghe of the Autonomous Region of Valle d'Aosta (via AINEVA)". Credit: "...via AINEVA, CC BY 4.0, shown unchanged; not endorsed by them." (`credits` keyed by `IT-23`). **Confirm** the office's exact English name with the owner/area builder (`"confirm": true` until then).
- The dated folder is the day the bulletin is **valid for** (00:00–24:00 local); `latest` turns to tomorrow's at about 17:00.
- Standard ALBINA shape (highlights, activity, elevation bands, problems with frequency/size, tendency), so no parser change.
- Region IDs: `IT-23-AO-20` (D - Cervinia e Alta Valpelline: Breuil-Cervinia, Plan Maison, Cime Bianche, Plateau Rosa), `IT-23-AO-24` (A - Valtournenche: village, Salette/Cielo Alto), lower valley `IT-23-AO-05`. Checked against https://regions.avalanches.org/micro-regions/IT-23_micro-regions.geojson.json.
- Code: `aineva` owns `/^IT-(23|25)(-|$)/` and fetches one latest + dated pair per group the area's IDs name. Zermatt–Cervinia: `avalanche.source: ["slf","aineva"]`, `regionIds: ["CH-4222","CH-4224","IT-23-AO-20","IT-23-AO-24"]`.
- Fixture: `tests/conditions/fixtures/it23-caamlv6.json` (the `latest` file of 6 Dec 2026, unchanged; valid 7 Dec).

## Georgia (Gudauri)
No source checked here (Lead: expect "not rated"). With no `avalanche` key the area shows no off-piste content.
