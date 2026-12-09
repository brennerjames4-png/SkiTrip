# Research brief: West areas (cards E1–E6)

Written 7 Dec 2026 by the Lead (Session 1). Every research agent reads this whole file first, then does only its own card for its own area.
Plan: `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md` (sections 1, 6, 7, 10, 12). The last run's brief, with the same cards in more detail: `docs/five-more-areas/RESEARCH_BRIEF.md` (read its "Cards" section; where this file differs, this file wins).

## Where you work
- Repo worktree: `/Users/jamesbrenner/building/skitrip planner/.worktrees/areas-west` (branch `release/areas-west`). Work only there.
- Write **only** into `source/regions/<slug>/research/` (create the folder if missing). Official piste maps you download for fact-checking go in `source/reference/<slug>/` (never reproduced in the app). Nothing else.
- **Don't commit, don't push, don't switch branches.** The Lead commits. Other agents write other files in parallel; never touch a file that isn't yours.
- **A sister plan (Austria + Italy) runs on this Mac at the same time** in `.worktrees/areas-austria-italy`. Never read from or write to it.

## Field names: copy the shapes the build already reads
- **Templates:** `source/regions/paradiski/research/*.json` (French, big, several villages) and `source/regions/zermatt-cervinia/research/*.json` (Swiss, train lift, two passes). Open your file's twin there and copy its top-level keys and per-row fields.
- **What the build reads:** `source/pipeline/build_region.py` (`lift_hours()`, `first_open()`, `main()`), `source/pipeline/regionkit/pistes.py`, `regionkit/places.py`, `regionkit/unconfirmed.py`. If a field matters there, fill it.
- Every row: `source` (URL); the file a top-level `checked` date (`2026-12-07` or the day you read it). Anything not confirmed: `"confirm": true` plus a short `confirm_note`. **Never guess a number or a time.** Leave it `null` with `confirm`.
- Text in the files is plain, short, our own words. No copied descriptions, no images, no map art.

## Area slugs and scope
| Slug | Build exactly this | Country / tz / currency | Notes |
|---|---|---|---|
| `grandvalira` | All Grandvalira sectors: Encamp (Funicamp), Canillo, El Tarter, Soldeu, Grau Roig, Pas de la Casa (incl. Peretol). **Ordino Arcalís and Pal Arinsal out.** 210–215 km, about 73–75 lifts. | AD · Europe/Andorra · EUR | New country. Piste colours: confirm green/blue/red/black on the official map |
| `alpe-dhuez` | Alpe d'Huez Grand Domaine: Alpe d'Huez, Auris-en-Oisans, Oz-en-Oisans, Vaujany, Villard-Reculas, up to Pic Blanc (3,330 m) incl. Sarenne. 250 km, 111 runs, 67 lifts (operator). | FR · Europe/Paris · EUR | Tomorrowland Winter 20–27 Mar 2027 |
| `verbier-4-vallees` | Verbier, Savoleyres–La Tzoumaz, Bruson, Nendaz, Siviez, Veysonnaz, Thyon, Mont-Fort; Le Châble gondola from the valley (train station) as the access link. 410 km. | CH · Europe/Zurich · CHF | Biggest area of this batch: be complete. Verbier–La Tzoumaz pass vs 4 Vallées pass: record which lifts need which |
| `chamonix` | Le Brévent–La Flégère (linked by cable car), Grands Montets (Argentière), Balme–Le Tour–Vallorcine, Les Houches; Aiguille du Midi and Montenvers rack railway as excursion lifts with **no pistes** (Vallée Blanche is off-piste: no run); Chamonix buses and the Mont-Blanc Express train as transport links. 169 km, 82 lifts (2026/27 press kit). | FR · Europe/Paris · EUR | Four separate areas joined by bus and train. Montenvers = lift type `train` |
| `bansko` | The whole Bansko ski area: town gondola via Chalin Valog to Banderishka Poliana, Shiligarnika, Todorka, Plato, the ski road back to town. 70–75 km, 14 lifts. **Dobrinishte out.** | BG · Europe/Sofia · EUR (Bulgaria uses the euro: confirm on the operator's price page; no lev amounts) | Thin data expected: say so, don't fill gaps |

Season facts already found (re-check on the operator's own page): plan section 6 table.

## Rules (from the plan, section 7)
- **Blocked or refused sources: don't work around** (no mirrors, caches, archive copies, other tools). Write them down. Already known blocked: winter.intermaps.com (robots), dolomitisuperski.com (403). Don't call any operator's live JSON feed more than once (one sample only, E5).
- **No Overpass / OpenSkiMap API calls from researchers** in this run (two plans share this Mac and Overpass refuses bursts). The area builder matches OSM later. Leave `osm_names` out unless you read them from a page.
- Official operator / tourist office pages beat aggregators (skiresort.info, onthesnow…). Aggregators only to fill a gap, marked as such, ideally with `confirm`.
- Never contact anyone, never sign up, never pay, never accept terms or cookie banners on a site. If someone should be asked, write it in your report for the owner.
- No secrets in files. Don't use the Claude Browser pane (the owner may be using it); use fetch and search tools.
- Stop at about 60 tool calls. If not done: write what you have, and a short `research/HANDBACK-E<n>.md` (done, left, where you stopped), then report.

## Card changes for this batch (on top of the last brief's cards)
- **E1 Runs:** Grandvalira numbers? (check; key by sector). Alpe d'Huez: key by name; Sarenne (black, ~16 km) is a validation run. Verbier 4 Vallées: runs are numbered per sector; key by sub-area. Chamonix: key by area (brevent-flegere, grands-montets, balme, les-houches); no runs for the Aiguille du Midi or Montenvers. Bansko: runs are numbered on the official map (check); the ski road (Ski Path / "Ski road") back to town is a validation run. Validation runs: Sarenne (Alpe d'Huez); Gall de Bosc (Grandvalira); Bansko ski road; pick 2–3 more per area with official length and drop.
- **E2 Lifts:** open/close per lift by date range; mid-season closures as `closed`. Chamonix: Grands Montets' Lognan and top cable cars (one source says closed all winter, another names a new Argentière–Lognan gondola: settle it, cite both), the Brévent–Flégère link cable car, Aiguille du Midi and Montenvers (`train`) as excursion lifts. Verbier: Le Châble gondola, Mont-Fort cable car and the pass split per lift. Grandvalira: Funicamp, Soldeu and Canillo gondolas. Bansko: town gondola and mid-station.
- **E5 Live, transport & avalanche:** prefer open GTFS with a licence: transport.data.gouv.fr for Isère (Alpe d'Huez) and Haute-Savoie (Chamonix), opentransportdata.swiss for Verbier/PostBus/Le Châble, SNCF for the Mont-Blanc Express (Saint-Gervais–Vallorcine), Andorra's national bus (mobilitat.ad) if published. Avalanche: Météo-France massif ids for Grandes Rousses (Alpe d'Huez; check Oisans too) and Mont-Blanc (Chamonix; check Aiguilles Rouges coverage) — use the ids as `source/app/avalanche.js` (`meteofrance` block) writes them (e.g. `FR-06`); SLF micro-region ids for Verbier, Nendaz, Veysonnaz, Thyon, Bruson (prove by the SLF polygon file); Grandvalira: the Météo-France "Andorre" massif id and whether Andorra's own service (meteo.ad) publishes a machine feed (the Foundation agent decides; you report what you find); Bansko: is there any rated bulletin with a machine feed (Bulgarian Avalanche Association, Mountain Rescue Service, EAWS member list)? Say clearly if none.
- **E6 Seasons & trip finder:** `currency` EUR (CHF for Verbier). `tripPrice` input: a sourced typical nightly price per main town, in local currency, or `confirm`. Booking.com/Airbnb queries per main town. The level split is filled from the map after the build: don't fill it.

## Report back
Short: what you wrote (paths), counts, gaps, conflicts, blocked sources, anything for the owner. The detail lives in the files.
