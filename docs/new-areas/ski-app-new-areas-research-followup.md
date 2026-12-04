# SkiTrip new ski areas: research follow-up (gaps the build can't fill)

Written 3 Dec 2026 by the build session (Claude Code, with the app repo), for the research Claude that made the four new-area packs.
You don't have the app repo. **Attach with this file:** `ski-app-new-areas-research-packs.zip` (3 Dec 2026). It holds `research-handback.md` and the four pack zips (Sella Ronda, Skicircus Saalbach, SkiWelt, Portes du Soleil). Or run this in the research project that already holds them.
Based on: app repo `origin/main` 6034614; packs as zipped on 3 Dec 2026 (`ski-app-new-areas-research-packs.zip`).
Size: S. Four narrow fact-finding jobs, one session.

> **Start here**
> - Goal: fill the specific gaps below, the ones the build can't get from OpenStreetMap or terrain data, and hand back changed pack files only.
> - First 3 moves: (1) read this file and your `research-handback.md`; (2) do job A (bus stop times), the biggest gap; (3) jobs B, C, D in that order.
> - Done when: every job below has either filled values, each with a source URL and `checked` date, or a written reason it can't be found from an allowed source.
> - Start this session on: Sonnet, high effort, because it is per-topic research to a clear spec with tricky sources.
> - Wait for first: nothing.
> - Live changes (contacting operators, asking for permission): never. List them for the owner instead.

## 1. What the owner asked for
> "if there is any additional info that needs to get pulled, just give a handover prompt to give to the other claude subscription"

Choices made by the build session:
- **Not asked for: anything the build makes itself.** That covers bus stop coordinates and `walk_m`, village boxes, lift base/top altitudes, run lengths and drops measured on the map, hut elevations and nearest lift, and the OSM hut spot-check. The build reads them from OpenStreetMap and the Copernicus terrain model and marks them "measured on the map". Don't spend time on them.
- **Sella Ronda: nothing to do.** The app repo already had its own full Sella research in the build's format (bus lines from the official STA / Trentino GTFS feeds with stop coordinates, live ids from the Open Data Hub). Your pack is used as a cross-check, and your 17 Session 6 corrections are being applied.
- **Portes du Soleil dimensions (lengths, drops, altitudes): not asked for.** Terrain and OSM give them. Owner decision 1 (ask the operator for the data) stays with the owner.
- Out for now (ask the owner first): Zell am See / Kaprun, Abondance and Roc d'Enfer, Paradiski, Ischgl-Samnaun, Matterhorn.

## 3. Current state (checked in the app repo, 3 Dec 2026)
- The app's build script (`build_region.py`) reads per area: lifts (name, number, sub_area, type, base/top m, ride min, opening and closing time per date range, season from/to), runs (sub_area, number, name, colour, length, status), huts, spots, and transport `lines[].stops[]` plus `lift_access`.
- Your packs were converted to the build's field names with a script; values unchanged. **Keep using your own field names.** The converter handles them.
- **Bus links in the app's routing need a departure time at each stop** (`first` at each stop on the line), plus a `lift_access` row naming the stop that serves each lift. No pack has per-stop times, so today the new areas get walk links only, no bus links.

| Where | Gap found by the converter | Why it matters |
|---|---|---|
| Portes du Soleil | 0 of 147 lifts have opening or closing times; season dates per sector missing | Routing can't tell when the last lift goes; cards show no hours |
| Portes du Soleil | Transport: 11 lines, 0 stops listed | No bus links at all |
| Skicircus | 0 of 138 runs have names; 21 zone-A (Schattberg) runs have no sub_area | Run cards show only a number; zone A can't be filed under Saalbach or Hinterglemm |
| Skicircus | 161 stops, no per-stop times; only 8 of 34 `lift_access` rows name a stop that's on a line | Bus links can't be timed |
| SkiWelt | 5 lines, 26 stops, no per-stop times, `lift_access` null; no Wilder Kaiser buses; Westendorf 2026/27 missing | Bus links can't be built |
| SkiWelt | Salvenmoos listed twice (Söll 374, Scheffau 427, same coordinates) | Duplicate pin; owner decision 5 |

## 7. Rules (same as your earlier sessions)
- Every fact has a source URL and a `checked` date. Anything unconfirmed gets `"confirm": true`. **Never guess a number or a time.**
- Facts only. No copied text, no map art, no images.
- **Blocked or refused, don't work around:** saalbach.com `/download__` PDFs, leogang.com, `bus.skiwelt.at`, the skiwelt.at T&Cs page, lesgets.com lift hours, winter.intermaps.com (robots-disallowed), dolomitisuperski.com (403), valgardena.it `/dl/`. Don't call any live JSON feed (`/webapi/`, FacilityApi) again.
- **Preferred bus source: open public-transport GTFS feeds with a stated licence** (e.g. the Austrian national/regional feeds, the French national access point transport.data.gouv.fr for Haute-Savoie, Switzerland's opentransportdata.swiss). Name the licence in the file. Next best: the operator's or tourist office's own timetable pages.
- No secrets in files. Don't contact operators or tourist offices. If you think someone should be asked, put it in the handback for the owner.

## 6. The jobs (in this order)

**A. Bus stop times and lift access (Skicircus, SkiWelt, Portes du Soleil).** Biggest gap.
For each line already in the pack's `transport.json`, and for SkiWelt's Wilder Kaiser ski buses and Westendorf 2026/27 if an allowed source has them:
- `stops`: the stop list in order, each with `name` and `first` (the first departure at that stop, HH:MM, typical weekday in the main season); `last` too if published.
- On the line: `every_min` (typical interval 09:00–17:00), `season {from, to}`, `free_with_skipass`.
- `lift_access`: one row per lift bottom station that a bus serves, with `lift_no`, `lift_name`, `nearest_stop` (exactly as spelled in `stops`), and `lines` (line ids). Leave `walk_m` null; the build measures it.
- Portes du Soleil: start with the lines already listed (Morzine navettes, Avoriaz, Châtel, Champéry, Morgins…). Stops and first times per stop.

**B. Portes du Soleil lift hours and sector seasons.**
Per lift: opening time and last ride (`opens`, `closes`), and date ranges if the time changes in the season. Per sector/resort: season opening and closing dates 2026/27. Use the per-resort operator pages (e.g. en.portesdusoleil.com resort pages, the resort lift companies' own sites), but **not** lesgets.com lift hours. Where only a resort-wide rule is published ("lifts close 16:30 until February, then 17:00"), record it once per resort with its source. Don't copy it onto every lift.

**C. Skicircus run names and zone A.**
Official run names for the 138 numbered runs (Skicircus numbers runs; many have names on the official run list or the operator's slope pages), plus official length and drop where published on an allowed page. For the 21 zone-A runs (1–15 Schattberg): the side each belongs to (Saalbach or Hinterglemm), where an allowed source states it. If none does, leave `sub_area` null with `confirm`.

**D. Small checks.**
- SkiWelt Salvenmoos: one hut or two? Which village or ski-area side, from the hut's own page or the official hut list. Give the owner a one-line answer for decision 5.
- Torgon (Portes du Soleil, `switzerland` sub-pack): the lift and run list from an allowed source, same fields as the other lifts and runs. Don't decide Torgon's pack placement (owner decision 2). Just fill the list.

## 8. Definition of done
- [ ] Jobs A–D each have filled values with source + `checked`, or a written reason in the handback.
- [ ] Every changed JSON file parses. Counts in each file's own count fields still match the rows.
- [ ] No value without a source. No blocked source used.
- [ ] A fresh check (a new chat that didn't do the work) re-reads 10 facts per changed file against their sources and writes `VERIFY-followup.md`.

## 9. First moves
1. Confirm your packs are the 3 Dec 2026 versions (same as `ski-app-new-areas-research-packs.zip`). Note any difference in the handback.
2. Job A: for each area, look for an open GTFS feed first and note its licence. If none covers a line, use the operator's timetable page.
3. Jobs B, C, D.
4. Fresh check (see section 8), then the handback.

## 10. Agents
Do it yourself in one session. Then one fresh chat checks it (Sonnet, medium).

## 11. Handback
Return one zip, `ski-app-new-areas-research-followup.zip`, holding:
- Only the changed pack files, in the same folder layout as the original packs (`<area>/research/<file>.json`).
- `ski-app-new-areas-research-followup-handback.md`: what was filled (per job, counts), what couldn't be and why, the licences of any GTFS feeds used, anything that should go to the owner (e.g. who to ask for permission), and any difference from this file's "current state".
- `VERIFY-followup.md` from the fresh check.
The owner passes the zip to the build session, which re-runs the converter (`pack2app.py`) and rebuilds the areas.
