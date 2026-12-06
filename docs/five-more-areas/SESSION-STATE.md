# Five more areas: session state

Plan: `docs/five-more-areas/ski-app-five-more-areas.md`. Research brief for E1–E6: `docs/five-more-areas/RESEARCH_BRIEF.md`.

## Current session
**Session 1** (Lead: Opus, high effort, as the plan's section 14 says). Started 6 Dec 2026.
Goal: research started for all five areas, Scout, Phase 0, terrain test, merged into the release branch.

## Real state vs plan section 3 (checked 6 Dec 2026)
- origin/main = `a23c18d`, same as the plan.
- `local/motion-wake` = 2 commits on top of `a23c18d` (`647356e`, `7d0397f`), not pushed. As the plan expected.
- **No `CLAUDE.md` in the repo** (the plan's section 7 points to one). Standing rules taken from the plan and the earlier phase docs instead.
- Owner's main checkout is still at `ff79c91` with uncommitted edits. Left alone; work happens in `.worktrees/five-more-areas`.

## Slugs
`ischgl-samnaun`, `paradiski`, `zermatt-cervinia`, `mayrhofen`, `gudauri`.

## Branches and worktrees
| Branch | Worktree | What | State |
|---|---|---|---|
| `release/five-more-areas` | `.worktrees/five-more-areas` | everything lands here | from `a23c18d` |
| `five/pipeline` | `.worktrees/five-pipeline` | D: terrain sources | running |
| `five/foundation` | (made when C starts) | C: Phase 0 | waiting on Scout |

## Agents
| Agent | Model / effort | Area | State |
|---|---|---|---|
| B Scout | Haiku / medium | – | running |
| D Pipeline & terrain | Sonnet / high | – | running |
| E1–E6 | Sonnet / medium | ischgl-samnaun | running (batch 1) |
| E1–E6 | Sonnet / medium | paradiski, zermatt-cervinia, mayrhofen, gudauri | queued (batches of 6) |

Escalated models: none.

## Done / left / blocked
- Done: release branch, plan + research brief in `docs/five-more-areas/`.
- Left: research batches 2–5, Phase 0 (C), H regression, merge foundation + pipeline.
- Blocked: nothing.

## Decisions
- Research shapes follow `source/regions/ski-arlberg/research/` (researched in-repo, closest match), not the converted Portes du Soleil packs.
- Agents never commit in the shared release worktree; the Lead commits their files.

## Owner questions found by research (for the Check; each with a recommendation)
| # | Question | Recommendation |
|---|---|---|
| Q1 | Paradiski live status: the Lumiplay feed (same system as Les 3 Vallées) and lesarcs.com; both tourist offices' terms restrict reuse without written permission | Once a day, as Les 3 Vallées, or ask La Plagne / Les Arcs tourist offices for permission |
| Q2 | Zermatt live status: matterhornparadise.ch terms forbid public/commercial use without consent; cervinia.it (no restriction found) also lists the Zermatt lifts | Cervinia side every 10 min from cervinia.it; Zermatt lifts once a day from Zermatt's own page, or ask Zermatt Bergbahnen. Don't use the cervinia.it copy of Zermatt to get around Zermatt's terms |
| Q3 | Mayrhofen live status: the lift data comes from `/graphql`, which robots.txt disallows | No live status; timetable hours + link. Ask Mayrhofner Bergbahnen for a feed if wanted |
| Q4 | Gudauri avalanche: Avalanche Georgia (NGO, avalanche.ge) publishes a rated daily CAAMLv6 bulletin for Gudauri, "free to use", but asks to be contacted before use in a product; endpoint and region id not published | Owner emails them; until then Gudauri is "not rated", no off-piste content |
| Q5 | Mayrhofen scope: the Rastkogel/Eggalm bases (Lanersbach, Vorderlanersbach on the Tux side): add their town spots? | Yes for the lift bases only; Hintertux glacier stays out |
| Q6 | Facts only the operators can settle: Vanoise Express 2026/27 hours, Arc-en-Ciel funicular season, Samnaun winter buses, Mayrhofen per-lift hours (~50 lifts), Cervinia shuttle timetable, Gudauri lift list (15 vs 21), Zermatt e-bus fare | Leave marked unconfirmed; re-read operator pages after opening day |

## Go-live list (owner confirms once, at the Check)
- (none yet)

## Next start prompt
(written at the session switch)
