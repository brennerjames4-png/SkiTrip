# Zermatt-Cervinia: builder handback (card F, rounds 1 and 2, 7 Dec 2026)

Slug `zermatt-cervinia`, branch `area/zermatt-cervinia` (release branch merged in: train type and closure support). Hidden, nothing live, nothing applied.

## Done (committed)
- Round 1: region.json, build.json (incl. `trainWays`), patches.json, build.py, prep_research.py, mk_region.py, find_train.py, all pipeline outputs, run_facts.json, slope.json, NOTES.md.
- Round 2: live adapter (f9ef1d3, fix 10d90c7); closure check + seed SQL (9cec4c3); skiday_lap check, camera and walk start (7647282); shots script, fixture, screenshots, db/api sync, NOTES/STATUS (last commit).
- Counts: runs 74 of 83 official matched (445 pieces); lifts 49 drawn of 59 official rows (incl. Gornergrat rack railway, type t); huts 46; spots 59; towns 3; bus links 3 + walk 3; buildings 2,736; seed 108 places.
- Routing (the page's router): all 49 lifts reachable both ways inside (15 Jan 2027) and outside (5 Mar 2027) the 7 Jan-26 Feb closure; Zermatt to Cervinia 1 h 19, Cervinia to Zermatt 1 h 06 on both days (neither uses Glacier Ride II); Valtournenche to/from Cervinia 51/55 min. Closure test: Zermatt to the Testa Grigia end of Glacier Ride II is 55 min outside (rides it down) and 1 h 09 inside (skis to Plateau Rosa, Testa drag, walk) with the warning "closed 7 Jan-26 Feb: maintenance".
- Tests: 187 pass, 4 fail = the known pg failures. `tests/live/zermatt-cervinia.test.mjs` 7 pass. `db/sync_live_parsers.mjs --check` up to date; `db/sync_wx.mjs` and `db/sync_conditions.mjs` run (db/api/index.mjs carries this area).
- Skiday check PASS (Zermatt side). Screenshots: `source/shots/zermatt-cervinia/` and `docs/five-more-areas/screens/zermatt-cervinia/`.

## Gaps
- Live status not seen with live data on the page (harness blocks outside hosts); no live read of either site was made by the page.
- 10 official lifts and 9 official runs not in OSM (NOTES.md, no guesses); Tasch shuttle out of scope.
- "No blacks" and "Easiest" route modes, My places, apres check, route home, plans and pins, offline `sw.js`, iOS bundle: not exercised.
- Cervinia-side ski-day check splits the Cime Bianche gondola ride in three (3 lifts, expected 2); synthetic track, not investigated.

## Shared-code requests
1. **Currency prefix overlap in the trip finder** (`trip.js` / CSS): the prefix in the price inputs is wider than the left padding for CHF, so "CHF" overlaps the first digit. Pad by symbol length.
2. **Per-row "checked once a day" label** for daily-read lifts: the Zermatt cards still say "live from the lift company"; the once-a-day note is only in the hours text.
3. **skiday.js**: a gondola ride beside another lift line (Cime Bianche gondola next to the Plan Maison chair) may be split into several rides (see Gaps); worth a look.
4. `db/api/index.mjs` `WX_AREAS` / `COND_AREAS` are single generated lines: if the merge conflicts, re-run `node db/sync_wx.mjs && node db/sync_conditions.mjs`.
5. The `regions` table row holds one country (CH); the catalogue carries CH+IT through `countries`.

## Owner questions
1. Zermatt nightly price: the 100 +/- 30 CHF default is low for Zermatt; the research has no sourced nightly price, so `tripPrice` is not set.
2. Zermatt e-bus fare unconfirmed (municipal site blocks bots): Elektrobusbetrieb Zermatt (+41 27 967 45 68).
3. Cervinia / Valtournenche 2026/27 shuttle timetable and fare: Cervino S.p.A. (+39 0166 94 43 11) or Arriva Aosta; no Italian bus link until then.
4. Confirm the English name of the Valle d'Aosta avalanche office.
5. Which OSM line is the Zermatt list's "Skilift Plateau Rosa" (likely one of Plateau Rosa 1/2/3) and where are Theodul Express, Gobba di Rollin (lift) and Desert.
6. Pre-season: which Italian lifts open on 24 Oct; Hohtalli-Rote Nase (timetable says depends on snow, Wikipedia says closed).
7. Is the Glacier Ride II closure (7 Jan-26 Feb) still current at the start of the season (source: ZBAG timetable PDF)?
