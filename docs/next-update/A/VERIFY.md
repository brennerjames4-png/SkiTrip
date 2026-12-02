# A. Run facts: verification (Verifier V, 2 Dec 2026)

Branch `next/run-facts` @ 144eec1 (7 commits on `release/next-update` @ 9613767). I checked it by running things and
recomputing numbers. I did not take the docs on trust. I changed no app, pipeline or data file. Scratch scripts were kept
outside the repo.

## Verdict: **FAIL, with one small must-fix (M1).**

Everything else passes or is a stated gap. The numbers reproduce independently, all tests pass, `perf_verify` is unchanged,
and old installed builds are safe. M1 is a licence and attribution text fix. Re-checking it takes about 5 minutes. After M1,
this would be a PASS, with S1–S3 and the owner decisions below still to be scheduled.

## What I ran

| Check | Result |
|---|---|
| `node --test tests/runfacts/runfacts.test.mjs` | 13/13 pass. Note: `node --test tests/runfacts/` (directory form, as briefed) **errors on Node 24** with "Cannot find module"; the file or glob form works (N2). |
| `node --test tests/live/live.test.mjs` | 7/7 pass |
| `sh tests/groups/run-groups-test.sh` | 9/9 pass |
| `tests/areas`: `validate_check.py && run-db-test.sh && app.check.mjs` | all pass (6 areas validate; DB 5/5; app.check "all remote-area checks passed") |
| app.check size change | **Legitimate.** The new expectations are exactly the old size plus `run_facts.json`. Campiglio is 602,197 + 61,066 B = 648 KB (regex `6[45]\d`). Livigno is 787,027 + 49,048 B = 816 KB (`8[01]\d`). No other assertion was loosened. The Campiglio kept-copy size going up shows the new build really downloads the file even though the catalogue lists it only under `extra`. |
| Fresh `python3 source/pipeline/publish.py` | `git status` clean afterwards: committed `index.html`, `source/app/index.html`, `regions/`, `006`/`009` seeds equal a fresh build. |
| `perf_verify.mjs` before vs after | Same page served (port 8796), `BASE=` the `release/next-update` `index.html` vs the branch build: **23 PASS / 3 FAIL on both**, same three FAILs (pin label, route focus fades, route clear). The only difference is a drag-frame count (40 vs 41). **A added no failure.** (The script tests Campiglio only.) |

## §2A checklist, per area

Recompute = my own sampler, written from scratch. It reads the same cached DEM GeoTIFFs directly with rasterio, samples
the run centreline every 5 m (bilinear), applies Gaussian σ 7.5 m, with no corridor and no hollow filling. I ran it on
**all 2,429 runs**, not just 10.

| Item | livigno | ski-arlberg | campiglio-dolomiti | les-3-vallees | tignes-val-disere |
|---|---|---|---|---|---|
| Every run has avg, max, pitch50, asp, zTop, zBot, len, sun (08–17, 15 Jan + 15 Mar, 10 values 0–100), fit + reason, src | ✓ 172/172 | ✓ 529/529 | ✓ 219/219 | ✓ 1089/1089 | ✓ 420/420 |
| Recompute: share of runs within ±5 pts (avg / max / pitch50) | 100 / 99 / 99% | 99.6 / 99 / 99% | 99 / 97 / 99% | 99 / 99 / 99% | 99 / 98 / 99% |
| Recompute: median diff, avg · zTop · zBot · len · aspect | 0.0 pt · −0.1 · 0.0 · −0.1 m · 0.2° | 0.0 · −0.1 · 0.0 · 0.0 · 0.3° | 0.0 · −0.1 · 0.0 · 0.0 · 0.2° | 0.0 · −0.1 · 0.0 · 0.0 · 0.3° | 0.0 · −0.1 · 0.0 · 0.0 · 0.3° |
| Terrain source + resolution + licence in NOTES.md | ✓ Lombardia DTM 5 m; licence "not confirmed" → **now settled CC BY 4.0, see M1** | ✓ GLO-30, attribution already in dataNotes | ✓ Trento LiDAR 2009, CC BY 3.0 IT (confirmed, below) | ✓ IGN RGE ALTI, Licence Ouverte 2.0 | ✓ same as 3V |
| Spot-check ≥10 published within ±5 | ✓ 32 of 40 (I get the same 32/40) | ✗ gap: only 1 published figure (Langer Zug max 80; ours 67 on GLO-30) | ✗ gap: 8 published, 7 pass (I agree) | ✓ 12 of 18 runs / 13 of 21 figures (I recounted their table: honest) | ✗ 6 of 11 runs / 7 of 14 figures (race-course rows); derived 57/76 |
| NOTES pass/fail tables honest | ✓ | ✓ | ✓ | ✓ | ✓ My whole-run averages match theirs within 0.4 pt on every row. Rules are lenient but stated: tan *or* sine, whichever is closer; a run counts if *any* of its figures passes; max ignored when an avg exists. |
| Card shows "Gradient about X% average, Y% at its steepest" from run facts + source note | ✓ 12 cards | ✓ 12 cards, "(approximate)" | ✓ 12 cards | ✓ 12 cards | ✓ 12 cards |
| Rest of card unchanged vs release build | ✓ all 60 cards identical apart from the gradient line and the drop (sun line excluded, as it's time-based) | ✓ | ✓ | ✓ | ✓ |
| Fallback (file 404 / stale name / broken JSON / one fact short) | ✓ old estimate, no note, no page errors (all four, every area) | ✓ | ✓ | ✓ | ✓ |
| Campiglio rendered terrain unchanged | — | — | ✓ `hm.txt` untouched; only `run_facts.json` added and NOTES appended (106 lines, 0 removed) | — | — |

Phase 0 "Done when": every live area has it ✓; spot-checks: 2 of 5 meet ≥10, 3 are stated gaps (owner decision O3);
only run-card numbers change visibly ✓ (plus a "Run gradients: …" credit in the help text, which is intended); all tests
✓; `perf_verify` unchanged ✓.

### Fit rules (every run, all areas)
- No beginner run has `max` > 25 or `pitch50` > 22 (GLO-30: > 20 / 17). No intermediate run has `max` > 40. No red or
  park run is beginner. No black run is below advanced. Every `U` is advanced_plus, and only `U`. Every fit equals
  max(terrain band, colour floor). **0 violations.**
- With my recomputed numbers, fits would change for 0 / 3 / 3 / 21 / 6 runs (0–2%).
- Cosmetic: Tignes "Pont Abatte" and "Merles" show `max 40.0` with reason "steepest 40%, over 40%". The fit uses the
  unrounded 40.03 (N1).

### sunByHour
- Compared with the app's own `runSun(sunPos)` run headless at the same dates and times (15 Jan / 15 Mar, hh:00/20/40),
  for 76 runs spread over all eight aspects in the five areas: **mean difference 0.7–0.8 points per hour**. The worst
  hours are 10–13 points, on a couple of mixed-terrain runs.
- Pattern by aspect is plausible in every area. Jan mornings are sunniest on E-facing runs and afternoons on W-facing
  runs. N-facing runs get the least Jan sun (Arlberg 23%, 3V 39%, Tignes 43%) and S-facing the most (70–83%). In March
  almost everything is in sun.
- Caveat (app definition, not a bug): "sun" means no terrain blocks the sun ray. It doesn't measure how directly the sun
  hits the slope. So gentle N-facing runs read 50%+ in Jan (Livigno 53%, Campiglio 57%).

### Remote-area path (iOS)
- I ran `release/next-update`'s `clean()` against the new `regions/catalogue.json`. The old build **keeps every area**
  and ignores `extra` (bytes and files as before). The new build keeps every area with `run_facts.json` in `files`.
  Both builds still drop an entry that lists `run_facts.json` in `files`, which is why the builder used `extra`.
- New build download: `probe` asks for `run_facts.json` even when the API catalogue doesn't list it, and a 404 or network
  error returns null. The kept copy's manifest lists it, and `readCopy` → `build()` passes it to the page. app.check's
  Campiglio size proves the download. I did **not** open a run card inside the fake-Capacitor build.

### Licences (PLAN §7)
- **Lombardia DTM 5x5 (ed. 2015): CC BY 4.0.** The official RNDT record (Regione Lombardia's own metadata, harvested by
  the EU data portal) gives `dct:license` = `https://creativecommons.org/licenses/by/4.0/legalcode.it` on all
  distributions, with access "noLimitations". Record: https://data.europa.eu/data/datasets/r_lombar-dfc98d60-5f02-4a2b-8113-5ad24cc53a9c
  (RDF: https://data.europa.eu/api/hub/repo/datasets/r_lombar-dfc98d60-5f02-4a2b-8113-5ad24cc53a9c.rdf).
  - The INSPIRE geoportal copy of the same record (https://inspire-geoportal.ec.europa.eu/srv/api/records/r_lombar:dfc98d60-5f02-4a2b-8113-5ad24cc53a9c)
    does not resolve from this network either.
  - The Geoportale legal notes (https://www.geoportale.regione.lombardia.it/note-legali) say each product is CC BY 4.0 or
    CC BY-NC-ND 4.0, per its record.
  - So it is **not** NC-ND. Commercial use is fine with attribution, a link to the licence, and a note of changes.
  - The ImageServer `BaseMap/DTM5_RL_img` the builder used isn't one of the record's listed distributions (WMS, ZIP
    download, viewer), but it serves the same dataset, and the licence attaches to the data.
  - `cartografia.servizirl.it` has no robots.txt (404).
- **Trento LiDAR 2006/2009: CC BY 3.0 IT, confirmed.** The `licenza.pdf` in the data folder
  (https://siatservices.provincia.tn.it/idt/raster/lidar_2009_pat_dtm_2mX2m/licenza.pdf) says so. It asks attribution to
  name "Ufficio Sistemi Informativi – Servizio autorizzazioni e valutazioni ambientali" and "rilievo lidar 2009 – PAT".
  The app's credit has the first part shortened (N3). No robots.txt.
- **IGN RGE ALTI**: Licence Ouverte 2.0. `data.geopf.fr` has no robots.txt. Etalab 2.0 also asks for the date of last
  update in the attribution (N3).
- **GLO-30**: the full Copernicus attribution is already in Arlberg's `dataNotes`, so the card credit correctly skips it.

## Spot-checks: 10+ other facts

1. **Lift ends vs DEM** (all 722 ends): median |diff| 4.0 / 5.2 / 4.2 / 3.4 / 1.3 m (Livigno / Arlberg / Campiglio / 3V /
   Tignes). This matches the builder's claims and confirms the coordinate frame. Confirmed outliers: 3V "Inuits" top
   `zt` 1920 vs terrain 1800 (−120 m); Campiglio "Sghirlat" both ends about 42 m off.
2. **Independent elevation service** (IGN altimetry REST, `ign_rge_alti_wld`) at run ends: Face, Génépy, Sache,
   Triffollet, Eclipse, Combe de Caron, Plein Sud and Grand Couloir zTop/zBot are all within 1 m of the file. Grande
   Motte "Glacier" top is +8 m (smoothing at the summit).
3. Grande Motte "Glacier" zTop 3456 m vs official top 3457 m ✓.
4. Face de Bellevarde: aspect E (77–108°) ✓, as it faces Val d'Isère. Avg 32.3% vs published 32.1% over the 2807–1848 m
   course ✓.
5. Val Thorens "Plein Sud": aspect S/SW (191–239°) ✓.
6. Spinale Direttissima: aspect W (279°) ✓, as it faces Madonna di Campiglio. Card: 31% avg, 69% steepest.
7. Livigno Pemonte 2 (blue): published avg 30%, ours 27.1% ✓. Fit "advanced" (max 42%), consistent with a 30% blue.
8. Génépy (blue, "steeper than colour", fit advanced at max 43%). My centreline gives 47%, but at that point the
   *terrain's* fall line is 64%, and 23% of the run's samples sit on ground steeper than 40%. The line traverses steep
   sidehill, so the "max" is the mapped line wandering on a traverse rather than a 43% pitch on the piste (see O1).
9. Génépy card: "3.96 km long (official) · about 682 m drop". The official drop is 569 m, because the app line runs on to
   2,334 m vs the official bottom at 2,441 m. Length and drop come from different lines (N4).
10. Campiglio "Snowpark Marilleva Val Panciana": the card says **"0% average, 1% at its steepest", "about 1 m drop"**. The
    line goes down 46 m and back up (S1).
11. Lombardia licence settled: CC BY 4.0 (above).

## Fixes

**M1 (must, before merge/release): Lombardia licence text and attribution.**
- *Where:* `source/pipeline/regionkit/terrain_src.py` `lombardia_dtm5().meta` (`licence`, `attribution`); then rerun
  `run_facts.py livigno` and `publish.py`; also `source/regions/livigno/NOTES.md` and `docs/next-update/A/STATUS.md`.
- *What:*
  - `regions/livigno/run_facts.json` ships `src.lombardia-dtm5.licence` = "not confirmed: … owner to confirm".
  - The app credit "DTM 5x5: Regione Lombardia – Geoportale della Lombardia" omits the licence, which CC BY 4.0 requires.
  - Change it to e.g. "DTM 5x5 (ed. 2015): Regione Lombardia – Geoportale della Lombardia, CC BY 4.0".
  - Record the RNDT link above in NOTES.
- *Reproduce:* `python3 -c "import json;print(json.load(open('regions/livigno/run_facts.json'))['src'])"`.

**S1 (should): V-shaped lines are flattened to about 0%.**
- *What:* `run_facts.py` fills hollows with `maximum.accumulate`. When a mapped line goes down and then back up by tens of
  metres, the whole profile is raised to the end height, so avg, max and pitch50 all read about 0.
- *Affected:* Campiglio "Snowpark Marilleva Val Panciana" #121 (real descent 46 m; facts drop 1 m, max 0.6%, fit
  beginner; the card shows 0%/1%, screenshot `verify-screens/campiglio-dolomiti-snowpark-marilleva-val-panciana.jpg`);
  3V "Speedy Run – Bump'N'Jump" #1051 (descends 191 m and climbs back; facts 0.0/0.3%); 3V unnamed blue #904 (143 m
  descent vs 34 m drop).
- *Fix:* cap the fill (e.g. only bridge hollows under ~10 m deep or ~100 m long), or flag runs whose largest descent
  exceeds drop + 20 m. Then the app shows its old estimate, or the run is split.
- *Reproduce:* profile #121: 1953 → 1907 → 1953 m every 25 m.

**S2 (should): a broken `run_facts.json` blocks a new-build area download.**
- `areas.js` `download()` pushes the probed file into `names`, then `JSON.parse`s every `.json` in `names`. A
  truncated or garbled `run_facts.json` (with HTTP 200) rejects the whole download.
- `build()` tolerates a broken copy, so the comment "never stops the map opening" is only half true.
- *Fix:* drop a probed file that doesn't parse instead of failing.

**S3 (should): `node --test tests/runfacts/` fails on Node 24** (a directory as a module). Document the file or glob form
(`node --test tests/runfacts/*.test.mjs`) in SESSION-STATE / STATUS, or add it to the usual test list.

**N1 (nice):** the fit reason "steepest 40%, over 40%" comes from rounding (Tignes Pont Abatte, Merles). Compare the
rounded value, or print one decimal.

**N2 (nice):** many short connector segments have avg = max = 0. That's correct (flat, or drawn up to 2 m uphill), but 48
are in 3V. The app aggregates named runs, so it is rarely visible.

**N3 (nice):**
- Trento attribution: add "Servizio autorizzazioni e valutazioni ambientali".
- IGN attribution: add the data's update date ("RGE ALTI® … mise à jour <date>").

**N4 (nice):** the card can show the official length next to a drop from a longer app line (Génépy 3.96 km / 682 m). Fine
for now; worth a look when the card is reworked.

## Owner decisions

- **O1: level bands are strict on the mapped line.**
  - Share of green/blue *length* rated "advanced" (`max` > 40%): Tignes **37%**, Arlberg 29%, Livigno 22%, 3V 15%,
    Campiglio 6%. Examples: Génépy, Pays Désert, Creux, Roc de Fer, Valfagehr.
  - The numbers are real along the OSM line (my recompute agrees), but a 20 m window picks up traverses and banks (item 8).
    The builder's own note says our 20 m max reads about 7 points above operators' published maxima.
  - Before the Day Planner routes by `fit`, decide whether "advanced" should come from `pitch50` (or a 100 m window), or
    whether blues and greens should cap at intermediate with a "steep section" warning instead.
- **O2: everyone re-downloads every area once.** The run facts file changes every area's `map_version`. When the 006/009
  seeds go to Neon, every installed app (old builds too, which don't use the file) re-downloads each kept area (0.6–2.7
  MB) once.
- **O3: spot-check gaps.** Accept the stated gaps for Arlberg (1 published figure, GLO-30), Campiglio (8 published; 7
  pass) and Tignes (6/11 race-course runs; derived 57/76; IGN API altitudes agree within 1 m). Or ask W1 for more
  non-race published gradients.
- **O4: Arlberg is GLO-30 ("approximate").** Land Tirol and Land Vorarlberg publish 1 m DGMs as open data. A hand download
  (or another try from a different network) would make Arlberg "measured" like the others. Not checked by me.

## Not checked, and why
- Run card inside the fake-Capacitor (iOS) build: app.check only proves the file downloads. The page-side use is covered
  by the unit test and by the web build.
- A real iPhone: no device install in this job.
- INSPIRE geoportal pages: the host doesn't resolve from this network. I used the RNDT copy on data.europa.eu instead.
- Spot-check ≥10 published figures for Arlberg and Campiglio: there aren't that many. I did not invent targets.
- Whether the Tignes race-line failures are the app line or the published figure: that needs the homologation course
  geometry.

## Screenshots (`verify-screens/`, iPhone width 390 pt)
- `livigno-pemonte-2.jpg` (run facts) and `livigno-pemonte-2-nofacts.jpg` (file withheld: old estimate, no note)
- `ski-arlberg-osthang.jpg` ("approximate")
- `campiglio-dolomiti-spinale-direttissima.jpg`
- `campiglio-dolomiti-snowpark-marilleva-val-panciana.jpg` (S1)
- `les-3-vallees-eclipse.jpg`
- `tignes-val-disere-genepy.jpg` (O1)
- `tignes-map-with-face-card.jpg` (full screen; units in ft because of the headless locale)

## Re-check (Verifier V, 2 Dec 2026, later the same day)

Builder fixes 604c8c9, c4c2f50, ac873f6 and 0fe9896 (on top of my 5d97e3c), re-checked by trying them.

| Item | Result |
|---|---|
| **M1 licence** | ✓ Fixed. `run_facts.json` `src` for every area: Livigno `CC BY 4.0` with licence URL and RNDT record; Campiglio `CC BY 3.0 IT` + URL; 3V/Tignes Licence Ouverte 2.0 + URL; Arlberg Copernicus. The help-text credit, read in the page per area, says: Livigno "DTM 5x5 (ed. 2015): Regione Lombardia – Geoportale della Lombardia, CC BY 4.0 (gradients computed from it)"; Campiglio names the full office (N3 ✓); IGN credit adds "(Géoplateforme, read Dec 2026)"; Arlberg's full Copernicus text is in dataNotes. Livigno NOTES and STATUS no longer say "not confirmed". |
| **S1 V-shaped lines** | ✓ Fixed. Facts: Campiglio snowpark #121 avg 0.0→8.2, max 0.6→32.8 (my centreline: 33), fit beginner→intermediate; Speedy Run #1051 0.0/0.3→11.2/46.8 (mine 47); 3V #904 drop 34→144 m. Cards: snowpark "8% average, 33% at its steepest", about 46 m drop; Speedy Run "14% / 47%". **Normal runs did not move:** against the previous files, Livigno 0 runs changed; Arlberg 2, Campiglio 1, 3V 3, Tignes 5 changed by >2 points or metres, all of them lines with a deep hollow (e.g. Génépy avg 15.3→16.0, max 43.2→44.3). Sun and aspect: 0 runs changed. On 60 re-opened cards, only S1 runs changed beyond 1 point (Hexenboden Direkte, Skiweg Campiglio and Génépy moved by 1). Side effect, noted not blocking: `steepest()` now counts climbs too, so "Bumpy Run – Bump'N'Jump" max went 25.9→34.3 (my downhill-only max: 26). That's defensible for a park line, but worth knowing. |
| **S2 broken file, fake-iOS download** | ✓ Fixed. I built `mobile/www` against a local area server, with Capacitor faked (the app.check fake), the trip API offline, and a fresh download each time. Livigno truncated JSON (HTTP 200): downloaded, kept, opens, `run_facts.json` not kept, card shows the old estimate. Arlberg 404: same. 3V HTML instead of JSON: same. Tignes connection reset mid-request: same. Campiglio good file: kept, run facts used, card "31% average, 69% at its steepest (measured on survey terrain data)". That closes the "not checked" item about a run card in the native path. No page errors beyond the expected 404 / reset resource lines. |
| **S3 Node 24** | ✓ Documented in STATUS: `node --test tests/runfacts/*.test.mjs` (15 pass on v24.9.0). The directory form still errors, as expected; it's a Node quirk, not the repo. SESSION-STATE's test list doesn't mention runfacts yet (nice). |
| **N1 rounded fit** | ✓ 6 band-edge runs moved: Alpage Haut, Dalles, Pont Abatte, Merles to intermediate (max 40.0); Bellecôte-Pralong and Plan Fontaine (greens) to beginner (max 24.2/25.0, pitch50 22.0/21.6). Re-ran my all-runs rule check: **0 violations** in all five areas (beginner ≤ 25 / 22, GLO-30 ≤ 20 / 17; intermediate ≤ 40; colour only harder; `U` only = advanced_plus; fit = max(terrain, colour)). |
| Tests | ✓ runfacts 15/15, live 7/7, groups 9/9, `tests/areas`: validate (6 areas), DB 5/5, app.check all passed. |
| Fresh `publish.py` | ✓ `git status` clean afterwards: committed build output equals a fresh publish. |

**Final verdict: PASS.** M1, S1, S2 and S3 are fixed, N1 and N3 are done, and no fit rule is broken. The owner decisions
O1–O4 above still stand (O1, how strict the level bands are on the mapped line, matters before the Day Planner routes by
`fit`). N2 and N4 remain nice-to-haves.
