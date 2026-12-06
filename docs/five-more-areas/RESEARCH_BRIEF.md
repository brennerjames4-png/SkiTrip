# Research brief: five more areas (cards E1–E6)

Written 6 Dec 2026 by the Lead (Session 1). Every research agent reads this whole file first, then does only its own card for its own area.
Plan: `docs/five-more-areas/ski-app-five-more-areas.md` (sections 1, 7, 10, 12). Earlier cards with more detail: `docs/NEXT_PHASE_FIVE_AREAS.md` section 9 (E1–E6).

## Where you work
- Repo worktree: `/Users/jamesbrenner/building/skitrip planner/.worktrees/five-more-areas` (branch `release/five-more-areas`). Work only there.
- Write **only** into `source/regions/<slug>/research/` (create the folder if missing). Official piste maps you download for fact-checking go in `source/reference/<slug>/` (never reproduced in the app). Nothing else.
- **Don't commit, don't push, don't switch branches.** The Lead commits. Other agents write to other files in parallel; never touch a file that isn't yours.

## Field names: copy the shapes the build already reads
No packs, no converter (`pack2app.py` is for old packs only). Write the build's own field names directly.
- **Template:** `source/regions/ski-arlberg/research/*.json` (researched in this repo, same kind of job). Open your file's twin there and copy its top-level keys and per-row fields. `source/regions/portes-du-soleil/research/` is a second example (two countries).
- **What the build reads:** `source/pipeline/build_region.py` (`lift_hours()`, `first_open()`, `main()`), `source/pipeline/regionkit/pistes.py`, `regionkit/places.py`, `regionkit/unconfirmed.py`. If a field matters there, fill it.
- Every row: `source` (URL) and the file a top-level `checked` date (`2026-12-06` or the day you read it). Anything not confirmed: `"confirm": true` plus a short `confirm_note`. **Never guess a number or a time.** Leave it `null` with `confirm`.
- Text in the files is plain, short, our own words. No copied descriptions, no images, no map art.

## Area slugs and scope
| Slug | Build exactly this | Country / tz | Notes |
|---|---|---|---|
| `ischgl-samnaun` | Silvretta Arena Ischgl/Samnaun: Ischgl (AT) + Samnaun (CH) incl. Samnaun-Ravaisch double-decker and the Alp Trider Sattel side. 239 km, 46 lifts. **Galtür (Silvapark) out.** | AT + CH · Europe/Vienna, Europe/Zurich (same offset) | Three new 8-seat chairs for 2026/27 and the Twinliner Samnaun renewal (ischgl.com news): confirm names |
| `paradiski` | La Plagne + Les Arcs/Peisey-Vallandry + Villaroger, linked by the Vanoise Express. Villages: Plagne Centre, Aime 2000, Plagne Villages, Plagne Soleil, Belle Plagne, Plagne Bellecôte, Plagne 1800, Montchavin–Les Coches, Champagny-en-Vanoise, Montalbert; Arc 1600, 1800, 1950, 2000, Peisey, Vallandry, Villaroger; Bourg-Saint-Maurice funicular (Arc-en-Ciel) as a transport link. 425 km. | FR · Europe/Paris | Vanoise Express link 12 Dec 2026 – 17 Apr 2027; each half to 24 Apr 2027. Biggest area: be complete |
| `zermatt-cervinia` | Matterhorn Ski Paradise: Zermatt (Sunnegga–Rothorn, Gornergrat incl. the rack railway, Schwarzsee–Trockener Steg–Matterhorn Glacier Paradise) + Breuil-Cervinia + Valtournenche (IT). | CH + IT · Europe/Zurich, Europe/Rome | Zermatt's own km is UNCHECKED: find it. Gornergrat railway = lift type `train`. Zermatt pass vs International pass (adds Italy): record which lifts need which |
| `mayrhofen` | Mayrhofen ski area (Mountopolis): Penken, Horberg, Finkenberg, Rastkogel, Eggalm, plus Ahorn (own gondola from the village, not lift-linked: walk/bus link). 142 km, 61 lifts. | AT · Europe/Vienna | Penkenbahn 08:30–17:00 to 24 Dec, then 08:00–17:00; Ahornbahn 07:30 (confirm per lift) |
| `gudauri` | Gudauri, Georgia: the whole lift-linked area incl. Kobi / Kobi–Gudauri gondolas and the new Kikilo lifts. | GE · Asia/Tbilisi (UTC+4, no DST) | Operator M.T.A. Size disagrees (35/52/76 km): don't pick one; list each with source (the build measures it). Thin data expected: say so, don't fill gaps |

Season facts already found (re-check on the operator's own page): plan section 6 table.

## Rules (from the plan, section 7)
- **Blocked or refused sources: don't work around** (no mirrors, caches, archive copies, other tools). Write them down. Already known blocked: winter.intermaps.com (robots), dolomitisuperski.com (403). Don't call any operator's live JSON feed more than once (one sample only, E5).
- Official operator / tourist office pages beat aggregators (skiresort.info, onthesnow…). Aggregators only to fill a gap, marked as such, ideally with `confirm`.
- Never contact anyone, never sign up, never pay, never accept terms on a site. If someone should be asked, write it in your report for the owner.
- No secrets in files.
- Stop at about 60 tool calls. If not done: write what you have, and a short `research/HANDBACK-E<n>.md` (done, left, where you stopped), then report.

## Cards

### E1 Runs → `research/runs_official.json`
Every run on the official run list / piste map: `key` (`<sub-area-slug>:<no or name>`), `sub_area`, `no` (official number, if numbered), `name`, `colour` (green/blue/red/black/ski route/freeride/park), `kind` letter as in the template, `length_m`, `drop_m`, `top_m`, `bottom_m` (official where published, else null), `valley_run`, `status`, `osm_names` if you checked OpenSkiMap, `source`. Plus `validation_runs` (3–5 famous runs with official length and drop), `parks`, `flags` (on official list but not in OSM, and the reverse), `counts`.
Area notes: Ischgl numbers runs (AT + CH sides). Paradiski doesn't number; key by name. Zermatt numbers runs; Cervinia/Valtournenche number in their own series, so key by sub-area. Mayrhofen numbers runs. Gudauri: whatever the operator publishes (gudauri.travel or MTA), note gaps.

### E2 Lifts → `research/lifts_official.json`
Every lift: `num` (if numbered), `name`, `sub_area`, `region`, `type` (gondola/cable car/chair/drag/funicular/train), `type_letter`, `base_m`, `top_m`, `length_m`, `seats`, `ride_min`, `opens`, `closes` as date ranges `[{from, to, opens, time}]` where hours change in the season, `season {from, to}` where a lift runs on its own dates, `source`. Plus `flags` (new or removed for 2026/27, lifts that run only some days, links with their own last-ride times), `gaps`, `count`.
Area notes: Zermatt Gornergrat railway as type `train` (stations and timetable). Paradiski: Vanoise Express with its own link dates. Ischgl: which lifts are on the Swiss side. Mayrhofen: Ahornbahn separate. Gudauri: hours (Wikipedia says 10:00–16:00, later 09:00–17:00: confirm on an operator page).

### E3 Huts & après → `research/huts.json`
Every mountain hut, restaurant and après bar on the slopes (the Campiglio standard: hours one by one; "opens with the lifts" means "call ahead"). Fields as the template: `name`, `sub_area`, `lat`, `lon`, `ele_m`, `hours`, `phone`, `website`, `apres`, `note`, `near` (run or lift), `on_official_map`, `source`, `confirm`. Village-base bars go in `village_base_handoff` (E4 decides). Mountain places only.
Starting names to verify: Ischgl: Pardorama, Paznauner Taja, Schatzi Bar, Niki's Stadl, Trofana Alm (base). Samnaun: Alp Trida. Zermatt: Chez Vrony, Findlerhof, Zum See, Adler Hitta, Gandegghütte. Cervinia: Chalet Etoile, Bontadini. Paradiski: La Folie Douce Plagne, Chalet de Bellecôte, Belliou La Fumée, Le Sanglier Qui Fume (confirm all). Mayrhofen: Ice Bar / Harakiri area, Schneekarhütte, Wedelhütte (Hintertux is out!), Penkenalm. Gudauri: Gudauri Hut, Bagzi (confirm).

### E4 Town spots → `research/spots.json`
Bars, après spots, restaurants and night spots in every village in scope (separate layer from huts). Fields as the template: `name`, `village`, `part`, `lat`, `lon`, `kind` (bar/après/restaurant/night), `hours`, `phone`, `note`, `source`, `sources`, `confirm`. Plus `per_village` counts, `gaps`, `left_out`. Leave out summer-only places and shops.
Famous names to verify: Ischgl: Kuhstall, Trofana Alm, Pacha, Schatzi, Feuer & Eis. Mayrhofen: Ice Bar, Scotland Yard, Brück'n Stadl, Arena. Zermatt: Hennu Stall, Elsie's Bar, Papperla Pub, Broken Bar. Cervinia: Yeti, Copa Pan. Paradiski: Arc 1950 village bars, Plagne Centre / Belle Plagne bars. Gudauri: whatever is mapped and published; a small list is fine.

### E5 Live & transport → `research/live_and_transport.md`, `research/transport.json`, `research/terms.md`, one `research/live_sample.*`
- **Live status:** the operator's own live lift/run page or feed. URL, format, how lifts/runs are identified (match to E2 names/numbers), update rate, **terms of use read and quoted in short**, and the policy decision per the owner's rule (plan section 7): every 10 minutes only where the site doesn't restrict public data use; where terms restrict reuse, once a day at most or not at all. Save **one** sample response. Check robots.txt; if disallowed, record and stop.
- **Transport:** bus lines with stops in order, each stop `name` and `first` (first departure at that stop, HH:MM, typical main-season weekday), `last` if published; on the line `every_min`, `season {from, to}`, `free` (with ski pass?); plus `lift_access` rows (lift, nearest stop spelled exactly as in `stops`, lines). Template: `ski-arlberg/research/transport.json`. Prefer open GTFS with a licence (transport.data.gouv.fr for Savoie; opentransportdata.swiss for Zermatt e-buses and Samnaun PostBus; Austrian national/VVT feeds for Ischgl and Mayrhofen). Name the licence. Also funiculars/railways that link villages (Bourg-Saint-Maurice Arc-en-Ciel, Gornergrat as transport, Samnaun–Ischgl buses, Zillertalbahn if relevant).
- **Avalanche region ids** for the area: SLF (CH sides: find SLF's micro-region ids for Samnaun and Zermatt), Euregio (Ischgl, Mayrhofen: `AT-07-xx`), Météo-France (Paradiski massif ids: Vanoise, Haute-Tarentaise, Beaufortain…), AINEVA / Valle d'Aosta (Cervinia, Valtournenche: which service publishes CAAML for them, and its region id). Gudauri: is there any rated bulletin (CAAML or otherwise)? Say clearly if none. Put these under `avalanche` in `live_and_transport.md` with sources.
Area notes: Paradiski navettes (La Plagne, Les Arcs), Ischgl/Samnaun buses, Zermatt e-buses, Mayrhofen ski bus, Gudauri none expected (say so if none).

### E6 Seasons & trip finder → `research/area_info.json`
Fields as the template: `seasons` per sub-area (opens/closes, official first, conflicts listed in `conflicts`), `lifts_default` (default first and last lift), `weather_point` plus a list of **10 candidate weather points** (`weather_points`: name, role valley/mid/top, lat, lon, elev; lift stations from OSM are fine), `description` (2–3 plain sentences, our own words), `towns` (main towns with `booking_query`, `airbnb_query`, `lift_base`, `ele_m`), `official_stats` (km, runs, lifts with sources), `pass_notes` (which pass covers what, e.g. Zermatt vs International), `currency` (EUR / CHF / GEL as shown on the operator's own price page), `flags_for_area_head`.
The level split (blue/red/black) is computed later from the built map. Don't fill it.

## Report back
Short: what you wrote (paths), counts, gaps, conflicts, blocked sources, anything for the owner. The detail lives in the files.
