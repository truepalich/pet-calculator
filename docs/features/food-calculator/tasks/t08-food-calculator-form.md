---
id: T8
title: "Build the FoodCalculator form with offered options, validation messages and input-change rules"
layer: "ui"
deps: ["T2", "T4", "T6"]
blocks: ["T9"]
acs: ["AC-03", "AC-05", "AC-05b", "AC-06", "AC-09", "AC-10"]
files_hint: ["src/features/food-calculator/ui/FoodCalculator.tsx", "src/features/food-calculator/ui/FoodCalculator.module.css", "src/features/food-calculator/ui/FoodCalculator.test.tsx", "src/features/food-calculator/ui/index.ts"]
owner: "Stanislav Tytarenko"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T8 — Build the FoodCalculator form with offered options, validation messages and input-change rules

## Place in the sequence

- **Blocked by:** T2 — offered options, T4 — calculate entry point, T6 — shared form primitives · **Blocks:** T9 — Show the result, disclaimer and source credit · **Wave:** 4 (first point where domain and shared UI meet).
- **Lane:** shares `src/features/food-calculator/ui/FoodCalculator.*` with T9 — serialized (T8 first).

## Why (user story)

> **As a** Pet owner
> **I want** to be offered only the options that apply to my pet's species and life stage
> **So that** I'm not asked about neutered status or activity for a young pet, and I'm not offered an activity level that doesn't apply to my pet's species
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task builds SCR-01's form in the states `default`, `default · young pet`, `default · adult`, `validation` and `empty` (the US-03 messages included) and keeps the result state; showing the result (and AC-08's visible clearing) is T9.

## Inlined context

> Form fields, in order: Species → Life stage → Neutered status → Activity level → Ideal weight (kg) → Food type → Calculate button. […] Choices start with no value selected (spec §5 choices start empty). Option labels are the exact spec §5 table labels. […] A field is rendered only once the domain offers it (feature ADR-0001). […] A field that is not rendered is not offered, so AC-05b never reports it as missing.
>
> — `screens.md §SCR-01 + §Source, abridged` · full text: [screens.md](../screens.md)

> | default · young pet | […] Neutered status and activity level are not rendered. The weight hint asks for the pet's current weight, not its expected adult weight. |
> | default · adult | […] Neutered status (neutered / intact) and activity level appear. A dog is offered low / normal / high; a cat only low / normal. The weight hint asks for the target weight of an overweight or underweight pet, not its current weight. |
> | validation | Calculate is pressed with at least one offered choice missing or an invalid weight. No result is shown. Every problem is shown at once, each message next to its field […] Each field with a message is marked invalid, and the message is linked to the field. |
> | empty | A result or field messages are on screen and the Pet owner changes any input. The result disappears […] Only the edited field's message disappears; other messages stay. If species or life stage changed, a dependent choice that is no longer offered is cleared and has to be chosen again […] |
>
> — `screens.md §SCR-01, states young pet / adult / validation / empty, abridged` · full text: [screens.md](../screens.md)

> **A result is always tied to the inputs it was calculated from.** The screen keeps three pieces of local state: the draft inputs, the field errors from the last calculate request, and the last result. Any input change clears the result (AC-08) and that field's message (spec §5, when field messages appear). Nothing is written to storage or sent anywhere (AC-12, repo ADR-0003).
>
> — `sad.md §4, choice 4, verbatim` · full text: [sad.md](../sad.md)

> **When field messages appear:** field messages appear only when the Pet owner asks the calculator to calculate; a field's message disappears as soon as that field is changed.
>
> — `spec.md §5, When field messages appear, verbatim` · full text: [spec.md](../spec.md)

> **Hard rule:** `ui/` calls `domain/`, never encodes species or life-stage rules (render `offeredOptions(...)` only); local `useState` only, no storage; CSS Modules + `tokens.css`; tests query by role/label, never class names.
>
> — `CLAUDE.md §Rules + §Testing` + `adr/0001, Consequences, abridged`

**Fallback:** insufficient or contradicted by the code → read [screens.md](../screens.md) · [spec.md](../spec.md) · [sad.md](../sad.md) in full. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 — happy path

> **Given** a Pet owner is filling in the calculator
> **When** the Pet owner looks at the weight field
> **Then** the field is labelled as the pet's ideal weight in kg; for an adult pet it explains that for an overweight or underweight pet the target weight should be entered, not the current weight; for a young pet (life stage under 4 months, 4 to under 12 months, or kitten) it explains that the pet's current weight should be entered, not its expected adult weight
>
> — `spec.md §5, AC-03, verbatim`

### AC-05 — error

> **Given** a Pet owner has left the ideal weight empty, or entered zero, a negative number or text that is not a number under the accepted weight input rule above
> **When** the Pet owner asks the calculator to calculate
> **Then** no result is shown, and the system shows the Pet owner next to the weight field that the ideal weight must be a positive number in kg; the message disappears as soon as the Pet owner changes the weight field
>
> — `spec.md §5, AC-05, verbatim`

### AC-05b — error

> **Given** a Pet owner has left one or more of the offered choices (species, life stage, neutered status, activity level, food type) unselected
> **When** the Pet owner asks the calculator to calculate
> **Then** no result is shown, and next to each unselected choice the Pet owner sees a message asking them to choose a value; all missing choices are reported at once, together with any weight message
>
> — `spec.md §5, AC-05b, verbatim`

### AC-06 — domain invariant

> **Given** a Pet owner has selected cat and entered an ideal weight of 45 kg (outside the plausible ideal weight for cats)
> **When** the Pet owner asks the calculator to calculate
> **Then** no result is shown, and the system tells the Pet owner next to the weight field that a cat's ideal weight must be between 0.3 and 15 kg; the same rule applies to dogs with 0.5 to 90 kg, and the boundary values themselves are accepted; while no species is selected, the range is not checked and only the missing-species message (AC-05b) is shown
>
> — `spec.md §5, AC-06, verbatim`

### AC-09 — domain invariant

> **Given** a Pet owner has selected dog and life stage under 4 months, entered an ideal weight of 5 kg and chosen dry food
> **When** the Pet owner fills in the calculator
> **Then** the calculator does not ask for neutered status or activity level ("a young pet's energy factor depends on life stage only"), and after the Pet owner asks it to calculate, the daily food amount shown is 185 grams (derivation, not displayed: RER 234.1 kcal × 3.0 = 702.2 kcal ÷ 380 kcal per 100 g)
>
> — `spec.md §5, AC-09, verbatim`

### AC-10 — domain invariant

> **Given** a Pet owner has selected cat with life stage adult
> **When** the Pet owner chooses an activity level
> **Then** only low and normal are offered ("high activity applies to dogs only"); if the Pet owner had chosen high for a dog and then switches to cat, the activity choice is cleared and the Pet owner is asked to choose again, while low or normal is kept; likewise a dog's "4 to under 12 months" life stage is cleared on a switch to cat, while "adult (12 months or older)" is kept (the dependent-choices rule above)
>
> — `spec.md §5, AC-10, verbatim` · full text of all ACs above: [spec.md](../spec.md)

## Checklist

- [ ] State: `draft` (choices + weight text), `errors` (from the last calculate), `result` (`FoodAmounts | null`); every change → `normaliseChoices`, clear `result`, drop only that field's error — `src/features/food-calculator/ui/FoodCalculator.tsx`
- [ ] Render fields in SCR-01 order via `Field` / `Select` / `NumberInput` / `Button`, only those `offeredOptions(...)` returns; option labels = spec §5 table labels — same file
- [ ] Weight label "Ideal weight (kg)"; hint switches on `youngPet` (current weight) vs adult (target weight); no hint before a life stage is chosen — same file
- [ ] Calculate (form submit, `preventDefault`) → `calculateFoodAmounts(draft)`; `ok` → store result, `fail` → store errors and show each next to its field — same file
- [ ] Layout styles from tokens — `FoodCalculator.module.css`; `ui/index.ts` exports `FoodCalculator` only
- [ ] Component tests by role/label (user-event): empty submit → species, weight, food-type messages at once; cat + "45" → cat range message; young dog → no neutered/activity fields + current-weight hint; adult cat → activity offers only low/normal; dog high → cat clears activity; editing weight removes only the weight message — `FoodCalculator.test.tsx` (the visible-result side of AC-08 is tested in T9)

## Edge cases

| Case | Behaviour |
|---|---|
| Calculate on an untouched form | Species, weight and food-type messages together; life stage etc. not rendered, so not reported |
| No species + weight "45" | Only "Choose a species." — no weight range message |
| Change species while messages are shown | Species message removed; other messages stay; no-longer-offered choices cleared |
| Field not yet offered | Not rendered at all (not disabled) |

## Definition of Done

- [ ] `FoodCalculator.test.tsx` passes for every case in the checklist, querying by role/label only
- [ ] No species / life-stage rule is written in `ui/` — options come from `offeredOptions`
- [ ] No storage or network API is used
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
