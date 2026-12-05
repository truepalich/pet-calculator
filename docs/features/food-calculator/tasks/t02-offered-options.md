---
id: T2
title: "Derive the offered options and dependent-choice clearing from the factor table"
layer: "domain"
deps: ["T1"]
blocks: ["T4", "T8"]
acs: ["AC-09", "AC-10", "AC-11"]
files_hint: ["src/features/food-calculator/domain/options.ts", "src/features/food-calculator/domain/options.test.ts"]
owner: "Stanislav Tytarenko"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T2 — Derive the offered options and dependent-choice clearing from the factor table

## Place in the sequence

- **Blocked by:** T1 — Encode the published factor table, its lookup and the reference constants · **Blocks:** T4 — Calculate the amounts behind one domain entry point, T8 — Build the FoodCalculator form · **Wave:** 2 (needs `FACTOR_TABLE`; runs in parallel with T3).
- **Lane:** own lane.

## Why (user story)

> **As a** Pet owner
> **I want** to be offered only the options that apply to my pet's species and life stage
> **So that** I'm not asked about neutered status or activity for a young pet, and I'm not offered an activity level that doesn't apply to my pet's species
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task computes, purely from the factor table, what the form offers for the current species and life stage and which dependent choices must be cleared.

## Inlined context

> Pure functions derive the factor lookup, the options offered for the current species and life stage, and the clearing of dependent choices that are no longer offered. The UI renders only what the domain returns. […] It is the only option in which AC-11 holds by construction, because the UI cannot render a choice the table does not contain, and the dependent-choice rules (AC-09, AC-10) are covered by domain unit tests rather than only by component tests.
>
> — `adr/0001, Considered options §1 + Decision outcome, abridged` · full text: [adr/0001](../adr/0001-derive-offered-options-and-factor-from-one-domain-table.md)

> **Choices start empty:** species, life stage, neutered status, activity level and food type have no preselected value when the page opens.
> **Dependent choices:** when species or life stage changes, every dependent choice (life stage, neutered status, activity level) that is still offered keeps its value; a choice that is no longer offered is cleared and must be chosen again.
>
> — `spec.md §5, Choices start empty + Dependent choices, verbatim` · full text: [spec.md](../spec.md)

> ask for the offered options and normalised choices for the new species and life stage → derive the options from the factor table only (AC-11) → offered options, whether the life stage is a young pet, kept and cleared dependent choices
>
> — `sad.md §6, «Change an input» steps 3–5, abridged` · full text: [sad.md](../sad.md)

> Fields appear progressively. A field is rendered only once the domain offers it (feature ADR-0001). Life stage appears after a species is chosen. Neutered status and activity level appear after an adult life stage is chosen.
>
> — `screens.md §Source, Dependent-field visibility, abridged` · full text: [screens.md](../screens.md)

> **Hard rule:** `domain/` is pure — no React, no DOM, no I/O. A combination absent from the table is never offered to the pet owner.
>
> — `CLAUDE.md §Rules, Layering` + `CONTEXT.md §Invariants, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 — domain invariant

> **Given** a Pet owner has selected dog and life stage under 4 months, entered an ideal weight of 5 kg and chosen dry food
> **When** the Pet owner fills in the calculator
> **Then** the calculator does not ask for neutered status or activity level ("a young pet's energy factor depends on life stage only"), and after the Pet owner asks it to calculate, the daily food amount shown is 185 grams (derivation, not displayed: RER 234.1 kcal × 3.0 = 702.2 kcal ÷ 380 kcal per 100 g)
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

This task owns "does not ask for neutered status or activity level"; the 185 g calculation → T4.

### AC-10 — domain invariant

> **Given** a Pet owner has selected cat with life stage adult
> **When** the Pet owner chooses an activity level
> **Then** only low and normal are offered ("high activity applies to dogs only"); if the Pet owner had chosen high for a dog and then switches to cat, the activity choice is cleared and the Pet owner is asked to choose again, while low or normal is kept; likewise a dog's "4 to under 12 months" life stage is cleared on a switch to cat, while "adult (12 months or older)" is kept (the dependent-choices rule above)
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — domain invariant

> **Given** a Workshop participant compares the calculator with the published factor table above
> **When** the Workshop participant tries every combination of species, life stage, neutered status and activity level that the calculator offers
> **Then** each combination produces exactly one energy factor, equal to the table's value; no combination outside the table is offered; and the page names the source of the factors (AAHA 2021 and Pet Nutrition Alliance) next to the disclaimer, visible whether or not a result is shown
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

This task owns "no combination outside the table is offered".

## Checklist

- [ ] `offeredOptions({ species?, lifeStage? })` → `{ lifeStages, neuteredStatuses, activityLevels, foodTypes, youngPet }`, life stage / neutered / activity lists derived from `FACTOR_TABLE` (no hard-coded per-species lists), food types from T1's density constants; empty lists when the parent choice is missing — `src/features/food-calculator/domain/options.ts`
- [ ] `normaliseChoices(choices)` → same choices with every no-longer-offered dependent value cleared, offered values kept — same file
- [ ] Unit tests: species unset → no life stages; dog → 3 life stages, cat → 2; young life stage → no neutered/activity, `youngPet: true`; adult dog → low/normal/high, adult cat → low/normal — `options.test.ts`
- [ ] Unit tests for clearing: dog high → cat clears activity; dog low/normal → cat keeps it; dog "4 to under 12 months" → cat clears life stage; adult → adult keeps it; adult → young clears neutered + activity
- [ ] Exhaustive test: every combination reachable through `offeredOptions` resolves to exactly one factor via T1's lookup, and the count of reachable combinations covers all 10 rows

## Edge cases

| Case | Behaviour |
|---|---|
| Page opens, nothing chosen | Only species and food type are offered; nothing preselected |
| Switch dog → cat with "under 4 months" | Life stage cleared (cat has only kitten / adult) |
| Switch adult → young life stage | Neutered status and activity level cleared and no longer offered |
| Switch cat → dog with adult, low | All kept (still offered) |

## Definition of Done

- [ ] `options.test.ts` passes, including the exhaustive "every offered combination → exactly one table factor" test
- [ ] No option list is hard-coded outside `FACTOR_TABLE`
- [ ] `domain/` stays pure (no React / DOM / `ui/` imports)
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
