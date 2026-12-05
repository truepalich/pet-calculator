---
id: T6
title: "Build the shared form primitives Field, NumberInput, Select and Button"
layer: "ui"
deps: []
blocks: ["T8"]
acs: ["AC-03", "AC-05"]
files_hint: ["src/shared/ui/Field/", "src/shared/ui/NumberInput/", "src/shared/ui/Select/", "src/shared/ui/Button/"]
owner: "Stanislav Tytarenko"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T6 — Build the shared form primitives Field, NumberInput, Select and Button

## Place in the sequence

- **Blocked by:** — · **Blocks:** T8 — Build the FoodCalculator form · **Wave:** 1 (generic primitives, no feature code; parallel with T1, T5, T7, T11).
- **Lane:** own lane — one folder per primitive under `src/shared/ui/`; no shared barrel file (T7 writes sibling folders, so the two never overlap).

## Why (user story)

> **As a** Pet owner
> **I want** a plain-language explanation next to any field I filled in wrongly
> **So that** I can correct it instead of getting a wrong or empty result
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task builds the labelled, hint- and error-capable controls that every field message and hint is rendered through.

## Inlined context

> | Field | […] Every form field needs the same wrapper: a visible label, an optional hint, and an error message linked to the control (`aria-describedby`, `aria-invalid`), as required by spec §6 accessibility. |
> | NumberInput | […] The weight is typed as text and parsed by the domain (feature ADR-0002), so this is a text input meant for decimal numbers (a dot or a comma), not `type="number"`, which would reject "4,5" (AC-07). |
> | Select | […] The five choices (species, life stage, neutered status, activity level, food type) need an empty "Choose…" start (spec §5) and options that come from the domain (feature ADR-0001). |
> | Button | […] The Calculate action needs one styled button built on tokens; later calculators reuse it. |
>
> — `screens.md §New components, rows Field / NumberInput / Select / Button, abridged` · full text: [screens.md](../screens.md)

> Accessibility: Every field has a visible label; an error is linked to its field (`aria-describedby`, `aria-invalid`); […] Component tests query by role and label.
>
> — `sad.md §8, Accessibility row, abridged` · full text: [sad.md](../sad.md)

> `NumberInput` stays a reusable presentational primitive; a later calculator with different input rules does not inherit food-calculator parsing. […] the weight field is a plain text field (with a decimal keypad hint on mobile).
>
> — `adr/0002, Consequences + Context, abridged` · full text: [adr/0002](../adr/0002-parse-raw-weight-text-in-the-domain.md)

> **Hard rule:** CSS Modules (`*.module.css`) per component; colors, spacing, radius and typography only from CSS variables in `src/shared/styles/tokens.css`; no Tailwind, no CSS-in-JS. New primitives go to `src/shared/ui/`, never into a feature. Primitives hold no food-calculator copy or rules.
>
> — `CLAUDE.md §Styling, abridged` + `sad.md §4, choice 5, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([screens.md](../screens.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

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
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

This task provides the label + hint slot; the food-specific hint text and its switch → T8.

### AC-05 — error

> **Given** a Pet owner has left the ideal weight empty, or entered zero, a negative number or text that is not a number under the accepted weight input rule above
> **When** the Pet owner asks the calculator to calculate
> **Then** no result is shown, and the system shows the Pet owner next to the weight field that the ideal weight must be a positive number in kg; the message disappears as soon as the Pet owner changes the weight field
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

This task provides the "message next to the field" slot, linked to the control; when it appears/disappears → T8.

## Checklist

- [ ] `Field` — `label`, optional `hint`, optional `error`; renders a visible `<label>` tied to the control, hint and error with ids wired into the control's `aria-describedby`, sets `aria-invalid` when `error` is present — `src/shared/ui/Field/Field.tsx` + `Field.module.css` + `index.ts`
- [ ] `NumberInput` — `type="text"`, `inputMode="decimal"`, controlled `value: string` / `onChange(value: string)`, no parsing — `src/shared/ui/NumberInput/`
- [ ] `Select` — controlled, `options: { value, label }[]`, an empty "Choose…" placeholder option selected when `value` is empty — `src/shared/ui/Select/`
- [ ] `Button` — styled native `<button>`, `type` defaults to `"submit"` or is explicit — `src/shared/ui/Button/`
- [ ] Component tests by role and label: label → control via `getByLabelText`; error reachable through `toHaveAccessibleDescription`; `aria-invalid` toggles; NumberInput keeps "4,5" verbatim; Select starts on "Choose…" — `*.test.tsx` next to each primitive

## Edge cases

| Case | Behaviour |
|---|---|
| No `error` prop | No `aria-invalid`, no empty error node announced |
| Both hint and error | `aria-describedby` references both ids |
| NumberInput gets "4,5" or "1e1" | Value passed through unchanged (parsing is the domain's) |
| Select `value` not in `options` | Shows the "Choose…" placeholder |

## Definition of Done

- [ ] Component tests for all four primitives pass, querying by role/label only
- [ ] All styles come from `tokens.css` variables; one CSS Module per component
- [ ] No food-calculator import or copy inside `src/shared/ui/`
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
