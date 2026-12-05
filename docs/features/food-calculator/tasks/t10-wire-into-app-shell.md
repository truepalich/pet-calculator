---
id: T10
title: "Wire FoodCalculator into the app shell and drop the shell's duplicate disclaimer"
layer: "wiring"
deps: ["T9"]
blocks: []
acs: ["AC-12", "AC-13"]
files_hint: ["src/app/App.tsx", "src/app/App.test.tsx"]
owner: "Stanislav Tytarenko"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined here. Every chunk carries a provenance
signature; the source always wins. If a slice is insufficient, ambiguous, or contradicts the code,
open the named file and follow it. Do not invent the missing part. -->

# T10 — Wire FoodCalculator into the app shell and drop the shell's duplicate disclaimer

## Place in the sequence

- **Blocked by:** T9 — Show the result, disclaimer and source credit · **Blocks:** — · **Wave:** 6 (last; makes the feature reachable).
- **Lane:** own lane (`src/app/` only).

## Why (user story)

> **As a** Pet owner
> **I want** to use the calculator without signing up, with my pet's data staying on my device
> **So that** I can get an answer quickly without giving away any information
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

This task puts the screen on the page and proves, at app level, that nothing is stored or sent and the disclaimer appears once.

## Inlined context

> The app shell already says "Not veterinary advice" (`src/app/App.tsx`), so with the feature's disclaimer the page would show it twice, against AC-13's "shown once" — mitigation: The food-calculator UI task removes that sentence from the shell; the component test asserts exactly one disclaimer on the page
>
> — `sad.md §11, risk row 2, verbatim` · full text: [sad.md](../sad.md)

> `App.tsx` renders `<FoodCalculator />` (shell keeps title + intro only) · Persistence / privacy: No storage of any kind (no localStorage, sessionStorage, cookies or IndexedDB) and no network calls; a reload starts empty.
>
> — `sad.md §5, decomposition` + `sad.md §8, Persistence / privacy row, abridged` · full text: [sad.md](../sad.md)

> Current shell: `<h1>Pet calculator</h1>` + `<p>Indicative calculators for cats and dogs. Not veterinary advice.</p>`
>
> — `src/app/App.tsx, abridged`

**Fallback:** read [sad.md](../sad.md) · [screens.md](../screens.md) in full if this is insufficient. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-12 — authorization

> **Given** a Pet owner opens the calculator for the first time
> **When** the Pet owner uses it and later reloads the page
> **Then** the Pet owner is never asked to sign in or give any personal information, nothing they entered is kept or sent anywhere, and after the reload the calculator is empty again, because no account exists and nothing is stored
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

### AC-13 — cross-context

> **Given** the product-wide rule that every calculator result carries the disclaimer
> **When** the food calculator shows a result
> **Then** the disclaimer, shown once on the page and placed directly after the result area, says the result is indicative and not veterinary advice, and says it does not cover pregnant or lactating pets, weight-loss plans, senior pets, pets with medical conditions, large-breed puppies still growing after 12 months, or feeding more than one food type or treats, and advises consulting a veterinarian in those cases; the same single disclaimer is visible when no result is shown
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Render `<FoodCalculator />` from `src/features/food-calculator/ui` under the intro; remove "Not veterinary advice." from the shell paragraph — `src/app/App.tsx`
- [ ] Smoke test: heading still present; "not veterinary advice" text appears exactly once — `src/app/App.test.tsx`
- [ ] Privacy test: spy on `Storage.prototype.setItem` and `globalThis.fetch`; fill and calculate; assert neither was called and no sign-in / personal-data field exists; unmount + re-render (reload stand-in) → every field empty and no result — `src/app/App.test.tsx`

## Edge cases

| Case | Behaviour |
|---|---|
| Re-render after unmount (reload) | Empty choices, empty weight, empty status region |
| Any storage / network call | Test fails |

## Definition of Done

- [ ] `App.test.tsx` passes: single disclaimer, no storage/network, empty after remount
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm build` all green
