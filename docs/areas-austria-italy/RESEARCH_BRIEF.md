# Research brief: Austria–Italy areas (cards E1–E6)

Written 7 Dec 2026 by the Lead (Session 1). Every research agent reads this whole file first, then `docs/five-more-areas/RESEARCH_BRIEF.md` (the card details, sections "Field names", "Rules", "Cards" — they all still apply), then does only its own card for its own area.
Plan: `docs/areas-austria-italy/ski-app-areas-austria-italy.md` (sections 1, 6, 7, 10, 12).

## Where you work
- Repo worktree: `/Users/jamesbrenner/building/skitrip planner/.worktrees/areas-austria-italy` (branch `release/areas-austria-italy`). Work only there. Never `cd` into another worktree.
- Write **only** into `source/regions/<slug>/research/` (create it if missing). Official piste maps you download for fact-checking go in `source/reference/<slug>/` (never shown in the app). Nothing else.
- **Don't commit, don't push, don't switch branches, don't stash.** The Lead commits. Other agents write other files in parallel.
- **A sister plan runs on the same Mac at the same time** (France, Switzerland, Andorra, Bulgaria, in `.worktrees/areas-west`). Never touch its worktree or branches.

## Field names: copy the newest Austrian shapes
- **Template:** `source/regions/mayrhofen/research/*.json` (Austrian, newest). Open your file's twin there and copy its top-level keys and per-row fields. Second example: `source/regions/ischgl-samnaun/research/`. Italy: `source/regions/sella-ronda/research/` if present, else Mayrhofen's shapes.
- What the build reads: `source/pipeline/build_region.py` (`lift_hours()`, `first_open()`, `main()`), `regionkit/pistes.py`, `regionkit/places.py`, `regionkit/unconfirmed.py`.
- Every row: `source` (URL); the file a top-level `checked` date (`2026-12-07`). Unconfirmed: `"confirm": true` and a short `confirm_note`. **Never guess a number or a time** — leave it `null` with `confirm`.
- Text is plain, short, in our own words. No copied descriptions, images or map art.

## Area slugs and scope
| Slug | Build exactly this | Country / tz | Notes |
|---|---|---|---|
| `obertauern` | The whole Obertauern circuit (Tauernrunde both directions) around the village, incl. the Gnadenalm/Untertauern side lifts that join it | AT · Europe/Vienna | Size UNCHECKED (~100 km quoted): list each claim with source. Season 20 Nov 2026 – 2 May 2027 (re-check on obertauern.com). Salzburg: avalanche `AT-05` |
| `kitzbuehel` | **KitzSki**: Hahnenkamm, Fleckalm, Pengelstein, Ehrenbachhöhe, Kirchberg, Jochberg, Pass Thurn/Resterhöhe; Kitzbüheler Horn (own lifts from town, bus/walk link); Panoramabahn Kitzbüheler Alpen to Hollersbach/Mittersill as a transport link. **Bichlalm out.** | AT · Europe/Vienna | Opens 6 Nov (Resterkogel, partial); whole link from 11 Dec; Horn daily from 28 Nov; to 4 Apr 2027 (confirm on kitzski.at). Streif = validation run. Tirol `AT-07` + Hollersbach side Salzburg `AT-05` |
| `soelden` | Sölden ski area: Gaislachkogl, Giggijoch, Hochsölden, Rettenbach and Tiefenbach glaciers incl. the BIG3 peaks. **Obergurgl–Hochgurgl and Vent out.** | AT · Europe/Vienna | 144 km / 31 lifts (operator via bergfex). Opening conflict 12 Nov vs 4 Dec "partial": settle on soelden.com. Glacier lifts have their own dates. World Cup slope (Rettenbach) = validation run |
| `zell-am-see-kaprun` | Schmittenhöhe (incl. new Kapellenbahn 8-seat chair) + Kitzsteinhorn glacier and Maiskogel joined by K-ONNECTION; Zell ↔ Kaprun bus link. **Skicircus is out** (mention the shared Ski ALPIN CARD only in `description`). | AT · Europe/Vienna | 408 km is the ALPIN CARD total: don't use. Kitzsteinhorn 10 Oct – 2 May; Schmitten from 4 Dec. Salzburg `AT-05` |
| `cortina-dampezzo` | Tofana–Socrepes–Pocol, Cristallo–Faloria–Mietres, Cinque Torri–Passo Falzarego–Lagazuoi, Col Gallina, Cortina Skyline gondola (Cianzopè – Bai de Dones). The Lagazuoi run to Armentarola = a run that leaves the area (note the Sella Ronda link only). | IT · Europe/Rome | ~120 km / 25 lifts (skiresort.info; confirm). Season 28 Nov (Col Gallina 27 Nov) – ~2 May. **dolomitisuperski.com refuses us (403): don't work around.** Use cortinadolomiti.eu, the lift companies' own sites. Olimpia delle Tofane = validation run. Veneto avalanche: see E5 |

## Rules (plan section 7)
- **Blocked or refused sources: don't work around** (no mirrors, caches, archive copies, other tools). Write them down. Known: winter.intermaps.com (robots), dolomitisuperski.com (403). Live feeds: one sample only (E5).
- Operator / tourist office pages beat aggregators. Aggregators only to fill a gap, marked as such, with `confirm`.
- Never contact anyone, sign up, pay or accept terms. Questions for the owner go in your report.
- **Overpass / OpenSkiMap:** avoid Overpass in research (the builders use it). If you must, one query, plain client User-Agent, `Accept: */*`; on 406/429/502 stop and note it.
- **Coordinates are second priority.** The builder fills null coordinates from OSM. Nominatim refused two agents after ~35–40 lookups on 7 Dec: use it sparingly (max 1 request/second, at most ~20 lookups), stop when it refuses, and spend calls on hours, phones, dates and official lists instead. The plain OSM map API (api.openstreetmap.org `map?bbox=`) also returned 429 later that day: at most ~10 small bbox calls per agent. **From the Zell am See–Kaprun cards on: no OSM map API and no Nominatim at all** (one agent made ~100 calls; leave coordinates null + confirm). **Don't use the Claude Browser pane** (it is the owner's); use fetch tools only.
- No secrets in files. Stop at about 60 tool calls; if not done, write what you have plus `research/HANDBACK-E<n>.md` and report.

## Card changes for this plan (on top of the five-more-areas cards)
- **E1 Runs:** validation runs as above (Streif, Sölden World Cup slope, Olimpia delle Tofane, plus 2 more per area). Obertauern numbers its runs: key by number. Cortina: key by sub-area (each consortium numbers in its own series).
- **E2 Lifts:** open/close per lift by date range; mid-season closures as `closed: [{from,to,why,source}]`; name K-ONNECTION's sections and Schmittenhöhe's Kapellenbahn; Sölden glacier lifts with their own dates; Cortina Skyline gondola; KitzSki's Panoramabahn and 3S as transport links.
- **E3 Huts / E4 Spots:** as the old cards. Starting names to verify — Obertauern: Gamsleckenalm, Lürzer Alm, Edelweissalm, Hochalm, Monkey Bar, Lürzer Alm (spot), Latsch'n Alm; Kitzbühel: Hochkitzbühel, Sonnbühel, Seidlalm, Fleckalm hut, The Londoner, Take Five, Sportsbar; Sölden: Ice Q, Gampe Thaya, Hühnersteign, Bubble Bar, Philipp, Fire & Ice; Zell–Kaprun: Ice Camp, Gipfelwelt 3000, Schmiedhofalm, Ebenbergalm, Baum Bar; Cortina: Rifugio Averau, Scoiattoli, Lagazuoi, Col Druscié, Rifugio Duca d'Aosta, LP26, Villa Sandi. All "confirm".
- **E5 Live, transport & avalanche:** operator live page or feed and its terms, with the polling decision (every 10 min only where the site doesn't restrict public use; restricted → once a day at most or not at all). Bus lines with stops and per-stop first/last times and `lift_access` rows. Prefer open GTFS with a licence (Austrian national feed data.mobilitaetsverbuende.at / VVT / SVV; Dolomiti Bus). Avalanche region ids **proven by polygon** (EAWS micro-regions, `regions.avalanches.org` / `gitlab.com/eaws/eaws-regions` GeoJSON): Euregio `AT-07-…` for Kitzbühel and Sölden; Salzburg `AT-05-…` for Obertauern, Zell am See–Kaprun, Hollersbach; Cortina: Veneto `IT-34-…` ids and whether any open CAAML bulletin covers them (the Foundation builder decides the source; you give ids + evidence).
- **E6 Seasons & trip finder:** season dates from the operator page; Booking.com/Airbnb queries per main town; `tripPrice` in EUR with a source (or `confirm`); plain description; 10 candidate weather points; level split is filled later from the map.

## Report back
Short: paths written, counts, gaps, conflicts, blocked sources, anything for the owner. The detail lives in the files.
