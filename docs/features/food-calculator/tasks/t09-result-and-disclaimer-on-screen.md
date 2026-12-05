---
id: T9
title: "Show the formatted result, the single disclaimer and the source credit on the FoodCalculator screen"
layer: "ui"
deps: ["T5", "T7", "T8"]
blocks: ["T10"]
acs: ["AC-01", "AC-02", "AC-04", "AC-07", "AC-08", "AC-11", "AC-13"]
files_hint: ["src/features/food-calculator/ui/FoodCalculator.tsx", "src/features/food-calculator/ui/FoodCalculator.module.css", "src/features/food-calculator/ui/FoodCalculator.test.tsx"]
owner: "Stanislav Tytarenko"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T9 — Show the formatted result, the single disclaimer and the source credit on the FoodCalculator screen

## Place in the sequence

- **Blocked by:** T5 — format result values, T7 — ResultCard + Disclaimer, T8 — FoodCalculator form · **Blocks:** T10 — Wire FoodCalculator into the app shell · **Wave:** 5.
- **Lane:** shares `src/features/food-calculator/ui/FoodCalculator.*` with T8 — serialized (after T8).

## Why (user story)

> **As a** Pet owner
> **I want** to see how much food my pet needs per month and per year
> **So that** I can plan how much food to buy
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task delivers SCR-01's `success` state and the disclaimer + credit in every state (US-01, US-04 too).

## Inlined context

> | success | Calculate is pressed with valid input. The result area shows exactly three values: the daily food amount in whole grams, the monthly total in kg with one decimal labelled "30 days", and the yearly total in kg with one decimal labelled "365 days". The numbers use a fixed format […]. RER, the energy factor and MER are not displayed. A weight typed with a decimal comma ("4,5") gives the same result as "4.5". The live region announces the new result. The disclaimer stays directly after the result. |
>
> — `screens.md §SCR-01, state success, abridged` · full text: [screens.md](../screens.md)

> The screen has three areas, top to bottom: the form, the result area, and the disclaimer with the source credit. The result area is always in the page as a polite live region (`role="status"`) […]. The disclaimer sits directly after it, with or without a result.
>
> Disclaimer: indicative result, not veterinary advice. Does not cover pregnant or lactating pets, weight-loss plans, senior pets, pets with medical conditions, large-breed puppies still growing after 12 months, or feeding more than one food type or treats. In those cases, consult a veterinarian. Energy factors: AAHA 2021, Pet Nutrition Alliance.
>
> — `screens.md §SCR-01 intro + wireframe «SCR-01 default», abridged` · full text: [screens.md](../screens.md)

> **Hard rule:** rounding and formatting only in `ui/` via `format.ts` (T5), monthly/yearly from the unrounded grams; the disclaimer is rendered once, by the feature screen.
>
> — `sad.md §8, Units and rounding + Disclaimer rows, abridged` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read [screens.md](../screens.md) · [spec.md](../spec.md) · [sad.md](../sad.md) in full. Do not guess.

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
> — `spec.md §5, AC-01, verbatim`

### AC-02 — happy path

> **Given** a Pet owner has entered a cat with an ideal weight of 4.5 kg, life stage adult, neutered, normal activity level, and wet food
> **When** the Pet owner asks the calculator to calculate
> **Then** the Pet owner sees a daily food amount of 260 grams (derivation, not displayed: RER 216.3 kcal × energy factor 1.2 = 259.5 kcal ÷ 100 kcal per 100 g = 259.5 g)
>
> — `spec.md §5, AC-02, verbatim`

### AC-04 — happy path

> **Given** the Pet owner from AC-01 sees a daily food amount of 166 grams
> **When** the Pet owner reads the totals shown with the result
> **Then** the Pet owner sees a monthly total of 5.0 kg labelled as 30 days and a yearly total of 60.5 kg labelled as 365 days, both derived from the unrounded daily food amount (derivation, not displayed: 4,972 g and 60,496 g)
>
> — `spec.md §5, AC-04, verbatim`

### AC-07 — happy path

> **Given** a Pet owner types the ideal weight with a decimal comma, for example "4,5"
> **When** the Pet owner asks the calculator to calculate
> **Then** the weight is understood as 4.5 kg, and the result is the same as for "4.5"
>
> — `spec.md §5, AC-07, verbatim`

### AC-08 — domain invariant

> **Given** a Pet owner sees a result
> **When** the Pet owner changes any input
> **Then** the previous result disappears until the Pet owner asks the calculator to calculate again ("a result is always shown with the inputs it was calculated from")
>
> — `spec.md §5, AC-08, verbatim`

### AC-11 — domain invariant

> **Given** a Workshop participant compares the calculator with the published factor table above
> **When** the Workshop participant tries every combination of species, life stage, neutered status and activity level that the calculator offers
> **Then** each combination produces exactly one energy factor, equal to the table's value; no combination outside the table is offered; and the page names the source of the factors (AAHA 2021 and Pet Nutrition Alliance) next to the disclaimer, visible whether or not a result is shown
>
> — `spec.md §5, AC-11, verbatim` (this task owns the source-credit clause)

### AC-13 — cross-context

> **Given** the product-wide rule that every calculator result carries the disclaimer
> **When** the food calculator shows a result
> **Then** the disclaimer, shown once on the page and placed directly after the result area, says the result is indicative and not veterinary advice, and says it does not cover pregnant or lactating pets, weight-loss plans, senior pets, pets with medical conditions, large-breed puppies still growing after 12 months, or feeding more than one food type or treats, and advises consulting a veterinarian in those cases; the same single disclaimer is visible when no result is shown
>
> — `spec.md §5, AC-13, verbatim` · full text of all ACs above: [spec.md](../spec.md)

## Checklist

- [ ] After the form, render `ResultCard` (always present) with three items when `result` is set: "Daily food amount" `formatGrams(daily)`, "Monthly total" `formatKilograms(monthly)` note "30 days", "Yearly total" `formatKilograms(yearly)` note "365 days" — `src/features/food-calculator/ui/FoodCalculator.tsx`
- [ ] Directly after it, render `Disclaimer` with the food exclusion list and the "Energy factors: AAHA 2021, Pet Nutrition Alliance." credit — same file
- [ ] Component tests (user-event): AC-01 flow → status region shows "166 g", "5.0 kg", "60.5 kg", "30 days", "365 days"; AC-02 → "260 g"; AC-09 → "185 g"; "4,5" vs "4.5" give the same text; after a result, changing any input empties the status region; disclaimer + credit present once (with and without a result) and after the status region in DOM order; RER / factor / MER text absent — `FoodCalculator.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| No result yet | Status region empty; disclaimer + credit still shown once |
| Validation failure after a previous result | No result shown (cleared on the input change) |
| Same input recalculated | Same values re-rendered in the status region |

## Definition of Done

- [ ] `FoodCalculator.test.tsx` passes for AC-01, AC-02, AC-04, AC-07, AC-08, AC-09 (amount), AC-11 (credit) and AC-13, by role/label/text only
- [ ] Exactly one disclaimer in the rendered screen
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
