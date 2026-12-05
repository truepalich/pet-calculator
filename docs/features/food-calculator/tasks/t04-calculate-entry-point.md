---
id: T4
title: "Calculate the unrounded daily, monthly and yearly amounts behind one domain entry point"
layer: "domain"
deps: ["T1", "T2", "T3"]
blocks: ["T8"]
acs: ["AC-01", "AC-02", "AC-04", "AC-05b", "AC-09"]
files_hint: ["src/features/food-calculator/domain/calculate.ts", "src/features/food-calculator/domain/calculate.test.ts"]
owner: "Stanislav Tytarenko"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T4 — Calculate the unrounded daily, monthly and yearly amounts behind one domain entry point

## Place in the sequence

- **Blocked by:** T1 — factor table + constants, T2 — offered options, T3 — weight parsing · **Blocks:** T8 — Build the FoodCalculator form · **Wave:** 3 (joins the three domain branches into the one entry point the UI calls).
- **Lane:** own lane.

## Why (user story)

> **As a** Pet owner
> **I want** to enter a few facts about my cat or dog and see how many grams of food it needs per day
> **So that** I can feed it a sensible amount without converting kcal to grams myself
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task is the domain contract: raw form input in, either the unrounded amounts or every field error at once out.

## Inlined context

> - **Resting energy requirement (RER)** = 70 × (ideal weight in kg)^0.75 kcal per day.
> - **Daily energy requirement (MER)** = RER × energy factor.
> - **Daily food amount** = MER ÷ calorie density of the chosen food type (dry food 380 kcal per 100 g, wet food 100 kcal per 100 g).
> - **Monthly total** = unrounded daily food amount × 30. **Yearly total** = unrounded daily food amount × 365.
>
> — `spec.md §5, Reference data, verbatim` · full text: [spec.md](../spec.md)

> **The domain owns the raw input: parsing, validation and calculation behind one entry point.** The UI passes the raw form values, with the weight as typed text. One pure domain function applies the accepted weight input rule, checks the plausible range for the selected species and the missing choices, and returns either the unrounded daily, monthly and yearly amounts or every `FieldError` at once (AC-05, AC-05b, AC-06, AC-07). The domain never rounds; the UI rounds and formats (CLAUDE.md units rule).
>
> — `sad.md §4, choice 3, verbatim` · full text: [sad.md](../sad.md)

> check that every offered choice is selected (AC-05b) → parse the weight text (AC-05) → … → every field error at once, no amounts. Happy path: look up the one energy factor for the chosen combination, life stage only for a young pet (AC-09) → RER = 70 x kg^0.75, MER = RER x factor, daily grams = MER / calorie density → monthly = daily x 30, yearly = daily x 365, both from the unrounded daily amount → unrounded daily, monthly and yearly grams.
>
> — `sad.md §6, «Calculate the daily amount and totals» + «Reject missing or invalid input», abridged` · full text: [sad.md](../sad.md)

> A field that is not rendered is not offered, so AC-05b never reports it as missing. Missing-choice copy: "Choose a species." / "Choose a food type." (one per unselected offered choice).
>
> — `screens.md §Source, Dependent-field visibility + wireframe «validation», abridged` · full text: [screens.md](../screens.md)

> **Hard rule:** never throw on user input; `FieldError.field` is keyed by the input name. Calculation accuracy: daily food amount within ±1 g of the worked examples in AC-01, AC-02 and AC-09; monthly and yearly totals in AC-04 exact to the displayed 0.1 kg.
>
> — `sad.md §8, Error handling` + `spec.md §6, Calculation accuracy, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** a Pet owner has entered a dog with an ideal weight of 10 kg, life stage adult, neutered, normal activity level, and dry food
> **When** the Pet owner asks the calculator to calculate
> **Then** the Pet owner sees a daily food amount of 166 grams (derivation, not displayed: RER 393.6 kcal × energy factor 1.6 = 629.8 kcal ÷ 380 kcal per 100 g = 165.7 g)
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — happy path

> **Given** a Pet owner has entered a cat with an ideal weight of 4.5 kg, life stage adult, neutered, normal activity level, and wet food
> **When** the Pet owner asks the calculator to calculate
> **Then** the Pet owner sees a daily food amount of 260 grams (derivation, not displayed: RER 216.3 kcal × energy factor 1.2 = 259.5 kcal ÷ 100 kcal per 100 g = 259.5 g)
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-04 — happy path

> **Given** the Pet owner from AC-01 sees a daily food amount of 166 grams
> **When** the Pet owner reads the totals shown with the result
> **Then** the Pet owner sees a monthly total of 5.0 kg labelled as 30 days and a yearly total of 60.5 kg labelled as 365 days, both derived from the unrounded daily food amount (derivation, not displayed: 4,972 g and 60,496 g)
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05b — error

> **Given** a Pet owner has left one or more of the offered choices (species, life stage, neutered status, activity level, food type) unselected
> **When** the Pet owner asks the calculator to calculate
> **Then** no result is shown, and next to each unselected choice the Pet owner sees a message asking them to choose a value; all missing choices are reported at once, together with any weight message
>
> — `spec.md §5, AC-05b, verbatim` · full text: [spec.md](../spec.md)

### AC-09 — domain invariant

> **Given** a Pet owner has selected dog and life stage under 4 months, entered an ideal weight of 5 kg and chosen dry food
> **When** the Pet owner fills in the calculator
> **Then** the calculator does not ask for neutered status or activity level ("a young pet's energy factor depends on life stage only"), and after the Pet owner asks it to calculate, the daily food amount shown is 185 grams (derivation, not displayed: RER 234.1 kcal × 3.0 = 702.2 kcal ÷ 380 kcal per 100 g)
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Define `FoodCalculatorInput` (all choices optional, `weight: string`) and `FoodAmounts` (`dailyGrams`, `monthlyGrams`, `yearlyGrams`, all unrounded) — `src/features/food-calculator/domain/calculate.ts`
- [ ] `calculateFoodAmounts(input): Result<FoodAmounts>`: normalise via T2, collect a missing-choice `FieldError` for every offered-but-unset choice, add T3's weight error, return `fail(errors)` if any; else RER → factor (T1 lookup) → MER → grams → ×30 / ×365 — same file
- [ ] Worked-example tests with the spec numbers as literals: AC-01 ≈ 165.7 g, AC-02 ≈ 259.5 g (and RER(4.5) ≈ 216 kcal, the AAHA anchor), AC-09 ≈ 184.8 g, AC-04 monthly ≈ 4,972 g and yearly ≈ 60,496 g; within ±1 g — `calculate.test.ts`
- [ ] Error tests: empty input → species, food type and weight errors at once; adult dog with neutered + activity unset → both reported; young pet → neutered/activity never reported; no species + "45" → only the species message, no weight range message
- [ ] Test that "4,5" and "4.5" give identical amounts

## Edge cases

| Case | Behaviour |
|---|---|
| Every choice and the weight missing | One `fail` with every offered field's error, no amounts |
| Young pet with stale neutered/activity values in the input | Ignored after normalisation; factor from species + life stage only |
| Valid input | Amounts are unrounded; no rounding in `domain/` |
| Totals | Computed from the unrounded daily grams, never from a rounded value |

## Definition of Done

- [ ] `calculate.test.ts` passes: AC-01, AC-02, AC-04, AC-09 worked examples within ±1 g and every AC-05b error combination above
- [ ] `domain/` contains no rounding and no React / DOM / `ui/` import
- [ ] Nothing throws on any input
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
