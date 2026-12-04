---
status: Accepted
date: 2026-12-04
decision-makers: Stanislav Tytarenko
---

# ADR-0001 — Stack: React + TypeScript on Vite, pnpm, Vitest, CSS Modules

## Context and Problem Statement

pet-calculator is a learning-workshop project (`docs/idea-brief.md`). It is a set of pet calculators that run in the browser, starting with a food-amount calculator for cats and dogs. The repo is empty. We need a stack that boots quickly, has a mainstream testing story for TDD, and scales to several calculator screens.

## Decision Drivers

- Short path to a working page; the focus is the pipeline, not the tooling.
- First-class unit + component testing for red→green TDD.
- Static output, because there is no server.
- A mainstream, well-documented ecosystem.

## Considered Options

1. React 19 + TypeScript + Vite, pnpm, Vitest + Testing Library, ESLint + Prettier, CSS Modules.
2. Vanilla TypeScript + DOM on Vite.
3. React + TypeScript + Vite with Tailwind for styling.

## Decision Outcome

Chosen: **option 1** (owner-confirmed in the survey foundation session).

### Consequences

- Good: a component model that scales to multiple calculators, and Vitest shares Vite's config.
- Good: CSS Modules need no extra tooling and keep styles scoped. Tokens live in CSS variables.
- Bad: more dependencies than vanilla TypeScript, and React's learning surface for the workshop.
- Bad: the static build only; adding server rendering or an API later requires a new ADR.
- Rejected option 2: UI would be hand-rolled and harder to reuse across calculators.
- Rejected option 3: Tailwind adds one more tool and its config with little gain at this size.
