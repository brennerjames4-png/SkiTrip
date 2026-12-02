# B. Advanced Plus: status (Builder BB1)

Branch `next/advanced-plus` (from `release/next-update` 2e118f3), worktree `.worktrees/advanced-plus`. Nothing pushed, deployed or applied on Neon.
Written 2 Dec 2026.

## PLAN §2B, per area

| Item | campiglio-dolomiti | livigno | ski-arlberg | les-3-vallees | tignes-val-disere |
|---|---|---|---|---|---|
| Levels Beginner / Intermediate / Advanced / Advanced Plus, one line under Advanced Plus | [x] (app-wide) | [x] | [x] | [x] | [x] |
| `expert` → `advanced_plus` (migration **015**, see deviations); ski-day off-piste counting keys on `advanced_plus` | [x] (app-wide) | [x] | [x] | [x] | [x] |
| Brief: danger by elevation band, avalanche problems with aspects and elevations | [x] Euregio | [x] AINEVA | [x] Euregio Tirol + LWD Vorarlberg (facts only) | [x] danger + most-exposed aspects only (EAWS aggregate) | [x] same as 3V |
| Brief: new snow 24/48/72 h, wind, base/top temperature, freezing level, cloud, visibility | [x] | [x] | [x] | [x] | [x] |
| Snow-quality-by-aspect-and-time table | [x] | [x] | [x] | [x] | [x] |
| Map overlay (slope angle/aspect, flagged aspects) | BB2 (hook in place) | BB2 | BB2 | BB2 | BB2 |
| Issuer, issue time, link, gear line, "not a guide" line on every brief | [x] | [x] | [x] | [x] | [x] |
| Level 4–5: no off-piste suggestions; level 3: warning first, guide, flagged slopes first | [x] | [x] | [x] | [x] | [x] |
| Offline: last brief, clearly dated, re-checked against the phone clock | [x] | [x] | [x] | [x] | [x] |

Real fetch through the API code path, 2 Dec 2026 ~21:27 UTC (all HTTP 200):
- **Campiglio**: Euregio bulletin current, danger 2 (wind slab, persistent weak layers). Table built for 3 Dec.
- **Livigno**: AINEVA returned two bulletins. Neither was current at 21:27 UTC: the 2 Dec one was published 1 Dec 16:00 UTC (over 24 h old), and the 3 Dec one is valid only from 23:00 UTC. So the brief said "No current avalanche bulletin". This is the 24 h rule working as written (see gaps).
- **Arlberg**: Euregio Tirol and LWD Vorarlberg (AT-08) both current, danger 2. The AT-08 copy has no prose.
- **Les 3 Vallées / Tignes**: the EAWS FR file for 3 Dec was current (published 2 Dec 16:00, valid to 3 Dec 18:00), danger 2. The 2 Dec file was stale (a 30 Nov issue). Les 3 Vallées' table shows "Heavy, wet all day" below 2,500 m, because the freezing level was around 3,100 m and the night refreeze failed.

## What was built

- **Levels and the acceptance screen**:
  - `plan.js`: the `SKILLS` list, `AP_LINE`, the rules screen `apAcceptScreen` (key `urc_ap_accept_v1`), and a one-off `urc_skill` move from `expert` to `advanced_plus`.
  - Save fallback: if the server refuses `advanced_plus`, the app saves `advanced` there, keeps Advanced Plus on the phone, and the group sees "advanced".
  - Also updated: `skiday.js`, `strava.js`, and the API `update_me` whitelist (`db/api/index.mjs`).
- **`db/migrations/015_advanced_plus.sql`**: written, not applied. It is re-runnable: it moves expert rows to advanced_plus and sets the check to the four levels. The local test DB scripts (`tests/groups/dev-api.sh`, `run-groups-test.sh`) apply it.
- **`source/app/snowrules.js`**:
  - Rules R01–R29 with sources, per `B/snow-rules.md`.
  - Inputs derived from hourly history; confidence lowering; it never says "safe".
  - The table: 8 aspects × altitude bands, 08:00–17:00 every 30 min, collapsed into phrases.
  - Runs in the page, in node, and in the API (copied in by `db/sync_conditions.mjs --check`).
- **`source/app/avalanche.js`**:
  - CAAMLv6 parsing and source definitions.
  - The §7 checks: current = inside validTime AND published ≤ 24 h ago; every region of the area must be covered; area danger = highest level.
  - `assess()`, which gives `Conditions.state()`.
- **`source/app/condview.js`**: the brief markup. It is pure, so tests render it in node.
- **`source/app/cond.js`**:
  - The "Off-piste" chip and panel: shown for Advanced Plus, and in `?dev=1`.
  - Keeps the brief per area for offline use.
  - Dev fixtures: `?dev=1&cond=<slug>-calm|high`, plus `&condnow=<ISO>` and `&condopen=1`.
  - The overlay toggle and credits.
  - Exposes `window.Conditions = {state, open, refresh, brief}`.
- **Trip API `conditions {region}`**:
  - Public, also `GET ?action=conditions&region=`.
  - 30 min per area, retry after 60 s, stale copy kept up to 6 h (each copy is re-checked against the clock on the phone). No DB.
  - Fetches with the User-Agent `SkiTrip avalanche brief (github.com/brennerjames4-png/SkiTrip)`, plus its own Open-Meteo call (96 h past, 48 h ahead).
- **`region.json`** for each area: `avalanche: {source, regionIds}`, as in `B/sources.md`.
- **About / Map attribution**: a credit for each bulletin source is added to `#hSmall` and the Map panel line. The brief footer repeats the credit and links the licence.

## Decisions and interpretations (please check)

1. **Rule extensions** (marked in code comments):
   - R16/R17 also cover "not softened yet" (T below T_SOFT inside the window).
   - R18 continues past the window while T < 0.
   - R21 needs yesterday's melt.
   - Weak refreeze: softening starts at 0.5 × SOFT_H and lasts CORN_H − 0.5. A strong freeze (Tmin ≤ −6 °C) delays softening by 0.5 h.
2. **New-snow windows are anchored at 08:00** of the ski day. This stops snow "turning old" halfway through the table just because it slid out of a sliding 24 h window.
3. **Every bulletin region of an area must be current**, or the whole area shows "No current avalanche bulletin". The bulletins that are current are still shown, and missing regions are named.
4. **The table is built on the server**, for today and tomorrow, only when all regions are current at danger 1–3. At 4–5 there is no table, no overlay and no routes.
5. **French areas** use the keyless EAWS aggregate (`static.avalanche.report/eaws_bulletins/<date>/<date>-FR.json`). It gives danger plus the most-exposed aspects only, and no text is shown. files.data.gouv.fr is never fetched. `avalanche.js` (SOURCES.meteofrance) marks where a Météo-France API adapter would plug in.
6. **Vorarlberg (AT-08)**: structured facts only (danger, problems, aspects, elevations). No prose is stored or shown, and the brief links out to the service.
7. **The acceptance screen also gates the brief**. A phone moved from "Expert" to Advanced Plus sees the rules screen the first time it opens the brief.
8. **Units**: altitudes, temperatures, wind, visibility and new snow follow the rider's unit setting. The band labels come from the same numbers.
9. **Stale state**: "No current avalanche bulletin" now also names the last bulletin SkiTrip has (issuer, issued, valid until, "Not current"). §7 asks for issuer, issue time and link to always show; the stale box carries no danger level and no off-piste content.
10. **Wording with two issuers** (Arlberg): "according to the bulletins of X and Y". This is the plural of the PLAN §7 phrase.

## Deviations (with reasons)

- **Migration 015, not a rewrite of 005.** The brief said 015. 005 may already be on Neon, and 015 is safe to run more than once. It is not applied anywhere except the local test DBs.
- **The brief's weather comes from its own Open-Meteo call in the API, not from E's profile.** The brief asked for this, and it gives ~72 h of history for the snow rules. Temperatures can differ a little from the weather chip.
- **Test harness ports.** Other sessions hold 8765 / 8781 / 8782. So `chip.check.mjs` and `app.check.mjs` were run from scratch copies with only the port changed. For the chip check, the copy also rewrites the page's `location.port==='8765'` test as it serves it. Repo test files are unchanged.
- **Screenshots use `?dev=1` fixtures.** The dev-only "Weather profile" button (wx.js) was hidden with one line of console JS so it doesn't cover the sheet. The level-picker shot shows the select as an open list (`size=5`, set in the console) because a native drop-down can't be captured.

## Gaps

- **AINEVA evening gap (Livigno)**: bulletins are published at 16:00 UTC and valid from 23:00 UTC. Under the ≤24 h rule, Livigno shows "No current avalanche bulletin" every evening from 16:00 to 23:00 UTC. The rule is correct as written; the owner may want "published ≤ 24 h before the start of validity" instead. **I did not relax it.**
- **French last ~2 h**: valid until 18:00 the next day, but published 16:00 the day before. From 16:00 to 18:00 the old file is over 24 h old, so French areas show "No current" until the new file is picked up (it is fetched for today and tomorrow, so usually covered).
- **Snow-rule gap**: no rule covers 5–15 cm of new snow in mild air (T above −3 °C) with no sun. It falls to R29 "probably firm, packed" (low). Visible in the Campiglio level-3 fixture: "Powder until 10:30, firm, packed after 10:30".
- **Confidence**: a row takes the lowest confidence over its slots, so many rows read "low".
- **Sun model**: a generic 30° slope with an 8° horizon, cloud-weighted. No terrain shading.
- **No Météo-France API adapter** (needs an account); the French text is not shown.
- `tests/strava/server.test.mjs` was not run: it needs `npm install` in tests/strava for `pg`, and it is not on the brief's list. It doesn't touch the skill code.

## Owner questions

1. **LWD Vorarlberg reuse terms**: ask them? Until then, facts only plus a link out.
2. **Météo-France API account** for full French bulletins (text, problems, elevations)?
3. **Apply migration 015 on Neon** (with the API release; the app's fallback covers the gap)?
4. **Release order**:
   - Deploy the trip API with `conditions` and the new skill list.
   - Apply 015.
   - Publish the site. The region.json changes bump every area's map version, so phones re-download region.json.
5. **AINEVA evening gap**: keep the strict 24 h rule, or count from the start of validity?
6. **The gear line says "In Italy this is required by law"** (PLAN §7, verbatim) in Austrian and French areas too. Keep it, or make it per country?

## Verifier fixes (3 Dec 2026, after VERIFY.md FAIL)

Everything now fails closed. Tests: `tests/conditions/gates.test.mjs` (7 tests, edited fixtures, injectable clock).
- **M1** No usable danger rating (missing, `[]`, `no_rating`, unknown word, or one band unrated) never reads as favourable.
  The brief says "Danger not rated: the bulletin gives no danger rating for this area, so SkiTrip shows no off-piste
  information", with no verdict and no off-piste content (`condview.js` ~89–101; the view also checks the level itself before
  the table, toggle and routes).
- **M2** A bulletin counts as rated only if it has ratings and every one is a known level (`avalanche.js` `rated`/`maxLv`, ~101).
  `maxLv` gives null, never 0. If any region of the area has an unrated current bulletin, the area is not rated
  (`st.unrated`, `st.rated`). Then `allowOffPiste` is false, and there is no table (also none built on the server), no
  overlay and no routes. Next to a level-4 region, the level-4 message stays, with a note.
- **S2** EAWS words are parsed ignoring case and spacing (`levelOf`). `no_snow` counts as low. The phone re-reads `v` when an
  older API copy has `lv` null.
- **M3** `Avalanche.overlayGuard` (pure, tested with a fake overlay and clock) is the only thing that switches the overlay.
  `cond.js` runs `guard.check()`:
  - every 60 s, with the panel open or closed;
  - on `visibilitychange`;
  - on every level change;
  - after every refresh (API and fixture).
  It turns the overlay off and clears the flags when: the bulletin stops being current (validity, 24 h), danger rises to 4–5,
  the area is not rated, the rider leaves Advanced Plus, or the brief is for another area. Switching area reloads the page,
  which starts with the overlay off. While the overlay stays allowed, its flags follow a newer bulletin.
- **M4** Lead decision: the weather box stays at 4–5. Its subtitle then reads "weather facts only, not an off-piste
  suggestion", and it holds no advice.
- **S1** `Conditions.state()` = `Avalanche.riderGate(assess(...), {skill: mySkill(), accepted: apAccepted()})`: `allowOffPiste`
  and the snow table only for `advanced_plus` with the rules accepted (`true`). In `?dev=1` for other riders, the brief says
  the extras are for Advanced Plus riders who accepted the rules.
- **S3** The header names the shown bulletin's day (`st.bulletinDay`). If that isn't the ski day, the brief says so and shows
  no snow table.
- **S4** The `?dev=1` "Slope overlay" button goes through `Conditions.toggleOverlay()` (the same gate, kept in check by the
  guard). The sample-flags button exists only on localhost / 127.0.0.1.
- **S5** The SEATED comment is back on its own line (`db/api/index.mjs:28`).

## Tests

| Test | Result |
|---|---|
| tests/snowrules (16) + tests/conditions (17 + 7 gates) + tests/slope | after the Verifier fixes: 53/53 pass |
| live, runfacts, weather, conditions, snowrules, slope, strava daylog + skiday (3 Dec) | 104/104 pass |
| runfacts, weather, live, strava unit (with the above) | 88/89. The one failure is strava/server.test.mjs, which can't find `pg` and was not run (above). |
| weather chip.check (port 8798 copy) | passed |
| groups (`run-groups-test.sh`) | 10/10 pass (incl. the new 015 test) |
| areas: validate_check, run-db-test (5), app.check (ports 8811-8813 copy) | all pass (app.check needed `mobile/node_modules`: a temporary symlink to the main repo's, removed after) |
| `db/sync_wx.mjs --check`, `db/sync_conditions.mjs --check` | up to date |
| perf_verify (`PAGE=` this worktree, 3 Dec) | 23 PASS, 3 FAIL: the same 3 as before (pin label, route focus fades, route clear) |
| chip.check, app.check (3 Dec, original ports now free) | both pass |

## Screenshots (iPhone 375×812, `docs/next-update/screens/`)

- `B-1-level-picker.jpg`: Account, the four levels.
- `B-1b-level-advanced-plus-picked.jpg`: after accepting, with the Advanced Plus line.
- `B-2-acceptance.jpg` and `B-2b-acceptance-buttons.jpg`: the rules screen.
- `B-3-campiglio-calm.jpg`: danger 2, "mostly favourable".
- `B-4-campiglio-level3.jpg` and `B-4b-campiglio-level3-table.jpg`: warning, flagged slopes first, the table.
- `B-5-arlberg-level4.jpg`: danger 4, "no off-piste suggestions today", no table.
- `B-6-stale-no-bulletin.jpg`: "No current avalanche bulletin".

## Lead fixes after the Verifier re-check (PASS, bf4f34d)
- §7 "danger 3: warning first" now also holds when part of the area is unrated: the level-3 warning + guide line and the flagged slopes come first, then a note that part of the area is unrated; still no off-piste content (`condview.js`).
- Danger words that are object prototype keys (`__proto__`, `constructor`, …) are not levels and no longer break the view (`avalanche.js` levelOf).
- A level or rules change in another tab closes the gate at once (`storage` listener in `cond.js`).
- Left as is: one extra fetch right after leaving Advanced Plus (harmless).
- Tests: `tests/conditions/gates.test.mjs` +3 tests, M2 test updated for the level-3 case. All node suites 107/107; chip check, app.check, groups 10/10 pass; sync checks clean; fresh publish matches.
