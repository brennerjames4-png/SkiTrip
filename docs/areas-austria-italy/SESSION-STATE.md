# Austria–Italy areas: session state

Plan: `docs/areas-austria-italy/ski-app-areas-austria-italy.md`. Research brief for E1–E6: `docs/areas-austria-italy/RESEARCH_BRIEF.md`.
Sister plan (same Mac, same time): `docs/areas-west/` in `.worktrees/areas-west`, branches `release/areas-west`, `west/shared`. Never touch them.

## Current session
**Session 1 started 7 Dec 2026** (Lead: Opus 5.5, high effort, as section 14). Goal: research all five; Scout; Phase 0 (`at-05`, Cortina bulletin); terrain test.

## Real state vs plan section 3 (checked 7 Dec 2026)
- **origin/main moved to `8cfa4d4`** ("Merge pull request #28 from release/five-more-areas"): main now holds the whole five-more-areas run (`1052435`, Release 2.1 build 4, motion-wake merged). So, per section 3/9, this plan branches from **main**, not from `release/five-more-areas`.
- `release/areas-austria-italy` created from `origin/main` `8cfa4d4` in `.worktrees/areas-austria-italy`.
- Sister plan: no `release/areas-west` branch yet when this session started.
- Owner's main checkout still at `ff79c91` with uncommitted edits: left alone.
- The Python venv from five-more-areas still exists: `/private/tmp/claude-501/s/344744753937/scratchpad/venv313/bin/python` (read-only use).
- Lead note: `source/regions/sella-ronda/research/` has Open Data Hub (South Tyrol) Dolomiti Superski lift/slope samples: a possible open live source for Cortina (E5 checks its coverage and licence).

## Slugs
`obertauern`, `kitzbuehel`, `soelden`, `zell-am-see-kaprun`, `cortina-dampezzo`.

## Branches and worktrees
| Branch | Worktree | What | State |
|---|---|---|---|
| `release/areas-austria-italy` | `.worktrees/areas-austria-italy` | everything lands here | from `8cfa4d4`; local only |

## Agents
| Agent | Model / effort | State |
|---|---|---|

Escalated models: none.

## Done / left / blocked
- Done: worktree, plan copy, research brief.
- Left: all of Session 1.
- Blocked: nothing.

## Decisions (Lead, Session 1)
- Base on main `8cfa4d4` (contains five-more-areas).
- Research shapes follow `source/regions/mayrhofen/research/` (newest Austrian).
- Agents never commit in the release worktree; the Lead commits their files.

## Requests for files the sister plan owns
(none yet)

## Owner questions (for the joint Check; each with a recommendation)
(none yet)

## Go-live list (owner confirms once, at the joint Check)
(none yet)

## Next start prompt
(written at the session switch)
