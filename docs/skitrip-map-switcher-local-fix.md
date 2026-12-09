# Map switcher (local copy): bring local main up to live main

Read the repo `README.md` (live version, after step 3) first. This file plans one small local fix.
Plan written 3 Dec 2026, from local `main` @ `ff79c91` and `origin/main` @ `6034614`.
Size: S — one git catch-up plus re-applying one small guard, all on this computer.

> **Start here**
> - Goal: the local site at http://localhost:8765 switches ski areas like the live site does.
> - First 3 moves: back up the two untracked docs, set the unsaved edits aside, fast-forward `main`.
> - Done when: in the local site, Map › All ski areas → Livigno reloads with `?region=livigno` and shows the Livigno map (same for all five areas).
> - Start this session on: Sonnet, medium effort (careful git steps, nothing hard to design).
> - Wait for first: nothing.
> - Sessions: 1 work session, checked at the end by one fresh agent.
> - Live changes: none. No push, no PR, no deploy. Anything that should go live goes on the go-live list for the owner.

---

## 1. What the owner asked for
> "without doing anything - just understand why the map switcher isnt working, take control and try do it yourself."
> then: "no handover a plan - its not in depth (so a short one) to do the fix another time."

**What was found (3 Dec 2026):** at http://localhost:8765, picking Livigno closes the list, zooms out and shows "You're on the Livigno map", but Campiglio stays loaded. No console errors.

**Cause:** local `main` is **128 commits behind** `origin/main` (it stops at PR #14). Its `renderAreas()` (`index.html:1546–1551`) is the old placeholder: every card's click handler ignores `data-area`, just runs `closePlan()`, zooms the camera out and shows a message. The list itself comes from the live server, so all five areas appear even though the page can't load them. Live main has the real picker: switching reloads the page with `?region=<slug>` (README, "Ski areas").

Side effect of the same old code: every card is marked `card on`, so the area names show white-on-light and are almost invisible. The catch-up fixes this too.

**Scope.** In: update local `main`, keep the owner's local work, prove switching works. Out (ask first): any code change to the picker, any push or PR.

## 3. Current state (checked 3 Dec 2026)
- Local `main` is 0 ahead and 128 behind `origin/main`, so a plain fast-forward works once the working folder is clean.
- **Unsaved local edits** (what blocks the fast-forward):

| File | Local change | On live main? | What to do |
|---|---|---|---|
| `source/app/nav.js`, `index.html`, `source/app/index.html` | `navigator.webdriver` guard in `navSpeak()` and `navUnlockVoice()`, so test browsers never speak directions aloud | **No** (live `navSpeak` is at `source/app/nav.js:105`, `navUnlockVoice` at `:199`) | Set aside, then re-apply to live code (step 5). Standing rule: keep this guard everywhere. |
| `.gitignore` | `source/reference/*/` | Yes, already there | Drop the local copy. |
| `.claude/launch.json` | Extra preview configs for the worktrees | Live hasn't changed this file | Leave it as is; the fast-forward keeps it. |

- **Untracked files that live main also has, with different content:** `docs/NEXT_PHASE_FIVE_AREAS.md`, `docs/campiglio-hardcoding.md`. Git will refuse to fast-forward over them. Back them up first; don't delete them.
- No stashes. About 27 worktrees exist under `.worktrees/` on their own branches. None of them is touched by this fix.

## 7. Rules
- Nothing goes live: no `git push`, no PR, no merge on GitHub, no deploy, no production database changes.
- Never delete the owner's files. Back up before anything is overwritten.
- Test browsers must never speak: keep the `navigator.webdriver` guard in `nav.js` and in the built page.
- Rebuild the page only with `python3 source/pipeline/publish.py` (live README, "Rebuild the page").
- Updates to the owner: short and plain, one screenshot of the switched map.

## 8. Definition of done
- [ ] `git log -1 main` shows `6034614` or newer, and `git status` shows no lost files.
- [ ] Both untracked docs are backed up, with a note to the owner on which version is newer.
- [ ] At http://localhost:8765 (preview config `map`), every area in Map › All ski areas switches: the URL becomes `?region=<slug>` and that area's map loads. The areas are Campiglio Dolomiti, Les 3 Vallées, Livigno, Ski Arlberg and Tignes–Val d'Isère.
- [ ] The area names on the cards are readable, and only the current area says "Open" (the others say "Switch").
- [ ] `grep -c webdriver source/app/nav.js index.html` gives at least 2 per file. The guard is committed on local branch `local/silent-test-browsers` only, not pushed.
- [ ] No console errors on load or on switching.

## 9. First moves
1. Check that nothing has changed since this plan: `git fetch`, then confirm `main` is still `ff79c91`. If it's newer, stop and re-check section 3.
2. Back up the untracked docs to `~/skitrip-backup/2026-12-03/docs/` (copy, then remove from the repo folder).
3. Set aside the blocking edits: `git stash push -m "webdriver guard + gitignore" -- index.html source/app/index.html source/app/nav.js .gitignore`. Then run `git pull --ff-only origin main`.
4. Compare the backed-up docs with the new ones (`diff`). Tell the owner which is newer. Don't merge the docs yourself.
5. Re-apply the guard by hand on a new branch `local/silent-test-browsers`: in `source/app/nav.js`, add `||navigator.webdriver` to the `navSpeak` early return, and `&&!navigator.webdriver` to the `navUnlockVoice` condition. Run `python3 source/pipeline/publish.py`, commit, and don't push. Then switch back to `main`. Add "merge silent-test-browsers guard" to the go-live list. Drop the stash only once the guard is confirmed in the built `index.html`.
6. Start preview `map`, try all five areas, take one screenshot. Then run the check below.

## 10. Agents
Do it yourself (Sonnet, medium). Then start one fresh agent (Sonnet, low) that didn't do the work. It opens http://localhost:8765, switches through all five areas, checks the section 8 list and reports pass or fail per item. Pass `model` and `effort` when starting it.

## 11. Handback
Write `skitrip-map-switcher-local-fix-handback.md` next to this file. Include: the commit `main` is now on, where the docs backup is and which version is newer, the `local/silent-test-browsers` commit, the verifier's results, the go-live list, and anything that differed from section 3.
