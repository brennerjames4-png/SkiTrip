# B. Advanced Plus: independent verification (V)

Branch `next/advanced-plus` @ c181517 (base release/next-update 2e118f3), worktree `.worktrees/advanced-plus`. Checked 2–3 Dec 2026
by trying it: the running page at iPhone size (375×812, headless Chromium), the logic in node with edited fixtures, the
migration on a throwaway local Postgres, every suite, and one live read-only pass through the API code path. Nothing pushed,
deployed or applied; Neon not touched; no paid APIs.

## Verdict: **FAIL** (3 must-fix items, plus one Lead decision to confirm or fix)

Most of it holds up well. The 24 h rule, validTime, highest-level-wins, level 4 in a single region, the partial-feed case,
offline copies, the rules screen, declining, the old `expert` phones, Vorarlberg facts-only and the French keyless source all
behave as the Lead decided. What breaks:
1. A bulletin that gives **no danger rating** (empty, missing, `no_rating`, or a value it doesn't know) is shown as "Conditions
   look **mostly favourable**", which is a verdict with nothing behind it.
2. When **one region of the area is unrated** and the others are rated, the unrated region is silently ignored. Off-piste content
   (snow table, overlay toggle, `allowOffPiste: true`) is then shown for the whole area.
3. Once switched on, the **slope overlay outlives the rules**. It stays on the map, still hatching "aspects/elevations flagged in
   today's bulletin", after the bulletin runs out while the panel is closed, and after the rider switches away from Advanced Plus.

## How it was tried

- **Page**: the worktree is served under a fake `*.github.io` origin through Playwright routes, so the page takes its live path.
  The trip API is mocked, the page clock is set to the fixture's ski day, and every other request is aborted. Fixture mode
  (`?dev=1&cond=…&condopen=1`) is used too, with fixture files edited on the fly. Script: scratch `vpage.mjs` (not committed).
- **Node**: `avalanche.js` / `condview.js` / `snowrules.js` with edited copies of every fixture (51 cases, scratch `vnode.mjs`).
- **Migration**: a throwaway cluster made the same way as `tests/groups/run-groups-test.sh`.
- **Live**: `db/api/index.mjs` imported in node with real `fetch`, one GET `conditions` per area (12 requests in all).

## PLAN §2B, per area

PASS = tried and holds. FAIL = tried and breaks. GAP = not delivered (stated reason).

| §2B item | campiglio-dolomiti | livigno | ski-arlberg | les-3-vallees | tignes-val-disere |
|---|---|---|---|---|---|
| Levels Beginner / Intermediate / Advanced / Advanced Plus, one line under Advanced Plus | PASS (app-wide: four options in Account; the line "Advanced Plus: off-piste, for strong, experienced riders" shows under the picker when picked) | PASS | PASS | PASS | PASS |
| `expert` → `advanced_plus` (Lead: new migration **015**, idempotent, local only); ski-day off-piste counting keys on `advanced_plus` | PASS (015 run twice on local PG: 2 `expert` rows → `advanced_plus`, check = 4 levels, `expert` then refused; also clean twice on a 001–003 base; `skiday.js:30` / `strava.js:60` key on `advanced_plus`; daylog test passes) | PASS | PASS | PASS | PASS |
| Brief: danger by elevation band | PASS | PASS | PASS (Tirol + Vorarlberg) | PASS | PASS |
| Brief: avalanche problems with aspects and elevations | PASS | PASS | PASS (Vorarlberg facts only) | **GAP**: the keyless EAWS copy has no problems. "Most exposed aspects" per danger band are shown instead. The full text needs the Météo-France API account (owner) | **GAP** (same) |
| New snow 24/48/72 h, wind, base/top temperature, freezing level, cloud, visibility | PASS* | PASS* | PASS* | PASS* | PASS* |
| Snow-quality-by-aspect-and-time table | PASS | PASS | PASS | PASS | PASS |
| Map overlay: toggle, off by default, <30/30–35/35–40/>40 and aspect, flagged aspects/elevations highlighted | **FAIL** (toggle and drawing PASS on every area: off at load, present at danger 2/3, absent at 4 and when stale. Breaks M3: it outlives the rules) | FAIL (M3) | FAIL (M3) | FAIL (M3) | FAIL (M3) |
| Issuer, issue time, link, gear line, "not a guide" line on every brief | PASS | PASS | PASS | PASS | PASS |
| Level 4–5: no off-piste suggestions; level 3: warning first, guide, flagged slopes first | **FAIL** (4–5 and 3 PASS on the fixtures and on edited cases; breaks M1/M2 on unrated danger) | FAIL (M1/M2) | FAIL (M1/M2) | FAIL (M1/M2) | FAIL (M1/M2) |
| Offline: last brief, clearly dated | PASS ("brief from …, (kept on this phone)" plus "Couldn't refresh"; re-checked against the phone clock) | PASS | PASS | PASS | PASS |

\* The brief's weather comes from the API's own Open-Meteo call, not from E's profile. This deviation is documented (STATUS).
The temperatures can differ slightly from the weather chip.

## Safety cases tried

Page = in the running page at 375×812. Node = the logic in node. Each line gives the result as `Conditions.state()` and what was on screen.

| # | Case | Where | Result |
|---|---|---|---|
| 1 | Each fixture, calm + high, all five areas (10) | page + node | PASS. Danger 2 → "mostly favourable", table, overlay toggle. Danger 3 (Campiglio, 3V) → warning + guide first, "Slopes the bulletin names" before the bulletin, flagged rows first, `warn:true`. Danger 4 (Livigno, Arlberg, Tignes) → "no off-piste suggestions today", no table, no toggle, no routes, `allowOffPiste:false`, `noSuggest:true`. Gear and guide lines always shown; "safe" never appears; no page errors. |
| 2 | Bulletin 1 min past validTime (Livigno, Campiglio via `condnow`; all five in node; exactly at the end too) | page + node | PASS. "No current avalanche bulletin", no table / toggle / flagged slopes, `allowOffPiste:false`, `reason:'stale'`. 1 min before the end: still current. |
| 3 | Published 24 h + 1 min ago, still inside validTime (all five) | page + node | PASS → stale. At 24 h − 1 min: current. |
| 4 | Published 10 min in the future (clock skew) | node | PASS → not current. |
| 5 | Level 4 in only one of several regions (Campiglio TN-19 alone at 4 above 2,200 m; Arlberg AT-08-04 alone; Tignes FR-10 at 4 "later" above 2,600 m) | page + node | PASS. Area danger 4, no off-piste content. "Danger differs across the area: … The highest counts." |
| 6 | Level 3 with "treeline" bounds (Campiglio high; Livigno edited) | page + node | PASS. The bands read "above the treeline"; flagged slopes use the area's treeline (Campiglio 2,000 m, Livigno 2,200 m). |
| 7 | Missing problem fields (no aspects/elevation/size/frequency/stability; no `problemType`; no `avalancheProblems`) | page + node | PASS. No crash. Problems show "aspects not given · all elevations". Nothing is flagged; the level-3 warning stays. |
| 8 | **No danger rating** (`dangerRatings: []`, missing, `[{mainValue:'no_rating'}]`, `"HIGH"` in capitals) | page + node | **FAIL (M1)**. `allowOffPiste:false` (good), but the page says "**Conditions look mostly favourable** according to … avalanche danger not rated." Screenshot `B-V-livigno-danger-not-rated-no-dangerRatings.jpg`. |
| 9 | **One region unrated, the others at 2** (Campiglio TN-19 `no_rating`) | page + node | **FAIL (M2)**: danger 2, `allowOffPiste:true`, snow table and overlay toggle shown. |
| 10 | One feed missing (Arlberg without Vorarlberg) | page + node | PASS. "No current … for part of this area (AT-08-…)". The Tirol bulletin is shown as facts; no off-piste content. |
| 11 | Empty feed | node | PASS: none. |
| 12 | Live path: API OK | page | PASS. One API call; the brief is kept (`urc_cond:<slug>`). |
| 13 | No network / API 503, kept copy 2 h old (and 7.5 h, still inside validTime) | page | PASS. Kept copy shown, dated, "(kept on this phone)", "Couldn't refresh: …". Screenshot `B-V-offline-kept-copy-2h.jpg`. |
| 14 | No network, kept copy 1 min past its validTime; kept copy 30 h old | page | PASS: "No current avalanche bulletin", no off-piste content. Screenshot `B-V-offline-kept-copy-30h.jpg`. |
| 15 | No network, no kept copy | page | PASS: "couldn't get the avalanche bulletin". |
| 16 | API serves a brief whose bulletin was published 24 h + 1 min ago | page | PASS → stale (the phone re-checks). |
| 17 | Overlay at danger 2 / 3 / 4 / stale | page | PASS for the toggle: present at 2 and 3, absent at 4, stale, partial and unrated. Off at every load; nothing turns it on by itself (apart from the `?dev=1` dev button, S4). |
| 18 | **Overlay on, panel closed, bulletin runs out** | page (clock run on) | **FAIL (M3)**. Still on 10 min after expiry, with the hatching and "flagged in today's bulletin". It goes off only when something calls `Conditions.state()`. Screenshot `B-V-overlay-left-on-after-bulletin-expired.jpg`. |
| 19 | **Overlay on, rider switches to Intermediate** | page | **FAIL (M3)**. The chip goes, but the overlay stays on with the flags. `Conditions.state().allowOffPiste` is still `true` (S1). Screenshot `B-V-overlay-left-on-after-level-change.jpg`. |
| 20 | First pick of Advanced Plus (Account, signed in, API mocked) | page | PASS. The rules screen comes up (`B-V-acceptance-screen.jpg`). "Not now" leaves the select on Advanced, `urc_skill` unchanged, nothing accepted, no chip. Picking again shows it again. Accepting puts Advanced Plus in the select with its line. Save: the server refuses `advanced_plus` (pre-015) → saves `advanced`; the phone keeps Advanced Plus and the chip appears. |
| 21 | Away and back (Intermediate, then Advanced Plus again) | page | PASS. The chip is hidden for Intermediate; the rules screen is not shown a second time (accepted once). |
| 22 | Old phone with `urc_skill='expert'` | page | PASS: moved to `advanced_plus` once; chip shown; opening it shows the rules screen first (`B-V-old-expert-phone-rules.jpg`). "Not now" closes the panel; the level stays Advanced Plus, not accepted. But `Conditions.state().allowOffPiste` is `true` here (S1). |
| 23 | Beginner / Intermediate / Advanced / no level | page | PASS: no chip, no brief loaded. |
| 24 | `?dev=1` as Intermediate | page | PASS (as the Lead decided): chip shown, the rules screen still gates it. |
| 25 | Never "safe" | page + node + grep | PASS. In our own words (bulletin prose excluded) the word only appears in the rules screen's negation "SkiTrip never calls a slope safe". |
| 26 | Official content unchanged and separate | page | PASS. "Official avalanche bulletin" box (solid border, prose in "Bulletin text (unchanged)"); weather and "Snow by slope direction … not part of the bulletin" in dashed boxes. |
| 27 | No off-piste turn-by-turn | page + code | PASS. Only "Marked ski routes (published by the resort)" (`k==='U'`), only while allowed, plus "No off-piste directions are given anywhere in SkiTrip." |

## Snow rules: the 12 worked examples (snow-rules.md §8), run independently

All 12 give the expected rule and label once the derived inputs of §2.2 are supplied: `meltY` from `Tmax_y ≥ +3`, and "no
rain now" / `Tmin_n` for #10. With only the literal numbers in the §8 row:
- #4–#7 and #12 fall to R29 "packed, low", because `meltY` isn't derived inside `evaluate()` (`table()` does derive it).
- #10 gives "crust, low" instead of "icy, high", because inputs are missing and confidence drops.
- #12 comes out "low" instead of "med" without `meltY`.

That is by design (evaluate takes derived inputs), so: PASS.

Spot-checks on the table in the fixtures:
- Campiglio level 3: "Powder until 10:30, firm, packed after 10:30", with the slopes the bulletin names highlighted. This is the known mild-new-snow gap.
- Les 3 Vallées live today: "Heavy, wet all day" below 2,500 m with a 3,100 m freezing level. This matches its night.

The table reads in the PLAN example style. It never says "safe".

## 10+ facts spot-checked

| # | Fact | Brief / app | Raw source | OK |
|---|---|---|---|---|
| 1 | Campiglio high: danger | 3 above the treeline, 2 below | `considerable` lowerBound treeline / `moderate` upperBound treeline | yes |
| 2 | Campiglio high: times | Issued Thu 5 Feb 08:00 (update), valid until 17:00 | `publicationTime` 07:00Z, `unscheduled`, end 16:00Z | yes |
| 3 | Campiglio high: problems | Wind slab, all aspects ≥ treeline, size 3; PWL N/NE/E/W/NW ≥ treeline; new snow, all aspects ≥ 1,000 m | same | yes |
| 4 | Campiglio regions | Northern Brenta - Peller, Southern Brenta, Sole, Pejo and Rabbi | TN-04 / TN-05 / TN-19 names | yes |
| 5 | Arlberg high | Tirol 4 > 1,800 m, 2 below; Vorarlberg 4 > 1,800 m, 3 below; no Vorarlberg prose | same; fixture prose already stripped | yes |
| 6 | Tignes high split | Haute-Tarentaise 4, Vanoise 3, Haute-Maurienne 4 | FR-06 high > 1800, FR-10 considerable, FR-11 high > 1800 | yes |
| 7 | Livigno high | 4 above 2,100 m, 2 below; PWL W/NE/E/NW/N ≥ 2,100 m | same | yes |
| 8 | Attribution vs sources.md | Euregio: issuer names as required, CC BY 4.0, "not endorsed"; AINEVA: "Centro Nivometeorologico of ARPA Lombardia", CC BY 4.0; MF: "Source: Météo-France", Licence Ouverte 2.0; Vorarlberg: © LWD, facts only, link out | sources.md §1–§4, line 134 | yes |
| 9 | Overlay vs run facts | Pancugolo (Campiglio, pitch50 34.6°, E): along the run 44/7/7/0 cells by band, modal E. Couloir Tournier (3V, 37.6°, W): 39/15/18/4, W. Cugnaï (Tignes, 35.0°, W): 135/4/8/0 near the run. Tulot (Campiglio, 33.9°): 314/55/5/0. Gessi (Livigno, 31.6°, NW): 275/5/0/0, modal N (one octant off) | `run_facts.json` pitch50 / asp | yes (bands consistent with the steepest 50 m; one aspect an octant off) |
| 10 | Overlay on a gentle run | Hopplweg (Arlberg, blue, pitch50 17.8°): 22 cells 35–40°, 18 > 40° along it. It traverses steep ground; GLO-30 (marked "Approximate") shows terrain, not the piste gradient | run facts | expected (legend says "Terrain only") |
| 11 | Migration 015 twice on local PG | see §2B row 2 | — | yes |
| 12 | Live (below) | Euregio Campiglio danger 2 (wind slab, PWL), valid to 3 Dec 16:00Z | API 200 | yes |

## Live read-only check (2 Dec 2026, 22:11Z, real network, one pass, 12 requests, all HTTP 200, unique User-Agent)

- **Campiglio**: Euregio `latest` (one fetch, shared with Arlberg through the feed cache). Danger 2 (wind slab, PWL), published
  2 Dec 16:00Z, valid to 3 Dec 16:00Z. Current. Table for 3 Dec.
- **Livigno**: AINEVA `latest` + dated file. The 2 Dec bulletin was published 1 Dec 16:00Z (over 24 h old), and the 3 Dec one is
  valid only from 23:00Z. So: "No current avalanche bulletin". This is the documented evening gap (16:00–23:00Z), confirmed live.
- **Arlberg**: Euregio (AT-07-07/-10) + LWD Vorarlberg `latest` (AT-08-…, no text kept). Both at danger 2, current.
- **Les 3 Vallées / Tignes**: EAWS aggregate `…/2026-12-03-FR.json` + `…/2026-12-02-FR.json` (each fetched once, shared). The
  3 Dec file is current at danger 2; the 2 Dec file is a 30 Nov issue (stale, ignored).
- **files.data.gouv.fr**: never requested (and not in any code path).
- **Open-Meteo**: one request per area, free tier.

## Must-fix (break §7 or a Lead decision)

- **M1**: unknown danger is called favourable. `source/app/condview.js:89`: when `st.danger` is null (no / empty / unknown
  ratings), the `else` branch prints "Conditions look mostly favourable according to … avalanche danger not rated." Show
  "No current avalanche bulletin" (or a neutral "This bulletin gives no danger rating") with no verdict.
- **M2**: an unrated region is ignored. `source/app/avalanche.js:96` (`maxLv` counts a missing or unknown rating as 0) and
  `:111`/`:120`. If any of the area's regions has no usable rating in its current bulletin, the area must not get
  `allowOffPiste` (treat it as missing). `no_snow` can stay as low.
- **M3**: the overlay outlives the rules. `source/app/cond.js:56–58` turns it off only when `state()` happens to be called.
  `:101` re-checks only while the panel is open, and `:97–98` (`syncChip` on the `skill` event) never turns it off. Turn it off
  (and clear the flags) on the minute timer whether the panel is open or not, and on every `skill` change away from Advanced Plus.
- **M4 (Lead: confirm or fix)**: at danger 4–5 the weather box (new snow, wind, temperatures) is still shown
  (`source/app/condview.js:92`). The Lead decision says "bulletin facts + gear/guide lines **only**". Either drop it at 4–5, or
  the Lead records that weather is allowed there.

## Should-fix

- **S1**: `Conditions.state()` (`source/app/cond.js:56`), the Day Planner's contract, ignores level and acceptance. It returns
  `allowOffPiste: true` for an Intermediate rider (after a switch, with the brief still loaded) and for a migrated "expert" phone
  that declined the rules screen. Make it false unless `mySkill()==='advanced_plus' && apAccepted()`. Otherwise Session 4 has to
  remember this itself.
- **S2**: a `mainValue` the parser doesn't know (e.g. upper case) silently becomes null. This is covered once M1/M2 treat null as "no rating".
- **S3**: when the danger shown is today's but the header's ski day is tomorrow, the labels don't match. Example: after 17:00
  local, an AINEVA morning update could still be current while `skiDay` is tomorrow. It's safe (tables are gated per day) but
  confusing. Low priority.
- **S4**: the `?dev=1` "Slope overlay" button (`source/app/slope.js:83`) turns the overlay on with no bulletin or level check.
  It's dev only, but `?dev=1` works on the public site. Gate it or accept it.
- **S5**: `db/api/index.mjs:29`: SEATED's comment ended up on the SKILLS line (cosmetic).
- **S6 (tooling)**: `perf_verify.mjs` defaults to `127.0.0.1:8772`. On this machine that port serves the run-facts worktree, so
  a run without `PAGE=` silently tests another build (it did on my first run). Reported numbers below use `PAGE=` on this worktree.

## Owner questions (carried from STATUS, confirmed by trying)

1. AINEVA evening gap: Livigno shows no brief every evening 16:00–23:00Z (seen live tonight). Keep the strict 24 h rule, or count from the start of validity?
2. Météo-France API account, for French avalanche problems and text (the GAP rows above)?
3. LWD Vorarlberg reuse terms (facts only until then).
4. The gear line says "In Italy this is required by law" in Austria and France too: keep it, or make it per country?
5. Apply migration 015 on Neon (with the API release; the app's fallback to `advanced` works, tried above)?

## Suites (this worktree)

| Suite | Result |
|---|---|
| `node --test` snowrules, conditions, slope, runfacts, weather, live, strava/daylog | **89/89 pass** |
| `node tests/weather/chip.check.mjs` | passed |
| `sh tests/groups/run-groups-test.sh` | **10/10 pass** (incl. 015) |
| `tests/areas`: `validate_check.py` / `run-db-test.sh` / `app.check.mjs` | pass / **5/5** / all remote-area checks passed |
| `node db/sync_wx.mjs --check`, `node db/sync_conditions.mjs --check` | both up to date |
| `perf_verify.mjs` (`PAGE=http://127.0.0.1:8852/index.html`, this worktree; temporary symlink removed) | **23 PASS, 3 FAIL**: the known three (pin label, route focus fades, route clear); no regression |
| fresh `publish.py` (main venv) | `git status` clean (only the untracked `mobile/node_modules` symlink) |
| Verifier node harness (edited fixtures) | 51 cases; failures = M1, M2 (and M4 seen) |
| Verifier page harness (375×812) | 38 cases; failures = M1, M2, M3 (+ S1) |

Screenshots: `docs/next-update/screens/B-V-*.jpg`.

---

## Re-check after cf78c89 (3 Dec 2026)

BB1's fix commit cf78c89 ("fail closed"), re-tried the same way as above: the running page at 375×812 and the logic in node.
Lead decision on M4: the weather box may stay at danger 4–5 as long as nothing in it reads as off-piste advice.

### Verdict: **PASS**

Every must-fix is fixed, S1–S5 are fixed, and everything that passed before still passes. The new attempts to break the gates
all failed closed. Four small should-fix items remain (below). None of them breaks §7 or a Lead decision.

### The earlier list

| Item | Re-tried | Result |
|---|---|---|
| M1: unrated danger called favourable | Page + node: `dangerRatings` empty, missing, `no_rating`, numeric `3`, unknown words | **Fixed.** A "Danger not rated" box with no verdict and no off-piste content (`B-V2-livigno-danger-not-rated-no-dangerRatings.jpg`). |
| M2: one unrated region ignored | Page + node: Campiglio TN-19 `no_rating` with the rest at 2 or 3; one elevation band `no_rating`; `no_snow` below 2 | **Fixed.** Area "not rated" (`unrated:['IT-32-TN-19']`), `allowOffPiste:false`, no table, no toggle, and the server builds no table for that day. Next to a level-4 region: still the level-4 message, plus "no danger rating for part of this area". `no_snow` stays low (rated, danger 2). |
| M3: overlay outlives the rules | Page: overlay on, panel closed, bulletin runs out; overlay on, level switched to Intermediate | **Fixed.** Off and flags cleared within the minute timer after expiry (`B-V2-overlay-off-after-bulletin-expired.jpg`), and at once on the level change (`B-V2-overlay-off-after-level-change.jpg`). |
| M4: weather box at 4–5 (Lead: may stay) | Node: Livigno, Arlberg, Tignes high | **OK.** Labelled "forecast model, not measured; weather facts only, not an off-piste suggestion". It holds only numbers (temperatures, wind, freezing level, cloud, visibility, new snow), with no advice words (searched for powder / good / best / ideal / recommend / safe / go / ski). |
| S1: `Conditions.state()` ignores level and rules | Page: Intermediate after a switch; old `expert` phone that declined; node: `riderGate` with 6 riders | **Fixed.** `allowOffPiste` is true only for `advanced_plus` with accepted exactly `true` (`'1'` in storage): false for intermediate, `expert`, accepted `false`/`'1'`-as-value, and no rider. |
| S2: unknown or capitalised danger words | Node: "HIGH", "Very high", " Considerable " | **Fixed** (4, 5, 3). Unknown words are not rated. |
| S3: bulletin day vs ski day | Node: AINEVA morning update (published 07:00Z) at 17:30 local | **Fixed.** The header names the bulletin's day, plus "This is the bulletin for Tuesday 10 March… no snow table for that day"; no table. |
| S4: `?dev=1` overlay button ungated | Page on the public origin: Intermediate; Advanced Plus with a stale fixture; Advanced Plus with a current fixture | **Fixed.** Off, off, on. The sample-flags button is gone on non-local hosts. |
| S5: misplaced comment | `db/api/index.mjs:28–29` | **Fixed.** |

### All earlier cases, re-run

- **Node harness, 51 cases**: 46 give exactly the same result as before. The other 5 changed only where intended: the four
  unrated cases now show "Danger not rated" with no verdict and, for the region case, no off-piste content; "HIGH" is now read
  as danger 4.
- **Page harness, 38 cases**: every case that passed before gives the same result, including all 10 fixtures, validTime ±1 min,
  24 h ± 1 min, level 4 in one region, treeline, missing problem fields, partial feed, the live path and offline kept copies,
  the rules screen and "Not now", away-and-back, the old `expert` phone, other levels and `?dev=1`. Only the three failing
  cases (M1, M2, M3) changed, and they now pass.

### New ways tried to break the gates

| # | Case | Result |
|---|---|---|
| N1 | Overlay on, then `urc_ap_accept_v1` removed from storage | `state()` false at once; the overlay goes off at the next minute tick (on for up to 60 s meanwhile). PASS (see S-a). |
| N2 | Overlay on, level set to Intermediate in **another tab** | Off at the next minute tick (`B-V2-level-changed-in-other-tab.jpg`), but the first tab keeps its Off-piste chip until reload (S-a). |
| N3 | Level switched to Intermediate **before** the conditions load (within 1 s of opening) | Chip gone; `allowOffPiste:false`. Opening the brief from code shows no table and no toggle, and `toggleOverlay()` refuses. The brief is still fetched once (S-c). PASS. |
| N4 | Overlay on, then no network and the clock moves on 25 h | Overlay off with its flags cleared. The panel shows "No current avalanche bulletin", kept copy, no toggle (`B-V2-overlay-offline-25h.jpg`). PASS. |
| N5 | Tampered storage: Intermediate + accepted `1`; Advanced Plus + accepted `"true"`; level `" advanced_plus"` | All `allowOffPiste:false`, and `toggleOverlay()` refuses. PASS. |
| N6 | Dev overlay button on the public origin | See S4. PASS. |
| N7 | Level 3 in most of Campiglio, TN-19 unrated | Fails closed: "Danger not rated" box first, no off-piste content. The level-3 "considerable… go with a qualified mountain guide" warning is not shown (S-b; `B-V2-level3-one-region-unrated.jpg`). |
| N8 | Danger word `"__proto__"` / `"constructor"` in a feed | `state()` stays closed (`allowOffPiste:false`), but drawing the brief throws (S-d). |

### Still open (should-fix, not blocking)

- **S-a**: another tab changing the level or the rules flag is only noticed by the minute timer, and the first tab's chip stays
  until reload. Listening to the `storage` event (`syncChip()` + `guard.check()`) next to `source/app/cond.js:101` would make it immediate.
- **S-b (Lead call)**: when most of the area is at level 3 and one region is unrated, the "Danger not rated" box replaces the
  level-3 warning (`source/app/condview.js:94`; builder's choice, tested in `gates.test.mjs`). It is safe (no off-piste
  content), but §7 says "Level 3: warning first". Consider showing the level-3 headline above the not-rated box, as is already
  done at level 4.
- **S-c**: `load()` (`source/app/cond.js:65`) doesn't check the level, so a rider who just left Advanced Plus still triggers one
  fetch. Harmless.
- **S-d**: `levelOf` (`source/app/avalanche.js:20`) uses `LEVEL[k]`, so `"__proto__"`/`"constructor"` give an object, and
  `lvTxt` (`source/app/condview.js:19`) then throws while rendering. This existed before the fix. Use `Object.hasOwn(LEVEL,k)`.
  Official feeds won't send these, and state stays closed.

### Suites (cf78c89)

| Suite | Result |
|---|---|
| `node --test` snowrules, conditions (incl. the new `gates.test.mjs`), slope, runfacts, weather, live, strava/daylog | **96/96 pass** |
| `chip.check.mjs` | passed |
| `run-groups-test.sh` | **10/10** |
| `tests/areas`: validate_check / run-db-test / app.check | pass / **5/5** / all remote-area checks passed |
| `sync_wx --check`, `sync_conditions --check` | up to date |
| `perf_verify.mjs`, `PAGE=http://127.0.0.1:8852/index.html` (this worktree) | **23 PASS, 3 FAIL**: the same known three; no regression |
| fresh `publish.py` | `git status` clean (only the untracked `mobile/node_modules`) |
| live API path, one pass (22:36Z, 12 requests, all 200) | same as before: Campiglio, Arlberg, 3V, Tignes current at danger 2; Livigno in its evening gap |
| Verifier node: 51 earlier + 19 new cases | as above |
| Verifier page: 38 earlier + 11 new cases | as above |

Screenshots: `docs/next-update/screens/B-V2-*.jpg`.
