---
id: T7
title: "Build the shared ResultCard live region and Disclaimer primitives"
layer: "ui"
deps: []
blocks: ["T9"]
acs: ["AC-11", "AC-13"]
files_hint: ["src/shared/ui/ResultCard/", "src/shared/ui/Disclaimer/"]
owner: "Stanislav Tytarenko"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T7 — Build the shared ResultCard live region and Disclaimer primitives

## Place in the sequence

- **Blocked by:** — · **Blocks:** T9 — Show the result, disclaimer and source credit · **Wave:** 1 (parallel with T1, T5, T6, T11).
- **Lane:** own lane — `src/shared/ui/ResultCard/` and `src/shared/ui/Disclaimer/` only; no shared barrel file.

## Why (user story)

> **As a** Pet owner
> **I want** to see that the result is indicative, not veterinary advice, and which pets it does not cover
> **So that** I don't treat the number as a prescription and know when to ask a veterinarian
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task builds the always-present result region and the product-wide disclaimer with a slot for feature exclusions and the source credit.

## Inlined context

> | ResultCard | […] The result area must always be in the page as a polite live region (`role="status"`) that is empty until a result exists and then shows labelled values (spec §6, sad.md §8). The food-specific labels and formatting stay in the feature. |
> | Disclaimer | […] It holds the product-wide "indicative, not veterinary advice" text, with a slot for feature-specific exclusions and the source credit, and is rendered once by the feature screen (sad.md §8; AC-11, AC-13). |
>
> — `screens.md §New components, rows ResultCard / Disclaimer, abridged` · full text: [screens.md](../screens.md)

> **Hard rule:** CSS Modules per component, values only from `tokens.css`; new primitives in `src/shared/ui/`; only the food-specific copy (exclusion list, source credit) stays in the feature.
>
> — `CLAUDE.md §Styling` + `sad.md §4, choice 5, abridged`

**Fallback:** insufficient or contradicted by the code → read [screens.md](../screens.md) · [sad.md](../sad.md) in full. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-13 — cross-context

> **Given** the product-wide rule that every calculator result carries the disclaimer
> **When** the food calculator shows a result
> **Then** the disclaimer, shown once on the page and placed directly after the result area, says the result is indicative and not veterinary advice, and says it does not cover pregnant or lactating pets, weight-loss plans, senior pets, pets with medical conditions, large-breed puppies still growing after 12 months, or feeding more than one food type or treats, and advises consulting a veterinarian in those cases; the same single disclaimer is visible when no result is shown
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — domain invariant

> **Given** a Workshop participant compares the calculator with the published factor table above
> **When** the Workshop participant tries every combination of species, life stage, neutered status and activity level that the calculator offers
> **Then** each combination produces exactly one energy factor, equal to the table's value; no combination outside the table is offered; and the page names the source of the factors (AAHA 2021 and Pet Nutrition Alliance) next to the disclaimer, visible whether or not a result is shown
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

This task owns only the "source named next to the disclaimer" slot (the factor parts → T1/T2). It provides the slots; the food-specific exclusion list and credit text → T9.

## Checklist

- [ ] `ResultCard` — always renders a `role="status"` (polite) container; `items?: { label, value, note? }[]`, empty when absent; values in a definition list or labelled rows — `src/shared/ui/ResultCard/ResultCard.tsx` + `.module.css` + `index.ts`
- [ ] `Disclaimer` — renders the product-wide "indicative result, not veterinary advice" sentence plus `children` for feature exclusions and credit — `src/shared/ui/Disclaimer/`
- [ ] Component tests: the status region exists when empty and contains the values when filled; Disclaimer shows the product sentence and its children — `*.test.tsx` next to each

## Edge cases

| Case | Behaviour |
|---|---|
| No result yet | `role="status"` region present and empty (so a later result is announced) |
| Disclaimer without children | Still shows the product-wide sentence |

## Definition of Done

- [ ] Component tests for ResultCard and Disclaimer pass, querying by role/text
- [ ] Styles only from `tokens.css`; no food-calculator copy inside `src/shared/ui/`
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean
