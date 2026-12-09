# Conditions fixtures (avalanche bulletins)

Real past bulletins from the 2025/26 season, one "calm" (danger 1–2) and one "high" (danger 3+) per live area. Collected 2 Dec 2026 by W2. Source research and licences: `docs/next-update/B/sources.md`.

## Format

- `<slug>-calm.json` / `<slug>-high.json`: a CAAMLv6 bulletin collection `{"bulletins": [...]}`. Each bulletin object is copied from the source file listed below. Only bulletins that cover the area's region IDs were kept. For Ski Arlberg, bulletins from two source files (Tirol via Euregio and Vorarlberg) are merged into one array.
- `<slug>-<calm|high>.<FR-nn>.bra.xml` (French areas only): Météo-France's own BRA XML for each massif touching the area, copied byte for byte from the data.gouv.fr archive. This is the same format the Météo-France API returns, so the live parser can be tested on it. The `.json` for French areas is the keyless EAWS CAAMLv6 conversion of the same bulletin. It has no avalanche problems and no tendency (see sources.md).
- Dates. The "valid" column is the ski day the bulletin covers. Euregio and Vorarlberg bulletins run 17:00 to 17:00 local, AINEVA bulletins run 00:00 to 24:00 local, and Météo-France bulletins run from issue (about 16:00) to 18:00 the next day.

## Changes made (licence requirement: say what changed)

- All sources: bulletins that don't cover the area's regions are left out. The bulletins that are kept are unchanged, except for the Vorarlberg items below.
- Vorarlberg (AT-08) bulletins: all prose was removed (`avalancheActivity`, `snowpackStructure`, `weatherForecast`, `highlights`, plus tendency and problem comments). Only structured facts are kept: IDs, times, regions, danger ratings, problems and tendency type. Reason: no reuse licence for Vorarlberg text was found (sources.md, Arlberg). Treat this as `"confirm": true` until the owner has the terms.
- MF XML: unchanged files.

## Files

| Fixture | Valid (ski day) | Issued | Max danger | Region IDs in file | Source URL(s) |
|---|---|---|---|---|---|
| `campiglio-dolomiti-calm.json` | 2026-03-10 | 2026-03-09T16:00Z | 2 (low < 2000 m, moderate above) | IT-32-TN-04, -05, -19 | https://avalanche.report/bulletins/2026-03-10/2026-03-10_EUREGIO_en_CAAMLv6.json |
| `campiglio-dolomiti-high.json` | 2026-02-05 | 2026-02-05T07:00Z (morning update, `unscheduled: true`) | 3 (above treeline) | IT-32-TN-04, -05, -19 | https://avalanche.report/bulletins/2026-02-05/2026-02-05_EUREGIO_en_CAAMLv6.json |
| `livigno-calm.json` | 2026-03-10 | 2026-03-09T16:00Z | 2 (moderate > 2400 m) | IT-25-SO-03 | https://bollettini.aineva.it/albina_files/2026-03-10/2026-03-10_IT-25_en_CAAMLv6.json |
| `livigno-high.json` | 2026-02-20 | 2026-02-19T16:00Z | 4 (high > 2100 m), tendency increasing | IT-25-SO-03 | https://bollettini.aineva.it/albina_files/2026-02-20/2026-02-20_IT-25_en_CAAMLv6.json |
| `ski-arlberg-calm.json` | 2026-03-10 | 2026-03-09T16:00Z (both) | 2 | AT-07-07, AT-07-10, AT-08-03-01, AT-08-03-02, AT-08-04, AT-08-02 | https://avalanche.report/bulletins/2026-03-10/2026-03-10_EUREGIO_en_CAAMLv6.json + https://static.at-08.lawinen-warnung.eu/bulletins/2026-03-10/2026-03-10_AT-08_en_CAAMLv6.json |
| `ski-arlberg-high.json` | 2026-02-17 | Tirol 2026-02-16T17:26:04Z (`unscheduled: true`); Vorarlberg 2026-02-17T06:32:42Z (morning update) | 4 (high > 1800 m, both) | same as calm | https://avalanche.report/bulletins/2026-02-17/2026-02-17_EUREGIO_en_CAAMLv6.json + https://static.at-08.lawinen-warnung.eu/bulletins/2026-02-17/2026-02-17_AT-08_en_CAAMLv6.json |
| `les-3-vallees-calm.json` (+ `.FR-10.bra.xml`, `.FR-09.bra.xml`) | 2026-03-05 | 2026-03-04 16:00 local | 2 (rises from 1 to 2 below 2200 m during the day) | FR-10 Vanoise, FR-09 Maurienne | https://static.avalanche.report/eaws_bulletins/2026-03-05/2026-03-05-FR.json; https://files.data.gouv.fr/meteofrance/data/BULLETIN/BRA/2026/03/04/xml/Vanoise_20260304162900.xml; https://files.data.gouv.fr/meteofrance/data/BULLETIN/BRA/2026/03/04/xml/Maurienne_20260304162900.xml |
| `les-3-vallees-high.json` (+ XMLs) | 2026-02-06 | 2026-02-05 16:00 local | 3 (> 1800 m) | FR-10, FR-09 | https://static.avalanche.report/eaws_bulletins/2026-02-06/2026-02-06-FR.json; https://files.data.gouv.fr/meteofrance/data/BULLETIN/BRA/2026/02/05/xml/Vanoise_20260205154300.xml; https://files.data.gouv.fr/meteofrance/data/BULLETIN/BRA/2026/02/05/xml/Maurienne_20260205154300.xml |
| `tignes-val-disere-calm.json` (+ `.FR-06`, `.FR-10`, `.FR-11` XMLs) | 2026-03-05 | 2026-03-04 16:00 local | 2 | FR-06 Haute-Tarentaise, FR-10 Vanoise, FR-11 Haute-Maurienne | https://static.avalanche.report/eaws_bulletins/2026-03-05/2026-03-05-FR.json; https://files.data.gouv.fr/meteofrance/data/BULLETIN/BRA/2026/03/04/xml/Haute-Tarentaise_20260304162900.xml; .../Vanoise_20260304162900.xml; .../Haute-Maurienne_20260304162900.xml |
| `tignes-val-disere-high.json` (+ XMLs) | 2026-01-13 | 2026-01-12 16:00 local | 4 in FR-06 and FR-11 (high > 1800 m); 3 in FR-10 | FR-06, FR-10, FR-11 | https://static.avalanche.report/eaws_bulletins/2026-01-13/2026-01-13-FR.json; https://files.data.gouv.fr/meteofrance/data/BULLETIN/BRA/2026/01/12/xml/Haute-Tarentaise_20260112155700.xml; .../Vanoise_20260112155700.xml; .../Haute-Maurienne_20260112155700.xml |

## What the fixtures test (edge cases found in real data)

- Elevation bounds are strings and can be `"treeline"` instead of metres (`campiglio-dolomiti-high`, `ski-arlberg-high`). A problem's `elevation` can be `{}` (Tirol, `ski-arlberg-high`, new_snow).
- Vorarlberg problems sometimes lack `frequency`, `avalancheSize` and `snowpackStability` (`ski-arlberg-calm`, `-high`).
- Morning updates have `unscheduled: true` and a morning `publicationTime` (`campiglio-dolomiti-high`; Vorarlberg in `ski-arlberg-high`).
- Danger that changes during the day: the French CAAML uses `validTimePeriod: "earlier"/"later"`, and the MF XML uses `EVOLURISQUE1/2` (`*-calm` French fixtures).
- One area, several regions at different levels (`tignes-val-disere-high`: 4 in FR-06 and FR-11, 3 in FR-10).
- The MF XML has several `<RISQUE>` elements. The current one is the one inside `<CARTOUCHERISQUE>`, and the others are a 7-day history.
- Level 4 cases (`livigno-high`, `ski-arlberg-high`, `tignes-val-disere-high`) should trigger "no off-piste suggestions". Level 3 cases (`campiglio-dolomiti-high`, `les-3-vallees-high`) should trigger warning-first plus guide (PLAN section 7).

## Attribution (show with any use of these data)

- Euregio Tirol part: Avalanche Warning Service of the Province of Tyrol. Trentino part: Avalanche Warning Service of the Autonomous Province of Trento. Licence CC BY 4.0, https://avalanche.report/more/open-data
- Lombardy (Livigno): Centro Nivometeorologico of ARPA Lombardia, via AINEVA. Licence CC BY 4.0, https://bollettini.aineva.it/content/more/open-data/en.html
- Vorarlberg: © Landeswarnzentrale Vorarlberg (LWD Vorarlberg). Reuse terms not found, `"confirm": true`.
- France: Météo-France, BRA. Licence Ouverte / Open Licence 2.0, https://www.data.gouv.fr/datasets/archive-des-bulletins-avalanches. The CAAML conversion is from the EAWS aggregate on static.avalanche.report, which grants no rights of its own for other services' bulletins.

## Held back (Lead, 2 Dec 2026)
The ten Météo-France BRA XML files (`<slug>-<calm|high>.<FR-nn>.bra.xml`) were fetched from files.data.gouv.fr, whose
robots.txt disallows automated access. The plan's rules (section 7) don't allow sources whose robots.txt forbids it, so
they are NOT in the repo: they are held outside it in `.worktrees/held-fixtures/conditions-meteofrance-bra/` until the
owner decides. The content is Licence Ouverte 2.0; the issue is only how it was fetched. Once the owner creates the
Météo-France API account, take fresh BRA fixtures through the API instead. The French `.json` files (EAWS aggregate) stay.

## Five-more-areas fixtures (6 Dec 2026, agent C)

| Fixture | Valid | Issued | Max danger | Region IDs | Source URL |
|---|---|---|---|---|---|
| `slf-caamlv6.json` | 2026-12-06 17:00 – 12-07 17:00 local | 2026-12-06T16:00Z | 2 | CH-4222, CH-4224, CH-7121, CH-7122, CH-1312 | https://aws.slf.ch/api/bulletin/caaml/v5/en/json (SLF, CC BY 4.0) |
| `it23-caamlv6.json` | 2026-12-07 (00:00–24:00 local) | 2026-12-06T16:00Z | 2 | IT-23-AO-* (whole file) | https://bollettini.aineva.it/albina_files/latest/IT-23_en_CAAMLv6.json (AINEVA, CC BY 4.0) |
| `test-at-ch-calm.json` | 2026-12-06 17:00 – 12-07 17:00 local | 2026-12-06T16:00Z (both) | 2 | AT-07-12, AT-07-13 (Euregio), CH-7121 (SLF) | https://avalanche.report/bulletins/latest/EUREGIO_en_CAAMLv6.json + the SLF file above |
| `test-at-ch.region.json` | the two-country fixture area (not a real area; `countries: ["AT","CH"]`, `avalanche.source: ["euregio","slf"]`) | | | | |

Changes: SLF: of the 133 bulletins only those for the regions listed were kept, each unchanged. Euregio: only the bulletin covering AT-07-12/13 kept, unchanged. IT-23: unchanged file.
| `ischgl-samnaun-calm.json` | same bulletins as `test-at-ch-calm.json` (a copy so the area can be opened with `?dev=1&cond=ischgl-samnaun-calm`) | 2026-12-06T16:00Z (both) | 2 | AT-07-12 "Silvretta East", AT-07-13 "Samnaun Mountains" (Euregio), CH-7121 "Samnaun" (SLF) | same as `test-at-ch-calm.json` |
| `zermatt-cervinia-calm.json` | the real 6 Dec 2026 bulletins, cut from `slf-caamlv6.json` and `it23-caamlv6.json` (unchanged bulletins) so the area opens with `?dev=1&cond=zermatt-cervinia-calm` | 2026-12-06T16:00Z (SLF), 2026-12-06T23:00Z (AINEVA) | 2 | CH-4222, CH-4224, IT-23-AO-20, IT-23-AO-24 | same sources as those two files |

## Austria–Italy fixtures (7 Dec 2026, agent C, `aust/shared`)

| Fixture | Valid | Issued | Max danger | Region IDs | Source URL |
|---|---|---|---|---|---|
| `at05-caamlv6.json` | 2026-12-06 17:00 – 12-07 17:00 local | 2026-12-06T16:00Z | 2 (moderate > 2500 m in the Hohe Tauern group) | AT-05-01 … AT-05-21 (whole file) | https://static.at-05.lawinen-warnung.eu/bulletins/latest/AT-05_en_CAAMLv6.json (LWD Salzburg, CC BY 4.0: "State of Salzburg, Salzburg Avalanche Warning Service, CC BY 4.0") |
| `it34-caamlv6.json` | 2026-12-07 (00:00–24:00 local) | 2026-12-06T16:00Z | 2 (moderate > 2500 m in the Dolomites group) | IT-34-* (whole file) | https://bollettini.aineva.it/albina_files/latest/IT-34_en_CAAMLv6.json (AINEVA / ARPAV, CC BY 4.0) |
| `test-at-salzburg-calm.json` | 2026-12-06 17:00 – 12-07 17:00 local | 2026-12-06T16:00Z (both) | 1 | AT-07-17-02, AT-07-18 (Euregio), AT-05-15 (Salzburg) | https://avalanche.report/bulletins/latest/EUREGIO_en_CAAMLv6.json + the at-05 file above |
| `test-at-salzburg.region.json` | the mixed-source fixture area, KitzSki-like (not a real area; `avalanche.source: ["euregio","at-05"]`; IDs illustrative, the Kitzbühel builder proves the real ones by polygon) | | | | |

Changes: at-05 and IT-34: unchanged files. `test-at-salzburg-calm.json`: of the Euregio file only the bulletin covering AT-07-17-02/AT-07-18 kept, of the Salzburg file only the bulletin covering AT-05-15; each bulletin unchanged (re-indented).

## West areas Phase 0 (7 Dec 2026, docs/areas-west/AVALANCHE.md)

| Fixture | Valid (ski day) | Issued | Max danger | Region IDs in file | Source URL |
|---|---|---|---|---|---|
| `ad-sma-eaws-2026-02-17.json` | 2026-02-17 (valid 16 Feb 16:00 to 17 Feb 15:59 local) | `publicationTime` 2026-02-16T00:00+01:00 (a date only) | 4 in AD-01, 3 in AD-02/AD-03 | AD-01, AD-02, AD-03 (SMA, Andorra) | https://static.avalanche.report/eaws_bulletins/2026-02-17/2026-02-17-AD.json |
| `ad-sma-eaws-2026-12-07.json` | 2026-12-07 (pre-season) | 2026-12-06T00:00+01:00 | `no_snow` everywhere (the source XML says idstate 0) | AD-01, AD-02, AD-03 | https://static.avalanche.report/eaws_bulletins/2026-12-07/2026-12-07-AD.json |
| `fr-west-2026-12-07.json` | 2026-12-07 | 2026-12-06T16:00+01:00 | FR-03 2 (moderate above, low below), FR-12 1 | FR-03 Mont-Blanc (Chamonix), FR-12 Grandes-Rousses (Alpe d'Huez) | https://static.avalanche.report/eaws_bulletins/2026-12-07/2026-12-07-FR.json |
| `test-ad.region.json`, `test-bg.region.json` | fixture areas for Andorra and Bulgaria, both not rated (no `avalanche` key) | | | | |
| `test-alpe-fr12.region.json` | fixture area on FR-12 (`meteofrance`) | | | | |

Changes: the two AD files are unchanged. FR: of the 35 bulletins only the two covering FR-03 and FR-12 were kept, each unchanged. The AD files are kept to prove why no Andorra source is wired (the 24 h gate), not as bulletins the app shows.
