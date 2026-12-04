# Day Planner: several plans, delete a plan, smoother flow

Read the repo's `README.md` and `docs/next-update/C/STATUS.md` (how the Day Planner works) first. This file plans the first
follow-up to the released Day Planner.
Plan written 4 Dec 2026, from `brennerjames4-png/SkiTrip` `main` @ `1e495cd` (PR #24). The Day Planner went live in PR #23.
Size: **M**. It's one workstream (`source/app/dayplan_ui.js` + its storage, with small touches in `plan.js`) and takes about a day.

> **Start here**
> - Goal: riders can keep several day plans, delete any of them, and plan or change a plan with fewer taps.
> - First 3 moves: pull and confirm `main` is at `1e495cd` or later; check the profile-menu session's branch (section 3); read `dayplan_ui.js` end to end.
> - Done when: section 8 is all ticked on the website at iPhone size, with screenshots, and the checks pass.
> - Start this session on: **Opus, medium**. The work is mostly UX and design judgement on a small, well-tested area (full model plan: section 14).
> - Wait for first: nothing. Build alongside the profile-menu session, but keep out of the files and areas it owns (section 3).
> - Sessions: 1 work session + a final check at its end.
> - Live changes (PR merge = website, iPhone install): never during the work. Put them on the go-live list; the owner confirms once at the end.

---

## 1. What the owner asked for
> "in another session - the plan my day is great, but it is impossible to delete and to do multiple plans currently"
> "and just imporve the flow of it"

### Scope (settled)
| # | Owner's words | Exactly what to build |
|---|---|---|
| 1 | "impossible to delete" | Every kept plan has a **Delete plan** action (one confirm tap). If the plan was saved to the group, deleting it from the phone also offers "Remove it from the group plan too" (deletes its own `ski_route` + `lunch` items via the API's `delete_item`; never touches other people's items). |
| 2 | "do multiple plans" | The phone keeps **several plans per area** (e.g. today's Classic, tomorrow's Big day, an alternative for the same day). Opening the planner shows **My plans**: a list with day, type, level and start → finish, plus **New plan**. Tap a plan to open it; Start day and Save work per plan. A plan expires the day after its date, as today. |
| 3 | "improve the flow" | (a) **Change answers** opens a one-screen summary of the 10 answers; tap one to change just that, then "Make my plan". No more walking all 10 screens again. (b) A new plan starts from the last answers, with "Plan with these answers" one tap away. (c) **New plan** never silently wipes the current plan: the current plan stays in My plans. (d) Keep: one question per screen for first-timers, Back, progress, "Plan now", under 30 s. |

- **Choices made by me, with the reason:**
  - Saving the same plan twice now **replaces** that plan's own group items (it remembers their ids) instead of adding duplicates. This answers the handback's Day Planner question 6 in the obvious direction; the owner can overturn it.
  - Cap: 10 kept plans per area, oldest dropped first. That's enough for a trip week, and localStorage stays small.
  - Existing single kept plans (`urc_dp_last:<slug>`) move into the new list once, so nobody loses today's plan.
- **Out for now (ask before adding):** editing single steps inside a plan, sharing a plan to the group as one item, server-side storage of plans, any change to how plans are computed (`dayplan.js`), the gear/level questions and the "Plan my day" entry points (the profile session owns those).

## 2. What "done" means for each piece
**Delete**
- [ ] Delete on the plan view and on each row in My plans. One confirm tap ("Tap again to delete"), the same pattern as `plan.js` `pDel`.
- [ ] Deleting the plan that is running stops Start day first (`stopDay`) and clears its map drawing.
- [ ] A saved plan offers "Remove from the group plan too". This calls `delete_item` for that plan's own item ids only, and reports if offline / not a member. It never deletes other items.
**Multiple plans**
- [ ] My plans list per area: day ("Today", "Tomorrow", "Sat 10 Jan"), type, level, start → finish time, a "Saved to group" badge, and the running plan marked.
- [ ] New plan, open, Start day, Save, Delete all work per plan. Reload keeps the list. Offline works.
- [ ] Expired plans (day passed) drop out; 10-plan cap; old `urc_dp_last` migrated once.
- [ ] Advanced Plus off-piste rules still hold per plan (`offCheck` / `offGate` re-checks each kept plan when it is shown; nothing weakens the existing gates).
**Flow**
- [ ] Change answers = summary screen; tap one answer → that one question → back to the summary → "Make my plan".
- [ ] A new plan pre-fills the last answers; "Plan with these answers" is one tap from opening the planner.
- [ ] First-time riders still get one question per screen with defaults. Back, progress and Plan now still work.
- [ ] Saving twice replaces that plan's items (no duplicates in the group plan).

## 3. Current state (checked, not remembered)
- `source/app/dayplan_ui.js` (378 lines): screens, plan view, map drawing, Start day, Save. `dayplan.js` (core, pure) and `dayplan_page.js` (`window.__dayplan`, `offGate`): **don't change the core**.
- Storage today: `urc_dp_ans:<slug>` (last answers) and `urc_dp_last:<slug>` (**one** plan, kept until its day passes; `restore()` around line 201).
- Built-in assumptions to change:
  | Where | What | Should become |
  |---|---|---|
  | `dayplan_ui.js:11` `DPK_LAST` | one kept plan per area | a list (e.g. `urc_dp_plans:<slug>`, each `{id, date, q, plan, saved:{ids}}`), plus a one-time migration from `urc_dp_last` |
  | `dayplan_ui.js:255` `dpNew` | wipes `DP.plan` and `urc_dp_last` | adds a new plan and keeps the old one in the list |
  | `dayplan_ui.js:254` `dpEdit` | `DP.step=0`, all 10 screens again | answers summary screen |
  | `dayplan_ui.js:244` plan bar | Start day · Save · Change answers · New plan | + Delete, + "My plans" |
  | `dayplan_ui.js:368–377` `saveToGroup` | always adds items | remembers the item ids; re-save replaces them (`delete_item` then `save_item`) |
- Tests: `tests/dayplan/dayplan.test.mjs`, `areas.test.mjs` (core), `tests/dayplan/ui.check.mjs` (55 browser checks on the local group harness `tests/groups/dev-api.sh`, sign-in faked with `?as=user-a`). Extend `ui.check.mjs` for every new behaviour.
- In flight elsewhere:
  | Where | What | Same files? | Decision |
  |---|---|---|---|
  | Session "Profile menu, search-only chips, gear preselected" (branch from `main`, own worktree; local, not pushed yet) | moves "Plan my day" out of the chip row into a new profile sheet; preselects ski/board (and level) on the planner's gear screen | `dayplan_ui.js` (gear screen `q03`, entry points), `ui.js`, `ui.css`, `template.html` | **Go ahead in parallel.** Don't touch the gear/level screens or the planner's entry points. Before opening the PR, fetch `main`. If the profile work has landed, rebase onto it and fix any conflicts yourself (the Lead). If it hasn't, say so in the handback and keep the PR rebased later. |

## 4–6, 12, 13
n/a. No foundation phase (the core `dayplan.js` stays as it is), no outside research or services needed, one work session.

## 7. Rules
- Follow the repo's `CLAUDE.md` if present, and these standing owner rules:
  - Nothing goes live (merge to `main` = GitHub Pages, iPhone install, Neon, trip API) without the owner's go-ahead.
  - Keep the `navigator.webdriver` guard in `nav.js` `navSpeak`/`navUnlockVoice`. Test browsers must never speak. Never stub `navigator.webdriver`.
  - Never commit `node_modules` links. To run the tests, symlink them from `/Users/jamesbrenner/building/skitrip planner/.worktrees/season-fade/tests/areas/node_modules` (`tests/areas`, `tests/groups`).
  - Ports 8765, 8782, 8783 are often held by other sessions: `chip.check.mjs` takes `CHIP_ROUTE=1`; `app.check.mjs` takes `AREA_PORT`/`WEB_PORT`; `ui.check.mjs` takes `DEV_PORT`.
- Advanced Plus safety rules never relax (PLAN `docs/next-update/PLAN.md` §7): no off-piste content unless `offGate` allows it now, for that plan's day and bulletin.
- Build the page with `python3 source/pipeline/publish.py` and commit `index.html` + `source/app/index.html` with the source.
- Git: one branch (`fix/day-planner-plans` or similar), one PR into `main`, opened only after the owner's go-ahead.
- Updates to the owner: short, plain, iPhone-size screenshots, decisions flagged.

## 8. Definition of done
- [ ] Every section 2 box is ticked on the website at 390×844, and a quick look on desktop.
- [ ] Screenshots: My plans with 3 plans; delete confirm; "remove from group too"; the answers summary; changing one answer; a re-save showing no duplicate items in the group plan.
- [ ] Checks pass: `node --test tests/dayplan/*.test.mjs`; `node tests/dayplan/ui.check.mjs` (extended, all pass); `CHIP_ROUTE=1 node tests/weather/chip.check.mjs`; `sh tests/groups/run-groups-test.sh`; `perf_verify.mjs` (24 pass + the 2 known failures "pin label shown" and "route focus").
- [ ] Fresh Verifier report `docs/day-planner-plans/VERIFY.md`: PASS.
- [ ] Handback written (section 11) and the owner asked once for the go-live list.

## 9. First moves
1. `git fetch`; confirm `main` is at `1e495cd` or later. Make your own worktree and branch from `origin/main`.
2. Check the profile-menu session's progress (`git branch -a`, `git log` of its branch, any PR) and note it.
3. Read `dayplan_ui.js` in full and `docs/next-update/C/STATUS.md` ("Plan view", "Save", "Start day").
4. Build storage + My plans + Delete first (the smallest piece that proves the new model), then the re-save fix, then the flow changes.
5. Extend `ui.check.mjs` as you go; then run the fresh Verifier.

## 10. Agents
Lead (this session) + 1 builder + 1 fresh Verifier. No Heads.

| ID | Agent | Model / effort | Runs when | Writes code |
|---|---|---|---|---|
| L | Lead | Opus, medium | throughout: designs the storage and flow, reviews, merges into its branch, writes the handback | yes (shared bits) |
| B1 | Builder | Sonnet, medium | after the Lead fixes the storage shape and screen list | yes: `dayplan_ui.js`, `ui.check.mjs` |
| V | Verifier (fresh) | Sonnet, high | when B1 and the Lead say done | no: report only |

### B1. Builder (general-purpose, 1)
- **Model / effort:** Sonnet, medium. The spec is clear and follows patterns already in the file.
- **Starts when:** the Lead has written the storage shape and the screen list into `docs/day-planner-plans/NOTES.md`.
- **Does:** sections 2/3 changes in `dayplan_ui.js` (and `plan.js` only if `delete_item` needs a helper); extends `tests/dayplan/ui.check.mjs`; rebuilds with `publish.py`; takes the section 8 screenshots.
- **May touch:** `source/app/dayplan_ui.js`, `source/app/plan.js` (helpers only), `tests/dayplan/`, `docs/day-planner-plans/`, the built `index.html` files. **Never:** `dayplan.js` core, gear/level screens, entry points, `nav.js` voice guard, anything live.
- **Reports to:** Lead. **Done when:** section 2 ticked, `ui.check.mjs` passes, and screenshots are in `docs/day-planner-plans/screens/`.

### V. Verifier (general-purpose, fresh, 1)
- **Model / effort:** Sonnet, high. It must try to break storage, deletion and the Advanced Plus gate.
- **Does:** tries reloads, offline, 11+ plans, expired plans, deleting the running plan, re-saving, deleting from group as a non-owner member, two tabs, and an Advanced Plus plan after the bulletin changes. Re-runs every check in section 8.
- **Output:** `docs/day-planner-plans/VERIFY.md` (PASS/FAIL, each finding with steps). **Reports to:** Lead.

Order: Lead designs → B1 builds → Lead reviews → V verifies → fixes → V re-checks → Lead runs all section 8 checks → handback → owner asked once.
Escalation: a card that fails its "done when" twice is rerun one step up (effort first, then model), noted in `NOTES.md`.

## 11. Handback
Write `docs/day-planner-plans/ski-app-day-planner-plans-and-flow-handback.md`:
- What was done (commits on the branch; PR link once the owner says go)
- What's left and why
- Decisions made (incl. replace-on-re-save, the 10-plan cap) and anything the owner must confirm
- The go-live list: push + PR + merge (website), then rebuild and reinstall on the iPhone (`npm run sync` in `mobile/`, `xcodebuild -allowProvisioningUpdates`, `xcrun devicectl device install app --device 00008140-00062D180A6A801C`; revert the `Package.swift` path rewrite after; then tell the owner to unplug and clear `~/Library/Developer/Xcode/iOS DeviceSupport` if it filled)

## 14. Model plan
| Session / agent | Model | Effort | Why |
|---|---|---|---|
| Work session (Lead) | Opus | medium | UX design judgement and a storage change that must not lose plans |
| B1 Builder | Sonnet | medium | clear spec, known patterns |
| V Verifier | Sonnet | high | adversarial checks on storage, deletion and the off-piste gate |
- Allowed: Opus, Sonnet, Haiku; effort low/medium/high only; never Fable, never above high.
- Pass `model` and `effort` every time an agent starts.
- First message: confirm the session is on Opus, medium; if not, say so before working.
