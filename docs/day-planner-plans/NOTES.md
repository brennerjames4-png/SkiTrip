# Day Planner plans: Lead's design notes

Branch `fix/day-planner-plans` from `origin/main` @ `1e495cd`. Plan: `PLAN.md` (copy of the handover).

## Session / split (deviation noted)
- Session ran on Opus at a lower effort than the plan's "medium" (the session was started that way).
- The storage and the screens all live in one file (`dayplan_ui.js`) and are tightly linked, so the Lead builds
  `dayplan_ui.js` itself; B1 (Sonnet, medium) extends `tests/dayplan/ui.check.mjs` and takes the screenshots in parallel,
  against the DOM ids below. V (Sonnet, high) verifies at the end.
- Profile-menu session (`feat/profile-hub`, `.worktrees/profile-hub`, uncommitted at start): changes the gear screen
  subtitle (`gearSaved`), removes the `#dpChip` map chip, edits `ui.check.mjs`. We don't touch those lines. New tests open
  the planner with `window.__dpui.open()` (not the chip), and new checks go in their own block at the end of `ui.check.mjs`.

## Storage
- `urc_dp_plans:<slug>` (via `RKEY`): an array of entries, newest first:
  `{id, at, upd, date, q, plan, saved}`
  - `id`: random string; `at`: created (ms); `upd`: last time the plan itself changed (made, changed answers, re-planned);
  - `date`: the plan's ISO day; `q`: the answers it was made from (no functions; `q.day` kept);
  - `saved`: `null`, or `{trip_id, trip, ids:[item ids], at, n}`. Legacy saves (from the old single plan) have `ids:null`.
- Every write is read-modify-write on that one entry (`putEntry`, `dropEntry`), so two tabs don't wipe each other's plans.
- Expired: `date` < today (Alps) → dropped when the list is read. Cap 10: oldest `at` dropped first (never the running one).
- Migration (once, on first read): a non-expired `urc_dp_last:<slug>` becomes an entry; then `urc_dp_last` is removed.
- `urc_dp_ans:<slug>` (last answers) unchanged.
- Off-piste gate per entry: `gatePlan(p)` = the old `offCheck` body, for any plan. Run on every entry whenever the list is
  read (an Advanced Plus plan without the rules accepted is dropped; stale off-piste ideas stripped and the kept copy updated),
  and on the open plan as before (render, storage, skill, conditions, clock). Nothing in the gate is relaxed.

## Semantics
- **New plan** adds an entry; the current one stays in My plans.
- **Change answers** remakes the *same* entry (same id, `saved` kept, `upd` bumped). Re-plan during the day also keeps the id.
- **Save**: not saved → "Save to group plan"; saved and `upd > saved.at` → "Update group plan"; saved and current →
  "Saved to group" (disabled). Saving when `saved.trip_id` is this group: `delete_item` each old id first (404 = already
  gone, fine; offline = stop, nothing more), store `ids:[]`, then `save_item` each item, storing each new id as it lands
  (so a half-finished save is replaced next time). Never touches ids it didn't create.
- **Delete** (plan view bar and each My plans row): not saved → first tap "Tap again to delete" (4 s), second tap deletes.
  Saved with ids → first tap opens a confirm box: "Delete from this phone" / "Delete and remove from group plan".
  Removing from the group: needs signed in + that group loaded; deletes only the entry's ids; offline / not in that group →
  nothing deleted, says why (rider can still delete from phone only). Deleting the running plan stops the day first and
  clears the map drawing.

## Screens (`DP.view`)
- `list` — **My plans** (`#dpPlans`): rows `.dprow[data-id]` with day ("Today", "Tomorrow", "Sat 10 Jan"), type · level,
  start → finish time, badges `.dpb-saved` "Saved to group" and `.dpb-run` "Day on". Tap row → plan. Row delete button
  `.dprdel`. Primary `#dpNewP` "New plan".
- `plan` — as before, plus a `#dpMine` "‹ My plans" link at the top and `#dpDel` "Delete plan" in the bar. Delete confirm box
  `#dpDelBox` with `#dpDelPhone` and `#dpDelGroup`.
- `sum` — **answers summary** (`#dpSum`): one row per question `.dpsrow[data-k=<screen key>]` (title + current answer).
  Tap → `one`. Primary `#dpGo`: "Make my plan" (Change answers) or "Plan with these answers" (New plan). `#dpSumBack`
  goes back (to the plan for Change answers, to My plans for New plan). `#dpSteps` "Go through every question" for those who
  want the old walk-through.
- `one` — a single question (the same screen HTML as before, `#dpScr`), no progress bar; `#dpDone` "Done" and `#dpBack`
  "Back" both return to the summary.
- `ask` — the old walk-through (first-timers: no saved answers), unchanged: one question per screen, Back, progress, "Plan now".

Opening the planner: a running day → its plan; else plans kept → My plans; else saved answers → summary (New plan);
else the walk-through.
New plan: saved answers → summary; none → walk-through.

## Test hooks
`window.__dpui` adds `plans()` (the list as stored, after expiry/gate), `cur()` (open entry id), `view()`.
