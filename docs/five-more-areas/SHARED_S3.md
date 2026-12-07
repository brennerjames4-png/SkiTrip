# Session 3 shared code (branch `five/shared-s3`), 7 Dec 2026

Two small, additive shared-code changes for Zermatt–Cervinia and Mayrhofen: lift type **t** (rack railway, Gornergrat Bahn) end to
end, and lifts with the same official name paired with their own research row (backlog item 2). Nothing pushed, nothing live, no
area rebuilt, no built file (`index.html`, `regions/`, `version.json`) committed. Commits: `3ecfd52` (pipeline), `2979c59` (app),
plus the docs/comment commit that adds this file.

## Interface for the area builder (train lifts)
1. In `research/lifts_official.json`, the row has `"type": "train"` (or `"rack railway"`, or `"type_letter": "t"`). Its `ride_min`,
   `base_m`/`top_m`, `closes`, `season`, `rideDown` work as for any lift. Zermatt's row already says `type: "train"`; its
   `type_letter: "g"` is overridden to t, so no research edit is needed.
2. In `build.json` add
   `"trainWays": [{"lift": "<official name, or number>", "ways": [<OSM way id>, ...]}]`.
   The ways are joined end to end (any order, either direction) into one line; give **one track** from the valley station to the
   top: one side of every passing loop, no sidings, spurs, yards or crossovers. A gap, a fork or a way missing from OSM leaves the
   train out and logs why (NOTES.md mismatch log, `lift / train`). The direction comes from the official altitudes, as for every lift.
3. `build_region.py` then runs one extra, cached Overpass query (`<slug>-train-<hash>.json`, plain User-Agent) for just those ways.
   Without the key there is no query and nothing changes. A train row without `trainWays` is logged `missing-from-osm`, not drawn.
4. Result: a data.json lift with `t: "t"`, official ride minutes (estimated at 4.5 m/s only if `ride_min` is missing), and a
   `lifts_official.json` row with `type: "t"`. The app draws it on the ground along the track (gondola purple ribbon, two rails, a
   station at each end, no towers or cabins), calls it "Rack railway" / "rack railway" on the lift card, route step, search row,
   voice line and Day Planner cards, and lets it be ridden down: with `rideDown: true` in research, or automatically when its
   bottom station is off the pistes (like a valley gondola). Day Planner steps carry `lift: 't'`.
5. OSM tagging found (overpass.osm.ch, 7 Dec): the Gornergrat line is `railway=narrow_gauge` + `railway:rack=abt`, `usage=tourism`
   (not `railway=rack`), split into ~60 ways between Zermatt (46.02 N) and Gornergrat (45.983 N, 7.78 E), with double-track
   passing loops (pairs such as 964357995 / 964357997, 964362425 / 964362427) and siding / spur / yard / crossover ways
   (264761943, 306214993/5, 207858203/4, 964543879/80, 436746713, 207792157, 306649278, 548827363, 306214994). Pick the
   ways with no `service` tag, one per loop. The MGB yard at Zermatt is close by: check the bottom end.

**App build:** an iPhone app built before this change would draw a t lift as a straight chairlift and call it "Chairlift". Decision
for the Lead (not done here): set `"minApp"` on Zermatt's region.json above the current build and raise `APP_BUILD`
(`source/pipeline/assemble.py`) and `SKI_APP_BUILD` (`source/app/areas.js`) together at the release, per `docs/REMOTE_AREAS.md`.

## What changed, per file

| File | Lines | Change |
|---|---|---|
| `source/pipeline/regionkit/pistes.py` | 12 | `SPEED['t'] = 4.5` (only for a missing ride time). |
| | 13–17 | Comment + `TRAIN_TYPES`. |
| | 58–62 | `official_letter(o)`: t for a train row, else the row's `type_letter`. |
| | 64–84 | `pick_official(cands, osm, no, sub_area, t, zb, zt, used, either, last)`: one row of several with one name, narrowed by unused, OSM id, number, sub-area, type, nearest altitudes; each step kept only if it leaves a row; then first (or last) row. |
| | 87–103 | `chain_ways(osm, ids)`: joins ways end to end or says why not. |
| | 106–126 | `train_lines(osm, entries, official, log)`: trainWays entries -> lines paired with their official rows (name, else number). |
| | 149–203 | `build_lifts(..., trains=None)`: trains drawn after the aerialways as type t; official type via `official_letter`. Same-name fix: rows whose names are **exactly** equal (not only after `norm`) are paired by `pick_official` (unused row, OSM aerialway type, altitudes, else the last row as before) for a lift matched by name only. OSM id and ref matches and all other names are unchanged. |
| `source/pipeline/build_region.py` | 7 | Docstring: trainWays. |
| | 53–59 | `official_row(official, L, r)`: the lifts_official.json writer's row lookup. A unique name: by name as before. Several rows with one name: `pick_official` with the lift's OSM way, number, sub-area, type and altitudes. |
| | 116–123 | trainWays: one cached Overpass query (only when the key is set), `train_lines`, passed to `build_lifts`. |
| | 197–199 | `_doc` adds ", t rack railway" only when the area has a train (other areas' files stay byte-identical). |
| | 207 | The writer uses `official_row` (was `next(x for x in rows if x['name'] == L['n'])`). |
| `source/app/template.html` | 350–366 | `trainObj(L, li, raw)`: path along the track 4 m above the ground (routing, ribbon, ride view, navigation follow it), rails at 0.4 m, stations at both ends turned along the track, tap targets every ~400 m, no cabins. |
| | 367 | `if(L.t==='t'&&raw.length>1){liftObjs.push(trainObj(L,li,raw));return}`: g/c/s code below unchanged. |
| | 525 | `LIFTCOL.t = '#7c3aed'` (gondola purple: the legend's "Gondola" entry covers it, no legend change). |
| | 738 | Ride down: `(o.L.t==='g'\|\|o.L.t==='t')&&!inSki[b]` (plus `rideDown` as before). |
| | 814, 881 | Route step and lift card: `...:L.t==='t'?'Rack railway':'Chairlift'`. |
| `source/app/ui.js` | 144 | Search subtitle: "Rack railway". |
| `source/app/nav.js` | 41 | Voice line: " rack railway"; `railway` added to the name words that skip the type word (no existing lift name contains it). |
| `source/app/dayplan.js` | 84–85 | `liftWord('t') = 'rack railway'`; `railway` added to `liftCard`'s name words (no existing name contains it). |

Not changed: `status.js` (it passes `type: o.L.t`; `LiveParsers.match3v` only uses the type to split two same-name candidates, so a
t lift still matches by area + name), `live_parsers.js` and its db/api copy (no re-sync needed), the legend, `skiday.js` (a train is
detected as a lift by climb along its line; riding down needs a straight stretch, `straight > .97`, as for gondolas).

## Byte-identical for existing areas
- No trainWays key in any existing build.json, no train row in any existing research (checked all `lifts_official.json`): no extra
  query, same `typ`, same `_doc`.
- Same-name rows in existing areas: exact duplicates only in Paradiski ("Arpette", both matched by OSM id, so `build_lifts` never
  reaches the name step) and SkiWelt ("Sonnenlift" 12 drag / 102 chair: matched by ref; its build log shows no type mismatch or
  duplicate, so the type step would pick the same rows). Norm-only collisions (Les 3 Vallées "Altiport (Courchevel/Méribel)",
  "3 Vallées (funitel/chairlift)", Livigno "San Rocco (chair/drag)", Arlberg "Ski-Schaukel-Falken (…)", Paradiski "Belle Plagne" /
  "Belle Plagne (tapis)", "Eterlou"/"Éterlou") keep the old lookup on purpose.
- **Writer, one real change on a future rebuild:** SkiWelt (live) `lifts_official.json` gives Sonnenlift **102** the first ride, hours
  and season of Sonnenlift **12** today (the old first-row lookup). The next SkiWelt rebuild would give 102 its own row (no published
  hours: `open`/`season` null, no `hours`, and `hrs` in `u`). Not rebuilt here; tell the owner it is a data fix when it happens.
- Paradiski: the shared writer now gives both "Arpette" rows what its `build.py` `fix_duplicate_names()` writes (tested from the
  committed files); the workaround stays and becomes a no-op. Mayrhofen's five duplicated names are paired by type (chair vs drag
  vs carpet) and altitudes; adding `osm_id` to those research rows is the surest pairing.

## Tests

| Suite | Result |
|---|---|
| `node --test tests/**/*.test.mjs` | before (this branch at `c152293`): 177 tests, 172 pass, 4 fail, 1 skipped. After: **182 tests, 177 pass, the same 4 fail** (pg-only: catalogue, groups, live/daily, strava/server), the same 1 skipped. The 5 new ones pass. (BASELINE.md's 169 is older; areas added tests since.) |
| `tests/foundation/train.test.mjs` (new, 5 tests) | labels for t and unchanged g/c/s (template.html x2, ui.js, nav.js), trainObj/LIFTCOL/ride-down in the template, Day Planner up and down a t lift (`lift: 't'`, "Gornergrat rack railway", no crash), "Gornergrat Bahn" keeps its name only. |
| `tests/foundation/train_check.py` (new, venv python) | 166 checks pass: official_letter, chain_ways (shuffled, reversed, gap, siding, missing way), train_lines, build_lifts with and without trains (byte-identical without), orientation, estimate, writer row, pick_official, two same-name OSM lifts both drawn, Paradiski Arpette = build.py workaround, SkiWelt Sonnenlift by number. |
| `tests/foundation/train_app_check.py` (new, venv python + playwright) | 7 checks pass: temp copy of the app + `_stub` with a curved t lift, assembled in the copy; no page error; card and search row say "Rack railway"; chairlift still "Chairlift"; railway places exist; tap targets follow the curve. `THREE_JS=<main checkout>/mobile/node_modules/three/build/three.min.js`, `SHOT=<png>` for a picture (checked by eye: purple ribbon along the bends, trees cleared along the track). |
| `tests/foundation/pistes_check.py` (venv python) | 66 checks pass (unchanged). |

## Chose not to do
- No OSM relation support in trainWays (route relations carry platforms and both directions); way ids only.
- No automatic track finder (shortest path between two stations): way ids are explicit and checked, which is safer for one line.
- No legend entry or own colour for rack railways (would change every area's page); no train animation.
- No `minApp` / build number change (decision above). No change to `status.js` `liftNrm` (type words) or `match3v`.
- Lunch breaks, loop caps, multi-section lift chains (backlog 1, 3, 4, 5): out of scope.

## Addendum: mid-season lift closures (`closed`), 7 Dec 2026
For Zermatt's Matterhorn Glacier Ride II (Zermatt–Cervinia link), shut 7 Jan to 26 Feb 2027 for maintenance. Branch merged with
`release/five-more-areas` (1a70d0f) first.

**Interface for the area builder:** on the lift's row in `research/lifts_official.json` add
`"closed": [{"from": "2027-01-07", "to": "2027-02-26", "why": "maintenance", "source": "<url>"}]` (ISO dates, both ends included;
several ranges allowed; `why` is shown to the user, keep it short and lower case). `build_region.py` copies the list unchanged into
the built `lifts_official.json`. A range without `from`/`to` as YYYY-MM-DD stops the build with the lift's name. An area-local
`build.py` should set it in the research row (simplest); if it must fix the built file instead, do it after `B.main()` the way
Paradiski's `fix_duplicate_names()` rewrites `lifts_official.json` (the app reads `closed` from that file only).

| File | Lines | Change |
|---|---|---|
| `source/pipeline/build_region.py` | 116–118 | Checks every research `closed` range has ISO `from` and `to` (only rows that have `closed`). |
| | 208 | `closed` added to the pass-through keys (`rideDown`, `note`, `alsoOpenUntil`, `closed`), same empty-value rule: rows without it write the same bytes. |
| `source/app/template.html` | 690–691 | Comment. |
| | 695 | LOFF: `cD` [{a, b (season days, like `sD`), from, to, why}] only on rows with a non-empty `closed` (other rows get no new field). |
| | 696 | `liftClosure(L, day)`: the closed range covering the day, or null. |
| | 708 | `liftOpen`: false on a day inside a closed range, checked first (before `alsoOpenUntil` and the season). Routing (`route()`), the Day Planner (`liftState` in dayplan_page.js), the lift lists and counts all use `liftOpen`, so they follow. |
| | 715 | `liftSeasonTxt(L, day)`: on a closed day "closed 7 Jan–26 Feb: maintenance"; otherwise (or with no day) the old text. |
| | 832, 884 | The route warning ("isn't running on … (…)") and the lift card ("closed today (…)") pass the day. |

Not changed: live status still wins over the calendar where an area has it (a live "open" on a closed day would show open; Zermatt's
live source decides that); Day Planner text says "X is not running" as for any closed lift.

Tests: new `tests/foundation/closure.test.mjs` (3 tests, the page's own LOFF / liftOpen / liftSeasonTxt / route() taken from
template.html): shut on 7 Jan, 1 Feb, 26 Feb, open on 6 Jan and 27 Feb; a closure beats `alsoOpenUntil`; lifts without `closed` give
the old answers on every day from -20 to 200; card text with and without `why`; route() goes over the link lift on an open day and
round by the chair on a closed day; the Day Planner never boards it on a closed day. `node --test tests/**/*.test.mjs`: **185 tests,
180 pass, the same 4 pg-only fail, 1 skipped**. `pistes_check.py` 66, `train_check.py` 166, `train_app_check.py` 7: all pass.

## Addendum 2: trip finder currency prefix, once-a-day live rows, 7 Dec 2026
Branch merged with `release/five-more-areas` (32fca36) first. Requests from the Zermatt builder's STATUS.md (shared-code requests 1 and 2).

**1. Currency prefix in the price boxes.** `source/app/trip.js` 86–88 (in `openTrip`, after the panel is shown): each prefix
(`<em>`) is measured; only if it reaches within 6 px of the input's CSS left padding is the input padded to the prefix's right edge
+ 8 px (the gap € has). € (30 px) and ± € (46 px) fit, so euro areas are untouched: measured paddings 30 / 46 px as before, and the
EUR screenshot of the price boxes is pixel-identical before and after (2 px of the blurred map behind the panel differ by 1/255).
CHF becomes 51 / 64 px; ₾ fits like €. No CSS change.

**2. "Checked once a day" per row.** All-daily areas (region.json `live.every: "daily"`: Paradiski, Les 3 Vallées, Sella Ronda)
already said "live status checked today at HH:MM" through `LIVE_DAILY`; the gap was a mixed area. Interface for an adapter: set
`daily: true` on a live item read once a day (Zermatt side), before `liveV(x)`, or `lifts.set(i, Object.assign(liveV(x), {daily: true}))`.

| File | Lines | Change |
|---|---|---|
| `source/app/status.js` | 60 | `liveV` keeps `daily: true` when the item has it (no new key otherwise). |
| `source/app/template.html` | 884 | Lift card: "Open today" and "live status checked once a day" for a daily row (all-daily and 10-minute rows: same text). |
| | 832 | Route warning: "(live status, checked once a day)" for a daily row. |
| `source/app/ui.js` | 191 | Lift list: "Open today" for a daily row. |

Not changed: run cards (they show no source text), the list header (`liveWhen`), skiday.js gondola splitting (carried to the Check).

Tests: new `tests/foundation/live_daily.test.mjs` (2 tests: liveV keys, the card / list / warning texts for 10-minute, all-daily and
daily rows) and `tests/foundation/currency_prefix_check.py` (venv python + playwright; a temp copy of the app and `_stub`, assembled
once each for EUR, CHF, GEL at 390 x 844: the number starts right of the prefix, EUR padding unchanged; `SHOTS=<dir>` saves the
boxes). `node --test tests/**/*.test.mjs`: **187 tests, 182 pass, the same 4 pg-only fail, 1 skipped**; pistes_check 66,
train_check 166, train_app_check 7, currency_prefix_check 7: all pass.
