---
status: Accepted
owner: "Stanislav Tytarenko"
reviewers: ["Tech Lead"]
updated_at: "2026-12-05"
feature_size: "S"
ticket: "none (workshop, no tracker)"
---

# 0001 — Derive the offered options and the energy factor from one domain table

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Stanislav Tytarenko (Tech Lead), with Claude during the design pass

## Context

The calculator multiplies RER by exactly one energy factor taken from the published factor table (spec §5: 10 rows by species, life stage, neutered status and activity level). The same table also decides what the Pet owner is asked: a young pet is not asked for neutered status or activity level (AC-09), a cat is never offered high activity (AC-10), a choice that is no longer offered after a species or life-stage change is cleared (spec §5, dependent choices), and no combination outside the table may be offered at all (AC-11). Something has to own both the factor lookup and these "what is offered" rules, and the split between `domain/` and `ui/` (repo ADR-0002) makes this the main contract between the two layers. Later calculators will copy whatever shape this first feature picks (SAD §4).

## Decision drivers

- AC-11: every offered combination yields exactly one factor equal to the table, and no combination outside the table is offered.
- SAD §1 quality goal 1 / spec §6 calculation accuracy: 10 of 10 factor-table rows reproduced exactly, verified by unit tests in CI.
- Repo ADR-0002 and CLAUDE.md: `domain/` is pure (no React, DOM or I/O) and is unit-tested without React; `ui/` calls `domain/`. Rules placed in the domain get fast unit tests, rules placed in `ui/` only component tests.
- Spec §1 traceability: each row's source (AAHA or PNA) must stay visible next to its value.

## Considered options

1. **One factor table in the domain drives both the lookup and the offered options.** A flat array of the 10 rows (with each row's source) lives in `domain/`. Pure functions derive the factor lookup, the options offered for the current species and life stage, and the clearing of dependent choices that are no longer offered. The UI renders only what the domain returns.
2. **Factor lookup in the domain as code, offered options in the UI.** The domain exposes `energyFactor(...)` as `switch`/`if` branches; the React component holds its own option lists and visibility rules per species and life stage.
3. **Factor table in the domain, visibility and clearing rules in the UI.** The table is data in the domain and is used for the lookup; the component reads the same table to decide which fields to show and what to clear.

## Decision outcome

**Chosen:** Option 1. It is the only option in which AC-11 holds by construction, because the UI cannot render a choice the table does not contain, and the dependent-choice rules (AC-09, AC-10) are covered by domain unit tests rather than only by component tests. Option 2 keeps the rules in two places (the `switch` in the domain and the conditions in the component), so they can silently diverge and AC-11 depends on keeping both in step. Option 3 keeps one source of factors, but the AC-09 and AC-10 rules can then be checked only through slower component tests, and AC-11 again depends on the component reading the table correctly rather than holding by construction.

## Consequences

**Positive**
- A table-driven unit test can iterate over the 10 rows directly (spec §6: 10 of 10 rows reproduced exactly; spec §7 KPI).
- Adding or correcting a factor means editing one row in one place; the offered options follow automatically.
- The UI stays thin: it renders `offeredOptions(...)` and never encodes species or life-stage rules.

**Negative**
- The domain is a little more elaborate than a single `switch`: it needs an offered-options function and a dependent-choice normalisation function in addition to the lookup.
- The table must stay flat (one row = one complete combination). Factors that multiply together would need a different structure, and the glossary explicitly forbids that ("factors are never invented or multiplied together").

**Neutral**
- Switching to option 2 or 3 later is a refactor inside one feature folder (hours, not days); the shape mainly matters as the precedent later calculators copy.

## Links

- Spec: [spec.md](../spec.md) §5 (published factor table, dependent choices), AC-09, AC-10, AC-11
- SAD: [sad.md](../sad.md) §4
- Related ADR: [0002-parse-raw-weight-text-in-the-domain](./0002-parse-raw-weight-text-in-the-domain.md); repo [ADR-0002](../../../adr/0002-feature-folders-pure-domain.md)
