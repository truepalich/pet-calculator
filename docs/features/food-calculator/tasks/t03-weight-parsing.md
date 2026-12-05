---
id: T3
title: "Parse and range-check the raw weight text in the domain"
layer: "domain"
deps: ["T1"]
blocks: ["T4"]
acs: ["AC-05", "AC-06", "AC-07"]
files_hint: ["src/features/food-calculator/domain/weight.ts", "src/features/food-calculator/domain/weight.test.ts"]
owner: "Stanislav Tytarenko"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T3 — Parse and range-check the raw weight text in the domain

## Place in the sequence

- **Blocked by:** T1 — Encode the published factor table, its lookup and the reference constants (weight bounds live in `constants.ts`) · **Blocks:** T4 — Calculate the amounts behind one domain entry point · **Wave:** 2 (parallel with T2).
- **Lane:** own lane.

## Why (user story)

> **As a** Pet owner
> **I want** a plain-language explanation next to any field I filled in wrongly
> **So that** I can correct it instead of getting a wrong or empty result
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task turns the typed weight text into a number or a weight-field message, the single source of every weight error.

## Inlined context

> **Accepted weight input:** digits with at most one decimal separator, which may be a dot or a comma; leading and trailing spaces are ignored. Anything else (a unit suffix such as "4.5 kg", exponent notation such as "1e1", more than one separator such as "4,5,6") is rejected as not a number (AC-05). Consequence: "1,000" is read as 1.0 kg.
> **Plausible ideal weight:** cat 0.3–15 kg, dog 0.5–90 kg, inclusive (spec decision, no cited source).
>
> — `spec.md §5, Accepted weight input + Plausible ideal weight, verbatim` · full text: [spec.md](../spec.md)

> **Chosen:** Option 1. The UI passes the field's raw string; a pure domain function applies the accepted weight input rule, then the positive and species range checks, and returns either the number or a `FieldError` for the weight field. The shared `NumberInput` is a plain text input with no parsing logic.
>
> — `adr/0002, Considered options §1 + Decision outcome, abridged` · full text: [adr/0002](../adr/0002-parse-raw-weight-text-in-the-domain.md)

> alt species is not selected → skip the weight range check, only the missing-species message (AC-06) · else weight is empty, zero, negative or not a number → record the positive-number-in-kg message, no range check (AC-05) · else species is selected and the weight is a positive number → check the species range, boundaries accepted, cat 0.3 to 15 kg, dog 0.5 to 90 kg (AC-06)
>
> — `sad.md §6, «Reject missing or invalid input» steps 5–7, abridged` · full text: [sad.md](../sad.md)

> ```ts
> export interface FieldError { field: string; message: string; }
> export type Result<T> = { ok: true; value: T } | { ok: false; errors: FieldError[] };
> ```
>
> — `src/shared/result.ts, FieldError + Result, abridged`

> **Hard rule:** domain functions validate input and return `Result<T>`; never throw on user input. Message copy (from the wireframes): "Ideal weight must be a positive number in kg." · "A cat's ideal weight must be between 0.3 and 15 kg."
>
> — `CLAUDE.md §Rules, Errors` + `screens.md §SCR-01, wireframe «validation», abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-05 — error

> **Given** a Pet owner has left the ideal weight empty, or entered zero, a negative number or text that is not a number under the accepted weight input rule above
> **When** the Pet owner asks the calculator to calculate
> **Then** no result is shown, and the system shows the Pet owner next to the weight field that the ideal weight must be a positive number in kg; the message disappears as soon as the Pet owner changes the weight field
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — domain invariant

> **Given** a Pet owner has selected cat and entered an ideal weight of 45 kg (outside the plausible ideal weight for cats)
> **When** the Pet owner asks the calculator to calculate
> **Then** no result is shown, and the system tells the Pet owner next to the weight field that a cat's ideal weight must be between 0.3 and 15 kg; the same rule applies to dogs with 0.5 to 90 kg, and the boundary values themselves are accepted; while no species is selected, the range is not checked and only the missing-species message (AC-05b) is shown
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — happy path

> **Given** a Pet owner types the ideal weight with a decimal comma, for example "4,5"
> **When** the Pet owner asks the calculator to calculate
> **Then** the weight is understood as 4.5 kg, and the result is the same as for "4.5"
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `parseWeight(text: string): number | undefined` — trim, match `^\d+([.,]\d+)?$` (or an equivalent rule; decide on "4." / ".5" explicitly and test it), comma → dot — `src/features/food-calculator/domain/weight.ts`
- [ ] `validateWeight(text, species?): Result<number>` with `field: "weight"`: not a number / ≤ 0 → positive-number message; species set and outside bounds (from `constants.ts`) → species range message; species unset → no range check — same file
- [ ] Table-driven tests for accepted inputs ("4.5", "4,5", " 10 ", "1,000" → 1.0) and rejected ones ("", "0", "-3", "4.5 kg", "1e1", "4,5,6", "abc") — `weight.test.ts`
- [ ] Boundary tests: cat 0.3 and 15 accepted, 0.29 and 15.01 rejected; dog 0.5 and 90 accepted, 0.49 and 90.01 rejected; cat 45 → cat range message; no species + 45 → ok (range skipped)

## Edge cases

| Case | Behaviour |
|---|---|
| "1,000" | Read as 1.0 kg (comma is a decimal separator) |
| "-3" or "0" | Positive-number message, range not checked |
| "1e1", "4.5 kg", "4,5,6", "" | Positive-number message (not a number) |
| No species + "45" | No weight error from this function; the missing-species message comes from T4 |
| Boundary values 0.3 / 15 / 0.5 / 90 | Accepted |

## Definition of Done

- [ ] `weight.test.ts` passes: every accepted / rejected input and every boundary above
- [ ] Nothing throws on any string input
- [ ] `domain/` stays pure (no React / DOM / `ui/` imports)
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
