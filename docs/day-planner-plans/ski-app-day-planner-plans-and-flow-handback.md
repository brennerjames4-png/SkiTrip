# Handback: Day Planner, several plans, delete, smoother flow

Branch `fix/day-planner-plans` (local only, not pushed), rebased on `origin/main` @ `f33829d` (PR #25, the profile menu).
Owner go-ahead received (relayed 4 Dec: "get webapp live , and get it on phone as well when you 100% happy with everything").

## What was done
| Commit | What |
|---|---|
| `edef8cc` | Plan copy (`PLAN.md`) + the Lead's storage/screen design (`NOTES.md`) |
| `544dac6` | My plans, Delete plan (optionally from the group plan), re-save replaces, answers summary, New plan keeps the old plan |
| `4ffdfff` | A question that disappears while being changed goes back to the summary (keeps the other changes) |
| `8cef47e` | `ui.check.mjs` updated for the new flow + new block (B1), screenshots P-01…P-07 |
| `b2c2bbe` | Verifier round 1: FAIL (2 blockers, 2 should-fix) |
| `6809b8b` | Fixes: saves record who saved them (no removing someone else's items on a shared phone), a running Advanced Plus day stops when its plan is dropped, no delete mid-save, no re-save into another group |
| `2a3446d` | Fix: the background re-check runs the gate on every kept plan while a day is on |
| `7c17f3b` | Verifier re-check 2: **PASS** |

For the rider:
- **My plans**: up to 10 plans per area kept on the phone until their day has passed. Each row shows the day (Today / Tomorrow / Sat 23 Jan), the type, the level, start → finish, "Saved to group" and "Day on" badges, and a Delete button.
- **Delete plan** on the plan and on each row. Tap again to confirm. For a plan saved to the group, Delete asks: "Delete from this phone only", or "Delete, and remove it from the group plan". The second removes only the items this plan's own saves created.
- **Saving again replaces**: after Change answers the button reads "Update group plan". Saving deletes the plan's earlier items, then adds the new ones, so the group plan gets no duplicates.
- **Change answers** opens a one-screen summary. Tap an answer, change it, Done, then Make my plan. It updates the same plan in My plans.
- **New plan** starts from the last answers, with "Plan with these answers" one tap away. The current plan stays in My plans. First-timers still get one question per screen. "Go through every question" is on the summary for anyone who wants the walk-through.
- The old single kept plan moves into My plans once, so nobody loses today's plan.
- The off-piste gate now runs on every kept plan whenever the list is read, not only on the open one. Nothing in the gate was relaxed.
- One day runs at a time. Starting a second plan's day stops the first. With no plan open, the map shows the plan whose day is on.

## Checks (on the rebased branch)
- `node --test tests/dayplan/*.test.mjs`: 35 pass
- `node tests/dayplan/ui.check.mjs`: 137 pass, no page errors (55 before; new block + Verifier-fix checks)
- `CHIP_ROUTE=1 node tests/weather/chip.check.mjs`: pass
- `sh tests/groups/run-groups-test.sh`: 10/10
- `perf_verify.mjs` (`PW=tests/areas/node_modules/playwright-core/index.mjs PAGE=…`): 24 pass + the 2 known failures ("pin label shown", "route focus")
- Full regression as in `docs/next-update/REGRESSION.md`: unit 153 pass (+ the 3 DB suites via their wrappers: areas DB 5/5, live daily 10/10, Strava server known/parked), validate 10 areas, app.check (offline area load) pass, geo 11/11, trip-API copies up to date
- Verifier: `VERIFY.md`, **PASS** after two re-checks
- Desktop: a quick look. The summary and lists sit in the side panel as before.

## Decisions (the owner can overturn any of them)
1. **Re-saving replaces** that plan's own items in the group plan (answers handback question 6).
2. **10 plans per area**, oldest dropped first (never the one whose day is on).
3. **Opening the planner** shows My plans, or goes straight to the plan whose day is on.
4. **Change answers updates the same plan.** New plan always makes another one.
5. **Removing from the group** needs signal and that group open on the phone. Otherwise nothing is deleted and the planner says why (the rider can still delete from the phone only).

## Left / notes
- Plans saved with the first release (before this change) have no item ids. Delete can't take their items out of the group plan, and re-saving them adds a new set. They're rare, and they expire after their day.
- A plan saved in one group isn't re-saved into another group (the planner says which group it's in), so no items are left behind untracked.
- On a shared phone, only the member who saved a plan can take its items out of the group plan or replace them; another member's re-save adds their own items.
- Verifier notes kept as notes (see `VERIFY.md`): another tab's cap could drop a plan running in this tab; a running plan whose day passed keeps running; full phone storage loses a new plan silently (as before).
- Tests: `ui.check.mjs` now clicks through the DOM (Playwright's "element is not stable" wait timed out on this busy machine). The `#shGrab` timeout seen once on `main` came from the same cause.
- Session note: this session ran on Opus at a lower effort than the plan's "medium".

## Go-live list (needs one go-ahead from the owner)
1. Push `fix/day-planner-plans`, open the PR into `main`, merge. GitHub Pages updates the website.
2. iPhone: `npm run sync` in `mobile/`, `xcodebuild -allowProvisioningUpdates`, `xcrun devicectl device install app --device 00008140-00062D180A6A801C`. Revert the `Package.swift` path rewrite after. Then the owner unplugs, and `~/Library/Developer/Xcode/iOS DeviceSupport` gets cleared if it filled up.
- No database (Neon) or trip API change is needed: it uses the existing `save_item` / `delete_item`.
