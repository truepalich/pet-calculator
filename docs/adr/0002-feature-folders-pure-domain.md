---
status: Accepted
date: 2026-12-04
decision-makers: Stanislav Tytarenko
---

# ADR-0002 — Module style: feature folders with a pure domain layer

## Context and Problem Statement

The product will grow from one calculator into several (human-age, food, and others). We need a layout that keeps each calculator isolated and makes the calculation rules trivially unit-testable.

## Decision Drivers

- Calculation rules must be testable without rendering React.
- Adding a calculator should not touch other calculators.
- Shared UI must be reused, not duplicated.

## Considered Options

1. Feature folders `src/features/<feature>/{domain,ui}/` plus `src/shared/`, with `domain/` as pure TypeScript.
2. Layer-first layout (`src/components/`, `src/utils/`, `src/hooks/`).
3. Full hexagonal (ports/adapters). This is overkill, because there is no I/O.

## Decision Outcome

Chosen: **option 1** (owner-confirmed).

Rules:
- `domain/` holds pure functions only: no React, no DOM, no I/O, and no imports from `ui/`.
- Features never import from each other; shared code goes to `src/shared/`.
- Domain validation returns a discriminated result and does not throw on user input.

### Consequences

- Good: the domain gets fast, deterministic unit tests, and the feature boundaries are clear.
- Bad: slight duplication risk across features. This is mitigated by the `src/shared/` rule and by review.
- Rejected option 2: it scatters one calculator across many folders.
- Rejected option 3: it adds ceremony without benefit for a stateless browser app.
