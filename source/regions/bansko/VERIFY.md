# Bansko: Verifier report (card G, Sonnet medium, 8 Dec 2026)

Checked branch `area/bansko` at 04fca7e. Read-only: no data or code changed; this is the only file written. One public operator fetch (https://banskoski.com/en/page/lifts-and-ski-slopes, read 8 Dec 2026). No Overpass, no avalanche.bg, nothing published or applied.

Paths below are under `source/regions/bansko/` unless stated.

## Verdict: PASS with fixes

Nothing blocks a hidden build or the joint Check. One data fix is worth doing before it goes live (Kolarski base altitude). The rest are wording and presentation points.

## Item results

### 1. Lifts: PASS (one altitude FAIL inside it)
- 19 lifts in `data.json`, all bottom < top, types right: gondola `g` in two sections joined at Chalin Valog (994-1467, 1467-1594; operator rise 601 vs 600 drawn), 9 chairs `c`, 9 drags `s`. OSM lengths 3297 + 2913 = 6210 m vs operator 6233 m.
- Hours match the operator page on 8 Dec: gondola 08:30-17:00; Banderitsa 2 09:00, last ride 16:15; Plato 09:00, last ride 16:00; all others 08:45-16:15 (`data.json` `cl` field, `lifts_official.json`). The operator page lists no per-lift opening dates, only "as of 8 Dec" status.
- Season 1 Dec to 11 Apr in `region.json:season` with `expected: true`, the 19 Dec launch in the note and `seasonNote`. Matches the decision.
- Altitudes against the operator's rise column (the operator gives rise only; altitudes are third-party, `u` = confirm):
  - Within 5 m to 10 m of base + rise: Todorka 703 vs 700, Banderitsa 1 626 vs 630, Banderitsa 2 301 vs 301, Shiligarnika 483 vs 483, Chalin Valog 325 vs 325, Plato 375 vs 381, Stara kotva 188 vs 188, Detska kotva 145 vs 150, Vlek Chalin 85 vs 87.
  - **FAIL: Kolarski base 1538 (top 1914) = rise 376, operator says 316** (`lifts_official.json` Kolarski). 1914 - 316 = 1598, and the terrain gives 1599. The 1538 looks like a third-party typo. NOTES lists it as "base off > 15 m (+61)" but keeps 1538.
  - Mosta base 1657 (top 2207) = rise 550 vs operator 581 (about 1626); terrain 1633. Smaller, 24 to 31 m. Should-fix.
- The 4 OSM-only beginner lifts (Baby Drag, Panitsa A, C, D) carry `u: [alt, hrs]` and `confirm: true` in research with the OSM way id as source. PASS. Panitsa B is on the operator list.
- **Panitsa B attribution is inferred.** The operator table has "Panica B: baby drag, 2 carpets + 3 drags of 100 m, 100 m" and a separate unnamed drag (412 m, rise 52). The builder gave Panitsa B the unnamed row's 412 m and rise (1603-1653 = 50). Plausible but unproved. Should-fix: mark Panitsa B's length `confirm`. (The 8 Dec table read here came through a summariser; the 412 / 52 row is not named on the page.)
- Not drawn: OSM magic carpet (way 255966686), recorded in `lifts_official.json` `lifts_not_drawn`. Fine.

### 2. Runs: PASS
Operator run table (8 Dec) vs `data.json`: all 19 matched names have the operator colour (Kolarski B, Banderitsa R, Plato 1 B, Balkaniada R, 4a R, Shiligarnik 1 B, 5a B, Todorka R, Stara pista R, Ulen R, Tomba K, 9a K, Shiligarnik 2 B, Plato 2 R, Strazhite R, Chalin Valog 1 and 2 R). Both ski roads blue by the Lead's rule (operator: orange). `difficulty: "bg"`, no green. Official 10a and 14 absent from OSM (logged), run 13 does not exist on the operator list.

Length and drop against the model (NOTES validation table, rechecked from `run_facts.json`):
| Run | Official | Model | Verdict |
|---|---|---|---|
| Chalin Valog 2 (15) | 1429 m / 310 m | 1407 m / 306 m (-1.5% / -1.4%) | within 5% |
| Shiligarnik 1 (5) | 2047 m / 487 m | 1922 m / 420 m (-6.1% / -13.9%) | outside 5%; not explained in NOTES (should-fix, one line) |
| Tomba (9) | 2567 m / 925 m | 1790 m / 602 m (-30%) | outside, explained in NOTES:253 only |
| Todorka (6) | 1690 m / 470 m | 1226 m / 424 m (-27.5% / -9.8%) | outside, explained in NOTES:253 only |
| Ski road No. 1 (17) | 16000 m / 1600 m | 7910 m / 712 m (-51% / -55%) | outside, see item 3 |

- "Official" lengths here are aggregator or 2016-catalogue figures; the operator publishes none. `dataNotes` says lengths are "measured on the map (about)", which covers it generically, but neither Tomba nor the ski road is called out in `dataNotes`/UI; the explanation is in NOTES only.
- **Tomba reconciles:** Tomba (1670 m plan length) + Tomba's sleeve 9a (877 m) = 2547 m vs 2567 m (-0.8%). The aggregator figure is almost certainly Tomba + its 9a connector, which the operator says is the only way onto Tomba today. The builder's "OSM is shorter" is the weaker explanation; this is the better one and goes in NOTES. The drop 925 vs 602 is not explained by it (Tomba starts at 2198 on the map; 925 would start near 2520). Treat 925 as unreliable.
- Todorka: OSM run top is 2306 against the lift top 2428, so the drawn run misses the upper ~120 m. The run card says 0.8 mi / 424 m drop. Should-fix (note, or extend the line later).

### 3. Scope: PASS
- 47 pieces, kinds B 60%, R 33%, K 8% only. **No `U`, no `O`, no off-piste/touring/freeride.** Verified by listing every `k` value in `data.json` (B, R, K).
- Pieces by name: Ski road No. 2 (18) 1 piece B; Ski road No. 1 (17) 16 pieces B; Kolarski (1) 3 pieces B; Shiligarnik 2 (10) 2 B; Shiligarnik 1 (5) 1 B; Connection with Shiligarnik 2 (5a) 2 B; Plato 1 (3) B; Tomba (9) K; Tomba's sleeve (9a) K; Banderitsa (2) R; Balkaniada (4) 3 R; Connection with Todorka (4a) R; Todorka (6) 2 R; Stara pista (7) R; Ulen (8) R; Plato 2 (11) R; Strazhite (12) 2 R; Chalin Valog 1 (16) 4 R; Chalin Valog 2 (15) 2 R; plus 2 unnamed OSM connectors: 280 m B beside the Kolarski top and 317 m R near Chalin Valog. Both short connectors inside the ski area, reasonable. All inside the Bansko bbox; none from Dobrinishte or another area. Cross-country and biathlon tracks are not read.
- **Ski road No. 1: PASS geometrically.** Of the 16 pieces (18 ways minus 2 removed duplicates), the main chain is 40, 41, 32, 33, 42, 29, 35, 36, 37, 34 (start of each piece to end of the previous one, gaps at most 29 m, bridged by the router). Every piece is drawn top to bottom and descends: 1735 m at Shiligarnika bottom to 993 m at the gondola base, about 7.8 km. The "drawn uphill" hint comes from the 1а variants (pieces 25, 26, 46 about 0.7 km; 23; 30; 43 a 172 m loop) being added to the same run, not from a piece drawn the wrong way. The route proofs ski it downhill.
- **Misleading figure:** the run card shows ~7.9 km / 712 m while the operator's catalogue says 16 km "top to town". The drawn road starts at Shiligarnika bottom, so Todorka/Plato to town is a chain of runs, not one road. Not an error, but a user comparing to marketing sees half. Should-fix: add one line to `dataNotes` or the run's note.

### 4. Huts and spots: PASS
- Huts: 5 phone numbers come from banskoski.com restaurant pages (research/huts.json sources); Cafe Chajnika and Kolibata "none published". Hours "Not published: call ahead" for all, flagged `u: hrs`. No invented numbers. The hut card screenshot shows "unconfirmed" on name, hours and "The pin is approximate."
- The 4 huts at lift stations (VIP Room Club, Shtekite, Cafe Chajnika at the Banderitsa 1 bottom, all three at exactly the same point -922, 1619; Bla-Bla at the Shiligarnika bottom) carry `u: pos`. PASS. Three pins on one spot will overlap; should-fix (offset them 15 to 20 m or note).
- Spots: 20 placed, hours and phones are sourced to guides/listings or the venue's own site and flagged `u`. One minor: Kasapinova Mehana's phone is not flagged `u: ph` (source is the municipal page, fine).

### 5. Transport: PASS
`roads.json` has no bus links; `transport.json` `lines` and `lift_access` empty, top-level and gondola link `confirm: true`, hotel shuttle `confirm`. The `drive` row (operator getting-there page) has no `confirm`, which is fine, it is sourced. No bus invented.

### 6. Avalanche and live: PASS
- No `avalanche` key in `region.json`. `docs/areas-west/screens/bansko/advanced_brief.png` (read): "There is no avalanche bulletin source for this area yet, so SkiTrip shows no off-piste information here." No off-piste content on the screen.
- `git diff --stat release/areas-west..HEAD -- source/app source/pipeline db` is empty; the branch touches only `source/regions/bansko` and `docs/areas-west`. No live adapter, owner policy respected.

### 7. Weather: PASS
10 points in `region.json:weather.points`, all `confirm`, with the OSM station source; `model: best_match`, `modelNote` states it resolves to ICON-EU for Bulgaria (test of 8 Dec 2026, identical to `icon_seamless` and `icon_eu`). Not re-tested (no new weather call made). `tz: Europe/Sofia`, `currency: EUR`, `hidden: true`, `showUnconfirmed: true`.

### 8. bookingTowns / tripPrice / seed: PASS
- One town (Bansko); plain description with honest "no public bus we could find"; levels B 60 R 33 K 8 from the named length (20.0 / 10.9 / 2.5 km of 33.4 km; the build report's 34.0 km includes the two unnamed connectors); 19 lifts; Booking.com and Airbnb queries present.
- `tripPrice` EUR 45 +/- 20, `confirm: true`. Arithmetic checks (GBP 57 and 97 halved at 1.15 = 33 to 56 EUR). The basis text says in words that the rate is "the builder's approximation, no rate was sourced" and that the prices are all-year averages, not winter. Honest and clearly marked. The wide margin covers peak weeks only partly; the owner question (Q5) is right.
- `db/seed_bansko.sql`: `on conflict (slug)` for regions, `(region_id, name)` for region_areas, `(region_id, map_key)` for places. Regenerated with `mk_seed.py` from the worktree root: **no diff** (`git status` clean after the run; "27 places, 0 members").

### 9. Cross-sector route: CAN'T CHECK (rerun), PASS on the file
- `checks/islands.txt`: 18 of 19 lifts reachable from the town gondola and back; Tsarna Mogila not; the town endpoint ok both ways; proofs Bansko to Todorka 46 min, Todorka to Bansko 25 min by ski road No. 1, Plato, Banderitsa 2, Shiligarnika, Chalin Valog all route both ways. I read the file and found it consistent with the lift data (Tsarna Mogila has no run to its bottom in `data.json`).
- **Rerun failed in this checkout.** `checks/islands.py` on port 8702 (output sent to the scratchpad, not the worktree) printed `no hub Bottom of Gondola Bansko - Chalin Valog ; lifts 52`: the assembled page loaded another region's data (52 lifts), not Bansko's 19, so the page needs the Bansko data assembled in (publish step, not mine to run). I did not work around it. The file's claims are therefore **not reproduced**. Docstring of `checks/islands.py` still mentions the "Planpraz gondola" (copy-paste from another area); cosmetic.
- Tsarna Mogila closed all season: the operator page (8 Dec) lists it Closed, but so are 9 of the 15 lifts on that date (season not open), so the page alone does not prove "closed for the season". The better evidence is the 2016 catalogue (15 lifts including a closed Tsarna Mogila) in the research. The reading is fair as a `confirm` item with the existing wording ("no opening date published"); keep Owner Q3. The page also lists run 14 Closed under the same logic.

### 10. Town label: assess and recommend
Label at (2448, -3858) is 351 m from the gondola base and 380 m from the ski-road end (`data.json` towns). The router's "Walk to Bansko about 0.2 mi off the piste" is the true distance to that label, so it is accurate for the label, but a skier arriving on the ski road does not walk to Pirin Street in practice, and the old centre is 1 km away. **Recommendation: leave the label where it is (it is where the bars, mehanas and hotels are) and add a short note**, e.g. "Bansko (town)" with the gondola base as the lift access point in `placesText`; do not move it onto the gondola base, which would change every town route and make the walk look like zero. Should-fix only. Alternatively the Lead may prefer a second place "Gondola base (Bansko)" so the ski-road end ends at a real stop.

### 11. Screenshots: PASS (no defects)
All five read or checked: `overview.png`, `run_card.png` (Tomba: Black, about 1.1 mi, about 1,975 ft drop = model 602 m, gradient 36%), `hut_card.png` (unconfirmed badges), `day_planner.png` (step 1 of 10 only: shows nothing about the area), `advanced_brief.png`. Peak labels on the map (Калята, Шилигарника, Кулия, Вихрен, Тодорка) are Cyrillic only; the other areas use local names too, but an English-speaking user cannot read them. Should-fix: add a Latin form or an English-first label.

## Must-fix
1. **Kolarski base altitude 1538 m contradicts the operator's rise 316 m** (should be about 1598 m; terrain 1599 m). Fix in `research/lifts_official.json` / the lift's base, rebuild. (Mosta 1657 vs about 1626 is the smaller twin; fix at the same time.)

## Should-fix
1. Say in `dataNotes` or the run's note that Ski road No. 1 is 7.9 km from the Shiligarnika area, not the 16 km of the old catalogue.
2. Replace NOTES:253's "OSM shorter" for Tomba with the real cause (aggregator 2567 m = Tomba 1670 + 9a 877; drop 925 is unreliable), and note Shiligarnik 1 -6.1% / -13.9%, Todorka's run starts about 120 m below the lift top.
3. Panitsa B: mark the 412 m length / rise as `confirm` (matched to an unnamed operator row by guess).
4. Offset the three huts that share one pin at the Banderitsa 1 bottom.
5. Town label: leave, add the note (item 10).
6. Cyrillic-only peak labels.
7. Say outright in the Tsarna Mogila note that the 8 Dec "Closed" is not proof by itself.

## Could not reproduce
- `checks/islands.txt` (18 of 19 reachable): rerun failed on this checkout (loaded 52 lifts of another region), so only the saved file was checked.
- Weather ICON-EU equivalence: not re-tested (no weather call made); the modelNote text is as claimed.
- Operator 8 Dec page fetched once through a summariser; the "unnamed 412 m drag" and lift hours matched the builder's table, but the reading is second-hand.
- Tomba "OSM shorter" claim: reproduced (1670 vs 2567) but the cause is the missing 9a, not OSM being shorter.
