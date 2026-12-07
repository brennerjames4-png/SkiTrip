# West areas: session state

Plan: `docs/areas-west/ski-app-areas-france-switzerland-andorra-bulgaria.md`. Research brief for E1–E6: `docs/areas-west/RESEARCH_BRIEF.md`.

## Current session
**Session 1 started 7 Dec 2026** (Lead: Opus 5.5, as plan section 14). Research all five, Scout, Phase 0, terrain test.

## Real state vs plan section 3 (checked 7 Dec 2026)
- **origin/main moved:** now `8cfa4d4` = merge of PR #28 (`release/five-more-areas` at `1052435`). The owner already took the five-more-areas work into main (12:01 on 7 Dec). So `release/areas-west` is branched from **origin/main `8cfa4d4`** (plan section 9 step 1), not from the release branch. The joint Check rebases on main only if main moves again.
- The sister plan's `release/areas-austria-italy` is also at `8cfa4d4` (worktree `.worktrees/areas-austria-italy`). Not touched.
- Owner's main checkout is still at `ff79c91` with uncommitted edits: left alone.
- Python venv from the last run still exists (read-only use): `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python`.

## Slugs
`grandvalira`, `alpe-dhuez`, `verbier-4-vallees`, `chamonix`, `bansko`.

## Branches and worktrees
| Branch | Worktree | What | State |
|---|---|---|---|
| `release/areas-west` | `.worktrees/areas-west` | everything lands here | from `8cfa4d4` |

## Agents
| Agent | Model / effort | State |
|---|---|---|

Escalated models: none.

## Done / left / blocked
- Done: –
- Left: Session 1.
- Blocked: nothing.

## Decisions (Lead, Session 1)
- Researchers make **no Overpass calls** this run (two plans share the Mac; Overpass refused bursts last time). Builders match OSM, one caller at a time.
- Agents never commit in the release worktree; the Lead commits their files.

## Requests for files the sister plan owns
- none yet

## Owner questions (for the joint Check; each with a recommendation)
- none yet

## Go-live list (owner confirms once, at the joint Check)
- none yet

## Next start prompt
(written at the end of Session 1)
