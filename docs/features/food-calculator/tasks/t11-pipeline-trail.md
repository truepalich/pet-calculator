---
id: T11
title: "Record the food-calculator pipeline artefact trail with every skipped stage's reason"
layer: "docs"
deps: []
blocks: []
acs: ["AC-14"]
files_hint: ["docs/features/food-calculator/pipeline-trail.md"]
owner: "Stanislav Tytarenko"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T11 — Record the food-calculator pipeline artefact trail with every skipped stage's reason

## Place in the sequence

- **Blocked by:** — · **Blocks:** — · **Wave:** 1 (independent of code; `review` and `ship` fill their own rows later).
- **Lane:** own lane (`docs/features/food-calculator/pipeline-trail.md` only).

## Why (user story)

> **As a** Workshop participant
> **I want** each pipeline stage for this feature to leave an artefact, or a recorded reason why it was skipped
> **So that** I can follow the whole spec-driven loop from idea to merged PR
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

This task writes the one index a participant walks: stage → artefact link, or stage → skip reason.

## Inlined context

> No persist note in any flow, so no new entity, column or index → `data-model` has nothing to model (skip with the reason "no stored data").
>
> — `sad.md §6, Flags, verbatim` · full text: [sad.md](../sad.md)

> there is no `docs/features/food-calculator/ux-flows.md`. The owner decided on 2026-12-05 to derive the screen inventory from spec §4 and sad.md §4 […] and not to run `ux-flows`. […] there is no API, network or contract (no `contracts/`, sad.md §3 "External runtime services: none")
>
> — `screens.md §Source + SCR-01 error state, abridged` · full text: [screens.md](../screens.md)

> Route `quick` (`.route`), size `S` (`.size`). Stages: specify → clarify → glossary → ux-flows → design → sequences → data-model → api → screens → tasks → plan-tests → implement → review → ship.
>
> — `.route` + `.size` + `sdd size-matrix, Routes, abridged`

**Fallback:** `git log --oneline -- docs/features/food-calculator` shows which stages committed what. Do not guess a stage's status.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-14 — happy path

> **Given** a Workshop participant opens this feature's folder after its pull request is merged
> **When** the Workshop participant walks the pipeline stages from specify to ship
> **Then** each stage has either its artefact or a recorded reason why it was skipped (for example "data-model skipped: no stored data")
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Table with one row per stage (specify … ship): artefact link (`spec.md`, `CONTEXT.md`, `sad.md`, `adr/`, `screens.md`, `tasks/` + `tasks.json`, …) or "skipped: <reason>", plus the commit SHA from `git log` — `docs/features/food-calculator/pipeline-trail.md`
- [ ] Skip rows: ux-flows (owner decision 2026-12-05, single screen), data-model ("no stored data"), api ("no external interface"); plan-tests per its actual outcome (inline `## Test plan` in spec.md, or skipped because every task DoD names its test)
- [ ] Rows for implement / review / ship marked "pending — filled by `<stage>`"

## Edge cases

| Case | Behaviour |
|---|---|
| A stage ran but produced no new file (e.g. clarify edited spec.md) | Row links the commit that changed the existing artefact |
| Stage not yet run | "pending — filled by `<stage>`", never left blank |

## Definition of Done

- [ ] `pipeline-trail.md` exists with a row for every stage from specify to ship, none blank
- [ ] Every link in it resolves to a file in the repo
- [ ] `pnpm format:check` clean
