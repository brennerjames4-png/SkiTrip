# Zermatt-Cervinia: builder handback (card F, 7 Dec 2026, round 1)

Slug `zermatt-cervinia`, branch `area/zermatt-cervinia` (release branch merged in, train lift type included). Hidden, nothing live.

## Done (committed)
- region.json (hidden, showUnconfirmed, CH+IT, ch/it schemes, CHF, 5 staged areas, 10 weather points, avalanche SLF+AINEVA, 3 booking towns with level split), build.json (incl. `trainWays`), patches.json (2 nameRuns), build.py (full-planet Overpass list; Kumme chain), prep_research.py (re-runnable research edits), mk_region.py, find_train.py, all pipeline outputs, run_facts.json, slope.json, NOTES.md (build report + builder notes).
- Counts: runs 74 of 83 official matched (445 pieces); lifts 49 drawn of 59 official rows (incl. Gornergrat rack railway, type t, 9,292 m); huts 46; spots 59 placed; bus links 3 + walk 3 (Elektrobus 571/572); buildings 2,736; 50 m grid, 151k nodes.
- Routing proven both ways on the page's own router (5 Mar 2027): Zermatt to Cervinia 1 h 19, Cervinia to Zermatt 1 h 06, Valtournenche to/from Cervinia 51/55 min; 49 of 49 lifts reachable and back (`checks/islands.txt`).
- `assemble.py` validation passes.

## Left for round 2
1. Live adapter (separate commit): Italian side cervinia.it every 10 min (`impianti.SECTEUR[]`), Zermatt side matterhornparadise.ch `facility-tab` once a day with credit (Paradiski daily pattern); parsers, fixtures (one fresh GET each), tests, `node db/sync_live_parsers.mjs` and `--check`; `region.json live`.
2. Seed SQL (`node db/gen_seed.mjs zermatt-cervinia ...`, not applied); `checks/skiday_lap.mjs`.
3. Screenshots at iPhone size (overview, run card, hut card, Day Planner, Advanced Plus brief); camera values are a first guess (`r 24000`, `rPhone 38000`); `defaults.walkRun` is empty and `from`/`to` are town names: check in the app.
4. Section 2 checklist evidence in NOTES.md; check weather `best_match` model; Cervinia/Valtournenche hours (12-hour style, undated) and the Zermatt per-lift hours against the page.
5. Verify the app shows the Gornergrat "Rack railway" card and the three town cards; Täsch not built.

## Shared-code requests
1. **Mid-season lift closure.** `liftOpen(L, day)` (template.html ~l.700) knows one season window per lift. Glacier Ride II (the Zermatt-Cervinia link) is closed 7 Jan to 26 Feb 2027: the data carries `closed: [{from,to,why,source}]` on the lifts_official row (inert). Request: read `closed` in `liftOpen` (and the card season text), so the router and the Day Planner do not cross the link on those dates; the last ascent from Zermatt for Cervinia (14:50 / 15:20) would need a per-lift last-ride-for-link rule, otherwise it stays a note. Until then a person routed across the link in Jan/Feb gets a plan that cannot be done.
2. `rideDown` is set by hand on two-way glacier lifts; fine as is.
3. Backlog items 1 (osm_id chains: Kumme CHAIN in build.py) and 3 (lunch breaks) apply here too.

## Owner questions
1. Zermatt e-bus fare unconfirmed (municipal site blocks bots): ask Elektrobusbetrieb Zermatt (+41 27 967 45 68).
2. Cervinia / Valtournenche 2026/27 shuttle timetable and fare: ask Cervino S.p.A. (+39 0166 94 43 11) or Arriva Aosta; no Italian bus link until then.
3. Zermatt nightly price default: the 100 +/- 30 CHF default is low for Zermatt; no sourced figure, so none set.
4. Confirm the English name of the Valle d'Aosta avalanche office (SLF.md).
5. Theodul Express and Skilift Plateau Rosa (Glacier Paradise): which OSM lines they are (not found); the ZBAG timetable's Hirli / Theodul Express columns are read by position.
6. Pre-season check: which Italian lifts open on 24 Oct, and Hohtälli-Rote Nase (timetable says depends on snow, Wikipedia says closed).
