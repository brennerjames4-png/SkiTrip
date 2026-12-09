# Live data for five areas (09/12/2026)

Branch `claude/project-thread-smvp1h`. First version: nothing has been deployed and Neon hasn't been touched.

## What was added

| Area | Lift status | Avalanche bulletin | Bus times |
|---|---|---|---|
| Skicircus Saalbach | saalbach.com lift and run page, read once a day | LWD Salzburg (AT-05-14, AT-05-18, new source, CC BY 4.0) + Euregio (AT-07-18, Fieberbrunn) | Postbus 680 (Schönleiten, Schattberg, Zwölferkogel, Hochalm) and the Fieberbrunn–Leogang ski bus (Streuböden, Asitz, Steinberg): 10 bus links |
| SkiWelt | skiwelt.at lift and run feed, read once a day | Euregio (AT-07-17-02, AT-07-06) | Nothing new (see "Still missing") |
| Portes du Soleil | the six resort status pages, read once a day | Météo-France (FR-01 Chablais) + SLF (CH-1312, CH-1311) | Nothing new (see "Still missing") |
| Gudauri | mta.ski operator feed, read once a day | (already had one) | n/a |
| Mayrhofen | **blocked**: the site disallows /graphql and query URLs in robots.txt, and the page HTML has empty status fields | (already had one) | n/a |

## Sources
- Saalbach lifts: https://www.saalbach.com/en/live-info/lifts-and-pistes
- SkiWelt lifts: the skiwelt.at lift/run feed (URLs in `db/api/index.mjs` LIVE_SOURCES.skiwelt)
- Portes du Soleil lifts: the six resort pages (URLs in `db/api/index.mjs` LIVE_SOURCES['portes-du-soleil'])
- Gudauri lifts: https://mta.ski/en (robots.txt allows everything)
- Salzburg avalanche: https://static.at-05.lawinen-warnung.eu/bulletins/latest/AT-05_en_CAAMLv6.json (CC BY 4.0)
- Fieberbrunn–Leogang ski bus 2026/27 (daily 18/12/2026–04/04/2027): https://www.kitzbueheler-alpen.com/media/skibus-fb-leogang-winter-26-27.pdf
- Postbus 680 (2026 timetable, valid from 03/08/2026): https://salzburg-verkehr.at/wp-content/uploads/2026/07/96-680-j26-40.pdf

## Guesses (marked `confirm: true` in the research, all editable)
1. Once a day for every lift-status source, because none of the sites state terms for automated reads (same approach as Les 3 Vallées and Paradiski).
2. Read times: 09:30 (Saalbach, SkiWelt), 09:45 (Portes du Soleil), 10:15 (Gudauri), local time.
3. Portes du Soleil "prepare" (coming soon) is shown as no information, not closed.
4. Treeline left at the 2000 m default for the new avalanche areas.
5. AT-05-18 and AT-07-06 are included although only 1–2 lift points fall in them (the safer choice).
6. Postbus 680 ride times come from the 2026 timetable; the winter 2026/27 table (from mid-December) wasn't published yet. The bus wait is set from a 30-minute interval.
7. Fieberbrunn–Leogang bus wait is set from a 90-minute interval (7 runs a day with uneven gaps).
8. Gudauri: only CLOSED/PLANNED states have been seen so far (season opens 20/12/2026), so the OPEN mapping is untested.

## Needs a redeploy before it goes live
- **Trip API (tripapi) redeploy**: new LIVE_SOURCES for the four areas, plus the synced parser and avalanche copies.
- **App and catalogue update**: new region.json live and avalanche blocks, new status.js adapters, Saalbach bus links. The seed SQL (006, 009) was regenerated and has to reach Neon (snapshot first).

## Still missing (bus times)
- **SkiWelt**: the Wilder Kaiser ski bus (Söll, Scheffau, Ellmau, Going) lives on bus.skiwelt.at, which robots.txt disallows. The free 4051 line (Wörgl–Hopfgarten–Westendorf–Brixen–Kirchberg) has no published winter 2026/27 table that I could find. Brixen and Westendorf tables are village feeders to one lift each.
- **Portes du Soleil**: Châtel's timetables sit under a robots-disallowed upload folder; Morzine, Morgins and Champéry tables weren't found in a readable form.
- Mayrhofen lift status needs the operator's permission or a feed (info@mayrhofner-bergbahnen.com).

### Prompt to paste into Claude chat for the missing bus times
> For winter 2026/27, find the official ski bus timetables for these lines and give me, for each line: the validity dates, the departure times of one morning run at every stop that sits at a lift bottom station, and how often it runs in the daytime (minutes). Give the source link for every line, and say clearly when something is from 2025/26 instead.
> 1. SkiWelt Wilder Kaiser ski bus lines between Söll (Hochsöll gondola), Scheffau (Brandstadl gondola), Ellmau (Hartkaiser and Ellmau gondola) and Going (Astberg).
> 2. Free ski bus 4051 Wörgl – Hopfgarten (Salvistabahn) – Westendorf (Alpenrosenbahn) – Brixen im Thale (gondola) – Kirchberg.
> 3. Portes du Soleil: Morzine free shuttles (Pléney, Super-Morzine, Les Prodains for Avoriaz), Châtel free bus lines 1–3 (Linga, Pré-la-Joux, centre), Morgins ski bus, and Champéry shuttle to the Planachaux cable car.
> 4. Postbus 680 Zell am See – Saalbach – Hinterglemm: the winter 2026/27 timetable (from mid-December 2026), stops Schönleitenbahn, Schattberg X-Press, Zwölferkogelbahn and Hochalmbahnen.
