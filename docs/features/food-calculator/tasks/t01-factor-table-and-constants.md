---
id: T1
title: "Encode the published factor table, its lookup and the reference constants in the domain"
layer: "domain"
deps: []
blocks: ["T2", "T3", "T4"]
acs: ["AC-11"]
files_hint: ["src/features/food-calculator/domain/factorTable.ts", "src/features/food-calculator/domain/factorTable.test.ts", "src/features/food-calculator/domain/constants.ts"]
owner: "Stanislav Tytarenko"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T1 — Encode the published factor table, its lookup and the reference constants in the domain

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — Derive offered options and dependent-choice clearing, T3 — Parse and range-check the raw weight text, T4 — Calculate the amounts behind one domain entry point · **Wave:** 1 (pure data, no dependencies; everything in `domain/` builds on it).
- **Lane:** own lane (`factorTable.ts`, `constants.ts` are written only here; T2–T4 import them).

## Why (user story)

> **As a** Workshop participant
> **I want** the formula and energy factors cited from a published source, with at least one worked example matching a published figure
> **So that** I can check the calculator against an independent reference rather than against its own code
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

This task puts the 10 published factor rows (each with its source) and the reference constants into the domain, plus the one lookup that returns exactly one factor per row.

## Inlined context

> | Species | Life stage | Neutered status | Activity level | Energy factor |
> |---|---|---|---|---|
> | Dog | under 4 months | not asked | not asked | 3.0 |
> | Dog | 4 to under 12 months | not asked | not asked | 2.0 |
> | Dog | adult (12 months or older) | any | low | 1.2 |
> | Dog | adult (12 months or older) | neutered | normal | 1.6 |
> | Dog | adult (12 months or older) | intact | normal | 1.8 |
> | Dog | adult (12 months or older) | any | high | 2.0 |
> | Cat | kitten (under 12 months) | not asked | not asked | 2.5 |
> | Cat | adult (12 months or older) | any | low | 1.0 |
> | Cat | adult (12 months or older) | neutered | normal | 1.2 |
> | Cat | adult (12 months or older) | intact | normal | 1.4 |
>
> — `spec.md §5, Published factor table, verbatim` · full text: [spec.md](../spec.md)

> **Factor sources per row:** adult neutered and intact rows (dog 1.6 and 1.8, cat 1.2 and 1.4) use the Pet Nutrition Alliance point values, which fall inside AAHA's ranges. Dog adult low 1.2 is the value shared by AAHA (1.0–1.2) and PNA (1.2–1.4). Cat adult low 1.0 is given by both. Puppy 3.0 and 2.0 and kitten 2.5 are AAHA point values. Dog adult high 2.0 is the upper bound of AAHA's "light work" range (1.6–2.0); it is not a working-dog category. "any" means the neutered status is asked but does not change the factor.
>
> — `spec.md §5, Factor sources per row, verbatim` · full text: [spec.md](../spec.md)

> Daily food amount = MER ÷ calorie density of the chosen food type (dry food 380 kcal per 100 g, wet food 100 kcal per 100 g). Monthly total = unrounded daily food amount × 30. Yearly total = unrounded daily food amount × 365. Plausible ideal weight: cat 0.3–15 kg, dog 0.5–90 kg, inclusive.
>
> — `spec.md §5, Reference data, abridged` · full text: [spec.md](../spec.md)

> **Chosen:** Option 1 — One factor table in the domain drives both the lookup and the offered options. A flat array of the 10 rows (with each row's source) lives in `domain/`. […] The table must stay flat (one row = one complete combination).
>
> — `adr/0001, Decision outcome + Consequences, abridged` · full text: [adr/0001](../adr/0001-derive-offered-options-and-factor-from-one-domain-table.md)

> **Hard rule:** `domain/` is pure — no React, no DOM, no I/O, never imports `ui/`. Energy factor — NOT a free-form modifier (factors are never invented or multiplied together).
>
> — `CLAUDE.md §Rules, Layering` + `CONTEXT.md §Glossary, Energy factor, abridged`

> A factor or density is mistyped when copied from the sources, so tests check the code against itself — mitigation: the factor table keeps each row's source next to its value; the table-driven test asserts all 10 rows against spec §5.
>
> — `sad.md §11, risk row 1, abridged` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-11 — domain invariant

> **Given** a Workshop participant compares the calculator with the published factor table above
> **When** the Workshop participant tries every combination of species, life stage, neutered status and activity level that the calculator offers
> **Then** each combination produces exactly one energy factor, equal to the table's value; no combination outside the table is offered; and the page names the source of the factors (AAHA 2021 and Pet Nutrition Alliance) next to the disclaimer, visible whether or not a result is shown
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

This task owns the "exactly one factor, equal to the table" part. Offered options → T2; the page credit → T7/T9.

## Checklist

- [ ] Define the domain value types (`Species` = cat | dog, `LifeStage` with the exact spec labels, `NeuteredStatus`, `ActivityLevel`, `FoodType` = dry | wet) — `src/features/food-calculator/domain/factorTable.ts`
- [ ] Export `FACTOR_TABLE`: 10 flat rows `{ species, lifeStage, neutered: 'neutered'|'intact'|'any'|'not-asked', activity: 'low'|'normal'|'high'|'not-asked', factor, source }` — same file
- [ ] Export a pure lookup (e.g. `lookupEnergyFactor(combination)`) that returns the one matching row's factor, or `undefined` for a combination outside the table (never throws) — same file
- [ ] Export the constants: calorie density dry 380 / wet 100 kcal per 100 g, weight bounds cat 0.3–15 / dog 0.5–90 kg, 30 and 365 days, RER coefficient 70 and exponent 0.75 — `src/features/food-calculator/domain/constants.ts`
- [ ] Table-driven test: one case per spec §5 row (10 cases, expected factor hard-coded from the spec, not read from `FACTOR_TABLE`), plus "neutered/intact both resolve for `any` rows", plus "a combination outside the table returns undefined" — `factorTable.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Adult dog, low or high activity, neutered or intact | Same factor for both statuses (1.2 / 2.0) — "any" row |
| Young pet with a neutered status or activity passed | Factor depends on species + life stage only (3.0 / 2.0 / 2.5) |
| Cat + high activity, or cat + "4 to under 12 months" | No row → lookup returns `undefined`, no throw |
| Test oracle | Expected factors are literals copied from spec §5, never `FACTOR_TABLE` itself |

## Definition of Done

- [ ] `factorTable.test.ts` passes: 10 of 10 rows reproduced exactly, `any` rows and out-of-table combinations covered
- [ ] Every row in `FACTOR_TABLE` carries its source (AAHA 2021 / PNA)
- [ ] `domain/` imports nothing from React, the DOM or `ui/`
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
