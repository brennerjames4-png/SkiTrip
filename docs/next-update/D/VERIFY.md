# D. Small items: Verifier report

Verifier: independent check, 2 Dec 2026, on `next/small-items` at 9c415a1 (diff `94ba5b4..9c415a1`). Everything was tried
on throwaway local Postgres clusters and local servers only. Nothing was pushed, committed (apart from this report, left
uncommitted for the Lead), deployed or applied, and the live Neon database and the live trip API were not touched.
`mobile/www` was rebuilt back to the normal website `AREA_BASE` after my app-mode run.

## Verdict

**Not ready to release yet: 1 must-fix, 3 should-fix.** The API side of D2 is solid. Every break attempt was refused,
nothing was orphaned, and other groups and people were untouched. D1 works on the website and in the app. D3 computes
and shows correctly. The problems are around the edges:
- what other members' phones do when a group they share their location with is deleted,
- unclaimed placeholder names being counted as people,
- old app builds wiping the "booked for" number.

| Req | Result | Notes |
|---|---|---|
| D1 Refresh (website) | **Pass** | Up to date / N updated / New area / offline / server error all right. `sw.js` no longer caches `catalogue.json`. |
| D1 Refresh (iOS app, faked Capacitor) | **Pass** | Up to date, New area, "1 area updated" (kept area re-downloaded to the new version), not-kept area changed = Up to date, offline. |
| D2 API `delete_trip` / `leave_trip` | **Pass** | All rules hold. Cascades are complete and there are no orphans. |
| D2 App buttons | **Pass, with must-fix M1** | Leave (two taps) and Delete (type DELETE) work for the person doing it. Other members' phones keep tracking GPS (M1). |
| D3 No set size + seat warning | **Pass, with should-fix S1, S2** | The maths and text are right and follow join / leave / out. Unclaimed placeholders count as people (S1). Old app builds wipe `party_size` (S2). |

## 1. Tests run

| Suite | Result |
|---|---|
| `sh tests/groups/run-groups-test.sh` | **7/7 pass**. The "column party_size does not exist" stack trace in the output is the expected pre-016 save failure the test asserts. |
| `node --test tests/live/live.test.mjs` | **7/7 pass** |
| `tests/areas: python3 -I validate_check.py` | **pass** (6 areas, broken copies rejected) |
| `tests/areas: sh run-db-test.sh` | **5/5 pass** |
| `tests/areas: node app.check.mjs` | **all checks pass**. Note: it does not press the new Refresh button (only the existing background refresh), so I tested the button separately (section 4). |

## 2. Findings

### M1 (must-fix). A deleted group keeps other members' phones tracking and uploading, with 403s, indefinitely
- **Where:** `source/app/plan.js:146` (`flushShare` stops sharing only on 409; a deleted group answers 403 "You are not in this group"). Also `source/app/plan.js:117`: when the active group disappears, `planLoad` sets `plan.data = null` without calling `syncShare()`/`stopShare()`, so `share.on` stays true.
- **Repro (local harness):** A creates a group, B joins and turns Share my location on. B has the map open with the plan panel closed. A deletes the group (`delete_trip`). Move B's position every 5 s.
- **Seen:** in the 2 minutes after the delete, B's page sent `share_location` 15 times. Every one got **403**, a new attempt went out on every GPS point (`lastSent` isn't updated on failure, `plan.js:139`), and the queue grew to 26 points. It never stops by itself. With the plan panel open, the 30 s poll moves B to "Your groups", but sharing still isn't stopped. On the iPhone, with "Always" background location, the GPS and radio keep working for a group that no longer exists until the app is killed.
- **Related:** the unsent queue (`urc_share_q`) isn't cleared when sharing stops. When B next turns sharing on in another group, `flushShare` uploads those queued points, recorded while in the deleted group, into the new group's location history (`share.trip` is only the current group).
- **Suggested fix:** treat 403 like 409 in `flushShare` (stop sharing and drop the queue). In `planLoad`, call `syncShare()` (or `stopShare()`) when there is no active group. Clear `share.q` in `stopShare`.

### S1 (should-fix). Unclaimed placeholder names count as people, so the live group warns too much
- **Where:** `source/app/plan.js:83` (`seatInfo` uses `members.length`), `plan.js:353` (form hint), `plan.js:325` (delete text "for all N members"), `plan.js:330` (trip finder `n: d.members.length`). `MEMBERS` (`db/api/index.mjs:122`) includes unclaimed placeholders.
- **Repro:** the harness seed, the same shape as the live "URC Campiglio 2026/27": three people are signed in (Jimbo, Rider 2, user-c) and Rider 3–6 are unclaimed. The lunch is booked for 4.
- **Seen:** "⚠ Booked for 4, group is 7" (`verify-screens/V1-placeholders-counted-in-seat-warning.jpg`). With only Jimbo and Rider 2 signed in, it says "group is 6" (`V2-two-signed-in-group-is-6.jpg`). Nobody can remove an unclaimed placeholder from a group, so the live group behaves as "at least six" for good. That is the assumption D3 was meant to remove, now coming from the seed data. The trip finder from the group also searches Booking.com and Airbnb for 7 adults.
- **Suggested fix (Lead's call):** count only claimed members plus placeholders who marked themselves "going", or let the owner remove a placeholder. At minimum, the warning text could say "group is 7 (4 not signed in)".

### S2 (should-fix). Editing an item from an app build without this change erases its "booked for" number
- **Where:** `db/api/index.mjs:493` and `:499`. On update, a missing `party_size` becomes `null` and is written.
- **Repro:** `save_item {item:{day, kind:'lunch', title:'L', party_size:5}}`, then `save_item {item:{id, day, kind:'lunch', title:'L renamed'}}` with no `party_size` field, as the iOS app already on phones sends it. Postgres then shows `party_size` = NULL.
- **Suggested fix:** on update, keep the stored value when `party_size` is absent from the item (`'party_size' in it`).

### S3 (should-fix). A member gets no notice when their group is deleted
- **Where:** `source/app/plan.js:116–117`.
- **Repro:** B has the group open and A deletes it.
- **Seen:** after the 30 s poll, B's panel quietly changes to "Your groups · You're not in a group yet" with no message (`V3-member-after-group-deleted-no-notice.jpg`). If B has other groups, it silently switches to the first one. A one-line toast ("<group> was deleted by its owner", or "You're no longer in <group>") would explain it. This is the same place where M1 should stop sharing.

### Notes (no change needed for release; the Lead decides)
- **N1, placeholder-owner rule: "joined first" can be a coin toss.** The six seed members share one `joined_at`. When Jimbo (the owner) is unclaimed and two people claimed Rider N names, `order by joined_at, profile_id` picks one by UUID. That is deterministic but arbitrary. Tested: with an unclaimed owner, F (joined first) could delete and G got 403. After F left, G could delete and G's own leave got 409. The rule works as stated.
- **N2, "people it's for" rule.** Builder's decision (whole group minus anyone marked "out"; "maybe" counts as coming) is applied consistently. I agree with the reasoning, because the creator is auto-"going". Checked, with the lunch booked for 4:

  | Situation | Shown |
  |---|---|
  | Group of 6 | "⚠ Booked for 4, group is 6" |
  | B marks out | "⚠ Booked for 4, 5 people coming" |
  | C joins | "⚠ …, 6 people coming" |
  | B changes to maybe | "⚠ …, group is 7" |
  | C leaves | "⚠ …, group is 6" |

  Booked for 8 shows "Booked for 8" with no warning. Booked for exactly the group size shows no warning. Other kinds never show it. Items change in the open plan within 30 s (the plan poll).
- **N3, loose number parsing in the API.** `party_size` of `true` is saved as 1, `[5]` as 5, `"0x10"` as 16 and `"1e2"` as 100 (`Number()` coercion, `index.mjs:493`). 0, −1, 201, 4.5, "abc" and `{}` are refused with "Booked for: a number of people from 1 to 200". In the form, 2.7 is saved as 2 (`parseInt`, `plan.js:356`). Typing 0 or −3 shows the plain "The group is N people now." hint, and Save then shows the server error. All harmless.
- **N4, website Refresh limits.**
  - An area removed from `catalogue.json` reports "Up to date".
  - A version change on a hidden or too-new area counts as "N updated" and reloads (`areas.js:142`).
  - After the reload the picker is closed and the toast has gone.
  - Right after a publish, GitHub Pages' CDN can serve an older `index.html` for a few minutes while `catalogue.json?t=` is already new. Each tap then says "1 area updated. Reloading…" again until the CDN catches up. That is not a loop, because it needs a tap each time.
- **N5, app Refresh.**
  - A changed area that isn't kept on the phone reports "Up to date". That matches "re-downloads kept areas".
  - The spinner waits for kept-area downloads to finish (0.8 s locally; longer for a big area on a slow line, with the per-card progress bar showing).
  - If the trip API is down, the fallback `catalogue.json` is used. When the two lists differ (Neon seed vs published file), this re-labels kept areas. That was already true of the background refresh.
- **N6, `delete_account` (already like this before D).** It deletes a group only when no other member, placeholders included, is left. An owner with only placeholders who deletes their account leaves a group with no signed-in member. Anyone who later joins by code can delete it (the placeholder-owner rule covers this).
- **N7.** Deleting the same group twice gives 403 "You are not in this group", the same as a non-member. That is fine. `trips.created_by` keeps pointing at a member who left, which nothing reads for permissions.
- **N8, deploy order.** The deploy order in STATUS.md matters: once the new API is live without 016, every `save_item` fails (500), not just seated kinds, because the insert always names `party_size`. 016 (was 014) must go first, as written.
- **N9.** Restaurant `reservations.party_size` and a warning on the map's hut card are not done. The builder says so, and the Lead's brief for D3 lists plan items only.

## 3. D2 break attempts (local harness, then rows checked in Postgres)

| Attempt | Result |
|---|---|
| Owner with `confirm` = "delete", "DELETE ", true, null, ["DELETE"], or missing | 400 "Confirm first" |
| Non-owner members (claimed placeholder, new joiner) | 403 "Only the group's owner can delete it. You can leave it instead." |
| Non-member delete / leave | 403 "You are not in this group" |
| Bad / missing / object / all-zero UUID | 400 "Pick a group first" / 403 |
| No sign-in | "Sign in first" |
| Delete twice | 2nd: 403 |
| C (sharing location in two groups, "going" on a lunch, added an après) leaves the seed group | Membership, going mark and location rows (latest + history) for that group gone. C's rows in the other group and C's après item stay. B's location in the seed group untouched. Leaving again: 403. |
| Owner B leaves G2 (A, C, E signed in) | A, who joined first, becomes owner. `can_delete`: A true, C/E false. B's plan items stay. |
| Sole signed-in member leaves (alone, or with only placeholders) | 409 "…Delete the group instead." |
| Placeholder-owner group: F, G sign in (F first) | F `can_delete` true; G 403. F leaves, then G true. G leave → 409. |
| G deletes the group (pins, reservation, poll, plan item by a placeholder, G sharing) | Every trip-linked table has 0 rows left and 0 orphans. The owner placeholder is deleted; a placeholder also in another group is kept, then deleted when that group goes. |
| A deletes G2 while C shares there | Rows gone. C's next `share_location` gets 403 (see M1 for what the phone does). |
| Other groups, other people, Strava | Untouched. Only the 7 tables listed in `pg_constraint` reference `trips`, all with cascade. Strava tables reference profiles only. |

App UI:
- Delete stays disabled for "delete" and "DELET" and is enabled for "DELETE" and " DELETE " (trimmed).
- The toast "<name> was deleted" appears and the view moves to the groups list.
- Leave: first tap shows "Tap again to leave <name>", the second leaves, sharing stops, and no further `share_location` is sent.
- The owner left alone in a group sees only "Delete group". A non-owner sees only "Leave group".

## 4. D1 checks

Website build (`?as=user-a` harness, and a plain static server with `sw.js` registered and controlling the page):

| Case | Shown |
|---|---|
| Up to date | "Up to date" (spinner seen) |
| 1 / 2 versions changed | "1 area updated. Reloading…" / "2 areas updated. Reloading…", then reloads |
| New area | "New area: Zermatt (Matterhorn). Reloading…" (`V4`) |
| New area plus 1 changed | "New area: Zermatt · 1 updated. Reloading…" |
| New hidden or `minApp` 99 area | "Up to date" |
| Offline (`navigator.onLine` false) or network refused | "No connection, try again" (`V5`) |
| HTTP 500, HTML instead of JSON, empty list | "Couldn't check for updates. Try again." |

Each check is one `regions/catalogue.json?t=<now>` request with `cache: 'no-store'`. With the offline worker controlling the page, two Refreshes left no `catalogue` entry in any cache, and going offline still gave "No connection". The `sw.js` diff is exactly the two added lines; root `sw.js` = `source/app/static/sw.js`, and root `index.html` = `source/app/index.html`.

iOS app (app.check's fake Capacitor and mock trip API, button pressed):
- "Up to date".
- "New area: Brand New Test Area" (card appears).
- A kept Campiglio with a new version gives "1 area updated", and the kept copy moves to the new version (`V6`).
- A not-kept Livigno change gives "Up to date".
- Servers down gives "No connection, try again", and so does `navigator.onLine` false.
- No page errors.

## 5. Remaining assumptions of six

There are no remaining code assumptions of six:
- `trip.js` default is 2 people; from a group it uses the member count.
- The only `Rider`/`Jimbo` match is the claim regex at `plan.js:232`, which caps nothing.
- Nothing caps the size of a group in the API or migrations.

The six comes only from the seed data (`db/migrations/002_seed.sql:69`). Through S1 it still shows as "group is 6+" on the live group.

## Screens (iPhone 390x844, `docs/next-update/D/verify-screens/`)

| Screen | Shows |
|---|---|
| `V1-placeholders-counted-in-seat-warning.jpg` | S1: 3 signed in, "group is 7" |
| `V2-two-signed-in-group-is-6.jpg` | S1: 2 signed in, "group is 6" |
| `V3-member-after-group-deleted-no-notice.jpg` | S3 |
| `V4-website-refresh-new-area.jpg`, `V5-website-refresh-offline.jpg`, `V6-app-refresh-1-updated.jpg` | Passes, for the record |

---

## Re-check, 2 Dec 2026 (the Lead's fixes for M1, S1, S2, S3)

I re-tested the uncommitted changes in the worktree (`db/api/index.mjs`, `source/app/plan.js`, the rebuilt `index.html`
which is identical to `source/app/index.html`, and `tests/groups`). I tried each fix the same way I found the problem.
Everything ran on the local harness and throwaway Postgres; nothing live was touched.

### Verdict

**M1 is mostly fixed but one part still fails (R-M1b), S2 and S3 pass, and S1 passes with one new should-fix (R-S1a).**

| Item | Result |
|---|---|
| M1: other phone stops uploading after a delete | **Pass** |
| M1: its queue is emptied | **Pass** |
| M1: nothing from the old group lands in a later group | **Fail (R-M1b)** |
| S3: notice for the other member | **Pass** |
| S3: no notice for the person who deleted or left | **Pass** |
| S1: `remove_placeholder` refuses everything it should | **Pass** |
| S1: an owner placeholder can be removed by the stand-in owner | **New should-fix (R-S1a)** |
| S1: chips at iPhone size | **Pass** (small target, note) |
| S2: an older app's edit keeps the number | **Pass** |

### Tests re-run

| Suite | Result |
|---|---|
| `tests/groups` | **9/9 pass** |
| `tests/live` | **7/7 pass** |
| `validate_check` | **pass** |
| `run-db-test` | **5/5 pass** |
| `app.check.mjs` | **all checks pass** |

Port 8783 was taken by another session's `python3 -m http.server`, so I ran `app.check.mjs` once from a temporary copy
with ports 8791–8793 and then deleted the copy. `mobile/www` has been rebuilt back to the website `AREA_BASE`.

### M1: other members' phones after a group is deleted

**R-M1a (pass).** Setup: B is sharing in G4 with the map open and the plan panel closed. B had 3 points queued when A
deleted G4. Result:
- B sent one `share_location`, which got 403.
- After that there were no more uploads for 100 s while B kept moving.
- `urc_share_q` was `[]`.

**R-M1b (fail, should-fix): queued points from the deleted group still reach the next group.** Steps:
1. B is sharing in G7 (the active group) and also has sharing on in the seed group.
2. B has the plan panel open. 3 points are queued (the last upload was under 60 s ago).
3. A deletes G7.
4. B's 30 s poll runs before the next upload.

What happens:
- `planLoad` moves B to the seed group.
- `syncShare` sees `want` (sharing is on in the seed group) and `share.trip !== d.trip.id`, so it calls `startShare(seed)` without emptying the queue.
- The next upload sent 14 points to the seed group. In Postgres, the seed group's `member_location_history` has **3 points recorded before the delete**, plus the points recorded between the delete and the switch.

Cause and fix: the 403 path is never reached here because the group switch comes first. The same thing already happened
on an ordinary group switch with sharing on in both groups.
- **Where:** `source/app/plan.js:159` (`syncShare`) and `plan.js:151` (`startShare`).
- **Fix:** in `syncShare`, empty the queue when starting to share for a different group than `share.trip`, or tag each queued point with its group and drop points that don't match.

### S3: telling a member their group has gone

- **The other member (B) gets the notice.** When B opens the plan after the delete, the toast reads "G4 share test isn't in your groups any more. Its owner may have deleted it." B then lands in their other group (`R1-member-notice-after-delete.jpg`).
- **The leaver gets no notice.** B used Leave group and I watched every toast through one 30 s poll. The only one was "You left G10 notice".
- **The deleter gets no notice.** A deleted the group in the app. The only toast through one poll was "G10 notice was deleted".
- **Note (no change needed):** the owner's second device, which still had the deleted group's id saved, shows "Your group isn't in your groups any more. Its owner may have deleted it." It says "Your group" because that device had no plan cache, and "Its owner may have deleted it" although the reader is the owner. The wording is acceptable.

### S1: removing names nobody claimed (`remove_placeholder`)

All of these were refused correctly:

| Attempt | Answer |
|---|---|
| Non-owner who claimed a name (B) | 403 "Only the group's owner can remove names" |
| New joiner (C) | 403 "Only the group's owner can remove names" |
| Non-member (D) | 403 "You are not in this group" |
| A claimed name (B, C) | 409 "That name has signed in or isn't in this group" |
| The owner removing themselves | 409 |
| A random UUID | 409 |
| Bad or missing `profile_id` | 400 "Pick a name" |
| Bad `trip_id` | 400 |
| Another group's placeholder through this group | 409 |
| The owner of G9 removing the seed group's Rider 4 through G9 | 409 |
| A member of no group G9 | 403 |
| Removing the same name twice | 2nd: 409 |

What happened when the owner removed names that are referenced elsewhere:
- **Rider 3** was going on the seed lunch, had created an après item in the seed group, and was also a member of G9 with a going mark there. After removal:
  - Rider 3's seed membership and seed going mark are gone.
  - The après item stays.
  - Rider 3's G9 membership and G9 going mark are untouched.
  - The profile is kept, because it is still referenced.
- **Rider 4** had no other references, so the profile was deleted.
- The seat warning updates. Before removal it said "⚠ Booked for 4, group is 5". After removing Rider 5 it said "Booked for 4" with no warning (`R4-after-remove-warning-gone.jpg`).

**R-S1a (new, should-fix): the stand-in owner can remove the owner's own unclaimed name.** Steps:
1. A group's owner is an unclaimed placeholder (on the live data this would be "Jimbo", if James hasn't claimed it yet).
2. F, the first person to sign in, gets owner rights through the placeholder-owner rule.
3. F removes the owner placeholder: `remove_placeholder` answers 200.

Result: the group has no owner row at all, and the real owner can no longer claim his name or his ownership. G, who
joined later, was correctly refused (403).
- **Where:** `db/api/index.mjs:427` (`remove_placeholder`).
- **Fix:** refuse `role = 'owner'` placeholders, or hide that chip. If Jimbo is already claimed on Neon this only affects other pre-sign-in groups (there are none today), and it becomes a note.

**Chips at iPhone size (390x844):**
- For the owner, the grey names are buttons and the hint "Grey names haven't signed in yet. Tap one to take it off the group if that person isn't coming." shows (`R2-owner-placeholder-chips.jpg`).
- The first tap turns the chip red with "Remove Rider 5?" (`R3-owner-chip-remove-confirm.jpg`). Left alone, it goes back after 4 s. A second tap shows the toast "Rider 5 is off the group".
- Members see plain names and no hint (`R5-member-sees-plain-names.jpg`).
- **Note:** a chip is about 62x26 CSS px, which is under the usual 44 pt touch target. The two-tap step makes a mis-tap harmless.

### S2: an older app's edit keeps the "booked for" number

- An edit with no `party_size` key keeps 5.
- `null` clears it, and so does `""`.
- `6` sets it.
- 0 on an update gives 400.
- A new item with no key is saved without a number.
- The current app moving an item to `ski_route` (it sends the key) clears it.
- **Note:** an old app changing a lunch to "meetup" keeps the stored 6 on that meetup row. It doesn't show, and comes back if the item is turned back into a lunch. This is harmless.

### Screens added (`verify-screens/`)

- `R1-member-notice-after-delete.jpg`
- `R2-owner-placeholder-chips.jpg`
- `R3-owner-chip-remove-confirm.jpg`
- `R4-after-remove-warning-gone.jpg`
- `R5-member-sees-plain-names.jpg`

## Lead: fixes after the re-check (2 Dec 2026)
- **R-M1b fixed:** every queued location point now carries the group it was recorded for (`trip`). `flushShare` drops points for any other group before uploading, so a switch, a delete or a leave can't move points into another group's history. Points queued by an older app (no tag) still upload as before. The server ignores the extra field.
- **R-S1a fixed:** `remove_placeholder` refuses the owner's row (409). A stand-in owner can't remove the real owner's unclaimed name. Test added in `tests/groups` (9/9 pass).
- **Notes accepted for now (not fixed):**
  - small chip tap targets: the two-tap confirm makes a mis-tap harmless;
  - the owner's second device sees the generic "deleted" notice;
  - an old-app kind change keeps a hidden party_size: it's never shown on non-seated kinds.
