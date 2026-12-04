# Day Planner plans: Verifier report (V)

**Verdict after Re-check 2 (commit 2a3446d): PASS.** All blockers and should-fix items from round one are fixed and verified (see "Re-check 2" at the bottom). Earlier verdicts, kept for the record:

**Verdict after the first re-check (commit 6809b8b): FAIL, one item left (B2, partly fixed; one-line fix). B1, S1 and S2 are fixed and verified.**
See "Re-check" at the bottom. The first-round report follows unchanged.

**First-round verdict: FAIL** (2 blockers, 2 should-fix, 7 notes). Everything else I tried held up (section "What held up").

Branch `fix/day-planner-plans` @ `8cef47e` (on `origin/main` f33829d). Checked in headless Chromium at 390x844 on the local
group harness (`DEV_PORT=8795 PG_TEST_PORT=54395 sh tests/groups/dev-api.sh`, `as=user-a` / `as=user-b`), fixed clock 20 Jan 2027 08:50,
`navigator.webdriver` untouched. Probe scripts are in the session scratchpad (not in the repo).

Re-runs:
- `node --test tests/dayplan/*.test.mjs`: 35 pass, 0 fail.
- `DEV_PORT=8796 node tests/dayplan/ui.check.mjs`: **131 checks passed**, no page errors. (My first attempt died at `saveMsg()` line 379/453, a 30 s
  wait for the save message, while I was running four other browsers on the same machine; the second run on a quieter machine passed. That wait is
  tight under load: raise it if the check is ever flaky.)
- Page errors / console errors across all my probes: none.

---

## Blockers

### B1. "Delete and remove from the group plan" (and a re-save) deletes another member's items when a different account is signed in on the same phone
- **Where:** `groupRemove`, `saveToGroup` (`source/app/dayplan_ui.js`), `saved` records, sign-out.
- **Why:** the kept plan's `saved` record is `{trip_id, trip, ids, at, n}`: it does not say *who* saved it. `urc_dp_plans:<slug>` is per phone, and sign-out (`plan.js` `aOut`) does not clear it. The API's `delete_item` lets any group member archive any item. So another member who signs in on that phone sees the plan with its "Saved to group" badge, and Delete and remove / Update group plan deletes the first member's items.
- **Steps:**
  1. `?region=campiglio-dolomiti&as=user-a`, Plan my day, make a plan, Save to group plan (3 items created).
  2. Same browser profile: load `?region=campiglio-dolomiti&as=user-b` (user-b is a member of the same group; this is what signing out and signing in as someone else does).
  3. Plan my day, My plans: the plan shows "Saved to group". Delete, "Delete, and remove it from the group plan".
  4. `POST /__api {action:'load', trip_id}`: user-a's 3 items are gone.
- **Expected:** only items that this account created are ever touched (plan section 2: "never deletes other items"; the brief: user-b's own plan items only).
- **Actual:** user-a's items archived by user-b. Same root cause: a re-save as user-b ("Update group plan") deletes user-a's old ids first, then adds user-b's.
- **Suggested fix (Lead's call):** store the saving profile id (`plan.data.me`) in `saved.by`; offer group removal and replace-on-re-save only when it matches the signed-in profile, otherwise treat the ids as unknown (`ids:null`, like legacy saves). Or clear `urc_dp_*` on sign-out. The first is safer.
- **What did hold:** with each user on its own phone (separate contexts) user-b's remove deleted only user-b's 3 items; user-a's and the two seeded items stayed (`t14`).

### B2. Advanced Plus gate relaxed against `origin/main`: a running Advanced Plus day is not stopped when the Advanced Plus rules stop being accepted
- **Where:** `readPlans()` (drops the entry, only sets a message) vs `offCheck()` (only acts on `DP.plan`).
- **Why:** on `origin/main`, `offCheck()` stopped the day and cleared the plan whenever the rules were not accepted (there was only one plan, so it was always the open plan). Now the running plan can be a different plan from the open one (or none is open). `readPlans()` silently drops the Advanced Plus entry but never calls `stopDay`/`clearDraw`.
- **Steps (dev bulletin `?dev=1&cond=campiglio-dolomiti-calm`, `urc_skill=advanced_plus`, `urc_ap_accept_v1=1`):**
  1. Make plan A (Advanced Plus), make plan B (Intermediate). Open A, Start day.
  2. My plans, open B, Delete B twice (so no plan is open; `DP.plan` is null). The map still shows A.
  3. In a second tab: `localStorage.removeItem('urc_ap_accept_v1')`.
  4. In the first tab, `__dpui.render()` (or just look at My plans).
- **Expected (main's behaviour):** day stopped, directions off, map cleared, "Your Advanced Plus plan was removed...".
- **Actual:** the entry is dropped from storage and the list, message set, but `__dpui.state.day` is still set, `__nav.nav.on` is true, and the Advanced Plus plan stays drawn on the map. Directions continue on a plan that Advanced Plus rules no longer allow.
- **Reachability:** the rules key is only removed by another tab, cleared storage or a future `urc_ap_accept_v2` bump, and a day does not survive a reload, so real exposure is small. It is still a gate that is weaker than main's, so I rate it a blocker per the brief ("nothing in the gate weakened").
- **Suggested fix:** whenever `readPlans()` drops an entry (or `reCheck` runs), if its id equals `DP.day.id` (or `gatePlan(DP.day.plan)==='drop'`), `stopDay(false)` and `clearDraw()`.

---

## Should-fix

### S1. Deleting a plan while its save is still running leaves the group items behind (nothing tracks them)
- **Steps:** make a plan, tap Save to group plan (slow network: here each `save_item` delayed 1.5 s). While it saves, tap Delete twice ("Tap again to delete", the plan is not yet marked saved).
- **Expected:** no items remain in the group plan for a plan that no longer exists (or Delete waits or is refused while saving).
- **Actual:** `mark()` finds no entry and returns, but the loop carries on: 3 items were created in the group, plan gone from the phone, no ids kept, so the app can never remove them. The success message is also skipped silently.
- **Fix idea:** disable Delete while a save runs, or after each `save_item`, if `getEntry(id)` is null, `delete_item` that item and stop.

### S2. Re-saving while the phone shows a different group orphans the first group's items
- **Steps:** user-a with two groups for the same area (G1, G2). Save plan to G1 (3 items). Switch the phone to G2 (`urc_group`). Open the plan, Change answers, "Update group plan".
- **Expected:** the user is told, or G1's items are still tracked and removable.
- **Actual:** the items are added to G2, `saved` is overwritten with G2's ids, G1's 3 items stay in G1 with no link: "Delete and remove from group" can no longer reach them, and the old ones are not replaced. The message says only "Saved to <G2>".
- **Held up:** delete-from-group with a different group active refuses, deletes nothing, keeps the plan and says "This phone isn't showing <G1> now" (checked).
- **Fix idea:** keep `saved` per group (`{[trip_id]: {...}}`), or warn that the earlier group's copy stays.

---

## Notes (no change needed to ship, judge each)

1. **Two tabs, cap:** the cap protects only the running plan of *this* tab. Tab 1 runs plan A (oldest); tab 2 makes 10 more plans: tab 2 drops A. Tab 1 keeps running, A is no longer in My plans (0 rows) and cannot be deleted from the list. Needs 10 new plans in another tab during a running day.
2. **Running plan whose day passes:** `readPlans()` drops the expired entry but the running day (`DP.day`) goes on and the plan stays on screen (checked by moving the clock 2 days). Same as main (no stop on expiry), only now the entry also vanishes from the list.
3. **Legacy saves have no ids:** a plan migrated from `urc_dp_last` shows "Saved to group" but Delete offers no "remove from group" (ids unknown) and says nothing about it; after Change answers, "Update group plan" adds items next to the old ones (duplicates of the first-release save). Unavoidable without ids; a one-line hint in the plan view would stop the surprise.
4. **Storage full is silent:** `dpSet` swallows quota errors. With localStorage full, New plan shows the plan but it is not kept (My plans stays at 1 row, no message). Same on main (single plan). A plan is about 43 KB, so 10 plans is about 430 KB per area.
5. **Garbage `urc_dp_last`** (invalid JSON) is never removed (`dpGet` returns null, so the key stays). Harmless.
6. **Start day on plan B while plan A runs** stops A with no message (only "Your day is on"). By design ("one day at a time") but silent.
7. **UI:** (a) plans that differ only in answers (same day, type, level, start to finish) look identical in My plans (10 identical rows when tested). (b) The status message ("Plan deleted", "Not signed in...") sits under the list, off-screen when there are many plans, and a stale message stays visible while the next confirm box is open. (c) A tab in Change answers whose plan is deleted in another tab is moved to the "New plan" summary without a word.

---

## What held up (tried, no fault found)

Cap and storage
- 12 plans made with the clock advancing: exactly 10 kept, oldest dropped, the running plan (oldest) kept, one "Day on" badge.
- Reload at every screen (mid walk-through, plan, Change answers summary, one question, New plan summary, walk-through step 2, delete confirm box open, running day): storage intact each time; planner reopens at My plans; first-timer reload mid walk returns to question 1; a running day does not survive reload (directions off), plan kept.
- Expired plans (19 Jan, Dec 2026) dropped; today and future kept; non-object and half-formed entries dropped; moving the clock to 21 Jan drops the 20 Jan plan.
- Migration of `urc_dp_last`: one entry, key removed, "Saved to group" badge, not repeated on reload; expired, no-plan and other-region legacy plans are not migrated.
- Quota test: nothing crashed (note 4).

Save, re-save, delete from group
- Save: items created, ids recorded, count equals the group's new items. Re-save: old ids deleted, new added, no duplicates, seeded items untouched.
- Offline (`context.setOffline`): first save says offline, nothing recorded; offline re-save changes nothing (record and group intact); offline delete-from-group keeps the plan and group, says offline; offline new plan, start day and delete of the running plan all work.
- Partial failure (2nd `save_item` aborted): 1 item landed and its id recorded; retry replaced it, exactly 3 items, no duplicates. Re-save where deletes succeed and every add fails: ids `[]` recorded, no orphans, retry works, Delete then is plain "tap again".
- Signed out: remove-from-group refused with a reason, plan kept; delete from this phone only works.
- user-b with its own phone: removes only its own plan's items.

Several plans, running plan, map
- Running A while viewing B: map shows B, B offers Start day with no Day on box, A still runs; A's closed-lift alert is not shown inside B, and is shown when A is opened. My plans while A runs: map shows A. Start day on B stops A and runs B. Change answers on A while B runs: B unaffected. Delete A (not running): B and its map line stay. Delete the running plan (from the list row): day stopped, directions off, map cleared.
- Two tabs: tab 2 delete updates tab 1's list; tab 2 change of answers updates tab 1's open plan; tab 2 delete of a plan open in tab 1's Change answers returns tab 1 home with no plan resurrected, and "Make my plan" then makes a new one.

Answers summary
- All 10 rows open the right question and Done returns to the summary; Back inside a question keeps the pick on the summary; summary Back discards unsaved changes (plan unchanged, Change answers shows the original again); "Go through every question" starts at 1 and Plan now remakes the same plan (still 1 plan); New plan summary offers "Plan with these answers" and Back goes to My plans; with no plans left the summary's Back is disabled. First-timer sees the walk-through, no summary.

Advanced Plus
- Gate bodies (`gatePlan` vs main `offCheck`) are identical; the same bulletin comparison (issue time, danger, day) applies to each kept plan whenever the list is read.
- Plan made on the calm fixture (10 ideas) and a second plan: reload with no bulletin: both lose their ideas, stored copies too, opened plan shows the reason and no ideas, Change answers has no off-piste row and the remade plan has none. A new plan from the summary starts with off-piste off (0 ideas) even after an Advanced Plus plan. ui.check also covers high bulletin, other-tab level change and rules not accepted.
- Only B2 above is weaker than main.

---

# Re-check (commit 6809b8b, rebuilt page)

Same harness (8795), same repros, plus `DEV_PORT=8796 node tests/dayplan/ui.check.mjs`: **135 checks passed**, no page errors.

| Item | Result |
|---|---|
| B1 other account deletes items | **Fixed.** `saved.by` is recorded. user-b on user-a's phone: "Delete, and remove it from the group plan" deletes nothing, says "Someone else saved this plan to the group...", plan kept. user-b's re-save no longer deletes user-a's items (adds its own). user-b can then remove its own items; user-a's stay. Own-phone case (t14) and signed-out refusal still fine. |
| B2 running Advanced Plus day when rules go | **Partly fixed, still open.** The day now stops and the map clears when the entry is dropped by a *read* of the list: checked with no plan open + `render()` (stopped, map cleared), and with plan B open + `render()` or the 30 s tick (stopped; the map then shows B, which is correct). But the drop only happens when something reads the list. With no plan open (My plans or the summary showing) or the planner closed, and no render, the day **still runs**: after removing `urc_ap_accept_v1` in another tab I waited 1.5 s and 34 s: `day` true, directions on, plan still drawn. On main `reCheck` stopped it at once. Steps: as B2 above, but skip step 4. **Fix:** make `reCheck` (storage / `skill` / `conditions` events, the 60 s timer) call `readPlans()` first, so a drop is noticed even when nothing is rendered. Real-world reach is small (needs another tab or cleared storage), but the brief says the gate must not be weaker than main, so I keep it open. |
| S1 delete mid-save | **Fixed.** Delete during a (slowed) save is refused with "This plan is still being saved...", the save finishes with 3 items all tracked, and afterwards Delete and remove works with no leftovers. |
| S2 re-save into another group | **Fixed.** With another group active the save is refused ("This plan is saved in <G1>. Open that group ... or make a new plan for <G2>"), nothing added to G2, G1's items still tracked and present, remove-from-group still refuses; switching back to G1, "Update group plan" works. |
| Toast on starting B's day | Not re-tested in a browser (the toast text is in the diff; ui.check has no toast check). |

Spot-check of what held up (re-run against the new build): cap/running plan (t1), save and re-save with no duplicates (t4), offline and partial-failure save/delete (t5, 12/12), running A while viewing/changing/deleting B and deleting the running plan (t8), two tabs (t9), reloads at every screen, expiry and migration (t11), answers summary (t12, 28/28), signed-out and own-phone group removal (t14). All pass. The one failing line in my old t13 ("no orphaned items after delete during save") fails only because Delete is now refused and the 3 items are kept and tracked, which is the intended result (see S1).

New notes from the re-check:
1. After user-b re-saves a plan that user-a saved, the phone's record points at user-b's items; user-a's 3 items stay in the group but are no longer tracked by that plan (nothing is deleted; they can still be removed from the Plan panel).
2. Everything under "Notes" 1 to 7 in the first round is unchanged (no fix was asked for).

---

# Re-check 2 (commit 2a3446d, rebuilt page)

**B2: fixed.** `reCheck` now reads My plans first while a day is on. Repro, each time with plan A (Advanced Plus, dev bulletin `calm`) running and `urc_ap_accept_v1` removed by a real second tab, then waiting 2.5 s with no render and no 30 s tick:

| Where the rider is | Result after 2.5 s |
|---|---|
| My plans showing | day stopped, directions off, map cleared |
| Answers summary showing (New plan) | day stopped, directions off, map cleared |
| Planner closed (sheet closed) | day stopped, directions off, map cleared |
| Another plan (B, Intermediate) open | day stopped, directions off; the map shows B (the open plan), as it should |
| Plan B just deleted (no plan open) | day stopped, directions off, map cleared; the dropped plan is gone from storage |

**Toast on starting B's day while A runs:** "Your other plan's day is stopped. This plan's day is on." and B is the running day. A plain start (nothing else running) still says "Your day is on: directions follow the plan." (Both are followed in headless Chromium by the location-off toast, unrelated.)

**Smoke:** running A while viewing/changing/deleting B and deleting the running plan (t8): 8 of 8 pass, no page errors. I did not re-run the full `ui.check` (the Lead's run: 137 pass; my last full run on 6809b8b: 135 pass).

Open items: none from round one. The notes in the first round (1 to 7) and the re-check note (user-b re-saving leaves user-a's items untracked) remain as notes, no change requested.
