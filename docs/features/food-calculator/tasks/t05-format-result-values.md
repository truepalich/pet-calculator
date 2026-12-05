---
id: T5
title: "Round and format the result values with a fixed number format"
layer: "ui"
deps: []
blocks: ["T9"]
acs: ["AC-01", "AC-02", "AC-04"]
files_hint: ["src/features/food-calculator/ui/format.ts", "src/features/food-calculator/ui/format.test.ts"]
owner: "Stanislav Tytarenko"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T5 — Round and format the result values with a fixed number format

## Place in the sequence

- **Blocked by:** — · **Blocks:** T9 — Show the result, disclaimer and source credit · **Wave:** 1 (a pure function over plain numbers; needs no domain code).
- **Lane:** own lane (`ui/format.ts` only).

## Why (user story)

> **As a** Pet owner
> **I want** to see how much food my pet needs per month and per year
> **So that** I can plan how much food to buy
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task turns the domain's unrounded grams into the three displayed strings (whole grams, kg with one decimal).

## Inlined context

> - **Display precision:** daily food amount in whole grams; monthly and yearly totals in kilograms with one decimal. Values are rounded to the nearest unit, halves rounded up.
> - **Number format:** fixed, independent of the browser's language: a dot as the decimal separator and a comma as the thousands separator (for example "1,615 g", "5.0 kg").
>
> — `spec.md §5, Display precision + Number format, verbatim` · full text: [spec.md](../spec.md)

> A monthly or yearly total is computed from the rounded daily amount, or through an extra intermediate kg conversion, and shows a total 0.1 kg off (AC-04: 166 g × 365 would give 60.6 kg instead of 60.5 kg) — mitigation: In `ui/format.ts`, kg = round(unrounded monthly or yearly grams / 100) / 10, in one step and never from the rounded daily amount; unit tests for AC-04 and for values next to a half boundary
>
> — `sad.md §11, risk row 3, verbatim` · full text: [sad.md](../sad.md)

> **Hard rule:** Metric units (kg, kcal, g). The domain works in raw numbers; rounding and formatting happen only in `ui/`.
>
> — `sad.md §2, Conventions, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md)) and follow it. Do not guess.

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

## Checklist

- [ ] `formatGrams(unroundedGrams): string` → whole grams, half up, thousands comma, e.g. `"166 g"`, `"1,615 g"` — `src/features/food-calculator/ui/format.ts`
- [ ] `formatKilograms(unroundedGrams): string` → `round(grams / 100) / 10` in one step, always one decimal, thousands comma, e.g. `"5.0 kg"`, `"60.5 kg"` — same file
- [ ] Use a locale-fixed formatter (`Intl.NumberFormat("en-US", …)` or manual), never the browser's default locale
- [ ] Unit tests: 165.742 → "166 g"; 259.5 → "260 g" (half up); 4,972.3 → "5.0 kg"; 60,496 → "60.5 kg"; 60,450 → "60.5 kg" and 60,449.9 → "60.4 kg" (half boundary); 1,615 g with a comma; 1,234,567 g → "1,234.6 kg" — `format.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Exactly .5 g (259.5) | Rounded up → 260 |
| Total on a 0.05 kg boundary | Rounded half up in one step from grams |
| Browser language uses a decimal comma | Output still uses a dot and comma thousands |
| Yearly total ≥ 1,000 kg | Comma thousands separator, one decimal |

## Definition of Done

- [ ] `format.test.ts` passes, including the AC-01/02/04 values and both half-boundary cases
- [ ] The formatter never reads the browser locale
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
