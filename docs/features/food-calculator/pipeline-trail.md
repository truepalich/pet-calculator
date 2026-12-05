# Pipeline trail — food-calculator

> One row per spec-driven pipeline stage, from `specify` to `ship`: the artefact the stage left, or
> the recorded reason it was skipped (AC-14). Route `quick`, size `S` ([.route](.route),
> [.size](.size)). Commit SHAs come from `git log -- docs/features/food-calculator`.

| # | Stage | Outcome | Artefact / reason | Commit(s) |
|---|---|---|---|---|
| 1 | specify | done | [spec.md](spec.md), [CONTEXT.md](CONTEXT.md), [.size](.size) + [.route](.route), roadmap step in [docs/roadmap.md](../../roadmap.md) | `d20d75f`, `14dfc87`, `4487b21`, `2489b42` |
| 2 | clarify | done | Edited [spec.md](spec.md) in place (11 ambiguities resolved, 0 deferred) and [CONTEXT.md](CONTEXT.md) | `52866f3`, `6f8a748` |
| 3 | glossary | done (inline) | Terms recorded in [CONTEXT.md](CONTEXT.md) `## Glossary` during specify and clarify; no separate glossary run was needed | `14dfc87`, `6f8a748` |
| 4 | ux-flows | skipped | Owner decision on 2026-12-05: the feature is a single screen (sad.md §4, choice 1), so the screen inventory was derived from spec §4 and sad.md §4/§6 instead (see [screens.md](screens.md) §Source) | — |
| 5 | design | done | [sad.md](sad.md), [adr/0001](adr/0001-derive-offered-options-and-factor-from-one-domain-table.md), [adr/0002](adr/0002-parse-raw-weight-text-in-the-domain.md) | `f0c8fe5`, `49b67e5`, `b425411` |
| 6 | sequences | done | Runtime flows in [sad.md](sad.md) §6 | `349ec1e` |
| 7 | data-model | skipped | No stored data: no flow persists anything, so there is no entity, column or index to model (sad.md §6 Flags; ADR-0003 no persistence) | — |
| 8 | api | skipped | No external interface: no API, network or contract (sad.md §3 "External runtime services: none") | — |
| 9 | screens | done | [screens.md](screens.md) (SCR-01, all states) | `35757c3` |
| 10 | tasks | done | [tasks/](tasks/_epic.md) (epic, tracker, T1–T11) + [tasks.json](tasks.json) | `47dd552` |
| 11 | plan-tests | skipped | Size S on the `quick` route: no separate `test-plan.md` and no inline `## Test plan`; every task's Definition of Done names its own tests instead (see [tasks/](tasks/tracker.md)) | — |
| 12 | implement | done | Code + co-located tests in `src/features/food-calculator/` and six new `src/shared/ui/` primitives, one commit per task with `SDD-Task` trailers; all 11 tasks done in [tasks/tracker.md](tasks/tracker.md) | `06a92b9` (roadmap → building), `78f8b01`…`ffa2c0c` |
| 13 | review | pending — filled by `review` | — | — |
| 14 | ship | pending — filled by `ship` | — | — |
