# D. Small items: status

Branch `next/small-items` (from `release/next-update` = origin/main 94ba5b4). Local only: nothing pushed, deployed or applied.
The Lead built D directly (D touches `areas.js`, `plan.js` and `db/api/index.mjs`, which plan §10.4 keeps with the Lead), so there was no separate Head/Builder.

## D1. Refresh on Map › All ski areas
- [x] "↻ Refresh" button in the Ski areas header (next to Back). Spins while checking.
- [x] Results: "Up to date" · "N areas updated" · "New area: X" (+ "· N updated") · "No connection, try again" · "Couldn't check for updates. Try again."
- [x] iOS app: `SkiAreas.refresh(true)` (`source/app/areas.js`) skips the 5-minute cache, saves the new list, re-downloads kept areas with a newer version, and now returns `{ok, added, updated, reload}` instead of true/false. The background refresh at start-up is unchanged. Two taps share one check.
- [x] Website: the area list ships with the page, so Refresh compares the page's list with `regions/catalogue.json` (no-store, never cached by the offline worker any more) and reloads the page when an area was added or changed.
- [x] The create-group area list is cleared after a refresh.
- Note: on the app, "New area" from the trip API needs that area's catalogue seed (009) on Neon, which is how areas already go live.

## D2. Delete group / Leave group
- [x] API `delete_trip {trip_id, confirm:'DELETE'}`: the owner only. **Decision:** while the owner is still an unclaimed placeholder (a group from before sign-in), the first signed-in member may delete. Everything in the group goes by `ON DELETE CASCADE` (plan items and their RSVPs, reservations, pins, polls, shared locations and history). Placeholder names nobody claimed that were only in that group are removed too. Strava rows are per person, not per group, so they stay.
- [x] API `leave_trip {trip_id}`: removes your membership, your "going" marks and your shared locations in that group; plan items you added stay. An owner who leaves hands the group to the signed-in member who joined first. The last signed-in member can't leave (409: "Delete the group instead").
- [x] `load` returns `trip.can_delete`.
- [x] Fixed in passing (found by the Scout): `delete_account` now also deletes that person's shared locations and location history.
- [x] App: "Leave group" (two taps) and "Delete group" (red, type DELETE) at the bottom of the group's plan. Leave shows only when someone else is signed in; Delete only when `can_delete`.

## D3. No set group size + seat warning
- [x] Nothing caps a group. Group size = the live member list. The trip finder's default without a group is now 2 people, not 6 (`trip.js`); from a group it uses the group's size. The "Rider N"/"Jimbo" check in `plan.js` is only about claiming old placeholder names and caps nothing.
- [x] `party_size` on plan items of kind lunch / dinner / après: migration **016** (renumbered from 014 in Session 5: main took 014_live_reads; `db/migrations/016_plan_item_party_size.sql`; 010–013 were already used). "Booked for (people)" field in the add/edit form, with a live hint.
- [x] Warning sign next to the item: "⚠ Booked for 4, group is 6" (or "…, 5 people coming" when someone marked themselves out). Recomputed every time the plan loads, so joins, leaves and RSVPs update it.
- **Decision (differs from plan §1):** the plan said compare with the people marked "going" if anyone is. The API marks whoever adds an item as going, so that rule would almost never warn. The item is for the whole group minus anyone who marked themselves out.
- **Not done:** restaurant `reservations` have a `party_size` column but no API or app at all yet, so warnings are on lunch/dinner/après plan items only. The warning shows on the plan item card, not on the map's hut card (map cards don't show plan items today).

## Deploy order (when the owner says release)
1. Snapshot Neon, apply 016 (was 014). 2. Deploy the trip API (`db/api/index.mjs`). 3. Publish the site. The new API reads plans without 016 but can't save any plan item until 016 exists.

## Tests
- `tests/groups/run-groups-test.sh` (new): 7 tests, local Postgres, auth mocked: delete/leave rules, cascades, placeholder clean-up, owner hand-over, party_size before/after 016, delete_account location rows. **7/7 pass.**
- Existing: `tests/live` 7/7; `tests/areas` validate_check pass, catalogue DB 5/5, `app.check.mjs` (iOS remote areas incl. refresh/update) all pass.
- `tests/groups/dev-api.sh`: local harness. The built page + this API on a throwaway Postgres, sign-in faked (`?as=user-a`). Used for the screenshots.

## Screens (iPhone size, local harness)
`screens/1-refresh-button.jpg`, `2-refresh-up-to-date.png`, `3-seat-warning-and-group-buttons.jpg`, `4-booked-for-field.jpg`, `5-delete-group-confirm.jpg` (wording since changed to "for all 7 members. Nobody's account is deleted."), `6-group-deleted.jpg`.

## Verifier
- Verifier found M1 (location kept uploading after a group was deleted) and S1–S3. All fixed.
- Re-check found R-M1b and R-S1a. Both fixed by the Lead. Details are in `VERIFY.md`.
- Added after review: `remove_placeholder {trip_id, profile_id}`. The owner can take an unclaimed name (e.g. "Rider 4") off the group, so the seed group isn't stuck at six. It never removes the owner's own name.
- In the app: grey names are tap-twice-to-remove buttons for the owner, with a hint line.
- The other members' phones stop sharing and show a notice when their group is gone.
- An edit from the older iPhone app keeps the stored "booked for" number.
